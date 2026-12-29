// Mesajlar ve Destek ekranının verisi: talep listesi, tek talep, yeni talep, durum geçişi, sorumlu ve öncelik, mesajın durumu.
// Hedefin aşılıp aşılmadığı hiçbir yere yazılmaz, her okumada zamanlardan hesaplanır.
import { vt, birlikte } from "../../iletisim.mjs";
import { donemBul, sinirlar, hesapla } from "../kurallar/kpi.mjs";
import { donemToplami } from "./rakamlar.mjs";
import { kayitNo } from "../kurallar/musteri.mjs";
import { OFIS, simdikiAsama } from "../kurallar/siparis.mjs";
import { HEDEF, DURUMLAR, GECERLI_GECIS, simdikiDurum, hedefDurumu, oncelikMi, talepDenetle, cozumDenetle } from "../kurallar/destek.mjs";
import { birKez } from "./bir-kez.mjs";

const ALANLAR = `SELECT d.id no, d.musteri_id musteri, m.ad, d.siparis_id siparis, d.mesaj_id mesajNo, d.konu, d.oncelik, ${simdikiDurum("d.")} durum, d.sorumlu_id sorumluNo, u.ad sorumlu, d.acilis,
  iif(d.ilk_yanit <= :simdi, d.ilk_yanit, NULL) yanit, iif(d.cozum <= :simdi, d.cozum, NULL) cozum, d.sentetik ornek`;
const KAYNAK = "FROM destek_talepleri d JOIN musteriler m ON m.id = d.musteri_id LEFT JOIN kullanicilar u ON u.id = d.sorumlu_id";
const liste = vt.prepare(`${ALANLAR} ${KAYNAK} WHERE d.acilis <= :simdi ORDER BY d.acilis DESC, d.id DESC`);
const biri = vt.prepare(`${ALANLAR}, iif(d.cozum <= :simdi, d.cozum_notu, NULL) cozumNotu, x.mesaj ${KAYNAK} LEFT JOIN mesajlar x ON x.id = d.mesaj_id WHERE d.id = :no AND d.acilis <= :simdi`);
const gecisleri = vt.prepare("SELECT g.durum, g.eski_oncelik eski, g.oncelik, g.zaman, u.ad kim FROM destek_gecisleri g LEFT JOIN kullanicilar u ON u.id = g.kullanici_id WHERE g.talep_id = ? ORDER BY g.id");
const calisanlar = vt.prepare(`SELECT id no, ad FROM kullanicilar WHERE aktif = 1 AND rol IN (${OFIS.map((r) => `'${r}'`).join(", ")}) ORDER BY ad`);
const kisiler = vt.prepare("SELECT id no, ad FROM musteriler WHERE durum = 'aktif' AND olusturma <= :simdi ORDER BY ad");
const siparisleri = vt.prepare(`SELECT s.id no, s.siparis_zamani zaman, s.teslimat, ${simdikiAsama("s.")} asama FROM siparisler s WHERE s.musteri_id = :musteri AND s.siparis_zamani <= :simdi ORDER BY s.siparis_zamani DESC LIMIT 20`);

const hedefli = ({ ornek, ...t }, simdi) => ({ ...t, ornek: ornek === 1, yanitHedefi: hedefDurumu("yanit", t, simdi), cozumHedefi: hedefDurumu("cozum", t, simdi) });

