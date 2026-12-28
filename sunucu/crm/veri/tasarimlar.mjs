// Müşterinin tasarımları: dosyanın kendisi, siparişteki yeri ve müşteri onayı. Hangi siparişe ne basılacağı buradan okunur.
import { vt, birlikte } from "../../iletisim.mjs";
import { gorselCoz, tasarimYaz } from "../../gorsel.mjs";
import { birKez } from "./bir-kez.mjs";
import { kayitNo } from "../kurallar/musteri.mjs";
import { simdikiAsama, tekSatir } from "../kurallar/siparis.mjs";
import { tasarimDegisir, yerDenetle, YUZLER } from "../kurallar/tasarim.mjs";

const BILGI = "t.id no, t.ad, t.dosya_adi dosya, t.en px, t.boy, t.ornek";
const dosyasi = vt.prepare("SELECT dosya_adi dosya, tur, icerik FROM tasarimlar WHERE id = ? AND icerik IS NOT NULL");
const siparisin = vt.prepare(`SELECT y.yuz, y.yer, y.en, y.ust, y.onay_zamani onay, y.guncelleme surum, ${BILGI} FROM siparis_tasarimlari y JOIN tasarimlar t ON t.id = y.tasarim_id WHERE y.siparis_id = ? ORDER BY y.yuz DESC`);
const musterinin = vt.prepare(`SELECT ${BILGI}, t.olusturma zaman FROM tasarimlar t WHERE t.musteri_id = :musteri AND t.olusturma <= :simdi`);
const sonKullanim = vt.prepare(`SELECT y.siparis_id siparis, y.yuz, y.yer, y.en, y.ust, s.siparis_zamani zaman, (s.asama NOT IN ('iptal', 'iade')) gecerli,
  (SELECT u.kalip || '|' || k.renk FROM siparis_kalemleri k JOIN urunler u ON u.id = k.urun_id WHERE k.siparis_id = s.id ORDER BY k.id LIMIT 1) urun
  FROM siparis_tasarimlari y JOIN siparisler s ON s.id = y.siparis_id WHERE y.tasarim_id = :no AND s.siparis_zamani <= :simdi ORDER BY gecerli DESC, s.siparis_zamani DESC, s.id DESC LIMIT 1`);
const teklifi = vt.prepare("SELECT id teklif, kalip || '|' || renk urun, olusturma zaman FROM teklifler WHERE tasarim_id = ? ORDER BY id DESC LIMIT 1");

export function tasarimDosyasi({ sorgu }) {
  const d = dosyasi.get(kayitNo(sorgu.get("no")));
  return d ? { ...d, icerik: Buffer.from(d.icerik) } : null;
}
export const siparisTasarimlari = (siparis) => siparisin.all(siparis);

// Her tasarım bir kez, en son basıldığı ürünle. Henüz siparişe girmemişse geldiği teklifin ürünüyle; o da yoksa ürünsüz.
export const musteriTasarimlari = (musteri, simdi) => musterinin.all({ musteri, simdi }).map((t) => {
  const { urun, ...son } = sonKullanim.get({ no: t.no, simdi }) ?? teklifi.get(t.no) ?? {}, [kalip, renk] = urun?.split("|") ?? [];
  return { ...t, ...son, ...(kalip ? { kalip, renk } : {}) };
}).sort((a, b) => b.zaman.localeCompare(a.zaman) || b.no - a.no);

/* --- Yazma: { durum, veri } döner --- */
const biri = vt.prepare(`SELECT s.id no, s.musteri_id musteri, ${simdikiAsama("s.")} asama FROM siparisler s WHERE s.id = :no AND s.siparis_zamani <= :simdi`);
const kaliplari = vt.prepare("SELECT DISTINCT u.kalip FROM siparis_kalemleri k JOIN urunler u ON u.id = k.urun_id WHERE k.siparis_id = ?");
const tasarimi = vt.prepare("SELECT id, ad FROM tasarimlar WHERE id = ? AND musteri_id = ?");
const yerYaz = vt.prepare(`INSERT INTO siparis_tasarimlari (siparis_id, yuz, tasarim_id, yer, en, ust, guncelleme) VALUES (:siparis, :yuz, :tasarim, :yer, :en, :ust, :an)
  ON CONFLICT (siparis_id, yuz) DO UPDATE SET tasarim_id = :tasarim, yer = :yer, en = :en, ust = :ust, onay_zamani = NULL, guncelleme = :an`);
