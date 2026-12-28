// Örnek (sentetik) veri üreticisi. Gerçek kişi, telefon ya da e-posta içermez.
// Kullanım: node database/ornek-veri.mjs [--bitis YYYY-AA-GG]   (bitiş günü saat 10.00'a kadar)
//           node database/ornek-veri.mjs --kampanya                (yalnızca altı örnek kampanyayı yeniler)
//           node database/ornek-veri.mjs --tasarim                 (yalnızca örnek siparişlerin tasarımlarını yeniler)
// Aynı tohum ve bitiş günü her zaman aynı veriyi üretir. Yeniden çalışınca yalnızca eski örnek
// kayıtlar silinir; siteden ya da CRM'den girilen kayıtlara dokunulmaz.
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { HEDEF_SORGUSU, hedefDegerleri, gecerliSiparis, gunSonra } from "../sunucu/crm/kurallar/kampanya.mjs";

export const TOHUM = 3159, DESTEK_TOHUMU = 3169, KAMPANYA_TOHUMU = 3179, TASARIM_TOHUMU = 3189;
export const BASLANGIC = "2026-01-01";
export const BITIS = "2026-12-29", BITIS_SAATI = 10; // son gün saat 10.00'a kadar yazılır; sunum anındaki işler yarım kalmış görünür
export const MUSTERI_SAYISI = 800;
const SIPARISSIZ = 60; // yalnızca teklif istemiş, hiç almamış kişi

const GUN = 86400000, SAAT = 3600000;
const trAn = (gun, saat = 0) => Date.parse(`${gun}T00:00:00+03:00`) + saat * SAAT;
const iso = (ms) => new Date(ms).toISOString();
const trTarih = (ms) => new Date(ms + 3 * SAAT);

// mulberry32: küçük ve tekrarlanabilir rastgele sayı üreticisi.
function rastgeleKur(tohum) {
  let a = tohum >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const arasi = (en, enCok) => en + r() * (enCok - en);
  const tam = (en, enCok) => Math.floor(arasi(en, enCok + 1));
  const sec = (agirlik) => { // { değer: ağırlık }
    const g = Object.entries(agirlik);
    let x = r() * g.reduce((t, [, w]) => t + w, 0);
    return (g.find(([, w]) => (x -= w) < 0) ?? g.at(-1))[0];
  };
  const tohumla = (t) => { a = t >>> 0; };
  return { r, arasi, tam, sec, tohumla };
}

/* --- Varsayımlar ------------------------------------------------------------ */
// Ay ağırlığı: yıl boyunca hafif büyüme; mayıs mezuniyet, eylül okul açılışı, aralık yılbaşı yoğunluğu.
const AY = [0.72, 0.7, 0.8, 0.9, 1.45, 0.8, 0.75, 0.9, 1.4, 1.05, 1.1, 1.45];
// Sweatshirt ve hoodie payı aya göre değişir; kışın yükselir.
const SICAK_PAY = [0.68, 0.62, 0.5, 0.34, 0.2, 0.14, 0.12, 0.2, 0.42, 0.56, 0.66, 0.7];
const TISORT = { "regular-tisort": 45, "oversize-tisort": 40, "polo-yaka": 15 };
const SICAK = { "kapusonlu-hoodie": 45, "bisiklet-yaka-sweatshirt": 38, "fermuarli-hoodie": 17 };
const BASKI = { dtf: 42, dtg: 36, nakis: 22 };
const RENK = { siyah: 34, beyaz: 26, "kemik-krem": 16, antrasit: 14, "espresso-kahve": 10 };
const BEDEN = { XS: 5, S: 18, M: 28, L: 25, XL: 15, "2XL": 6, "3XL": 3 };
const XS_YOK = new Set(["polo-yaka", "fermuarli-hoodie"]);
const DAVRANIS = { tek: 38, arada: 27, duzenli: 16, sadik: 9, pasif: 10 };
const TUR = {
  tek: { birey: 90, topluluk: 8, marka: 1, kurum: 1 },
  arada: { birey: 78, topluluk: 14, marka: 5, kurum: 3 },
  duzenli: { birey: 74, topluluk: 8, marka: 13, kurum: 5 },
  sadik: { birey: 80, topluluk: 2, marka: 14, kurum: 4 },
  pasif: { birey: 82, topluluk: 8, marka: 7, kurum: 3 }
};
const SEHIR = { "Bandırma": 42, "Balıkesir": 10, "Erdek": 5, "Gönen": 4, "İstanbul": 17, "Bursa": 11, "İzmir": 9, "Çanakkale": 4, "Ankara": 4 };
const YAKIN = new Set(["Bandırma", "Erdek", "Gönen"]);
const KAYNAK = { instagram: 36, site: 28, tavsiye: 22, dukkan: 14 };
// Haziran sonuna kadar liste fiyatı yaklaşık %8 düşüktü; satış anındaki fiyatın neden kalemde durduğunu gösterir.
const ZAM = trAn("2026-07-01");
const eskiFiyat = (f) => Math.round((f * 0.92) / 1000) * 1000;

