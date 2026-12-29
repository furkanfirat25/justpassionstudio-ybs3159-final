// Giriş kuralları: şifre özeti, yanlış deneme sınırı ve oturum süresi.
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const ozetle = promisify(scrypt);
const AYAR = { N: 65536, r: 8, p: 2, maxmem: 128 * 1024 * 1024 }; // bir deneme bilerek yavaştır; şifre tahminini zorlaştırır
const BOY = 32;

export const EN_AZ_SIFRE = 10;
export const EN_COK_SIFRE = 200;
export const OTURUM_SANIYE = 12 * 3600;
export const EN_COK_YANLIS = 5;
export const BEKLEME_DK = 15;

export const epostaDuzelt = (d) => (typeof d === "string" ? d.trim().toLowerCase() : "");
export const epostaGecerli = (d) => d.length <= 120 && /^[^\s@<>,;]+@(?:[^\s@<>,;.]+\.)+[^\s@<>,;.]{2,}$/.test(d);

// Biçim: scrypt$N$r$p$tuz$özet. Ayar ileride değişse de eski şifreler okunur.
export async function sifreOzeti(sifre) {
  const tuz = randomBytes(16);
  const ozet = await ozetle(sifre.normalize("NFKC"), tuz, BOY, AYAR);
  return ["scrypt", AYAR.N, AYAR.r, AYAR.p, tuz.toString("base64"), ozet.toString("base64")].join("$");
}

// E-posta kayıtlı değilse de aynı süre harcanır; yanıt süresi kaydın varlığını belli etmez.
const BOS_KAYIT = await sifreOzeti(randomBytes(16).toString("hex"));
export async function sifreDogru(sifre, kayit) {
  const [, N, r, p, tuz, ozet] = (kayit ?? BOS_KAYIT).split("$");
  const beklenen = Buffer.from(ozet, "base64");
  const gelen = await ozetle(sifre.normalize("NFKC"), Buffer.from(tuz, "base64"), beklenen.length, { N: +N, r: +r, p: +p, maxmem: AYAR.maxmem });
  return timingSafeEqual(gelen, beklenen) && !!kayit;
}

/* --- Yanlış deneme sınırı -------------------------------------------------- */
// Bellekte tutulur, sunucu kapanınca sıfırlanır. Kayıtlı olmayan e-posta da aynı biçimde sayılır.
const denemeler = new Map(); // e-posta → { sayi, bitis }

export function beklemeDakikasi(eposta, simdi = Date.now()) {
  for (const [k, d] of denemeler) if (d.bitis <= simdi) denemeler.delete(k);
  const d = denemeler.get(eposta);
  return d && d.sayi >= EN_COK_YANLIS ? Math.ceil((d.bitis - simdi) / 60000) : 0;
}
// Şifre denetlenmeden önce sayılır; aynı anda gönderilen istekler sınırı aşamaz.
export const denemeYaz = (eposta, simdi = Date.now()) =>
  denemeler.set(eposta, { sayi: (denemeler.get(eposta)?.sayi ?? 0) + 1, bitis: simdi + BEKLEME_DK * 60000 });
export const denemeSil = (eposta) => denemeler.delete(eposta);

/* --- Oturum anahtarı -------------------------------------------------------- */
export const yeniAnahtar = () => randomBytes(32).toString("base64url");
export const anahtarOzeti = (anahtar) => createHash("sha256").update(anahtar).digest("hex");
