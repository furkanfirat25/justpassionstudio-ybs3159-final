// Kampanyalar ekranının verisi: liste, tek kampanya, yeni kampanya, gönderildi ve yanıt işaretleri.
// Dönüşüm hiçbir yere yazılmaz; her okumada siparişlerden hesaplanır. Böylece iptal edilen sipariş kendiliğinden düşer. Sistem gerçek mesaj göndermez.
import { vt, birlikte } from "../../iletisim.mjs";
import { gunu } from "../kurallar/kpi.mjs";
import { kayitNo, tutarGorur } from "../kurallar/musteri.mjs";
import * as kural from "../kurallar/kampanya.mjs";
import { birKez } from "./bir-kez.mjs";
import { gruptakiler } from "./rfm.mjs";

const GECERLI = kural.gecerliSiparis;
const say = (tur) => `(SELECT count(*) FROM kampanya_olaylari o WHERE o.kampanya_id = k.id AND o.tur = '${tur}' AND o.zaman <= :simdi)`;
const ALANLAR = `SELECT k.id no, k.ad, k.kanal, k.segment hedef, k.baslangic, k.bitis, k.donusum_gun gun, k.maliyet, k.mesaj, k.gorsel, k.ornek_yanit yanit, k.gonderildi, k.sentetik ornek,
  ${say("hedeflendi")} hedeflenen, ${say("ulasti")} ulasan, ${say("etkilesim")} ilgilenen FROM kampanyalar k WHERE k.baslangic <= :simdi`;
const liste = vt.prepare(`${ALANLAR} ORDER BY k.baslangic DESC, k.id DESC`);
const biri = vt.prepare(`${ALANLAR} AND k.id = :no`);
const ulasilanlar = vt.prepare("SELECT o.kampanya_id kampanya, o.musteri_id musteri, o.zaman, k.donusum_gun gun FROM kampanya_olaylari o JOIN kampanyalar k ON k.id = o.kampanya_id WHERE o.tur = 'ulasti' AND o.zaman <= ?");
const siparisler = vt.prepare(`SELECT s.id no, s.musteri_id musteri, s.siparis_zamani zaman, coalesce(sum((k.adet - k.iade_adet) * k.birim_fiyat), 0) tutar
  FROM siparisler s LEFT JOIN siparis_kalemleri k ON k.siparis_id = s.id WHERE s.${GECERLI} AND s.siparis_zamani <= ? GROUP BY s.id ORDER BY s.siparis_zamani, s.id`);
const kisileri = vt.prepare(`SELECT m.id musteri, m.ad, m.sentetik ornek, max(iif(o.tur = 'ulasti', o.zaman, NULL)) ulasti, max(iif(o.tur = 'etkilesim', o.zaman, NULL)) ilgi
  FROM kampanya_olaylari o JOIN musteriler m ON m.id = o.musteri_id WHERE o.kampanya_id = :no AND o.zaman <= :simdi GROUP BY m.id ORDER BY m.id`);
const hedefSorgusu = vt.prepare(kural.HEDEF_SORGUSU);

function hedefBul(kanal, hedef, an) {
  if (!hedef.startsWith("rfm-")) return hedefSorgusu.all(kural.hedefDegerleri(kanal, hedef, an));
  const grup = gruptakiler(hedef.slice(4), an); // izin şartı aynıdır, yalnızca grubu Analitik belirler
  return hedefSorgusu.all(kural.hedefDegerleri(kanal, "hepsi", an)).filter((m) => grup.has(m.no));
}
const atiflar = (simdi, gecerli = siparisler.all(simdi)) => kural.atfet(ulasilanlar.all(simdi), gecerli);

// alinan: bu kampanyaya yazılan siparişler. Dönen, sipariş değil kişi sayısıdır; iki kez alan bir kez sayılır.
function ozetle(k, alinan, { rol, simdi }) {
  const donen = new Set(alinan.map((s) => s.musteri)).size, satis = alinan.reduce((n, s) => n + s.tutar, 0);
  const { maliyet, gorsel, ornek, ...acik } = k;
  const o = { ...acik, ornek: ornek === 1, gorsel: kural.gorselYolu(gorsel), durum: kural.kampanyaDurumu(k, simdi), donen, siparis: alinan.length, oran: kural.yuzde(donen, k.ulasan), az: k.ulasan < kural.AZ_KISI, ilgiOrani: kural.yuzde(k.ilgilenen, k.ulasan) };
  if (tutarGorur(rol)) Object.assign(o, { maliyet, satis, roi: kural.roi({ maliyet, satis, donen }), roiEngeli: kural.roiEngeli({ maliyet, donen }) });
  return o;
}

