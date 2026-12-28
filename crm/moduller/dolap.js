// Dolabı: müşterinin aldığı her parça kendi kumaş rengi ve bedeniyle çizilir. İptal ve iade edilenler dolaba girmez.
import { el, simge, sayi } from "../ortak.js";
import { sekil, KUMAS } from "./grafikler.js";
import { giysi } from "./giysi.js";
import { KALIP, BASKI, BEDENLER, tamTarih, boya } from "./profil-olaylari.js";

// Kıyafet siluetleri, 48'lik kutuda düz şekil; DETAY yaka, cep ve fermuar çizgileridir.
const TISORT = "M17 8 7.500 12 2.500 21.500 10 25.500 12.500 22.500V41.500H35.500V22.500L38 25.500 45.500 21.500 40.500 12 31 8C29.500 11.300 27 12.600 24 12.600S18.500 11.300 17 8Z";
const HOODIE = "M15.500 9.500 9 12 2.500 37.500 9 39.500 12.500 25.500V43H35.500V25.500L39 39.500 45.500 37.500 39 12 32.500 9.500C33 3.500 29 1.500 24 1.500S15 3.500 15.500 9.500Z";
const KAPUSON = "M18.500 10C18.500 6 20.500 4.800 24 4.800S29.500 6 29.500 10C28.500 13 26.500 14.500 24 14.500S19.500 13 18.500 10Z";
const GOVDE = {
  "regular-tisort": TISORT, "polo-yaka": TISORT, "kapusonlu-hoodie": HOODIE, "fermuarli-hoodie": HOODIE,
  "oversize-tisort": "M17 7.500 6 11 .800 25.500 9 28.500 10.500 26V43H37.500V26L39 28.500 47.200 25.500 42 11 31 7.500C29.500 10.500 27 11.600 24 11.600S18.500 10.500 17 7.500Z",
  "bisiklet-yaka-sweatshirt": "M17 7 9 10.500 2.500 36.500 9 38.500 12.500 24V42H35.500V24L39 38.500 45.500 36.500 39 10.500 31 7C29.500 9.800 27 10.800 24 10.800S18.500 9.800 17 7Z"
};
const DETAY = {
  "regular-tisort": "M16 9.500C18 13.700 20.500 15 24 15S30 13.700 32 9.500", "oversize-tisort": "M15.800 9C17.800 12.800 20.500 14 24 14S30.200 12.800 32.200 9M12.500 40H35.500",
  "polo-yaka": "M16.500 8.500 20.500 16.500 24 12.600 27.500 16.500 31.500 8.500M24 12.600V18.500", "bisiklet-yaka-sweatshirt": "M16 8.500C18 12.200 20.500 13.200 24 13.200S30 12.200 32 8.500M12.500 38.500H35.500M4 34 10 36M44 34 38 36",
  "kapusonlu-hoodie": `${KAPUSON}M17 43 19 35.500H29L31 43`, "fermuarli-hoodie": `${KAPUSON}M24 14.500V19M24 33.500V43`
};
const ACIK = ["beyaz", "kemik-krem"], RENKLER = Object.keys(KUMAS), URUNLER = Object.keys(KALIP);
const COK = 60; // bundan çok parçada raflar beden sütunlarına ayrılır, bedenler parçanın üstüne yazılmaz

function kiyafet({ kalip, sinif, ipucu, beden, renk }) {
  const s = sekil("svg", { class: `parca ${sinif}`, viewBox: "0 0 48 48", ...(renk ? { "data-renk": renk } : {}) });
  if (ipucu) { const t = sekil("title", {}); t.textContent = ipucu; s.append(t); }
  const govde = sekil("path", { class: "parca__govde", d: GOVDE[kalip] });
  if (renk) govde.style.fill = KUMAS[renk][1];
  s.append(govde, sekil("path", { class: "parca__detay", d: DETAY[kalip] }));
  if (beden) { const t = sekil("text", { x: 24, y: 30.5 }); t.textContent = beden; s.append(t); }
  return s;
}
const parcaCiz = (p, harfli) => kiyafet({
  kalip: p.kalip, renk: p.renk, beden: harfli ? p.beden : null, sinif: [ACIK.includes(p.renk) ? "parca--acik" : "", p.suren ? "parca--suren" : "", harfli ? "" : "parca--sade"].join(" "),
  ipucu: `${KALIP[p.kalip]}, ${p.beden}\n${KUMAS[p.renk][0]}, ${BASKI[p.baski]}\n${tamTarih(p.zaman)}${p.tasarim ? `\nTasarım: ${p.tasarim.ad}` : ""}${p.suren ? "\nHenüz teslim edilmedi" : ""}`
});

