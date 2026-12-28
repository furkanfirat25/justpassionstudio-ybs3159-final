// Siparişler ekranının 3B haritası. Ekran açılınca dünya döner, kamera Türkiye'ye iner, çubuklar yükselir.
// Kütüphane yok: noktalar WebGL ile, geri kalanı 2B tuvalle çizilir. WebGL yoksa noktalar da tuvale çizilir.
import { el } from "../ortak.js";
import { ATOLYE, SEHIRLER, TURKIYE, IC_DENIZ, KITALAR } from "./dunya.js";

const GIRIS_MS = 4600, DERECE = Math.PI / 180, YAZI = '"Plus Jakarta Sans", sans-serif';
// Tuval CSS değişkeni okuyamaz. tokens.css içindeki amber (244 174 82), ivory (254 243 226) ve ink tonlarıdır.
const AMBER = "#F4AE52", ACIK = "#FEF3E2", KOYU = "#2A1A0E";
// crm.css içindeki Siparişler kırılımlarıyla aynıdır: telefonda harita ayrı satırda, orta genişlikte sol yazının sağında durur.
const DAR = matchMedia("(max-width: 759px)"), ORTA = matchMedia("(min-width: 760px) and (max-width: 1239px)");
const acik = (a) => `rgb(254 243 226 / ${a})`;

/* --- Üç boyut --------------------------------------------------------------- */
const kure = ([boylam, enlem], r = 1) => [Math.cos(enlem * DERECE) * Math.cos(boylam * DERECE) * r, Math.cos(enlem * DERECE) * Math.sin(boylam * DERECE) * r, Math.sin(enlem * DERECE) * r];
const ekle = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const nokta = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const carp = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const birim = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
const ara = (a, b, k) => a + (b - a) * k;
const yumusak = (x, a = 0, b = 1) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * t * (t * (t * 6 - 15) + 10); };

