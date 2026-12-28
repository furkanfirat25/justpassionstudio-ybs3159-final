import { el, bolum, bosDurum, rozet } from "../ortak.js";
import { kayitListesi, kisiAdi } from "./liste.js";
import { gunSaat } from "./profil-olaylari.js";

const KONULAR = { siparis: "Sipariş", toplu: "Toplu sipariş", baski: "Baskı", diger: "Diğer" };
const DURUMLAR = { yeni: "Yeni", okundu: "Okundu", yanitlandi: "Yanıtlandı" };

export const ciz = async ({ api }) => [
  kayitListesi({
    baslik: "Siteden gelen mesajlar",
    veri: await api("mesajlar"),
    durumlar: DURUMLAR,
    ipucu: "Ad, mesaj ya da kayıt no",
    aranan: (k) => `${k.no} ${k.ad} ${k.mesaj}`,
    sutunlar: [
      { ad: "Mesaj", yer: "no", deger: (k) => k.no },
      { ad: "Kimden", yer: "kim", deger: kisiAdi },
      { ad: "Ne yazdı", yer: "ne", deger: (k) => el("span", { class: "kayitlar__mesaj" }, k.mesaj) },
      { ad: "Konu", yer: "gun", deger: (k) => KONULAR[k.konu] },
      { ad: "Geldi", yer: "zaman", deger: (k) => el("time", { datetime: k.olusturma }, gunSaat(k.olusturma)) },
      { ad: "Durum", yer: "durum", deger: (k) => rozet(DURUMLAR[k.durum] ?? k.durum, k.durum === "yeni") }
    ],
    bos: { baslik: "Henüz mesaj yok", metin: "Sitedeki iletişim formundan gelen mesajlar burada listelenir. Deneme için sitede bir mesaj gönder, sonra bu sayfayı yenile." }
  }),
  bolum("Destek talepleri", bosDurum({ metin: "Her sorunun sorumlusu, önceliği ve çözüm hedefi sıradaki adımda burada izlenecek. Açık talebi olan kişiler şimdiden Müşteriler ekranında.", eylemler: [el("a", { class: "dugme dugme--cizgi", href: "#/musteriler/acik-talep" }, "Açık talebi olanları gör")] }))
];
