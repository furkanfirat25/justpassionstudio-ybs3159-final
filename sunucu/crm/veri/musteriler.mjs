// Müşteriler ekranının verisi: liste, tek kişinin kartı, ekleme, düzenleme ve arşiv. Müşteri silinmez, numarası değişmez.
import { createHash } from "node:crypto";
import { vt } from "../../iletisim.mjs";
import { gunu } from "../kurallar/kpi.mjs";
import { TURLER, KAYNAKLAR, ILGI, kacGunOnce, ilgiBekler, musteriDenetle, kayitNo as no, tutarGorur } from "../kurallar/musteri.mjs";
import { simdikiAsama } from "../kurallar/siparis.mjs";
import { KANALLAR } from "../kurallar/kampanya.mjs";

const GECERLI = "asama NOT IN ('iptal', 'iade') AND siparis_zamani <= :simdi";
const kisiler = vt.prepare(`SELECT m.id no, m.ad, m.tur, m.sehir, m.kaynak, m.durum, m.sentetik, m.olusturma kayit,
  (SELECT count(*) FROM destek_talepleri d WHERE d.musteri_id = m.id AND d.acilis <= :simdi AND (d.cozum IS NULL OR d.cozum > :simdi)) talep
  FROM musteriler m WHERE m.olusturma <= :simdi ORDER BY m.id`);
const siparisler = vt.prepare(`SELECT s.musteri_id no, s.siparis_zamani zaman, coalesce(sum((k.adet - k.iade_adet) * k.birim_fiyat), 0) tutar
  FROM siparisler s LEFT JOIN siparis_kalemleri k ON k.siparis_id = s.id WHERE s.${GECERLI} GROUP BY s.id ORDER BY s.siparis_zamani`);

const kisi = vt.prepare("SELECT id no, ad, tur, sehir, kaynak, eposta, telefon FROM musteriler WHERE id = ?");
const surumu = (k) => createHash("sha256").update(JSON.stringify(k)).digest("hex").slice(0, 16); // bilgiler değişince değişir
const siparisSayisi = vt.prepare("SELECT count(*) n FROM siparisler WHERE musteri_id = :no AND siparis_zamani <= :simdi");
const sonlar = vt.prepare(`SELECT s.id, s.siparis_zamani zaman, ${simdikiAsama("s.")} asama, count(k.id) cesit, sum(k.adet) adet, coalesce(sum((k.adet - iif(s.asama = 'iade', 0, k.iade_adet)) * k.birim_fiyat), 0) tutar,
  (SELECT u.ad FROM siparis_kalemleri i JOIN urunler u ON u.id = i.urun_id WHERE i.siparis_id = s.id ORDER BY i.adet * i.birim_fiyat DESC, i.id LIMIT 1) urun
  FROM siparisler s LEFT JOIN siparis_kalemleri k ON k.siparis_id = s.id WHERE s.musteri_id = :no AND s.siparis_zamani <= :simdi
  GROUP BY s.id ORDER BY s.siparis_zamani DESC, s.id DESC LIMIT 4`);

const epostaSahibi = vt.prepare("SELECT id FROM musteriler WHERE eposta = ? AND id <> ?");
const ekle = vt.prepare("INSERT INTO musteriler (ad, tur, sehir, kaynak, eposta, telefon, olusturma) VALUES (:ad, :tur, :sehir, :kaynak, :eposta, :telefon, :an)");
const duzenle = vt.prepare("UPDATE musteriler SET ad = :ad, tur = :tur, sehir = :sehir, kaynak = :kaynak, eposta = :eposta, telefon = :telefon WHERE id = :no");
const durumYaz = vt.prepare("UPDATE musteriler SET durum = ? WHERE id = ?");
const sonIzin = vt.prepare("SELECT durum FROM izinler WHERE musteri_id = ? AND kanal = ? ORDER BY zaman DESC, id DESC LIMIT 1");
const izinGeriYaz = vt.prepare("INSERT INTO izinler (musteri_id, kanal, durum, zaman) VALUES (?, ?, 'geri_alindi', ?)");

