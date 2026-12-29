// Yeni sipariş penceresi ve ürün fiyatları. Kurallar ve satış fiyatı sunucudadır; buradaki toplam yalnızca önizlemedir.
import { el, simge, hataBildirimi, formAlani, sayi, lira } from "../ortak.js";
import { KALIP, BASKI, kumasAdi, boya } from "./profil-olaylari.js";
import { SEHIRLER } from "./dunya.js";
import { ilkYer, yerler } from "./giysi.js";
import { dosyaOku, DOSYA_TURU } from "./baski-masasi.js";

let sira = 0;
const kapat = (p) => el("button", { class: "sip-kapat", type: "button", "aria-label": "Kapat", onclick: () => p.close() }, simge("iptal"));

// teklif verilirse form onun müşterisi, ürünü, bedenleri ve tasarımıyla dolu açılır; sipariş o teklife bağlanır.
export async function siparisFormu({ api, eklendi, teklif = null }) {
  let secenek = await api("siparis-secenek");
  const adlar = secenek.kisiler.map((k) => k.ad), etiketi = (k) => (adlar.indexOf(k.ad) === adlar.lastIndexOf(k.ad) ? k.ad : `${k.ad} (K-${k.no})`); // aynı addaki iki müşteri numarasıyla ayrılır
  const kisiler = new Map(secenek.kisiler.map((k) => [etiketi(k), k]));
  const urunBul = (k) => secenek.urunler.find((u) => u.kalip === k.kalip && u.baski === k.baski);
  const kaliplar = [...new Set(secenek.urunler.map((u) => u.kalip))], bedenler = (kalip) => secenek.bedenler.filter((b) => b !== "XS" || !secenek.xsYok.includes(kalip));
  const teklifUrunleri = teklif && secenek.urunler.filter((u) => u.kalip === teklif.kalip), teklifBaskisi = teklifUrunleri?.find((u) => u.baski === teklif.baski) ?? teklifUrunleri?.[0];
  if (teklif && !teklifBaskisi) throw new Error("Bu ürün artık satılmıyor. Müşteriye başka bir ürün öner.");
  const kalemler = teklif ? teklif.bedenler.map((b) => ({ kalip: teklif.kalip, baski: teklifBaskisi.baski, renk: teklif.renk, ...b })) : [{ kalip: kaliplar[0], baski: secenek.urunler[0].baski, renk: "siyah", beden: "M", adet: 1 }];

  const liste = `sip-kisiler-${++sira}`, id = `sip-form-${sira}`;
  const secimAlani = (etiket, secenekler, degisince) => {
    const s = el("select", { class: "alan__girdi", id: `${id}-${etiket}`, onchange: degisince }, secenekler.map(([v, ad]) => el("option", { value: v }, ad))), hata = el("p", { class: "alan__hata", id: `${id}-${etiket}-hata`, hidden: true });
    s.setAttribute("aria-describedby", hata.id);
    return { kok: el("div", { class: "alan" }, el("label", { for: s.id }, etiket), s, hata), girdi: s, hataYaz: (m) => { hata.textContent = m; hata.hidden = !m; if (m) s.setAttribute("aria-invalid", "true"); else s.removeAttribute("aria-invalid"); } };
  };
  const alanlar = {
    musteri: formAlani({ etiket: "Müşteri", ad: "musteri", autocomplete: "off", list: liste, placeholder: "Ad yaz, listeden seç", onchange: () => {
      const k = kisiler.get(alanlar.musteri.girdi.value.trim());
      alanlar.musteri.hataYaz("");
      if (k && SEHIRLER[k.sehir] && !alanlar.sehir.girdi.value) alanlar.sehir.girdi.value = k.sehir;
    } }),
    teslimat: secimAlani("Teslimat", [["dukkan", "Dükkândan"], ["kargo", "Kargo"]], () => { alanlar.sehir.kok.hidden = alanlar.teslimat.girdi.value !== "kargo"; }),
    sehir: secimAlani("Şehir", [["", "Şehir seç"], ...Object.keys(SEHIRLER).sort((a, b) => a.localeCompare(b, "tr")).map((s) => [s, s])], () => alanlar.sehir.hataYaz(""))
  };
  alanlar.tasarim = formAlani({ etiket: "Tasarım notu (isteğe bağlı)", ad: "tasarim", autocomplete: "off", maxlength: 300, placeholder: "Örnek: ön göğüs, beyaz logo" });
  alanlar.dosya = formAlani({ etiket: "Tasarım dosyası (isteğe bağlı)", ad: "dosya", type: "file", accept: DOSYA_TURU, onchange: async () => {
    alanlar.dosya.hataYaz("");
    try { if (alanlar.dosya.girdi.files[0]) await dosyaOku(alanlar.dosya.girdi.files[0]); } catch (e) { alanlar.dosya.girdi.value = ""; alanlar.dosya.hataYaz(e.message); }
  } });
  alanlar.sehir.kok.hidden = true;
  const kisiNo = () => teklif?.musteri ?? kisiler.get(alanlar.musteri.girdi.value.trim())?.no ?? 0;
  if (teklif) {
    alanlar.musteri.girdi.value = teklif.ad;
    alanlar.musteri.girdi.readOnly = true;
    const not = (teklif.aciklama ?? "").replace(/\s+/g, " ").trim(), sehir = secenek.kisiler.find((k) => k.no === teklif.musteri)?.sehir;
    alanlar.tasarim.girdi.value = not.length > 300 ? `${not.slice(0, 299)}…` : not;
    if (SEHIRLER[sehir]) alanlar.sehir.girdi.value = sehir;
    if (teklif.tasarim) alanlar.dosya.kok.replaceChildren(el("b", {}, "Tasarım dosyası"), el("p", {}, `${teklif.tasarim.dosya}, siparişe eklenecek`));
  }

  const anahtar = `${Date.now()}-${Math.random()}`;
  const satirlar = el("ul", { class: "sip-satirlar" }), uyari = el("div", { class: "kayit__uyari" }), adet = el("span", {}), tutar = el("strong", {});
  const toplam = () => kalemler.reduce((t, k) => t + k.adet * urunBul(k).fiyat, 0);
  const toplamYaz = () => { adet.textContent = `${sayi(kalemler.reduce((t, k) => t + k.adet, 0))} ürün`; tutar.textContent = lira(toplam()); };

  let satirNo = 0;
  function satir(k) {
    const fiyat = el("p", { class: "sip-satir__fiyat" }), nokta = el("i", { class: "sip-kumas", "aria-hidden": "true" }), hata = el("p", { class: "alan__hata", id: `${id}-satir-${++satirNo}`, hidden: true });
    const yaz = () => { const f = urunBul(k).fiyat; fiyat.replaceChildren(el("b", {}, lira(k.adet * f)), el("small", {}, `birimi ${lira(f)}`)); boya(nokta, k.renk); hata.hidden = adetGirdi?.getAttribute("aria-invalid") !== "true"; toplamYaz(); };
    let adetGirdi = null;
    const sec = (etiket, ad, secenekler, degisince) => {
      const s = el("select", { class: "alan__girdi", onchange: () => { k[ad] = s.value; degisince?.(); yaz(); } }, secenekler.map(([v, metin]) => el("option", { value: v, selected: v === k[ad] }, metin)));
      return { kok: el("label", {}, el("span", {}, etiket), s), s };
    };
    const beden = sec("Beden", "beden", bedenler(k.kalip).map((b) => [b, b]));
    const kalip = sec("Ürün", "kalip", kaliplar.map((x) => [x, KALIP[x]]), () => {
      const l = bedenler(k.kalip);
      if (!l.includes(k.beden)) k.beden = l[0];
      beden.s.replaceChildren(...l.map((b) => el("option", { value: b, selected: b === k.beden }, b)));
    });
    const renk = sec("Renk", "renk", secenek.renkler.map((r) => [r, kumasAdi(r)]));
    renk.kok.classList.add("sip-satir__renk");
    renk.kok.append(nokta);
    adetGirdi = el("input", { class: "alan__girdi", type: "number", inputmode: "numeric", min: 1, max: 999, value: k.adet,
      "aria-describedby": hata.id,
      oninput: () => {
        const n = Number(adetGirdi.value), olur = Number.isInteger(n) && n >= 1 && n <= 999;
        if (olur) { k.adet = n; yaz(); } else { hata.textContent = "Adet 1 ile 999 arasında olmalı."; hata.hidden = false; }
        if (olur) adetGirdi.removeAttribute("aria-invalid"); else adetGirdi.setAttribute("aria-invalid", "true");
      } });
    const kok = el("li", { role: "group", "aria-label": "Ürün satırı" }, kalip.kok, sec("Baskı", "baski", [...new Set(secenek.urunler.map((u) => u.baski))].map((b) => [b, BASKI[b]])).kok, renk.kok, beden.kok, el("label", {}, el("span", {}, "Adet"), adetGirdi), fiyat,
      el("button", { class: "sip-kapat", type: "button", "aria-label": "Bu ürünü çıkar", onclick: () => { kalemler.splice(kalemler.indexOf(k), 1); satirlariCiz(); satirlar.querySelector("select").focus(); } }, simge("iptal")), hata);
    kok.hataYaz = (m) => { hata.textContent = m; hata.hidden = !m; };
    yaz();
    return kok;
  }
  function satirlariCiz() {
    satirlar.replaceChildren(...kalemler.map(satir));
    satirlar.classList.toggle("sip-satirlar--tek", kalemler.length === 1);
    toplamYaz();
  }

  const gonder = el("button", { class: "dugme dugme--dolu" }, "Siparişi onayla");
  const p = el("dialog", { class: "sip-form", "aria-labelledby": `${id}-baslik`, onclose: () => p.remove() });
  const form = el("form", { novalidate: true }, el("header", {}, el("h2", { id: `${id}-baslik` }, teklif ? `T-${teklif.no} siparişe çevriliyor` : "Yeni sipariş"), kapat(p)), uyari,
    teklif?.baski === "oner" ? el("p", { class: "sip-form__not" }, "Müşteri baskı türünü bize bıraktı. Satırlarda doğru türü seç, fiyat ona göre değişir.") : null,
    el("div", { class: "sip-form__ust" }, alanlar.musteri.kok, alanlar.teslimat.kok, alanlar.sehir.kok, alanlar.tasarim.kok, alanlar.dosya.kok), el("datalist", { id: liste }, [...kisiler.keys()].map((ad) => el("option", { value: ad }))),
    satirlar,
    el("button", { class: "dugme dugme--yazi sip-ekle", type: "button", onclick: () => { kalemler.push({ ...kalemler.at(-1), adet: 1 }); satirlariCiz(); satirlar.lastChild.querySelector("select").focus(); } }, simge("arti"), "Ürün ekle"),
    el("footer", {}, el("p", {}, "Fiyatlar onay anında bu siparişe kaydedilir. Sonra ürün fiyatı değişse de sipariş değişmez."), el("div", { "aria-live": "polite" }, adet, tutar), gonder));
  form.addEventListener("submit", async (o) => {
    o.preventDefault();
    if (gonder.getAttribute("aria-disabled")) return;
    const hatali = satirlar.querySelector("[aria-invalid]"); // geçersiz adet sessizce düzeltilmez
    if (hatali) { hatali.focus(); return; }
    gonder.setAttribute("aria-disabled", "true");
    uyari.replaceChildren();
    let no = 0, dosyaHatasi = "";
    try {
      ({ no } = await api("siparis-ekle", { anahtar, teklif: teklif?.no ?? null, musteri: kisiNo(), teslimat: alanlar.teslimat.girdi.value, sehir: alanlar.sehir.girdi.value, tasarim: alanlar.tasarim.girdi.value, toplam: toplam(), kalemler: kalemler.map(({ renk, beden, adet: n, ...k }) => ({ urun: urunBul(k).id, renk, beden, adet: n })) }));
    } catch (e) {
      for (const [ad, a] of Object.entries(alanlar)) a.hataYaz(e.alanlar?.[ad] ?? "");
      [...satirlar.children].forEach((s, i) => s.hataYaz(e.alanlar?.[`kalem-${i}`] ?? ""));
      const ilk = Object.keys(alanlar).find((ad) => e.alanlar?.[ad]);
      if (ilk) alanlar[ilk].girdi.focus(); else uyari.replaceChildren(hataBildirimi(e.alanlar?.kalemler ?? e.message));
      if (e.durum === 409) try { secenek = await api("siparis-secenek"); satirlariCiz(); } catch { /* yeni fiyat bir sonraki denemede alınır */ }
    }
    // Sipariş açıldıktan sonra tasarımı yüklenir. Yüklenemezse sipariş durur, baskı masası dosyayı yeniden ister.
    const f = alanlar.dosya.girdi.files[0], hazir = teklif?.tasarim;
    if (no && (f || hazir)) try {
      const d = hazir ?? await dosyaOku(f), l = kalemler.map((k) => yerler(k.kalip, "on")).reduce((a, b) => a.filter((y) => b.includes(y)));
      const yer = { no, yuz: "on", ...ilkYer(kalemler[0].kalip, "on", d, l[0]), surum: null };
      if (hazir) await api("tasarim-yerlestir", { ...yer, tasarim: hazir.no });
      else await api("tasarim-yukle", { ...yer, anahtar: `${anahtar}-tasarim`, dosya: { ad: d.ad, veri: d.veri } });
    } catch (e) { dosyaHatasi = `Sipariş açıldı, tasarım yüklenemedi: ${e.message}`; }
    gonder.removeAttribute("aria-disabled");
    if (no) { p.close(); await eklendi(no, dosyaHatasi); }
  });
  p.append(form);
  satirlariCiz();
  document.body.append(p);
  p.showModal();
  (teklif ? alanlar.teslimat : alanlar.musteri).girdi.focus();
}

