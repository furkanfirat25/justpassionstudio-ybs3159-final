// Analitik ekranının 3B müşteri haritası. Her blok bir grup, her boncuk bir müşteri, bloğun yüksekliği grubun getirdiği satış.
// Kütüphane yok, WebGL2 ile çizilir. x yakınlık (R), z sıklık (F), y yükseklik; 5 × 5 karenin her karesi 1 birimdir.
import { el, sayi } from "../ortak.js";

const PAY = 0.045, YUVARLAK = 0.05, TABAN = 0.12, KISALTMA = 200; // KISALTMA: bir birimin yazı katmanındaki piksel karşılığı
const BOS = 10; // on birinci kutu: henüz sipariş vermeyenlerin tepsisi
const TEPSI = { x: 5.42, z: 0, en: 0.92, derin: 2.3 };
// Blok renkleri ışık hesabında kullanıldığı için doğrusal uzaydadır; marka paletinin amber, ember ve ink tonlarıdır.
const RENK = { kaybetme: [0.36, 0.05, 0.012], sadik: [0.38, 0.14, 0.02], sampiyon: [0.62, 0.215, 0.022], risk: [0.19, 0.03, 0.012], ilgi: [0.24, 0.115, 0.045], potansiyel: [0.2, 0.082, 0.028], uykuda: [0.05, 0.029, 0.018], uyumak: [0.075, 0.043, 0.026], umut: [0.25, 0.1, 0.034], yeni: [0.32, 0.14, 0.05], bos: [0.045, 0.027, 0.016] };
const HAVADA = new Set(["sampiyon", "umut", "yeni", "ilgi"]); // adı bloğun üstünde duran gruplar; ötekilerin adı yüzeye yazılır

const kis = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ara = (a, b, t) => a + (b - a) * t, yumusak = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const topla = (a, b) => a.reduce((t, x, i) => t + x * b[i], 0), capraz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const birim = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
const zar = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/* --- Gölgelendirici --------------------------------------------------------- */
// Gölge ve köşe karartması kutuların denkleminden hesaplanır; ayrı bir gölge resmi çizilmez.
const ORTAK = `#version 300 es
precision highp float; precision highp int;
uniform vec4 kutu[11]; uniform float yuk[11]; uniform vec3 goz, sag, ust, ileri; uniform vec4 mercek; uniform vec3 isik;
vec4 ekran(vec3 p) { vec3 q = p - goz; float d = dot(q, ileri); return vec4((dot(q, sag) * mercek.x + mercek.y * d) * mercek.w, dot(q, ust) * mercek.x + mercek.z * d, (d * 60.4 - 48.) / 59.6, d); }
float golge(vec3 p, int kendi) {
  float g = 1.; vec3 m = 1. / isik;
  for (int i = 0; i < 11; i++) {
    if (i == kendi || yuk[i] < .01) continue;
    vec3 o = p - vec3(kutu[i].x, yuk[i] * .5, kutu[i].y), n = m * o, k = abs(m) * vec3(kutu[i].z, yuk[i] * .5, kutu[i].w), a = -n - k, b = -n + k;
    float g1 = max(max(a.x, a.y), a.z), c = min(min(b.x, b.y), b.z);
    if (c > 0.) g *= 1. - smoothstep(0., .03 + .16 * max(g1, 0.), c - max(g1, 0.));
  }
  return g;
}
`;
const YUZEY = {
  kose: `${ORTAK}
in vec3 n, s; uniform int no; uniform float egri; out vec3 yer, dik;
void main() {
  if (no < 0) { yer = vec3(n.x * 26. + 3., 0., n.y * 26. + 4.); dik = vec3(0, 1, 0); }
  else { vec4 k = kutu[no]; dik = n; yer = vec3(k.x + s.x * (k.z - egri) + n.x * egri, s.y < 0. ? -.02 : yuk[no] - egri + n.y * egri, k.y + s.z * (k.w - egri) + n.z * egri); }
  gl_Position = ekran(yer);
}`,
  boya: `${ORTAK}
in vec3 yer, dik; out vec4 renk; uniform int no, secili; uniform vec3 boya, zemin; uniform float vurgu, sonuk;
float rast(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  vec3 n = normalize(dik), bak = normalize(goz - yer), al = boya;
  float g = golge(yer + n * .002, no), ao = 1.;
  for (int i = 0; i < 11; i++) {
    if (i == no || yuk[i] < .01) continue;
    vec3 q = abs(yer + n * .17 - vec3(kutu[i].x, yuk[i] * .5, kutu[i].y)) - vec3(kutu[i].z, yuk[i] * .5, kutu[i].w);
    ao *= mix(.5, 1., clamp((length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.)) / .17, 0., 1.));
  }
  if (no >= 0) { ao *= mix(.45, 1., smoothstep(0., .34, yer.y + n.y * .4)); al *= .96 + .08 * rast(floor(yer.xz * 190.) + floor(yer.y * 190.)); }
  float d = max(dot(n, isik), 0.) * g, parlak = pow(max(dot(n, normalize(isik + bak)), 0.), 46.) * .13 * d;
  vec3 c = al * (d * vec3(2.5, 2.15, 1.75) + ao * (.34 + .22 * n.y) * vec3(.8, .85, 1.)) + parlak * vec3(1., .9, .75) + pow(1. - max(dot(n, bak), 0.), 4.) * .12 * al * ao;
  if (no >= 0) { float kenar = 1. - max(max(abs(n.x), abs(n.y)), abs(n.z)); c += vurgu * (al * .1 + kenar * vec3(1.6, .72, .16)); }
  if (secili >= 0 && no != secili) { vec4 k = kutu[secili]; vec2 q = max(abs(yer.xz - k.xy) - k.zw, 0.); c += vec3(.34, .13, .025) * exp(-length(q) * 4.2 - max(yer.y, 0.) * 1.5) * ao * .55; }
  float uzak = 0.;
  if (no < 0) { float r = length((yer.xz - vec2(3., 2.2)) * vec2(.88, 1.)); c += vec3(.05, .027, .011) * exp(-r * r * .07) * ao; uzak = smoothstep(3.2, 8.5, r); }
  c *= sonuk;
  c = pow(c * 1.05 / (1. + c * .22), vec3(1. / 2.2));
  renk = vec4(mix(c, zemin, uzak) + (rast(gl_FragCoord.xy) - .5) / 200., 1.);
}`
};
const BONCUK = {
  kose: `${ORTAK}
in vec3 n; in vec4 b; in float parlak; out vec3 dik, bak; out float g, p2;
void main() { vec3 p = b.xyz + n * b.w; dik = n; bak = goz - p; g = golge(b.xyz, -1); p2 = parlak; gl_Position = ekran(p); }`,
  boya: `#version 300 es
precision highp float; uniform vec3 isik; in vec3 dik, bak; in float g, p2; out vec4 renk;
void main() {
  vec3 n = normalize(dik), v = normalize(bak); float d = max(dot(n, isik), 0.) * g;
  vec3 c = vec3(.9, .74, .54) * (d * vec3(2.3, 2., 1.65) + (.3 + .3 * n.y) * vec3(.8, .85, 1.)) + pow(max(dot(n, normalize(isik + v)), 0.), 60.) * .7 * d;
  c *= p2; renk = vec4(pow(c * 1.05 / (1. + c * .3), vec3(1. / 2.2)), 1.);
}`
};
const LEKE = { // boncuğun yüzeye düşen gölgesi
  kose: `${ORTAK}
in vec2 u; in vec4 l; out vec2 k; out float a;
void main() { k = u; a = l.w; gl_Position = ekran(vec3(l.x + u.x * l.w * 0. + u.x * .062 - isik.x * .012 + .012, l.y + .004, l.z + u.y * .058)); }`,
  boya: `#version 300 es
precision highp float; in vec2 k; in float a; out vec4 renk; void main() { renk = vec4(0., 0., 0., a * .72 * smoothstep(1., .25, length(k))); }`
};

