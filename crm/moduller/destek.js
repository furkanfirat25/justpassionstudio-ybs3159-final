// Mesajlar ve Destek ekranı: koyu üst alanda hedef çizimi, altında talepler ya da siteden gelen mesajlar.
import { el, simge, bildirimAlani, pencereAc, rozet, sayi, gunOnce } from "../ortak.js";
import { kayitListesi, kisiAdi } from "./liste.js";
import { gunSaat, tamTarih } from "./profil-olaylari.js";
import { hedefCizimi } from "./hedef-cizimi.js";
import { talepDetayi, DURUM, ONCELIK, SAAT, hedefSozu, hedefYaz, sureYaz } from "./talep-detayi.js";
import { talepFormu } from "./talep-formu.js";

export const karsilama = true;
export const kayitPenceresi = true; // #/destek/1364 talebi yan pencerede, #/destek/mesajlar siteden gelen mesajları açar

const KONULAR = { siparis: "Sipariş", toplu: "Toplu sipariş", baski: "Baskı", diger: "Diğer" };
const MESAJ_DURUMU = { yeni: "Yeni", okundu: "Okundu", yanitlandi: "Yanıtlandı" };
const DONEM = { 30: "Son 30 gün", 90: "Son 90 gün", yil: "Bu yıl" }, TUR = { yanit: "İlk yanıt", cozum: "Çözüm" };
// Telefon genişliğine geçince açık ekran yeniden yerleşir.
const dar = matchMedia("(max-width: 759px)");
let yerlestir = () => {};
dar.addEventListener("change", () => yerlestir());
const bekliyor = (t) => !t.cozum;
const siradaki = (t) => (t.yanit ? t.cozumHedefi : t.yanitHedefi); // bekleyen talebin işleyen hedefi
// Bekleyenler üstte, süresi önce dolan önde; ötekiler sunucudan geldiği gibi yeniden eskiye.
const sirala = (l) => [...l.filter(bekliyor).sort((a, b) => siradaki(a).son.localeCompare(siradaki(b).son)), ...l.filter((t) => !bekliyor(t))];

