// Panelin ürün, teslimat ve üretim kırılımları. Dönemli olanlar rakamlarla aynı geçerli siparişleri kullanır.
import { vt } from "../../iletisim.mjs";
import { sinirlar } from "../kurallar/kpi.mjs";
import { simdikiAsama } from "../kurallar/siparis.mjs";

const DONEMDE = "s.asama NOT IN ('iptal', 'iade') AND s.siparis_zamani >= :bas AND s.siparis_zamani < :bit";
const KALEMLER = `siparis_kalemleri k JOIN siparisler s ON s.id = k.siparis_id JOIN urunler u ON u.id = k.urun_id WHERE ${DONEMDE}`;
const ADET = "sum(k.adet - k.iade_adet)";

const urunler = vt.prepare(`SELECT u.kalip, min(u.ad) ad, u.baski, ${ADET} adet, sum((k.adet - k.iade_adet) * k.birim_fiyat) ciro FROM ${KALEMLER} GROUP BY u.kalip, u.baski`);
const renkler = vt.prepare(`SELECT k.renk id, ${ADET} adet FROM ${KALEMLER} GROUP BY k.renk ORDER BY adet DESC, id`);
const bedenler = vt.prepare(`SELECT k.beden id, ${ADET} adet FROM ${KALEMLER} GROUP BY k.beden`);
const teslimat = vt.prepare(`SELECT s.teslimat id, count(*) n FROM siparisler s WHERE ${DONEMDE} GROUP BY s.teslimat`);
const sehirler = vt.prepare(`SELECT s.sehir ad, count(*) n FROM siparisler s WHERE ${DONEMDE} AND s.teslimat = 'kargo' GROUP BY s.sehir ORDER BY n DESC, ad LIMIT 6`);
const konular = vt.prepare("SELECT konu ad, count(*) n FROM destek_talepleri WHERE acilis >= :bas AND acilis < :bit GROUP BY konu ORDER BY n DESC, ad LIMIT 7");

const BEDENLER = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];

export function kirilim(donem) {
  const [bas, bit] = sinirlar(donem), al = (sorgu) => sorgu.all({ bas, bit });
  const modeller = new Map(); // bir kalıp, üç baskı türüyle tek satırda
  for (const { kalip, ad, baski, adet, ciro } of al(urunler)) {
    const m = modeller.get(kalip) ?? { id: kalip, ad: ad.split(" · ")[0], adet: 0, ciro: 0, baski: {} };
    m.adet += adet;
    m.ciro += ciro;
    m.baski[baski] = { adet, ciro };
    modeller.set(kalip, m);
  }
  const beden = Object.fromEntries(al(bedenler).map((b) => [b.id, b.adet])), yol = Object.fromEntries(al(teslimat).map((t) => [t.id, t.n]));
  return {
    urunler: [...modeller.values()],
    renkler: al(renkler),
    bedenler: BEDENLER.map((id) => ({ id, adet: beden[id] ?? 0 })),
    teslimat: { dukkan: yol.dukkan ?? 0, kargo: yol.kargo ?? 0 },
    sehirler: al(sehirler),
    konular: al(konular)
  };
}

const asamalar = vt.prepare(`SELECT ${simdikiAsama("")} id, count(*) n FROM siparisler WHERE ${simdikiAsama("")} NOT IN ('teslim_edildi', 'iptal', 'iade') AND siparis_zamani <= :simdi GROUP BY 1`);
const sonlar = vt.prepare(`SELECT s.id, m.ad musteri, m.sentetik ornek, ${simdikiAsama("s.")} asama, s.teslimat, s.siparis_zamani zaman,
  (SELECT sum(k.adet - k.iade_adet) FROM siparis_kalemleri k WHERE k.siparis_id = s.id) adet,
  (SELECT sum((k.adet - k.iade_adet) * k.birim_fiyat) FROM siparis_kalemleri k WHERE k.siparis_id = s.id) tutar,
  (SELECT count(DISTINCT u.kalip) FROM siparis_kalemleri k JOIN urunler u ON u.id = k.urun_id WHERE k.siparis_id = s.id) model,
  (SELECT u.ad FROM siparis_kalemleri k JOIN urunler u ON u.id = k.urun_id WHERE k.siparis_id = s.id ORDER BY k.adet DESC, k.id LIMIT 1) urun
  FROM siparisler s JOIN musteriler m ON m.id = s.musteri_id WHERE s.asama NOT IN ('iptal', 'iade') AND s.siparis_zamani <= :simdi ORDER BY s.siparis_zamani DESC, s.id DESC LIMIT 6`);

// Dönem seçiminden bağımsız, saati gelmemiş kayıt sayılmaz: atölyede şu an süren işler ve son onaylanan siparişler.
export const suAn = (simdi = new Date().toISOString()) => ({
  asamalar: Object.fromEntries(asamalar.all({ simdi }).map((a) => [a.id, a.n])),
  sonSiparisler: sonlar.all({ simdi }).map((s) => ({ ...s, urun: (s.urun ?? "").split(" · ")[0] }))
});
