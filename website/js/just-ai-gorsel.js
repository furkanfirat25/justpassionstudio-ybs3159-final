/* =========================================================================
   JustPassionStudio — Just AI gerçek görsel işleme (just-ai-gorsel.js)
   -------------------------------------------------------------------------
   Görsel modeli tasarımı düz beyaz ya da siyah zeminde verir. Burada:
     kes()      zemini siler, kenarları yumuşatır, boşluğu kırpar
     bilestir() çizimi 5:6 baskı alanına yerleştirir, yazıyı gerçek yazı tipiyle ekler
     kucult()   düzeltme isteği için küçük, zeminli bir kopya hazırlar
   Her şey tarayıcıda çalışır; dış kütüphane ve servis kullanmaz.
   ========================================================================= */
(function () {
  "use strict";

  var ZEMIN_PAYI = 28;   // zeminden bu kadar sapan piksel hâlâ zemindir (JPEG gürültüsü)
  var KAPALI_PAY = 10;   // çizimin içindeki kapalı boşlukta daha katı davranılır
  var KENAR = 2;         // yumuşatılan kenar şeridi, piksel

  function tuval(en, boy) {
    var c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(en));
    c.height = Math.max(1, Math.round(boy));
    return c;
  }

  function resimAc(adres) {
    return new Promise(function (tamam, olmadi) {
      var img = new Image();
      img.onload = function () { tamam(img); };
      img.onerror = function () { olmadi(new Error("Görsel açılamadı")); };
      img.src = adres;
    });
  }

  function rgb(hex) { return [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16); }); }

  /* -----------------------------------------------------------------------
     ZEMİNİ SİLME
     1. Kenardan içeri doğru zemin renginde olan her yer dışarısıdır.
     2. Çizimin içinde kalan düz zemin parçaları da boşluktur (fincan kulpu gibi).
     3. Sınırdaki pikseller zeminle karışıktır: karışım oranı saydamlığa çevrilir,
        zeminin rengi pikselden çıkarılır. Böylece beyaz ya da siyah hâle kalmaz.
     ----------------------------------------------------------------------- */
  async function kes(adres, zemin) {
    var img = await resimAc(adres);
    var W = img.naturalWidth, H = img.naturalHeight, N = W * H;
    var c = tuval(W, H), x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(img, 0, 0);
    var veri = x.getImageData(0, 0, W, H), p = veri.data;
    var B = zeminiOlc(p, W, H, rgb(zemin));
    if (!B) return { sanat: c, kesildi: false }; // zemin düz değil: sahne olduğu gibi kalır

    var uzak = new Uint8Array(N), i, j;
    for (i = 0, j = 0; i < N; i++, j += 4)
      uzak[i] = Math.max(Math.abs(p[j] - B[0]), Math.abs(p[j + 1] - B[1]), Math.abs(p[j + 2] - B[2]));

    var bos = new Uint8Array(N), yigin = new Int32Array(N), son = 0;
    function ek(k) { if (!bos[k] && uzak[k] < ZEMIN_PAYI) { bos[k] = 1; yigin[son++] = k; } }
    for (i = 0; i < W; i++) { ek(i); ek(N - W + i); }
    for (i = 0; i < H; i++) { ek(i * W); ek(i * W + W - 1); }
    while (son) komsular(yigin[--son], W, N, ek);

    parcalariSil(bos, W, N, N * 0.0003, function (k) { return !bos[k] && uzak[k] < KAPALI_PAY; }, true);
    parcalariSil(bos, W, N, 10, function (k) { return !bos[k]; }, false);

    for (i = 0, j = 3; i < N; i++, j += 4) {
      var enUzak = sinirMi(i) ? cevreninEnUzagi(i) : -1;
      if (enUzak < 0) { if (bos[i]) p[j] = 0; continue; }
      var a = enUzak ? Math.min(1, uzak[i] / enUzak) : 0;
      if (a < 0.06) { p[j] = 0; continue; }
      p[j] = Math.round(a * 255);
      for (var r = 0; r < 3; r++) p[j - 3 + r] = Math.min(255, Math.max(0, B[r] + (p[j - 3 + r] - B[r]) / a));
    }

    // Çevresinde hem boş hem dolu piksel varsa sınır şerididir.
    function sinirMi(k) {
      var y = (k / W) | 0, s = k - y * W, ilk = bos[k];
      for (var dy = -KENAR; dy <= KENAR; dy++) for (var dx = -KENAR; dx <= KENAR; dx++)
        if (y + dy >= 0 && y + dy < H && s + dx >= 0 && s + dx < W && bos[k + dy * W + dx] !== ilk) return true;
      return false;
    }
    // Yakındaki en saf çizim rengi; pikselin yüzde kaçının çizim olduğunu buna bakarak buluruz.
    function cevreninEnUzagi(k) {
      var y = (k / W) | 0, s = k - y * W, en = 0;
      for (var dy = -3; dy <= 3; dy++) for (var dx = -3; dx <= 3; dx++) {
        if (y + dy < 0 || y + dy >= H || s + dx < 0 || s + dx >= W) continue;
        var q = k + dy * W + dx;
        if (!bos[q] && uzak[q] > en) en = uzak[q];
      }
      return en;
    }

    x.putImageData(veri, 0, 0);
    var sanat = kirp(c, p, W, H);
    return sanat ? { sanat: sanat, kesildi: true } : null; // hiçbir şey kalmadıysa çizim boştur
  }

  // Zeminin gerçek rengi kenar piksellerinin ortasından okunur; kenarlar karışıksa null döner.
  function zeminiOlc(p, W, H, beklenen) {
    var kanal = [[], [], []], i;
    function al(k) { for (var r = 0; r < 3; r++) kanal[r].push(p[k * 4 + r]); }
    for (i = 0; i < W; i += 3) { al(i); al((H - 1) * W + i); }
    for (i = 0; i < H; i += 3) { al(i * W); al(i * W + W - 1); }
    var B = kanal.map(function (d) { return d.slice().sort(function (a, b) { return a - b; })[d.length >> 1]; });
    var uyan = 0;
    for (i = 0; i < kanal[0].length; i++)
      if (Math.max(Math.abs(kanal[0][i] - B[0]), Math.abs(kanal[1][i] - B[1]), Math.abs(kanal[2][i] - B[2])) < ZEMIN_PAYI) uyan++;
    var sapma = Math.max(Math.abs(B[0] - beklenen[0]), Math.abs(B[1] - beklenen[1]), Math.abs(B[2] - beklenen[2]));
    return uyan / kanal[0].length > 0.75 && sapma < 70 ? B : null;
  }

  function komsular(k, W, N, islem) {
    var s = k % W;
    if (s > 0) islem(k - 1);
    if (s < W - 1) islem(k + 1);
    if (k >= W) islem(k - W);
    if (k < N - W) islem(k + W);
  }

  // Koşula uyan bitişik parçaları bulur; büyükleri (ya da küçükleri) boş sayar.
  function parcalariSil(bos, W, N, esik, uyar, buyukleri) {
    var gorulen = new Uint8Array(N), liste = new Int32Array(N);
    for (var i = 0; i < N; i++) {
      if (gorulen[i] || !uyar(i)) continue;
      var son = 0, bas = 0;
      var ek = function (k) { if (!gorulen[k] && uyar(k)) { gorulen[k] = 1; liste[son++] = k; } };
      ek(i);
      while (bas < son) komsular(liste[bas++], W, N, ek);
      if (buyukleri ? son >= esik : son < esik) for (var j = 0; j < son; j++) bos[liste[j]] = 1;
    }
  }

  function kirp(c, p, W, H) {
    var sol = W, ust = H, sag = -1, alt = -1;
    for (var y = 0, j = 3; y < H; y++) for (var s = 0; s < W; s++, j += 4) if (p[j] > 24) {
      if (s < sol) sol = s;
      if (s > sag) sag = s;
      if (y < ust) ust = y;
      if (y > alt) alt = y;
    }
    if (sag - sol < 40 || alt - ust < 40) return null;
    var k = tuval(sag - sol + 1, alt - ust + 1);
    k.getContext("2d").drawImage(c, -sol, -ust);
    return k;
  }

  /* -----------------------------------------------------------------------
     YERLEŞTİRME VE YAZI
     Görsel modeli Türkçe harfleri bozduğu için yazı burada, sitenin kendi
     yazı tipleriyle eklenir.
     ----------------------------------------------------------------------- */
  var TIPLER = {
    zarif: function (px) { return "600 " + px + "px Fraunces, Georgia, serif"; },
    kalin: function (px) { return "700 " + px + "px 'Plus Jakarta Sans', 'Trebuchet MS', sans-serif"; },
    el: function (px) { return "italic 600 " + px + "px Fraunces, Georgia, serif"; }
  };

  // Yazıyı en çok üç satıra, satırları olabildiğince eşit uzunlukta böler.
  function satirlar(yazi, adet) {
    var kelime = yazi.split(/\s+/), hedef = yazi.length / adet, sonuc = [""];
    kelime.forEach(function (k) {
      var son = sonuc[sonuc.length - 1], yeni = son ? son + " " + k : k;
      if (son && sonuc.length < adet && Math.abs(yeni.length - hedef) > Math.abs(son.length - hedef)) sonuc.push(k);
      else sonuc[sonuc.length - 1] = yeni;
    });
    return sonuc;
  }

  function yaziyiOlc(x, yazi, tip, en, olcek) {
    var enIyi = null, istenen = en * 0.105 * olcek;
    for (var adet = 1; adet <= Math.min(3, yazi.split(/\s+/).length); adet++) {
      var s = satirlar(yazi, adet);
      x.font = tip(100);
      var genis = Math.max.apply(null, s.map(function (t) { return x.measureText(t).width; }));
      var px = Math.min(istenen, en * 0.94 / genis * 100);
      if (!enIyi || px > enIyi.px * 1.25) enIyi = { px: px, satir: s };
      if (px === istenen) break;
    }
    return enIyi;
  }

  async function bilestir(sanat, s, en) {
    var c = tuval(en, en * 1.2), x = c.getContext("2d");
    var pay = en * 0.03, alan = { en: c.width - pay * 2, boy: c.height - pay * 2 };
    var tip = TIPLER[s.yaziTipi] || TIPLER.zarif, y = null, yaziBoyu = 0;
    if (s.yazi) {
      // Türkçe harflerin olduğu font parçası yüklenmeden çizilirse yedek font görünür.
      if (document.fonts) try { await document.fonts.load(tip(40), s.yazi); } catch (e) { /* yedek font */ }
      y = yaziyiOlc(x, s.yazi, tip, c.width, s.yaziOlcegi || 1);
      yaziBoyu = y.satir.length * y.px * 1.18 + y.px * 0.45;
    }
    var k = Math.min(alan.en / sanat.width, (alan.boy - yaziBoyu) / sanat.height);
    var sEn = sanat.width * k, sBoy = sanat.height * k;
    var ust = (c.height - sBoy - yaziBoyu) / 2;
    x.imageSmoothingQuality = "high";
    x.drawImage(sanat, (c.width - sEn) / 2, ust, sEn, sBoy);
    if (y) {
      x.font = tip(y.px);
      x.fillStyle = s.yaziRengi;
      x.textAlign = "center";
      x.textBaseline = "alphabetic";
      y.satir.forEach(function (t, i) { x.fillText(t, c.width / 2, ust + sBoy + y.px * (1.32 + i * 1.18)); });
    }
    return c;
  }

  // Model en çok 512 piksellik örnek görsel kabul eder.
  function kucult(sanat, zemin) {
    var c = tuval(420, 504), x = c.getContext("2d");
    x.fillStyle = zemin;
    x.fillRect(0, 0, c.width, c.height);
    var k = Math.min(c.width * 0.84 / sanat.width, c.height * 0.84 / sanat.height);
    x.imageSmoothingQuality = "high";
    x.drawImage(sanat, (c.width - sanat.width * k) / 2, (c.height - sanat.height * k) / 2, sanat.width * k, sanat.height * k);
    return c.toDataURL("image/jpeg", 0.92);
  }

  // Yazı kumaşta okunmuyorsa atölyenin krem ya da espresso tonu kullanılır.
  function okunurRenk(renk, kumas, koyuKumas) {
    function isik(hex) {
      var l = rgb(hex).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
      return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
    }
    if (renk) {
      var a = isik(renk), b = isik(kumas);
      if ((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 3) return renk;
    }
    return koyuKumas ? "#F4ECDF" : "#3B2618";
  }

  window.JustAiGorsel = { kes: kes, bilestir: bilestir, kucult: kucult, okunurRenk: okunurRenk };
})();
