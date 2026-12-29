// Yönetici Asistanı'nın verisi: ekranlardaki aynı sorgulardan toplam rakamları toplar. Müşteri adı, e-postası, telefonu ve mesaj metni pakete girmez.
import { panelRakamlari } from "./rakamlar.mjs";
import { bugunYapilacaklar } from "./panel.mjs";
import { rfmHaritasi } from "./rfm.mjs";
import { geriDonus } from "./kohort.mjs";
import { destekListesi } from "./destek.mjs";
import { hedefSayisi, kampanyaListesi } from "./kampanyalar.mjs";
import { kisiselGizle } from "../../asistan.mjs";
import * as kural from "../kurallar/hedefler.mjs";

const { yaz } = kural, rol = "yonetici", GUN = 86400000;
const RAKAM = { satis: ["Net satış", "tl"], siparis: ["Sipariş", "adet"], sepet: ["Ortalama sepet", "tl"], aktif: ["Sipariş veren müşteri", "adet"], yeni: ["Yeni müşteri", "adet"], tekrar: ["Yeniden sipariş veren müşteri oranı", "yuzde"] };
const IS = { sikayet: "Açık destek talebi", teklif: "Yanıt bekleyen teklif", mesaj: "Okunmamış mesaj", dukkan: "Dükkândan alınmayı bekleyen sipariş", kargo: "Kargoya verilecek sipariş" };
// Fark burada hesaplanır; model çıkarma yapmaz, yazılanı okur.
const degisim = (simdi, once, birim) => {
  if (simdi === null || once === null) return "hesap yok";
  const f = simdi - once, yon = f > 0 ? "arttı" : "azaldı";
  if (!f) return "aynı kaldı";
  if (birim === "yuzde") return `${yaz(Math.abs(f), "adet")} puan ${yon}`;
  return `${yaz(Math.abs(f), birim)} ${yon}${once ? ` (${yaz((100 * Math.abs(f)) / once, "yuzde")})` : ""}`;
};
const yuzde = (pay, payda) => (payda ? Math.round((1000 * pay) / payda) / 10 : null);

export function yoneticiVerisi(simdi = new Date()) {
  const an = simdi.toISOString(), rfm = rfmHaritasi({ rol, simdi: an }), son = rfm.kareler.at(-1), destek = destekListesi({ simdi: an }), { isler } = bugunYapilacaklar(an);
  const grupSayisi = (id) => son?.sayi[rfm.gruplar.findIndex((g) => g.id === id)] ?? 0;
  const geriKazan = grupSayisi("kaybetme") + grupSayisi("risk"), bekleyenTeklif = isler.find((i) => i.id === "teklif").sayi;
  const donemler = {}, adaylar = {};
  for (const gun of kural.SURELER) {
    const r = panelRakamlari({ rol, donem: String(gun), simdi });
    const biten = destek.kayitlar.filter((t) => simdi - Date.parse(t.acilis) <= gun * GUN && (t.yanit || t.yanitHedefi.asti));
    const yanitOrani = yuzde(biten.filter((t) => !t.yanitHedefi.asti).length, biten.length);
    adaylar[gun] = kural.hedefAdaylari({ gun, deger: r.deger, onceki: r.onceki, geriKazan, yanitOrani, bekleyenTeklif });
    donemler[`Son ${gun} gün`] = {
      ...Object.fromEntries(Object.entries(RAKAM).map(([id, [ad, birim]]) => [ad, { simdi: yaz(r.deger[id], birim), "önceki dönem": r.onceki ? yaz(r.onceki[id], birim) : "kayıt yok", ...(r.onceki ? { değişim: degisim(r.deger[id], r.onceki[id], birim) } : {}) }])),
      "Zamanında ilk yanıt": yaz(yanitOrani, "yuzde"),
      "Ürünler (adet, net satış)": r.grafik.urunler.map((u) => `${u.ad}: ${yaz(u.adet, "adet")} adet, ${yaz(u.ciro, "tl")}`),
      "Kumaş renkleri (adet)": r.grafik.renkler.map((x) => `${x.id}: ${x.adet}`), "Şehirler (kargo siparişi)": r.grafik.sehirler.map((s) => `${s.ad}: ${s.n}`), "Destek konuları": r.grafik.konular.map((k) => `${k.ad}: ${k.n}`)
    };
  }
  const veri = {
    tarih: new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeZone: "Europe/Istanbul" }).format(simdi), donemler,
    "Bugün bekleyen işler": isler.map((i) => `${IS[i.id]}: ${i.sayi}${i.acil ? `, ${i.acil} tanesi acil` : ""}${i.enEski ? `, en eskisi ${Math.floor((simdi - Date.parse(i.enEski)) / GUN)} gün önce` : ""}`),
    "Müşteri grupları": rfm.gruplar.map((g, i) => `${g.ad}: ${son?.sayi[i] ?? 0} kişi. ${g.kim} Öneri: ${g.oneri}`),
    "İlk siparişten sonra geri gelen müşteri oranı": geriDonus({ rol, simdi: an }).ortalama.slice(1, 7).map((o, i) => (o?.payda ? `${i + 1}. ay ${yaz(yuzde(o.pay, o.payda), "yuzde")}` : null)).filter(Boolean),
    "Toplu mesaja izin veren müşteri": ["eposta", "sms", "whatsapp"].map((kanal) => `${{ eposta: "E-posta", sms: "SMS", whatsapp: "WhatsApp" }[kanal]}: ${hedefSayisi({ sorgu: new URLSearchParams({ kanal, hedef: "hepsi" }), simdi: an })?.izinli ?? 0} kişi`),
    Kampanyalar: kampanyaListesi({ rol, simdi: an }).kayitlar.map((k) => `${k.ad} (${k.kanal}): ${k.ulasan} kişiye ulaştı, ${k.donen} kişi sipariş verdi${k.oran === null || k.oran === undefined ? "" : `, dönüşüm ${yaz(k.oran, "yuzde")}`}${k.az ? ", kişi sayısı az" : ""}`)
  };
  return { veri, adaylar };
}