// [öncelik, ağırlık, ne zaman açılır]. Teslim sorusu üründen önce, ürün şikâyeti teslimden sonra gelir.
// "Kargo gecikti" ayrıdır: yalnızca yolda gerçekten uzayan kargoda açılır.
const KONULAR = {
  "Baskı rengi ekrandakinden farklı": ["normal", 24, "sonra"], "Beden değişikliği istiyor": ["normal", 24, "sonra"], "Teslim tarihini soruyor": ["dusuk", 20, "once"],
  "Yanlış ürün geldi": ["acil", 8, "sonra"], "Yazıda harf hatası var": ["acil", 6, "sonra"], "Fatura bilgisi istiyor": ["dusuk", 8, "sonra"]
};
const DONMEYEN_PAY = 0.3; // siparişi olan müşterinin siparişe dönmeyen bir teklif daha isteme payı
const DESTEK_PAY = 0.065, YOGUN_PAY = 0.18; // yılbaşı yoğunluğunda (son 14 gün) daha çok soru gelir
// [tür, özet, görüşme anı, ağırlık, yalnızca toplu alıcı mı]
const NOTLAR = [
  ["whatsapp", "Renk seçimi soruldu", "siparis", 14], ["whatsapp", "Tasarım görseli gönderildi", "uretim", 20], ["whatsapp", "Baskı yeri onaylandı", "uretim", 18],
  ["telefon", "Teslim günü konuşuldu", "uretim", 12], ["telefon", "Beden dağılımı netleşti", "siparis", 22, true], ["telefon", "Yeni sipariş için arandı", "sonra", 9],
  ["dukkan", "Kumaş örneğine baktı", "siparis", 10], ["dukkan", "Teslim sırasında yeni model sordu", "teslim", 10],
  ["not", "Yazıyı göğüs ortasına istiyor", "siparis", 7], ["not", "Beden listesini kendisi gönderiyor", "siparis", 12, true]
];

