// Yaşam çizgisi: seçilen yılın ay ay okunan grafiği. Üstte sipariş sütunları, altında aynı aylara hizalı olay satırları.
import { el, simge, sayi, lira } from "../ortak.js";
import { TURLER, gunAy, gunFarki, gunu, yili } from "./profil-olaylari.js";

const AYLAR = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const AY_ADLARI = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
// Olay satırları. İptal ve iade satış sayılmadığı için sütuna değil, kendi satırına yazılır.
const SATIRLAR = { teklif: ["Teklif istedi", "teklifler"], iptal: ["İptal, iade", "iptal"], gorusme: ["Görüştük", "telefon"], destek: ["Destek istedi", "destek"], kampanya: ["Kampanya aldı", "kampanyalar"] };
const SESSIZ = 60; // bu kadar gün sipariş gelmezse grafikte ve cümlede söylenir
const yer = (e, stil) => { for (const [ad, d] of Object.entries(stil)) e.style[ad] = typeof d === "number" ? `${d}px` : d; return e; };
const ayi = (z) => Number(gunu(z).slice(5, 7)) - 1;
const satiri = (o) => (o.tur === "siparis" ? (o.k.gecerli ? null : "iptal") : o.tur);

// Grafiğin üstündeki tek cümle: rakamı görmeden de yılın nasıl geçtiği anlaşılır.
export function yilinOzeti(p, olaylar, yil) {
  const bu = olaylar.filter((o) => yili(o.zaman) === yil), alis = bu.filter((o) => o.tur === "siparis" && o.k.gecerli);
  if (!olaylar.length) return "Henüz teklif, sipariş ya da görüşme yok.";
  if (!alis.length) return bu.length ? "Bu yıl geçerli siparişi yok." : "Bu yıl olay yok.";
  const ay = Array(12).fill(0), toplam = alis.reduce((t, o) => t + o.olcu, 0);
  for (const o of alis) ay[ayi(o.zaman)] += o.olcu;
  const enCok = ay.indexOf(Math.max(...ay)), dolu = ay.filter(Boolean).length;
  const aldi = `${sayi(alis.length)} siparişle ${p.tutar ? `${lira(toplam)} harcadı` : `${sayi(toplam)} ürün aldı`}.`, sessiz = yil === yili(p.simdi) ? gunFarki(alis.at(-1).zaman, p.simdi) : 0;
  if (sessiz >= SESSIZ) return `${sayi(sessiz)} gündür sipariş vermedi. Öncesinde ${aldi}`; // asıl haber önce söylenir
  return `${aldi}${dolu > 1 ? ` En çok ${AY_ADLARI[enCok]} ayında aldı.` : ""}`;
}

