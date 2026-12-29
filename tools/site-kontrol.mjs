// Siteyi başsız Chrome/Edge ile sınar. Paket gerektirmez (Node 22+).
// Kullanım: node tools/site-kontrol.mjs [sayfa.html ...] [--foto] [--kok klasör]
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const GENISLIKLER = [320, 390, 768, 1440];
const FOTO_GENISLIKLERI = [390, 1440];
const ES_ZAMANLI = 3; // aynı anda sınanan sayfa sayısı
const YASAK = /\bGSM\b|\d+\s*(?:gr|g)\/m|en ucuz|süper kalite|kaçırma|hemen tıkla/giu;

const args = process.argv.slice(2);
const foto = args.includes("--foto");
const kokIdx = args.indexOf("--kok");
const varsayilan = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "website");
const KOK = path.resolve(kokIdx >= 0 ? args[kokIdx + 1] : varsayilan);
const secilen = args.filter((a, i) => !a.startsWith("--") && (kokIdx < 0 || i !== kokIdx + 1));
const tumSayfalar = fs.readdirSync(KOK).filter((f) => f.endsWith(".html"));
const sayfalar = secilen.length ? secilen.map((s) => path.basename(s)) : tumSayfalar;
for (const s of sayfalar) {
  if (!tumSayfalar.includes(s)) { console.error(`Sayfa yok: ${s}`); process.exit(2); }
}

const hatalar = new Map();
const bilgiler = new Map();
const ekle = (harita, sayfa, metin, nerede) => {
  const k = `${sayfa}\u0000${metin}`;
  if (!harita.has(k)) harita.set(k, new Set());
  if (nerede) harita.get(k).add(nerede);
};
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

/* --- Yerel sunucu --- */
const TUR = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".mp4": "video/mp4" };
const sunucu = http.createServer((q, y) => {
  const yol = path.join(KOK, decodeURIComponent(new URL(q.url, "http://x").pathname));
  if (!yol.startsWith(KOK) || !fs.existsSync(yol) || fs.statSync(yol).isDirectory()) { y.writeHead(404).end(); return; }
  y.writeHead(200, { "Content-Type": TUR[path.extname(yol).toLowerCase()] || "application/octet-stream" });
  fs.createReadStream(yol).pipe(y);
});
await new Promise((r) => sunucu.listen(0, "127.0.0.1", r));
const ADRES = `http://127.0.0.1:${sunucu.address().port}/`;

