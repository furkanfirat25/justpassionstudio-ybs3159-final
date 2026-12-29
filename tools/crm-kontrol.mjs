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
// Adım 12'den önceki kampanya tablosu: mesajı ve gönderildiği an yazmazdı.
eski.exec(`CREATE TABLE kampanyalar (id INTEGER PRIMARY KEY AUTOINCREMENT, ad TEXT NOT NULL, kanal TEXT NOT NULL, segment TEXT NOT NULL, baslangic TEXT NOT NULL, bitis TEXT NOT NULL, donusum_gun INTEGER NOT NULL DEFAULT 14, maliyet INTEGER NOT NULL DEFAULT 0, sentetik INTEGER NOT NULL DEFAULT 0);
  INSERT INTO kampanyalar (id, ad, kanal, segment, baslangic, bitis) VALUES (900, 'Eski kampanya', 'sms', 'hepsi', '2019-01-01T09:00:00.000Z', '2019-01-15T09:00:00.000Z')`);
eski.close();

const { vt, birlikte, mesajAl } = await import("../sunucu/iletisim.mjs");
const { teklifAl } = await import("../sunucu/teklif.mjs");
const bir = (sql, ...d) => vt.prepare(sql).get(...d);
const yap = (sql, ...d) => vt.prepare(sql).run(...d);

