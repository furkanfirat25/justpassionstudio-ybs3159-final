// Geri dönüş haritasının 3B şehri: satır ilk sipariş ayı, sütun sonraki aylar, bloğun yüksekliği ve rengi geri dönüş oranı.
// Kütüphane yok, WebGL2 ile çizilir. Bloklar yükselirken hızlı ışık hesabı kullanılır; durunca ışık yolları üst üste toplanır ve sahne gerçekçi hâline geçer.
// Tıklama ve klavye, blokların üstüne yerleştirilen gerçek düğmelerdedir (kohort.js); burası yalnızca çizer.
const SAPMA = 0.1, EGIM = 0.97, UZAK = 40, KENAR = 0.44, KAT = 1.05, TABAN = 0.1; // kamera açıları, uzaklığı; blok yarı eni, yükseklik çarpanı
const SOL = 2.8, ON = 2.4, ARKA = 0.4; // tablanın yazılar için ızgaradan taşan payı, birim
const HARF = 170, TABLA = 130; // bir karenin yazı dokularındaki piksel karşılığı
const YUKSELME = 1500, KARE = 190, EN_COK_NOKTA = 1.7e6, EN_GENIS = 1.36; // milisaniye, toplanan kare, piksel; blokların ene en çok açılma oranı
const BASIK = 0.1; // ay ay izlenirken öteki satırların yüksekliği, kendi boyuna oranı
// Renk basamakları açıktan koyuya: oran yükseldikçe koyulaşır. crm.css içindeki .kohort__kutu--0 … --6 ile aynı kalmalı.
const PALET = ["#fbe3bd", "#f8cd90", "#f3b05c", "#e58a34", "#bd4d12", "#8c2b10", "#58140f"], ILK_AY = "#5b4c41";
const dogrusal = (hex) => `vec3(${[1, 3, 5].map((n) => ((parseInt(hex.slice(n, n + 2), 16) / 255) ** 2.2).toFixed(4)).join(", ")})`;
const FONT = "'Plus Jakarta Sans', sans-serif";

