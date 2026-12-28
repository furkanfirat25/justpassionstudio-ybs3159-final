// Müşteri haritası: her nokta bir müşteri. Sağa gittikçe son sipariş eskir, yukarı çıktıkça harcama (ya da sipariş sayısı) artar.
import { el, lira, sayi, gunOnce } from "../ortak.js";
import { sekil } from "./grafikler.js";

const YIL = 365;
const sikistir = (d, alt, ust) => Math.min(ust, Math.max(alt, d));

// Noktaların yeri. Üst üste binenler biraz itilir ama hiçbiri 30 gün, 90 gün ve harcama sınırını geçmez.
function yerlestir(kayitlar, { en, tutar, ilgi, simdi }) {
  const dar = en < 560, sol = dar ? 48 : 72, hicEn = dar ? 0 : Math.min(168, en * 0.18), sag = en - (hicEn ? hicEn + 28 : 0), ust = 6, alt = dar ? 220 : 250, r = dar ? 2.4 : 3.2, pay = r + 0.6;
  const x = (gun) => sol + Math.sqrt(sikistir(gun, 0, YIL) / YIL) * (sag - sol);
  const olcu = (m) => (tutar ? m.harcama : m.siparis);
  const enCok = Math.max(tutar ? 30000000 : 20, ...kayitlar.map(olcu)), enAz = tutar ? 40000 : 1;
  const y = (d) => ust + (1 - Math.log(Math.max(d, enAz) / enAz) / Math.log(enCok / enAz)) * (alt - ust - 2 * pay) ;
  const x30 = x(30), x90 = x(ilgi.gun), sinir = tutar ? y(ilgi.harcama) : null;
  const noktalar = kayitlar.filter((m) => m.son).map((m) => {
    const p = { m, x: x((simdi - Date.parse(m.son)) / 86400000), y: y(olcu(m)) };
    p.asil = [p.x, p.y];
    p.bant = m.gun < 30 ? [sol, x30] : m.gun < ilgi.gun ? [x30, x90] : [x90, sag];
    p.kat = !tutar ? [ust, alt] : m.harcama >= ilgi.harcama ? [ust, sinir] : [sinir, alt];
    return p;
  });
  const cap = 2 * pay;
  for (let tur = 0; tur < 160; tur++) {
    for (const p of noktalar) { p.x += (p.asil[0] - p.x) * 0.04; p.y += (p.asil[1] - p.y) * 0.04; }
    noktalar.sort((a, b) => a.x - b.x);
    for (let i = 0; i < noktalar.length; i++) for (let j = i + 1; j < noktalar.length; j++) {
      const a = noktalar[i], b = noktalar[j];
      if (b.x - a.x >= cap + 4) break; // sıralı olduğu için kalanlar daha uzaktadır
      let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d >= cap) continue;
      if (d < 0.01) { dx = 0.5 - (i % 7) / 7; dy = 0.5 - (j % 5) / 5; d = Math.hypot(dx, dy) || 1; }
      const it = (cap - Math.min(d, cap)) / d / 2;
      a.x -= dx * it; a.y -= dy * it; b.x += dx * it; b.y += dy * it;
    }
    for (const p of noktalar) { p.x = sikistir(p.x, p.bant[0] + pay, p.bant[1] - pay); p.y = sikistir(p.y, p.kat[0] + pay, p.kat[1] - pay); }
  }
  // Hiç almayanların yeri yoktur: sağda, dar ekranda altta düzenli dizilir.
  const hicler = kayitlar.filter((m) => !m.son), aralik = dar ? 8 : 12, kol = Math.max(1, Math.floor((dar ? en : hicEn) / aralik));
  hicler.forEach((m, i) => noktalar.push({ m, x: (dar ? 0 : sag + 28) + aralik / 2 + (i % kol) * aralik, y: dar ? alt + 62 + Math.floor(i / kol) * aralik : alt - pay - Math.floor(i / kol) * aralik }));
  return { noktalar, dar, sol, sag, ust, alt, r, x, y, x30, x90, sinir, hicSayisi: hicler.length, boy: dar ? alt + 62 + Math.ceil(hicler.length / kol) * aralik : alt + 32 };
}