/* --- Üretim ----------------------------------------------------------------- */
export function uret({ bitis = BITIS, saat = BITIS_SAATI, destekTohumu = DESTEK_TOHUMU, donmeyen = DONMEYEN_PAY, urunler }) {
  const { r, arasi, tam, sec, tohumla } = rastgeleKur(TOHUM);
  const BAS = trAn(BASLANGIC), YIL_SONU = trAn("2027-01-01"), SON = trAn(bitis, saat);
  const ay = (ms) => trTarih(ms).getUTCMonth();
  // Atölye pazartesi-cumartesi 09.30-19.00 açıktır; işlem saatleri buraya yuvarlanır.
  const mesai = (ms) => {
    let g = trTarih(ms);
    if (g.getUTCDay() === 0) g = trTarih(ms + GUN);
    return trAn(g.toISOString().slice(0, 10)) + Math.floor(arasi(9.5, 18.9) * 60) * 60000;
  };
  const sonra = (ms, gun) => { let y = mesai(ms + gun * GUN); while (y <= ms) y = mesai(y + GUN); return y; };
  // Açık saatte aynen kalır; akşam, sabah erken ya da pazar gününe denk gelirse atölyenin ilk açılışına kayar.
  const acikSaat = (ms) => {
    const g = trTarih(ms), saat = g.getUTCHours() + g.getUTCMinutes() / 60, gun = trAn(g.toISOString().slice(0, 10));
    if (g.getUTCDay() && saat >= 9.5 && saat < 19) return Math.floor(ms / 60000) * 60000;
    let acilis = gun + (g.getUTCDay() && saat < 9.5 ? 0 : GUN);
    if (trTarih(acilis).getUTCDay() === 0) acilis += GUN;
    return acilis + Math.floor(9.5 * 60 + arasi(0, 90)) * 60000;
  };
  // Yalnızca açık saatleri sayarak ilerler; bir iş günü 9,5 saattir.
  const isSaati = (ms, saat) => {
    for (let t = ms, kalan = saat * SAAT; ;) {
      const kapanis = trAn(trTarih(t).toISOString().slice(0, 10), 19);
      if (t + kalan <= kapanis) return Math.floor((t + kalan) / 60000) * 60000;
      kalan -= kapanis - t;
      t = kapanis + 14.5 * SAAT; // ertesi gün 09.30
      if (trTarih(t).getUTCDay() === 0) t += GUN;
    }
  };
  // Müşteri mesajı pazar günü de gelir ama gece gelmez.
  const gunduz = (ms) => { const g = trTarih(ms), saat = g.getUTCHours(); return saat >= 9 && saat < 22 ? Math.floor(ms / 60000) * 60000 : trAn(g.toISOString().slice(0, 10)) + Math.floor(arasi(9, 22) * 60) * 60000; };
  // Pazara denk gelen alışveriş yakındaki bir iş gününe dağılır, pazartesiye yığılmaz.
  const pazarsiz = (ms) => (trTarih(ms).getUTCDay() ? ms : ms + (r() < 0.5 ? -1 : 1) * tam(1, 3) * GUN);
  // İlk geliş günü ay ağırlığına göre seçilir. Yılın başında tanışma payı biraz yüksektir; sonraki artış tekrar alımdan gelir.
  const gelis = () => { for (;;) { const t = arasi(BAS, YIL_SONU); if (trTarih(t).getUTCDay() && r() < (AY[ay(t)] * (1.7 - ay(t) * 0.08)) / 1.8) return mesai(t); } };

  const adet = (tur) => tur === "birey" ? Number(sec({ 1: 70, 2: 22, 3: 8 })) : tur === "topluluk" ? tam(8, 30) : tur === "marka" ? tam(6, 20) : tam(8, 25);
  const bedenler = (kalip, n) => {
    const d = {};
    for (let i = 0; i < n; i++) { let b; do b = sec(BEDEN); while (b === "XS" && XS_YOK.has(kalip)); d[b] = (d[b] ?? 0) + 1; }
    return Object.entries(d);
  };
  const secim = (ms, tur) => {
    const kalip = sec(r() < SICAK_PAY[ay(ms)] ? SICAK : TISORT);
    return { kalip, renk: sec(RENK), baski: sec(kalip === "polo-yaka" ? { nakis: 60, dtf: 25, dtg: 15 } : BASKI), bedenler: bedenler(kalip, adet(tur)) };
  };
  const kalemler = (s, ms) => s.bedenler.map(([beden, n]) => {
    const urun_id = `${s.kalip}-${s.baski}`, liste = urunler.get(urun_id);
    return { urun_id, renk: s.renk, beden, adet: n, birim_fiyat: ms < ZAM ? eskiFiyat(liste) : liste, iade_adet: 0, iade_zamani: null };
  });

  function siparis(m, ms, talep) {
    const ilk = talep ?? secim(ms, m.tur);
    const s = { siparis_zamani: ms, teslimat: r() < (YAKIN.has(m.sehir) ? 0.93 : 0.12) ? "dukkan" : "kargo", kalemler: kalemler(ilk, ms), teslim_zamani: null, iptal_zamani: null, takip: false };
    // Sitedeki teklif formu tek kalıp alır; diğer siparişlerde ikinci bir ürün olabilir.
    if (!talep && r() < 0.18) {
      const ek = kalemler(secim(ms, m.tur), ms);
      if (ek[0].urun_id !== s.kalemler[0].urun_id) s.kalemler.push(...ek);
    }
    if (r() < 0.045) {
      const t = sonra(ms, arasi(0.2, 2));
      if (t < SON) return { ...s, asama: "iptal", iptal_zamani: t };
    }
    const adimlar = [["tasarim_hazir", sonra(ms, arasi(0.6, 1.6))]];
    const ekle = (ad, en, enCok) => adimlar.push([ad, sonra(adimlar.at(-1)[1], arasi(en, enCok))]);
    ekle("baskida", 0.6, 1.6); ekle("teslime_hazir", 0.8, 2.4);
    if (s.teslimat === "kargo") { ekle("kargoda", 0.4, 1); s.kargo = adimlar.at(-1)[1]; s.gecikti = r() < 0.022; }
    if (s.gecikti) ekle("teslim_edildi", 5, 8); else ekle("teslim_edildi", 0.6, s.teslimat === "kargo" ? 2.8 : 2);
    s.varis = adimlar.at(-1)[1]; // henüz gelmediyse beklenen teslim
    const gecen = adimlar.filter(([, t]) => t < SON);
    s.asama = gecen.at(-1)?.[0] ?? "onaylandi";
    s.takip = s.teslimat === "kargo" && ["kargoda", "teslim_edildi"].includes(s.asama);
    if (s.asama === "teslim_edildi") {
      s.teslim_zamani = gecen.at(-1)[1];
      const x = r(), t = sonra(s.teslim_zamani, arasi(2, 11));
      if (x < 0.03 && t < SON) {
        const tamami = x < 0.01 || s.kalemler.reduce((n, k) => n + k.adet, 0) === 1;
        for (const k of tamami ? s.kalemler : s.kalemler.slice(0, 1)) { k.iade_adet = tamami ? k.adet : 1; k.iade_zamani = t; }
        if (s.kalemler.every((k) => k.iade_adet === k.adet)) s.asama = "iade";
      }
    }
    return s;
  }

  const musteriler = [];
  for (let i = 0; i < MUSTERI_SAYISI; i++) {
    const davranis = i < SIPARISSIZ ? "yok" : sec(DAVRANIS);
    const m = { davranis, tur: sec(TUR[davranis] ?? TUR.tek), sehir: sec(SEHIR), kaynak: davranis === "yok" ? "site" : sec(KAYNAK), siparisler: [], teklifler: [] };
    let t; do t = gelis(); while (t >= SON - GUN);
    m.olusturma = t;
    const adetler = { tek: 1, arada: tam(2, 4), duzenli: 99, sadik: 99, pasif: tam(4, 7) };
    const ara = { arada: [35, 95], duzenli: [28, 52], sadik: [13, 27], pasif: [14, 30] }[davranis];
    for (let k = 0; davranis !== "yok" && k < adetler[davranis]; k++) {
      if (k) t = mesai(pazarsiz(t + (arasi(...ara) / AY[ay(t)]) * GUN));
      if (t >= SON) break;
      let talep = null;
      if (r() < (m.kaynak === "site" ? 0.6 : 0.28)) {
        const an = k ? Math.max(t - arasi(0.4, 3) * GUN, m.siparisler.at(-1).siparis_zamani + 60000) : t - 90 * 60000;
        const teklifAni = Math.floor(an / 60000) * 60000;
        talep = secim(t, m.tur);
        if (!k) m.olusturma = teklifAni;
        m.teklifler.push({ ...talep, olusturma: teklifAni, durum: "onaylandi", siparisNo: m.siparisler.length });
      }
      m.siparisler.push(siparis(m, t, talep));
    }
    // Siparişe dönmeyen talepler: eskiler sonuçlanmıştır, son dört gündekiler yanıt bekler.
    for (let k = davranis === "yok" ? 1 : r() < donmeyen ? 1 : 0; k > 0; k--) {
      const an = davranis === "yok" ? m.olusturma : mesai(arasi(m.olusturma + GUN, SON - GUN));
      if (an <= m.olusturma && davranis !== "yok" || an >= SON) continue;
      m.teklifler.push({ ...secim(an, m.tur), olusturma: an, durum: an > SON - 4 * GUN ? "yeni" : an > SON - 12 * GUN ? "teklif_verildi" : sec({ iptal: 70, teklif_verildi: 30 }), siparisNo: null });
    }
    for (const kanal of ["eposta", "sms", "whatsapp"]) {
      m.izinler ??= [];
      if (r() >= { eposta: 0.46, sms: 0.34, whatsapp: 0.4 }[kanal]) continue;
      m.izinler.push({ kanal, durum: "verildi", zaman: m.olusturma });
      const geri = m.olusturma + arasi(20, 200) * GUN;
      if (r() < 0.09 && geri < SON) m.izinler.push({ kanal, durum: "geri_alindi", zaman: Math.floor(geri) });
    }
    m.temaslar = []; m.destek = [];
    m.siparisler.forEach((s, no) => {
      const iptal = s.asama === "iptal";
      if (r() < 0.36) {
        const uygun = NOTLAR.filter(([tur, , an, , toplu]) => (!toplu || m.tur !== "birey") && (tur !== "dukkan" || s.teslimat === "dukkan") && (!iptal || an === "siparis"));
        const [tur, ozet, an] = uygun[Number(sec(Object.fromEntries(uygun.map((n, i) => [i, n[3]]))))];
        const zaman = an === "siparis" ? s.siparis_zamani + tam(3, 30) * 60000 : an === "teslim" ? s.varis
          : acikSaat(an === "uretim" ? s.siparis_zamani + arasi(0.1, 0.7) * (s.varis - s.siparis_zamani) : s.varis + arasi(9, 35) * GUN);
        if (zaman < SON && (an !== "uretim" || zaman < s.varis) && !(iptal && zaman >= s.iptal_zamani)) m.temaslar.push({ tur, ozet, zaman });
      }
    });
    musteriler.push(m);
  }
  // Destek ayrı bir rastgele diziyle üretilir; kuralları değişince siparişler değişmez.
  tohumla(destekTohumu);
  for (const m of musteriler) {
    m.siparisler.forEach((s, no) => {
      if (s.asama === "iptal") return;
      let konu, acilis;
      if (s.gecikti && r() < 0.85) { konu = "Kargo gecikti"; acilis = gunduz(s.kargo + arasi(3, 4.2) * GUN); }
      else {
        if (r() >= (s.siparis_zamani > SON - 14 * GUN ? YOGUN_PAY : DESTEK_PAY)) return;
        konu = sec(Object.fromEntries(Object.entries(KONULAR).map(([k, [, w]]) => [k, w])));
        const once = KONULAR[konu][2] === "once";
        acilis = gunduz(once ? s.siparis_zamani + arasi(0.3, 0.85) * (s.varis - s.siparis_zamani) : s.varis + arasi(0.2, 2.5) * GUN);
        if (once ? acilis <= s.siparis_zamani || acilis >= s.varis : acilis <= s.varis) return;
      }
      if (acilis >= SON - 10 * SAAT) return;
      const oncelik = KONULAR[konu]?.[0] ?? "acil";
      // Yanıt ve çözüm birlikte en çok bir iş günü sürer.
      const acil = oncelik === "acil", ilkYanit = acikSaat(acilis + Math.round(acil ? arasi(10, 130) : arasi(20, 150)) * 60000);
      const cozum = isSaati(ilkYanit, acil ? arasi(0.5, 5) : arasi(1, 7));
      const bitti = cozum < SON;
      m.destek.push({ no, konu, oncelik, acilis, ilk_yanit: ilkYanit < SON ? ilkYanit : null, cozum: bitti ? cozum : null, durum: bitti ? (cozum < SON - 7 * GUN ? "kapandi" : "cozuldu") : ilkYanit < SON ? "islemde" : "acik", sorumlu: r() < 0.75 ? 0 : 1 });
    });
  }
  musteriler.sort((a, b) => a.olusturma - b.olusturma);
  return { musteriler, imza: createHash("sha256").update(JSON.stringify(musteriler)).digest("hex").slice(0, 16) };
}

