// CRM'in uçtan uca kabul testi (Hafta 11, Adım 16). Gerçek sunucuyu geçici bir veritabanıyla açar; işlemleri panelin kullandığı adreslerden ve tarayıcıdan yapar.
// Kullanım: node tools/kabul-testi.mjs          sonucu ekrana yazar
//           node tools/kabul-testi.mjs --yaz    docs/kabul-testi.md dosyasını ve ekran görüntüsünü de yeniler
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { execFileSync, spawn } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const KOK = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), PORT = 5700 + (process.pid % 200), ADRES = `http://127.0.0.1:${PORT}`;
const klasor = fs.mkdtempSync(path.join(os.tmpdir(), "crm-kabul-")), DB = path.join(klasor, "kabul.db"), YEDEK = path.join(klasor, "yedek.db");
Object.assign(process.env, { VERITABANI: DB, GMAIL_ADRES: "", GMAIL_UYGULAMA_SIFRESI: "" }); // deneme sırasında e-posta gitmez
const bekle = (ms) => new Promise((r) => setTimeout(r, ms)), tl = (kurus) => `${(kurus / 100).toLocaleString("tr-TR")} TL`;

/* --- Sonuç tablosu --- */
const satirlar = [];
const yazSatir = (s) => { satirlar.push(s); console.log(`${s.sonuc.padEnd(7)}  ${String(s.no).padStart(2)}  ${s.adim}${s.sonuc === "FAIL" ? `\n         beklenen: ${s.beklenen}\n         gerçekleşen: ${s.gercek}` : ""}`); };
const siradaki = () => satirlar.length + 1; // harf kullanılmaz: C1, C2 ve C3 örnekteki müşterilerin adıdır
// is(), gerçekleşen değeri metin olarak döndürür; beklenenle aynıysa PASS.
// Sunucunun yanıt kodu, yanında ne anlama geldiğiyle yazılır.
const KOD = { 200: "kabul", 201: "kayıt açıldı", 401: "giriş yapılmamış", 403: "yetki yok", 404: "bulunamadı", 409: "duruma uymuyor", 422: "geçersiz bilgi" };
const adla = (liste) => (liste.length > 1 && new Set(liste).size === 1 ? `${liste.length} isteğin hepsi: ${KOD[liste[0]]} (${liste[0]})` : liste.map((k) => `${KOD[k] ?? "?"} (${k})`).join(", "));
async function sina(grup, adim, beklenen, kanit, is) {
  let gercek;
  try { gercek = String(await is()); } catch (h) { gercek = `Hata: ${h.message}`; }
  yazSatir({ no: siradaki(), grup, adim, beklenen, gercek, kanit, sonuc: gercek === beklenen ? "PASS" : "FAIL" });
}
const calismadi = (grup, adim, beklenen, neden) => yazSatir({ no: siradaki(), grup, adim, beklenen, gercek: "Çalıştırılmadı", kanit: neden, sonuc: "NOT RUN" });

/* --- Kullanıcılar: şifre her çalışmada rastgele üretilir, hiçbir yere yazılmaz --- */
const { sifreOzeti } = await import("../sunucu/crm/kurallar/giris.mjs"), { kullaniciEkle } = await import("../sunucu/crm/veri/kullanicilar.mjs"), { vt } = await import("../sunucu/iletisim.mjs");
const ROLLER = { yonetici: "Yönetici", musteri_iliskileri: "Müşteri İlişkileri", atolye: "Baskı Personeli" }, sifre = randomBytes(18).toString("base64url"), kullanici = {};
for (const [rol, ad] of Object.entries(ROLLER)) kullanici[rol] = { eposta: `${rol}@ornek.test`, no: kullaniciEkle({ ad: `Test ${ad}`, eposta: `${rol}@ornek.test`, rol, sifreOzeti: await sifreOzeti(sifre) }) };
vt.close();

/* --- Sunucu --- */
let sunucu, saatSimdi;
async function sunucuAc(saat) {
  sunucu = spawn(process.execPath, ["--no-warnings", "--import", new URL("./deneme-saati.mjs", import.meta.url).href, path.join(KOK, "sunucu/just-ai.mjs")], { cwd: KOK, env: { ...process.env, PORT: String(PORT), HOST: "127.0.0.1" }, stdio: ["ignore", "ignore", "inherit", "ipc"] });
  for (let i = 0; i < 80; i++) { await bekle(100); if (await fetch(`${ADRES}/crm/`).then((y) => y.ok, () => false)) return saatAl(saat); }
  throw new Error("Sunucu açılmadı");
}
const sunucuKapat = () => new Promise((r) => { sunucu.once("exit", r); sunucu.kill(); });
const cerez = {};
async function saatAl(saat) {
  saatSimdi = saat;
  await new Promise((r) => { sunucu.once("message", r); sunucu.send({ saat }); });
  for (const rol of Object.keys(ROLLER)) await gir(rol); // oturum 12 saat sürer
}
async function istek(ad, { rol = "yonetici", govde, cerezsiz } = {}) {
  const y = await fetch(`${ADRES}${ad.startsWith("/") ? ad : `/api/crm/${ad}`}`, { method: govde ? "POST" : "GET", headers: { ...(cerezsiz ? {} : { cookie: cerez[rol] ?? "" }), ...(govde ? { "content-type": "application/json", origin: ADRES } : {}) }, body: govde && JSON.stringify(govde) });
  return { durum: y.status, veri: await y.json().catch(() => null), cerez: y.headers.get("set-cookie") };
}
async function gir(rol) { cerez[rol] = (await istek("giris", { cerezsiz: true, govde: { eposta: kullanici[rol].eposta, sifre } })).cerez.split(";")[0]; }
const oku = async (ad, rol) => { const y = await istek(ad, { rol }); if (y.durum !== 200) throw new Error(`${ad} ${y.durum}`); return y.veri; };
const yaz = async (ad, govde, rol) => { const y = await istek(ad, { rol, govde }); if (y.durum >= 300) throw new Error(`${ad} ${y.durum}: ${y.veri?.mesaj}`); return y.veri; };

