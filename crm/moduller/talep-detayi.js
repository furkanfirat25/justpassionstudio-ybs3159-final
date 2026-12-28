// Talebin yan penceresi: durum çizgisi, iki hedef, sorumlu, öncelik ve sıradaki iş. Kurallar sunucudadır (kurallar/destek.mjs).
import { el, simge, hataBildirimi, yukleniyor, disTik } from "../ortak.js";
import { gunSaat } from "./profil-olaylari.js";

export const DURUM = { acik: "Açık", islemde: "İşlemde", cozuldu: "Çözüldü", kapandi: "Kapandı" };
export const ONCELIK = { acil: "Acil", normal: "Normal", dusuk: "Düşük" };
export const IS_GUNU = 9.5, SAAT = 3600000;
// Süreler açık saattir: 30 dk, 2 sa 7 dk, 12 sa.
export const sureYaz = (ms) => { const dk = Math.max(0, Math.round(ms / 60000)), sa = Math.floor(dk / 60); return sa >= 10 || !(dk % 60) && sa ? `${sa} sa` : sa ? `${sa} sa ${dk % 60} dk` : `${dk} dk`; };
export const hedefYaz = (saat) => (saat % IS_GUNU ? `${saat} saat` : `${saat / IS_GUNU} iş günü`);
const bilgi = (h) => Math.max(0, h.sure / h.oran);
// Tek satırda hedefin hâli: zaman (yanıt ya da çözüm anı) yoksa kalan süreyi söyler.
export const hedefSozu = (h, zaman) => {
  const hedef = h.sure ? bilgi(h) : null, fark = hedef === null ? null : Math.abs(hedef - h.sure);
  return zaman ? (h.asti ? `Hedefi ${sureYaz(fark)} aştı` : "Hedefte") : h.asti ? `${sureYaz(fark)} gecikti` : fark === null ? `Son: ${gunSaat(h.son)}` : `${sureYaz(fark)} kaldı`;
};

