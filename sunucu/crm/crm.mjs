// CRM'in sunucu kapısı: /crm/ sayfasını ve /api/crm/ verisini verir. just-ai.mjs çağırır; .exe içinde yüklenmez.
// Sıra değişmez: önce oturum (401), sonra yetki (403), en son veri.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { girisRolleri, ilkEkran, ROLLER, EKRANLAR, acabilir, ekranlari } from "./kurallar/yetki.mjs";
import * as giris from "./kurallar/giris.mjs";
import * as kisi from "./veri/kullanicilar.mjs";
import { calisanListesi, calisanKaydet, calisanDurumu } from "./veri/calisanlar.mjs";
import { baskiSirasi, musteriMasasi } from "./veri/masalar.mjs";
import { teklifListesi, mesajListesi } from "./veri/kayitlar.mjs";
import { teklifAyrintisi, teklifIlerlet } from "./veri/teklifler.mjs";
import { bugunYapilacaklar } from "./veri/panel.mjs";
import { panelRakamlari } from "./veri/rakamlar.mjs";
import { musteriListesi, musteriKarti, musteriKaydet, musteriArsivle, izinGeriAl } from "./veri/musteriler.mjs";
import { musteriProfili } from "./veri/profil.mjs";
import * as siparis from "./veri/siparisler.mjs";
import * as tasarim from "./veri/tasarimlar.mjs";
import * as destek from "./veri/destek.mjs";
import * as kampanya from "./veri/kampanyalar.mjs";
import { rfmHaritasi } from "./veri/rfm.mjs";
import { geriDonus } from "./veri/kohort.mjs";
import * as yedek from "./veri/yedek.mjs";
import { asistanaSor } from "./veri/asistan.mjs";
import { EN_COK_YEDEK } from "./kurallar/yedek.mjs";
import { OFIS, YETKILI_ISLER } from "./kurallar/siparis.mjs";

const KOK = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "crm");
const CEREZ = "jps_oturum";

// Her adres bir ekrana bağlıdır; ekranı açamayan rol verisini de alamaz. `roller` yazılıysa ekranı açanlardan yalnızca onlar geçer. `getir` tanımadığı seçimde null döner; `yok` yazılıysa yanıt 404 olur.
const VERILER = {
  bugun: { ekran: "panel", getir: () => bugunYapilacaklar() },
  rakamlar: { ekran: "panel", getir: ({ rol, sorgu }) => panelRakamlari({ rol, donem: sorgu.get("donem") ?? "30" }) },
  "musteri-masasi": { ekran: "musteri-masasi", getir: musteriMasasi },
  "baski-sirasi": { ekran: "baski-sirasi", getir: baskiSirasi },
  musteriler: { ekran: "musteriler", getir: ({ rol }) => musteriListesi({ rol }) },
  musteri: { ekran: "musteriler", getir: ({ rol, sorgu }) => musteriKarti({ rol, sorgu }) },
  profil: { ekran: "musteriler", yok: "Bu numarada bir müşteri yok.", getir: ({ rol, sorgu }) => musteriProfili({ rol, sorgu }) },
  siparisler: { ekran: "siparisler", getir: siparis.siparisListesi },
  siparis: { ekran: "siparisler", yok: "Bu numarada bir sipariş yok.", getir: siparis.siparisAyrintisi },
  "tasarim-dosya": { ekran: "siparisler", yok: "Bu tasarım dosyası bulunamadı.", getir: tasarim.tasarimDosyasi },
  "siparis-secenek": { ekran: "siparisler", roller: OFIS, getir: () => siparis.siparisSecenekleri() },
  "urun-fiyatlari": { ekran: "siparisler", roller: ["yonetici"], getir: siparis.urunFiyatlari },
  teklifler: { ekran: "teklifler", getir: teklifListesi },
  teklif: { ekran: "teklifler", yok: "Bu numarada bir teklif yok.", getir: teklifAyrintisi },
  mesajlar: { ekran: "destek", getir: mesajListesi },
  destek: { ekran: "destek", getir: destek.destekListesi },
  talep: { ekran: "destek", yok: "Bu numarada bir talep yok.", getir: destek.destekAyrintisi },
  "talep-secenek": { ekran: "destek", getir: destek.destekSecenekleri },
  "talep-siparisleri": { ekran: "destek", getir: destek.musteriSiparisleri },
  kampanyalar: { ekran: "kampanyalar", getir: kampanya.kampanyaListesi },
  kampanya: { ekran: "kampanyalar", yok: "Bu numarada bir kampanya yok.", getir: kampanya.kampanyaAyrintisi },
  "kampanya-secenek": { ekran: "kampanyalar", getir: kampanya.kampanyaSecenekleri },
  "kampanya-hedef": { ekran: "kampanyalar", getir: kampanya.hedefSayisi },
  rfm: { ekran: "analitik", getir: rfmHaritasi },
  kohort: { ekran: "analitik", getir: geriDonus },
  calisanlar: { ekran: "yetki", getir: calisanListesi },
  "yedek-ozet": { ekran: "yetki", getir: yedek.kayitOzeti },
  yedek: { ekran: "yetki", getir: yedek.yedekAl },
  yetkiler: {
    ekran: "yetki",
    getir: () => ({
      isler: YETKILI_ISLER,
      roller: Object.entries(ROLLER).map(([id, r]) => ({ id, ad: r.ad })),
      ekranlar: EKRANLAR.map(({ id, ad, roller }) => ({ id, ad, roller }))
    })
  }
};

