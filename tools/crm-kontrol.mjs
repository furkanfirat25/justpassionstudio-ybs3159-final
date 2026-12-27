// CRM'in veri kurallarını geçici bir veritabanında sınar; gerçek kayıtlara dokunmaz.
// Kullanım: node tools/crm-kontrol.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const klasor = fs.mkdtempSync(path.join(os.tmpdir(), "crm-kontrol-"));
process.env.VERITABANI = path.join(klasor, "deneme.db");
process.env.GMAIL_ADRES = process.env.GMAIL_UYGULAMA_SIFRESI = ""; // deneme sırasında e-posta gitmez

let hata = 0;
const bak = (ad, gecti, ayrinti = "") => { if (!gecti) hata++; console.log(`${gecti ? "PASS" : "FAIL"}  ${ad}${gecti || ayrinti === "" ? "" : ` (${ayrinti})`}`); };
const reddeder = (ad, is) => { let e; try { is(); } catch (x) { e = x; } bak(ad, /constraint/i.test(e?.message ?? ""), e?.message ?? "kabul edildi"); };

/* --- CRM'den önceki veritabanı: iki eski tablo, birer kayıt --- */
const eski = new DatabaseSync(process.env.VERITABANI);
eski.exec(`CREATE TABLE mesajlar (id INTEGER PRIMARY KEY AUTOINCREMENT, ad TEXT NOT NULL, eposta TEXT NOT NULL, konu TEXT NOT NULL, mesaj TEXT NOT NULL, durum TEXT NOT NULL DEFAULT 'yeni', eposta_durumu TEXT NOT NULL DEFAULT 'kapali', kvkk_zamani TEXT NOT NULL, olusturma TEXT NOT NULL);
  CREATE TABLE teklifler (id INTEGER PRIMARY KEY AUTOINCREMENT, ad TEXT NOT NULL, eposta TEXT NOT NULL, telefon TEXT, kalip TEXT NOT NULL, renk TEXT NOT NULL, baski TEXT NOT NULL, teslim TEXT, aciklama TEXT, durum TEXT NOT NULL DEFAULT 'yeni', eposta_durumu TEXT NOT NULL DEFAULT 'kapali', kvkk_zamani TEXT NOT NULL, olusturma TEXT NOT NULL);`);
const an = new Date().toISOString(), once = (gun) => new Date(Date.now() - gun * 86400000).toISOString();
eski.prepare("INSERT INTO mesajlar (ad, eposta, konu, mesaj, kvkk_zamani, olusturma) VALUES ('Müşteri A', 'A@ornek.test', 'diger', 'Eski bir mesaj', ?, ?)").run(an, an);
eski.prepare("INSERT INTO teklifler (ad, eposta, kalip, renk, baski, kvkk_zamani, olusturma) VALUES ('Müşteri A', 'a@ornek.test', 'polo-yaka', 'siyah', 'dtg', ?, ?)").run(an, an);
eski.prepare("INSERT INTO mesajlar (ad, eposta, konu, mesaj, kvkk_zamani, olusturma) VALUES ('Müşteri Eski', 'eski@ornek.test', 'diger', 'Süresi dolan mesaj', ?, ?)").run(once(400), once(400));
eski.close();

const { vt, birlikte, mesajAl } = await import("../sunucu/iletisim.mjs");
const { teklifAl } = await import("../sunucu/teklif.mjs");
const bir = (sql, ...d) => vt.prepare(sql).get(...d);
const yap = (sql, ...d) => vt.prepare(sql).run(...d);

console.log("\nEski kayıtlar");
bak("Eski mesaj ve teklif korunur", bir("SELECT count(*) n FROM mesajlar").n === 1 && bir("SELECT count(*) n FROM teklifler").n === 1);
bak("İkisi aynı müşteriye bağlanır", bir("SELECT m.musteri_id = t.musteri_id AS ayni FROM mesajlar m, teklifler t").ayni === 1);
bak("1 yılı dolan mesaj, müşteri kaydıyla birlikte silinir", bir("SELECT count(*) n FROM musteriler").n === 1);

console.log("\nSite formları");
const teklif = { ad: "Müşteri B", eposta: "b@ornek.test", telefon: "0500 000 00 00", kalip: "regular-tisort", renk: "siyah", baski: "dtf", bedenler: { M: 2, L: 1 }, kvkk: true };
bak("Teklif kaydedilir", teklifAl(teklif, "deneme").durum === 201);
bak("Mesaj kaydedilir", mesajAl({ ad: "Başka Ad", eposta: "B@ornek.test", konu: "toplu", mesaj: "Toplu sipariş soruyorum.", kvkk: true }, "deneme").durum === 201);
const b = bir("SELECT * FROM musteriler WHERE eposta = 'b@ornek.test'");
bak("Aynı e-posta tek müşteri olur, adı değişmez", b?.ad === "Müşteri B" && bir("SELECT count(*) n FROM musteriler").n === 2);
bak("Siteden gelen kayıt sentetik değildir", b?.sentetik === 0 && b?.kaynak === "site");
bak("KVKK onayı kampanya izni yaratmaz", bir("SELECT count(*) n FROM izinler").n === 0);

