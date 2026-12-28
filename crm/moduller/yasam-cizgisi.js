// Yaşam çizgisi: seçilen yıl soldan sağa akar, her olay türü kendi şeridindedir. Dar ekranda yana kayar.
import { el, simge, sayi } from "../ortak.js";
import { sekil } from "./grafikler.js";
import { TURLER, gunAy, gunFarki, gunu, yili, sureKisa } from "./profil-olaylari.js";

const AYLAR = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const UST = 28, ALT = 30, EN_AZ = 760;
const yer = (e, stil) => { for (const [ad, d] of Object.entries(stil)) e.style[ad] = typeof d === "number" ? `${d}px` : d; return e; };

// p: profil verisi, olaylar: eskiden yeniye. sec(id) olayı açar, suz(tur) şeridi süzer.
export function yasamCizgisi({ p, olaylar, sec, suz }) {
  const kaydir = el("div", { class: "yc__kaydir" }), adlar = el("div", { class: "yc__adlar" }), ipucu = el("div", { class: "yc__ipucu", hidden: true, "aria-hidden": "true" });
  const kok = el("div", { class: "yc", role: "group", "aria-label": "Yaşam çizgisi. Sağ ve sol ok tuşlarıyla olaylar arasında gezilir.", onkeydown: tus }, kaydir, adlar, ipucu);
  let d = { yil: yili(p.simdi), secili: null, tur: "" }, en = 0, imler = new Map(), sap = null, boy = 0, uzerinde = null;
  let ucYaz = () => {};

  function tus(o) {
    const yon = { ArrowRight: 1, ArrowLeft: -1 }[o.key];
    if (!yon || !o.target.matches(".yc__im")) return;
    const sirali = olaylar.filter((x) => !d.tur || x.tur === d.tur), yeni = sirali[sirali.findIndex((x) => x.id === d.secili) + yon];
    if (!yeni) return;
    o.preventDefault();
    sec(yeni.id);
    imler.get(yeni.id)?.dugme.focus({ preventScroll: true });
  }

  function ciz() {
    const W = kok.clientWidth;
    if (!W) return;
    const dar = W < 700, bos = !olaylar.length, tam = dar ? Math.max(W, bos ? W : EN_AZ) : W;
    const kenar = parseFloat(getComputedStyle(kok.closest(".sahne")).paddingInlineStart) || 16;
    const R = dar ? 22 : W < 1000 ? 25 : 34, adEn = dar ? 0 : 188;
    const x0 = kenar + adEn + (dar ? 22 : R + 6), x1 = tam - kenar - (dar ? 26 : R);
    const bas = Date.parse(`${d.yil}-01-01T00:00:00+03:00`), sonu = Date.parse(`${d.yil + 1}-01-01T00:00:00+03:00`);
    const X = (z) => x0 + (Math.min(1, Math.max(0, (new Date(z) - bas) / (sonu - bas)))) * (x1 - x0);
    const pay = dar ? 26 : 0, boylar = dar ? { teklif: 34, siparis: 54, gorusme: 38, destek: 32, kampanya: 32 } : { teklif: 58, siparis: 96, gorusme: 58, destek: 58, kampanya: 56 };
    const S = {};
    let y = UST;
    for (const t of Object.keys(TURLER)) { S[t] = { y, boy: boylar[t] + pay, orta: y + pay + boylar[t] / 2 }; y += boylar[t] + pay; }
    const taban = y;
    boy = taban + ALT;

    const alan = el("div", { class: "yc__alan" });
    yer(alan, { width: tam, height: boy });
    kaydir.replaceChildren(alan);
    adlar.replaceChildren();
    const koy = (e, stil) => { alan.append(yer(e, stil)); return e; };
    const yazi = (metin, sinif = "") => el("span", { class: `yc__yazi ${sinif}` }, metin);
    const bu = olaylar.filter((o) => yili(o.zaman) === d.yil), simdiYil = d.yil === yili(p.simdi);
    const ilk = olaylar.length && olaylar[0].zaman < p.kayit ? olaylar[0].zaman : p.kayit; // kayıttan önceki olay taralı alanda kalmaz
    const kx = yili(ilk) < d.yil ? null : X(ilk), bx = simdiYil ? X(p.simdi) : x1, sol = dar ? 0 : kenar + adEn;

    Object.keys(TURLER).forEach((t, i) => koy(el("div", { class: i % 2 ? "yc__serit" : "yc__serit yc__serit--dolu" }), { top: S[t].y, height: S[t].boy }));
    if (kx !== null && kx - sol > 3) koy(el("div", { class: kx - sol > 420 || bos ? "yc__once yc__once--genis" : "yc__once" }, kx - sol > 84 && !(dar && bos) ? el("span", {}, "Kayıt öncesi") : null), { left: sol, width: kx - sol, top: UST, height: taban - UST });

    const zemin = sekil("svg", { class: "yc__zemin", width: tam, height: boy, "aria-hidden": "true" });
    const cizgi = (sinif, xa, xb, ya, yb) => zemin.append(sekil("line", { class: sinif, x1: xa, x2: xb, y1: ya, y2: yb }));
    alan.append(zemin);
    const ayAra = Math.ceil(34 / ((x1 - x0) / 12)); // dar çizimde ay adları seyrelir
    const aylar = AYLAR.map((ad, a) => {
      const x = X(`${d.yil}-${String(a + 1).padStart(2, "0")}-01T00:00:00+03:00`);
      if (a) cizgi("yc__ayrac", x, x, UST, taban);
      return koy(el("span", { class: "yc__ay", "aria-hidden": "true" }, a % ayAra ? "" : ad), { left: X(`${d.yil}-${String(a + 1).padStart(2, "0")}-15T12:00:00+03:00`), top: 2 });
    });
    if (!bos) for (const t of Object.keys(TURLER)) if (t !== "kampanya" || bu.some((o) => o.tur === t)) cizgi("yc__eksen", kx ?? x0, bx, S[t].orta, S[t].orta);
    if (simdiYil) cizgi("yc__bugun", bx, bx, UST, taban + 5);

    // Dairenin alanı tutarla (tutar görmeyen rolde adetle) büyür; ölçek bütün yıllarda aynıdır.
    const hepsi = olaylar.filter((o) => o.tur === "siparis"), siparisler = bu.filter((o) => o.tur === "siparis"), enCok = Math.max(1, ...hepsi.map((o) => o.olcu)), enBuyuk = siparisler.find((o) => o.olcu === enCok);
    const yaricap = (o) => Math.max(5, R * Math.sqrt(o.olcu / enCok));
    for (const t of bu) { // siparişe dönen teklif, siparişine bağlanır
      const s = t.siparis && siparisler.find((o) => o.k === t.siparis);
      if (!s) continue;
      const a = X(t.zaman), b = X(s.zaman), ya = S.teklif.orta + 9, yb = S.siparis.orta - yaricap(s), o = (ya + yb) / 2;
      zemin.append(sekil("path", { class: "yc__bag", d: `M${a} ${ya} C${a} ${o} ${b} ${o} ${b} ${yb}` }));
    }
    const sonGecerli = hepsi.filter((o) => o.k.gecerli).at(-1), sessiz = sonGecerli ? gunFarki(sonGecerli.zaman, p.simdi) : 0;
    if (simdiYil && sessiz >= 90) {
      const a = (siparisler.length ? X(siparisler.at(-1).zaman) + yaricap(siparisler.at(-1)) : x0) + 10, e = koy(yazi(`${sayi(sessiz)} gündür sipariş yok`, "yc__yazi--kutu"), { top: S.siparis.orta - 10 });
      if (bx - a > e.offsetWidth + 24) { cizgi("yc__sessiz", a, bx - 6, S.siparis.orta, S.siparis.orta); yer(e, { left: (a + bx - e.offsetWidth) / 2 }); } else e.remove();
    }

    imler = new Map();
    const destekler = bu.filter((o) => o.tur === "destek");
    const sonYer = {};
    // Büyük daire önce çizilir, üstüne gelen küçük sipariş görünür ve basılır kalır.
    for (const o of [...bu.filter((o) => o.tur !== "siparis"), ...siparisler.toSorted((a, b) => b.olcu - a.olcu)]) {
      let y = S[o.tur].orta;
      let x = X(o.zaman), g = 26, h = 26, sinif = `yc__im yc__im--${o.tur}`, ic = null;
      if (o.tur === "siparis") {
        g = h = 2 * yaricap(o);
        const suren = o.k.gecerli && o.k.asama !== "teslim_edildi";
        if (!o.k.gecerli) sinif += " yc__im--iptal"; else if (suren) sinif += " yc__im--suren";
        if (o === enBuyuk && R > 30 && !suren && o.k.gecerli) { const e = koy(yazi(o.yazi, "yc__yazi--daire"), { top: S.siparis.orta - 10 }); e.dataset.tur = "siparis"; if (e.offsetWidth > g - 6 || siparisler.some((q) => q !== o && Math.abs(X(q.zaman) - x) < e.offsetWidth / 2 + yaricap(q) + 2)) e.remove(); else yer(e, { left: x - e.offsetWidth / 2 }); }
      } else if (o.tur === "teklif" && o.siparis) sinif += " yc__im--oldu";
      else if (o.tur === "gorusme" || o.tur === "kampanya") { 
        g = h = dar ? 24 : 30; ic = simge(o.isim);
        const once = sonYer[o.tur], kay = dar ? 6 : 10; // yakın iki işaret biri yukarı biri aşağı kayar
        if (once && x - once.x < g * 0.8) { if (!once.kay) { once.kay = -kay; once.i.y -= kay; once.i.dugme.style.top = `${once.i.y}px`; } y -= Math.sign(once.kay) * kay; }
        sonYer[o.tur] = { x, kay: y - S[o.tur].orta };
      }
      else if (o.tur === "destek") {
        const bitis = o.k.cozum ? X(o.k.cozum) : bx;
        g = Math.max(8, bitis - x);
        h = dar ? 18 : 24;
        const e = koy(yazi(`${sureKisa(new Date(o.k.cozum ?? p.simdi) - new Date(o.zaman))}${o.k.cozum ? "" : ", açık"}`), { top: S.destek.orta - 10 }), sag = x + g + 7, l = sag + e.offsetWidth > (x < bx - 24 ? bx - 6 : tam - 8) ? x - 7 - e.offsetWidth : sag;
        e.dataset.tur = "destek";
        yer(e, { left: l });
        if (destekler.some((q) => q !== o && X(q.zaman) > l - 8 && X(q.zaman) < l + e.offsetWidth + 8)) e.remove(); // komşusunun üstüne yazmaz
        x += g / 2;
      }
      const dugme = koy(el("button", { class: sinif, type: "button", tabindex: "-1", "data-id": o.id, "aria-label": [`${gunAy(o.zaman)}, ${TURLER[o.tur][0]}: ${o.ad}`, o.yazi, o.son].filter(Boolean).join(", "), onclick: () => sec(o.id) }, ic), { left: x, top: y, width: g, height: h });
      imler.set(o.id, { dugme, x, y, r: h / 2, o });
      if (sonYer[o.tur]) sonYer[o.tur].i = imler.get(o.id);
    }

    // Küçük işarete tam basmak gerekmez: şeritte en yakın olay seçilir.
    for (const t of Object.keys(TURLER)) {
      const yakin = (o) => {
        const k = alan.getBoundingClientRect(), x = o.clientX - k.left, y = o.clientY - k.top;
        let id = null, uzak = 30;
        for (const [no, i] of imler) if (i.o.tur === t) {
          const u = Math.hypot(i.x - x, i.y - y), f = t === "siparis" && u <= i.r ? i.r / 1000 : Math.abs(i.x - x) + Math.abs(i.y - y) / 100; // iç içe dairelerde küçük olan seçilir
          if (f < uzak) { uzak = f; id = no; }
        }
        return id;
      };
      koy(el("div", { class: "yc__dokun", onpointermove: (o) => { if (o.pointerType === "mouse") goster(yakin(o)); }, onpointerleave: () => goster(null), onclick: (o) => { const id = yakin(o); if (id) sec(id); } }), { left: sol, right: 0, top: S[t].y, height: S[t].boy });
    }

    const NOT = { teklif: "Çizgi: sipariş oldu", siparis: `Büyüklük: ${p.tutar ? "tutar" : dar ? "adet" : "ürün adedi"}`, destek: "Sayı: çözüm süresi" };
    Object.entries(TURLER).forEach(([t, [ad, isim]], i) => {
      const n = bu.filter((o) => o.tur === t).length, sinif = i % 2 ? "yc__ad" : "yc__ad yc__ad--dolu", ic = [simge(isim), el("span", {}, ad), n ? el("b", {}, sayi(n)) : null];
      adlar.append(dar ? yer(el("p", { class: sinif }, ic, n && NOT[t] ? el("small", {}, NOT[t]) : null), { left: kenar - 8, top: S[t].y + 2, height: 24 })
        : yer(el("button", { class: sinif, type: "button", "data-tur": t, onclick: () => suz(d.tur === t ? "" : t) }, ic, n && NOT[t] ? el("small", {}, NOT[t]) : null), { left: kenar - 8, top: S[t].y + 4, height: S[t].boy - 8, width: adEn - 4 }));
    });
    if (!bos && !bu.some((o) => o.tur === "kampanya")) { const e = koy(yazi("Kampanya kaydı yok", "yc__yazi--serit"), { top: S.kampanya.orta - 10 }); yer(e, { left: Math.min((kx ?? x0) + 14, tam - e.offsetWidth - 12) }); }
    if (kx !== null) { const e = koy(yazi(bos && gunu(p.kayit) === gunu(p.simdi) ? "Bugün kaydedildi" : `${gunAy(ilk)}, ${ilk === p.kayit ? "müşteri kaydı" : "ilk olay"}`, "yc__yazi--taban"), { top: taban + 8 }); yer(e, { left: Math.min(tam - kenar - e.offsetWidth, Math.max(sol + 4, kx + 8)) }); }
    if (simdiYil && !bos) {
      const e = koy(yazi("Bugün"), { top: 2 });
      yer(e, { left: Math.min(tam - 6 - e.offsetWidth, bx - 8) });
      for (const a of aylar) if (a.offsetLeft + a.offsetWidth / 2 > e.offsetLeft - 5 && a.offsetLeft - a.offsetWidth / 2 < e.offsetLeft + e.offsetWidth + 5) a.remove();
    }
    sap = koy(el("div", { class: "yc__sap", hidden: true }), {});
    kenarlar();
    isaretle(true);
  }

  // Yana kayan çizimde devamı olan kenar solar.
  function kenarlar() {
    kok.classList.toggle("yc--sol", kaydir.scrollLeft > 4);
    kok.classList.toggle("yc--sag", kaydir.scrollLeft + kaydir.clientWidth < kaydir.scrollWidth - 4);
  }

  function goster(id) {
    if (uzerinde === id) return;
    imler.get(uzerinde)?.dugme.classList.remove("yc__im--uzerinde");
    uzerinde = id;
    const i = imler.get(id);
    ipucu.hidden = !i;
    if (!i) return;
    i.dugme.classList.add("yc__im--uzerinde");
    ipucu.replaceChildren(el("strong", {}, i.o.yazi ?? i.o.ad), `${gunAy(i.o.zaman)}, ${i.o.yazi ? i.o.ad : i.o.alt}`);
    const yari = ipucu.offsetWidth / 2, x = i.x - kaydir.scrollLeft;
    yer(ipucu, { top: i.y - i.r - 10, left: Math.min(kok.clientWidth - yari - 8, Math.max(yari + 8, x)) });
  }

  function isaretle(kaydirmasiz = false) {
    for (const [id, { dugme, o }] of imler) {
      const bu = id === d.secili;
      if (bu) dugme.setAttribute("aria-current", "true"); else dugme.removeAttribute("aria-current");
      dugme.tabIndex = bu ? 0 : -1;
      dugme.classList.toggle("yc__im--sonuk", Boolean(d.tur) && o.tur !== d.tur && !bu);
    }
    if (imler.size && !imler.has(d.secili)) [...imler.values()].at(-1).dugme.tabIndex = 0;
    for (const e of kaydir.querySelectorAll(".yc__yazi[data-tur]")) e.classList.toggle("yc__yazi--sonuk", Boolean(d.tur) && e.dataset.tur !== d.tur);
    for (const e of kaydir.querySelectorAll(".yc__bag")) e.classList.toggle("yc__bag--sonuk", Boolean(d.tur) && !["teklif", "siparis"].includes(d.tur));
    for (const b of adlar.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.tur === d.tur));
    const i = imler.get(d.secili);
    sap.hidden = !i;
    if (i) {
      yer(sap, { left: i.x, top: i.y + i.r, height: boy - i.y - i.r + 4 });
      const x = i.x - kaydir.scrollLeft, gorunur = x > 40 && x < kok.clientWidth - 40;
      if (!gorunur) kaydir.scrollTo({ left: i.x - kok.clientWidth * 0.7, behavior: kaydirmasiz || matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
    ucYaz(i ? i.x - kaydir.scrollLeft : null);
  }

  kaydir.addEventListener("scroll", () => { goster(null); kenarlar(); const i = imler.get(d.secili); ucYaz(i ? i.x - kaydir.scrollLeft : null); }, { passive: true });
  new ResizeObserver(() => { if (kok.clientWidth !== en) { en = kok.clientWidth; ciz(); } }).observe(kok);
  document.fonts?.ready.then(() => { if (kok.isConnected) ciz(); });

  return {
    kok,
    // uc(x): açılan kutunun sivri ucu seçili olayın altında durur; x çizginin sol kenarına göredir, null ise uç gizlenir.
    ucBagla(is) { ucYaz = is; },
    guncelle(yeni) {
      const yilDegisti = yeni.yil !== undefined && yeni.yil !== d.yil;
      d = { ...d, ...yeni };
      if (!en) return;
      if (yilDegisti) ciz(); else isaretle();
    }
  };
}
