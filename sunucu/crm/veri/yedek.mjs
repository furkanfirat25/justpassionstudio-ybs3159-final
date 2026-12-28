// Yedek alma ve geri yükleme. Geri yükleme bütün kayıtları tek işlemde değiştirir: ya hepsi yazılır ya hiçbiri.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { vt, birlikte, suresiDolaniSil } from "../../iletisim.mjs";
import { BICIM, SURUM, TABLOLAR, GUVENLIK_KOPYASI, kayitYeri, yedekDenetle } from "../kurallar/yedek.mjs";

const ADLAR = Object.keys(TABLOLAR);
const SEMA = Object.fromEntries(ADLAR.map((t) => {
  const s = vt.prepare(`PRAGMA table_info(${t})`).all();
  return [t, {
    sutunlar: s.map((x) => ({ ad: x.name, tur: x.type, bosOlmaz: x.notnull === 1 || x.pk > 0 })),
    anahtar: s.filter((x) => x.pk).sort((a, b) => a.pk - b.pk).map((x) => x.name),
    baglar: vt.prepare(`PRAGMA foreign_key_list(${t})`).all().map((b) => ({ sutun: b.from, tablo: b.table }))
  }];
}));
const oku = Object.fromEntries(ADLAR.map((t) => [t, vt.prepare(`SELECT ${SEMA[t].sutunlar.map((s) => s.ad).join(", ")} FROM ${t} ORDER BY ${SEMA[t].anahtar.join(", ")}`)]));
const yaz = Object.fromEntries(ADLAR.map((t) => [t, vt.prepare(`INSERT INTO ${t} (${SEMA[t].sutunlar.map((s) => s.ad).join(", ")}) VALUES (${SEMA[t].sutunlar.map((s) => `:${s.ad}`).join(", ")})`)]));
const katalog = vt.prepare("SELECT id, kalip, baski FROM urunler"), fiyatYaz = vt.prepare("UPDATE urunler SET liste_fiyati = :liste_fiyati, aktif = :aktif WHERE id = :id");
const calisanlar = vt.prepare("SELECT id, ad, rol FROM kullanicilar ORDER BY id");
const ozetle = vt.prepare(`SELECT
  (SELECT count(*) FROM musteriler) musteri, (SELECT count(*) FROM siparisler) siparis, (SELECT count(*) FROM siparisler WHERE asama NOT IN ('iptal', 'iade')) gecerli,
  (SELECT coalesce(sum((k.adet - k.iade_adet) * k.birim_fiyat), 0) FROM siparis_kalemleri k JOIN siparisler s ON s.id = k.siparis_id WHERE s.asama NOT IN ('iptal', 'iade')) satis,
  (SELECT count(*) FROM teklifler) teklif, (SELECT count(*) FROM mesajlar) mesaj, (SELECT count(*) FROM destek_talepleri) talep, (SELECT count(*) FROM kampanyalar) kampanya,
  (SELECT count(*) FROM tasarimlar WHERE icerik IS NOT NULL) dosya`);
export const kayitOzeti = () => ({ ...ozetle.get() });

const kayitlar = () => Object.fromEntries(ADLAR.map((t) => [t, oku[t].all().map((k) => (k.icerik ? { ...k, icerik: Buffer.from(k.icerik).toString("base64") } : { ...k }))]));
const imzala = (tablolar) => createHash("sha256").update(JSON.stringify(tablolar)).digest("hex");

export function yedekAl() {
  const tablolar = kayitlar();
  return { bicim: BICIM, surum: SURUM, alindi: new Date().toISOString(), sayilar: Object.fromEntries(ADLAR.map((t) => [t, tablolar[t].length])), calisanlar: calisanlar.all().map((c) => ({ ...c })), tablolar };
}

// Sayılar aynı kalsa da içerik değişmiş olabilir: geri yüklemede silinecek, geri gelecek ve eski hâline dönecek kayıtlar tek tek karşılaştırılır.
function farklar(simdi, dosyada) {
  const f = { silinecek: 0, gelecek: 0, donecek: 0 };
  for (const t of ADLAR) {
    const kimlik = (k) => SEMA[t].anahtar.map((a) => k[a]).join("\u0000"), metin = (k) => JSON.stringify(SEMA[t].sutunlar.map((s) => k[s.ad]));
    const eski = new Map(simdi[t].map((k) => [kimlik(k), metin(k)]));
    for (const k of dosyada[t]) { const e = eski.get(kimlik(k)); if (e === undefined) f.gelecek++; else if (e !== metin(k)) f.donecek++; eski.delete(kimlik(k)); }
    f.silinecek += eski.size;
  }
  return f;
}

const ret = (durum, mesaj, ek = {}) => ({ durum, veri: { mesaj, ...ek } });
const GERI_AL = Symbol("yalnızca deneme");