function icinde(x, y, sekil) {
  let c = false;
  for (let i = 0, j = sekil.length - 1; i < sekil.length; j = i++) {
    const [ax, ay] = sekil[i], [bx, by] = sekil[j];
    if ((ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) c = !c;
  }
  return c;
}

// Nokta kümeleri bir kez hesaplanır, ekran yeniden açılınca hazırdır.
let kumeler = null;
function kumeleriHazirla() {
  if (kumeler) return kumeler;
  const turkiye = [], deniz = [], dunya = [], trIci = (x, y) => TURKIYE.some((s) => icinde(x, y, s));
  for (let enlem = 35.8, sira = 0; enlem < 42.2; enlem += 0.105, sira++) for (let boylam = 25.9 + (sira % 2) * 0.0675; boylam < 45; boylam += 0.135) {
    if (trIci(boylam, enlem) && Math.hypot(boylam - 43, (enlem - 38.6) * 1.4) > 0.45) turkiye.push(kure([boylam, enlem])); // Van Gölü boş kalır
  }
  for (let enlem = 33; enlem < 54; enlem += 0.5) for (let boylam = 16; boylam < 60; boylam += 0.65) if (!trIci(boylam, enlem)) deniz.push(kure([boylam, enlem]));
  for (let enlem = -84, sira = 0; enlem < 84; enlem += 1.45, sira++) {
    const adim = 1.45 / Math.cos(enlem * DERECE);
    for (let boylam = -180 + (sira % 2 ? adim / 2 : 0); boylam < 180; boylam += adim) {
      if ((enlem < -71 || KITALAR.some((s) => icinde(boylam, enlem, s))) && !IC_DENIZ.some((s) => icinde(boylam, enlem, s))) dunya.push(kure([boylam, enlem]));
    }
  }
  return (kumeler = { turkiye, deniz, dunya, kiyi: TURKIYE.map((s) => s.map((p) => [kure(p), p[0]])) });
}
const YILDIZLAR = Array.from({ length: 110 }, (_, i) => [(i * 0.61803) % 1, (i * 0.75488 + 0.3) % 1, 0.4 + ((i * 0.37) % 1)]);

/* --- Noktalar (WebGL) ------------------------------------------------------- */
// tur 0: yakın harita, uzaktaki nokta küçülür ve solar. tur 1: dünya, ışık alan yüz parlar.
const KOSE = `attribute vec3 v; uniform vec3 c, x, y, z, l; uniform vec4 e; uniform vec2 b; uniform float dp, boy, sol, tur; varying float a;
void main() {
  vec3 d = v - c; float q = dot(d, z);
  if (q < .01 || dot(v, c - v) <= 0.) { gl_Position = vec4(9., 9., 9., 1.); gl_PointSize = 0.; a = 0.; return; }
  vec2 p = vec2(e.x + e.z * dot(d, x) / q, e.y - e.z * dot(d, y) / q);
  gl_Position = vec4(p.x / b.x * 2. - 1., 1. - p.y / b.y * 2., 0., 1.);
  gl_PointSize = (tur > .5 ? boy : boy * .17 / q) * dp + 1.;
  a = sol * (tur > .5 ? .16 + .84 * clamp(dot(v, l), 0., 1.) : max(e.w, min(1., (.62 - q) / .36)));
}`;
const BOYA = `precision mediump float; uniform vec4 r; varying float a;
void main() { float k = smoothstep(1., .55, length(gl_PointCoord - .5) * 2.) * a * r.a; gl_FragColor = vec4(r.rgb * k, k); }`;

// Kurulum pahalıdır; bir kez yapılır, ekrana her girişte yeniden kullanılır.
let hazirCizici = null;
const noktaCizici = () => (hazirCizici?.calisir() ? hazirCizici : (hazirCizici = ciziciKur()));
function ciziciKur() {
  const tuval = document.createElement("canvas"), g = tuval.getContext("webgl", { premultipliedAlpha: true, antialias: false });
  if (!g) return null;
  const program = g.createProgram();
  for (const [tur, kod] of [[g.VERTEX_SHADER, KOSE], [g.FRAGMENT_SHADER, BOYA]]) {
    const s = g.createShader(tur);
    g.shaderSource(s, kod);
    g.compileShader(s);
    g.attachShader(program, s);
  }
  g.linkProgram(program);
  if (!g.getProgramParameter(program, g.LINK_STATUS)) return null;
  g.useProgram(program);
  g.enable(g.BLEND);
  g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  const yerler = {}, u = (ad) => (yerler[ad] ??= g.getUniformLocation(program, ad)), bellek = new Map(), v = g.getAttribLocation(program, "v");
  g.enableVertexAttribArray(v);
  let kamera;
  return {
    tuval,
    calisir: () => !g.isContextLost(),
    basla(k, { en, boy, yogunluk }) {
      kamera = k;
      const w = Math.round(en * yogunluk), h = Math.round(boy * yogunluk);
      if (tuval.width !== w || tuval.height !== h) { tuval.width = w; tuval.height = h; }
      g.viewport(0, 0, w, h);
      g.clearColor(0, 0, 0, 0);
      g.clear(g.COLOR_BUFFER_BIT);
      for (const [ad, deger] of Object.entries({ c: k.yer, x: k.x, y: k.y, z: k.z, l: k.isik })) g.uniform3fv(u(ad), deger);
      g.uniform2f(u("b"), en, boy);
      g.uniform1f(u("dp"), yogunluk);
    },
    ciz(kume, { renk, boy, solukluk, dunya = false, enAz = 0 }) {
      if (!bellek.has(kume)) {
        bellek.set(kume, g.createBuffer());
        g.bindBuffer(g.ARRAY_BUFFER, bellek.get(kume));
        g.bufferData(g.ARRAY_BUFFER, new Float32Array(kume.flat()), g.STATIC_DRAW);
      }
      g.bindBuffer(g.ARRAY_BUFFER, bellek.get(kume));
      g.vertexAttribPointer(v, 3, g.FLOAT, false, 0, 0);
      g.uniform4f(u("e"), kamera.ox, kamera.oy, kamera.odak, enAz);
      g.uniform4fv(u("r"), renk);
      g.uniform1f(u("boy"), boy);
      g.uniform1f(u("sol"), solukluk);
      g.uniform1f(u("tur"), dunya ? 1 : 0);
      g.drawArrays(g.POINTS, 0, kume.length);
    }
  };
}

/* --- Harita ----------------------------------------------------------------- */
// acilis: false ise dünya turu atlanır. sehreBas(ad): çubuğa basılınca. ucus(true/false): kamera inerken yan yazılar gizlenir.
export function siparisHaritasi({ etiket, sehreBas, ucus, acilis = true }) {
  const tuval = el("canvas", { class: "sip-harita", role: "img", "aria-label": etiket }), c = tuval.getContext("2d");
  const { turkiye, deniz, dunya, kiyi } = kumeleriHazirla();
  const gl = noktaCizici(), azalt = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let en = 0, boy = 0, yogunluk = 1, gorunur = true, cerceve = 0, onceki = 0;
  let giris = azalt || !acilis ? 1 : 0, buyume = azalt ? 1 : 0, duruyor = azalt, saat = 0, yon = 0, sabitYon = 0, surukleme = null, ustunde = null, ucuyor = null;
  let veri = { cubuklar: [], yolda: [], secili: "" }, yerler = [];
  const yukseklik = {};

  // giris 0: uzaydan bütün dünya. giris 1: eğik bakışla Türkiye.
  function kamera() {
    const dar = DAR.matches, orta = ORTA.matches, ust = dar ? 0 : 64, donus = yumusak(giris, 0, 0.62), inis = yumusak(giris, 0.2, 1), yatma = yumusak(inis, 0.5, 1);
    const hedef = kure([ara(-62, dar ? 29.3 : 29.35, donus), ara(16, 39.75, donus)]), dogu = birim(carp([0, 0, 1], hedef)), kuzey = carp(hedef, dogu);
    const aci = (14 + yon) * yatma * DERECE, ileri = ekle(kuzey.map((x) => x * Math.cos(aci)), dogu, Math.sin(aci)), egim = ara(89, dar ? 36 : 32, yatma) * DERECE;
    const odak = dar ? en * 1.75 : orta ? en : Math.min(en * 0.86, 1040), yaricap = Math.min((boy - ust) * 0.37, en * 0.4);
    const uzaklik = Math.exp(ara(Math.log(Math.hypot(odak / yaricap, 1) - 1), Math.log(dar ? 0.19 : 0.2), inis));
    const yer = ekle(ekle(hedef, hedef, uzaklik * Math.sin(egim)), ileri, -uzaklik * Math.cos(egim));
    const z = birim(ekle(hedef, yer, -1)), x = birim(carp(z, hedef)), y = carp(x, z), ox = en * (dar ? 0.5 : orta ? ara(0.5, 0.58, inis) : 0.46), oy = ust + (boy - ust) * ara(0.48, 0.66, yatma);
    return {
      yer, x, y, z, ox, oy, odak, inis, isik: birim(ekle(ekle(x.map((n) => n * -0.6), y, 0.55), z, -0.6)),
      ekranda(v) { const d = ekle(v, yer, -1), q = nokta(d, z); return q < 0.01 ? null : [ox + (odak * nokta(d, x)) / q, oy - (odak * nokta(d, y)) / q, q]; },
      onde: (v) => nokta(v, ekle(yer, v, -1)) > 0
    };
  }

  function yol(noktalar) {
    c.beginPath();
    noktalar.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  }

  function yildizlar(uzak) {
    c.fillStyle = ACIK;
    for (const [x, y, b] of YILDIZLAR) { c.globalAlpha = uzak * 0.5 * b; c.fillRect(x * en, y * boy, b * 1.6, b * 1.6); }
    c.globalAlpha = 1;
  }

  // Dünyanın kenarı: arkasında amber ışık, üstünde ince çizgi, içinde koyu yüzey.
  function ufuk(k, uzak) {
    const uzaklik = Math.hypot(...k.yer), yon1 = birim(k.yer), merkez = yon1.map((n) => n / uzaklik), r = Math.sqrt(1 - 1 / uzaklik ** 2), a = birim(carp(yon1, [0, 0, 1])), b = carp(yon1, a);
    let kenar = [], tam = true;
    for (let i = 0; i <= 720; i++) {
      const w = (i / 360) * Math.PI, p = k.ekranda(ekle(ekle(merkez, a, r * Math.cos(w)), b, r * Math.sin(w)));
      if (p) kenar.push(p); else tam = false;
    }
    if (!tam) kenar = kenar.filter((p) => p[1] > -boy && p[1] < boy * 2).sort((p, q) => p[0] - q[0]);
    const gorunen = kenar.filter((p) => p[0] >= -en * 0.2 && p[0] <= en * 1.2);
    if (gorunen.length < 3) return;
    // Kenardan üç nokta, ışığın dairesini verir.
    const sol = gorunen.reduce((p, q) => (q[0] < p[0] ? q : p)), sag = gorunen.reduce((p, q) => (q[0] > p[0] ? q : p)), tepe = gorunen.reduce((p, q) => (q[1] < p[1] ? q : p));
    const alan = 2 * (sol[0] * (tepe[1] - sag[1]) + tepe[0] * (sag[1] - sol[1]) + sag[0] * (sol[1] - tepe[1]));
    if (Math.abs(alan) > 1) {
      const kare = (p) => p[0] ** 2 + p[1] ** 2;
      const mx = (kare(sol) * (tepe[1] - sag[1]) + kare(tepe) * (sag[1] - sol[1]) + kare(sag) * (sol[1] - tepe[1])) / alan;
      const my = (kare(sol) * (sag[0] - tepe[0]) + kare(tepe) * (sol[0] - sag[0]) + kare(sag) * (tepe[0] - sol[0])) / alan;
      const ic = Math.max(1, Math.hypot(sol[0] - mx, sol[1] - my) - 2), isik = c.createRadialGradient(mx, my, ic, mx, my, ic + 64 - uzak * 24);
      for (let n = 0; n <= 8; n++) isik.addColorStop(n / 8, `rgb(244 174 82 / ${(0.46 * (1 - n / 8) ** 2.2).toFixed(3)})`);
      c.fillStyle = isik;
      c.beginPath();
      c.rect(0, 0, en, boy);
      c.moveTo(mx + ic, my);
      c.arc(mx, my, ic, 0, 7, true);
      c.fill("evenodd");
    }
    yol(kenar);
    c.strokeStyle = acik(0.75);
    c.lineWidth = 2;
    c.stroke();
    if (!tam) { c.lineTo(en + 50, boy + 50); c.lineTo(-50, boy + 50); }
    c.closePath();
    const yuzey = c.createLinearGradient(0, tepe[1], 0, boy);
    for (const [d, renk] of [[0, "#3b2819"], [0.35, "#23150b"], [1, "#1c1008"]]) yuzey.addColorStop(d, renk);
    c.fillStyle = yuzey;
    c.fill();
    if (!(uzak > 0 && tam)) return;
    const yari = (sag[0] - sol[0]) / 2, x = (sol[0] + sag[0]) / 2, y = tepe[1] + yari, top = c.createRadialGradient(x - yari * 0.42, y - yari * 0.42, yari * 0.05, x - yari * 0.2, y - yari * 0.2, yari * 1.3);
    for (const [d, renk] of [[0, "#6b4526"], [0.45, "#3a2514"], [1, "#120903"]]) top.addColorStop(d, renk);
    c.globalAlpha = uzak;
    c.fillStyle = top;
    c.fill();
    c.globalAlpha = 1;
  }

  function noktalar(k, liste) {
    if (gl?.calisir()) {
      gl.basla(k, { en, boy, yogunluk });
      for (const n of liste) gl.ciz(n.kume, n);
      c.drawImage(gl.tuval, 0, 0, en, boy);
      return;
    }
    for (const n of liste) {
      if (n.renk[3] < 1) continue; // deniz noktaları süstür, WebGL yoksa çizilmez
      c.fillStyle = `rgb(${n.renk.slice(0, 3).map((x) => Math.round(x * 255)).join(" ")})`;
      for (const v of n.kume) {
        const p = k.onde(v) && k.ekranda(v);
        if (!p) continue;
        const b = n.dunya ? n.boy * 0.85 : (n.boy * 0.17) / p[2];
        c.globalAlpha = n.solukluk * (n.dunya ? 0.16 + 0.84 * Math.max(0, nokta(v, k.isik)) : Math.max(n.enAz, Math.min(1, (0.62 - p[2]) / 0.36)));
        c.fillRect(p[0] - b / 2, p[1] - b / 2, b, b);
      }
    }
    c.globalAlpha = 1;
  }

  // Uzaktan Türkiye amber parlar, yaklaşınca yerini nokta haritaya bırakır.
  function turkiyeIsigi(k, guc) {
    c.save();
    c.globalAlpha = guc;
    c.fillStyle = c.shadowColor = AMBER;
    c.shadowBlur = 26;
    for (const s of kiyi) {
      const p = k.onde(s[0][0]) ? s.map(([v]) => k.ekranda(v)).filter(Boolean) : [];
      if (p.length > 2) { yol(p); c.closePath(); c.fill(); }
    }
    c.restore();
  }

  function kiyiCizgisi(k, guc) {
    c.globalAlpha = guc;
    c.beginPath();
    for (const s of kiyi) s.forEach(([v, boylam], i) => {
      const [w, sonraki] = s[(i + 1) % s.length], p = k.ekranda(v), q = k.ekranda(w);
      if (p && q && boylam < 41 && sonraki < 41) { c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); }
    });
    c.strokeStyle = acik(0.5);
    c.lineWidth = 1.1;
    c.stroke();
    c.globalAlpha = 1;
  }

  // Yoldaki kargo: atölyeden şehre giden kavis ve üstünde ilerleyen nokta.
  function kargolar(k) {
    veri.yolda.forEach((ad, sira) => {
      if (veri.secili && veri.secili !== ad) return;
      const [bx, by] = SEHIRLER[ad], dx = bx - ATOLYE[0], dy = by - ATOLYE[1];
      const kavis = (o) => k.ekranda(kure([ATOLYE[0] + dx * o, ATOLYE[1] + dy * o], 1 + Math.sin(o * Math.PI) * 0.0032 * Math.hypot(dx, dy)));
      yol(Array.from({ length: 31 }, (_, i) => kavis((i / 30) * buyume)).filter(Boolean));
      c.strokeStyle = acik(0.6);
      c.lineWidth = 1.3;
      c.stroke();
      const p = kavis(duruyor ? 0.6 : (saat / 2600 + sira * 0.31) % 1);
      if (!p) return;
      c.save();
      c.fillStyle = c.shadowColor = ACIK;
      c.shadowBlur = 10;
      c.beginPath();
      c.arc(p[0], p[1], 2.6, 0, 7);
      c.fill();
      c.restore();
    });
  }

  function cubuklar(k, dt) {
    const enCok = Math.max(1, ...veri.cubuklar.map((x) => x.deger));
    yerler = [];
    const sirali = veri.cubuklar.map((x) => {
      const hedef = (0.026 * x.deger) / enCok, simdi = yukseklik[x.ad] ?? 0;
      yukseklik[x.ad] = simdi + (hedef - simdi) * (duruyor ? 1 : Math.min(1, dt / 260));
      return { ...x, yer: SEHIRLER[x.ad], h: yukseklik[x.ad] * (1 - (1 - buyume) ** 3) };
    }).map((x) => ({ ...x, uzak: k.ekranda(kure(x.yer))?.[2] ?? 0 })).sort((a, b) => b.uzak - a.uzak);
    for (const x of sirali) {
      const g = 0.075, kose = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x.yer[0] + (i * g) / Math.cos(x.yer[1] * DERECE), x.yer[1] + j * g]);
      const alt = kose.map((p) => k.ekranda(kure(p))), ust = kose.map((p) => k.ekranda(kure(p, 1 + x.h)));
      if ([...alt, ...ust].some((p) => !p)) continue;
      const secili = veri.secili === x.ad, parlak = secili || ustunde === x.ad;
      c.globalAlpha = veri.secili && !secili ? 0.3 : 1;
      const yuz = (p, boya) => { yol(p); c.closePath(); c.fillStyle = boya; c.fill(); };
      const yanlar = [0, 1, 2, 3].map((i) => { const j = (i + 1) % 4; return { i, p: [alt[i], alt[j], ust[j], ust[i]], uzak: alt[i][2] + alt[j][2] }; }).sort((a, b) => b.uzak - a.uzak).slice(2);
      for (const { i, p } of yanlar) {
        const on = i % 2 === 0, boya = c.createLinearGradient(0, ust[0][1], 0, alt[0][1]);
        boya.addColorStop(0, parlak ? (on ? "#ffd08a" : "#e39a3c") : on ? AMBER : "#c47a26");
        boya.addColorStop(1, on ? "#b9691c" : "#7d410d");
        yuz(p, boya);
      }
      yuz(ust, parlak ? "#fff3dc" : "#ffd597");
      c.globalAlpha = 1;
      const orta = (l) => l.reduce((t, p) => [t[0] + p[0] / 4, t[1] + p[1] / 4], [0, 0]);
      yerler.push({ x, tepe: orta(ust), dip: orta(alt) });
    }
  }

  function atolye(k) {
    const p = k.ekranda(kure(ATOLYE)), dalga = duruyor ? 0.5 : (saat / 2200) % 1;
    c.globalAlpha = buyume;
    c.strokeStyle = acik(0.7 * (1 - dalga));
    c.lineWidth = 1.5;
    c.beginPath();
    c.ellipse(p[0], p[1], 6 + dalga * 20, (6 + dalga * 20) * 0.6, 0, 0, 7);
    c.stroke();
    c.fillStyle = ACIK;
    c.beginPath();
    c.arc(p[0], p[1], 4.5, 0, 7);
    c.fill();
    c.globalAlpha = 1;
    return p;
  }

  // Adlar çubuğun üstüne, yer yoksa yanına yazılır. Hiç yer bulamayan küçük şehir yalnızca listede okunur.
  function adlar(atolyeYeri) {
    const dolu = [], bos = ([x, y, w, h]) => x >= 4 && x + w <= en - 4 && y >= 0 && !dolu.some((d) => x < d[0] + d[2] && x + w > d[0] && y < d[1] + d[3] && y + h > d[1]);
    const kutu = (d, zemin, yazi, metin, kalin) => {
      dolu.push(d);
      c.fillStyle = zemin;
      c.beginPath();
      c.roundRect(...d, 7);
      c.fill();
      if (zemin !== ACIK) { c.strokeStyle = acik(0.22); c.lineWidth = 1; c.stroke(); }
      c.font = `${kalin} 13px ${YAZI}`;
      c.fillStyle = yazi;
      c.fillText(metin, d[0] + d[2] / 2, d[1] + 17);
    };
    c.textAlign = "center";
    c.globalAlpha = buyume;
    const [ax, ay] = atolyeYeri, dar = DAR.matches, x = ax - (dar ? 48 : 62), y = ay - (dar ? 66 : 74);
    c.strokeStyle = acik(0.7);
    c.lineWidth = 1;
    yol([[ax, ay], [x + 8, y + 12]]);
    c.stroke();
    kutu([x - 31, y - 13, 62, 25], ACIK, KOYU, "Atölye", 700);
    // Çubukların gövdesi de doludur; ad başka şehrin çubuğunu örtmez.
    for (const { tepe, dip } of yerler) dolu.push([tepe[0] - 9, tepe[1] - 4, 18, Math.max(8, dip[1] - tepe[1] + 6)]);
    for (const { x: s, tepe: [tx, ty], dip } of [...yerler].sort((a, b) => b.x.deger - a.x.deger)) {
      if (veri.secili && veri.secili !== s.ad && ustunde !== s.ad) continue;
      const metin = `${s.ad}  ${s.yazi}`;
      c.font = `600 13px ${YAZI}`;
      const w = c.measureText(metin).width + 18;
      const yer = [[tx - w / 2, ty - 35], [tx + 13, ty - 6], [tx - w - 13, ty - 6], [tx - w / 2, dip[1] + 10]].map(([sol, ust]) => [sol, ust, w, 25]).find(bos);
      if (!yer) continue;
      kutu(yer, "rgb(28 16 8 / 0.86)", ACIK, metin, 600);
    }
    c.globalAlpha = 1;
  }

  function ciz(an) {
    const gecen = Math.min(120, an - onceki), dt = Math.min(50, gecen);
    onceki = an;
    if (giris < 1) giris = Math.min(1, giris + gecen / GIRIS_MS);
    else if (!duruyor) { saat += dt; if (!surukleme) yon = sabitYon + Math.sin(saat / 5200) * 7; }
    if (giris > 0.9) buyume = Math.min(1, buyume + dt / 1300);
    if (ucuyor !== giris < 0.8) ucus((ucuyor = giris < 0.8));

    const k = kamera(), uzak = 1 - yumusak(k.inis, 0.35, 0.8), yakin = yumusak(k.inis, 0.45, 0.85), dunyaGucu = 1 - yumusak(k.inis, 0.55, 0.88), isik = (1 - yumusak(k.inis, 0.42, 0.88)) * yumusak(giris, 0.22, 0.42);
    c.clearRect(0, 0, en, boy);
    if (uzak > 0) yildizlar(uzak);
    ufuk(k, uzak);
    if (dunyaGucu > 0) noktalar(k, [{ kume: dunya, renk: [0.996, 0.953, 0.886, 1], boy: 2 * Math.min(2.3, 1.05 + k.inis * 2.4), solukluk: dunyaGucu, dunya: true }]);
    if (isik > 0) turkiyeIsigi(k, isik);
    if (yakin > 0) {
      const enAz = 0.16 + 0.4 * (1 - yumusak(k.inis, 0.7, 1));
      noktalar(k, [{ kume: deniz, renk: [0.996, 0.953, 0.886, 0.17], boy: 1.7, solukluk: yakin, enAz }, { kume: turkiye, renk: [0.796, 0.722, 0.635, 1], boy: Math.min(2.9, en / 420) * 1.1, solukluk: yakin, enAz }]);
      kiyiCizgisi(k, yakin);
    }
    if (buyume <= 0) return;
    kargolar(k);
    cubuklar(k, dt);
    adlar(atolye(k));
  }

  /* --- Döngü: yalnızca harita ekrandayken çalışır; ekran kapanınca kendini temizler --- */
  function dongu(an) {
    if (!tuval.isConnected) { olcer.disconnect(); gozcu.disconnect(); cerceve = 0; return; }
    cerceve = requestAnimationFrame(dongu);
    if (gorunur && en && boy) ciz(an); else onceki = an;
  }
  const olcer = new ResizeObserver(() => {
    const r = tuval.getBoundingClientRect();
    if (!r.width || !r.height) return;
    yogunluk = Math.min(2, devicePixelRatio || 1);
    en = r.width;
    boy = r.height;
    tuval.width = Math.round(en * yogunluk);
    tuval.height = Math.round(boy * yogunluk);
    c.setTransform(yogunluk, 0, 0, yogunluk, 0, 0);
    if (!cerceve) { onceki = performance.now(); cerceve = requestAnimationFrame(dongu); } else if (gorunur) ciz(onceki); // boyutlanan tuval silinir, boş kare görünmesin
  });
  olcer.observe(tuval);
  // Telefonda harita ilk ekranın altındadır; açılış, haritaya gelinince oynar.
  const gozcu = new IntersectionObserver(([g]) => { gorunur = g.intersectionRatio >= (giris < 1 ? 0.35 : 0.02); }, { threshold: [0, 0.02, 0.35, 0.6] });
  gozcu.observe(tuval);

  const bitir = () => { if (giris < 1) giris = 1; };
  const bul = (o) => {
    const r = tuval.getBoundingClientRect(), x = o.clientX - r.x, y = o.clientY - r.y;
    return [...yerler].reverse().find(({ tepe, dip }) => x > Math.min(tepe[0], dip[0]) - 13 && x < Math.max(tepe[0], dip[0]) + 13 && y > tepe[1] - 36 && y < dip[1] + 10)?.x.ad ?? null;
  };
  tuval.addEventListener("pointerdown", (o) => { bitir(); surukleme = { x: o.clientX, yon, yol: 0 }; tuval.setPointerCapture(o.pointerId); });
  tuval.addEventListener("pointermove", (o) => {
    if (surukleme) {
      const f = o.clientX - surukleme.x;
      surukleme.yol = Math.max(surukleme.yol, Math.abs(f));
      yon = Math.max(-40, Math.min(55, surukleme.yon - f * 0.12));
      return;
    }
    ustunde = bul(o);
    tuval.classList.toggle("sip-harita--basilir", !!ustunde);
  });
  tuval.addEventListener("pointerup", (o) => {
    if (!surukleme) return;
    const tik = surukleme.yol < 5;
    sabitYon = yon - (duruyor ? 0 : Math.sin(saat / 5200) * 7);
    surukleme = null;
    const ad = tik && bul(o);
    if (ad) sehreBas(ad);
  });
  tuval.addEventListener("pointercancel", () => { surukleme = null; });
  tuval.addEventListener("pointerleave", () => { ustunde = null; });

  return {
    kok: tuval,
    veriYaz: (yeni) => { veri = yeni; },
    duruyorMu: () => duruyor,
    durdur: () => { bitir(); duruyor = !duruyor; if (!duruyor) sabitYon = yon - Math.sin(saat / 5200) * 7; }
  };
}