// kayitlar: haritadaki herkes; gorunen: süzgece uyanların kümesi, diğerleri soluk kalır.
export function musteriHaritasi({ kayitlar, veri, sec }) {
  const cizim = sekil("svg", { class: "harita__cizim", role: "img", "aria-label": "Müşterilerin son siparişe ve alışveriş büyüklüğüne göre dağılımı. Aynı kayıtlar Liste görünümünde okunur." });
  const balon = el("div", { class: "harita__balon", hidden: true });
  const alan = el("div", { class: "harita__alan" }, cizim, balon);
  let yer = null, en = 0, gorunen = new Set(), secili = null, daireler = new Map(), halka = null;

  const boya = () => {
    for (const [m, d] of daireler) d.setAttribute("class", `nokta${m.ilgi ? " nokta--ilgi" : ""}${gorunen.has(m) ? "" : " nokta--disi"}`);
    const p = yer?.noktalar.find((n) => n.m.no === secili);
    halka.setAttribute("visibility", p ? "visible" : "hidden");
    if (p) { halka.setAttribute("cx", p.x); halka.setAttribute("cy", p.y); }
  };
  const ciz = () => {
    yer = yerlestir(kayitlar, { en, tutar: veri.tutar, ilgi: veri.ilgi, simdi: Date.now() });
    const { dar, sol, sag, ust, alt, r, x, y, x30, x90, sinir, boy } = yer;
    const cizgi = (x1, x2, y1, y2, sinif = "") => sekil("line", { class: `iz ${sinif}`, x1, x2, y1, y2 });
    const yazi = (metin, px, py, anchor, sinif = "") => { const t = sekil("text", { x: px, y: py, "text-anchor": anchor, class: sinif }); t.textContent = metin; return t; };
    const katlar = veri.tutar ? [[100000, "1 bin ₺"], [1000000, "10 bin ₺"], [10000000, "100 bin ₺"]] : [[1, "1"], [5, "5"], [15, "15"]];
    const gunler = dar ? [[0, "Bugün", "start"], [30, "30 gün", "middle"], [90, "90 gün", "middle"], [YIL, "1 yıl", "end"]] : [[0, "Bugün", "start"], ...(en > 900 ? [[7, "7 gün", "middle"]] : []), [30, "30 gün", "middle"], [90, "90 gün", "middle"], [180, "180 gün", "middle"], [YIL, "1 yıl", "end"]];
    daireler = new Map(yer.noktalar.map((p) => [p.m, sekil("circle", { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r })]));
    // Noktalar soldan sağa on iki dilimde belirir; her dilim bir öncekinden az sonra gelir (crm.css, harita--acilis).
    const dilimler = Array.from({ length: 12 }, (_, i) => { const g = sekil("g", { class: "harita__dilim" }); g.style.animationDelay = `${260 + i * 55}ms`; return g; });
    for (const p of yer.noktalar) dilimler[sikistir(Math.floor((p.x / en) * 12), 0, 11)].append(daireler.get(p.m));
    halka = sekil("circle", { class: "nokta__halka", r: r + 4 });
    cizim.setAttribute("viewBox", `0 0 ${en} ${boy}`);
    cizim.setAttribute("height", boy);
    cizim.replaceChildren(
      ...(sinir ? [sekil("rect", { class: "bolge", x: x90, y: ust, width: sag - x90, height: sinir - ust, rx: 8 })] : []),
      ...katlar.flatMap(([d, ad]) => [cizgi(sol, sag, y(d), y(d)), yazi(dar ? ad.replace(" ₺", "") : ad, sol - 10, y(d) + 5, "end")]),
      cizgi(x30, x30, ust, alt), cizgi(x90, x90, ust, alt), cizgi(sol, sag, alt, alt, "iz--taban"),
      ...gunler.map(([g, ad, a]) => yazi(ad, x(g), alt + 24, a)),
      ...(yer.hicSayisi ? [yazi("Hiç almadı", dar ? 0 : sag + 28, dar ? alt + 50 : alt + 24, "start")] : []),
      ...dilimler, halka);
    boya();
  };

  // En yakın nokta seçilir; küçük noktaya tam basmak gerekmez.
  const yakin = (o) => {
    const k = cizim.getBoundingClientRect(), px = o.clientX - k.left, py = o.clientY - k.top;
    let en1 = null, uzak = 20;
    for (const p of yer?.noktalar ?? []) if (gorunen.has(p.m)) { const d = Math.hypot(p.x - px, p.y - py); if (d < uzak) { uzak = d; en1 = p; } }
    return en1;
  };
  cizim.addEventListener("pointermove", (o) => {
    const p = yakin(o);
    balon.hidden = !p;
    cizim.classList.toggle("harita__cizim--tut", Boolean(p));
    if (!p) return;
    balon.replaceChildren(el("strong", {}, p.m.ad), el("span", {}, p.m.son ? `${veri.tutar ? lira(p.m.harcama) : `${sayi(p.m.siparis)} sipariş`}, ${gunOnce(p.m.son)}` : "Henüz sipariş yok"));
    balon.style.left = `${sikistir(p.x - balon.offsetWidth / 2, 0, en - balon.offsetWidth)}px`;
    balon.style.top = `${p.y > balon.offsetHeight + 14 ? p.y - balon.offsetHeight - 12 : p.y + 14}px`;
  });
  cizim.addEventListener("pointerleave", () => { balon.hidden = true; });
  cizim.addEventListener("click", (o) => { const p = yakin(o); if (p) sec(p.m.no); });

  new ResizeObserver(([g]) => { const yeni = Math.round(g.contentRect.width); if (yeni && yeni !== en) { en = yeni; ciz(); } }).observe(alan);
  return { kok: alan, guncelle: (kume, no) => { gorunen = kume; secili = no; if (yer) boya(); } };
}
