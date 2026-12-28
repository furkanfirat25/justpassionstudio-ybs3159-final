// Panelin çizimleri. Kitaplık yok: sütun ve çubuklar HTML, halka SVG öğesidir; boyları veriden gelir.
// Ölçüler style nesnesiyle yazılır; güvenlik başlığı HTML içindeki style özelliğini engeller.
import { el, simge, sayi, lira, gunAraligi } from "../ortak.js";

const olcu = (e, ozellikler) => { Object.assign(e.style, ozellikler); return e; };
export const pay = (n, tum) => { const y = tum ? (100 * n) / tum : 0; return `%${sayi(y, y > 0 && y < 1 ? 1 : 0)}`; };
const yazici = (secenek) => { const b = new Intl.DateTimeFormat("tr-TR", { timeZone: "UTC", ...secenek }); return (gun) => b.format(new Date(gun)); };
const gunAdi = yazici({ weekday: "short" }), kisaGun = yazici({ day: "numeric", month: "short" }), ayAdi = yazici({ month: "short" });
const tamGun = yazici({ day: "numeric", month: "long", weekday: "long" }), ayYil = yazici({ month: "long", year: "numeric" });
const ayinSonu = (gun) => new Date(Date.parse(gun) + 86400000).getUTCDate() === 1;
export const dilimAdi = ({ bas, son }) => (bas === son ? tamGun(bas) : bas.endsWith("-01") && ayinSonu(son) && bas.slice(0, 7) === son.slice(0, 7) ? ayYil(bas) : gunAraligi({ bas, son }));

export const bos = (metin) => el("p", { class: "grafik__bos" }, metin);
export const lejant = (satirlar) => el("ul", { class: "lejant" }, satirlar.map(([sinif, ad]) => el("li", {}, el("span", { class: `lejant__isaret ${sinif}`, "aria-hidden": "true" }), ad)));

/* --- Zaman sütunları -------------------------------------------------------- */
// Eksen adımı 1, 2 ya da 5'in katıdır; en çok dört aralık çizilir.
function adimBul(enCok) {
  const taban = 10 ** Math.floor(Math.log10(enCok / 4));
  return Math.max(1, [1, 2, 5, 10].map((k) => k * taban).find((a) => enCok / a <= 4));
}
const eksen = (n) => (n >= 1e6 ? `${(n / 1e6).toLocaleString("tr-TR")} mn` : n >= 10000 ? `${(n / 1000).toLocaleString("tr-TR")} bin` : sayi(n));

// Hangi sütunun altına tarih yazılacağı. İkinci değer true ise dar kartta gizlenir.
function etiket(birim, adet, i) {
  if (birim === "ay") return [true, i % 2 === 1];
  if (birim === "hafta") return [i % 3 === 0, i % 6 !== 0];
  return adet <= 7 ? [true, false] : [i % 7 === 1, i % 14 !== 1];
}
const etiketYaz = (birim, adet, gun, son) => (son && birim === "gun" ? "Bugün" : birim === "ay" ? ayAdi(gun) : birim === "gun" && adet <= 7 ? gunAdi(gun) : kisaGun(gun));