// Yalnızca yönetici açar. Eski siparişlerin fiyatı kendi kaleminde durduğu için değişmez.
export async function fiyatPenceresi({ api, goster }) {
  const { urunler } = await api("urun-fiyatlari"), id = `sip-fiyat-${++sira}`, uyari = el("p", { class: "alan__hata", role: "alert" }), girdiler = new Map();
  const p = el("dialog", { class: "sip-form sip-form--fiyat", "aria-labelledby": id, onclose: () => p.remove() }), baskilar = [...new Set(urunler.map((u) => u.baski))];
  const hucre = (u) => {
    const g = el("input", { class: "alan__girdi", type: "number", inputmode: "decimal", min: 1, step: "any", value: u.fiyat / 100, "aria-label": `${KALIP[u.kalip]}, ${BASKI[u.baski]}, lira` });
    girdiler.set(u, g);
    return el("td", { "data-baski": BASKI[u.baski] }, g);
  };
  const kaydet = el("button", { class: "dugme dugme--dolu" }, "Fiyatları kaydet");
  p.append(el("form", {
    novalidate: true,
    onsubmit: async (o) => {
      o.preventDefault();
      if (kaydet.getAttribute("aria-disabled")) return;
      kaydet.setAttribute("aria-disabled", "true");
      uyari.textContent = "";
      let degisen = 0;
      for (const [u, g] of girdiler) {
        const fiyat = Math.round(Number(g.value) * 100);
        g.removeAttribute("aria-invalid");
        if (fiyat === u.fiyat) continue;
        try { await api("urun-fiyat", { urun: u.id, fiyat, eski: u.fiyat }); u.fiyat = fiyat; degisen++; } catch (e) {
          g.setAttribute("aria-invalid", "true");
          g.focus();
          uyari.textContent = `${KALIP[u.kalip]}, ${BASKI[u.baski]}: ${e.message}${degisen ? ` Önceki ${degisen} fiyat kaydedildi.` : ""}`;
          kaydet.removeAttribute("aria-disabled");
          return;
        }
      }
      p.close();
      goster(degisen ? `${degisen} fiyat değişti. Bundan sonraki siparişlerde geçerli, eski siparişler aynı kaldı.` : "Fiyatlarda değişiklik yok.");
    }
  }, el("header", {}, el("h2", { id }, "Ürün fiyatları"), kapat(p)),
    el("p", {}, "Yeni fiyat bundan sonraki siparişlere yazılır, eski siparişler değişmez. Sitedeki fiyatlar buradan değişmez."),
    el("table", { class: "sip-fiyatlar" }, el("thead", {}, el("tr", {}, el("th", { scope: "col" }, "Ürün"), baskilar.map((b) => el("th", { scope: "col" }, `${BASKI[b]}, ₺`)))),
      el("tbody", {}, [...Map.groupBy(urunler, (u) => u.kalip)].map(([kalip, l]) => el("tr", {}, el("th", { scope: "row" }, KALIP[kalip]), baskilar.map((b) => { const u = l.find((x) => x.baski === b); return u ? hucre(u) : el("td", {}); }))))),
    uyari, el("footer", {}, el("button", { class: "dugme dugme--cizgi", type: "button", onclick: () => p.close() }, "Vazgeç"), kaydet)));
  document.body.append(p);
  p.showModal();
}
