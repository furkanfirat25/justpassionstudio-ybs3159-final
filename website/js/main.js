/* =========================================================================
   JustPassionStudio — Lookbook şeridi (main.js · İstem 06)
   -------------------------------------------------------------------------
   Yalnızca index.html'de yüklenir. Header, mobil menü ve hero script.js'te,
   askı galerisi rail-gallery.js'tedir; bu dosya onlara dokunmaz.

   Şerit JavaScript olmadan da parmakla, tekerlekle ve klavyeyle kayar.
   Betik iki şey ekler:
     1. ‹ ve › düğmeleri: bir kart genişliği + gap kadar pürüzsüz kaydırma
     2. Kartların ekrana girerken hafifçe yukarı kayarak belirmesi
   ========================================================================= */

(function () {
  "use strict";

  var section = document.querySelector("[data-lookbook]");
  if (!section) return;

  var track = section.querySelector("[data-lookbook-track]");
  var cards = Array.prototype.slice.call(section.querySelectorAll(".lookbook-card"));
  var controls = section.querySelector("[data-lookbook-controls]");
  if (!track || !controls || cards.length < 2) return;

  var prev = controls.querySelector("[data-lookbook-prev]");
  var next = controls.querySelector("[data-lookbook-next]");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* -----------------------------------------------------------------------
     1. OK DÜĞMELERİ
     ----------------------------------------------------------------------- */
  var target = null; // sürmekte olan kaydırmanın hedefi; hızlı tıklamalar bunun üstüne eklenir
  var settleTimer = 0;

  // İki kartın başlangıcı arasındaki mesafe = kart genişliği + gap.
  function step() {
    return cards[1].offsetLeft - cards[0].offsetLeft;
  }

  function maxScroll() {
    return track.scrollWidth - track.clientWidth;
  }

  // "disabled" yerine aria-disabled: uca gelince klavye odağı kaybolmaz.
  function updateButtons() {
    var position = target === null ? track.scrollLeft : target;
    prev.setAttribute("aria-disabled", String(position <= 2));
    next.setAttribute("aria-disabled", String(position >= maxScroll() - 2));
  }

  function move(direction) {
    var size = step();
    var from = target === null ? track.scrollLeft : target;
    // Şerit sonda yarım kartta durabilir; yuvarlama kart hizasını korur.
    var index = direction > 0
      ? Math.floor(from / size + 0.02) + 1
      : Math.ceil(from / size - 0.02) - 1;
    var to = Math.max(0, Math.min(index * size, maxScroll()));
    if (Math.abs(to - from) < 2) return;

    target = to;
    track.scrollBy({
      left: to - track.scrollLeft,
      behavior: reducedMotion.matches ? "auto" : "smooth"
    });
    updateButtons();
  }

  // Kaydırma durunca hedef temizlenir, düğmeler gerçek konuma göre güncellenir.
  function settle() {
    target = null;
    updateButtons();
  }

  // scrollend bilmeyen tarayıcılar için: son scroll olayından 160 ms sonra.
  function settleSoon() {
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(settle, 160);
  }

  prev.addEventListener("click", function () { move(-1); });
  next.addEventListener("click", function () { move(1); });
  if ("onscrollend" in window) {
    track.addEventListener("scrollend", settle);
  } else {
    track.addEventListener("scroll", settleSoon, { passive: true });
  }
  window.addEventListener("resize", settleSoon, { passive: true });

  controls.hidden = false; // düğmeler yalnızca JavaScript çalışırken görünür
  updateButtons();

  /* -----------------------------------------------------------------------
     2. KARTLARIN BELİRMESİ
     .is-waiting sınıfını yalnızca bu betik ekler; betik çalışmazsa veya
     hareket azaltma açıksa kartlar baştan görünür kalır.
     ----------------------------------------------------------------------- */
  if (reducedMotion.matches || !("IntersectionObserver" in window)) return;

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove("is-waiting");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.05 });

  cards.forEach(function (card) {
    card.classList.add("is-waiting");
    observer.observe(card);
  });
})();
