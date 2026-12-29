/* =========================================================================
   JustPassionStudio — Just AI örnek modu (just-ai-ornek.js)
   -------------------------------------------------------------------------
   Sunucu veya API anahtarı yokken sayfa boş kalmasın diye tarayıcıda çalışan
   küçük çizim motoru. Yapay zekâ DEĞİLDİR: fikirdeki tanıdığı konuları hazır
   motiflerle birleştirir; arayüz de bunu "Örnek mod" diye belirtir.

   window.JustAiOrnek.ciz({ fikir, urun, baski, kumas, koyuKumas, tur, yaziOlcegi }) →
     { ad, slogan, aciklama, yontem, yontem_nedeni, uyari, svg, yazi, eksik }  ya da çizilemiyorsa { hata }
   ========================================================================= */
(function () {
  "use strict";

  /* Renkler: koyu = ana çizgi, a/b/c = vurgular. Kumaşın açık ya da koyu
     olmasına göre seçilir; "tur" her yeni denemede sıradaki takımı verir. */
  var RENKLER = {
    acik: [
      { ana: "#2A1A0E", a: "#B24E10", b: "#E08A2C", c: "#2E6562" },
      { ana: "#21364A", a: "#C4482F", b: "#D9902F", c: "#4A7A8C" },
      { ana: "#33401F", a: "#A6421C", b: "#D08A24", c: "#6B7F3A" }
    ],
    koyu: [
      { ana: "#FEF3E2", a: "#E2702A", b: "#F4AE52", c: "#6FB3AA" },
      { ana: "#F3EBDD", a: "#EE7F62", b: "#F2C46B", c: "#8DB7D6" },
      { ana: "#F6EED9", a: "#D98A3D", b: "#E9CE84", c: "#A3BE78" }
    ]
  };

  /* Konular. kat: "arka" (gök), "orta" (ufuk), "on" (zemin), "ozne" (odak).
     Kelime tam eşleşir; sonuna yalnızca Türkçe çekim ekleri gelebilir. Böylece
     "çamaşır" çam, "kuşaklı" kuş sayılmaz. */
  var EK = "(?:lar|ler|l[ıiuü]|n?[ıiuü]n|[sy]?[ıiuü]|y?[ae]|n?[dt][ae]n?|yl[ae]|ki){0,4}";
  function konu(id, ad, kat, kokler, ekler) {
    return { id: id, ad: ad, kat: kat, ara: new RegExp("(^|[^\\p{L}])(?:" + kokler + ")" + (ekler === undefined ? EK : ekler) + "(?![\\p{L}])", "gu") };
  }
  var KONULAR = [
    konu("gunes", "gün batımı", "arka", "güneş|gün ?bat[ıi]m|gün ?doğum"),
    konu("ay", "gece göğü", "arka", "dolunay|hilal|gece|yıldız|uzay|gökyüzü"),
    konu("ay", "gece göğü", "arka", "ay|ayın|ay ışığı|ay ışığında", ""),
    konu("dag", "dağlar", "orta", "(?:kapı|ulu|kaz)?dağ|zirve"),
    konu("orman", "çam ormanı", "orta", "orman|ağaç|ağac|çam"),
    konu("deniz", "deniz", "on", "deniz|dalga|sahil|plaj|okyanus"),
    konu("kedi", "kedi", "ozne", "kedi"),
    konu("kahve", "kahve fincanı", "ozne", "kahve|fincan"),
    konu("cicek", "çiçek", "ozne", "çiçek|çiçeğ|papatya"),
    konu("yelken", "yelkenli", "ozne", "yelken|tekne|gemi"),
    konu("plak", "plak", "ozne", "plak|plağ|müzik|müziğ"),
    konu("marti", "martılar", "gok", "martı|kuş")
  ];

  // Çizime konu olmayan kelimeler; "çizemedim" listesine girmez.
  var DOLGU = new RegExp("^(?:ve|ile|bir|bu|şu|o|de|da|ama|için|gibi|çok|az|daha|en|her|iki|üç|tek|olsun|olan|istiyorum|isterim|çiz|çizim|çizgi|çizgilerle|çizgili|tasarım|tasarla|baskı|motif|desen|resim|görsel|sade|basit|minimal|retro|rozet|cesur|vintage|eski|sıcak|büyük|küçük|kalın|ince|renk|renkli|renkler|renklerle|uyuyan|batan|doğan|içinde|altında|altına|altta|üstünde|üstüne|üstte|üzerinde|üzerine|yanında|yanına|önünde|önüne|arkasında|arkasından|arkada|önde|ortada|ortasında|arasında|arasından|yazsın|yazılsın|yazısı|yazan|yazı|harflerle|havası|hava|görünsün|arma|arması|amblem|amblemi|kulüp|kulübü|kulübüm\\p{L}*|topluluk|topluluğu|tişört|tişörte|sweatshirt|hoodie|sırtında|sırtına)$", "u");

  var YASAK = /(^|[^\p{L}])(?:logo\p{L}*|takım(?:ın|ımın|ının)? (?:arma|amblem)\p{L}*|nike|adidas|puma|gucci|prada|louis vuitton|supreme|apple|starbucks|coca.?cola|pepsi|mercedes|bmw|ferrari|tesla|galatasaray\p{L}*|fenerbahçe\p{L}*|beşiktaş\p{L}*|trabzonspor\p{L}*|barcelona|real madrid|disney|marvel|pok[eé]mon|pikachu|mickey|batman|superman|spider.?man|örümcek adam\p{L}*|barbie|harry potter|naruto|hello kitty)(?!\p{L})/u;

  // Küfür, nefret ve müstehcenlik: canlı modda yapay zekâ reddeder, örnek modda bu liste.
  // Yalnızca tam kelimeye bakar; "götür", "siklon", "piknik" gibi sözler takılmaz.
  var UYGUNSUZ = /(^|[^\p{L}])(?:am[ıi]na|amına koy\p{L}*|amk|aq|orospu\p{L}*|piç(?:ler\p{L}*|i|in)?|s[ıi]kt[ıi]r\p{L}*|sik(?:eyim|erim|ik|iş\p{L}*|im)|yarrak\p{L}*|göt(?:ü|ün|veren\p{L}*|lek\p{L}*)?|ibne\p{L}*|kahpe\p{L}*|pezevenk\p{L}*|gavat\p{L}*|kaltak\p{L}*|şerefsiz\p{L}*|porno\p{L}*|çıplak kad[ıi]n\p{L}*|çıplak erke[kğ]\p{L}*|nazi(?:ler\p{L}*|zm\p{L}*)?|hitler\p{L}*|gamalı haç\p{L}*|swastika|ku klux klan|fuck\p{L}*|b[ıi]tch\p{L}*|nigg(?:er|a)s?|faggot\p{L}*|\p{L}+(?:lere|lara) ölüm)(?!\p{L})/u;

  var EN_UZUN_YAZI = 48;

  function kucult(metin) { return metin.toLocaleLowerCase("tr"); }

  function kacis(metin) {
    return metin.replace(/[&<>"]/g, function (k) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[k];
    });
  }

  // Baskıya girecek yazı: tırnak içi ya da "… yazsın" kalıbı. Yazı asla kırpılmaz;
  // sığmıyorsa ya da nerede başladığı belli değilse { hata } döner.
  function yaziBul(fikir) {
    var tirnak = fikir.match(/["“”„«]([^"“”„«»]+)["“”»]/) || fikir.match(/(?:^|\s)['‘]([^'‘’]+)['’](?=\s|[.,]|$)/);
    var metin = "";
    if (tirnak) metin = tirnak[1].trim();
    else {
      var kalip = fikir.match(/([^,.;\n]+?)\s+(?:yazsın|yazılsın|yazısı|yazan)(?!\p{L})/iu);
      if (!kalip) return { metin: "" };
      var atla = /^(?:ve|bir|de|da|altında|altına|altta|üstünde|üstüne|üstte|üzerinde|üzerine|sırtında|büyük|küçük|kalın|harflerle|yanında|ortada|ortasında|sadece|olsun)$/;
      var kelimeler = kalip[1].trim().split(/\s+/);
      var son = -1;
      kelimeler.forEach(function (k, i) { if (atla.test(kucult(k))) son = i; });
      var kalan = kelimeler.slice(son + 1);
      if (!kalan.length) return { metin: "" };
      if (kalan.length > 3) return { hata: "Baskıya girecek yazıyı tırnak içine al. Örnek: “Yoldayız” yazsın." };
      metin = kalan.join(" ");
    }
    if (metin.length > EN_UZUN_YAZI) return { hata: "Baskı yazısı en çok " + EN_UZUN_YAZI + " karakter olabilir. Seninki " + metin.length + " karakter." };
    return { metin: metin };
  }

  /* -----------------------------------------------------------------------
     MOTİFLER — hepsi merkezi (0,0) olan kendi alanında çizilir
     ----------------------------------------------------------------------- */
  function yer(x, y, olcek, icerik) {
    return '<g transform="translate(' + x + " " + y + ") scale(" + olcek + ')">' + icerik + "</g>";
  }

  // Alta indikçe incelen bantlı güneş: aralar şeffaf, kumaş görünür.
  function bantliGunes(r, renk) {
    var bantlar = [[-r, r * 1.12], [r * 0.2, r * 0.17], [r * 0.45, r * 0.13], [r * 0.66, r * 0.09], [r * 0.83, r * 0.06]];
    return bantlar.map(function (b) {
      var ust = b[0], alt = b[0] + b[1];
      var xu = Math.sqrt(Math.max(0, r * r - ust * ust)), xa = Math.sqrt(Math.max(0, r * r - alt * alt));
      return '<path fill="' + renk + '" d="M' + -xu.toFixed(1) + " " + ust.toFixed(1) + " H" + xu.toFixed(1) +
        " A" + r + " " + r + " 0 0 1 " + xa.toFixed(1) + " " + alt.toFixed(1) + " H" + (-xa).toFixed(1) +
        " A" + r + " " + r + " 0 0 1 " + (-xu).toFixed(1) + " " + ust.toFixed(1) + 'Z"/>';
    }).join("");
  }

  function yildiz(x, y, r, renk) {
    var k = r * 0.22;
    return '<path fill="' + renk + '" d="M' + x + " " + (y - r) + " Q" + (x + k) + " " + (y - k) + " " + (x + r) + " " + y + " Q" + (x + k) + " " + (y + k) + " " + x + " " + (y + r) +
      " Q" + (x - k) + " " + (y + k) + " " + (x - r) + " " + y + " Q" + (x - k) + " " + (y - k) + " " + x + " " + (y - r) + 'Z"/>';
  }

  function ayVeYildiz(p) {
    return '<path fill="' + p.b + '" d="M40 -190 A190 190 0 1 0 180 90 A150 150 0 1 1 40 -190Z"/>' +
      yildiz(150, -120, 46, p.ana) + yildiz(255, -10, 26, p.ana) + yildiz(-270, -150, 32, p.ana) + yildiz(60, -20, 20, p.ana) + yildiz(-300, 60, 18, p.ana);
  }

  function daglar(p, z) {
    return '<path fill="' + p.c + '" d="M-400 200 L-215 -60 L-120 60 L-40 -40 L160 200Z"/>' +
      '<path fill="' + p.ana + '" d="M-190 200 L95 -170 L400 200Z"/>' +
      '<path fill="' + z + '" d="M95 -170 L18 -70 L58 -92 L88 -48 L122 -88 L176 -72Z"/>';
  }

  function cam(x, y, s, renk) {
    return '<path fill="' + renk + '" transform="translate(' + x + " " + y + ") scale(" + s + ')" d="M0 -200 L52 -118 H26 L82 -38 H44 L108 48 H14 V90 H-14 V48 H-108 L-44 -38 H-82 L-26 -118 H-52Z"/>';
  }

  function orman(p) {
    return cam(-300, 130, 0.78, p.c) + cam(-95, 120, 0.9, p.c) + cam(120, 125, 0.85, p.c) + cam(310, 130, 0.78, p.c) +
      cam(-200, 125, 1.05, p.ana) + cam(20, 110, 1.25, p.ana) + cam(222, 125, 1.05, p.ana) +
      '<rect x="-400" y="205" width="800" height="26" fill="' + p.ana + '"/>';
  }

  function dalga(y, kalinlik, renk, kay) {
    var d = "M" + (-480 + kay) + " " + y;
    for (var i = 0; i < 6; i++) d += " q40 -34 80 0 t80 0";
    return '<path fill="none" stroke="' + renk + '" stroke-width="' + kalinlik + '" d="' + d + '"/>';
  }

  function deniz(p) {
    return dalga(0, 26, p.c, 0) + dalga(52, 26, p.ana, 40) + dalga(104, 26, p.c, 0) + dalga(156, 22, p.a, 40) + dalga(204, 18, p.c, 0);
  }

  function kedi(p, z) {
    return '<path fill="none" stroke="' + p.ana + '" stroke-width="34" stroke-linecap="round" d="M95 165 C210 175 235 80 178 28 C160 10 178 -22 204 -14"/>' +
      '<path fill="' + p.ana + '" d="M-92 -190 L-78 -262 L-30 -222 Q0 -230 30 -222 L78 -262 L92 -190 Q108 -120 58 -84 Q124 -10 126 110 Q128 186 88 186 H-88 Q-128 186 -126 110 Q-124 -10 -58 -84 Q-108 -120 -92 -190Z"/>' +
      '<g fill="none" stroke="' + z + '" stroke-width="8" stroke-linecap="round"><path d="M-58 -158 q18 16 36 0"/><path d="M22 -158 q18 16 36 0"/><path d="M-12 -128 L0 -118 L12 -128 M0 -118 v10"/><path d="M-30 186 v-60 M30 186 v-60"/></g>';
  }

  function kahve(p, z) {
    return '<path fill="none" stroke="' + p.a + '" stroke-width="20" stroke-linecap="round" d="M-60 -110 q-34 -44 0 -84 t0 -80 M20 -110 q-34 -44 0 -84 t0 -80"/>' +
      '<path fill="none" stroke="' + p.ana + '" stroke-width="28" d="M128 -28 h30 a54 54 0 0 1 0 108 h-46"/>' +
      '<path fill="' + p.ana + '" d="M-168 -70 H134 V40 Q134 150 24 150 H-58 Q-168 150 -168 40Z"/>' +
      '<path fill="none" stroke="' + z + '" stroke-width="9" d="M-134 -28 H100"/>' +
      '<rect x="-210" y="166" width="386" height="24" rx="12" fill="' + p.b + '"/>';
  }

  function cicek(p, z) {
    var yapraklar = "";
    for (var i = 0; i < 10; i++) yapraklar += '<ellipse cx="0" cy="-104" rx="34" ry="72" transform="rotate(' + i * 36 + ')"/>';
    return '<path fill="none" stroke="' + p.c + '" stroke-width="20" stroke-linecap="round" d="M0 -40 Q26 80 0 205"/>' +
      '<path fill="' + p.c + '" d="M8 130 Q90 40 160 78 Q110 160 8 130Z M6 172 Q-76 92 -146 122 Q-96 200 6 172Z"/>' +
      '<g transform="translate(0 -70)"><g fill="' + p.ana + '" stroke="' + z + '" stroke-width="7">' + yapraklar + '</g><circle r="50" fill="' + p.b + '"/></g>';
  }

  function yelken(p) {
    return '<path fill="' + p.ana + '" d="M-14 -230 V88 H-172 Q-50 -40 -14 -230Z"/><path fill="' + p.a + '" d="M14 -190 Q140 -60 156 88 H14Z"/>' +
      '<path fill="' + p.ana + '" d="M-200 112 H200 Q168 190 96 190 H-110 Q-172 190 -200 112Z"/>';
  }

  function plak(p, z) {
    return '<circle r="220" fill="' + p.ana + '"/><g fill="none" stroke="' + z + '" stroke-width="6"><circle r="186"/><circle r="152"/><circle r="118"/></g>' +
      '<circle r="82" fill="' + p.a + '"/><circle r="30" fill="' + p.b + '"/><circle r="11" fill="' + z + '"/>';
  }

  function martilar(renk) {
    return '<g fill="none" stroke="' + renk + '" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"><path d="M-250 -10 q38 -42 66 0 q28 -42 66 0"/><path d="M130 -70 q30 -34 52 0 q22 -34 52 0"/><path d="M215 25 q22 -26 40 0 q18 -26 40 0"/></g>';
  }

  var OZNELER = { kedi: kedi, kahve: kahve, cicek: cicek, yelken: yelken, plak: plak };

  /* -----------------------------------------------------------------------
     SAHNE — merkezi (0,0), yaklaşık 800 × 800
     ----------------------------------------------------------------------- */
  function sahne(konular, p, zemin, kirp) {
    var var_ = {};
    konular.forEach(function (k) { var_[k.id] = true; });
    var ozneler = konular.filter(function (k) { return k.kat === "ozne"; }).slice(0, 2);
    var ufuk = var_.dag || var_.orman || var_.deniz;
    var cikti = "";

    if (var_.gunes) cikti += yer(0, ufuk ? -110 : -20, 1, bantliGunes(ufuk ? 235 : 300, ozneler.length || ufuk ? p.b : p.a));
    else if (var_.ay) cikti += yer(0, ufuk || ozneler.length ? -160 : -20, ufuk || ozneler.length ? 0.92 : 1.3, ayVeYildiz(p));
    else if ((ozneler.length && !var_.plak) || ufuk) cikti += '<circle cy="-40" r="' + (ufuk ? 250 : 300) + '" fill="' + p.b + '"/>';
    if (var_.marti) cikti += yer(0, ufuk || ozneler.length || var_.gunes ? -270 : 0, ufuk || ozneler.length || var_.gunes ? 1 : 1.3, martilar(p.ana));

    var icerik = "";
    if (var_.dag) icerik += yer(0, var_.deniz || var_.orman ? 30 : 110, 1, daglar(p, zemin));
    if (var_.orman) icerik += yer(0, var_.deniz ? 60 : 165, 1, orman(p));
    if (var_.deniz) icerik += yer(0, 205, 1, deniz(p));
    if (ufuk) cikti += '<g clip-path="url(#' + kirp + ')">' + icerik + "</g>";

    // Sahnede ufuk varsa özne küçülür ve öne gelir.
    var olcek = ufuk ? 0.72 : ozneler.length > 1 ? 0.92 : 1.3;
    var asagi = ufuk ? (var_.deniz && var_.yelken ? 70 : 195) : 60;
    ozneler.forEach(function (k, i) {
      var x = ozneler.length > 1 ? (i ? 205 : -185) : 0;
      cikti += yer(x, asagi, olcek, OZNELER[k.id](p, zemin));
    });
    return cikti;
  }

  /* -----------------------------------------------------------------------
     YAZI — harf sayısına göre punto, uzunsa iki satır
     ----------------------------------------------------------------------- */
  // Kelimeleri en uzun satır en kısa olacak şekilde böler (en çok 3 satır).
  function satirlar(yazi, enCok) {
    var k = yazi.split(" ");
    var adet = Math.min(enCok, k.length, yazi.length <= 13 ? 1 : yazi.length <= 28 ? 2 : 3);
    if (adet < 2) return [yazi];
    var iyi = null, boy = Infinity;
    (function bol(bas, kalan, parca) {
      if (kalan === 1) {
        var hepsi = parca.concat(k.slice(bas).join(" "));
        var uzun = Math.max.apply(null, hepsi.map(function (x) { return x.length; }));
        if (uzun < boy) { boy = uzun; iyi = hepsi; }
        return;
      }
      for (var i = bas + 1; i <= k.length - kalan + 1; i++) bol(i, kalan - 1, parca.concat(k.slice(bas, i).join(" ")));
    })(0, adet, []);
    return iyi;
  }

  // Genişliğe sığan punto; "küçült" her zaman, "büyüt" yalnızca pay kaldıkça etkiler.
  function puntoBul(enBuyuk, sigan, olcek) {
    return olcek < 1 ? Math.min(enBuyuk, sigan) * olcek : Math.min(enBuyuk * olcek, sigan * Math.min(olcek, 1.1));
  }

  function yaziBlogu(yazi, y, font, oran, enBuyuk, genislik, renk, olcek, ek) {
    var s = satirlar(yazi, 3);
    var uzun = Math.max.apply(null, s.map(function (x) { return x.length; }));
    var punto = puntoBul(s.length > 1 ? enBuyuk * 0.72 : enBuyuk, genislik / (uzun * oran), olcek);
    return s.map(function (satir, i) {
      return '<text x="500" y="' + (y + punto * 0.78 + i * punto * 1.04).toFixed(0) + '" text-anchor="middle" font-family="' + font + '" font-size="' + punto.toFixed(0) + '" fill="' + renk + '"' + (ek || "") + ">" + kacis(satir) + "</text>";
    }).join("");
  }

  /* -----------------------------------------------------------------------
     TARZLAR
     ----------------------------------------------------------------------- */
  var SERIF = "Georgia, 'Times New Roman', serif";
  var KALIN = "Impact, 'Arial Black', sans-serif";

  // Baskı türü → çizim düzeni: DTG katmanlı poster, DTF kalın grafik, nakış arma.
  var TARZLAR = { dtg: "retro", dtf: "cesur", nakis: "rozet" };

  var DUZENLER = {
    retro: function (k, yazi, p, zemin, olcek) {
      return '<g transform="translate(500 ' + (yazi ? 440 : 560) + ')">' + sahne(k, p, zemin, "kirp") + "</g>" +
        (yazi ? yaziBlogu(yazi, 905, SERIF, 0.7, 150, 880, p.a, olcek, ' font-weight="700" font-style="italic"') : "");
    },
    rozet: function (k, yazi, p, zemin, olcek) {
      var punto = yazi ? puntoBul(92, 1050 / (yazi.length * 0.78), olcek) : 0;
      return '<g fill="none" stroke="' + p.ana + '"><circle cx="500" cy="600" r="446" stroke-width="16"/><circle cx="500" cy="600" r="318" stroke-width="7"/></g>' +
        '<g transform="translate(500 612) scale(.7)">' + sahne(k, p, zemin, "kirpRozet") + "</g>" +
        (yazi ? '<path id="yay" fill="none" d="M150 600 A350 350 0 0 1 850 600"/><text font-family="' + SERIF + '" font-weight="700" font-size="' + punto.toFixed(0) + '" letter-spacing="6" fill="' + p.a + '" text-anchor="middle"><textPath href="#yay" startOffset="50%">' + kacis(yazi) + "</textPath></text>" : yildiz(500, 218, 38, p.a)) +
        yildiz(500, 982, 38, p.a) + yildiz(400, 966, 22, p.b) + yildiz(600, 966, 22, p.b);
    },
    cesur: function (k, yazi, p, zemin, olcek) {
      if (!yazi) return '<g transform="translate(500 600) scale(1.15)">' + sahne(k, p, zemin, "kirp") + "</g>";
      var s = satirlar(yazi, 2);
      var ust = s.length > 1 ? s[0] : yazi, alt = s.length > 1 ? s[1] : "";
      var sigdir = function (t) { return puntoBul(270, 900 / (t.length * 0.56), olcek); };
      var pu = sigdir(ust), pa = alt ? sigdir(alt) : 0;
      var tepe = 60 + pu * 0.82, taban = 1150;
      var bosluk = (alt ? taban - pa * 0.85 : taban) - tepe;
      return '<g font-family="' + KALIN + '" text-anchor="middle"><text x="500" y="' + tepe.toFixed(0) + '" font-size="' + pu.toFixed(0) + '" fill="' + p.a + '">' + kacis(ust) + "</text>" +
        (alt ? '<text x="500" y="' + taban + '" font-size="' + pa.toFixed(0) + '" fill="' + p.ana + '">' + kacis(alt) + "</text>" : "") + "</g>" +
        '<g transform="translate(500 ' + (tepe + bosluk / 2 + 10).toFixed(0) + ") scale(" + Math.min(1.1, bosluk / 860).toFixed(2) + ')">' + sahne(k, p, zemin, "kirp") + "</g>";
    }
  };

  function ciz(istek) {
    var metin = istek.fikir || "";
    if (UYGUNSUZ.test(kucult(metin))) return { hata: "Bu fikri çizemiyoruz. Küfür, nefret ve müstehcen içerik basmıyoruz. Başka bir fikirle yeniden dene.", kesin: true };
    if (YASAK.test(kucult(metin))) return { hata: "Marka logosu, takım arması ve film karakteri çizmiyoruz. Kendi logon varsa WhatsApp'tan gönderebilirsin.", kesin: true };
    var bulunan = yaziBul(metin);
    if (bulunan.hata) return { hata: bulunan.hata, kesin: true };
    var yazi = bulunan.metin;

    // Yazının içindeki kelimeler konu sayılmaz ("DENİZ" yazısı deniz çizdirmesin).
    var kalan = kucult(yazi ? metin.replace(yazi, " ") : metin);
    var idler = {}, konular = [];
    KONULAR.forEach(function (k) {
      var yeni = kalan.replace(k.ara, "$1 ");
      if (yeni === kalan) return;
      kalan = yeni;
      if (!idler[k.id]) { idler[k.id] = true; konular.push(k); }
    });
    var eksik = kalan.replace(/['’]\p{L}+/gu, " ").split(/[^\p{L}]+/u).filter(function (k) { return k.length > 1 && !DOLGU.test(k); });

    // Tanınan konu ya da yazı varsa çiz; dışarıda kalanlar "eksik" ile bildirilir. Hiçbiri yoksa açıkça söyle.
    if (!konular.length && !yazi) {
      return { hata: "Örnek mod bu fikri çizemiyor" + (eksik.length ? " (tanımadıkları: " + eksik.slice(0, 5).join(", ") + ")" : "") + ". Tanıdığı konular: gün batımı, gece göğü, dağ, orman, deniz, kedi, kahve, çiçek, yelkenli, plak ve martı." };
    }

    var takim = RENKLER[istek.koyuKumas ? "koyu" : "acik"];
    var p = takim[(istek.tur || 0) % takim.length];
    // Üslubu baskı türü belirler; nakışta renk sayısı üçe iner.
    var tarz = TARZLAR[istek.baski] || "retro";
    if (istek.baski === "nakis") p = { ana: p.ana, a: p.a, b: p.b, c: p.a };
    var olcek = istek.yaziOlcegi || 1;
    var buyukYazi = yazi.toLocaleUpperCase("tr");
    var duzen = DUZENLER[tarz];
    var icerik = duzen(konular, tarz === "retro" ? yazi : buyukYazi, p, istek.kumas, olcek);

    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1200"><defs><clipPath id="kirp"><circle r="410"/></clipPath><clipPath id="kirpRozet"><circle cy="-17" r="446"/></clipPath></defs>' + icerik + "</svg>";
    var adlar = konular.map(function (k) { return k.ad; });
    var liste = adlar.length > 1 ? adlar.slice(0, -1).join(", ") + " ve " + adlar[adlar.length - 1] : adlar[0];
    var aciklama = liste ? liste.charAt(0).toLocaleUpperCase("tr") + liste.slice(1) + " motifi" + (yazi ? " ile “" + yazi + "” yazısı." : ".") : "“" + yazi + "” yazısı.";
    var ad = yazi || adlar[0].split(" ").map(function (k) { return k.charAt(0).toLocaleUpperCase("tr") + k.slice(1); }).join(" ");
    var yontem = yontemSec(istek.baski, istek.urun);
    return {
      ad: ad, slogan: konular.length ? SLOGANLAR[konular[0].id] : "Sözün kendisi yeter.", aciklama: aciklama,
      yontem: yontem[0], yontem_nedeni: yontem[1], uyari: "", svg: svg, yazi: yazi, eksik: eksik
    };
  }

  // Yapay zekâ yanıtındaki alanların hazır karşılıkları.
  var SLOGANLAR = {
    gunes: "Günün en sakin saati seninle.", ay: "Gece sessiz, yol açık.", dag: "Zirve bekler, acele yok.",
    orman: "Biraz çam kokusu, biraz yol.", deniz: "Tuzlu rüzgâr hep yanında.", kedi: "Telaşsız günlere eşlik eder.",
    kahve: "Önce kahve, sonra her şey.", cicek: "Bahar cebinde değil, üstünde.", yelken: "Rüzgâr nereye, sen oraya.",
    plak: "İyi şarkılar eskimez.", marti: "Şehir uyanırken onlar yolda."
  };
  function yontemSec(baski, urun) {
    if (baski === "nakis") return ["Özel Nakış", "Az renkli ve sade arma, iplikle temiz işlenir."];
    if (baski === "dtf") return ["DTF Baskı", "Büyük ve düz renk alanları kumaşta canlı kalır."];
    if (urun === "polo-yaka" || urun === "fermuarli-hoodie") return ["DTF Baskı", "Bu kalıbın göğsünde küçük ve keskin çizimler DTF ile daha net durur."];
    return ["Epson DTG Baskı", "Çok renkli çizim pamuğa yumuşak bir dokuyla geçer."];
  }

  window.JustAiOrnek = { ciz: ciz };
})();
