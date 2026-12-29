// Teklifin yan penceresi: müşterinin istediği ürün, bedenler, açıklaması, iletişim bilgisi ve sıradaki iş. Durum yolu sunucudadır (kurallar/teklif.mjs).
import { el, simge, hataBildirimi, yukleniyor, disTik, sayi, lira } from "../ortak.js";
import { giysi, tasarimAdresi } from "./giysi.js";
import { siparisFormu } from "./siparis-formu.js";
import { KALIP, BASKI, kumasAdi, boya, gunAy, gunSaat } from "./profil-olaylari.js";

export const DURUM = { yeni: "Yeni", teklif_verildi: "Teklif verildi", onaylandi: "Onaylandı", iptal: "İptal" };
const YOL = { yeni: "Siteden geldi", teklif_verildi: "Teklif verildi", onaylandi: "Onaylandı, siparişe döndü" };

let sira = 0;
export function teklifDetayi({ api, no, degisti, kapandi }) {
  const govde = el("div", { class: "sip-detay__govde" }, yukleniyor()), sonuc = el("p", { class: "sip-detay__durum", role: "status" }), id = `teklif-${++sira}`;
  const p = el("dialog", {
    class: "sip-detay teklif-pencere", "aria-labelledby": id, onclick: (o) => { if (disTik(o, p)) p.close(); },
    onclose: () => { p.remove(); if (location.hash === `#/teklifler/${no}`) history.replaceState(null, "", "#/teklifler"); kapandi?.(); }
  }, el("header", {}, el("h2", { id, tabindex: "-1", autofocus: true }, `Teklif T-${no}`), el("button", { class: "sip-kapat", type: "button", "aria-label": "Kapat", onclick: () => p.close() }, simge("iptal"))), govde);
  let t, alt, mesgul = false;
  document.body.append(p);
  p.showModal();

  async function yukle() {
    try { t = await api(`teklif?no=${encodeURIComponent(no)}`); ciz(); } catch (e) {
      if (e.name !== "AbortError") govde.replaceChildren(hataBildirimi(e.message, e.durum === 404 ? null : yukle));
    }
  }
  async function ilerlet(yeni, soz) {
    if (mesgul) return;
    mesgul = true;
    alt.setAttribute("aria-busy", "true");
    sonuc.textContent = "";
    try {
      await api("teklif-ilerlet", { no: t.no, durum: t.durum, yeni });
      await Promise.all([yukle(), degisti()]);
      sonuc.textContent = soz;
      p.querySelector("h2").focus({ preventScroll: true });
    } catch (e) {
      if (e.durum === 409) await Promise.all([yukle(), degisti()]);
      sonuc.textContent = e.message;
    }
    mesgul = false;
    alt.removeAttribute("aria-busy");
  }
  async function siparisYap() {
    if (mesgul) return;
    mesgul = true;
    try {
      await siparisFormu({ api, teklif: t, eklendi: async (siparis, hata) => {
        if (hata) { await Promise.all([yukle(), degisti()]); sonuc.textContent = hata; return; }
        p.close();
        location.hash = `#/siparisler/${siparis}`;
      } });
    } catch (e) { if (e.name !== "AbortError") sonuc.textContent = e.message; }
    mesgul = false;
  }

  function yolCiz() {
    const adlar = Object.keys(YOL), iptal = t.durum === "iptal", simdi = iptal ? 0 : adlar.indexOf(t.durum);
    return el("ol", { class: "sip-yol" }, (iptal ? ["yeni"] : adlar).map((a, i) => el("li", { class: i <= simdi ? "gecti" : null, "aria-current": !iptal && i === simdi ? "step" : null }, el("b", {}, YOL[a]), i ? null : el("span", {}, gunSaat(t.olusturma)))),
      iptal ? el("li", { class: "geri", "aria-current": "step" }, el("b", {}, "İptal edildi")) : null);
  }
  function urun() {
    return el("div", { class: "teklif-urun" }, KALIP[t.kalip] ? giysi({ kalip: t.kalip, renk: t.renk, tasarim: t.tasarim }) : null, el("div", {},
      el("p", { class: "talep-konu" }, `${sayi(t.bedenler.reduce((n, b) => n + b.adet, 0))} ${KALIP[t.kalip] ?? "ürün"}`),
      el("p", {}, boya(el("i", { class: "sip-kumas", "aria-hidden": "true" }), t.renk), kumasAdi(t.renk)),
      el("p", {}, t.baski === "oner" ? "Baskı türünü bize bıraktı" : BASKI[t.baski]),
      el("ul", { class: "teklif-bedenler", "aria-label": "Bedenler" }, t.bedenler.map((b) => el("li", {}, b.beden, el("b", {}, sayi(b.adet))))),
      t.tasarim ? el("a", { class: "masa__indir", href: tasarimAdresi(t.tasarim), download: t.tasarim.dosya }, "Tasarım dosyasını indir") : el("small", {}, "Tasarım dosyası göndermedi")));
  }
  function bilgiler() {
    const satir = (ad, deger) => el("div", {}, el("dt", {}, ad), el("dd", {}, deger)), bag = (tur, d) => (d ? el("a", { href: `${tur}:${tur === "tel" ? d.replace(/[^\d+]/g, "") : d}` }, d) : t.ornek ? "Örnek kayıtta yok" : "Yazmadı");
    return el("dl", { class: "sip-hesap" }, satir("İstediği gün", t.teslim ? gunAy(t.teslim) : "Belirtmedi"),
      t.ofis ? [satir("E-posta", bag("mailto", t.eposta)), satir("Telefon", bag("tel", t.telefon)), ...(t.secenekler.length ? t.secenekler.map((s) => satir(`${BASKI[s.baski]} olursa`, lira(s.tutar))) : [satir("Liste fiyatı", t.liste === null ? "Bu ürün artık satılmıyor" : lira(t.liste))])] : null);
  }

  const dugme = (metin, tik, dolu) => el("button", { class: `dugme dugme--${dolu ? "dolu" : "cizgi"}`, type: "button", onclick: tik }, metin);
  const eylemler = () => (!t.ofis ? [] : t.siparis ? [el("a", { class: "dugme dugme--dolu", href: `#/siparisler/${t.siparis}` }, `Sipariş ${t.siparis} kaydını aç`)] : [
    t.gecilir.includes("iptal") ? dugme(t.durum === "yeni" ? "İptal et" : "Müşteri vazgeçti", () => ilerlet("iptal", "Teklif iptal edildi. Gerekirse yeniden açabilirsin.")) : null,
    t.gecilir.includes("yeni") ? dugme("Yeniden aç", () => ilerlet("yeni", "Teklif yeniden açıldı, yanıt bekliyor."), true) : null,
    t.gecilir.includes("teklif_verildi") ? dugme("Fiyatı ilettim", () => ilerlet("teklif_verildi", "Teklif verildi olarak kaydedildi."), true) : null,
    t.cevrilir ? dugme("Siparişe çevir", siparisYap, true) : null
  ]);
  const YONERGE = { yeni: "Sistem mesaj göndermez. Fiyatı müşteriye kendin ilet, sonra “Fiyatı ilettim” düğmesine bas.", teklif_verildi: "Müşteri kabul edince siparişe çevir. Ürün, bedenler ve tasarım forma hazır gelir." };

  function ciz() {
    alt = el("div", { class: "sip-eylem" }, t.ofis && !t.siparis && YONERGE[t.durum] ? el("p", {}, YONERGE[t.durum]) : null, eylemler());
    govde.replaceChildren(...[
      urun(),
      el("p", { class: "sip-detay__kisi" }, t.musteri ? el("a", { href: `#/musteriler/${t.musteri}` }, t.ad, simge("ileri")) : t.ad, t.ornek ? null : el("span", {}, "Gerçek kayıt")),
      t.ofis ? el("section", { class: "teklif-soz" }, el("h3", {}, "Müşterinin notu"), t.aciklama ? el("blockquote", { class: "talep-mesaj" }, t.aciklama) : el("p", {}, "Not yazmadı.")) : null,
      yolCiz(), bilgiler(), sonuc, alt.childElementCount ? alt : null
    ].filter(Boolean));
  }
  yukle();
}
