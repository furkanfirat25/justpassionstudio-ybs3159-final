// Kampanyalar ekranının yıl kadranı: her çizgi bir gün, boyu o günkü sipariş; amber çizgiler kampanya günleri.
// Bir kampanya seçilince kadran büyüyüp sola kayar ve o kampanyayı sağa, mesajın yanına çevirir. Kütüphane yok, 2B tuvalle çizilir.
import { el, sayi } from "../ortak.js";

const TAM = Math.PI * 2, GUN = 86400000, YAZI = '"Plus Jakarta Sans", sans-serif', AYLAR = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const GELIS_MS = 1700, DONUS_MS = 1250, ODAK_BOYU = 1.14, ETIKET_ENI = 940; // bu enden darda kampanya adları yalnızca listede durur
// Tuval CSS değişkeni okuyamaz. tokens.css içindeki amber, ivory ve ink ile onların açık ve koyu tonlarıdır.
const AMBER = "#F4AE52", ACIK = "#FEF3E2", acik = (a) => `rgb(254 243 226 / ${a})`;
const yumusak = (t) => t * t * t * (t * (t * 6 - 15) + 10), gunYaz = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" });
// Tuval, ışığın kenarı görünmesin diye alanın üstüne ve altına taşar (crm.css, .kadran); telefonda taşmaz.
const DAR = matchMedia("(max-width: 759px)"), USTE = 80, ALTA = 16;
const azalt = matchMedia("(prefers-reduced-motion: reduce)");

