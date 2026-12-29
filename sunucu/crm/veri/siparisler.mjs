// Siparişler ekranının verisi: ayın listesi, tek siparişin ayrıntısı, yeni sipariş, aşama, iptal, iade ve ürün fiyatı.
// Tutar hiçbir yere yazılmaz, kalemlerden hesaplanır; bu yüzden panel ve profil aynı anda güncellenir.
import { vt, birlikte } from "../../iletisim.mjs";
import { RENKLER, BEDENLER, XS_YOK } from "../../teklif.mjs";
import { birKez } from "./bir-kez.mjs";
import { teklifBul, teklifOnayla } from "./teklifler.mjs";
import { siparisTasarimlari, musteriTasarimlari } from "./tasarimlar.mjs";
import { NO_BASI, cevrilir } from "../kurallar/teklif.mjs";
import { gunu, sinirlar } from "../kurallar/kpi.mjs";
import { kayitNo, tutarGorur } from "../kurallar/musteri.mjs";
import { SUREN, OFIS, siradaki, oncekiAsama, EN_COK_NOT, simdikiAsama, iptalOlur, iadeOlur, siparisDenetle, tekSatir } from "../kurallar/siparis.mjs";

const SURENLER = SUREN.map((a) => `'${a}'`).join(", ");
const GECERLI = "s.asama NOT IN ('iptal', 'iade')";
const liste = vt.prepare(`SELECT s.id no, s.musteri_id musteri, m.ad, s.teslimat, s.sehir, ${simdikiAsama("s.")} asama, s.siparis_zamani zaman, s.sentetik ornek,
  coalesce(sum(k.adet), 0) adet, iif(${GECERLI}, coalesce(sum(k.adet - k.iade_adet), 0), 0) netAdet, count(DISTINCT u.kalip) cesit,
  iif(${GECERLI}, coalesce(sum((k.adet - k.iade_adet) * k.birim_fiyat), 0), 0) net,
  (SELECT u2.kalip FROM siparis_kalemleri i JOIN urunler u2 ON u2.id = i.urun_id WHERE i.siparis_id = s.id ORDER BY i.adet * i.birim_fiyat DESC, i.id LIMIT 1) kalip
  FROM siparisler s JOIN musteriler m ON m.id = s.musteri_id LEFT JOIN siparis_kalemleri k ON k.siparis_id = s.id LEFT JOIN urunler u ON u.id = k.urun_id
  WHERE s.siparis_zamani <= :simdi AND ((s.siparis_zamani >= :bas AND s.siparis_zamani < :bit) OR ${simdikiAsama("s.")} IN (${SURENLER}))
  GROUP BY s.id ORDER BY s.siparis_zamani DESC, s.id DESC`);
const ilkSiparis = vt.prepare("SELECT min(siparis_zamani) z FROM siparisler WHERE siparis_zamani <= :simdi");
const biri = vt.prepare(`SELECT s.id no, s.musteri_id musteri, m.ad, s.teslimat, s.sehir, s.kargo_firmasi firma, s.takip_no takip, s.teklif_id + ${NO_BASI} teklif, s.tasarim_notu tasarim, ${simdikiAsama("s.")} asama, s.siparis_zamani zaman, iif(s.teslim_zamani > :simdi, NULL, s.teslim_zamani) teslim, s.iptal_zamani iptal, s.sentetik ornek
  FROM siparisler s JOIN musteriler m ON m.id = s.musteri_id WHERE s.id = :no AND s.siparis_zamani <= :simdi`);
const kalemleri = vt.prepare(`SELECT k.id no, u.kalip, u.baski, k.renk, k.beden, k.adet, k.iade_adet iade, k.birim_fiyat fiyat, u.liste_fiyati liste
  FROM siparis_kalemleri k JOIN urunler u ON u.id = k.urun_id WHERE k.siparis_id = ? ORDER BY k.id`);
const gecisleri = vt.prepare("SELECT g.id, g.asama, g.adet, g.zaman, u.ad kim, g.kullanici_id kimNo FROM siparis_gecisleri g LEFT JOIN kullanicilar u ON u.id = g.kullanici_id WHERE g.siparis_id = ? ORDER BY g.id");
const urunler = vt.prepare("SELECT id, kalip, baski, liste_fiyati fiyat, aktif FROM urunler ORDER BY rowid");
const kisiler = vt.prepare("SELECT id no, ad, sehir FROM musteriler WHERE durum = 'aktif' AND olusturma <= :simdi ORDER BY ad");

const ayEkle = (ay, n) => new Date(Date.UTC(Number(ay.slice(0, 4)), Number(ay.slice(5)) - 1 + n, 1)).toISOString().slice(0, 7);

