// Teklifler ile Mesajlar ve Destek ekranlarının ortak listesi: durum sekmeleri, arama ve sayfalı tablo. Salt okunurdur.
import { el, simge, bosDurum, sayi, kucuk } from "../ortak.js";

const SAYFA = 12;

// sutunlar: [{ ad, yer, deger: (kayit) => metin, öğe ya da dizi }]. yer: telefonda satırın karttaki yeri (crm.css, .kayitlar).
export function kayitListesi({ baslik, veri, durumlar, sutunlar, aranan: metni, ipucu, bos }) {
  if (!veri.kayitlar.length) return bosDurum(bos);
  let aranan = "", durum = veri.kayitlar.some((k) => k.durum === "yeni") ? "yeni" : "", sayfa = 0;
  const sekmeler = el("div", { class: "sekmeler sip-sekmeler", role: "group", "aria-label": "Durum" }), govde = el("tbody", {}), sayfalar = el("div", { class: "sip-sayfalar" });
  const girdi = el("input", { type: "search", placeholder: ipucu, "aria-label": ipucu, autocomplete: "off", oninput: () => { aranan = kucuk(girdi.value.trim()); sayfa = 0; ciz(); } });
  const koy = (kutu, dugmeler) => { // yeniden çizilen düğme odağı kaybetmez
    const odak = kutu.contains(document.activeElement) ? document.activeElement.dataset.odak : null;
    kutu.replaceChildren(...dugmeler);
    if (odak != null) [...kutu.querySelectorAll("[data-odak]")].find((d) => d.dataset.odak === odak)?.focus({ preventScroll: true });
  };

  function ciz() {
    const uyan = veri.kayitlar.filter((k) => !aranan || kucuk(metni(k)).includes(aranan)), secilen = uyan.filter((k) => !durum || k.durum === durum), bas = sayfa * SAYFA;
    koy(sekmeler, [...Object.entries(durumlar), ["", "Hepsi"]].map(([id, ad]) => el("button", { type: "button", "data-odak": id, "aria-pressed": String(durum === id), onclick: () => { durum = id; sayfa = 0; ciz(); } },
      ad, el("b", {}, sayi(id ? uyan.filter((k) => k.durum === id).length : uyan.length)))));
    govde.replaceChildren(...(secilen.length
      ? secilen.slice(bas, bas + SAYFA).map((k) => el("tr", {}, sutunlar.map((s, i) => el(i ? "td" : "th", { "data-yer": s.yer, ...(i ? {} : { scope: "row" }) }, s.deger(k)))))
      : [el("tr", { class: "sip-bos" }, el("td", { colspan: sutunlar.length }, uyan.length ? "Bu durumda kayıt yok. Üstteki diğer sekmelere bak." : "Aramana uyan kayıt yok."))]));
    const gez = (yon, ad, isim, kapali) => el("button", { type: "button", "data-odak": isim, "aria-label": ad, disabled: kapali, onclick: () => { sayfa += yon; ciz(); } }, simge(isim));
    koy(sayfalar, secilen.length > SAYFA ? [el("p", { role: "status" }, `${bas + 1}–${Math.min(secilen.length, bas + SAYFA)} / ${sayi(secilen.length)} kayıt`), gez(-1, "Önceki sayfa", "onceki", !sayfa), gez(1, "Sonraki sayfa", "ileri", bas + SAYFA >= secilen.length)] : []);
  }
  ciz();
  return el("section", { class: "sip-defter kayitlar", "aria-label": baslik },
    el("div", { class: "sip-defter__ust" }, sekmeler, el("label", { class: "sip-ara" }, simge("ara"), girdi)),
    el("table", { class: "sip-tablo" }, el("caption", { class: "gizli" }, baslik), el("thead", {}, el("tr", {}, sutunlar.map((s) => el("th", { scope: "col" }, s.ad)))), govde),
    sayfalar, veri.toplam > veri.kayitlar.length ? el("p", { class: "sip-not" }, `En yeni ${sayi(veri.kayitlar.length)} kayıt listeleniyor, toplam ${sayi(veri.toplam)}.`) : null);
}

// Müşteri kaydı açılabiliyorsa ad, profile gider.
export const kisiAdi = (k) => [k.musteri ? el("a", { href: `#/musteriler/${k.musteri}` }, k.ad) : k.ad, k.ornek ? null : el("small", {}, "Gerçek kayıt")].filter(Boolean);
