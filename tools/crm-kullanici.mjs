// CRM kullanıcısı açar. Kullanım: node tools/crm-kullanici.mjs
// Ad, e-posta, rol ve şifreyi sorar; şifre ekranda yıldızla görünür ve yalnızca özeti saklanır.
// E-posta zaten kayıtlıysa şifresini yenilemeyi önerir.
import path from "node:path";
import readline from "node:readline";
import { Writable } from "node:stream";
import { fileURLToPath } from "node:url";

if (!process.stdin.isTTY) { console.error("Bu komutu bir terminal penceresinde çalıştır."); process.exit(1); }
try { process.loadEnvFile(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".env")); } catch { /* .env isteğe bağlı */ }

const { ROLLER } = await import("../sunucu/crm/kurallar/yetki.mjs");
const { EN_AZ_SIFRE, EN_COK_SIFRE, epostaDuzelt, epostaGecerli, sifreOzeti } = await import("../sunucu/crm/kurallar/giris.mjs");
const { kullaniciNo, kullaniciEkle, sifreDegistir } = await import("../sunucu/crm/veri/kullanicilar.mjs");

let gizli = ""; // şifre sorulurken sorunun metni; harflerin yerine yıldız yazılır
const cikti = new Writable({ write(parca, _, bitti) {
  process.stdout.write(gizli ? `\r${gizli}${"*".repeat(rl.line.length)}\x1b[K` : parca);
  bitti();
} });
const rl = readline.createInterface({ input: process.stdin, output: cikti, terminal: true, historySize: 0 });
rl.on("SIGINT", () => { process.stdout.write("\nVazgeçildi, kayıt açılmadı.\n"); process.exit(1); });

const sor = (soru) => new Promise((r) => rl.question(soru, (y) => r(y.trim())));
async function sifreSor(soru) {
  gizli = soru;
  const yanit = await new Promise((r) => rl.question("", r));
  gizli = "";
  process.stdout.write("\n");
  return yanit;
}
// `denetle` bir uyarı metni döndürürse soru yinelenir.
async function gecerliSor(soru, denetle, soran = sor) {
  for (;;) {
    const yanit = await soran(soru);
    const uyari = denetle(yanit);
    if (!uyari) return yanit;
    console.log(`  ${uyari}`);
  }
}
async function yeniSifre() {
  for (;;) {
    const sifre = await gecerliSor(`Şifre (en az ${EN_AZ_SIFRE} karakter): `,
      (s) => (s.length < EN_AZ_SIFRE ? `Şifre en az ${EN_AZ_SIFRE} karakter olmalı.` : s.length > EN_COK_SIFRE ? `Şifre en fazla ${EN_COK_SIFRE} karakter olabilir.` : ""), sifreSor);
    if (sifre === await sifreSor("Şifre (yeniden): ")) return sifreOzeti(sifre);
    console.log("  İki şifre aynı değil. Yeniden yaz.");
  }
}

await new Promise((r) => setTimeout(r, 50)); // Node'un SQLite uyarısı ilk sorunun üstüne yazılmasın
console.log("JustPassionStudio CRM · kullanıcı aç\n");
const eposta = epostaDuzelt(await gecerliSor("E-posta: ", (e) => (epostaGecerli(epostaDuzelt(e)) ? "" : "E-posta adresi eksik görünüyor. Örnek: ad@ornek.com")));
const id = kullaniciNo(eposta);
if (id) {
  const yanit = await sor("Bu e-posta kayıtlı. Şifresi yenilensin mi? (e/h): ");
  if (yanit.toLowerCase() === "e") {
    sifreDegistir(id, await yeniSifre());
    console.log("\nŞifre yenilendi. Bu kişinin açık oturumları kapandı.");
  } else console.log("\nDeğişiklik yapılmadı.");
} else {
  const ad = await gecerliSor("Ad soyad: ", (a) => (a.length < 2 || a.length > 80 ? "Ad 2 ile 80 karakter arasında olmalı." : ""));
  const roller = Object.entries(ROLLER);
  roller.forEach(([, r], i) => console.log(`  ${i + 1}. ${r.ad}`));
  const secim = await gecerliSor("Rol (1, 2 ya da 3): ", (s) => (/^[1-3]$/.test(s) ? "" : "1, 2 ya da 3 yaz."));
  const [rol, { ad: rolAdi }] = roller[secim - 1];
  kullaniciEkle({ ad, eposta, rol, sifreOzeti: await yeniSifre() });
  console.log(`\nKullanıcı açıldı: ${ad} (${rolAdi}). Panel: http://localhost:${Number(process.env.PORT) || 5518}/crm/`);
}
rl.close();
