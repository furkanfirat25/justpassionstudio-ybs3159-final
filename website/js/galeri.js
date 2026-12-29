/* =========================================================================
   JustPassionStudio — Galeri büyük görsel penceresi (galeri.js · İstem 11)
   -------------------------------------------------------------------------
   Kareye tıklanınca yerleşik <dialog> açılır: odak tuzağı tarayıcıdan gelir.
   Açılışta kare, View Transitions ile yerinden büyüyüp sahneye dönüşür;
   kapanınca yerine döner. Bu özellik yoksa ya da kullanıcı hareketi azalttıysa
   pencere geçişsiz açılır. Sol/sağ ok tuşları kareler arasında gezer.
   JavaScript yoksa kare, büyük görselin kendisine giden sıradan bir bağlantıdır.
   ========================================================================= */
(function () {
  "use strict";

  var pencere = document.querySelector("[data-eser-pencere]");
  var kareler = Array.prototype.slice.call(document.querySelectorAll("[data-eser]"));
  if (!pencere || !pencere.showModal || !kareler.length) return;

  var kok = document.documentElement;
  var azHareket = window.matchMedia("(prefers-reduced-motion: reduce)");
  var AD = "eser-foto"; // geçişte kare ile büyük fotoğrafı eşleştiren ad
  // Adlar ve renkler tasarla.html'deki beş temel kumaşla aynıdır.
  var KUMAS = {
    "beyaz": ["Beyaz", "#FAF9F6"],
    "kemik-krem": ["Kemik Krem", "#F4ECDF"],
    "espresso-kahve": ["Espresso Kahve", "#3B2618"],
    "antrasit": ["Antrasit", "#2F3134"],
    "siyah": ["Siyah", "#17181A"]
  };

  function bul(ad) { return pencere.querySelector("[data-p-" + ad + "]"); }
  function resim(i) { return kareler[i].querySelector("img"); }
  var foto = bul("foto");
  var sira = 0;

  function goster(i) {
    sira = (i + kareler.length) % kareler.length;
    var kare = kareler[sira];
    var img = resim(sira);
    var figur = kare.closest("figure");
    var ad = figur.querySelector(".eser__ad").textContent;
    var bilgi = figur.querySelector(".eser__bilgi").textContent;
    var parca = bilgi.split(", ");
    var kumas = KUMAS[kare.dataset.kumas];
    var en = Number(img.getAttribute("width")), boy = Number(img.getAttribute("height"));

    foto.width = en;
    foto.height = boy;
    foto.src = kare.getAttribute("href");
    foto.alt = img.alt;
    // Birkaç kişinin yan yana durduğu yatay kare kırpılmadan gösterilir.
    pencere.classList.toggle("is-yatay", en / boy > 1.2 && !figur.classList.contains("eser--dik"));
    bul("zemin").style.backgroundImage = 'url("' + (img.currentSrc || foto.src) + '")';
    bul("ad").textContent = ad;
    bul("metin").textContent = kare.dataset.not;
    bul("kalip").textContent = parca[0];
    bul("teknik").textContent = parca[1];
    bul("kumas").textContent = kumas[0];
    bul("renk").style.backgroundColor = kumas[1];
    bul("sira").textContent = (sira + 1) + " / " + kareler.length;
    bul("tasarla").href = "tasarla.html?" + new URLSearchParams({ urun: kare.dataset.urun, kumas: kare.dataset.kumas, baski: kare.dataset.baski });
    bul("teklif").href = "teklif.html?" + new URLSearchParams({ kalip: kare.dataset.urun, renk: kare.dataset.kumas, baski: kare.dataset.baski });
    if (pencere.open) bul("duyuru").textContent = ad + ", " + bilgi + ", " + (sira + 1) + " / " + kareler.length;

    // Yazı ve dikiş çizgisi her karede baştan oynar.
    pencere.classList.remove("is-giris");
    void pencere.offsetWidth;
    pencere.classList.add("is-giris");
  }

  // Yeni fotoğraf çözülmeden geçişe başlanırsa boş kare görünür; en çok 400 ms beklenir.
  function fotoHazir() {
    return Promise.race([
      foto.decode().catch(function () {}),
      new Promise(function (tamam) { setTimeout(tamam, 400); })
    ]);
  }

  function gecis(tur, degistir) {
    if (!document.startViewTransition || azHareket.matches) { degistir(); return Promise.resolve(); }
    kok.dataset.eserGecis = tur;
    var g = document.startViewTransition(degistir);
    g.ready.catch(function () {}); // üst üste basılınca önceki geçiş atlanır
    sonGecis = g;
    return g.finished.catch(function () {}).then(function () {
      if (g === sonGecis) delete kok.dataset.eserGecis;
    });
  }
  var sonGecis = null;

  function ac(i) {
    resim(i).style.viewTransitionName = AD;
    gecis("ac", function () {
      resim(i).style.viewTransitionName = "";
      foto.style.viewTransitionName = AD;
      goster(i);
      kok.classList.add("eser-acik");
      pencere.showModal();
      return fotoHazir();
    });
  }

  function git(adim) {
    gecis(adim > 0 ? "ileri" : "geri", function () {
      goster(sira + adim);
      return fotoHazir();
    });
  }

  function kapat() {
    if (!pencere.open) return;
    var hedef = resim(sira);
    gecis("kapat", function () {
      pencere.close();
      topla();
      hedef.style.viewTransitionName = AD;
    }).then(function () { hedef.style.viewTransitionName = ""; });
  }

  // Kapanış hangi yoldan gelirse gelsin sayfa eski hâline döner, odak son bakılan kareye gider.
  function topla() {
    if (!kok.classList.contains("eser-acik")) return;
    kok.classList.remove("eser-acik");
    foto.style.viewTransitionName = "";
    var k = kareler[sira].getBoundingClientRect();
    if (k.bottom < 80 || k.top > window.innerHeight - 80) kareler[sira].scrollIntoView({ block: "center", behavior: "instant" });
    kareler[sira].focus({ preventScroll: true });
  }

  kareler.forEach(function (kare, i) {
    kare.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return; // yeni sekmede açma serbest
      e.preventDefault();
      ac(i);
    });
  });

  pencere.querySelectorAll("[data-p-git]").forEach(function (b) {
    b.addEventListener("click", function () { git(Number(b.getAttribute("data-p-git"))); });
  });
  pencere.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") git(-1);
    if (e.key === "ArrowRight") git(1);
  });

  bul("kapat").addEventListener("click", kapat);
  pencere.addEventListener("cancel", function (e) { e.preventDefault(); kapat(); }); // Esc
  pencere.addEventListener("close", topla);
})();
