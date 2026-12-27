// Panelin açılış kartları: şu an bekleyen işlerin sayısı ve en eskisinin zamanı. Müşteri bilgisi ve tutar göndermez.
import { vt } from "../../iletisim.mjs";

const hazir = (teslimat) => `SELECT count(*) sayi, min(siparis_zamani) enEski FROM siparisler WHERE asama = 'teslime_hazir' AND teslimat = '${teslimat}'`;
const sorgular = Object.entries({
  sikayet: "SELECT count(*) sayi, min(acilis) enEski, coalesce(sum(oncelik = 'acil'), 0) acil FROM destek_talepleri WHERE durum IN ('acik', 'islemde')",
  teklif: "SELECT count(*) sayi, min(olusturma) enEski FROM teklifler WHERE durum = 'yeni'",
  mesaj: "SELECT count(*) sayi, min(olusturma) enEski FROM mesajlar WHERE durum = 'yeni'",
  dukkan: hazir("dukkan"),
  kargo: hazir("kargo")
}).map(([id, sql]) => [id, vt.prepare(sql)]);

export const bugunYapilacaklar = () => ({ isler: sorgular.map(([id, sorgu]) => ({ id, ...sorgu.get() })) });
