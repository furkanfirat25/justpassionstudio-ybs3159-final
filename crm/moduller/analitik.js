// Analitik ekranı: müşteri grupları (RFM). 3B harita, seçilen grubun kartı, yılı oynatan çubuk; altında gruplar, müşteriler ve puan kuralları.
import { el, simge, bildirimAlani, sayi, lira } from "../ortak.js";
import { kayitListesi, kisiAdi } from "./liste.js";
import { musteriKabartmasi } from "./musteri-kabartmasi.js";
import { kampanyaFormu } from "./kampanya-formu.js";

export const karsilama = true;
export const kayitPenceresi = true; // #/analitik/sampiyon o grubu yakından açar

const AY = new Intl.DateTimeFormat("tr-TR", { month: "long", year: "numeric", timeZone: "Europe/Istanbul" });
const azalt = matchMedia("(prefers-reduced-motion: reduce)");
const yuzde = (n) => `%${sayi(n, n > 0 && n < 1 ? 1 : 0)}`;
// "%47'sini": ek, sayının okunuşuna uyar.
const EK = { 1: "ini", 2: "sini", 3: "ünü", 4: "ünü", 5: "ini", 6: "sını", 7: "sini", 8: "ini", 9: "unu" }, ONLAR = { 10: "unu", 20: "sini", 30: "unu", 40: "ını", 50: "sini", 60: "ını", 70: "ini", 80: "ini", 90: "ını", 100: "ünü" };
const yuzdesini = (n) => `${yuzde(n)}'${EK[n % 10] ?? ONLAR[n] ?? "ını"}`;
const BOS = { id: "bos", ad: "Henüz almadı", kim: "Kaydı var, geçerli siparişi yok. Puan almaz.", oneri: "Teklif isteyip vazgeçmiş olabilir. Tek parçayla başlayabileceğini söyle." };