export function siparisListesi({ rol, sorgu, simdi = new Date().toISOString() }) {
  const buAy = gunu(simdi).slice(0, 7), ay = sorgu?.get("ay") ?? buAy;
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(ay) || ay > buAy) return null;
  const son = new Date(Date.parse(`${ayEkle(ay, 1)}-01`) - 86400000).toISOString().slice(0, 10);
  const [bas, bit] = sinirlar({ bas: `${ay}-01`, son });
  const ilk = gunu(ilkSiparis.get({ simdi }).z ?? simdi).slice(0, 7), aylar = [];
  for (let a = buAy; a >= ilk; a = ayEkle(a, -1)) aylar.push(a);
  const ofis = OFIS.includes(rol), tutar = tutarGorur(rol);
  const kayitlar = liste.all({ simdi, bas, bit }).map(({ ornek, musteri, net, ...s }) => ({
    ...s, ornek: ornek === 1, ay: s.zaman >= bas && s.zaman < bit, gun: Number(gunu(s.zaman).slice(8)), ...(ofis ? { musteri } : {}), ...(tutar ? { net } : {})
  }));
  return { simdi, ay, aylar, bugun: ay === buAy ? Number(gunu(simdi).slice(8)) : Number(son.slice(8)), gunSayisi: Number(son.slice(8)), tutar, ofis, fiyatlar: rol === "yonetici", kayitlar };
}

export function siparisAyrintisi({ rol, kim, sorgu, simdi = new Date().toISOString() }) {
  const s = biri.get({ no: kayitNo(sorgu.get("no")), simdi });
  if (!s) return null;
  const ofis = OFIS.includes(rol), tutar = tutarGorur(rol), kalemler = kalemleri.all(s.no);
  const toplam = kalemler.reduce((t, k) => t + k.adet * k.fiyat, 0), iade = kalemler.reduce((t, k) => t + k.iade * k.fiyat, 0);
  if (!tutar) for (const k of kalemler) { delete k.fiyat; delete k.liste; }
  const tasarimlar = siparisTasarimlari(s.no), tasarimlari = musteriTasarimlari(s.musteri, simdi);
  if (!ofis) delete s.musteri;
  const gecisler = gecisleri.all(s.no);
  return {
    ...s, ornek: s.ornek === 1, sonraki: siradaki(s), onceki: oncekiAsama(s, gecisler.at(-1), kim, simdi), iptalOlur: ofis && iptalOlur(s.asama), iadeOlur: ofis && iadeOlur(s.asama),
    tutar, ...(tutar ? { toplam, iade, net: ["iptal", "iade"].includes(s.asama) ? 0 : toplam - iade } : {}), kalemler, tasarimlar, tasarimlari, gecisler: gecisler.map(({ id, kimNo, ...g }) => g)
  };
}

// Yeni sipariş penceresinin seçenekleri. Liste fiyatı sitede de yazdığı için sipariş açabilen iki role gider.
export const siparisSecenekleri = ({ simdi = new Date().toISOString() } = {}) => ({
  kisiler: kisiler.all({ simdi }), urunler: urunler.all().filter((u) => u.aktif), renkler: Object.keys(RENKLER), bedenler: BEDENLER, xsYok: [...XS_YOK]
});
export const urunFiyatlari = () => ({ urunler: urunler.all() });

/* --- Yazma: { durum, veri } döner --- */
const musteriBul = vt.prepare("SELECT id, durum, sentetik FROM musteriler WHERE id = ?");
const ekle = vt.prepare("INSERT INTO siparisler (musteri_id, teklif_id, teslimat, sehir, tasarim_notu, asama, siparis_zamani, sentetik) VALUES (:musteri, :teklif, :teslimat, :sehir, :tasarim, 'onaylandi', :an, :sentetik)");
const kalemEkle = vt.prepare("INSERT INTO siparis_kalemleri (siparis_id, urun_id, renk, beden, adet, birim_fiyat) VALUES (:no, :urun, :renk, :beden, :adet, :fiyat)");
const gecisYaz = vt.prepare("INSERT INTO siparis_gecisleri (siparis_id, asama, adet, kullanici_id, zaman) VALUES (:no, :asama, :adet, :kim, :an)");
const asamaYaz = vt.prepare("UPDATE siparisler SET asama = :asama, kargo_firmasi = :firma, takip_no = :takip, teslim_zamani = :teslim, iptal_zamani = :iptal WHERE id = :no");
const gecisSil = vt.prepare("DELETE FROM siparis_gecisleri WHERE id = ?");
const notYaz = vt.prepare("UPDATE siparisler SET tasarim_notu = :tasarim WHERE id = :no");
const iadeYaz = vt.prepare("UPDATE siparis_kalemleri SET iade_adet = iade_adet + :adet, iade_zamani = :an WHERE id = :kalem");
const fiyatYaz = vt.prepare("UPDATE urunler SET liste_fiyati = ? WHERE id = ?");