// p: profil verisi, olaylar: eskiden yeniye. sec(id) olayı açar, suz(tur) satırı süzer.
export function yasamCizgisi({ p, olaylar, sec, suz }) {
  const alan = el("div", { class: "yc__alan" }), ipucu = el("div", { class: "yc__ipucu", hidden: true, "aria-hidden": "true" });
  const kok = el("div", { class: "yc", role: "group", "aria-label": "Yılın olayları. Sağ ve sol ok tuşlarıyla olaylar arasında gezilir.", onkeydown: tus }, alan, ipucu);
  let d = { yil: yili(p.simdi), secili: null, tur: "" }, en = 0, imler = new Map(), serit = null, canli = true;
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

  const adi = (o) => [`${gunAy(o.zaman)}, ${TURLER[o.tur][0]}: ${o.ad}`, o.yazi, o.son].filter(Boolean).join(", ");
  function ipucuBagla(dugme, x, ust, baslik, alt) {
    dugme.addEventListener("pointerenter", (o) => {
      if (o.pointerType !== "mouse") return;
      ipucu.replaceChildren(el("strong", {}, baslik()), alt());
      ipucu.hidden = false;
      const yari = ipucu.offsetWidth / 2;
      yer(ipucu, { top: ust - 8, left: Math.min(kok.clientWidth - yari - 4, Math.max(yari + 4, x)) });
    });
    dugme.addEventListener("pointerleave", () => { ipucu.hidden = true; });
  }

  function ciz() {
    const W = kok.clientWidth;
    if (!W) return;
    const dar = W < 640, kenar = dar ? 0 : 172, ayEn = (W - kenar) / 12, X = (a) => kenar + ayEn * (a + 0.5);
    const bu = olaylar.filter((o) => yili(o.zaman) === d.yil), simdiYil = d.yil === yili(p.simdi), sonAy = simdiYil ? ayi(p.simdi) : 11;
    const alislar = bu.filter((o) => o.tur === "siparis" && o.k.gecerli), toplam = Array(12).fill(0);
    for (const o of alislar) toplam[ayi(o.zaman)] += o.olcu;
    // Ölçek bütün yıllarda aynıdır, yıl değişince sütunlar karşılaştırılabilir kalır.
    const aylik = new Map();
    for (const o of olaylar) if (o.tur === "siparis" && o.k.gecerli) { const a = gunu(o.zaman).slice(0, 7); aylik.set(a, (aylik.get(a) ?? 0) + o.olcu); }
    const enCok = Math.max(1, ...aylik.values()), UST = olaylar.length ? (dar ? 56 : 30) : 0, BOY = !olaylar.length ? 64 : dar ? 140 : 180, taban = UST + BOY;
    const ilk = olaylar.length && olaylar[0].zaman < p.kayit ? olaylar[0].zaman : p.kayit, ilkAy = yili(ilk) < d.yil ? 0 : yili(ilk) > d.yil ? 12 : ayi(ilk);

    alan.replaceChildren();
    alan.classList.toggle("yc__alan--gelis", canli);
    imler = new Map();
    const koy = (e, stil) => { alan.append(yer(e, stil)); return e; };
    serit = koy(el("div", { class: "yc__serit", hidden: true }), { top: 0, width: ayEn });

    /* Ay adları ve sütunlar */
    const bin = p.tutar && ayEn < 62; // dar sütunda tutar bin lira olarak yazar
    const kisa = (n) => (!p.tutar ? sayi(n) : !bin ? lira(n) : sayi(n / 100000, n < 1000000 ? 1 : 0));
    const govde = Math.min(dar ? 20 : 40, ayEn - 6);
    AYLAR.forEach((ad, a) => {
      const simdi = simdiYil && a === sonAy;
      koy(el("span", { class: ["yc__ay", (a < ilkAy && ilkAy * ayEn >= 104) || a > sonAy ? "yc__ay--disi" : ""].join(" "), "aria-hidden": "true", "data-ay": a }, ayEn < 34 ? ad[0] : ad), { left: X(a), top: taban + 8 });
      if (simdi) koy(el("span", { class: "yc__buay", "aria-hidden": "true" }, "bu ay"), { left: X(a), top: taban + 28 });
      const ayin = alislar.filter((o) => ayi(o.zaman) === a);
      if (!ayin.length) return;
      // Küçük bloğa tam basmak gerekmez: ayın sütununda en yakın sipariş açılır.
      koy(el("div", { class: "yc__sutun", onclick: (olay) => { const y = olay.clientY - alan.getBoundingClientRect().top; sec(ayin.map((o) => { const b = imler.get(o.id).dugme; return [Math.abs(b.offsetTop + b.offsetHeight / 2 - y), o.id]; }).sort((x, z) => x[0] - z[0])[0][1]); } }), { left: X(a) - ayEn / 2, top: UST - 24, width: ayEn, height: BOY + 56 });
      const bosluk = 3, enAz = Math.min(8, (BOY - bosluk * ayin.length) / ayin.length);
      const boylar = ayin.map((o) => Math.max(enAz, (BOY * o.olcu) / enCok - bosluk)), tasan = boylar.reduce((t, b) => t + b + bosluk, 0) / BOY, oran = Math.max(1, tasan);
      let alt = taban;
      ayin.forEach((o, i) => {
        const h = boylar[i] / oran;
        alt -= h;
        const suren = o.k.asama !== "teslim_edildi";
        const b = koy(el("button", { class: `yc__im yc__im--siparis${suren ? " yc__im--suren" : ""}${i === ayin.length - 1 ? " yc__im--tepe" : ""}`, type: "button", tabindex: "-1", "data-id": o.id, "aria-label": adi(o), onclick: () => sec(o.id) }), { left: X(a) - govde / 2, top: alt, width: govde, height: h, animationDelay: `${120 + a * 40 + i * 70}ms` });
        ipucuBagla(b, X(a), alt, () => o.yazi, () => `${gunAy(o.zaman)}, ${o.ad}${suren ? `, ${o.son.toLocaleLowerCase("tr")}` : ""}`);
        imler.set(o.id, { dugme: b, x: X(a), a, idler: [o.id] });
        alt -= bosluk;
      });
      koy(el("span", { class: a === toplam.indexOf(Math.max(...toplam)) ? "yc__deger yc__deger--cok" : "yc__deger", "aria-hidden": "true" }, kisa(toplam[a])), { left: X(a), top: alt - 22, animationDelay: `${420 + a * 40}ms` });
    });
    koy(el("div", { class: "yc__taban" }), { left: kenar, right: 0, top: taban });

    /* Boş aylar neden boş: kayıttan önce ya da uzun süredir alışveriş yok */
    const not = (metin, bas, son) => {
      if (son - bas < 1) return;
      const e = koy(el("span", { class: "yc__not" }, metin), { left: kenar + bas * ayEn + 6, width: (son - bas) * ayEn - 12, bottom: 0 });
      yer(e, { bottom: "auto", top: taban - e.offsetHeight - 12 });
      if ((son - bas) * ayEn < 104) e.remove();
    };
    if (!olaylar.length) not("Sipariş verdikçe her ay burada bir sütun olur.", 0, 12);
    else {
      if (ilkAy > 0 && ilkAy < 12) not(`${gunAy(ilk)} öncesi kayıt yok`, 0, ilkAy);
      const sonGecerli = olaylar.filter((o) => o.tur === "siparis" && o.k.gecerli).at(-1), sessiz = sonGecerli ? gunFarki(sonGecerli.zaman, p.simdi) : 0;
      if (simdiYil && sessiz >= SESSIZ) not(`${sayi(sessiz)} gündür sipariş yok`, yili(sonGecerli.zaman) < d.yil ? 0 : ayi(sonGecerli.zaman) + 1, sonAy + 1);
    }
    const ad1 = p.tutar ? `Aylık harcama${bin && alislar.length ? ", bin ₺" : ""}` : "Aylık ürün adedi";
    if (dar && olaylar.length) koy(el("p", { class: "yc__ad", "data-tur": "siparis" }, simge("siparisler"), el("span", {}, ad1)), { left: 0, top: 0, height: 24 });
    if (!dar) koy(el("button", { class: "yc__ad yc__ad--ana", type: "button", "data-tur": "siparis", onclick: () => suz(d.tur === "siparis" ? "" : "siparis") }, simge("siparisler"), el("span", {}, ad1), el("small", {}, "Her blok bir sipariş")), { left: 0, top: taban - 52, width: kenar - 12, height: 52 });

    /* Olay satırları: yalnızca bu yıl kaydı olan türler çizilir */
    let y = taban + 54;
    const satirBoy = dar ? 62 : 48, cap = dar ? Math.min(26, ayEn - 2) : 32;
    for (const [t, [ad, isim]] of Object.entries(SATIRLAR)) {
      const bunlar = bu.filter((o) => satiri(o) === t);
      if (!bunlar.length) continue;
      const tur = t === "iptal" ? "siparis" : t, orta = y + (dar ? 42 : satirBoy / 2);
      koy(el("div", { class: "yc__ayrac" }), { left: 0, right: 0, top: y });
      koy(dar ? el("p", { class: "yc__ad", "data-tur": tur }, simge(isim), el("span", {}, ad)) : el("button", { class: "yc__ad", type: "button", "data-tur": tur, onclick: () => suz(d.tur === tur ? "" : tur) }, simge(isim), el("span", {}, ad)),
        { left: 0, top: y + (dar ? 4 : 2), width: dar ? W : kenar - 12, height: dar ? 22 : satirBoy - 4 });
      for (let a = 0; a < 12; a++) {
        const ayin = bunlar.filter((o) => ayi(o.zaman) === a);
        if (!ayin.length) continue;
        // Aynı ayda birden çok olay varsa yan yana, sığmıyorsa tek yuvarlakta sayısıyla durur; bastıkça sırayla açılır.
        const yanYana = ayin.length * (cap + 2) <= ayEn, gruplar = yanYana ? ayin.map((o) => [o]) : [ayin];
        gruplar.forEach((g, i) => {
          const son = g.at(-1), x = X(a) + (i - (gruplar.length - 1) / 2) * (cap + 2);
          const acik = t === "destek" && g.some((o) => !o.k.cozum);
          const b = koy(el("button", { class: `yc__im yc__im--${t}${acik ? " yc__im--acik" : ""}`, type: "button", tabindex: "-1", "data-id": son.id, "aria-label": g.length > 1 ? `${AY_ADLARI[a]}, ${ad}: ${sayi(g.length)} kayıt. Bastıkça sırayla açılır.` : adi(son), onclick: () => { const k = g.findIndex((o) => o.id === d.secili); sec(g[k > 0 ? k - 1 : g.length - 1].id); } },
            g.length > 1 ? el("b", {}, sayi(g.length)) : simge(isim)), { left: x - cap / 2, top: orta - cap / 2, width: cap, height: cap, animationDelay: `${380 + a * 40}ms` });
          ipucuBagla(b, x, orta - cap / 2, () => (g.length > 1 ? `${sayi(g.length)} kayıt` : t === "iptal" ? `${son.yazi}, ${son.son.toLocaleLowerCase("tr")}` : son.ad), () => (g.length > 1 ? `${AY_ADLARI[a]}, ${ad.toLocaleLowerCase("tr")}` : `${gunAy(son.zaman)}, ${t === "iptal" ? son.ad : son.alt}`));
          for (const o of g) imler.set(o.id, { dugme: b, x, a, idler: g.map((k) => k.id) });
        });
      }
      y += satirBoy;
    }
    const dip = [dar && alislar.length ? "Her blok bir sipariş." : "", alislar.some((o) => o.k.asama !== "teslim_edildi") ? "Çizgili blok henüz teslim edilmedi." : ""].filter(Boolean).join(" ");
    yer(serit, { height: y });
    if (dip) { const e = koy(el("p", { class: "yc__dip" }, dip), { left: kenar ? kenar + 6 : 0, right: 0, top: y + 6 }); y += e.offsetHeight + 8; }
    yer(alan, { height: y + 14 });
    canli = false;
    isaretle();
  }

  function isaretle() {
    const secili = imler.get(d.secili);
    for (const { dugme, idler } of imler.values()) {
      const bu = idler.includes(d.secili), tur = olaylar.find((o) => o.id === idler[0]).tur;
      if (bu) dugme.setAttribute("aria-current", "true"); else dugme.removeAttribute("aria-current");
      dugme.tabIndex = bu ? 0 : -1;
      dugme.classList.toggle("yc__im--sonuk", Boolean(d.tur) && tur !== d.tur && !bu);
    }
    if (imler.size && !secili) [...imler.values()].at(-1).dugme.tabIndex = 0;
    for (const e of alan.querySelectorAll(".yc__ad")) { if (e.matches("button")) e.setAttribute("aria-pressed", String(e.dataset.tur === d.tur)); e.classList.toggle("yc__ad--sonuk", Boolean(d.tur) && e.dataset.tur !== d.tur); }
    for (const e of alan.querySelectorAll("[data-ay]")) e.classList.toggle("yc__ay--secili", Number(e.dataset.ay) === secili?.a);
    serit.hidden = !secili;
    if (secili) yer(serit, { left: secili.dugme.matches(".yc__im--siparis") ? secili.x - serit.offsetWidth / 2 : alan.clientWidth - (12 - secili.a) * serit.offsetWidth });
    ucYaz(secili ? secili.x : null);
  }

  new ResizeObserver(() => { if (kok.clientWidth !== en) { en = kok.clientWidth; ciz(); } }).observe(kok);

  return {
    kok,
    // uc(x): açılan kutunun sivri ucu seçili olayın altında durur; x grafiğin sol kenarına göredir, null ise uç gizlenir.
    ucBagla(is) { ucYaz = is; },
    guncelle(yeni) {
      const yilDegisti = yeni.yil !== undefined && yeni.yil !== d.yil;
      d = { ...d, ...yeni };
      ipucu.hidden = true;
      if (!en) return;
      if (yilDegisti) { canli = true; ciz(); } else isaretle();
    }
  };
}
