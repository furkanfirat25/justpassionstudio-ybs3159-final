// Örnek (sentetik) veriyi 16 kontrolle denetler. Veritabanını yalnızca okur; gerçek kayıtların içeriğini yazmaz.
// Kullanım: node tools/veri-denetimi.mjs                  (başka dosya için VERITABANI=yol)
//           node tools/veri-denetimi.mjs --kendini-sina   (geçici kopyayı kasten bozar, hatalar yakalanıyor mu bakar)
// Çıkış kodu: 1 = FAIL var, 2 = FAIL yok ama çalışamayan kontrol var, 0 = hepsi geçti.
// Beklentiler yazılı belgelerden gelir (docs/veri-modeli.md, kpi-sozlugu.md, veri-profili.md), üretici koddan değil.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const KOK = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DOSYA = path.resolve(process.env.VERITABANI || path.join(KOK, "database", "justpassion.db"));

// Dönem 1 Ocak – 27 Aralık 2026, Türkiye saatiyle (UTC+3). Bitiş hariçtir.
const BAS = "2025-12-31T21:00:00.000Z", BIT = "2026-12-27T21:00:00.000Z";
const FIYAT_ARTISI = "2026-06-30T21:00:00.000Z"; // 1 Temmuz: buradan önce fiyat yaklaşık %8 düşük
const GECERLI = "asama NOT IN ('iptal', 'iade')";
const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

// Kısa adlar yalnızca sentetik kayıtları gösterir. Sahibi olmayan kalem, beden ve izin de içeride kalır ki yakalansın.
const GORUNUM = {
  mus: "SELECT * FROM musteriler WHERE sentetik = 1",
  sip: "SELECT * FROM siparisler WHERE sentetik = 1",
  tek: "SELECT * FROM teklifler WHERE sentetik = 1",
  tem: "SELECT * FROM temaslar WHERE sentetik = 1",
  des: "SELECT * FROM destek_talepleri WHERE sentetik = 1",
  kal: "SELECT * FROM siparis_kalemleri WHERE siparis_id NOT IN (SELECT id FROM siparisler WHERE sentetik = 0)",
  bed: "SELECT * FROM teklif_bedenleri WHERE teklif_id NOT IN (SELECT id FROM teklifler WHERE sentetik = 0)",
  izn: "SELECT * FROM izinler WHERE musteri_id NOT IN (SELECT id FROM musteriler WHERE sentetik = 0)",
};
const ZAMANLAR = {
  mus: ["olusturma"], sip: ["siparis_zamani", "teslim_zamani", "iptal_zamani"], kal: ["iade_zamani"],
  tek: ["olusturma", "kvkk_zamani"], tem: ["zaman"], des: ["acilis", "ilk_yanit", "cozum"], izn: ["zaman"],
};

const sayi = (n, basamak = 0) => n.toLocaleString("tr-TR", { minimumFractionDigits: basamak, maximumFractionDigits: basamak });
const yuzde = (a, b) => (100 * a) / b;

// Ürün bilgisinin tek kaynağı products.js'tir. Sayfa olmadan çalışsın diye boş bir window ve document verilir.
function katalog() {
  const window = { matchMedia: () => ({ matches: false }) };
  const document = { querySelector: () => null };
  vm.runInNewContext(fs.readFileSync(path.join(KOK, "website/js/products.js"), "utf8"), { window, document });
  return window.UrunVerisi;
}

// veri-profili.md içindeki ay tablosu: ay → [geçerli sipariş, net satış ₺, alıcı]
function belgedekiAylar() {
  const metin = fs.readFileSync(path.join(KOK, "docs/veri-profili.md"), "utf8");
  return AYLAR.map((ay) => {
    const satir = metin.match(new RegExp(`^\\| ${ay}[^|]*\\|([^|]+)\\|([^|]+)\\|([^|]+)\\|`, "m"));
    if (!satir) throw new Error(`veri-profili.md içinde ${ay} satırı yok`);
    return satir.slice(1).map((x) => Number(x.replaceAll(".", "").trim()));
  });
}