/* --- İş adımları --- */
const URUN = "regular-tisort-dtf";
async function siparisAc(musteri, tutar) { // fiyatı sunucu katalogdan yazar; istenen tutar için önce ürün fiyatı değişir
  const eski = (await oku("urun-fiyatlari")).urunler.find((u) => u.id === URUN).fiyat;
  if (eski !== tutar) await yaz("urun-fiyat", { urun: URUN, fiyat: tutar, eski });
  return (await yaz("siparis-ekle", { musteri, teslimat: "dukkan", toplam: tutar, kalemler: [{ urun: URUN, renk: "siyah", beden: "M", adet: 1 }] })).no;
}
const asama = async (no) => (await oku(`siparis?no=${no}`)).asama;
async function tamamla(no) { for (let i = 0; i < 6 && await asama(no) !== "teslim_edildi"; i++) await yaz("siparis-ilerlet", { no, asama: await asama(no) }, "atolye"); }
const musteriAc = async (ad, ek = {}) => (await yaz("musteri-kaydet", { ad, tur: "birey", kaynak: "dukkan", sehir: "", eposta: "", telefon: "", ...ek })).no;
const panel = async (donem = "30") => { const d = (await oku(`rakamlar?donem=${donem}`)).deger; return `${tl(d.satis)} net satış, ${d.siparis} geçerli sipariş, ${d.sepet === null ? "AOV hesap yok" : `${tl(d.sepet)} AOV`}, ${d.aktif} alıcı, ${d.tekrar === null ? "tekrar hesap yok" : `%${d.tekrar} tekrar`}`; };
const EKIM = "500 TL net satış, 2 geçerli sipariş, 250 TL AOV, 1 alıcı, %100 tekrar", BOS = "0 TL net satış, 0 geçerli sipariş, AOV hesap yok, 0 alıcı, tekrar hesap yok";
const durumlar = async (liste) => (await Promise.all(liste.map(([ad, secenek]) => istek(ad, secenek)))).map((y) => y.durum);
const kodlar = async (liste) => adla(await durumlar(liste));

