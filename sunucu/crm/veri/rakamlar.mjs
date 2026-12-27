// Panel rakamlarının sorguları. Her istekte kayıtlardan yeniden hesaplanır, sonuç saklanmaz.
import { vt } from "../../iletisim.mjs";
import { donemBul, sinirlar, hesapla, gunu } from "../kurallar/kpi.mjs";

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
const acikTalep = vt.prepare("SELECT count(*) n FROM destek_talepleri WHERE durum IN ('acik', 'islemde')");
const ilkSiparis = vt.prepare("SELECT min(siparis_zamani) z FROM siparisler");

export function donemToplami(aralik) {
  const [bas, bit] = sinirlar(aralik);
  return { ...toplam.get({ bas, bit }) };
}

// Satış tutarı ve ortalama sepet yalnızca yöneticiye gider; diğer rolün yanıtında bu alanlar hiç bulunmaz.
export function panelRakamlari({ rol, donem: id, simdi }) {
  const donem = donemBul(id, simdi);
  if (!donem) return null;
  const ilk = ilkSiparis.get().z;
  const kiyas = Boolean(ilk) && gunu(ilk) <= donem.onceki.bas; // önceki dönemin tamamı kayıtlı değilse kıyas yanıltır
  const toplamlar = donemToplami(donem);
  const deger = hesapla(toplamlar), onceki = kiyas ? hesapla(donemToplami(donem.onceki)) : null;
  if (rol !== "yonetici") for (const o of [toplamlar, deger, onceki]) if (o) { delete o.net; delete o.satis; delete o.sepet; }
  return { donem, deger, onceki, toplamlar, acikTalep: acikTalep.get().n };
}
