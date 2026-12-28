// Analitik ekranının Geri dönüş görünümü: ilk sipariş ayına göre 3B ısı haritası, seçilen kutunun kartı, o ay alan ve almayan müşteriler.
import { el, simge, sayi, yuzde, yuzdeninEki } from "../ortak.js";
import { kayitListesi, kisiAdi } from "./liste.js";
import { analitikGecisi } from "./analitik-gecisi.js";
import { sehirKur } from "./kohort-sehri.js";

const UZUN = new Intl.DateTimeFormat("tr-TR", { month: "long", year: "numeric", timeZone: "UTC" }), KISA = new Intl.DateTimeFormat("tr-TR", { month: "long", timeZone: "UTC" });
const gun = (ay) => new Date(`${ay}-01T00:00:00Z`), uzunAy = (ay) => UZUN.format(gun(ay)), kisaAy = (ay) => KISA.format(gun(ay));
const azalt = matchMedia("(prefers-reduced-motion: reduce)");
const oran = (h) => (h.payda ? (100 * h.pay) / h.payda : 0);
const BASAMAK = [10, 20, 30, 40, 50]; // renk basamaklarının alt sınırı, yüzde
const basamak = (h) => (h.pay ? BASAMAK.filter((s) => Math.round(oran(h)) >= s).length + 1 : 0); // Renk, ekranda yazan yuvarlanmış yüzdeye uyar. 0: gözlenmiş sıfır

