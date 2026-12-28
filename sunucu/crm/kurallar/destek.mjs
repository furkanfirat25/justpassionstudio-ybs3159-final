// Destek taleplerinin tek kural kaynağı: durum yolu, öncelik, ilk yanıt ve çözüm hedefi, form denetimi.
import { tekSatir } from "./siparis.mjs";

export const DURUMLAR = ["acik", "islemde", "cozuldu", "kapandi"];
export const GECERLI_GECIS = { acik: ["islemde"], islemde: ["cozuldu"], cozuldu: ["kapandi", "islemde"], kapandi: [] }; // çözülen talep yeniden açılabilir, kapanan açılmaz
// Hedefler açık saatle ölçülür; bir iş günü 9,5 saattir. İki hedef ayrıdır: önce müşteriye dönülür, sonra sorun çözülür.
const IS_GUNU = 9.5;
export const HEDEF = { acil: { yanit: 2, cozum: IS_GUNU }, normal: { yanit: 4, cozum: IS_GUNU }, dusuk: { yanit: IS_GUNU, cozum: 2 * IS_GUNU } };

/* --- Açık saat: pazartesi-cumartesi 09.30-19.00, Türkiye saati (yıl boyu UTC+3) --- */
const SAAT = 3600000, GUN = 24 * SAAT, FARK = 3 * SAAT, ACILIS = 9.5 * SAAT, KAPANIS = 19 * SAAT;
function* acikAraliklar(ms) {
  for (let gun = Math.floor((ms + FARK) / GUN) * GUN; ; gun += GUN) if (new Date(gun).getUTCDay()) yield [Math.max(ms, gun + ACILIS - FARK), gun + KAPANIS - FARK];
}
export function hedefAni(bas, saat) {
  let kalan = saat * SAAT;
  for (const [a, b] of acikAraliklar(Date.parse(bas))) {
    if (b <= a) continue;
    if (a + kalan <= b) return new Date(a + kalan).toISOString();
    kalan -= b - a;
  }
}
export function acikSure(bas, son) { // milisaniye
  const bitis = Date.parse(son);
  let toplam = 0;
  for (const [a, b] of acikAraliklar(Date.parse(bas))) {
    if (a >= bitis) return toplam;
    toplam += Math.max(0, Math.min(b, bitis) - a);
  }
}
// son: yanıtın ya da çözümün anı; henüz yoksa şu an.
export const hedefDurumu = (tur, { acilis, oncelik, [tur]: zaman }, simdi) => {
  const saat = HEDEF[oncelik][tur], sure = acikSure(acilis, zaman ?? simdi);
  return { son: hedefAni(acilis, saat), sure, oran: sure / (saat * SAAT), asti: sure > saat * SAAT };
};

// t: tablonun kısa adı ve noktası.
// Yanıt ya da çözüm saati henüz gelmemiş örnek kayıt o durumda sayılmaz. an: sorgudaki zaman parametresi.
export const simdikiDurum = (t = "", an = ":simdi") => `CASE WHEN ${t}ilk_yanit > ${an} THEN 'acik' WHEN ${t}cozum > ${an} THEN iif(${t}ilk_yanit IS NULL, 'acik', 'islemde') ELSE ${t}durum END`;

const nesne = (d) => (d && typeof d === "object" && !Array.isArray(d) ? d : {});
export const oncelikMi = (d) => typeof d === "string" && Object.hasOwn(HEDEF, d);
export const EN_COK_COZUM = 500;
export function talepDenetle(govde) {
  const g = nesne(govde), h = {}, v = { konu: tekSatir(g.konu), oncelik: oncelikMi(g.oncelik) ? g.oncelik : "" };
  const boy = [...v.konu].length; // veritabanı da emojiyi tek karakter sayar
  if (boy < 3 || boy > 120 || v.konu.includes("\0")) h.konu = "Sorunu kısaca yaz, 3 ile 120 karakter arası.";
  if (!v.oncelik) h.oncelik = "Önceliği seç.";
  return { v, h };
}
export function cozumDenetle(metin) {
  const not = tekSatir(metin);
  return not.length < 3 || not.length > EN_COK_COZUM ? { hata: `Ne yapıldığını yaz, 3 ile ${EN_COK_COZUM} karakter arası.` } : { not };
}