console.log("\nTablo kuralları");
bak("Katalogda 18 ürün var", bir("SELECT count(*) n FROM urunler").n === 18);
const siparis = (s) => Number(yap(`INSERT INTO siparisler (musteri_id, teklif_id, teslimat, sehir, takip_no, asama, siparis_zamani, teslim_zamani, iptal_zamani) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  s.musteri ?? b.id, s.teklif ?? null, s.teslimat ?? "dukkan", s.sehir ?? null, s.takip ?? null, s.asama ?? "onaylandi", s.siparis ?? once(5), s.teslim ?? null, s.iptal ?? null).lastInsertRowid);
const kalem = (no, { adet = 1, fiyat = 52000, iade = 0, urun = "regular-tisort-dtf" } = {}) =>
  yap("INSERT INTO siparis_kalemleri (siparis_id, urun_id, renk, beden, adet, birim_fiyat, iade_adet, iade_zamani) VALUES (?, ?, 'siyah', 'M', ?, ?, ?, ?)", no, urun, adet, fiyat, iade, iade ? an : null);
const s1 = siparis({ teklif: 2 });
kalem(s1, { adet: 3 });
bak("Dükkân ve kargo siparişi açılır", s1 > 0 && siparis({ teslimat: "kargo", sehir: "İzmir", takip: "ORNEK-1", asama: "kargoda" }) > 0);
reddeder("Dükkân siparişi kargoya verilemez", () => siparis({ asama: "kargoda" }));
reddeder("Takip numarası olmadan kargoda olamaz", () => siparis({ teslimat: "kargo", sehir: "İzmir", asama: "kargoda" }));
reddeder("Kargoda şehir zorunludur", () => siparis({ teslimat: "kargo" }));
reddeder("Teslim zamanı olmadan teslim edilemez", () => siparis({ asama: "teslim_edildi" }));
reddeder("Teslim, siparişten önce olamaz", () => siparis({ asama: "teslim_edildi", teslim: once(9) }));
reddeder("Bir teklif iki siparişe dönemez", () => siparis({ teklif: 2 }));
reddeder("Olmayan müşteriye sipariş açılamaz", () => siparis({ musteri: 999 }));
reddeder("Olmayan ürün satılamaz", () => kalem(s1, { urun: "yok" }));
reddeder("İade, satılan adedi aşamaz", () => kalem(s1, { urun: "polo-yaka-dtf", adet: 1, iade: 2 }));
reddeder("Siparişi olan müşteri silinemez", () => yap("DELETE FROM musteriler WHERE id = ?", b.id));
reddeder("Çözüm zamanı olmadan talep çözülemez", () => yap("INSERT INTO destek_talepleri (musteri_id, konu, durum, acilis) VALUES (?, 'Deneme', 'cozuldu', ?)", b.id, an));
yap("UPDATE urunler SET liste_fiyati = 99900 WHERE id = 'regular-tisort-dtf'");
bak("Katalog fiyatı değişince satış fiyatı değişmez", bir("SELECT birim_fiyat f FROM siparis_kalemleri WHERE siparis_id = ?", s1).f === 52000);
yap("DELETE FROM teklifler WHERE id = 2");
bak("Teklif silinince sipariş kalır", bir("SELECT teklif_id FROM siparisler WHERE id = ?", s1)?.teklif_id === null);
bak("Bağlantılar sağlam", vt.prepare("PRAGMA foreign_key_check").all().length === 0);

console.log("\nÖrnek veri");
const ornek = await import("../database/ornek-veri.mjs");
const gercek = () => JSON.stringify(["musteriler", "teklifler", "mesajlar", "siparisler"].map((t) => vt.prepare(`SELECT * FROM ${t} WHERE sentetik = 0`).all()));
const onceki = gercek();
const katalog = new Map(vt.prepare("SELECT id, liste_fiyati FROM urunler").all().map((u) => [u.id, u.liste_fiyati]));
const imza = ornek.yukle(vt, birlikte);
bak("Aynı tohum aynı veriyi üretir", ornek.uret({ urunler: katalog }).imza === imza);
bak("Yeniden yüklenince kayıtlar çoğalmaz", ornek.yukle(vt, birlikte) === imza && bir("SELECT count(*) n FROM musteriler WHERE sentetik = 1").n === 800);
bak("Gerçek kayıtlar değişmez", gercek() === onceki);
const p = ornek.profil(vt);
bak("Yaklaşık 2.500 sipariş", p.siparis >= 2300 && p.siparis <= 2700, p.siparis);
bak("İptal oranı %3-6", p.iptal >= 0.03 && p.iptal <= 0.06, p.iptal);
bak("Örnek müşteride iletişim bilgisi yoktur", bir("SELECT count(*) n FROM musteriler WHERE sentetik = 1 AND (eposta IS NOT NULL OR telefon IS NOT NULL OR ad NOT GLOB 'Müşteri [0-9][0-9][0-9][0-9]')").n === 0);
bak("Örnek kayıtlarda bağlantılar sağlam", vt.prepare("PRAGMA foreign_key_check").all().length === 0);

vt.close();
fs.rmSync(klasor, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
console.log(hata ? `\n${hata} kontrol başarısız.` : "\nBütün kontroller geçti.");
process.exit(hata ? 1 : 0);