const surumYaz = vt.prepare("UPDATE siparis_tasarimlari SET guncelleme = ? WHERE siparis_id = ? AND yuz = ?");
const adYaz = vt.prepare("UPDATE tasarimlar SET ad = ? WHERE id = ?");
const sil = vt.prepare("DELETE FROM siparis_tasarimlari WHERE siparis_id = ? AND yuz = ?");
const onayYaz = vt.prepare("UPDATE siparis_tasarimlari SET onay_zamani = :onay, guncelleme = :an WHERE siparis_id = :siparis AND yuz = :yuz");

const ret = (durum, mesaj, alanlar) => ({ durum, veri: { mesaj, ...(alanlar ? { alanlar } : {}) } });

// govde.surum, ekranda görünen yerin son değiştiği andır; yüz boşsa null'dır. Başkası değiştirdiyse üstüne yazılmaz.
function isle(govde, is) {
  return birlikte(() => {
    const simdi = new Date().toISOString(), s = biri.get({ no: kayitNo(govde?.no), simdi });
    if (!s) return ret(404, "Bu sipariş bulunamadı. Listeyi yenileyip yeniden dene.");
    if (!YUZLER.includes(govde.yuz)) return ret(422, "Ön ya da arka yüzü seç.");
    if (!tasarimDegisir(s.asama)) return ret(409, "Biten siparişin tasarımı değişmez.");
    const eski = siparisin.all(s.no).find((t) => t.yuz === govde.yuz) ?? null;
    if ((govde.surum ?? null) !== (eski?.surum ?? null)) return ret(409, "Bu tasarım sen bakarken değişti. Son hâli açıldı, bir kez daha bak.");
    // Aynı milisaniyedeki iki değişiklik de ayrı sürüm sayılır.
    const an = eski && simdi <= eski.surum ? new Date(Date.parse(eski.surum) + 1).toISOString() : simdi;
    return is({ s, eski, an });
  });
}
const yerlestir = (govde, s, tasarim, an) => {
  const { v, h } = yerDenetle(govde, kaliplari.all(s.no).map((k) => k.kalip));
  if (Object.keys(h).length) return ret(422, Object.values(h)[0], h);
  yerYaz.run({ siparis: s.no, tasarim: tasarim(), ...v, an });
  return { durum: 201, veri: { no: s.no, yuz: v.yuz } };
};

export const tasarimYukle = birKez((govde) => {
  const g = gorselCoz(govde?.dosya);
  if (g.hata) return ret(422, g.hata, { dosya: g.hata });
  return isle(govde, ({ s, an }) => yerlestir(govde, s, () => tasarimYaz(g, { musteri: s.musteri, an }), an));
});

// Aynı tasarımın yerini değiştirir ya da müşterinin başka bir tasarımını bu yüze koyar.
export const tasarimYerlestir = (govde) => isle(govde, ({ s, eski, an }) => {
  const t = tasarimi.get(kayitNo(govde.tasarim), s.musteri);
  if (!t) return ret(404, "Bu tasarım bu müşterinin kayıtlarında yok.");
  const ad = govde.ad === undefined ? null : tekSatir(govde.ad);
  if (ad !== null && (ad.length < 1 || ad.length > 60)) return ret(422, "Tasarımın adını yaz.", { ad: "Tasarımın adını yaz, en çok 60 karakter." });
  const ayniYer = eski?.no === t.id && ["yer", "en", "ust"].every((a) => eski[a] === govde[a]);
  const y = ayniYer ? { durum: 201, veri: { no: s.no, yuz: eski.yuz } } : yerlestir(govde, s, () => t.id, an); // yalnızca adı değişen tasarımın onayı silinmez
  if (y.durum === 201 && ad && ad !== t.ad) { adYaz.run(ad, t.id); surumYaz.run(an, s.no, govde.yuz); }
  return y;
});

// Tasarım yalnızca bu siparişten çıkar; dosyası müşterinin kayıtlarında kalır.
export const tasarimKaldir = (govde) => isle(govde, ({ s, eski }) => {
  if (!eski) return ret(409, "Bu yüzde zaten tasarım yok.");
  sil.run(s.no, govde.yuz);
  return { durum: 200, veri: { no: s.no } };
});

export const tasarimOnayi = (govde) => isle(govde, ({ s, eski, an }) => {
  if (!eski) return ret(409, "Önce tasarımı ekle.");
  if (typeof govde.onay !== "boolean") return ret(422, "Onay bilgisi eksik.");
  onayYaz.run({ siparis: s.no, yuz: govde.yuz, onay: govde.onay ? an : null, an });
  return { durum: 200, veri: { no: s.no } };
});
