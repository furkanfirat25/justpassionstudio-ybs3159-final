// Teklif formu: talebi denetler, veritabanına yazar, atölyenin e-postasına haber verir.
// Veritabanı, e-posta ve kişi başı sınır iletişim formuyla ortaktır (iletisim.mjs).
import { vt, birlikte, musteriNo, kampanyaIzni, izinSatiri, kisiDenetle, sinirda, hakYaz, epostaAcik, haberVer } from "./iletisim.mjs";
import { birKez } from "./crm/veri/bir-kez.mjs";
import { gorselCoz, tasarimYaz, yerVar } from "./gorsel.mjs";

// Kimlikler website/js/products.js ile aynıdır.
const KALIPLAR = {
  "regular-tisort": "Regular Tişört", "oversize-tisort": "Oversize Tişört", "polo-yaka": "Polo Yaka",
  "bisiklet-yaka-sweatshirt": "Bisiklet Yaka Sweatshirt", "kapusonlu-hoodie": "Kapüşonlu Hoodie", "fermuarli-hoodie": "Fermuarlı Hoodie"
};
export const XS_YOK = new Set(["polo-yaka", "fermuarli-hoodie"]);
export const RENKLER = { "beyaz": "Beyaz", "kemik-krem": "Kemik Krem", "espresso-kahve": "Espresso Kahve", "antrasit": "Antrasit", "siyah": "Siyah" };
const BASKILAR = { oner: "Siz önerin", dtg: "Epson DTG Baskı", dtf: "DTF Baskı", nakis: "Özel Nakış" };
export const BEDENLER = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];