export async function kohortCiz({ api }) {
  const { kohortlar, ortalama } = await api("kohort");
  const gecis = analitikGecisi("kohort");
  if (!kohortlar.length) return [el("section", { class: "sahne kohort" }, el("div", { class: "kohort__ust" }, gecis, el("h2", {}, "Harita ilk siparişle dolacak"), el("p", {}, "Müşteriler ilk siparişini verdikçe her ay bir satır eklenir.")))];
  const boy = kohortlar[0].hucreler.length;
  // Açılışta, ertesi ayı bitmiş en yeni kohort seçilidir; yoksa en yeni kohortun ilk ayı.
  let satir = kohortlar.findLastIndex((g) => g.uyeler.length && g.hucreler[1]?.durum === "tam"), k = 1, oynuyor = 0;
  if (satir < 0) { satir = kohortlar.findLastIndex((g) => g.uyeler.length); k = 0; }

  /* --- Isı haritası --- */
  const dugmeler = new Map(); // "satır-ay" → düğme
  const hucre = (g, i, h, j) => {
    if (!g.uyeler.length) return el("td", {}, el("span", { class: "kohort__kutu kohort__kutu--yok" }, "—"));
    const metin = `${uzunAy(g.ay)} grubu, M${j}: ${j ? `${sayi(h.payda)} kişiden ${sayi(h.pay)} kişi, ${yuzde(oran(h))}` : `${sayi(h.payda)} kişi`}${h.durum === "kismi" ? ", kısmi" : ""}`;
    const d = el("button", { type: "button", tabindex: "-1", "aria-label": metin, class: `kohort__kutu ${j ? `kohort__kutu--${basamak(h)}` : "kohort__kutu--ilk"}${h.durum === "kismi" ? " kohort__kutu--kismi" : ""}`, onclick: () => { dur(); sec(i, j); } },
      ...(j ? [el("b", {}, yuzde(oran(h))), el("small", {}, `${sayi(h.pay)}/${sayi(h.payda)}`)] : [el("b", {}, sayi(h.payda)), el("small", {}, "kişi")]));
    d.style.setProperty("--sira", i + j);
    dugmeler.set(`${i}-${j}`, d);
    return el("td", {}, d);
  };
  const govde = kohortlar.map((g, i) => {
    const gorulen = g.hucreler.filter((h) => h.durum !== "gozlenmedi"), kalan = boy - gorulen.length;
    const bos = kalan ? el("td", { colspan: kalan }, el("span", { class: "kohort__gelecek" }, el("span", { class: null }, kalan < 2 ? "gözlen\u00admedi" : "gözlenmedi"))) : null;
    bos?.firstChild.style.setProperty("--sira", i + gorulen.length);
    return el("tr", {}, el("th", { scope: "row" }, uzunAy(g.ay)), gorulen.map((h, j) => hucre(g, i, h, j)), bos);
  });
  const ozet = el("tr", {}, el("th", { scope: "row" }, "Ortalama"), ortalama.map((h, j) => el("td", {}, el("span", { class: "kohort__ortalama" }, j && h.payda ? [el("b", {}, yuzde(oran(h))), el("small", {}, `${sayi(h.pay)}/${sayi(h.payda)}`)] : j ? el("small", {}, "ay bitmedi") : ""))));
  const tablo = el("table", {}, el("caption", { class: "gizli" }, "İlk sipariş ayına göre geri dönüş. Satırlar ilk sipariş ayı, sütunlar o aydan kaç ay sonrası. Kutular arasında ok tuşlarıyla gezilir."),
    el("thead", {}, el("tr", {}, el("th", { scope: "col" }, "İlk siparişin ayı"), Array.from({ length: boy }, (_, j) => el("th", { scope: "col" }, el("b", {}, `M${j}`), el("small", {}, j ? `+${j} ay` : "ilk ay"))))), el("tbody", {}, govde), el("tfoot", {}, ozet));
  tablo.addEventListener("keydown", (o) => {
    const yon = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[o.key];
    if (!yon || !o.target.closest(".kohort__kutu")) return;
    o.preventDefault();
    let [i, j] = [satir + yon[0], k + yon[1]];
    while (kohortlar[i] && !kohortlar[i].uyeler.length) i += yon[0] || 1;
    if (!dugmeler.has(`${i}-${j}`)) return;
    dur(); sec(i, j);
    dugmeler.get(`${i}-${j}`).focus();
  });

  /* --- Kart: her boncuk gruptan bir kişi, o ay alan yanar --- */
  const baslik = el("h3", {}), buyuk = el("strong", {}), altYazi = el("span", {}), anlat = el("p", { class: "kohort__anlat" }), boncuklar = el("div", { class: "kohort__boncuklar", "aria-hidden": "true" }), not = el("p", { class: "kohort__not" });
  const oynat = el("button", { class: "dugme kamp__cizgi", type: "button", onclick: () => (oynuyor ? dur(true) : basla()) }), gor = el("button", { class: "dugme sip-yeni", type: "button", onclick: listeyeGit });
  const kart = el("div", { class: "kohort__kart", role: "region", "aria-label": "Seçilen kutu" }, baslik, el("p", { class: "kohort__oran", "aria-live": "polite" }, buyuk, altYazi), boncuklar, anlat, not, el("div", { class: "rfm__eylem" }, gor, oynat));
  let dizili = -1, sehir = null;
  function kartCiz() {
    const g = kohortlar[satir], h = g.hucreler[k], n = g.uyeler.length;
    if (dizili !== satir) {
      dizili = satir;
      boncuklar.style.setProperty("--sutun", Math.max(10, Math.ceil(Math.sqrt(n * 1.9))));
      boncuklar.replaceChildren(...g.uyeler.map((_, i) => { const b = el("i"); b.style.transitionDelay = `${(i * 7) % 260}ms`; return b; }));
      if (!azalt.matches) boncuklar.offsetWidth; // sönük hâl çizilsin ki ışık yanarak gelsin
    }
    g.uyeler.forEach((u, i) => boncuklar.children[i].classList.toggle("yanik", u.aylar.includes(k)));
    baslik.textContent = `${uzunAy(g.ay)} grubu`;
    buyuk.textContent = k ? yuzde(oran(h)) : sayi(n);
    altYazi.textContent = k ? `${k} ay sonra, ${uzunAy(h.ay)}` : "kişi ilk siparişini verdi";
    anlat.textContent = !k ? "Bu sayı sonraki ayların paydasıdır, değişmez." : h.pay ? `${sayi(n)} kişiden ${sayi(h.pay)} kişi yeniden sipariş verdi.` : `${sayi(n)} kişiden kimse o ay sipariş vermedi.`;
    not.textContent = h.durum === "kismi" ? `${kisaAy(h.ay)} henüz bitmedi, sayı artabilir.` : "";
    gor.textContent = k ? (h.pay < n ? `${h.durum === "kismi" ? "Henüz almayan" : "O ay almayan"} ${sayi(n - h.pay)} kişiyi gör` : "Listeyi gör") : `${sayi(n)} kişiyi gör`;
  }
  const oynatYaz = () => { oynat.replaceChildren(oynuyor ? "Durdur" : "Ay ay izle"); oynat.disabled = !oynuyor && kohortlar[satir].hucreler.filter((h) => h.durum !== "gozlenmedi").length < 2; };
  function dur(listele = false) { if (!oynuyor) return; clearTimeout(oynuyor); oynuyor = 0; oynatYaz(); izleCiz(); sehir?.sec(satir, k, false); if (listele) listeCiz(); }
  // İzlerken haritanın boş köşesinde ayın adı ve oranı büyük yazar, altındaki şerit kaçıncı ayda olunduğunu gösterir.
  const izleAy = el("span", {}), izleOran = el("strong", {}), izleSoz = el("span", {}), izleSerit = el("span", { class: "kohort__serit" }), izlePano = el("div", { class: "kohort__izle", "aria-hidden": "true", hidden: "" }, izleAy, izleOran, izleSoz, izleSerit);
  function izleCiz() {
    sahne.classList.toggle("kohort--izle", oynuyor > 0);
    izlePano.hidden = !oynuyor;
    for (const [ad, d] of dugmeler) { const [i, j] = ad.split("-").map(Number); d.classList.toggle("kohort__kutu--sonra", oynuyor > 0 && i === satir && j > k); }
    if (!oynuyor) return;
    const g = kohortlar[satir], h = g.hucreler[k];
    izleAy.textContent = uzunAy(h.ay);
    izleOran.textContent = k ? yuzde(oran(h)) : sayi(h.payda);
    izleSoz.textContent = k ? `${sayi(h.payda)} kişiden ${sayi(h.pay)} kişi yeniden aldı` : "kişi ilk siparişini verdi";
    izleSerit.replaceChildren(...g.hucreler.filter((x) => x.durum !== "gozlenmedi").map((_, a) => el("i", { class: a <= k ? "dolu" : null })));
    if (!sehir) { const d = dugmeler.get(`${satir}-${k}`); harita.scrollTo({ left: d.closest("td").offsetLeft - harita.clientWidth / 2, behavior: azalt.matches ? "auto" : "smooth" }); }
  }
  function basla() {
    const son = kohortlar[satir].hucreler.findLastIndex((h) => h.durum !== "gozlenmedi");
    const adim = () => {
      if (!kart.isConnected) { oynuyor = 0; return; }
      if (k >= son) { dur(true); return; }
      sec(satir, k + 1, false);
      oynuyor = setTimeout(adim, 1500);
    };
    oynuyor = setTimeout(adim, 1500);
    sec(satir, 0, false);
    oynatYaz();
  }
  function sec(i, j, listele = true) {
    dugmeler.get(`${satir}-${k}`)?.setAttribute("tabindex", "-1");
    dugmeler.get(`${satir}-${k}`)?.removeAttribute("aria-current");
    [satir, k] = [i, j];
    const d = dugmeler.get(`${i}-${j}`);
    d.setAttribute("tabindex", "0");
    d.setAttribute("aria-current", "true");
    govde.forEach((s, n) => s.classList.toggle("kohort__secili", n === i));
    kartCiz(); oynatYaz(); izleCiz();
    sehir?.sec(i, j, oynuyor > 0);
    if (listele) listeCiz();
  }

  /* --- Müşteriler --- */
  const liste = el("section", { class: "rfm__musteriler" });
  function listeCiz() {
    const g = kohortlar[satir], h = g.hucreler[k], gorulen = g.hucreler.filter((x) => x.durum !== "gozlenmedi");
    const izler = (u) => el("span", { class: "kohort__iz", role: "img", "aria-label": u.aylar.map((a) => kisaAy(g.hucreler[a].ay)).join(", ") }, gorulen.map((_, a) => el("i", { class: u.aylar.includes(a) ? "yanik" : null })));
    const ad = k ? `${uzunAy(g.ay)} grubu, ${uzunAy(h.ay)}${h.durum === "kismi" ? " (ay bitmedi)" : ""}` : `${uzunAy(g.ay)} grubu`;
    liste.replaceChildren(el("h2", { tabindex: "-1" }, ad), kayitListesi({
      baslik: ad, veri: { kayitlar: g.uyeler.map((u) => ({ ...u, musteri: u.no })), toplam: g.uyeler.length }, ipucu: "Müşteri adı", aranan: (u) => u.ad, bos: {},
      durumlar: k ? { donmeyen: [h.durum === "kismi" ? "Henüz almayan" : "O ay almayan", (u) => !u.aylar.includes(k)], donen: ["O ay alan", (u) => u.aylar.includes(k)], hic: ["İlk aydan sonra hiç almayan", (u) => u.aylar.length === 1] } : {}, ilk: k && h.pay < g.uyeler.length ? "donmeyen" : "",
      sutunlar: [{ ad: "Müşteri", yer: "kim", deger: kisiAdi }, { ad: `Aldığı aylar, ${kisaAy(g.ay)} ayından bugüne`, yer: "durum", deger: izler }, { ad: "En son aldığı ay", yer: "ne", deger: (u) => [el("span", { class: "kohort__son" }, "Son alış: "), uzunAy(g.hucreler[u.aylar.at(-1)].ay)] }]
    }));
  }
  function listeyeGit() { dur(true); liste.scrollIntoView({ block: "start", behavior: azalt.matches ? "auto" : "smooth" }); liste.querySelector("h2").focus({ preventScroll: true }); }

  /* --- Yerleşim --- */
  const m1 = ortalama[1]?.payda ? Math.round(oran(ortalama[1])) : null;
  const ust = () => el("div", { class: "kohort__ust" }, gecis, olcek, el("h2", {}, m1 === null ? "Geri dönüş gelecek ay ölçülür" : m1 ? `Yeni gelenlerin ${yuzdeninEki(m1)} ertesi ay geri geliyor` : "Yeni gelenlerden ertesi ay dönen olmadı"), el("p", {}, "Yüzde: o ay yeniden alanlar ÷ ilk aydaki kişi sayısı. Kutuya bas, kim olduklarını gör."));
  const anahtar = (sinif, ad) => el("span", {}, el("i", { class: sinif }), ad);
  const olcek = el("p", { class: "kohort__olcek" }, el("span", {}, "%0", el("span", { class: "kohort__renkler", "aria-hidden": "true" }, [0, 1, 2, 3, 4, 5, 6].map((b) => el("i", { class: `kohort__kutu--${b}` }))), "%50+"), anahtar("kohort__ornek kohort__ornek--kismi", "kısmi: ay bitmedi"), anahtar("kohort__ornek kohort__gelecek", "gözlenmedi: ay gelmedi"));
  const etiket = el("p", { class: "kohort__bosluk", "aria-hidden": "true" }, "gözlenmedi"), harita = el("div", { class: "kohort__harita" }, tablo, etiket, izlePano);
  const sahne = el("section", { class: "sahne kohort", "aria-label": "Geri dönüş haritası" }, ust(), el("p", { class: "kohort__kaydir", "aria-hidden": "true" }, "Sonraki aylar için yana kaydır"), harita, kart);
  const tanim = (ad, metin) => el("div", {}, el("dt", {}, ad), el("dd", {}, metin));
  const kurallar = el("section", { class: "kohort__kurallar" }, el("h2", {}, "Kohort haritası nasıl okunur?"), el("dl", {},
    tanim("Grup", "İlk geçerli siparişini aynı ayda veren kişiler. Tabloda bir satırdır."),
    tanim("M0, M1, M2", "M0 ilk sipariş ayı, M1 ertesi ay, M2 ondan sonraki aydır."),
    tanim("Yüzde", "O ay en az bir kez alan kişi ÷ grubun ilk aydaki kişi sayısı. Örnek: 200 kişiden 76 kişi, %38."),
    tanim("Bir kişi bir kez", "Aynı ay üç sipariş veren kişi de bir kişi sayılır."),
    tanim("%0", "Ay yaşandı, kimse geri dönmedi."),
    tanim("Kısmi ve gözlenmedi", "Kısmi ay sürüyor. Gözlenmeyen ay henüz gelmedi, sıfır demek değildir.")),
    el("p", {}, "İptal ve tam iade sayılmaz. Bir ay gelmeyen kişi kaybedilmiş sayılmaz, sonraki ay yeniden görünebilir. Ortalama satırı yalnızca bitmiş ayları toplar."));
  sec(satir, k);

  /* --- 3B şehir: tablo yerinde kalır, düğmeleri blokların üstüne taşınır. Dar ekranda ve WebGL2 yokken tablo görünür. --- */
  const genis = matchMedia("(min-width: 1060px) and (forced-colors: none)"), yillar = new Set(kohortlar.map((g) => g.ay.slice(0, 4)));
  const kapat = () => { sehir = null; sahne.classList.remove("kohort--sehir"); sahne.querySelector(".kohort__tuval")?.remove(); for (const d of dugmeler.values()) d.removeAttribute("style"); };
  function kur() {
    if (!genis.matches || sehir) return;
    sahne.classList.add("kohort--sehir");
    sehir = sehirKur({
      sahne, alan: harita, azalt: azalt.matches, bozuldu: kapat,
      veri: { boy, ortalama: ortalama.map((h, j) => (j && h.payda ? [yuzde(Math.round(oran(h))), `${sayi(h.pay)}/${sayi(h.payda)}`] : null)),
        satirlar: kohortlar.map((g) => ({ ad: yillar.size > 1 ? `${kisaAy(g.ay)} ’${g.ay.slice(2, 4)}` : kisaAy(g.ay), kisi: g.uyeler.length, hucreler: g.hucreler.map((h) => (h.durum === "gozlenmedi" ? null : { oran: oran(h), basamak: basamak(h), pay: h.pay, kismi: h.durum === "kismi" })) })) },
      yerles: (kutular) => {
        for (const [ad, d] of dugmeler) { const y = kutular.get(ad); Object.assign(d.style, { left: `${y.sol}px`, top: `${y.ust}px`, width: `${y.en}px`, height: `${y.boy}px`, clipPath: `polygon(${y.kose})` }); }
        const b = kutular.get(`${Math.round(boy * 0.72)}-${Math.round(boy * 0.68)}`);
        etiket.hidden = !b || boy < 4;
        if (b) Object.assign(etiket.style, { left: `${b.sol + b.en / 2}px`, top: `${b.ust + b.boy / 2}px` });
      }
    });
    if (!sehir) { kapat(); return; }
    sehir.sec(satir, k, false);
  }
  for (const [ad, d] of dugmeler) { d.addEventListener("pointerenter", () => sehir?.uzerinde(...ad.split("-").map(Number))); d.addEventListener("pointerleave", () => sehir?.uzerinde(-1)); }
  genis.addEventListener("change", () => { if (sahne.isConnected) (genis.matches ? kur : kapat)(); });
  kur();
  return [sahne, el("div", { class: "kamp__alt rfm__alt kohort__alt" }, kurallar, liste)];
}
