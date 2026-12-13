/* =========================================================================
   JustPassionStudio — Ortak JavaScript (script.js)
   -------------------------------------------------------------------------
   Bu dosya her sayfada <script src="js/script.js" defer> ile yüklenir.
   İlke: Site JavaScript olmadan da tamamen kullanılabilir olmalı
   (aşamalı geliştirme). JavaScript yalnızca deneyimi iyileştirir.

   Modüller:
     1. Header kaydırma durumu (.is-scrolled)
     2. Mobil menü (İstem 03)
     3. Hero videosu (İstem 04)

   Sonraki istemlerde yeni modüller aynı kalıpla eklenecek:
     - Her modül kendi init fonksiyonu içinde yaşar.
     - İlgili HTML öğesi sayfada yoksa sessizce çıkar (hata vermez).
     - Dış kütüphane (jQuery, GSAP, Lenis vb.) kullanılmaz.
   ========================================================================= */

(function () {
  "use strict";

  /* -----------------------------------------------------------------------
     1. HEADER KAYDIRMA DURUMU
     Sayfa 24px'ten fazla kaydırılınca header'a .is-scrolled eklenir;
     görünüm (daralma, çizgi, gölge) tamamen style.css'tedir.
     passive: true → tarayıcıya "kaydırmayı engellemeyeceğim" der.
     ----------------------------------------------------------------------- */
  function initHeaderScroll() {
    var header = document.querySelector(".site-header");
    if (!header) return;

    function update() {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    }

    window.addEventListener("scroll", update, { passive: true });
    // Sayfa ortadan açılırsa (yenileme, çapa bağlantısı) durum baştan doğru olsun.
    update();
  }

  /* -----------------------------------------------------------------------
     2. MOBİL MENÜ
     Açılınca: hidden kalkar, .is-open eklenir, aria-expanded="true", arka
     plan kaydırması ve etkileşimi kilitlenir, odak panele taşınır.
     Kapanma yolları: × düğmesi, karartma alanı, Escape, panel bağlantısı
     (ve ekran masaüstü genişliğine büyürse otomatik).
     ----------------------------------------------------------------------- */
  function initMobileNav() {
    var toggle = document.querySelector(".nav-toggle");
    var panel = document.getElementById("mobile-nav-panel");
    var backdrop = document.querySelector(".mobile-nav-backdrop");
    if (!toggle || !panel || !backdrop) return;

    var closeButton = panel.querySelector(".mobile-nav__close");
    var desktop = window.matchMedia("(min-width: 960px)");
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var closeDelay = 200; // style.css'teki geçiş süresiyle aynı
    var closeTimer = 0;
    var isOpen = false;
    var inerted = [];

    function finishClose() {
      panel.hidden = true;
      backdrop.hidden = true;
    }

    // Panel açıkken sayfanın geri kalanı ekran okuyucuya ve klavyeye kapanır.
    function lockBackground() {
      inerted = Array.prototype.filter.call(document.body.children, function (el) {
        return el !== panel && el !== backdrop && el.tagName !== "SCRIPT" && !el.inert;
      });
      inerted.forEach(function (el) { el.inert = true; });
      document.body.classList.add("nav-open");
    }

    function unlockBackground() {
      inerted.forEach(function (el) { el.inert = false; });
      inerted = [];
      document.body.classList.remove("nav-open");
    }

    function open() {
      if (isOpen || desktop.matches) return;
      isOpen = true;
      window.clearTimeout(closeTimer);
      panel.hidden = false;
      backdrop.hidden = false;
      // Tarayıcı başlangıç halini hesaplasın ki geçiş çalışsın.
      void panel.offsetWidth;
      panel.classList.add("is-open");
      backdrop.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      panel.scrollTop = 0;
      lockBackground();
      closeButton.focus();
    }

    function close(instant) {
      if (!isOpen) return;
      isOpen = false;
      panel.classList.remove("is-open");
      backdrop.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      unlockBackground();

      // Masaüstünde düğme gizlidir; odak o zaman marka bağlantısına gider.
      var target = desktop.matches ? document.querySelector(".site-header .brand") : toggle;
      if (target) target.focus({ preventScroll: true });

      if (instant || reducedMotion.matches) {
        finishClose();
      } else {
        closeTimer = window.setTimeout(finishClose, closeDelay);
      }
    }

    // Odak tuzağı: Tab ve Shift+Tab panelin içinde döner.
    function trapFocus(event) {
      var items = panel.querySelectorAll("a[href], button:not([disabled])");
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      var outside = !panel.contains(document.activeElement);

      if (event.shiftKey && (document.activeElement === first || outside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || outside)) {
        event.preventDefault();
        first.focus();
      }
    }

    toggle.addEventListener("click", open);
    closeButton.addEventListener("click", function () { close(); });
    backdrop.addEventListener("click", function () { close(); });

    panel.addEventListener("click", function (event) {
      if (event.target.closest("a[href]")) close(true);
    });

    document.addEventListener("keydown", function (event) {
      if (!isOpen) return;
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "Tab") {
        trapFocus(event);
      }
    });

    desktop.addEventListener("change", function (event) {
      if (event.matches) close(true);
    });
  }

  /* -----------------------------------------------------------------------
     3. HERO VİDEOSU (İstem 04 · V01)
     Video yalnızca ≥768px'te ve "hareketi azalt" kapalıyken oynar; gerçekten
     oynamaya başlayınca .is-playing ile fotoğrafın üstünde belirir.
     Dosya yoksa ya da hata verirse video kalıcı olarak gizlenir; ziyaretçi
     H01/H02 fotoğrafını görür. Mobilde <source> videodan ayrılır, böylece
     dosya hiç indirilmez.
     ----------------------------------------------------------------------- */
  function initHeroVideo() {
    var video = document.querySelector(".hero-video");
    if (!video) return;

    var source = video.querySelector("source");
    var wide = window.matchMedia("(min-width: 768px)");
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var failed = !source;

    // Oynatma kararını autoplay özniteliği değil bu modül verir.
    video.autoplay = false;
    video.removeAttribute("autoplay");

    function allowed() {
      return !failed && wide.matches && !reducedMotion.matches;
    }

    function stop() {
      video.classList.remove("is-playing");
      if (!video.paused) video.pause();
    }

    function fail() {
      failed = true;
      stop();
      video.hidden = true;
    }

    function sync() {
      if (!allowed()) {
        stop();
        // Henüz yüklenmediyse kaynağı ayır: mobilde ve hareket azaltmada indirme olmaz.
        if (source && source.parentNode === video && video.readyState === 0) {
          video.removeChild(source);
          video.load();
        }
        return;
      }

      if (source.parentNode !== video) {
        video.appendChild(source);
        video.load();
      }

      var attempt = video.play();
      if (attempt && typeof attempt.catch === "function") {
        // Tarayıcı oynatmayı reddederse (ör. güç tasarrufu) fotoğraf kalır.
        attempt.catch(stop);
      }
    }

    if (source) source.addEventListener("error", fail);
    video.addEventListener("error", fail);
    video.addEventListener("playing", function () {
      if (allowed()) video.classList.add("is-playing");
      else stop();
    });

    wide.addEventListener("change", sync);
    reducedMotion.addEventListener("change", sync);
    sync();
  }

  /* -----------------------------------------------------------------------
     BAŞLAT
     "defer" sayesinde betik HTML ayrıştırıldıktan sonra çalışır;
     DOMContentLoaded beklemeye gerek yoktur.
     ----------------------------------------------------------------------- */
  initHeaderScroll();
  initMobileNav();
  initHeroVideo();
})();