// Ortalama çözüm, panelin hesabından gelir; iki ekranda aynı dönem aynı sayıyı verir.
const donemOzeti = (id, simdi) => { const d = donemBul(id, new Date(simdi)); return { bas: sinirlar(d)[0], cozum: hesapla(donemToplami(d)).cozum }; };
export const destekListesi = ({ simdi = new Date().toISOString() } = {}) => ({
  simdi, hedefler: HEDEF, donemler: Object.fromEntries(["30", "90", "yil"].map((id) => [id, donemOzeti(id, simdi)])), kayitlar: liste.all({ simdi }).map((t) => hedefli(t, simdi))
});
export const acikTalepler = (simdi) => liste.all({ simdi }).filter((t) => ["acik", "islemde"].includes(t.durum)).map((t) => hedefli(t, simdi));
export function destekAyrintisi({ sorgu, simdi = new Date().toISOString() }) {
  const t = biri.get({ no: kayitNo(sorgu.get("no")), simdi });
  if (!t) return null;
  const izler = gecisleri.all(t.no);
  return { ...hedefli(t, simdi), simdi, hedef: HEDEF[t.oncelik], gecilir: GECERLI_GECIS[t.durum], gecisler: izler.filter((g) => !g.oncelik), oncelikler: izler.filter((g) => g.oncelik), calisanlar: calisanlar.all() };
}
export const destekSecenekleri = ({ kim, simdi = new Date().toISOString() }) => ({ kisiler: kisiler.all({ simdi }), calisanlar: calisanlar.all(), ben: kim, hedefler: HEDEF });
export const musteriSiparisleri = ({ sorgu, simdi = new Date().toISOString() }) => ({ siparisler: siparisleri.all({ musteri: kayitNo(sorgu.get("musteri")), simdi }) });

/* --- Yazma: { durum, veri } döner --- */
const musteriBul = vt.prepare("SELECT id, durum, sentetik FROM musteriler WHERE id = ?");
const mesajBul = vt.prepare("SELECT id, musteri_id musteri, durum FROM mesajlar WHERE id = :no AND olusturma <= :simdi");
const mesajTalebi = vt.prepare("SELECT id FROM destek_talepleri WHERE mesaj_id = ?");
const mesajYaz = vt.prepare("UPDATE mesajlar SET durum = ? WHERE id = ?");
const ekle = vt.prepare("INSERT INTO destek_talepleri (musteri_id, siparis_id, mesaj_id, konu, oncelik, sorumlu_id, acilis, sentetik) VALUES (:musteri, :siparis, :mesaj, :konu, :oncelik, :sorumlu, :an, :sentetik)");
const gecisYaz = vt.prepare("INSERT INTO destek_gecisleri (talep_id, durum, kullanici_id, zaman) VALUES (:no, :durum, :kim, :an)");
const oncelikIzi = vt.prepare("INSERT INTO destek_gecisleri (talep_id, durum, eski_oncelik, oncelik, kullanici_id, zaman) VALUES (:no, :durum, :eski, :yeni, :kim, :an)");
const durumYaz = vt.prepare("UPDATE destek_talepleri SET durum = :durum, ilk_yanit = :yanit, cozum = :cozum, cozum_notu = :not, sorumlu_id = :sorumlu WHERE id = :no");
const atamaYaz = vt.prepare("UPDATE destek_talepleri SET sorumlu_id = :sorumlu, oncelik = :oncelik WHERE id = :no");

const ret = (durum, mesaj, alanlar) => ({ durum, veri: { mesaj, ...(alanlar ? { alanlar } : {}) } });
const YOK = ret(404, "Bu talep bulunamadı. Listeyi yenileyip yeniden dene.");
const DEGISTI = ret(409, "Bu talep sen bakarken değişti. Son hâli açıldı, bir kez daha bak.");
const calisanMi = (no) => calisanlar.all().some((c) => c.no === no);

export const talepAc = birKez((govde, { kim = null } = {}) => birlikte(() => {
  const an = new Date().toISOString(), { v, h } = talepDenetle(govde);
  const mesaj = govde?.mesaj == null ? null : mesajBul.get({ no: kayitNo(govde.mesaj), simdi: an });
  if (govde?.mesaj != null && !mesaj) return ret(404, "Bu mesaj bulunamadı.");
  const eski = mesaj && mesajTalebi.get(mesaj.id);
  if (eski) return ret(409, `Bu mesaj için talep zaten açık: D-${eski.id}.`);
  const m = musteriBul.get(mesaj?.musteri ?? kayitNo(govde?.musteri));
  if (!m) h.musteri = "Müşteriyi listeden seç.";
  else if (m.durum === "arsiv" && !mesaj) h.musteri = "Bu müşteri arşivde. Önce Müşteriler ekranından geri al.";
  const siparis = govde?.siparis ? kayitNo(govde.siparis) : null;
  if (govde?.siparis && (!m || !siparisleri.all({ musteri: m.id, simdi: an }).some((s) => s.no === siparis))) h.siparis = "Bu müşterinin siparişlerinden birini seç.";
  if (!calisanMi(govde?.sorumlu)) h.sorumlu = "Sorumluyu seç.";
  if (Object.keys(h).length) return ret(422, "Bazı alanları düzeltmen gerekiyor.", h);
  // Örnek müşterinin talebi de örnektir; örnek veri yenilenince birlikte silinir.
  const no = Number(ekle.run({ musteri: m.id, siparis, mesaj: mesaj?.id ?? null, konu: v.konu, oncelik: v.oncelik, sorumlu: govde.sorumlu, an, sentetik: m.sentetik }).lastInsertRowid);
  gecisYaz.run({ no, durum: "acik", kim, an });
  if (mesaj?.durum === "yeni") mesajYaz.run("okundu", mesaj.id);
  return { durum: 201, veri: { no } };
}));

