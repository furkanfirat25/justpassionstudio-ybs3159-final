/* =========================================================================
   JustPassionStudio — Ortak JavaScript (script.js)
   -------------------------------------------------------------------------
   Bu dosya her sayfada <script src="js/script.js" defer> ile yüklenir.
   İlke: Site JavaScript olmadan da tamamen kullanılabilir olmalı
   (aşamalı geliştirme). JavaScript yalnızca deneyimi iyileştirir.

   Şu an yalnızca bir modül var:
     1. Header kaydırma durumu (.is-scrolled)
   Mobil menü (hamburger + çekmece) İstem 03'te eklenecek.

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
     BAŞLAT
     "defer" sayesinde betik HTML ayrıştırıldıktan sonra çalışır;
     DOMContentLoaded beklemeye gerek yoktur.
     ----------------------------------------------------------------------- */
  initHeaderScroll();
})();