/* --- Gölgelendirici --- */
const ORTAK = `#version 300 es
precision highp float; precision highp int;
uniform vec2 boyut, orta; uniform float olcek, GENIS; uniform int G; uniform sampler2D yazi, tabla, bloklar;
out vec4 cikti;
const float K = ${KENAR};
const vec3 PALET[7] = vec3[7](${PALET.map(dogrusal).join(", ")});
const float CP = ${Math.cos(EGIM).toFixed(6)}, SP = ${Math.sin(EGIM).toFixed(6)}, CY = ${Math.cos(SAPMA).toFixed(6)}, SY = ${Math.sin(SAPMA).toFixed(6)};
const vec3 ILERI = vec3(SY * CP, -SP, -CY * CP), SAG = vec3(CY, 0., SY), YUKARI = vec3(SY * SP, CP, -CY * SP);
const vec3 ISIK = normalize(vec3(-.62, .74, .1)), ISIK_RENGI = vec3(1.5, 1.24, .93);
// x yükseklik (eksi: gelmemiş ay), y renk basamağı, z süren ay, w ilk ay
vec4 blok(ivec2 c) { return texelFetch(bloklar, c, 0); }
void isin(vec2 p, out vec3 o, out vec3 d) { vec2 u = (p - orta) / vec2(olcek * GENIS, olcek); vec3 m = vec3(float(G) * .5, 0., float(G) * .5); o = m - ILERI * ${UZAK}.; d = normalize(ILERI * ${UZAK}. + SAG * u.x + YUKARI * u.y); }
float kutu(vec3 o, vec3 i, vec3 a, vec3 b, vec3 d, out vec3 n) {
  vec3 p = (a - o) * i, q = (b - o) * i, mi = min(p, q), ma = max(p, q);
  float t0 = max(max(mi.x, mi.y), mi.z), t1 = min(min(ma.x, ma.y), ma.z);
  if (t0 > t1 || t0 < 1e-4) return 1e9;
  n = -sign(d) * step(mi.yzx, mi.xyz) * step(mi.zxy, mi.xyz);
  return t0;
}
// En yakın yüzey. id: -2 boşluk, -1 taban, diğerleri blok numarası
float vur(vec3 o, vec3 d, out vec3 n, out int id) {
  float t = 1e9, g = float(G); id = -2;
  if (d.y < 0.) { float q = -o.y / d.y; if (q > 1e-4) { t = q; n = vec3(0, 1, 0); id = -1; } }
  float a = 0.;
  if (o.y > 1.7) { if (d.y >= 0.) return t; a = (1.7 - o.y) / d.y; }
  vec3 i = 1. / d;
  vec2 t0 = -o.xz * i.xz, t1 = (vec2(g) - o.xz) * i.xz, mi = min(t0, t1), ma = max(t0, t1);
  float e = max(max(mi.x, mi.y), a) + 1e-4, x = min(ma.x, ma.y);
  if (e > x) return t;
  ivec2 c = ivec2(clamp(floor(o.xz + d.xz * e), 0., g - 1.)), st = ivec2(sign(d.xz));
  vec2 dl = abs(i.xz), nx = (vec2(c) + max(vec2(st), 0.) - o.xz) * i.xz;
  for (int k = 0; k < G * 2 + 2; k++) {
    float h = blok(c).x;
    if (h > 0.) { vec3 m; vec2 z = vec2(c) + .5; float u = kutu(o, i, vec3(z.x - K, 0., z.y - K), vec3(z.x + K, h, z.y + K), d, m); if (u < t) { n = m; id = c.y * G + c.x; return u; } }
    if (nx.x < nx.y) { if (nx.x > t) break; nx.x += dl.x; c.x += st.x; } else { if (nx.y > t) break; nx.y += dl.y; c.y += st.y; }
    if (c.x < 0 || c.y < 0 || c.x >= G || c.y >= G) break;
  }
  return t;
}
// Dokunun ekrandaki sıklığı elle verilir; döngü içinde kendiliğinden türev alınamaz.
vec4 oku(sampler2D d, vec2 u, vec2 en) { return textureGrad(d, u, vec2(.6 / (olcek * GENIS), 0.) / en, vec2(0., .6 / (olcek * SP)) / en); }
// Yüzeyin rengi, ışıyan yazısı ve pahlı kenarı
void yuzey(vec3 p, int id, inout vec3 n, out vec3 al, out vec3 yanan) {
  yanan = vec3(0);
  if (id < 0) {
    al = vec3(.0125, .0066, .0036);
    vec2 q = p.xz, tv = (q + vec2(${SOL}, ${ARKA})) / (vec2(G) + vec2(${SOL + 0.4}, ${ARKA + ON}));
    if (tv.x > 0. && tv.y > 0. && tv.x < 1. && tv.y < 1.) { vec4 z = oku(tabla, tv, vec2(G) + vec2(${SOL + 0.4}, ${ARKA + ON})); al = mix(al, z.rgb * .7, z.a); yanan = z.rgb * z.a * .24; }
    if (q.x > 0. && q.y > 0. && q.x < float(G) && q.y < float(G) && blok(ivec2(q)).x < 0.) {
      vec2 e = abs(fract(q) - .5); float r = length(max(e - .34, 0.)) - .08;
      al *= mix(1., .3, smoothstep(.01, -.01, r)); al = mix(al, vec3(.12, .06, .028), smoothstep(.016, .004, abs(r)));
    }
    return;
  }
  ivec2 c = ivec2(id % G, id / G); vec4 v = blok(c); vec3 l = vec3(p.x - float(c.x) - .5, p.y, p.z - float(c.y) - .5);
  al = (v.w > .5 ? ${dogrusal(ILK_AY)} : PALET[int(v.y + .5)]) * .8;
  bool ust = l.y > v.x - .002, koyu = v.w < .5 && v.y < 3.5;
  n = normalize(n + .9 * vec3(smoothstep(K - .05, K, abs(l.x)) * sign(l.x), smoothstep(v.x - .05, v.x, l.y), smoothstep(K - .05, K, abs(l.z)) * sign(l.z)));
  if (!ust) { al *= .72 + .28 * smoothstep(0., .4, l.y); return; }
  vec3 yz = koyu ? vec3(.022, .008, .003) : vec3(.95, .88, .76);
  float a = oku(yazi, (vec2(c) + .5 + l.xz) / float(G), vec2(G)).a;
  if (v.z > .5) { vec2 e = abs(l.xz); float k = max(e.x, e.y); a = max(a, .95 * smoothstep(.398, .406, k) * smoothstep(.43, .422, k) * step(.42, fract((e.x > e.y ? l.z : l.x) * 6. + .2))); }
  al = mix(al, yz, a);
  if (!koyu) yanan = yz * a * .32;
}`;

