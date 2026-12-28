// Baskı yerinin kuralları: hangi yüz, neresi, kaç santimetre. Kola ve bileğe baskı yoktur.
// Ekrandaki çizim ve ilk yer önerisi website/js/urun-tonu.js içindedir; ORTASIZ orada iki ayrı alanı olan kalıplardır.
import { SUREN } from "./siparis.mjs";

export const YUZLER = ["on", "arka"], YERLER = ["orta", "sol-gogus", "sag-gogus"];
export const OLCU = { en: [3, 40], ust: [0, 45] };
const ORTASIZ = new Set(["polo-yaka", "fermuarli-hoodie"]);

// Biten, iptal ya da iade edilen siparişin tasarımı değişmez; ne basıldığının kaydıdır.
export const tasarimDegisir = (asama) => SUREN.includes(asama);

// kaliplar: siparişteki kalıplar. h boşsa v kaydedilebilir.
export function yerDenetle(g, kaliplar) {
  const h = {}, v = { yuz: g?.yuz, yer: g?.yer, en: g?.en, ust: g?.ust };
  const arasi = (n, [az, cok]) => Number.isInteger(n) && n >= az && n <= cok;
  if (!YUZLER.includes(v.yuz)) h.yuz = "Ön ya da arka yüzü seç.";
  if (!YERLER.includes(v.yer) || (v.yuz === "arka" && v.yer !== "orta")) h.yer = "Baskının yerini seç.";
  else if (v.yuz === "on" && v.yer === "orta" && kaliplar.some((k) => ORTASIZ.has(k))) h.yer = "Polo ve fermuarlı üründe ön baskı sol ya da sağ göğse yapılır.";
  if (!arasi(v.en, OLCU.en)) h.en = `Baskının eni ${OLCU.en.join(" ile ")} cm arasında olmalı.`;
  if (!arasi(v.ust, OLCU.ust)) h.ust = `Yakadan uzaklık ${OLCU.ust.join(" ile ")} cm arasında olmalı.`;
  return { v, h };
}
