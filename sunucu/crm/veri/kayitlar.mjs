// Sitenin yazdığı teklif ve mesajları listeler; hiçbirini değiştirmez. Tek teklif teklifler.mjs, mesaj işareti destek.mjs içindedir.
// E-posta ve telefon bilerek seçilmez: teklifleri atolye rolü de görür ve bu bilgiler ona hiç gönderilmez.
import { vt } from "../../iletisim.mjs";
import { BEDENLER } from "../../teklif.mjs";
import { OFIS } from "../kurallar/siparis.mjs";
import { NO_BASI } from "../kurallar/teklif.mjs";

const EN_COK = 2000; // en yeni kayıtlar; toplam ayrıca bildirilir

// Saati gelmemiş örnek kayıt panelde sayılmadığı gibi listede de görünmez.
function liste(tablo, harf, ek) {
  const satirlar = vt.prepare(`SELECT t.id, t.ad, t.olusturma, t.durum, t.sentetik, t.musteri_id musteri, ${ek} FROM ${tablo} t WHERE t.olusturma <= :simdi ORDER BY t.olusturma DESC, t.id DESC LIMIT ${EN_COK}`);
  const toplam = vt.prepare(`SELECT count(*) AS sayi FROM ${tablo} WHERE olusturma <= :simdi`);
  return ({ rol, simdi = new Date().toISOString() }) => ({
    toplam: toplam.get({ simdi }).sayi,
    kayitlar: satirlar.all({ simdi }).map(({ id, sentetik, musteri, ...k }) => ({ no: `${harf}-${NO_BASI + id}`, ...k, ...(OFIS.includes(rol) ? { musteri } : {}), ornek: sentetik === 1 }))
  });
}

const teklifler = liste("teklifler", "T", `t.kalip, t.renk, t.baski, t.teslim, t.tasarim_id tasarim, (SELECT group_concat(b.beden || ' ' || b.adet) FROM teklif_bedenleri b WHERE b.teklif_id = t.id) bedenler,
  (SELECT sum(b.adet) FROM teklif_bedenleri b WHERE b.teklif_id = t.id) adet, (SELECT s.id FROM siparisler s WHERE s.teklif_id = t.id AND s.siparis_zamani <= :simdi) siparis`);
const tasarimi = vt.prepare("SELECT id no, ad, dosya_adi dosya, en px, boy, ornek FROM tasarimlar WHERE id = ?");
// "L 12,S 6" metnini küçükten büyüğe dizer: "S 6, L 12"
const bedenSirasi = (x) => BEDENLER.indexOf(x.split(" ")[0]);
const sirali = (metin) => (metin ?? "").split(",").sort((a, b) => bedenSirasi(a) - bedenSirasi(b)).join(", ");
export const teklifListesi = (d) => { const l = teklifler(d); for (const k of l.kayitlar) { k.tasarim &&= tasarimi.get(k.tasarim); k.bedenler = sirali(k.bedenler); } return l; };
export const mesajListesi = liste("mesajlar", "M", "t.konu, t.mesaj");