console.log("\nEski kayıtlar");
bak("Eski mesaj ve teklif korunur", bir("SELECT count(*) n FROM mesajlar").n === 1 && bir("SELECT count(*) n FROM teklifler").n === 1);
bak("Eski kampanya tablosu yeni sütunları alır, kaydı kalır", bir("SELECT ad || coalesce(mesaj, '-') || coalesce(gonderildi, '-') n FROM kampanyalar WHERE id = 900").n === "Eski kampanya--");
yap("DELETE FROM kampanyalar WHERE id = 900");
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
{
  const { izinGeriAl } = await import("../sunucu/crm/veri/musteriler.mjs"), { hedefSayisi } = await import("../sunucu/crm/veri/kampanyalar.mjs");
  const form = { ad: "Onay Veren", eposta: "onay@ornek.test", konu: "diger", mesaj: "Kampanyaları almak istiyorum.", kvkk: true }, dur = () => new Promise((tamam) => setTimeout(tamam, 5));
  const listede = () => hedefSayisi({ sorgu: new URLSearchParams({ kanal: "eposta", hedef: "hepsi" }) }).izinli, kayitlar = () => vt.prepare("SELECT kanal || '-' || durum d FROM izinler ORDER BY id").all().map((x) => x.d).join();
  const gonder = async (ek) => { const y = mesajAl({ ...form, ...ek }, "izin-denemesi"); await dur(); return y.durum; };
  await gonder({ kampanya: "evet" });
  const no = bir("SELECT id FROM musteriler WHERE eposta = 'onay@ornek.test'").id, once0 = listede();
  bak("Kampanya kutusu boşsa ya da değeri bozuksa izin yazılmaz, form yine gider", kayitlar() === "" && once0 === 0);
  bak("İşaretlenen kutu e-posta izni yazar, kişi kampanya listesine girer", await gonder({ kampanya: true }) === 201 && kayitlar() === "eposta-verildi" && listede() === 1);
  bak("İkinci onay izni çoğaltmaz, boş bırakmak izni kaldırmaz", await gonder({ kampanya: true }) === 201 && await gonder({}) === 201 && kayitlar() === "eposta-verildi" && listede() === 1);
  const geri = [izinGeriAl({ no, kanal: "eposta" }).durum]; await dur();
  bak("CRM'den kapatılan izin kişiyi listeden çıkarır, ikinci kez kapatılmaz", [...geri, izinGeriAl({ no, kanal: "eposta" }).durum, izinGeriAl({ no, kanal: "toString" }).durum, izinGeriAl({ no: 999999, kanal: "eposta" }).durum, izinGeriAl(null).durum].join() === "200,409,422,404,422" && listede() === 0);
  bak("Teklif formundaki onay da izin yazar", teklifAl({ ...teklif, eposta: "onay@ornek.test", kampanya: true }, "izin-teklifi").durum === 201 && kayitlar() === "eposta-verildi,eposta-geri_alindi,eposta-verildi" && listede() === 1);
  yap("DELETE FROM mesajlar WHERE musteri_id = ?", no); yap("DELETE FROM teklifler WHERE musteri_id = ?", no); yap("DELETE FROM musteriler WHERE id = ?", no);
  bak("Müşteri kaydı silinince izinleri de silinir", bir("SELECT count(*) n FROM izinler").n === 0);
}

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
const baskasinin = (no) => Object.entries(TABLOLAR).flatMap(([alan, tablo]) => profil(no)[alan].filter((k) => bir(`SELECT musteri_id m FROM ${tablo} WHERE id = ?`, alan === "teklifler" ? k.no - 1000 : k.no).m !== no).map((k) => `${alan} ${k.no}`));
bak("Yalıtım: iki profilde de yalnızca kendi kayıtları vardır", !baskasinin(birinci).length && !baskasinin(ikinci).length && !JSON.stringify(profil(birinci)).includes("Yalıtım İki") && !JSON.stringify(profil(ikinci)).includes("Yalıtım Bir"), [...baskasinin(birinci), ...baskasinin(ikinci)].join());
ayni("Profil altı tür kaydın hepsini getirir", Object.keys(TABLOLAR).map((a) => profil(birinci)[a].length), [2, 1, 1, 1, 1, 1]);
const { son: sonAlis, gun: sonGun, ...rakamlar } = profil(birinci).ozet;
ayni("İptal sayılmaz, kısmi iade harcamadan ve üründen düşer", rakamlar, { siparis: 1, urun: 2, harcama: 20000, iptal: 1, iade: 0 });
bak("Profil ile müşteri listesi aynı rakamı verir", [birinci, ikinci, alici, c1, c2, c3].every((n) => { const o = profil(n).ozet, l = satir(n); return o.siparis === l.siparis && o.harcama === l.harcama && o.son === l.son && o.gun === l.gun; }));
ayni("Kanalda en yeni izin kararı geçerlidir", profil(birinci).izinler.map((i) => [i.kanal, i.durum]), [["sms", "geri_alindi"]]);
const bosProfil = profil(kisi("Yeni Müşteri"));
bak("Yeni müşterinin profili boştur, rakamı sıfırdır", Object.keys(TABLOLAR).every((a) => !bosProfil[a].length) && !bosProfil.izinler.length && bosProfil.ozet.siparis === 0 && bosProfil.ozet.harcama === 0 && bosProfil.ozet.son === null);
bak("Müşteri İlişkileri profilde tutar almaz", !/harcama|tutar":\d|fiyat/.test(JSON.stringify(profil(birinci, "musteri_iliskileri"))) && profil(birinci, "musteri_iliskileri").ozet.siparis === 1);
bak("Siparişi olmayana puan, kimseye memnuniyet uydurulmaz", bosProfil.rfm === null && profil(birinci).rfm?.f === 1 && !/memnuniyet|csat|nps/i.test(JSON.stringify(profil(birinci))));
bak("Olmayan ya da bozuk numara profil açmaz", [99999, "abc", "", `${birinci} OR 1=1`].every((n) => profil(n) === null));

console.log("\nSiparişler ekranı");
const sip = await import("../sunucu/crm/veri/siparisler.mjs");
const { SUREN, YOL } = await import("../sunucu/crm/kurallar/siparis.mjs");
const ayrinti = (no, rol = "yonetici") => sip.siparisAyrintisi({ rol, sorgu: new URLSearchParams({ no }) });
const sipListe = (rol = "yonetici", ay) => sip.siparisListesi({ rol, sorgu: new URLSearchParams(ay ? { ay } : {}) });
const ilerlet = (no, ek = {}) => sip.siparisIlerlet({ no, asama: ayrinti(no).asama, ...ek });
const panelSatis = () => { const t = panelRakamlari({ rol: "yonetici", donem: "7" }).toplamlar; return [t.net, t.siparis]; };
const alan = kisi("Sipariş Müşterisi"), profilOzeti = () => { const o = profil(alan).ozet; return [o.harcama, o.siparis, o.urun]; };
const fark = (once, sonra) => sonra.map((x, i) => x - once[i]);
const ikiKalem = { musteri: alan, teslimat: "dukkan", toplam: 2 * 59000 + 134000, kalemler: [{ urun: "oversize-tisort-dtf", renk: "siyah", beden: "M", adet: 2 }, { urun: "kapusonlu-hoodie-nakis", renk: "kemik-krem", beden: "L", adet: 1 }] };
const basta = panelSatis(), acilan = sip.siparisEkle(ikiKalem), y1 = acilan.veri.no;
bak("İki kalemli sipariş açılır, satış anındaki fiyat kaleme yazılır", acilan.durum === 201 && ayrinti(y1).kalemler.map((k) => k.fiyat).join() === "59000,134000" && ayrinti(y1).net === 252000);
ayni("Onaylanınca panel ve profil birlikte artar", [fark(basta, panelSatis()), profilOzeti()], [[252000, 1], [252000, 1, 3]]);
for (const _ of YOL.dukkan.slice(1)) ilerlet(y1);
bak("Beş aşamadan geçip tamamlanır, her geçiş zamanıyla kaydedilir", ayrinti(y1).asama === "teslim_edildi" && ayrinti(y1).teslim && ayrinti(y1).gecisler.map((g) => g.asama).join() === YOL.dukkan.join());
ayni("Tamamlanınca gelir ikinci kez eklenmez", [fark(basta, panelSatis()), profilOzeti()], [[252000, 1], [252000, 1, 3]]);
bak("Tamamlanan sipariş iptal edilmez, iadeye yönlendirilir", sip.siparisIptal({ no: y1, asama: "teslim_edildi" }).durum === 409 && ilerlet(y1).durum === 409);
const [k1, k2] = ayrinti(y1).kalemler, kismi = { no: y1, kalemler: [{ no: k1.no, adet: 1, iade: 0 }] };
bak("Kısmi iade alınır", sip.siparisIade(kismi).durum === 200 && ayrinti(y1).asama === "teslim_edildi");
bak("Aynı iade isteği ikinci kez düşülmez", sip.siparisIade(kismi).durum === 409);
ayni("Kısmi iade panelden ve profilden bir kez düşer", [fark(basta, panelSatis()), profilOzeti()], [[193000, 1], [193000, 1, 2]]);
bak("Satılandan çok, sıfır ya da bozuk iade reddedilir", [[{ no: k1.no, adet: 2, iade: 1 }], [{ no: k2.no, adet: 0, iade: 0 }], [{ no: 999999, adet: 1, iade: 0 }], [], null, [null]].every((kalemler) => sip.siparisIade({ no: y1, kalemler }).durum === 422));
bak("Kalan ürünler de gelince sipariş iade olur", sip.siparisIade({ no: y1, kalemler: [{ no: k1.no, adet: 1, iade: 1 }, { no: k2.no, adet: 1, iade: 0 }] }).veri.asama === "iade" && ayrinti(y1).net === 0);
ayni("Tam iadeden sonra panel ve profil başa döner", [fark(basta, panelSatis()), profilOzeti()], [[0, 0], [0, 0, 0]]);
const y2 = sip.siparisEkle(ikiKalem).veri.no;
bak("Teslimden önce iptal edilir", sip.siparisIptal({ no: y2, asama: "onaylandi" }).durum === 200 && ayrinti(y2).iptal && ayrinti(y2).net === 0);
bak("İptal ve iade edilen sipariş yeniden ilerletilemez", ayrinti(y2).sonraki === null && ilerlet(y2).durum === 409 && ayrinti(y2).asama === "iptal" && ayrinti(y1).sonraki === null && ilerlet(y1).durum === 409);
const iptalSonrasi = JSON.stringify([panelSatis(), profilOzeti(), ayrinti(y2)]);
bak("İkinci iptal reddedilir, gelir bir daha düşmez", sip.siparisIptal({ no: y2, asama: "iptal" }).durum === 409 && JSON.stringify([panelSatis(), profilOzeti(), ayrinti(y2)]) === iptalSonrasi);
ayni("İptalden sonra gelir başa döner", fark(basta, panelSatis()), [0, 0]);
const y3 = sip.siparisEkle({ ...ikiKalem, teslimat: "kargo", sehir: " İzmir " }).veri.no;
bak("Ekran eskiyse aşama iki kez atlamaz", sip.siparisIlerlet({ no: y3, asama: "onaylandi" }).durum === 200 && sip.siparisIlerlet({ no: y3, asama: "onaylandi" }).durum === 409 && ayrinti(y3).asama === "tasarim_hazir");
ilerlet(y3); ilerlet(y3);
ayni("Kargo firması ve takip numarası istenir", Object.keys(ilerlet(y3).veri.alanlar), ["firma", "takip"]);
bak("Bilgi yazılınca kargoya verilir", ilerlet(y3, { firma: "Örnek Kargo", takip: "ORNEK-9" }).veri.asama === "kargoda" && ayrinti(y3).takip === "ORNEK-9" && ayrinti(y3).sehir === "İzmir");
const eskiNet = ayrinti(y3).net;
bak("Ürün fiyatı değişir, geçmiş siparişin tutarı değişmez", sip.urunFiyati({ urun: "oversize-tisort-dtf", fiyat: 70000, eski: 59000 }).durum === 200 && ayrinti(y3).net === eskiNet && ayrinti(y3).kalemler[0].liste === 70000);
bak("Eski fiyatla açık kalan pencere sipariş açamaz", sip.siparisEkle(ikiKalem).durum === 409);
bak("Yeni sipariş yeni fiyatı alır, istekte gelen fiyat okunmaz", ayrinti(sip.siparisEkle({ ...ikiKalem, toplam: 274000, kalemler: ikiKalem.kalemler.map((k) => ({ ...k, fiyat: 1 })) }).veri.no).net === 274000);
bak("Geçersiz fiyat kaydedilmez", [0, -5, 1.5, "70000", null, 1e9].every((fiyat) => sip.urunFiyati({ urun: "oversize-tisort-dtf", fiyat, eski: 70000 }).durum === 422) && sip.urunFiyati({ urun: "yok", fiyat: 500, eski: 1 }).durum === 404);
const kalemHatasi = (k) => sip.siparisEkle({ ...ikiKalem, kalemler: [{ ...ikiKalem.kalemler[0], ...k }] }).veri.alanlar?.["kalem-0"];
bak("Hatalı kalem reddedilir: ürün, renk, beden, XS, adet", [{ urun: "yok" }, { renk: "mor" }, { beden: "5XL" }, { urun: "polo-yaka-dtf", beden: "XS" }, { adet: 0 }, { adet: 1.5 }, { adet: "2" }].every(kalemHatasi));
const sayim = () => bir("SELECT count(*) n FROM siparisler").n, sayimOnce = sayim();
bak("Boş, bozuk ya da müşterisiz istek sipariş açmaz", [null, [], "x", {}, { ...ikiKalem, musteri: 999999 }, { ...ikiKalem, kalemler: [] }, { ...ikiKalem, teslimat: "kargo" }].every((g) => sip.siparisEkle(g).durum === 422) && sayim() === sayimOnce);
const cift = sip.siparisEkle({ ...ikiKalem, toplam: 3 * 134000, kalemler: [{ ...ikiKalem.kalemler[1] }, { ...ikiKalem.kalemler[1], adet: 2 }] }).veri.no;
bak("Aynı ürün iki satırda yazılırsa tek kalemde toplanır", ayrinti(cift).kalemler.length === 1 && ayrinti(cift).kalemler[0].adet === 3);
musteriArsivle({ no: alan, arsiv: true });
bak("Arşivdeki müşteriye sipariş açılmaz", !!sip.siparisEkle({ ...ikiKalem, toplam: 274000 }).veri.alanlar?.musteri);
musteriArsivle({ no: alan, arsiv: false });
const bugunku = sipListe(), aydaki = bugunku.kayitlar.filter((s) => s.ay), ayAraligi = { bas: `${bugunku.ay}-01`, son: `${bugunku.ay}-${bugunku.gunSayisi}` };
ayni("Ekrandaki ay toplamı panelin kuralıyla aynıdır", [topla(aydaki, "net"), aydaki.filter((s) => !["iptal", "iade"].includes(s.asama)).length], (({ net, siparis: n }) => [net, n])(donemToplami(ayAraligi)));
bak("Süren siparişlerin hepsi ay fark etmeden listelenir", bugunku.kayitlar.filter((s) => SUREN.includes(s.asama)).length === Object.values(suAn().asamalar).reduce((a, b) => a + b, 0));
bak("Geçersiz ya da gelecek ay reddedilir", ["2026-13", "x", "2999-01", ""].every((ay) => sip.siparisListesi({ rol: "yonetici", sorgu: new URLSearchParams({ ay }) }) === null));
bak("Yönetici dışındaki roller hiçbir tutar almaz", ["musteri_iliskileri", "atolye"].every((r) => !/"(net|fiyat|liste|toplam)":/.test(JSON.stringify([sipListe(r), ayrinti(y3, r)])) && !("iade" in ayrinti(y1, r))));
bak("Baskı Personeli müşteri numarası, iptal ve iade almaz; telefon ve e-posta kimseye gitmez", !/"musteri":/.test(JSON.stringify([sipListe("atolye"), ayrinti(y3, "atolye")])) && !ayrinti(y3, "atolye").iptalOlur && !/eposta|telefon/.test(JSON.stringify([sipListe(), ayrinti(y3), sip.siparisSecenekleri()])));
const yapan = Number(yap("INSERT INTO kullanicilar (ad, eposta, rol, sifre_ozeti, olusturma) VALUES ('Geri Alan', 'geri@ornek.test', 'atolye', 'x', ?)", new Date().toISOString()).lastInsertRowid), kimle = { kim: yapan };
const y5 = sip.siparisEkle({ ...ikiKalem, toplam: 274000, tasarim: "  Ön göğüs,\n beyaz logo " }, kimle).veri.no, gorur = (kim, simdi) => sip.siparisAyrintisi({ rol: "atolye", kim, sorgu: new URLSearchParams({ no: y5 }), ...(simdi ? { simdi } : {}) }).onceki;
bak("Tasarım notu kaydedilir, eski ekrandan üstüne yazılmaz, uzunu reddedilir", ayrinti(y5).tasarim === "Ön göğüs, beyaz logo" && sip.siparisNotu({ no: y5, eski: null, tasarim: "x" }).durum === 409 && sip.siparisNotu({ no: y5, eski: "Ön göğüs, beyaz logo", tasarim: "a".repeat(301) }).durum === 422 && sip.siparisNotu({ no: y5, eski: "Ön göğüs, beyaz logo", tasarim: "Sırt" }).durum === 200 && ayrinti(y5).tasarim === "Sırt" && sip.siparisNotu({ no: y1, eski: null, tasarim: "x" }).durum === 409);
sip.siparisIlerlet({ no: y5, asama: "onaylandi" }, kimle);
bak("Son adımı yalnızca yapan kişi, 10 dakika içinde geri alabilir", gorur(yapan) === "onaylandi" && gorur(yapan + 1) === null && gorur(yapan, new Date(Date.now() + 660000).toISOString()) === null && sip.siparisGeri({ no: y5, asama: "tasarim_hazir" }, { kim: yapan + 1 }).durum === 409);
bak("Geri alınan adım silinir, sipariş önceki aşamadan yeniden ilerler", sip.siparisGeri({ no: y5, asama: "tasarim_hazir" }, kimle).durum === 200 && ayrinti(y5).asama === "onaylandi" && ayrinti(y5).gecisler.length === 1 && sip.siparisGeri({ no: y5, asama: "onaylandi" }, kimle).durum === 409 && sip.siparisIlerlet({ no: y5, asama: "onaylandi" }, kimle).durum === 200);
for (const _ of YOL.dukkan.slice(2)) sip.siparisIlerlet({ no: y5, asama: ayrinti(y5).asama }, kimle);
bak("Yanlış basılan teslim geri alınır, teslim saati silinir", ayrinti(y5).asama === "teslim_edildi" && sip.siparisGeri({ no: y5, asama: "teslim_edildi" }, kimle).veri.asama === "teslime_hazir" && ayrinti(y5).teslim === null);
sip.siparisIptal({ no: y5, asama: "teslime_hazir" }, kimle);
bak("İptal geri alınamaz", gorur(yapan) === null && sip.siparisGeri({ no: y5, asama: "iptal" }, kimle).durum === 409 && ayrinti(y5).asama === "iptal");
const anahtarli = { ...ikiKalem, toplam: 274000, anahtar: "a1" }, ilkNo = sip.siparisEkle(anahtarli).veri.no, sayimAnahtar = sayim();
bak("Yanıtı kaybolup yeniden gönderilen form ikinci sipariş açmaz", sip.siparisEkle(anahtarli).veri.no === ilkNo && sayim() === sayimAnahtar);
bak("Dizi ya da nesne gönderilen alan hata verir, sunucuyu düşürmez", !!kalemHatasi({ renk: ["siyah"] }) && sip.siparisEkle({ ...ikiKalem, teslimat: ["dukkan"] }).durum === 422 && sip.siparisIlerlet({ no: { toString: 1 } }).durum === 404);
const yarin = new Date(Date.now() + 86400000).toISOString(), y6 = Number(yap("INSERT INTO siparisler (musteri_id, teslimat, asama, siparis_zamani, teslim_zamani) VALUES (?, 'dukkan', 'teslim_edildi', ?, ?)", alan, an, yarin).lastInsertRowid);
bak("Teslim saati gelmemiş kayıt teslim edilmiş sayılmaz", ayrinti(y6).asama === "teslime_hazir" && ayrinti(y6).teslim === null && !ayrinti(y6).iadeOlur && sipListe().kayitlar.find((s) => s.no === y6).asama === "teslime_hazir" && profil(alan).siparisler.find((s) => s.no === y6).asama === "teslime_hazir");
bak("Teslime hazır görünen kayıt teslim edilebilir", ilerlet(y6).veri.asama === "teslim_edildi" && ayrinti(y6).teslim < yarin);

// Kapı: istek gerçek adresten, gerçek oturumla geçer.
const { crmIstegi } = await import("../sunucu/crm/crm.mjs"), { anahtarOzeti } = await import("../sunucu/crm/kurallar/giris.mjs"), kul = await import("../sunucu/crm/veri/kullanicilar.mjs");
class Hata extends Error { constructor(durum) { super(); this.durum = durum; } }
async function kapi(rol, ad, govde) {
  if (rol) { const no = kul.kullaniciNo(`${rol}@kapi.test`) ?? kul.kullaniciEkle({ ad: "Kapı Deneme", eposta: `${rol}@kapi.test`, rol, sifreOzeti: "x" }); try { kul.oturumAc(anahtarOzeti(rol), no, 600); } catch { /* oturum zaten açık */ } }
  let durum = 0;
  const q = { method: govde ? "POST" : "GET", url: `/api/crm/${ad}`, headers: { host: "localhost:1", origin: "http://localhost:1", "content-type": "application/json", cookie: `jps_oturum=${rol}` } };
  try { await crmIstegi(q, {}, `/api/crm/${ad.split("?")[0]}`, { Hata, json: (_, d) => { durum = d; }, govdeOku: async () => govde, YEREL: true }); } catch (e) { durum = e.durum ?? 500; }
  return durum;
}
/* --- Baskı masası --- */
const { default: zlib } = await import("node:zlib"), { gorselCoz, EN_COK_BAYT } = await import("../sunucu/gorsel.mjs"), tas = await import("../sunucu/crm/veri/tasarimlar.mjs");
const pngYap = (en, boy) => { // gerçek, açılabilir bir PNG
  const parca = (tur, v) => { const g = Buffer.concat([Buffer.from(tur), v]), b = Buffer.alloc(4), c = Buffer.alloc(4); b.writeUInt32BE(v.length); c.writeUInt32BE(zlib.crc32(g)); return Buffer.concat([b, g, c]); };
  const bas = Buffer.alloc(13); bas.writeUInt32BE(en); bas.writeUInt32BE(boy, 4); bas.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), parca("IHDR", bas), parca("IDAT", zlib.deflateSync(Buffer.alloc((en * 4 + 1) * boy))), parca("IEND", Buffer.alloc(0))]).toString("base64");
};
const dosya = { ad: "C:\\gizli\\kulup_logosu.exe.png", veri: pngYap(600, 300) }, cozulen = gorselCoz(dosya);
ayni("Görselin türü ve ölçüsü içinden okunur, klasör yolu atılır", [cozulen.tur, cozulen.en, cozulen.boy, cozulen.dosya, cozulen.ad], ["image/png", 600, 300, "kulup_logosu.exe.png", "kulup logosu.exe"]);
const kodla = (m) => Buffer.from(m).toString("base64");
bak("SVG, HTML, boş ve görsel olmayan dosya reddedilir", ["<svg xmlns='http://www.w3.org/2000/svg' onload='x()'/>", "<html><script>1</script></html>", ""].every((m) => gorselCoz({ ad: "a.png", veri: kodla(m) }).hata) && !!gorselCoz(null).hata && !!gorselCoz({ veri: 5 }).hata);
bak("8 MB'tan büyük dosya ve 12.000 pikselden büyük kenar reddedilir", !!gorselCoz({ ad: "a.png", veri: "A".repeat(Math.ceil(EN_COK_BAYT * 4 / 3) + 8) }).hata && !!gorselCoz({ ad: "a.png", veri: pngYap(12001, 16) }).hata);
bak("Yarım kalan dosya ve 50 megapikselden büyük görsel reddedilir", !!gorselCoz({ ad: "a.png", veri: Buffer.from(dosya.veri, "base64").subarray(0, -12).toString("base64") }).hata && (() => { const b = Buffer.from(dosya.veri, "base64"); b.writeUInt32BE(9000, 16); b.writeUInt32BE(9000, 20); return !!gorselCoz({ ad: "a.png", veri: b.toString("base64") }).hata; })());
const tMus = kisi("Tasarım Deneme"), tDiger = kisi("Başka Müşteri"), tSip = (musteri, urun) => { const no = siparis({ musteri }); kalem(no, { urun }); return no; };
const ts1 = tSip(tMus, "regular-tisort-dtf"), ts2 = tSip(tMus, "fermuarli-hoodie-dtf"), ts3 = tSip(tDiger, "regular-tisort-dtf");
const yer = { yuz: "on", yer: "orta", en: 28, ust: 8 }, tBak = (no, rol = "yonetici") => sip.siparisAyrintisi({ rol, sorgu: new URLSearchParams({ no }) });
const ilkYukleme = { no: ts1, ...yer, surum: null, anahtar: "t1", dosya };
bak("Tasarım yüklenir, siparişte yeri ve ölçüsüyle görünür", tas.tasarimYukle(ilkYukleme).durum === 201 && tBak(ts1).tasarimlar.length === 1 && tBak(ts1).tasarimlar[0].en === 28 && tBak(ts1).tasarimlar[0].px === 600);
bak("Aynı yükleme iki kez gelirse ikinci dosya oluşmaz", tas.tasarimYukle(ilkYukleme).durum === 201 && bir("SELECT count(*) n FROM tasarimlar WHERE musteri_id = ?", tMus).n === 1);
const t1 = () => tBak(ts1).tasarimlar[0], inen = tas.tasarimDosyasi({ sorgu: new URLSearchParams({ no: t1().no }) });
bak("İndirilen dosya yüklenenle aynıdır", inen.icerik.toString("base64") === dosya.veri && inen.tur === "image/png");
bak("Baskı Personeli tasarımı görür, müşteri numarasını görmez", tBak(ts1, "atolye").tasarimlar.length === 1 && !("musteri" in tBak(ts1, "atolye")));
bak("Eski ekrandan gelen değişiklik üstüne yazmaz", tas.tasarimYerlestir({ no: ts1, ...yer, en: 20, tasarim: t1().no, surum: "2020-01-01T00:00:00.000Z" }).durum === 409 && t1().en === 28);
tas.tasarimOnayi({ no: ts1, yuz: "on", onay: true, surum: t1().surum });
const onayli = !!t1().onay, adliSurum = t1().surum;
tas.tasarimYerlestir({ no: ts1, ...yer, tasarim: t1().no, ad: "Kulüp logosu", surum: adliSurum });
bak("Adı değişen tasarıma eski ekrandan yazılmaz", tas.tasarimYerlestir({ no: ts1, ...yer, tasarim: t1().no, ad: "Eski ad", surum: adliSurum }).durum === 409);
bak("Yalnızca adı değişen tasarımın onayı kalır", onayli && t1().ad === "Kulüp logosu" && !!t1().onay);
tas.tasarimYerlestir({ no: ts1, ...yer, en: 20, tasarim: t1().no, surum: t1().surum });
bak("Ölçüsü değişen tasarımın müşteri onayı silinir", t1().en === 20 && t1().onay === null);
const ilet = (no, ek) => tas.tasarimYerlestir({ no, ...yer, tasarim: t1().no, surum: null, ...ek }).durum;
bak("Fermuarlı ürünün ön ortasına, sırtın yanına ve sınır dışı ölçüye baskı konmaz", ilet(ts2, {}) === 422 && ilet(ts2, { yuz: "arka", yer: "sol-gogus" }) === 422 && ilet(ts2, { yer: "sol-gogus", en: 41 }) === 422 && ilet(ts2, { yer: "kol" }) === 422 && ilet(ts2, { yuz: ["on"] }) === 422 && ilet(ts2, { yer: "sol-gogus", en: 8.5 }) === 422);
bak("Aynı müşterinin öteki siparişinde kullanılır, başka müşterinin siparişine konmaz", ilet(ts2, { yer: "sol-gogus", en: 8 }) === 201 && ilet(ts3, {}) === 404 && tBak(ts2).tasarimlari.length === 1 && tBak(ts3).tasarimlari.length === 0);
bak("Profilde müşterinin tasarımı bir kez durur", profil(tMus).tasarimlari.length === 1 && profil(tMus).siparisler.every((s) => s.tasarim?.no === t1().no));
bak("Siparişten kaldırılan tasarımın dosyası müşteride kalır", tas.tasarimKaldir({ no: ts1, yuz: "on", surum: t1().surum }).durum === 200 && tBak(ts1).tasarimlar.length === 0 && bir("SELECT count(*) n FROM tasarimlar WHERE musteri_id = ?", tMus).n === 1);
sip.siparisIptal({ no: ts2, asama: tBak(ts2).asama });
bak("İptal edilen sipariş, müşterinin bastırdığı tasarım sayılmaz", profil(tMus).tasarimlari.every((t) => !t.gecerli));
bak("İptal edilen siparişin tasarımı değişmez", tas.tasarimKaldir({ no: ts2, yuz: "on", surum: tBak(ts2).tasarimlar[0].surum }).durum === 409 && tBak(ts2).tasarimlar.length === 1);
const tTek = teklifAl({ ...teklif, eposta: "tasarim@ornek.test", tasarim: dosya }, "tasarim"), tTekNo = Number(tTek.veri.no?.slice(2)) - 1000;
bak("Siteden eklenen dosya teklifle ve müşteriyle birlikte kaydedilir", tTek.durum === 201 && bir("SELECT d.musteri_id = t.musteri_id AS ayni FROM teklifler t JOIN tasarimlar d ON d.id = t.tasarim_id WHERE t.id = ?", tTekNo)?.ayni === 1);
const { yerVar } = await import("../sunucu/gorsel.mjs");
bak("Siteden gelen dosyaların toplamı sınırlıdır", yerVar(0) && !yerVar(1, 0) && !yerVar(0, 10));
const tTekSay = bir("SELECT count(*) n FROM teklifler").n;
bak("Bozuk dosyalı teklif hiç kaydedilmez, hatası alanında döner", !!teklifAl({ ...teklif, tasarim: { ad: "a.png", veri: kodla("metin") } }, "tasarim").veri.hatalar?.tasarim && bir("SELECT count(*) n FROM teklifler").n === tTekSay);
bak("Teklif listesinde tasarım görünür, dosyanın içi listeye girmez", (await import("../sunucu/crm/veri/kayitlar.mjs")).teklifListesi({ rol: "atolye" }).kayitlar.some((k) => k.tasarim?.px === 600 && !("icerik" in k.tasarim)));