// Veri değiştiren adresler. `yaz`, istekle birlikte işlemi yapan kişinin numarasını ve rolünü alır, { durum, veri } döner.
const YAZMALAR = {
  "musteri-kaydet": { ekran: "musteriler", yaz: musteriKaydet },
  "musteri-arsiv": { ekran: "musteriler", yaz: musteriArsivle },
  "izin-geri": { ekran: "musteriler", yaz: izinGeriAl },
  "siparis-ekle": { ekran: "siparisler", roller: OFIS, yaz: siparis.siparisEkle },
  "siparis-ilerlet": { ekran: "siparisler", yaz: siparis.siparisIlerlet },
  "siparis-geri": { ekran: "siparisler", yaz: siparis.siparisGeri },
  "siparis-not": { ekran: "siparisler", yaz: siparis.siparisNotu },
  "tasarim-yukle": { ekran: "siparisler", dosya: true, yaz: tasarim.tasarimYukle },
  "tasarim-yerlestir": { ekran: "siparisler", yaz: tasarim.tasarimYerlestir },
  "tasarim-kaldir": { ekran: "siparisler", yaz: tasarim.tasarimKaldir },
  "tasarim-onay": { ekran: "siparisler", yaz: tasarim.tasarimOnayi },
  "siparis-iptal": { ekran: "siparisler", roller: OFIS, yaz: siparis.siparisIptal },
  "siparis-iade": { ekran: "siparisler", roller: OFIS, yaz: siparis.siparisIade },
  "teklif-ilerlet": { ekran: "teklifler", roller: OFIS, yaz: teklifIlerlet },
  "talep-ac": { ekran: "destek", yaz: destek.talepAc },
  "talep-ilerlet": { ekran: "destek", yaz: destek.talepIlerlet },
  "talep-ata": { ekran: "destek", yaz: destek.talepAta },
  "mesaj-isaretle": { ekran: "destek", yaz: destek.mesajIsaretle },
  "kampanya-ac": { ekran: "kampanyalar", yaz: kampanya.kampanyaAc },
  "kampanya-gonderildi": { ekran: "kampanyalar", yaz: kampanya.kampanyaGonderildi },
  "kampanya-isaret": { ekran: "kampanyalar", yaz: kampanya.kampanyaIsaret },
  "kampanya-sil": { ekran: "kampanyalar", yaz: kampanya.kampanyaSil },
  "urun-fiyat": { ekran: "siparisler", roller: ["yonetici"], yaz: siparis.urunFiyati },
  asistan: { ekran: "panel", roller: ["yonetici"], yaz: asistanaSor }, // veri yazmaz; soru uzun olabildiği için POST ile gelir
  "calisan-kaydet": { ekran: "yetki", yaz: calisanKaydet },
  "calisan-durum": { ekran: "yetki", yaz: calisanDurumu },
  "yedek-dene": { ekran: "yetki", enCok: EN_COK_YEDEK, yaz: yedek.yedekDene },
  "yedek-yukle": { ekran: "yetki", enCok: EN_COK_YEDEK, yaz: yedek.yedekYukle }
};

