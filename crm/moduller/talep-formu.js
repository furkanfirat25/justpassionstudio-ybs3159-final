// Yeni talep penceresi. Mesajdan açılıyorsa müşteri bellidir ve mesaj talebe bağlanır.
import { el, simge, hataBildirimi, formAlani } from "../ortak.js";
import { ASAMA, gunAy } from "./profil-olaylari.js";
import { ONCELIK, hedefYaz } from "./talep-detayi.js";

const KONULAR = ["Yanlış ürün geldi", "Yazıda harf hatası var", "Baskı rengi ekrandakinden farklı", "Beden değişikliği istiyor", "Kargo gecikti", "Teslim tarihini soruyor", "Fatura bilgisi istiyor"];
let sira = 0;

export async function talepFormu({ api, mesaj, acildi }) {
  const s = await api("talep-secenek"), id = `talep-form-${++sira}`, anahtar = `${Date.now()}-${Math.random()}`;
  const adlar = s.kisiler.map((k) => k.ad), etiketi = (k) => (adlar.indexOf(k.ad) === adlar.lastIndexOf(k.ad) ? k.ad : `${k.ad} (K-${k.no})`), kisiler = new Map(s.kisiler.map((k) => [etiketi(k), k.no]));
  const secim = (etiket, secenekler, secili, degisince) => {
    const hata = el("p", { class: "alan__hata", id: `${id}-${etiket}-hata`, hidden: true }), g = el("select", { class: "alan__girdi", id: `${id}-${etiket}`, "aria-describedby": hata.id, onchange: degisince }, secenekler.map(([v, ad]) => el("option", { value: v, selected: v === secili }, ad)));
    return { kok: el("div", { class: "alan" }, el("label", { for: g.id }, etiket), g, hata), girdi: g, hataYaz: (m) => { hata.textContent = m; hata.hidden = !m; if (m) g.setAttribute("aria-invalid", "true"); else g.removeAttribute("aria-invalid"); } };
  };
  const musteriNo = () => mesaj?.musteri ?? kisiler.get(alanlar.musteri.girdi.value.trim()) ?? 0;
  let istek = 0;
  async function siparisleriAl() {
    const bu = ++istek, no = musteriNo();
    let l = [], alinamadi = false;
    if (no) try { l = (await api(`talep-siparisleri?musteri=${no}`)).siparisler; } catch { alinamadi = true; }
    if (bu === istek) alanlar.siparis.girdi.replaceChildren(el("option", { value: "" }, l.length ? "Siparişle ilgili değil" : alinamadi ? "Siparişler alınamadı" : no ? "Siparişi yok" : "Önce müşteriyi seç"), ...l.map((x) => el("option", { value: x.no }, `${x.no}, ${gunAy(x.zaman)}, ${ASAMA[x.asama]}`)));
  }
  const hedef = el("p", { class: "talep-form__hedef", role: "status" }), hedefSoyle = () => {
    const h = s.hedefler[alanlar.oncelik.girdi.value];
    hedef.replaceChildren("İlk yanıt ", el("b", {}, hedefYaz(h.yanit)), ", çözüm ", el("b", {}, hedefYaz(h.cozum)), " içinde. Süre yalnızca açık saatlerde işler.");
  };
  const alanlar = {
    musteri: formAlani({ etiket: "Müşteri", ad: "musteri", autocomplete: "off", list: `${id}-kisiler`, placeholder: "Ad yaz, listeden seç", onchange: () => { alanlar.musteri.hataYaz(""); siparisleriAl(); } }),
    siparis: secim("Sipariş", [["", "Önce müşteriyi seç"]], "", () => {}),
    konu: formAlani({ etiket: "Sorun ne?", ad: "konu", autocomplete: "off", maxlength: 120, list: `${id}-konular`, placeholder: "Kısaca yaz ya da listeden seç" }),
    oncelik: secim("Öncelik", Object.entries(ONCELIK), "normal", () => hedefSoyle()),
    sorumlu: secim("Sorumlu", s.calisanlar.map((c) => [c.no, c.ad]), s.ben, () => {})
  };
  if (mesaj) { alanlar.musteri.girdi.value = mesaj.ad; alanlar.musteri.girdi.readOnly = true; }
  const uyari = el("div", { class: "kayit__uyari" }), gonder = el("button", { class: "dugme dugme--dolu" }, "Talebi aç");
  const p = el("dialog", { class: "sip-form talep-form", "aria-labelledby": `${id}-baslik`, onclose: () => p.remove() });
  const liste = (ad, l) => el("datalist", { id: `${id}-${ad}` }, l.map((x) => el("option", { value: x })));
  p.append(el("form", {
    novalidate: true,
    onsubmit: async (o) => {
      o.preventDefault();
      if (gonder.getAttribute("aria-disabled")) return;
      gonder.setAttribute("aria-disabled", "true");
      uyari.replaceChildren();
      let no = 0;
      try {
        const g = (ad) => alanlar[ad].girdi.value;
        ({ no } = await api("talep-ac", { anahtar, ...(mesaj ? { mesaj: Number(mesaj.no.slice(2)) - 1000 } : { musteri: musteriNo() }), siparis: Number(g("siparis")) || null, konu: g("konu"), oncelik: g("oncelik"), sorumlu: Number(g("sorumlu")) || null }));
      } catch (e) {
        for (const [ad, a] of Object.entries(alanlar)) a.hataYaz(e.alanlar?.[ad] ?? "");
        const ilk = Object.keys(alanlar).find((ad) => e.alanlar?.[ad]);
        if (ilk) alanlar[ilk].girdi.focus(); else uyari.replaceChildren(hataBildirimi(e.message));
      }
      gonder.removeAttribute("aria-disabled");
      if (no) { p.close(); await acildi(no); }
    }
  }, el("header", {}, el("h2", { id: `${id}-baslik` }, "Yeni talep"), el("button", { class: "sip-kapat", type: "button", "aria-label": "Kapat", onclick: () => p.close() }, simge("iptal"))), uyari,
    mesaj ? el("blockquote", { class: "talep-mesaj" }, mesaj.mesaj) : null,
    el("div", { class: "talep-form__alanlar" }, Object.values(alanlar).map((a) => a.kok)), liste("kisiler", [...kisiler.keys()]), liste("konular", KONULAR), el("footer", {}, hedef, gonder)));
  hedefSoyle();
  document.body.append(p);
  p.showModal();
  (mesaj ? alanlar.konu : alanlar.musteri).girdi.focus();
  if (mesaj) siparisleriAl();
}