/* --- Örgüler ---------------------------------------------------------------- */
function kutuOrgusu(k = 5) {
  const v = [], d = [], en = 4 * (k + 1);
  for (let kat = -1; kat <= k; kat++) for (let q = 0; q < 4; q++) for (let j = 0; j <= k; j++) {
    const a = ((q + j / k) * Math.PI) / 2, f = (Math.max(kat, 0) / k) * (Math.PI / 2), orta = ((q + 0.5) * Math.PI) / 2;
    v.push(Math.cos(a) * Math.cos(f), Math.sin(f), Math.sin(a) * Math.cos(f), Math.sign(Math.cos(orta)), kat < 0 ? -1 : 1, Math.sign(Math.sin(orta)));
  }
  for (let r = 0; r <= k; r++) for (let i = 0; i < en; i++) { const a = r * en + i, b = r * en + ((i + 1) % en); d.push(a, b, a + en, b, b + en, a + en); }
  const son = (k + 1) * en, c = [0, 1, 2, 3].map((q) => son + q * (k + 1));
  d.push(c[0], c[1], c[2], c[0], c[2], c[3]);
  return { v: new Float32Array(v), d: new Uint16Array(d) };
}
function kureOrgusu(en = 14, boy = 9) {
  const v = [], d = [];
  for (let i = 0; i <= boy; i++) for (let j = 0; j <= en; j++) { const f = (i / boy) * Math.PI, a = (j / en) * Math.PI * 2; v.push(Math.sin(f) * Math.cos(a), Math.cos(f), Math.sin(f) * Math.sin(a)); }
  for (let i = 0; i < boy; i++) for (let j = 0; j < en; j++) { const a = i * (en + 1) + j, b = a + en + 1; d.push(a, a + 1, b, a + 1, b + 1, b); }
  return { v: new Float32Array(v), d: new Uint16Array(d) };
}

// Kurulum pahalıdır; ressam bir kez kurulur, ekrana her girişte aynı tuvalle yeniden kullanılır.
let hazirRessam = null;
function ressamAl(enCok) {
  if (hazirRessam && !hazirRessam.kayip() && hazirRessam.enCok >= enCok && !hazirRessam.kullanimda) return hazirRessam;
  hazirRessam?.birak();
  const tuval = el("canvas", { "aria-hidden": "true" });
  return (hazirRessam = ressam(tuval, enCok + 64)); // yeni müşteriler için pay bırakılır
}

