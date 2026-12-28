// Müşterinin bütün kayıtlarını tek olay listesinde birleştirir; profildeki yaşam çizgisi ile olay listesi aynı diziyi okur.
import { sayi, lira } from "../ortak.js";
import { ASAMALAR, KUMAS } from "./grafikler.js";

export const KALIP = { "regular-tisort": "Regular Tişört", "oversize-tisort": "Oversize Tişört", "polo-yaka": "Polo Yaka", "bisiklet-yaka-sweatshirt": "Bisiklet Yaka Sweatshirt", "kapusonlu-hoodie": "Kapüşonlu Hoodie", "fermuarli-hoodie": "Fermuarlı Hoodie" };
export const BASKI = { dtf: "DTF Baskı", dtg: "Epson DTG Baskı", nakis: "Özel Nakış", oner: "Baskı türü seçilmedi" };
export const BEDENLER = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];
export const ASAMA = { ...ASAMALAR, iptal: "İptal edildi", iade: "İade edildi" };
export const KANAL = { whatsapp: ["WhatsApp", "sohbet"], eposta: ["E-posta", "eposta"], sms: ["SMS", "sms"] };
const TEKLIF = { yeni: "Yeni", teklif_verildi: "Teklif verildi", onaylandi: "Onaylandı", iptal: "İptal" };
const GORUSME = { telefon: ["Telefon görüşmesi", "telefon"], whatsapp: ["WhatsApp yazışması", "sohbet"], eposta: ["E-posta", "eposta"], dukkan: ["Dükkânda görüşme", "dukkan"], not: ["Atölye notu", "tasarim"] };
const KONU = { siparis: "Sipariş", toplu: "Toplu sipariş", baski: "Baskı", diger: "Diğer" };
const KAMPANYA = { hedeflendi: "Listeye alındı", ulasti: "Ulaştı", etkilesim: "İlgilendi", donusum: "Siparişe döndü" };

// Çizgideki şeritler ve süzgeç düğmeleri bu sırayla dizilir.
export const TURLER = { teklif: ["Teklif", "teklifler"], siparis: ["Sipariş", "siparisler"], gorusme: ["Görüşme", "telefon"], destek: ["Destek", "destek"], kampanya: ["Kampanya", "kampanyalar"] };

const bicim = (secenek) => { const f = new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", ...secenek }); return (z) => f.format(new Date(z)); };
export const gunAy = bicim({ day: "numeric", month: "long" }), tamTarih = bicim({ day: "numeric", month: "long", year: "numeric" });
export const saatli = bicim({ day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }), gunSaat = bicim({ day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }), saat = bicim({ hour: "2-digit", minute: "2-digit" });
const GUN = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" });
export const gunu = (z) => GUN.format(new Date(z)); // Türkiye takvim günü, "2026-12-28"
export const yili = (z) => Number(gunu(z).slice(0, 4));
export const gunFarki = (a, b) => (Date.parse(gunu(b)) - Date.parse(gunu(a))) / 86400000;

const DAKIKA = 60000, SAAT = 60 * DAKIKA;
export function sure(ms) {
  const dk = Math.max(1, Math.round(ms / DAKIKA)), s = Math.floor(dk / 60);
  return s >= 72 ? `${sayi(Math.round(s / 24))} gün` : s ? `${s} saat${dk % 60 && s < 10 ? ` ${dk % 60} dk` : ""}` : `${dk} dk`;
}
export const sureKisa = (ms) => (ms < SAAT ? `${Math.max(1, Math.round(ms / DAKIKA))} dk` : ms < 72 * SAAT ? `${Math.round(ms / SAAT)} saat` : `${Math.round(ms / 24 / SAAT)} gün`);

const kisalt = (metin, boy) => (metin.length > boy ? `${metin.slice(0, boy).trimEnd()}…` : metin);

// Eskiden yeniye. ad ve alt listede, son sağda yazar; k kaydın kendisidir.
export function olaylar(p) {
  const l = [];
  for (const s of p.siparisler) {
    const adet = s.kalemler.reduce((t, k) => t + k.adet, 0), cesitler = [...new Map(s.kalemler.map((k) => [k.kalip + k.baski, k])).values()];
    l.push({
      tur: "siparis", id: `siparis-${s.no}`, zaman: s.zaman, k: s, isim: "siparisler", adet, ad: cesitler.length ? KALIP[cesitler[0].kalip] : `Sipariş ${s.no}`,
      alt: !cesitler.length ? "Ürün yazılmamış" : [BASKI[cesitler[0].baski], cesitler.length > 1 && `${cesitler.length - 1} çeşit daha`].filter(Boolean).join(" ve "),
      olcu: p.tutar ? s.tutar : s.kalemler.reduce((t, k) => t + k.adet - k.iade, 0), yazi: p.tutar ? lira(s.tutar) : `${sayi(adet)} adet`, son: ASAMA[s.asama]
    });
  }
  for (const t of p.teklifler) l.push({ tur: "teklif", id: `teklif-${t.no}`, zaman: t.zaman, k: t, isim: "teklifler", ad: `Teklif T-${t.no}`, alt: [KALIP[t.kalip], BASKI[t.baski]].filter(Boolean).join(", "), son: TEKLIF[t.durum], siparis: p.siparisler.find((s) => s.teklif === t.no) });
  for (const g of p.temaslar) l.push({ tur: "gorusme", id: `gorusme-${g.no}`, zaman: g.zaman, k: g, isim: GORUSME[g.tur][1], ad: g.ozet, alt: GORUSME[g.tur][0], son: "" });
  for (const m of p.mesajlar) l.push({ tur: "gorusme", id: `mesaj-${m.no}`, zaman: m.zaman, k: { ozet: m.mesaj }, isim: "destek", ad: kisalt(m.mesaj, 70), alt: `Siteden mesaj, ${KONU[m.konu]}`, son: "" });
  for (const d of p.destek) l.push({ tur: "destek", id: `destek-${d.no}`, zaman: d.zaman, k: d, isim: "destek", ad: d.konu, alt: "Destek talebi", son: d.cozum ? `${sureKisa(new Date(d.cozum) - new Date(d.zaman))} içinde çözüldü` : "Açık" });
  for (const c of p.kampanyalar) l.push({ tur: "kampanya", id: `kampanya-${c.no}`, zaman: c.zaman, k: c, isim: "kampanyalar", ad: c.ad, alt: `Kampanya, ${KANAL[c.kanal][0]}`, son: KAMPANYA[c.tur] });
  return l.sort((a, b) => a.zaman.localeCompare(b.zaman));
}

export const kumasAdi = (renk) => KUMAS[renk]?.[0] ?? "Renk seçilmedi";
export const boya = (e, renk) => { e.style.backgroundColor = KUMAS[renk]?.[1] ?? "transparent"; return e; };