function denetle(vt) {
  for (const [ad, sql] of Object.entries(GORUNUM)) vt.exec(`CREATE TEMP VIEW ${ad} AS ${sql}`);
  const hepsi = (sql) => vt.prepare(sql).all();
  const bir = (sql) => Object.values(vt.prepare(sql).get())[0];
  const sonuclar = [];

  // is(sorun, ara) görülen değeri döndürür. ara(): sorgu "no" sütunuyla hatalı kayıtları getirir, boş dönmesi beklenir.
  const kontrol = (ad, beklenen, is) => {
    const sorunlar = [];
    const sorun = (metin, adet = 1) => sorunlar.push({ metin, adet });
    const ara = (etiket, sql) => {
      const r = hepsi(sql);
      if (r.length) sorun(`${etiket}: ${r.length} kayıt, örnek no ${r.slice(0, 3).map((x) => x.no ?? "boş").join(", ")}`, r.length);
    };
    const s = { no: sonuclar.length + 1, ad, beklenen, sorunlar };
    try { s.gorulen = is(sorun, ara); s.sonuc = sorunlar.length ? "FAIL" : "PASS"; }
    catch (e) { s.gorulen = `çalışamadı: ${e.message}`; s.sonuc = "NOT RUN"; }
    sonuclar.push(s);
  };
  const aralik = (sorun, ad, deger, en_az, en_cok) => {
    if (!(deger >= en_az && deger <= en_cok)) sorun(`${ad} aralık dışında`); // boş (NaN) değer de buraya düşer
  };

  kontrol("Müşteri sayısı", "tam 800", (sorun) => {
    const n = bir("SELECT count(*) FROM mus");
    if (n !== 800) sorun("müşteri sayısı 800 değil");
    return sayi(n);
  });

  kontrol("Sipariş hacmi", "2.500 ± %5 (2.375–2.625)", (sorun) => {
    const n = bir("SELECT count(*) FROM sip");
    aralik(sorun, "sipariş sayısı", n, 2375, 2625);
    return `${sayi(n)} (geçerli ${sayi(bir(`SELECT count(*) FROM sip WHERE ${GECERLI}`))})`;
  });

  kontrol("Teklif talebi hacmi", "1.200 ± %5 (1.140–1.260)", (sorun) => {
    const n = bir("SELECT count(*) FROM tek");
    aralik(sorun, "teklif sayısı", n, 1140, 1260);
    return sayi(n);
  });

  kontrol("PK benzersizliği", "yinelenen ya da boş anahtar 0", (sorun, ara) => {
    const anahtarlar = {
      mus: "id", sip: "id", kal: "id", tek: "id", tem: "id", des: "id", izn: "id", bed: "teklif_id, beden", urunler: "id",
    };
    let n = 0;
    for (const [t, pk] of Object.entries(anahtarlar)) {
      n += bir(`SELECT count(*) FROM ${t}`);
      ara(`${t} yinelenen ${pk}`, `SELECT ${pk.split(",")[0]} AS no FROM ${t} GROUP BY ${pk} HAVING count(*) > 1 OR ${pk.split(",")[0]} IS NULL`);
    }
    // Anahtar olmasa da tek kalması gerekenler
    ara("aynı kalem iki kez", "SELECT min(id) AS no FROM kal GROUP BY siparis_id, urun_id, renk, beden HAVING count(*) > 1");
    ara("bir teklif iki siparişte", "SELECT teklif_id AS no FROM sip WHERE teklif_id IS NOT NULL GROUP BY teklif_id HAVING count(*) > 1");
    ara("aynı takip numarası", "SELECT min(id) AS no FROM sip WHERE takip_no IS NOT NULL GROUP BY takip_no HAVING count(*) > 1");
    return `9 tabloda ${sayi(n)} satır`;
  });

  kontrol("Zorunlu alanlar", "boş zorunlu alan, kalemsiz sipariş, bedensiz teklif 0", (sorun, ara) => {
    const zorunlu = {
      mus: "ad tur kaynak durum olusturma", urunler: "kalip baski ad liste_fiyati", sip: "musteri_id teslimat asama siparis_zamani",
      kal: "siparis_id urun_id adet birim_fiyat renk beden iade_adet", tek: "musteri_id ad eposta kalip renk baski durum olusturma",
      bed: "teklif_id beden adet", tem: "musteri_id tur ozet zaman", des: "musteri_id konu oncelik durum acilis", izn: "musteri_id kanal durum zaman",
    };
    let n = 0;
    for (const [t, alanlar] of Object.entries(zorunlu)) {
      for (const a of alanlar.split(" ")) { n++; ara(`${t}.${a} boş`, `SELECT ${t === "bed" ? "teklif_id" : "id"} AS no FROM ${t} WHERE ${a} IS NULL OR trim(${a}) = ''`); }
    }
    ara("kalemsiz sipariş", "SELECT id AS no FROM sip WHERE id NOT IN (SELECT siparis_id FROM kal WHERE siparis_id IS NOT NULL)");
    ara("bedensiz teklif", "SELECT id AS no FROM tek WHERE id NOT IN (SELECT teklif_id FROM bed WHERE teklif_id IS NOT NULL)");
    return `${n} alan ve 2 bağlı satır kuralı`;
  });

  kontrol("FK bütünlüğü", "kopuk bağ ve müşteri uyuşmazlığı 0", (sorun, ara) => {
    const baglar = [
      ["sip", "musteri_id", "musteriler"], ["sip", "teklif_id", "teklifler"], ["kal", "siparis_id", "siparisler"], ["kal", "urun_id", "urunler"],
      ["tek", "musteri_id", "musteriler"], ["bed", "teklif_id", "teklifler"], ["tem", "musteri_id", "musteriler"], ["tem", "kullanici_id", "kullanicilar"],
      ["des", "musteri_id", "musteriler"], ["des", "siparis_id", "siparisler"], ["des", "mesaj_id", "mesajlar"], ["des", "sorumlu_id", "kullanicilar"],
      ["izn", "musteri_id", "musteriler"],
    ];
    for (const [t, alan, ana] of baglar) {
      ara(`${t}.${alan} kopuk`, `SELECT ${t === "bed" ? "teklif_id" : "id"} AS no FROM ${t} WHERE ${alan} IS NOT NULL AND ${alan} NOT IN (SELECT id FROM ${ana})`);
    }
    ara("sipariş ile teklifin müşterisi farklı", "SELECT s.id AS no FROM sip s JOIN teklifler t ON t.id = s.teklif_id WHERE t.musteri_id IS NOT s.musteri_id");
    ara("destek ile siparişin müşterisi farklı", "SELECT d.id AS no FROM des d JOIN siparisler s ON s.id = d.siparis_id WHERE s.musteri_id <> d.musteri_id");
    for (const t of ["sip", "tek", "tem", "des"]) ara(`${t}: örnek kayıt gerçek müşteriye bağlı`, `SELECT x.id AS no FROM ${t} x JOIN musteriler m ON m.id = x.musteri_id WHERE m.sentetik = 0`);
    ara("gerçek sipariş örnek müşteriye bağlı", "SELECT s.id AS no FROM siparisler s JOIN mus m ON m.id = s.musteri_id WHERE s.sentetik = 0");
    return `${baglar.length} bağ ve 7 uyum kuralı`;
  });

  kontrol("Alan türleri", "tutar ve adet tamsayı, zaman YYYY-AA-GGTSS:DD:SS.mmmZ", (sorun, ara) => {
    for (const [t, a] of [["kal", "adet"], ["kal", "birim_fiyat"], ["kal", "iade_adet"], ["bed", "adet"], ["urunler", "liste_fiyati"]]) {
      ara(`${t}.${a} tamsayı değil`, `SELECT ${t === "bed" ? "teklif_id" : "id"} AS no FROM ${t} WHERE typeof(${a}) <> 'integer'`);
    }
    let n = 0;
    for (const [t, alanlar] of Object.entries(ZAMANLAR)) for (const a of alanlar) {
      const bozuk = hepsi(`SELECT id, ${a} AS z FROM ${t} WHERE ${a} IS NOT NULL`).filter(({ z }) => {
        n++;
        const d = new Date(z); // 31 Şubat gibi olmayan gün de geri çevrilince tutmaz
        return typeof z !== "string" || Number.isNaN(d.getTime()) || d.toISOString() !== z;
      });
      if (bozuk.length) sorun(`${t}.${a} biçimi bozuk: ${bozuk.length} kayıt, örnek no ${bozuk[0].id}`, bozuk.length);
    }
    return `5 sayı alanı, ${sayi(n)} zaman değeri`;
  });

  kontrol("Geçerli durumlar", "durumlar belgedeki listede, aşama zaman/teslimat/iade alanlarıyla uyumlu", (sorun, ara) => {
    const listeler = [
      ["mus", "durum", "aktif arsiv"], ["mus", "tur", "birey topluluk marka kurum"], ["sip", "teslimat", "dukkan kargo"],
      ["sip", "asama", "onaylandi tasarim_hazir baskida teslime_hazir kargoda teslim_edildi iptal iade"],
      ["tek", "durum", "yeni teklif_verildi onaylandi iptal"], ["des", "durum", "acik islemde cozuldu kapandi"],
      ["des", "oncelik", "dusuk normal acil"], ["izn", "durum", "verildi geri_alindi"], ["izn", "kanal", "eposta sms whatsapp"],
    ];
    for (const [t, a, degerler] of listeler) ara(`${t}.${a} liste dışı`, `SELECT id AS no FROM ${t} WHERE ${a} NOT IN ('${degerler.replaceAll(" ", "','")}')`);
    ara("teslim zamanı aşamayla uyumsuz", "SELECT id AS no FROM sip WHERE (asama IN ('teslim_edildi', 'iade')) <> (teslim_zamani IS NOT NULL)");
    ara("iptal zamanı aşamayla uyumsuz", "SELECT id AS no FROM sip WHERE (asama = 'iptal') <> (iptal_zamani IS NOT NULL)");
    ara("dükkân siparişinde kargo bilgisi", "SELECT id AS no FROM sip WHERE teslimat = 'dukkan' AND (asama = 'kargoda' OR kargo_firmasi IS NOT NULL OR takip_no IS NOT NULL)");
    ara("kargoda şehir yok", "SELECT id AS no FROM sip WHERE teslimat = 'kargo' AND sehir IS NULL");
    ara("kargoya verilmiş, takip numarası yok", "SELECT id AS no FROM sip WHERE teslimat = 'kargo' AND asama IN ('kargoda', 'teslim_edildi', 'iade') AND takip_no IS NULL");
    ara("iade adedi ile zamanı uyumsuz", "SELECT id AS no FROM kal WHERE (iade_adet > 0) <> (iade_zamani IS NOT NULL)");
    ara("teslim edilmeden iade", "SELECT k.id AS no FROM kal k JOIN sip s ON s.id = k.siparis_id WHERE k.iade_adet > 0 AND s.asama NOT IN ('teslim_edildi', 'iade')");
    ara("iade aşaması ile iade adetleri uyumsuz", "SELECT s.id AS no FROM sip s JOIN kal k ON k.siparis_id = s.id GROUP BY s.id HAVING (s.asama = 'iade') <> (sum(k.iade_adet) = sum(k.adet))");
    ara("teklif onayı ile sipariş uyumsuz", "SELECT id AS no FROM tek WHERE (durum = 'onaylandi') <> (id IN (SELECT teklif_id FROM sip WHERE teklif_id IS NOT NULL))");
    ara("çözüm zamanı durumla uyumsuz", "SELECT id AS no FROM des WHERE (durum IN ('cozuldu', 'kapandi')) <> (cozum IS NOT NULL)");
    return `${bir("SELECT count(DISTINCT asama) FROM sip")} aşama, ${bir("SELECT count(DISTINCT durum) FROM tek")} teklif durumu, ${bir("SELECT count(DISTINCT durum) FROM des")} destek durumu`;
  });

  kontrol("Tarih aralığı", "1 Ocak – 27 Aralık 2026 (Türkiye saati), gelecekte kayıt yok", (sorun, ara) => {
    const simdi = new Date().toISOString();
    let ilk = "9", son = "";
    for (const [t, alanlar] of Object.entries(ZAMANLAR)) for (const a of alanlar) {
      const u = vt.prepare(`SELECT min(${a}) AS ilk, max(${a}) AS son FROM ${t}`).get();
      if (u.ilk && u.ilk < ilk) ilk = u.ilk;
      if (u.son && u.son > son) son = u.son;
      ara(`${t}.${a} dönem dışı`, `SELECT id AS no FROM ${t} WHERE ${a} < '${BAS}' OR ${a} >= '${BIT}'`);
      ara(`${t}.${a} gelecekte`, `SELECT id AS no FROM ${t} WHERE ${a} > '${simdi}'`);
    }
    return `${ilk.slice(0, 16)}Z – ${son.slice(0, 16)}Z`;
  });

  kontrol("Olayların zaman sırası", "kayıt → teklif → sipariş → teslim → iade; destek açılış → yanıt → çözüm; destek konusu teslim anıyla çelişmez", (sorun, ara) => {
    for (const [t, a] of [["sip", "siparis_zamani"], ["tek", "olusturma"], ["tem", "zaman"], ["des", "acilis"], ["izn", "zaman"]]) {
      ara(`${t} müşteri kaydından önce`, `SELECT x.id AS no FROM ${t} x JOIN mus m ON m.id = x.musteri_id WHERE x.${a} < m.olusturma`);
    }
    ara("sipariş teklifinden önce", "SELECT s.id AS no FROM sip s JOIN tek t ON t.id = s.teklif_id WHERE s.siparis_zamani < t.olusturma");
    ara("teslim ya da iptal siparişten önce", "SELECT id AS no FROM sip WHERE teslim_zamani < siparis_zamani OR iptal_zamani < siparis_zamani");
    ara("iade teslimden önce", "SELECT k.id AS no FROM kal k JOIN sip s ON s.id = k.siparis_id WHERE k.iade_zamani < s.teslim_zamani");
    ara("destek siparişten önce", "SELECT d.id AS no FROM des d JOIN sip s ON s.id = d.siparis_id WHERE d.acilis < s.siparis_zamani");
    ara("destek yanıt/çözüm sırası", "SELECT id AS no FROM des WHERE ilk_yanit < acilis OR cozum < acilis OR cozum < ilk_yanit");
    ara("izin verilmeden geri alınmış", "SELECT id AS no FROM izn a WHERE durum = 'geri_alindi' AND NOT EXISTS (SELECT 1 FROM izn b WHERE b.musteri_id = a.musteri_id AND b.kanal = a.kanal AND b.durum = 'verildi' AND b.zaman < a.zaman)");
    // Belgede yazılı değil, denetçinin yorumu: konu, siparişin o andaki hâliyle bağdaşmalı.
    ara("teslimden sonra teslim tarihi soruluyor", "SELECT d.id AS no FROM des d JOIN sip s ON s.id = d.siparis_id WHERE d.konu = 'Teslim tarihini soruyor' AND d.acilis >= s.teslim_zamani");
    ara("teslimden sonra 'Kargo gecikti' açılmış", "SELECT d.id AS no FROM des d JOIN sip s ON s.id = d.siparis_id WHERE d.konu = 'Kargo gecikti' AND d.acilis >= s.teslim_zamani");
    ara("ürün eline geçmeden ürün şikâyeti", "SELECT d.id AS no FROM des d JOIN sip s ON s.id = d.siparis_id WHERE d.konu IN ('Baskı rengi ekrandakinden farklı', 'Yanlış ürün geldi', 'Yazıda harf hatası var') AND (s.teslim_zamani IS NULL OR d.acilis < s.teslim_zamani)");
    return "10 sıra kuralı, 3 konu kuralı";
  });

  kontrol("Miktar ve fiyat aralığı", "adet 1–999; 1 Temmuz'dan önce listenin %91–93'ü, sonra liste fiyatı; üretilmeyen beden, renk, kalıp 0", (sorun, ara) => {
    const { PRODUCTS, COLORS, SIZES } = katalog();
    ara("kalem adedi aralık dışı", "SELECT id AS no FROM kal WHERE adet NOT BETWEEN 1 AND 999 OR iade_adet NOT BETWEEN 0 AND adet");
    ara("teklif adedi aralık dışı", "SELECT teklif_id AS no FROM bed WHERE adet NOT BETWEEN 1 AND 999");
    ara("temmuz öncesi fiyat", `SELECT k.id AS no FROM kal k JOIN sip s ON s.id = k.siparis_id JOIN urunler u ON u.id = k.urun_id WHERE s.siparis_zamani < '${FIYAT_ARTISI}' AND 1.0 * k.birim_fiyat / u.liste_fiyati NOT BETWEEN 0.91 AND 0.93`);
    ara("temmuz sonrası fiyat", `SELECT k.id AS no FROM kal k JOIN sip s ON s.id = k.siparis_id JOIN urunler u ON u.id = k.urun_id WHERE s.siparis_zamani >= '${FIYAT_ARTISI}' AND k.birim_fiyat <> u.liste_fiyati`);

    // Katalog: DTF sitedeki fiyat, DTG +60 ₺, nakış +150 ₺
    const fark = { dtf: 0, dtg: 6000, nakis: 15000 }, bedenler = {};
    for (const p of PRODUCTS) {
      bedenler[p.id] = SIZES.slice(SIZES.indexOf(p.minSize));
      const taban = Number(p.price.split(" ")[0].replace(".", "")) * 100;
      for (const [baski, ek] of Object.entries(fark)) {
        ara(`${p.id} ${baski} liste fiyatı siteden farklı`, `SELECT id AS no FROM urunler WHERE kalip = '${p.id}' AND baski = '${baski}' AND liste_fiyati <> ${taban + ek}`);
      }
    }
    const renkler = COLORS.map((c) => c.id);
    const uygun = (r) => renkler.includes(r.renk) && bedenler[r.kalip]?.includes(r.beden);
    const satilan = hepsi("SELECT k.id, u.kalip, k.renk, k.beden FROM kal k JOIN urunler u ON u.id = k.urun_id").filter((r) => !uygun(r));
    const istenen = hepsi("SELECT t.id, t.kalip, t.renk, b.beden FROM tek t JOIN bed b ON b.teklif_id = t.id").filter((r) => !uygun(r));
    if (satilan.length) sorun(`üretilmeyen ürün satılmış: ${satilan.length} kalem, örnek no ${satilan[0].id}`, satilan.length);
    if (istenen.length) sorun(`üretilmeyen ürün teklifte: ${istenen.length} satır, örnek teklif no ${istenen[0].id}`, istenen.length);
    const u = vt.prepare("SELECT min(adet) AS a, max(adet) AS b, min(birim_fiyat) AS c, max(birim_fiyat) AS d FROM kal").get();
    return `kalem adedi ${u.a}–${u.b}, birim fiyat ${sayi(u.c / 100)}–${sayi(u.d / 100)} ₺`;
  });

  kontrol("Sipariş toplamı", "SQL ve elle toplama aynı; geçerli siparişte net > 0, iadede 0; aylar veri-profili.md ile aynı", (sorun, ara) => {
    // 1. yol: SQL, sipariş başına net tutar
    const net = new Map(hepsi("SELECT s.id, sum((k.adet - k.iade_adet) * k.birim_fiyat) AS t FROM sip s JOIN kal k ON k.siparis_id = s.id GROUP BY s.id").map((r) => [r.id, r.t]));
    // 2. yol: ham satırlardan, brüt eksi iade, BigInt ile
    const sip = new Map(hepsi("SELECT id, asama, musteri_id, siparis_zamani FROM sip").map((s) => [s.id, { ...s, brut: 0n, iade: 0n }]));
    for (const k of hepsi("SELECT siparis_id, adet, iade_adet, birim_fiyat FROM kal")) {
      const s = sip.get(k.siparis_id);
      if (!s) continue; // sahipsiz kalemi 6. kontrol bulur
      s.brut += BigInt(k.adet) * BigInt(k.birim_fiyat);
      s.iade += BigInt(k.iade_adet) * BigInt(k.birim_fiyat);
    }
    const aylar = AYLAR.map(() => ({ n: 0, t: 0n, alici: new Set() }));
    const farkli = [], sifir = [], iadeli = [];
    for (const s of sip.values()) {
      const t = s.brut - s.iade;
      if (BigInt(net.get(s.id) ?? 0) !== t) farkli.push(s.id);
      if (s.asama === "iade" && t !== 0n) iadeli.push(s.id);
      if (s.asama === "iptal" || s.asama === "iade") continue;
      if (t <= 0n) sifir.push(s.id);
      const ay = aylar[new Date(Date.parse(s.siparis_zamani) + 3 * 3600e3).getUTCMonth()];
      ay.n++; ay.t += t; ay.alici.add(s.musteri_id);
    }
    for (const [etiket, l] of [["iki yol farklı", farkli], ["geçerli siparişte net tutar 0 ya da eksi", sifir], ["iade siparişinde net tutar kalmış", iadeli]]) {
      if (l.length) sorun(`${etiket}: ${l.length} sipariş, örnek no ${l[0]}`, l.length);
    }
    belgedekiAylar().forEach(([n, t, alici], i) => {
      const a = aylar[i];
      if (a.n !== n || a.t !== BigInt(t) * 100n || a.alici.size !== alici) sorun(`${AYLAR[i]} belgeyle uyuşmuyor (sipariş, net satış ya da alıcı)`);
    });
    return `${sayi(sip.size)} sipariş, geçerli net satış ${sayi(Number(aylar.reduce((x, a) => x + a.t, 0n)) / 100, 2)} ₺`;
  });

  kontrol("Ortalama sepet", "bireysel 1.300 ₺ ± %10 (1.170–1.430), genel 4.146,60 ₺ ± %5 (3.939–4.354)", (sorun) => {
    const ort = (kosul) => bir(`SELECT 1.0 * sum((k.adet - k.iade_adet) * k.birim_fiyat) / count(DISTINCT s.id) / 100 FROM sip s JOIN kal k ON k.siparis_id = s.id JOIN mus m ON m.id = s.musteri_id WHERE s.${GECERLI} ${kosul}`);
    const birey = ort("AND m.tur = 'birey'"), genel = ort("");
    aralik(sorun, "bireysel sepet", birey, 1170, 1430);
    aralik(sorun, "genel sepet", genel, 3939, 4354);
    return `bireysel ${sayi(birey, 2)} ₺, genel ${sayi(genel, 2)} ₺`;
  });

  kontrol("İptal oranı", "%3–6 (iptal ÷ bütün siparişler)", (sorun) => {
    const n = bir("SELECT count(*) FROM sip"), iptal = bir("SELECT count(*) FROM sip WHERE asama = 'iptal'");
    aralik(sorun, "iptal oranı", yuzde(iptal, n), 3, 6);
    return `%${sayi(yuzde(iptal, n), 1)} (${iptal}/${sayi(n)}), tam iade %${sayi(yuzde(bir("SELECT count(*) FROM sip WHERE asama = 'iade'"), n), 1)}`;
  });

  kontrol("Davranış ve aylık hacim", "her sıklık grubu alıcıların en az %5'i; en az 20 pasifleşen; yalnızca teklif isteyen 60; 12 ay dolu; mayıs>nisan, eylül>ağustos, yaz<sonbahar; kışlık payı kışın yazın en az 1,5 katı", (sorun) => {
    const kisi = hepsi(`SELECT count(*) AS n, max(siparis_zamani) AS son FROM sip WHERE ${GECERLI} GROUP BY musteri_id`);
    const grup = [[1, 1], [2, 3], [4, 7], [8, 999]].map(([a, b]) => kisi.filter((k) => k.n >= a && k.n <= b).length);
    grup.forEach((g, i) => { if (yuzde(g, kisi.length) < 5) sorun(`${["1", "2–3", "4–7", "8+"][i]} siparişlik grup çok küçük`); });
    const pasif = kisi.filter((k) => k.n >= 4 && k.son < new Date(Date.parse(BIT) - 90 * 864e5).toISOString()).length; // 90 gündür almıyor
    if (pasif < 20) sorun("pasifleşen müşteri çok az");
    const hic = bir("SELECT count(*) FROM mus WHERE id NOT IN (SELECT musteri_id FROM sip) AND id IN (SELECT musteri_id FROM tek)");
    if (hic !== 60) sorun("yalnızca teklif isteyen kişi 60 değil");

    const ay = Array(12).fill(0);
    for (const r of hepsi(`SELECT CAST(strftime('%m', siparis_zamani, '+3 hours') AS INTEGER) AS ay, count(*) AS n FROM sip WHERE ${GECERLI} GROUP BY 1`)) ay[r.ay - 1] = r.n;
    if (ay.includes(0)) sorun("siparişsiz ay var");
    if (!(ay[4] > ay[3] && ay[8] > ay[7] && ay[6] + ay[7] < ay[8] + ay[9])) sorun("mevsim belgedeki gibi değil");
    const kislik = (aylar) => bir(`SELECT 100.0 * sum(CASE WHEN u.kalip IN ('bisiklet-yaka-sweatshirt', 'kapusonlu-hoodie', 'fermuarli-hoodie') THEN k.adet ELSE 0 END) / sum(k.adet)
      FROM kal k JOIN sip s ON s.id = k.siparis_id JOIN urunler u ON u.id = k.urun_id WHERE CAST(strftime('%m', s.siparis_zamani, '+3 hours') AS INTEGER) IN (${aylar})`);
    const kis = kislik("12, 1, 2"), yaz = kislik("6, 7, 8");
    if (!(kis >= 1.5 * yaz)) sorun("sweatshirt ve hoodie payı kışın artmıyor");
    return `1/2–3/4–7/8+ sipariş: ${grup.join("/")}; pasif ${pasif}; yalnız teklif ${hic}; aylar ${ay.join(" ")}; kışlık payı kış %${sayi(kis)}, yaz %${sayi(yaz)}`;
  });

  kontrol("Sentetik kimlik", "ad 'Müşteri 0001' biçiminde, telefon yok, e-posta yalnızca @ornek.invalid, kargo ve sorumlu 'Örnek'", (sorun, ara) => {
    const RAKAM4 = "[0-9][0-9][0-9][0-9]";
    ara("müşteri adı biçimi", `SELECT id AS no FROM mus WHERE ad NOT GLOB 'Müşteri ${RAKAM4}'`);
    ara("müşteri adı yinelenmiş", "SELECT min(id) AS no FROM mus GROUP BY ad HAVING count(*) > 1");
    ara("müşteride e-posta ya da telefon", "SELECT id AS no FROM mus WHERE eposta IS NOT NULL OR telefon IS NOT NULL");
    ara("teklif e-postası gerçek olabilir", "SELECT id AS no FROM tek WHERE eposta NOT LIKE '%@ornek.invalid'");
    ara("teklifte telefon", "SELECT id AS no FROM tek WHERE telefon IS NOT NULL");
    ara("teklif adı müşteriden farklı", "SELECT t.id AS no FROM tek t JOIN mus m ON m.id = t.musteri_id WHERE t.ad <> m.ad");
    ara("kargo bilgisi örnek değil", "SELECT id AS no FROM sip WHERE kargo_firmasi <> 'Örnek Kargo' OR takip_no NOT LIKE 'ORNEK-%'");
    // Serbest metne kaçmış e-posta ya da uzun numara
    const iz = (a) => `${a} LIKE '%@%' OR ${a} GLOB '*${RAKAM4}[0-9][0-9][0-9]*'`;
    ara("görüşme özetinde iletişim bilgisi", `SELECT id AS no FROM tem WHERE ${iz("ozet")}`);
    ara("destek metninde iletişim bilgisi", `SELECT id AS no FROM des WHERE ${iz("konu")} OR ${iz("cozum_notu")}`);
    ara("teklif açıklamasında iletişim bilgisi", `SELECT id AS no FROM tek WHERE ${iz("aciklama")}`);
    ara("sorumlu örnek ve kapalı hesap değil", "SELECT id AS no FROM kullanicilar WHERE (id IN (SELECT sorumlu_id FROM des) OR id IN (SELECT kullanici_id FROM tem)) AND (ad NOT GLOB 'Örnek Personel [0-9]' OR aktif <> 0)");
    return `${sayi(bir("SELECT count(*) FROM mus"))} müşteri, ${sayi(bir("SELECT count(*) FROM tek"))} teklif; gerçek kayıt (yalnız sayı): ${bir("SELECT count(*) FROM musteriler WHERE sentetik = 0")} müşteri`;
  });

  return sonuclar;
}