// Hareket sürerken: doğrudan ışık, yumuşak gölge ve kaba köşe karartması
const HIZLI = `${ORTAK}
uniform int tur; // 5: ilk yüzey ve dört gölge ışını
void main() {
  vec3 o, d, n, al, y, p, m; int id, x; isin(gl_FragCoord.xy, o, d);
  float z = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), g = 0.;
  for (int i = 0; i < tur; i++) {
    float t = vur(o, d, m, x);
    if (i == 0) { p = o + d * t; n = m; id = x; yuzey(p, id, n, al, y); o = p + n * 3e-3; } else if (x < 0) g += .25;
    float a = 1.5708 * (float(i) + z), r = .26 * sqrt((float(i) + .5) / 4.);
    d = normalize(ISIK + r * vec3(cos(a) * .77, sin(a) * .5, sin(a) * .8));
  }
  float ao = 1.;
  if (id < 0 && p.x > -1. && p.z > -1. && p.x < float(G) + 1. && p.z < float(G) + 1.) for (int i = 0; i < 9; i++) { ivec2 c = ivec2(floor(p.xz)) + ivec2(i % 3 - 1, i / 3 - 1); if (c.x < 0 || c.y < 0 || c.x >= G || c.y >= G) continue; float h = max(blok(c).x, 0.); vec2 e = max(abs(p.xz - vec2(c) - .5) - K, 0.); ao *= 1. - .5 * h / (h + .25) * exp(-length(e) * 3.); }
  cikti = vec4(y + al * (ISIK_RENGI * max(dot(n, ISIK), 0.) * g + vec3(.34, .24, .17) * ao), 1.);
}`;

// Durunca: ışık yolları. Her kare bir öncekilerin üstüne eklenir.
const GERCEK = `${ORTAK}
uniform int kare, tur; uniform sampler2D onceki; uint s;
float zar() { s = s * 747796405u + 2891336453u; uint w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u; return float((w >> 22u) ^ w) / 4294967296.; }
vec3 gok(vec3 d, bool parlak) { float a = smoothstep(.55, .95, dot(d, ISIK)), b = smoothstep(.55, .98, dot(d, normalize(vec3(.75, .5, .42)))); return vec3(.13, .09, .062) + b * vec3(.62, .27, .085) + (parlak ? a * vec3(2.6, 2.1, 1.5) : vec3(0)); }
void main() {
  s = uint(gl_FragCoord.x) * 1973u + uint(gl_FragCoord.y) * 9277u + uint(kare) * 26699u | 1u; zar(); zar(); zar();
  vec3 o, d, yol = vec3(1), L = vec3(0); isin(gl_FragCoord.xy + vec2(zar(), zar()) - .5, o, d); bool parlak = true;
  // Tek döngü: sırayla bir yüzey, bir gölge ışını. Işın hesabı tek yerde durunca derleme kısa sürer.
  vec3 bekleyen = vec3(0), sonraki = vec3(0, 1, 0); float golge = 0., acik = 1.;
  for (int b = 0; b < tur; b++) {
    vec3 n = vec3(0, 1, 0), al = vec3(0), y = vec3(0); int id = -2; float t = vur(o, d, n, id), bos = id == -2 ? 1. : 0.;
    if (golge > .5) { L += bekleyen * bos; d = sonraki; golge = 0.; }
    else if (bos > .5) { L += yol * gok(d, parlak) * acik; acik = 0.; yol = vec3(0); }
    else {
      vec3 p = o + d * t; yuzey(p, id, n, al, y); if (b == 0) L += y;
      float f = id < 0 ? 0. : .02 + .55 * pow(1. - max(dot(n, -d), 0.), 5.);
      o = p + n * 2e-3;
      if (zar() < f) { d = normalize(reflect(d, n) + (vec3(zar(), zar(), zar()) - .5) * .3); if (dot(d, n) < 0.) d = reflect(d, n); parlak = true; }
      else {
        yol *= al; parlak = false;
        float a = 6.2832 * zar(), r = .26 * sqrt(zar()), z = 2. * zar() - 1.;
        vec3 l = normalize(ISIK + r * (cos(a) * vec3(.767, .642, 0.) + sin(a) * vec3(-.064, .076, .995)));
        a = 6.2832 * zar(); sonraki = normalize(n + vec3(sqrt(1. - z * z) * vec2(cos(a), sin(a)), z) * .999);
        bekleyen = yol * ISIK_RENGI * max(dot(n, l), 0.); golge = 1.; d = l;
      }
    }
  }
  cikti = texelFetch(onceki, ivec2(gl_FragCoord.xy), 0) + vec4(min(L, vec3(3)), 1.);
}`;