const GUVENLIK = {
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "same-origin",
  "Content-Security-Policy": "default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
};

const cerezOku = (q) => (q.headers.cookie || "").split(/;\s*/).find((c) => c.startsWith(`${CEREZ}=`))?.slice(CEREZ.length + 1) || "";
function cerezYaz(q, y, deger, saniye) {
  const guvenli = q.headers["x-forwarded-proto"] === "https" ? "; Secure" : ""; // yerelde HTTPS yoktur
  y.setHeader("Set-Cookie", `${CEREZ}=${deger}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${saniye}${guvenli}`);
}

const girebilir = (rol, adres) => acabilir(rol, adres.ekran) && (!adres.roller || adres.roller.includes(rol));
const kimlik = (k) => ({ ad: k.ad, rol: ROLLER[k.rol].ad, ilk: ROLLER[k.rol].ilk, ekranlar: ekranlari(k.rol), asistan: girebilir(k.rol, YAZMALAR.asistan) });

async function girisYap(q, y, { Hata, json, govdeOku }) {
  const govde = await govdeOku(q);
  const eposta = giris.epostaDuzelt(govde?.eposta);
  const sifre = typeof govde?.sifre === "string" ? govde.sifre : "";
  if (!eposta || !sifre || eposta.length > 120 || sifre.length > giris.EN_COK_SIFRE) throw new Hata(422, "eksik", "E-posta ve şifreni yaz.");

  const bekle = () => {
    const dk = giris.beklemeDakikasi(eposta);
    if (dk) throw new Hata(429, "bekle", `Çok fazla yanlış deneme oldu. ${dk} dakika sonra yeniden dene.`);
  };
  bekle();
  giris.denemeYaz(eposta);
  const k = kisi.kullaniciBul(eposta);
  if (!(await giris.sifreDogru(sifre, k?.sifre_ozeti))) {
    bekle();
    throw new Hata(401, "giris", "E-posta ya da şifre yanlış.");
  }
  giris.denemeSil(eposta);
  // Şifre doğrulanmadan hesabın rolü söylenmez.
  const ilk = ilkEkran(k.rol, typeof govde.rol === "string" ? govde.rol : undefined);
  if (!ilk) throw new Hata(403, "rol", `Bu hesap ${ROLLER[k.rol].ad} hesabı. ${ROLLER[k.rol].ad} seçeneğini işaretle.`);
  const eski = cerezOku(q);
  if (eski) kisi.oturumSil(giris.anahtarOzeti(eski));
  const anahtar = giris.yeniAnahtar();
  kisi.oturumAc(giris.anahtarOzeti(anahtar), k.id, giris.OTURUM_SANIYE);
  cerezYaz(q, y, anahtar, giris.OTURUM_SANIYE);
  json(y, 200, { ...kimlik(k), ilk });
}

// Yazma isteği JSON olmalı ve panelin kendi adresinden gelmelidir; başka site ziyaretçi adına istek atamaz.
function yazmaDenetle(q, Hata) {
  if (!/^application\/json\s*(?:;|$)/i.test(q.headers["content-type"] || "")) throw new Hata(415, "gecersiz", "JSON bekleniyor.");
  let kaynak = "";
  try { kaynak = new URL(q.headers.origin).host; } catch { /* Origin yok ya da bozuk */ }
  if (!kaynak || kaynak !== q.headers.host) throw new Hata(403, "gecersiz", "İzin yok.");
}