// Kural ihlali olmayan ama gerçekçi durmayan örüntüler. Sonucu ve çıkış kodunu etkilemez.
function supheliler(vt) {
  const bir = (sql) => vt.prepare(sql).get();
  const gun = (t, a, g) => bir(`SELECT count(*) AS n FROM ${t} WHERE strftime('%w', ${a}, '+3 hours') = '${g}'`).n;
  const p = gun("sip", "siparis_zamani", 1), diger = [2, 3, 4, 5, 6].reduce((x, g) => x + gun("sip", "siparis_zamani", g), 0) / 5;
  const e = bir("SELECT count(*) AS n, sum((SELECT sum(adet) FROM kal WHERE siparis_id = s.id) = (SELECT sum(adet) FROM bed WHERE teklif_id = s.teklif_id)) AS ayni FROM sip s WHERE teklif_id IS NOT NULL");
  const t = bir("SELECT count(*) AS n, sum(durum = 'onaylandi') AS onay, sum(teslim IS NOT NULL OR aciklama IS NOT NULL) AS dolu FROM tek");
  const gece = bir("SELECT count(*) AS n, sum(CAST(strftime('%H', cozum, '+3 hours') AS INTEGER) NOT BETWEEN 8 AND 19) AS gece FROM des WHERE cozum IS NOT NULL");
  return [
    `Pazartesi ${p} sipariş, diğer iş günleri ortalaması ${sayi(diger)}; pazar ${gun("sip", "siparis_zamani", 0)}`,
    `Teklifle siparişin toplam adedi aynı: ${e.ayni}/${e.n}`,
    `Teklifin siparişe dönmesi %${sayi(yuzde(t.onay, t.n), 1)}; istenen tarihi ya da açıklaması olan teklif ${t.dolu}`,
    `08.00–20.00 dışında çözülen destek talebi ${gece.gece}/${gece.n}; durumu 'acik' olan ${bir("SELECT count(*) AS n FROM des WHERE durum = 'acik'").n}`,
  ];
}

