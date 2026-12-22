// Just AI'yi tek dosyalık Windows uygulamasına çevirir: dist/JustAI.exe
// Kullanım: node tools/exe-paketle.mjs   (Windows, Node 26+; ek paket gerekmez)
// Yöntem: Node'un kendi "single executable" özelliği. Sunucu kodu, sayfalar ve görseller
// tek .exe'nin içine girer; kullanan kişide Node ya da Python olması gerekmez.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const DEPO = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = path.join(DEPO, "website");
const CIKTI = path.join(DEPO, "dist", "JustAI.exe");

// 1. Pakete girecek dosyalar. Fotoğraf asıllarını (.png, .jpeg) yalnızca bir sayfa kullanıyorsa ekle.
const hepsi = fs.readdirSync(SITE, { recursive: true, withFileTypes: true }).filter((d) => d.isFile())
  .map((d) => path.relative(SITE, path.join(d.parentPath, d.name)).replaceAll("\\", "/"));
const kod = hepsi.filter((d) => /\.(html|css|js)$/.test(d));
const metin = kod.map((d) => fs.readFileSync(path.join(SITE, d), "utf8")).join("\n");
const secilen = hepsi.filter((d) => kod.includes(d) || /\.(webp|svg)$/.test(d) || (/\.(png|jpe?g|mp4)$/.test(d) && metin.includes(path.posix.basename(d))));

// 2. Anahtar pakete sızmasın: bilinen anahtar biçimi görülürse dur.
const kaynak = fs.readFileSync(path.join(DEPO, "sunucu", "just-ai.mjs"), "utf8");
if (/AIza[\w-]{30,}|AQ\.[\w-]{30,}/.test(metin + kaynak)) { console.error("Kodda API anahtarı var; paketleme durduruldu."); process.exit(1); }

// 3. Tek dosya üret.
fs.mkdirSync(path.dirname(CIKTI), { recursive: true });
const gecici = fs.mkdtempSync(path.join(os.tmpdir(), "just-ai-paket-"));
try {
  const ayar = path.join(gecici, "sea.json");
  fs.writeFileSync(ayar, JSON.stringify({
    main: path.join(DEPO, "sunucu", "just-ai.mjs"), mainFormat: "module", output: CIKTI,
    disableExperimentalSEAWarning: true, assets: Object.fromEntries(secilen.map((d) => [d, path.join(SITE, d)]))
  }));
  execFileSync(process.execPath, ["--build-sea", ayar], { stdio: "inherit" });
} finally { fs.rmSync(gecici, { recursive: true, force: true }); }

// 4. Konsolsuz yap: PE başlığındaki alt sistem 3 (konsol) → 2 (pencere).
const f = fs.openSync(CIKTI, "r+");
const b = Buffer.alloc(4);
fs.readSync(f, b, 0, 4, 0x3c);
const yer = b.readUInt32LE(0) + 24 + 68;
fs.readSync(f, b, 0, 2, yer);
if (b.readUInt16LE(0) !== 3) { console.error("Beklenmeyen .exe başlığı; konsol kapatılamadı."); process.exit(1); }
b.writeUInt16LE(2, 0);
fs.writeSync(f, b, 0, 2, yer);
fs.closeSync(f);
console.log(`${path.relative(DEPO, CIKTI)} hazır: ${(fs.statSync(CIKTI).size / 1048576).toFixed(0)} MB, ${secilen.length} dosya`);
