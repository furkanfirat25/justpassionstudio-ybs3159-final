// Yüklenen tasarım dosyası: türü adından değil içinden tanınır, ölçüsü okunur, müşterinin kaydına yazılır. Teklif formu ve CRM ortak kullanır.
// SVG ve PDF alınmaz: içlerinde betik taşıyabilirler.
import { vt } from "./iletisim.mjs";

export const EN_COK_BAYT = 8 * 1024 * 1024;
const EN_AZ_KENAR = 16, EN_COK_KENAR = 12000, EN_COK_ALAN = 50e6; // 40 cm, 300 dpi baskıya yeter; daha büyüğü açılırken tarayıcıyı kilitler
const TUR_HATASI = "PNG, JPG ya da WebP bir görsel seç.";

function pngOlcu(b) {
  return b.length > 32 && b.readUInt32BE(0) === 0x89504e47 && b.toString("latin1", 12, 16) === "IHDR" ? { tur: "image/png", en: b.readUInt32BE(16), boy: b.readUInt32BE(20) } : null;
}
function webpOlcu(b) {
  if (b.length < 32 || b.toString("latin1", 0, 4) !== "RIFF" || b.toString("latin1", 8, 12) !== "WEBP") return null;
  const parca = b.toString("latin1", 12, 16), tur = "image/webp";
  if (parca === "VP8X") return { tur, en: b.readUIntLE(24, 3) + 1, boy: b.readUIntLE(27, 3) + 1 };
  if (parca === "VP8L") { const n = b.readUInt32LE(21); return { tur, en: (n & 0x3fff) + 1, boy: ((n >>> 14) & 0x3fff) + 1 }; }
  return parca === "VP8 " ? { tur, en: b.readUInt16LE(26) & 0x3fff, boy: b.readUInt16LE(28) & 0x3fff } : null;
}
// JPEG: ölçü, bölüm bölüm ilerleyince gelen SOF bölümündedir. Telefon fotoğrafı yan kaydedildiyse (EXIF 5-8) en ve boy yer değiştirir.
function jpegOlcu(b) {
  if (b.length < 32 || b.readUInt16BE(0) !== 0xffd8) return null;
  let yan = false;
  for (let i = 2; i + 9 < b.length;) {
    if (b[i] !== 0xff) return null;
    const k = b[i + 1];
    if (k === 0xff) { i++; continue; }
    if (k >= 0xc0 && k <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(k)) {
      const boy = b.readUInt16BE(i + 5), en = b.readUInt16BE(i + 7);
      return { tur: "image/jpeg", en: yan ? boy : en, boy: yan ? en : boy };
    }
    const uzunluk = b.readUInt16BE(i + 2);
    if (k === 0xe1 && b.toString("latin1", i + 4, i + 8) === "Exif") yan = exifYan(b.subarray(i + 10, i + 2 + uzunluk));
    i += 2 + Math.max(2, uzunluk);
  }
  return null;
}
function exifYan(t) {
  try {
    const kucuk = t.toString("latin1", 0, 2) === "II", iki = (n) => (kucuk ? t.readUInt16LE(n) : t.readUInt16BE(n)), bas = kucuk ? t.readUInt32LE(4) : t.readUInt32BE(4);
    for (let i = 0; i < iki(bas); i++) if (iki(bas + 2 + i * 12) === 0x0112) return iki(bas + 10 + i * 12) >= 5;
  } catch { /* bozuk EXIF: yön bilinmiyor sayılır */ }
  return false;
}

// Yarıda kesilmiş dosya kabul edilmez: her türün kendi bitiş işareti aranır.
const tamMi = (b, tur) => (tur === "image/png" ? b.subarray(-4096).includes("IEND") : tur === "image/jpeg" ? b.subarray(-65536).includes(Buffer.from([0xff, 0xd9])) : b.length >= b.readUInt32LE(4) + 8);

const temiz = (d) => (typeof d === "string" ? d.replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "").replace(/^.*[\\/]/s, "").replace(/\s+/g, " ").trim() : "");

// g: { ad: dosya adı, veri: base64 }. Sonuç { dosya, ad, tur, en, boy, icerik } ya da { hata }.
export function gorselCoz(g) {
  if (typeof g?.veri !== "string" || !g.veri || g.veri.length > EN_COK_BAYT * 4 / 3 + 4) return { hata: typeof g?.veri === "string" && g.veri ? "Dosya 8 MB'tan büyük. Daha küçük bir kopyasını seç." : TUR_HATASI };
  const icerik = Buffer.from(g.veri, "base64");
  if (icerik.length > EN_COK_BAYT) return { hata: "Dosya 8 MB'tan büyük. Daha küçük bir kopyasını seç." };
  const olcu = pngOlcu(icerik) ?? jpegOlcu(icerik) ?? webpOlcu(icerik);
  if (!olcu) return { hata: TUR_HATASI };
  if (Math.min(olcu.en, olcu.boy) < EN_AZ_KENAR || Math.max(olcu.en, olcu.boy) > EN_COK_KENAR) return { hata: `Görselin kenarları ${EN_AZ_KENAR} ile ${EN_COK_KENAR} piksel arasında olmalı.` };
  if (olcu.en * olcu.boy > EN_COK_ALAN) return { hata: "Görsel çok büyük. En çok 50 megapiksellik bir kopyasını seç." };
  if (!tamMi(icerik, olcu.tur)) return { hata: "Dosya yarım kalmış görünüyor. Başka bir kopyasını seç." };
  const uzanti = olcu.tur === "image/jpeg" ? ".jpg" : `.${olcu.tur.slice(6)}`, govde = temiz(g.ad).replace(/\.[^.]{1,5}$/, "").slice(0, 100).trim() || "tasarım";
  return { ...olcu, icerik, dosya: govde + uzanti, ad: govde.replace(/[_-]+/g, " ").slice(0, 60).trim() || "Tasarım" };
}

// Halka açık form diski dolduramasın: siteden gelip siparişe girmemiş dosyaların toplamı sınırlıdır.
const SITE_KOTASI = 500 * 1024 * 1024;
const bekleyen = vt.prepare("SELECT coalesce(sum(length(t.icerik)), 0) n FROM tasarimlar t WHERE EXISTS (SELECT 1 FROM teklifler WHERE tasarim_id = t.id) AND NOT EXISTS (SELECT 1 FROM siparis_tasarimlari WHERE tasarim_id = t.id)");
export const yerVar = (bayt, kota = SITE_KOTASI) => bekleyen.get().n + bayt <= kota;

const ekle = vt.prepare(`INSERT INTO tasarimlar (musteri_id, ad, dosya_adi, tur, en, boy, icerik, sentetik, olusturma)
  VALUES (:musteri, :ad, :dosya, :tur, :en, :boy, :icerik, (SELECT sentetik FROM musteriler WHERE id = :musteri), :an)`);
export const tasarimYaz = ({ ad, dosya, tur, en, boy, icerik }, { musteri, an }) => Number(ekle.run({ musteri, ad, dosya, tur, en, boy, icerik, an }).lastInsertRowid);