/* --- Kendini sınama: her kontrol için kopyaya bir hata konur, o kontrolün yeni sorun bulması beklenir --- */
const kisitsiz = (t) => `CREATE TABLE gecici AS SELECT * FROM ${t}; DROP TABLE ${t}; ALTER TABLE gecici RENAME TO ${t};`; // PK ve NOT NULL kalkar
const ilk = (t, kosul = "1") => `(SELECT min(id) FROM ${t} WHERE sentetik = 1 AND ${kosul})`;
const BOZMALAR = [
  [1, "bir müşteri silindi", `DELETE FROM musteriler WHERE id = ${ilk("musteriler")}`],
  [2, "200 sipariş silindi", "DELETE FROM siparisler WHERE id IN (SELECT id FROM siparisler WHERE sentetik = 1 LIMIT 200)"],
  [3, "100 teklif silindi", "DELETE FROM teklifler WHERE id IN (SELECT id FROM teklifler WHERE sentetik = 1 LIMIT 100)"],
  [4, "bir sipariş aynı numarayla iki kez yazıldı", `${kisitsiz("siparisler")} INSERT INTO siparisler SELECT * FROM siparisler WHERE id = ${ilk("siparisler")}`],
  [5, "bir siparişin kalemleri silindi", `DELETE FROM siparis_kalemleri WHERE siparis_id = ${ilk("siparisler")}`],
  [6, "bir destek kaydı başka müşteriye geçti", `UPDATE destek_talepleri SET musteri_id = (SELECT max(id) FROM musteriler WHERE sentetik = 1) WHERE id = ${ilk("destek_talepleri")}`],
  [7, "bir fiyat ondalıklı yazıldı", `UPDATE siparis_kalemleri SET birim_fiyat = 580.5 WHERE siparis_id = ${ilk("siparisler")}`],
  [8, "teslim edilen siparişin teslim zamanı silindi", `UPDATE siparisler SET teslim_zamani = NULL WHERE id = ${ilk("siparisler", "asama = 'teslim_edildi'")}`],
  [9, "bir görüşme 2025 yılına yazıldı", `UPDATE temaslar SET zaman = '2025-06-01T09:00:00.000Z' WHERE id = ${ilk("temaslar")}`],
  [10, "bir müşterinin kaydı siparişinden sonraya alındı", "UPDATE musteriler SET olusturma = '2026-12-26T12:00:00.000Z' WHERE id = (SELECT min(musteri_id) FROM siparisler WHERE sentetik = 1)"],
  [11, "bir polo XS satıldı", "UPDATE siparis_kalemleri SET beden = 'XS' WHERE id = (SELECT min(id) FROM siparis_kalemleri WHERE urun_id LIKE 'polo-yaka%')"],
  [12, "bir kalemin adedi 1 arttı", `UPDATE siparis_kalemleri SET adet = adet + 1 WHERE id = (SELECT min(id) FROM siparis_kalemleri WHERE siparis_id = ${ilk("siparisler", GECERLI)})`],
  [13, "bütün fiyatlar %20 arttı", "UPDATE siparis_kalemleri SET birim_fiyat = birim_fiyat * 12 / 10"],
  [14, "100 sipariş daha iptal edildi", "UPDATE siparisler SET asama = 'iptal' WHERE id IN (SELECT id FROM siparisler WHERE sentetik = 1 AND asama = 'teslim_edildi' LIMIT 100)"],
  [15, "ağustos siparişleri eylüle kaydı", "UPDATE siparisler SET siparis_zamani = replace(siparis_zamani, '2026-08', '2026-09') WHERE sentetik = 1"],
  [16, "bir müşteriye telefon yazıldı", `UPDATE musteriler SET telefon = '0000 000 00 00' WHERE id = ${ilk("musteriler")}`],
];