const kapilar = async (rol, adlar, govde) => (await Promise.all(adlar.map((ad) => kapi(rol, ad, govde)))).join();
ayni("Oturumsuz istek 401 alır", await kapilar("", ["siparisler", "siparis-secenek", "tasarim-dosya?no=1"]), "401,401,401");
ayni("Baskı Personeli sipariş açamaz, iptal ve iade edemez, fiyat değiştiremez, izin kapatamaz", await kapilar("atolye", ["siparis-ekle", "siparis-iptal", "siparis-iade", "urun-fiyat", "musteri-kaydet", "izin-geri"], { no: 999999 }), "403,403,403,403,403,403");
ayni("Baskı Personeli aşama ilerletir, geri alır, not yazar", await kapilar("atolye", ["siparis-ilerlet", "siparis-geri", "siparis-not"], { no: 999999 }), "404,404,404");
ayni("Baskı Personeli form seçeneklerini, fiyatları ve müşterileri okuyamaz", await kapilar("atolye", ["siparis-secenek", "urun-fiyatlari", "musteriler", "rakamlar", "siparisler"]), "403,403,403,403,200");
ayni("Müşteri İlişkileri iptal ve iade eder, fiyat değiştiremez", await kapilar("musteri_iliskileri", ["siparis-iptal", "siparis-iade", "urun-fiyat"], { no: 999999 }), "404,404,403");
bak("Olmayan sipariş açılmaz ve değişmez", ayrinti(999999) === null && [sip.siparisIlerlet, sip.siparisGeri, sip.siparisNotu, sip.siparisIptal, sip.siparisIade].every((f) => f({ no: 999999 }).durum === 404 && f(null).durum === 404));

