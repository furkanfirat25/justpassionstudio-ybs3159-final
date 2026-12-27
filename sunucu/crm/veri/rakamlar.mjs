// Panel rakamlarının ve grafiklerinin sorguları. Her istekte kayıtlardan yeniden hesaplanır, sonuç saklanmaz.
import { vt } from "../../iletisim.mjs";
import { donemBul, sinirlar, hesapla, gunu, dilimler, TUTAR_SINIRLARI } from "../kurallar/kpi.mjs";
import { kirilim, suAn } from "./kirilim.mjs";

const DONEMIN = "siparisler s WHERE s.asama NOT IN ('iptal', 'iade') AND s.siparis_zamani >= :bas AND s.siparis_zamani < :bit";
const toplam = vt.prepare(`SELECT
  (SELECT coalesce(sum((k.adet - k.iade_adet) * k.birim_fiyat), 0) FROM siparis_kalemleri k WHERE k.siparis_id IN (SELECT s.id FROM ${DONEMIN})) net,
  (SELECT count(*) FROM ${DONEMIN}) siparis,
  (SELECT count(*) FROM ${DONEMIN} AND s.sentetik = 1) ornek,
  (SELECT count(DISTINCT s.musteri_id) FROM ${DONEMIN}) aktif,
  (SELECT count(*) FROM (SELECT 1 FROM ${DONEMIN} GROUP BY s.musteri_id HAVING count(*) >= 2)) tekrar,
  (SELECT count(*) FROM (SELECT min(siparis_zamani) ilk FROM siparisler WHERE asama NOT IN ('iptal', 'iade') GROUP BY musteri_id) WHERE ilk >= :bas AND ilk < :bit) yeni,
  (SELECT count(*) FROM destek_talepleri WHERE cozum >= :bas AND cozum < :bit) cozulen,
  (SELECT coalesce(sum(julianday(cozum) - julianday(acilis)), 0) * 24 FROM destek_talepleri WHERE cozum >= :bas AND cozum < :bit) cozumSaat`);
const acikTalep = vt.prepare("SELECT count(*) n FROM destek_talepleri WHERE acilis <= :simdi AND (cozum IS NULL OR cozum > :simdi)");
const ilkSiparis = vt.prepare("SELECT min(siparis_zamani) z FROM siparisler");

const siparisler = vt.prepare(`SELECT s.siparis_zamani zaman, s.musteri_id musteri,
  (SELECT min(i.siparis_zamani) FROM siparisler i WHERE i.musteri_id = s.musteri_id AND i.asama NOT IN ('iptal', 'iade')) ilk,
  (SELECT coalesce(sum((k.adet - k.iade_adet) * k.birim_fiyat), 0) FROM siparis_kalemleri k WHERE k.siparis_id = s.id) tutar
  FROM ${DONEMIN}`);
const talepler = vt.prepare("SELECT CASE WHEN cozum > :bit THEN CASE WHEN ilk_yanit <= :bit THEN 'islemde' ELSE 'acik' END ELSE durum END hal, count(*) n FROM destek_talepleri WHERE acilis >= :bas AND acilis < :bit GROUP BY hal");

export function donemToplami(aralik) {
  const [bas, bit] = sinirlar(aralik);
  return { ...toplam.get({ bas, bit }) };
}

// Dönemin grafik sayıları. Sütunlar ve aralıklar aynı siparişlerden bölünür, toplamları karttaki rakama eşittir.
export function grafikVerisi(donem, { aktif, yeni }) {
  const [bas, bit] = sinirlar(donem);
  const { birim, liste } = dilimler(donem);
  const sutunlar = liste.map((d) => ({ ...d, siparis: 0, satis: 0, kisiler: new Set(), yeniler: new Set() }));
  const tutar = TUTAR_SINIRLARI.map((alt, i) => ({ alt, ust: TUTAR_SINIRLARI[i + 1] ?? null, siparis: 0 }));
  for (const s of siparisler.all({ bas, bit })) {
    const gun = gunu(s.zaman), sutun = sutunlar.find((d) => gun <= d.son);
    sutun.siparis++;
    sutun.satis += s.tutar;
    sutun.kisiler.add(s.musteri);
    if (s.ilk === s.zaman) sutun.yeniler.add(s.musteri);
    tutar.findLast((a) => s.tutar >= a.alt).siparis++;
  }
  for (const d of sutunlar) { // kişi her sütunda bir kez sayılır; bu yüzden aktif müşteri sütunları toplanmaz
    d.aktif = d.kisiler.size;
    d.yeni = d.yeniler.size;
    d.sepet = d.siparis ? Math.round(d.satis / d.siparis) : null;
    delete d.kisiler;
    delete d.yeniler;
  }
  const talep = { acik: 0, islemde: 0, cozuldu: 0, kapandi: 0 };
  for (const { hal, n } of talepler.all({ bas, bit })) talep[hal] = n;
  return { birim, sutunlar, tutar, alici: { yeni, donen: aktif - yeni }, talep };
}

// Tutar içeren her alan yalnızca yöneticiye gider; diğer rolün yanıtında bu alanlar hiç bulunmaz.
export function panelRakamlari({ rol, donem: id, simdi }) {
  const donem = donemBul(id, simdi);
  if (!donem) return null;
  const ilk = ilkSiparis.get().z;
  const kiyas = Boolean(ilk) && gunu(ilk) <= donem.onceki.bas; // önceki dönemin tamamı kayıtlı değilse kıyas yanıltır
  const toplamlar = donemToplami(donem), eski = kiyas ? donemToplami(donem.onceki) : null;
  const deger = hesapla(toplamlar), onceki = eski && hesapla(eski);
  const grafik = { ...grafikVerisi(donem, toplamlar), ...kirilim(donem) }, atolye = suAn(donem.bit);
  // Bu yılın ayları önceki dönemin aylarıyla aynı uzunlukta olmadığı için yan yana çizilmez; kıyas yalnızca toplamda yapılır.
  const oncekiSutunlar = eski && donem.id !== "yil" && grafikVerisi({ ...donem, ...donem.onceki }, eski).sutunlar || null;
  if (rol !== "yonetici") {
    for (const o of [toplamlar, deger, onceki, ...grafik.sutunlar, ...(oncekiSutunlar || [])]) if (o) { delete o.net; delete o.satis; delete o.sepet; }
    delete grafik.tutar;
    for (const u of grafik.urunler) for (const o of [u, ...Object.values(u.baski)]) delete o.ciro;
    for (const s of atolye.sonSiparisler) delete s.tutar;
  }
  return { donem, deger, onceki, toplamlar, acikTalep: acikTalep.get({ simdi: donem.bit }).n, ilkKayit: ilk ? gunu(ilk) : null, grafik, oncekiSutunlar, atolye };
}