// Fare, dokunma ya da ok tuşlarıyla seçilen sütunun tarihi ve sayısı üstünde yazar. onceki: aynı sıradaki eski sütunlar, yoksa null.
// Eski sütunlar yalnızca karsilastir(true) çağrılınca arkada yükselir. Eksen iki dönemi de kapsar, açıp kapatınca turuncu sütunlar oynamaz.
export function sutunGrafigi({ ad, birim, dilimler, onceki, deger, yaz, acik = false }) {
  const enCok = Math.max(1, ...dilimler.map(deger), ...(onceki ?? []).map(deger)), adim = adimBul(enCok), tavan = Math.ceil(enCok / adim) * adim;
  const boy = (n) => ({ blockSize: `${(100 * n) / tavan}%` });
  const balon = el("div", { class: "cizim__balon", role: "status", hidden: true });
  const sutunlar = dilimler.map((d, i) => {
    const [goster, seyrek] = etiket(birim, dilimler.length, i), son = i === dilimler.length - 1, eski = onceki && deger(onceki[i]);
    const kenar = dilimler.length <= 12 ? "" : son ? " cizim__tarih--son" : i === 0 ? " cizim__tarih--ilk" : ""; // dar sütunda kenardaki yazı karttan taşmaz
    return el("div", { class: "cizim__sutun" },
      eski ? olcu(el("div", { class: "cizim__onceki" }), { ...boy(eski), transitionDelay: `${i * (300 / dilimler.length)}ms` }) : null,
      deger(d) ? olcu(el("div", { class: son && birim !== "hafta" ? "cizim__cubuk cizim__cubuk--suren" : "cizim__cubuk" }), boy(deger(d))) : null,
      goster ? el("span", { class: `cizim__tarih${seyrek ? " cizim__tarih--seyrek" : ""}${kenar}` }, etiketYaz(birim, dilimler.length, d.bas, son)) : null);
  });
  let secili = -1;
  const sec = (i) => {
    if (i === secili) return;
    sutunlar[secili]?.classList.remove("cizim__sutun--secili");
    secili = i;
    balon.hidden = i < 0;
    if (i < 0) return;
    sutunlar[i].classList.add("cizim__sutun--secili");
    balon.replaceChildren(el("span", {}, el("strong", {}, yaz(deger(dilimler[i]))), dilimAdi(dilimler[i])),
      ...(onceki && acik ? [el("span", { class: "cizim__eski" }, `Önceki dönem, ${onceki[i].bas === onceki[i].son ? kisaGun(onceki[i].bas) : gunAraligi(onceki[i])}: ${yaz(deger(onceki[i]))}`)] : []));
    const s = sutunlar[i], en = balon.offsetWidth, orta = s.offsetLeft + s.offsetWidth / 2;
    balon.style.insetInlineStart = `${Math.max(0, Math.min(alan.clientWidth - en, orta - en / 2))}px`;
  };
  const isaret = (e) => {
    const k = alan.getBoundingClientRect();
    sec(Math.max(0, Math.min(sutunlar.length - 1, Math.floor(((e.clientX - k.left) / k.width) * sutunlar.length))));
  };
  const tus = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const son = sutunlar.length - 1;
    const yeni = { ArrowRight: Math.min(son, secili + 1), ArrowLeft: Math.max(0, secili - 1), Home: 0, End: son, Escape: -1 }[e.key];
    if (yeni === undefined) return;
    e.preventDefault();
    sec(yeni);
  };
  const alan = el("div", {
    class: "cizim__alan", tabindex: "0", role: "group", "aria-label": `${ad}. Ok tuşlarıyla sütunlarda gezilir.`,
    onpointermove: isaret, onpointerdown: isaret, onpointerleave: (e) => { if (e.pointerType === "mouse") sec(-1); },
    onkeydown: tus, onfocus: () => { if (secili < 0 && alan.matches(":focus-visible")) sec(sutunlar.length - 1); }, onblur: () => sec(-1)
  }, Array.from({ length: Math.round(tavan / adim) + 1 }, (_, i) => olcu(el("div", { class: "cizim__cizgi", "aria-hidden": "true" }, el("span", {}, eksen(i * adim))), { insetBlockEnd: `${(100 * i * adim) / tavan}%` })),
    sutunlar, balon);
  const kok = el("div", { class: "cizim" }, alan);
  const karsilastir = (yeni) => { acik = yeni; sec(-1); kok.classList.toggle("cizim--karsilastir", acik); };
  karsilastir(acik);
  return { kok, karsilastir };
}

/* --- Dağılımlar ------------------------------------------------------------- */
// Sayılar her satırda yazıyla durur, ayrıca tablo gerekmez. satirlar: [{ ad, sayi }]
export function satirGrafigi(satirlar) {
  const enCok = Math.max(...satirlar.map((s) => s.sayi));
  return el("ul", { class: "satirlar" }, satirlar.map((s) => el("li", {},
    el("span", {}, s.ad),
    el("span", { class: "satirlar__yol", "aria-hidden": "true" }, s.sayi ? olcu(el("span", {}), { inlineSize: `${(100 * s.sayi) / enCok}%` }) : null),
    el("strong", {}, sayi(s.sayi)))));
}

const SVG = "http://www.w3.org/2000/svg";
export const sekil = (etiket, ozellik) => { const e = document.createElementNS(SVG, etiket); for (const [ad, deger] of Object.entries(ozellik)) e.setAttribute(ad, deger); return e; };

// İki ya da üç parçalı halka; ortasında toplam. parcalar: [{ ad, sayi }]
export function halka(parcalar, birim) {
  const tum = parcalar.reduce((t, p) => t + p.sayi, 0), bosluk = parcalar.filter((p) => p.sayi).length > 1 ? 1 : 0;
  const s = sekil("svg", { viewBox: "0 0 120 120", "aria-hidden": "true" });
  let bas = 0;
  parcalar.forEach((p, i) => {
    const boy = (100 * p.sayi) / tum;
    if (boy) s.append(sekil("circle", { cx: 60, cy: 60, r: 48, pathLength: 100, class: `halka__dilim halka__dilim--${i + 1}`, "stroke-dasharray": `${Math.max(0.5, boy - bosluk)} 100`, "stroke-dashoffset": -bas }));
    bas += boy;
  });
  return el("div", { class: "halka" },
    el("div", { class: "halka__cizim" }, s, el("p", {}, el("strong", {}, sayi(tum)), birim)),
    el("ul", {}, parcalar.map((p, i) => el("li", {}, el("span", { class: `lejant__isaret renk-${i + 1}`, "aria-hidden": "true" }), p.ad, el("strong", {}, sayi(p.sayi)), el("span", {}, pay(p.sayi, tum))))));
}