/* --- Kampanyalar ------------------------------------------------------------- */
// Altı kurgusal kampanya. Sipariş üretmez: müşteriler ve siparişler olduğu gibi kalır, yalnızca kime mesaj gittiği ve kimin ilgilendiği yazılır.
// Dönüşüm burada seçilmez, ekran onu gerçek kuralla siparişlerden hesaplar. Maliyetler (kuruş) örnektir; ilk bahar mesajının maliyeti bilerek boştur.
const KAMPANYALAR = [
  { ad: "Sevgililer Günü çift tişörtleri", kanal: "sms", hedef: "hepsi", gun: "2026-02-02", maliyet: 300000, gorsel: null, mesaj: "14 Şubat için çift tişörtlerinin siparişleri açıldı. İki tişörte iki isim ya da tarih yazdırabilirsin. Renk ve beden seçimi sitede.", yanit: "İsimleri siyah tişörte yazdırabilir miyiz?" },
  { ad: "Bahar polo yakaları", kanal: "eposta", hedef: "hepsi", gun: "2026-04-06", maliyet: 0, gorsel: "kirlangic-nakis", mesaj: "Polo yakalar bahar için hazır. Göğse küçük bir nakış ya da baskı ekletebilirsin. Beş kumaş rengi var.", yanit: "Nakış için hangi görseli göndermeliyim?" },
  { ad: "Mezuniyet hoodie'leri", kanal: "whatsapp", hedef: "hepsi", gun: "2026-05-04", maliyet: 950000, gorsel: "astronomi-topluluk", mesaj: "Mezuniyet hoodie'leri için siparişler açıldı. Sınıfın adını ve yılını sırta, isimleri göğse yazabiliriz.", yanit: "24 kişilik sınıfız, isim listesini nasıl gönderelim?" },
  { ad: "Yaz tişörtleri", kanal: "eposta", hedef: "uzak", gun: "2026-06-22", maliyet: 450000, gorsel: "gelincik-tisort", mesaj: "Bir süredir görüşemedik. Yeni yaz baskıları atölyede, renkleri ve kalıpları sitede görebilirsin.", yanit: "Gelincik baskısının beyazı da var mı?" },
  { ad: "Okula dönüş", kanal: "sms", hedef: "yakin", gun: "2026-09-01", maliyet: 800000, gorsel: null, mesaj: "Okul dönüyor, kulüp ve sınıf tişörtlerinin siparişleri açıldı. Beden listesini göndermen yeterli.", yanit: "Kulüp logomuz var, teslim kaç gün sürer?" },
  { ad: "Yılbaşı sweatshirtleri", kanal: "whatsapp", hedef: "hepsi", gun: "2026-12-01", maliyet: 1200000, gorsel: "balikcil-sweatshirt", mesaj: "Merhaba, yılbaşı sweatshirtlerinin siparişleri açıldı. Göğse isim ya da kısa bir yazı işletebilirsin.", yanit: "Üç kişilik aile siparişi verebilir miyiz?" }
];
// Kanala göre mesajın ulaşma ve ilgi görme payı. Bu dönemde sipariş veren kişinin ilgilenmiş olma payı daha yüksektir.
const ULASMA = { sms: 0.97, eposta: 0.93, whatsapp: 0.95 }, ILGILENME = { sms: 0.2, eposta: 0.17, whatsapp: 0.34 }, KAMPANYA_GUNU = 14;