const teklifEkle = vt.prepare(`INSERT INTO teklifler (ad, eposta, telefon, kalip, renk, baski, teslim, aciklama, eposta_durumu, kvkk_zamani, olusturma, musteri_id, tasarim_id)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
const bedenEkle = vt.prepare("INSERT INTO teklif_bedenleri (teklif_id, beden, adet) VALUES (?, ?, ?)");

const gun = (fark) => new Date(Date.now() + fark * 86400000).toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });
const metin = (d) => (typeof d === "string" ? d.trim() : "");

// Tarayıcıdaki denetimin aynısı (website/js/teklif.js); tarayıcı atlansa da burada durur.
function denetle(g) {
  const { v, h } = kisiDenetle(g);
  Object.assign(v, { kalip: metin(g?.kalip), renk: metin(g?.renk), baski: metin(g?.baski), telefon: metin(g?.telefon), teslim: metin(g?.teslim), aciklama: metin(g?.aciklama) });
  if (!Object.hasOwn(KALIPLAR, v.kalip)) h.kalip = "Bir kalıp seç.";
  if (!Object.hasOwn(RENKLER, v.renk)) h.renk = "Bir renk seç.";
  if (!Object.hasOwn(BASKILAR, v.baski)) h.baski = "Bir baskı türü seç.";

  const gelen = g?.bedenler && typeof g.bedenler === "object" && !Array.isArray(g.bedenler) ? Object.entries(g.bedenler) : [];
  const gecerli = gelen.every(([b, n]) => BEDENLER.includes(b) && Number.isInteger(n) && n >= 0 && n <= 999 && !(b === "XS" && n && XS_YOK.has(v.kalip)));
  v.bedenler = BEDENLER.map((b) => [b, gelen.find(([x]) => x === b)?.[1]]).filter(([, n]) => n > 0);
  if (!gecerli) h.bedenler = "Beden ve adetleri yeniden yaz. Bir bedenden en fazla 999 adet yazılabilir.";
  else if (!v.bedenler.length) h.bedenler = "En az bir bedene adet yaz.";

  if (v.teslim && (!/^\d{4}-\d\d-\d\d$/.test(v.teslim) || new Date(`${v.teslim}T00:00:00Z`).toJSON()?.slice(0, 10) !== v.teslim || v.teslim < gun(1) || v.teslim > gun(365))) h.teslim = "Yarından başlayan, bir yıl içinde bir tarih seç.";
  if (v.telefon && !(v.telefon.length <= 25 && /^[\d\s()+-]+$/.test(v.telefon) && /^\d{10,15}$/.test(v.telefon.replace(/\D/g, "")))) h.telefon = "Telefon numarası eksik görünüyor. Örnek: 0532 000 00 00";
  if (v.aciklama.length > 1500) h.aciklama = "Açıklama en fazla 1500 karakter olabilir.";
  if (g?.tasarim != null && !Object.keys(h).length) { // büyük dosya ancak formun gerisi doğruysa çözülür
    v.tasarim = gorselCoz(g.tasarim);
    if (v.tasarim.hata) h.tasarim = v.tasarim.hata;
    else if (!yerVar(v.tasarim.icerik.length)) h.tasarim = "Şu an dosya alamıyoruz. Dosyayı kaldırıp talebini gönder, tasarımını WhatsApp'tan ilet.";
  }
  return { v, h };
}

// Yanıtı yolda kaybolan talep yeniden gönderilirse ikinci kez kaydedilmez, ilk numara döner.
export const teklifAl = (govde, ip) => teklifYaz(govde, { kim: ip });
const teklifYaz = birKez((govde, { kim: ip }) => {
  if (govde?.web_sitesi) return { durum: 400, veri: { kod: "gecersiz", mesaj: "Talep gönderilemedi. Bize WhatsApp'tan yazabilirsin." } };
  if (sinirda(ip)) return { durum: 429, veri: { kod: "sinir", mesaj: "Kısa sürede çok talep geldi. Bir saat sonra yeniden dene ya da WhatsApp'tan yaz." } };
  const { v, h } = denetle(govde);
  if (Object.keys(h).length) return { durum: 422, veri: { kod: "eksik", mesaj: "İşaretli alanları düzelt.", hatalar: h } };

  const an = new Date().toISOString();
  const id = birlikte(() => { // talep, bedenleri ve müşteri kaydı birlikte yazılır
    const musteri = kampanyaIzni(musteriNo(v, an), v.kampanya, an), tasarim = v.tasarim ? tasarimYaz(v.tasarim, { musteri, an }) : null;
    const no = Number(teklifEkle.run(v.ad, v.eposta, v.telefon || null, v.kalip, v.renk, v.baski, v.teslim || null, v.aciklama || null, epostaAcik ? "bekliyor" : "kapali", an, an, musteri, tasarim).lastInsertRowid);
    for (const [beden, adet] of v.bedenler) bedenEkle.run(no, beden, adet);
    return no;
  });
  hakYaz(ip);

  const no = `T-${1000 + id}`;
  if (epostaAcik) {
    const toplam = v.bedenler.reduce((t, [, n]) => t + n, 0);
    haberVer("teklifler", id, no, `${no} · Teklif · ${toplam} ${KALIPLAR[v.kalip]} · ${v.ad}`, [
      `Kalıp: ${KALIPLAR[v.kalip]}`,
      `Renk: ${RENKLER[v.renk]}`,
      `Baskı: ${BASKILAR[v.baski]}`,
      `Adet: ${toplam} (${v.bedenler.map(([b, n]) => `${b}: ${n}`).join(", ")})`,
      `İstenen teslim: ${v.teslim ? v.teslim.split("-").reverse().join(".") : "belirtilmedi"}`,
      `Tasarım: ${v.tasarim ? `${v.tasarim.dosya}, CRM'deki Teklifler ekranında` : "dosya eklenmedi"}`,
      "", v.aciklama || "Açıklama yazılmadı.", "",
      v.ad, v.eposta, ...(v.telefon ? [v.telefon] : []), izinSatiri(v), `Kayıt: ${no}`
    ].join("\n"), v.eposta);
  }
  return { durum: 201, veri: { kod: "kaydedildi", no } };
});