/* --- Tarayıcı --- */
const pf = [process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA].filter(Boolean);
const exe = [process.env.CHROME_PATH, ...pf.flatMap((p) => [path.join(p, "Google/Chrome/Application/chrome.exe"), path.join(p, "Microsoft/Edge/Application/msedge.exe")])].find((p) => p && fs.existsSync(p));
if (!exe) { console.error("Chrome veya Edge bulunamadı; CHROME_PATH ile yolunu verin."); process.exit(2); }
const profil = fs.mkdtempSync(path.join(os.tmpdir(), "site-kontrol-profil-"));
const tarayici = spawn(exe, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profil}`, "--no-first-run", "--hide-scrollbars", "--mute-audio", "--no-proxy-server", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const wsAdres = await new Promise((r, x) => {
  let b = "";
  const z = setTimeout(() => x(new Error("Tarayıcı 20 sn içinde açılmadı")), 20000);
  tarayici.stderr.on("data", (d) => { b += d; const m = b.match(/ws:\/\/\S+/); if (m) { clearTimeout(z); r(m[0]); } });
});
const ws = new WebSocket(wsAdres);
await new Promise((r) => (ws.onopen = r));
let no = 0;
const bekleyen = new Map();
const dinleyiciler = new Map(); // oturum -> olay işleyicisi
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id) { const b = bekleyen.get(m.id); bekleyen.delete(m.id); m.error ? b.x(new Error(m.error.message)) : b.r(m.result); }
  else dinleyiciler.get(m.sessionId)?.(m);
};
const komut = (oturum, method, params = {}) => new Promise((r, x) => {
  const id = ++no; bekleyen.set(id, { r, x });
  ws.send(JSON.stringify({ id, method, params, sessionId: oturum }));
});

/* --- Sekme: her sayfa kendi sekmesinde sınanır --- */
async function sekmeAc() {
const { targetId } = await komut(undefined, "Target.createTarget", { url: "about:blank", newWindow: true });
const oturum = (await komut(undefined, "Target.attachToTarget", { targetId, flatten: true })).sessionId;
const gonder = (method, params) => komut(oturum, method, params);
const calistir = async (ifade) => {
  const s = await gonder("Runtime.evaluate", { expression: ifade, awaitPromise: true, returnByValue: true });
  if (s.exceptionDetails) throw new Error(s.exceptionDetails.exception?.description || s.exceptionDetails.text);
  return s.result.value;
};
for (const d of ["Page", "Runtime", "Network"]) await gonder(`${d}.enable`);

async function ac(sayfa, genislik, azalt = false) {
  const mobil = genislik < 768;
  await gonder("Emulation.setDeviceMetricsOverride", { width: genislik, height: mobil ? 844 : 900, deviceScaleFactor: 1, mobile: mobil });
  await gonder("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: azalt ? "reduce" : "no-preference" }] });
  const yuklendi = new Promise((r, x) => {
    const z = setTimeout(() => x(new Error(`${sayfa} ${genislik}px 25 sn içinde yüklenmedi`)), 25000);
    dinleyiciler.set(oturum, (m) => {
      if (m.method === "Page.loadEventFired") { clearTimeout(z); r(); }
      if (m.method === "Runtime.exceptionThrown") ekle(hatalar, sayfa, `JS hatası: ${m.params.exceptionDetails.exception?.description?.split("\n")[0] || m.params.exceptionDetails.text}`);
      if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") ekle(hatalar, sayfa, `Konsol hatası: ${m.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 160)}`);
      if (m.method === "Network.responseReceived" && m.params.response.status >= 400 && m.params.response.url.startsWith(ADRES)) ekle(hatalar, sayfa, `Dosya bulunamadı: ${decodeURIComponent(m.params.response.url.slice(ADRES.length))}`);
    });
  });
  await Promise.all([gonder("Page.navigate", { url: ADRES + sayfa }), yuklendi]);
  // Tembel görseller ve kaydırınca beliren öğeler için sayfayı bir kez gez.
  await calistir(`(async () => { const b = (ms) => new Promise(r => setTimeout(r, ms));
    await Promise.race([document.fonts.ready, b(3000)]);
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * .8) { scrollTo({ top: y, behavior: "instant" }); await b(60); }
    await Promise.race([Promise.all([...document.images].filter(i => i.getClientRects().length).map(i => i.complete || new Promise(r => { i.onload = i.onerror = r; }))), b(4000)]);
    scrollTo({ top: 0, behavior: "instant" }); await b(250); })()`);
}
return { gonder, calistir, ac, kapat: () => komut(undefined, "Target.closeTarget", { targetId }) };
}

// Ölçü istenen genişliğe göre alınır: mobil öykünmede clientWidth taşan içerikle birlikte büyür.
const TASMA = (g) => `(() => { const g = ${g}, s = document.documentElement.scrollWidth;
  if (s <= g) return null;
  const suclu = [...document.querySelectorAll("body *")].filter(e => { const k = e.getBoundingClientRect(); return k.width && k.right > g + 1 && getComputedStyle(e).position !== "fixed"; }).slice(0, 3)
    .map(e => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (e.classList[0] ? "." + e.classList[0] : ""));
  return (s - g) + "px, " + suclu.join(", "); })()`;

const YAPI = `(() => { const d = document, s = [];
  const h = d.querySelectorAll("h1").length; if (h !== 1) s.push("h1 sayısı " + h + ", 1 olmalı");
  if (d.documentElement.lang !== "tr") s.push('lang="tr" yok');
  if (!d.title.trim()) s.push("title boş");
  if (!d.querySelector('meta[name="description"]')?.content.trim()) s.push("meta description yok");
  for (const i of d.images) { const a = i.getAttribute("src") || "(src yok)";
    if (!i.hasAttribute("alt")) s.push("alt yok: " + a);
    if (i.getAttribute("src") && i.complete && !i.naturalWidth) s.push("Görsel açılmıyor: " + a); }
  const say = {}; d.querySelectorAll("[id]").forEach(e => say[e.id] = (say[e.id] || 0) + 1);
  for (const k in say) if (say[k] > 1) s.push("Yinelenen kimlik: #" + k);
  d.querySelectorAll("button, a[href]").forEach(e => { if (!(e.textContent.trim() || e.getAttribute("aria-label") || e.getAttribute("aria-labelledby") || e.title || e.querySelector("img[alt]:not([alt=''])"))) s.push("Adsız düğme/bağlantı: " + e.outerHTML.slice(0, 80)); });
  return { s, metin: d.body.innerText, kimlikler: Object.keys(say), baglar: [...d.querySelectorAll("a[href]")].map(a => a.getAttribute("href")) }; })()`;

const fotoKlasoru = path.join(os.tmpdir(), "site-kontrol", new Date().toISOString().replace(/[:.]/g, "-"));
const kimlikler = {}, baglar = {};
let cikis = 0;
try {
  // Seçilmeyen sayfaların yalnızca kimlikleri okunur (bağlantı hedefleri için).
  for (const sayfa of tumSayfalar) if (!sayfalar.includes(sayfa)) kimlikler[sayfa] = [...fs.readFileSync(path.join(KOK, sayfa), "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const sina = async (sayfa) => {
    const { gonder, calistir, ac, kapat } = await sekmeAc();
    for (const g of GENISLIKLER) {
      await ac(sayfa, g);
      const t = await calistir(TASMA(g));
      if (t) ekle(hatalar, sayfa, `Yatay taşma: ${t}`, `${g}px`);
      if (g === 1440) {
        const y = await calistir(YAPI);
        y.s.forEach((m) => ekle(hatalar, sayfa, m));
        for (const m of new Set((y.metin.match(YASAK) || []).map((x) => x.toLocaleLowerCase("tr")))) ekle(hatalar, sayfa, `Yasak ifade: "${m}"`);
        if (/gramaj/i.test(y.metin)) ekle(bilgiler, sayfa, '"gramaj" geçiyor (İstem 09 bu sayfada istemiyor, İstem 07-08 metinlerinde var)');
        for (const m of new Set(y.metin.match(/\[[^\]\n]*eklenecek[^\]\n]*\]/gi) || [])) ekle(bilgiler, sayfa, `Yer tutucu: ${m}`);
        // Ürün kartları HTML'dedir; bilgisi products.js ile aynı kalmalı.
        const fark = await calistir(`(() => { const s = []; if (!window.UrunVerisi || !document.querySelector("[data-product-grid]")) return s;
          const k = [...document.querySelectorAll("[data-product-grid] > li")], u = UrunVerisi.PRODUCTS; if (k.length !== u.length) s.push("kart sayısı " + k.length + ", ürün sayısı " + u.length);
          u.forEach((p) => { const e = k.find((x) => x.dataset.urun === p.id); if (!e) { s.push(p.name + " kartı yok"); return; }
            if (e.dataset.category !== p.category) s.push(p.name + " kategorisi"); if (e.querySelector("img").alt !== p.alt) s.push(p.name + " görsel açıklaması");
            for (const a of ["name", "summary", "price", "print"]) if (e.querySelector(".product-card__" + a).textContent !== p[a]) s.push(p.name + " " + a); }); return s; })()`);
        fark.forEach((m) => ekle(hatalar, sayfa, `Kart products.js ile farklı: ${m}`));
        // Teklif formunun kalıp, renk ve bedenleri de HTML'dedir.
        const formFarki = await calistir(`(() => { const f = document.querySelector("[data-teklif-form]"); if (!f || !window.UrunVerisi) return [];
          const oku = (ad) => [...f.querySelectorAll('[name="' + ad + '"]')].map((g) => g.value + "=" + g.closest("label").lastElementChild.textContent + (ad === "renk" ? "=" + g.nextElementSibling.style.getPropertyValue("--kumas").trim() : "")).join();
          const v = UrunVerisi, s = []; if (oku("kalip") !== v.PRODUCTS.map((u) => u.id + "=" + u.name).join()) s.push("kalıplar"); if (oku("renk") !== v.COLORS.map((r) => r.id + "=" + r.name + "=" + r.hex).join()) s.push("renkler");
          if ([...f.querySelectorAll('[name^="adet-"]')].map((g) => g.name.slice(5)).join() !== v.SIZES.join()) s.push("bedenler"); return s; })()`);
        formFarki.forEach((m) => ekle(hatalar, sayfa, `Teklif formu products.js ile farklı: ${m}`));
        kimlikler[sayfa] = y.kimlikler; baglar[sayfa] = y.baglar;
      }
      if (foto && FOTO_GENISLIKLERI.includes(g)) {
        fs.mkdirSync(fotoKlasoru, { recursive: true });
        const adet = await calistir("Math.min(14, Math.ceil(document.documentElement.scrollHeight / innerHeight))");
        for (let i = 0; i < adet; i++) {
          await calistir(`(async () => { scrollTo({ top: ${i} * innerHeight, behavior: "instant" }); await new Promise(r => setTimeout(r, 300)); })()`);
          const { data } = await gonder("Page.captureScreenshot", { format: "jpeg", quality: 80 });
          fs.writeFileSync(path.join(fotoKlasoru, `${sayfa.replace(".html", "")}-${g}-${String(i + 1).padStart(2, "0")}.jpg`), Buffer.from(data, "base64"));
        }
      }
    }
    await ac(sayfa, 1440, true);
    const hareket = await calistir(`document.getAnimations().filter(a => a.playState === "running" && a.effect?.getComputedTiming().activeDuration > 100).map(a => { const e = a.effect.target; return (e.classList[0] ? "." + e.classList[0] : e.tagName) + " " + (a.animationName || a.transitionProperty || ""); }).slice(0, 5)`);
    if (hareket.length) ekle(hatalar, sayfa, `Hareket azaltma açıkken animasyon sürüyor: ${hareket.join(", ")}`);
    if (await calistir(`[...document.querySelectorAll("video")].some(v => !v.paused)`)) ekle(hatalar, sayfa, "Hareket azaltma açıkken video oynuyor");
    await kapat();
  };
  const sira = [...sayfalar];
  await Promise.all(Array.from({ length: ES_ZAMANLI }, async () => { while (sira.length) await sina(sira.shift()); }));
  for (const [sayfa, liste] of Object.entries(baglar)) for (const b of new Set(liste)) {
    if (/^(https?:|mailto:|tel:|\/\/)/.test(b)) continue;
    const u = new URL(b, ADRES + sayfa), dosya = decodeURIComponent(u.pathname.slice(1)) || "index.html", cengel = decodeURIComponent(u.hash.slice(1));
    if (!fs.existsSync(path.join(KOK, dosya))) ekle(hatalar, sayfa, `Kırık bağlantı: ${b}`);
    else if (cengel && cengel !== "top" && kimlikler[dosya] && !kimlikler[dosya].includes(cengel)) ekle(hatalar, sayfa, `Bağlantı hedefi yok: ${b}`);
  }
  // Ortak footer: seçilen sayfa ana sayfadakinden farklıysa haber ver.
  const footer = (s) => fs.readFileSync(path.join(KOK, s), "utf8").match(/<footer[\s\S]*<\/footer>/)?.[0].replace(/ aria-current="page"/g, "").replace(/(href=")index\.html(#)/g, "$1$2").replace(/\s+/g, " ");
  if (tumSayfalar.includes("index.html")) for (const s of sayfalar) if (footer(s) !== footer("index.html")) ekle(bilgiler, s, "Footer ana sayfadakinden farklı");

  const yaz = (baslik, h) => { if (!h.size) return; console.log(`\n${baslik}`); for (const [k, n] of h) { const [s, m] = k.split("\u0000"); console.log(`  ${s}: ${m}${n.size ? ` (${[...n].join(", ")})` : ""}`); } };
  console.log(`${sayfalar.length} sayfa, ${GENISLIKLER.join("/")}px: ${hatalar.size ? hatalar.size + " sorun" : "sorun yok"}`);
  yaz("SORUN", hatalar);
  yaz("BİLGİ", bilgiler);
  if (foto) console.log(`\nGörüntüler: ${fotoKlasoru}`);
  cikis = hatalar.size ? 1 : 0;
} catch (e) {
  console.error("Kontrol tamamlanamadı:", e.message); cikis = 2;
} finally {
  try { await Promise.race([komut(undefined, "Browser.close"), bekle(2000)]); } catch {}
  tarayici.kill(); sunucu.close(); await bekle(500);
  try { fs.rmSync(profil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
  process.exit(cikis);
}
