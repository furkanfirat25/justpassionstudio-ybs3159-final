// İletişim formu: mesajı denetler, veritabanına yazar, atölyenin e-postasına haber verir.
// Veritabanı Node'un içindeki SQLite'tır; paket gerekmez. Dosya depoya girmez (.gitignore).
// E-posta için .env dosyasında GMAIL_ADRES ve GMAIL_UYGULAMA_SIFRESI gerekir. Yoksa mesaj yalnızca kaydedilir.
import fs from "node:fs";
import path from "node:path";
import tls from "node:tls";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const KLASOR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "database");
const SMTP = process.env.SMTP_SUNUCU || "smtp.gmail.com:465";
const GMAIL = (process.env.GMAIL_ADRES || "").trim();
const SIFRE = (process.env.GMAIL_UYGULAMA_SIFRESI || "").replace(/\s/g, ""); // Google boşluklu gösterir
const SAATLIK_MESAJ = 8; // kişi başı; formun doldurulup boğulmasını önler

export const KONULAR = { siparis: "Tek ya da birkaç ürün", toplu: "Toplu sipariş", baski: "Baskı ve nakış", diger: "Başka bir konu" };

const vt = new DatabaseSync(process.env.VERITABANI || path.join(KLASOR, "justpassion.db"));
vt.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 3000;");
vt.exec(fs.readFileSync(path.join(KLASOR, "schema.sql"), "utf8"));
const ekle = vt.prepare("INSERT INTO mesajlar (ad, eposta, konu, mesaj, eposta_durumu, kvkk_zamani, olusturma) VALUES (?, ?, ?, ?, ?, ?, ?)");
const epostaDurumu = vt.prepare("UPDATE mesajlar SET eposta_durumu = ? WHERE id = ?");

// KVKK metnindeki söz (iletisim.html): mesaj en fazla 1 yıl saklanır. Açılışta ve günde bir denetlenir.
const SAKLAMA_GUNU = 365;
const eskiyiSil = vt.prepare("DELETE FROM mesajlar WHERE olusturma < ?");
const suresiDolaniSil = () => eskiyiSil.run(new Date(Date.now() - SAKLAMA_GUNU * 86400000).toISOString());
suresiDolaniSil();
setInterval(suresiDolaniSil, 86400000).unref();

const gelenler = new Map(); // ip → son bir saatteki mesaj zamanları

// Tarayıcıdaki denetimin aynısı (website/js/iletisim.js); tarayıcı atlansa da burada durur.
function denetle(g) {
  const tekSatir = (d) => (typeof d === "string" ? d.replace(/\s+/g, " ").trim() : "");
  const v = { ad: tekSatir(g?.ad), eposta: tekSatir(g?.eposta), konu: tekSatir(g?.konu), mesaj: typeof g?.mesaj === "string" ? g.mesaj.trim() : "" };
  const h = {};
  if (v.ad.length < 2) h.ad = "Adını yaz.";
  else if (v.ad.length > 80) h.ad = "Ad en fazla 80 karakter olabilir.";
  if (!v.eposta) h.eposta = "E-posta adresini yaz.";
  else if (v.eposta.length > 120 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(v.eposta)) h.eposta = "E-posta adresi eksik görünüyor. Örnek: ad@ornek.com";
  if (!Object.hasOwn(KONULAR, v.konu)) h.konu = "Bir konu seç.";
  if (v.mesaj.length < 10) h.mesaj = "Mesajını biraz daha aç, en az 10 karakter yaz.";
  else if (v.mesaj.length > 1500) h.mesaj = "Mesaj en fazla 1500 karakter olabilir.";
  if (g?.kvkk !== true) h.kvkk = "Göndermek için aydınlatma metnini okuduğunu işaretle.";
  return { v, h };
}

