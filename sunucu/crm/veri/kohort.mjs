// Analitik ekranının Geri dönüş görünümü. Hiçbir oran saklanmaz, her okumada siparişlerden hesaplanır.
// Arşivdeki müşteri de sayılır: payda ilk ayda belli olur, sonradan küçülmez.
import { vt } from "../../iletisim.mjs";
import { kohortKur } from "../kurallar/kohort.mjs";

const alislar = vt.prepare("SELECT musteri_id no, siparis_zamani zaman FROM siparisler WHERE asama NOT IN ('iptal', 'iade') AND siparis_zamani <= :simdi");
const kisiler = vt.prepare("SELECT id no, ad, sentetik ornek FROM musteriler");

export function geriDonus({ simdi = new Date().toISOString() }) {
  const { kohortlar, ortalama } = kohortKur(alislar.all({ simdi }), simdi), kisi = new Map(kisiler.all().map((k) => [k.no, k]));
  for (const g of kohortlar) g.uyeler = g.uyeler.map((u) => ({ ...u, ad: kisi.get(u.no).ad, ornek: kisi.get(u.no).ornek === 1 })).sort((a, b) => a.no - b.no);
  return { simdi, kohortlar, ortalama };
}