function ressam(tuval, enCok) {
  const g = tuval.getContext("webgl2", { antialias: true, alpha: false });
  if (!g) return null;
  const kosut = g.getExtension("KHR_parallel_shader_compile"); // varsa derleme arkada sürer, sayfa beklemez
  const kur = ({ kose, boya }, yerler) => {
    const p = g.createProgram();
    for (const [tur, kod] of [[g.VERTEX_SHADER, kose], [g.FRAGMENT_SHADER, boya]]) { const s = g.createShader(tur); g.shaderSource(s, kod); g.compileShader(s); g.attachShader(p, s); }
    yerler.forEach((ad, i) => g.bindAttribLocation(p, i, ad));
    g.linkProgram(p);
    const bellek = {};
    return { p, u: (ad) => (bellek[ad] ??= g.getUniformLocation(p, ad)) };
  };
  const yuzey = kur(YUZEY, ["n", "s"]), boncuk = kur(BONCUK, ["n", "b", "parlak"]), leke = kur(LEKE, ["u", "l"]);
  let durum = "bekliyor"; // bekliyor, hazir, bozuk
  function hazirMi() {
    if (durum !== "bekliyor" || g.isContextLost()) return durum;
    const hepsi = [yuzey, boncuk, leke];
    if (kosut && !hepsi.every(({ p }) => g.getProgramParameter(p, kosut.COMPLETION_STATUS_KHR))) return durum;
    const bozuk = hepsi.find(({ p }) => !g.getProgramParameter(p, g.LINK_STATUS));
    if (bozuk && !g.isContextLost()) console.error("Müşteri haritası çizilemedi.", g.getProgramInfoLog(bozuk.p));
    return (durum = bozuk ? "bozuk" : "hazir");
  }
  const tampon = (veri, hedef = g.ARRAY_BUFFER, kullanim = g.STATIC_DRAW) => { const b = g.createBuffer(); g.bindBuffer(hedef, b); g.bufferData(hedef, veri, kullanim); return b; };
  const dizi = (kurulum) => { const a = g.createVertexArray(); g.bindVertexArray(a); kurulum(); g.bindVertexArray(null); return a; };
  const bag = (yer, boy, adim, kayma, bolen = 0) => { g.enableVertexAttribArray(yer); g.vertexAttribPointer(yer, boy, g.FLOAT, false, adim * 4, kayma * 4); g.vertexAttribDivisor(yer, bolen); };
  const kutu = kutuOrgusu(), kure = kureOrgusu();
  const vKutu = dizi(() => { tampon(kutu.v); bag(0, 3, 6, 0); bag(1, 3, 6, 3); tampon(kutu.d, g.ELEMENT_ARRAY_BUFFER); });
  const vZemin = dizi(() => { tampon(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0])); bag(0, 3, 3, 0); });
  let bBoncuk, bLeke;
  const vBoncuk = dizi(() => { tampon(kure.v); bag(0, 3, 3, 0); bBoncuk = tampon(enCok * 20, g.ARRAY_BUFFER, g.DYNAMIC_DRAW); bag(1, 4, 5, 0, 1); bag(2, 1, 5, 4, 1); tampon(kure.d, g.ELEMENT_ARRAY_BUFFER); });
  const vLeke = dizi(() => { tampon(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); bag(0, 2, 2, 0); bLeke = tampon(enCok * 16, g.ARRAY_BUFFER, g.DYNAMIC_DRAW); bag(1, 4, 4, 0, 1); });
  const isik = birim([-0.62, 0.86, -0.12]);
  g.enable(g.DEPTH_TEST);
  g.depthFunc(g.LEQUAL);

  return {
    tuval, enCok, hazirMi, kullanimda: false,
    kayip: () => g.isContextLost(),
    birak: () => g.getExtension("WEBGL_lose_context")?.loseContext(),
    ciz(s) {
      g.viewport(0, 0, tuval.width, tuval.height);
      g.clearColor(...s.zemin, 1);
      g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      const k = s.kamera;
      for (const pr of [yuzey, boncuk, leke]) {
        g.useProgram(pr.p);
        g.uniform4fv(pr.u("kutu"), s.kutular); g.uniform1fv(pr.u("yuk"), s.yukseklik);
        g.uniform3fv(pr.u("goz"), k.goz); g.uniform3fv(pr.u("sag"), k.sag); g.uniform3fv(pr.u("ust"), k.ust); g.uniform3fv(pr.u("ileri"), k.ileri);
        g.uniform4f(pr.u("mercek"), k.f, k.ox, k.oy, k.oran); g.uniform3fv(pr.u("isik"), isik);
      }
      g.useProgram(yuzey.p);
      g.uniform3fv(yuzey.u("zemin"), s.zemin); g.uniform1i(yuzey.u("secili"), s.secili);
      g.bindVertexArray(vKutu);
      for (let i = 0; i < 11; i++) {
        g.uniform1i(yuzey.u("no"), i); g.uniform3fv(yuzey.u("boya"), s.renkler[i]); g.uniform1f(yuzey.u("egri"), i === BOS ? 0.03 : YUVARLAK);
        g.uniform1f(yuzey.u("vurgu"), s.vurgu[i]); g.uniform1f(yuzey.u("sonuk"), s.sonuk[i]);
        g.drawElements(g.TRIANGLES, kutu.d.length, g.UNSIGNED_SHORT, 0);
      }
      g.uniform1i(yuzey.u("no"), -1); g.uniform3f(yuzey.u("boya"), 0.03, 0.017, 0.009); g.uniform1f(yuzey.u("vurgu"), 0); g.uniform1f(yuzey.u("sonuk"), 1);
      g.bindVertexArray(vZemin); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
      g.useProgram(leke.p); g.bindVertexArray(vLeke);
      g.bindBuffer(g.ARRAY_BUFFER, bLeke); g.bufferSubData(g.ARRAY_BUFFER, 0, s.lekeler);
      g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false);
      g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, s.adet);
      g.disable(g.BLEND); g.depthMask(true);
      g.useProgram(boncuk.p); g.bindVertexArray(vBoncuk);
      g.bindBuffer(g.ARRAY_BUFFER, bBoncuk); g.bufferSubData(g.ARRAY_BUFFER, 0, s.boncuklar);
      g.drawElementsInstanced(g.TRIANGLES, kure.d.length, g.UNSIGNED_SHORT, 0, s.adet);
      g.bindVertexArray(null);
    }
  };
}