// Her tasarım, en son basıldığı ürünün üstünde bir kez görünür; basınca siparişin baskı masası açılır.
const tasarimlari = (l) => {
  const basilan = l.filter((t) => t.siparis && t.gecerli);
  return basilan.length ? el("ul", { class: "dolap__tasarimlar", "aria-label": "Bastırdığı tasarımlar" }, basilan.map((t) => el("li", {},
    el("a", { href: `#/siparisler/${t.siparis}` }, giysi({ kalip: t.kalip, renk: t.renk, yuz: t.yuz, tasarim: t }), el("b", {}, t.ad), el("small", {}, tamTarih(t.zaman)))))) : null;
};

const say = (dizi) => { const t = {}; for (const x of dizi) t[x] = (t[x] ?? 0) + 1; return t; };

export function dolap(p, { tamamla }) {
  const parcalar = p.siparisler.filter((s) => s.gecerli).flatMap((s) => s.kalemler.flatMap((k) =>
    Array.from({ length: k.adet - k.iade }, () => ({ kalip: k.kalip, baski: k.baski, renk: k.renk, beden: k.beden, zaman: s.zaman, tasarim: s.tasarim, suren: s.asama !== "teslim_edildi" }))));
  const ust = (sag) => el("div", { class: "dolap__ust" }, el("h2", { id: "dolap-ad" }, "Dolabı"), el("p", {}, sag));
  if (!parcalar.length) return el("section", { class: "dolap dolap--bos", "aria-labelledby": "dolap-ad" }, ust("Henüz parça yok"),
    el("ul", { class: "dolap__askilar", "aria-hidden": "true" }, URUNLER.map((id) => el("li", {}, kiyafet({ kalip: id, sinif: "parca--bos" }), KALIP[id]))),
    el("div", { class: "dolap__cagri" }, el("p", {}, "İlk siparişi onaylanınca aldığı her parça burada kendi rengi ve bedeniyle dizilir."),
      tamamla ? el("button", { class: "dugme dugme--dolu", type: "button", onclick: tamamla }, simge("tasarim"), "Bilgilerini tamamla") : null));

  const cok = parcalar.length > COK, urunler = URUNLER.filter((id) => parcalar.some((x) => x.kalip === id));
  const renkler = say(parcalar.map((x) => x.renk)), bedenler = say(parcalar.map((x) => x.beden)), baskilar = Object.entries(say(parcalar.map((x) => x.baski))).sort((a, b) => b[1] - a[1]);
  const suren = parcalar.filter((x) => x.suren).length;
  const sirala = (a, b) => RENKLER.indexOf(a.renk) - RENKLER.indexOf(b.renk) || BEDENLER.indexOf(a.beden) - BEDENLER.indexOf(b.beden);
  const raf = (id) => {
    const l = parcalar.filter((x) => x.kalip === id).sort(sirala), renk = say(l.map((x) => x.renk)), beden = say(l.map((x) => x.beden));
    const ozet = `${RENKLER.filter((r) => renk[r]).map((r) => `${renk[r]} ${KUMAS[r][0]}`).join(", ")}. Bedenler: ${BEDENLER.filter((b) => beden[b]).map((b) => `${b} ${beden[b]}`).join(", ")}.`;
    return el("div", { class: "raf" }, el("h3", {}, `${KALIP[id]} `, el("b", {}, sayi(l.length))),
      cok ? el("div", { class: "raf__beden", role: "img", "aria-label": ozet }, BEDENLER.map((b) => el("div", {}, beden[b] ? el("p", {}, el("span", {}, `${b} `), el("b", {}, sayi(beden[b]))) : null, l.filter((x) => x.beden === b).map((x) => parcaCiz(x, false)))))
        : el("div", { class: "raf__dizi", role: "img", "aria-label": ozet }, l.map((x) => parcaCiz(x, true))));
  };
  const sec = (renk) => {
    const yeni = kok.dataset.renk === renk ? "" : renk;
    if (yeni) kok.dataset.renk = yeni; else delete kok.dataset.renk;
    for (const s of kok.querySelectorAll(".parca")) s.classList.toggle("parca--sonuk", Boolean(yeni) && s.dataset.renk !== yeni);
    for (const b of kok.querySelectorAll("button[data-renk]")) b.setAttribute("aria-pressed", String(b.dataset.renk === yeni));
  };
  const kok = el("section", { class: cok ? "dolap dolap--cok" : "dolap", "aria-labelledby": "dolap-ad" }, ust([el("strong", {}, sayi(parcalar.length)), " parça aldı"]), tasarimlari(p.tasarimlari),
    el("div", { class: "raflar" },
      cok ? el("div", { class: "raf raf--bas", "aria-hidden": "true" }, el("span", {}, "Beden"), el("div", { class: "raf__beden" }, BEDENLER.map((b) => el("div", {}, el("b", {}, b), el("span", {}, sayi(bedenler[b] ?? 0)))))) : null,
      urunler.map(raf)),
    el("div", { class: "dolap__alt" },
      el("div", { class: "dolap__renkler", role: "group", "aria-label": "Renge göre göster" }, RENKLER.filter((r) => renkler[r]).map((r) =>
        el("button", { type: "button", "aria-pressed": "false", "data-renk": r, onclick: () => sec(r) }, boya(el("i", {}), r), KUMAS[r][0], el("b", {}, sayi(renkler[r]))))),
      el("p", {}, `${baskilar.map(([b, n]) => `${BASKI[b]} ${sayi(n)}`).join(", ")}.${suren ? ` Kesik çizgili ${sayi(suren)} parça henüz teslim edilmedi.` : ""}`)));

  const adetler = urunler.map((id) => (cok ? BEDENLER.map((b) => parcalar.filter((x) => x.kalip === id && x.beden === b).length) : parcalar.filter((x) => x.kalip === id).length));
  let en = 0;
  new ResizeObserver(() => {
    const alan = kok.querySelector(cok ? ".raf:not(.raf--bas) .raf__beden" : ".raf__dizi").clientWidth;
    if (alan === en || alan < 120) return;
    en = alan;
    if (cok) sutunlariPaylas(kok, adetler, alan); else kok.style.setProperty("--parca", `${parcaBoyu(adetler, alan)}px`);
  }).observe(kok);
  return kok;
}

