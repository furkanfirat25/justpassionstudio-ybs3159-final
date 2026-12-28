// Baskı masası: siparişin ürünü kendi kumaşında, üstünde müşterinin tasarımı ve baskı ölçüsüyle durur. Kurallar sunucudadır (kurallar/tasarim.mjs).
import { el, simge, formAlani, pencereAc, sayi } from "../ortak.js";
import { KALIP, BASKI, BEDENLER, kumasAdi, tamTarih } from "./profil-olaylari.js";
import { giysi, baskiyiKoy, baskiYeri, ilkYer, yerler, yerAdi, tasarimAdresi, YUZ } from "./giysi.js";

export const DOSYA_TURU = "image/png,image/jpeg,image/webp", EN_COK_BAYT = 8 * 1024 * 1024;
const YER_ADI = { orta: "Orta", "sol-gogus": "Sol göğüs", "sag-gogus": "Sağ göğüs" };
const azHareket = matchMedia("(prefers-reduced-motion: reduce)");
const ayAdi = new Intl.DateTimeFormat("tr-TR", { month: "long", year: "numeric", timeZone: "Europe/Istanbul" });
const YAZDIR_DPI = 150; // bunun altında baskı bulanık çıkabilir
const dpi = (t) => Math.round(t.px / (t.en / 2.54));

// Seçilen dosyayı sunucunun beklediği biçime çevirir; ölçüsünü de okur. Hata mesajını fırlatır.
export async function dosyaOku(f) {
  if (!DOSYA_TURU.split(",").includes(f.type)) throw new Error("PNG, JPG ya da WebP bir görsel seç.");
  if (f.size > EN_COK_BAYT) throw new Error("Dosya 8 MB'tan büyük. Daha küçük bir kopyasını seç.");
  const adres = await new Promise((ok, hata) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => hata(new Error("Dosya okunamadı. Yeniden seç.")); r.readAsDataURL(f); });
  // Güvenlik başlığı data: adresli görseli engeller; ölçü bu yüzden doğrudan dosyadan okunur.
  let olcu;
  try { const r = await createImageBitmap(f); olcu = { px: r.width, boy: r.height }; r.close(); } catch { throw new Error("Bu dosya görsel olarak açılamadı. Başka bir kopyasını seç."); }
  return { ad: f.name, veri: adres.slice(adres.indexOf(",") + 1), ...olcu };
}

