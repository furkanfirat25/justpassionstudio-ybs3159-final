// Analitik ekranının verisi: her müşterinin R, F, M puanı ve grubu, ay sonlarındaki yeri. Puan saklanmaz, her okumada siparişlerden hesaplanır.
import { vt } from "../../iletisim.mjs";
import { gunu } from "../kurallar/kpi.mjs";
import { kacGunOnce, tutarGorur } from "../kurallar/musteri.mjs";
import * as kural from "../kurallar/rfm.mjs";

const GUN_MS = 86400000, EN_COK_AY = 12;
const kisiler = vt.prepare("SELECT id no, ad, sentetik ornek, olusturma kayit FROM musteriler WHERE durum = 'aktif' AND olusturma <= :simdi ORDER BY id");
const siparisler = vt.prepare(`SELECT s.musteri_id no, s.siparis_zamani zaman, coalesce(sum((k.adet - k.iade_adet) * k.birim_fiyat), 0) tutar
  FROM siparisler s JOIN musteriler m ON m.id = s.musteri_id LEFT JOIN siparis_kalemleri k ON k.siparis_id = s.id
  WHERE m.durum = 'aktif' AND s.asama NOT IN ('iptal', 'iade') AND s.siparis_zamani <= :simdi GROUP BY s.id ORDER BY s.siparis_zamani, s.id`);

// Bir andaki durum: o ana kadarki geçerli siparişlerden her müşterinin özeti ve puanı.
function durum(alislar, an) {
  const ozet = new Map();
  for (const s of alislar) {
    if (s.zaman > an) break; // liste zamana göre sıralıdır
    const o = ozet.get(s.no) ?? { siparis: 0, harcama: 0, son: null };
    o.siparis++;
    o.harcama += s.tutar;
    o.son = s.zaman;
    ozet.set(s.no, o);
  }
  for (const o of ozet.values()) { o.gun = kacGunOnce(o.son, an); Object.assign(o, kural.rfmPuanla(o)); }
  return ozet;
}

// Gruptaki kişi sayısı ve grubun satıştaki payı (yüzde, bir basamak).
function dagit(ozet) {
  const sayi = kural.GRUPLAR.map(() => 0), tutar = kural.GRUPLAR.map(() => 0);
  let toplam = 0;
  for (const o of ozet.values()) { sayi[o.grup]++; tutar[o.grup] += o.harcama; toplam += o.harcama; }
  return { sayi, tutar, pay: tutar.map((t) => (toplam ? Math.round((1000 * t) / toplam) / 10 : 0)) };
}

// İlk siparişten sonraki ay sonları (en çok 12) ve en sonda şimdi. Ay sınırı Türkiye saatidir.
function kareler(alislar, simdi) {
  const l = [simdi], ilk = alislar[0]?.zaman;
  let [yil, ay] = gunu(simdi).split("-").map(Number);
  while (ilk && l.length <= EN_COK_AY) {
    const an = new Date(Date.parse(`${yil}-${String(ay).padStart(2, "0")}-01T00:00:00+03:00`) - 1).toISOString();
    if (an < ilk) break;
    l.unshift(an);
    if (--ay === 0) { ay = 12; yil--; }
  }
  return l;
}

export function rfmHaritasi({ rol, simdi = new Date().toISOString() }) {
  const alislar = siparisler.all({ simdi }), kisi = kisiler.all({ simdi }), tutar = tutarGorur(rol);
  const anlar = kareler(alislar, simdi), durumlar = anlar.map((an) => durum(alislar, an)), bugun = durumlar.at(-1);
  // Kendiliğinden dönüş: 30 gün önce bu grupta olanlardan kaçı o günden beri yeniden aldı?
  const sinir = new Date(Date.parse(simdi) - kural.DONUS_GUN * GUN_MS).toISOString(), once = durum(alislar, sinir), donenler = new Set(alislar.filter((s) => s.zaman > sinir).map((s) => s.no));
  const donus = kural.GRUPLAR.map(() => ({ pay: 0, payda: 0 }));
  for (const [no, o] of once) { donus[o.grup].payda++; if (donenler.has(no)) donus[o.grup].pay++; }
  return {
    simdi, tutar, esikler: tutar ? kural.ESIKLER : { r: kural.ESIKLER.r, f: kural.ESIKLER.f }, donusGun: kural.DONUS_GUN,
    gruplar: kural.GRUPLAR.map((g, i) => ({ ...g, donus: donus[i] })),
    kareler: anlar.map((an, i) => { const d = dagit(durumlar[i]); return { an, sayi: d.sayi, ...(tutar ? { pay: d.pay, tutar: d.tutar } : {}) }; }),
    // yol: her karede bir harf. Rakam grubun sırası, "h" henüz sipariş vermemiş, "-" o gün kaydı yok.
    kayitlar: kisi.map(({ kayit, ornek, ...m }) => {
      const o = bugun.get(m.no);
      return {
        ...m, ornek: ornek === 1, yol: anlar.map((an, i) => durumlar[i].get(m.no)?.grup ?? (kayit <= an ? "h" : "-")).join(""),
        ...(o ? { r: o.r, f: o.f, gun: o.gun, siparis: o.siparis, ...(tutar ? { m: o.m, harcama: o.harcama } : {}) } : {})
      };
    })
  };
}

// Kampanyanın hedef grubu olarak bir RFM grubu: o andaki üyelerin numaraları.
export function gruptakiler(id, an) {
  const sira = kural.GRUPLAR.findIndex((g) => g.id === id);
  return new Set([...durum(siparisler.all({ simdi: an }), an)].filter(([, o]) => o.grup === sira).map(([no]) => no));
}