async function api(q, y, ad, araclar) {
  const { Hata, json } = araclar;
  const yazma = q.method === "POST";
  if (ad === "giris" && yazma) { yazmaDenetle(q, Hata); await girisYap(q, y, araclar); return; }

  if (ad === "giris" && q.method === "GET") { json(y, 200, { roller: girisRolleri() }); return; } // yalnızca rol adları; hesap bilgisi yoktur

  const anahtar = cerezOku(q);
  const k = anahtar && kisi.oturumBul(giris.anahtarOzeti(anahtar));
  if (!k) throw new Hata(401, "oturum", "Önce giriş yap.");

  if (ad === "cikis" && yazma) {
    yazmaDenetle(q, Hata);
    kisi.oturumSil(giris.anahtarOzeti(anahtar));
    cerezYaz(q, y, "", 0);
    json(y, 200, { durum: "kapandi" });
    return;
  }
  const yazar = Object.hasOwn(YAZMALAR, ad) ? YAZMALAR[ad] : null;
  if (yazar && yazma) {
    yazmaDenetle(q, Hata);
    if (!girebilir(k.rol, yazar)) throw new Hata(403, "yetki", "Bu değişikliği yapma yetkin yok.");
    const { durum, veri } = await yazar.yaz(await araclar.govdeOku(q, yazar.enCok ?? (yazar.dosya ? araclar.EN_COK_DOSYA : undefined)), { kim: k.id, rol: k.rol }, araclar);
    json(y, durum, veri);
    return;
  }
  const veri = Object.hasOwn(VERILER, ad) ? VERILER[ad] : null;
  if (ad !== "oturum" && !veri) throw new Hata(["giris", "cikis"].includes(ad) || yazar ? 405 : 404, "yok", "Böyle bir adres yok.");
  if (q.method !== "GET") throw new Hata(405, "gecersiz", "Bu adres yalnızca okunur.");
  if (veri && !girebilir(k.rol, veri)) throw new Hata(403, "yetki", "Bu bilgiyi görme yetkin yok.");
  const yanit = veri ? veri.getir({ rol: k.rol, kim: k.id, sorgu: new URL(q.url, "http://yerel").searchParams }) : kimlik(k);
  if (!yanit && veri.yok) throw new Hata(404, "yok", veri.yok);
  if (!yanit) throw new Hata(422, "gecersiz", "Bu seçim tanınmadı.");
  if (yanit.icerik) { // müşterinin yüklediği görsel; yalnızca görsel türüyle ve yalnızca oturumu olana gider
    y.writeHead(200, { ...GUVENLIK, "Content-Type": yanit.tur, "Content-Length": yanit.icerik.length, "Cache-Control": "private, no-store", "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(yanit.dosya).replace(/['()*]/g, "")}` });
    y.end(yanit.icerik);
    return;
  }
  json(y, 200, yanit);
}

function sayfa(q, y, yol, { TUR, Hata }) {
  if (q.method !== "GET" && q.method !== "HEAD") throw new Hata(405, "gecersiz", "Bu adres yalnızca okunur.");
  if (yol === "/crm") { y.writeHead(302, { Location: "/crm/" }).end(); return; }
  let dosya = "";
  try { dosya = path.join(KOK, decodeURIComponent(yol.slice(5)) || "index.html"); } catch { /* bozuk adres */ }
  const tur = TUR[path.extname(dosya).toLowerCase()];
  if (!tur || !dosya.startsWith(KOK + path.sep) || dosya.includes("\0") || !fs.statSync(dosya, { throwIfNoEntry: false })?.isFile()) {
    y.writeHead(404, { ...GUVENLIK, "Content-Type": "text/plain; charset=utf-8" }).end("Sayfa bulunamadı");
    return;
  }
  y.writeHead(200, { ...GUVENLIK, "Content-Type": tur, "Cache-Control": "no-cache" });
  y.end(q.method === "HEAD" ? undefined : fs.readFileSync(dosya));
}

export async function crmIstegi(q, y, yol, araclar) {
  // Yerelde yalnızca bu bilgisayardaki adres kabul edilir (DNS yönlendirme oyunlarına karşı).
  if (araclar.YEREL && !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(q.headers.host || "")) throw new araclar.Hata(403, "gecersiz", "İzin yok.");
  if (yol.startsWith("/api/")) await api(q, y, yol.replace(/^\/api\/crm\/?/, ""), araclar);
  else sayfa(q, y, yol, araclar);
}

export const acilisNotu = (port) => `CRM: http://localhost:${port}/crm/${kisi.kullaniciSayisi() ? "" : "  (henüz kullanıcı yok: node tools/crm-kullanici.mjs)"}`;
