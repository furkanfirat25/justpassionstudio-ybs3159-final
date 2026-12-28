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

console.log("\nPanel rakamları (docs/kpi-sozlugu.md içindeki doğrulama kümesi, 2020 yılına taşındı)");
const { donemBul, hesapla, dilimler } = await import("../sunucu/crm/kurallar/kpi.mjs");
const { panelRakamlari, donemToplami, grafikVerisi } = await import("../sunucu/crm/veri/rakamlar.mjs");
const ayni = (ad, gelen, beklenen) => bak(ad, JSON.stringify(gelen) === JSON.stringify(beklenen), JSON.stringify(gelen));
const kisi = (ad) => Number(yap("INSERT INTO musteriler (ad, kaynak, olusturma) VALUES (?, 'dukkan', ?)", ad, an).lastInsertRowid);
const c1 = kisi("Kontrol C1"), c2 = kisi("Kontrol C2"), c3 = kisi("Kontrol C3");
kalem(siparis({ musteri: c1, asama: "teslim_edildi", siparis: "2020-10-05T09:00:00.000Z", teslim: "2020-10-08T09:00:00.000Z" }), { fiyat: 30000 });
kalem(siparis({ musteri: c1, asama: "baskida", siparis: "2020-10-20T09:00:00.000Z" }), { fiyat: 20000 });
kalem(siparis({ musteri: c2, asama: "iptal", siparis: "2020-10-25T09:00:00.000Z", iptal: "2020-10-26T09:00:00.000Z" }), { fiyat: 10000 });
yap("INSERT INTO destek_talepleri (musteri_id, konu, durum, acilis, cozum) VALUES (?, 'Çözülen talep', 'cozuldu', '2020-10-01T07:00:00.000Z', '2020-10-01T11:00:00.000Z')", c1);
for (const durum of ["acik", "islemde"]) yap("INSERT INTO destek_talepleri (musteri_id, konu, durum, acilis) VALUES (?, 'Bekleyen talep', ?, '2020-10-02T07:00:00.000Z')", c2, durum);
// Türkiye saatiyle 1 Kasım 00.00: ekim dışında, kasım içinde. İki üründen biri iade edildi.
kalem(siparis({ musteri: c3, asama: "teslim_edildi", siparis: "2020-10-31T21:00:00.000Z", teslim: "2020-11-03T09:00:00.000Z" }), { adet: 2, fiyat: 15000, iade: 1 });
const ay = (bas, son) => hesapla(donemToplami({ bas, son }));
ayni("Ekim: 500 ₺, 2 sipariş, sepet 250 ₺, 1 aktif, 1 yeni, %100, 4,0 saat", ay("2020-10-01", "2020-10-31"), { satis: 50000, siparis: 2, sepet: 25000, aktif: 1, yeni: 1, tekrar: 100, cozum: 4 });
ayni("Gece yarısı siparişi yeni aya yazılır, iade düşülür", ay("2020-11-01", "2020-11-01"), { satis: 15000, siparis: 1, sepet: 15000, aktif: 1, yeni: 1, tekrar: 0, cozum: null });
ayni("Boş dönemde satış 0, oranlar hesap yok", ay("2020-09-01", "2020-09-30"), { satis: 0, siparis: 0, sepet: null, aktif: 0, yeni: 0, tekrar: null, cozum: null });
const simdi = new Date("2020-11-15T21:30:00.000Z"); // Türkiye'de 16 Kasım 00.30
ayni("Son 30 gün ve öncesi eş uzunlukta, bitişik; önceki dönem de aynı saatte kesilir", donemBul("30", simdi), { id: "30", bas: "2020-10-18", son: "2020-11-16", gun: 30, bit: new Date(simdi).toISOString(), onceki: { bas: "2020-09-18", son: "2020-10-17", bit: new Date(Date.parse(simdi) - 30 * 86400000).toISOString() } });
const mart = panelRakamlari({ rol: "yonetici", donem: "yil", simdi: new Date("2021-03-01T09:00:00Z") });
bak("Bu yıl önceki dönemle toplamda kıyaslanır, ayları yan yana çizilmez; siparişsiz ayın sepeti boştur", mart.oncekiSutunlar === null && mart.grafik.sutunlar.length === 3 && mart.grafik.sutunlar.every((d) => d.siparis || d.sepet === null));
bak("Bu yıl 1 Ocak'ta başlar, bilinmeyen dönem reddedilir", donemBul("yil", simdi).bas === "2020-01-01" && donemBul("gecen", simdi) === null);
const yonetici = panelRakamlari({ rol: "yonetici", donem: "7", simdi }), ofis = JSON.stringify(panelRakamlari({ rol: "musteri_iliskileri", donem: "7", simdi }));
bak("Açık talep anlıktır, dönemden bağımsız", yonetici.acikTalep === 2, yonetici.acikTalep);
bak("Kayıt başlamadan önceki dönemle kıyas yapılmaz", yonetici.onceki !== null && panelRakamlari({ rol: "yonetici", donem: "30", simdi }).onceki === null);
bak("Tutar içeren hiçbir alan Müşteri İlişkileri rolüne gitmez", "satis" in yonetici.deger && !/"(net|satis|sepet|tutar|ciro)"/.test(ofis));