const ret = (durum, mesaj, alanlar) => ({ durum, veri: { mesaj, ...(alanlar ? { alanlar } : {}) } });
const YOK = ret(404, "Bu sipariş bulunamadı. Listeyi yenileyip yeniden dene.");
const DEGISTI = ret(409, "Bu sipariş sen bakarken değişti. Son hâli açıldı, bir kez daha bak.");
const kisi = (kim) => kim ?? null;

export const siparisEkle = birKez(siparisKaydet);
function siparisKaydet(govde, { kim } = {}) {
  return birlikte(() => {
    const katalog = new Map(urunler.all().map((u) => [u.id, u]));
    const { v, h } = siparisDenetle(govde, katalog), m = musteriBul.get(kayitNo(govde?.musteri));
    if (!m) h.musteri = "Müşteriyi listeden seç.";
    else if (m.durum === "arsiv") h.musteri = "Bu müşteri arşivde. Önce Müşteriler ekranından geri al.";
    const teklif = govde?.teklif == null ? null : teklifBul(govde.teklif);
    if (govde?.teklif != null) {
      if (!teklif) return ret(404, "Bu teklif bulunamadı. Listeyi yenileyip yeniden dene.");
      if (teklif.siparis) return ret(409, `Bu teklif zaten siparişe döndü: ${teklif.siparis}.`);
      if (!cevrilir(teklif)) return ret(409, "Önce teklifi verdiğini işaretle, sonra siparişe çevir.");
      if (m && teklif.musteri !== m.id) h.musteri = "Bu teklif başka bir müşterinin.";
    }
    if (Object.keys(h).length) return ret(422, "Bazı alanları düzeltmen gerekiyor.", h);
    // Pencere açıkken fiyat değiştiyse kullanıcı görmediği bir tutarı onaylamış olmaz.
    if (v.kalemler.reduce((t, k) => t + k.adet * k.fiyat, 0) !== govde.toplam) return ret(409, "Ürün fiyatları bu pencere açıkken değişti. Yeni tutarı gör ve yeniden onayla.");
    const an = new Date().toISOString();
    // Örnek müşterinin siparişi de örnektir; örnek veri yenilenince birlikte silinir.
    const no = Number(ekle.run({ musteri: m.id, teklif: teklif && teklif.no - NO_BASI, teslimat: v.teslimat, sehir: v.sehir, tasarim: v.tasarim, an, sentetik: m.sentetik }).lastInsertRowid);
    for (const k of v.kalemler) kalemEkle.run({ no, ...k });
    gecisYaz.run({ no, asama: "onaylandi", adet: null, kim: kisi(kim), an });
    if (teklif) teklifOnayla(teklif.no); // sipariş ile teklifin durumu birlikte yazılır
    return { durum: 201, veri: { no } };
  });
}

// Bütün geçişler buradan geçer. govde.asama, kullanıcının ekranda gördüğü aşamadır; başkası değiştirdiyse işlem yapılmaz.
function gecir(govde, is) {
  return birlikte(() => {
    const an = new Date().toISOString(), s = biri.get({ no: kayitNo(govde?.no), simdi: an });
    if (!s) return YOK;
    return is(s, { no: s.no, asama: s.asama, firma: s.firma, takip: s.takip, teslim: s.teslim, iptal: s.iptal }, an);
  });
}

export const siparisIlerlet = (govde, { kim } = {}) => gecir(govde, (s, yeni, an) => {
  if (govde.asama !== s.asama) return DEGISTI;
  yeni.asama = siradaki(s);
  if (!yeni.asama) return ret(409, "Bu siparişin ilerleyecek aşaması kalmadı.");
  if (yeni.asama === "kargoda") {
    const h = {};
    yeni.firma = tekSatir(govde.firma);
    yeni.takip = tekSatir(govde.takip);
    if (yeni.firma.length < 2 || yeni.firma.length > 40) h.firma = "Kargo firmasını yaz, en çok 40 karakter.";
    if (yeni.takip.length < 3 || yeni.takip.length > 40) h.takip = "Takip numarasını yaz, 3 ile 40 karakter arası.";
    if (Object.keys(h).length) return ret(422, "Kargo bilgisi eksik.", h);
  }
  if (yeni.asama === "teslim_edildi") yeni.teslim = an;
  asamaYaz.run(yeni);
  gecisYaz.run({ no: s.no, asama: yeni.asama, adet: null, kim: kisi(kim), an });
  return { durum: 200, veri: { no: s.no, asama: yeni.asama } };
});

