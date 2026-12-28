// Kampanyaların tek kural kaynağı: kanal, hedef grup, izin şartı, dönüşüm süresi, atıf, ROI ve form denetimi.
import { tekSatir } from "./siparis.mjs";
import { gunu } from "./kpi.mjs";
import { GRUPLAR } from "./rfm.mjs";

export const KANALLAR = { whatsapp: "WhatsApp", sms: "SMS", eposta: "E-posta" };
export const HEDEFLER = { hepsi: "Bütün müşteriler", yakin: "Son 90 günde alanlar", uzak: "90 gündür almayanlar", hic: "Hiç almamış olanlar", toplu: "Topluluk, marka ve kurumlar", ...Object.fromEntries(GRUPLAR.map((g) => [`rfm-${g.id}`, `Müşteri grubu: ${g.ad}`])) }; // rfm- ile başlayanlar Analitik ekranının gruplarıdır
export const SURELER = [7, 14, 30]; // mesajdan sonra kaç gün içindeki sipariş sayılır
// Mesaja eklenebilen site fotoğrafları. Dosya yolu yalnızca buradan gelir.
export const GORSELLER = {
  "balikcil-sweatshirt": ["Balıkçıl nakışlı sweatshirt", "sanat-balikcil-sweatshirt-700.webp"], "kemer-hoodie": ["Kemer baskılı hoodie", "minimal-kemer-hoodie-700.webp"],
  "zeytin-fermuarli": ["Zeytin dallı fermuarlı", "sanat-zeytin-fermuarli-700.webp"], "gelincik-tisort": ["Gelincik baskılı tişört", "minimal-gelincik-tisort-700.webp"],
  "pelikan-tisort": ["Pelikan baskılı tişört", "sanat-pelikan-tisort-700.webp"], "kirlangic-nakis": ["Kırlangıç nakışı", "minimal-kirlangic-nakis-700.webp"],
  "astronomi-topluluk": ["Astronomi topluluğu", "topluluk-astronomi-700.webp"], "dagcilik-topluluk": ["Dağcılık topluluğu", "topluluk-dagcilik-700.webp"]
};
export const gorselYolu = (id) => (Object.hasOwn(GORSELLER, id ?? "") ? `/assets/images/galeri/${GORSELLER[id][1]}` : null);
export const EN_COK_MESAJ = 300;
export const AZ_KISI = 30; // bundan az kişiye ulaşan kampanyanın oranı bir iki siparişle çok değişir

const GUN_MS = 86400000;
export const gunSonra = (zaman, gun) => new Date(Date.parse(zaman) + gun * GUN_MS).toISOString();
export const gecerliSiparis = "asama NOT IN ('iptal', 'iade')"; // onaylanmış, iptal ya da tam iade edilmemiş

// Bir kişi, o kanalda :an itibarıyla en yeni kararı "verildi" ise hedef olabilir. İzni hiç yazılmamış kişi izinsizdir.
const IZINLI = "coalesce((SELECT i.durum FROM izinler i WHERE i.musteri_id = m.id AND i.kanal = :kanal AND i.zaman <= :an ORDER BY i.zaman DESC, i.id DESC LIMIT 1) = 'verildi', 0)";
const SON = `(SELECT max(s.siparis_zamani) FROM siparisler s WHERE s.musteri_id = m.id AND s.${gecerliSiparis} AND s.siparis_zamani <= :an)`;
// Hedef gruba giren arşivlenmemiş müşteriler ve o andaki izinleri. :sinir = :an'dan 90 gün öncesi.
export const HEDEF_SORGUSU = `SELECT no, izinli FROM (SELECT m.id no, m.tur, ${IZINLI} izinli, ${SON} son FROM musteriler m WHERE m.durum = 'aktif' AND m.olusturma <= :an)
  WHERE CASE :hedef WHEN 'hepsi' THEN 1 WHEN 'yakin' THEN son >= :sinir WHEN 'uzak' THEN son < :sinir WHEN 'hic' THEN son IS NULL WHEN 'toplu' THEN tur <> 'birey' END ORDER BY no`;
export const hedefDegerleri = (kanal, hedef, an) => ({ kanal, hedef, an, sinir: gunSonra(an, -90) });

/* --- Atıf --- */
// ulasilan: [{ kampanya, musteri, zaman, gun }], siparisler: [{ no, musteri, zaman }] (yalnızca geçerli olanlar).
// Sipariş, süresi içinde ulaşan mesajlardan en yenisine yazılır; bir sipariş iki kampanyaya birden sayılmaz.
export function atfet(ulasilan, siparisler) {
  const kisi = Map.groupBy(ulasilan, (u) => u.musteri), sonuc = [];
  for (const s of siparisler) {
    const uygun = (kisi.get(s.musteri) ?? []).filter((u) => u.zaman < s.zaman && s.zaman <= gunSonra(u.zaman, u.gun));
    const son = uygun.reduce((a, b) => (!a || b.zaman > a.zaman || (b.zaman === a.zaman && b.kampanya > a.kampanya) ? b : a), null);
    if (son) sonuc.push({ ...s, kampanya: son.kampanya });
  }
  return sonuc;
}