// Sayılar her istekte siparişlerden hesaplanır. İptal ve iade sayılmaz; tanımlar docs/kpi-sozlugu.md içindedir.
export function musteriListesi({ rol, simdi = new Date().toISOString() }) {
  const yil = gunu(simdi).slice(0, 4);
  const ozet = new Map();
  for (const s of siparisler.all({ simdi })) {
    if (!ozet.has(s.no)) ozet.set(s.no, { siparis: 0, harcama: 0, son: null, aylar: Array(12).fill(0) });
    const o = ozet.get(s.no), gun = gunu(s.zaman);
    o.siparis++;
    o.harcama += s.tutar;
    o.son = s.zaman;
    if (gun.startsWith(yil)) o.aylar[Number(gun.slice(5, 7)) - 1]++;
  }
  const kayitlar = kisiler.all({ simdi }).map(({ sentetik, ...m }) => {
    const o = ozet.get(m.no) ?? { siparis: 0, harcama: 0, son: null, aylar: Array(12).fill(0) };
    const gun = kacGunOnce(o.son, simdi);
    const satir = { ...m, ornek: sentetik === 1, ...o, gun, ilgi: ilgiBekler({ gun, harcama: o.harcama }) };
    if (!tutarGorur(rol)) delete satir.harcama;
    return satir;
  });
  return { yil: Number(yil), ay: Number(gunu(simdi).slice(5, 7)), tutar: tutarGorur(rol), ilgi: tutarGorur(rol) ? ILGI : { gun: ILGI.gun }, turler: TURLER, kaynaklar: KAYNAKLAR, kayitlar };
}

export function musteriKarti({ rol, sorgu, simdi = new Date().toISOString() }) {
  const k = kisi.get(no(sorgu.get("no")));
  if (!k) return null;
  const sonSiparisler = sonlar.all({ no: k.no, simdi });
  if (!tutarGorur(rol)) for (const s of sonSiparisler) delete s.tutar;
  return { ...k, surum: surumu(k), toplamSiparis: siparisSayisi.get({ no: k.no, simdi }).n, sonSiparisler };
}

/* --- Yazma: { durum, veri } döner --- */
const BULUNAMADI = { durum: 404, veri: { mesaj: "Bu müşteri bulunamadı. Listeyi yenileyip yeniden dene." } };

export function musteriKaydet(govde) {
  const yeni = govde?.no == null;
  const kayitNo = yeni ? 0 : no(govde.no);
  const eski = yeni ? null : kisi.get(kayitNo);
  if (!yeni && !eski) return BULUNAMADI;
  if (eski && govde.surum !== surumu(eski)) return { durum: 409, veri: { mesaj: "Bu müşteri sen düzenlerken değişti. Pencereyi kapatıp Düzenle'ye yeniden bas." } };
  const { v, h } = musteriDenetle(govde);
  // "Site" kaynağını yalnızca site formu yazar: bu kayıtlar gizlilik metnindeki 1 yıllık silmeye bağlıdır (iletisim.mjs).
  if (eski?.kaynak === "site") { v.kaynak = "site"; delete h.kaynak; } else if (v.kaynak === "site") h.kaynak = "Site kaynağı yalnızca siteden yazanlara verilir.";
  const sahip = v.eposta && !h.eposta && epostaSahibi.get(v.eposta, kayitNo);
  if (sahip) h.eposta = `Bu e-posta K-${sahip.id} numaralı müşteride kayıtlı.`;
  if (Object.keys(h).length) return { durum: 422, veri: { mesaj: "Bazı alanları düzeltmen gerekiyor.", alanlar: h } };
  if (!yeni) { duzenle.run({ ...v, no: kayitNo }); return { durum: 200, veri: { no: kayitNo } }; }
  return { durum: 201, veri: { no: Number(ekle.run({ ...v, an: new Date().toISOString() }).lastInsertRowid) } };
}

// Arşiv yalnızca durumu değiştirir; sipariş, teklif, mesaj ve talep bağları olduğu gibi kalır.
export function musteriArsivle(govde) {
  if (typeof govde?.arsiv !== "boolean") return { durum: 422, veri: { mesaj: "İşlem anlaşılmadı. Yeniden dene." } };
  const kayitNo = no(govde.no);
  return durumYaz.run(govde.arsiv ? "arsiv" : "aktif", kayitNo).changes ? { durum: 200, veri: { no: kayitNo } } : BULUNAMADI;
}

// Müşteri vazgeçtiğini söyleyince çalışan iznini kapatır. İzni yalnızca müşteri verir (site formu), bu yüzden buradan açılmaz.
export function izinGeriAl(govde) {
  const kayitNo = no(govde?.no), kanal = govde?.kanal;
  if (typeof kanal !== "string" || !Object.hasOwn(KANALLAR, kanal)) return { durum: 422, veri: { mesaj: "İşlem anlaşılmadı. Yeniden dene." } };
  if (!kisi.get(kayitNo)) return BULUNAMADI;
  if (sonIzin.get(kayitNo, kanal)?.durum !== "verildi") return { durum: 409, veri: { mesaj: `Bu müşterinin açık bir ${KANALLAR[kanal]} izni yok. Sayfayı yenile.` } };
  izinGeriYaz.run(kayitNo, kanal, new Date().toISOString());
  return { durum: 200, veri: { no: kayitNo } };
}