const kisa = donemBul("30", simdi), yil = donemBul("yil", simdi), cizim = grafikVerisi(yil, donemToplami(yil)), topla = (liste, alan) => liste.reduce((t, x) => t + x[alan], 0);
ayni("Grafik sütunları: 30 gün, 13 hafta (ilki 6 gün), 11 ay (sonuncusu bugün biter)",
  [dilimler(kisa).liste.length, dilimler(donemBul("90", simdi)).liste.length, dilimler(donemBul("90", simdi)).liste[0], dilimler(yil).liste.length, dilimler(yil).liste.at(-1)],
  [30, 13, { bas: "2020-08-19", son: "2020-08-24" }, 11, { bas: "2020-11-01", son: "2020-11-16" }]);
ayni("Grafikte Ekim 500 ₺, Kasım 150 ₺; gece yarısı siparişi Kasım'da", cizim.sutunlar.slice(-2).map((d) => [d.siparis, d.satis]), [[2, 50000], [1, 15000]]);
ayni("Grafiklerin toplamı kartlara eşittir", [topla(cizim.sutunlar, "satis"), topla(cizim.sutunlar, "siparis"), topla(cizim.tutar, "siparis"), cizim.alici.yeni + cizim.alici.donen], [65000, 3, 3, 2]);
ayni("Her ayın alışveriş yapanı ve yeni müşterisi", cizim.sutunlar.slice(-2).map((d) => [d.aktif, d.yeni, d.sepet]), [[1, 1, 25000], [1, 1, 15000]]);
const { kirilim, suAn } = await import("../sunucu/crm/veri/kirilim.mjs"), bol = kirilim(yil);
ayni("Ürün, renk ve beden adetleri iade düşülmüş satışa eşittir", [topla(bol.urunler, "ciro"), topla(bol.urunler, "adet"), topla(bol.renkler, "adet"), topla(bol.bedenler, "adet"), bol.teslimat], [65000, 3, 3, 3, { dukkan: 3, kargo: 0 }]);
bak("Atölye sayımı teslim, iptal ve iadeyi içermez", Object.values(suAn().asamalar).reduce((a, b) => a + b, 0) === bir("SELECT count(*) n FROM siparisler WHERE asama IN ('onaylandi', 'tasarim_hazir', 'baskida', 'teslime_hazir', 'kargoda')").n);
ayni("Destek grafiği dönemde açılan talepleri sayar", cizim.talep, { acik: 1, islemde: 1, cozuldu: 1, kapandi: 0 });

