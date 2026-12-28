// Kohort analizinin tek kural kaynağı. Kohort, ilk geçerli siparişini aynı ayda veren müşterilerdir; payda o kişi sayısıdır ve sonraki aylarda değişmez.
// M0 ilk sipariş ayı, M1 onu izleyen takvim ayıdır. Bir kişi bir ayda kaç sipariş verirse versin bir kez sayılır.
import { gunu } from "./kpi.mjs";

export const EN_COK_AY = 12; // ekranda en yeni bu kadar kohort ve ay durur
export const ayi = (zaman) => gunu(zaman).slice(0, 7); // Türkiye takvim ayı, "2026-12"
const sirasi = (ay) => Number(ay.slice(0, 4)) * 12 + Number(ay.slice(5)) - 1;
const ayAdi = (n) => `${Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, "0")}`;

// Ay bittiyse "tam", sürüyorsa "kismi", henüz gelmediyse "gozlenmedi". Sıfır dönüş yalnızca gözlenmiş ayda sıfırdır.
export const gozlem = (ay, buAy) => (ay < buAy ? "tam" : ay === buAy ? "kismi" : "gozlenmedi");
export const yuzdesi = (pay, payda) => (payda ? (100 * pay) / payda : null); // sıfır paydada oran yok

// alislar: geçerli siparişler [{ no, zaman }]. Sıra önemli değildir.
export function kohortKur(alislar, simdi) {
  const kisiler = new Map(), buAy = sirasi(ayi(simdi));
  for (const { no, zaman } of alislar) {
    if (zaman > simdi) continue;
    if (!kisiler.has(no)) kisiler.set(no, new Set());
    kisiler.get(no).add(sirasi(ayi(zaman)));
  }
  if (!kisiler.size) return { kohortlar: [], ortalama: [] };
  const gruplar = new Map();
  for (const [no, aylar] of kisiler) {
    const ilk = Math.min(...aylar);
    if (!gruplar.has(ilk)) gruplar.set(ilk, []);
    gruplar.get(ilk).push({ no, aylar: [...aylar].map((a) => a - ilk).sort((a, b) => a - b) }); // aylar: ilk siparişten kaç ay sonra aldı
  }
  const bas = Math.max(Math.min(...gruplar.keys()), buAy - EN_COK_AY + 1), boy = buAy - bas + 1, kohortlar = [];
  for (let ay = bas; ay <= buAy; ay++) { // hiç yeni müşteri gelmeyen ay da satır olarak kalır
    const uyeler = gruplar.get(ay) ?? [], payda = uyeler.length;
    kohortlar.push({
      ay: ayAdi(ay), uyeler,
      hucreler: Array.from({ length: boy }, (_, k) => {
        const durum = gozlem(ayAdi(ay + k), ayAdi(buAy));
        return durum === "gozlenmedi" ? { ay: ayAdi(ay + k), durum } : { ay: ayAdi(ay + k), durum, pay: uyeler.filter((u) => u.aylar.includes(k)).length, payda };
      })
    });
  }
  // Ortalama, kişi sayısıyla ağırlıklıdır ve yalnızca bitmiş ayları sayar.
  const ortalama = Array.from({ length: boy }, (_, k) => {
    const tam = kohortlar.map((g) => g.hucreler[k]).filter((h) => h.durum === "tam" && h.payda);
    return { pay: tam.reduce((t, h) => t + h.pay, 0), payda: tam.reduce((t, h) => t + h.payda, 0) };
  });
  return { kohortlar, ortalama };
}
