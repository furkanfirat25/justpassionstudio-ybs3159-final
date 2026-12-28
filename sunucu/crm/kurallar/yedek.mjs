// Yedek dosyasının kuralları: içine ne girer, geri yüklenirken ne aranır. Anlatımı docs/yedek.md içindedir.
import { gorselCoz } from "../../gorsel.mjs";

export const BICIM = "justpassion-yedek", SURUM = 1;
export const EN_COK_YEDEK = 200 * 1024 * 1024; // bayt; tasarım dosyaları metne çevrilince üçte bir büyür
export const GUVENLIK_KOPYASI = 3; // geri yüklemeden önce alınan kopyalardan son kaçı durur

// Sıra önemlidir: her tablo, bağlandığı tablolardan sonra gelir. Çalışan hesapları, şifre özetleri ve oturumlar yedeğe hiç girmez.
export const TABLOLAR = {
  urunler: "Ürünler", musteriler: "Müşteriler", tasarimlar: "Tasarımlar", teklifler: "Teklifler", teklif_bedenleri: "Teklif bedenleri", mesajlar: "Mesajlar",
  siparisler: "Siparişler", siparis_kalemleri: "Sipariş ürünleri", siparis_tasarimlari: "Siparişteki tasarımlar", siparis_gecisleri: "Sipariş geçmişi", temaslar: "Görüşmeler",
  destek_talepleri: "Destek talepleri", destek_gecisleri: "Talep geçmişi", kampanyalar: "Kampanyalar", kampanya_olaylari: "Kampanya olayları", izinler: "İzinler"
};

const TEKIL = { urunler: "ürün", musteriler: "müşteri", tasarimlar: "tasarım", teklifler: "teklif", mesajlar: "mesaj", siparisler: "sipariş", destek_talepleri: "destek talebi", kampanyalar: "kampanya" };
export const kayitYeri = (tablo, i, k) => `${TABLOLAR[tablo]}, ${i + 1}. kayıt${Number.isSafeInteger(k?.id) ? ` (no ${k.id})` : ""}`;

const ZAMAN = /^(?:zaman|olusturma|acilis|ilk_yanit|cozum|baslangic|bitis|gonderildi|guncelleme|.+_zamani|.+_zaman)$/;
const anMi = (d) => /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString() === d;
const nesneMi = (d) => d !== null && typeof d === "object" && !Array.isArray(d);

function degerHatasi(s, d) {
  if (d === null) return s.bosOlmaz ? "boş bırakılamaz" : "";
  if (s.tur === "INTEGER") return Number.isSafeInteger(d) ? "" : "tam sayı olmalı";
  if (typeof d !== "string") return "metin olmalı";
  return ZAMAN.test(s.ad) && !anMi(d) ? "geçerli bir tarih değil" : "";
}

// sema: { tablo: { sutunlar: [{ ad, tur, bosOlmaz }], anahtar: [sütun], baglar: [{ sutun, tablo }] } }, veritabanının kendisinden okunur.
// Bulunan sorunlar { yer, sorun } olarak döner; en çok `sinir` tanesi yazılır, `sayi` hepsini sayar.
export function yedekDenetle(g, sema, sinir = 8) {
  const sorunlar = [];
  let sayi = 0;
  const yaz = (yer, sorun) => { sayi++; if (sorunlar.length < sinir) sorunlar.push({ yer, sorun }); };
  if (!nesneMi(g) || g.bicim !== BICIM) return { sayi: 1, sorunlar: [{ yer: "Dosya", sorun: "Bu, CRM'den indirilmiş bir yedek değil." }] };
  if (g.surum !== SURUM) return { sayi: 1, sorunlar: [{ yer: "Dosya", sorun: "Yedek başka bir CRM sürümünden, bu sürüm okuyamaz." }] };
  if (typeof g.alindi !== "string" || !anMi(g.alindi)) yaz("Dosya", "Yedeğin alındığı tarih okunmuyor.");
  if (!nesneMi(g.tablolar)) { yaz("Dosya", "Kayıtlar bölümü yok."); return { sayi, sorunlar }; }
  if (!Array.isArray(g.calisanlar) || !g.calisanlar.every((c) => nesneMi(c) && Number.isSafeInteger(c.id) && typeof c.ad === "string")) yaz("Dosya", "Çalışan listesi okunmuyor.");
  for (const ad of Object.keys(g.tablolar)) if (!Object.hasOwn(TABLOLAR, ad)) yaz(ad.slice(0, 40), "Tanınmayan bölüm.");

  const anahtarlar = {};
  for (const [tablo, baslik] of Object.entries(TABLOLAR)) {
    const satirlar = Object.hasOwn(g.tablolar, tablo) ? g.tablolar[tablo] : null, { sutunlar, anahtar } = sema[tablo], adlar = new Set(sutunlar.map((s) => s.ad));
    if (!Array.isArray(satirlar)) { yaz(baslik, "Bu bölüm dosyada yok."); continue; }
    if (g.sayilar?.[tablo] !== satirlar.length) yaz(baslik, `Dosya ${Number.isSafeInteger(g.sayilar?.[tablo]) ? g.sayilar[tablo] : "?"} kayıt olduğunu yazıyor, içinde ${satirlar.length} var.`);
    const gorulen = (anahtarlar[tablo] = new Set());
    satirlar.forEach((k, i) => {
      const yer = kayitYeri(tablo, i, k);
      if (!nesneMi(k)) { yaz(yer, "Kayıt okunmuyor."); return; }
      for (const ad of Object.keys(k)) if (!adlar.has(ad)) yaz(yer, `Tanınmayan alan: ${ad.slice(0, 40)}.`);
      let tamam = true;
      for (const s of sutunlar) {
        const h = Object.hasOwn(k, s.ad) ? degerHatasi(s, k[s.ad]) : "eksik";
        if (h) { yaz(yer, `${s.ad} ${h}.`); tamam = false; }
      }
      if (!tamam) return;
      const kimlik = anahtar.map((a) => k[a]).join("\u0000");
      if (gorulen.has(kimlik)) yaz(yer, "Aynı numara iki kez geçiyor.");
      gorulen.add(kimlik);
      if (tablo === "tasarimlar") { // yüklenen dosya tarayıcıya geri gönderilir; türü yeniden içinden tanınır
        if (k.ornek !== null && !/^[a-z0-9-]{1,40}$/.test(k.ornek)) yaz(yer, "Örnek tasarımın adı geçersiz.");
        const c = k.icerik === null ? null : gorselCoz({ ad: k.dosya_adi, veri: k.icerik });
        if (c && (c.hata || c.tur !== k.tur || c.en !== k.en || c.boy !== k.boy)) yaz(yer, "Tasarım dosyası bozuk ya da görsel değil.");
      }
    });
  }
  if (sayi) return { sayi, sorunlar };
  for (const tablo of Object.keys(TABLOLAR)) for (const b of sema[tablo].baglar) {
    if (!anahtarlar[b.tablo]) continue; // çalışana giden bağ yüklenirken çözülür
    g.tablolar[tablo].forEach((k, i) => { if (k[b.sutun] !== null && !anahtarlar[b.tablo].has(String(k[b.sutun]))) yaz(kayitYeri(tablo, i, k), `Bağlı olduğu ${TEKIL[b.tablo]} (no ${String(k[b.sutun]).slice(0, 40)}) bu dosyada yok.`); });
  }
  return { sayi, sorunlar };
}