// sec(no): kampanyaya basılınca. Dönen odakla(no) kadranı o kampanyaya çevirir, odakla(null) yıla döner.
export function yilKadrani({ sec }) {
  const tuval = el("canvas", { role: "img" }), c = tuval.getContext("2d"), balon = el("p", { class: "kadran__balon", hidden: true }), etiketler = el("div", { class: "kadran__etiketler" });
  const sayac = el("strong", {}), gobek = el("p", { class: "kadran__gobek" }, sayac, el("span", {}, "sipariş", el("br"), "kampanyadan")), kok = el("div", { class: "kadran" }, tuval, gobek, etiketler, balon);
  let v = null, W = 0, H = 0, R = 0, dp = 1, zemin = null, cizgiler = null, ortaY = 0, kare = 0, secili = null, dugmeler = [];
  // odak: 0 yıl görünümü, 1 mesaj görünümü. aci: kadranın dönüşü. gelis: açılışta yılın ne kadarının çizildiği.
  const s = { odak: 0, aci: 0, gelis: 0 };
  let gecis = null;

  const gunSayisi = () => (Date.UTC(v.yil + 1, 0) - Date.UTC(v.yil, 0)) / GUN, sira = (gun) => (Date.parse(gun) - Date.UTC(v.yil, 0)) / GUN;
  const aciOf = (gun) => -Math.PI / 2 + (gun / gunSayisi()) * TAM, orta = (k) => aciOf(k.bas + k.gun / 2);
  const merkez = () => {
    const yilX = W >= ETIKET_ENI ? W / 2 + 34 : W > 640 ? W - R - 8 : W / 2;
    return [yilX + (R * 0.2 - yilX) * s.odak, ortaY, R * (1 + (ODAK_BOYU - 1) * s.odak)];
  };
  const katman = (ciz) => { const t = document.createElement("canvas"), r = R * ODAK_BOYU, b = Math.ceil((r + 40) * 2 * dp); t.width = t.height = b; const g = t.getContext("2d"); g.translate(b / 2, b / 2); g.scale(dp * ODAK_BOYU, dp * ODAK_BOYU); ciz(g); return t; };
  const nokta = (g, r, a, ad = "lineTo") => g[ad](Math.cos(a) * r, Math.sin(a) * r);

  function katmanlar() {
    const halka = (g, r1, r2, a0) => {
      const m = g.createConicGradient(a0, 0, 0);
      [["#6e4a2c", 0], ["#e9c795", 0.09], ["#7a5231", 0.2], ["#3a2314", 0.33], ["#b98a58", 0.46], ["#f4dcb4", 0.56], ["#7a5231", 0.68], ["#331e11", 0.82], ["#a87a4c", 0.93], ["#6e4a2c", 1]].forEach(([renk, yer]) => m.addColorStop(yer, renk));
      g.fillStyle = m; g.beginPath(); g.arc(0, 0, r1, 0, TAM); g.arc(0, 0, r2, 0, TAM, true); g.fill();
    };
    // Gövde dönmez: ışık her zaman aynı yönden gelir.
    zemin = katman((g) => {
      g.save(); g.shadowColor = "rgb(0 0 0 / 0.75)"; g.shadowBlur = 34 * dp; g.shadowOffsetY = 14 * dp; g.fillStyle = "#120a05"; g.beginPath(); g.arc(0, 0, R, 0, TAM); g.fill(); g.restore();
      halka(g, R, R * 0.964, 0.4); halka(g, R * 0.961, R * 0.95, 3.4);
      const y = g.createRadialGradient(-R * 0.27, -R * 0.39, R * 0.06, 0, 0, R * 0.95);
      y.addColorStop(0, "#3b2415"); y.addColorStop(0.6, "#22140b"); y.addColorStop(1, "#140b06");
      g.fillStyle = y; g.beginPath(); g.arc(0, 0, R * 0.95, 0, TAM); g.fill();
      for (let i = 0; i < 720; i++) { const a = (i / 720) * TAM; g.strokeStyle = acik(0.012 + 0.03 * Math.abs(Math.cos(a * 2 - 0.7)) ** 6); g.lineWidth = 0.8; g.beginPath(); nokta(g, R * 0.36, a, "moveTo"); nokta(g, R * 0.95, a); g.stroke(); }
      const m = g.createRadialGradient(-R * 0.12, -R * 0.15, R * 0.03, 0, 0, R * 0.365);
      m.addColorStop(0, "#432a19"); m.addColorStop(1, "#1b100a");
      g.save(); g.shadowColor = "rgb(0 0 0 / 0.65)"; g.shadowBlur = 18 * dp; g.shadowOffsetY = 7 * dp; g.fillStyle = m; g.beginPath(); g.arc(0, 0, R * 0.36, 0, TAM); g.fill(); g.restore();
      halka(g, R * 0.363, R * 0.351, 1.2);
    });
    cizgiler = katman((g) => {
      for (const d of v.gunler) cubuk(g, d, d.kampanya ? "rgb(214 112 36 / 0.65)" : "rgb(190 156 124 / 0.25)", d.kampanya ? "#f0a748" : "rgb(238 216 188 / 0.8)", d.kampanya ? 7 : 0);
      g.shadowBlur = 0; g.strokeStyle = acik(0.26); g.lineWidth = 1; g.beginPath(); g.arc(0, 0, R * 0.45, 0, TAM); g.stroke();
      g.strokeStyle = acik(0.8); g.lineWidth = 2;
      for (let ay = 0; ay < 12; ay++) { const a = aciOf((Date.UTC(v.yil, ay) - Date.UTC(v.yil, 0)) / GUN); g.beginPath(); nokta(g, R * 0.905, a, "moveTo"); nokta(g, R * 0.935, a); g.stroke(); }
      for (const k of v.kampanyalar) yay(g, k, "#c9762c");
    });
  }
  const boyu = (d) => Math.max(2, (d.sayi / v.enCok) * R * 0.345);
  function cubuk(g, d, ic, dis, isik) {
    const a = aciOf(d.sira + 0.5), r1 = R * 0.467, r2 = r1 + boyu(d), l = g.createLinearGradient(Math.cos(a) * r1, Math.sin(a) * r1, Math.cos(a) * r2, Math.sin(a) * r2);
    l.addColorStop(0, ic); l.addColorStop(1, dis);
    g.shadowColor = "rgb(255 160 60 / 0.7)"; g.shadowBlur = isik * dp; g.strokeStyle = l; g.lineWidth = Math.max(1.1, R * (d.kampanya ? 0.0075 : 0.0052)); g.lineCap = "round";
    g.beginPath(); nokta(g, r1, a, "moveTo"); nokta(g, r2, a); g.stroke();
  }
  function yay(g, k, renk) { g.strokeStyle = renk; g.lineWidth = Math.max(5, R * 0.021); g.lineCap = "round"; g.beginPath(); g.arc(0, 0, R * (0.425 - k.kat * 0.032), aciOf(k.bas), aciOf(Math.min(gunSayisi(), k.bas + k.gun))); g.stroke(); } // yılı aşan süre yılın sonunda kesilir

  function ciz() {
    const [x, y, r] = merkez(), o = r / R, b = zemin.width / dp / ODAK_BOYU, kos = (ne) => c.drawImage(ne, -b / 2, -b / 2, b, b);
    c.setTransform(dp, 0, 0, dp, 0, 0); c.clearRect(0, 0, W, H);
    const isik = c.createRadialGradient(x, y, r * 0.6, x, y, Math.max(r * 1.02, Math.min(r * 1.42, y)));
    isik.addColorStop(0, "rgb(130 76 38 / 0.42)"); isik.addColorStop(1, "rgb(130 76 38 / 0)");
    c.fillStyle = isik; c.fillRect(0, 0, W, H);
    c.translate(x, y); c.scale(o, o); kos(zemin);
    // Yıl, 1 Ocak'tan başlayarak açılır.
    const ibre = v.bugun * s.gelis;
    c.save(); c.rotate(s.aci);
    if (s.gelis < 1) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R * 1.05, -Math.PI / 2, -Math.PI / 2 + TAM * Math.min(1, s.gelis * 1.02)); c.closePath(); c.clip(); }
    c.globalAlpha = 1 - 0.45 * s.odak; kos(cizgiler); c.globalAlpha = 1;
    const k = v.kampanyalar.find((e) => e.no === secili);
    if (k) { c.globalAlpha = s.odak; for (const d of v.gunler) if (d.sira >= k.bas && d.sira < k.bas + k.gun) cubuk(c, d, "rgb(236 134 48 / 0.9)", "#ffd38a", 12); c.shadowBlur = 0; yay(c, k, "#ffc56e"); c.globalAlpha = 1; }
    c.restore();
    c.font = `700 ${Math.max(11, R * 0.043)}px ${YAZI}`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = 5;
    for (let ay = 0; ay < 12; ay++) {
      const a = aciOf((Date.UTC(v.yil, ay, 15) - Date.UTC(v.yil, 0)) / GUN) + s.aci;
      c.strokeStyle = "rgb(22 13 7 / 0.8)"; c.fillStyle = "#f3e4cf"; c.strokeText(AYLAR[ay], Math.cos(a) * R * 0.862, Math.sin(a) * R * 0.862); c.fillText(AYLAR[ay], Math.cos(a) * R * 0.862, Math.sin(a) * R * 0.862);
    }
    if (v.ibre) { // bugünü gösteren ibre
      c.save(); c.shadowColor = "rgb(0 0 0 / 0.7)"; c.shadowBlur = 9 * dp; c.shadowOffsetX = 4 * dp; c.shadowOffsetY = 5 * dp; c.rotate(aciOf(ibre) + s.aci);
      const m = c.createLinearGradient(0, -4, 0, 4); [["#fff3dc", 0], ["#e3bd86", 0.48], ["#8c5f38", 0.52], ["#5b3a20", 1]].forEach(([renk, yer]) => m.addColorStop(yer, renk));
      c.fillStyle = m; c.beginPath(); c.moveTo(R * 0.353, -R * 0.0125); c.lineTo(R * 0.82, 0); c.lineTo(R * 0.353, R * 0.0125); c.closePath(); c.fill(); c.restore();
    }
    // Ad çizgileri yalnızca yıl görünümünde durur.
    c.setTransform(dp, 0, 0, dp, 0, 0); c.lineWidth = 1;
    for (const e of dugmeler) { c.globalAlpha = Math.max(0, 1 - s.odak * 3) * (s.gelis * v.bugun >= e.k.bas ? 1 : 0); c.strokeStyle = e.k.enIyi ? AMBER : acik(0.6); c.beginPath(); e.yol.forEach(([px, py], i) => c[i ? "lineTo" : "moveTo"](px, py)); c.stroke(); e.dugme.classList.toggle("kadran__etiket--var", s.gelis * v.bugun >= e.k.bas); }
    c.globalAlpha = 1;
    gobek.style.translate = `${x}px ${y}px`; gobek.style.opacity = String(1 - s.odak);
    gobek.style.fontSize = `${R * 0.0475}px`;
    sayac.textContent = sayi(Math.round(v.toplam * s.gelis));
  }

  // Adlar kadranın çevresine dizilir; aynı yanda üst üste binen aşağı kayar.
  function etiketle() {
    dugmeler = [];
    if (W < ETIKET_ENI) { etiketler.replaceChildren(); return; }
    const [x, y] = [W / 2 + 34, ortaY], yanlar = { sag: [], sol: [] };
    for (const k of v.kampanyalar) { const a = orta(k); yanlar[Math.cos(a) >= -0.12 ? "sag" : "sol"].push({ k, a, ey: Math.min(H - 40, Math.max(USTE + 24, y + Math.sin(a) * R * 1.09)) }); }
    const ARA = 60, sigan = Math.floor((H - 40 - USTE - 24) / ARA) + 1;
    for (const [yan, hepsi] of Object.entries(yanlar)) {
      const yon = yan === "sag" ? 1 : -1, l = hepsi.sort((p, q) => q.k.bas - p.k.bas).slice(0, sigan); // sığmayan eski kampanyalar yalnızca listede durur
      l.sort((p, q) => p.ey - q.ey);
      l.forEach((e, i) => { if (i) e.ey = Math.max(e.ey, l[i - 1].ey + ARA); });
      for (let i = l.length - 1, sinir = H - 40; i >= 0; i--, sinir -= ARA) l[i].ey = Math.min(l[i].ey, sinir);
      for (const e of l) {
        // Çok aşağı ya da yukarı kayan ad da kadranın dışında kalır.
        const dy = e.ey - y, kenar = Math.sqrt(Math.max(0, (R * 1.05) ** 2 - dy * dy)), kx = x + yon * Math.max(kenar + 8, Math.abs(Math.cos(e.a)) * R * 1.09);
        const dugme = el("button", { type: "button", class: `kadran__etiket kadran__etiket--${yan}${e.k.enIyi ? " kadran__etiket--iyi" : ""}`, onclick: () => sec(e.k.no) }, el("b", {}, e.k.suruyor ? "Sürüyor" : e.k.oran === null ? "—" : `%${sayi(e.k.oran, Number.isInteger(e.k.oran) ? 0 : 1)}`), el("span", {}, e.k.ad));
        dugme.style.insetBlockStart = `${e.ey}px`;
        dugme.style[yon > 0 ? "left" : "right"] = `${yon > 0 ? kx + 22 : W - kx + 22}px`;
        dugmeler.push({ k: e.k, dugme, yol: [[x + Math.cos(e.a) * R * 0.97, y + Math.sin(e.a) * R * 0.97], [kx, e.ey], [kx + yon * 14, e.ey]] });
      }
    }
    dugmeler.sort((a, b) => a.k.bas - b.k.bas); // sekme tuşu yılı sırayla gezer
    etiketler.replaceChildren(...dugmeler.map((e) => e.dugme));
  }

  function dongu(an) {
    kare = 0;
    if (!kok.isConnected) return;
    if (gecis) {
      gecis.bas ??= an;
      const t = Math.min(1, (an - gecis.bas) / gecis.ms), p = yumusak(t);
      for (const [ad, [a, b]] of Object.entries(gecis.yol)) s[ad] = a + (b - a) * p;
      if (t === 1) gecis = null;
    }
    ciz();
    if (gecis) iste();
  }
  const iste = () => { if (!kare) kare = requestAnimationFrame(dongu); };
  function git(hedef, ms) {
    if (azalt.matches) { Object.assign(s, hedef); gecis = null; } else gecis = { // ölçü gelmeden istenirse ilk ölçümde başlar
      ms, yol: Object.fromEntries(Object.entries({ gelis: 1, ...hedef }).map(([ad, b]) => [ad, [s[ad], b]])) };
    if (W && v) iste();
  }
  function kur() {
    if (!v || !W) return;
    dp = Math.min(2, devicePixelRatio || 1);
    tuval.width = W * dp; tuval.height = H * dp;
    const [ust, altta] = DAR.matches ? [0, 0] : [USTE, ALTA], boy = H - ust - altta;
    ortaY = ust + boy / 2;
    R = Math.max(90, Math.min(boy / 2 - (W >= ETIKET_ENI ? 34 : 14), W >= ETIKET_ENI ? W * 0.275 : W > 640 ? W * 0.33 : W / 2 - 8));
    katmanlar(); etiketle(); ciz();
  }
  new ResizeObserver(([g]) => { const w = Math.round(g.contentRect.width), h = Math.round(g.contentRect.height); if (w && h && (w !== W || h !== H)) { W = w; H = h; kur(); if (gecis) iste(); } }).observe(kok);
  document.fonts?.ready.then(() => { if (kok.isConnected && W && !gecis) ciz(); });

  /* --- Fare ve dokunma --- */
  const bul = (o) => {
    if (!v || !W) return null;
    const k = tuval.getBoundingClientRect(), [x, y, r] = merkez(), dx = o.clientX - k.left - x, dy = o.clientY - k.top - y, uzak = Math.hypot(dx, dy) / r;
    if (uzak < 0.37 || uzak > 0.95) return null;
    const gun = ((((Math.atan2(dy, dx) - s.aci + Math.PI / 2) % TAM) + TAM) % TAM) / TAM * gunSayisi();
    return { gun: v.gunler.find((d) => d.sira === Math.floor(gun)), kampanya: v.kampanyalar.findLast((e) => gun >= e.bas && gun < e.bas + e.gun), x: o.clientX - k.left, y: o.clientY - k.top };
  };
  tuval.addEventListener("pointermove", (o) => {
    const b = bul(o);
    tuval.style.cursor = b?.kampanya ? "pointer" : "";
    balon.hidden = !b?.gun;
    if (!b?.gun) return;
    balon.replaceChildren(el("b", {}, `${gunYaz.format(Date.UTC(v.yil, 0) + b.gun.sira * GUN)}, ${b.gun.sayi ? `${sayi(b.gun.sayi)} sipariş` : "sipariş yok"}`), ...(b.kampanya ? [el("span", {}, b.kampanya.ad)] : []));
    balon.style.translate = `${Math.max(0, Math.min(W - balon.offsetWidth, b.x - balon.offsetWidth / 2))}px ${Math.max(0, b.y - balon.offsetHeight - 14)}px`;
  });
  tuval.addEventListener("pointerleave", () => { balon.hidden = true; });
  tuval.addEventListener("click", (o) => { const k = bul(o)?.kampanya; if (k) { balon.hidden = true; sec(k.no); } });

  return {
    kok,
    // kampanyalar: [{ no, ad, baslangic: "2026-12-01", gun, oran, suruyor, enIyi }]. gunler: { "2026-12-01": 9 }. bugun, bu yıl değilse yılın sonu sayılır.
    veriYaz({ yil, gunler, kampanyalar, bugun, toplam, etiket }) {
      v = { yil, toplam }; // gunSayisi yılı kullanır
      const son = bugun.startsWith(String(yil)) ? sira(bugun) : gunSayisi() - 1;
      const l = kampanyalar.map((k) => ({ ...k, bas: sira(k.baslangic), kat: 0 })).sort((a, b) => a.bas - b.bas);
      l.forEach((k, i) => { const dolu = new Set(l.slice(0, i).filter((o) => o.bas + o.gun > k.bas).map((o) => o.kat)); while (dolu.has(k.kat)) k.kat++; k.kat = Math.min(k.kat, 2); });
      const g = Array.from({ length: son + 1 }, (_, i) => { const n = gunler[new Date(Date.UTC(yil, 0) + i * GUN).toISOString().slice(0, 10)] ?? 0; return { sira: i, sayi: n, kampanya: l.some((k) => i >= k.bas && i < k.bas + k.gun) }; });
      Object.assign(v, { kampanyalar: l, gunler: g.filter((d) => d.sayi), enCok: Math.max(1, ...g.map((d) => d.sayi)), bugun: son + 1, ibre: bugun.startsWith(String(yil)) });
      tuval.setAttribute("aria-label", etiket);
      kur();
    },
    ac: () => { s.gelis = 0; git({ gelis: 1 }, GELIS_MS); if (azalt.matches) s.gelis = 1; },
    odakla(no, hemen) {
      const k = v.kampanyalar.find((e) => e.no === no), acilar = k ? -orta(k) : no === null ? 0 : -aciOf(v.bugun); // gönderilmemiş kampanyada bugüne bakar
      if (no !== null) secili = k ? no : null; // yıla dönerken vurgu sönerek kalkar
      const yakin = s.aci + ((((acilar - s.aci) % TAM) + TAM * 1.5) % TAM) - Math.PI; // kısa yoldan döner
      if (hemen) { Object.assign(s, { odak: no === null ? 0 : 1, aci: yakin, gelis: 1 }); gecis = null; if (W) iste(); } else git({ odak: no === null ? 0 : 1, aci: yakin }, DONUS_MS);
    }
  };
}