console.log("\nTeklifin durumu ve siparişe dönmesi");
const { bugunYapilacaklar } = await import("../sunucu/crm/veri/panel.mjs"), tkl = await import("../sunucu/crm/veri/teklifler.mjs");
{
  const teklifBak = (no, rol = "yonetici") => tkl.teklifAyrintisi({ rol, sorgu: new URLSearchParams({ no }) });
  const tYeni = (ek) => Number(teklifAl({ ...teklif, eposta: "siparise@ornek.test", bedenler: { L: 1, M: 2 }, aciklama: "Sırta logo, telefonum 0500 000 00 00", ...ek }, "teklif-durum").veri.no.slice(2));
  const tk1 = tYeni({ tasarim: dosya }), tk2 = tYeni(), tGec = (no, durum, yeni) => tkl.teklifIlerlet({ no, durum, yeni }).durum, bekleyen = () => bugunYapilacaklar().isler.find((i) => i.id === "teklif").sayi;
  ayni("Ayrıntıda açıklama ve küçükten büyüğe beden dağılımı görünür", [teklifBak(tk1).aciklama, ...teklifBak(tk1).bedenler.map((b) => `${b.beden}${b.adet}`)].join(), "Sırta logo, telefonum 0500 000 00 00,M2,L1");
  bak("Baskı Personeli'ne açıklama, e-posta, telefon ve tutar gitmez", ["aciklama", "eposta", "telefon", "musteri", "liste"].every((a) => !(a in teklifBak(tk1, "atolye"))) && teklifBak(tk1, "atolye").bedenler.length === 2);
  const tFiyat = bir("SELECT liste_fiyati f FROM urunler WHERE kalip = 'regular-tisort' AND baski = 'dtf'").f, tMusteri = teklifBak(tk1).musteri;
  ayni("Liste fiyatıyla tutar, adet ile katalog fiyatının çarpımıdır", teklifBak(tk1).liste, 3 * tFiyat);
  const tOner = teklifBak(tYeni({ baski: "oner" }));
  ayni("Baskı türünü bize bırakan teklifte her türün tutarı ayrı görünür", [tOner.liste, tOner.secenekler.length, tOner.secenekler.find((s) => s.baski === "dtf").tutar].join(), `,3,${3 * tFiyat}`);
  ayni("Teklif listesinde bedenler küçükten büyüğe yazar", (await import("../sunucu/crm/veri/kayitlar.mjs")).teklifListesi({ rol: "atolye" }).kayitlar.find((k) => k.no === `T-${tk1}`).bedenler, "M 2, L 1");
  const tSiparis = (no, ek) => sip.siparisEkle({ teklif: no, musteri: tMusteri, teslimat: "dukkan", toplam: 3 * tFiyat, kalemler: teklifBak(no).bedenler.map((b) => ({ urun: "regular-tisort-dtf", renk: "siyah", ...b })), ...ek });
  ayni("Yanıt verilmemiş teklif siparişe çevrilmez, atlanan durum kabul edilmez", [tSiparis(tk1).durum, tGec(tk1, "yeni", "onaylandi"), tGec(tk1, "yeni", "yok")].join(), "409,409,409");
  const tOnce = bekleyen();
  bak("Teklif verilince panelde bekleyen iş bir azalır", tGec(tk1, "yeni", "teklif_verildi") === 200 && bekleyen() === tOnce - 1);
  ayni("Eski ekrandan gelen değişiklik reddedilir", tGec(tk1, "yeni", "iptal"), 409);
  ayni("Teklif başka müşteriye sipariş olmaz", tSiparis(tk1, { musteri: b.id }).durum, 422);
  const tSon = tSiparis(tk1), tSipNo = tSon.veri.no;
  ayni("Siparişe çevrilen teklif onaylanır ve ikisi birbirine bağlanır", [tSon.durum, teklifBak(tk1).durum, teklifBak(tk1).siparis === tSipNo, ayrinti(tSipNo).teklif === tk1].join(), "201,onaylandi,true,true");
  ayni("Aynı teklif ikinci kez siparişe dönmez, durumu elle değişmez", [tSiparis(tk1).durum, tGec(tk1, "onaylandi", "iptal"), teklifBak(tk1).gecilir.length].join(), "409,409,0");
  ayni("Teklifin tasarımı yeniden yüklenmeden siparişe konur", tas.tasarimYerlestir({ no: tSipNo, yuz: "on", yer: "sol-gogus", en: 8, ust: 5, tasarim: teklifBak(tk1).tasarim.no, surum: null }).durum, 201);
  ayni("Vazgeçilen teklif iptal olur, yeniden açılınca yine yanıt bekler", [tGec(tk2, "yeni", "iptal"), tSiparis(tk2).durum, tGec(tk2, "iptal", "yeni"), teklifBak(tk2).durum].join(), "200,409,200,yeni");
  bak("Profildeki teklif numarası müşterinin gördüğü numaradır", profil(tMusteri).teklifler.some((t) => t.no === tk1) && profil(tMusteri).siparisler[0].teklif === tk1);
  ayni("Baskı Personeli teklifi okuyamaz, durumunu değiştiremez", [await kapilar("atolye", [`teklif?no=${tk2}`]), await kapilar("atolye", ["teklif-ilerlet"], { no: tk2 }), await kapilar("musteri_iliskileri", ["teklif-ilerlet"], { no: 999999 })].join(), "403,403,404");
  bak("Olmayan ya da bozuk numaralı teklif açılmaz", [999999, 5, "x", ""].every((n) => teklifBak(n) === null) && tkl.teklifIlerlet(null).durum === 404);
}

console.log("\nDestek talepleri");
const dst = await import("../sunucu/crm/veri/destek.mjs"), dk = await import("../sunucu/crm/kurallar/destek.mjs");
const talepBak = (no, simdi) => dst.destekAyrintisi({ sorgu: new URLSearchParams({ no }), ...(simdi ? { simdi } : {}) }), sorumlu = Number(yap("INSERT INTO kullanicilar (ad, eposta, rol, sifre_ozeti, olusturma) VALUES ('Destek Deneme', 'destek@ornek.test', 'musteri_iliskileri', 'x', ?)", an).lastInsertRowid);
const talepAc = (ek) => dst.talepAc({ musteri: alan, konu: "Yanlış ürün geldi", oncelik: "acil", sorumlu, ...ek }, kimle), gec = (no, yeni, ek) => dst.talepIlerlet({ no, durum: talepBak(no).durum, yeni, ...ek }, kimle);
ayni("Acil ilk yanıt hedefi 2 saattir, çözüm hedefi ayrıdır", [dk.HEDEF.acil.yanit, dk.HEDEF.acil.cozum].join(), "2,9.5");
ayni("Cumartesi 18.30'da açılan acil kaydın hedefi pazartesi 11.00", dk.hedefAni("2026-12-26T15:30:00.000Z", 2), "2026-12-28T08:00:00.000Z");
ayni("Pazar ve gece süreye sayılmaz", dk.acikSure("2026-12-26T15:30:00.000Z", "2026-12-28T08:00:00.000Z"), 7200000);
ayni("Pazar açılan kaydın süresi pazartesi 09.30'da başlar", dk.hedefAni("2026-12-27T09:00:00.000Z", 2), "2026-12-28T08:30:00.000Z");
const yanitla = (yanit) => dk.hedefDurumu("yanit", { acilis: "2026-12-28T07:00:00.000Z", oncelik: "acil", yanit }, "2026-12-28T15:00:00.000Z").asti;
ayni("Tam 2 saatte dönülen kayıt hedeftedir, 2 saat 1 dakikada dönülen aşar", [yanitla("2026-12-28T09:00:00.000Z"), yanitla("2026-12-28T09:01:00.000Z"), yanitla(null)].join(), "false,true,true");
const acikSayi = () => bugunYapilacaklar().isler.find((i) => i.id === "sikayet"), onceAcik = acikSayi().sayi, d1 = talepAc().veri.no;
ayni("Yeni talep açık başlar, yanıt ve çözüm saati boştur", [talepBak(d1).durum, talepBak(d1).yanit, talepBak(d1).cozum].join(), "acik,,");
bak("Panel yeni talebi hemen sayar", acikSayi().sayi === onceAcik + 1 && acikSayi().acil >= 1);
ayni("Açık talep çözüldüye ya da kapandıya atlayamaz", ["cozuldu", "kapandi", "acik", "yok"].map((y) => gec(d1, y, { cozum: "Deneme" }).durum).join(), "409,409,409,409");
bak("Müşteriye dönülünce işlemde olur, ilk yanıt saati yazılır", gec(d1, "islemde").durum === 200 && !!talepBak(d1).yanit && !talepBak(d1).cozum);
bak("Çözüm notu olmadan çözüldü sayılmaz", gec(d1, "cozuldu").veri.alanlar?.cozum && gec(d1, "kapandi").durum === 409 && talepBak(d1).durum === "islemde");
bak("Çözülünce çözüm saati ve notu yazılır, panelden düşer", gec(d1, "cozuldu", { cozum: "Doğru beden basıldı" }).durum === 200 && !!talepBak(d1).cozum && acikSayi().sayi === onceAcik);
const ilkYanit = talepBak(d1).yanit;
bak("Çözülen talep yeniden açılır: çözüm silinir, ilk yanıt kalır", gec(d1, "islemde").durum === 200 && talepBak(d1).cozum === null && talepBak(d1).yanit === ilkYanit && acikSayi().sayi === onceAcik + 1);
gec(d1, "cozuldu", { cozum: "Yeniden basıldı" }); gec(d1, "kapandi");
ayni("Kapanan talep hiçbir duruma dönmez", [talepBak(d1).durum, ...dk.DURUMLAR.map((y) => gec(d1, y).durum)].join(), "kapandi,409,409,409,409");
ayni("Her geçiş sırasıyla ve yapan kişiyle kaydedilir", talepBak(d1).gecisler.map((g) => g.durum).join(), "acik,islemde,cozuldu,islemde,cozuldu,kapandi");
bak("Kapalı kayıttan memnuniyet türetilmez", !/memnuniyet|puan|csat|nps/i.test(JSON.stringify([talepBak(d1), dst.destekListesi().hedefler])));
const d2 = talepAc({ oncelik: "normal" }).veri.no, atama = (ek) => dst.talepAta({ no: d2, sorumlu, oncelik: "acil", eskiSorumlu: sorumlu, eskiOncelik: "normal", ...ek });
bak("Öncelik değişince hedef değişir, eski ekrandan gelen değişiklik reddedilir", talepBak(d2).hedef.yanit === 4 && atama().durum === 200 && talepBak(d2).hedef.yanit === 2 && atama().durum === 409);
ayni("Öncelik değişikliği iz bırakır, durum geçişi sayılmaz", talepBak(d2).oncelikler.map((o) => o.eski + ">" + o.oncelik).join() + talepBak(d2).gecisler.length, "normal>acil1");
ayni("Olmayan sorumlu, bilinmeyen öncelik ve çözülmüş kayıt atanmaz", [atama({ eskiOncelik: "acil", sorumlu: 9999 }).durum, atama({ eskiOncelik: "acil", oncelik: "x" }).durum, dst.talepAta({ no: d1 }).durum].join(), "422,422,409");
bak("Eksik form alan alan söylenir", ["musteri", "konu", "oncelik", "sorumlu"].every((a) => dst.talepAc({}).veri.alanlar[a]) && !!talepAc({ siparis: 999999 }).veri.alanlar.siparis);
bak("Yeniden gönderilen talep formu ikinci kayıt açmaz", talepAc({ anahtar: "t1" }).veri.no === talepAc({ anahtar: "t1" }).veri.no);
const mesajNo = Number(yap("INSERT INTO mesajlar (ad, eposta, konu, mesaj, kvkk_zamani, olusturma, musteri_id) VALUES ('Deneme Kişi', 'deneme@ornek.test', 'siparis', 'Siparişim ne zaman gelir', ?, ?, ?)", an, an, alan).lastInsertRowid);
bak("Mesajdan bir kez talep açılır, mesaj okundu olur", talepAc({ mesaj: mesajNo }).durum === 201 && talepAc({ mesaj: mesajNo }).durum === 409 && bir("SELECT durum FROM mesajlar WHERE id = ?", mesajNo).durum === "okundu");
bak("Mesaj yalnızca ileri işaretlenir", dst.mesajIsaretle({ no: mesajNo, yeni: "yanitlandi" }).durum === 200 && dst.mesajIsaretle({ no: mesajNo, yeni: "okundu" }).durum === 409);
const elle = (acilis, yanit, cozum, durum) => Number(yap("INSERT INTO destek_talepleri (musteri_id, konu, oncelik, durum, acilis, ilk_yanit, cozum) VALUES (?, 'Süre denemesi', 'acil', ?, ?, ?, ?)", alan, durum, acilis, yanit, cozum).lastInsertRowid);
const gelecek = elle(an, yarin, yarin, "kapandi");
bak("Yanıt ve çözüm saati gelmemiş kayıt açık görünür", talepBak(gelecek).durum === "acik" && talepBak(gelecek).cozum === null && gec(gelecek, "islemde").durum === 200 && talepBak(gelecek).yanit < yarin);
const cozulenler = () => bir("SELECT count(*) n, avg((julianday(cozum) - julianday(acilis)) * 24) saat FROM destek_talepleri WHERE cozum IS NOT NULL AND cozum >= ? AND cozum <= ?", new Date(new Date().getFullYear(), 0, 1).toISOString(), new Date().toISOString());
const ort = () => dst.destekListesi().donemler.yil.cozum, onceOrt = ort();
elle(an, null, null, "acik"); elle(an, an, null, "islemde");
bak("Ortalama çözüm yalnızca çözüm saati olan kayıtlardan çıkar", ort() === onceOrt && Math.abs(onceOrt - cozulenler().saat) < 0.06, `${onceOrt} / ${cozulenler().saat}`);
ayni("Baskı Personeli talepleri göremez, açamaz, ilerletemez", [await kapilar("atolye", ["destek", "talep?no=1", "talep-secenek", "talep-siparisleri", "mesajlar"]), await kapilar("atolye", ["talep-ac", "talep-ilerlet", "talep-ata", "mesaj-isaretle"], { no: 1 })].join(), Array(9).fill(403).join());
ayni("Müşteri İlişkileri talepleri görür ve işler", [await kapilar("musteri_iliskileri", ["destek", "talep-secenek"]), await kapilar("musteri_iliskileri", ["talep-ilerlet", "talep-ata"], { no: 999999 })].join(), "200,200,404,404");
bak("Bozuk istek sunucuyu düşürmez", [dst.talepAc, dst.talepIlerlet, dst.talepAta, dst.mesajIsaretle].every((f) => [null, [], { konu: "👍👍", oncelik: "acil", musteri: alan, sorumlu }, { no: {}, konu: ["a"], oncelik: ["acil"] }].every((g) => f(g).durum >= 400)));