/* --- Harita ----------------------------------------------------------------- */
// sec(id): gruba basılınca. kartEni(): sağda kartın kapladığı piksel; harita kalan yere sığar.
export function musteriKabartmasi({ veri, sec, kartEni, bozuldu }) {
  const azalt = matchMedia("(prefers-reduced-motion: reduce)");
  const kutular = [...veri.gruplar.map((g) => ({ id: g.id, ad: g.ad, x: g.r[0] - 1, z: g.f[0] - 1, en: g.r[1] - g.r[0] + 1, derin: g.f[1] - g.f[0] + 1 })), { id: "bos", ad: "Henüz almadı", ...TEPSI }];
  const r = ressamAl(veri.kayitlar.length);
  if (!r) { bozuldu(); return null; }
  const tuval = r.tuval, birakildi = new AbortController(), dinle = { signal: birakildi.signal }, yazilar = el("div", { class: "kabartma__yazilar", role: "group", "aria-label": "Müşteri grupları" }), kok = el("div", { class: "kabartma" }, tuval, yazilar);
  const enYuksek = veri.tutar ? 1.9 : 0.6; // kişi sayısında en büyük grup öndedir, alçak durur ki arkadakiler görünsün
  const degeri = (k) => k.tutar ?? k.sayi, enCok = Math.max(1, ...veri.kareler.flatMap(degeri)), bosSayisi = veri.kareler.map((_, i) => veri.kayitlar.filter((m) => m.yol[i] === "h").length);
  const sayisi = (kare, i) => (i === BOS ? bosSayisi[kare] : veri.kareler[kare].sayi[i]);

  /* --- Boncukların yeri --- */
  // Boncuk aralığı, en kalabalık ayda bile bütün bloklara sığacak en büyük değerdir. Yetmezse bir boncuk birkaç müşteriyi gösterir.
  const ikiSatir = (k) => k.en < 2 && !HAVADA.has(k.id); // dar blokta ad iki satıra bölünür
  const yaziPayi = (k) => (HAVADA.has(k.id) ? 0.05 : k.derin === 1 ? 0.36 : ikiSatir(k) ? 0.72 : 0.62);
  const sigar = (aralik, kat) => kutular.every((k, i) => { const satirda = Math.floor((k.en - 0.2) / aralik), n = Math.ceil(Math.max(...veri.kareler.map((_, j) => sayisi(j, i))) / kat); return Math.ceil(n / satirda) * aralik <= k.derin - 0.16 - yaziPayi(k); });
  let ARALIK = 0.093, temsil = 1;
  while (!sigar(ARALIK, temsil)) { if (ARALIK > 0.056) ARALIK -= 0.002; else { ARALIK = 0.093; temsil++; } }
  const CAP = ARALIK * 0.36;
  const boncuklar = veri.kayitlar.filter((_, i) => i % temsil === 0).map((m, i) => ({ yol: [...m.yol].map((h) => (h === "h" ? BOS : h === "-" ? -1 : Number(h))), a: null, b: null, bas: 0, sure: 1, zar: zar(i + 1) }));
  const yuvaYeri = (g, sira, n) => {
    const k = kutular[g], satirda = Math.floor((k.en - 0.2) / ARALIK), s = Math.floor(sira / satirda);
    return [k.x + k.en / 2 + ((sira % satirda) - (satirda - 1) / 2) * ARALIK, k.z + k.derin - 0.12 - (s + 0.5) * ARALIK];
  };
  function yuvala(kare) {
    const sira = Array(11).fill(0);
    return boncuklar.map((b) => { const g = b.yol[kare]; if (g < 0) return null; const [x, z] = yuvaYeri(g, sira[g]++); return { g, x, z }; });
  }

  /* --- Yazılar --- */
  const harfBoyu = (k) => Math.min(k.derin === 1 && k.en === 2 ? 0.17 : 0.185, (k.en - 0.2) / ((ikiSatir(k) ? Math.max(...k.ad.split(" ").map((s) => s.length)) : k.ad.length) * 0.575));
  const adlar = kutular.map((k, i) => {
    const n = el("b", {}), d = el("button", { type: "button", class: `kabartma__ad${HAVADA.has(k.id) ? " kabartma__ad--havada" : k.derin === 1 && k.en === 2 ? " kabartma__ad--yan" : ""} kabartma__ad--${k.id}`, onclick: () => sec(k.id) }, n, el("span", {}, ...(ikiSatir(k) ? k.ad.split(" ").flatMap((s, j) => (j ? [el("br"), s] : [s])) : [k.ad])));
    if (!HAVADA.has(k.id)) d.style.fontSize = `${harfBoyu(k) * KISALTMA}px`;
    yazilar.append(d);
    return { d, n, i, deger: -1 };
  });
  const [r1, r2, r3, r4] = veri.esikler.r, [f5, f4, f3] = veri.esikler.f;
  const eksen = (metin, x, z, baslik) => { const e = el("span", { class: baslik ? "kabartma__eksen kabartma__eksen--baslik" : "kabartma__eksen", "aria-hidden": "true" }, ...(Array.isArray(metin) ? [el("span", {}, metin[0]), el("span", { class: "kabartma__kisa" }, metin[1])] : [metin])); yazilar.append(e); return { e, x, z, baslik }; };
  const eksenler = [
    ...[[`${r4} günden eski`, `${r4}+`], `${r3 + 1}–${r4}`, `${r2 + 1}–${r3}`, `${r1 + 1}–${r2}`, [`Son ${r1} gün`, `Son ${r1}`]].map((m, i) => eksen(m, i + 0.5, -0.27)),
    ...["1 kez", "2 kez", f4 - 1 > f3 ? `${f3}–${f4 - 1} kez` : `${f3} kez`, f5 - 1 > f4 ? `${f4}–${f5 - 1} kez` : `${f4} kez`, `${f5}+ kez`].map((m, i) => eksen(m, -0.42, i + 0.5)),
    eksen(["R · Son siparişten bu yana", "R · Son siparişten bu yana (gün)"], 3.5, -0.78, true),
    eksen("F · Sipariş sayısı", -0.42, 5.62, true)
  ];

  /* --- Durum --- */
  const h = new Float32Array(11), hiz = new Float32Array(11), vurgu = new Float32Array(11), sonuk = new Float32Array(11).fill(1), kutuVeri = new Float32Array(kutular.flatMap((k) => [k.x + k.en / 2, k.z + k.derin / 2, k.en / 2 - PAY, k.derin / 2 - PAY]));
  const boncukVeri = new Float32Array(boncuklar.length * 5), lekeVeri = new Float32Array(boncuklar.length * 4), renkler = kutular.map((k) => RENK[k.id]);
  let W = 0, H = 0, dp = 1, kare = veri.kareler.length - 1, secili = -1, odak = -1, uzerinde = -1, acilis = -1, saat = 0, onceki = 0, istek = 0, gorunur = false, basladi = false, kapandi = false, zemin = [0.11, 0.066, 0.036], yavas = 0, olculen = 0;
  const imlec = { x: 0, y: 0, donus: 0, hedef: 0 };
  const SIRA = [6, 7, 8, 3, 4, 9, 0, 5, 1, 2, 10], gecikme = Array(11); // soldan önden arkaya; en yüksek blok en son
  SIRA.forEach((g, i) => { gecikme[g] = 0.25 + i * 0.13; });
  const hedefBoy = (i) => (i === BOS ? 0.035 : TABAN + (enYuksek * degeri(veri.kareler[kare])[i]) / enCok + (uzerinde === i && !azalt.matches ? 0.05 : 0));

  /* --- Kamera --- */
  // Bakılan nokta ekranda (ox, oy) yerine düşer. Genel görünüşte f, haritanın bütün köşeleri boş alana sığacak kadar büyüktür.
  let genel = null, simdi = null, gecis = null;
  const altAlta = () => W < 860, dar = () => W < 560; // crm.css içindeki kırılımlarla aynı: kart haritanın altına iner, adlar gizlenir
  const eksenle = (k) => { const y = [Math.sin(k.yon) * Math.cos(k.egim) * k.uzak, Math.sin(k.egim) * k.uzak, -Math.cos(k.yon) * Math.cos(k.egim) * k.uzak], goz = k.hedef.map((x, i) => x + y[i]), ileri = birim(y.map((x) => -x)), sag = birim(capraz([0, 1, 0], ileri)); return { goz, ileri, sag, ust: capraz(ileri, sag), f: k.f, ox: k.ox, oy: k.oy, oran: H / W }; };
  const kirp = (c, p) => { const q = p.map((x, i) => x - c.goz[i]), d = topla(q, c.ileri); return [(topla(q, c.sag) * c.f + c.ox * d) * c.oran, topla(q, c.ust) * c.f + c.oy * d, d]; };
  const yansit = (c, p) => { const [x, y, d] = kirp(c, p); return [(x / d * 0.5 + 0.5) * W, (0.5 - y / d * 0.5) * H]; };
  const alan = () => (altAlta() ? [dar() ? 46 : 66, dar() ? 40 : 52, W - 4, H - (dar() ? 6 : 14)] : [Math.max(0, (W - 1200) / 2) + 66, 88, W - kartEni() - 26, H - 74]); // soldan, üstten, sağa, alta
  function sigdir() {
    const k = { hedef: [2.85, 0.2, 2.35], yon: dar() ? -0.16 : -0.27, egim: dar() ? 0.8 : 0.63, uzak: 12.2, f: 1, ox: 0, oy: 0 }, c = eksenle(k), n = [];
    const son = veri.kareler.at(-1), boy = (i) => TABAN + (enYuksek * degeri(son)[i]) / enCok;
    kutular.forEach((b, i) => { for (const x of [b.x, b.x + b.en]) for (const z of [b.z, b.z + b.derin]) n.push([x, 0, z], [x, i === BOS ? 0 : boy(i) + (HAVADA.has(b.id) ? 0.35 : 0), z]); });
    n.push([-0.42, 0, 0.5], [0.5, 0, -0.62], [3, 0, -0.9]); // eksen yazıları alttaki düğmeye değmez
    const e = n.map((p) => { const [x, y, d] = kirp(c, p); return [x / d / c.oran, y / d]; }), xs = e.map((q) => q[0]), ys = e.map((q) => q[1]);
    const [x0, y0, x1, y1] = alan(), a = Math.min(...xs), b = Math.max(...xs), u = Math.min(...ys), v = Math.max(...ys);
    k.f = Math.min(((x1 - x0) * 2) / H / (b - a), ((y1 - y0) * 2) / H / (v - u));
    k.ox = (x0 + x1 - W) / H - (k.f * (a + b)) / 2;
    k.oy = (H - y0 - y1) / H - (k.f * (u + v)) / 2;
    genel = k;
  }
  function odakKamerasi(i) {
    const b = kutular[i], [x0, y0, x1, y1] = alan(), genis = Math.max(b.en, b.derin * 0.8);
    return { hedef: [b.x + b.en / 2, hedefBoy(i) * 0.8, b.z + b.derin / 2], yon: b.x > 2.9 ? -0.42 : 0.2, egim: 0.74, uzak: ara(7.4, 8.8, kis(genis - 1)), f: genel.f, ox: (x0 + x1 - W) / H, oy: (H - y0 - y1) / H + 0.04 };
  }
  const karistir = (a, b, t) => ({ hedef: a.hedef.map((x, i) => ara(x, b.hedef[i], t)), ...Object.fromEntries(["yon", "egim", "uzak", "f", "ox", "oy"].map((ad) => [ad, ara(a[ad], b[ad], t)])) });
  const kameraHedefi = () => (odak < 0 ? genel : odakKamerasi(odak));
  function kameraGit(sure = 1500) { gecis = azalt.matches || !simdi ? null : { bas: saat, sure: sure / 1000, a: simdi }; if (!gecis) simdi = kameraHedefi(); }

  /* --- Bir karenin hesabı --- */
  function yururt(b, t) { // boncuğun o andaki yeri: { x, y, z, boy, yerde }
    if (!b.a && !b.b) return null;
    const ham = (t - b.bas) / b.sure;
    if (!b.b) return ham >= 1 ? null : { ...b.a, y: h[b.a.g], boy: 1 - kis(ham), yerde: 1 };
    if (ham <= 0 && !b.a) return null;
    const yuzey = h[b.b.g];
    if (!b.a) { // yağar, küçük bir kez seker
      const u = kis(ham * 1.35), dus = u < 0.74 ? 1 - (u / 0.74) ** 2 : 0, sek = u >= 0.74 && u < 1 ? Math.sin(((u - 0.74) / 0.26) * Math.PI) * 0.045 : 0;
      return { x: b.b.x, z: b.b.z, y: yuzey + dus * 1.7 + sek, boy: kis(ham * 7), yerde: 1 - kis(dus * 3) };
    }
    const u = yumusak(kis(ham)), yol = Math.hypot(b.b.x - b.a.x, b.b.z - b.a.z), ayni = b.a.g === b.b.g, yay = ayni ? 0 : Math.sin(kis(ham) * Math.PI) * (0.45 + yol * 0.3);
    return { x: ara(b.a.x, b.b.x, u), z: ara(b.a.z, b.b.z, u), y: ayni ? yuzey : ara(h[b.a.g], yuzey, u) + yay, boy: 1, yerde: ayni ? 1 : 1 - kis(yay * 5) };
  }

  function hesapla(dt) {
    const t = saat - acilis, durgun = azalt.matches;
    for (let i = 0; i < 11; i++) {
      const hedef = t < gecikme[i] && !durgun ? -0.03 : hedefBoy(i);
      if (durgun) h[i] = hedef; else { hiz[i] += ((hedef - h[i]) * 34 - hiz[i] * 9.5) * dt; h[i] += hiz[i] * dt; }
      const v = i === secili ? 1 : i === uzerinde ? 0.45 : 0, s = odak >= 0 && i !== odak ? 0.42 : 1, k = durgun ? 1 : 1 - Math.exp(-dt * 6);
      vurgu[i] += (v - vurgu[i]) * k; sonuk[i] += (s - sonuk[i]) * k;
    }
    const dalga = (saat * 0.9) % 9 - 1.5; // durgun haritada soldan sağa hafif bir dalga geçer
    boncuklar.forEach((b, i) => {
      const p = yururt(b, saat), o = i * 5, l = i * 4;
      if (!p) { boncukVeri.fill(0, o, o + 5); lekeVeri.fill(0, l, l + 4); boncukVeri[o + 1] = lekeVeri[l + 1] = -9; return; }
      const g = (b.b ?? b.a).g, kabar = durgun ? 0 : Math.exp(-(((p.x + p.z * 0.35 - dalga) / 0.42) ** 2)) * 0.032 * p.yerde;
      boncukVeri[o] = p.x; boncukVeri[o + 1] = p.y + CAP * 0.86 + kabar; boncukVeri[o + 2] = p.z; boncukVeri[o + 3] = CAP * p.boy; boncukVeri[o + 4] = sonuk[g] * (g === BOS ? 0.72 : 1);
      lekeVeri[l] = p.x; lekeVeri[l + 1] = p.y; lekeVeri[l + 2] = p.z; lekeVeri[l + 3] = p.boy * p.yerde * (1 - kabar * 9);
    });
    if (gecis) { const u = kis((saat - gecis.bas) / gecis.sure); simdi = karistir(gecis.a, kameraHedefi(), yumusak(u)); if (u === 1) gecis = null; } else simdi = kameraHedefi();
    imlec.donus += (imlec.hedef - imlec.donus) * (durgun ? 1 : 1 - Math.exp(-dt * 4));
    const salin = durgun ? 0 : kis(t / 4) * (odak < 0 ? 1 : 0.6);
    return eksenle({ ...simdi, yon: simdi.yon + imlec.donus + Math.sin(saat * 0.31) * 0.045 * salin, egim: simdi.egim + Math.sin(saat * 0.23 + 1) * 0.014 * salin });
  }

  function yaziKoy(c) {
    const t = saat - acilis;
    for (const { d, n, i, ...x } of adlar) {
      const k = kutular[i], y = Math.max(h[i], 0), a = azalt.matches ? 1 : kis((t - gecikme[i] - 0.75) * 2.2);
      const yeni = sayisi(kare, i);
      if (adlar[i].deger !== yeni) { adlar[i].deger = yeni; n.textContent = sayi(yeni); d.setAttribute("aria-label", `${k.ad}, ${sayi(yeni)} müşteri`); }
      d.style.opacity = a * (odak >= 0 && odak !== i ? (HAVADA.has(k.id) ? 0 : 0.45) : 1);
      if (HAVADA.has(k.id)) { const [px, py] = yansit(c, [k.x + k.en / 2, y + CAP * 2 + 0.03, k.z + k.derin - 0.05]); d.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -100%)`; continue; }
      // Yüzeye yazılan ad: yazı düzleminin üç köşesi kameradan geçirilir, gerçek perspektif matrisi çıkar.
      const s = Math.ceil(Math.ceil(Math.max(yeni, 1) / temsil) / Math.floor((k.en - 0.2) / ARALIK)), z = Math.max(k.z + k.derin - 0.15 - s * ARALIK, k.z + yaziPayi(k) - 0.02), o = kirp(c, [k.x + 0.12, y + 0.004, z]);
      const u = kirp(c, [k.x + 1.12, y + 0.004, z]).map((v, j) => (v - o[j]) / KISALTMA), v = kirp(c, [k.x + 0.12, y + 0.004, z - 1]).map((q, j) => (q - o[j]) / KISALTMA);
      const sutun = ([x1, y1, w1]) => [(x1 + w1) * W * 0.5, (w1 - y1) * H * 0.5, 0, w1].map((q) => q / o[2]);
      d.style.transform = `matrix3d(${[...sutun(u), ...sutun(v), 0, 0, 1, 0, ...sutun(o)].map((q) => q.toFixed(7)).join()})`;
    }
    const e = (azalt.matches ? 1 : kis((t - 2) * 1.5)) * (odak >= 0 ? 0 : 1);
    const ilk = kutular.findIndex((b) => b.id === "kaybetme"), kose = kutular[ilk], sirt = Math.min(...[kose.x, kose.x + kose.en].map((x) => yansit(c, [x, h[ilk], kose.z + kose.derin])[1]));
    for (const { e: s, x, z, baslik } of eksenler) {
      let [px, py] = yansit(c, [x, 0, z]);
      if (baslik && z > 0) py = Math.min(py, sirt - 14); // sipariş sayısı başlığı, arkasındaki bloğun üstüne binmez
      if (baslik) { px = Math.max(px, s.offsetWidth / 2 + (dar() ? 10 : 30)); if (dar() && z < 0) py += 10; } // başlık kenardan taşmaz, telefonda sayılara değmez
      s.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -50%)`; s.style.opacity = e;
    }
  }

  function cizKare(an) {
    istek = 0;
    // Ekran henüz yerleşmediyse beklenir (yerleşince boyIzle başlatır); yerleşip kaldırıldıysa harita bırakılır.
    if (!kok.isConnected) { if (basladi) birak(); return; }
    if (kapandi || r.kayip() || !W) return;
    const hazir = r.hazirMi();
    if (hazir === "bozuk") { birak(); bozuldu(); return; }
    if (hazir === "bekliyor") { onceki = an; cizdir(); return; }
    basla();
    const dt = kis((an - onceki) / 1000, 0, 0.05), ham = an - onceki;
    onceki = an;
    if (!azalt.matches && ham < 200 && ham > 0) { // yavaş ekran kartında çözünürlük bir kez düşer, hareket akıcı kalır
      yavas += ham; olculen++;
      if (olculen === 50) { if (yavas / olculen > 24 && dp > 1) { dp = 1; boyutla(); } olculen = yavas = 0; }
    }
    // Uzun kare adım adım yürütülür, yay taşmaz.
    let kalan = dt, c;
    do { const adim = Math.min(kalan, 1 / 60); saat += adim; kalan -= adim; c = hesapla(adim); } while (kalan > 0.001);
    r.ciz({ kamera: c, kutular: kutuVeri, yukseklik: h, renkler, vurgu, sonuk, secili, zemin, boncuklar: boncukVeri, lekeler: lekeVeri, adet: boncuklar.length });
    yaziKoy(c);
    kok.kameraSon = c;
    if (!azalt.matches && gorunur && !document.hidden) cizdir();
  }
  const cizdir = () => { if (!istek && !kapandi) istek = requestAnimationFrame(cizKare); };
  const uyan = () => { onceki = performance.now(); if (azalt.matches) kameraGit(); cizdir(); };

  function boyutla() {
    W = kok.clientWidth; H = kok.clientHeight;
    if (!W || !H) return;
    tuval.width = Math.round(W * dp); tuval.height = Math.round(H * dp);
    sigdir();
    if (!gecis) simdi = kameraHedefi();
  }

  /* --- Fare, dokunma --- */
  function bul(o) {
    const c = kok.kameraSon, q = tuval.getBoundingClientRect();
    if (!c || !W) return -1;
    const u = (((o.clientX - q.left) / q.width) * 2 - 1) / c.oran - c.ox, v = 1 - ((o.clientY - q.top) / q.height) * 2 - c.oy;
    const y = c.ileri.map((x, i) => x * c.f + c.sag[i] * u + c.ust[i] * v);
    let yakin = Infinity, sonuc = -1;
    kutular.forEach((k, i) => {
      const alt = [k.x, 0, k.z], ust = [k.x + k.en, Math.max(h[i], 0.02) + 0.05, k.z + k.derin];
      let a = 0, b = Infinity;
      for (let j = 0; j < 3; j++) { const s = (alt[j] - c.goz[j]) / y[j], e = (ust[j] - c.goz[j]) / y[j]; a = Math.max(a, Math.min(s, e)); b = Math.min(b, Math.max(s, e)); }
      if (a < b && a < yakin) { yakin = a; sonuc = i; }
    });
    return sonuc;
  }
  let surukle = null;
  tuval.addEventListener("pointerdown", (o) => { if (o.button === 0) surukle = { x: o.clientX, y: o.clientY, donus: imlec.hedef, oynadi: false, id: o.pointerId }; }, dinle);
  tuval.addEventListener("pointermove", (o) => {
    if (surukle && o.pointerId === surukle.id && (o.buttons & 1)) {
      const dx = o.clientX - surukle.x;
      if (!surukle.oynadi && Math.abs(dx) > 6) { surukle.oynadi = true; tuval.setPointerCapture(o.pointerId); }
      if (surukle.oynadi) { imlec.hedef = kis(surukle.donus - dx * 0.0032, -0.75, 0.75); if (azalt.matches) cizdir(); }
      return;
    }
    if (o.pointerType !== "mouse") return;
    const i = bul(o);
    if (i !== uzerinde) { uzerinde = i; tuval.style.cursor = i < 0 ? "grab" : "pointer"; if (azalt.matches) cizdir(); }
  }, dinle);
  tuval.addEventListener("pointerleave", () => { uzerinde = -1; if (azalt.matches) cizdir(); }, dinle);
  tuval.addEventListener("pointercancel", () => { surukle = null; }, dinle);
  tuval.addEventListener("pointerup", (o) => {
    const tik = surukle && !surukle.oynadi;
    surukle = null;
    if (!tik) return;
    const i = bul(o);
    sec(i < 0 ? null : kutular[i].id);
  }, dinle);

  /* --- Yaşam --- */
  const boyIzle = new ResizeObserver(() => { boyutla(); cizdir(); });
  const gorIzle = new IntersectionObserver(([o]) => { gorunur = o.isIntersecting; if (gorunur) uyan(); else if (basladi && !kok.isConnected) birak(); });
  const sayfaDegisti = () => { if (!document.hidden) uyan(); };
  function birak() {
    if (kapandi) return;
    kapandi = true;
    boyIzle.disconnect(); gorIzle.disconnect(); document.removeEventListener("visibilitychange", sayfaDegisti); azalt.removeEventListener("change", uyan);
    birakildi.abort();
    r.kullanimda = false; // tuval ve kurulum sonraki giriş için saklanır
  }
  function basla() {
    if (basladi || !W || !H) return;
    basladi = true;
    const m = /(\d+(?:\.\d+)?)[ ,]+(\d+(?:\.\d+)?)[ ,]+(\d+(?:\.\d+)?)/.exec(getComputedStyle(kok).backgroundColor); // zemin sayfanın rengine karışır
    if (m) { const s = m.slice(1).map(Number); zemin = s.some((x) => x > 1) ? s.map((x) => x / 255) : s; }
    acilis = saat;
    simdi = azalt.matches ? genel : { ...genel, yon: genel.yon + 0.75, egim: 0.2, uzak: genel.uzak * 1.12, hedef: [2.6, 0.5, 2] };
    gecis = azalt.matches ? null : { bas: saat, sure: 3.4, a: simdi };
    yuvala(kare).forEach((y, i) => { const b = boncuklar[i]; b.b = y; b.a = azalt.matches ? y : null; if (y) { b.bas = saat + gecikme[y.g] + 0.5 + b.zar * 0.75; b.sure = 0.95; } });
  }

  dp = Math.min(devicePixelRatio || 1, 1.75);
  r.kullanimda = true;
  tuval.style.cursor = "";
  // Ekran kartı çizimi düşürürse ekran kendini yeniden kurar (analitik.js).
  tuval.addEventListener("webglcontextlost", () => { if (!kapandi) { birak(); bozuldu(true); } }, dinle);
  boyIzle.observe(kok); gorIzle.observe(kok);
  document.addEventListener("visibilitychange", sayfaDegisti); azalt.addEventListener("change", uyan);

  return {
    kok, temsil,
    // Boncuklar o ay sonunda bulundukları gruba uçar, bloklar o günkü boyuna gelir.
    kareYaz(yeni) {
      if (yeni === kare) return;
      kare = yeni;
      yuvala(kare).forEach((y, i) => {
        const b = boncuklar[i], yer = yururt(b, saat), g = b.b?.g ?? b.a?.g;
        if (azalt.matches) { b.a = b.b = y; return; }
        const hemen = y && yer && g === y.g && Math.hypot(yer.x - y.x, yer.z - y.z) < 0.002;
        if (hemen) { b.a = b.b = y; return; }
        b.a = yer && yer.boy > 0.05 ? { g, x: yer.x, z: yer.z } : null;
        b.b = y;
        b.bas = saat + b.zar * 0.35;
        b.sure = b.a && y && g === y.g ? 0.6 : 1.05;
      });
      cizdir();
    },
    // yaklas: kamera gruba süzülür. Seçim, kamera genelde dururken de blokta ışık olarak kalır.
    odakla(id, yaklas) {
      const i = kutular.findIndex((k) => k.id === id);
      secili = i;
      const yeni = yaklas ? i : -1;
      if (yeni !== odak) { odak = yeni; imlec.hedef = 0; if (basladi) kameraGit(); }
      yazilar.classList.toggle("kabartma__yazilar--odakta", odak >= 0);
      adlar.forEach(({ d }, j) => d.setAttribute("aria-pressed", String(j === i)));
      cizdir();
    }
  };
}
