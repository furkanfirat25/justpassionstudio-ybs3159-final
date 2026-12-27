import { kayitListesi } from "./liste.js";

const DURUMLAR = { yeni: "Yeni", teklif_verildi: "Teklif verildi", onaylandi: "Onaylandı", iptal: "İptal" };

export const ciz = async ({ api }) => [kayitListesi({
  baslik: "Siteden gelen teklif talepleri",
  veri: await api("teklifler"),
  durumlar: DURUMLAR,
  bos: { baslik: "Henüz teklif talebi yok", metin: "Sitedeki teklif formundan gelen talepler burada listelenir. Deneme için sitede bir teklif gönder, sonra bu sayfayı yenile." }
})];