console.log("\nKampanyalar");
const kmp = await import("../sunucu/crm/veri/kampanyalar.mjs"), kk = await import("../sunucu/crm/kurallar/kampanya.mjs"), YON = { rol: "yonetici" };
// Bu bölüm yalnızca kendi kurduğu kişilere bakar: önceki bölümlerin izinleri geri alınır.
const izinYaz = (no, kanal, karar, zaman) => yap("INSERT INTO izinler (musteri_id, kanal, durum, zaman) VALUES (?, ?, ?, ?)", no, kanal, karar, zaman), sonra = (zaman, gun) => kk.gunSonra(zaman, gun);
for (const m of vt.prepare("SELECT id FROM musteriler").all()) for (const kanal of Object.keys(kk.KANALLAR)) izinYaz(m.id, kanal, "geri_alindi", once(0.01));
const izinli = kisi("İzinli Kişi"), izinsiz = kisi("İzinsiz Kişi"), geriAlan = kisi("Geri Alan"), baskaKanal = kisi("Başka Kanal"), arsivli = kisi("Arşivli Kişi");
for (const no of [izinli, geriAlan, arsivli]) izinYaz(no, "sms", "verildi", once(30));
izinYaz(geriAlan, "sms", "geri_alindi", once(5)); izinYaz(baskaKanal, "eposta", "verildi", once(30)); yap("UPDATE musteriler SET durum = 'arsiv' WHERE id = ?", arsivli);
const kForm = { ad: " Deneme  kampanyası ", kanal: "sms", hedef: "hepsi", mesaj: "Yeni tişörtlerin siparişi açıldı.", gun: 14, maliyet: 10000 }, kAc = (ek, kim = YON) => kmp.kampanyaAc({ ...kForm, ...ek }, kim), kBak = (no, simdi, rol = "yonetici") => kmp.kampanyaAyrintisi({ rol, sorgu: new URLSearchParams({ no }), ...(simdi ? { simdi } : {}) });
const hedefteki = (no, simdi) => kBak(no, simdi).kisiler.map((m) => m.musteri), sayac = (kanal, hedef = "hepsi") => kmp.hedefSayisi({ sorgu: new URLSearchParams({ kanal, hedef }) });
const kIlk = kAc(), kNo = kIlk.veri.no;
ayni("İzinli müşteri listeye girer; izinsiz, iznini geri alan, başka kanala izin veren ve arşivli giremez", [kIlk.durum, hedefteki(kNo)], [201, [izinli]]);
bak("Formdaki kişi sayısı ile kurulan liste aynıdır, izinsizler ayrı sayılır", sayac("sms").izinli === 1 && sayac("sms").izinsiz >= 3 && sayac("sms").izinli === kIlk.veri.hedeflenen && kBak(kNo).izinsiz === sayac("sms").izinsiz);
bak("Hazırlanan kampanya gönderilmiş sayılmaz, oranı yoktur", kBak(kNo).durum === "hazir" && kBak(kNo).ulasan === 0 && kBak(kNo).oran === null && kmp.kampanyaIsaret({ no: kNo, musteri: izinli, isaret: "yanit" }).durum === 409);
izinYaz(geriAlan, "sms", "verildi", once(0.005)); izinYaz(izinli, "sms", "geri_alindi", once(0.004));
const kGitti = kmp.kampanyaGonderildi({ no: kNo });
ayni("Gönderim anında izin yeniden bakılır: iznini geri alan listeden çıkar", [kGitti.durum, hedefteki(kNo)], [200, [geriAlan]]);
ayni("Aynı kampanya iki kez gönderilmez, gönderilen silinmez", [kmp.kampanyaGonderildi({ no: kNo }).durum, kmp.kampanyaSil({ no: kNo }).durum], [409, 409]);
const kIsaret = (isaret, musteri = geriAlan) => { const s = kmp.kampanyaIsaret({ no: kNo, musteri, isaret }), k = kBak(kNo); return [s.durum, k.hedeflenen, k.ulasan, k.ilgilenen]; };
ayni("Yanıt iki kez işaretlense de bir kez sayılır, yanlış işaret düzelir", [kIsaret("yanit"), kIsaret("yanit"), kIsaret("yok")], [[200, 1, 1, 1], [200, 1, 1, 1], [200, 1, 1, 0]]);
ayni("Ulaşmayan kişi paydadan çıkar, kampanya yine gönderilmiş kalır", [kIsaret("ulasmadi"), kBak(kNo).oran, kBak(kNo).durum, kmp.kampanyaSil({ no: kNo }).durum, kIsaret("yanit")], [[200, 1, 0, 0], null, "suruyor", 409, [200, 1, 1, 1]]);
ayni("Listede olmayan müşteri ve bilinmeyen durum işaretlenmez", [kIsaret("yanit", izinli)[0], kIsaret("okudu")[0]], [409, 422]);
bak("İzni olan kimse yoksa kampanya kurulmaz", kAc({ kanal: "whatsapp" }).durum === 422 && kAc({ kanal: "whatsapp" }).veri.alanlar.hedef.includes("WhatsApp izni olan"));
ayni("Eksik ve bozuk form alan alan geri döner", Object.keys(kAc({ ad: "a", kanal: "faks", hedef: "x", mesaj: "kısa", gun: 15, gorsel: "yok", maliyet: -1 }).veri.alanlar).sort(), ["ad", "gorsel", "gun", "hedef", "kanal", "maliyet", "mesaj"]);
const kSayim = () => bir("SELECT count(*) n FROM kampanyalar").n, kSayimOnce = kSayim(), kTek = kAc({ anahtar: "k1" }), kTekrar = kAc({ anahtar: "k1" });
bak("Aynı form iki kez gelirse tek kampanya açılır, gönderilmeyen silinir", kTek.veri.no === kTekrar.veri.no && kSayim() === kSayimOnce + 1 && kmp.kampanyaSil({ no: kTek.veri.no }).durum === 200 && kSayim() === kSayimOnce);

// Elle kurulan geçmiş: A ve B çakışır, C'nin maliyeti yoktur, D'nin sonucu yoktur.
const K0 = "2019-03-04T09:00:00.000Z", kSon = "2019-06-01T09:00:00.000Z";
const kKur = (ad, bas, gun, maliyet, ulasti, ilgi = []) => {
  const no = Number(yap("INSERT INTO kampanyalar (ad, kanal, segment, baslangic, bitis, donusum_gun, maliyet, mesaj, gonderildi) VALUES (?, 'sms', 'hepsi', ?, ?, ?, ?, 'x', ?)", `Çakışma ${ad}`, bas, sonra(bas, gun), gun, maliyet, bas).lastInsertRowid);
  for (const m of ulasti) for (const tur of ["hedeflendi", "ulasti"]) yap("INSERT INTO kampanya_olaylari (kampanya_id, musteri_id, tur, zaman) VALUES (?, ?, ?, ?)", no, m, tur, bas);
  for (const m of ilgi) yap("INSERT INTO kampanya_olaylari (kampanya_id, musteri_id, tur, zaman) VALUES (?, ?, 'etkilesim', ?)", no, m, sonra(bas, 1));
  return no;
};
const [ka, kb, kc, kd] = ["A", "B", "C", "D"].map((h) => kisi(`Kampanya ${h}`)), kSip = (musteri, zaman, ek = {}, k = { fiyat: 50000 }) => { const no = siparis({ musteri, siparis: zaman, ...ek }); kalem(no, k); return no; };
const A = kKur("A", K0, 14, 20000, [ka, kb, kc, kd], [ka, kb]), B = kKur("B", sonra(K0, 7), 14, 20000, [kb]), C = kKur("C", sonra(K0, 40), 7, 0, [ka]), D = kKur("D", sonra(K0, 60), 7, 20000, [kc]);
kSip(ka, sonra(K0, 2)); kSip(ka, sonra(K0, 3)); // aynı kişi iki kez
const kIptal = kSip(kd, sonra(K0, 4)); kSip(kc, sonra(K0, 14.01)); kSip(kc, sonra(K0, -1)); // süreden sonra ve mesajdan önce
const kCakisan = kSip(kb, sonra(K0, 8)); kSip(ka, sonra(K0, 47));
const kA = kBak(A, kSon);
ayni("Ulaşan, ilgilenen ve dönen ayrı ayrı benzersiz kişidir; iki sipariş bir kişi sayılır", [kA.ulasan, kA.ilgilenen, kA.donen, kA.siparis, kA.oran], [4, 2, 2, 3, 50]);
ayni("Çakışan iki kampanyada sipariş yalnızca son mesaja yazılır", [kA.kisiler.find((m) => m.musteri === kb).siparis, kBak(B, kSon).kisiler[0].siparis], [null, kCakisan]);
ayni("Mesajdan önceki ve süreden sonraki sipariş sayılmaz, sürenin tam sonu sayılır", [kA.kisiler.find((m) => m.musteri === kc).siparis, kBak(C, kSon).donen], [null, 1]);
yap("UPDATE siparisler SET asama = 'iptal', iptal_zamani = ? WHERE id = ?", sonra(K0, 5), kIptal);
ayni("İptal edilen sipariş dönüşümden düşer", [kBak(A, kSon).donen, kBak(A, kSon).oran], [1, 25]);
ayni("ROI satışa göre hesaplanır; maliyet ya da sonuç yoksa hesaplanamaz ve nedeni yazar", [[A, B, C, D].map((n) => kBak(n, kSon).roi), kBak(C, kSon).roiEngeli, kBak(D, kSon).roiEngeli], [[400, 150, null, null], "Maliyet yazılmamış.", "Kampanyaya yazılan sipariş yok."]);
ayni("Durum süreden gelir: süre dolmadan sürüyor, dolunca bitti", [kBak(A, sonra(K0, 1)).durum, kBak(A, kSon).durum], ["suruyor", "bitti"]);
bak("Profil, siparişi doğru kampanyaya bağlar", profil(kb).kampanyalar.find((k) => k.kampanya === B).siparis === kCakisan && profil(kb).kampanyalar.find((k) => k.kampanya === A).tur === "etkilesim");
// 4 Mart 2019 pazartesi: ilk 3 günde 6 sipariş, önceki 3 günde (pazar dışında 2 gün) 2 sipariş.
const kGunler = new Map([["2019-02-01", 1], ["2019-03-01", 1], ["2019-03-02", 1], ["2019-03-04", 2], ["2019-03-05", 2], ["2019-03-06", 2], ["2019-03-07", 99]]);
ayni("Kampanya günleri öncesiyle eşit sayıda gün üzerinden karşılaştırılır, bugün başlayan kampanya ortalamayı kaydırmaz", kk.karsilastir([{ baslangic: K0, gun: 14 }, { baslangic: "2019-03-07T09:00:00.000Z", gun: 14 }], kGunler, "2019-03-07"), { icinde: 2, once: 1 });
ayni("Önceki yılın kampanya günü \"öncesi\" sayılmaz", kk.karsilastir([{ baslangic: "2019-03-05T09:00:00.000Z", gun: 1 }], kGunler, "2019-03-07", [{ baslangic: K0, gun: 1 }]).once, null);
const gizli = (d) => /"(maliyet|satis|roi|roiEngeli)"/.test(JSON.stringify(d));
bak("Kampanya tutarlarını yalnızca Yönetici görür ve yazar", gizli(kA) && !gizli(kBak(A, kSon, "musteri_iliskileri")) && !gizli(kmp.kampanyaListesi({ rol: "musteri_iliskileri" })) && bir("SELECT maliyet n FROM kampanyalar WHERE id = ?", kAc({}, { rol: "musteri_iliskileri" }).veri.no).n === 0);
ayni("Baskı Personeli kampanyalara ulaşamaz, Müşteri İlişkileri ulaşır", [await kapilar("atolye", ["kampanyalar", "kampanya?no=1", "kampanya-hedef?kanal=sms&hedef=hepsi"]), await kapilar("atolye", ["kampanya-ac", "kampanya-gonderildi", "kampanya-isaret", "kampanya-sil"], { no: 999999 }), await kapilar("musteri_iliskileri", ["kampanyalar", "kampanya?no=999999"]), await kapilar("musteri_iliskileri", ["kampanya-gonderildi", "kampanya-sil"], { no: 999999 })], ["403,403,403", "403,403,403,403", "200,404", "404,404"]);
bak("Bozuk istek kampanyaları düşürmez", [kmp.kampanyaAc, kmp.kampanyaGonderildi, kmp.kampanyaIsaret, kmp.kampanyaSil].every((f) => [null, [], { no: {} }, { ad: ["a"], kanal: "__proto__", hedef: "constructor", mesaj: {}, gun: "14" }].every((g) => f(g, YON).durum >= 400)));

