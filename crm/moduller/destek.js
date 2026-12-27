import { bolum, bosDurum } from "../ortak.js";
import { kayitListesi } from "./liste.js";

const DURUMLAR = { yeni: "Yeni", okundu: "Okundu", yanitlandi: "Yanıtlandı" };

export const ciz = async ({ api }) => [
  kayitListesi({
    baslik: "Siteden gelen mesajlar",
    veri: await api("mesajlar"),
    durumlar: DURUMLAR,
    bos: { baslik: "Henüz mesaj yok", metin: "Sitedeki iletişim formundan gelen mesajlar burada listelenir. Deneme için sitede bir mesaj gönder, sonra bu sayfayı yenile." }
  }),
  bolum("Destek talepleri", bosDurum({ metin: "Sorunlar, sorumlusu ve durumuyla burada izlenecek. Bu bölüm henüz yapılmadı; şimdilik mesajları listeden izleyebilirsin." }))
];