export const yuzde = (pay, payda) => (payda ? Math.round((1000 * pay) / payda) / 10 : null);
// Satışa göre getiri. Maliyet ya da kampanyaya yazılan sipariş yoksa hesap yapılmaz.
export const roi = ({ maliyet, satis, donen }) => (maliyet > 0 && donen > 0 ? Math.round((100 * (satis - maliyet)) / maliyet) : null);
export const roiEngeli = ({ maliyet, donen }) => (maliyet > 0 && donen > 0 ? null : maliyet > 0 ? "Kampanyaya yazılan sipariş yok." : "Maliyet yazılmamış.");

// Listesi hazır ama gönderilmemiş, dönüşüm süresi işleyen ve süresi dolmuş kampanya.
export const kampanyaDurumu = ({ gonderildi, bitis }, simdi) => (!gonderildi ? "hazir" : simdi < bitis ? "suruyor" : "bitti");

/* --- Kampanya günleri ile hemen öncesi --- */
// gunler: Map("2026-12-01" → sipariş). Pazar kapalı olduğu, bugün bitmediği için sayılmaz.
// Süren kampanyada yalnızca geçen günler alınır ve öncesinden de o kadar gün bakılır; yeni başlayan kampanya ortalamayı kaydırmaz.
// butun: başka yıllar dahil gönderilmiş bütün kampanyalar; onların günü "öncesi" sayılmaz.
export function karsilastir(kampanyalar, gunler, bugun, butun = kampanyalar) {
  const icinde = new Set(), once = new Set(), dolu = new Set(), ekle = (kume, bas, n) => { for (let i = 0; i < Math.abs(n); i++) kume.add(gunu(gunSonra(bas, n < 0 ? -1 - i : i))); };
  for (const k of kampanyalar) { const n = Math.min(k.gun, Math.round((Date.parse(bugun) - Date.parse(gunu(k.baslangic))) / GUN_MS)); if (n > 0) { ekle(icinde, k.baslangic, n); ekle(once, k.baslangic, -n); } }
  for (const k of butun) ekle(dolu, k.baslangic, k.gun);
  const ilk = [...gunler.keys()].sort()[0] ?? bugun;
  const ortalama = (kume, haric) => {
    const l = [...kume].filter((g) => g < bugun && g >= ilk && !haric?.has(g) && new Date(g).getUTCDay());
    return l.length ? Math.round((10 * l.reduce((n, g) => n + (gunler.get(g) ?? 0), 0)) / l.length) / 10 : null;
  };
  return { icinde: ortalama(icinde), once: ortalama(once, dolu) };
}

/* --- Form --- */
const nesne = (d) => (d && typeof d === "object" && !Array.isArray(d) ? d : {});
export const listede = (liste, d) => (typeof d === "string" && Object.hasOwn(liste, d) ? d : "");
export function kampanyaDenetle(govde, { tutar }) {
  const g = nesne(govde), h = {};
  const v = { ad: tekSatir(g.ad), kanal: listede(KANALLAR, g.kanal), hedef: listede(HEDEFLER, g.hedef), mesaj: tekSatir(g.mesaj), gorsel: null, gun: g.gun, maliyet: 0 };
  const boy = (m) => [...m].length;
  if (boy(v.ad) < 3 || boy(v.ad) > 80 || v.ad.includes("\0")) h.ad = "Kampanyaya ad ver, 3 ile 80 karakter arası.";
  if (!v.kanal) h.kanal = "Kanalı seç.";
  if (!v.hedef) h.hedef = "Hedef grubu seç.";
  if (boy(v.mesaj) < 10 || boy(v.mesaj) > EN_COK_MESAJ || v.mesaj.includes("\0")) h.mesaj = `Mesajı yaz, 10 ile ${EN_COK_MESAJ} karakter arası.`;
  if (!SURELER.includes(v.gun)) h.gun = "Süreyi seç.";
  if (g.gorsel && v.kanal !== "sms" && !(v.gorsel = listede(GORSELLER, g.gorsel) || null)) h.gorsel = "Fotoğrafı listeden seç.";
  // Maliyeti yalnızca tutarları gören rol yazar. Kuruş olarak gelir.
  if (tutar && g.maliyet != null) {
    if (!Number.isSafeInteger(g.maliyet) || g.maliyet < 0 || g.maliyet > 1e9) h.maliyet = "Maliyeti lira olarak yaz. Bilmiyorsan boş bırak.";
    else v.maliyet = g.maliyet;
  }
  return { v, h };
}