// Veritabanındaki örnek müşterilerle çalışır; birlikte() içinden çağrılır.
function kampanyalariYaz(vt) {
  const { r, arasi } = rastgeleKur(KAMPANYA_TOHUMU);
  vt.exec("DELETE FROM kampanyalar WHERE sentetik = 1");
  const ornekler = new Set(vt.prepare("SELECT id FROM musteriler WHERE sentetik = 1").all().map((m) => m.id)), hedefler = vt.prepare(HEDEF_SORGUSU);
  const ilkSiparis = vt.prepare(`SELECT min(siparis_zamani) zaman FROM siparisler WHERE musteri_id = ? AND ${gecerliSiparis} AND siparis_zamani > ? AND siparis_zamani <= ?`);
  const ekle = vt.prepare("INSERT INTO kampanyalar (ad, kanal, segment, baslangic, bitis, donusum_gun, maliyet, mesaj, gorsel, ornek_yanit, gonderildi, sentetik) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)");
  const olay = vt.prepare("INSERT INTO kampanya_olaylari (kampanya_id, musteri_id, tur, zaman) VALUES (?, ?, ?, ?)");
  let ulasan = 0;
  for (const k of KAMPANYALAR) {
    const bas = iso(trAn(k.gun, 9.5)), no = Number(ekle.run(k.ad, k.kanal, k.hedef, bas, gunSonra(bas, KAMPANYA_GUNU), KAMPANYA_GUNU, k.maliyet, k.mesaj, k.gorsel, k.yanit, bas).lastInsertRowid);
    for (const m of hedefler.all(hedefDegerleri(k.kanal, k.hedef, bas))) {
      if (!m.izinli || !ornekler.has(m.no)) continue;
      olay.run(no, m.no, "hedeflendi", bas);
      if (r() >= ULASMA[k.kanal]) continue;
      const gitti = Date.parse(bas) + Math.floor(arasi(1, 150)) * 60000, alis = ilkSiparis.get(m.no, iso(gitti), gunSonra(iso(gitti), KAMPANYA_GUNU)).zaman;
      olay.run(no, m.no, "ulasti", iso(gitti));
      ulasan++;
      if (r() >= (alis ? 0.8 : ILGILENME[k.kanal])) continue;
      const sinir = alis ? Date.parse(alis) : Infinity, an = gitti + Math.floor(Math.min(arasi(0.02, 3) * GUN, (sinir - gitti) * arasi(0.2, 0.9)) / 60000) * 60000;
      olay.run(no, m.no, "etkilesim", iso(an));
    }
  }
  return ulasan;
}

