/* =========================================================================
   JustPassionStudio — Just AI tasarım sayfası (tasarla.js)
   -------------------------------------------------------------------------
   Yalnızca tasarla.html'de yüklenir; dış kütüphane kullanmaz.
     1. Ürün verisi ve önizleme
     2. Güvenlik: gelen SVG yalnızca izinli öğelerle kabul edilir
     3. Çizdirme: önce sunucu (sunucu/just-ai.mjs → Gemini), sunucu ya da anahtar
        yoksa tarayıcıdaki örnek mod (just-ai-ornek.js)
     4. Sürümler, düzeltme, indirme ve teklif bağlantısı
   ========================================================================= */
(function () {
  "use strict";

  var form = document.querySelector("[data-tasarla]");
  if (!form) return;

  /* -----------------------------------------------------------------------
     1. ÜRÜNLER — adlar products.js'teki PRODUCTS ile aynıdır.
     alan: baskının sırt fotoğrafındaki yeri (% sol, üst, genişlik).
     ----------------------------------------------------------------------- */
  var URUNLER = {
    "regular-tisort": { ad: "Regular Tişört", renk: "Kemik Krem", hex: "#F1E6D0", koyu: false, foto: "regular-tisort-arka", alan: [31, 28, 38] },
    "oversize-tisort": { ad: "Oversize Tişört", renk: "Antrasit", hex: "#17181A", koyu: true, foto: "oversize-tisort-arka", alan: [33, 30, 34] },
    "polo-yaka": { ad: "Polo Yaka", renk: "Kemik Krem", hex: "#EEE6D3", koyu: false, foto: "polo-yaka-arka", alan: [31, 29, 38] },
    "crewneck-sweatshirt": { ad: "Crewneck Sweatshirt", renk: "Espresso Kahve", hex: "#3B2618", koyu: true, foto: "sweatshirt-arka", alan: [32, 30, 36] },
    "kapusonlu-hoodie": { ad: "Kapüşonlu Hoodie", renk: "Taş", hex: "#C7BDAD", koyu: false, foto: "hoodie-arka", alan: [34, 39, 32] },
    "fermuarli-hoodie": { ad: "Fermuarlı Hoodie", renk: "Antrasit", hex: "#2F3134", koyu: true, foto: "fermuarli-hoodie-arka", alan: [33.5, 37, 33] }
  };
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
  var gecmis = [];
  var secili = -1;
  var mesgul = false;

  function urunId() { return form.elements.urun.value; }

  function onizlemeyiKur() {
    var u = URUNLER[urunId()];
    urunFoto.src = "assets/images/rail/" + u.foto + ".webp";
    urunFoto.alt = u.renk + " " + u.ad + ", arkadan görünüm";
    sahne.style.setProperty("--baski-sol", u.alan[0] + "%");
    sahne.style.setProperty("--baski-ust", u.alan[1] + "%");
    sahne.style.setProperty("--baski-en", u.alan[2] + "%");
    sahne.style.setProperty("--kumas", u.hex);
    sahne.classList.toggle("is-koyu", u.koyu);
    var s = gecmis[secili];
    // Örnek tasarım yeni kumaşa kendiliğinden uyarlanır; yapay zekâ tasarımında sorulur.
    if (s && s.ornek && s.urun !== urunId()) {
      s.urun = urunId();
      s.svg = temizle(ornekCiz({ fikir: s.fikir, tarz: s.tarz, urun: s.urun, tur: s.tur, yaziOlcegi: s.yaziOlcegi }).svg);
      goster(secili);
      return;
    }
    renkNotu.hidden = !s || URUNLER[s.urun].koyu === u.koyu;
    teklifBagi();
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

  function veriAdresi(svg) { return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); }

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

  // Örnek modun anladığı düzeltmeler: yazı boyu ve renk takımı.
  function ornekDuzeltme(istek, onceki) {
    var d = istek.duzeltme.toLocaleLowerCase("tr");
    var boy = /yazı.*büyüt(?!me)/.test(d) ? 1.2 : /yazı.*küçült(?!me)/.test(d) ? 0.8 : 0;
    if (boy) {
      if (!onceki.yazi) throw new Sorun("Bu tasarımda yazı yok.");
      istek.yaziOlcegi = Math.min(1.5, Math.max(0.5, onceki.yaziOlcegi * boy));
    } else if (/renk/.test(d)) istek.tur = onceki.tur + 1;
    else throw new Sorun("Örnek mod yalnızca yazıyı büyütebilir, küçültebilir ve renkleri değiştirebilir.");
  }

  function ornekCiz(istek, onceki) {
    if (istek.duzeltme) ornekDuzeltme(istek, onceki);
    var u = URUNLER[istek.urun];
    var c = window.JustAiOrnek.ciz({ fikir: istek.fikir, urun: istek.urun, tarz: istek.tarz, koyuKumas: u.koyu, kumas: u.hex, tur: istek.tur, yaziOlcegi: istek.yaziOlcegi });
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
    dugmeYazi.textContent = acik ? "Çiziliyor…" : gecmis.length ? "Yeniden çiz" : "Tasarımı çiz";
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
      fikir: metin, urun: urunId(), tarz: duzeltme ? onceki.tarz : form.elements.tarz.value, duzeltme: duzeltme || "",
      yaziOlcegi: duzeltme ? onceki.yaziOlcegi : 1,
      // Aynı fikir yeniden çizdirilirse örnek mod sıradaki renk takımına geçer.
      tur: duzeltme ? onceki.tur : onceki && onceki.fikir === metin ? onceki.tur + 1 : 0
    };

    // Aynı istek yapay zekâya ikinci kez gönderilmez; kayıtlı cevap gösterilir.
    if (canli && !duzeltme) {
      var ayni = gecmis.findIndex(function (g) { return !g.ornek && !g.duzeltildi && g.fikir === metin && g.urun === istek.urun && g.tarz === istek.tarz; });
      if (ayni >= 0) {
        goster(ayni);
        sahneyeGit();
        hataGoster(hataKutusu, "Bu fikir zaten çizildi. Ücretsiz hakkını korumak için kayıtlı tasarım gösteriliyor. Farklı bir sonuç için fikrini ya da tarzı değiştir.");
        return;
      }
    }

    mesgulYap(true);
    durum.textContent = "Tasarımın çiziliyor. Bu bir dakikayı bulabilir.";
    if (!duzeltme) sahneyeGit();

    try {
      var c = await sunucudanIste({ fikir: istek.fikir, urun: istek.urun, tarz: istek.tarz, duzeltme: istek.duzeltme, onceki: duzeltme ? onceki.svg : "" });
      var neden = c.neden || "";
      if (neden && duzeltme && !onceki.ornek)
        throw new Sorun((neden === "ornek" ? "Yapay zekâ bağlı değil." : NEDENLER[neden]) + " Düzeltme yapılamadı; tasarımını şimdi de indirebilirsin.");
      if (neden) c = yedekCiz(istek, onceki);
      var svg = temizle(c.svg);
      if (!svg) throw new Sorun("Tasarım yarım kaldı. Yeniden dene.");
      if (duzeltme && svg === onceki.svg) throw new Sorun("Yazı bu yönde daha fazla değişemiyor.");
      gecmis.push({ ad: c.ad || "Tasarım", slogan: c.slogan || "", aciklama: c.aciklama || "", yontem: c.yontem || "", yontemNedeni: c.yontem_nedeni || "", svg: svg, fikir: c.kayitli ? YEDEK_FIKIR : istek.fikir, urun: istek.urun, tarz: istek.tarz, tur: istek.tur, yaziOlcegi: istek.yaziOlcegi, ornek: !!c.ornek, neden: neden, kayitli: c.kayitli || "", duzeltildi: !!duzeltme, yazi: c.yazi || "", eksik: c.eksik || [] });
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
    var adres = veriAdresi(s.svg);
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
    ornekNotu.hidden = !s.ornek;
    ornekNotu.textContent = s.ornek ? (s.kayitli && s.neden === "ornek" ? "" : NEDENLER[s.neden] + " ") + (s.kayitli ? s.kayitli + " Ekrandaki senin fikrin değil, kayıtlı bir örnek tasarım." : "Bu tasarım yapay zekâyla değil, hazır motiflerle çizildi.") : "";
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
      b.style.backgroundColor = URUNLER[g.urun].hex;
      b.setAttribute("aria-pressed", String(i === sira));
      b.setAttribute("aria-label", (i + 1) + ". sürüm: " + g.ad);
      var img = document.createElement("img");
      img.src = veriAdresi(g.svg);
      img.alt = "";
      b.appendChild(img);
      b.addEventListener("click", function () {
        // Form da o sürüme döner; "Yeniden çiz" ve teklif mesajı doğru fikri kullanır.
        fikir.value = g.fikir;
        form.elements.tarz.value = g.tarz;
        form.elements.urun.value = g.urun;
        sayaciYaz();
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
      else hataGoster(duzeltHata, "PNG hazırlanamadı. SVG olarak indirebilirsin.");
    });
  }

  bul("indir-png").addEventListener("click", pngIndir);
  // Bağlantı WhatsApp'ı yeni sekmede açarken dosya da iner.
  bul("teklif").addEventListener("click", pngIndir);

  function teklifBagi() {
    var s = gecmis[secili];
    if (!s) return;
    var u = URUNLER[urunId()];
    var metin = "Merhaba, sitenizde Just AI ile bir tasarım hazırladım.\nÜrün: " + u.ad + " (" + u.renk + ")\nTasarım: " + s.ad + "\nFikrim: " + s.fikir + (s.yontem ? "\nÖnerilen yöntem: " + s.yontem : "") + "\nTasarım dosyasını bu mesaja ekliyorum. Teklif alabilir miyim?";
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
    var alan = aForm.elements.anahtar;
    var kutu = bul("anahtar-hata");
    var kaydet = bul("anahtar-kaydet");
    var sil = bul("anahtar-sil");

    function ac() { hataGoster(kutu, ""); alan.value = ""; sil.hidden = !canli; pencere.showModal(); alan.focus(); }

    async function gonder(veri) {
      if (kaydet.getAttribute("aria-disabled") === "true") return;
      hataGoster(kutu, "");
      kaydet.setAttribute("aria-disabled", "true");
      kaydet.textContent = "Kontrol ediliyor…";
      try {
        var y = await fetch("/api/anahtar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(veri) });
        var c = await y.json();
        if (!y.ok) { hataGoster(kutu, c.mesaj); return; }
        canli = c.durum === "kaydedildi";
        studyo.setAttribute("data-just-ai", canli ? "canli" : "ornek");
        alan.value = "";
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
      if (alan.value.trim()) gonder({ anahtar: alan.value.trim() });
      else { hataGoster(kutu, "Önce anahtarını yapıştır."); alan.focus(); }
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
    calistir("Çizimi koru, yalnızca renkleri yeni kumaş renginde net okunacak şekilde uyarla.");
  });

  form.addEventListener("change", function (e) { if (e.target.name === "urun") onizlemeyiKur(); });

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
    var yalniz = sahne.classList.toggle("is-yalniz");
    gorunum.textContent = yalniz ? "Ürün üzerinde" : "Yakından gör";
  });

  // Tarayıcı geri gelindiğinde seçili ürünü geri yükleyebilir; önizleme ona uyar.
  onizlemeyiKur();
  sayaciYaz();
  window.addEventListener("pageshow", function () { onizlemeyiKur(); sayaciYaz(); });
})();
