// Müşteri kurallarının tek kaynağı: seçenekler, form denetimi ve "aramaya değer" tanımı.
export const TURLER = { birey: "Bireysel", topluluk: "Topluluk", marka: "Marka", kurum: "Kurum" };
export const KAYNAKLAR = { site: "Site", instagram: "Instagram", tavsiye: "Tavsiye", dukkan: "Dükkân" };

// Çok harcamış ama uzun süredir gelmeyen müşteri aranmaya değer. Sınırları değiştirmek için yalnızca burası düzenlenir.
export const ILGI = { gun: 90, harcama: 1000000 }; // 10.000 ₺, kuruş

const GUN_MS = 86400000;
const GUN = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" });
const gunNo = (zaman) => Date.parse(GUN.format(new Date(zaman))) / GUN_MS;
export const kacGunOnce = (zaman, simdi) => (zaman ? gunNo(simdi) - gunNo(zaman) : null); // Türkiye takvim günü
export const ilgiBekler = ({ gun, harcama }) => gun !== null && gun >= ILGI.gun && harcama >= ILGI.harcama;

export const kayitNo = (d) => (["string", "number"].includes(typeof d) && /^\d{1,9}$/.test(d) ? Number(d) : 0); // tanınmayan numara 0 olur, hiçbir kayda uymaz
export const tutarGorur = (rol) => rol === "yonetici"; // para tutarı yalnızca Yönetici'ye gönderilir

const tekSatir = (d) => (typeof d === "string" ? d.replace(/\s+/g, " ").trim() : "");
const sec = (liste, d) => (typeof d === "string" && Object.hasOwn(liste, d) ? d : "");

// Tarayıcı ne gönderirse göndersin son söz buradadır. h boşsa v kaydedilebilir.
export function musteriDenetle(g) {
  const v = { ad: tekSatir(g?.ad), tur: sec(TURLER, g?.tur), kaynak: sec(KAYNAKLAR, g?.kaynak), sehir: tekSatir(g?.sehir), eposta: tekSatir(g?.eposta).toLowerCase(), telefon: tekSatir(g?.telefon) };
  const h = {};
  if (v.ad.length < 2) h.ad = "Müşterinin adını yaz, en az 2 harf.";
  else if (v.ad.length > 80) h.ad = "Ad en fazla 80 karakter olabilir.";
  if (!v.tur) h.tur = "Müşterinin türünü seç.";
  if (!v.kaynak) h.kaynak = "Bizi nereden bulduğunu seç.";
  if (v.sehir.length > 40) h.sehir = "Şehir en fazla 40 karakter olabilir.";
  if (v.eposta && (v.eposta.length > 120 || !/^[^\s@<>,;]+@(?:[^\s@<>,;.]+\.)+[^\s@<>,;.]{2,}$/.test(v.eposta))) h.eposta = "Adres eksik görünüyor. Örnek: ad@ornek.com";
  const rakam = v.telefon.replace(/\D/g, "").length;
  if (v.telefon && (v.telefon.length > 25 || !/^\+?[\d\s()-]+$/.test(v.telefon) || rakam < 10 || rakam > 15)) h.telefon = "Telefonu alan koduyla yaz. Örnek: 0500\u00a0000\u00a000\u00a000";
  for (const alan of ["sehir", "eposta", "telefon"]) v[alan] ||= null;
  return { v, h };
}
