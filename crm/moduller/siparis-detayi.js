// Siparişin yan penceresi: aşama çizgisi, kalemler, tutar ve yapılabilecek işler. Kurallar sunucudadır (kurallar/siparis.mjs).
import { el, simge, hataBildirimi, yukleniyor, formAlani, disTik, sayi, lira } from "../ortak.js";
import { baskiMasasi } from "./baski-masasi.js";
import { KALIP, BASKI, ASAMA, gunSaat, kumasAdi, boya } from "./profil-olaylari.js";

const ORTAK = ["onaylandi", "tasarim_hazir", "baskida", "teslime_hazir"];
export const YOL = { dukkan: [...ORTAK, "teslim_edildi"], kargo: [...ORTAK, "kargoda", "teslim_edildi"] };
const EYLEM = { tasarim_hazir: "Tasarım hazır", baskida: "Baskıya al", teslime_hazir: "Baskı bitti", kargoda: "Kargoya ver", teslim_edildi: "Teslim edildi" };
const cinsi = (k) => `${kumasAdi(k.renk)}, ${k.beden}, ${BASKI[k.baski]}`;
const kumas = (renk) => boya(el("i", { class: "sip-kumas", "aria-hidden": "true" }), renk);
const kimZaman = (kim, zaman) => (kim ? `${kim}, ${gunSaat(zaman)}` : gunSaat(zaman));
export const asamaAdi = (s, a = s.asama) => (a === "teslime_hazir" && s.teslimat === "kargo" ? "Kargoya hazır" : ASAMA[a]);

