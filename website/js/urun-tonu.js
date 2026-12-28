/* Kumaş tonu: boş kalıp fotoğrafını seçilen renge boyar ve baskının fotoğraftaki yerini hesaplar (tasarla.html, teklif.html ve CRM).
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

  // cm: fotoğrafta 1 cm'nin eni (%), M bedenin göğüs ölçüsünden. yaka: ölçünün başladığı dikişin yüksekliği (%), önde yaka ribanasının orta alt noktası.
  // alan: güvenli baskı alanı [sol, üst, en, boy] (%). İki alan varsa (fermuar, düğme patı) baskı ortadaki şeride giremez.
  var YERLESIM = {
    "regular-tisort": { cm: 1, yaka: { on: 24.5, arka: 17.5 }, alan: { on: [[30, 27, 40, 46]], arka: [[30, 23, 40, 50]] } },
    "oversize-tisort": { cm: 0.92, yaka: { on: 27.5, arka: 21.5 }, alan: { on: [[31, 31, 38, 42]], arka: [[31, 28, 38, 44]] } },
    "polo-yaka": { cm: 0.955, yaka: { on: 26, arka: 20 }, alan: { on: [[27.5, 30, 17, 26], [55.5, 30, 17, 26]], arka: [[31, 25, 38, 46]] } },
    "bisiklet-yaka-sweatshirt": { cm: 0.875, yaka: { on: 24.3, arka: 22 }, alan: { on: [[31, 29, 38, 40]], arka: [[31, 29, 38, 40]] } },
    "kapusonlu-hoodie": { cm: 0.85, yaka: { on: 28.7, arka: 36.5 }, alan: { on: [[34.5, 34.2, 31, 24.2]], arka: [[32, 39, 36, 33]] } },
    "fermuarli-hoodie": { cm: 0.84, yaka: { on: 29.2, arka: 34.5 }, alan: { on: [[26, 32, 15, 24], [59, 32, 15, 24]], arka: [[32, 36.5, 36, 34]] } }
  };
  var SEKIL = 2 / 3; // fotoğrafların en/boy oranı

  // Giyenin sol göğsü, bakana göre sağdadır.
  function yerler(urun, yuz) {
    if (yuz === "arka") return ["orta"];
    return YERLESIM[urun].alan.on.length > 1 ? ["sol-gogus", "sag-gogus"] : ["orta", "sol-gogus", "sag-gogus"];
  }
  function bolge(urun, yuz, yer) {
    var a = YERLESIM[urun].alan[yuz];
    if (a.length > 1) return a[yer === "sag-gogus" ? 0 : 1];
    if (yer === "orta") return a[0];
    return [yer === "sag-gogus" ? a[0][0] : a[0][0] + a[0][2] / 2, a[0][1], a[0][2] / 2, a[0][3]];
  }
  // y: { yer, en, ust } santimetre; oran: tasarımın boy/en oranı. Sonuç fotoğrafın yüzdesidir; tasma, baskı güvenli alandan çıkıyorsa doğrudur.
  function baski(urun, yuz, y, oran) {
    var p = YERLESIM[urun], b = bolge(urun, yuz, y.yer), en = y.en * p.cm, boy = en * oran * SEKIL;
    var sol = b[0] + b[2] / 2 - en / 2, ust = p.yaka[yuz] + y.ust * p.cm * SEKIL;
    return { sol: sol, ust: ust, en: en, boy: boy, yaka: p.yaka[yuz], tasma: en > b[2] + 1 || ust < b[1] - 3 || ust + boy > b[1] + b[3] + 1 };
  }
  // Yeni eklenen tasarımın güvenli alana sığan ilk yeri.
  function ilkYer(urun, yuz, oran, yer) {
    var p = YERLESIM[urun], secili = yerler(urun, yuz).indexOf(yer) >= 0 ? yer : yerler(urun, yuz)[0], b = bolge(urun, yuz, secili);
    var en = Math.min(secili === "orta" ? 28 : 9, b[2] / p.cm, b[3] / (oran * p.cm * SEKIL));
    return { yer: secili, en: Math.max(3, Math.floor(en)), ust: Math.max(0, Math.round((b[1] - p.yaka[yuz]) / (p.cm * SEKIL))) };
  }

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

  window.UrunTonu = { adres: adres, matris: matris, yerler: yerler, baski: baski, ilkYer: ilkYer, alan: function (urun) { return YERLESIM[urun].alan; } };
})();