/* --- Tarayıcı --- */
let tarayici, ws;
const GOZ = [320, 390, 768, 1440], tarayiciHatasi = [];
async function tarayiciAc() {
  const pf = [process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA].filter(Boolean);
  const exe = [process.env.CHROME_PATH, ...pf.flatMap((p) => [path.join(p, "Google/Chrome/Application/chrome.exe"), path.join(p, "Microsoft/Edge/Application/msedge.exe")])].find((p) => p && fs.existsSync(p));
  if (!exe) return null;
  tarayici = spawn(exe, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${path.join(klasor, "profil")}`, "--no-first-run", "--hide-scrollbars", "--mute-audio", "--no-proxy-server", "--ignore-gpu-blocklist", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const uc = await new Promise((r, x) => { let b = ""; const z = setTimeout(() => x(new Error("Tarayıcı açılmadı")), 20000); tarayici.stderr.on("data", (d) => { b += d; const m = b.match(/ws:\/\/\S+/); if (m) { clearTimeout(z); r(m[0]); } }); });
  ws = new WebSocket(uc);
  await new Promise((r) => (ws.onopen = r));
  let no = 0, oturum;
  const bekleyen = new Map();
  ws.onmessage = (o) => {
    const m = JSON.parse(o.data);
    if (m.id) { bekleyen.get(m.id)?.(m); bekleyen.delete(m.id); }
    else if (m.method === "Runtime.exceptionThrown") tarayiciHatasi.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
  };
  const komut = (method, params = {}) => new Promise((r, x) => { bekleyen.set(++no, (m) => (m.error ? x(new Error(m.error.message)) : r(m.result))); ws.send(JSON.stringify({ id: no, method, params, sessionId: oturum })); });
  const { targetId } = await komut("Target.createTarget", { url: "about:blank" });
  oturum = (await komut("Target.attachToTarget", { targetId, flatten: true })).sessionId;
  await Promise.all(["Page.enable", "Runtime.enable", "Network.enable"].map((k) => komut(k)));
  await komut("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  // Sayfanın saati de sunucununkiyle aynı güne alınır.
  await komut("Page.addScriptToEvaluateOnNewDocument", { source: `{ const G = Date, k = ${Date.parse(saatSimdi)} - G.now(); Date = class extends G { constructor(...d) { if (d.length) super(...d); else super(G.now() + k); } static now() { return G.now() + k; } }; }` });
  const calistir = async (kod) => { const y = await komut("Runtime.evaluate", { expression: kod, awaitPromise: true, returnByValue: true }); if (y.exceptionDetails) throw new Error(y.exceptionDetails.exception?.description ?? "betik hatası"); return y.result.value; };
  const olana = async (kod, sure = 12000) => { const son = Date.now() + sure; for (;;) { if (await calistir(kod).catch(() => false)) return; if (Date.now() > son) throw new Error(`Beklenen ekran gelmedi: ${kod.slice(0, 90)}`); await bekle(60); } };
  return {
    calistir, olana,
    boyut: (en, boy) => komut("Emulation.setDeviceMetricsOverride", { width: en, height: boy ?? (en < 700 ? 844 : 900), deviceScaleFactor: 1, mobile: en < 700 }),
    git: (adres) => komut("Page.navigate", { url: adres }),
    yenile: () => komut("Page.reload"),
    cerezSil: () => komut("Network.clearBrowserCookies"),
    foto: async (yol) => fs.writeFileSync(yol, Buffer.from((await komut("Page.captureScreenshot", { format: "webp", quality: 82 })).data, "base64"))
  };
}
const HAZIR = "document.querySelector('#icerik > *') && !document.querySelector('#icerik .yukleniyor')";
async function paneleGir(t, rol) {
  await t.cerezSil();
  await t.git("about:blank");
  await t.git(`${ADRES}/crm/`);
  await t.olana("document.querySelector('.giris__form input[type=password]')");
  await t.calistir(`(() => { const f = document.querySelector('.giris__form'), yaz = (g, d) => { g.value = d; g.dispatchEvent(new Event('input', { bubbles: true })); }; yaz(f.querySelector('input[type=email]'), ${JSON.stringify(kullanici[rol].eposta)}); yaz(f.querySelector('input[type=password]'), ${JSON.stringify(sifre)}); f.requestSubmit(); })()`);
  await t.olana(`document.querySelector('.menu a') && ${HAZIR}`);
}

/* ============ Senaryo ============ */
const basladi = Date.now();
// İş kurallarının kontrolü kendi geçici verisiyle, bu testle aynı anda çalışır.
const kurallar = new Promise((r) => { let c = ""; const s = spawn(process.execPath, ["--no-warnings", path.join(KOK, "tools/crm-kontrol.mjs")], { cwd: KOK, stdio: ["ignore", "pipe", "inherit"] }); s.stdout.on("data", (d) => (c += d)); s.on("close", (kod) => r({ kod, c })); });
let t = null;
try {
  console.log("\nA. Hocanın Ekim örneği");
  await sunucuAc("2026-08-20T09:00:00.000Z");
  await sina("A", "Hiç sipariş yokken panel", BOS, "GET rakamlar?donem=30, sunucu saati 20.08.2026", () => panel());
  const no = {};
  await saatAl("2026-09-15T09:00:00.000Z");
  for (const ad of ["C1", "C2", "C3"]) no[ad] = await musteriAc(`Test ${ad}`);
  const c3 = await siparisAc(no.C3, 15000);
  await tamamla(c3);
  await saatAl("2026-10-06T09:00:00.000Z");
  const c1a = await siparisAc(no.C1, 20000);
  await sina("A", "Yönetici sipariş açar, Baskı Personeli teslime kadar ilerletir", "teslim_edildi", `S-${c1a}: siparis-ekle, 4 kez siparis-ilerlet`, async () => { await tamamla(c1a); return asama(c1a); });
  await saatAl("2026-10-14T09:00:00.000Z");
  const c1b = await siparisAc(no.C1, 30000);
  await tamamla(c1b);
  const c2 = await siparisAc(no.C2, 10000);
  await saatAl("2026-10-31T17:00:00.000Z");
  await sina("A", "C2 iptal edilmeden önce Ekim", "600 TL net satış, 3 geçerli sipariş, 200 TL AOV, 2 alıcı, %50 tekrar", "GET rakamlar?donem=30 (2–31 Ekim)", () => panel());
  await yaz("siparis-iptal", { no: c2, asama: await asama(c2) });
  await sina("A", "Ekim beklenen değerleri", EKIM, "GET rakamlar?donem=30 (2–31 Ekim)", () => panel());
  await sina("A", "Eylül siparişi Ekim'e girmez, yıl toplamına girer", "650 TL net satış, 3 geçerli sipariş, 216,67 TL AOV, 2 alıcı, %50 tekrar", "GET rakamlar?donem=yil", () => panel("yil"));
  await sina("A", "Panel, müşteri listesi ve profil aynı rakamı verir", "C1 500 TL / 500 TL, C2 0 TL / 0 TL, C3 150 TL / 150 TL", "GET musteriler ve profil", async () => {
    const liste = (await oku("musteriler")).kayitlar;
    return (await Promise.all(["C1", "C2", "C3"].map(async (ad) => `${ad} ${tl(liste.find((m) => m.no === no[ad]).harcama)} / ${tl((await oku(`profil?no=${no[ad]}`)).ozet.harcama)}`))).join(", ");
  });
  await sina("A", "Dönüş haritasında aylar", "Eylül grubu 1 kişi, Ekim'de 0/1; Ekim grubu 1 kişi", "GET kohort", async () => {
    const { kohortlar: [e, o] } = await oku("kohort");
    return `Eylül grubu ${e.uyeler.length} kişi, Ekim'de ${e.hucreler[1].pay}/${e.hucreler[1].payda}; Ekim grubu ${o.uyeler.length} kişi`;
  });

  console.log("\nB. Boş dönem ve filtre");
  await sina("B", "Sipariş olmayan son 7 gün", BOS, "GET rakamlar?donem=7 (25–31 Ekim)", () => panel("7"));
  await sina("B", "Tanınmayan dönem ve ay reddedilir", adla([422, 422]), "GET rakamlar?donem=gecen, siparisler?ay=2026-13", () => kodlar([["rakamlar?donem=gecen"], ["siparisler?ay=2026-13"]]));
  await sina("B", "Siparişler ekranı aya göre süzer", "Eylül 1, Ekim 3", "GET siparisler?ay=", async () => { const say = async (ay) => (await oku(`siparisler?ay=${ay}`)).kayitlar.length; return `Eylül ${await say("2026-09")}, Ekim ${await say("2026-10")}`; });

  console.log("\nC. Rol ve oturum");
  await sina("C", "Oturumsuz istek", adla([401, 401, 401]), "Çerezsiz rakamlar, musteriler, siparisler", () => kodlar(["rakamlar", "musteriler", "siparisler"].map((ad) => [ad, { cerezsiz: true }])));
  await sina("C", "Yanlış şifre", adla([401]), "POST giris", () => kodlar([["giris", { cerezsiz: true, govde: { eposta: kullanici.atolye.eposta, sifre: "yanlis-sifre" } }]]));
  await sina("C", "Baskı Personeli panel, müşteri, destek, kampanya ve analitik verisini alamaz", adla([403, 403, 403, 403, 403]), "GET rakamlar, musteriler, destek, kampanyalar, rfm", () => kodlar(["rakamlar", "musteriler", "destek", "kampanyalar", "rfm"].map((ad) => [ad, { rol: "atolye" }])));
  await sina("C", "Baskı Personeli iptal edemez, sipariş açamaz, fiyat değiştiremez", adla([403, 403, 403]), "POST siparis-iptal, siparis-ekle, urun-fiyat", () => kodlar(["siparis-iptal", "siparis-ekle", "urun-fiyat"].map((ad) => [ad, { rol: "atolye", govde: { no: c1a } }])));
  await sina("C", "Müşteri İlişkileri tutar görmez", "Tutar alanı yok", "GET rakamlar, musteriler, profil", async () => (/"(satis|net|sepet|harcama|ciro)"/.test(JSON.stringify([await oku("rakamlar?donem=30", "musteri_iliskileri"), await oku("musteriler", "musteri_iliskileri"), await oku(`profil?no=${no.C1}`, "musteri_iliskileri")])) ? "Tutar sızdı" : "Tutar alanı yok"));
  await sina("C", "Başka siteden gelen yazma isteği", adla([403]), "POST musteri-kaydet, Origin: baska.test", async () => adla([(await fetch(`${ADRES}/api/crm/musteri-kaydet`, { method: "POST", headers: { cookie: cerez.yonetici, "content-type": "application/json", origin: "https://baska.test" }, body: "{}" })).status]));

  console.log("\nD. Geçersiz giriş");
  const musteriSay = async () => (await oku("musteriler")).kayitlar.length, once = await musteriSay();
  await sina("D", "Hatalı müşteri formu alan alan reddedilir", "geçersiz bilgi (422): ad, eposta, telefon", "POST musteri-kaydet", async () => { const y = await istek("musteri-kaydet", { govde: { ad: "A", tur: "birey", kaynak: "dukkan", eposta: "a@b", telefon: "12" } }); return `${adla([y.durum])}: ${Object.keys(y.veri.alanlar).sort().join(", ")}`; });
  await sina("D", "Tarayıcıdan ucuz fiyat gönderilirse sipariş açılmaz", adla([409]), "POST siparis-ekle, toplam 1 TL", () => kodlar([["siparis-ekle", { govde: { musteri: no.C1, teslimat: "dukkan", toplam: 100, kalemler: [{ urun: URUN, renk: "siyah", beden: "M", adet: 1, fiyat: 100 }] } }]]));
  await sina("D", "Sıfır adet ve olmayan ürün reddedilir", adla([422, 422]), "POST siparis-ekle", () => kodlar([{ urun: URUN, adet: 0 }, { urun: "yok", adet: 1 }].map((k) => ["siparis-ekle", { govde: { musteri: no.C1, teslimat: "dukkan", toplam: 0, kalemler: [{ renk: "siyah", beden: "M", ...k }] } }])));
  await sina("D", "Bozuk numara ve SQL denemesi kayıt açmaz", adla([404, 404]), "GET profil?no=abc, no=1 OR 1=1", () => kodlar([["profil?no=abc"], [`profil?no=${encodeURIComponent("1 OR 1=1")}`]]));
  await sina("D", "Reddedilen istekler veriyi değiştirmez", `${once} müşteri; ${EKIM}`, "Tekrar GET musteriler, rakamlar", async () => `${await musteriSay()} müşteri; ${await panel()}`);

  console.log("\nE. İptal ve iade");
  await sina("E", "Aynı sipariş ikinci kez iptal edilemez", adla([409]), `S-${c2}: siparis-iptal`, () => kodlar([["siparis-iptal", { govde: { no: c2, asama: "iptal" } }]]));
  await sina("E", "Teslim edilen sipariş iptal edilemez", adla([409]), `S-${c1a}: siparis-iptal`, () => kodlar([["siparis-iptal", { govde: { no: c1a, asama: "teslim_edildi" } }]]));
  await sina("E", "Tam iade satıştan düşer, tekrarı reddedilir", "kabul (200), duruma uymuyor (409); 300 TL net satış, 1 geçerli sipariş, 300 TL AOV, 1 alıcı, %0 tekrar", `S-${c1a}: siparis-iade, ardından rakamlar`, async () => {
    // Örnek bozulmasın diye iade, veritabanının kopyası alınıp geri konarak denenir (F bölümü aynı yedeği kullanır).
    const kaynak = new DatabaseSync(DB);
    kaynak.exec(`VACUUM INTO '${YEDEK.replaceAll("\\", "/").replaceAll("'", "''")}'`);
    kaynak.close();
    const { kalemler: [k] } = await oku(`siparis?no=${c1a}`), govde = { no: c1a, kalemler: [{ no: k.no, adet: 1, iade: 0 }] };
    return `${await kodlar([["siparis-iade", { govde }]])}, ${await kodlar([["siparis-iade", { govde }]])}; ${await panel()}`;
  });

  console.log("\nF. Yedek dönüşü");
  await sina("F", "Veritabanı silinir, yedekten geri konur, sunucu yeniden açılır. Yedek bir önceki adımdaki iadeden önce alındı, bu yüzden rakam 500 TL'ye döner", `3 müşteri, 4 sipariş; ${EKIM}`, "SQLite dosya yedeği (VACUUM INTO), yeni sunucu süreci", async () => {
    await sunucuKapat();
    for (const ek of ["", "-wal", "-shm"]) fs.rmSync(DB + ek, { force: true });
    fs.copyFileSync(YEDEK, DB);
    await sunucuAc("2026-10-31T17:00:00.000Z");
    return `${await musteriSay()} müşteri, ${(await oku("siparisler?ay=2026-09")).kayitlar.length + (await oku("siparisler?ay=2026-10")).kayitlar.length} sipariş; ${await panel()}`;
  });
  await sina("F", "Yedekten dönen dosyada bağlantılar sağlam", "ok, 0 kopuk bağlantı", "PRAGMA integrity_check, foreign_key_check", () => { const d = new DatabaseSync(DB, { readOnly: true }), y = `${d.prepare("PRAGMA integrity_check").get().integrity_check}, ${d.prepare("PRAGMA foreign_key_check").all().length} kopuk bağlantı`; d.close(); return y; });

  const ekimYedegi = await oku("yedek");
  console.log("\nJ. Bütünleştirme ve JSON yedeği");
  const kisiRakam = async (kim) => { const p = await oku(`profil?no=${kim}`), l = (await oku("musteriler")).kayitlar.find((m) => m.no === kim); return `profil ${tl(p.ozet.harcama)}, liste ${tl(l.harcama)}`; };
  let c5, yedek;
  await sina("J", "Yeni müşteri açılır, siparişi tamamlanır, profil ve panel birlikte artar", "profil 400 TL, liste 400 TL; 900 TL net satış, 3 geçerli sipariş, 300 TL AOV, 2 alıcı, %50 tekrar", "POST musteri-kaydet, siparis-ekle, siparis-ilerlet; GET profil, musteriler, rakamlar", async () => { c5 = await musteriAc("Test C5"); await tamamla(await siparisAc(c5, 40000)); return `${await kisiRakam(c5)}; ${await panel()}`; });
  await sina("J", "Müşteri grupları ve dönüş haritası da yeni alıcıyı sayar", "Gruplarda puanı var, Ekim grubu 2 kişi", "GET rfm, kohort", async () => `Gruplarda puanı ${/^\d$/.test((await oku("rfm")).kayitlar.find((m) => m.no === c5)?.yol.at(-1) ?? "") ? "var" : "yok"}, Ekim grubu ${(await oku("kohort")).kohortlar.at(-1).uyeler.length} kişi`);
  await sina("J", "Sunucu kapanıp açılınca kayıtlar yerinde", "profil 400 TL, liste 400 TL", "Yeni sunucu süreci, aynı veritabanı", async () => { await sunucuKapat(); await sunucuAc("2026-10-31T18:00:00.000Z"); return kisiRakam(c5); });
  await sina("J", "JSON yedeği indirilir, şifre ve oturum içermez", "4 müşteri, 5 sipariş, şifre yok", "GET yedek", async () => { yedek = await oku("yedek"); return `${yedek.sayilar.musteriler} müşteri, ${yedek.sayilar.siparisler} sipariş, ${/sifre|oturum|scrypt/.test(JSON.stringify(yedek)) ? "şifre var" : "şifre yok"}`; });
  await sina("J", "Bağlantısı ya da biçimi bozuk yedek reddedilir, kayıt değişmez", "2 isteğin hepsi: geçersiz bilgi (422); profil 400 TL, liste 400 TL", "POST yedek-dene: olmayan müşteriye sipariş, sayı yerine metin", async () => {
    const bag = structuredClone(yedek), bicim = structuredClone(yedek);
    bag.tablolar.siparisler[0].musteri_id = 9999;
    bicim.tablolar.siparis_kalemleri[0].adet = "bir";
    return `${await kodlar([["yedek-dene", { govde: { yedek: bag } }], ["yedek-dene", { govde: { yedek: bicim } }]])}; ${await kisiRakam(c5)}`;
  });
  await sina("J", "Yedekten sonra kayıtlar değişir, JSON yedeği geri yüklenir, rakamlar yeniden hesaplanır", "önce 1.300 TL net satış; sonra profil 400 TL, liste 400 TL; 900 TL net satış, 3 geçerli sipariş, 300 TL AOV, 2 alıcı, %50 tekrar", "Yeni 400 TL'lik sipariş; POST yedek-dene, yedek-yukle", async () => {
    await siparisAc(c5, 40000);
    const ara = (await panel()).split(",")[0], { imza } = await yaz("yedek-dene", { yedek });
    await yaz("yedek-yukle", { yedek, imza });
    return `önce ${ara}; sonra ${await kisiRakam(c5)}; ${await panel()}`;
  });
  await sina("J", "Geri yüklenen kayıtlar yedekle birebir aynı", "Aynı", "İki JSON yedeğinin karşılaştırması", async () => (JSON.stringify((await oku("yedek")).tablolar) === JSON.stringify(yedek.tablolar) ? "Aynı" : "Farklı"));
  await sina("J", "Yedeği yalnızca Yönetici indirebilir", "2 isteğin hepsi: yetki yok (403)", "GET yedek, iki ayrı rol", () => kodlar(["musteri_iliskileri", "atolye"].map((rol) => ["yedek", { rol }])));
  { // Ekim örneği sonraki adımlar için eski hâline alınır: 3 müşteri, 500 TL.
    const d = await yaz("yedek-dene", { yedek: ekimYedegi });
    await yaz("yedek-yukle", { yedek: ekimYedegi, imza: d.imza });
  }

  console.log("\nG. Destek ve müşteri izolasyonu");
  let talep;
  await sina("G", "Sitedeki iletişim formu CRM'e düşer", "kayıt açıldı (201); CRM'de 1 mesaj", "POST /api/iletisim, GET mesajlar", async () => { const y = await istek("/api/iletisim", { cerezsiz: true, govde: { ad: "Test C4", eposta: "c4@ornek.test", konu: "siparis", mesaj: "Siparişim ne zaman hazır olur?", kvkk: true } }); return `${adla([y.durum])}; CRM'de ${(await oku("mesajlar")).kayitlar.filter((m) => m.ad === "Test C4").length} mesaj`; });
  await sina("G", "Mesajdan talep açılır, ikinci talep açılmaz", adla([201, 409]), "POST talep-ac", async () => {
    const mesaj = (await oku("mesajlar")).kayitlar.find((m) => m.ad === "Test C4").no, no = Number(mesaj.slice(2)) - 1000, govde = { mesaj: no, konu: "Sipariş ne zaman hazır", oncelik: "normal", sorumlu: kullanici.musteri_iliskileri.no };
    const y = await istek("talep-ac", { rol: "musteri_iliskileri", govde });
    talep = y.veri.no;
    return adla([y.durum, ...await durumlar([["talep-ac", { govde }]])]);
  });
  await sina("G", "Talep açık, işlemde, çözüldü sırasıyla ilerler; adım atlanamaz", adla([409, 200, 200]), `D-${talep}: talep-ilerlet`, async () => {
    const git = (durum, yeni, ek) => durumlar([["talep-ilerlet", { rol: "musteri_iliskileri", govde: { no: talep, durum, yeni, ...ek } }]]);
    return adla([...await git("acik", "kapandi"), ...await git("acik", "islemde"), ...await git("islemde", "cozuldu", { cozum: "Hazır olduğunda arayacağımızı söyledik." })]);
  });
  await sina("G", "Her profil yalnızca kendi siparişini gösterir", `C1: ${[c1a, c1b].join(", ")}; C2: ${c2}; C3: ${c3}`, "GET profil", async () => (await Promise.all(["C1", "C2", "C3"].map(async (ad) => `${ad}: ${(await oku(`profil?no=${no[ad]}`)).siparisler.map((s) => s.no).sort((a, b) => a - b).join(", ")}`))).join("; "));
  await sina("G", "Başkasının siparişi bir talebe bağlanamaz", adla([422]), `C2'ye S-${c1a} bağlanmak istendi`, () => kodlar([["talep-ac", { govde: { musteri: no.C2, siparis: c1a, konu: "Yanlış bağ denemesi", oncelik: "normal", sorumlu: kullanici.yonetici.no } }]]));

  console.log("\nH. Ekranda");
  t = await tarayiciAc();
  if (!t) for (const ad of ["Giriş ve panel", "Sekiz ekran", "Dört genişlikte taşma"]) calismadi("H", ad, "Ekran açılır", "Bu bilgisayarda Chrome ya da Edge bulunamadı");
  else {
    await t.boyut(1440);
    await sina("H", "Formdan giriş yapılır, panelin kartları Ekim rakamlarını yazar", "Net satış 500 ₺, Sipariş 2, Ortalama sepet 250 ₺, Aktif müşteri 1", "Tarayıcı, #/panel; ilk görüntü", async () => {
      await paneleGir(t, "yonetici");
      await bekle(600);
      if (process.argv.includes("--yaz")) await t.foto(path.join(KOK, "docs/kabul-testi-ekim.webp"));
      return t.calistir("[...document.querySelectorAll('.olcu')].slice(0, 4).map((o) => `${o.querySelector('span').textContent} ${o.querySelector('strong').textContent}`).join(', ').replace(/\\u00a0/g, ' ')");
    });
    await sina("H", "'Nasıl hesaplandı?' penceresi tekrar alımı payı ve paydasıyla yazar", "1 ÷ 1 = %100", "Tarayıcı, #/panel; ikinci görüntü", async () => {
      await t.boyut(1440, 1150);
      await t.calistir("[...document.querySelectorAll('button')].find((d) => d.textContent === 'Nasıl hesaplandı?').click()");
      await t.olana("document.querySelector('dialog[open]')");
      await bekle(500);
      if (process.argv.includes("--yaz")) await t.foto(path.join(KOK, "docs/kabul-testi-hesap.webp"));
      const metin = (await t.calistir("document.querySelector('dialog[open]').innerText")).replace(/\u00a0/g, " ");
      await t.calistir("document.querySelector('dialog[open]').close()");
      await t.boyut(1440);
      return metin.match(/Tekrar alım[\s\S]*?(\d+ ÷ \d+ = %[\d,]+)/)?.[1] ?? `Bulunamadı: ${metin.slice(0, 300)}`;
    });
    await sina("H", "Son 7 gün seçilince boş dönem anlaşılır yazar", "0 ₺ yazar, NaN yok", "Tarayıcı, dönem seçimi", async () => {
      await t.calistir("document.querySelector('#icerik input[type=radio][value=\"7\"]').click()");
      await bekle(900);
      const metin = (await t.calistir("document.querySelector('#icerik').innerText")).replace(/\u00a0/g, " ");
      return `${/(^|\s)0 ₺/.test(metin) ? "0 ₺ yazar" : "0 ₺ yok"}, ${/NaN|undefined|Infinity/.test(metin) ? "NaN var" : "NaN yok"}`;
    });
    const ekranlar = await t.calistir("[...document.querySelectorAll('.yan .menu a')].map((a) => [a.hash, a.textContent.trim()])");
    await sina("H", "Sekiz ekran menüden açılır, hata çıkmaz", "8 ekran, 0 hata", "Tarayıcı, menü bağlantıları", async () => {
      let acilan = 0;
      for (const [adres, ad] of ekranlar) {
        await t.calistir(`document.querySelector('.yan .menu a[href="${adres}"]').click()`);
        await t.olana(`document.querySelector('h1').textContent === ${JSON.stringify(ad)} && ${HAZIR}`);
        await bekle(150);
        if (!(await t.calistir("Boolean(document.querySelector('#icerik .hata'))"))) acilan++;
      }
      return `${acilan} ekran, ${tarayiciHatasi.length} hata`;
    });
    await sina("H", "Müşteri araması süzer", "Yalnızca Test C2", "Tarayıcı, #/musteriler", async () => {
      await t.calistir("location.hash = '#/musteriler'");
      await t.olana(`document.querySelector('h1').textContent === 'Müşteriler' && document.querySelector('#icerik input[type=search]')`);
      await t.calistir("(() => { const g = document.querySelector('#icerik input[type=search]'); g.value = 'C2'; g.dispatchEvent(new Event('input', { bubbles: true })); })()");
      await bekle(600);
      const metin = await t.calistir("document.querySelector('#icerik').innerText");
      return `Yalnızca ${["C1", "C2", "C3", "C4"].filter((x) => metin.includes(`Test ${x}`)).map((x) => `Test ${x}`).join(", ")}`;
    });
    await sina("H", "Yenileyince aynı ekran kalır", "Müşteriler", "Tarayıcı, sayfa yenileme", async () => { await t.yenile(); await bekle(300); await t.olana(`document.querySelector('h1') && ${HAZIR}`); return t.calistir("document.querySelector('h1').textContent"); });
    await sina("H", "Sekiz ekran dört genişlikte yana taşmaz", "32 görünüm, 0 taşma", `Tarayıcı, ${GOZ.join(", ")} piksel`, async () => {
      let say = 0;
      const tasan = [];
      for (const en of GOZ) {
        await t.boyut(en);
        for (const [adres, ad] of ekranlar) {
          await t.calistir(`location.hash = ${JSON.stringify(adres)}`);
          await t.olana(`document.querySelector('h1').textContent === ${JSON.stringify(ad)} && ${HAZIR}`);
          await bekle(120);
          say++;
          if (await t.calistir("document.documentElement.scrollWidth > innerWidth")) tasan.push(`${ad} ${en}`);
        }
      }
      return `${say} görünüm, ${tasan.length} taşma${tasan.length ? ` (${tasan.join(", ")})` : ""}`;
    });
    await sina("H", "Baskı Personeli yalnızca kendi ekranlarını görür, tutar görmez", "Siparişler: ₺ yok, Teklifler: ₺ yok", "Tarayıcı, ikinci oturum, iki ekran da açıldı", async () => {
      await t.boyut(1440);
      await paneleGir(t, "atolye");
      const sonuc = [];
      for (const [adres, ad] of await t.calistir("[...document.querySelectorAll('.yan .menu a')].map((a) => [a.hash, a.textContent.trim()])")) {
        await t.calistir(`location.hash = ${JSON.stringify(adres)}`);
        await t.olana(`document.querySelector('h1').textContent === ${JSON.stringify(ad)} && ${HAZIR}`);
        await bekle(400);
        sonuc.push(`${ad}: ${(await t.calistir("document.body.innerText")).includes("₺") ? "₺ var" : "₺ yok"}`);
      }
      return sonuc.join(", ");
    });
  }

  console.log("\nI. Otomatik kontroller ve kapsam dışı");
  const crm = await kurallar;
  await sina("I", "CRM iş kuralları", "0 FAIL", `tools/crm-kontrol.mjs, ${crm.c.match(/^PASS/gm)?.length ?? 0} kontrol`, () => (crm.kod === 0 ? "0 FAIL" : `${crm.c.match(/^FAIL.*/gm)?.join("; ") ?? "çalışmadı"}`));
  calismadi("I", "Mesajın Gmail'e düşmesi", "E-posta gelir", "Test sırasında gerçek e-posta gönderilmez; e-posta ayarı bilerek kapalıdır");
  calismadi("I", "Safari, Firefox ve gerçek telefon", "Ekranlar açılır", "Bu bilgisayarda yalnızca Chrome ile denendi; telefon genişliği taklit edildi");
} catch (h) {
  await sina("X", "Senaryo sonuna kadar yürür", "Tamamlandı", "Sunucu ve senaryo", () => { throw h; });
} finally {
  ws?.close();
  tarayici?.kill();
  if (sunucu?.exitCode === null) await sunucuKapat();
  await bekle(400);
  try { fs.rmSync(klasor, { recursive: true, force: true, maxRetries: 8, retryDelay: 200 }); } catch { console.log(`Geçici klasör silinemedi: ${klasor}`); }
}