/* --- Tasarımlar -------------------------------------------------------------- */
// Atölyenin galerisindeki yedi tasarım, örnek müşterilere dağıtılır; gerçek müşteri dosyası değildir. zemin: tasarımın okunduğu kumaş, en: cm.
const TASARIMLAR = {
  balikcil: { ad: "Balıkçıl", px: [637, 720], zemin: "koyu", en: 26 }, dolunay: { ad: "Dolunay", px: [638, 504], zemin: "hepsi", en: 28 }, dag: { ad: "Dağ yolu", px: [622, 514], zemin: "koyu", en: 30 },
  pelikan: { ad: "Pelikan", px: [564, 720], zemin: "acik", en: 27 }, gelincik: { ad: "Gelincik", px: [206, 356], zemin: "acik", en: 15 },
  kirlangic: { ad: "Kırlangıç", px: [360, 336], zemin: "acik", en: 13, nakis: true }, zeytin: { ad: "Zeytin dalı", px: [534, 354], zemin: "koyu", en: 25, nakis: true }
};
const ACIK_KUMAS = ["beyaz", "kemik-krem"], ORTASIZ = ["polo-yaka", "fermuarli-hoodie"];
// Yakadan uzaklık (cm): güvenli baskı alanının başladığı yer.
const YAKADAN = {
  on: { "regular-tisort": 6, "oversize-tisort": 7, "polo-yaka": 7, "bisiklet-yaka-sweatshirt": 8, "kapusonlu-hoodie": 10, "fermuarli-hoodie": 6 },
  arka: { "regular-tisort": 9, "oversize-tisort": 11, "polo-yaka": 9, "bisiklet-yaka-sweatshirt": 12, "kapusonlu-hoodie": 6, "fermuarli-hoodie": 5 }
};