export async function ciz({ api, kayit }) {
  let [veri, mesajlar] = await Promise.all([api("destek"), api("mesajlar")]);
  const f = { tur: "yanit", donem: "90", gorunum: kayit === "mesajlar" ? "mesajlar" : "talepler" };
  const { kok: bildirim, goster } = bildirimAlani();

  /* --- Koyu üst alan --- */
  const sol = el("div", { class: "destek__sol" }), sag = el("div", { class: "destek__sag" }), cizim = hedefCizimi({ ac: (no) => detayAc(no) });
  const secenek = (ad, etiket, degerler, degisince) => el("fieldset", { class: "secim" }, el("legend", {}, etiket), Object.entries(degerler).map(([id, metin]) =>
    el("label", {}, el("input", { type: "radio", name: `destek-${ad}`, value: id, checked: id === f[ad], onchange: () => { f[ad] = id; degisince(); } }), el("span", {}, metin))));

  function ustCiz(canlandir) {
    const { bas } = veri.donemler[f.donem], l = veri.kayitlar.filter((t) => t.acilis >= bas), hedefi = (t) => t[`${f.tur}Hedefi`];
    const bekleyen = veri.kayitlar.filter(bekliyor), geciken = bekleyen.filter((t) => siradaki(t).asti).length, yanitsiz = bekleyen.filter((t) => !t.yanit).length;
    const { cozum } = veri.donemler[f.donem], cozulen = veri.kayitlar.filter((t) => t.cozum >= bas), acikSaat = cozulen.reduce((n, t) => n + t.cozumHedefi.sure, 0) / SAAT / cozulen.length, asan = l.filter((t) => hedefi(t).asti);
    sol.replaceChildren(
      el("strong", { class: "sip-sol__sayi" }, sayi(bekleyen.length)), el("p", {}, "bekleyen talep, şu an"),
      el("p", { class: geciken ? "destek__uyari" : "sip-sol__haric" }, geciken ? `${geciken} tanesi hedefi aştı` : yanitsiz ? `${yanitsiz} tanesi ilk yanıtı bekliyor, geciken yok` : bekleyen.length ? "Hepsine dönüldü, geciken yok" : "Bekleyen yok"),
      el("dl", {}, [["Ortalama çözüm", cozum === null ? "—" : `${sayi(cozum, 1)} saat`, cozum === null ? "Çözülen talep yok" : `Gece ve pazar dahil. Açık saatle ${sayi(acikSaat, 1)}`], ["Açılan talep", sayi(l.length)]].map(([ad, d, not]) => el("div", {}, el("dt", {}, ad), el("dd", {}, d, not ? el("small", {}, not) : null)))));
    cizim.veriYaz({
      bas: Date.parse(bas), son: Date.parse(veri.simdi), etiket: `${DONEM[f.donem]} içinde açılan ${l.length} talebin ${TUR[f.tur].toLocaleLowerCase("tr")} süresi. ${asan.length} talep hedefi aştı. Aynı kayıtlar alttaki listede.`,
      kayitlar: [...l].reverse().map((t) => ({
        no: t.no, zaman: t.acilis, oran: hedefi(t).oran, asti: hedefi(t).asti, bekliyor: !t[f.tur], oncelik: t.oncelik,
        baslik: `D-${t.no}, ${t.konu}`, yazi: `${ONCELIK[t.oncelik]}. ${t[f.tur] ? `${sureYaz(hedefi(t).sure)} sürdü, ${hedefSozu(hedefi(t), true).toLocaleLowerCase("tr")}` : hedefSozu(hedefi(t))}`
      }))
    }, canlandir);
    sag.replaceChildren(el("h2", {}, `${TUR[f.tur]} hedefleri`), el("ul", {}, Object.entries(ONCELIK).map(([id, ad]) => {
      const k = l.filter((t) => t.oncelik === id && (t[f.tur] || hedefi(t).asti)), tamam = k.filter((t) => !hedefi(t).asti).length, dolu = el("em", {});
      dolu.style.inlineSize = `${k.length ? (100 * tamam) / k.length : 0}%`;
      return el("li", { class: `destek__hedef destek__hedef--${id}` }, el("span", {}, el("b", {}, ad), hedefYaz(veri.hedefler[id][f.tur])), el("i", { "aria-hidden": "true" }, dolu), el("small", {}, k.length ? `${sayi(k.length)} talebin ${tamam === k.length ? "hepsi" : `${sayi(tamam)} tanesi`} zamanında` : l.some((t) => t.oncelik === id) ? "Bekleyen var, sonuçlanan yok" : "Bu dönemde talep yok"));
    })), el("p", {}, "Hedefte yalnızca açık saatler sayılır: pazar hariç ", el("span", {}, "09.30–19.00"), ". Bir iş günü 9 saat 30 dakikadır."));
  }

  /* --- Listeler --- */
  const hedefHucresi = (t) => {
    const tur = !t.yanit ? "yanit" : !t.cozum ? "cozum" : t.yanitHedefi.asti ? "yanit" : "cozum", h = t[`${tur}Hedefi`], az = !t.cozum && !h.asti && h.oran >= 0.5;
    return el("span", { class: h.asti ? "talep-sure talep-sure--asti" : az ? "talep-sure talep-sure--az" : "talep-sure" }, el("b", {}, t.cozum && !h.asti ? "İkisi de hedefte" : hedefSozu(h, t[tur])), t.cozum && !h.asti ? null : el("small", {}, TUR[tur]));
  };
  const ac = (no, metin) => el("button", { type: "button", "data-no": no, onclick: () => detayAc(no) }, metin);
  const talepler = kayitListesi({
    baslik: "Destek talepleri", veri: { kayitlar: sirala(veri.kayitlar), toplam: veri.kayitlar.length }, ilk: "bekleyen", satirAc: (t) => detayAc(t.no),
    durumlar: { bekleyen: ["Bekleyenler", bekliyor], asan: ["Hedefi aşmış", (t) => t.yanitHedefi.asti || t.cozumHedefi.asti], ...DURUM },
    ipucu: "Ad, sorun ya da talep no", aranan: (t) => `D-${t.no} ${t.ad} ${t.konu} ${t.sorumlu ?? ""}`,
    sutunlar: [
      { ad: "Talep", yer: "no", deger: (t) => ac(t.no, `D-${t.no}`) },
      { ad: "Kim", yer: "kim", deger: kisiAdi },
      { ad: "Sorun", yer: "ne", deger: (t) => [el("b", { class: "talep-sorun" }, t.konu), el("small", {}, `${gunSaat(t.acilis)} açıldı`)] },
      { ad: "Öncelik", yer: "adet", deger: (t) => el("span", { class: `oncelik oncelik--${t.oncelik}` }, ONCELIK[t.oncelik]) },
      { ad: "Sorumlu", yer: "gun", deger: (t) => t.sorumlu ?? "Atanmadı" },
      { ad: "Hedef", yer: "zaman", deger: hedefHucresi },
      { ad: "Durum", yer: "durum", deger: (t) => rozet(DURUM[t.durum], t.durum === "acik") }
    ],
    bos: { baslik: "Henüz talep yok", metin: "Bir müşteri sorun bildirdiğinde \"Yeni talep\" ile kaydet, süresi buradan izlensin." }
  });
  const mesajNo = (m) => Number(m.no.slice(2)) - 1000;
  const mesajListesi = kayitListesi({
    baslik: "Siteden gelen mesajlar", veri: mesajlar, durumlar: MESAJ_DURUMU, satirAc: (m) => mesajAc(m),
    ipucu: "Ad, mesaj ya da kayıt no", aranan: (k) => `${k.no} ${k.ad} ${k.mesaj}`,
    sutunlar: [
      { ad: "Mesaj", yer: "no", deger: (m) => el("button", { type: "button", "data-no": m.no, onclick: () => mesajAc(m) }, m.no) },
      { ad: "Kimden", yer: "kim", deger: kisiAdi },
      { ad: "Ne yazdı", yer: "ne", deger: (k) => el("span", { class: "kayitlar__mesaj" }, k.mesaj) },
      { ad: "Konu", yer: "gun", deger: (k) => KONULAR[k.konu] },
      { ad: "Geldi", yer: "zaman", deger: (k) => el("time", { datetime: k.olusturma }, [gunSaat(k.olusturma), k.durum === "yanitlandi" ? null : el("small", {}, gunOnce(k.olusturma))].filter(Boolean)) },
      { ad: "Durum", yer: "durum", deger: (k) => rozet(MESAJ_DURUMU[k.durum] ?? k.durum, k.durum === "yeni") }
    ],
    bos: { baslik: "Henüz mesaj yok", metin: "Sitedeki iletişim formundan gelen mesajlar burada listelenir. Deneme için sitede bir mesaj gönder, sonra bu sayfayı yenile." }
  });
  const yeniMesaj = el("b", {}), yer = el("div", {});
  const gorunumSecimi = el("div", { class: "destek__gorunum", role: "group", "aria-label": "Ne listelensin?" }, [["talepler", "Destek talepleri"], ["mesajlar", "Siteden gelen mesajlar"]].map(([id, ad]) =>
    el("button", { type: "button", "data-id": id, onclick: () => { f.gorunum = id; altCiz(); } }, ad, id === "mesajlar" ? yeniMesaj : null)));
  function altCiz() {
    const yeni = mesajlar.kayitlar.filter((m) => m.durum === "yeni").length;
    yeniMesaj.textContent = yeni ? `${yeni} yeni` : "";
    for (const d of gorunumSecimi.children) d.setAttribute("aria-pressed", String(d.dataset.id === f.gorunum));
    yer.replaceChildren(f.gorunum === "talepler" ? talepler : mesajListesi);
  }

  /* --- İşler --- */
  let sonAcilan = null; // pencere kapanınca odağın döneceği kayıt; sekmeden çıktıysa odak sekmeye gider
  async function yenile() {
    try {
      [veri, mesajlar] = await Promise.all([api("destek"), api("mesajlar")]);
      talepler.yenile({ kayitlar: sirala(veri.kayitlar), toplam: veri.kayitlar.length });
      mesajListesi.yenile(mesajlar);
      ustCiz(false);
      altCiz();
      if (sonAcilan !== null && document.activeElement === document.body) odakla(sonAcilan);
    } catch (e) { if (e.name !== "AbortError") goster(`Liste yenilenemedi. ${e.message}`); }
  }
  const odakla = (no) => { sonAcilan = no; if (!document.querySelector("dialog[open]")) (yer.querySelector(`[data-no="${no}"]`) ?? yer.querySelector(".sip-sekmeler [aria-pressed='true']"))?.focus({ preventScroll: true }); };
  const detayAc = (no) => talepDetayi({ api, no, degisti: yenile, kapandi: () => odakla(no) });
  let aciliyor = false;
  async function formAc(mesaj) {
    if (aciliyor) return;
    aciliyor = true;
    try { await talepFormu({ api, mesaj, acildi: async (no) => { f.gorunum = "talepler"; await yenile(); if (yer.isConnected) detayAc(no); } }); } catch (e) { if (e.name !== "AbortError") goster(e.message); }
    aciliyor = false;
  }
  function mesajAc(m) {
    let basildi = false;
    const isaretle = async (yeni, soz) => {
      if (basildi) return;
      basildi = true;
      try { await api("mesaj-isaretle", { no: mesajNo(m), yeni }); goster(soz); } catch (e) { goster(e.message); }
      p.close();
      await yenile();
      odakla(m.no);
    };
    const sorun = m.konu !== "toplu"; // toplu sipariş mesajı çoğunlukla satıştır, önce yanıt öne çıkar
    const talep = veri.kayitlar.find((t) => t.mesajNo === mesajNo(m)), dugme = (metin, tik, dolu) => el("button", { class: `dugme dugme--${dolu ? "dolu" : "cizgi"}`, type: "button", onclick: tik }, metin);
    const p = pencereAc({
      baslik: `Mesaj ${m.no}`, icerik: el("div", { class: "mesaj" }, el("p", {}, m.musteri ? el("a", { href: `#/musteriler/${m.musteri}` }, m.ad) : m.ad, `, ${tamTarih(m.olusturma)}, ${KONULAR[m.konu]}`), el("blockquote", { class: "talep-mesaj" }, m.mesaj),
        el("p", { class: "sip-not" }, "Müşterinin iletişim bilgisi profilindedir. Buradan mesaj gönderilmez."),
        el("div", { class: "mesaj__eylem" }, m.durum === "yeni" ? dugme("Okundu", () => isaretle("okundu", "Mesaj okundu sayıldı.")) : null, m.durum !== "yanitlandi" ? dugme("Yanıtladım", () => isaretle("yanitlandi", "Mesaj yanıtlandı sayıldı."), !sorun) : null,
          talep ? dugme(`Talebi aç: D-${talep.no}`, () => { p.close(); detayAc(talep.no); }, true) : dugme("Destek talebi oluştur", () => { p.close(); formAc(m); }, sorun)))
    });
  }

  // Telefonda önce bekleyen işler görünür, çizim listenin altına iner.
  const secimler = el("div", { class: "destek__ust" }, secenek("tur", "Hangi hedef?", TUR, () => ustCiz(true)), secenek("donem", "Dönem", DONEM, () => ustCiz(true)));
  const yeniTalep = el("button", { class: "dugme sip-yeni", type: "button", onclick: () => formAc() }, simge("arti"), "Yeni talep"), orta = el("div", { class: "destek__orta" });
  const ust = el("section", { class: "sahne destek", "aria-label": "Destek özeti" }), altCizim = el("section", { class: "sahne destek", "aria-label": "Hedefler" });
  yerlestir = () => {
    if (dar.matches) { ust.replaceChildren(orta, yeniTalep); orta.replaceChildren(sol); altCizim.replaceChildren(secimler, cizim.kok, sag); } else { secimler.append(yeniTalep); orta.replaceChildren(sol, cizim.kok, sag); ust.replaceChildren(secimler, orta); }
    altCizim.hidden = !dar.matches;
  };
  yerlestir();
  ustCiz(true);
  altCiz();
  if (/^\d+$/.test(kayit ?? "")) requestAnimationFrame(() => detayAc(Number(kayit)));
  return [
    ust, el("section", { class: "destek__alt" }, gorunumSecimi, yer, bildirim), altCizim
  ];
}