export function kampanyaListesi({ rol, simdi = new Date().toISOString() } = {}) {
  const gecerli = siparisler.all(simdi), kayda = Map.groupBy(atiflar(simdi, gecerli), (s) => s.kampanya), bugun = gunu(simdi);
  const kayitlar = liste.all({ simdi }).map((k) => ozetle(k, kayda.get(k.no) ?? [], { rol, simdi }));
  const gunler = new Map();
  for (const s of gecerli) { const g = gunu(s.zaman); gunler.set(g, (gunler.get(g) ?? 0) + 1); }
  const giden = kayitlar.filter((k) => k.durum !== "hazir"), yili = (z) => gunu(z).slice(0, 4);
  // Kadran son kampanyanın yılını açar; yıl başında boş bir daire görünmez.
  const yillar = [...new Set([...giden.map((k) => yili(k.baslangic)), ...(giden.length ? [] : [bugun.slice(0, 4)])])].sort().reverse();
  return {
    simdi, bugun, tutar: tutarGorur(rol), kanallar: kural.KANALLAR, hedefler: kural.HEDEFLER, kayitlar,
    yillar: yillar.map((yil) => ({ yil: Number(yil), gunler: Object.fromEntries([...gunler].filter(([g]) => g.startsWith(yil))), kiyas: kural.karsilastir(giden.filter((k) => yili(k.baslangic) === yil), gunler, bugun, giden) }))
  };
}

export function kampanyaAyrintisi({ rol, sorgu, simdi = new Date().toISOString() }) {
  const k = biri.get({ no: kayitNo(sorgu.get("no")), simdi });
  if (!k) return null;
  const alinan = atiflar(simdi).filter((s) => s.kampanya === k.no), ilk = new Map();
  for (const s of alinan) if (!ilk.has(s.musteri)) ilk.set(s.musteri, s);
  const kisiler = kisileri.all({ no: k.no, simdi }).map((m) => ({ ...m, ornek: m.ornek === 1, siparis: ilk.get(m.musteri)?.no ?? null, siparisZamani: ilk.get(m.musteri)?.zaman ?? null }));
  return { ...ozetle(k, alinan, { rol, simdi }), simdi, izinsiz: hedefBul(k.kanal, k.hedef, k.baslangic).filter((m) => !m.izinli).length, ilgiliDonen: kisiler.filter((m) => m.ilgi && m.siparis).length, kisiler };
}

export const kampanyaSecenekleri = ({ rol }) => ({
  kanallar: kural.KANALLAR, hedefler: kural.HEDEFLER, sureler: kural.SURELER, enCokMesaj: kural.EN_COK_MESAJ, tutar: tutarGorur(rol),
  gorseller: Object.entries(kural.GORSELLER).map(([id, [ad]]) => ({ id, ad, yol: kural.gorselYolu(id) }))
});

// Formdaki "kaç kişiye gider" sayısı. Tanınmayan kanal ya da grupta null döner.
export function hedefSayisi({ sorgu, simdi = new Date().toISOString() }) {
  const kanal = kural.listede(kural.KANALLAR, sorgu.get("kanal")), hedef = kural.listede(kural.HEDEFLER, sorgu.get("hedef"));
  if (!kanal || !hedef) return null;
  const l = hedefBul(kanal, hedef, simdi), izinli = l.filter((m) => m.izinli).length;
  return { kanal, hedef, izinli, izinsiz: l.length - izinli };
}

/* --- Müşteri profili: kampanya başına tek satır, en ileri adımıyla --- */
const musteriOlaylari = vt.prepare(`SELECT max(iif(o.tur = 'ulasti', o.id, NULL)) no, k.id kampanya, k.ad, k.kanal, max(iif(o.tur = 'ulasti', o.zaman, NULL)) zaman, max(o.tur = 'etkilesim') ilgi
  FROM kampanya_olaylari o JOIN kampanyalar k ON k.id = o.kampanya_id WHERE o.musteri_id = :no AND o.zaman <= :simdi GROUP BY k.id HAVING zaman IS NOT NULL ORDER BY zaman, no`);
export function musteriKampanyalari({ no, simdi }) {
  const l = musteriOlaylari.all({ no, simdi });
  if (!l.length) return l;
  const alinan = atiflar(simdi).filter((s) => s.musteri === no);
  return l.map(({ ilgi, ...k }) => { const siparis = alinan.find((s) => s.kampanya === k.kampanya)?.no ?? null; return { ...k, siparis, tur: siparis ? "donusum" : ilgi ? "etkilesim" : "ulasti" }; });
}

/* --- Yazma: { durum, veri } döner --- */
const ekle = vt.prepare(`INSERT INTO kampanyalar (ad, kanal, segment, baslangic, bitis, donusum_gun, maliyet, mesaj, gorsel) VALUES (:ad, :kanal, :hedef, :an, :bitis, :gun, :maliyet, :mesaj, :gorsel)`);
const olay = vt.prepare("INSERT INTO kampanya_olaylari (kampanya_id, musteri_id, tur, zaman) VALUES (:no, :musteri, :tur, :an)");
const tarihYaz = vt.prepare("UPDATE kampanyalar SET gonderildi = :an, baslangic = :an, bitis = :bitis WHERE id = :no");
const listeBosalt = vt.prepare("DELETE FROM kampanya_olaylari WHERE kampanya_id = ?");
const sil = vt.prepare("DELETE FROM kampanyalar WHERE id = ?");
const izi = vt.prepare("SELECT max(tur = 'hedeflendi') hedef, max(tur = 'ulasti') ulasti, max(tur = 'etkilesim') ilgi FROM kampanya_olaylari WHERE kampanya_id = ? AND musteri_id = ?");
const olaySil = vt.prepare("DELETE FROM kampanya_olaylari WHERE kampanya_id = ? AND musteri_id = ? AND tur = ?");