// Veritabanındaki örnek siparişlerle çalışır; birlikte() içinden çağrılır. Elle yüklenen dosyaya ve onun siparişteki yerine dokunmaz.
function tasarimlariYaz(vt) {
  const { r, sec } = rastgeleKur(TASARIM_TOHUMU);
  vt.exec("DELETE FROM siparis_tasarimlari WHERE tasarim_id IN (SELECT id FROM tasarimlar WHERE ornek IS NOT NULL); DELETE FROM tasarimlar WHERE ornek IS NOT NULL");
  const siparisler = vt.prepare(`SELECT s.id, s.musteri_id musteri, s.teklif_id teklif, s.siparis_zamani zaman, s.asama, (SELECT g.zaman FROM siparis_gecisleri g WHERE g.siparis_id = s.id AND g.asama = 'tasarim_hazir') hazir
    FROM siparisler s WHERE s.sentetik = 1 ORDER BY s.siparis_zamani, s.id`).all();
  const kalemler = Map.groupBy(vt.prepare("SELECT k.siparis_id siparis, k.renk, u.kalip, u.baski FROM siparis_kalemleri k JOIN urunler u ON u.id = k.urun_id JOIN siparisler s ON s.id = k.siparis_id WHERE s.sentetik = 1 ORDER BY k.id").all(), (k) => k.siparis);
  const ekle = vt.prepare("INSERT INTO tasarimlar (musteri_id, ad, dosya_adi, tur, en, boy, ornek, sentetik, olusturma) VALUES (?, ?, ?, 'image/webp', ?, ?, ?, 1, ?)");
  const koy = vt.prepare("INSERT OR IGNORE INTO siparis_tasarimlari (siparis_id, yuz, tasarim_id, yer, en, ust, onay_zamani, guncelleme) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
  const teklifeYaz = vt.prepare("UPDATE teklifler SET tasarim_id = ? WHERE id = ?");
  const olan = new Map(); // müşteri|tasarım → numara: aynı tasarımı yeniden bastıran müşterinin dosyası bir kez durur
  let sayi = 0;
  for (const s of siparisler) {
    const l = kalemler.get(s.id) ?? [];
    if (!l.length || (s.asama === "onaylandi" && r() < 0.5)) continue; // yeni siparişlerin yarısında dosya henüz gelmemiştir
    const acik = l.filter((k) => ACIK_KUMAS.includes(k.renk)).length, zemin = acik === l.length ? "acik" : acik ? "karisik" : "koyu", nakis = l[0].baski === "nakis";
    let adaylar = Object.keys(TASARIMLAR).filter((a) => Boolean(TASARIMLAR[a].nakis) === nakis && [zemin, "hepsi"].includes(TASARIMLAR[a].zemin));
    if (!adaylar.length) adaylar = ["dolunay"];
    const eski = adaylar.filter((a) => olan.has(`${s.musteri}|${a}`)), ad = eski.length && r() < 0.45 ? eski[0] : sec(Object.fromEntries(adaylar.map((a) => [a, 1])));
    const t = TASARIMLAR[ad], anahtar = `${s.musteri}|${ad}`, onay = s.asama === "onaylandi" ? null : s.hazir ?? s.zaman;
    if (!olan.has(anahtar)) olan.set(anahtar, Number(ekle.run(s.musteri, t.ad, `${ad}.webp`, ...t.px, ad, s.zaman).lastInsertRowid));
    const no = olan.get(anahtar), ortasiz = l.some((k) => ORTASIZ.includes(k.kalip)), yuz = r() < (ortasiz ? 0.4 : 0.55) ? "arka" : "on", kucuk = yuz === "on" && (ortasiz || r() < 0.15);
    koy.run(s.id, yuz, no, kucuk ? "sol-gogus" : "orta", kucuk ? 8 : t.en, YAKADAN[yuz][l[0].kalip], onay, s.zaman);
    if (s.teklif) teklifeYaz.run(no, s.teklif);
    sayi++;
  }
  // Henüz siparişe dönmemiş taleplerin yarıdan çoğunda müşteri dosyasını formla göndermiştir.
  for (const t of vt.prepare("SELECT id, musteri_id musteri, renk, baski, olusturma zaman FROM teklifler WHERE sentetik = 1 AND musteri_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM siparisler WHERE teklif_id = teklifler.id) ORDER BY olusturma, id").all()) {
    if (r() >= 0.6) continue;
    const zemin = ACIK_KUMAS.includes(t.renk) ? "acik" : "koyu", adaylar = Object.keys(TASARIMLAR).filter((a) => Boolean(TASARIMLAR[a].nakis) === (t.baski === "nakis") && [zemin, "hepsi"].includes(TASARIMLAR[a].zemin));
    const ad = sec(Object.fromEntries(adaylar.map((a) => [a, 1]))), anahtar = `${t.musteri}|${ad}`, x = TASARIMLAR[ad];
    if (!olan.has(anahtar)) olan.set(anahtar, Number(ekle.run(t.musteri, x.ad, `${ad}.webp`, ...x.px, ad, t.zaman).lastInsertRowid));
    teklifeYaz.run(olan.get(anahtar), t.id);
  }
  return sayi;
}

/* --- Veritabanına yazma ------------------------------------------------------- */
export function yukle(vt, birlikte, secenek = {}) {
  const urunler = new Map(vt.prepare("SELECT id, liste_fiyati FROM urunler").all().map((u) => [u.id, u.liste_fiyati]));
  const { musteriler, imza } = uret({ ...secenek, urunler });
  const hazirla = (tablo, alanlar) => {
    const s = vt.prepare(`INSERT INTO ${tablo} (${alanlar.join(", ")}) VALUES (${alanlar.map(() => "?").join(", ")})`);
    return (o) => Number(s.run(...alanlar.map((a) => o[a] ?? null)).lastInsertRowid);
  };
  birlikte(() => {
    for (const t of ["destek_talepleri", "temaslar", "siparisler", "teklifler", "kampanyalar", "musteriler", "mesajlar"]) vt.exec(`DELETE FROM ${t} WHERE sentetik = 1`);
    // Destek taleplerinin örnek sorumluları; pasif oldukları için giriş yapamazlar.
    const personel = [1, 2].map((n) => {
      const eposta = `ornek-personel-${n}@ornek.invalid`;
      vt.prepare("INSERT OR IGNORE INTO kullanicilar (ad, eposta, rol, sifre_ozeti, aktif, olusturma) VALUES (?, ?, 'musteri_iliskileri', 'giris-yok', 0, ?)").run(`Örnek Personel ${n}`, eposta, iso(trAn(BASLANGIC)));
      return vt.prepare("SELECT id FROM kullanicilar WHERE eposta = ?").get(eposta).id;
    });
    const musteri = hazirla("musteriler", ["ad", "tur", "sehir", "kaynak", "sentetik", "olusturma"]);
    const teklif = hazirla("teklifler", ["ad", "eposta", "kalip", "renk", "baski", "durum", "kvkk_zamani", "olusturma", "musteri_id", "sentetik"]);
    const beden = hazirla("teklif_bedenleri", ["teklif_id", "beden", "adet"]);
    const siparis = hazirla("siparisler", ["musteri_id", "teklif_id", "teslimat", "sehir", "kargo_firmasi", "takip_no", "asama", "siparis_zamani", "teslim_zamani", "iptal_zamani", "sentetik"]);
    const kalem = hazirla("siparis_kalemleri", ["siparis_id", "urun_id", "renk", "beden", "adet", "birim_fiyat", "iade_adet", "iade_zamani"]);
    const temas = hazirla("temaslar", ["musteri_id", "tur", "ozet", "kullanici_id", "zaman", "sentetik"]);
    const destek = hazirla("destek_talepleri", ["musteri_id", "siparis_id", "konu", "oncelik", "durum", "sorumlu_id", "acilis", "ilk_yanit", "cozum", "sentetik"]);
    const izin = hazirla("izinler", ["musteri_id", "kanal", "durum", "zaman"]);
    const z = (ms) => (ms == null ? null : iso(ms));

    // Kayıtlar zaman sırasıyla yazılır; numaralar da böyle artar.
    const teklifler = [], siparisler = [];
    musteriler.forEach((m, i) => {
      m.ad = `Müşteri ${String(i + 1).padStart(4, "0")}`;
      m.id = musteri({ ...m, sentetik: 1, olusturma: iso(m.olusturma) });
      for (const x of m.izinler) izin({ ...x, musteri_id: m.id, zaman: iso(x.zaman) });
      for (const x of m.teklifler) teklifler.push([m, i, x]);
      m.siparisler.forEach((x, no) => siparisler.push([m, no, x]));
    });
    teklifler.sort((a, b) => a[2].olusturma - b[2].olusturma);
    siparisler.sort((a, b) => a[2].siparis_zamani - b[2].siparis_zamani);
    for (const [m, i, t] of teklifler) {
      t.id = teklif({ ...t, ad: m.ad, eposta: `musteri-${String(i + 1).padStart(4, "0")}@ornek.invalid`, kvkk_zamani: iso(t.olusturma), olusturma: iso(t.olusturma), musteri_id: m.id, sentetik: 1 });
      for (const [b, adet] of t.bedenler) beden({ teklif_id: t.id, beden: b, adet });
    }
    siparisler.forEach(([m, no, s], sira) => {
      s.id = siparis({
        ...s, musteri_id: m.id, teklif_id: m.teklifler.find((t) => t.siparisNo === no)?.id, sentetik: 1,
        sehir: s.teslimat === "kargo" ? m.sehir : null, kargo_firmasi: s.takip ? "Örnek Kargo" : null, takip_no: s.takip ? `ORNEK-${String(sira + 1).padStart(6, "0")}` : null,
        siparis_zamani: iso(s.siparis_zamani), teslim_zamani: z(s.teslim_zamani), iptal_zamani: z(s.iptal_zamani)
      });
      for (const k of s.kalemler) kalem({ ...k, siparis_id: s.id, iade_zamani: z(k.iade_zamani) });
    });
    for (const m of musteriler) {
      for (const x of m.temaslar) temas({ ...x, musteri_id: m.id, kullanici_id: personel[0], zaman: iso(x.zaman), sentetik: 1 });
      for (const x of m.destek) destek({ ...x, musteri_id: m.id, siparis_id: m.siparisler[x.no].id, sorumlu_id: personel[x.sorumlu], acilis: iso(x.acilis), ilk_yanit: z(x.ilk_yanit), cozum: z(x.cozum), sentetik: 1 });
    }
    kampanyalariYaz(vt);
    tasarimlariYaz(vt);
  });
  return imza;
}

export const kampanyaYukle = (vt, birlikte) => birlikte(() => kampanyalariYaz(vt));

export const tasarimYukle = (vt, birlikte) => birlikte(() => tasarimlariYaz(vt));

/* --- Profil: hedef ve gerçekleşen, veritabanından yeniden hesaplanır --------------- */
export function profil(vt) {
  const bir = (sql) => vt.prepare(sql).get().n;
  const G = "s.sentetik = 1 AND s.asama NOT IN ('iptal', 'iade')";
  const net = "SUM((k.adet - k.iade_adet) * k.birim_fiyat)";
  const say = (t, kosul = "1") => bir(`SELECT count(*) n FROM ${t} WHERE sentetik = 1 AND ${kosul}`);
  const siparis = say("siparisler"), gecerli = say("siparisler", "asama NOT IN ('iptal', 'iade')");
  return {
    musteri: say("musteriler"), siparis, gecerli, teklif: say("teklifler"), destek: say("destek_talepleri"), temas: say("temaslar"),
    iptal: say("siparisler", "asama = 'iptal'") / siparis, dukkan: say("siparisler", "teslimat = 'dukkan'") / siparis,
    net: bir(`SELECT ${net} n FROM siparisler s JOIN siparis_kalemleri k ON k.siparis_id = s.id WHERE ${G}`),
    bireyAov: bir(`SELECT 1.0 * ${net} / count(DISTINCT s.id) n FROM siparisler s JOIN siparis_kalemleri k ON k.siparis_id = s.id JOIN musteriler m ON m.id = s.musteri_id WHERE ${G} AND m.tur = 'birey'`),
    topluPay: bir(`SELECT 1.0 * sum(m.tur <> 'birey') / count(*) n FROM siparisler s JOIN musteriler m ON m.id = s.musteri_id WHERE ${G}`),
    tisort: bir(`SELECT 1.0 * sum(CASE WHEN u.kalip IN ('regular-tisort', 'oversize-tisort', 'polo-yaka') THEN k.adet ELSE 0 END) / sum(k.adet) n FROM siparisler s JOIN siparis_kalemleri k ON k.siparis_id = s.id JOIN urunler u ON u.id = k.urun_id WHERE ${G}`),
    aylar: vt.prepare(`SELECT strftime('%Y-%m', s.siparis_zamani, '+3 hours') ay, count(DISTINCT s.id) siparis, ${net} net, count(DISTINCT s.musteri_id) musteri FROM siparisler s JOIN siparis_kalemleri k ON k.siparis_id = s.id WHERE ${G} GROUP BY ay ORDER BY ay`).all(),
    asamalar: vt.prepare("SELECT asama, count(*) n FROM siparisler WHERE sentetik = 1 GROUP BY asama ORDER BY n DESC").all(),
    alim: vt.prepare(`SELECT CASE WHEN n = 1 THEN '1' WHEN n <= 3 THEN '2-3' WHEN n <= 7 THEN '4-7' ELSE '8+' END grup, count(*) kisi FROM (SELECT count(*) n FROM siparisler s WHERE ${G} GROUP BY musteri_id) GROUP BY grup ORDER BY grup`).all()
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf("--bitis");
  const bitis = i > 0 ? process.argv[i + 1] : BITIS;
  if (!/^2026-\d\d-\d\d$/.test(bitis ?? "")) { console.error("Bitiş günü 2026 içinde olmalı. Örnek: --bitis 2026-12-28"); process.exit(1); }
  const { vt, birlikte } = await import("../sunucu/iletisim.mjs");
  try {
    if (process.argv.includes("--kampanya")) { console.log(`Altı örnek kampanya yazıldı, ${kampanyaYukle(vt, birlikte)} mesaj ulaştı sayıldı. Başka hiçbir kayıt değişmedi.`); process.exit(0); }
    if (process.argv.includes("--tasarim")) { console.log(`${tasarimYukle(vt, birlikte)} örnek siparişe tasarım yazıldı. Başka hiçbir kayıt değişmedi.`); process.exit(0); }
    console.log(`İmza: ${yukle(vt, birlikte, { bitis })} (tohum ${TOHUM}, ${BASLANGIC} - ${bitis})`);
    console.dir(profil(vt), { depth: 4 });
  } catch (e) {
    console.error(/FOREIGN KEY/.test(e.message) ? "Örnek bir müşteriye CRM'den sipariş açılmış. Önce o siparişi sil; hiçbir kayıt değişmedi." : e.message);
    process.exit(1);
  }
  process.exit(0);
}
