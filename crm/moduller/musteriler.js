// Müşteriler ekranı. Harita, liste ve kartlar aynı süzülmüş kayıtları gösterir; seçilen kişi koyu kartta açılır.
import { el, simge, rozet, hataBildirimi, bildirimAlani, sayi, lira, gunOnce, kucuk } from "../ortak.js";
import { musteriHaritasi } from "./musteri-haritasi.js";
import { musteriKarti, kimdir, kartiCanlandir, ayrintiyiYaz } from "./musteri-karti.js";
import { musteriFormu, arsivOnayi, turSimgesi } from "./musteri-formu.js";
import { csvYap } from "./musteri-csv.js";
import { profilCiz } from "./musteri-profili.js";

export const karsilama = true;
export const kayitSayfasi = true; // #/musteriler/5617 müşterinin profilini açar

const GRUPLAR = {
  tum: { ad: "Tüm müşteriler", uyar: () => true },
  ilgi: { ad: "İlgi bekliyor", uyar: (m) => m.ilgi },
  son30: { ad: "Son 30 günde aldı", uyar: (m) => m.gun !== null && m.gun < 30 },
  uzun: { ad: "90 gündür almadı", uyar: (m) => m.gun !== null && m.gun >= 90 },
  hic: { ad: "Hiç almadı", uyar: (m) => m.gun === null },
  talep: { ad: "Açık talebi var", uyar: (m) => m.talep > 0 }
};
const yakinlik = (m) => (m.son ? Date.parse(m.son) : 0);
const SIRALAR = {
  son: { ad: "Son sipariş", kiyas: (a, b) => yakinlik(b) - yakinlik(a) },
  harcama: { ad: "En çok harcayan", kiyas: (a, b) => b.harcama - a.harcama, tutar: true },
  siparis: { ad: "En çok sipariş veren", kiyas: (a, b) => b.siparis - a.siparis },
  uzak: { ad: "En uzun süredir almayan", kiyas: (a, b) => (b.gun ?? -1) - (a.gun ?? -1) },
  yeni: { ad: "En yeni kayıt", kiyas: (a, b) => Date.parse(b.kayit) - Date.parse(a.kayit) || b.no - a.no },
  ad: { ad: "Ada göre", kiyas: (a, b) => a.ad.localeCompare(b.ad, "tr") }
};
const GORUNUMLER = { liste: ["Liste", "liste"], kart: ["Kartlar", "izgara"] };
const BOY = 12;
const TEMIZ = { ara: "", grup: "tum", tur: "", sehir: "", kaynak: "", durum: "aktif", sayfa: 1 };
const genis = matchMedia("(min-width: 1200px)"); // altında kart listenin yanına sığmaz, pencerede açılır

let donus = null; // profil açılırken listenin hâli; geri dönünce arama, süzgeç ve seçili kişi yerinde durur

