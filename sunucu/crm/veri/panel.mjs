// Panelin açılış kartları: şu an bekleyen işlerin sayısı ve en eskisinin zamanı. Müşteri bilgisi ve tutar göndermez.
import { vt } from "../../iletisim.mjs";
import { simdikiAsama } from "../kurallar/siparis.mjs";

const hazir = (teslimat) => `SELECT count(*) sayi, min(siparis_zamani) enEski FROM siparisler WHERE ${simdikiAsama("")} = 'teslime_hazir' AND teslimat = '${teslimat}' AND siparis_zamani <= :simdi`;
const sorgular = Object.entries({
  sikayet: "SELECT count(*) sayi, min(acilis) enEski, coalesce(sum(oncelik = 'acil'), 0) acil FROM destek_talepleri WHERE acilis <= :simdi AND (cozum IS NULL OR cozum > :simdi)",
  teklif: "SELECT count(*) sayi, min(olusturma) enEski FROM teklifler WHERE durum = 'yeni' AND olusturma <= :simdi",
  mesaj: "SELECT count(*) sayi, min(olusturma) enEski FROM mesajlar WHERE durum = 'yeni' AND olusturma <= :simdi",
  dukkan: hazir("dukkan"),
  kargo: hazir("kargo")
}).map(([id, sql]) => [id, vt.prepare(sql)]);

// Saati gelmemiş kayıt ve çözüm sayılmaz: örnek veri sunum gününün sonuna kadar uzanır.
export const bugunYapilacaklar = (simdi = new Date().toISOString()) => ({ isler: sorgular.map(([id, sorgu]) => ({ id, ...sorgu.get({ simdi }) })) });