export function siparisDetayi({ api, no, ilkMesaj = "", degisti, kapandi }) {
  const govde = el("div", { class: "masa__govde" }, yukleniyor()), durum = el("p", { class: "sip-detay__durum", role: "status" });
  const p = el("dialog", {
    class: "sip-detay masa", "aria-labelledby": "sip-detay-baslik",
    onclick: (o) => { if (disTik(o, p)) p.close(); },
    onclose: () => { p.remove(); if (location.hash === `#/siparisler/${no}`) history.replaceState(null, "", "#/siparisler"); kapandi?.(); }
  }, el("header", { class: "masa__ust" }, el("div", {}, el("h2", { id: "sip-detay-baslik", tabindex: "-1", autofocus: true }, `Sipariş ${no}`), el("p", { class: "sip-detay__kisi" })), el("button", { class: "sip-kapat", type: "button", "aria-label": "Kapat", onclick: () => p.close() }, simge("iptal"))), govde);
  let s, alt, masa = null, mesgul = false;
  document.body.append(p);
  p.showModal();

  async function yukle() {
    try { s = await api(`siparis?no=${encodeURIComponent(no)}`); ciz(); } catch (e) {
      if (e.name === "AbortError") return;
      govde.replaceChildren(hataBildirimi(e.message, e.durum === 404 ? null : yukle));
    }
  }

  // Bütün işler buradan geçer: aynı düğmeye iki kez basılamaz, sonuç pencerede ve listede birlikte yenilenir.
  async function yap(yol, ek, soyle, alanlar = {}) {
    if (mesgul) return false;
    let oldu = false;
    mesgul = true;
    alt.setAttribute("aria-busy", "true");
    durum.textContent = "";
    try {
      const once = s;
      await api(yol, { no: s.no, asama: s.asama, ...ek });
      await Promise.all([yukle(), degisti()]);
      durum.textContent = soyle(once, s);
      oldu = true;
      p.querySelector("h2").focus({ preventScroll: true });
    } catch (e) {
      for (const [ad, a] of Object.entries(alanlar)) a.hataYaz(e.alanlar?.[ad] ?? "");
      const ilk = Object.keys(alanlar).find((ad) => e.alanlar?.[ad]);
      if (ilk) alanlar[ilk].girdi.focus();
      else if (e.durum === 409) { await Promise.all([yukle(), degisti()]); durum.textContent = e.message; } else durum.textContent = e.message;
    }
    mesgul = false;
    alt.removeAttribute("aria-busy");
    return oldu;
  }

  function asamalar() {
    const yol = YOL[s.teslimat], saat = new Map(s.gecisler.map((g) => [g.asama, g]));
    const gecti = s.asama === "iade" ? yol.length : s.asama === "iptal" ? Math.max(1, ...s.gecisler.map((g) => yol.indexOf(g.asama) + 1)) : yol.indexOf(s.asama) + 1;
    const satirlar = (s.asama === "iptal" ? yol.slice(0, gecti) : yol).map((a, i) => {
      const g = saat.get(a), zaman = a === "onaylandi" ? s.zaman : a === "teslim_edildi" ? s.teslim : g?.zaman;
      return el("li", { class: i < gecti ? "gecti" : null, "aria-current": a === s.asama ? "step" : null }, el("b", {}, asamaAdi(s, a)),
        zaman ? el("span", {}, kimZaman(g?.kim, zaman)) : a === s.asama ? el("span", {}, "Şu an burada") : null,
        a === "kargoda" && s.takip ? el("small", {}, `${s.firma}, takip no ${s.takip}`) : null);
    });
    const geri = s.gecisler.filter((g) => g.asama === "iade");
    const son = (ad, zaman, kim) => el("li", { class: "geri" }, el("b", {}, ad), zaman ? el("span", {}, kimZaman(kim, zaman)) : null);
    if (s.asama === "iptal") satirlar.push(son(ASAMA.iptal, s.iptal, saat.get("iptal")?.kim));
    else if (geri.length) satirlar.push(...geri.map((g) => son(`${sayi(g.adet)} ürün iade edildi`, g.zaman, g.kim)));
    else if (s.asama === "iade") satirlar.push(son(ASAMA.iade));
    return el("ol", { class: "sip-yol" }, satirlar);
  }

  function kalemler() {
    return el("table", { class: "sip-kalemler" }, el("caption", {}, "Ürünler"),
      el("thead", {}, el("tr", {}, ["Ürün", "Adet", ...(s.tutar ? ["Birim", "Tutar"] : [])].map((ad, i) => el("th", { scope: "col", class: i ? "sip-sayi" : null }, ad)))),
      el("tbody", {}, s.kalemler.map((k) => el("tr", {},
        el("th", { scope: "row" }, KALIP[k.kalip], el("small", {}, kumas(k.renk), cinsi(k))),
        el("td", { class: "sip-sayi" }, sayi(k.adet), k.iade ? el("small", {}, `${sayi(k.iade)} iade`) : null),
        s.tutar ? [el("td", { class: "sip-sayi" }, lira(k.fiyat)), el("td", { class: "sip-sayi" }, lira(k.adet * k.fiyat))] : null))));
  }

  function tasarim() {
    const suruyor = Boolean(s.sonraki);
    if (!s.tasarim && !suruyor) return null;
    return el("div", { class: "sip-not-satiri" }, el("div", {}, el("h3", {}, "Tasarım notu"), el("p", {}, s.tasarim ?? (s.tasarimlar.length ? "Not yazılmamış." : "Ne basılacağı yazılmamış."))),
      suruyor ? el("button", { class: "dugme dugme--yazi", type: "button", onclick: notSor }, s.tasarim ? "Değiştir" : "Not ekle") : null);
  }

  function hesap() {
    const gecerli = s.asama !== "iptal" && s.asama !== "iade", farkli = s.tutar && s.kalemler.find((k) => k.fiyat !== k.liste), satir = (ad, deger, sinif) => el("div", { class: sinif }, el("dt", {}, ad), el("dd", {}, deger));
    return [
      el("dl", { class: "sip-hesap" }, satir("Teslimat", s.teslimat === "kargo" ? `Kargo, ${s.sehir}` : "Dükkândan"),
        !s.tutar ? null : [
          s.iade || !gecerli ? satir("Sipariş toplamı", lira(s.toplam)) : null, !gecerli ? satir(s.asama === "iptal" ? "İptal" : "İade", `−${lira(s.toplam)}`) : s.iade ? satir("İade", `−${lira(s.iade)}`) : null,
          satir(gecerli ? "Net tutar" : "Gelire yazılan", lira(s.net), "sip-hesap__net")
        ]),
      s.tutar ? el("p", { class: "sip-not" }, farkli ? `${KALIP[farkli.kalip]} bugün ${lira(farkli.liste)}. Bu sipariş, satıldığı günkü ${lira(farkli.fiyat)} fiyatıyla duruyor.` : "Birim fiyatlar satış anında kaydedildi. Liste fiyatı değişse de bu sipariş değişmez.") : null
    ];
  }

  const dugme = (metin, tik, dolu) => el("button", { class: `dugme dugme--${dolu ? "dolu" : "cizgi"}`, type: "button", onclick: tik }, metin);
  const altaKoy = (...icerik) => { durum.textContent = ""; alt.replaceChildren(...icerik.filter(Boolean)); alt.querySelector("input, button")?.focus({ preventScroll: true }); alt.scrollIntoView({ block: "end" }); };
  const vazgec = () => dugme("Vazgeç", () => altaKoy(...eylemler()));

  const eylemler = () => [
    s.onceki ? el("button", { class: "dugme dugme--yazi sip-geri", type: "button", onclick: () => yap("siparis-geri", {}, (_, yeni) => `Son adım geri alındı. Sipariş yeniden: ${asamaAdi(yeni)}.`) }, "Son adımı geri al") : null,
    s.iptalOlur ? dugme("İptal et", iptalSor) : s.iadeOlur ? dugme("İade al", iadeSor) : null,
    s.sonraki ? dugme(EYLEM[s.sonraki], s.sonraki === "kargoda" ? kargoSor : s.sonraki === "tasarim_hazir" && (!s.tasarimlar.length || s.tasarimlar.some((t) => !t.onay)) ? tasarimSor : ilerlet, true) : null
  ];

  const ilerlet = () => yap("siparis-ilerlet", {}, (_, yeni) => `Aşama güncellendi: ${asamaAdi(yeni, yeni.asama)}.`);

  // Tasarım görselsiz ya da onaysız da ilerleyebilir (yalnızca yazı basılan iş, dükkânda sözlü onay); ama bilerek yapılır.
  function tasarimSor() {
    const yok = !s.tasarimlar.length;
    altaKoy(el("div", { class: "sip-soru" }, el("h3", {}, yok ? "Tasarım yüklenmedi" : "Müşteri henüz onaylamadı"),
      el("p", {}, yok ? "Görsel olmadan ilerlersen Baskı Personeli yalnızca tasarım notunu görür." : "Baskıdan önce müşteriye göster. Onayladıysa önce “Müşteri onayladı” düğmesine bas."),
      vazgec(), dugme(yok ? "Tasarımsız ilerlet" : "Onaysız ilerlet", ilerlet, true)));
  }

  function notSor() {
    const alan = formAlani({ etiket: "Ne basılacak, nereye?", ad: "tasarim", autocomplete: "off", maxlength: 300, placeholder: "Örnek: ön göğüs, beyaz logo" });
    alan.girdi.value = s.tasarim ?? "";
    altaKoy(el("form", {
      class: "sip-soru", novalidate: true,
      onsubmit: (o) => { o.preventDefault(); yap("siparis-not", { tasarim: alan.girdi.value, eski: s.tasarim }, () => "Tasarım notu kaydedildi.", { tasarim: alan }); }
    }, el("h3", {}, "Tasarım notu"), alan.kok, vazgec(), el("button", { class: "dugme dugme--dolu" }, "Notu kaydet")));
  }

  function kargoSor() {
    const alanlar = { firma: formAlani({ etiket: "Kargo firması", ad: "firma", autocomplete: "off", maxlength: 40 }), takip: formAlani({ etiket: "Takip numarası", ad: "takip", autocomplete: "off", spellcheck: "false", maxlength: 40 }) };
    altaKoy(el("form", {
      class: "sip-soru", novalidate: true,
      onsubmit: (o) => { o.preventDefault(); yap("siparis-ilerlet", { firma: alanlar.firma.girdi.value, takip: alanlar.takip.girdi.value }, () => "Kargoya verildi. Haritada yolda görünüyor.", alanlar); }
    }, el("h3", {}, `${s.sehir} kargosu`), alanlar.firma.kok, alanlar.takip.kok, vazgec(), el("button", { class: "dugme dugme--dolu" }, "Kargoya ver")));
  }

  function iptalSor() {
    altaKoy(el("div", { class: "sip-soru" }, el("h3", {}, "Sipariş iptal edilsin mi?"),
      el("p", {}, s.tutar ? `${lira(s.net)} gelirden düşülür. Kayıt silinmez, listede iptal olarak kalır.` : "Satış sayısından düşülür. Kayıt silinmez, listede iptal olarak kalır."),
      vazgec(), dugme("İptali onayla", () => yap("siparis-iptal", {}, (once) => (once.tutar ? `İptal edildi. ${lira(once.net)} gelirden düşüldü.` : "Sipariş iptal edildi.")), true)));
  }

  // Bütün ürünler ya da bir kısmı geri alınabilir; başlangıçta hiçbiri seçili değildir.
  function iadeSor() {
    const kalan = s.kalemler.filter((k) => k.adet > k.iade), secili = new Map(kalan.map((k) => [k.no, 0]));
    const toplam = el("p", { role: "status" }), onayla = dugme("İadeyi onayla", () => {
      const l = kalan.filter((k) => secili.get(k.no)).map((k) => ({ no: k.no, adet: secili.get(k.no), iade: k.iade }));
      yap("siparis-iade", { kalemler: l }, (once, yeni) => (once.tutar ? `İade alındı. ${lira(once.net - yeni.net)} gelirden düşüldü.` : "İade alındı."));
    }, true);
    const guncelle = () => {
      const adet = kalan.reduce((t, k) => t + secili.get(k.no), 0);
      toplam.textContent = !adet ? "Geri gelen ürünleri seç." : `${sayi(adet)} ürün${s.tutar ? `, ${lira(kalan.reduce((t, k) => t + secili.get(k.no) * k.fiyat, 0))} gelirden düşülür` : ""}.`;
      onayla.disabled = !adet;
    };
    const satirlar = kalan.map((k) => {
      const n = el("output", {}, "0"), en = k.adet - k.iade;
      const yaz = (yeni) => { secili.set(k.no, yeni); n.textContent = String(yeni); eksi.disabled = !yeni; arti.disabled = yeni === en; guncelle(); };
      const eksi = el("button", { type: "button", "aria-label": "Azalt", disabled: true, onclick: () => yaz(secili.get(k.no) - 1) }, "−"), arti = el("button", { type: "button", "aria-label": "Artır", onclick: () => yaz(secili.get(k.no) + 1) }, "+");
      return { yaz: () => yaz(en), kok: el("li", { role: "group", "aria-label": `${KALIP[k.kalip]}, ${cinsi(k)}` }, el("div", {}, el("b", {}, KALIP[k.kalip]), el("small", {}, `${cinsi(k)}, ${sayi(en)} adet`)), el("div", { class: "sip-adet" }, eksi, n, arti)) };
    });
    altaKoy(el("div", { class: "sip-soru" }, el("h3", {}, "Hangi ürünler geri geldi?"), el("ul", {}, satirlar.map((x) => x.kok)),
      el("button", { class: "dugme dugme--yazi", type: "button", onclick: () => satirlar.forEach((x) => x.yaz()) }, "Hepsini seç"), toplam, vazgec(), onayla));
    guncelle();
  }

  function ciz() {
    alt = el("div", { class: "sip-eylem" }, eylemler());
    masa ??= baskiMasasi({ yap, durum: (m) => { durum.textContent = m; }, ac: (yeni) => { p.close(); location.hash = `#/siparisler/${yeni}`; } });
    p.querySelector(".sip-detay__kisi").replaceChildren(s.musteri ? el("a", { href: `#/musteriler/${s.musteri}` }, el("b", {}, s.ad), simge("ileri")) : s.ad, s.teklif && s.musteri ? el("a", { href: `#/teklifler/${s.teklif}` }, `Teklif T-${s.teklif}`) : "", el("span", {}, asamaAdi(s)), ...(s.ornek ? [] : [el("span", {}, "Gerçek kayıt")]));
    const { sahne, kart, beden, digerleri } = masa.ciz(s);
    govde.replaceChildren(sahne, el("div", { class: "masa__yan" }, ...[kart, tasarim(), beden, digerleri, el("section", { "aria-label": "Aşamalar" }, asamalar()), kalemler(), ...hesap()].filter(Boolean),
      el("div", { class: "masa__alt" }, durum, alt)));
  }
  yukle().then(() => { if (ilkMesaj) durum.textContent = ilkMesaj; });
}