// Az parçada: raflar toplam 420 pikseli geçmeyecek en büyük boy; dar alanda bir sıraya en az beş parça sığar.
function parcaBoyu(adetler, alan) {
  const boy = (p) => adetler.reduce((t, n) => t + Math.ceil(n / Math.floor(alan / p)), 0) * p;
  let p = 84;
  while (p > 52 && (alan < 500 ? alan / p < 5 : boy(p) > 420)) p--;
  return p;
}

// Çok parçada: beden sütunlarının eni, rafların toplam boyu en kısa olacak biçimde paylaştırılır; parça da sığdığı kadar büyür.
function sutunlariPaylas(kok, adetler, alan) {
  const dar = alan < 560, bosluk = 2, ara = dar ? 6 : 16;
  const sira = (s) => adetler.reduce((t, r) => t + Math.max(...r.map((n, i) => Math.ceil(n / s[i]))), 0);
  const paylas = (p) => {
    const enAz = Math.max(1, Math.ceil(30 / (p + bosluk))), s = BEDENLER.map(() => enAz); // en dar sütuna "2XL" başlığı sığar
    let kalan = Math.floor((alan - ara * 6 + bosluk * 7) / (p + bosluk)) - enAz * 7;
    if (kalan < 0) return null;
    for (; kalan > 0; kalan--) {
      let iyi = 0, puan = Infinity;
      s.forEach((_, i) => { const y = s.with(i, s[i] + 1), q = sira(y) - adetler.reduce((t, r) => t + r[i], 0) / 1000 / y[i]; if (q < puan) { puan = q; iyi = i; } });
      s[iyi]++;
    }
    return s;
  };
  let p = dar ? 17 : 22, s = paylas(p);
  while (!s && p > 8) s = paylas(--p);
  if (!s) return;
  for (let q = p + 1; !dar && q <= 40; q++) { const y = paylas(q); if (y && sira(y) * (q + bosluk) <= 400) { p = q; s = y; } }
  kok.style.setProperty("--parca", `${p}px`);
  kok.style.setProperty("--sutunlar", s.map((n) => `${n * (p + bosluk) - bosluk}px`).join(" "));
}
