/* =========================================================================
   JustPassionStudio — Just AI tasarım sayfası (tasarla.js)
   -------------------------------------------------------------------------
   Yalnızca tasarla.html'de yüklenir; dış kütüphane kullanmaz.
     1. Ürün, renk ve baskı verisi; önizleme ve kumaş tonu
     1b. Prova masası: yüz sekmeleri, sürükleme, boyutlandırma, klavye
     2. Güvenlik: gelen SVG yalnızca izinli öğelerle kabul edilir
     3. Çizdirme: önce sunucu (sunucu/just-ai.mjs). Cloudflare bağlıysa gerçek görsel
        gelir ve just-ai-gorsel.js zeminini siler; bağlı değilse Gemini SVG çizer.
        Sunucu ya da anahtar yoksa tarayıcıdaki örnek mod (just-ai-ornek.js) çalışır.
     4. Sürümler, düzeltme, indirme ve teklif bağlantısı
   ========================================================================= */
(function () {
  "use strict";

  var form = document.querySelector("[data-tasarla]");
  if (!form) return;

  /* -----------------------------------------------------------------------
     1. VERİ — adlar ve renkler products.js ve sunucu/just-ai.mjs ile aynıdır.
     asil: fotoğraf bu renkte çekildiyse ton uygulanmaz; boşsa her renk tonlanır.
     ton: fotoğraftaki kumaşın koyu, orta ve açık parlaklığı (0–1, ölçülmüş).
     alan: güvenli baskı alanı, fotoğrafın yüzdesi olarak [sol, üst, en, boy].
     İki alan varsa (fermuar, düğme patı) tasarım ortadaki şeride hiç giremez.
     ----------------------------------------------------------------------- */
  var URUNLER = {
    "regular-tisort": { ad: "Regular Tişört", foto: "regular-tisort", asil: "",
      ton: { on: [0.784, 0.879, 0.922], arka: [0.779, 0.872, 0.918] },
      alan: { on: [[30, 27, 40, 46]], arka: [[30, 23, 40, 50]] } },
    "oversize-tisort": { ad: "Oversize Tişört", foto: "oversize-tisort", asil: "siyah",
      ton: { on: [0.063, 0.110, 0.157], arka: [0.047, 0.106, 0.165] },
      alan: { on: [[31, 31, 38, 42]], arka: [[31, 28, 38, 44]] } },
    "polo-yaka": { ad: "Polo Yaka", foto: "polo-yaka", asil: "", dtgZayif: true,
      ton: { on: [0.733, 0.876, 0.933], arka: [0.739, 0.870, 0.925] },
      alan: { on: [[27.5, 30, 17, 26], [55.5, 30, 17, 26]], arka: [[31, 25, 38, 46]] } },
    "bisiklet-yaka-sweatshirt": { ad: "Bisiklet Yaka Sweatshirt", foto: "sweatshirt", asil: "espresso-kahve",
      ton: { on: [0.102, 0.166, 0.237], arka: [0.084, 0.162, 0.228] },
      alan: { on: [[31, 29, 38, 40]], arka: [[31, 29, 38, 40]] } },
    "kapusonlu-hoodie": { ad: "Kapüşonlu Hoodie", foto: "hoodie", asil: "",
      ton: { on: [0.601, 0.756, 0.836], arka: [0.483, 0.694, 0.826] },
      alan: { on: [[34.5, 34.2, 31, 24.2]], arka: [[32, 39, 36, 33]] } },
    "fermuarli-hoodie": { ad: "Fermuarlı Hoodie", foto: "fermuarli-hoodie", asil: "antrasit", dtgZayif: true,
      ton: { on: [0.127, 0.212, 0.292], arka: [0.086, 0.193, 0.283] },
      alan: { on: [[26, 32, 15, 24], [59, 32, 15, 24]], arka: [[32, 36.5, 36, 34]] } }
  };
  var KUMASLAR = {
    "beyaz": { ad: "Beyaz", hex: "#FAF9F6", koyu: false },
    "kemik-krem": { ad: "Kemik Krem", hex: "#F4ECDF", koyu: false },
    "espresso-kahve": { ad: "Espresso Kahve", hex: "#3B2618", koyu: true },
    "antrasit": { ad: "Antrasit", hex: "#2F3134", koyu: true },
    "siyah": { ad: "Siyah", hex: "#17181A", koyu: true }
  };
  var BASKILAR = { dtg: "Epson DTG Baskı", dtf: "DTF Baskı", nakis: "Özel Nakış" };
  var YUZLER = { on: "Ön Yüz", arka: "Arka Yüz" };

  // Hızlı konumlar: [ad, alan sırası, yatay 0–1, dikey 0–1, ölçek %]. Sol ve sağ,
  // giyen kişiye göredir; bu yüzden "Sol Göğüs" fotoğrafın sağındadır.
  var KONUMLAR = {
    on: [["Göğüs Ortası", 0, 0.5, 0.35, 72], ["Sol Göğüs", 0, 0.84, 0.17, 28], ["Sağ Göğüs", 0, 0.16, 0.17, 28]],
    onIkili: [["Sol Göğüs", 1, 0.5, 0.35, 80], ["Sağ Göğüs", 0, 0.5, 0.35, 80]],
    arka: [["Sırt Ortası", 0, 0.5, 0.3, 76], ["Tam Sırt", 0, 0.5, 0.5, 96], ["Ense Altı", 0, 0.5, 0, 28]]
  };
  var EN_AZ = 28, EN_COK = 96;   // ölçek, güvenli alan genişliğinin yüzdesidir
  var NAKIS_SINIRI = 62;
  var BOY = 0.8;                 // tasarım 5:6, fotoğraf 2:3: yükseklik% = genişlik% × 0,8
  var WHATSAPP = "https://wa.me/905524373925";

  function bul(ad) { return document.querySelector("[data-" + ad + "]"); }

  var fikir = form.elements.fikir;
  var dugme = bul("ciz");
  var dugmeYazi = bul("ciz-yazi");
  var sayac = bul("sayac");
  var hataKutusu = bul("hata");
  var sahne = bul("sahne");
  var urunFoto = bul("urun-foto");
  var baskiAlani = bul("baski-alani");
  var tasarimImg = bul("tasarim");
  var yalnizImg = bul("yalniz");
  var durum = bul("durum");
  var sonuc = bul("sonuc");
  var ornekNotu = bul("ornek-notu");
  var renkNotu = bul("renk-notu");
  var mockup = bul("mockup");
  var kontrol = bul("kontrol");
  var konumKutusu = bul("konumlar");
  var atolyeNotu = bul("atolye-notu");
  var alanlar = Array.prototype.slice.call(document.querySelectorAll("[data-alan]"));
  var sekmeler = Array.prototype.slice.call(document.querySelectorAll("[data-yuz]"));
  var gorunum = bul("gorunum");
  var surumler = bul("surumler");
  var surumListesi = bul("surum-listesi");
  var duzeltForm = document.querySelector("[data-duzelt]");
  var duzeltHata = bul("duzelt-hata");
  var duzeltDugmeleri = Array.prototype.slice.call(document.querySelectorAll("[data-duzelt] button"));
  var azHareket = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Anahtar varsa sunucu sayfayı data-just-ai="canli" ile gönderir.
  var studyo = document.querySelector("[data-just-ai]");
  var canli = studyo.getAttribute("data-just-ai") === "canli";
  function gorselAcik() { return canli && studyo.getAttribute("data-gorsel") === "acik"; }
  var gecmis = [];
  var secili = -1;
  var mesgul = false;
  var yuz = "on";
  var yerler = {}; // her kalıbın her yüzü kendi yerini ve ölçeğini hatırlar

  function urunId() { return form.elements.urun.value; }

  function kumasId() { return form.elements.kumas.value; }
  function baskiId() { return form.elements.baski.value; }
  function fotoAdresi(u, y) { return "assets/images/rail/" + u.foto + (y === "on" ? "-on-bos" : "-arka") + ".webp"; }

  // Her piksel: yeni renk = hedef renk + (parlaklık − fotoğrafın orta parlaklığı) × eğim.
  // Kıvrım ve gölge kalır, renk çamurlaşmaz. Fotoğrafın kendi renginde ton uygulanmaz.
  function tonuYaz(u, kumas) {
    var satirlar = ["1 0 0 0 0", "0 1 0 0 0", "0 0 1 0 0"];
    if (u.asil !== kumas) {
      var k = KUMASLAR[kumas], o = u.ton[yuz];
      var egim = (k.koyu ? 0.12 : 0.17) / (o[2] - o[0]);
      satirlar = [1, 3, 5].map(function (i) {
        var hedef = parseInt(k.hex.substr(i, 2), 16) / 255 * (k.koyu ? 1.06 : 0.96);
        return [0.2126 * egim, 0.7152 * egim, 0.0722 * egim, 0, hedef - o[1] * egim].map(function (n) { return n.toFixed(4); }).join(" ");
      });
    }
    bul("ton").setAttribute("values", satirlar.join(" ") + " 0 0 0 1 0");
  }

  function onizlemeyiKur() {
    var u = URUNLER[urunId()], k = KUMASLAR[kumasId()];
    var adres = fotoAdresi(u, yuz);
    if (urunFoto.getAttribute("src") !== adres) urunFoto.src = adres;
    urunFoto.alt = k.ad + " " + u.ad + (yuz === "on" ? ", önden görünüm" : ", arkadan görünüm");
    new Image().src = fotoAdresi(u, yuz === "on" ? "arka" : "on"); // sekme değişince beklemesin
    tonuYaz(u, kumasId());
    sahne.style.setProperty("--kumas", k.hex);
    bul("renk-ornek").style.setProperty("--kumas", k.hex);
    bul("renk-adi").textContent = k.ad;
    sahne.classList.toggle("is-koyu", k.koyu);
    alanlar.forEach(function (el, i) {
      var a = u.alan[yuz][i];
      el.hidden = !a;
      if (a) { el.style.left = a[0] + "%"; el.style.top = a[1] + "%"; el.style.width = a[2] + "%"; el.style.height = a[3] + "%"; }
    });
    konumlariKur();
    yerles();
    bul("secim").textContent = [BASKILAR[baskiId()], u.ad, k.ad, YUZLER[yuz]].join(", ");

    var s = gecmis[secili];
    // Örnek tasarım yeni seçime kendiliğinden uyarlanır; yapay zekâ tasarımında sorulur.
    if (s && s.ornek && (s.urun !== urunId() || s.kumas !== kumasId() || s.baski !== baskiId())) {
      s.urun = urunId(); s.kumas = kumasId(); s.baski = baskiId();
      var c = ornekCiz({ fikir: s.fikir, urun: s.urun, kumas: s.kumas, baski: s.baski, tur: s.tur, yaziOlcegi: s.yaziOlcegi });
      s.svg = temizle(c.svg); s.yontem = c.yontem; s.yontemNedeni = c.yontem_nedeni;
      goster(secili);
      return;
    }
    var renkFarkli = s && KUMASLAR[s.kumas].koyu !== k.koyu, baskiFarkli = s && s.baski !== baskiId();
    renkNotu.hidden = !(renkFarkli || baskiFarkli);
    bul("renk-notu-yazi").textContent = renkFarkli ? "Tasarımın renkleri " + k.ad + " kumaşta zor okunabilir." : baskiFarkli ? "Bu tasarım " + BASKILAR[s.baski] + " için çizildi." : "";
  }

  /* -----------------------------------------------------------------------
     1b. PROVA MASASI
     Yer, fotoğrafın yüzdesidir: x ve y tasarımın merkezi, s ölçektir. Ekran
     boyu değişince yeniden hesap gerekmez. Her değişiklik sinirla()'dan geçer.
     ----------------------------------------------------------------------- */
  function yuzAlanlari() { return URUNLER[urunId()].alan[yuz]; }
  function hazirKonumlar() { return KONUMLAR[yuz === "on" && yuzAlanlari().length > 1 ? "onIkili" : yuz]; }
  function arala(n, az, cok) { return Math.min(cok, Math.max(az, n)); }

  // Merkeze en yakın baskı alanı: tasarım fermuarın bir yanından öbürüne atlar, üstünde durmaz.
  function alanBul(x) {
    return yuzAlanlari().reduce(function (en, a) {
      return Math.abs(x - a[0] - a[2] / 2) < Math.abs(x - en[0] - en[2] / 2) ? a : en;
    });
  }

  function sinirla(p) {
    var a = alanBul(p.x), s = arala(p.s, EN_AZ, EN_COK);
    var en = a[2] * s / 100, boy = en * BOY;
    return { s: s, x: arala(p.x, a[0] + en / 2, a[0] + a[2] - en / 2), y: arala(p.y, a[1] + boy / 2, a[1] + a[3] - boy / 2) };
  }

  function konumaCevir(k) {
    var a = yuzAlanlari()[k[1]];
    return sinirla({ x: a[0] + a[2] * k[2], y: a[1] + a[3] * k[3], s: k[4] });
  }

  function yer() { return yerler[urunId() + yuz] || konumaCevir(hazirKonumlar()[0]); }
  function yerDegistir(p) { yerler[urunId() + yuz] = sinirla(p); yerles(); }

  function konumAdi() {
    var p = yer();
    var k = hazirKonumlar().filter(function (h) {
      var q = konumaCevir(h);
      return Math.abs(p.x - q.x) < 0.2 && Math.abs(p.y - q.y) < 0.2 && Math.abs(p.s - q.s) < 0.6;
    })[0];
    return k ? k[0] : "";
  }

  // Teklif ve duyuru için yerin sözlü tarifi.
  function yerTarifi() {
    if (konumAdi()) return konumAdi();
    var p = yer(), a = alanBul(p.x);
    if (yuzAlanlari().length > 1) return p.x > 50 ? "Sol göğüs, elle ayarlandı" : "Sağ göğüs, elle ayarlandı";
    var dikey = (p.y - a[1]) / a[3], yatay = (p.x - a[0]) / a[2];
    return (dikey < 0.4 ? "Üst" : dikey > 0.6 ? "Alt" : "Orta") + " bölge" + (yatay < 0.4 ? ", fotoğrafta solda" : yatay > 0.6 ? ", fotoğrafta sağda" : ", ortalı");
  }

  function yerles() {
    var p = yer(), en = alanBul(p.x)[2] * p.s / 100;
    baskiAlani.style.setProperty("--en", en.toFixed(3));
    baskiAlani.style.setProperty("--x", (p.x - en / 2).toFixed(3));
    baskiAlani.style.setProperty("--y", (p.y - en * BOY / 2).toFixed(3));
    var olcek = Math.round(p.s), ad = konumAdi();
    bul("olcek").textContent = "%" + olcek;
    bul("kucult").setAttribute("aria-disabled", String(olcek <= EN_AZ));
    bul("buyut").setAttribute("aria-disabled", String(olcek >= EN_COK));
    Array.prototype.forEach.call(konumKutusu.children, function (b) { b.setAttribute("aria-pressed", String(b.textContent === ad)); });
    atolyeNotuYaz(p.s);
    teklifBagi();
  }

  // Yalnızca metin değişince yazılır; ekran okuyucu her pikselde konuşmaz.
  function atolyeNotuYaz(s) {
    var u = URUNLER[urunId()], not = "", buyuk = baskiId() === "nakis" && s > NAKIS_SINIRI;
    if (buyuk) not = "Geniş nakış çok dikiş ister ve kumaşı sertleştirir. Özel Nakış için %" + NAKIS_SINIRI + " ve altını öneririz.";
    else if (baskiId() === "dtg" && u.dtgZayif) not = u.ad + " için Özel Nakış veya DTF Baskı öneririz.";
    var yazi = bul("atolye-notu-yazi");
    if (yazi.textContent !== not) yazi.textContent = not;
    bul("olcek-indir").hidden = !buyuk;
    atolyeNotu.hidden = !not;
  }

  var duyuruSaati = 0;
  function duyur() {
    window.clearTimeout(duyuruSaati);
    duyuruSaati = window.setTimeout(function () {
      bul("duyuru").textContent = yerTarifi() + ". Ölçek yüzde " + Math.round(yer().s) + ".";
    }, 500);
  }

  function konumlariKur() {
    var liste = hazirKonumlar(), anahtar = liste.map(function (k) { return k[0]; }).join();
    bul("yon-notu").hidden = yuz !== "on";
    if (konumKutusu.getAttribute("data-liste") === anahtar) return;
    konumKutusu.setAttribute("data-liste", anahtar);
    konumKutusu.textContent = "";
    liste.forEach(function (k) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "ai-cip";
      b.textContent = k[0];
      b.addEventListener("click", function () { yerDegistir(konumaCevir(k)); duyur(); });
      konumKutusu.appendChild(b);
    });
  }

  function olcekle(fark) {
    var p = yer();
    yerDegistir({ x: p.x, y: p.y, s: Math.round(p.s) + fark });
    duyur();
  }

  bul("kucult").addEventListener("click", function () { olcekle(-4); });
  bul("buyut").addEventListener("click", function () { olcekle(4); });
  bul("olcek-indir").addEventListener("click", function () {
    var p = yer();
    yerDegistir({ x: p.x, y: p.y, s: 60 });
    duyur();
    baskiAlani.focus({ preventScroll: true }); // düğme kayboldu; odak boşa düşmesin
  });
  bul("sifirla").addEventListener("click", function () { yerDegistir(konumaCevir(hazirKonumlar()[0])); duyur(); });

  // Fare, kalem ve dokunma tek yoldan gelir. Çizim kare başına en çok bir kez yenilenir.
  (function () {
    var tut = null, son = null, kare = 0;

    baskiAlani.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || !e.isPrimary || mesgul) return;
      e.preventDefault();
      baskiAlani.focus({ preventScroll: true });
      baskiAlani.setPointerCapture(e.pointerId);
      tut = { px: e.clientX, py: e.clientY, yer: yer(), kutu: mockup.getBoundingClientRect(), boyut: !!e.target.closest("[data-boyut]") };
      sahne.classList.add("is-tasiniyor");
    });

    function uygula() {
      kare = 0;
      if (!tut || !son) return;
      var dx = (son.clientX - tut.px) / tut.kutu.width * 100;
      var dy = (son.clientY - tut.py) / tut.kutu.height * 100;
      var p = tut.yer;
      if (!tut.boyut) { yerDegistir({ x: p.x + dx, y: p.y + dy, s: p.s }); return; }
      // Sol üst köşe yerinde kalır, oran korunur.
      var a = alanBul(p.x), eskiEn = a[2] * p.s / 100;
      var s = arala((eskiEn + (dx + dy / BOY) / 2) / a[2] * 100, EN_AZ, EN_COK);
      var fark = a[2] * s / 100 - eskiEn;
      yerDegistir({ x: p.x + fark / 2, y: p.y + fark * BOY / 2, s: s });
    }

    baskiAlani.addEventListener("pointermove", function (e) {
      if (!tut || !baskiAlani.hasPointerCapture(e.pointerId)) return;
      son = e;
      if (!kare) kare = window.requestAnimationFrame(uygula);
    });

    baskiAlani.addEventListener("lostpointercapture", function () {
      if (kare) { window.cancelAnimationFrame(kare); uygula(); }
      if (son) duyur();
      tut = son = null;
      sahne.classList.remove("is-tasiniyor");
    });
  })();

  baskiAlani.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var adim = e.shiftKey ? 4 : 1;
    var yon = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    var boy = { "+": 4, "=": 4, "-": -4, "_": -4 }[e.key];
    if (!yon && !boy) return;
    e.preventDefault();
    if (mesgul) return;
    if (boy) { olcekle(boy); return; }
    var p = yer();
    yerDegistir({ x: p.x + yon[0] * adim, y: p.y + yon[1] * adim, s: p.s });
    // İkili alanda kenara dayanınca fermuarın öbür yanına geçer.
    var diger = yuzAlanlari().filter(function (a) { return a !== alanBul(p.x) && (a[0] - p.x) * yon[0] > 0; })[0];
    if (diger && yer().x === p.x) yerDegistir({ x: yon[0] > 0 ? diger[0] : diger[0] + diger[2], y: p.y, s: p.s });
    duyur();
  });

  function yuzSec(yeni, odakla) {
    yuz = yeni;
    sekmeler.forEach(function (b) {
      var acik = b.getAttribute("data-yuz") === yuz;
      b.setAttribute("aria-selected", String(acik));
      b.tabIndex = acik ? 0 : -1;
      if (acik) { sahne.setAttribute("aria-labelledby", b.id); if (odakla) b.focus(); }
    });
    yalnizYap(false);
    onizlemeyiKur();
  }

  sekmeler.forEach(function (b, i) {
    b.addEventListener("click", function () { yuzSec(b.getAttribute("data-yuz")); });
    b.addEventListener("keydown", function (e) {
      var hedef = { ArrowLeft: 1 - i, ArrowRight: 1 - i, Home: 0, End: 1 }[e.key];
      if (hedef === undefined) return;
      e.preventDefault();
      yuzSec(sekmeler[hedef].getAttribute("data-yuz"), true);
    });
  });

  // Yakın görünümde ürün yoktur; yer ve ölçek düğmeleri de gizlenir.
  function yalnizYap(acik) {
    sahne.classList.toggle("is-yalniz", acik);
    kontrol.hidden = acik;
    gorunum.textContent = acik ? "Ürün üzerinde" : "Yakından gör";
  }

  /* -----------------------------------------------------------------------
     2. GÜVENLİK
     Çizim ayrıca <img> içinde gösterilir; tarayıcı orada betik çalıştırmaz.
     Temizlik, indirilen dosya tek başına açıldığında da güvenli olsun diyedir.
     ----------------------------------------------------------------------- */
  var IZINLI = /^(svg|g|defs|title|desc|path|circle|ellipse|rect|line|polyline|polygon|text|tspan|textPath|clipPath|mask|use|symbol|pattern|linearGradient|radialGradient|stop)$/;

  function temizle(kod) {
    var belge = new DOMParser().parseFromString(kod, "image/svg+xml");
    var kok = belge.documentElement;
    if (belge.querySelector("parsererror") || kok.nodeName !== "svg") return null;
    Array.prototype.slice.call(kok.querySelectorAll("*")).concat(kok).forEach(function (el) {
      if (!IZINLI.test(el.nodeName)) { el.remove(); return; }
      Array.prototype.slice.call(el.attributes).forEach(function (oz) {
        var ad = oz.name.toLowerCase(), deger = oz.value.trim();
        var disari = /url\s*\(\s*(?!["']?#)/i.test(deger) || /@import|javascript:|\\/i.test(deger);
        if (/^on/.test(ad) || disari || (/href$/.test(ad) && deger.charAt(0) !== "#")) el.removeAttribute(oz.name);
      });
    });
    if (!kok.querySelector("path, circle, ellipse, rect, line, polyline, polygon, text")) return null;
    if (!kok.getAttribute("viewBox")) kok.setAttribute("viewBox", "0 0 1000 1200");
    // Ölçü verilmezse bazı tarayıcılar SVG'yi canvas'a çizmez.
    kok.setAttribute("width", "1000");
    kok.setAttribute("height", "1200");
    return new XMLSerializer().serializeToString(kok);
  }

  // Yapay zekâ bazen alanın ortasına küçücük çizer. Çizimin gerçek sınırı ölçülür,
  // 5:6 oranı korunarak baskı alanını dolduracak kadar yakınlaştırılır.
  function alanaSigdir(svg) {
    var kutu = document.createElement("div");
    kutu.setAttribute("aria-hidden", "true");
    kutu.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden";
    var kok = document.importNode(new DOMParser().parseFromString(svg, "image/svg+xml").documentElement, true);
    kutu.appendChild(kok);
    document.body.appendChild(kutu);
    var b = null;
    try { b = kok.getBBox(); } catch (e) { /* ölçülemezse çizim olduğu gibi kalır */ }
    kutu.remove();
    if (!b || !b.width || !b.height) return svg;
    var en = Math.max(b.width, b.height * 5 / 6) * 1.12; // kenarda pay: çizgi kalınlıkları kesilmesin
    var boy = en * 1.2;
    kok.setAttribute("viewBox", [b.x + b.width / 2 - en / 2, b.y + b.height / 2 - boy / 2, en, boy].map(function (n) { return Math.round(n * 10) / 10; }).join(" "));
    return new XMLSerializer().serializeToString(kok);
  }

  function veriAdresi(svg) { return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); }
  function gorselAdresi(s) { return s.gorsel || veriAdresi(s.svg); }

  function tuvaldenBlob(c) { return new Promise(function (r) { c.toBlob(r, "image/png"); }); }

  // Sunucudan gelen gerçek görseli baskıya hazırlar: zemin silinir, yazı eklenir.
  // Yalnızca yazı değiştiyse (resim boşsa) önceki çizim kullanılır.
  async function gorseliHazirla(c, onceki, kumas) {
    var s = { yazi: c.yazi || "", yaziTipi: c.yazi_tipi, yaziOlcegi: c.yaziOlcegi || 1, istem: c.istem };
    if (c.resim) {
      var kesim = await window.JustAiGorsel.kes(c.resim, c.zemin);
      if (!kesim) throw new Sorun("Görsel boş geldi. Yeniden dene.");
      s.sanat = kesim.sanat;
      s.cerceveli = !kesim.kesildi;
    } else { s.sanat = onceki.sanat; s.cerceveli = onceki.cerceveli; }
    var k = KUMASLAR[kumas];
    s.yaziRengi = window.JustAiGorsel.okunurRenk(c.yazi_rengi, k.hex, k.koyu);
    s.gorsel = URL.createObjectURL(await tuvaldenBlob(await window.JustAiGorsel.bilestir(s.sanat, s, 1000)));
    return s;
  }

  /* -----------------------------------------------------------------------
     3. ÇİZDİRME
     ----------------------------------------------------------------------- */
  function Sorun(mesaj, kesin) { this.mesaj = mesaj; this.kesin = !!kesin; }

  function bekle(ms) { return new Promise(function (r) { window.setTimeout(r, ms); }); }

  // Yapay zekâ kullanılamıyorsa { neden } döner; o zaman yedek (örnek mod) çizer.
  // Servis yoğunsa söyler, bekler ve kendisi en çok iki kez yeniden dener.
  async function sunucudanIste(istek) {
    if (!canli) return { neden: "ornek" };
    for (var deneme = 0; ; deneme++) {
      var yanit, veri;
      try {
        yanit = await fetch("/api/tasarim", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(istek)
        });
        veri = await yanit.json();
      } catch (e) { return { neden: "internet" }; }
      if (yanit.ok) {
        if (veri.durum === "ornek") return { neden: "ornek" };
        if (veri.durum === "red") throw new Sorun(veri.aciklama || "Bu fikri çizemiyoruz. Özgün bir fikirle yeniden dene.");
        return veri;
      }
      if (veri.kod === "yogun" && deneme < 2) {
        for (var sn = veri.bekle; sn > 0; sn--) {
          durum.textContent = "Çizim servisi yoğun, biraz bekle. " + sn + " saniye sonra yeniden denenecek.";
          await bekle(1000);
        }
        durum.textContent = "Yeniden deneniyor…";
        continue;
      }
      if (NEDENLER[veri.kod]) return { neden: veri.kod };
      throw new Sorun(veri.mesaj || "Tasarım çizilemedi. Yeniden dene.");
    }
  }

  // Yapay zekâ kullanılamayınca ekran boş kalmasın: fikir örnek modla çizilemiyorsa
  // kayıtlı örnek gösterilir ve bunun kullanıcının fikri olmadığı açıkça yazılır.
  var YEDEK_FIKIR = "Kapıdağ'da gün batımı, önünde deniz. “Bandırma 1998” yazsın.";
  var NEDENLER = {
    ornek: "Örnek mod açık.",
    kota: "Bugünkü ücretsiz yapay zekâ hakkı doldu.",
    yogun: "Çizim servisi şu an çok yoğun. Biraz sonra yeniden deneyebilirsin.",
    internet: "İnternet bağlantısı yok.",
    sinir: "Bir saatlik yapay zekâ hakkın doldu.",
    servis: "Çizim servisi yanıt veremedi. Biraz sonra yeniden deneyebilirsin.",
    bozuk: "Yapay zekânın çizimi yarım kaldı. Yeniden deneyebilirsin.",
    anahtar: "Google, API anahtarını kabul etmedi. “API anahtarını değiştir” ile yenile."
  };

  function yedekCiz(istek, onceki) {
    try { return ornekCiz(istek, onceki); } catch (e) {
      if (istek.duzeltme || !(e instanceof Sorun) || e.kesin) throw e;
      var c = ornekCiz(Object.assign({}, istek, { fikir: YEDEK_FIKIR }));
      c.kayitli = e.mesaj;
      return c;
    }
  }

  function yaziBoyuIstegi(duzeltme) {
    var d = duzeltme.toLocaleLowerCase("tr");
    return /yazı.*büyüt(?!me)/.test(d) ? 1.2 : /yazı.*küçült(?!me)/.test(d) ? 0.8 : 0;
  }

  // Gerçek görselde yazı ayrı katmandır: boyu sunucuya gitmeden, hak harcamadan değişir.
  function yaziyiBoyutla(boy, onceki) {
    var yeni = Math.min(1.5, Math.max(0.5, onceki.yaziOlcegi * boy));
    if (yeni === onceki.yaziOlcegi) throw new Sorun("Yazı bu yönde daha fazla değişemiyor.");
    return { ad: onceki.ad, slogan: onceki.slogan, aciklama: onceki.aciklama, yontem: onceki.yontem, yontem_nedeni: onceki.yontemNedeni, uyari: onceki.uyari, istem: onceki.istem, resim: "", yazi: onceki.yazi, yazi_tipi: onceki.yaziTipi, yazi_rengi: onceki.yaziRengi, yaziOlcegi: yeni };
  }

  // Örnek modun anladığı tek düzeltme yazı boyudur.
  function ornekDuzeltme(istek, onceki) {
    var boy = yaziBoyuIstegi(istek.duzeltme);
    if (!boy) throw new Sorun("Örnek mod yalnızca yazıyı büyütebilir ve küçültebilir.");
    if (!onceki.yazi) throw new Sorun("Bu tasarımda yazı yok.");
    istek.yaziOlcegi = Math.min(1.5, Math.max(0.5, onceki.yaziOlcegi * boy));
  }

  function ornekCiz(istek, onceki) {
    if (istek.duzeltme) ornekDuzeltme(istek, onceki);
    var k = KUMASLAR[istek.kumas];
    var c = window.JustAiOrnek.ciz({ fikir: istek.fikir, urun: istek.urun, baski: istek.baski, koyuKumas: k.koyu, kumas: k.hex, tur: istek.tur, yaziOlcegi: istek.yaziOlcegi });
    if (c.hata) throw new Sorun(c.hata, c.kesin);
    c.ornek = true;
    return c;
  }

  function mesgulYap(acik) {
    mesgul = acik;
    sahne.classList.toggle("is-ciziyor", acik);
    sahne.setAttribute("aria-busy", String(acik));
    // disabled yerine aria-disabled: klavye odağı düğmede kalır.
    [dugme].concat(duzeltDugmeleri).forEach(function (d) { d.setAttribute("aria-disabled", String(acik)); });
    dugmeYazi.textContent = acik ? "Çiziliyor…" : gecmis.length ? "Yeniden Çiz" : "Tasarımı Çiz";
  }

  function hataGoster(kutu, mesaj) {
    kutu.textContent = mesaj;
    kutu.hidden = !mesaj;
  }

  // Mobilde sahneyi ortalar; masaüstünde yalnızca ekrandan çıkmışsa geri getirir.
  function sahneyeGit() {
    sahne.scrollIntoView({ block: window.innerWidth < 960 ? "center" : "nearest", behavior: azHareket.matches ? "auto" : "smooth" });
  }

  async function calistir(duzeltme) {
    if (mesgul) return;
    var onceki = gecmis[secili];
    var kutu = duzeltme ? duzeltHata : hataKutusu;
    hataGoster(hataKutusu, "");
    hataGoster(duzeltHata, "");
    fikir.removeAttribute("aria-invalid");

    var metin = duzeltme ? onceki.fikir : fikir.value.trim();
    if (metin.length < 3) {
      hataGoster(hataKutusu, "Önce fikrini yaz. Bir cümle yeterli.");
      fikir.setAttribute("aria-invalid", "true");
      fikir.focus();
      return;
    }

    var istek = {
      fikir: metin, urun: urunId(), kumas: kumasId(), baski: baskiId(), yuz: yuz, duzeltme: duzeltme || "",
      yaziOlcegi: duzeltme ? onceki.yaziOlcegi : 1,
      // Aynı fikir yeniden çizdirilirse örnek mod sıradaki renk takımına geçer.
      tur: duzeltme ? onceki.tur : onceki && onceki.fikir === metin ? onceki.tur + 1 : 0
    };

    // Aynı istek yapay zekâya ikinci kez gönderilmez; kayıtlı cevap gösterilir.
    if (canli && !duzeltme) {
      var ayni = gecmis.findIndex(function (g) { return !g.ornek && !g.duzeltildi && g.fikir === metin && g.urun === istek.urun && g.kumas === istek.kumas && g.baski === istek.baski && g.yuz === istek.yuz; });
      if (ayni >= 0) {
        goster(ayni);
        sahneyeGit();
        hataGoster(hataKutusu, "Bu fikir zaten çizildi. Ücretsiz hakkını korumak için kayıtlı tasarım gösteriliyor. Farklı bir sonuç için fikrini, baskı türünü ya da rengi değiştir.");
        return;
      }
    }

    mesgulYap(true);
    durum.textContent = gorselAcik() ? "Fikrin görsele dönüşüyor. Genelde 10-20 saniye sürer." : "Tasarımın çiziliyor. Bu bir dakikayı bulabilir.";
    if (!duzeltme) sahneyeGit();

    try {
      var boy = duzeltme && onceki.sanat && onceki.yazi ? yaziBoyuIstegi(duzeltme) : 0, c;
      if (boy) c = yaziyiBoyutla(boy, onceki);
      else {
        var govde = { fikir: istek.fikir, urun: istek.urun, kumas: istek.kumas, baski: istek.baski, yuz: istek.yuz, duzeltme: istek.duzeltme, onceki: duzeltme && onceki.svg || "" };
        if (duzeltme && onceki.sanat) govde.onceki_gorsel = {
          istem: onceki.istem, yazi: onceki.yazi, yazi_tipi: onceki.yaziTipi, yazi_rengi: onceki.yaziRengi,
          resim: window.JustAiGorsel.kucult(onceki.sanat, KUMASLAR[istek.kumas].koyu ? "#000000" : "#FFFFFF")
        };
        c = await sunucudanIste(govde);
      }
      var neden = c.neden || "";
      if (neden && duzeltme && !onceki.ornek)
        throw new Sorun((neden === "ornek" ? "Yapay zekâ bağlı değil." : NEDENLER[neden]) + " Düzeltme yapılamadı; tasarımını şimdi de indirebilirsin.");
      if (neden) c = yedekCiz(istek, onceki);
      var svg = "", g = {};
      if (c.istem) {
        if (duzeltme && !c.resim && !boy) {
          if (c.yazi === onceki.yazi && c.yazi_tipi === onceki.yaziTipi && c.yazi_rengi === onceki.yaziRengi) throw new Sorun("Tasarım değişmedi. Ne istediğini biraz daha açık yaz.");
          c.yaziOlcegi = onceki.yaziOlcegi;
        }
        g = await gorseliHazirla(c, onceki, istek.kumas);
      } else {
        svg = temizle(c.svg);
        if (!svg) throw new Sorun("Tasarım yarım kaldı. Yeniden dene.");
        if (!c.ornek) svg = alanaSigdir(svg);
      }
      if (duzeltme && svg && svg === onceki.svg) throw new Sorun(c.ornek ? "Yazı bu yönde daha fazla değişemiyor." : "Tasarım değişmedi. Ne istediğini biraz daha açık yaz.");
      gecmis.push(Object.assign({ ad: c.ad || "Tasarım", slogan: c.slogan || "", aciklama: c.aciklama || "", yontem: c.yontem || "", yontemNedeni: c.yontem_nedeni || "", uyari: c.uyari || "", svg: svg, fikir: c.kayitli ? YEDEK_FIKIR : istek.fikir, urun: istek.urun, kumas: istek.kumas, baski: istek.baski, yuz: istek.yuz, tur: istek.tur, yaziOlcegi: istek.yaziOlcegi, ornek: !!c.ornek, neden: neden, kayitli: c.kayitli || "", duzeltildi: !!duzeltme, yazi: c.yazi || "", eksik: c.eksik || [], gorselNeden: c.gorsel_neden || "" }, g));
      if (duzeltme) { duzeltForm.reset(); sahneyeGit(); }
      goster(gecmis.length - 1);
      // Kayıtlı örnek, kullanıcının fikri sanılmasın: uyarı fikrin yanında da çıkar.
      if (c.kayitli) hataGoster(hataKutusu, ornekNotu.textContent);
      durum.textContent = "Tasarım hazır: " + gecmis[secili].ad;
    } catch (e) {
      if (!(e instanceof Sorun)) console.warn(e);
      durum.textContent = "";
      hataGoster(kutu, (e instanceof Sorun ? e.mesaj : "Tasarım çizilemedi. Yeniden dene.") + (!duzeltme && gecmis.length ? " Ekrandaki, önceki tasarımın." : ""));
      if (!duzeltme && window.innerWidth < 960) kutu.scrollIntoView({ block: "center" });
    } finally {
      mesgulYap(false);
    }
  }

  /* -----------------------------------------------------------------------
     4. SONUÇ, SÜRÜMLER, İNDİRME
     ----------------------------------------------------------------------- */
  function goster(sira) {
    secili = sira;
    var s = gecmis[sira];
    var adres = gorselAdresi(s);
    tasarimImg.src = adres;
    tasarimImg.alt = s.ad + " tasarımı. " + s.aciklama;
    yalnizImg.src = adres;
    yalnizImg.alt = tasarimImg.alt;
    sahne.classList.add("has-tasarim");
    // Yeni tasarım her gelişinde yumuşakça belirir.
    baskiAlani.classList.remove("is-yeni");
    void baskiAlani.offsetWidth;
    baskiAlani.classList.add("is-yeni");

    bul("tasarim-adi").textContent = s.ad;
    bul("tasarim-aciklama").textContent = s.aciklama;
    bul("slogan").textContent = s.slogan;
    bul("slogan").hidden = !s.slogan;
    bul("yontem").textContent = s.yontem;
    bul("yontem-nedeni").textContent = s.yontemNedeni;
    bul("yontem-kutusu").hidden = !s.yontem;
    bul("uyari").textContent = s.uyari;
    bul("uyari-kutusu").hidden = !s.uyari;
    duzeltForm.hidden = s.ornek && !s.yazi; // örnek mod yalnızca yazıyı düzeltebilir
    bul("hizli-yazi").hidden = !!s.sanat && !s.yazi;
    bul("indir-svg").hidden = !s.svg; // gerçek görselin SVG'si olmaz
    ornekNotu.hidden = !s.ornek && !s.gorselNeden;
    ornekNotu.textContent = s.gorselNeden ? s.gorselNeden + " Bu tasarım görsel yerine çizgiyle hazırlandı." : s.ornek ? (s.kayitli && s.neden === "ornek" ? "" : NEDENLER[s.neden] + " ") + (s.kayitli ? s.kayitli + " Ekrandaki senin fikrin değil, kayıtlı bir örnek tasarım." : "Bu tasarım yapay zekâyla değil, hazır motiflerle çizildi.") : "";
    if (s.ornek && s.eksik.length) ornekNotu.textContent += " Çizime giremeyenler: " + s.eksik.join(", ") + ".";
    pngHazirla(s);
    gorunum.hidden = false;
    sonuc.hidden = false;

    surumler.hidden = gecmis.length < 2;
    surumListesi.textContent = "";
    gecmis.forEach(function (g, i) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button";
      b.className = "ai-surum";
      b.style.backgroundColor = KUMASLAR[g.kumas].hex;
      b.setAttribute("aria-pressed", String(i === sira));
      b.setAttribute("aria-label", (i + 1) + ". sürüm: " + g.ad);
      var img = document.createElement("img");
      img.src = gorselAdresi(g);
      img.alt = "";
      b.appendChild(img);
      b.addEventListener("click", function () {
        // Form da o sürüme döner; "Yeniden çiz" ve teklif mesajı doğru fikri kullanır.
        fikir.value = g.fikir;
        form.elements.urun.value = g.urun;
        form.elements.kumas.value = g.kumas;
        form.elements.baski.value = g.baski;
        sayaciYaz();
        secili = i;
        yuzSec(g.yuz);
        goster(i);
        surumListesi.children[i].firstChild.focus();
      });
      li.appendChild(b);
      surumListesi.appendChild(li);
    });
    onizlemeyiKur();
  }

  function dosyaAdi(uzanti) {
    var harf = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u" };
    var ad = gecmis[secili].ad.toLocaleLowerCase("tr").replace(/[çğıöşü]/g, function (h) { return harf[h]; }).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return "just-ai-" + (ad || "tasarim") + "." + uzanti;
  }

  function indir(blob, ad) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = ad;
    a.click();
    window.setTimeout(function () { URL.revokeObjectURL(a.href); }, 10000);
  }

  bul("indir-svg").addEventListener("click", function () {
    indir(new Blob([gecmis[secili].svg], { type: "image/svg+xml" }), dosyaAdi("svg"));
  });

  // 3000 × 3600 px, şeffaf zemin: 25 cm genişlikte yaklaşık 300 DPI. Tasarım
  // gösterilince hazırlanır; tıklayınca dosya beklemeden iner.
  function pngHazirla(s) {
    if (s.sanat) return s.png || (s.png = window.JustAiGorsel.bilestir(s.sanat, s, 3000).then(tuvaldenBlob).catch(function () { return null; }));
    if (s.pngSvg === s.svg) return s.png;
    s.pngSvg = s.svg;
    s.png = new Promise(function (tamam) {
      var img = new Image();
      img.onerror = function () { tamam(null); };
      img.onload = function () {
        var c = document.createElement("canvas");
        c.width = 3000;
        c.height = 3600;
        c.getContext("2d").drawImage(img, 0, 0, 3000, 3600);
        c.toBlob(tamam, "image/png");
      };
      img.src = veriAdresi(s.svg);
    });
    return s.png;
  }

  function pngIndir() {
    var ad = dosyaAdi("png");
    pngHazirla(gecmis[secili]).then(function (b) {
      if (b) indir(b, ad);
      else hataGoster(duzeltHata, "PNG hazırlanamadı. Sayfayı yenilemeden bir kez daha dene.");
    });
  }

  bul("indir-png").addEventListener("click", pngIndir);
  // Bağlantı WhatsApp'ı yeni sekmede açarken dosya da iner.
  bul("teklif").addEventListener("click", pngIndir);

  function teklifBagi() {
    var s = gecmis[secili];
    if (!s) return;
    bul("teklif-ozeti").textContent = [URUNLER[urunId()].ad, KUMASLAR[kumasId()].ad, BASKILAR[baskiId()], YUZLER[yuz], yerTarifi(), "%" + Math.round(yer().s)].join(", ") + ".";
    var metin = "Merhaba, sitenizde Just AI ile bir tasarım hazırladım." +
      "\nÜrün: " + URUNLER[urunId()].ad +
      "\nTemel Renk: " + KUMASLAR[kumasId()].ad +
      "\nBaskı Türü: " + BASKILAR[baskiId()] +
      "\nYüz: " + YUZLER[yuz] +
      "\nKonum: " + yerTarifi() +
      "\nÖlçek: %" + Math.round(yer().s) +
      "\nTasarım Adı: " + s.ad +
      "\nFikrim: " + s.fikir +
      "\nTasarım dosyasını bu mesaja ekliyorum. Teklif alabilir miyim?";
    bul("teklif").href = WHATSAPP + "?text=" + encodeURIComponent(metin);
  }

  /* -----------------------------------------------------------------------
     5. API ANAHTARI — yalnızca kendi bilgisayarında (.exe ya da yerel sunucu).
     Anahtar sunucuya gider, orada ayar dosyasına yazılır; sayfada tutulmaz.
     ----------------------------------------------------------------------- */
  (function () {
    var pencere = bul("anahtar-pencere");
    var ilk = studyo.getAttribute("data-anahtar");
    if (ilk === "yok" || !pencere.showModal) return;
    var aForm = pencere.querySelector("form");
    var alan = aForm.elements.anahtar, hesap = aForm.elements.hesap, jeton = aForm.elements.jeton;
    var kutu = bul("anahtar-hata");
    var kaydet = bul("anahtar-kaydet");
    var sil = bul("anahtar-sil");

    function bosalt() { alan.value = hesap.value = jeton.value = ""; }
    function durumlariYaz() {
      bul("gemini-durum").textContent = canli ? "Bağlı" : "Bağlı değil";
      bul("cloudflare-durum").textContent = gorselAcik() ? "Bağlı" : "Bağlı değil";
    }
    function ac() { hataGoster(kutu, ""); bosalt(); durumlariYaz(); sil.hidden = !canli; pencere.showModal(); (canli ? hesap : alan).focus(); }

    async function gonder(veri) {
      if (kaydet.getAttribute("aria-disabled") === "true") return;
      hataGoster(kutu, "");
      kaydet.setAttribute("aria-disabled", "true");
      kaydet.textContent = "Kontrol ediliyor…";
      try {
        var y = await fetch("/api/anahtar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(veri) });
        var c = await y.json();
        if (!y.ok) { hataGoster(kutu, c.mesaj); return; }
        canli = c.canli;
        studyo.setAttribute("data-just-ai", canli ? "canli" : "ornek");
        studyo.setAttribute("data-gorsel", c.gorsel ? "acik" : "yok");
        bosalt();
        pencere.close();
      } catch (e) {
        hataGoster(kutu, "Anahtar kaydedilemedi. Uygulamayı kapatıp yeniden aç.");
      } finally {
        kaydet.removeAttribute("aria-disabled");
        kaydet.textContent = "Kaydet ve bağlan";
      }
    }

    aForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var veri = { anahtar: alan.value.trim(), hesap: hesap.value.trim(), jeton: jeton.value.trim() };
      if (veri.anahtar || veri.hesap || veri.jeton) gonder(veri);
      else { hataGoster(kutu, "Önce anahtarını yapıştır."); (canli ? hesap : alan).focus(); }
    });
    sil.addEventListener("click", function () { gonder({ sil: true }); });
    bul("anahtar-kapat").addEventListener("click", function () { pencere.close(); });
    document.querySelectorAll("[data-anahtar-ac]").forEach(function (b) { b.addEventListener("click", ac); });
    if (ilk === "iste") ac();
  })();

  /* --- Olaylar --- */
  form.addEventListener("submit", function (e) { e.preventDefault(); calistir(""); });

  duzeltForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = duzeltForm.elements.duzeltme.value.trim();
    if (d) calistir(d); else duzeltForm.elements.duzeltme.focus();
  });

  document.querySelectorAll("[data-hizli]").forEach(function (b) {
    b.addEventListener("click", function () { calistir(b.textContent.trim()); });
  });

  bul("uyarla").addEventListener("click", function () {
    calistir("Çizimi koru; renkleri ve çizgileri yeni kumaş rengine ve baskı türüne uyarla.");
  });

  form.addEventListener("change", function (e) { if (e.target.type === "radio") onizlemeyiKur(); });

  function sayaciYaz() { sayac.textContent = fikir.value.length + " / " + fikir.maxLength; }
  fikir.addEventListener("input", function () {
    sayaciYaz();
    if (fikir.value.trim().length >= 3) { fikir.removeAttribute("aria-invalid"); hataGoster(hataKutusu, ""); }
  });

  document.querySelectorAll("[data-ornek-fikir]").forEach(function (b) {
    b.addEventListener("click", function () {
      fikir.value = b.getAttribute("data-ornek-fikir");
      sayaciYaz();
      fikir.focus();
    });
  });

  gorunum.addEventListener("click", function () {
    yalnizYap(!sahne.classList.contains("is-yalniz"));
  });

  // Askıdan (?urun=...) ve galeriden (?urun=...&kumas=...&baski=...) gelen seçim açılışta işaretlenir; bilinmeyen değer yok sayılır.
  var gelen = new URLSearchParams(window.location.search);
  ["urun", "kumas", "baski"].forEach(function (ad) {
    Array.prototype.forEach.call(form.elements[ad], function (r) { if (r.value === gelen.get(ad)) r.checked = true; });
  });

  // Tarayıcı geri gelindiğinde seçili ürünü geri yükleyebilir; önizleme ona uyar.
  onizlemeyiKur();
  sayaciYaz();
  window.addEventListener("pageshow", function () { onizlemeyiKur(); sayaciYaz(); });
})();
