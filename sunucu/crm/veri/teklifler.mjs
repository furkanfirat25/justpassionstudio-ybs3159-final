// Tek teklifin ayrıntısı ve durum geçişi. Siparişe çevirme siparisler.mjs içindedir: teklif ile sipariş aynı işlemde yazılır.
import { vt, birlikte } from "../../iletisim.mjs";
import { BEDENLER } from "../../teklif.mjs";
import { kayitNo } from "../kurallar/musteri.mjs";
import { OFIS } from "../kurallar/siparis.mjs";
import { NO_BASI, gecilir, cevrilir } from "../kurallar/teklif.mjs";

const biri = vt.prepare(`SELECT t.id + ${NO_BASI} no, t.musteri_id musteri, t.ad, t.eposta, t.telefon, t.kalip, t.renk, t.baski, t.teslim, t.aciklama, t.durum, t.olusturma, t.sentetik ornek, t.tasarim_id tasarim, s.id siparis
  FROM teklifler t LEFT JOIN siparisler s ON s.teklif_id = t.id WHERE t.id = :no AND t.olusturma <= :simdi`);
const bedenleri = vt.prepare("SELECT beden, adet FROM teklif_bedenleri WHERE teklif_id = ?");
const tasarimi = vt.prepare("SELECT id no, ad, dosya_adi dosya, en px, boy, ornek FROM tasarimlar WHERE id = ?");
const fiyati = vt.prepare("SELECT liste_fiyati fiyat FROM urunler WHERE kalip = ? AND baski = ? AND aktif = 1");
const fiyatlari = vt.prepare("SELECT baski, liste_fiyati fiyat FROM urunler WHERE kalip = ? AND aktif = 1 ORDER BY liste_fiyati, baski");
const durumYaz = vt.prepare("UPDATE teklifler SET durum = ? WHERE id = ?");

// Verilen numara müşterinin gördüğüdür: 1005, T-1005 demektir.
const teklifId = (no) => kayitNo(no) - NO_BASI;
export const teklifBul = (no, simdi = new Date().toISOString()) => biri.get({ no: teklifId(no), simdi });
export const teklifOnayla = (no) => durumYaz.run("onaylandi", teklifId(no));

export function teklifAyrintisi({ rol, sorgu, simdi = new Date().toISOString() }) {
  const t = teklifBul(sorgu.get("no"), simdi);
  if (!t) return null;
  const { musteri, eposta, telefon, aciklama, ...acik } = t, ornek = t.ornek === 1, bedenler = bedenleri.all(teklifId(t.no)).sort((a, b) => BEDENLER.indexOf(a.beden) - BEDENLER.indexOf(b.beden)), ofis = OFIS.includes(rol);
  const birim = fiyati.get(t.kalip, t.baski)?.fiyat ?? null, toplam = bedenler.reduce((n, b) => n + b.adet, 0);
  // Baskı türünü atölyeye bırakan teklifte çalışan türü önerebilsin diye her türün tutarı gider.
  const secenekler = t.baski === "oner" ? fiyatlari.all(t.kalip).map((f) => ({ baski: f.baski, tutar: f.fiyat * toplam })) : [];
  return {
    ...acik, ornek, tasarim: t.tasarim && tasarimi.get(t.tasarim), bedenler, ofis,
    // Açıklamayı müşteri serbestçe yazar, içinde telefon da olabilir; bu yüzden iletişim bilgisiyle birlikte yalnızca ofise gider.
    ...(ofis ? { musteri, eposta: ornek ? null : eposta, telefon, aciklama, gecilir: gecilir(t), cevrilir: cevrilir(t), liste: birim && birim * toplam, secenekler } : {})
  };
}

const ret = (durum, mesaj) => ({ durum, veri: { mesaj } });
// govde.durum ekranda görünen, govde.yeni istenen durumdur; başkası değiştirdiyse işlem yapılmaz.
export const teklifIlerlet = (govde) => birlikte(() => {
  const t = teklifBul(govde?.no);
  if (!t) return ret(404, "Bu teklif bulunamadı. Listeyi yenileyip yeniden dene.");
  if (govde.durum !== t.durum) return ret(409, "Bu teklif sen bakarken değişti. Son hâli açıldı, bir kez daha bak.");
  if (!gecilir(t).includes(govde.yeni)) return ret(409, t.siparis ? `Bu teklif siparişe döndü. Durumu artık ${t.siparis} numaralı siparişte izlenir.` : "Teklif bu duruma geçemez.");
  durumYaz.run(govde.yeni, teklifId(t.no));
  return { durum: 200, veri: { no: t.no, durum: govde.yeni } };
});