export async function ciz({ api, kayit, baslikYaz }) {
  if (kayit === "acik-talep") { // paneldeki kart, listeyi açık talebi olanlarla açar
    donus = { ...TEMIZ, grup: "talep" };
    location.replace("#/musteriler");
    return [];
  }
  if (kayit) return profilCiz({ api, no: kayit, baslikYaz });
  let veri = await api("musteriler");
  const d = { ...TEMIZ, sira: "son", gorunum: "liste", secili: null, harita: true, ...donus };
  let haritaBekliyor = !donus; // ekrana girişte harita kapalı başlar ve yumuşakça açılır; profilden dönüşte bırakıldığı gibidir
  donus = null;
  if (SIRALAR[d.sira].tutar && !veri.tutar) d.sira = "son";
  const kartlar = new Map(); // no → sunucudan gelen ayrıntı
  let harita = null, haritaVerisi = null, istek = 0, bekle = 0, sayfaPenceresi = null, aciliyor = false, haritaSuresi = 0, cizilen = null, secimSuresi = 0;

  /* --- Süzme --- */
  const temel = (durum = d.durum) => {
    const aranan = kucuk(d.ara.trim());
    return veri.kayitlar.filter((m) => m.durum === durum && (!d.tur || m.tur === d.tur) && (!d.sehir || m.sehir === d.sehir) && (!d.kaynak || m.kaynak === d.kaynak) && (!aranan || kucuk(`${m.ad} k-${m.no}`).includes(aranan)));
  };
  const suzulen = () => temel().filter(GRUPLAR[d.grup].uyar).sort((a, b) => SIRALAR[d.sira].kiyas(a, b) || b.no - a.no);
  const bul = (no) => veri.kayitlar.find((m) => m.no === no);

  /* --- Sabit parçalar --- */
  const ara = el("input", { type: "search", "aria-label": "Müşteri ara", placeholder: "Ad ya da kayıt no", autocomplete: "off", spellcheck: "false", oninput: () => ayarla({ ara: ara.value }) });
  const gruplar = el("div", { class: "mgruplar", role: "group", "aria-label": "Müşteri grupları" }, Object.entries(GRUPLAR).map(([id, g]) =>
    el("button", { type: "button", "data-grup": id, onclick: () => ayarla({ grup: id }) }, el("strong"), el("span", {}, g.ad))));
  const secmeli = (alan, etiket, ilk) => el("select", { class: "alan__girdi", "aria-label": etiket, onchange: (o) => ayarla({ [alan]: o.target.value }) }, ilk ? el("option", { value: "" }, ilk) : null);
  const secenekKoy = (s, liste) => { while (s.options.length > 1) s.remove(1); s.append(...liste.map(([v, ad]) => el("option", { value: v }, ad))); };
  const tur = secmeli("tur", "Tür", "Her tür"), sehir = secmeli("sehir", "Şehir", "Her şehir"), kaynak = secmeli("kaynak", "Kaynak", "Her kaynak");
  const sira = secmeli("sira", "Sıralama");
  sira.append(...Object.entries(SIRALAR).filter(([, s]) => !s.tutar || veri.tutar).map(([id, s]) => el("option", { value: id }, `Sırala: ${s.ad}`)));
  secenekKoy(tur, Object.entries(veri.turler));
  secenekKoy(kaynak, Object.entries(veri.kaynaklar));
  const sehirler = () => [...new Set(veri.kayitlar.map((m) => m.sehir).filter(Boolean))].sort((a, b) => a.localeCompare(b, "tr"));
  const ikili = (alan, baslik, liste) => el("fieldset", { class: "secim" }, el("legend", {}, baslik), Object.entries(liste).map(([id, [ad, isim]]) =>
    el("label", {}, el("input", { type: "radio", name: `m-${alan}`, value: id, checked: d[alan] === id, onchange: () => ayarla({ [alan]: id }) }), el("span", {}, isim ? simge(isim) : null, ad))));
  const durum = ikili("durum", "Durum", { aktif: ["Aktif"], arsiv: ["Arşiv"] });
  const suzDugmesi = el("button", { class: "dugme dugme--cizgi suzgec__ac", type: "button", "aria-expanded": "false", onclick: () => suzDugmesi.setAttribute("aria-expanded", String(suzgec.classList.toggle("suzgec--acik"))) }, simge("suz"), "Süz ve sırala");
  const suzgec = el("div", { class: "suzgec" }, durum, suzDugmesi, tur, sehir, kaynak, sira);
  const adet = el("h2", { role: "status" }), dagilim = el("p", { class: "sonuc__dagilim" }), temizle = el("button", { class: "dugme dugme--yazi", type: "button", onclick: () => { ayarla(TEMIZ); ara.focus(); } }, "Süzgeçleri temizle");
  const csv = el("button", { class: "dugme dugme--cizgi", type: "button", onclick: indir });
  const yer = el("div", { class: "defter__yer" }), kartYeri = el("div", { class: "defter__kart" }), sayfalar = el("nav", { class: "sayfalar", "aria-label": "Sayfalar" });
  const haritaBaslik = el("h2"), haritaYeri = el("div"), haritaSozu = el("span"), haritaDugmesi = el("button", { class: "harita__dugme", type: "button", "aria-controls": "musteri-haritasi", onclick: haritaAc }, haritaSozu, el("i", {}, simge("ileri")));
  const haritaGovde = el("div", { class: "harita__govde", id: "musteri-haritasi" }, el("div", { class: "harita__ic" }, haritaYeri,
    el("p", { class: "harita__not" }, `Her nokta bir müşteri. Sağa gittikçe son sipariş eskir, yukarı çıktıkça ${veri.tutar ? "harcama" : "sipariş sayısı"} artar.${veri.tutar ? "" : " Amber noktalar toplam alışverişe göre seçilir."}`)));
  const haritaBolumu = el("section", { class: "harita" }, el("div", { class: "harita__ust" },
    el("div", {}, haritaBaslik, el("p", {}, veri.tutar ? `${lira(veri.ilgi.harcama)} ve üstü harcadı, ${veri.ilgi.gun} gündür sipariş vermedi.` : `Değerli müşteriler, ${veri.ilgi.gun} gündür sipariş vermedi.`)), haritaDugmesi), haritaGovde);
  const { kok: bildirim, goster: bildirimYaz } = bildirimAlani();
  const defter = el("div", { class: "defter" }, el("div", { class: "defter__liste" }, yer, sayfalar), kartYeri);

  /* --- Çizim --- */
  const son = (m) => (m.son ? gunOnce(m.son) : "—");
  const kayitTuru = (m) => (m.ornek ? null : rozet(m.kaynak === "site" ? "Siteden" : "Gerçek kayıt", true));
  const minikRitim = (m) => el("span", { class: "minik", role: "img", "aria-label": `${veri.yil} içinde ${m.aylar.filter(Boolean).length} ayda sipariş verdi` },
    m.aylar.map((n) => el("i", { class: n ? `minik__${Math.min(n, 3)}` : null })));

  const BASLIKLAR = [["Müşteri"], ["Son sipariş", "son"], [String(veri.yil)], ["Sipariş", "siparis"], ...(veri.tutar ? [["Harcama", "harcama"]] : [])];
  const liste = (sayfa) => el("table", { class: veri.tutar ? "mtablo" : "mtablo mtablo--tutarsiz" },
    el("caption", { class: "gizli" }, "Müşteriler. Bir satırı seçince müşterinin kartı açılır."),
    el("thead", {}, el("tr", {}, BASLIKLAR.map(([ad, s]) => el("th", { scope: "col", "aria-sort": s === d.sira ? "descending" : null },
      s ? el("button", { type: "button", onclick: () => ayarla({ sira: s }) }, ad) : ad)))),
    el("tbody", {}, sayfa.map((m) => el("tr", { "data-no": m.no, "aria-current": m.no === d.secili ? "true" : null, onclick: () => sec(m.no) },
      el("th", { scope: "row" }, el("button", { type: "button" }, m.ad), kayitTuru(m), el("span", {}, kimdir(m, veri.turler))),
      el("td", { class: "mtablo__son" }, son(m)),
      el("td", { class: "mtablo__ritim" }, minikRitim(m)),
      el("td", { class: "mtablo__siparis" }, sayi(m.siparis)),
      veri.tutar ? el("td", { class: "mtablo__tutar" }, lira(m.harcama)) : null))));

  const kartGorunumu = (sayfa) => el("ul", { class: "mkartlar" }, sayfa.map((m) => el("li", {},
    el("button", { type: "button", "data-no": m.no, "aria-current": m.no === d.secili ? "true" : null, onclick: () => sec(m.no) },
      el("span", { class: "mkartlar__ust" }, el("span", { class: "kart__simge" }, turSimgesi(m.tur)), el("span", {}, el("strong", {}, m.ad), el("span", {}, kimdir(m, veri.turler)))),
      el("strong", { class: "mkartlar__sayi" }, veri.tutar ? lira(m.harcama) : `${sayi(m.siparis)} sipariş`),
      el("span", { class: "mkartlar__son" }, m.son ? `Son sipariş ${son(m)}` : "Henüz sipariş yok", kayitTuru(m)),
      minikRitim(m)))));

  // Harita üstte durur; aranan ve süzülen kişiler parlak kalır, diğerleri soluklaşır. Açık mı kapalı mı olduğu bu tarayıcıda hatırlanır.
  function haritaCiz(hepsi) {
    const ilgi = temel().filter((m) => m.ilgi).length;
    haritaBaslik.textContent = ilgi ? `${sayi(ilgi)} müşteri ilgi bekliyor` : "İlgi bekleyen müşteri yok";
    haritaDugmesi.setAttribute("aria-expanded", String(d.harita));
    haritaSozu.textContent = d.harita ? "Haritayı kapat" : "Haritayı aç";
    haritaGovde.classList.toggle("harita__govde--acik", d.harita && !haritaBekliyor);
    haritaGovde.inert = !d.harita;
    if (!d.harita) return;
    if (!harita || haritaVerisi !== d.durum) {
      harita = musteriHaritasi({ kayitlar: veri.kayitlar.filter((m) => m.durum === d.durum), veri, sec: haritadanSec });
      haritaVerisi = d.durum;
      haritaYeri.replaceChildren(harita.kok);
    }
    harita.guncelle(new Set(hepsi), d.secili);
  }
  function haritaAc() {
    d.harita = !d.harita;
    haritaBekliyor = false;
    if (d.harita) haritaCanlandir(); else haritaBolumu.classList.remove("harita--acilis");
    ciz();
  }
  function haritaCanlandir() {
    clearTimeout(haritaSuresi);
    haritaBolumu.classList.add("harita--acilis");
    haritaSuresi = setTimeout(() => haritaBolumu.classList.remove("harita--acilis"), 1800); // pencere boyu değişince yeniden oynamaz
  }
  // Haritada basılan kişi listede başka sayfadaysa o sayfa açılır, kartı ekrana gelir.
  function haritadanSec(no) {
    const sira = suzulen().findIndex((m) => m.no === no);
    if (sira >= 0) d.sayfa = Math.floor(sira / BOY) + 1;
    sec(no);
    if (!genis.matches) return;
    const eksik = kartYeri.getBoundingClientRect().top - (innerHeight - 380);
    if (eksik > 0) scrollBy({ top: eksik, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  const bosluk = () => {
    const arsivBos = d.durum === "arsiv" && !veri.kayitlar.some((m) => m.durum === "arsiv");
    const metin = arsivBos ? ["Arşivde müşteri yok", "Arşivlediğin müşteriler burada durur, istediğin zaman geri alınır."]
      : !veri.kayitlar.length ? ["Henüz müşteri yok", "Siteden yazanlar ve buradan eklediklerin bu listede toplanır."]
        : [d.ara.trim() ? `"${d.ara.trim()}" bulunamadı` : "Buna uyan müşteri yok", "Seçtiğin süzgeçlere uyan kayıt yok. Müşteri hiç kayıtlı değilse yeni kayıt aç."];
    const diger = d.durum === "arsiv" ? "aktif" : "arsiv", orada = temel(diger).filter(GRUPLAR[d.grup].uyar).length;
    return el("div", { class: "bos defter__bos" }, el("p", { class: "bos__baslik" }, metin[0]), el("p", {}, metin[1]),
      el("div", { class: "bos__eylemler" }, orada && !arsivBos ? el("button", { class: "dugme dugme--cizgi", type: "button", onclick: () => ayarla({ durum: diger }) }, `${diger === "arsiv" ? "Arşivde" : "Aktif listede"} ${sayi(orada)} kayıt var`) : null, veri.kayitlar.length ? el("button", { class: "dugme dugme--cizgi", type: "button", onclick: () => { ayarla(TEMIZ); ara.focus(); } }, arsivBos ? "Aktif müşterilere dön" : "Süzgeçleri temizle") : null,
        arsivBos ? null : el("button", { class: "dugme dugme--dolu", type: "button", onclick: () => formAc() }, "Yeni müşteri")));
  };

  function ciz() {
    const t = temel(), hepsi = suzulen();
    const sonSayfa = Math.max(1, Math.ceil(hepsi.length / BOY));
    d.sayfa = Math.min(d.sayfa, sonSayfa);
    const sayfa = hepsi.slice((d.sayfa - 1) * BOY, d.sayfa * BOY);
    // Geniş ekranda kart hiç boş kalmaz: seçili kişi görünmüyorsa ilk kayıt açılır.
    if (!sayfa.some((m) => m.no === d.secili)) d.secili = genis.matches && sayfa.length ? sayfa[0].no : null;

    if (ara.value !== d.ara) ara.value = d.ara;
    secenekKoy(sehir, sehirler().map((s) => [s, s]));
    for (const [s, alan] of [[tur, "tur"], [sehir, "sehir"], [kaynak, "kaynak"], [sira, "sira"]]) { s.value = d[alan]; if (s !== sira) s.classList.toggle("alan__girdi--dolu", Boolean(d[alan])); }
    for (const r of kok.querySelectorAll(".secim input")) r.checked = d[r.name.slice(2)] === r.value;
    for (const b of gruplar.children) { b.firstChild.textContent = sayi(t.filter(GRUPLAR[b.dataset.grup].uyar).length); b.setAttribute("aria-pressed", String(b.dataset.grup === d.grup)); }
    adet.textContent = `${sayi(hepsi.length)} müşteri`;
    const ornek = hepsi.filter((m) => m.ornek).length, gercek = hepsi.length - ornek;
    dagilim.textContent = !hepsi.length ? "" : !gercek ? "Tamamı örnek kayıt" : !ornek ? "Tamamı gerçek kayıt" : `${sayi(ornek)} örnek, ${sayi(gercek)} gerçek`;
    temizle.hidden = !Object.keys(TEMIZ).some((k) => k !== "sayfa" && d[k] !== TEMIZ[k]);
    csv.replaceChildren(simge("indir"), "CSV indir");
    csv.disabled = !hepsi.length;

    defter.dataset.gorunum = d.gorunum;
    defter.classList.toggle("defter--bos", !hepsi.length);
    yer.replaceChildren(!hepsi.length ? bosluk() : d.gorunum === "kart" ? kartGorunumu(sayfa) : liste(sayfa));
    haritaCiz(hepsi);
    sayfaCiz(hepsi.length, sonSayfa);
    kartCiz();
  }

  function sayfaCiz(toplam, sonSayfa) {
    sayfalar.hidden = sonSayfa < 2;
    if (sayfalar.hidden) return;
    const git = (n, metin, etiket, kapali) => el("button", {
      type: "button", "aria-label": etiket, disabled: kapali,
      onclick: () => { ayarla({ sayfa: n }); (sayfalar.querySelector(`[aria-label="${etiket}"]:enabled`) ?? sayfalar.querySelector("button:enabled"))?.focus(); }
    }, metin);
    sayfalar.replaceChildren(
      el("p", {}, `${sayi((d.sayfa - 1) * BOY + 1)}–${sayi(Math.min(toplam, d.sayfa * BOY))} arası, toplam ${sayi(toplam)}`),
      git(d.sayfa - 1, simge("onceki"), "Önceki sayfa", d.sayfa === 1), el("span", {}, `${d.sayfa} / ${sonSayfa}`), git(d.sayfa + 1, simge("ileri"), "Sonraki sayfa", d.sayfa === sonSayfa));
  }

  function kartCiz(hata = null) {
    const m = bul(d.secili), ayrinti = m && kartlar.get(m.no), dar = !genis.matches;
    if (dar) kartYeri.replaceChildren();
    if (!dar || !m) sayfaPenceresi?.close();
    if (!m) { kartYeri.replaceChildren(); cizilen = null; return; }
    if (!ayrinti && !hata) { clearTimeout(bekle); bekle = setTimeout(() => ayrintiGetir(m.no), 120); } // hızlı yazarken her harfte istek gitmez
    const kart = musteriKarti({
      m, veri, kart: ayrinti,
      hata: hata && hataBildirimi(hata.message, () => ayrintiGetir(m.no)),
      profileGit: () => { donus = { ...d }; }, duzenle: () => formAc(m), arsivle: () => arsivAc(m), kapat: dar ? () => sayfaPenceresi?.close() : null
    });
    const eski = cizilen;
    if (eski?.m === m && eski.dar === dar && eski.eleman.isConnected && !hata && !eski.hata) { // kişi aynı: kart yerinde kalır, yalnızca yeni gelen ayrıntı yazılır
      if (eski.ayrinti !== ayrinti) { ayrintiyiYaz(eski.eleman, kart); eski.ayrinti = ayrinti; }
      return;
    }
    const odak = document.activeElement?.closest(".mkart") ? document.activeElement : null; // kart yeniden kurulunca odak aynı düğmede kalır
    cizilen = { m, ayrinti, dar, hata, eleman: kart };
    if (dar) sayfaPenceresi?.replaceChildren(kart, ...(bildirim.parentNode === sayfaPenceresi ? [bildirim] : []));
    else kartYeri.replaceChildren(kart);
    if (eski?.m.no !== m.no) {
      if (!dar && eski && !eski.dar) kartiUgurla(eski.eleman);
      kartiCanlandir(kart, m, eski?.m);
    }
    if (odak) (kart.querySelector(odak.dataset.is ? `[data-is="${odak.dataset.is}"]` : "h2") ?? kart.querySelector("h2")).focus({ preventScroll: true });
  }
  // Önceki kişinin kartı yenisinin üstünde eriyerek kaybolur.
  function kartiUgurla(eleman) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    eleman.querySelector("h2").removeAttribute("id");
    eleman.removeAttribute("aria-labelledby");
    eleman.setAttribute("aria-hidden", "true");
    eleman.inert = true;
    eleman.classList.remove("mkart--gelis");
    eleman.classList.add("mkart--giden");
    kartYeri.append(eleman);
    setTimeout(() => eleman.remove(), 340);
  }
  async function ayrintiGetir(no) {
    const bu = ++istek;
    try { const kart = await api(`musteri?no=${no}`); if (bu !== istek || d.secili !== no) return; kartlar.set(no, kart); kartCiz(); } catch (e) { if (e.name !== "AbortError" && bu === istek && d.secili === no) kartCiz(e); }
  }

  /* --- Eylemler --- */
  function ayarla(yeni) {
    const odak = document.activeElement?.closest("th")?.cellIndex; // başlıktan sıralayınca odak aynı başlıkta kalır
    Object.assign(d, "sayfa" in yeni ? {} : { sayfa: 1 }, yeni);
    ciz();
    if (yeni.sira && odak >= 0) yer.querySelector(`thead th:nth-child(${odak + 1}) button`)?.focus();
  }
  function sec(no) {
    const klavye = yer.contains(document.activeElement) && document.activeElement.matches("button");
    if (no !== d.secili) { // satırın koyulaşması yumuşar
      yer.classList.add("defter__yer--secim");
      clearTimeout(secimSuresi);
      secimSuresi = setTimeout(() => yer.classList.remove("defter__yer--secim"), 500);
    }
    d.secili = no;
    if (!genis.matches && !sayfaPenceresi) {
      sayfaPenceresi = el("dialog", { class: "mkart-pencere", "aria-labelledby": "mkart-ad", onclose: () => { if (bildirim.parentNode !== kok) kok.append(bildirim); sayfaPenceresi?.remove(); sayfaPenceresi = null; if (!genis.matches) { d.secili = null; ciz(); yer.querySelector(`tr[data-no="${no}"] button, button[data-no="${no}"]`)?.focus({ preventScroll: true }); } } });
      document.body.append(sayfaPenceresi);
      ciz();
      sayfaPenceresi.showModal();
      sayfaPenceresi.querySelector("h2").focus();
      return;
    }
    ciz();
    if (klavye) yer.querySelector(`tr[data-no="${no}"] button, button[data-no="${no}"]`)?.focus({ preventScroll: true });
  }
  async function yenile() { veri = await api("musteriler"); kartlar.clear(); istek++; harita = null; }
  function bildir(metin, eylem) {
    (sayfaPenceresi?.open ? sayfaPenceresi : kok).append(bildirim); // açık pencerenin arkasında kalmaz
    bildirimYaz(metin, eylem);
  }
  async function formAc(m) {
    if (aciliyor) return;
    let guncel = null;
    if (m) { // form her zaman son bilgilerle açılır; başkasının değişikliğinin üstüne eskisi yazılmaz
      aciliyor = true;
      try { guncel = await api(`musteri?no=${m.no}`); } catch (e) { if (e.name !== "AbortError") bildir(e.message); return; } finally { aciliyor = false; }
      if (d.secili !== m.no || !kok.isConnected) return;
    }
    const form = musteriFormu({
      m, kart: guncel, veri, sehirler: sehirler(),
      kaydet: async (govde) => {
        const { no } = await api("musteri-kaydet", govde);
        // Kayıt yazıldı: liste yenilenemese de form kapanır, yoksa ikinci basışta aynı kişi yeniden eklenir.
        if (!kok.isConnected) return;
        try { await yenile(); } catch { bildir("Kaydedildi ama liste yenilenemedi. Sayfayı yenile."); return; }
        if (!m) Object.assign(d, TEMIZ, { sira: "yeni" }); // yeni kayıt en üstte görünür
        if (m || genis.matches) d.secili = no;
        ciz();
        bildir(m ? `${bul(no).ad} güncellendi.` : `${bul(no).ad} eklendi. Kayıt no K-${no}.`);
      }
    });
    form.addEventListener("close", () => { if (document.activeElement === document.body) (document.querySelector('.mkart [data-is="duzenle"]') ?? ara).focus({ preventScroll: true }); });
  }
  async function arsivYaz(m, arsiv) {
    await api("musteri-arsiv", { no: m.no, arsiv });
    if (!kok.isConnected) return;
    try { await yenile(); } catch { bildir("Kaydedildi ama liste yenilenemedi. Sayfayı yenile."); return; }
    ciz();
    bildir(arsiv ? `${m.ad} arşivlendi.` : `${m.ad} yeniden aktif listede.`, arsiv ? () => geriAl(m) : null);
  }
  const geriAl = (m) => arsivYaz(m, false).catch((e) => bildir(e.message));
  const arsivAc = (m) => (m.durum === "arsiv" ? geriAl(m) : arsivOnayi({ m, tutar: veri.tutar, arsivle: () => arsivYaz(m, true) }));
  function indir() {
    const adres = URL.createObjectURL(new Blob([csvYap(suzulen(), veri)], { type: "text/csv;charset=utf-8" }));
    el("a", { href: adres, download: `musteriler-${new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date())}.csv` }).click();
    setTimeout(() => URL.revokeObjectURL(adres), 1000);
    bildir(`${sayi(suzulen().length)} müşteri indirildi. Dosyada telefon ve e-posta yok.`);
  }

  const kok = el("div", { class: "musteriler" },
    el("div", { class: "sahne musteriler__ust" },
      el("div", { class: "mara" }, el("label", { class: "mara__kutu" }, simge("ara"), ara),
        el("button", { class: "dugme mara__ekle", type: "button", onclick: () => formAc() }, simge("arti"), "Yeni müşteri")),
      haritaBolumu, gruplar),
    el("div", { class: "kirilimlar musteriler__alt" },
      suzgec,
      el("div", { class: "sonuc" }, el("div", {}, adet, dagilim), temizle, ikili("gorunum", "Görünüm", GORUNUMLER), csv),
      defter),
    bildirim);
  genis.addEventListener("change", function degisti() { if (kok.isConnected) ciz(); else genis.removeEventListener("change", degisti); });
  ciz();
  if (haritaBekliyor) {
    haritaCanlandir();
    // Kapalı hâli bir kez çizilsin ki açılış geçişi görünsün.
    let deneme = 0;
    const ac = () => {
      if (!haritaBekliyor || deneme++ > 120) return;
      if (!kok.isConnected) { requestAnimationFrame(ac); return; }
      requestAnimationFrame(() => { haritaCanlandir(); haritaBekliyor = false; ciz(); });
    };
    requestAnimationFrame(ac);
  }
  return [kok];
}