/* --- Soru ------------------------------------------------------------------ */
const SAATLIK = 40, sorulan = new Map(); // kişi → son bir saatteki soru zamanları
const oku = (d, boy) => (typeof d === "string" ? kisiselGizle(d.replace(/\s+/g, " ").trim().slice(0, boy)) : "");

export async function asistanaSor(govde, { kim }, { geminiyeSor, Hata }) {
  const soru = oku(govde?.soru, kural.EN_COK_SORU);
  if (soru.length < 3) return { durum: 422, veri: { kod: "eksik", mesaj: "Sorunu yaz." } };
  const { veri, adaylar } = yoneticiVerisi();
  if (!geminiyeSor) return { durum: 200, veri: kural.hazirYanit(soru, adaylar) };
  const simdi = Date.now(), zamanlar = (sorulan.get(kim) ?? []).filter((t) => simdi - t < 3600000);
  if (zamanlar.length >= SAATLIK) return { durum: 429, veri: { kod: "sinir", mesaj: "Bir saatte çok soru soruldu. Biraz sonra yeniden dene." } };
  sorulan.set(kim, [...zamanlar, simdi]);
  const gecmis = (Array.isArray(govde?.gecmis) ? govde.gecmis : []).slice(-6).map((g) => `${g?.kim === "asistan" ? "Asistan" : "Yönetici"}: ${oku(g?.metin, 700)}`);
  const hedefler = Object.fromEntries(kural.SURELER.map((g) => [`sure ${g}`, adaylar[g].map((a) => ({ id: a.id, ad: a.ad, simdi: yaz(a.simdi, a.birim), hedef: yaz(a.hedef, a.birim), kural: a.kural }))]));
  const kaynak = JSON.stringify({ veri, hedefler });
  const metin = `CRM RAKAMLARI VE HEDEF ADAYLARI:\n${kaynak}\n\n${gecmis.length ? `Önceki konuşma:\n${gecmis.join("\n")}\n\n` : ""}Yöneticinin sorusu: ${JSON.stringify(soru)}`;
  try {
    return { durum: 200, veri: await geminiyeSor({ sistem: kural.TALIMAT, sema: kural.SEMA, metin, dusunme: "medium", sure: 14000, hizli: true, gecerli: (s) => kural.yanitDenetle(s, { adaylar, kaynak, soru }) }) };
  } catch (e) {
    if (!(e instanceof Hata)) throw e;
    return { durum: 200, veri: kural.hazirYanit(soru, adaylar) };
  }
}
