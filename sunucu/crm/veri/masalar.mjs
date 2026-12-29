// Rollerin kendi ekranları: Baskı Personeli'nin Baskı Sırası ve Müşteri İlişkileri'nin Müşteri Masası. İkisi de yalnızca okur ve hiçbir tutar göndermez.
import { vt } from "../../iletisim.mjs";
import { BEDENLER } from "../../teklif.mjs";
import { simdikiAsama } from "../kurallar/siparis.mjs";
import { NO_BASI } from "../kurallar/teklif.mjs";
import { siparisTasarimlari } from "./tasarimlar.mjs";
import { bugunYapilacaklar } from "./panel.mjs";
import { acikTalepler } from "./destek.mjs";

const ATOLYEDE = ["onaylandi", "tasarim_hazir", "baskida", "teslime_hazir"];
const simdiki = (alan, ek) => vt.prepare(`SELECT s.id no, m.ad, s.teslimat, s.sehir, s.tasarim_notu tasarimNotu, ${simdikiAsama("s.")} asama, s.siparis_zamani zaman FROM siparisler s JOIN musteriler m ON m.id = s.musteri_id
  WHERE s.siparis_zamani <= :simdi AND ${simdikiAsama("s.")} IN (${alan.map((a) => `'${a}'`).join(", ")}) ORDER BY s.siparis_zamani, s.id ${ek}`);
const atolyedekiler = simdiki(ATOLYEDE, "");
const kalemleri = vt.prepare("SELECT u.kalip, u.baski, k.renk, k.beden, k.adet FROM siparis_kalemleri k JOIN urunler u ON u.id = k.urun_id WHERE k.siparis_id = ? ORDER BY k.adet DESC, k.id");

// Aynı ürün, renk ve baskı tek satırda toplanır; bedenleri küçükten büyüğe dizilir.
function urunleri(siparis) {
  const l = new Map();
  for (const { kalip, baski, renk, beden, adet } of kalemleri.all(siparis)) {
    const id = `${kalip}|${renk}|${baski}`, u = l.get(id) ?? { kalip, renk, baski, adet: 0, bedenler: {} };
    u.adet += adet;
    u.bedenler[beden] = (u.bedenler[beden] ?? 0) + adet;
    l.set(id, u);
  }
  return [...l.values()].map((u) => ({ ...u, bedenler: BEDENLER.filter((b) => u.bedenler[b]).map((b) => ({ beden: b, adet: u.bedenler[b] })) })).sort((a, b) => b.adet - a.adet);
}

// En uzun bekleyen iş başta. Müşteri numarası, telefon ve e-posta bilerek gönderilmez.
export const baskiSirasi = ({ simdi = new Date().toISOString() } = {}) => ({
  simdi, asamalar: ATOLYEDE,
  kayitlar: atolyedekiler.all({ simdi }).map((s) => {
    const urunler = urunleri(s.no), tasarimlar = siparisTasarimlari(s.no);
    return { ...s, urunler, adet: urunler.reduce((t, u) => t + u.adet, 0), tasarim: tasarimlar[0] ?? null, yuzler: tasarimlar.length, onayli: tasarimlar.length > 0 && tasarimlar.every((t) => t.onay) };
  })
});

const EN_COK = 6; // masada her kutuda en çok bu kadar kayıt durur, kalanı kendi ekranındadır
const teklifler = vt.prepare(`SELECT t.id + ${NO_BASI} no, t.ad, t.kalip, t.renk, t.teslim, t.olusturma zaman, (SELECT sum(b.adet) FROM teklif_bedenleri b WHERE b.teklif_id = t.id) adet
  FROM teklifler t WHERE t.durum = 'yeni' AND t.olusturma <= :simdi ORDER BY t.olusturma, t.id LIMIT ${EN_COK}`);
const mesajlar = vt.prepare(`SELECT id + ${NO_BASI} no, ad, konu, mesaj, olusturma zaman FROM mesajlar WHERE durum = 'yeni' AND olusturma <= :simdi ORDER BY olusturma, id LIMIT ${EN_COK}`);
const hazirlar = simdiki(["teslime_hazir"], `LIMIT ${EN_COK}`);

// Acil talepler başta, sonra yaklaşan hedefe göre dizilir: ilk yanıt verilmediyse yanıtın, verildiyse çözümün saati.
export function musteriMasasi({ kim = null, simdi = new Date().toISOString() } = {}) {
  const talepler = acikTalepler(simdi).map((t) => {
    const tur = t.yanit ? "cozum" : "yanit", hedef = t[`${tur}Hedefi`];
    return { no: t.no, ad: t.ad, konu: t.konu, oncelik: t.oncelik, sorumlu: t.sorumlu, sende: kim !== null && t.sorumluNo === kim, tur, son: hedef.son, asti: hedef.asti };
  }).sort((a, b) => (b.oncelik === "acil") - (a.oncelik === "acil") || a.son.localeCompare(b.son));
  const { isler } = bugunYapilacaklar(simdi), say = (id) => isler.find((i) => i.id === id).sayi;
  return {
    simdi, isler,
    teklifler: { toplam: say("teklif"), kayitlar: teklifler.all({ simdi }) },
    talepler: { toplam: talepler.length, kayitlar: talepler.slice(0, EN_COK) },
    mesajlar: { toplam: say("mesaj"), kayitlar: mesajlar.all({ simdi }) },
    hazirlar: { toplam: say("dukkan") + say("kargo"), kayitlar: hazirlar.all({ simdi }).map(({ tasarimNotu, asama, ...s }) => s) }
  };
}