export const siparisGeri = (govde, { kim } = {}) => gecir(govde, (s, yeni, an) => {
  if (govde.asama !== s.asama) return DEGISTI;
  const son = gecisleri.all(s.no).at(-1), asama = oncekiAsama(s, son, kim, an);
  if (!asama) return ret(409, "Bu adım artık geri alınamaz. Son adımı yapan kişi, 10 dakika içinde geri alabilir.");
  if (s.asama === "kargoda") yeni.firma = yeni.takip = null;
  asamaYaz.run({ ...yeni, asama, teslim: null });
  gecisSil.run(son.id);
  return { durum: 200, veri: { no: s.no, asama } };
});

// eski, kullanıcının ekranda gördüğü nottur; başkası değiştirdiyse üstüne yazılmaz.
export const siparisNotu = (govde) => gecir(govde, (s) => {
  if (!SUREN.includes(s.asama)) return ret(409, "Biten siparişin tasarım notu değişmez.");
  if ((govde.eski ?? null) !== s.tasarim) return DEGISTI;
  const tasarim = tekSatir(govde.tasarim) || null;
  if (tasarim?.length > EN_COK_NOT) return ret(422, "Notu kısalt.", { tasarim: `Tasarım notu en fazla ${EN_COK_NOT} karakter olabilir.` });
  notYaz.run({ no: s.no, tasarim });
  return { durum: 200, veri: { no: s.no } };
});

export const siparisIptal = (govde, { kim } = {}) => gecir(govde, (s, yeni, an) => {
  if (s.asama === "iptal") return ret(409, "Bu sipariş zaten iptal edilmiş. Tutarı ikinci kez düşülmedi.");
  if (!iptalOlur(s.asama)) return ret(409, "Teslim edilen sipariş iptal edilmez. Ürün geri geldiyse iade al.");
  if (govde.asama !== s.asama) return DEGISTI;
  asamaYaz.run({ ...yeni, asama: "iptal", iptal: an });
  gecisYaz.run({ no: s.no, asama: "iptal", adet: null, kim: kisi(kim), an });
  return { durum: 200, veri: { no: s.no, asama: "iptal" } };
});

// kalemler: [{ no, adet, iade }]. iade, ekranda görünen önceki iade sayısıdır; aynı istek ikinci kez gelirse artık tutmaz ve reddedilir.
export const siparisIade = (govde, { kim } = {}) => gecir(govde, (s, yeni, an) => {
  if (s.asama === "iade") return ret(409, "Bu siparişin tamamı zaten iade alınmış. Tutarı ikinci kez düşülmedi.");
  if (!iadeOlur(s.asama)) return ret(409, "Yalnızca teslim edilen siparişten iade alınır. Teslimden önce iptal et.");
  const eski = new Map(kalemleri.all(s.no).map((k) => [k.no, k])), gelen = Array.isArray(govde.kalemler) ? govde.kalemler : [];
  const gecerli = gelen.length && new Set(gelen.map((g) => g?.no)).size === gelen.length && gelen.every((g) => eski.has(g?.no) && Number.isInteger(g.adet) && g.adet >= 1);
  if (!gecerli) return ret(422, "Geri gelen ürünün adedini seç.");
  if (gelen.some((g) => eski.get(g.no).iade !== g.iade)) return DEGISTI;
  if (gelen.some((g) => g.adet > eski.get(g.no).adet - g.iade)) return ret(422, "İade, satılan adetten çok olamaz.");
  for (const g of gelen) iadeYaz.run({ kalem: g.no, adet: g.adet, an });
  const hepsi = kalemleri.all(s.no).every((k) => k.iade === k.adet), asama = hepsi ? "iade" : s.asama;
  if (hepsi) asamaYaz.run({ ...yeni, asama });
  gecisYaz.run({ no: s.no, asama: "iade", adet: gelen.reduce((t, g) => t + g.adet, 0), kim: kisi(kim), an });
  return { durum: 200, veri: { no: s.no, asama } };
});

// Yalnızca bundan sonraki siparişleri etkiler; eski siparişin fiyatı kendi kaleminde durur.
export function urunFiyati(govde) {
  const u = urunler.all().find((x) => x.id === govde?.urun);
  if (!u) return ret(404, "Bu ürün bulunamadı.");
  if (!Number.isInteger(govde.fiyat) || govde.fiyat < 100 || govde.fiyat > 10000000) return ret(422, "Fiyat 1 ₺ ile 100.000 ₺ arasında olmalı.");
  if (u.fiyat !== govde.eski) return ret(409, "Bu fiyat az önce değişmiş. Pencereyi yeniden aç.");
  fiyatYaz.run(govde.fiyat, u.id);
  return { durum: 200, veri: { urun: u.id, fiyat: govde.fiyat } };
}