/* --- Atölyeye özel çizimler ------------------------------------------------- */
const HAT = [["onaylandi", "Onaylandı", "onay"], ["tasarim_hazir", "Tasarım hazır", "tasarim"], ["baskida", "Baskıda", "baski"], ["teslime_hazir", "Teslime hazır", "paket"], ["kargoda", "Kargoda", "kargo"]];
export const ASAMALAR = { ...Object.fromEntries(HAT.map(([id, ad]) => [id, ad])), teslim_edildi: "Teslim edildi" };

// Siparişin yolu soldan sağa; en kalabalık aşama vurgulanır.
export function uretimHatti(asamalar) {
  const sayilar = HAT.map(([id]) => asamalar[id] ?? 0), enCok = Math.max(...sayilar);
  return el("ol", { class: "hat" }, HAT.map(([, ad, isim], i) => el("li", { class: enCok && sayilar[i] === enCok ? "hat__yogun" : null },
    el("span", { class: "hat__nokta" }, simge(isim)),
    el("strong", {}, sayi(sayilar[i])), el("span", {}, ad),
    el("span", { class: "hat__yol", "aria-hidden": "true" }, sayilar[i] ? olcu(el("span", {}), { inlineSize: `${(100 * sayilar[i]) / enCok}%` }) : null))));
}

const BASKILAR = { dtf: "DTF", dtg: "DTG", nakis: "Nakış" };
// Her model bir çubuk, baskı türleri çubuğun parçalarıdır. Tutar gelmeyen rolde uzunluk adede göredir.
export function urunGrafigi(urunler) {
  const olcut = "ciro" in urunler[0] ? "ciro" : "adet", sirali = [...urunler].sort((a, b) => b[olcut] - a[olcut]);
  return [
    lejant(Object.values(BASKILAR).map((ad, i) => [`renk-${i + 1}`, ad])),
    el("ul", { class: "urunler" }, sirali.map((u) => {
      const parcalar = Object.keys(BASKILAR).map((b, i) => [i + 1, u.baski[b]?.[olcut] ?? 0, b]).filter(([, n]) => n);
      return el("li", {},
        el("span", { class: "kart__simge" }, simge(/hoodie|sweatshirt/.test(u.id) ? "hoodie" : "siparisler")),
        el("span", { class: "urunler__ad" }, el("b", {}, u.ad), el("span", {}, olcut === "ciro" ? `${sayi(u.adet)} adet` : parcalar.map(([, n, b]) => `${BASKILAR[b]} ${sayi(n)}`).join(", "))),
        el("span", { class: "urunler__yol", "aria-hidden": "true" }, olcu(el("span", {}, parcalar.map(([renk, n]) => olcu(el("span", { class: `renk-${renk}` }), { flexGrow: n }))), { inlineSize: `${(100 * u[olcut]) / sirali[0][olcut]}%` })),
        el("strong", {}, olcut === "ciro" ? lira(u.ciro) : `${sayi(u.adet)} adet`));
    }))
  ];
}

// Kumaş renkleri marka rengi değil, ürün verisidir; website/js/products.js ile aynı olmalı.
export const KUMAS = { beyaz: ["Beyaz", "#FAF9F6"], "kemik-krem": ["Kemik Krem", "#F4ECDF"], "espresso-kahve": ["Espresso Kahve", "#3B2618"], antrasit: ["Antrasit", "#2F3134"], siyah: ["Siyah", "#17181A"] };
export function kumasGrafigi(renkler) {
  const tum = renkler.reduce((t, r) => t + r.adet, 0), boya = (e, id) => olcu(e, { backgroundColor: KUMAS[id][1] });
  return el("div", { class: "kumas" },
    el("div", { class: "kumas__top", "aria-hidden": "true" }, renkler.map((r) => olcu(boya(el("span", {}), r.id), { flexGrow: r.adet }))),
    el("ul", {}, renkler.map((r) => el("li", {}, boya(el("span", { class: "kumas__nokta", "aria-hidden": "true" }), r.id), KUMAS[r.id][0], el("strong", {}, pay(r.adet, tum))))));
}

export function bedenGrafigi(bedenler) {
  const enCok = Math.max(...bedenler.map((b) => b.adet));
  return el("ul", { class: "bedenler" }, bedenler.map((b) => el("li", {},
    el("strong", {}, b.id), el("span", { class: "bedenler__yol" }, el("span", {}, sayi(b.adet)), olcu(el("span", { class: "bedenler__cubuk", "aria-hidden": "true" }), { flexBasis: `${(85 * b.adet) / enCok}%` })))));
}

export const teslimatSeridi = ({ dukkan, kargo }) => el("ul", { class: "teslimat" }, [["Dükkândan", dukkan], ["Kargoyla", kargo]].filter(([, n]) => n)
  .map(([ad, n]) => olcu(el("li", {}, el("span", {}, ad), el("strong", {}, sayi(n)), el("span", {}, pay(n, dukkan + kargo))), { flexGrow: n })));