// Yanıt { durum, veri } biçimindedir; HTTP tarafı just-ai.mjs'tedir.
export function mesajAl(govde, ip) {
  // Tuzak alanı insan görmez; doluysa gönderen bottur.
  if (govde?.web_sitesi) return { durum: 400, veri: { kod: "gecersiz", mesaj: "Mesaj gönderilemedi. Bize WhatsApp'tan yazabilirsin." } };
  const { v, h } = denetle(govde);
  if (Object.keys(h).length) return { durum: 422, veri: { kod: "eksik", mesaj: "İşaretli alanları düzelt.", hatalar: h } };

  const simdi = Date.now();
  for (const [k, z] of gelenler) if (z.every((t) => simdi - t > 3600000)) gelenler.delete(k);
  const son = (gelenler.get(ip) ?? []).filter((t) => simdi - t < 3600000);
  if (son.length >= SAATLIK_MESAJ) return { durum: 429, veri: { kod: "sinir", mesaj: "Kısa sürede çok mesaj geldi. Bir saat sonra yeniden dene ya da WhatsApp'tan yaz." } };

  const an = new Date(simdi).toISOString();
  const acik = !!(GMAIL && SIFRE);
  const id = Number(ekle.run(v.ad, v.eposta, v.konu, v.mesaj, acik ? "bekliyor" : "kapali", an, an).lastInsertRowid);
  gelenler.set(ip, [...son, simdi]);
  const no = `M-${1000 + id}`;
  if (acik) epostaGonder(id, no, v); // ziyaretçi e-postayı beklemez; mesaj zaten kayıtlı
  return { durum: 201, veri: { kod: "kaydedildi", no } };
}

async function epostaGonder(id, no, v) {
  let durum = "gonderilemedi";
  try {
    const metin = `${v.mesaj}\n\n${v.ad}\n${v.eposta}\nKonu: ${KONULAR[v.konu]}\nKayıt: ${no}`;
    await gmailGonder(`${no} · ${KONULAR[v.konu]} · ${v.ad}`, metin, v.eposta);
    durum = "gonderildi";
  } catch (e) { console.error(`E-posta gönderilemedi (${no}): ${e.message || e.code}`); }
  epostaDurumu.run(durum, id);
}

// Türkçe konu satırı RFC 2047'ye göre 39 baytlık parçalar hâlinde kodlanır.
function konuKodla(konu) {
  const parcalar = [""];
  for (const h of konu) {
    if (Buffer.byteLength(parcalar.at(-1) + h) > 39) parcalar.push("");
    parcalar[parcalar.length - 1] += h;
  }
  return parcalar.map((p) => `=?UTF-8?B?${Buffer.from(p).toString("base64")}?=`).join("\r\n ");
}

// Atölye Gmail hesabından kendine yazar; "Yanıtla" denince yanıt müşteriye gider.
async function gmailGonder(konu, metin, yanitAdresi) {
  const [host, port] = SMTP.split(":");
  const soket = tls.connect({ host, port: Number(port), servername: host });
  soket.on("error", () => { /* hata aşağıdaki okumada yakalanır */ });
  soket.setTimeout(15000, () => soket.destroy(new Error("posta sunucusu yanıt vermedi")));
  try {
    const akis = soket[Symbol.asyncIterator]();
    let tampon = "";
    // Sunucu çok satırlı yanıtın son satırını "250 " (boşluklu) ile bitirir.
    const bekle = async (kod) => {
      for (;;) {
        while (!tampon.includes("\r\n")) {
          const { value, done } = await akis.next();
          if (done) throw new Error("bağlantı kapandı");
          tampon += value;
        }
        const son = tampon.indexOf("\r\n"), satir = tampon.slice(0, son);
        tampon = tampon.slice(son + 2);
        if (satir[3] === "-") continue;
        if (!satir.startsWith(kod)) throw new Error(satir.startsWith("535") ? "Gmail adresi ya da uygulama şifresi yanlış" : satir.slice(0, 120));
        return;
      }
    };
    const yaz = (komut, kod) => { soket.write(`${komut}\r\n`); return bekle(kod); };
    await bekle("220");
    await yaz("EHLO justpassionstudio", "250");
    await yaz(`AUTH PLAIN ${Buffer.from(`\0${GMAIL}\0${SIFRE}`).toString("base64")}`, "235");
    await yaz(`MAIL FROM:<${GMAIL}>`, "250");
    await yaz(`RCPT TO:<${GMAIL}>`, "250");
    await yaz("DATA", "354");
    await yaz([
      `From: JustPassionStudio <${GMAIL}>`,
      `To: <${GMAIL}>`,
      ...(/^[\x21-\x7e]+$/.test(yanitAdresi) ? [`Reply-To: <${yanitAdresi}>`] : []),
      `Subject: ${konuKodla(konu)}`,
      `Date: ${new Date().toUTCString()}`,
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=utf-8",
      "Content-Transfer-Encoding: base64",
      "",
      Buffer.from(metin).toString("base64").match(/.{1,76}/g).join("\r\n"),
      "."
    ].join("\r\n"), "250");
    soket.write("QUIT\r\n");
  } finally { soket.end(); }
}
