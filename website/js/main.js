/* =========================================================================
   JustPassionStudio — Sayfa betiği (main.js · İstem 04-R, 06, 07 ve 08)
   -------------------------------------------------------------------------
   Her sayfada yüklenir; bir modülün öğeleri sayfada yoksa sessizce çıkar.
   A ve C ana sayfa ile Hakkımızda'da, B yalnızca ana sayfada çalışır; D ortak
   footer içindir. Header'ın .is-scrolled durumu, mobil menü
   ve hero videosu script.js'te, askı galerisi rail-gallery.js'tedir.

   A. Şeffaf header (İstem 04-R): mobil tarayıcı çubuğunun rengini header ile
      eşler (hero üstünde espresso, krem zeminde krem).
   B. Lookbook şeridi (İstem 06).
   Şerit JavaScript olmadan da parmakla, tekerlekle ve klavyeyle kayar.
   Betik iki şey ekler:
     1. ‹ ve › düğmeleri: bir kart genişliği + gap kadar pürüzsüz kaydırma
     2. Kartların ekrana girerken hafifçe yukarı kayarak belirmesi
   C. Süreç kartlarının, hikâye bloğunun ve baskı sistemi kartlarının
      kademeli belirmesi (İstem 07, 08).
   D. Footer'daki sayfa içi bağlantılar ve "Yukarı Çık" (İstem 07).
   ========================================================================= */

/* A. ŞEFFAF HEADER — tarayıcı çubuğu rengi (İstem 04-R) */
(function () {
  "use strict";

  var header = document.querySelector(".site-header--overlay");
  var themeColor = document.querySelector('meta[name="theme-color"]');
  if (!header || !themeColor) return;

  var tokens = window.getComputedStyle(document.documentElement);
  var ink = tokens.getPropertyValue("--color-ink").trim();
  var ivory = tokens.getPropertyValue("--color-ivory").trim();

  // .is-scrolled kararını script.js verir; burada yalnızca sonucu okunur.
  function update() {
    var color = header.classList.contains("is-scrolled") ? ivory : ink;
    if (themeColor.content !== color) themeColor.content = color;
  }

  window.addEventListener("scroll", update, { passive: true });
  update();
})();

/* B. LOOKBOOK ŞERİDİ (İstem 06) */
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

/* C. KADEMELİ BELİRME (İstem 07, 08)
   Ana sayfadaki süreç kartları ve [data-reveal] taşıyan her blok (Hakkımızda).
   Lookbook'taki kalıbın aynısı: .is-waiting sınıfını yalnızca bu betik ekler;
   betik çalışmazsa veya hareket azaltma açıksa kartlar baştan görünür kalır. */
(function () {
  "use strict";

  var steps = Array.prototype.slice.call(
    document.querySelectorAll("[data-process] .process-step, [data-reveal]")
  );
  if (!steps.length) return;

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reducedMotion.matches || !("IntersectionObserver" in window)) return;

  var STAGGER = 130; // ms · aynı anda ekrana giren bloklar arasındaki gecikme

  var observer = new IntersectionObserver(function (entries) {
    // Sıra yalnızca birlikte giren kartlarda sayılır; mobilde tek tek girenler beklemez.
    entries.filter(function (entry) {
      return entry.isIntersecting;
    }).forEach(function (entry, order) {
      entry.target.style.setProperty("--process-delay", order * STAGGER + "ms");
      entry.target.classList.remove("is-waiting");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  steps.forEach(function (step) {
    step.classList.add("is-waiting");
    observer.observe(step);
  });
})();

/* D. FOOTER BAĞLANTILARI (İstem 07)
   Sayfa içi "#" bağlantıları ve "Yukarı Çık" yumuşak kayar. JavaScript yoksa
   tarayıcının kendi çapa davranışı çalışır. */
(function () {
  "use strict";

  var footer = document.querySelector(".site-footer--full");
  if (!footer) return;

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Klavye ve ekran okuyucu, kaydırılan yerden devam etsin.
  function moveFocus(element) {
    if (!element) return;
    if (element.tabIndex < 0) element.setAttribute("tabindex", "-1");
    element.focus({ preventScroll: true });
  }

  footer.addEventListener("click", function (event) {
    var link = event.target.closest('a[href^="#"]');
    if (!link) return;
    // Ctrl/Cmd/Shift ile yeni sekmede açma tarayıcıya bırakılır.
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    // Adresi henüz olmayan yer tutucu: sayfa beklenmedik biçimde başa atlamasın.
    if (link.hasAttribute("data-placeholder")) {
      event.preventDefault();
      return;
    }

    var behavior = reducedMotion.matches ? "auto" : "smooth";
    var id = link.getAttribute("href").slice(1);

    if (id === "top") {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: behavior });
      moveFocus(document.querySelector(".site-header .brand"));
      return;
    }

    var target = document.getElementById(id);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: behavior, block: "start" });
    window.history.pushState(null, "", "#" + id);

    // Bölümün tamamı yerine başlığı odaklanır.
    var headingId = target.getAttribute("aria-labelledby");
    moveFocus(headingId ? document.getElementById(headingId) : target);
  });
})();