export async function ciz({ api, kayit }) {
  const veri = await api("rfm"), son = veri.kareler.length - 1, bugun = veri.kareler[son];
  const { kok: bildirim, goster } = bildirimAlani();
  const uyesi = (id) => { const h = id === "bos" ? "h" : String(veri.gruplar.findIndex((g) => g.id === id)); return (m) => m.yol[son] === h; };
  const hic = veri.kayitlar.filter(uyesi("bos")).length, puanli = veri.kayitlar.length - hic;
  const enBuyuk = (k) => { const d = k.tutar ?? k.sayi; return veri.gruplar[d.indexOf(Math.max(...d))].id; };
  const gecerli = (id) => id === "bos" || veri.gruplar.some((g) => g.id === id);
  let secili = gecerli(kayit) ? kayit : enBuyuk(bugun), yakin = gecerli(kayit), kare = son, oynuyor = 0;

  /* --- Sahne --- */
  const kart = el("div", { class: "rfm__kart", role: "region", "aria-label": "Seçilen grup", tabindex: "-1" }), alan = el("div", { class: "rfm__alan" });
  const baslik = el("h2"), altBaslik = el("p");
  // Başlık haritanın gösterdiği ayı anlatır; yıl oynarken bugünün rakamı durmaz.
  function baslikYaz(ay) {
    const k = veri.kareler[kare], i = veri.gruplar.findIndex((g) => g.id === enBuyuk(k)), dun = kare !== son;
    baslik.textContent = !puanli ? "Harita ilk siparişle dolacak" : !k.sayi[i] ? "Henüz sipariş yoktu" : veri.tutar ? `${sayi(k.sayi[i])} müşteri, satışın ${yuzdesini(Math.round(k.pay[i]))} getiriyor${dun ? "du" : ""}` : `En kalabalık grup: ${veri.gruplar[i].ad}`;
    altBaslik.textContent = dun ? `${ay}, ${veri.gruplar[i].ad}` : "Bir gruba bas, ne yapacağını gör.";
  }
  const geri = el("button", { class: "dugme kamp__geri rfm__geri", type: "button", onclick: () => sec(null) }, simge("geri"), "Haritanın tamamı");
  const ust = el("div", { class: "rfm__ust" }, el("div", { class: "rfm__baslik" }, baslik, altBaslik), geri);
  const yedek = () => alan.replaceChildren(el("p", { class: "rfm__yedek" }, "Bu tarayıcı 3B haritayı açamadı. Bütün gruplar aşağıdaki tabloda."));
  // Çizim ekran kartında düşerse harita iki kez yeniden kurulur; yine olmazsa tabloya yönlendirilir.
  let harita = null, deneme = 0;
  function haritaKur() {
    harita = musteriKabartmasi({ veri, sec: (id) => sec(id), kartEni: () => (kart.offsetWidth || 300), bozuldu: (dustu) => {
      harita = null;
      if (!dustu || ++deneme > 2) { yedek(); return; }
      setTimeout(() => { if (!alan.isConnected) return; haritaKur(); harita?.kareYaz(kare); harita?.odakla(secili, yakin); }, 600);
    } });
    if (harita) alan.replaceChildren(harita.kok);
  }
  haritaKur();

  /* --- Yılı oynat --- */
  const ayYazi = el("output", { class: "rfm__ay" }), cubuk = el("input", { type: "range", min: 0, max: son, step: 1, value: son, "aria-label": "Haritanın gösterdiği ay", oninput: () => { dur(); kareSec(Number(cubuk.value)); } });
  const oynat = el("button", { class: "dugme rfm__oynat", type: "button", onclick: () => (oynuyor ? dur() : basla()) });
  const zaman = el("div", { class: "rfm__zaman" }, oynat, el("div", { class: "rfm__cubuk" }, cubuk, el("div", { class: "rfm__aylar", "aria-hidden": "true" }, veri.kareler.map((k, i) => el("span", {}, i === son ? "Bugün" : AY.format(new Date(k.an)).slice(0, 3))))), ayYazi);
  const oynatYaz = () => { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"), s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "simge"); s.setAttribute("aria-hidden", "true"); p.setAttribute("fill", "currentColor"); p.setAttribute("d", oynuyor ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 4.8v14.4L19.5 12z"); s.append(p); oynat.replaceChildren(s, oynuyor ? "Durdur" : "Yılı oynat"); };
  function dur() { if (oynuyor) altCiz(); clearTimeout(oynuyor); oynuyor = 0; oynatYaz(); }
  function basla() {
    if (yakin) sec(null);
    // Oynarken kart, o ayın en çok satan grubunu izler; başlıkla aynı grubu anlatır.
    const goster = (i) => { secili = enBuyuk(veri.kareler[i]); kareSec(i); };
    const adim = () => {
      if (!alan.isConnected) { oynuyor = 0; return; }
      if (kare === son) { dur(); return; }
      goster(kare + 1);
      if (kare === son) altCiz();
      oynuyor = setTimeout(adim, kare === son ? 400 : 1450);
    };
    goster(kare === son ? 0 : kare);
    oynuyor = setTimeout(adim, 1500);
    oynatYaz();
  }
  function kareSec(i) {
    kare = i;
    cubuk.value = i;
    const ad = i === son ? "Bugün" : `${AY.format(new Date(veri.kareler[i].an))} sonu`;
    cubuk.setAttribute("aria-valuetext", ad);
    cubuk.style.setProperty("--dolu", `${son ? (100 * i) / son : 100}%`);
    ayYazi.textContent = ad;
    harita?.kareYaz(i);
    baslikYaz(ad);
    kartCiz();
  }

  // Grubun RFM puanı: R ve F grubun haritadaki alanıdır, M gruptakilerin ortalamasıdır (yalnızca Yönetici'ye gelir).
  function grupPuani(i) {
    const g = veri.gruplar[i];
    if (!g) return "—";
    const aralik = ([a, b]) => (a === b ? `${a}` : `${a}–${b}`), m = veri.kayitlar.filter((x) => x.yol[son] === String(i) && x.m).map((x) => x.m);
    return el("span", { class: "rfm__puan" }, el("b", {}, `R${aralik(g.r)}`), el("b", {}, `F${aralik(g.f)}`), m.length ? el("b", {}, `M${sayi(m.reduce((a, b) => a + b, 0) / m.length, 1)}`) : null);
  }

  /* --- Kart --- */
  const kisiSayisi = (i) => (i < 0 ? veri.kayitlar.filter((m) => m.yol[kare] === "h").length : veri.kareler[kare].sayi[i]);
  // Dar ekranda haritada yalnızca sayılar durur; grupların adı bu şeritte yazar.
  const serit = el("div", { class: "rfm__serit", role: "group", "aria-label": "Gruplar" }, [...veri.gruplar.map((g, i) => [g, i]).sort((a, b) => (bugun.tutar ?? bugun.sayi)[b[1]] - (bugun.tutar ?? bugun.sayi)[a[1]]), [BOS, -1]].map(([g, i]) => el("button", { type: "button", "data-grup": g.id, "data-sira": i, onclick: () => sec(g.id) }, el("b"), g.ad)));
  function seritCiz() {
    [...serit.children].forEach((d) => {
      d.firstChild.textContent = sayi(kisiSayisi(Number(d.dataset.sira)));
      const bu = d.dataset.grup === secili;
      d.setAttribute("aria-pressed", String(bu));
      if (bu) serit.scrollTo({ left: d.offsetLeft - 16, behavior: azalt.matches ? "auto" : "smooth" });
    });
  }
  // Uzaklaşan gruplarda çok harcayanlar önce aranır; liste zaten harcamaya göre sıralıdır.
  const oncelik = (i) => {
    const g = veri.gruplar[i], sinir = veri.esikler.m?.[0];
    if (!sinir || !["risk", "kaybetme"].includes(g?.id)) return null;
    const n = veri.kayitlar.filter((m) => m.yol[son] === String(i) && m.harcama >= sinir).length;
    return n ? el("p", { class: "rfm__oncelik" }, el("b", {}, `${sayi(n)} kişi ${sayi(sinir / 100)} ₺ ve üstü harcadı.`), " Listenin başındalar, önce onları ara.") : null;
  };
  function kartCiz() {
    const i = veri.gruplar.findIndex((g) => g.id === secili), g = veri.gruplar[i] ?? BOS, k = veri.kareler[kare];
    seritCiz();
    const n = kisiSayisi(i), olcu = (deger, ad) => el("p", {}, el("strong", {}, deger), ad);
    const eski = kart.dataset.grup;
    kart.dataset.grup = secili;
    kart.replaceChildren(el("h3", {}, g.ad), ...(i >= 0 && kare === son ? [grupPuani(i)] : []), el("div", { class: "rfm__olcu" }, olcu(sayi(n), "müşteri"), veri.tutar && i >= 0 ? olcu(yuzde(k.pay[i]), "satış payı") : null),
      el("p", {}, g.kim), ...(n ? [el("h4", {}, "Ne yapmalı?"), el("p", {}, g.oneri)] : [el("p", {}, kare === son ? "Bugün bu grupta kimse yok." : "O ay bu grupta kimse yoktu.")]), ...(kare === son && n ? [oncelik(i)].filter(Boolean) : []),
      ...(kare === son ? [el("div", { class: "rfm__eylem" },
        el("button", { class: "dugme sip-yeni", type: "button", disabled: !n, onclick: listeyeGit }, n ? `${sayi(n)} müşteriyi gör` : "Bu grupta kimse yok"),
        el("button", { class: "dugme kamp__cizgi", type: "button", disabled: !n, onclick: mesajHazirla }, "Mesaj hazırla"))]
        : [el("p", { class: "rfm__gecmis" }, "O günkü durum. Liste ve mesaj için bugüne dön.")]));
    if (eski && eski !== secili && !azalt.matches) kart.animate([{ opacity: 0.2, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }
  const listeyeGit = () => { musteriler.scrollIntoView({ block: "start", behavior: azalt.matches ? "auto" : "smooth" }); musteriler.querySelector("h2").focus({ preventScroll: true }); };
  let aciliyor = false;
  async function mesajHazirla() {
    if (aciliyor) return;
    aciliyor = true;
    try { await kampanyaFormu({ api, hedef: secili === "bos" ? "hic" : `rfm-${secili}`, acildi: (no) => { location.hash = `#/kampanyalar/${no}`; } }); } catch (e) { if (e.name !== "AbortError") goster(e.message); }
    aciliyor = false;
  }

  /* --- Seçim --- */
  function sec(id, kaydir = false) {
    if (id === null && !yakin) return;
    yakin = id !== null;
    if (id) secili = id;
    history.replaceState(null, "", yakin ? `#/analitik/${secili}` : "#/analitik");
    gorunum();
    kartCiz();
    altCiz();
    if (kaydir) sahne.scrollIntoView({ block: "start", behavior: azalt.matches ? "auto" : "smooth" });
  }
  function gorunum() {
    const odakta = document.activeElement === geri;
    geri.hidden = !yakin;
    sahne.classList.toggle("rfm--yakin", yakin);
    harita?.odakla(secili, yakin);
    if (odakta && !yakin) kart.focus({ preventScroll: true });
  }

  /* --- Açık alan --- */
  const musteriler = el("section", { class: "rfm__musteriler" }), grupTablosu = el("tbody", {});
  function gruplariCiz() {
    const satir = (g, i) => {
      const n = i < 0 ? hic : bugun.sayi[i], d = g.donus;
      return el("tr", { "data-grup": g.id, "aria-current": g.id === secili ? "true" : null, onclick: () => sec(g.id, true) },
        el("th", { scope: "row" }, el("button", { type: "button" }, g.ad)), el("td", { class: "rfm__puani", "data-ad": "RFM puanı" }, grupPuani(i)), el("td", { "data-ad": "müşteri" }, el("b", {}, sayi(n))),
        veri.tutar ? el("td", { "data-ad": "satış payı" }, i < 0 ? "—" : el("span", { class: "rfm__pay" }, yuzde(bugun.pay[i]), pay(bugun.pay[i]))) : null,
        el("td", { "data-ad": `${veri.donusGun} günde dönen` }, !d?.payda ? "—" : el("span", {}, el("b", {}, `%${sayi(Math.round((100 * d.pay) / d.payda))}`), el("small", {}, `${sayi(d.pay)} / ${sayi(d.payda)} kişi`))), el("td", { class: "rfm__oneri" }, g.oneri));
    };
    grupTablosu.replaceChildren(...veri.gruplar.map((g, i) => [g, i]).sort((a, b) => (bugun.tutar ?? bugun.sayi)[b[1]] - (bugun.tutar ?? bugun.sayi)[a[1]]).map(([g, i]) => satir(g, i)), satir(BOS, -1));
  }
  const pay = (n) => { const i = el("i", { "aria-hidden": "true" }); i.style.setProperty("--pay", `${Math.min(100, (100 * n) / Math.max(...bugun.pay))}%`); return i; };

  let listelenen = null;
  function altCiz() {
    for (const s of grupTablosu.rows) if (s.dataset.grup === secili) s.setAttribute("aria-current", "true"); else s.removeAttribute("aria-current");
    if (listelenen === secili) return;
    listelenen = secili;
    const g = veri.gruplar.find((x) => x.id === secili) ?? BOS, kayitlar = veri.kayitlar.filter(uyesi(secili)).sort((a, b) => (b.harcama ?? b.siparis ?? 0) - (a.harcama ?? a.siparis ?? 0) || a.no - b.no);
    const etiketli = (ad, icerik) => el("span", { "data-ad": ad }, icerik), puanlar = (m) => el("span", { class: "rfm__puan" }, ...[["R", m.r], ["F", m.f], ["M", m.m]].filter(([, p]) => p).map(([ad, p]) => el("b", {}, `${ad}${p}`)));
    musteriler.replaceChildren(el("h2", { tabindex: "-1" }, `${g.ad}: ${sayi(kayitlar.length)} müşteri`), kayitListesi({
      baslik: g.ad, veri: { kayitlar: kayitlar.map((m) => ({ ...m, musteri: m.no })), toplam: kayitlar.length }, ilk: "", durumlar: {}, ipucu: "Müşteri adı", aranan: (m) => m.ad,
      sutunlar: secili === "bos" ? [{ ad: "Müşteri", yer: "kim", deger: kisiAdi }, { ad: "Sipariş", yer: "ne", deger: () => "Henüz yok" }] : [
        { ad: "Müşteri", yer: "kim", deger: kisiAdi }, { ad: "Puanı", yer: "durum", deger: puanlar },
        { ad: "Son sipariş", yer: "ne", deger: (m) => etiketli("Son sipariş", m.gun ? `${sayi(m.gun)} gün önce` : "Bugün") }, { ad: "Sipariş", yer: "adet", deger: (m) => etiketli("Sipariş", sayi(m.siparis)) },
        ...(veri.tutar ? [{ ad: "Harcama", yer: "zaman", deger: (m) => etiketli("Harcama", lira(m.harcama)) }] : [])
      ],
      bos: { baslik: "Bu grupta kimse yok", metin: "Yeni siparişler geldikçe müşteriler gruplar arasında yer değiştirir." }
    }));
  }

  // Beş puanın sınırı, sunucudaki listeden yazılır; ekranda ayrıca tutulmaz.
  function kurallar() {
    const { r, f, m } = veri.esikler, tl = (k) => sayi(k / 100);
    const cetvel = (harf, ad, soru, satirlar) => el("div", { class: "rfm__kural" }, el("h3", {}, el("b", {}, harf), ad), el("p", {}, soru), el("dl", {}, satirlar.map((s, i) => el("div", {}, el("dt", {}, `${harf}${5 - i}`), el("dd", {}, s)))));
    const adet = (i) => { const ustu = f[i - 1] - 1; return ustu > f[i] ? `${f[i]}–${ustu} sipariş` : `${f[i]} sipariş`; };
    return el("section", { class: "rfm__kurallar" }, el("h2", {}, "Puanlar nasıl verildi? (RFM)"), el("div", {},
      cetvel("R", "Yakınlık", "Son siparişinden bu yana kaç gün geçti?", [`${r[0]} gün ve daha az`, `${r[0] + 1}–${r[1]} gün`, `${r[1] + 1}–${r[2]} gün`, `${r[2] + 1}–${r[3]} gün`, `${r[3]} günden fazla`]),
      cetvel("F", "Sıklık", "Bugüne kadar kaç kez sipariş verdi?", [`${f[0]} ve daha çok`, adet(1), adet(2), adet(3), "1 sipariş"]),
      m ? cetvel("M", "Tutar", "Toplam ne kadar harcadı? Grubu değiştirmez, aynı grupta kimin önce aranacağını gösterir.", [`${tl(m[0])} ₺ ve üstü`, `${tl(m[1])} ₺ ve üstü`, `${tl(m[2])} ₺ ve üstü`, `${tl(m[3])} ₺ ve üstü`, `${tl(m[3])} ₺ altı`]) : null),
    el("p", {}, `İptal ve tam iade sayılmaz. Sınırlar elle konmuş örnek eşiklerdir; harita bir tahmin değildir, müşterinin ne yapacağını söylemez. Bir gruba mesaj gönderdiğinde kampanyanın dönüşümünü tablodaki "${veri.donusGun} günde dönen" oranıyla karşılaştır.`));
  }

  const olcek = el("p", { class: "rfm__olcek" }, el("span", {}, el("i", { class: "rfm__boncuk" }), harita?.temsil > 1 ? `${harita.temsil} müşteri` : "Bir müşteri"), el("span", {}, el("i", { class: "rfm__boy" }), veri.tutar ? "Blok yükseldikçe satış artar" : "Blok yükseldikçe müşteri artar"), el("span", {}, el("i", { class: "rfm__boy rfm__boy--kirmizi" }), "Uzaklaşan iyi müşteri"));
  const sahne = el("section", { class: "sahne rfm", "aria-label": "Müşteri haritası" }, alan, ust, serit, kart, el("div", { class: "rfm__taban" }, son ? zaman : null, olcek));
  gruplariCiz(); oynatYaz(); kareSec(son); gorunum(); altCiz();
  return [sahne, el("div", { class: "kamp__alt rfm__alt" },
    el("section", {}, el("h2", {}, "Bütün gruplar"), el("p", { class: "rfm__tanim" }, `RFM: R ne kadar yakında, F ne kadar sık aldı${veri.tutar ? ", M ne kadar harcadı (gruptaki ortalama)" : ""}. Her puan 1 ile 5 arasıdır, 5 en iyisidir.`), el("p", { class: "rfm__tanim" }, `"${veri.donusGun} günde dönen": ${veri.donusGun} gün önce o gruptaydı, sonra yeniden sipariş verdi.`), el("div", { class: "rfm__tablo" }, el("table", { class: veri.tutar ? null : "rfm__tutarsiz" }, el("caption", { class: "gizli" }, "Müşteri grupları. Bir satırı seçince harita o gruba yaklaşır."),
      el("thead", {}, el("tr", {}, ["Grup", "RFM puanı", "Müşteri", ...(veri.tutar ? ["Satış payı"] : []), `${veri.donusGun} günde dönen`, "Ne yapmalı?"].map((a) => el("th", { scope: "col" }, a)))), grupTablosu))),
    musteriler, kurallar(), bildirim)];
}