console.log("\nMüşteriler ekranı");
const { musteriListesi, musteriKarti, musteriKaydet, musteriArsivle } = await import("../sunucu/crm/veri/musteriler.mjs");
const { csvYap } = await import("../crm/moduller/musteri-csv.js");
const satir = (no, rol = "yonetici") => musteriListesi({ rol }).kayitlar.find((m) => m.no === no);
const kart = (no, rol = "yonetici") => musteriKarti({ rol, sorgu: new URLSearchParams({ no }) });
const form = { ad: "  Deneme   Takımı ", tur: "topluluk", kaynak: "tavsiye", sehir: "Bandırma", eposta: "Yeni@Ornek.test", telefon: "0500 000 00 00" };
const eklenen = musteriKaydet(form), yeniNo = eklenen.veri.no, yeniKayit = satir(yeniNo);
bak("Yeni müşteri eklenir, sentetik değildir", eklenen.durum === 201 && yeniKayit?.ad === "Deneme Takımı" && yeniKayit.ornek === false);
ayni("Yeni müşterinin harcaması sıfır, son siparişi boştur", [yeniKayit.harcama, yeniKayit.siparis, yeniKayit.son, yeniKayit.gun, yeniKayit.ilgi, kart(yeniNo).sonSiparisler], [0, 0, null, null, false, []]);
ayni("Hatalı form alan alan reddedilir", Object.keys(musteriKaydet({ ad: "A", tur: "x", kaynak: "", eposta: "a@b", telefon: "12" }).veri.alanlar).sort(), ["ad", "eposta", "kaynak", "telefon", "tur"]);
bak("Boş ya da bozuk istek kayıt açmaz", [null, [], "x", {}].every((g) => musteriKaydet(g).durum === 422));
bak("Aynı e-posta ikinci kez kaydedilmez", musteriKaydet(form).veri.alanlar?.eposta?.includes(String(yeniNo)));
const oncekiKayit = bir("SELECT id, olusturma, durum, sentetik FROM musteriler WHERE id = ?", yeniNo);
bak("Düzenleme kaydedilir", musteriKaydet({ ...form, no: yeniNo, surum: kart(yeniNo).surum, ad: "Yeni Ad", eposta: "", id: 1, durum: "arsiv", sentetik: 1, olusturma: "2000" }).durum === 200 && satir(yeniNo).ad === "Yeni Ad" && kart(yeniNo).eposta === null);
ayni("Düzenleme numarayı, kayıt tarihini ve durumu değiştirmez", bir("SELECT id, olusturma, durum, sentetik FROM musteriler WHERE id = ?", yeniNo), oncekiKayit);
bak("Başkası değiştirdiyse eski bilgiyle kayıt yazılmaz", musteriKaydet({ ...form, no: yeniNo, surum: "eski" }).durum === 409 && satir(yeniNo).ad === "Yeni Ad");
bak("Site kaynağı elle verilemez, siteden gelende değişmez", musteriKaydet({ ...form, eposta: "", kaynak: "site" }).veri.alanlar?.kaynak && musteriKaydet({ ...form, no: b.id, surum: kart(b.id).surum, eposta: "b@ornek.test" }).durum === 200 && satir(b.id).kaynak === "site");
bak("Olmayan müşteri düzenlenmez ve arşivlenmez", musteriKaydet({ ...form, no: 99999 }).durum === 404 && musteriArsivle({ no: 99999, arsiv: true }).durum === 404 && kart(99999) === null);
const alici = bir("SELECT musteri_id no FROM siparisler WHERE asama NOT IN ('iptal', 'iade') LIMIT 1").no;
const iliski = () => JSON.stringify([satir(alici).siparis, satir(alici).harcama, kart(alici), bir("SELECT count(*) n FROM teklifler WHERE musteri_id = ?", alici).n, panelRakamlari({ rol: "yonetici", donem: "yil" }).toplamlar]);
const arsivOnce = iliski();
bak("Arşivlenen müşterinin siparişi, teklifi ve satış rakamı korunur", musteriArsivle({ no: alici, arsiv: true }).durum === 200 && satir(alici).durum === "arsiv" && iliski() === arsivOnce);
bak("Arşivden geri alınır", musteriArsivle({ no: alici, arsiv: false }).durum === 200 && satir(alici).durum === "aktif");
const yetkisiz = musteriListesi({ rol: "musteri_iliskileri" });
bak("Müşteri İlişkileri harcama ve sipariş tutarı almaz", !/harcama|tutar":\d/.test(JSON.stringify([yetkisiz, kart(alici, "musteri_iliskileri")])));
bak("Telefon ve e-posta listeyle gönderilmez", !/eposta|telefon/.test(JSON.stringify(musteriListesi({ rol: "yonetici" }))));
const tam = musteriListesi({ rol: "yonetici" }), csv = csvYap([{ ...satir(alici), ad: '=1+1;"x"' }], tam);
bak("CSV yalnızca verilen kayıtları yazar", csv.trim().split("\r\n").length === 2);
bak("CSV'de formül ve ayraç zararsızdır", csv.includes(`;"'=1+1;""x""";`), csv);
bak("CSV telefon ve e-posta içermez, harcama yalnızca yetkiliye yazılır", !/posta|telefon/i.test(csv) && csv.includes("Harcama") && !csvYap(yetkisiz.kayitlar, yetkisiz).includes("Harcama"));

console.log("\nMüşteri profili");
const { musteriProfili } = await import("../sunucu/crm/veri/profil.mjs");
const profil = (no, rol = "yonetici") => musteriProfili({ rol, sorgu: new URLSearchParams({ no }) });
// İki müşteriye her türden birer kayıt: birinin profilinde ötekinin hiçbir kaydı görünmemeli.
const kampanyaNo = Number(yap("INSERT INTO kampanyalar (ad, kanal, segment, baslangic, bitis) VALUES ('Deneme kampanyası', 'sms', 'hepsi', ?, ?)", once(9), once(1)).lastInsertRowid);
const doldur = (ad) => {
  const no = kisi(ad), izli = (tur) => `${ad} ${tur}`;
  const teklifNo = Number(yap("INSERT INTO teklifler (ad, eposta, kalip, renk, baski, durum, kvkk_zamani, olusturma, musteri_id) VALUES (?, 'x@ornek.test', 'polo-yaka', 'siyah', 'dtg', 'onaylandi', ?, ?, ?)", ad, once(8), once(8), no).lastInsertRowid);
  const s = siparis({ musteri: no, teklif: teklifNo, asama: "teslim_edildi", siparis: once(7), teslim: once(3) });
  kalem(s, { adet: 3, fiyat: 10000, iade: 1 });
  kalem(siparis({ musteri: no, asama: "iptal", siparis: once(5), iptal: once(4) }), { adet: 9, fiyat: 10000 });
  yap("INSERT INTO temaslar (musteri_id, tur, ozet, zaman) VALUES (?, 'telefon', ?, ?)", no, izli("görüşme"), once(6));
  yap("INSERT INTO mesajlar (ad, eposta, konu, mesaj, kvkk_zamani, olusturma, musteri_id) VALUES (?, 'x@ornek.test', 'diger', ?, ?, ?, ?)", ad, izli("mesajı"), once(6), once(6), no);
  yap("INSERT INTO destek_talepleri (musteri_id, siparis_id, konu, acilis) VALUES (?, ?, ?, ?)", no, s, izli("talebi"), once(2));
  yap("INSERT INTO kampanya_olaylari (kampanya_id, musteri_id, tur, zaman) VALUES (?, ?, 'ulasti', ?)", kampanyaNo, no, once(2));
  yap("INSERT INTO izinler (musteri_id, kanal, durum, zaman) VALUES (?, 'sms', 'verildi', ?), (?, 'sms', 'geri_alindi', ?)", no, once(9), no, once(1));
  return no;
};
const birinci = doldur("Yalıtım Bir"), ikinci = doldur("Yalıtım İki");
const TABLOLAR = { siparisler: "siparisler", teklifler: "teklifler", temaslar: "temaslar", mesajlar: "mesajlar", destek: "destek_talepleri", kampanyalar: "kampanya_olaylari" };
const baskasinin = (no) => Object.entries(TABLOLAR).flatMap(([alan, tablo]) => profil(no)[alan].filter((k) => bir(`SELECT musteri_id m FROM ${tablo} WHERE id = ?`, k.no).m !== no).map((k) => `${alan} ${k.no}`));
bak("Yalıtım: iki profilde de yalnızca kendi kayıtları vardır", !baskasinin(birinci).length && !baskasinin(ikinci).length && !JSON.stringify(profil(birinci)).includes("Yalıtım İki") && !JSON.stringify(profil(ikinci)).includes("Yalıtım Bir"), [...baskasinin(birinci), ...baskasinin(ikinci)].join());
ayni("Profil altı tür kaydın hepsini getirir", Object.keys(TABLOLAR).map((a) => profil(birinci)[a].length), [2, 1, 1, 1, 1, 1]);
const { son: sonAlis, gun: sonGun, ...rakamlar } = profil(birinci).ozet;
ayni("İptal sayılmaz, kısmi iade harcamadan ve üründen düşer", rakamlar, { siparis: 1, urun: 2, harcama: 20000, iptal: 1, iade: 0 });
bak("Profil ile müşteri listesi aynı rakamı verir", [birinci, ikinci, alici, c1, c2, c3].every((n) => { const o = profil(n).ozet, l = satir(n); return o.siparis === l.siparis && o.harcama === l.harcama && o.son === l.son && o.gun === l.gun; }));
ayni("Kanalda en yeni izin kararı geçerlidir", profil(birinci).izinler.map((i) => [i.kanal, i.durum]), [["sms", "geri_alindi"]]);
const bosProfil = profil(kisi("Yeni Müşteri"));
bak("Yeni müşterinin profili boştur, rakamı sıfırdır", Object.keys(TABLOLAR).every((a) => !bosProfil[a].length) && !bosProfil.izinler.length && bosProfil.ozet.siparis === 0 && bosProfil.ozet.harcama === 0 && bosProfil.ozet.son === null);
bak("Müşteri İlişkileri profilde tutar almaz", !/harcama|tutar":\d|fiyat/.test(JSON.stringify(profil(birinci, "musteri_iliskileri"))) && profil(birinci, "musteri_iliskileri").ozet.siparis === 1);
bak("Hesaplanmamış puan ve memnuniyet uydurulmaz", profil(birinci).rfm === null && !/memnuniyet|csat|nps/i.test(JSON.stringify(profil(birinci))));
bak("Olmayan ya da bozuk numara profil açmaz", [99999, "abc", "", `${birinci} OR 1=1`].every((n) => profil(n) === null));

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