// govde.durum ekranda görünen, govde.yeni istenen durumdur; başkası ilerlettiyse işlem yapılmaz.
export const talepIlerlet = (govde, { kim = null } = {}) => birlikte(() => {
  const an = new Date().toISOString(), t = biri.get({ no: kayitNo(govde?.no), simdi: an });
  if (!t) return YOK;
  if (govde.durum !== t.durum) return DEGISTI;
  if (!DURUMLAR.includes(govde.yeni) || !GECERLI_GECIS[t.durum].includes(govde.yeni)) return ret(409, "Talep bu duruma geçemez. Sıra: açık, işlemde, çözüldü, kapandı.");
  const y = { no: t.no, durum: govde.yeni, yanit: t.yanit ?? an, cozum: t.cozum, not: t.cozumNotu, sorumlu: t.sorumluNo ?? kim };
  if (govde.yeni === "cozuldu") {
    const { not, hata } = cozumDenetle(govde.cozum);
    if (hata) return ret(422, "Çözümü yaz.", { cozum: hata });
    Object.assign(y, { cozum: an, not });
  } else if (govde.yeni === "islemde") Object.assign(y, { cozum: null, not: null });
  durumYaz.run(y);
  gecisYaz.run({ no: t.no, durum: govde.yeni, kim, an });
  return { durum: 200, veri: { no: t.no, durum: govde.yeni } };
});

export const talepAta = (govde, { kim = null } = {}) => birlikte(() => {
  const an = new Date().toISOString(), t = biri.get({ no: kayitNo(govde?.no), simdi: an });
  if (!t) return YOK;
  if (t.cozum) return ret(409, "Çözülen talebin sorumlusu ve önceliği değişmez.");
  if (govde.eskiSorumlu !== t.sorumluNo || govde.eskiOncelik !== t.oncelik) return DEGISTI;
  if (!oncelikMi(govde.oncelik)) return ret(422, "Önceliği seç.");
  if (govde.sorumlu !== t.sorumluNo && !calisanMi(govde.sorumlu)) return ret(422, "Sorumluyu listeden seç.");
  atamaYaz.run({ no: t.no, sorumlu: govde.sorumlu, oncelik: govde.oncelik });
  if (govde.oncelik !== t.oncelik) oncelikIzi.run({ no: t.no, durum: t.durum, eski: t.oncelik, yeni: govde.oncelik, kim, an });
  return { durum: 200, veri: { no: t.no } };
});

const MESAJ_SIRASI = ["yeni", "okundu", "yanitlandi"];
export const mesajIsaretle = (govde) => birlikte(() => {
  const m = mesajBul.get({ no: kayitNo(govde?.no), simdi: new Date().toISOString() });
  if (!m) return ret(404, "Bu mesaj bulunamadı.");
  if (!MESAJ_SIRASI.includes(govde.yeni) || MESAJ_SIRASI.indexOf(govde.yeni) <= MESAJ_SIRASI.indexOf(m.durum)) return ret(409, "Bu mesaj zaten işaretlenmiş.");
  mesajYaz.run(govde.yeni, m.id);
  return { durum: 200, veri: { no: m.id, durum: govde.yeni } };
});
