/* =========================================================================
   JustPassionStudio — Ürünler sayfası (products.js · İstem 09)
   -------------------------------------------------------------------------
   urunler.html'de yüklenir; teklif.html yalnızca ürün verisini okur. Dış kütüphane yok.
     1. Kalıp verisi ve kartlar — ürün bilgisinin TEK kaynağı PRODUCTS dizisidir
     2. Kategori filtresi
     3. Sağdan kayan kalıp detay çekmecesi
     4. Sekmeli ölçü rehberi
   Görünüm style.css §8h'dedir.
   ========================================================================= */
(function () {
  "use strict";

  /* -----------------------------------------------------------------------
     1. VERİ VE KARTLAR
     image: assets/images/rail/ içindeki ürün fotoğrafı · color: fotoğraftaki
     renk, çekmecede baştan seçili gelir · minSize: kalıbın en küçük bedeni.
     ----------------------------------------------------------------------- */
  var SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];
  var DEFAULT_SIZE = "M";

  // Beş temel renk; tasarla.js ve sunucu/just-ai.mjs ile aynıdır.
  var COLORS = [
    { id: "beyaz", name: "Beyaz", hex: "#FAF9F6" },
    { id: "kemik-krem", name: "Kemik Krem", hex: "#F4ECDF" },
    { id: "espresso-kahve", name: "Espresso Kahve", hex: "#3B2618" },
    { id: "antrasit", name: "Antrasit", hex: "#2F3134" },
    { id: "siyah", name: "Siyah", hex: "#17181A" }
  ];

  var PRODUCTS = [
    {
      id: "regular-tisort",
      category: "tisort",
      name: "Regular Tişört",
      summary: "%100 Penye Pamuk · Klasik Kesim",
      price: "520 ₺'den başlayan",
      print: "DTG · DTF · Nakış uyumlu",
      minSize: "XS",
      color: "kemik-krem",
      image: "assets/images/rail/regular-tisort-on.webp",
      alt: "Krem regular tişört, önden görünüm; sol göğüste küçük nakış amblem",
      text: "Omuz çizgisine tam oturur, gövdede ne dar ne bol durur. Sık örgülü yaka ribanası esnemeden toparlanır, kumaşı düzenli yıkamada formunu korur."
    },
    {
      id: "oversize-tisort",
      category: "tisort",
      name: "Oversize Tişört",
      summary: "%100 Pamuk · Rahat Geniş Kesim",
      price: "590 ₺'den başlayan",
      print: "DTG · DTF · Nakış uyumlu",
      minSize: "XS",
      color: "antrasit",
      image: "assets/images/rail/oversize-tisort-on.webp",
      alt: "Koyu renk oversize tişört, önden görünüm; düşük omuz ve geniş kol",
      text: "Düşük omzu ve geniş gövdesiyle rahat, dökümlü bir duruş verir. Yaka ribanası yerinde kalır, kumaşı yıkandıkça kesimini kaybetmez."
    },
    {
      id: "polo-yaka",
      category: "tisort",
      name: "Polo Yaka",
      summary: "Pike Pamuk · Klasik Yaka",
      price: "690 ₺'den başlayan",
      print: "En ideal: Özel Nakış · DTF",
      minSize: "S",
      color: "kemik-krem",
      image: "assets/images/rail/polo-yaka-on.webp",
      alt: "Krem polo yaka tişört, önden görünüm; düğmeli yaka ve pike doku",
      text: "Pike dokusu gövdede düzgün durur, düğmeli yakası gün boyu şeklini korur. Kol ribanaları esnemeden toparlanır ve düzenli yıkamaya dayanır."
    },
    {
      id: "bisiklet-yaka-sweatshirt",
      category: "sweatshirt",
      name: "Bisiklet Yaka Sweatshirt",
      summary: "3 İplik Şardonlu · Tok Doku",
      price: "980 ₺'den başlayan",
      print: "DTG · DTF · Nakış uyumlu",
      minSize: "XS",
      color: "espresso-kahve",
      image: "assets/images/rail/sweatshirt-on.webp",
      alt: "Espresso kahve bisiklet yaka sweatshirt, önden görünüm",
      text: "Dengeli kesimiyle tek başına da katmanlı da rahat giyilir. Yaka, manşet ve etek ribanaları sık örülüdür; yıkama sonrası gevşemeden toparlanır."
    },
    {
      id: "kapusonlu-hoodie",
      category: "sweatshirt",
      name: "Kapüşonlu Hoodie",
      summary: "Çift Kat Kapüşon · Tok Doku",
      price: "1.190 ₺'den başlayan",
      print: "DTG · DTF · Nakış uyumlu",
      minSize: "XS",
      color: "kemik-krem",
      image: "assets/images/rail/hoodie-on.webp",
      alt: "Açık renk kapüşonlu hoodie, önden görünüm; göğüste çizgisel baskı ve kanguru cep",
      text: "Çift kat kapüşonu dik durur, kanguru cebi gövdeye düz oturur. Manşet ve etek ribanaları formunu korur, tok dokusu düzenli yıkamaya dayanır."
    },
    {
      id: "fermuarli-hoodie",
      category: "sweatshirt",
      name: "Fermuarlı Hoodie",
      summary: "Metal Fermuar · 3 İplik",
      price: "1.290 ₺'den başlayan",
      print: "En ideal: Özel Nakış · DTF",
      minSize: "S",
      color: "antrasit",
      image: "assets/images/rail/fermuarli-hoodie-on.webp",
      alt: "Antrasit fermuarlı hoodie, önden görünüm; boydan metal fermuar ve iki yan cep",
      text: "Boydan metal fermuarıyla kolay giyilir, gövdesi üst üste giyimde rahat durur. Ribanalı manşet ve eteği düzenli yıkamada esnemeden toparlanır."
    }
  ];

  window.UrunVerisi = { PRODUCTS: PRODUCTS, COLORS: COLORS, SIZES: SIZES }; // teklif.js buradan okur

  var grid = document.querySelector("[data-product-grid]");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Küçük yardımcı: metinler innerHTML yerine textContent ile yazılır.
  function element(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function createCard(product, index) {
    var item = element("li", "product-item");
    item.setAttribute("data-category", product.category);

    var card = element("article", "product-card");

    var media = element("div", "product-card__media");
    var image = element("img");
    // İlk satır açılışta görünür; diğerleri yaklaşınca yüklenir.
    if (index > 1) image.loading = "lazy";
    image.decoding = "async";
    image.width = 1040;
    image.height = 1560;
    image.alt = product.alt;
    image.src = product.image;
    media.appendChild(image);

    var body = element("div", "product-card__body");
    body.appendChild(element("h3", "product-card__name", product.name));
    body.appendChild(element("p", "product-card__summary", product.summary));
    body.appendChild(element("p", "product-card__price", product.price));

    var foot = element("div", "product-card__foot");
    foot.appendChild(element("p", "product-card__print", product.print));

    // Düğmenin ::after katmanı bütün kartı kaplar: kartın her yeri tıklanır,
    // klavyede ise kart başına tek durak kalır.
    var button = element("button", "product-card__btn", "İncele ");
    button.type = "button";
    button.setAttribute("aria-haspopup", "dialog");
    button.appendChild(element("span", "sr-only", product.name));
    var arrow = element("span", "product-card__arrow", "→");
    arrow.setAttribute("aria-hidden", "true");
    button.appendChild(arrow);
    button.addEventListener("click", function () { openDrawer(product, button); });
    foot.appendChild(button);

    card.appendChild(media);
    card.appendChild(body);
    card.appendChild(foot);
    item.appendChild(card);
    return item;
  }

  /* -----------------------------------------------------------------------
     2. KATEGORİ FİLTRESİ
     ----------------------------------------------------------------------- */
  function initCatalog() {
    var filters = document.querySelector("[data-product-filters]");
    var status = document.querySelector("[data-product-status]");
    if (!grid) return;

    var items = PRODUCTS.map(createCard);
    items.forEach(function (item) { grid.appendChild(item); });
    if (!filters) return;

    var buttons = Array.prototype.slice.call(filters.querySelectorAll("[data-filter]"));

    filters.addEventListener("click", function (event) {
      var button = event.target.closest("[data-filter]");
      if (!button || button.getAttribute("aria-pressed") === "true") return;

      var filter = button.getAttribute("data-filter");
      var count = 0;

      buttons.forEach(function (other) {
        other.setAttribute("aria-pressed", String(other === button));
      });
      items.forEach(function (item) {
        var visible = filter === "tumu" || item.getAttribute("data-category") === filter;
        item.hidden = !visible;
        if (visible) count += 1;
      });
      status.textContent = button.textContent + ": " + count + " kalıp gösteriliyor.";
    });

    filters.hidden = false; // düğmeler yalnızca JavaScript çalışırken görünür
  }

  /* -----------------------------------------------------------------------
     3. DETAY ÇEKMECESİ
     Açılınca arka plan inert olur ve kaymaz, odak çekmeceye geçer.
     Kapanma yolları: × düğmesi, karartma alanı, Escape. Odak, çekmeceyi
     açan karttaki düğmeye döner.
     ----------------------------------------------------------------------- */
  var drawer = document.querySelector("[data-drawer]");
  var backdrop = document.querySelector("[data-drawer-backdrop]");
  var CLOSE_DELAY = 320; // style.css'teki --drawer-duration ile aynı
  var closeTimer = 0;
  var opener = null;
  var inerted = [];
  var selection = null;

  function part(name) {
    return drawer.querySelector("[data-drawer-" + name + "]");
  }

  // Seçim değişince görünen adları ve teklif bağlantısını birlikte günceller.
  function updateSelection() {
    part("color-name").textContent = selection.color.name;
    part("size-name").textContent = selection.size;
    part("cta").href = "teklif.html?" + new URLSearchParams({
      kalip: selection.product.id,
      renk: selection.color.id,
      beden: selection.size
    }).toString();
  }

  // Renk ve beden gerçek radyo düğmesidir: ok tuşları tarayıcıdan gelir.
  function createOption(group, value, checked, onSelect) {
    var label = element("label", "drawer-option drawer-option--" + group);
    var input = element("input", "drawer-option__input");
    input.type = "radio";
    input.name = "kalip-" + group;
    input.value = value;
    input.checked = checked;
    input.addEventListener("change", function () {
      onSelect();
      updateSelection();
    });
    label.appendChild(input);
    return label;
  }

  function fillDrawer(product) {
    var firstSize = SIZES.indexOf(product.minSize);
    selection = {
      product: product,
      color: COLORS.filter(function (color) { return color.id === product.color; })[0],
      size: DEFAULT_SIZE
    };

    part("title").textContent = product.name;
    part("summary").textContent = product.summary;
    part("photo").src = product.image;
    part("photo").alt = product.alt;
    part("text").textContent = product.text;
    part("print").textContent = product.print;
    part("price").textContent = product.price;

    part("colors").replaceChildren.apply(part("colors"), COLORS.map(function (color) {
      var option = createOption("renk", color.id, color === selection.color, function () {
        selection.color = color;
      });
      option.title = color.name;
      var swatch = element("span", "drawer-option__swatch");
      swatch.style.setProperty("--swatch", color.hex);
      option.appendChild(swatch);
      option.appendChild(element("span", "sr-only", color.name));
      return option;
    }));

    part("sizes").replaceChildren.apply(part("sizes"), SIZES.map(function (size, index) {
      var option = createOption("beden", size, size === selection.size, function () {
        selection.size = size;
      });
      // Kalıbın üretilmediği beden görünür ama seçilemez.
      option.firstChild.disabled = index < firstSize;
      option.appendChild(element("span", "drawer-option__pill", size));
      return option;
    }));

    updateSelection();
    part("body").scrollTop = 0;
  }

  function openDrawer(product, button) {
    if (!drawer || !backdrop || opener) return;
    opener = button;
    window.clearTimeout(closeTimer);
    fillDrawer(product);

    drawer.hidden = false;
    backdrop.hidden = false;
    void drawer.offsetWidth; // başlangıç hâli hesaplansın ki geçiş çalışsın
    drawer.classList.add("is-open");
    backdrop.classList.add("is-open");

    // Kaydırma çubuğu kaybolunca sayfa yana kaymasın diye genişliği geri verilir.
    var scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.setProperty("--scrollbar-gap", scrollbar + "px");
    document.body.classList.add("drawer-open");

    inerted = Array.prototype.filter.call(document.body.children, function (node) {
      return node !== drawer && node !== backdrop && node.tagName !== "SCRIPT" && !node.inert;
    });
    inerted.forEach(function (node) { node.inert = true; });

    part("close").focus({ preventScroll: true });
  }

  function finishClose() {
    drawer.hidden = true;
    backdrop.hidden = true;
  }

  function closeDrawer() {
    if (!opener) return;
    drawer.classList.remove("is-open");
    backdrop.classList.remove("is-open");
    document.body.classList.remove("drawer-open");
    document.body.style.removeProperty("--scrollbar-gap");
    inerted.forEach(function (node) { node.inert = false; });
    inerted = [];

    opener.focus({ preventScroll: true });
    opener = null;

    if (reducedMotion.matches) finishClose();
    else closeTimer = window.setTimeout(finishClose, CLOSE_DELAY);
  }

  // Tab ve Shift+Tab çekmecenin içinde döner. Radyo grubunda tek durak seçili olandır.
  function trapFocus(event) {
    var stops = drawer.querySelectorAll("a[href], button, input:checked");
    var first = stops[0];
    var last = stops[stops.length - 1];
    var active = document.activeElement;
    var outside = !drawer.contains(active);

    if (event.shiftKey && (active === first || active === drawer || outside)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || outside)) {
      event.preventDefault();
      first.focus();
    }
  }

  function initDrawer() {
    if (!drawer || !backdrop) return;
    part("close").addEventListener("click", closeDrawer);
    backdrop.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", function (event) {
      if (!opener) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
      } else if (event.key === "Tab") {
        trapFocus(event);
      }
    });
  }

  /* -----------------------------------------------------------------------
     4. ÖLÇÜ REHBERİ SEKMELERİ
     İki tablo da HTML'dedir. Sekme rolleri yalnızca burada, sekmeler gerçekten
     çalışırken eklenir. Ok, Home ve End tuşları sekmeler arasında gezdirir.
     ----------------------------------------------------------------------- */
  function initSizeGuide() {
    var section = document.querySelector("[data-size-guide]");
    var list = section && section.querySelector("[data-size-tabs]");
    if (!list) return;

    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (tab) {
      var panel = document.getElementById(tab.getAttribute("aria-controls"));
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      return panel;
    });

    function select(index, moveFocus) {
      tabs.forEach(function (tab, i) {
        var active = i === index;
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
        panels[i].hidden = !active;
      });
      if (moveFocus) tabs[index].focus();
    }

    list.addEventListener("click", function (event) {
      var tab = event.target.closest('[role="tab"]');
      if (tab) select(tabs.indexOf(tab));
    });

    list.addEventListener("keydown", function (event) {
      var current = tabs.indexOf(document.activeElement);
      var next = {
        ArrowRight: (current + 1) % tabs.length,
        ArrowLeft: (current - 1 + tabs.length) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      }[event.key];
      if (current < 0 || next === undefined) return;
      event.preventDefault();
      select(next, true);
    });

    list.hidden = false;
    section.classList.add("has-tabs");
    select(0);
  }

  initCatalog();
  initDrawer();
  initSizeGuide();
})();