// Ekrana: iki hâlin geçişi, seçili bloğun çerçevesi, seçili satırın ışığı
const SON = `${ORTAK}
uniform sampler2D hizli, gercek; uniform float gecis, kis; uniform float izle; uniform ivec2 secili; uniform int ustte, tur;
void main() {
  ivec2 q = ivec2(gl_FragCoord.xy); vec3 c = texelFetch(hizli, q, 0).rgb; vec4 g = texelFetch(gercek, q, 0);
  if (gecis > 0. && g.a > 0.) c = mix(c, g.rgb / g.a, gecis);
  float cer = 0., isik = 0., cizgi = izle > .5 ? .365 : .38;
  for (int i = 0; i < tur; i++) {
    vec3 o, d, n; int id; isin(gl_FragCoord.xy + vec2(float(i % 2), float(i / 2)) * .5 - .25, o, d); vec3 p = o + d * vur(o, d, n, id);
    if (id < 0) { isik += int(floor(p.z)) == secili.y && p.x < 0. && p.x > -3. && c.r > .14 ? 1.3 : kis; continue; }
    ivec2 k = ivec2(id % G, id / G); isik += k.y == secili.y ? izle < .5 || k.x == secili.x ? 1.12 : k.x < secili.x ? .85 : kis : kis;
    if (n.y > .5) { vec2 e = abs(p.xz - vec2(k) - .5); float m = max(e.x, e.y); if (k == secili) cer += step(cizgi, m); else if (id == ustte) cer += .5 * step(.41, m); }
  }
  c = c * isik * .25 * 1.12; c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14);
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
  // Çerçeve açık blokta koyu, koyu blokta açık çizilir.
  vec3 cerceve = izle > .5 ? vec3(1., .97, .88) : dot(c, vec3(.3, .6, .1)) > .55 ? vec3(.2, .06, .02) : vec3(1., .97, .9);
  cikti = vec4(mix(c, cerceve, min(1., cer * .25)), 1.);
}`;
const KOSE = `#version 300 es
void main() { gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1., 0., 1.); }`;

/* --- Çizici: bir kez kurulur, ekrana her girişte yeniden kullanılır --- */
let cizici = null;
function ciziciAl() {
  if (cizici && !cizici.gl.isContextLost()) return cizici;
  const tuval = document.createElement("canvas"), gl = tuval.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) return null;
  const es = gl.getExtension("KHR_parallel_shader_compile"), taslaklar = {};
  for (const [ad, kod] of Object.entries({ hizli: HIZLI, gercek: GERCEK, son: SON })) {
    const p = gl.createProgram();
    for (const [tur, k] of [[gl.VERTEX_SHADER, KOSE], [gl.FRAGMENT_SHADER, kod]]) { const s = gl.createShader(tur); gl.shaderSource(s, k); gl.compileShader(s); gl.attachShader(p, s); }
    gl.linkProgram(p);
    taslaklar[ad] = { p, yer: {} };
  }
  // Derleme arka planda sürer; bitmeden sorulursa sayfa donar.
  const hazir = (async () => {
    for (const { p } of Object.values(taslaklar)) {
      while (es && !gl.isContextLost() && !gl.getProgramParameter(p, es.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 30));
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`3B şehir kurulamadı: ${gl.getProgramInfoLog(p)}`);
    }
  })();
  hazir.catch(() => {});
  cizici = { tuval, gl, taslaklar, hazir, dokular: {} };
  return cizici;
}