// Kayıtları siler, dosyadakileri yazar, süresi dolanları ayıklar. Veritabanının kendi kuralları (CHECK, UNIQUE, bağlantı) her satırda çalışır.
function degistir(g) {
  const simdiki = new Map(calisanlar.all().map((c) => [c.id, c.ad])), ayni = new Set(g.calisanlar.filter((c) => simdiki.get(c.id) === c.ad).map((c) => c.id));
  const urunler = new Map(katalog.all().map((u) => [u.id, u]));
  for (const t of [...ADLAR].reverse()) if (t !== "urunler") vt.exec(`DELETE FROM ${t}`);
  for (const t of ADLAR) {
    const kisiler = SEMA[t].baglar.filter((b) => b.tablo === "kullanicilar").map((b) => b.sutun);
    g.tablolar[t].forEach((satir, i) => {
      const k = { ...satir };
      for (const s of kisiler) if (!ayni.has(k[s])) k[s] = null; // başka bilgisayarın 2 numaralı çalışanı buradaki 2 numara değildir
      if (k.icerik) k.icerik = Buffer.from(k.icerik, "base64");
      try {
        if (t !== "urunler") { yaz[t].run(k); return; }
        const u = urunler.get(k.id);
        if (u?.kalip !== k.kalip || u.baski !== k.baski) throw new Error("constraint: katalogda olmayan ürün");
        fiyatYaz.run({ id: k.id, liste_fiyati: k.liste_fiyati, aktif: k.aktif });
      } catch (e) {
        if (!/constraint/i.test(e.message)) throw e;
        e.yer = { yer: kayitYeri(t, i, satir), sorun: /UNIQUE/.test(e.message) ? "Tek olması gereken bir bilgi iki kayıtta geçiyor." : "Bilgiler birbiriyle çelişiyor ya da izin verilen değerlerin dışında." };
        throw e;
      }
    });
  }
  const once = kayitOzeti();
  suresiDolaniSil();
  const sonra = kayitOzeti();
  return { ...sonra, ayiklanan: ["musteri", "teklif", "mesaj", "dosya"].reduce((t, a) => t + once[a] - sonra[a], 0) };
}

const SAAT = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "medium" });
// Geri dönmek istenirse aynı ekrandan yüklenebilsin diye kopya da yedek biçimindedir. Veritabanının yanında durur, depoya girmez.
function guvenlikKopyasi(yedek) {
  const { file } = vt.prepare("PRAGMA database_list").get(), klasor = path.join(path.dirname(file), "yedekler");
  fs.mkdirSync(klasor, { recursive: true });
  const ad = `yukleme-oncesi-${SAAT.format(new Date(yedek.alindi)).replace(" ", "-").replaceAll(":", "")}.json`;
  fs.writeFileSync(path.join(klasor, ad), JSON.stringify(yedek));
  for (const eski of fs.readdirSync(klasor).filter((d) => /^yukleme-oncesi-.+\.json$/.test(d)).sort().slice(0, -GUVENLIK_KOPYASI)) fs.rmSync(path.join(klasor, eski));
  return ad;
}

function dene(govde, bitir) {
  const { sayi, sorunlar } = yedekDenetle(govde?.yedek, SEMA);
  if (sayi) return ret(422, "Bu dosya yüklenemez. Kayıtların değişmedi.", { sayi, sorunlar });
  let sonuc;
  try {
    birlikte(() => { sonuc = bitir(() => degistir(govde.yedek)); });
  } catch (e) {
    if (e === GERI_AL) return sonuc;
    if (e.yer) return ret(422, "Bu dosya yüklenemez. Kayıtların değişmedi.", { sayi: 1, sorunlar: [e.yer] });
    throw e;
  }
  return sonuc;
}

// Dosyayı gerçekten yükler, sonucu hesaplar ve geri alır. `imza` o anki kayıtların özetidir; yükleme ancak aynı kayıtların üstüne yapılır.
export const yedekDene = (govde) => {
  const simdi = kayitOzeti(), eldeki = kayitlar(), imza = imzala(eldeki);
  let sonuc;
  const y = dene(govde, (is) => { sonuc = { durum: 200, veri: { alindi: govde.yedek.alindi, simdi, fark: farklar(eldeki, govde.yedek.tablolar), dosyada: is(), imza } }; throw GERI_AL; });
  return sonuc ?? y;
};

export const yedekYukle = (govde) => dene(govde, (is) => {
  const once = yedekAl();
  if (govde.imza !== imzala(once.tablolar)) return ret(409, "Dosyayı seçtiğinden beri yeni bir kayıt geldi. Dosyayı yeniden seç, son hâliyle karşılaştır.");
  const kopya = guvenlikKopyasi(once);
  return { durum: 200, veri: { kopya, ozet: is() } };
});