let sira = 0;
export function talepDetayi({ api, no, degisti, kapandi }) {
  const govde = el("div", { class: "sip-detay__govde" }, yukleniyor()), sonuc = el("p", { class: "sip-detay__durum", role: "status" }), id = `talep-${++sira}`;
  const p = el("dialog", {
    class: "sip-detay", "aria-labelledby": `${id}-baslik`, onclick: (o) => { if (disTik(o, p)) p.close(); },
    onclose: () => { p.remove(); if (location.hash === `#/destek/${no}`) history.replaceState(null, "", "#/destek"); kapandi?.(); }
  }, el("header", {}, el("h2", { id: `${id}-baslik`, tabindex: "-1", autofocus: true }, `Talep D-${no}`), el("button", { class: "sip-kapat", type: "button", "aria-label": "Kapat", onclick: () => p.close() }, simge("iptal"))), govde, sonuc);
  let t, alt, mesgul = false, taslak = null; // taslak: yazılmakta olan çözüm notu
  document.body.append(p);
  p.showModal();

  async function yukle() {
    try { t = await api(`talep?no=${encodeURIComponent(no)}`); ciz(); } catch (e) {
      if (e.name !== "AbortError") govde.replaceChildren(hataBildirimi(e.message, e.durum === 404 ? null : yukle));
    }
  }
  async function yap(yol, ek, soz, hataYaz) {
    if (mesgul) return;
    mesgul = true;
    alt.setAttribute("aria-busy", "true");
    sonuc.textContent = "";
    try {
      await api(yol, { no: t.no, ...ek });
      degisti(); // liste arkada yenilenir, penceredeki sıradaki düğme onu beklemez
      await yukle();
      sonuc.textContent = soz;
      p.querySelector("h2").focus({ preventScroll: true });
      p.scrollTo(0, p.scrollHeight);
    } catch (e) {
      if (e.alanlar && hataYaz) hataYaz(Object.values(e.alanlar)[0]);
      else { if (e.durum === 409) await Promise.all([yukle(), degisti()]); sonuc.textContent = e.message; }
    }
    mesgul = false;
    alt.removeAttribute("aria-busy");
  }
  const ilerlet = (yeni, soz, ek, hataYaz) => yap("talep-ilerlet", { durum: t.durum, yeni, ...ek }, soz, hataYaz);

  function yolCiz() {
    const adlar = Object.keys(DURUM), simdi = adlar.indexOf(t.durum), son = new Map();
    for (const g of t.gecisler) if (g.durum !== "islemde" || !son.has("islemde")) son.set(g.durum, g); // işlemde satırı ilk yanıttır
    const zaman = { acik: t.acilis, islemde: t.yanit, cozuldu: t.cozum, kapandi: son.get("kapandi")?.zaman };
    return el("ol", { class: "sip-yol" }, adlar.map((a, i) => el("li", { class: i <= simdi ? "gecti" : null, "aria-current": i === simdi ? "step" : null }, el("b", {}, DURUM[a]),
      i <= simdi && zaman[a] ? el("span", {}, son.get(a)?.kim ? `${son.get(a).kim}, ${gunSaat(zaman[a])}` : gunSaat(zaman[a])) : i <= simdi ? el("span", {}, "Saati kaydedilmemiş") : null)));
  }
  function hedefCubugu(ad, h, zaman, saat) {
    const dolu = el("i", {});
    dolu.style.inlineSize = `${Math.min(100, 100 * h.oran)}%`;
    return el("div", { class: h.asti ? "talep-hedef talep-hedef--asti" : "talep-hedef" }, el("b", {}, ad), el("strong", {}, hedefSozu(h, zaman)), el("span", { class: "talep-hedef__yol", "aria-hidden": "true" }, dolu),
      el("small", {}, `Hedef ${hedefYaz(saat)}${zaman ? h.sure < 60000 ? ", hemen yapıldı" : `, ${sureYaz(h.sure)} sürdü` : `, son ${gunSaat(h.son)}`}`));
  }
  function secim(ad, degerler, secili, degisince) {
    const s = el("select", { class: "alan__girdi", id: `${id}-${ad}`, onchange: degisince }, degerler.map(([v, metin]) => el("option", { value: v, selected: v === secili }, metin)));
    return { kok: el("div", { class: "alan" }, el("label", { for: s.id }, ad), s), girdi: s };
  }
  function atama() {
    const satir = (ad, deger) => el("div", {}, el("dt", {}, ad), el("dd", {}, deger));
    if (t.cozum) return el("dl", { class: "sip-hesap" }, satir("Sorumlu", t.sorumlu ?? "Atanmadı"), satir("Öncelik", ONCELIK[t.oncelik]));
    const kisiler = t.calisanlar.map((c) => [c.no, c.ad]);
    if (!t.calisanlar.some((c) => c.no === t.sorumluNo)) kisiler.unshift([t.sorumluNo ?? "", t.sorumlu ?? "Sorumlu seç"]); // hesabı kapanan çalışan adıyla görünür
    // Seçim, düğmeye basılınca yazılır: okla gezerken ara değer kaydedilmez.
    const deger = () => ({ sorumlu: Number(kim.girdi.value) || null, oncelik: onc.girdi.value }), degisti = () => { kaydet.hidden = deger().sorumlu === t.sorumluNo && deger().oncelik === t.oncelik; };
    const kim = secim("Sorumlu", kisiler, t.sorumluNo ?? "", degisti), onc = secim("Öncelik", Object.entries(ONCELIK), t.oncelik, degisti);
    const kaydet = dugme("Değişikliği kaydet", () => yap("talep-ata", { ...deger(), eskiSorumlu: t.sorumluNo, eskiOncelik: t.oncelik }, deger().oncelik === t.oncelik ? "Sorumlu değişti." : "Öncelik değişti, hedefler yeniden hesaplandı."));
    kaydet.hidden = true;
    return el("div", { class: "talep-atama" }, kim.kok, onc.kok, kaydet);
  }

  const dugme = (metin, tik, dolu) => el("button", { class: `dugme dugme--${dolu ? "dolu" : "cizgi"}`, type: "button", onclick: tik }, metin);
  const altaKoy = (...icerik) => { sonuc.textContent = ""; alt.replaceChildren(...icerik); alt.querySelector("textarea, button")?.focus({ preventScroll: true }); alt.scrollIntoView({ block: "end" }); };
  const eylemler = () => ({
    acik: () => [dugme("Müşteriye dönüldü", () => ilerlet("islemde", "İlk yanıt kaydedildi, talep işlemde."), true)],
    islemde: () => [dugme("Çözüldü", cozumSor, true)],
    cozuldu: () => [dugme("Yeniden aç", () => ilerlet("islemde", "Talep yeniden işlemde. Çözüm saati silindi.")), dugme("Kaydı kapat", () => ilerlet("kapandi", "Kayıt kapandı."), true)],
    kapandi: () => []
  })[t.durum]();
  function cozumSor() {
    taslak ??= "";
    const hata = el("p", { class: "alan__hata", id: `${id}-hata`, hidden: true }), alan = el("textarea", { class: "alan__girdi", id: `${id}-cozum`, rows: 3, maxlength: 500, placeholder: "Örnek: doğru beden yeniden basıldı", "aria-describedby": hata.id, oninput: () => { taslak = alan.value; } });
    alan.value = taslak;
    const hataYaz = (m) => { hata.textContent = m; hata.hidden = !m; alan.setAttribute("aria-invalid", "true"); alan.focus(); };
    altaKoy(el("form", { class: "sip-soru", novalidate: true, onsubmit: (o) => { o.preventDefault(); ilerlet("cozuldu", "Çözüm kaydedildi.", { cozum: alan.value }, hataYaz); } },
      el("h3", {}, "Sorun nasıl çözüldü?"), el("div", { class: "alan" }, el("label", { for: alan.id }, "Yapılan iş"), alan, hata), dugme("Vazgeç", () => { taslak = null; altaKoy(...eylemler()); }), el("button", { class: "dugme dugme--dolu" }, "Çözümü kaydet")));
  }

  function ciz() {
    alt = el("div", { class: "sip-eylem" }, eylemler());
    govde.replaceChildren(...[
      el("p", { class: "talep-konu" }, t.konu),
      el("p", { class: "sip-detay__kisi" }, el("a", { href: `#/musteriler/${t.musteri}` }, t.ad, simge("ileri")), t.siparis ? el("a", { href: `#/siparisler/${t.siparis}` }, `Sipariş ${t.siparis}`, simge("ileri")) : null, t.ornek ? null : el("span", {}, "Gerçek kayıt")),
      t.mesaj ? el("blockquote", { class: "talep-mesaj" }, t.mesaj) : null,
      yolCiz(),
      el("div", { class: "talep-hedefler" }, hedefCubugu("İlk yanıt", t.yanitHedefi, t.yanit, t.hedef.yanit), hedefCubugu("Çözüm", t.cozumHedefi, t.cozum, t.hedef.cozum)),
      atama(),
      ...t.oncelikler.map((o) => el("p", { class: "sip-not" }, `Öncelik ${ONCELIK[o.eski]} iken ${ONCELIK[o.oncelik]} yapıldı. ${o.kim ? `${o.kim}, ` : ""}${gunSaat(o.zaman)}`)),
      t.cozumNotu ? el("div", { class: "sip-not-satiri" }, el("div", {}, el("h3", {}, "Yapılan iş"), el("p", {}, t.cozumNotu))) : null,
      t.cozum ? el("p", { class: "sip-not" }, "Bu durum yalnızca işin bittiğini söyler. Müşterinin memnuniyeti ölçülmedi.") : null, alt
    ].filter(Boolean));
    if (t.durum !== "islemde") taslak = null; else if (taslak !== null) cozumSor(); // yarım kalan not, pencere yenilenince kaybolmaz
  }
  yukle();
}
