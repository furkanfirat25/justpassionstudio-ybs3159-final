import { el, rozet, sayi } from "../ortak.js";
import { kayitListesi, kisiAdi } from "./liste.js";
import { KALIP, BASKI, kumasAdi, boya, gunAy, gunSaat } from "./profil-olaylari.js";

const DURUMLAR = { yeni: "Yeni", teklif_verildi: "Teklif verildi", onaylandi: "Onaylandı", iptal: "İptal" };

export const ciz = async ({ api }) => [kayitListesi({
  baslik: "Teklif talepleri",
  veri: await api("teklifler"),
  durumlar: DURUMLAR,
  ipucu: "Ad, ürün ya da teklif no",
  aranan: (k) => `${k.no} ${k.ad} ${KALIP[k.kalip] ?? ""}`,
  sutunlar: [
    { ad: "Teklif", yer: "no", deger: (k) => k.no },
    { ad: "Kim istiyor", yer: "kim", deger: kisiAdi },
    { ad: "Ne istiyor", yer: "ne", deger: (k) => el("span", { class: "kayitlar__urun" }, el("b", {}, KALIP[k.kalip] ?? "Ürün seçilmedi"), el("small", {}, boya(el("i", { class: "sip-kumas", "aria-hidden": "true" }), k.renk), `${kumasAdi(k.renk)}, ${BASKI[k.baski]}`)) },
    { ad: "Adet", yer: "adet", deger: (k) => `${sayi(k.adet ?? 0)} adet` },
    { ad: "İstediği gün", yer: "gun", deger: (k) => (k.teslim ? gunAy(k.teslim) : "Belirtmedi") },
    { ad: "Geldi", yer: "zaman", deger: (k) => el("time", { datetime: k.olusturma }, gunSaat(k.olusturma)) },
    { ad: "Durum", yer: "durum", deger: (k) => (k.siparis ? el("a", { href: `#/siparisler/${k.siparis}` }, `Sipariş ${k.siparis}`) : rozet(DURUMLAR[k.durum] ?? k.durum, k.durum === "yeni")) }
  ],
  bos: { baslik: "Henüz teklif talebi yok", metin: "Sitedeki teklif formundan gelen talepler burada listelenir. Deneme için sitede bir teklif gönder, sonra bu sayfayı yenile." }
})];