console.log("\nMüşteri grupları (RFM)");
const rk = await import("../sunucu/crm/kurallar/rfm.mjs"), { rfmHaritasi } = await import("../sunucu/crm/veri/rfm.mjs");
ayni("Yakınlık: daha yeni tarih daha yüksek puan alır, sınır günü yüksek puandadır", [0, 30, 31, 60, 61, 120, 121, 180, 181, 900].map(rk.rPuani), [5, 5, 4, 4, 3, 3, 2, 2, 1, 1]);
ayni("Sıklık sınırları", [1, 2, 3, 4, 5, 6, 40].map(rk.fPuani), [1, 2, 3, 4, 4, 5, 5]);
ayni("Tutar sınırları (kuruş)", [0, 99999, 100000, 249999, 250000, 499999, 500000, 1499999, 1500000].map(rk.mPuani), [1, 1, 2, 2, 3, 3, 4, 4, 5]);
bak("On grup 25 karenin her birini tam bir kez kaplar", rk.GRUPLAR.length === 10 && [1, 2, 3, 4, 5].every((r) => [1, 2, 3, 4, 5].every((f) => rk.GRUPLAR.filter((g) => r >= g.r[0] && r <= g.r[1] && f >= g.f[0] && f <= g.f[1]).length === 1)));
ayni("Hocanın haritasındaki yerler", [[5, 5], [5, 4], [1, 5], [2, 3], [3, 3], [4, 2], [1, 1], [3, 1], [4, 1], [5, 1], [4, 5]].map(([r, f]) => rk.GRUPLAR[rk.grupSirasi(r, f)].id), ["sampiyon", "sampiyon", "kaybetme", "risk", "ilgi", "potansiyel", "uykuda", "uyumak", "umut", "yeni", "sadik"]);
const RS = "2019-12-31T12:00:00.000Z", rGun = (n) => new Date(Date.parse(RS) - n * 86400000).toISOString(), rKisi = (ad) => { const no = kisi(ad); yap("UPDATE musteriler SET olusturma = '2018-01-01T09:00:00.000Z' WHERE id = ?", no); return no; };
const rSip = (musteri, gun, k = {}, s = {}) => { const no = siparis({ musteri, siparis: rGun(gun), ...s }); kalem(no, k); return no; };
const [ra, rb, rc, rd] = ["RFM A", "RFM B", "RFM C", "RFM D"].map(rKisi);
for (const g of [200, 150, 100, 10]) rSip(ra, g, { fiyat: 100000 });
rSip(rb, 40, { adet: 3, fiyat: 100000, iade: 1 }); rSip(rb, 5, {}, { asama: "iptal", iptal: rGun(4) });
rSip(rc, 5, {}, { asama: "iptal", iptal: rGun(4) });
for (const g of [300, 250, 200, 15]) rSip(rd, g);
const rH = (rol = "yonetici") => rfmHaritasi({ rol, simdi: RS }), rBul = (no, h = rH()) => h.kayitlar.find((m) => m.no === no), rGrup = (no, i = -1) => rk.GRUPLAR[[...rBul(no).yol].at(i)]?.id ?? null;
ayni("Puan geçerli siparişten hesaplanır: iptal sayılmaz, kısmi iade tutardan düşer", (({ r, f, m, siparis: n, harcama }) => [r, f, m, n, harcama])(rBul(rb)), [4, 1, 2, 1, 200000]);
ayni("Yalnızca iptali olan müşteri puan almaz, ayrı durur", [rBul(rc).yol.at(-1), rBul(rc).r ?? null], ["h", null]);
ayni("Grup, son siparişe ve sayıya göre bulunur", [rGrup(ra), rGrup(rb)], ["sampiyon", "umut"]);
bak("Geçmiş ay o günkü siparişlerle hesaplanır", rGrup(rd) === "sampiyon" && rGrup(rd, -2) === "risk", rGrup(rd, -2));
const rDonus = rH().gruplar.find((g) => g.id === "risk").donus;
bak("30 günde dönen: 30 gün önce gruptaydı, sonra yeniden aldı", rDonus.payda >= 1 && rDonus.pay >= 1 && rH().gruplar.every((g) => g.donus.pay <= g.donus.payda), JSON.stringify(rDonus));
bak("Gruplardaki kişi ile puanlı müşteri sayısı eşittir, paylar 100 eder", (({ kareler, kayitlar }) => kareler.at(-1).sayi.reduce((a, x) => a + x, 0) === kayitlar.filter((m) => m.r).length)(rfmHaritasi({ rol: "yonetici" })) && Math.abs(rH().kareler.at(-1).pay.reduce((a, x) => a + x, 0) - 100) < 1);
yap("UPDATE musteriler SET durum = 'arsiv' WHERE id = ?", rd);
bak("Arşivdeki müşteri haritaya girmez", !rBul(rd));
const rP = musteriProfili({ rol: "yonetici", sorgu: new URLSearchParams({ no: ra }), simdi: RS }).rfm;
ayni("Profil ile harita aynı puanı verir", [rP.r, rP.f, rP.m, rP.grup], [rBul(ra).r, rBul(ra).f, rBul(ra).m, rGrup(ra)]);
bak("Tutarı görmeyen rol M puanını, payı ve harcamayı almaz", !/"(m|harcama|pay|tutar)":[[\d]/.test(JSON.stringify({ ...rH("musteri_iliskileri"), gruplar: 0 })));
ayni("Analitiği yalnızca Yönetici açar", [await kapilar("atolye", ["rfm"]), await kapilar("musteri_iliskileri", ["rfm"]), await kapilar("yonetici", ["rfm"])], ["403", "403", "200"]);
yap("INSERT INTO izinler (musteri_id, kanal, durum, zaman) VALUES (?, 'sms', 'verildi', ?)", ra, rGun(50));
ayni("Kampanya hedefi olarak grup: yalnızca o gruptakiler, izni olan listeye girer", (({ izinli, izinsiz }) => [izinli, izinsiz])(kmp.hedefSayisi({ sorgu: new URLSearchParams({ kanal: "sms", hedef: "rfm-sampiyon" }), simdi: RS })), [1, rH().kareler.at(-1).sayi[2] - 1]);

console.log("\nGeri dönüş (kohort)");
const kohortKural = await import("../sunucu/crm/kurallar/kohort.mjs"), { geriDonus } = await import("../sunucu/crm/veri/kohort.mjs");
const kAlis = (no, ...zamanlar) => zamanlar.map((z) => ({ no, zaman: `${z}T10:00:00.000Z` })), KS = "2018-11-15T12:00:00.000Z";
const k200 = kohortKural.kohortKur(Array.from({ length: 200 }, (_, i) => kAlis(i, "2018-09-05", ...(i < 76 ? ["2018-10-03", "2018-10-20"] : []))).flat(), KS), kEylul = k200.kohortlar[0];
ayni("200 kişiden 76'sı dönünce %38; aynı ay iki sipariş bir kişidir", [kEylul.hucreler[1].pay, kEylul.hucreler[1].payda, kohortKural.yuzdesi(76, 200)], [76, 200, 38]);
ayni("Biten ay tam, süren ay kısmi, gelmeyen ay gözlenmedi", [kEylul.hucreler.map((h) => h.durum), k200.kohortlar[1].hucreler.map((h) => h.durum)], [["tam", "tam", "kismi"], ["tam", "kismi", "gozlenmedi"]]);
const kSifir = kohortKural.kohortKur([...kAlis(1, "2018-08-02"), ...kAlis(2, "2018-08-09", "2018-10-01")], KS).kohortlar[0].hucreler;
ayni("Gözlenmiş sıfır %0'dır, gözlenmeyen ayda pay ve payda yazmaz", [kSifir[1].pay, kohortKural.yuzdesi(kSifir[1].pay, kSifir[1].payda), "pay" in k200.kohortlar[1].hucreler[2]], [0, 0, false]);
bak("Payda her ay aynı kalır, M0 bütün gruptur", kEylul.hucreler.every((h) => h.payda === 200) && kEylul.hucreler[0].pay === 200);
ayni("Ay sınırı Türkiye saatidir, yıl dönümünde ay sayısı bozulmaz", [kohortKural.ayi("2018-12-31T21:30:00.000Z"), kohortKural.kohortKur([{ no: 1, zaman: "2018-12-10T10:00:00.000Z" }, { no: 1, zaman: "2018-12-31T21:30:00.000Z" }], "2019-01-20T10:00:00.000Z").kohortlar[0].uyeler[0].aylar], ["2019-01", [0, 1]]);
ayni("Ortalama yalnızca biten ayları toplar", kohortKural.kohortKur([...kAlis(1, "2018-09-01", "2018-10-01"), ...kAlis(2, "2018-10-01", "2018-11-01"), ...kAlis(3, "2018-10-02")], KS).ortalama[1], { pay: 1, payda: 1 });
bak("Sipariş yoksa harita boştur, sıfır paydada oran hesaplanmaz", kohortKural.kohortKur([], KS).kohortlar.length === 0 && kohortKural.yuzdesi(0, 0) === null);
const kohortA = kisi("KOHORT A");
siparis({ musteri: kohortA, siparis: "2017-03-10T10:00:00.000Z", asama: "iptal", iptal: "2017-03-11T10:00:00.000Z" }); kalem(siparis({ musteri: kohortA, siparis: "2017-04-10T10:00:00.000Z" }));
const kUye = geriDonus({ simdi: "2017-05-20T10:00:00.000Z" }).kohortlar.find((g) => g.uyeler.some((u) => u.no === kohortA));
bak("İptal edilen ilk sipariş ayı başlatmaz, grup ilk geçerli siparişin ayıdır", kUye?.ay === "2017-04", kUye?.ay);
const kTum = geriDonus({}), ayinYenileri = (ay) => vt.prepare("SELECT musteri_id FROM siparisler WHERE asama NOT IN ('iptal','iade') GROUP BY musteri_id HAVING strftime('%Y-%m', min(siparis_zamani), '+3 hours') = ?").all(ay).length;
bak("Grup büyüklükleri siparişlerden ayrıca sayılınca aynıdır", kTum.kohortlar.every((g) => g.uyeler.length === ayinYenileri(g.ay)));
bak("Geri dönüş verisinde tutar yoktur", !/tutar|harcama|telefon|eposta/.test(JSON.stringify(kTum)));
ayni("Geri dönüşü yalnızca Yönetici açar", [await kapilar("atolye", ["kohort"]), await kapilar("musteri_iliskileri", ["kohort"]), await kapilar("yonetici", ["kohort"])], ["403", "403", "200"]);

console.log("\nÖrnek veri");
const ornek = await import("../database/ornek-veri.mjs");
const gercek = () => JSON.stringify(["musteriler", "teklifler", "mesajlar", "siparisler"].map((t) => vt.prepare(`SELECT * FROM ${t} WHERE sentetik = 0`).all()));
const onceki = gercek();
const katalog = new Map(vt.prepare("SELECT id, liste_fiyati FROM urunler").all().map((u) => [u.id, u.liste_fiyati]));
const imza = ornek.yukle(vt, birlikte);
bak("Aynı tohum aynı veriyi üretir", ornek.uret({ urunler: katalog }).imza === imza);
bak("Yeniden yüklenince kayıtlar çoğalmaz", ornek.yukle(vt, birlikte) === imza && bir("SELECT count(*) n FROM musteriler WHERE sentetik = 1").n === 800);
bak("Gerçek kayıtlar değişmez", gercek() === onceki);
const ornekKisi = bir("SELECT id FROM musteriler WHERE sentetik = 1 AND durum = 'aktif' LIMIT 1").id, ornekSip = sip.siparisEkle({ ...ikiKalem, musteri: ornekKisi, toplam: 274000 });
bak("Örnek müşteriye açılan sipariş örnektir ve yenilemede birlikte silinir", bir("SELECT sentetik n FROM siparisler WHERE id = ?", ornekSip.veri.no).n === 1 && ornek.yukle(vt, birlikte) && bir("SELECT count(*) n FROM siparis_gecisleri g JOIN siparisler s ON s.id = g.siparis_id WHERE s.sentetik = 1").n === 0);
const hedefiAsan = dst.destekListesi({ simdi: "2026-12-29T07:00:00.000Z" }).kayitlar.filter((t) => t.ornek && t.oncelik === "acil" && t.yanitHedefi.asti);
bak("Örnek veride ilk yanıt hedefini aşan acil kayıt vardır", hedefiAsan.length >= 1, hedefiAsan.length);
const kOrnek = () => kmp.kampanyaListesi({ rol: "yonetici", simdi: "2026-12-28T12:00:00.000Z" }).kayitlar.filter((k) => k.ornek), altili = kOrnek();
bak("Altı örnek kampanya vardır, sayıları huni sırasını bozmaz", altili.length === 6 && altili.every((k) => k.hedeflenen >= k.ulasan && k.ulasan >= k.ilgilenen && k.ulasan >= k.donen) && altili.some((k) => k.roi === null) && altili.some((k) => k.roi !== null), altili.map((k) => `${k.ulasan}/${k.ilgilenen}/${k.donen}`).join());
bak("Örnek mesajların hepsi o gün izni olan kişiye gitmiştir", bir(`SELECT count(*) n FROM kampanya_olaylari o JOIN kampanyalar k ON k.id = o.kampanya_id WHERE k.sentetik = 1 AND o.tur = 'hedeflendi' AND coalesce((SELECT i.durum FROM izinler i WHERE i.musteri_id = o.musteri_id AND i.kanal = k.kanal AND i.zaman <= o.zaman ORDER BY i.zaman DESC, i.id DESC LIMIT 1), 'yok') <> 'verildi'`).n === 0);
const kOrnege = kAc({ hedef: "yakin" }).veri.no; kmp.kampanyaGonderildi({ no: kOrnege }); const kGiden = kBak(kOrnege).ulasan;
ornek.yukle(vt, birlikte);
bak("Alıcıları silinen kampanya gönderilmiş kalır, ikinci kez gönderilemez", kGiden > 0 && kBak(kOrnege).ulasan === 0 && kBak(kOrnege).durum === "suruyor" && kmp.kampanyaGonderildi({ no: kOrnege }).durum === 409 && kmp.kampanyaSil({ no: kOrnege }).durum === 409);
const kGercekSon = bir("SELECT count(*) n FROM kampanyalar WHERE sentetik = 0").n;
const kDiger = () => JSON.stringify(["musteriler", "siparisler", "izinler"].map((t) => vt.prepare(`SELECT * FROM ${t}`).all())), kDigerOnce = kDiger();
ornek.kampanyaYukle(vt, birlikte);
bak("Yalnızca kampanyaları yenilemek başka kayda dokunmaz, gerçek kampanya kalır", kDiger() === kDigerOnce && JSON.stringify(kOrnek().map(({ no, ...k }) => k)) === JSON.stringify(altili.map(({ no, ...k }) => k)) && bir("SELECT count(*) n FROM kampanyalar WHERE sentetik = 0").n === kGercekSon);
const tKayitlar = () => JSON.stringify(vt.prepare("SELECT siparis_id, yuz, yer, en, ust, onay_zamani FROM siparis_tasarimlari ORDER BY 1, 2").all()), tOnce = tKayitlar(), tDosya = bir("SELECT count(*) n FROM tasarimlar WHERE icerik IS NOT NULL").n;
ornek.tasarimYukle(vt, birlikte);
bak("Örnek tasarımlar tek başına yenilenir, yüklenen dosya kalır", tKayitlar() === tOnce && bir("SELECT count(*) n FROM tasarimlar WHERE icerik IS NOT NULL").n === tDosya && tDosya > 0);
bak("Örnek tasarımların görseli yerinde, ölçüsü doğru", vt.prepare("SELECT DISTINCT ornek, en, boy FROM tasarimlar WHERE ornek IS NOT NULL").all().every((t) => { const g = gorselCoz({ ad: "a", veri: fs.readFileSync(new URL(`../crm/ornek-tasarimlar/${t.ornek}.webp`, import.meta.url)).toString("base64") }); return g.en === t.en && g.boy === t.boy; }));
bak("Polo ve fermuarlı örneklerde ön orta baskı yoktur", bir("SELECT count(*) n FROM siparis_tasarimlari y JOIN siparis_kalemleri k ON k.siparis_id = y.siparis_id JOIN urunler u ON u.id = k.urun_id WHERE y.yuz = 'on' AND y.yer = 'orta' AND u.kalip IN ('polo-yaka', 'fermuarli-hoodie')").n === 0);
const p = ornek.profil(vt);
bak("Yaklaşık 2.500 sipariş", p.siparis >= 2300 && p.siparis <= 2700, p.siparis);
bak("İptal oranı %3-6", p.iptal >= 0.03 && p.iptal <= 0.06, p.iptal);
bak("Örnek müşteride iletişim bilgisi yoktur", bir("SELECT count(*) n FROM musteriler WHERE sentetik = 1 AND (eposta IS NOT NULL OR telefon IS NOT NULL OR ad NOT GLOB 'Müşteri [0-9][0-9][0-9][0-9]')").n === 0);
bak("Örnek kayıtlarda bağlantılar sağlam", vt.prepare("PRAGMA foreign_key_check").all().length === 0);

console.log("\nYedek alma ve geri yükleme");
const yed = await import("../sunucu/crm/veri/yedek.mjs");
const yCalisan = Number(yap("INSERT INTO kullanicilar (ad, eposta, rol, sifre_ozeti, olusturma) VALUES ('Yedek Çalışanı', 'yedek@ornek.test', 'yonetici', 'gizli-ozet', ?)", an).lastInsertRowid);
yap("INSERT INTO temaslar (musteri_id, tur, ozet, kullanici_id, zaman) VALUES (?, 'not', 'Yedek denemesi', ?, ?)", b.id, yCalisan, an);
const yMetin = JSON.stringify(yed.yedekAl()), yAc = () => JSON.parse(yMetin), yKayit = () => JSON.stringify(yed.yedekAl().tablolar), yIlk = yKayit();
bak("Yedekte şifre özeti, çalışan e-postası ve oturum yoktur", !/sifre|gizli-ozet|yedek@ornek|oturum/.test(yMetin));
bak("Yedek, veritabanındaki bütün tabloları taşır", vt.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all().map((t) => t.name).filter((t) => !["kullanicilar", "oturumlar"].includes(t)).sort().join() === Object.keys(yAc().tablolar).sort().join());
const yDene = yed.yedekDene({ yedek: yAc() });
bak("Deneme hiçbir kaydı değiştirmez, aynı yedeği tanır", yDene.durum === 200 && Object.values(yDene.veri.fark).every((n) => n === 0) && yKayit() === yIlk);
const ySonra = kisi("Yedekten Sonra"); yap("UPDATE musteriler SET ad = 'Değişti' WHERE id = ?", b.id); const ySay = () => Object.values(yed.yedekAl().sayilar).reduce((a, x) => a + x, 0), yOnceSay = ySay(); yap("DELETE FROM siparisler WHERE id = (SELECT max(id) FROM siparisler)"); const ySilinen = yOnceSay - ySay(); yap("UPDATE urunler SET liste_fiyati = 12345 WHERE id = 'polo-yaka-dtf'");
bak("Kayıtlar değiştiyse eski denemeyle yükleme yapılmaz", yed.yedekYukle({ yedek: yAc(), imza: yDene.veri.imza }).durum === 409 && satir(ySonra) !== undefined);
ayni("Karşılaştırma silinecek, geri gelecek ve eski hâline dönecek kayıtları sayar", yed.yedekDene({ yedek: yAc() }).veri.fark, { silinecek: 1, gelecek: ySilinen, donecek: 2 });
const yDon = yed.yedekYukle({ yedek: yAc(), imza: yed.yedekDene({ yedek: yAc() }).veri.imza });
bak("Geri yükleyince bütün kayıtlar birebir döner, tasarım dosyaları ve fiyat dahil", yDon.durum === 200 && yKayit() === yIlk);
bak("Yüklemeden önceki hâlin kopyası alınır", JSON.parse(fs.readFileSync(path.join(klasor, "yedekler", yDon.veri.kopya), "utf8")).tablolar.musteriler.some((m) => m.ad === "Yedekten Sonra"));
bak("Geri yüklenen kayıtlarda bağlantılar sağlam", vt.prepare("PRAGMA foreign_key_check").all().length === 0);
// Her bozukluk ayrı denenir: dosya reddedilir ve tek satır bile değişmez.
const yBoz = { "yedek olmayan dosya": () => ({ a: 1 }), "boş istek": () => null, "başka sürüm": (y) => { y.surum = 2; }, "eksik bölüm": (y) => { delete y.tablolar.siparisler; }, "tanınmayan bölüm": (y) => { y.tablolar.kullanicilar = []; },
  "kesilmiş liste": (y) => { y.tablolar.musteriler.pop(); }, "eksik alan": (y) => { delete y.tablolar.musteriler[0].ad; }, "tanınmayan alan": (y) => { y.tablolar.musteriler[0]["ad) --"] = 1; }, "metin yerine sayı": (y) => { y.tablolar.musteriler[0].ad = 5; }, "ondalıklı tutar": (y) => { y.tablolar.siparis_kalemleri[0].birim_fiyat = 1.5; },
  "bozuk tarih": (y) => { y.tablolar.siparisler[0].siparis_zamani = "2026-13-40T00:00:00.000Z"; }, "yinelenen numara": (y) => { y.tablolar.musteriler[1].id = y.tablolar.musteriler[0].id; }, "olmayan müşteriye sipariş": (y) => { y.tablolar.siparisler[0].musteri_id = 99999999; }, "olmayan aşama": (y) => { y.tablolar.siparisler[0].asama = "uydurma"; },
  "sıfır adet": (y) => { y.tablolar.siparis_kalemleri[0].adet = 0; }, "katalogda olmayan ürün": (y) => { y.tablolar.urunler[0].kalip = "uydurma"; }, "görsel olmayan tasarım": (y) => { y.tablolar.tasarimlar.find((t) => t.icerik).icerik = Buffer.from("<script>").toString("base64"); }, "klasör dışına çıkan ad": (y) => { y.tablolar.tasarimlar.find((t) => t.ornek).ornek = "../../.env"; } };
const yBozSonuc = Object.entries(yBoz).map(([ad, boz]) => { const y = yAc(), g = boz(y); const yedek = g === undefined ? y : g; return [ad, [yed.yedekDene({ yedek }), yed.yedekYukle({ yedek, imza: yed.yedekDene({ yedek: yAc() }).veri.imza })]]; });
bak(`${yBozSonuc.length} bozuk dosyanın hepsi yeri söylenerek reddedilir`, yBozSonuc.every(([, s]) => s.every((x) => x.durum === 422 && x.veri.sorunlar.length)), yBozSonuc.filter(([, s]) => s.some((x) => x.durum !== 422)).map(([ad]) => ad).join());
bak("Bozuk dosyalardan sonra kayıtlar aynıdır", yKayit() === yIlk);
yap("UPDATE kullanicilar SET ad = 'Başka Biri' WHERE id = ?", yCalisan);
yed.yedekYukle({ yedek: yAc(), imza: yed.yedekDene({ yedek: yAc() }).veri.imza });
bak("Aynı numara başka çalışana aitse geçmiş ona yazılmaz", bir("SELECT kullanici_id k FROM temaslar WHERE ozet = 'Yedek denemesi'").k === null);
const yEski = yAc(); yEski.tablolar.mesajlar[0].olusturma = once(400); yEski.tablolar.mesajlar[0].sentetik = 0;
const yEskiDene = yed.yedekDene({ yedek: yEski });
bak("Saklama süresi dolan kayıt yedekten geri gelmez", yEskiDene.durum === 200 && yEskiDene.veri.dosyada.ayiklanan >= 1, JSON.stringify(yEskiDene.veri).slice(0, 300));
ayni("Yedeği yalnızca Yönetici indirir ve yükler", [await kapilar("musteri_iliskileri", ["yedek", "yedek-ozet"]), await kapilar("musteri_iliskileri", ["yedek-dene", "yedek-yukle"], {}), await kapilar("atolye", ["yedek"]), await kapilar("", ["yedek"])], ["403,403", "403,403", "403", "401"]);

console.log("\nYönetici Asistanı");
const asi = await import("../sunucu/crm/veri/asistan.mjs");
class ModelHatasi extends Error {}
let giden = null;
const sahteModel = (yanit) => async ({ sistem, metin, gecerli }) => { giden = sistem + metin; const y = gecerli(yanit(metin)); if (!y) throw new ModelHatasi("uygunsuz"); return y; };
const aSor = (soru, geminiyeSor, kim = 1) => asi.asistanaSor({ soru }, { kim }, { geminiyeSor, Hata: ModelHatasi });
const aVeri = asi.yoneticiVerisi(), aHazir = await aSor("Stratejik hedef ver", null);
bak("Hedef sayısı kuraldan gelir, aynı şeyi ölçen iki hedef birlikte verilmez", aHazir.durum === 200 && aHazir.veri.hazir && aHazir.veri.hedefler.length === 3 && aHazir.veri.hedefler.filter((h) => ["satis", "sepet", "siparis"].includes(h.id)).length <= 1 && Object.values(aVeri.adaylar).flat().every((a) => a.id === "teklif" ? a.hedef === 0 : a.hedef > a.simdi));
const aIlk = aVeri.adaylar[90][0], aYanit = await aSor("Hedef ver. Beni 0532 111 22 33 ya da ali@ornek.test ile ara", sahteModel(() => ({ yanit: "Önce kaybı durdur.", sure: 90, hedefler: [{ id: aIlk.id, neden: "Geriledi.", adimlar: ["Ara", "%20 indirim öner bütün eski müşterilere hemen"] }, { id: "uydurma", neden: "x", adimlar: [] }], ekranlar: ["panel", "gizli"], sorular: [] })));
bak("Model hedefi seçer, sayısını ve indirim kararını yazamaz", !aYanit.veri.hazir && aYanit.veri.hedefler[0].id === aIlk.id && aYanit.veri.hedefler.every((h) => h.id !== "uydurma" && h.adimlar.every((a) => !/indirim|^Ara$/.test(a))) && aYanit.veri.ekranlar.join() === "panel");
const aKisiler = vt.prepare("SELECT ad, eposta, telefon FROM musteriler").all().flatMap((m) => [m.ad, m.eposta, m.telefon]).filter((x) => x && x.length > 3);
bak("Modele müşteri adı, e-postası ve telefonu gitmez", giden.includes("CRM RAKAMLARI") && !aKisiler.some((x) => giden.includes(x)) && !/0532|ali@ornek/.test(giden), aKisiler.filter((x) => giden.includes(x)).slice(0, 3).join());
bak("Uydurma rakamlı yanıt gösterilmez, kuralın hedefleri gelir", (await aSor("Satış nasıl?", sahteModel(() => ({ yanit: "Satış 987.654.321 ₺ oldu.", sure: 30, hedefler: [], ekranlar: [], sorular: [] })))).veri.hazir === true);
bak("Boş soru 422, saatte 41. soru 429 alır", (await aSor(" ", null)).durum === 422 && await (async () => { let d; const model = sahteModel(() => ({ yanit: "Tamam.", sure: 30, hedefler: [], ekranlar: [], sorular: [] })); for (let i = 0; i < 41; i++) d = (await aSor("Nasıl gidiyor?", model, 77)).durum; return d; })() === 429);
ayni("Asistana yalnızca Yönetici sorar", [await kapilar("musteri_iliskileri", ["asistan"], { soru: "Hedef ver" }), await kapilar("atolye", ["asistan"], { soru: "Hedef ver" }), await kapilar("", ["asistan"], { soru: "Hedef ver" })], ["403", "403", "401"]);

console.log("\nÇalışan hesapları ve rol ekranları");
{
  const cal = await import("../sunucu/crm/veri/calisanlar.mjs"), masa = await import("../sunucu/crm/veri/masalar.mjs"), { ekranlari, ROLLER, EKRANLAR } = await import("../sunucu/crm/kurallar/yetki.mjs"), { sifreDogru } = await import("../sunucu/crm/kurallar/giris.mjs");
  await kapi("yonetici", "calisanlar"); // deneme yöneticisinin hesabı açılsın
  const yon = { kim: kul.kullaniciNo("yonetici@kapi.test") }, SIFRE = "deneme-sifre-1", yeniH = { ad: "Yeni  Çalışan", eposta: " Yeni@Kapi.test ", rol: "atolye", sifre: SIFRE };
  const h1 = await cal.calisanKaydet(yeniH, yon), hNo = h1.veri.no, hBul = () => cal.calisanListesi(yon).kayitlar.find((k) => k.no === hNo), ac = () => kul.oturumAc("deneme-oturumu", hNo, 600), acikMi = () => Boolean(kul.oturumBul("deneme-oturumu"));
  bak("Yönetici hesap açar, çalışan şifresiyle girebilir", h1.durum === 201 && hBul().ad === "Yeni Çalışan" && await sifreDogru(SIFRE, kul.kullaniciBul("yeni@kapi.test").sifre_ozeti));
  bak("Çalışan listesinde şifre özeti yoktur, örnek personel görünmez", !/scrypt|ozet|giris-yok/.test(JSON.stringify(cal.calisanListesi(yon))));
  const hatali = await cal.calisanKaydet({ ad: "a", eposta: "x", rol: "patron", sifre: "kisa" }, yon);
  ayni("Hatalı formun her alanı ayrı söylenir, kayıtlı e-posta ikinci kez açılmaz", [hatali.durum, Object.keys(hatali.veri.alanlar).join("+"), Object.keys((await cal.calisanKaydet({ ...yeniH, sifre: "baska-sifre-2" }, yon)).veri.alanlar).join()].join(), "422,ad+eposta+rol+sifre,eposta");
  ayni("Bir şifre iki çalışana verilmez, kişi kendi şifresini yeniden yazabilir", [Object.keys((await cal.calisanKaydet({ ...yeniH, eposta: "ikinci@kapi.test" }, yon)).veri.alanlar).join(), (await cal.calisanKaydet({ ...yeniH, no: hNo }, yon)).durum].join(), "sifre,200");
  ac();
  await cal.calisanKaydet({ no: hNo, ad: "Yeni Çalışan", eposta: "yeni@kapi.test", rol: "atolye", sifre: "" }, yon);
  bak("Boş bırakılan şifre değişmez, oturum açık kalır", acikMi() && await sifreDogru(SIFRE, kul.kullaniciBul("yeni@kapi.test").sifre_ozeti));
  await cal.calisanKaydet({ no: hNo, ad: "Yeni Çalışan", eposta: "yeni@kapi.test", rol: "musteri_iliskileri", sifre: "" }, yon);
  bak("Rol değişince açık oturum kapanır", hBul().rol === "musteri_iliskileri" && !acikMi());
  ac();
  bak("Kapatılan hesabın oturumu biter ve giriş yapamaz, yeniden açılabilir", cal.calisanDurumu({ no: hNo, aktif: false }, yon).durum === 200 && !acikMi() && !kul.kullaniciBul("yeni@kapi.test") && cal.calisanDurumu({ no: hNo, aktif: true }, yon).durum === 200 && !!kul.kullaniciBul("yeni@kapi.test"));
  ayni("Yönetici kendi hesabını kapatamaz, kendi rolünü değiştiremez", [cal.calisanDurumu({ no: yon.kim, aktif: false }, yon).durum, (await cal.calisanKaydet({ no: yon.kim, ad: "Kapı Deneme", eposta: "yonetici@kapi.test", rol: "atolye" }, yon)).durum].join(), "422,422");
  ayni("Yönetici olmayanın yazma isteği işlenmez", [cal.calisanDurumu({ no: yon.kim, aktif: false }, { kim: hNo }).durum, (await cal.calisanKaydet({ ...yeniH, eposta: "baska@kapi.test" }, { kim: hNo })).durum].join(), "403,403");
  ayni("Hesapları yalnızca Yönetici görür ve değiştirir", [await kapilar("musteri_iliskileri", ["calisanlar"]), await kapilar("atolye", ["calisanlar"]), await kapilar("musteri_iliskileri", ["calisan-kaydet", "calisan-durum"], { no: 1 }), await kapilar("atolye", ["calisan-kaydet", "calisan-durum"], { no: 1 }), await kapilar("", ["calisan-kaydet"], { no: 1 })].join(), "403,403,403,403,403,403,401");
  ayni("Her rol kendi ekranıyla açılır ve o ekran menüsünde başta durur", Object.keys(ROLLER).map((r) => ekranlari(r)[0].id === ROLLER[r].ilk && ekranlari(r)[0].id).join(), "panel,musteri-masasi,baski-sirasi");
  ayni("Yönetici bütün ekranları, öteki roller yalnızca kendi ekranlarını açar", [ekranlari("yonetici").length === EKRANLAR.length, ...["musteri_iliskileri", "atolye"].map((r) => ekranlari(r).map((e) => e.id).join("+"))].join(), "true,musteri-masasi+musteriler+siparisler+teklifler+destek+kampanyalar,baski-sirasi+siparisler");
  ayni("Yönetici Paneli'nin verisi öteki rollere kapalıdır", [await kapilar("musteri_iliskileri", ["rakamlar", "bugun"]), await kapilar("atolye", ["rakamlar", "bugun", "teklifler"])].join(), "403,403,403,403,403");
  ayni("Rol ekranının verisi yalnızca kendi rolüne ve Yönetici'ye açılır", (await Promise.all(["yonetici", "musteri_iliskileri", "atolye"].map((r) => kapilar(r, ["musteri-masasi", "baski-sirasi"])))).join(), "200,200,200,403,403,200");
  const { ilkEkran } = await import("../sunucu/crm/kurallar/yetki.mjs");
  ayni("Girişte seçilen rol yetki vermez: çalışan yalnızca kendi rolüyle, Yönetici her rolün ekranıyla başlar", ["yonetici", "musteri_iliskileri", "atolye"].map((r) => ["", "yonetici", "musteri_iliskileri", "atolye", "patron"].map((s) => ilkEkran(r, s) ?? "-").join("+")).join(), "panel+panel+musteri-masasi+baski-sirasi+-,musteri-masasi+-+musteri-masasi+-+-,baski-sirasi+-+-+baski-sirasi+-");
  const sira = masa.baskiSirasi(), mm = masa.musteriMasasi(yon);
  bak("Baskı Sırası tutar, telefon, e-posta ve müşteri numarası göndermez", !/"(net|fiyat|tutar|toplam|eposta|telefon|musteri)":/.test(JSON.stringify(sira)));
  ayni("Baskı Sırası atölyedeki siparişlerin hepsini en eskiden yeniye dizer", [sira.kayitlar.length, sira.kayitlar.every((s, i, l) => !i || l[i - 1].zaman <= s.zaman)].join(), `${sipListe().kayitlar.filter((s) => sira.asamalar.includes(s.asama)).length},true`);
  bak("Müşteri Masası'ndaki sayılar panelin sayılarıyla aynıdır, tutar içermez", mm.talepler.toplam === mm.isler.find((i) => i.id === "sikayet").sayi && mm.teklifler.kayitlar.length === Math.min(6, mm.teklifler.toplam) && !/"(net|fiyat|tutar|liste|eposta|telefon)":/.test(JSON.stringify(mm)));
}

vt.close();
fs.rmSync(klasor, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
console.log(hata ? `\n${hata} kontrol başarısız.` : "\nBütün kontroller geçti.");
process.exit(hata ? 1 : 0);
