// Baskı Personeli'nin ilk ekranı: atölyedeki siparişler dört adımda dizilir, en uzun bekleyen başta durur. Karta basınca siparişin baskı masası açılır.
import { el, simge, sayi, gunOnce } from "../ortak.js";
import { karsilamaBolumu } from "./panel.js";
import { giysi } from "./giysi.js";
import { siparisDetayi, asamaAdi } from "./siparis-detayi.js";
import { KALIP, BASKI, kumasAdi, boya } from "./profil-olaylari.js";

export const karsilama = true;

// Aşama, siparişin geldiği yeri söyler; sütunun adı ise yapılacak işi.
const ADIM = {
  onaylandi: { ad: "Tasarımı hazırla", simge: "tasarim", bos: "Hazırlanacak tasarım yok." },
  tasarim_hazir: { ad: "Baskıya al", simge: "baski-sirasi", bos: "Baskıya girecek sipariş yok." },
  baskida: { ad: "Baskıyı bitir", simge: "siparisler", bos: "Şu an baskıda sipariş yok." },
  teslime_hazir: { ad: "Teslim et", simge: "paket", bos: "Teslim bekleyen sipariş yok." }
};
const ILK = 5; // sütunda önce bu kadar kart görünür

// Cümle tek bir işi gösterir: baskıda en uzun bekleyen, yoksa baskıya girecek, o da yoksa hazırlanacak ilk sipariş.
function ozet(grup) {
  const [baskida, sirada, tasarim, hazir] = ["baskida", "tasarim_hazir", "onaylandi", "teslime_hazir"].map(grup);
  const ilk = baskida[0] ? `Baskıda ilk iş: Sipariş ${baskida[0].no}.` : sirada[0] ? `Baskıya girecek ilk iş: Sipariş ${sirada[0].no}.` : tasarim[0] ? `Tasarımı hazırlanacak ilk iş: Sipariş ${tasarim[0].no}.` : "Şu an baskı bekleyen iş yok.";
  return hazir.length ? `${ilk} ${sayi(hazir.length)} sipariş de teslim bekliyor.` : ilk;
}

function isKarti(s, ac) {
  const u = s.urunler[0], fazla = s.urunler.length - 1;
  const uyari = s.asama !== "onaylandi" ? null : !s.tasarim ? "Tasarım dosyası yok" : !s.onayli ? "Tasarım onayı bekliyor" : "Tasarım onaylandı";
  return el("li", {}, el("button", { class: "sira-kart", type: "button", "data-no": s.no, onclick: () => ac(s.no) },
    el("span", { class: "sira-kart__giysi", "aria-hidden": "true" }, u ? giysi({ kalip: u.kalip, renk: u.renk, yuz: s.tasarim?.yuz ?? "on", tasarim: s.tasarim, tembel: true }) : null),
    el("span", { class: "sira-kart__yazi" },
      el("span", { class: "sira-kart__ust" }, el("b", {}, `Sipariş ${s.no}`), el("span", {}, `${sayi(s.adet)} adet`)),
      u ? el("span", { class: "sira-kart__urun" }, KALIP[u.kalip] ?? "Ürün") : null,
      u ? el("span", {}, boya(el("i", { class: "sip-kumas", "aria-hidden": "true" }), u.renk), `${kumasAdi(u.renk)}, ${BASKI[u.baski]}`) : null,
      u ? el("span", { class: "sira-kart__beden" }, u.bedenler.map((b) => `${b.beden}\u00a0${b.adet}`).join(", "), fazla ? ` ve ${fazla} ürün daha` : null) : null,
      uyari ? el("span", { class: s.onayli ? "sira-kart__durum" : "sira-kart__durum sira-kart__durum--bekler" }, uyari) : null,
      s.asama === "teslime_hazir" ? el("span", { class: "sira-kart__durum" }, simge(s.teslimat === "kargo" ? "kargo" : "dukkan"), s.teslimat === "kargo" ? `Kargo, ${s.sehir}` : "Dükkândan alınacak") : null,
      el("span", { class: "sira-kart__alt" }, `${s.ad}, sipariş ${gunOnce(s.zaman)} alındı`))));
}

export async function ciz({ api, kisi }) {
  let veri = await api("baski-sirasi");
  const acikSutun = new Set(), ust = el("div", { class: "sahne" }), tahta = el("div", { class: "sira" });
  const grup = (a) => veri.kayitlar.filter((s) => s.asama === a);
  const ac = (no) => siparisDetayi({ api, no, degisti: yenile, kapandi: () => (tahta.querySelector(`[data-no="${no}"]`) ?? tahta.querySelector(".sira-kart"))?.focus({ preventScroll: true }) });

  function ciz() {
    const sayilar = Object.fromEntries(veri.asamalar.map((a) => [a, grup(a).length]));
    ust.replaceChildren(karsilamaBolumu({
      kisi, soz: ozet(grup),
      kartlar: el("ul", { class: "kartlar kartlar--sira", "aria-label": "Atölyedeki işler" }, veri.asamalar.map((a) => el("li", {},
        el("button", { class: a === "baskida" && sayilar[a] ? "kart kart--once" : "kart", type: "button", onclick: () => { const b = document.getElementById(`sira-${a}`); b.scrollIntoView({ block: "start" }); b.focus({ preventScroll: true }); } },
          el("span", { class: "kart__ust" }, el("span", { class: "kart__simge" }, simge(ADIM[a].simge))),
          el("span", { class: "kart__sayi" }, sayi(sayilar[a])), el("span", { class: "kart__ad" }, ADIM[a].ad),
          el("span", { class: "kart__not" }, sayilar[a] ? `${sayi(grup(a).reduce((t, s) => t + s.adet, 0))} parça` : "Bekleyen yok")))))
    }));
    tahta.replaceChildren(...veri.asamalar.map((a) => {
      const l = grup(a), hepsi = acikSutun.has(a);
      return el("section", { class: "sira__sutun", "aria-labelledby": `sira-${a}` },
        el("div", { class: "sira__baslik" }, el("h2", { id: `sira-${a}`, tabindex: "-1" }, ADIM[a].ad), el("p", {}, `${asamaAdi({ asama: a, teslimat: "dukkan" })}, ${sayi(l.length)} sipariş`)),
        l.length ? el("ol", {}, (hepsi ? l : l.slice(0, ILK)).map((s) => isKarti(s, ac))) : el("p", { class: "sira__bos" }, ADIM[a].bos),
        l.length > ILK ? el("button", { class: "dugme dugme--cizgi", type: "button", "aria-expanded": String(hepsi), "data-ac": a, onclick: () => { if (hepsi) acikSutun.delete(a); else acikSutun.add(a); ciz(); tahta.querySelector(`[data-ac="${a}"]`).focus({ preventScroll: hepsi === false }); } }, hepsi ? "Daha az göster" : `${sayi(l.length - ILK)} sipariş daha`) : null);
    }));
  }
  async function yenile() { try { veri = await api("baski-sirasi"); ciz(); } catch { /* pencere sonucu zaten yazar; liste bir sonraki açılışta yenilenir */ } }
  ciz();
  return [ust, tahta];
}
