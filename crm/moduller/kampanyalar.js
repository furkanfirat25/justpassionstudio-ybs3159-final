// Kampanyalar ekranı: yıl kadranıyla açılır. Bir kampanyaya basınca kadran ona döner, telefondaki mesajı ve dört sayısı yanında belirir.
import { el, simge, bildirimAlani, bosDurum, hataBildirimi, rozet, sayi, lira } from "../ortak.js";
import { kayitListesi, kisiAdi } from "./liste.js";
import { gunAy, tamTarih, gunSaat, gunu } from "./profil-olaylari.js";
import { yilKadrani } from "./yil-kadrani.js";
import { kampanyaTelefonu } from "./kampanya-telefonu.js";
import { kampanyaFormu } from "./kampanya-formu.js";

export const karsilama = true;
export const kayitPenceresi = true; // #/kampanyalar/6 o kampanyayı açık getirir

const etiketli = (ad, ...icerik) => el("span", { "data-ad": ad }, ...icerik); // başlık satırı görünmeyen telefonda adı yanında taşır
const DURUM = { hazir: "Gönderilmedi", suruyor: "Sürüyor", bitti: "Bitti" };
const oranYaz = (o) => (o === null ? "—" : `%${sayi(o, Number.isInteger(o) ? 0 : 1)}`), azalt = matchMedia("(prefers-reduced-motion: reduce)");
const sonGun = (k) => new Date(Date.parse(k.bitis) - 1).toISOString();
const buYil = String(new Date().getFullYear()), yili = (z) => gunu(z).slice(0, 4);
const aralik = (k) => { // yıl yalnızca karışabilecekse yazılır
  if (k.durum === "hazir") return "—";
  const a = yili(k.baslangic), b = yili(sonGun(k)), bas = a === b ? gunAy(k.baslangic) : tamTarih(k.baslangic);
  return `${bas} – ${a === b && a === buYil ? gunAy(sonGun(k)) : tamTarih(sonGun(k))}`;
};

