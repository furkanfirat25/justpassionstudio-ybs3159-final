// Görev ve Yetki ekranındaki Çalışanlar bölümü: hesap açma, düzenleme, şifre yenileme, kapatma. Şifre özeti hiçbir yanıtta bulunmaz.
import { vt, birlikte } from "../../iletisim.mjs";
import { ROLLER, EKRANLAR } from "../kurallar/yetki.mjs";
import { sifreOzeti, sifreDogru, denemeSil, EN_AZ_SIFRE } from "../kurallar/giris.mjs";
import { calisanDenetle, kendiEngeli, KAPALI_OZET } from "../kurallar/calisan.mjs";
import { kayitNo } from "../kurallar/musteri.mjs";
import { kullaniciEkle, kullaniciNo, sifreDegistir } from "./kullanicilar.mjs";

const liste = vt.prepare(`SELECT id no, ad, eposta, rol, aktif, olusturma FROM kullanicilar WHERE sifre_ozeti <> '${KAPALI_OZET}' ORDER BY aktif DESC, id`);
const biri = vt.prepare(`SELECT id no, ad, eposta, rol, aktif FROM kullanicilar WHERE id = ? AND sifre_ozeti <> '${KAPALI_OZET}'`);
const yaz = vt.prepare("UPDATE kullanicilar SET ad = :ad, eposta = :eposta, rol = :rol WHERE id = :no");
const durumYaz = vt.prepare("UPDATE kullanicilar SET aktif = ? WHERE id = ?");
const oturumlariKapat = vt.prepare("DELETE FROM oturumlar WHERE kullanici_id = ?");

const ozetler = vt.prepare(`SELECT sifre_ozeti ozet FROM kullanicilar WHERE id <> ? AND sifre_ozeti LIKE 'scrypt$%'`);
// Herkes kendi şifresiyle girer; başka hesapta kullanılan şifre ikinci kişiye verilmez. Kapalı hesaplar da sayılır, yeniden açılabilirler.
async function baskasinin(sifre, no) {
  for (const { ozet } of ozetler.all(no ?? 0)) if (await sifreDogru(sifre, ozet)) return true;
  return false;
}

const ret = (durum, mesaj, alanlar) => ({ durum, veri: { mesaj, ...(alanlar ? { alanlar } : {}) } });
const YOK = ret(404, "Bu çalışan bulunamadı. Listeyi yenileyip yeniden dene.");
// Şifre özeti alınırken geçen sürede yetkisi kalkmış olabilir; yazmadan hemen önce yeniden bakılır.
const halaYonetici = (kim) => { const k = biri.get(kim); return k?.aktif === 1 && k.rol === "yonetici"; };
const YETKISIZ = ret(403, "Bu değişikliği yapma yetkin yok.");

export const calisanListesi = ({ kim }) => ({
  ben: kim, enAzSifre: EN_AZ_SIFRE,
  roller: Object.entries(ROLLER).map(([id, r]) => ({ id, ad: r.ad, ilkId: r.ilk, ilk: EKRANLAR.find((e) => e.id === r.ilk).ad, ekranlar: EKRANLAR.filter((e) => e.roller.includes(id)).map((e) => e.ad) })),
  kayitlar: liste.all().map((k) => ({ ...k, aktif: k.aktif === 1 }))
});

// govde.no yoksa yeni hesap açılır.
export async function calisanKaydet(govde, { kim }) {
  if (!halaYonetici(kim)) return YETKISIZ; // şifre karşılaştırmasından önce
  const yeni = govde?.no == null, no = yeni ? null : kayitNo(govde.no);
  if (!yeni && !biri.get(no)) return YOK;
  const { v, h } = calisanDenetle(govde, yeni);
  if (Object.keys(h).length) return ret(422, "Bazı alanları düzeltmen gerekiyor.", h);
  if (v.sifre && await baskasinin(v.sifre, no)) return ret(422, "Bazı alanları düzeltmen gerekiyor.", { sifre: "Bu şifre başka bir hesapta kullanılıyor. Her çalışana ayrı şifre ver." });
  const ozet = v.sifre ? await sifreOzeti(v.sifre) : null;
  return birlikte(() => {
    if (!halaYonetici(kim)) return YETKISIZ;
    const sahibi = kullaniciNo(v.eposta);
    if (sahibi && sahibi !== no) return ret(422, "Bazı alanları düzeltmen gerekiyor.", { eposta: "Bu e-posta başka bir hesapta kayıtlı." });
    if (yeni) return { durum: 201, veri: { no: kullaniciEkle({ ad: v.ad, eposta: v.eposta, rol: v.rol, sifreOzeti: ozet }) } };
    const eski = biri.get(no), engel = kendiEngeli({ no, kim, rol: v.rol });
    if (engel) return ret(422, engel, { rol: engel });
    yaz.run({ no, ad: v.ad, eposta: v.eposta, rol: v.rol });
    if (ozet) { sifreDegistir(no, ozet); denemeSil(v.eposta); } // açık oturumlarını da kapatır
    else if (eski.rol !== v.rol) oturumlariKapat.run(no); // menüsü yeni role göre kurulsun
    return { durum: 200, veri: { no } };
  });
}

// Hesap silinmez, kapatılır: geçmiş siparişlerde ve taleplerde adı kalır. Kapanan hesabın açık oturumu o anda biter.
export const calisanDurumu = (govde, { kim }) => birlikte(() => {
  const no = kayitNo(govde?.no);
  if (!halaYonetici(kim)) return YETKISIZ;
  if (!biri.get(no)) return YOK;
  if (typeof govde.aktif !== "boolean") return ret(422, "Bu seçim tanınmadı.");
  const engel = kendiEngeli({ no, kim, aktif: govde.aktif });
  if (engel) return ret(422, engel);
  durumYaz.run(Number(govde.aktif), no);
  if (!govde.aktif) oturumlariKapat.run(no);
  return { durum: 200, veri: { no } };
});
