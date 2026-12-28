// Taleplerin hedefe göre çizimi: her çubuk bir talep, boyu hedef sürenin ne kadarının kullanıldığı. Çizgiyi geçen hedefi aşmıştır.
import { el } from "../ortak.js";

const svg = (ad, ozellik = {}, ...cocuk) => {
  const e = document.createElementNS("http://www.w3.org/2000/svg", ad);
  for (const [k, v] of Object.entries(ozellik)) if (v != null) e.setAttribute(k, v);
  e.append(...cocuk);
  return e;
};
const BOY = 300, UST = 34, ALT = 268, GUN = 86400000;
const gunYaz = new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "short" });

// kayitlar: [{ no, zaman, oran, asti, bekliyor, oncelik, baslik, yazi }]. Hedefin üç katını geçen çubuk en üstte durur. ac(no): çubuğa basılınca. Aynı bilgi alttaki listede yazıyla okunur.
export function hedefCizimi({ ac }) {
  const cizim = svg("svg", { class: "hedef__cizim", role: "img" }), balon = el("p", { class: "hedef__balon", hidden: true }), kok = el("div", { class: "hedef" }, cizim, el("p", { class: "hedef__aciklama" }, "Her çubuk bir talep. Boyu, o talebin hedef süresinin ne kadarının kullanıldığını gösterir."), balon);
  let veri = null, en = 0, yeni = true;

  function ciz() {
    if (!veri || !en) return;
    const { kayitlar, bas, son, etiket } = veri, tavan = Math.min(3, Math.max(1.25, ...kayitlar.map((k) => k.oran * 1.08))), dar = en < 560;
    const x = (z) => 14 + ((en - 28) * (Date.parse(z) - bas)) / Math.max(1, son - bas), y = (o) => ALT - ((ALT - UST) * Math.min(o, tavan)) / tavan;
    cizim.setAttribute("viewBox", `0 0 ${en} ${BOY}`);
    cizim.setAttribute("aria-label", etiket);
    const parca = [svg("rect", { class: "hedef__asim", x: 0, y: 0, width: en, height: y(1) }), svg("line", { class: "hedef__taban", x1: 0, x2: en, y1: ALT, y2: ALT })];
    const adim = dar ? 3 : 6;
    for (let i = 0; i <= adim; i++) {
      const z = bas + ((son - bas) * i) / adim;
      parca.push(svg("text", { class: "hedef__gun", x: 14 + ((en - 28) * i) / adim, y: BOY - 10, "text-anchor": i === 0 ? "start" : i === adim ? "end" : "middle" }, i === adim ? "Bugün" : gunYaz.format(z)));
    }
    const g = Math.max(4, Math.min(9, en / 130)), yazilar = [];
    kayitlar.forEach((k, i) => {
      const px = x(k.zaman), py = Math.min(y(k.oran), ALT - 5), sinif = `hedef__talep hedef__talep--${k.asti ? "asti" : k.bekliyor ? "bekliyor" : k.oncelik}`;
      const e = svg("g", { class: sinif, "data-no": k.no },
        svg("rect", { class: "hedef__alan", x: px - Math.max(7, g), y: UST - 20, width: Math.max(14, g * 2), height: ALT - UST + 24 }),
        svg("rect", { class: "hedef__cubuk", x: px - g / 2, y: py, width: g, height: ALT - py, rx: g / 2.6 }), svg("circle", { class: "hedef__uc", cx: px, cy: py, r: k.bekliyor || k.asti ? g * 0.95 : g * 0.62 }));
      e.style.setProperty("--sira", i);
      parca.push(e);
      if (k.bekliyor || k.asti) yazilar.push({ px, py, metin: k.asti ? `D-${k.no}` : "Bekliyor", k });
    });
    parca.push(svg("line", { class: "hedef__cizgi", x1: 0, x2: en, y1: y(1), y2: y(1) }), svg("text", { class: "hedef__ad", x: 0, y: y(1) - 9 }, "Hedef süre"));
    // Yan yana bekleyenlerin adı bir kez yazılır.
    let sonSol = Infinity;
    for (const { px, py, metin, k } of yazilar.sort((a, b) => b.px - a.px)) {
      const saga = px < 90, sol = saga ? px + 12 : px - 12 - metin.length * 7.2;
      if (!k.asti && sol + metin.length * 7.2 > sonSol) continue;
      parca.push(svg("text", { class: k.asti ? "hedef__im hedef__im--asti" : "hedef__im", x: saga ? px + 12 : px - 12, y: k.asti ? py + 4 : py - 8, "text-anchor": saga ? "start" : "end" }, metin));
      if (!k.asti) sonSol = sol;
    }
    cizim.replaceChildren(...parca);
    cizim.classList.toggle("hedef__cizim--gelis", yeni);
    yeni = false;
  }
  const bul = (o) => { const no = Number(o.target.closest?.(".hedef__talep")?.dataset.no); return veri?.kayitlar.find((k) => k.no === no); };
  cizim.addEventListener("pointermove", (o) => {
    const k = bul(o);
    balon.hidden = !k;
    if (!k) return;
    balon.replaceChildren(el("b", {}, k.baslik), el("span", {}, k.yazi));
    const r = kok.getBoundingClientRect(), w = balon.offsetWidth;
    Object.assign(balon.style, { insetInlineStart: `${Math.max(0, Math.min(r.width - w, o.clientX - r.left - w / 2))}px`, insetBlockStart: `${Math.max(0, o.clientY - r.top - balon.offsetHeight - 16)}px` });
  });
  cizim.addEventListener("pointerleave", () => { balon.hidden = true; });
  cizim.addEventListener("click", (o) => { const k = bul(o); if (k) ac(k.no); });
  const olcer = new ResizeObserver(([g]) => { const w = Math.round(g.contentRect.width); if (w && w !== en) { en = w; ciz(); } });
  olcer.observe(kok);
  // GUN, tek günlük aralıkta bile çizimin eninin sıfıra düşmemesini sağlar.
  return { kok, veriYaz: (v, canlandir) => { veri = { ...v, son: Math.max(v.son, v.bas + GUN) }; yeni = canlandir; ciz(); } };
}