const ret = (durum, mesaj, alanlar) => ({ durum, veri: { mesaj, ...(alanlar ? { alanlar } : {}) } });
const YOK = ret(404, "Bu kampanya bulunamadı. Ekranı yenileyip yeniden dene.");
const kimseYok = (kanal) => `Bu grupta ${kural.KANALLAR[kanal]} izni olan müşteri yok.`;

export const kampanyaAc = birKez((govde, { rol } = {}) => birlikte(() => {
  const an = new Date().toISOString(), { v, h } = kural.kampanyaDenetle(govde, { tutar: tutarGorur(rol) });
  const kisiler = v.kanal && v.hedef ? hedefBul(v.kanal, v.hedef, an).filter((m) => m.izinli) : [];
  if (v.kanal && v.hedef && !kisiler.length) h.hedef = kimseYok(v.kanal);
  if (Object.keys(h).length) return ret(422, "Bazı alanları düzeltmen gerekiyor.", h);
  const no = Number(ekle.run({ ...v, an, bitis: kural.gunSonra(an, v.gun) }).lastInsertRowid);
  for (const m of kisiler) olay.run({ no, musteri: m.no, tur: "hedeflendi", an });
  return { durum: 201, veri: { no, hedeflenen: kisiler.length } };
}));

// Mesajları çalışan kendisi gönderir, burada yalnızca gönderildiğini yazar. Liste o anda yeniden kurulur; arada iznini geri alan çıkar.
export const kampanyaGonderildi = (govde) => birlikte(() => {
  const an = new Date().toISOString(), k = biri.get({ no: kayitNo(govde?.no), simdi: an });
  if (!k) return YOK;
  if (k.gonderildi) return ret(409, "Bu kampanya zaten gönderildi sayılmış.");
  const kisiler = hedefBul(k.kanal, k.hedef, an).filter((m) => m.izinli);
  if (!kisiler.length) return ret(409, kimseYok(k.kanal));
  listeBosalt.run(k.no);
  tarihYaz.run({ no: k.no, an, bitis: kural.gunSonra(an, k.gun) });
  for (const tur of ["hedeflendi", "ulasti"]) for (const m of kisiler) olay.run({ no: k.no, musteri: m.no, tur, an });
  return { durum: 200, veri: { no: k.no, ulasan: kisiler.length } };
});

// Müşterinin durumu: "yok" (yanıt yok), "yanit" (yanıt verdi), "ulasmadi". Yanlış işaret aynı yoldan düzeltilir; ulaşmayan kişi oranın paydasından çıkar.
export const kampanyaIsaret = (govde) => birlikte(() => {
  const an = new Date().toISOString(), k = biri.get({ no: kayitNo(govde?.no), simdi: an }), musteri = kayitNo(govde?.musteri);
  if (!k) return YOK;
  const iz = izi.get(k.no, musteri);
  if (!["yok", "yanit", "ulasmadi"].includes(govde.isaret)) return ret(422, "Durumu listeden seç.");
  if (!k.gonderildi) return ret(409, "Bu kampanya henüz gönderilmedi.");
  if (!iz.hedef) return ret(409, "Bu müşteri kampanyanın listesinde yok.");
  const yanit = govde.isaret === "yanit", ulasti = govde.isaret !== "ulasmadi";
  if (iz.ilgi && !yanit) olaySil.run(k.no, musteri, "etkilesim");
  if (iz.ulasti && !ulasti) olaySil.run(k.no, musteri, "ulasti");
  if (!iz.ulasti && ulasti) olay.run({ no: k.no, musteri, tur: "ulasti", an: k.gonderildi });
  if (!iz.ilgi && yanit) olay.run({ no: k.no, musteri, tur: "etkilesim", an });
  return { durum: 200, veri: { no: k.no } };
});

// Yalnızca hiç gönderilmemiş kampanya silinir; gönderilenin sonucu kayıt olarak kalır.
export const kampanyaSil = (govde) => birlikte(() => {
  const k = biri.get({ no: kayitNo(govde?.no), simdi: new Date().toISOString() });
  if (!k) return YOK;
  if (k.gonderildi) return ret(409, "Gönderilen kampanya silinmez, sonucu kayıtta kalır.");
  sil.run(k.no);
  return { durum: 200, veri: { no: k.no } };
});
