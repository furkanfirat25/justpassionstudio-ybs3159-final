// Müşterinin ürünü: boş kalıp fotoğrafı seçilen kumaşa boyanır, tasarım siparişteki santimetresiyle üstüne konur.
// Boyama ve baskı yeri hesabı sitenin urun-tonu.js dosyasındadır (window.UrunTonu); teklif sayfasıyla aynı sonucu verir.
import { el } from "../ortak.js";
import { sekil, KUMAS } from "./grafikler.js";

const U = window.UrunTonu;
export const YER = { orta: "orta", "sol-gogus": "sol göğüs", "sag-gogus": "sağ göğüs" };
export const YUZ = { on: "Ön", arka: "Arka" };
export const yerAdi = (t) => (t.yuz === "arka" ? "Sırt" : t.yer === "orta" ? "Ön göğüs, orta" : `Ön, ${YER[t.yer]}`);
export const tasarimAdresi = (t) => (t.ornek ? `/crm/ornek-tasarimlar/${t.ornek}.webp` : `/api/crm/tasarim-dosya?no=${t.no}`);
export const oran = (t) => t.boy / t.px;
export const ilkYer = (kalip, yuz, t, yer) => U.ilkYer(kalip, yuz, oran(t), yer);
export const yerler = U.yerler, baskiYeri = (kalip, yuz, t) => U.baski(kalip, yuz, t, oran(t));

// Aynı kalıp, renk ve yüz için tek süzgeç yeter; hepsi sayfada bir kez durur.
let suzgecler = null;
function suzgec(kalip, renk, yuz, kenar) {
  const id = `ton-${kalip}-${renk}-${yuz}${kenar ? "-kenar" : ""}`;
  if (!suzgecler?.isConnected) { suzgecler = sekil("svg", { class: "giysi-suzgec", width: 0, height: 0, "aria-hidden": "true" }); document.body.append(suzgecler); }
  if (!suzgecler.querySelector(`#${id}`)) {
    const f = sekil("filter", { id, "color-interpolation-filters": "sRGB" });
    f.append(sekil("feColorMatrix", { values: U.matris(kalip, renk, KUMAS[renk][1], yuz), result: "ton" }));
    // Büyük çizimde açık renkli fotoğrafın kenarındaki ince ışık çizgisi, koyu kumaşta görünmesin diye bir piksel içeri alınır.
    if (kenar) f.append(sekil("feMorphology", { in: "SourceAlpha", operator: "erode", radius: 1, result: "dar" }), sekil("feGaussianBlur", { in: "dar", stdDeviation: 0.5, result: "yumusak" }), sekil("feComposite", { in: "ton", in2: "yumusak", operator: "in" }));
    suzgecler.append(f);
  }
  return `url(#${id})`;
}

export function baskiyiKoy(resim, kalip, yuz, t) {
  const y = baskiYeri(kalip, yuz, t);
  Object.assign(resim.style, { left: `${y.sol}%`, top: `${y.ust}%`, width: `${y.en}%` });
  return y;
}

// t: { no, ornek, px, boy, yer, en, ust }. Yeri yoksa güvenli alandaki ilk yer kullanılır. Yalnızca süs olduğu için adı verilmezse okunmaz.
export function giysi({ kalip, renk, yuz = "on", tasarim = null, ad = "", kenar = false, tembel = false }) {
  const foto = el("img", { class: "giysi__kumas", src: `/${U.adres(kalip, yuz)}`, alt: ad, width: 1040, height: 1560, loading: tembel ? "lazy" : null, decoding: "async", draggable: "false" });
  foto.style.filter = suzgec(kalip, renk, yuz, kenar);
  const kok = el("span", { class: "giysi" }, foto), hazir = () => kok.classList.add("giysi--hazir"); // baskı, kumaş görünmeden havada durmaz
  if (foto.complete && foto.naturalWidth) hazir(); else for (const o of ["load", "error"]) foto.addEventListener(o, hazir, { once: true });
  if (tasarim) {
    const baski = el("img", { class: "giysi__baski", src: tasarimAdresi(tasarim), alt: "", width: tasarim.px, height: tasarim.boy, loading: tembel ? "lazy" : null, decoding: "async", draggable: "false" });
    baskiyiKoy(baski, kalip, yuz, tasarim.en ? tasarim : { ...tasarim, ...ilkYer(kalip, yuz, tasarim) });
    kok.append(baski);
  }
  return kok;
}