const git = (...k) => execFileSync("git", k, { cwd: KOK, encoding: "utf8" }).trim();
const surum = () => `\`${git("rev-parse", "--short", "HEAD")}\` (${git("log", "-1", "--format=%s").split(/[:(]/)[0].trim()})${git("status", "--porcelain", "--", "sunucu", "crm", "website", "database") ? " ve commit edilmemiş değişiklikler" : ", site ve CRM kodunda commit edilmemiş değişiklik yok"}`;
const say = (s) => satirlar.filter((x) => x.sonuc === s).length, ozet = `${say("PASS")} PASS, ${say("FAIL")} FAIL, ${say("NOT RUN")} NOT RUN`;
if (process.argv.includes("--yaz")) {
  const BOLUM = { A: "Hocanın Ekim örneği", B: "Boş dönem ve filtre", C: "Rol ve oturum", D: "Geçersiz giriş", E: "İptal ve iade", F: "Yedek dönüşü", J: "Bütünleştirme ve JSON yedeği", G: "Destek ve müşteri izolasyonu", H: "Ekranda", I: "Otomatik kontroller ve kapsam dışı", X: "Yarıda kalan" };
  const dosya = path.join(KOK, "docs/kabul-testi.md"), hucre = (m) => String(m).replaceAll("|", "\\|").replaceAll("\n", " ");
  const tablo = Object.entries(BOLUM).filter(([h]) => satirlar.some((s) => s.grup === h)).map(([h, ad]) => `### ${ad}\n\n| No | Adım | Beklenen | Gerçekleşen | Kanıt | Sonuç |\n|---|---|---|---|---|---|\n${satirlar.filter((s) => s.grup === h).map((s) => `| ${[s.no, s.adim, s.beklenen, s.gercek, s.kanit, `**${s.sonuc}**`].map(hucre).join(" | ")} |`).join("\n")}`).join("\n\n");
  const metin = fs.readFileSync(dosya, "utf8"), yeni = `<!-- sonuc:bas -->\n**${ozet}.** Çalıştırma: ${new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Istanbul" }).format(new Date())}, ${process.platform === "win32" ? "Windows" : process.platform}, Node ${process.versions.node}. Sınanan sürüm: ${surum()}.\n\n${tablo}\n<!-- sonuc:son -->`;
  fs.writeFileSync(dosya, metin.replace(/<!-- sonuc:bas -->[\s\S]*<!-- sonuc:son -->/, () => yeni));
}
console.log(`\n${ozet} (${Math.round((Date.now() - basladi) / 1000)} sn)`);
process.exit(say("FAIL") ? 1 : 0);
