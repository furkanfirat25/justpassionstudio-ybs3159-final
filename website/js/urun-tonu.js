/* Kumaş tonu: boş kalıp fotoğrafını seçilen renge boyar (tasarla.html ve teklif.html).
   foto: assets/images/rail içindeki dosya adı.
   asil: fotoğraf bu renkte çekildiyse ton uygulanmaz; boşsa her renk tonlanır.
   ton: fotoğraftaki kumaşın koyu, orta ve açık parlaklığı (0–1, ölçülmüş). */
(function () {
  "use strict";

  var FOTOLAR = {
    "regular-tisort": { foto: "regular-tisort", asil: "", ton: { on: [0.784, 0.879, 0.922], arka: [0.779, 0.872, 0.918] } },
    "oversize-tisort": { foto: "oversize-tisort", asil: "siyah", ton: { on: [0.063, 0.110, 0.157], arka: [0.047, 0.106, 0.165] } },
    "polo-yaka": { foto: "polo-yaka", asil: "", ton: { on: [0.733, 0.876, 0.933], arka: [0.739, 0.870, 0.925] } },
    "bisiklet-yaka-sweatshirt": { foto: "sweatshirt", asil: "espresso-kahve", ton: { on: [0.102, 0.166, 0.237], arka: [0.084, 0.162, 0.228] } },
    "kapusonlu-hoodie": { foto: "hoodie", asil: "", ton: { on: [0.601, 0.756, 0.836], arka: [0.483, 0.694, 0.826] } },
    "fermuarli-hoodie": { foto: "fermuarli-hoodie", asil: "antrasit", ton: { on: [0.127, 0.212, 0.292], arka: [0.086, 0.193, 0.283] } }
  };
  var KOYU = ["espresso-kahve", "antrasit", "siyah"];

  function adres(urun, yuz) {
    return "assets/images/rail/" + FOTOLAR[urun].foto + (yuz === "on" ? "-on-bos" : "-arka") + ".webp";
  }

  // Her piksel: yeni renk = hedef renk + (parlaklık − fotoğrafın orta parlaklığı) × eğim.
  // Kıvrım ve gölge kalır, renk çamurlaşmaz. Sonuç, feColorMatrix "values" değeridir.
  function matris(urun, kumas, hex, yuz) {
    var f = FOTOLAR[urun];
    var satirlar = ["1 0 0 0 0", "0 1 0 0 0", "0 0 1 0 0"];
    if (f.asil !== kumas) {
      var koyu = KOYU.indexOf(kumas) >= 0, o = f.ton[yuz];
      var egim = (koyu ? 0.12 : 0.17) / (o[2] - o[0]);
      satirlar = [1, 3, 5].map(function (i) {
        var hedef = parseInt(hex.substr(i, 2), 16) / 255 * (koyu ? 1.06 : 0.96);
        return [0.2126 * egim, 0.7152 * egim, 0.0722 * egim, 0, hedef - o[1] * egim].map(function (n) { return n.toFixed(4); }).join(" ");
      });
    }
    return satirlar.join(" ") + " 0 0 0 1 0";
  }

  window.UrunTonu = { adres: adres, matris: matris };
})();
