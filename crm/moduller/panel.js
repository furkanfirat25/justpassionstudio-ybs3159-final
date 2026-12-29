import { el, simge, gunOnce } from "../ortak.js";
import { rakamlarBolumu } from "./rakamlar.js";

export const karsilama = true; // ekran kendi açılışını çizer, üstteki soru satırı yazılmaz

// `ekran` yalnızca listesi hazır olan işlerde yazılır; kart boş bir ekrana götürmez.
const ISLER = {
  sikayet: { ad: "Açık talep", simge: "sikayet", ekran: "destek" },
  teklif: { ad: "Yanıt bekleyen teklif", simge: "teklifler", ekran: "teklifler" },
  mesaj: { ad: "Yeni mesaj", simge: "destek", ekran: "destek/mesajlar" },
  dukkan: { ad: "Dükkândan alınacak", simge: "siparisler", ekran: "siparisler/hazir-dukkan", onay: true },
  kargo: { ad: "Kargoya verilecek", simge: "kargo", ekran: "siparisler/hazir-kargo", onay: true }
};

const bicim = (secenek) => new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", ...secenek });
export const selam = () => {
  const saat = Number(bicim({ hour: "2-digit", hourCycle: "h23" }).format(new Date()));
  return saat >= 5 && saat < 12 ? "Günaydın" : saat >= 12 && saat < 18 ? "İyi günler" : "İyi akşamlar";
};
export const ilkAd = (ad) => { const a = ad.trim().split(/\s+/)[0]; return a.charAt(0).toLocaleUpperCase("tr") + a.slice(1); };

// Selamın altındaki cümle: sıradaki en önemli iki iş. Müşterinin almasını bekleyen sipariş iş sayılmaz.
export function ozet(isler) {
  const s = Object.fromEntries(isler.map((i) => [i.id, i]));
  const [ilk, ikinci] = [
    s.sikayet.acil ? `${s.sikayet.acil} acil talebe bak` : s.sikayet.sayi && `${s.sikayet.sayi} talebi çöz`,
    s.teklif.sayi && `${s.teklif.sayi} teklife yanıt ver`,
    s.mesaj.sayi && `${s.mesaj.sayi} mesajı oku`,
    s.kargo.sayi && `${s.kargo.sayi} siparişi kargoya ver`
  ].filter(Boolean);
  return !ilk ? "Şu an seni bekleyen iş yok." : ikinci ? `Önce ${ilk}, sonra ${ikinci}.` : `Bugün ${ilk}.`;
}

// Her iş ayrı bir karttır: simge, sayı, işin adı ve tek kısa satır. Listesi hazır olan kartın tamamı tıklanır.
export function isKarti({ id, sayi, enEski, acil }) {
  const { ad, simge: isim, ekran, onay } = ISLER[id];
  const not = !sayi ? "Bekleyen yok" : acil ? `${acil} tanesi acil` : `En eskisi ${gunOnce(enEski)}${onay ? " onaylandı" : ""}`;
  const git = Boolean(ekran && sayi);
  return el("li", {}, el(git ? "a" : "div", { class: id === "sikayet" && sayi ? "kart kart--once" : "kart", href: git ? `#/${ekran}` : null },
    el("span", { class: "kart__ust" }, el("span", { class: "kart__simge" }, simge(isim)), git ? simge("ileri") : null),
    el("span", { class: "kart__sayi" }, String(sayi)),
    el("span", { class: "kart__ad" }, ad),
    el("span", { class: acil ? "kart__not kart__not--acil" : "kart__not" }, not)));
}

// Rol ekranlarının ortak açılışı: gün, selam, sıradaki işi söyleyen cümle ve altındaki kartlar.
export const karsilamaBolumu = ({ kisi, soz, kartlar }) => el("section", { class: "karsilama", "aria-labelledby": "karsilama-baslik" },
  el("div", { class: "karsilama__soz" },
    el("p", { class: "karsilama__gun" }, bicim({ day: "numeric", month: "long", weekday: "long" }).format(new Date())),
    el("h2", { id: "karsilama-baslik" }, `${selam()}, ${ilkAd(kisi)}`),
    el("p", { class: "karsilama__ozet" }, soz)),
  kartlar);
export const isKartlari = (isler) => el("ul", { class: "kartlar kartlar--is", "aria-label": "Bugün yapılacaklar" }, isler.map(isKarti));

export const ciz = async ({ api, kisi }) => {
  const [{ isler }, rakamlar] = await Promise.all([api("bugun"), rakamlarBolumu(api)]);
  return [
    el("div", { class: "sahne" },
      karsilamaBolumu({ kisi, soz: ozet(isler), kartlar: isKartlari(isler) }),
      rakamlar.ust),
    rakamlar.alt
  ];
};