// veri: { boy, satirlar: [{ ad, kisi, hucreler: [{ oran, basamak, pay, kismi } | null] }], ortalama: [["%32", "195/610"] | null] }
// yerles(kutular): her bloğun üst yüzünün ekrandaki yeri; anahtar "satır-ay". Dönen nesne: { sec, hazir }. WebGL2 yoksa null döner.
export function sehirKur({ sahne, alan, veri, yerles, azalt, bozuldu }) {
  const c = ciziciAl();
  if (!c) return null;
  const { tuval, gl, taslaklar, dokular } = c, { boy: G, satirlar } = veri;
  let secili = [0, 0], ustte = -1, kis = 0.78, izle = false, genis = 0, kesir = null, kareler = 0, gecis = 0, baslangic = 0, istek = 0, gorunur = true, olcu = null, kurulu = false, bant = 0, bantlar = 1, sonAn = 0, bitti = false;
  const hedef = new Float32Array(G * G * 4), simdi = new Float32Array(G * G * 4);
  const boylar = new Float32Array(G * G).fill(1), boyHedefi = new Float32Array(G * G).fill(1); // ay ay izlerken blokların boyuna uygulanan çarpan
  satirlar.forEach((s, i) => s.hucreler.forEach((h, j) => { hedef.set(!s.kisi ? [0, 0, 0, 0] : h ? [j ? TABAN + h.oran / 100 * KAT : 0.16, h.basamak, h.kismi ? 1 : 0, j ? 0 : 1] : [-1, 0, 0, 0], (i * G + j) * 4); }));

  const doku = (ad, sira) => { gl.activeTexture(gl.TEXTURE0 + sira); dokular[ad] ??= gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, dokular[ad]); };
  const ayar = (...cift) => { for (let i = 0; i < cift.length; i += 2) gl.texParameteri(gl.TEXTURE_2D, cift[i], cift[i + 1]); };
  const SIRA = { yazi: 0, tabla: 1, bloklar: 2, onceki: 3, hizli: 4, gercek: 5 };
  function yaziYukle(ad, k) {
    doku(ad, SIRA[ad]);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, k);
    gl.generateMipmap(gl.TEXTURE_2D);
    ayar(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const e = gl.getExtension("EXT_texture_filter_anisotropic");
    if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }
  function yazilar() {
    if (!genis) return;
    const k = document.createElement("canvas"), y = k.getContext("2d");
    k.width = k.height = G * HARF;
    // Sahne ene açıldığı için yazı dokuda aynı oranda dar yazılır.
    const yaz = (metin, x, z, enCok = 1e4) => { const s = Math.min(1, enCok * genis / y.measureText(metin).width); y.setTransform(s / genis, 0, 0, s, x, z); y.fillText(metin, 0, 0); };
    // Yüzde işareti küçük yazılır ki dar blokta rakama yer kalsın.
    const yuzdeYaz = (rakam, x, z, enCok) => {
      const buyuk = y.font, kucuk = buyuk.replace(/([\d.]+)px/, (_, n) => `${n * 0.6}px`), b = y.measureText(rakam).width;
      y.font = kucuk;
      const a = y.measureText("%").width, s = Math.min(1, enCok * genis / (a + b));
      y.textAlign = "left"; y.setTransform(s / genis, 0, 0, s, x - (a + b) * s / genis / 2, z);
      y.fillText("%", 0, 0); y.font = buyuk; y.fillText(rakam, a, 0); y.textAlign = "center";
    };
    y.textAlign = "center"; y.fillStyle = "#fff";
    satirlar.forEach((s, i) => s.hucreler.forEach((h, j) => {
      if (!h || !s.kisi) return;
      const x = (j + 0.5) * HARF, z = (i + 0.5) * HARF;
      const o = h.kismi ? 0.84 : 1, en = 130 * o; // kesikli çerçeve yazıya değmesin
      // Blok küçükse kişi sayısı okunmaz; yalnızca oran, daha büyük yazılır. Sayı seçilen kutunun kartında durur.
      y.font = `800 ${(kesir ? 88 : 124) * o}px ${FONT}`; (j ? yuzdeYaz : yaz)(j ? String(Math.round(h.oran)) : s.kisi, x, z + (kesir ? 4 : 36 * o), en);
      if (kesir) { y.font = `700 ${52 * o}px ${FONT}`; yaz(j ? `${h.pay}/${s.kisi}` : "kişi", x, z + 54 * o, en); }
    }));
    yaziYukle("yazi", k);
    k.width = (G + SOL + 0.4) * TABLA; k.height = (G + ARKA + ON) * TABLA;
    y.fillStyle = "#fff0d8"; y.textAlign = "right";
    satirlar.forEach((s, i) => { y.font = `700 58px ${FONT}`; yaz(s.ad, (SOL - 0.18) * TABLA, (i + 0.5 + ARKA) * TABLA + 19, 1.42 * TABLA); });
    y.textAlign = "center";
    for (let j = 0; j < G; j++) {
      const x = (j + 0.5 + SOL) * TABLA, z = (G + ARKA) * TABLA;
      y.fillStyle = "#fff0d8"; y.font = `800 62px ${FONT}`; yaz(`M${j}`, x, z + 68, 120);
      y.font = `600 44px ${FONT}`; yaz(j ? `+${j} ay` : "ilk ay", x, z + 116, 120);
      if (veri.ortalama[j]) { y.fillStyle = "#f3ab4b"; y.font = `800 58px ${FONT}`; yaz(veri.ortalama[j][0], x, z + 188, 120); if (kesir) { y.font = `600 38px ${FONT}`; yaz(veri.ortalama[j][1], x, z + 230, 120); } }
      else if (j) { y.fillStyle = "#f3ab4b"; y.font = `600 36px ${FONT}`; yaz("bitmedi", x, z + 184, 120); }
    }
    if (veri.ortalama.some(Boolean)) { y.fillStyle = "#f3ab4b"; y.textAlign = "right"; y.font = `700 54px ${FONT}`; yaz("Ortalama", (SOL - 0.18) * TABLA, (G + ARKA) * TABLA + 188, 1.5 * TABLA); }
    yaziYukle("tabla", k);
  }

  // Dünya noktasının, orta noktaya göre ve ölçek 1 iken ekrandaki yeri (y yukarı)
  const cos = Math.cos, sin = Math.sin;
  const izdusum = (x, y, z) => {
    const a = x - G / 2, b = z - G / 2, u = a * cos(SAPMA) + b * sin(SAPMA), v = a * sin(SAPMA) * sin(EGIM) + y * cos(EGIM) - b * cos(SAPMA) * sin(EGIM);
    const w = UZAK + a * sin(SAPMA) * cos(EGIM) - y * sin(EGIM) - b * cos(SAPMA) * cos(EGIM);
    return [u * UZAK / w, v * UZAK / w];
  };
  function olc() {
    const s = sahne.getBoundingClientRect(), r = alan.getBoundingClientRect(), en = s.width, boyu = Math.min(s.height, r.bottom - s.top + 48);
    if (r.width < 40 || r.height < 40) return false;
    const oran = Math.min(devicePixelRatio, 2, Math.sqrt(EN_COK_NOKTA / (en * boyu))), W = Math.round(en * oran), H = Math.round(boyu * oran);
    const p = [[-SOL + 1.3, 0, 0], [-SOL + 1.3, 0, G + ON - 0.4], [G + 0.2, 0, G + ON - 0.4], [G, 0, 0], [0, 1, 0], [G, 0.8, 0]].map((n) => izdusum(...n)), x = p.map((n) => n[0]), y = p.map((n) => n[1]);
    const y0 = Math.min(...y), y1 = Math.max(...y), dik = Math.min(r.height / (y1 - y0), 90), ham = Math.max(...x) - Math.min(...x);
    // Bloklar önce yüksekliğe göre büyür, ende yer kalırsa yana açılır.
    const g = Math.floor(Math.min(EN_GENIS, Math.max(1, r.width / (ham * dik))) * 25) / 25, x0 = g * Math.min(...x), x1 = g * Math.max(...x), k = Math.min(r.width / (x1 - x0), dik), okunur = k >= 50;
    if (g !== genis || okunur !== kesir) { genis = g; kesir = okunur; yazilar(); }
    const ox = r.left - s.left + r.width / 2 - k * (x0 + x1) / 2, oy = r.top - s.top + r.height / 2 + k * (y0 + y1) / 2;
    const yeni = [W, H, k, ox, oy].map((n) => n.toFixed(2)).join();
    if (olcu?.anahtar === yeni) return false;
    olcu = { anahtar: yeni, W, H, k: k * oran, ox: ox * oran, oy: H - oy * oran };
    tuval.width = W; tuval.height = H;
    tuval.style.width = `${en}px`; tuval.style.height = `${boyu}px`;
    for (const [ad, bicim] of [["hizli", gl.RGBA16F], ["a", gl.RGBA32F], ["b", gl.RGBA32F]]) {
      doku(ad, 6);
      gl.texImage2D(gl.TEXTURE_2D, 0, bicim, W, H, 0, gl.RGBA, gl.FLOAT, null);
      ayar(gl.TEXTURE_MIN_FILTER, gl.NEAREST, gl.TEXTURE_MAG_FILTER, gl.NEAREST, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      dokular[`${ad}Hedef`] ??= gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, dokular[`${ad}Hedef`]);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, dokular[ad], 0);
    }
    const kutular = new Map(), dx = r.left - s.left, dy = r.top - s.top;
    satirlar.forEach((satir, i) => satir.hucreler.forEach((h, j) => {
      const yuk = Math.max(hedef[(i * G + j) * 4], 0), k4 = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => izdusum(j + 0.5 + (a * 2 - 1) * KENAR, yuk, i + 0.5 + (b * 2 - 1) * KENAR)).map(([u, v]) => [ox + u * genis * k - dx, oy - v * k - dy]);
      const sol = Math.min(...k4.map((n) => n[0])), ust = Math.min(...k4.map((n) => n[1]));
      kutular.set(`${i}-${j}`, { sol, ust, en: Math.max(...k4.map((n) => n[0])) - sol, boy: Math.max(...k4.map((n) => n[1])) - ust, kose: k4.map(([a, b]) => `${(a - sol).toFixed(1)}px ${(b - ust).toFixed(1)}px`).join(",") });
    }));
    yerles(kutular);
    return true;
  }

  function kullan(ad, hedefi) {
    const { p, yer } = taslaklar[ad], u = (x) => (yer[x] ??= gl.getUniformLocation(p, x));
    gl.useProgram(p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, hedefi);
    gl.viewport(0, 0, olcu.W, olcu.H);
    for (const x of ["yazi", "tabla", "bloklar"]) { doku(x, SIRA[x]); gl.uniform1i(u(x), SIRA[x]); }
    gl.uniform2f(u("boyut"), olcu.W, olcu.H); gl.uniform2f(u("orta"), olcu.ox, olcu.oy); gl.uniform1f(u("olcek"), olcu.k); gl.uniform1f(u("GENIS"), genis); gl.uniform1i(u("G"), G); gl.uniform1i(u("tur"), { hizli: 5, gercek: 8, son: 4 }[ad]);
    return u;
  }
  function blokYukle(t) {
    for (let i = 0; i < simdi.length; i += 4) {
      const n = i / 4, z = Math.min(1, Math.max(0, (t - ((n % G) + Math.floor(n / G) * 0.45) * 55) / 620)), y = 1 - (1 - z) ** 3 * (1 - 0.9 * z); // sütun sütun, sonunda yumuşak
      simdi[i] = hedef[i] > 0 ? Math.max(0.002, hedef[i] * y * boylar[n]) : hedef[i];
      simdi[i + 1] = hedef[i + 1]; simdi[i + 2] = hedef[i + 2]; simdi[i + 3] = hedef[i + 3];
    }
    doku("bloklar", SIRA.bloklar);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, G, G, 0, gl.RGBA, gl.FLOAT, simdi);
    ayar(gl.TEXTURE_MIN_FILTER, gl.NEAREST, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  }
  const hizliCiz = () => { kullan("hizli", dokular.hizliHedef); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  function ekranaCiz() {
    const u = kullan("son", null);
    doku("hizli", SIRA.hizli); gl.uniform1i(u("hizli"), SIRA.hizli);
    doku(kareler % 2 ? "b" : "a", SIRA.gercek); gl.uniform1i(u("gercek"), SIRA.gercek);
    gl.uniform1f(u("gecis"), kareler ? gecis : 0); gl.uniform1f(u("kis"), kis); gl.uniform1f(u("izle"), izle ? 1 : 0); gl.uniform2i(u("secili"), secili[1], secili[0]); gl.uniform1i(u("ustte"), ustte);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // Yavaş ekran kartında kare yatay bantlara bölünür ki sayfa takılmasın.
  function topla() {
    const u = kullan("gercek", dokular[kareler % 2 ? "aHedef" : "bHedef"]), h = Math.ceil(olcu.H / bantlar);
    doku(kareler % 2 ? "b" : "a", SIRA.onceki); gl.uniform1i(u("onceki"), SIRA.onceki); gl.uniform1i(u("kare"), kareler);
    gl.enable(gl.SCISSOR_TEST); gl.scissor(0, bant * h, olcu.W, h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.SCISSOR_TEST);
    if (++bant >= bantlar) { bant = 0; kareler++; return true; }
    return false;
  }
  function sifirla() {
    kareler = 0; gecis = 0; bant = 0;
    for (const x of ["aHedef", "bHedef"]) { gl.bindFramebuffer(gl.FRAMEBUFFER, dokular[x]); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
  }
  // İzlenen satır ay ay yükselir, ötekiler alçalır. Süren hareket varsa true döner.
  function boylariYurut(ara) {
    let suruyor = false;
    for (let n = 0; n < boylar.length; n++) {
      const d = boyHedefi[n] - boylar[n];
      if (!d) continue;
      if (azalt || Math.abs(d) < 0.004) boylar[n] = boyHedefi[n]; else boylar[n] += d * Math.min(1, ara / 130);
      suruyor = true;
    }
    return suruyor;
  }
  const surdur = () => { if (!istek && kurulu && !bitti) istek = requestAnimationFrame(don); };
  function don(an) {
    istek = 0;
    if (!tuval.isConnected || tuval.parentNode !== sahne) { bitti = true; birak(); return; }
    if (gl.isContextLost() || !gorunur || document.hidden) { sonAn = 0; return; }
    baslangic ||= an;
    const t = azalt ? 1e6 : an - baslangic, ara = sonAn ? an - sonAn : 16, kayan = boylariYurut(ara), hareket = t < YUKSELME + 200 || kayan;
    sonAn = an;
    if (kayan) sifirla();
    if (hareket || !kareler && !bant) { blokYukle(t); hizliCiz(); }
    let degisti = hareket;
    if (!hareket && kareler < KARE) {
      if (!bant) bantlar = ara > 45 ? Math.min(8, bantlar + 1) : ara < 22 ? Math.max(1, bantlar - 1) : bantlar;
      degisti = topla();
      if (kareler > 24) gecis = Math.min(1, gecis + 0.03 * Math.min(4, bantlar));
      degisti ||= !kareler;
    } else if (!hareket && gecis < 1) { gecis = Math.min(1, gecis + 0.05); degisti = true; }
    if (degisti || kirli) { kirli = false; ekranaCiz(); }
    if (hareket || kareler < KARE || gecis < 1) surdur(); else sonAn = 0;
  }
  let kirli = true;
  const tazele = () => { kirli = true; surdur(); };

  const olcer = new ResizeObserver(() => { if (kurulu && !gl.isContextLost() && olc()) { sifirla(); blokYukle(1e6); hizliCiz(); ekranaCiz(); surdur(); } });
  const gorucu = new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; surdur(); });
  const donunce = () => surdur(), kopunca = (o) => { o.preventDefault(); birak(); bozuldu(); };
  function birak() {
    bitti = true;
    cancelAnimationFrame(istek);
    olcer.disconnect(); gorucu.disconnect();
    document.removeEventListener("visibilitychange", donunce);
    tuval.removeEventListener("webglcontextlost", kopunca);
  }
  tuval.className = "kohort__tuval";
  tuval.setAttribute("aria-hidden", "true");
  tuval.addEventListener("webglcontextlost", kopunca);
  sahne.prepend(tuval);
  const hazir = (async () => {
    await Promise.all([c.hazir, document.fonts.load(`800 60px 'Plus Jakarta Sans'`, "%0").catch(() => {})]);
    for (let i = 0; i < 100 && !(tuval.isConnected && tuval.parentNode === sahne); i++) await new Promise((r) => setTimeout(r, 30));
    if (!tuval.isConnected || tuval.parentNode !== sahne) { birak(); return; }
    genis = 0; kesir = null; olcu = null; olc();
    if (!olcu) throw new Error("Sahnenin yeri yok");
    sifirla(); kurulu = true;
    olcer.observe(alan); olcer.observe(sahne); gorucu.observe(tuval);
    document.addEventListener("visibilitychange", donunce);
    surdur();
  })();
  hazir.catch(() => { birak(); bozuldu(); });
  return {
    hazir,
    sec: (i, j, izleniyor) => {
      secili = [i, j]; izle = !!izleniyor; kis = izle ? 0.22 : 0.78;
      for (let n = 0; n < boyHedefi.length; n++) boyHedefi[n] = !izle ? 1 : Math.floor(n / G) !== i ? BASIK : n % G <= j ? 1 : 0;
      tazele();
    },
    uzerinde: (i, j) => { ustte = i < 0 ? -1 : i * G + j; tazele(); }
  };
}
