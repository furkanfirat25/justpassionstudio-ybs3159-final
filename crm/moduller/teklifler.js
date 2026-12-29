// Teklifler ekranı: siteden gelen talepler. Satıra basınca ayrıntısı açılır; durum orada değişir, teklif orada siparişe çevrilir.
import { el, rozet, sayi } from "../ortak.js";
import { giysi } from "./giysi.js";
import { kayitListesi, kisiAdi } from "./liste.js";
import { KALIP, BASKI, kumasAdi, boya, gunAy, gunSaat } from "./profil-olaylari.js";
import { teklifDetayi, DURUM } from "./teklif-detayi.js";

export const kayitPenceresi = true; // #/teklifler/1005, T-1005 numaralı teklifi yan pencerede açar

const etiket = (metin) => el("span", { class: "kayitlar__etiket" }, metin); // sütun başlığı olmayan telefonda görünür

export async function ciz({ api, kayit }) {
  const numara = (k) => Number(k.no.slice(2));
  const yenile = async () => { try { liste.yenile(await api("teklifler")); } catch { /* pencere sonucu zaten yazar; liste bir sonraki açılışta yenilenir */ } };
  const odakla = (no) => { if (!document.querySelector("dialog[open]")) (liste.querySelector(`[data-no="${no}"]`) ?? liste.querySelector(".sip-sekmeler [aria-pressed='true']"))?.focus({ preventScroll: true }); };
  const ac = (no) => teklifDetayi({ api, no, degisti: yenile, kapandi: () => odakla(no) });
  const liste = kayitListesi({
    baslik: "Teklif talepleri",
    veri: await api("teklifler"),
    durumlar: DURUM,
    satirAc: (k) => ac(numara(k)),
    ipucu: "Ad, ürün ya da teklif no",
    aranan: (k) => `${k.no} ${k.ad} ${KALIP[k.kalip] ?? ""}`,
    sutunlar: [
      { ad: "Teklif", yer: "no", deger: (k) => el("button", { type: "button", "data-no": numara(k), "aria-label": `Teklif ${k.no}, ${k.ad}`, onclick: () => ac(numara(k)) }, k.no) },
      { ad: "Kim istiyor", yer: "kim", deger: kisiAdi },
      { ad: "Ne istiyor", yer: "ne", deger: (k) => el("span", { class: "kayitlar__urun" }, el("b", {}, KALIP[k.kalip] ?? "Ürün seçilmedi"), el("small", {}, boya(el("i", { class: "sip-kumas", "aria-hidden": "true" }), k.renk), `${kumasAdi(k.renk)}, ${BASKI[k.baski]}`)) },
      { ad: "Tasarım", yer: "tasarim", deger: (k) => (k.tasarim && KALIP[k.kalip] ? el("span", { class: "kayitlar__giysi" }, giysi({ kalip: k.kalip, renk: k.renk, tasarim: k.tasarim, tembel: true, ad: k.tasarim.ad })) : "Tasarım yok") },
      { ad: "Adet", yer: "adet", deger: (k) => [`${sayi(k.adet ?? 0)} adet`, el("small", {}, k.bedenler.replace(/ (?=\d)/g, "\u00a0"))] },
      { ad: "İstediği gün", yer: "gun", deger: (k) => [etiket("İstediği gün: "), k.teslim ? gunAy(k.teslim) : "Belirtmedi"] },
      { ad: "Geldi", yer: "zaman", deger: (k) => [etiket("Geldi: "), el("time", { datetime: k.olusturma }, gunSaat(k.olusturma))] },
      { ad: "Durum", yer: "durum", deger: (k) => (k.siparis ? el("a", { href: `#/siparisler/${k.siparis}` }, `Sipariş ${k.siparis}`) : rozet(DURUM[k.durum] ?? k.durum, k.durum === "yeni")) }
    ],
    bos: { baslik: "Henüz teklif talebi yok", metin: "Sitedeki teklif formundan gelen talepler burada listelenir. Deneme için sitede bir teklif gönder, sonra bu sayfayı yenile." }
  });
  // Başka ekrandan gelirken sayfa geçişle birkaç kare sonra yerleşir.
  const yerlesince = (kare = 0) => requestAnimationFrame(() => { if (liste.isConnected) ac(Number(kayit)); else if (kare < 120) yerlesince(kare + 1); });
  if (/^\d+$/.test(kayit ?? "")) yerlesince();
  return [liste];
}