export async function ciz({ api, kayit }) {
  let veri = await api("kampanyalar"), secili = null, ayrinti = null, istek = 0, eylem = null, liste = null;
  let yil = veri.yillar[0].yil;
  const { kok: bildirim, goster } = bildirimAlani(), bul = (no) => veri.kayitlar.find((k) => k.no === no);
  const kadran = yilKadrani({ sec: (no) => ac(no) });

  /* --- Koyu alan --- */
  const yilYazi = el("div", { class: "kamp__yil" }), telefonYeri = el("div", { class: "kamp__telefon" }), sonuc = el("div", { class: "kamp__sonuc", tabindex: "-1" }), mesaj = el("div", { class: "kamp__mesaj" }, telefonYeri, sonuc);
  const alan = el("div", { class: "kamp__alan" }, kadran.kok, yilYazi, mesaj);
  const sol = el("div", { class: "kamp__sol" }), sahne = el("section", { class: "sahne kampanya", "aria-label": "Kampanyalar" });
  const yeniDugme = el("button", { class: "dugme sip-yeni", type: "button", onclick: () => formAc() }, simge("arti"), "Yeni kampanya");
  sahne.append(el("div", { class: "kamp__ust" }, sol, yeniDugme), alan);
  const alt = el("div", { class: "kamp__alt" });

  function ustCiz() {
    if (secili === null) {
      sol.replaceChildren(...(veri.yillar.length > 1 ? [el("label", { class: "kamp__secim" }, el("span", { class: "gizli" }, "Yıl"), el("select", { class: "sip-secim", onchange: (o) => { yil = Number(o.target.value); yilCiz(); kadran.ac(); } }, veri.yillar.map((y) => el("option", { value: y.yil, selected: y.yil === yil }, y.yil))))] : []));
      return;
    }
    const sira = [...veri.kayitlar].reverse(), i = sira.findIndex((k) => k.no === secili), gez = (yon, ad, isim) => el("button", { class: "kamp__ok", type: "button", "aria-label": ad, "data-odak": isim, disabled: !sira[i + yon], onclick: () => ac(sira[i + yon].no, yon) }, simge(isim));
    const odak = sol.contains(document.activeElement) ? document.activeElement.dataset.odak : null;
    sol.replaceChildren(el("button", { class: "dugme kamp__geri", type: "button", "data-odak": "yil", onclick: () => kapat() }, simge("geri"), `${yil} yılına dön`), el("div", { class: "kamp__gez" }, gez(-1, "Önceki kampanya", "onceki"), el("span", {}, `${i + 1} / ${sira.length}`), gez(1, "Sonraki kampanya", "ileri")));
    if (odak) (sol.querySelector(`[data-odak="${odak}"]:enabled`) ?? sol.querySelector("[data-odak='yil']")).focus({ preventScroll: true });
  }

  // Başlık elle yazılmaz: kampanya günleri ile hemen önceki aynı uzunluktaki günlerin ortalaması karşılaştırılır.
  function yilCiz() {
    const y = veri.yillar.find((x) => x.yil === yil), k = veri.kayitlar.filter((x) => x.durum !== "hazir" && gunu(x.baslangic).startsWith(String(yil)));
    const { icinde, once } = y.kiyas, fark = icinde !== null && once ? icinde / once - 1 : null;
    const baslik = fark === null ? (k.length ? "Kampanya günleri yeni başladı." : "Bu yıl kampanya yok.") : fark > 0.2 ? "Kampanya günlerinde daha çok sipariş geldi." : fark > 0.03 ? "Kampanya günlerinde biraz daha çok sipariş geldi." : fark < -0.03 ? "Kampanya günlerinde sipariş artmadı." : "Kampanya günlerinde sipariş aynı kaldı.";
    const ort = (n, metin, sinif) => el("p", { class: sinif ?? "" }, el("strong", {}, n === null ? "—" : sayi(n, 1)), el("span", {}, metin));
    const bitenler = k.filter((x) => x.durum === "bitti" && !x.az && x.oran), enCok = Math.max(0, ...bitenler.map((x) => x.oran)), iyiler = bitenler.filter((x) => x.oran === enCok);
    yilYazi.replaceChildren(el("div", {}, el("h2", {}, baslik), iyiler.length ? el("p", { class: "kamp__eniyi" }, "En yüksek dönüşüm ", el("b", {}, oranYaz(enCok)), `: ${new Intl.ListFormat("tr").format(iyiler.map((x) => x.ad))}.`) : null, el("p", {}, "Her çizgi bir gün, boyu o günkü sipariş. Amber günlere bas, kampanyanın mesajını ve sonucunu gör.")),
      el("div", { class: "kamp__ortalama" }, ort(icinde, "günde sipariş, kampanya günlerinde"), ort(once, "günde sipariş, hemen öncesinde", "kamp__soluk")));
    kadran.veriYaz({
      yil, gunler: y.gunler, bugun: veri.bugun, toplam: k.reduce((n, x) => n + x.siparis, 0), kampanyalar: k.map((x) => ({ no: x.no, ad: x.ad, gun: x.gun, oran: x.oran, suruyor: x.durum === "suruyor", enIyi: iyiler.includes(x), baslangic: gunu(x.baslangic) })),
      etiket: `${yil} yılının günlük siparişleri ve ${k.length} kampanya. Kampanya günlerinde ortalama ${icinde === null ? "hesaplanmadı" : sayi(icinde, 1)}, hemen öncesinde ${once === null ? "hesaplanmadı" : sayi(once, 1)} sipariş. Kampanyalar alttaki listede yazıyla durur.`
    });
  }

  const say = (e, hedef) => { // sayı sıfırdan yumuşakça gelir
    if (azalt.matches || !hedef) { e.textContent = sayi(hedef); return e; }
    let bas = 0;
    const kare = (an) => { bas ||= an; const t = Math.min(1, (an - bas) / 900); e.textContent = sayi(Math.round(hedef * (1 - (1 - t) ** 4))); if (t < 1 && (e.isConnected || an - bas < 200)) requestAnimationFrame(kare); else e.textContent = sayi(hedef); };
    e.textContent = "0";
    requestAnimationFrame(kare);
    return e;
  };

  function sonucCiz(k, canli) {
    const kanal = veri.kanallar[k.kanal], hazir = k.durum === "hazir";
    const adim = (n, ad, not, vurgu, ek) => el("li", { class: vurgu ? "kamp__adim kamp__adim--son" : "kamp__adim" }, canli ? say(el("strong", {}), n) : el("strong", {}, sayi(n)), el("p", {}, el("b", {}, ad), el("span", ek ?? {}, not)));
    const bas = [el("h2", {}, k.ad), el("p", { class: "kamp__ozet" }, `${kanal}, ${veri.hedefler[k.hedef]}${hazir ? "" : `, ${aralik(k)}`}`, k.durum === "bitti" ? null : rozet(DURUM[k.durum], true))];
    if (k.durum === "hazir") {
      sonuc.replaceChildren(...bas, el("ol", { class: "kamp__adimlar" }, adim(k.hedeflenen, "müşterinin izni var", "\u00a0", true, { class: "kamp__izinsiz" })),
        el("p", { class: "kamp__yonerge" }, "Sistem mesaj göndermez. Mesajı sen gönder, sonra buraya işaretle. Dönüşüm süresi o anda başlar."), hazirEylem(k));
      izinsizYaz(k);
      return;
    }
    const gitmeyen = k.hedeflenen - k.ulasan;
    sonuc.replaceChildren(...bas, el("ol", { class: "kamp__adimlar" },
      adim(k.hedeflenen, "müşterinin izni vardı", "\u00a0", false, { class: "kamp__izinsiz" }),
      adim(k.ulasan, k.ornek ? "kişiye ulaştı" : "kişiye gönderildi", gitmeyen ? `${sayi(gitmeyen)} mesaj ulaşmadı` : "Ulaşmayanı alttaki listeden işaretle"),
      adim(k.ilgilenen, "kişi ilgilendi", "Yanıt yazdı ya da siteye girdi"),
      adim(k.donen, "kişi sipariş verdi", k.durum === "suruyor" ? `Süre ${gunAy(sonGun(k))} günü doluyor` : `Mesajdan sonraki ${k.gun} gün içinde`, true)),
    el("div", { class: "kamp__oran" }, el("strong", {}, oranYaz(k.oran)), el("p", {}, el("b", {}, k.durum === "suruyor" ? "Şimdilik dönüşüm" : "Dönüşüm"), `${sayi(k.donen)} sipariş veren ÷ ${sayi(k.ulasan)} ulaşılan`, k.az ? el("span", {}, "Az kişi, oran kolay değişir.") : null)));
    izinsizYaz(k);
  }
  // İzinsiz sayısı ayrıntıyla sonradan gelir. Yalnızca o satır değişir; akan sayılar ve sorulan onay yerinde kalır.
  function izinsizYaz(k) {
    if (ayrinti?.no !== k.no) return;
    const n = ayrinti.izinsiz, e = sonuc.querySelector(".kamp__izinsiz");
    if (e) e.textContent = !n ? "Grupta izinsiz kişi yok" : k.durum === "hazir" ? `${sayi(n)} kişinin ${veri.kanallar[k.kanal]} izni yok, listeye alınmadı` : `${sayi(n)} kişinin izni yoktu, yazılmadı`;
  }

  function hazirEylem(k) {
    if (eylem?.no === k.no) return eylem.kutu; // sorulan onay ekran yenilenince silinmez
    const kutu = el("div", { class: "kamp__eylem" }), dugme = (metin, tik, sinif = "kamp__cizgi") => el("button", { class: `dugme ${sinif}`, type: "button", onclick: tik }, metin);
    const ilk = () => kutu.replaceChildren(dugme("Mesajları gönderdim", () => sor("Mesajları gerçekten gönderdin mi? Bu işaret geri alınmaz.", "Evet, gönderdim", () => isle("kampanya-gonderildi", "Gönderildi sayıldı, dönüşüm süresi başladı.")), "sip-yeni"), dugme("Kampanyayı sil", () => sor("Kampanya ve müşteri listesi silinsin mi?", "Evet, sil", () => isle("kampanya-sil", "Kampanya silindi.", true))));
    const sor = (soru, evet, is) => { const e = dugme(evet, async () => { if (e.disabled) return; e.disabled = true; await is(); }, "sip-yeni"); kutu.replaceChildren(el("p", { role: "status" }, soru), e, dugme("Vazgeç", () => { ilk(); kutu.querySelector("button").focus(); })); e.focus(); };
    const isle = async (yol, soz, silindi) => {
      try { await api(yol, { no: k.no }); } catch (e) { eylem = null; if (e.name !== "AbortError") goster(e.message); await yenile(); return; }
      eylem = null;
      if (!burada()) return;
      goster(soz);
      const buradaydi = secili === k.no;
      if (silindi) { if (buradaydi) kapat(); await yenile(); if (buradaydi && burada()) yeniDugme.focus({ preventScroll: true }); return; }
      await yenile();
      if (secili !== k.no || !burada()) return;
      yiliAc(bul(k.no)); ustCiz();
      telefonKoy(bul(k.no), 0); kadran.odakla(k.no); sonuc.focus({ preventScroll: true });
    };
    ilk();
    eylem = { no: k.no, kutu };
    return kutu;
  }

  function telefonKoy(k, yon) {
    const yeni = kampanyaTelefonu({ ...k, kanalAdi: veri.kanallar[k.kanal], zaman: k.durum === "hazir" ? null : k.baslangic }), eski = telefonYeri.lastElementChild;
    if (azalt.matches || !yon || !eski) { telefonYeri.replaceChildren(yeni); return; }
    const kay = (e, a, b, bitince) => { const h = e.animate([a, b], { duration: 720, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" }); if (bitince) h.finished.then(bitince, bitince); };
    for (const e of [...telefonYeri.children].slice(0, -1)) e.remove();
    eski.classList.add("telefon--giden");
    telefonYeri.append(yeni);
    kay(eski, { opacity: 1 }, { opacity: 0, transform: `translateY(${-14 * yon}%) rotateY(-9deg) scale(0.9)` }, () => eski.remove());
    kay(yeni, { opacity: 0, transform: `translateY(${16 * yon}%) rotateY(-26deg) scale(0.92)` }, { opacity: 1 });
  }

  /* --- Açık alan --- */
  function altCiz() {
    if (secili === null) {
      liste = null;
      alt.replaceChildren(veri.kayitlar.length ? el("h2", {}, "Bütün kampanyalar") : "", kayitListesi({
        baslik: "Kampanyalar", veri: { kayitlar: veri.kayitlar, toplam: veri.kayitlar.length }, ilk: "", durumlar: { hazir: DURUM.hazir, suruyor: DURUM.suruyor, bitti: DURUM.bitti }, satirAc: (k) => ac(k.no),
        ipucu: "Kampanya adı ya da kanal", aranan: (k) => `${k.ad} ${veri.kanallar[k.kanal]}`,
        sutunlar: [
          { ad: "Kampanya", yer: "no", deger: (k) => el("button", { type: "button", "data-no": k.no, onclick: () => ac(k.no) }, k.ad) },
          { ad: "Kanal", yer: "kim", deger: (k) => veri.kanallar[k.kanal] },
          { ad: "Tarih", yer: "ne", deger: (k) => el("span", { class: "kamp__tarih" }, aralik(k)) },
          { ad: "Ulaşılan", yer: "gun", deger: (k) => etiketli("Ulaşılan", sayi(k.ulasan)) },
          { ad: "İlgilenen", yer: "adet", deger: (k) => etiketli("İlgilenen", sayi(k.ilgilenen)) },
          { ad: "Sipariş veren", yer: "zaman", deger: (k) => etiketli("Sipariş veren", sayi(k.donen)) },
          { ad: "Dönüşüm", yer: "durum", deger: (k) => (k.durum === "hazir" ? rozet(DURUM.hazir, true) : el("b", { class: "kamp__yuzde" }, oranYaz(k.oran), k.durum === "suruyor" ? el("small", {}, "sürüyor") : k.az ? el("small", {}, "az kişi") : null)) }
        ],
        bos: { baslik: "Henüz kampanya yok", metin: "\"Yeni kampanya\" ile mesajını yaz; yalnızca o kanalda izin vermiş müşteriler listeye girer." }
      }), bildirim);
      return;
    }
    const k = bul(secili), a = ayrinti?.no === k.no ? ayrinti : null, kart = (deger, ad, metin) => el("div", { class: "kamp__kural" }, el("dt", {}, ad), el("dd", {}, el("strong", {}, deger), el("p", {}, metin)));
    const kurallar = k.durum === "hazir" ? [] : [
      el("h2", {}, "Bu sonuç nasıl hesaplandı?"),
      el("dl", { class: veri.tutar ? "kamp__kurallar kamp__kurallar--dort" : "kamp__kurallar" },
        kart(oranYaz(k.oran), "Dönüşüm oranı", `${sayi(k.donen)} ÷ ${sayi(k.ulasan)}: sipariş veren kişi, mesajın ulaştığı kişiye bölünür.${k.siparis > k.donen ? ` ${sayi(k.siparis)} sipariş geldi, iki kez alan bir kez sayıldı.` : " İki kez alan bir kez sayılır."}`),
        kart(`${k.gun} gün`, "Hangi sipariş sayılır?", `Mesaj ulaştıktan sonraki ${k.gun} gün içinde onaylanan. İptal ve tam iade sayılmaz, sonradan iptal edilirse oran da düşer.`),
        kart("Son mesaj", "İki kampanya çakışırsa?", "Sipariş, müşteriye en son ulaşan mesaja yazılır. Bir sipariş iki kampanyaya birden sayılmaz."),
        veri.tutar ? kart(k.roi === null ? "Hesaplanamaz" : `%${sayi(k.roi)}`, "Satışa göre ROI", k.roi === null ? `${k.roiEngeli} Eksik bilgiyle oran yazılmaz.` : `(${lira(k.satis)} satış − ${lira(k.maliyet)} maliyet) ÷ maliyet. Ürünün kendi maliyeti girilmediği için kâr değildir.`) : null),
      el("p", { class: "kamp__uyari" }, k.ornek ? "Bu bir örnek kampanya, kimseye gerçek mesaj gitmedi. " : "Sistem mesaj göndermez, mesajları sen gönderip işaretledin. ", "Bu kişilerin bir kısmı mesaj gelmeseydi de alırdı. Oran, mesajdan sonra alanları gösterir; mesaj yüzünden aldıklarını kanıtlamaz.")
    ];
    // Aynı kampanya yenilenince liste yeniden kurulmaz: arama, sekme ve sayfa olduğu gibi kalır.
    const kimlik = `${k.no} ${k.durum === "hazir"}`;
    if (liste?.kimlik !== kimlik) {
      liste = { kimlik, kural: el("div", { class: "kamp__kutu" }), kutu: el("div", {}, el("p", { class: "yukleniyor", role: "status" }, "Müşteriler yükleniyor")), kok: null };
      alt.replaceChildren(liste.kural, el("h2", {}, k.durum === "hazir" ? "Listedeki müşteriler" : "Kimlere ulaştı?"), liste.kutu, bildirim);
    }
    liste.kural.replaceChildren(...kurallar);
    if (!a) return;
    if (!liste.kok) { liste.kok = kisiListesi(k, a); liste.kutu.replaceChildren(liste.kok); return; }
    const odak = document.activeElement?.closest?.("[data-kisi]")?.dataset.kisi;
    liste.kok.yenile({ kayitlar: a.kisiler, toplam: a.kisiler.length });
    if (odak) (liste.kok.querySelector(`[data-kisi="${odak}"]`) ?? liste.kok.querySelector("[data-kisi]") ?? liste.kok.querySelector("input")).focus({ preventScroll: true });
  }

  function kisiListesi(k, a) {
    const giden = k.durum !== "hazir";
    const DURUMLAR = { yok: "Yanıt yok", yanit: "Yanıt verdi", ulasmadi: "Ulaşmadı" };
    const isaret = (m) => el("select", { class: "kamp__yanit", "data-kisi": m.musteri, "aria-label": `${m.ad}, yanıt durumu`, onchange: async (o) => {
      const secilen = o.target.value;
      try { await api("kampanya-isaret", { no: k.no, musteri: m.musteri, isaret: secilen }); goster(`${m.ad}: ${DURUMLAR[secilen]}`); } catch (e) { if (e.name !== "AbortError") goster(e.message); }
      if (burada()) await yenile();
    } }, Object.entries(DURUMLAR).map(([id, ad]) => el("option", { value: id, selected: id === (!m.ulasti ? "ulasmadi" : m.ilgi ? "yanit" : "yok") }, ad)));
    return kayitListesi({
      baslik: "Kampanyadaki müşteriler", veri: { kayitlar: a.kisiler, toplam: a.kisiler.length }, ilk: giden && k.donen ? "donen" : "",
      durumlar: giden ? { donen: ["Sipariş verenler", (m) => m.siparis], ilgi: ["İlgilenenler", (m) => m.ilgi], ulasan: ["Ulaşılanlar", (m) => m.ulasti], ulasmayan: ["Ulaşmayanlar", (m) => !m.ulasti] } : {},
      ipucu: "Müşteri adı", aranan: (m) => m.ad,
      sutunlar: giden ? [
        { ad: "Müşteri", yer: "kim", deger: kisiAdi },
        { ad: k.ornek ? "Mesaj ulaştı" : "Mesaj gitti", yer: "ne", deger: (m) => etiketli(k.ornek ? "Mesaj ulaştı" : "Mesaj gitti", m.ulasti ? gunSaat(m.ulasti) : "Ulaşmadı") },
        { ad: k.ornek ? "İlgilendi" : "Yanıtı", yer: "gun", deger: (m) => etiketli(k.ornek ? "İlgilendi" : "Yanıtı", !k.ornek ? isaret(m) : m.ilgi ? gunSaat(m.ilgi) : m.ulasti ? "Yanıt yok" : "—") },
        { ad: "Sipariş", yer: "zaman", deger: (m) => etiketli("Sipariş", m.siparis ? el("a", { href: `#/siparisler/${m.siparis}` }, `${m.siparis}, ${gunAy(m.siparisZamani)}`) : "—") }
      ] : [{ ad: "Müşteri", yer: "kim", deger: kisiAdi }, { ad: "İzin", yer: "ne", deger: () => `${veri.kanallar[k.kanal]} izni var` }],
      bos: { baslik: "Listede kimse yok", metin: "Bu kampanyada kayıtlı müşteri kalmamış." }
    });
  }

  /* --- Geçişler --- */
  // Yanıtı beklerken başka ekrana geçilmişse adrese ve odağa dokunulmaz.
  const burada = () => sahne.isConnected && location.hash.startsWith("#/kampanyalar");
  function yiliAc(k) { const y = Number(yili(k.baslangic)); if (k.durum !== "hazir" && y !== yil && veri.yillar.some((x) => x.yil === y)) { yil = y; yilCiz(); } }
  function gorunum() {
    const acik = secili !== null;
    sahne.classList.toggle("kampanya--mesaj", acik);
    mesaj.inert = !acik;
    yilYazi.inert = acik;
    kadran.kok.inert = acik;
    kadran.kok.setAttribute("aria-hidden", String(acik));
  }
  async function ayrintiAl() {
    const bu = ++istek, no = secili;
    try {
      const a = await api(`kampanya?no=${no}`);
      if (bu !== istek || secili !== no) return;
      ayrinti = a;
      izinsizYaz(bul(no));
      altCiz();
    } catch (e) {
      if (e.name === "AbortError" || bu !== istek) return;
      if (liste && !liste.kok) liste.kutu.replaceChildren(hataBildirimi(e.message, ayrintiAl)); else goster(e.message);
    }
  }
  const adresYaz = (no) => { const yeni = no === null ? "#/kampanyalar" : `#/kampanyalar/${no}`; if (location.hash !== yeni) history.pushState(null, "", yeni); };
  function ac(no, yon = 0, hemen = false) {
    const k = bul(no);
    if (!k) return;
    const ilk = secili === null;
    yiliAc(k);
    secili = no;
    ayrinti = null;
    eylem = null;
    if (!hemen) adresYaz(no);
    ustCiz(); telefonKoy(k, ilk ? 0 : yon); sonucCiz(k, true); altCiz(); gorunum();
    kadran.odakla(no, hemen);
    ayrintiAl();
    if (ilk && !hemen) { sonuc.focus({ preventScroll: true }); if (sahne.getBoundingClientRect().top < -40 || matchMedia("(max-width: 759px)").matches) sahne.scrollIntoView({ block: "start", behavior: azalt.matches ? "auto" : "smooth" }); }
  }
  function kapat() {
    const no = secili;
    secili = null;
    istek++;
    adresYaz(null);
    ustCiz(); altCiz(); gorunum();
    kadran.odakla(null);
    alt.querySelector(`[data-no="${no}"]`)?.focus({ preventScroll: true });
  }
  async function yenile() {
    try {
      veri = await api("kampanyalar");
      if (!burada()) return;
      if (!veri.yillar.some((y) => y.yil === yil)) yil = veri.yillar[0].yil;
      if (secili !== null && !bul(secili)) { secili = null; adresYaz(null); gorunum(); kadran.odakla(null); }
      yilCiz(); ustCiz();
      if (secili !== null) { sonucCiz(bul(secili), false); await ayrintiAl(); } else altCiz();
    } catch (e) { if (e.name !== "AbortError") goster(`Ekran yenilenemedi. ${e.message}`); }
  }
  let aciliyor = false;
  async function formAc() {
    if (aciliyor) return;
    aciliyor = true;
    try { await kampanyaFormu({ api, acildi: async (no) => { await yenile(); if (sahne.isConnected) ac(no); } }); } catch (e) { if (e.name !== "AbortError") goster(e.message); }
    aciliyor = false;
  }

  yilCiz(); ustCiz(); altCiz(); gorunum();
  const istenen = kayit ? Number(kayit) : null;
  if (istenen !== null && bul(istenen)) ac(istenen, 0, true);
  else {
    if (istenen !== null) { history.replaceState(null, "", "#/kampanyalar"); alt.prepend(bosDurum({ baslik: "Bu kampanya yok", metin: "Silinmiş ya da numarası yanlış olabilir. Bütün kampanyalar burada." })); }
    kadran.ac();
  }
  return [sahne, alt];
}
