// Müşteri İlişkileri'nin ilk ekranı: bekleyen teklif, talep, mesaj ve teslimatlar kişi kişi. Satıra basınca iş bu ekrandan ayrılmadan yapılır.
import { el, simge, sayi, gunOnce, rozet } from "../ortak.js";
import { karsilamaBolumu, isKartlari, ozet } from "./panel.js";
import { teklifDetayi } from "./teklif-detayi.js";
import { talepDetayi, ONCELIK } from "./talep-detayi.js";
import { siparisDetayi } from "./siparis-detayi.js";
import { KALIP, gunAy, gunSaat } from "./profil-olaylari.js";

export const karsilama = true;

const satir = ({ ad, ne, not, sag, no, tur, tik, adres }) => el("li", {}, el(adres ? "a" : "button", { class: "masa-satir", type: adres ? null : "button", href: adres, "data-is": no ? `${tur}-${no}` : null, onclick: tik },
  el("span", { class: "masa-satir__yazi" }, el("b", {}, ad), el("span", { class: "masa-satir__ne" }, ne), el("small", {}, not)),
  sag ? el("span", { class: "masa-satir__sag" }, sag) : null, simge("ileri")));

export async function ciz({ api, kisi }) {
  let veri = await api("musteri-masasi");
  const ust = el("div", { class: "sahne" }), alt = el("div", { class: "masam" });
  const pencere = (ac, tur) => (no) => ac({ api, no, degisti: yenile, kapandi: () => (alt.querySelector(`[data-is="${tur}-${no}"]`) ?? alt.querySelector(`[data-kutu="${tur}"] .masa-satir`))?.focus({ preventScroll: true }) });
  const teklifAc = pencere(teklifDetayi, "teklif"), talepAc = pencere(talepDetayi, "talep"), siparisAc = pencere(siparisDetayi, "siparis");

  const kutu = ({ tur, baslik, isim, liste, bos, adres, hepsi, ciz }) => el("section", { class: "masam__kutu", "data-kutu": tur, "aria-labelledby": `masam-${tur}` },
    el("div", { class: "masam__baslik" }, el("span", { class: "kart__simge" }, simge(isim)), el("h2", { id: `masam-${tur}` }, baslik), el("strong", {}, sayi(liste.toplam))),
    liste.kayitlar.length ? el("ul", {}, liste.kayitlar.map(ciz)) : el("p", { class: "masam__bos" }, bos),
    el("a", { class: "masam__hepsi", href: adres }, hepsi));

  function ciz() {
    ust.replaceChildren(karsilamaBolumu({ kisi, soz: ozet(veri.isler), kartlar: isKartlari(veri.isler) }));
    // Acil işler solda: talepler ve mesajlar. Sağda satışa ve teslime dönenler durur.
    const talep = kutu({
      tur: "talep", baslik: "Çözülecek talepler", isim: "sikayet", liste: veri.talepler, bos: "Açık talep yok.", adres: "#/destek", hepsi: "Bütün talepler",
      ciz: (t) => satir({ tur: "talep", no: t.no, tik: () => talepAc(t.no), ad: t.ad, ne: t.konu, not: `${t.tur === "yanit" ? "Yanıt" : "Çözüm"} hedefi ${gunSaat(t.son)}${t.asti ? ", geçti" : ""}. ${t.sende ? "Sorumlusu sensin" : t.sorumlu ? `Sorumlu: ${t.sorumlu}` : "Sorumlusu yok"}`, sag: t.asti || t.oncelik === "acil" ? rozet([t.oncelik === "acil" ? ONCELIK.acil : null, t.asti ? "gecikti" : null].filter(Boolean).join(", ").replace(/^g/, "G"), true) : null })
    }), teklif = kutu({
      tur: "teklif", baslik: "Yanıt bekleyen teklifler", isim: "teklifler", liste: veri.teklifler, bos: "Yanıt bekleyen teklif yok.", adres: "#/teklifler", hepsi: "Bütün teklifler",
      ciz: (t) => satir({ tur: "teklif", no: t.no, tik: () => teklifAc(t.no), ad: t.ad, ne: `${sayi(t.adet ?? 0)} adet, ${KALIP[t.kalip] ?? "ürün seçilmedi"}`, not: `T-${t.no}, ${gunOnce(t.zaman)} geldi${t.teslim ? `, ${gunAy(t.teslim)} için istiyor` : ""}` })
    }), siparis = kutu({
      tur: "siparis", baslik: "Hazır, haber verilecek siparişler", isim: "paket", liste: veri.hazirlar, bos: "Teslim bekleyen sipariş yok.", adres: "#/siparisler", hepsi: "Bütün siparişler",
      ciz: (s) => satir({ tur: "siparis", no: s.no, tik: () => siparisAc(s.no), ad: s.ad, ne: s.teslimat === "kargo" ? `Kargoya verilecek, ${s.sehir}` : "Dükkândan alacak", not: `Sipariş ${s.no}, ${gunOnce(s.zaman)} onaylandı` })
    }), mesaj = kutu({
      tur: "mesaj", baslik: "Okunmamış mesajlar", isim: "destek", liste: veri.mesajlar, bos: "Yeni mesaj yok.", adres: "#/destek/mesajlar", hepsi: "Bütün mesajlar",
      ciz: (m) => satir({ tur: "mesaj", adres: "#/destek/mesajlar", ad: m.ad, ne: m.mesaj, not: `M-${m.no}, ${gunOnce(m.zaman)} geldi` })
    });
    alt.replaceChildren(el("div", { class: "masam__sutun" }, talep, mesaj), el("div", { class: "masam__sutun" }, teklif, siparis));
  }
  async function yenile() { try { veri = await api("musteri-masasi"); ciz(); } catch { /* pencere sonucu zaten yazar; masa bir sonraki açılışta yenilenir */ } }
  ciz();
  return [ust, alt];
}
