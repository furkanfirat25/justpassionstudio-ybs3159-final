// Sitenin yazdığı teklif ve mesajları okur; hiçbirini değiştirmez.
// E-posta ve telefon bilerek seçilmez: teklifleri atolye rolü de görür ve bu bilgiler ona hiç gönderilmez.
import { vt } from "../../iletisim.mjs";

const EN_COK = 500; // en yeni kayıtlar; toplam ayrıca bildirilir

function liste(tablo, harf) {
  const satirlar = vt.prepare(`SELECT id, ad, olusturma, durum, sentetik FROM ${tablo} ORDER BY olusturma DESC, id DESC LIMIT ${EN_COK}`);
  const toplam = vt.prepare(`SELECT count(*) AS sayi FROM ${tablo}`);
  return () => ({
    toplam: toplam.get().sayi,
    kayitlar: satirlar.all().map(({ id, sentetik, ...k }) => ({ no: `${harf}-${1000 + id}`, ...k, ornek: sentetik === 1 }))
  });
}

export const teklifListesi = liste("teklifler", "T");
export const mesajListesi = liste("mesajlar", "M");
