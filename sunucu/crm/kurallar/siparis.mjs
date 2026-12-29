// Sipariş kurallarının tek kaynağı: aşama yolu, iptal ve iade şartı, form denetimi, kim neyi yapabilir.
import { BEDENLER, RENKLER, XS_YOK } from "../../teklif.mjs";

export const YOL = {
  dukkan: ["onaylandi", "tasarim_hazir", "baskida", "teslime_hazir", "teslim_edildi"],
  kargo: ["onaylandi", "tasarim_hazir", "baskida", "teslime_hazir", "kargoda", "teslim_edildi"]
};
export const SUREN = YOL.kargo.slice(0, -1);
export const OFIS = ["yonetici", "musteri_iliskileri"]; // sipariş açar, iptal eder, iade alır; Baskı Personeli yalnızca aşama ilerletir
// Görev ve Yetki ekranında yazan işler; sunucu aynı kuralı crm.mjs içindeki listelerle uygular.
export const YETKILI_ISLER = [
  { id: "ilerlet", ad: "Siparişin aşamasını ilerletir", roller: [...OFIS, "atolye"] },
  { id: "tasarim", ad: "Tasarım yükler, yerini ayarlar", roller: [...OFIS, "atolye"] },
  { id: "ac", ad: "Sipariş açar, iptal eder, iade alır", roller: OFIS },
  { id: "teklif", ad: "Teklife yanıt verir, siparişe çevirir", roller: OFIS },
  { id: "musteri", ad: "Müşteri ekler, düzenler, arşivler, iznini kapatır", roller: OFIS },
  { id: "destek", ad: "Destek talebi açar, yanıtlar, çözer", roller: OFIS },
  { id: "kampanya", ad: "Kampanya açar, gönderildi sayar", roller: OFIS },
  { id: "tutar", ad: "Satış ve kampanya tutarlarını görür", roller: ["yonetici"] },
  { id: "fiyat", ad: "Ürün fiyatlarını değiştirir", roller: ["yonetici"] },
  { id: "asistan", ad: "Yönetici Asistanı'na sorar, hedef alır", roller: ["yonetici"] },
  { id: "calisan", ad: "Çalışan hesabı açar, şifresini yeniler, kapatır", roller: ["yonetici"] },
  { id: "yedek", ad: "Yedek indirir, geri yükler", roller: ["yonetici"] }
];
export const EN_COK_KALEM = 30, EN_COK_NOT = 300;

// Teslim saati henüz gelmemiş örnek kayıt teslim edilmiş sayılmaz, bir önceki aşamasında görünür. Sorguda :simdi verilmelidir.
export const simdikiAsama = (t) => `iif(${t}asama = 'teslim_edildi' AND ${t}teslim_zamani > :simdi, iif(${t}teslimat = 'kargo', 'kargoda', 'teslime_hazir'), ${t}asama)`;

// İptal ve iade yolun dışındadır; oradan hiçbir aşamaya dönülmez.
export const siradaki = ({ teslimat, asama }) => (YOL[teslimat].includes(asama) ? YOL[teslimat][YOL[teslimat].indexOf(asama) + 1] ?? null : null);
// Yanlış basılan son adım, onu yapan kişi tarafından 10 dakika içinde geri alınır. İptal ve iade geri alınmaz, zaten onay ister.
const GERI_MS = 600000;
export const oncekiAsama = ({ teslimat, asama }, sonGecis, kim, simdi) => {
  const sira = YOL[teslimat].indexOf(asama);
  return sira > 0 && sonGecis?.asama === asama && kim && sonGecis.kimNo === kim && Date.parse(simdi) - Date.parse(sonGecis.zaman) <= GERI_MS ? YOL[teslimat][sira - 1] : null;
};
export const iptalOlur = (asama) => SUREN.includes(asama);
export const iadeOlur = (asama) => asama === "teslim_edildi";

const nesne = (d) => (d && typeof d === "object" && !Array.isArray(d) ? d : {});
export const tekSatir = (d) => (typeof d === "string" ? d.replace(/\s+/g, " ").trim() : "");

// katalog: Map(ürün kimliği → { kalip, fiyat, aktif }). h boşsa v kaydedilebilir; fiyat her zaman katalogdan gelir, istekten değil.
export function siparisDenetle(govde, katalog) {
  const g = nesne(govde), h = {};
  const v = { teslimat: typeof g.teslimat === "string" && Object.hasOwn(YOL, g.teslimat) ? g.teslimat : "", sehir: tekSatir(g.sehir) || null, tasarim: tekSatir(g.tasarim) || null, kalemler: [] };
  if (!v.teslimat) h.teslimat = "Teslimatı seç: dükkândan ya da kargo.";
  if (v.teslimat === "dukkan") v.sehir = null;
  if (v.teslimat === "kargo" && !v.sehir) h.sehir = "Kargonun gideceği şehri yaz.";
  else if (v.sehir?.length > 40) h.sehir = "Şehir en fazla 40 karakter olabilir.";

  if (v.tasarim?.length > EN_COK_NOT) h.tasarim = `Tasarım notu en fazla ${EN_COK_NOT} karakter olabilir.`;

  const gelen = Array.isArray(g.kalemler) ? g.kalemler : [];
  if (!gelen.length) h.kalemler = "En az bir ürün ekle.";
  else if (gelen.length > EN_COK_KALEM) h.kalemler = `Bir siparişe en çok ${EN_COK_KALEM} satır eklenir.`;
  else gelen.forEach((ham, i) => {
    const k = nesne(ham), urun = typeof k.urun === "string" ? katalog.get(k.urun) : null;
    const hata = !urun ? "Ürünü ve baskı türünü seç."
      : !urun.aktif ? "Bu ürün artık satılmıyor."
      : typeof k.renk !== "string" || !Object.hasOwn(RENKLER, k.renk) ? "Kumaş rengini seç."
      : !BEDENLER.includes(k.beden) ? "Bedeni seç."
      : k.beden === "XS" && XS_YOK.has(urun.kalip) ? "Bu üründe XS beden yok."
      : !Number.isInteger(k.adet) || k.adet < 1 || k.adet > 999 ? "Adet 1 ile 999 arasında olmalı." : "";
    if (hata) { h[`kalem-${i}`] = hata; return; }
    // Aynı ürün, renk ve beden iki satırda yazıldıysa tek kalemde toplanır.
    const ayni = v.kalemler.find((x) => x.urun === k.urun && x.renk === k.renk && x.beden === k.beden);
    if (!ayni) v.kalemler.push({ urun: k.urun, renk: k.renk, beden: k.beden, adet: k.adet, fiyat: urun.fiyat });
    else if (ayni.adet + k.adet > 999) h[`kalem-${i}`] = "Aynı üründen en çok 999 adet yazılır.";
    else ayni.adet += k.adet;
  });
  return { v, h };
}