function kendiniSina() {
  const klasor = fs.mkdtempSync(path.join(os.tmpdir(), "veri-denetimi-"));
  const adet = (s) => s.sorunlar.reduce((x, y) => x + y.adet, 0);
  let kacan = 0;
  try {
    const temiz = path.join(klasor, "temiz.db"), kopya = path.join(klasor, "bozuk.db");
    const asil = new DatabaseSync(DOSYA, { readOnly: true });
    asil.prepare("VACUUM INTO ?").run(temiz);
    const once = denetle(asil);
    asil.close();
    for (const [no, ne, sql] of BOZMALAR) {
      fs.copyFileSync(temiz, kopya);
      const vt = new DatabaseSync(kopya, { enableForeignKeyConstraints: false });
      let sonra;
      try {
        vt.exec(`PRAGMA ignore_check_constraints = ON; ${sql}`);
        sonra = denetle(vt);
      } finally { vt.close(); }
      const a = once[no - 1], b = sonra[no - 1];
      const yakaladi = b.sonuc === "FAIL" && adet(b) > adet(a);
      if (!yakaladi) kacan++;
      const yeni = b.sorunlar.find((s) => !a.sorunlar.some((e) => e.metin === s.metin));
      console.log(`${yakaladi ? "YAKALANDI" : "KAÇTI    "}  ${String(no).padStart(2)} ${a.sonuc} → ${b.sonuc}  ${ne}${yeni ? ` | ${yeni.metin}` : ""}`);
    }
  } finally { fs.rmSync(klasor, { recursive: true, force: true }); }
  console.log(`\n${BOZMALAR.length - kacan}/${BOZMALAR.length} hata yakalandı. Geçici kopya ${fs.existsSync(klasor) ? "SİLİNEMEDİ: " + klasor : "silindi"}.`);
  process.exitCode = kacan ? 1 : 0;
}

if (process.argv.includes("--kendini-sina")) kendiniSina();
else {
  const vt = new DatabaseSync(DOSYA, { readOnly: true });
  const sonuclar = denetle(vt);
  for (const s of sonuclar) {
    console.log(`${s.sonuc.padEnd(7)}  ${String(s.no).padStart(2)}. ${s.ad}\n           görülen : ${s.gorulen}\n           beklenen: ${s.beklenen}`);
    for (const x of s.sorunlar) console.log(`           sorun   : ${x.metin}`);
  }
  const say = (d) => sonuclar.filter((s) => s.sonuc === d).length;
  console.log(`\nPASS ${say("PASS")}, FAIL ${say("FAIL")}, NOT RUN ${say("NOT RUN")}`);
  try { console.log("\nŞüpheli örüntüler (sonucu etkilemez):"); for (const x of supheliler(vt)) console.log(`- ${x}`); }
  catch (e) { console.log(`- hesaplanamadı: ${e.message}`); }
  vt.close();
  process.exitCode = say("FAIL") ? 1 : say("NOT RUN") ? 2 : 0;
}
