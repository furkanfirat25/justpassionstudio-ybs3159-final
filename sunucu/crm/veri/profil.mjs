// Müşteri profilinin verisi: tek müşterinin bütün temasları. Her sorgu müşteri numarasıyla süzülür; başka müşterinin kaydı gelemez.
import { vt } from "../../iletisim.mjs";
import { TURLER, KAYNAKLAR, kacGunOnce, kayitNo, tutarGorur } from "../kurallar/musteri.mjs";
import { simdikiAsama } from "../kurallar/siparis.mjs";
import { NO_BASI } from "../kurallar/teklif.mjs";
import { GRUPLAR, rfmPuanla } from "../kurallar/rfm.mjs";
import { siparisTasarimlari, musteriTasarimlari } from "./tasarimlar.mjs";
import { musteriKampanyalari } from "./kampanyalar.mjs";

const tek = (sql) => { const s = vt.prepare(sql); return (d) => s.get(d); };
const hepsi = (sql) => { const s = vt.prepare(sql); return (d) => s.all(d); };

const kisi = tek("SELECT id no, ad, tur, sehir, kaynak, durum, sentetik, olusturma kayit, eposta, telefon FROM musteriler WHERE id = :no AND olusturma <= :simdi");
const siparisler = hepsi(`SELECT id no, teklif_id + ${NO_BASI} teklif, teslimat, ${simdikiAsama("")} asama, siparis_zamani zaman, iif(teslim_zamani > :simdi, NULL, teslim_zamani) teslim, iptal_zamani iptal FROM siparisler WHERE musteri_id = :no AND siparis_zamani <= :simdi ORDER BY siparis_zamani, id`);
const kalemler = hepsi(`SELECT k.siparis_id siparis, u.kalip, u.baski, k.renk, k.beden, k.adet, k.iade_adet iade, k.birim_fiyat fiyat
  FROM siparis_kalemleri k JOIN siparisler s ON s.id = k.siparis_id JOIN urunler u ON u.id = k.urun_id
  WHERE s.musteri_id = :no AND s.siparis_zamani <= :simdi ORDER BY k.adet * k.birim_fiyat DESC, k.id`);
const teklifler = hepsi(`SELECT t.id + ${NO_BASI} no, t.kalip, t.renk, t.baski, t.durum, t.olusturma zaman, (SELECT sum(b.adet) FROM teklif_bedenleri b WHERE b.teklif_id = t.id) adet
  FROM teklifler t WHERE t.musteri_id = :no AND t.olusturma <= :simdi ORDER BY t.olusturma, t.id`);
const temaslar = hepsi("SELECT id no, tur, ozet, zaman FROM temaslar WHERE musteri_id = :no AND zaman <= :simdi ORDER BY zaman, id");
const mesajlar = hepsi("SELECT id no, konu, mesaj, durum, olusturma zaman FROM mesajlar WHERE musteri_id = :no AND olusturma <= :simdi ORDER BY olusturma, id");
const destek = hepsi(`SELECT id no, siparis_id siparis, konu, oncelik, acilis zaman, CASE WHEN ilk_yanit <= :simdi THEN ilk_yanit END yanit, CASE WHEN cozum <= :simdi THEN cozum END cozum
  FROM destek_talepleri WHERE musteri_id = :no AND acilis <= :simdi ORDER BY acilis, id`);
// Kanaldaki en yeni karar geçerlidir.
const izinler = hepsi(`SELECT i.kanal, i.durum, i.zaman FROM izinler i WHERE i.musteri_id = :no AND i.zaman <= :simdi
  AND i.zaman = (SELECT max(y.zaman) FROM izinler y WHERE y.musteri_id = i.musteri_id AND y.kanal = i.kanal AND y.zaman <= :simdi)`);
const sehirler = vt.prepare("SELECT DISTINCT sehir FROM musteriler WHERE sehir IS NOT NULL");

const GECERSIZ = ["iptal", "iade"];

// Tanımlar docs/kpi-sozlugu.md içindedir: iptal ve iade edilen sipariş sayılmaz, kısmi iade tutardan ve üründen düşer.
export function musteriProfili({ rol, sorgu, simdi = new Date().toISOString() }) {
  const no = kayitNo(sorgu.get("no")), d = { no, simdi }, tutar = tutarGorur(rol);
  const k = kisi(d);
  if (!k) return null;
  const { sentetik, ...bilgi } = k;
  const kalem = Map.groupBy(kalemler(d), (x) => x.siparis);
  const ozet = { siparis: 0, urun: 0, harcama: 0, son: null, gun: null, iptal: 0, iade: 0 };
  const alislar = siparisler(d).map((s) => {
    const parca = kalem.get(s.no) ?? [], gecerli = !GECERSIZ.includes(s.asama);
    // Sayılmayan siparişte iade düşülmez: ekranda üstü çizili duran, siparişin ilk tutarıdır.
    const net = parca.reduce((t, x) => t + (x.adet - (gecerli ? x.iade : 0)) * x.fiyat, 0);
    if (gecerli) {
      ozet.siparis++;
      ozet.harcama += net;
      ozet.urun += parca.reduce((t, x) => t + x.adet - x.iade, 0);
      ozet.son = s.zaman;
    } else ozet[s.asama]++;
    return { ...s, gecerli, ...(tutar ? { tutar: net } : {}), tasarim: siparisTasarimlari(s.no)[0] ?? null, kalemler: parca.map(({ siparis, fiyat, ...x }) => x) };
  });
  ozet.gun = kacGunOnce(ozet.son, simdi);
  const puan = rfmPuanla(ozet); // hiç geçerli siparişi yoksa null
  if (!tutar) delete ozet.harcama; // tutar yetkisi olmayan role para bilgisi hiç gönderilmez
  return {
    ...bilgi, ornek: sentetik === 1, simdi, tutar, turler: TURLER, kaynaklar: KAYNAKLAR, sehirler: sehirler.all().map((s) => s.sehir), ozet,
    siparisler: alislar, tasarimlari: musteriTasarimlari(no, simdi), teklifler: teklifler(d), temaslar: temaslar(d), mesajlar: mesajlar(d), destek: destek(d), kampanyalar: musteriKampanyalari(d), izinler: izinler(d),
    rfm: puan && { r: puan.r, f: puan.f, ...(tutar ? { m: puan.m } : {}), grup: GRUPLAR[puan.grup].id, ad: GRUPLAR[puan.grup].ad, oneri: GRUPLAR[puan.grup].oneri }
  };
}