export function baskiMasasi({ yap, durum, ac }) {
  let s, yuz = "", cesit = 0, yakin = false, taslak = null, kapsar = null;
  const sahne = el("section", { class: "masa__sahne", "aria-label": "Ürün ve baskı" }), kart = el("section", { class: "masa__kart", "aria-label": "Tasarım" });

  const cesitler = () => { const g = new Map(); for (const k of s.kalemler) g.set(`${k.kalip}|${k.renk}`, k); return [...g.values()]; };
  const urun = () => cesitler()[cesit] ?? cesitler()[0];
  const secili = () => s.tasarimlar.find((t) => t.yuz === yuz) ?? null;
  const degisir = () => Boolean(s.sonraki);
  // Siparişte ortası kapalı bir kalıp varsa (polo, fermuar) ön orta hiçbirine seçilemez.
  const olurYerler = () => cesitler().map((k) => yerler(k.kalip, yuz)).reduce((a, b) => a.filter((y) => b.includes(y)));
  const surum = () => secili()?.surum ?? null;
  const ilk = (t) => ilkYer(cesitler()[0].kalip, yuz, t, olurYerler()[0]);

  /* --- Sahne --- */
  let govde, olcuEn, olcuUst;
  function olculeriYaz(t) {
    const y = baskiyiKoy(govde.querySelector(".giysi__baski"), urun().kalip, yuz, t);
    Object.assign(olcuEn.style, { left: `${y.sol}%`, top: `${y.ust + y.boy + 2}%`, width: `${y.en}%` });
    olcuEn.replaceChildren(el("span", {}, `${t.en} cm`));
    Object.assign(olcuUst.style, { top: `${y.yaka}%`, height: `${Math.max(0, y.ust - y.yaka)}%`, "--uzan": `${86 - y.sol - y.en}%` });
    olcuUst.replaceChildren(el("span", {}, `yakadan ${t.ust} cm`));
    olcuUst.hidden = t.ust < 2;
    return y;
  }
  function sahneCiz(donerek) {
    const t = taslak ?? secili(), k = urun(), ad = `${KALIP[k.kalip]}, ${kumasAdi(k.renk)}, ${yuz === "on" ? "önden" : "arkadan"} görünüm. ${t ? `${t.ad}, ${yerAdi({ ...t, yuz })}, ${t.en} cm.` : "Tasarım yok."}`;
    govde = giysi({ kalip: k.kalip, renk: k.renk, yuz, tasarim: t, ad, kenar: true });
    olcuEn = el("i", { class: "masa__olcu masa__olcu--en", "aria-hidden": "true" });
    olcuUst = el("i", { class: "masa__olcu masa__olcu--ust", "aria-hidden": "true" });
    if (t) {
      govde.append(olcuEn, olcuUst);
      const y = olculeriYaz(t);
      govde.style.transformOrigin = `${y.sol + y.en / 2}% ${y.ust + y.boy / 2}%`;
    }
    const bos = !t && degisir() ? el("div", { class: "masa__bos" }, el("p", {}, yuz === "on" ? "Ön yüz boş" : "Arka yüz boş"), el("button", { class: "dugme dugme--dolu", type: "button", onclick: sec }, simge("arti"), "Tasarım ekle")) : null;
    kapsar = el("div", { class: yakin && t ? "masa__urun masa__urun--yakin" : "masa__urun", "data-kumas": ["beyaz", "kemik-krem"].includes(k.renk) ? "acik" : "koyu" }, govde);
    const yuzDugmesi = (y) => el("button", { type: "button", "aria-pressed": String(y === yuz), onclick: () => { if (y !== yuz) cevir(y); } }, giysi({ kalip: k.kalip, renk: k.renk, yuz: y, tasarim: s.tasarimlar.find((x) => x.yuz === y) ?? null }), YUZ[y]);
    const l = cesitler();
    sahne.replaceChildren(...[
      kapsar, bos,
      el("div", { class: "masa__yuzler", role: "group", "aria-label": "Yüz" }, yuzDugmesi("on"), yuzDugmesi("arka")),
      l.length > 1 ? el("div", { class: "masa__cesitler", role: "group", "aria-label": "Siparişteki ürünler" }, l.map((x, i) => el("button", { type: "button", "aria-pressed": String(i === cesit), "aria-label": `${KALIP[x.kalip]}, ${kumasAdi(x.renk)}`, onclick: () => { cesit = i; sahneCiz(); kartCiz(); sahne.querySelectorAll(".masa__cesitler button")[i].focus({ preventScroll: true }); } }, giysi({ kalip: x.kalip, renk: x.renk, yuz, tasarim: t })))) : null,
      t ? el("button", { class: "masa__yakin", type: "button", "aria-pressed": String(yakin), onclick: (o) => { yakin = !yakin; kapsar.classList.toggle("masa__urun--yakin", yakin); o.currentTarget.setAttribute("aria-pressed", String(yakin)); o.currentTarget.lastChild.textContent = yakin ? "Uzaklaş" : "Yakından bak"; } }, simge("ara"), el("span", {}, yakin ? "Uzaklaş" : "Yakından bak")) : null
    ].filter(Boolean));
    if (donerek && !azHareket.matches) kapsar.animate([{ transform: "rotateY(-88deg)" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }
  async function cevir(yeni) {
    if (taslak) { kart.querySelector(".masa__uyari").textContent = "Önce açık olan yer ayarını kaydet ya da vazgeç."; return; }
    if (!azHareket.matches) await kapsar.animate([{ transform: "none" }, { transform: "rotateY(88deg)" }], { duration: 190, easing: "ease-in", fill: "forwards" }).finished.catch(() => {});
    if (!sahne.isConnected) return;
    yuz = yeni;
    sahneCiz(true);
    kartCiz();
    sahne.querySelector(`.masa__yuzler [aria-pressed=true]`).focus({ preventScroll: true });
  }

  /* --- Dosya ekleme --- */
  function sec() {
    const g = el("input", { type: "file", accept: DOSYA_TURU, onchange: () => { if (g.files[0]) ekle(g.files[0]); } });
    g.click();
  }
  async function ekle(f) {
    const hedef = yuz, eskiSurum = surum(); // okuma sürerken yüz çevrilirse dosya yanlış yüze gitmesin
    durum("Dosya okunuyor.");
    let d;
    try { d = await dosyaOku(f); } catch (e) { durum(e.message); return; }
    if (yuz !== hedef) { durum(`Yüz çevrildiği için dosya eklenmedi. ${YUZ[hedef]} yüze dönüp yeniden seç.`); return; }
    const y = ilk(d);
    durum("Tasarım yükleniyor.");
    await yap("tasarim-yukle", { yuz: hedef, ...y, surum: eskiSurum, anahtar: `${Date.now()}-${Math.random()}`, dosya: { ad: d.ad, veri: d.veri } }, () => "Tasarım eklendi. Yerini ayarlayıp müşteriye onaylat.");
  }
  const kullan = (t) => yap("tasarim-yerlestir", { yuz, tasarim: t.no, ...ilk(t), surum: surum() }, () => `${t.ad} bu siparişe eklendi.`);

  /* --- Tasarım kartı --- */
  const satir = (ad, ...deger) => el("div", {}, el("dt", {}, ad), el("dd", {}, deger));
  const yazi = (metin, tik) => el("button", { class: "dugme dugme--yazi", type: "button", onclick: tik }, metin);
  function kartCiz() {
    const t = secili(), k = urun(), alt = `${KALIP[k.kalip]}, ${kumasAdi(k.renk)}`;
    if (taslak) { ayarCiz(); return; }
    if (!t) {
      const eskiler = s.tasarimlari.filter((x) => !s.tasarimlar.some((y) => y.no === x.no && y.yuz === yuz)), digerYuz = s.tasarimlar.length > 0;
      kart.replaceChildren(el("h3", {}, digerYuz ? `${YUZ[yuz]} yüz baskısız` : "Tasarım bekleniyor"), el("p", { class: "masa__urunadi" }, alt),
        ...(degisir() ? [
          el("p", {}, digerYuz ? "Bu yüze de baskı yapılacaksa tasarımı ekle." : "Müşterinin gönderdiği görseli yükle; ürünün üstünde, basılacağı yerde görünür."),
          el("div", { class: "masa__isler" }, el("button", { class: "dugme dugme--cizgi", type: "button", onclick: sec }, simge("arti"), "Dosya seç"), el("small", {}, "PNG, JPG ya da WebP, en çok 8 MB")),
          ...(eskiler.length ? [el("h4", {}, "Müşterinin eski tasarımını kullan"), el("div", { class: "masa__eskiler" }, eskiler.slice(0, 8).map((x) => el("button", { type: "button", "aria-label": `${x.ad} tasarımını kullan`, onclick: () => kullan(x) }, giysi({ kalip: k.kalip, renk: k.renk, yuz, tasarim: { ...x, ...ilk(x) } }), el("small", {}, x.ad))))] : [])
        ] : [el("p", {}, digerYuz ? "Bu yüze baskı yapılmadı." : "Bu sipariş için tasarım kaydedilmemiş.")]));
      return;
    }
    const d = t.ornek ? null : dpi(t);
    kart.replaceChildren(
      el("div", { class: "masa__baslik" }, el("div", {}, el("h3", {}, t.ad), el("p", { class: "masa__urunadi" }, alt)), t.ornek ? el("span", { class: "masa__ornek" }, "Örnek tasarım") : null),
      el("div", { class: "masa__dosya" },
        el("button", { class: `masa__gorsel masa__gorsel--${k.renk}`, type: "button", "aria-label": `${t.ad} görselini büyüt`, onclick: () => pencereAc({ baslik: t.ad, genis: true, icerik: el("div", { class: `masa__tam masa__gorsel--${k.renk}` }, el("img", { src: tasarimAdresi(t), alt: t.ad })) }) }, el("img", { src: tasarimAdresi(t), alt: "" })),
        el("dl", {},
          satir("Baskı", `${[...new Set(s.kalemler.map((x) => BASKI[x.baski]))].join(", ")}`),
          satir("Yeri", `${yerAdi(t)}, ${t.en} cm`),
          satir("Müşteri onayı", t.onay ? `Onayladı, ${tamTarih(t.onay)}` : "Bekleniyor"),
          d ? satir("Netlik", d >= YAZDIR_DPI ? "Baskıya uygun" : "Düşük, daha büyük dosya iste") : null,
          el("a", { class: "masa__indir", href: tasarimAdresi(t), download: t.dosya }, "Dosyayı indir"))),
      ...(degisir() ? [el("div", { class: "masa__isler" },
        t.onay ? null : el("button", { class: "dugme dugme--cizgi", type: "button", onclick: () => yap("tasarim-onay", { yuz, onay: true, surum: t.surum }, () => "Müşteri onayı yazıldı.") }, "Müşteri onayladı"),
        yazi("Yerini ayarla", ayarla), yazi("Değiştir", sec),
        t.onay ? yazi("Onayı kaldır", () => yap("tasarim-onay", { yuz, onay: false, surum: t.surum }, () => "Onay kaldırıldı.")) : null,
        yazi("Kaldır", () => yap("tasarim-kaldir", { yuz, surum: t.surum }, () => "Tasarım bu siparişten çıkarıldı. Dosyası müşterinin tasarımlarında duruyor.")))] : []));
  }

  /* --- Yer ayarı: değişiklik üründe hemen görünür, kaydedilince yazılır --- */
  function ayarla() { taslak = { ...secili() }; yakin = false; sahneCiz(); kartCiz(); kart.querySelector("input").focus({ preventScroll: true }); }
  function vazgec() { taslak = null; sahneCiz(); kartCiz(); kart.querySelector(".dugme--yazi")?.focus({ preventScroll: true }); }
  function ayarCiz() {
    const uyari = el("p", { class: "masa__uyari", role: "status" });
    const ad = formAlani({ etiket: "Tasarımın adı", ad: "ad", autocomplete: "off", maxlength: 60 });
    ad.girdi.value = taslak.ad;
    const tazele = () => {
      olculeriYaz(taslak);
      const tasan = cesitler().filter((k) => baskiYeri(k.kalip, yuz, taslak).tasma);
      uyari.textContent = tasan.length ? `${KALIP[tasan[0].kalip]} üzerinde güvenli baskı alanının dışına çıkıyor. Küçült ya da yerini değiştir.` : "";
    };
    const surgu = (etiket, alan, az, cok) => {
      const deger = el("output", {}, `${taslak[alan]} cm`), g = el("input", { type: "range", min: az, max: cok, value: taslak[alan], "aria-label": `${etiket}, santimetre`, oninput: () => { taslak[alan] = Number(g.value); deger.textContent = `${g.value} cm`; tazele(); } });
      return { g, deger, kok: el("label", { class: "masa__surgu" }, el("span", {}, etiket, deger), g) };
    };
    const en = surgu("Baskının eni", "en", 3, 40), ust = surgu("Yakadan uzaklık", "ust", 0, 45), l = olurYerler();
    const yerSec = l.length > 1 ? el("div", { class: "masa__yer", role: "group", "aria-label": "Baskının yeri" }, l.map((y) => el("button", { type: "button", "aria-pressed": String(y === taslak.yer), onclick: (o) => {
      Object.assign(taslak, ilkYer(cesitler()[0].kalip, yuz, taslak, y));
      for (const b of o.currentTarget.parentNode.children) b.setAttribute("aria-pressed", String(b === o.currentTarget));
      for (const [x, a] of [[en, "en"], [ust, "ust"]]) { x.g.value = taslak[a]; x.deger.textContent = `${taslak[a]} cm`; }
      tazele();
    } }, YER_ADI[y]))) : null;
    kart.replaceChildren(el("form", {
      class: "masa__ayar", novalidate: true,
      onsubmit: async (o) => {
        o.preventDefault();
        const { no: tasarim, yer, en: e, ust: u, surum: v } = taslak, once = taslak;
        taslak = null; // kayıt başarılı olursa kart yeni hâliyle çizilir
        if (!await yap("tasarim-yerlestir", { yuz, tasarim, ad: ad.girdi.value, yer, en: e, ust: u, surum: v }, (eski, yeni) => (yeni.tasarimlar.find((x) => x.yuz === yuz)?.onay ? "Kaydedildi." : (once.onay ? "Baskı yeri kaydedildi. Yer değiştiği için müşteri onayı yeniden gerekiyor." : "Baskı yeri kaydedildi. Müşteriye onaylatabilirsin.")), { ad })) if (ad.girdi.isConnected) taslak = once;
      }
    }, el("h3", {}, "Baskının yeri"), yerSec, en.kok, ust.kok, uyari, ad.kok,
      el("div", { class: "masa__isler" }, el("button", { class: "dugme dugme--dolu" }, "Yeri kaydet"), el("button", { class: "dugme dugme--cizgi", type: "button", onclick: vazgec }, "Vazgeç"))));
    tazele();
  }

  /* --- Bedenler ve müşterinin öteki tasarımları --- */
  function bedenler() {
    const g = {};
    for (const k of s.kalemler) g[k.beden] = (g[k.beden] ?? 0) + k.adet;
    const toplam = s.kalemler.reduce((t, k) => t + k.adet, 0);
    return el("dl", { class: "masa__beden" }, el("div", {}, el("dt", {}, "parça"), el("dd", {}, sayi(toplam))), BEDENLER.filter((b) => g[b]).map((b) => el("div", {}, el("dt", {}, b), el("dd", {}, sayi(g[b])))));
  }
  function digerleri() {
    const l = s.tasarimlari.filter((t) => t.kalip);
    if (l.length < 2) return null;
    return el("section", { class: "masa__digerleri" }, el("h3", {}, "Müşterinin bütün tasarımları"), el("ul", {}, l.map((t) => {
      const bu = s.tasarimlar.some((x) => x.no === t.no), icerik = [giysi({ kalip: t.kalip, renk: t.renk, yuz: t.yuz ?? "on", tasarim: t }), el("b", {}, t.ad), el("small", {}, ayAdi.format(new Date(t.zaman)))];
      return el("li", {}, bu || !t.siparis ? el("div", { "aria-current": bu ? "true" : null }, icerik) : el("button", { type: "button", "aria-label": `${t.ad}, sipariş ${t.siparis}`, onclick: () => ac(t.siparis) }, icerik));
    })));
  }

  return {
    ciz(yeni) {
      s = yeni;
      if (!yuz || (!secili() && !s.tasarimlar.length)) yuz ||= s.tasarimlar[0]?.yuz ?? "on";
      if (taslak && secili()?.surum !== taslak.surum) taslak = null; // tasarım başka yerden değiştiyse yarım ayar bırakılır
      cesit = Math.min(cesit, cesitler().length - 1);
      sahneCiz();
      kartCiz();
      return { sahne, kart, beden: bedenler(), digerleri: digerleri() };
    }
  };
}
