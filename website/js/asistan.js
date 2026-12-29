/* Atölye Asistanı: bütün sayfalarda sağ altta açılan sohbet. Yanıtı /api/asistan verir (sunucu/asistan.mjs).
   Ekranı bu dosya kurar; JavaScript kapalıysa düğme hiç görünmez. Metinler textContent ile yazılır.
   Adresin sonunda #asistan varsa kendiliğinden açılır. Görünüşü style.css §8n'dedir. */
(() => {
  const TELEFON = "+905524373925", WHATSAPP = "https://wa.me/905524373925";
  const PERSONELE = "Bunun cevabını ben veremiyorum. WhatsApp'tan veya telefon üzerinden personel arkadaşlarımızla iletişime geçin.";
  const KOK = new URL("..", document.currentScript.src).href; // 404 sayfası iç adreslerde de açılır
  const RAY = `${KOK}assets/images/rail/`;
  // Kumaş ve beden bilgisi sunucu/atolye-bilgisi.json ile aynıdır; tools/asistan-kontrol.mjs farkı söyler.
  const URUNLER = {
    "regular-tisort": { ad: "Regular Tişört", foto: "regular-tisort", pamuk: 100, kumas: "Penye pamuk", beden: "XS\u00a0–\u00a03XL" },
    "oversize-tisort": { ad: "Oversize Tişört", foto: "oversize-tisort", pamuk: 100, kumas: "Pamuk, geniş kesim", beden: "XS\u00a0–\u00a03XL" },
    "polo-yaka": { ad: "Polo Yaka", foto: "polo-yaka", pamuk: 95, kumas: "Pike pamuk", beden: "S\u00a0–\u00a03XL" },
    "bisiklet-yaka-sweatshirt": { ad: "Bisiklet Yaka Sweatshirt", foto: "sweatshirt", pamuk: 100, kumas: "3 iplik, şardonlu", beden: "XS\u00a0–\u00a03XL" },
    "kapusonlu-hoodie": { ad: "Kapüşonlu Hoodie", foto: "hoodie", pamuk: 100, kumas: "Tok dokulu pamuk", beden: "XS\u00a0–\u00a03XL" },
    "fermuarli-hoodie": { ad: "Fermuarlı Hoodie", foto: "fermuarli-hoodie", pamuk: 100, kumas: "3 iplik pamuk", beden: "S\u00a0–\u00a03XL" }
  };
  // Sorudaki kumaş rengi, products.js'teki renk; fotoğraf bu renge boyanır.
  const RENKLER = { siyah: ["Siyah", "#17181A", /siyah/i], beyaz: ["Beyaz", "#FAF9F6", /beyaz/i], antrasit: ["Antrasit", "#2F3134", /antrasit/i], "espresso-kahve": ["Espresso Kahve", "#3B2618", /kahve|espresso/i], "kemik-krem": ["Kemik Krem", "#F4ECDF", /krem|kemik/i] };
  const renkBul = (soru) => Object.keys(RENKLER).find((r) => RENKLER[r][2].test(soru ?? ""));
  const ILK_SORULAR = ["Hangisi %100 pamuk?", "Hangi baskı uygun?", "Cumartesi açık mısınız?"];

  const el = (etiket, ozellik = {}, ...cocuk) => {
    const e = document.createElement(etiket);
    for (const [ad, d] of Object.entries(ozellik)) {
      if (d == null || d === false) continue;
      if (ad.startsWith("on")) e.addEventListener(ad.slice(2), d); else e.setAttribute(ad, d === true ? "" : d);
    }
    e.append(...cocuk.flat().filter((c) => c != null && c !== false));
    return e;
  };
  const YOLLAR = {
    sohbet: "M12.5 4a8 8 0 1 1-4 14.9L4 20l1.2-4.3A8 8 0 0 1 12.5 4ZM9 10.5h7M9 13.5h4.5",
    kapat: "m7 7 10 10M17 7 7 17", buyut: "M14 5h5v5M10 19H5v-5M19 5l-6 6M5 19l6-6", kucult: "M19 10h-5V5M5 14h5v5M14 10l5-5M10 14l-5 5",
    gonder: "M12 19V5M6 11l6-6 6 6", telefon: "M5 4h4l1.500 4.500-2.300 1.500a12 12 0 0 0 5.800 5.800l1.500-2.300L20 15v4a1.500 1.500 0 0 1-1.600 1.500C10.500 20 4 13.500 3.500 5.600A1.500 1.500 0 0 1 5 4Z",
    whatsapp: "m4 20 1.200-4.200A8.200 8.200 0 1 1 8.300 19L4 20ZM9.200 8.300c-.5 3.200 3.400 7 6.500 6.500l.6-1.800-2-1-.9.9a5.300 5.300 0 0 1-2.300-2.300l.9-.9-1-2-1.800.6Z"
  };
  const simge = (ad) => {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), y = document.createElementNS("http://www.w3.org/2000/svg", "path");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", "asistan-simge"); y.setAttribute("d", YOLLAR[ad]);
    s.append(y);
    return s;
  };

  /* --- Kalıcı durum: sayfa değişince konuşma sürer, sekme kapanınca silinir --- */
  const ANAHTAR = "jps-asistan";
  let durum = { konusma: [], acik: false, genis: false };
  try { durum = { ...durum, ...JSON.parse(sessionStorage.getItem(ANAHTAR)) }; } catch { /* ilk açılış ya da depolama kapalı */ }
  const sakla = () => { try { sessionStorage.setItem(ANAHTAR, JSON.stringify({ ...durum, konusma: durum.konusma.slice(-24) })); } catch { /* saklanmaz */ } };

  /* --- Parçalar --------------------------------------------------------------- */
  const foto = (u, sinif) => el("img", { class: sinif, src: `${RAY}${u.foto}-on-520.webp`, alt: "", width: 520, height: 780, loading: "lazy", decoding: "async" });
  // Renk istendiyse boş kalıbın fotoğrafı js/urun-tonu.js ile boyanır; dosya o sayfada yoksa ilk ihtiyaçta yüklenir.
  let tonIstendi = false;
  function tonYukle() {
    if (tonIstendi) return;
    tonIstendi = true;
    document.head.append(el("script", { src: `${KOK}js/urun-tonu.js`, onload: () => { delete vitrin.dataset.urun; ciz(); } }));
  }
  const suzgecler = el("div", { class: "asistan-suzgec", "aria-hidden": "true" });
  function renkliFoto(id, renk, sinif) {
    const u = URUNLER[id];
    if (!renk || !window.UrunTonu) { if (renk) tonYukle(); return foto(u, sinif); }
    const ad = `asistan-ton-${id}-${renk}`, SVG = "http://www.w3.org/2000/svg";
    if (!document.getElementById(ad)) {
      const svg = document.createElementNS(SVG, "svg"), f = svg.appendChild(document.createElementNS(SVG, "filter")), m = f.appendChild(document.createElementNS(SVG, "feColorMatrix"));
      f.id = ad;
      f.setAttribute("color-interpolation-filters", "sRGB");
      m.setAttribute("values", window.UrunTonu.matris(id, renk, RENKLER[renk][1], "on"));
      suzgecler.append(svg);
    }
    return el("img", { class: sinif, src: `${KOK}${window.UrunTonu.adres(id, "on")}`, alt: "", width: 1040, height: 1560, decoding: "async", style: `filter:url(#${ad})` });
  }
  // Pamuk çubuğu: dolu kısım pamuk, kalan kısım polyester.
  const kumasCubugu = (u) => el("div", { class: "asistan-kumas" },
    el("p", {}, el("b", {}, `%${u.pamuk} pamuk`), u.pamuk < 100 ? el("span", {}, `%${100 - u.pamuk} polyester`) : null),
    el("i", { "aria-hidden": "true", style: `--pamuk:${u.pamuk}%` }));
  const kisiler = (soru) => el("div", { class: "asistan-kisi" },
    el("a", { class: "btn asistan-kisi__wp", href: `${WHATSAPP}${soru ? `?text=${encodeURIComponent(soru)}` : ""}`, target: "_blank", rel: "noopener" }, simge("whatsapp"), "WhatsApp'tan yaz"),
    el("a", { class: "btn btn--outline", href: `tel:${TELEFON}` }, simge("telefon"), "Telefonla ara"));
  const EYLEM = {
    teklif: () => el("a", { class: "btn btn--outline", href: `${KOK}teklif.html` }, "Teklif formunu aç"),
    tasarla: () => el("a", { class: "btn btn--outline", href: `${KOK}tasarla.html` }, "Just AI ile çiz"),
    urunler: () => el("a", { class: "btn btn--outline", href: `${KOK}urunler.html` }, "Ürünleri aç")
  };

  function urunKarti(id, renk) {
    const u = URUNLER[id];
    return el("a", { class: "asistan-urun", href: `${KOK}urunler.html#${id}`, onclick: () => { durum.acik = false; sakla(); if (/urunler/.test(location.pathname)) kapat(); }, "aria-label": `${u.ad}, ürünler sayfasında aç` }, renkliFoto(id, renk, "asistan-urun__foto"),
      el("div", {}, el("strong", {}, u.ad), el("span", { class: "asistan-urun__alt" }, `${renk ? `${RENKLER[renk][0]}. ` : ""}${u.kumas}. `, el("span", { class: "asistan-birlikte" }, `${u.beden} beden`)), kumasCubugu(u)));
  }
  function balon(m, sonuncu) {
    if (m.kim === "musteri") return el("li", { class: "asistan-ben" }, el("span", { class: "visually-hidden" }, "Sen: "), m.metin);
    const eylemler = [m.personele ? null : EYLEM[m.eylem]?.(), m.eylem !== "yok" || m.personele ? el("button", { class: "btn btn--outline", type: "button", onclick: talepAc }, "Atölye bana dönsün") : null].filter(Boolean);
    return el("li", { class: "asistan-o" },
      el("span", { class: "visually-hidden" }, "Asistan: "),
      m.metin ? el("p", {}, m.metin) : null,
      m.personele ? el("div", { class: "asistan-personel" }, m.konu ? el("h3", {}, m.konu) : null, el("p", {}, PERSONELE), kisiler(m.soru)) : null,
      m.urunler?.length ? el("div", { class: `asistan-urunler${m.urunler.length > 3 ? " asistan-urunler--cok" : ""}` }, m.urunler.filter((u) => URUNLER[u]).map((u) => urunKarti(u, renkBul(m.soru)))) : null,
      m.no ? el("p", { class: "asistan-no" }, `Kayıt numaran ${m.no}`) : null,
      eylemler.length && sonuncu ? el("div", { class: "asistan-eylem" }, eylemler) : null,
      sonuncu && m.sorular?.length ? soruDugmeleri(m.sorular) : null);
  }
  const soruDugmeleri = (sorular) => el("div", { class: "asistan-sorular" }, sorular.map((s) => el("button", { type: "button", onclick: () => sor(s) }, s)));

  // Boş ekran: altı kalıp gerçek fotoğrafıyla durur, dokununca kumaşı anlatılır.
  const karsilama = () => el("div", { class: "asistan-bos" },
    el("p", { class: "asistan-bos__soz" }, "Hangisinin kumaşını merak ediyorsun?"),
    el("div", { class: "asistan-raf" }, Object.values(URUNLER).map((u) => el("button", { type: "button", onclick: () => sor(`${u.ad} kumaşı ve pamuk oranı nedir?`) }, foto(u), el("span", {}, u.ad)))),
    soruDugmeleri(ILK_SORULAR));

  /* --- Pencere ---------------------------------------------------------------- */
  const akis = el("div", { class: "asistan-akis", tabindex: "0", role: "log", "aria-label": "Konuşma" });
  const girdi = el("textarea", { rows: 1, maxlength: 400, "aria-label": "Sorun", placeholder: "Kumaş, beden ya da baskı sor", enterkeyhint: "send" });
  const gonder = el("button", { class: "asistan-gonder", type: "submit", "aria-label": "Gönder" }, simge("gonder"));
  const form = el("form", { class: "asistan-yaz", onsubmit: (o) => { o.preventDefault(); sor(girdi.value); } }, girdi, gonder);
  const boyut = el("button", { class: "asistan-ust__dugme asistan-ust__boyut", type: "button", onclick: () => { durum.genis = !durum.genis; boyutla(); sakla(); } });
  const vitrin = el("aside", { class: "asistan-vitrin", "aria-hidden": "true" });
  const NOT = "Yanıtları yapay zekâ yazar. Sorunda kişisel bilgi paylaşma.", not = el("p", { class: "asistan-not" }, NOT);
  const pencere = el("dialog", { class: "asistan", id: "asistan-pencere", "aria-labelledby": "asistan-baslik" },
    vitrin,
    el("div", { class: "asistan-sag" },
      el("header", { class: "asistan-ust" },
        el("div", {}, el("h2", { id: "asistan-baslik" }, "Atölye Asistanı"), el("p", {}, "Kumaşı, kalıbı ve baskıyı sor")),
        boyut, el("button", { class: "asistan-ust__dugme", type: "button", "aria-label": "Kapat", onclick: () => kapat() }, simge("kapat"))),
      akis, form,
      not));
  const dugme = el("button", { class: "asistan-ac", type: "button", "aria-label": "Atölye Asistanı", "aria-haspopup": "dialog", "aria-controls": "asistan-pencere", "aria-expanded": "false", onclick: () => ac(true) },
    simge("sohbet"), el("span", {}, "Atölye Asistanı"));

  function vitrinCiz() {
    const id = durum.konusma.findLast((m) => m.urunler?.length)?.urunler[0] ?? "kapusonlu-hoodie", renk = renkBul(durum.konusma.findLast((m) => m.urunler?.length)?.soru), u = URUNLER[id] ?? URUNLER["kapusonlu-hoodie"];
    if (vitrin.dataset.urun === id + renk) return;
    vitrin.dataset.urun = id + renk;
    vitrin.replaceChildren(renk ? renkliFoto(id, renk) : el("img", { src: `${RAY}${u.foto}-on.webp`, alt: "", width: 1040, height: 1560, decoding: "async" }), el("div", {}, el("strong", {}, u.ad), kumasCubugu(u), el("p", {}, `${u.kumas}. ${u.beden} beden`)));
  }
  function boyutla() {
    pencere.classList.toggle("asistan--genis", durum.genis);
    boyut.setAttribute("aria-label", durum.genis ? "Küçült" : "Büyüt");
    boyut.replaceChildren(simge(durum.genis ? "kucult" : "buyut"));
    if (durum.genis) vitrinCiz();
  }
  const sonaKay = () => { const s = akis.querySelector(".asistan-liste > :last-child"); if (s) akis.scrollTop = (s.previousElementSibling ?? s).offsetTop - akis.offsetTop - 16; };
  function ciz() {
    not.textContent = NOT;
    akis.replaceChildren(durum.konusma.length ? el("ol", { class: "asistan-liste", role: "list" }, durum.konusma.map((m, i) => balon(m, i === durum.konusma.length - 1))) : karsilama());
    if (durum.genis) vitrinCiz();
    sonaKay();
  }

  const dar = matchMedia("(max-width: 40em)");
  // Telefonda formun gönderme düğmesi ekrandayken asistan düğmesi çekilir, üstüne binmez.
  const gorunen = new Set(), izle = new IntersectionObserver((liste) => {
    for (const x of liste) if (x.isIntersecting) gorunen.add(x.target); else gorunen.delete(x.target);
    dugme.classList.toggle("asistan-ac--cekil", gorunen.size > 0);
  }, { rootMargin: "-55% 0px 0px 0px" });
  document.querySelectorAll("main form button[type=submit]").forEach((d) => izle.observe(d));
  function ac(odakla) {
    if (pencere.open) return;
    ciz();
    // Telefonda bütün ekranı kapladığı için arkası kilitlenir; masaüstünde sayfa kullanılmaya devam eder.
    if (dar.matches) pencere.showModal(); else pencere.show();
    dugme.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("asistan-acik");
    durum.acik = true;
    sakla();
    sonaKay();
    if (odakla && !dar.matches) girdi.focus();
  }
  const kapat = () => pencere.close();
  pencere.addEventListener("close", () => {
    dugme.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("asistan-acik");
    durum.acik = false;
    sakla();
    dugme.focus({ preventScroll: true });
  });
  pencere.addEventListener("keydown", (o) => { if (o.key === "Escape" && !dar.matches) { o.preventDefault(); kapat(); } });
  dar.addEventListener("change", () => { if (pencere.open) { pencere.close(); ac(false); } });

  /* --- Soru ------------------------------------------------------------------- */
  const boyla = () => { girdi.style.blockSize = "auto"; girdi.style.blockSize = `${Math.min(girdi.scrollHeight + 2, 132)}px`; };
  girdi.addEventListener("input", boyla);
  girdi.addEventListener("keydown", (o) => { if (o.key === "Enter" && !o.shiftKey && !o.isComposing) { o.preventDefault(); form.requestSubmit(); } });

  let mesgul = false;
  async function sor(ham) {
    const soru = ham.replace(/\s+/g, " ").trim();
    if (!soru || mesgul) { if (!soru) girdi.focus(); return; }
    mesgul = true;
    gonder.setAttribute("aria-disabled", "true");
    const gecmis = durum.konusma.slice(-8).map((m) => ({ kim: m.kim, metin: m.metin || PERSONELE }));
    durum.konusma.push({ kim: "musteri", metin: soru });
    girdi.value = "";
    boyla();
    ciz();
    akis.querySelector(".asistan-liste").append(el("li", { class: "asistan-o asistan-bekle" }, el("span", {}, "Yanıt hazırlanıyor"), el("i", { "aria-hidden": "true" })));
    akis.scrollTop = akis.scrollHeight;
    let yanit;
    try {
      const y = await fetch("/api/asistan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ soru, gecmis }), signal: AbortSignal.timeout(50000) });
      const v = await y.json();
      yanit = y.ok ? { metin: v.yanit, urunler: v.urunler, personele: v.personele, konu: v.konu, eylem: v.eylem, sorular: v.sorular } : { metin: v.mesaj || "Şu an yanıt veremiyorum.", personele: true };
    } catch {
      yanit = { metin: "Bağlantı kurulamadı, sorun bana ulaşmadı.", personele: true };
    }
    durum.konusma.push({ kim: "asistan", eylem: "yok", soru, ...yanit });
    mesgul = false;
    gonder.removeAttribute("aria-disabled");
    sakla();
    ciz();
  }

  /* --- Talebi atölyeye iletme: iletişim formuyla aynı adres, kayıt CRM'e düşer. Bu bilgiler yapay zekâya gitmez. --- */
  function talepAc() {
    akis.querySelector(".asistan-talep")?.remove();
    const alan = (ad, etiket, girdiOzelligi, tur = "input") => el("label", {}, el("span", {}, etiket), el(tur, { name: ad, required: ad !== "telefon", ...girdiOzelligi }), el("small", { "data-hata": ad, role: "alert" }));
    const sorular = durum.konusma.filter((m) => m.kim === "musteri").slice(-3).map((m) => m.metin).join("\n");
    const anahtar = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const mesaj = alan("mesaj", "Atölyeye mesajın", { rows: 4, maxlength: 1400 }, "textarea");
    mesaj.querySelector("textarea").value = sorular;
    const sorun = el("p", { class: "asistan-talep__sorun", role: "alert" }), yolla = el("button", { class: "btn", type: "submit" }, "Atölyeye ilet");
    const f = el("form", { class: "asistan-talep", novalidate: true },
      el("h3", {}, "Atölye sana dönsün"), alan("ad", "Ad soyad", { autocomplete: "name", maxlength: 80 }), alan("eposta", "E-posta", { type: "email", autocomplete: "email", maxlength: 120 }), alan("telefon", "Telefon (isteğe bağlı)", { type: "tel", autocomplete: "tel", maxlength: 20, placeholder: "05xx xxx xx xx" }), mesaj,
      el("label", { class: "asistan-talep__onay" }, el("input", { type: "checkbox", name: "kvkk" }), el("span", {}, el("a", { href: `${KOK}iletisim.html#kvkk-metni`, target: "_blank" }, "Aydınlatma metnini"), " okudum.")), el("small", { "data-hata": "kvkk", role: "alert" }),
      sorun, el("div", { class: "asistan-eylem" }, yolla, el("button", { class: "btn btn--outline", type: "button", onclick: () => { f.remove(); not.textContent = NOT; girdi.focus(); } }, "Vazgeç")));
    f.addEventListener("submit", async (o) => {
      o.preventDefault();
      if (yolla.getAttribute("aria-disabled")) return;
      const d = f.elements;
      const hatalar = {
        ad: [...d.ad.value.trim()].length < 2 && "Adını yaz.", eposta: !/^[^\s@<>,;]+@(?:[^\s@<>,;.]+\.)+[^\s@<>,;.]{2,}$/.test(d.eposta.value.trim()) && "E-posta adresini yaz. Örnek: ad@ornek.com",
        mesaj: d.mesaj.value.trim().length < 10 && "En az 10 karakter yaz.", telefon: d.telefon.value.trim() && !/^\+?[\d\s().-]{10,20}$/.test(d.telefon.value.trim()) && "Telefonu 10 ya da 11 haneli yaz.", kvkk: !d.kvkk.checked && "Göndermek için aydınlatma metnini okuduğunu işaretle."
      };
      const goster = (h) => { for (const ad of ["ad", "eposta", "telefon", "mesaj", "kvkk"]) { f.querySelector(`[data-hata="${ad}"]`).textContent = h[ad] || ""; if (h[ad]) d[ad].setAttribute("aria-invalid", "true"); else d[ad].removeAttribute("aria-invalid"); } f.querySelector("[aria-invalid]")?.focus(); };
      goster(hatalar);
      if (Object.values(hatalar).some(Boolean)) return;
      yolla.setAttribute("aria-disabled", "true");
      sorun.textContent = "";
      try {
        const y = await fetch("/api/iletisim", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ad: d.ad.value, eposta: d.eposta.value, telefon: d.telefon.value, konu: "diger", mesaj: `Atölye Asistanı üzerinden:\n${d.mesaj.value.trim()}${d.telefon.value.trim() ? `\nTelefon: ${d.telefon.value.trim()}` : ""}`, kvkk: true, anahtar }), signal: AbortSignal.timeout(15000) });
        const v = await y.json().catch(() => null);
        if (y.status === 201 && v?.no) {
          durum.konusma.push({ kim: "asistan", metin: `Mesajın atölyeye ulaştı. Sana ${d.telefon.value.trim() ? "telefonla ya da " : ""}e-postayla döneceğiz.`, no: v.no, eylem: "yok" });
          sakla();
          ciz();
          girdi.focus();
          return;
        }
        if (v?.hatalar) goster(v.hatalar); else sorun.textContent = v?.mesaj || "Mesajın şu an kaydedilemedi.";
      } catch { sorun.textContent = "Bağlantı kurulamadı, mesajın gönderilmedi. Yazdıkların duruyor."; }
      yolla.removeAttribute("aria-disabled");
      if (sorun.textContent && !f.querySelector(".asistan-kisi")) f.append(kisiler(d.mesaj.value));
    });
    not.textContent = "Formdaki bilgiler yapay zekâya gitmez, yalnızca atölyeye iletilir.";
    akis.append(f);
    akis.scrollTop = f.offsetTop - akis.offsetTop - 16;
    f.elements.ad.focus({ preventScroll: true });
  }

  document.body.append(dugme, pencere, suzgecler);
  boyutla();
  const adresten = () => { if (location.hash === "#asistan") ac(true); };
  addEventListener("hashchange", adresten);
  adresten();
  if (durum.acik && !dar.matches) ac(false);
})();
