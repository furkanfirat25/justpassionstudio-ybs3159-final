/* =========================================================================
   JustPassionStudio — Kıyafet Askısı Galerisi (rail-gallery.js · İstem 05)
   -------------------------------------------------------------------------
   docs/ref-clothing-rail.tsx bileşeninin saf JavaScript tercümesidir.
   - Veri kaynağı: index.html içindeki [data-rail-list] listesi (JS yoksa o
     liste görünür).
   - Masaüstü: fareyle ray boyunca gezince yay fiziğiyle sallanma ve öne
     dönme; bir askı sürüklenince komşularını iter.
   - Dar ekran: kaydırılabilir carousel + alt noktalar.
   - Tıklayınca erişilebilir detay penceresi (document.body altına eklenir):
     Ön / Arka 3D çevirme (buton ve sürükleme), ESC / Kapat / perde ile
     kapanma, odak tuzağı ve kapanınca odağın askıya dönmesi.
   - prefers-reduced-motion: reduce → tüm sallanma, yay ve 3D geçişler kapalı.
   Bağımlılık yoktur; bu dosya script.js'e dokunmaz.
   ========================================================================= */
(function () {
  "use strict";

  var root = document.querySelector("[data-rail]");
  if (!root) return;

  var list = root.querySelector("[data-rail-list]");
  var stage = root.querySelector("[data-rail-stage]");
  var dotsBox = root.querySelector("[data-rail-dots]");
  var caption = root.querySelector("[data-rail-caption]");
  if (!list || !stage || !dotsBox || !caption) return;

  var LABELS = { front: "Ön", back: "Arka", close: "Kapat", show: "Göster" };
  var NOTE = "Temel renk seçenekleriyle (beyaz, kemik krem, espresso kahve, antrasit, siyah) üretilebilir.";

  /* ---- Geometri sabitleri (görseller 1040 × 1560 WebP → 2:3) ---- */
  var VB_W = 200;
  var VB_H = 300;
  var ASPECT = VB_W / VB_H;
  var HOOK_TOP = 14;          /* askı kancasının tepe noktası (viewBox birimi) */
  var RAIL_R = 4.6;
  var REST = -34;             /* rayda dinlenirken yan açı (derece) */
  var PERSPECTIVE = 1100;
  var GAP = 0.035;
  var MAX_H = 420;
  var MIN_WIDE_H = 200;       /* bunun altına düşerse carousel moduna geçilir */
  var CAROUSEL_H = 360;
  var SIDE_W = 0.7;           /* yan dururken kapladığı genişlik oranı */
  var ONDE = 3;               /* kimse seçmemişken öne dönük duran kalıp */
  var BOTTOM = 0.88;          /* görsellerin alt %12'si boş (şeffaf) */
  var SVG_NS = "http://www.w3.org/2000/svg";
  var UID = "rail" + Math.random().toString(36).slice(2, 7);

  /* ---- Veri: HTML listesinden okunur ---- */
  var items = Array.prototype.map.call(list.querySelectorAll(".rail-item"), function (li, i) {
    var name = li.querySelector(".rail-item__name");
    var desc = li.querySelector(".rail-item__desc");
    return {
      id: "kalip-" + (i + 1),
      name: name ? name.textContent.trim() : "",
      description: desc ? desc.textContent.trim() : "",
      details: Array.prototype.map.call(li.querySelectorAll(".rail-item__details li"), function (d) { return d.textContent.trim(); }),
      tag: li.getAttribute("data-tag") || "",
      urun: li.getAttribute("data-urun") || "",
      image: li.getAttribute("data-front"),
      backImage: li.getAttribute("data-back") || li.getAttribute("data-front")
    };
  });
  var count = items.length;
  if (!count) return;

  /* ---- Yardımcılar ---- */
  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function lambert(angle) {
    var r = (angle * Math.PI) / 180;
    var diffuse = Math.max(0, Math.sin(r) * 0.42 + Math.cos(r) * 0.91);
    return 0.66 + 0.34 * diffuse;
  }

  function footprint(h, angle) {
    var e = clamp(1 - angle / REST, 0, 1);
    var ease = e * e * (3 - 2 * e);
    return h * ASPECT * (SIDE_W + (0.94 - SIDE_W) * ease);
  }

  function el(tag, className, attrs) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (attrs) Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    return node;
  }

  function svgEl(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    return node;
  }

  var reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduced = reducedQuery.matches;

  /* ---- SVG tanımları: ahşap askı ve krom kanca degradeleri ----
     Renkler style.css'teki .rail-stop--* sınıflarıyla tokens.css'ten gelir. */
  function stop(offset, cls) { return svgEl("stop", { offset: offset, "class": cls }); }

  function buildDefs() {
    var svg = svgEl("svg", { "class": "rail-defs", "aria-hidden": "true", focusable: "false", width: "0", height: "0" });
    var defs = svgEl("defs");
    var wood = svgEl("linearGradient", { id: UID + "-wood", x1: "0", x2: "0", y1: "0", y2: "1" });
    wood.append(stop("0", "rail-stop--wood-light"), stop("0.45", "rail-stop--wood"), stop("1", "rail-stop--wood-dark"));
    var grain = svgEl("linearGradient", { id: UID + "-grain", gradientUnits: "userSpaceOnUse", spreadMethod: "repeat", x1: "0", x2: "11", y1: "0", y2: "0.6" });
    grain.append(stop("0", "rail-stop--grain-0"), stop("0.45", "rail-stop--grain-1"), stop("0.6", "rail-stop--grain-2"), stop("1", "rail-stop--grain-0"));
    var chrome = svgEl("linearGradient", { id: UID + "-chrome", gradientUnits: "userSpaceOnUse", x1: "98.5", x2: "101.7", y1: "0", y2: "0" });
    chrome.append(stop("0", "rail-stop--metal-light"), stop("0.35", "rail-stop--metal-hi"), stop("0.78", "rail-stop--metal-dark"), stop("1", "rail-stop--metal"));
    defs.append(wood, grain, chrome);
    svg.appendChild(defs);
    return svg;
  }

  /* Ortak ahşap askı + krom kanca (referanstaki hanger="wood").
     Fotoğrafın ARKASINDA çizilir: gövde kumaşın içinde kalır, kanca yakadan çıkar. */
  var HOOK = "M100,36 L100,-0.4 C100,-3.4 102.2,-4.2 103.9,-2.8 C104.9,-2 105.4,-1.2 105.6,-0.2";
  var HOOK_HI = "M99.5,30 L99.5,-0.2 C99.5,-2.4 101,-3.2 102.4,-2.6";
  var BAR = "M38,57 Q70,38 100,36 Q130,38 162,57";
  var BAR_HI = "M40,54.5 Q71,35.5 100,33.5 Q129,35.5 160,54.5";

  function buildHanger() {
    var svg = svgEl("svg", { "class": "rail-hanger", viewBox: "0 0 " + VB_W + " " + VB_H, preserveAspectRatio: "xMidYMin meet", "aria-hidden": "true", focusable: "false" });
    var g = svgEl("g", { transform: "translate(0 18)" });
    var common = { fill: "none", "stroke-linecap": "round" };
    function path(d, attrs) { var p = svgEl("path", Object.assign({ d: d }, common, attrs)); g.appendChild(p); return p; }
    path(BAR, { "class": "rail-hanger__shadow", "stroke-width": "9.5", transform: "translate(0.6 1.6)" });
    path(BAR, { stroke: "url(#" + UID + "-wood)", "stroke-width": "8.5" });
    path(BAR, { stroke: "url(#" + UID + "-grain)", "stroke-width": "8.5" });
    path(BAR_HI, { "class": "rail-hanger__hi", "stroke-width": "1.1" });
    path(HOOK, { "class": "rail-hanger__shadow", "stroke-width": "3.4", transform: "translate(0.9 1.1)" });
    path(HOOK, { stroke: "url(#" + UID + "-chrome)", "stroke-width": "2.6" });
    path(HOOK_HI, { "class": "rail-hanger__hook-hi", "stroke-width": "0.6" });
    g.appendChild(svgEl("ellipse", { "class": "rail-hanger__hook-tip", cx: "105.9", cy: "0.6", rx: "1.9", ry: "0.9" }));
    g.appendChild(svgEl("rect", { x: "96", y: "27", width: "8", height: "9", rx: "2", fill: "url(#" + UID + "-chrome)" }));
    g.appendChild(svgEl("rect", { "class": "rail-hanger__hook-shine", x: "97.2", y: "28.2", width: "2", height: "6.6", rx: "1" }));
    svg.appendChild(g);
    return svg;
  }

  function buildPhoto(src, alt, lazy) {
    var img = el("img", "rail-photo", { src: src, alt: alt, draggable: "false", decoding: "async", width: "1040", height: "1560" });
    if (lazy) img.setAttribute("loading", "lazy");
    return img;
  }

  /* ---- DOM kurulumu ---- */
  stage.hidden = false;
  stage.setAttribute("role", "group");
  stage.setAttribute("aria-label", "Kıyafet askısı: " + items.map(function (it) { return it.name; }).join(", "));
  stage.setAttribute("aria-roledescription", "kıyafet askısı");
  stage.setAttribute("aria-description", "Sağ ve sol ok tuşlarıyla kalıplar arasında gez, Enter ile yakından gör.");
  stage.appendChild(buildDefs());

  var bar = el("div", "rail-bar", { "aria-hidden": "true" });
  var barShadow = el("div", "rail-bar__shadow");
  var tube = el("div", "rail-bar__tube");
  bar.append(barShadow, tube, el("div", "rail-bar__mount rail-bar__mount--start"), el("div", "rail-bar__mount rail-bar__mount--end"));
  stage.appendChild(bar);

  var slots = [], swings = [], turns = [], drapes = [], tags = [];

  items.forEach(function (item, i) {
    var slot = el("button", "rail-slot", { type: "button", "data-garment": String(i), "aria-label": item.name, "aria-describedby": "rail-caption", "aria-pressed": "false", tabindex: i === 0 ? "0" : "-1" });
    var swing = el("span", "rail-swing");

    var turn = el("span", "rail-turn");
    var face = el("span", "rail-face");
    var drape = el("span", "rail-drape");
    /* Gölge ve yan açı koyulaşması aynı <img> üzerinde CSS filter ile yapılır:
       büyük görsel ikinci kez (mask-image olarak) indirilmez. */
    drape.appendChild(buildPhoto(item.image, "", true));
    face.append(buildHanger(), drape);
    turn.appendChild(face);

    swing.appendChild(turn);

    if (item.tag) {
      var tag = el("span", "rail-tag", { "aria-hidden": "true" });
      var label = el("span", "rail-tag__label");
      label.textContent = item.tag;
      tag.append(el("span", "rail-tag__string"), label);
      swing.appendChild(tag);
      tags[i] = tag;
    }

    slot.appendChild(swing);
    stage.appendChild(slot);
    slots[i] = slot; swings[i] = swing; turns[i] = turn; drapes[i] = drape;
  });

  var dots = items.map(function (item, i) {
    var dot = el("button", "rail-dot", { type: "button", "aria-label": LABELS.show + ": " + item.name, "aria-current": "false" });
    dot.addEventListener("click", function () { choose(i); });
    dotsBox.appendChild(dot);
    return dot;
  });
  dotsBox.setAttribute("role", "group");
  dotsBox.setAttribute("aria-label", LABELS.show);

  /* ---- Durum ---- */
  var size = { width: 0, h: 300, carousel: false };
  var active = null;
  var focusIndex = 0;
  var carouselIndex = 0;
  var openIndex = null;
  var pendingOpen = -1;
  var sim = { x: [], vx: [], tx: [], turn: [], vturn: [], tturn: [], swing: [], vswing: [], tag: [], vtag: [], drag: -1, grab: 0, free: 0, last: 0, raf: 0 };
  var pointer = { id: -1, index: -1, x: 0, y: 0, moved: false, kind: "", swipe: 0, lastX: 0, lastT: 0, v: 0 };
  for (var k = 0; k < count; k++) {
    sim.x[k] = 0; sim.vx[k] = 0; sim.tx[k] = 0; sim.turn[k] = REST; sim.vturn[k] = 0; sim.tturn[k] = REST;
    sim.swing[k] = 0; sim.vswing[k] = 0; sim.tag[k] = 0; sim.vtag[k] = 0;
  }
  var placed = false;

  /* ---- Yerleşim ---- */
  function targets(h, width, carousel, front) {
    var feet = items.map(function (_, i) { return footprint(h, i === front ? 0 : REST) + h * GAP; });
    var xs, i;
    if (carousel) {
      var centre = front === null ? 0 : front;
      xs = feet.map(function () { return 0; });
      xs[centre] = width / 2;
      for (i = centre + 1; i < count; i++) xs[i] = xs[i - 1] + (feet[i - 1] + feet[i]) / 2;
      for (i = centre - 1; i >= 0; i--) xs[i] = xs[i + 1] - (feet[i + 1] + feet[i]) / 2;
      return xs;
    }
    var total = feet.reduce(function (s, f) { return s + f; }, 0);
    var cursor = (width - total) / 2;
    return feet.map(function (f) { var x = cursor + f / 2; cursor += f; return x; });
  }

  function frontIndex() {
    if (active !== null) return active;
    return size.carousel ? carouselIndex : Math.min(ONDE, count - 1);
  }

  function layout() {
    var h = size.h;
    var w = h * ASPECT;
    var railY = Math.round(h * 0.07) + 10;
    var railR = Math.max(3, Math.round((RAIL_R / VB_H) * h * 10) / 10);
    stage.style.height = Math.round(railY + h * BOTTOM + h * 0.05 + 12) + "px";
    bar.style.top = (railY - railR) + "px";
    bar.style.height = (railR * 2) + "px";
    barShadow.style.top = (railR * 2 + 1) + "px";
    for (var i = 0; i < count; i++) {
      var slot = slots[i];
      slot.style.top = (railY - (HOOK_TOP / VB_H) * h) + "px";
      slot.style.width = w + "px";
      slot.style.height = h + "px";
      swings[i].style.transformOrigin = "50% " + ((HOOK_TOP / VB_H) * 100) + "%";
      if (tags[i]) tags[i].style.top = ((50 / VB_H) * h) + "px";
    }
  }

  function retarget() {
    if (!size.width) return;
    var front = frontIndex();
    var xs = targets(size.h, size.width, size.carousel, front);
    for (var i = 0; i < count; i++) {
      sim.tx[i] = xs[i] + (size.carousel ? pointer.swipe : 0);
      sim.tturn[i] = i === front ? 0 : REST;
      if (!placed || reduced) {
        sim.x[i] = sim.tx[i]; sim.vx[i] = 0;
        sim.turn[i] = sim.tturn[i]; sim.vturn[i] = 0;
        sim.tag[i] = 0; sim.vtag[i] = 0;
      }
    }
    if (!placed) { placed = true; for (var j = 0; j < count; j++) paint(j); }
    kick();
  }

  function measure() {
    var width = stage.clientWidth;
    var restK = footprint(1, REST) + GAP;
    var activeK = footprint(1, 0) + GAP;
    var fit = (width - 24) / (count * restK + (activeK - restK));
    var carousel = fit < MIN_WIDE_H;
    var h = Math.round(carousel ? Math.min(CAROUSEL_H, Math.max(220, width * 0.86)) : Math.min(MAX_H, fit));
    if (Math.abs(size.width - width) < 0.5 && size.carousel === carousel && Math.abs(size.h - h) < 0.5) return;
    var modeChanged = size.carousel !== carousel;
    size = { width: width, h: h, carousel: carousel };
    root.setAttribute("data-mode", carousel ? "carousel" : "rail");
    dotsBox.hidden = !carousel || count < 2;
    layout();
    if (modeChanged && !carousel && active !== null && pointer.id < 0) setActive(null);
    retarget();
    updateDots();
    updateCaption();
  }

  /* ---- Boyama: her kare yalnızca transform / opacity yazılır ---- */
  function paint(i) {
    var h = size.h;
    var w = h * ASPECT;
    var angle = sim.turn[i];
    slots[i].style.transform = "translate3d(" + (sim.x[i] - w / 2).toFixed(2) + "px,0,0)";
    swings[i].style.transform = "rotate(" + sim.swing[i].toFixed(3) + "deg)";
    turns[i].style.transform = "perspective(" + PERSPECTIVE + "px) rotateY(" + angle.toFixed(2) + "deg)";
    var lag = clamp(-sim.vswing[i] * 0.018, -5, 5);
    drapes[i].style.setProperty("--drape", lag.toFixed(3) + "deg");
    drapes[i].style.setProperty("--lit", lambert(angle).toFixed(3));
    if (tags[i]) tags[i].style.transform = "rotate(" + (-12 + sim.tag[i]).toFixed(2) + "deg)";
  }

  /* ---- Yay fiziği: konum, dönme, sallanma ve etiket ayrı yaylarla ---- */
  function step(now) {
    var s = sim;
    var dt = s.last ? Math.min(0.034, (now - s.last) / 1000) : 1 / 60;
    s.last = now;
    var h = size.h, width = size.width, carousel = size.carousel;
    var busy = false;
    var sub = 2, sdt = dt / sub, i;
    for (var kk = 0; kk < sub; kk++) {
      for (i = 0; i < count; i++) {
        var before = s.vx[i];
        if (i !== s.drag) {
          var restoring = now > s.free;
          var stiff = restoring ? 130 : 0;
          var damp = restoring ? 2 * Math.sqrt(130) * 0.86 : 3.2;
          var ax = -stiff * (s.x[i] - s.tx[i]) - damp * before;
          s.vx[i] = before + ax * sdt;
          s.x[i] += s.vx[i] * sdt;
        }
        var accel = (s.vx[i] - before) / sdt;
        var ta = -150 * (s.turn[i] - s.tturn[i]) - 2 * Math.sqrt(150) * 0.78 * s.vturn[i];
        s.vturn[i] += ta * sdt;
        s.turn[i] += s.vturn[i] * sdt;
        var sa = -24 * s.swing[i] - 2.1 * s.vswing[i] - clamp(accel, -6000, 6000) * 0.0045;
        s.vswing[i] += sa * sdt;
        s.swing[i] = clamp(s.swing[i] + s.vswing[i] * sdt, -12, 12);
        var tagA = -46 * (s.tag[i] - s.swing[i] * 0.6) - 3.4 * s.vtag[i] - s.vswing[i] * 0.9;
        s.vtag[i] += tagA * sdt;
        s.tag[i] = clamp(s.tag[i] + s.vtag[i] * sdt, -30, 30);
      }
      /* Çarpışma: sürüklenen askı komşularını iter. */
      for (var pass = 0; pass < 2; pass++) {
        for (i = 0; i < count - 1; i++) {
          var a = s.x[i], b = s.x[i + 1];
          var minGap = (footprint(h, s.turn[i]) + footprint(h, s.turn[i + 1])) / 2 + h * 0.012;
          var overlap = minGap - (b - a);
          if (overlap <= 0) continue;
          if (i === s.drag) s.x[i + 1] = b + overlap;
          else if (i + 1 === s.drag) s.x[i] = a - overlap;
          else { s.x[i] = a - overlap / 2; s.x[i + 1] = b + overlap / 2; }
          var va = s.vx[i], vb = s.vx[i + 1];
          if (va > vb) {
            var shared = (va + vb) / 2;
            if (i !== s.drag) s.vx[i] = shared;
            if (i + 1 !== s.drag) s.vx[i + 1] = shared;
          }
        }
      }
      if (!carousel) {
        var edge = h * 0.06;
        var first = edge + footprint(h, s.turn[0]) / 2;
        var last = width - edge - footprint(h, s.turn[count - 1]) / 2;
        if (s.x[0] < first) { s.x[0] = first; s.vx[0] = Math.abs(s.vx[0]) * 0.3; }
        if (s.x[count - 1] > last) { s.x[count - 1] = last; s.vx[count - 1] = -Math.abs(s.vx[count - 1]) * 0.3; }
      }
    }
    for (i = 0; i < count; i++) {
      paint(i);
      if (Math.abs(s.vx[i]) > 0.4 || (now > s.free && Math.abs(s.x[i] - s.tx[i]) > 0.25) ||
          Math.abs(s.turn[i] - s.tturn[i]) > 0.05 || Math.abs(s.vturn[i]) > 0.05 ||
          Math.abs(s.swing[i]) > 0.02 || Math.abs(s.vswing[i]) > 0.05 ||
          Math.abs(s.tag[i]) > 0.05 || Math.abs(s.vtag[i]) > 0.08) busy = true;
    }
    if (s.drag >= 0 || now < s.free) busy = true;
    if (busy) { s.raf = requestAnimationFrame(step); return; }
    s.raf = 0; s.last = 0;
    for (i = 0; i < count; i++) {
      if (now > s.free) s.x[i] = s.tx[i];
      s.swing[i] = 0; s.vswing[i] = 0; s.tag[i] = 0; s.vtag[i] = 0;
      paint(i);
    }
  }

  function kick() {
    if (reduced) {
      for (var i = 0; i < count; i++) {
        sim.x[i] = sim.tx[i]; sim.turn[i] = sim.tturn[i]; sim.vx[i] = 0; sim.vturn[i] = 0;
        sim.swing[i] = 0; sim.vswing[i] = 0; sim.tag[i] = 0; sim.vtag[i] = 0;
        paint(i);
      }
      return;
    }
    if (!sim.raf) { sim.last = 0; sim.raf = requestAnimationFrame(step); }
  }

  function impulse(i, amount) {
    if (reduced || i < 0 || i >= count) return;
    sim.vswing[i] += amount;
    kick();
  }

  /* ---- Seçim, açıklama ve noktalar ---- */
  var captionTitle = caption.querySelector(".rail-caption__title");
  var captionDesc = caption.querySelector(".rail-caption__desc");
  var defaultCaption = captionTitle.getAttribute("data-default") || captionTitle.textContent;
  var shownCaption = null;

  function updateCaption() {
    var current = active === null ? null : items[active];
    var key = current ? current.id : "default";
    if (key === shownCaption) return;
    shownCaption = key;
    captionTitle.textContent = current ? current.name : defaultCaption;
    captionDesc.textContent = current ? current.description : "";
    captionDesc.hidden = !current;
    caption.classList.toggle("has-item", !!current);
    caption.classList.remove("is-changing");
    void caption.offsetWidth; /* animasyonu yeniden başlat */
    caption.classList.add("is-changing");
  }

  function updateDots() {
    var current = size.carousel ? frontIndex() : null;
    dots.forEach(function (dot, i) { dot.setAttribute("aria-current", current === i ? "true" : "false"); });
  }

  function setActive(index) {
    active = index;
    for (var i = 0; i < count; i++) {
      var on = active === i;
      slots[i].setAttribute("aria-pressed", on ? "true" : "false");
      slots[i].style.zIndex = on ? "30" : String(10 + i);
    }
    root.setAttribute("data-active", active === null ? "" : String(active));
    retarget();
    updateCaption();
    updateDots();
  }

  function choose(index) {
    if (active === index) return;
    var old = active;
    if (index !== null) { impulse(index - 1, -30); impulse(index + 1, 30); carouselIndex = index; }
    if (old !== null && old !== index) { impulse(old - 1, 14); impulse(old + 1, -14); }
    setActive(index);
  }

  function setRoving(i) {
    focusIndex = i;
    slots.forEach(function (slot, j) { slot.setAttribute("tabindex", j === i ? "0" : "-1"); });
  }

  /* ---- İşaretçi (fare, dokunma, kalem) ---- */
  function nearest(clientX, clientY) {
    var box = stage.getBoundingClientRect();
    var x = clientX - box.left;
    var y = clientY - box.top;
    if (y < 0 || y > size.h + 46) return null;
    var best = null, distance = Infinity;
    for (var i = 0; i < count; i++) {
      var half = footprint(size.h, sim.turn[i]) / 2 + 4;
      var d = Math.abs(x - sim.x[i]);
      if (d < half && d < distance) { best = i; distance = d; }
    }
    return best;
  }

  stage.addEventListener("pointermove", function (event) {
    var p = pointer;
    if (p.id === event.pointerId) {
      var dx = event.clientX - p.x;
      var now = performance.now();
      if (!p.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(event.clientY - p.y)) {
        p.moved = true;
        try { stage.setPointerCapture(event.pointerId); } catch (err) { /* işaretçi artık etkin değil */ }
        if (!size.carousel && p.index >= 0) {
          sim.drag = p.index;
          sim.grab = (event.clientX - stage.getBoundingClientRect().left) - sim.x[p.index];
        }
      }
      if (p.moved) {
        var v = (event.clientX - p.lastX) / Math.max(1, now - p.lastT);
        p.v = p.v * 0.6 + v * 0.4;
        p.lastX = event.clientX; p.lastT = now;
        if (sim.drag >= 0) {
          sim.vx[sim.drag] = p.v * 1000;
          sim.x[sim.drag] = event.clientX - stage.getBoundingClientRect().left - sim.grab;
          sim.free = now + 900;
          if (reduced) paint(sim.drag); else kick();
        } else if (size.carousel) {
          p.swipe = dx;
          var xs = targets(size.h, size.width, true, frontIndex());
          for (var i = 0; i < count; i++) sim.tx[i] = xs[i] + dx;
          kick();
        }
      }
      return;
    }
    if (event.pointerType !== "mouse" || size.carousel || openIndex !== null) return;
    var hit = nearest(event.clientX, event.clientY);
    var current = active;
    if (current !== null && hit !== current) {
      var box = stage.getBoundingClientRect();
      var keep = Math.abs(event.clientX - box.left - sim.x[current]) < footprint(size.h, 0) / 2 + 14;
      if (keep && (hit === null || Math.abs(event.clientY - box.top) < size.h + 40)) return;
    }
    if (hit !== null) choose(hit);
  });

  stage.addEventListener("pointerdown", function (event) {
    if (event.button !== 0) return;
    var hit = nearest(event.clientX, event.clientY);
    var now = performance.now();
    pendingOpen = -1;
    pointer = { id: event.pointerId, index: hit === null ? -1 : hit, x: event.clientX, y: event.clientY, moved: false, kind: event.pointerType, swipe: 0, lastX: event.clientX, lastT: now, v: 0 };
  });

  function finishPointer(event, cancelled) {
    var p = pointer;
    if (p.id !== event.pointerId) return;
    if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    p.id = -1;
    if (sim.drag >= 0) {
      sim.drag = -1;
      sim.free = performance.now() + 700;
      if (reduced) { sim.free = 0; retarget(); } else kick();
      return;
    }
    if (p.moved && size.carousel) {
      var dx = event.clientX - p.x;
      var current = frontIndex();
      var stepBy = Math.abs(dx) > 40 || Math.abs(p.v) > 0.45 ? (dx < 0 ? 1 : -1) : 0;
      p.swipe = 0;
      var next = clamp(current + stepBy, 0, count - 1);
      if (next === active) retarget(); else choose(next);
      for (var i = 0; i < count; i++) impulse(i, clamp(-p.v * 22, -30, 30));
      return;
    }
    if (cancelled || p.moved || p.index < 0) return;
    var touch = p.kind !== "mouse";
    if (touch && active !== p.index) choose(p.index);
    else pendingOpen = p.index;
  }

  stage.addEventListener("pointerup", function (event) { finishPointer(event, false); });
  stage.addEventListener("pointercancel", function (event) { finishPointer(event, true); });
  stage.addEventListener("pointerleave", function (event) {
    if (event.pointerType !== "mouse" || pointer.id >= 0 || size.carousel || openIndex !== null) return;
    var focused = document.activeElement;
    if (focused && focused.matches && focused.matches(".rail-slot:focus-visible")) return;
    choose(null);
  });

  /* Sürükleme sonrası tarayıcının yerel görsel sürüklemesini engelle. */
  stage.addEventListener("dragstart", function (event) { event.preventDefault(); });

  /* ---- Klavye: ok tuşları, Home / End; Enter / Boşluk detay açar ---- */
  stage.addEventListener("keydown", function (event) {
    var keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (keys.indexOf(event.key) === -1 || !event.target.matches(".rail-slot")) return;
    event.preventDefault();
    var from = active === null ? focusIndex : active;
    var next = event.key === "Home" ? 0 : event.key === "End" ? count - 1 : clamp(from + (event.key === "ArrowRight" ? 1 : -1), 0, count - 1);
    setRoving(next);
    choose(next);
    slots[next].focus({ preventScroll: true });
  });

  slots.forEach(function (slot, i) {
    slot.addEventListener("focus", function () {
      setRoving(i);
      if (pointer.id < 0) choose(i);
    });
    slot.addEventListener("click", function (event) {
      /* Kutular üst üste binebilir; işaretçiyle seçilen askı, tıklamayı
         alan kutudan değil pointerdown/up sırasında en yakın askıdan gelir. */
      var pending = pendingOpen;
      pendingOpen = -1;
      if (event.detail === 0) open(i);
      else if (pending >= 0) open(pending);
    });
  });

  /* ---- Detay penceresi (modal) ---- */
  var modal = null;

  function open(index) {
    if (openIndex !== null) return;
    openIndex = index;
    setActive(index);
    modal = createModal(index);
  }

  function slotRect(index) {
    var r = turns[index].getBoundingClientRect();
    return r.width > 0 ? r : null;
  }

  function createModal(index) {
    var item = items[index];
    var titleId = UID + "-detail-title";
    var angle = { value: 0, target: 0, velocity: 0, raf: 0, last: 0, dragging: false, startX: 0, startAngle: 0, pointerId: -1 };
    var side = "front";
    var closing = false;
    var lifted = false;

    var dialog = el("div", "rail-modal", { role: "dialog", "aria-modal": "true", "aria-labelledby": titleId });
    var scrim = el("div", "rail-modal__scrim", { "aria-hidden": "true" });

    var closeBtn = el("button", "rail-modal__close", { type: "button" });
    closeBtn.append(document.createTextNode(LABELS.close));
    var x = svgEl("svg", { viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "aria-hidden": "true", focusable: "false" });
    x.appendChild(svgEl("path", { d: "M3 3l10 10M13 3L3 13" }));
    closeBtn.appendChild(x);

    var layoutBox = el("div", "rail-modal__layout");

    var figure = el("div", "rail-modal__figure");
    var cord = el("div", "rail-modal__cord", { "aria-hidden": "true" });
    cord.style.top = ((HOOK_TOP + 18 - 4) / VB_H) * 100 + "%";
    var spinArea = el("div", "rail-modal__spin-area");
    var spin = el("div", "rail-modal__spin");
    var front = el("div", "rail-modal__face rail-modal__face--front");
    front.append(buildHanger(), buildPhoto(item.image, item.name + ", önden görünüm", false));
    var back = el("div", "rail-modal__face rail-modal__face--back");
    back.append(buildHanger(), buildPhoto(item.backImage, item.name + ", arkadan görünüm", false));
    spin.append(front, back);
    spinArea.appendChild(spin);
    figure.append(cord, spinArea);

    var info = el("div", "rail-modal__info");
    var countLine = el("p", "rail-modal__count");
    countLine.textContent = String(index + 1).padStart(2, "0") + " / " + String(count).padStart(2, "0");
    var title = el("h3", "rail-modal__title", { id: titleId });
    title.textContent = item.name;
    info.append(countLine, title);
    if (item.description) {
      var desc = el("p", "rail-modal__desc");
      desc.textContent = item.description;
      info.appendChild(desc);
    }
    if (item.details.length) {
      var ul = el("ul", "rail-modal__details", { role: "list" });
      item.details.forEach(function (d) { var li = el("li"); li.textContent = d; ul.appendChild(li); });
      info.appendChild(ul);
    }
    var note = el("p", "rail-modal__note");
    note.textContent = NOTE;
    info.appendChild(note);

    var sides = el("div", "rail-modal__sides", { role: "group", "aria-label": LABELS.front + " / " + LABELS.back });
    var sideButtons = {};
    ["front", "back"].forEach(function (face) {
      var b = el("button", "rail-modal__side", { type: "button", "aria-pressed": face === "front" ? "true" : "false" });
      b.textContent = face === "front" ? LABELS.front : LABELS.back;
      b.addEventListener("click", function () { turnTo(face); });
      sideButtons[face] = b;
      sides.appendChild(b);
    });
    info.appendChild(sides);

    /* Kalıbı seçen ziyaretçi aynı ürünle Just AI'ye geçer (tasarla.js ?urun= okur). */
    if (item.urun) {
      var cta = el("a", "btn ai-btn ai-btn--buyuk rail-modal__cta", { href: "tasarla.html?urun=" + encodeURIComponent(item.urun) });
      cta.textContent = "Bu kalıpla tasarla";
      info.appendChild(cta);
    }

    layoutBox.append(figure, info);
    dialog.append(scrim, closeBtn, layoutBox);

    /* Sayfanın geri kalanı etkisiz (inert) yapılır: odak ve ekran okuyucu
       pencerenin dışına çıkamaz. Header ve mobil menü kodu etkilenmez. */
    var inerted = Array.prototype.filter.call(document.body.children, function (node) {
      return node.tagName !== "SCRIPT" && !node.inert;
    });
    inerted.forEach(function (node) { node.inert = true; });
    var overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.appendChild(dialog);

    /* 3D dönüş: yay ile hedef açıya oturur. */
    function setSpin(v) { spin.style.transform = "rotateY(" + v.toFixed(2) + "deg)"; }

    function runSpin() {
      var a = angle;
      if (reduced) { a.value = a.target; a.velocity = 0; setSpin(a.value); return; }
      function loop(now) {
        var dt = a.last ? Math.min(0.034, (now - a.last) / 1000) : 1 / 60;
        a.last = now;
        var acc = -90 * (a.value - a.target) - 2 * Math.sqrt(90) * 0.82 * a.velocity;
        a.velocity += acc * dt;
        a.value += a.velocity * dt;
        setSpin(a.value);
        if (Math.abs(a.value - a.target) < 0.05 && Math.abs(a.velocity) < 0.05) {
          a.value = a.target; setSpin(a.value); a.raf = 0; a.last = 0; return;
        }
        a.raf = requestAnimationFrame(loop);
      }
      if (!a.raf) a.raf = requestAnimationFrame(loop);
    }

    function turnTo(next) {
      var a = angle;
      var base = Math.round(a.value / 360) * 360;
      a.target = base + (next === "back" ? 180 : 0);
      if (Math.abs(a.target - a.value) > 180) a.target -= 360 * Math.sign(a.target - a.value);
      side = next;
      sideButtons.front.setAttribute("aria-pressed", next === "front" ? "true" : "false");
      sideButtons.back.setAttribute("aria-pressed", next === "back" ? "true" : "false");
      runSpin();
    }

    spinArea.addEventListener("pointerdown", function (event) {
      if (event.button !== 0) return;
      var a = angle;
      a.dragging = true; a.pointerId = event.pointerId; a.startX = event.clientX; a.startAngle = a.value;
      cancelAnimationFrame(a.raf); a.raf = 0; a.last = 0;
      try { spinArea.setPointerCapture(event.pointerId); } catch (err) { /* işaretçi artık etkin değil */ }
      spinArea.classList.add("is-dragging");
    });
    spinArea.addEventListener("pointermove", function (event) {
      var a = angle;
      if (!a.dragging || event.pointerId !== a.pointerId) return;
      a.value = clamp(a.startAngle + (event.clientX - a.startX) * 0.45, a.startAngle - 220, a.startAngle + 220);
      setSpin(a.value);
    });
    function endDrag(event, cancelled) {
      var a = angle;
      if (!a.dragging || event.pointerId !== a.pointerId) return;
      a.dragging = false;
      spinArea.classList.remove("is-dragging");
      if (spinArea.hasPointerCapture(event.pointerId)) spinArea.releasePointerCapture(event.pointerId);
      if (cancelled) { turnTo(side); return; }
      var facing = ((a.value % 360) + 360) % 360;
      turnTo(facing > 90 && facing < 270 ? "back" : "front");
    }
    spinArea.addEventListener("pointerup", function (event) { endDrag(event, false); });
    spinArea.addEventListener("pointercancel", function (event) { endDrag(event, true); });
    spinArea.addEventListener("dragstart", function (event) { event.preventDefault(); });

    /* Odak tuzağı + klavye */
    function controls() {
      return Array.prototype.filter.call(dialog.querySelectorAll("button, a[href]"), function (b) { return !b.disabled; });
    }
    function onKey(event) {
      if (event.key === "Escape") { event.preventDefault(); dismiss(); return; }
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        turnTo(side === "front" ? "back" : "front");
        return;
      }
      if (event.key !== "Tab") return;
      var list = controls();
      var first = list[0], last = list[list.length - 1];
      if (!first) return;
      if (!dialog.contains(document.activeElement)) { event.preventDefault(); first.focus(); return; }
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    function onFocusIn(event) {
      if (!dialog.contains(event.target)) closeBtn.focus({ preventScroll: true });
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocusIn);

    scrim.addEventListener("click", dismiss);
    closeBtn.addEventListener("click", dismiss);
    /* Ürün dışındaki boş alana tıklama da kapatır (perde içerik altında kalsa bile). */
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog || event.target === layoutBox) dismiss();
    });

    closeBtn.focus({ preventScroll: true });

    /* Askıdan kaldırılma animasyonu (FLIP): rayda duran üründen büyük görünüme. */
    var from = slotRect(index);
    if (from && !reduced && typeof figure.animate === "function") {
      var to = figure.getBoundingClientRect();
      var scale = from.height / to.height;
      var dx = from.left + from.width / 2 - (to.left + to.width / 2);
      var dy = from.top - to.top;
      var lift = Math.min(90, Math.abs(dy) * 0.25 + 30);
      lifted = true;
      slots[index].classList.add("is-lifted");
      figure.animate([
        { transform: "translate(" + dx + "px," + dy + "px) scale(" + scale + ")" },
        { transform: "translate(" + dx * 0.4 + "px," + (dy * 0.4 - lift) + "px) scale(" + ((scale + 1) / 2) * 1.03 + ") rotate(" + (dx > 0 ? -2.5 : 2.5) + "deg)", offset: 0.5 },
        { transform: "none" }
      ], { duration: 680, easing: "cubic-bezier(.22,.85,.3,1)" });
    }
    requestAnimationFrame(function () { dialog.classList.add("is-shown"); });

    function teardown() {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocusIn);
      cancelAnimationFrame(angle.raf);
      dialog.remove();
      inerted.forEach(function (node) { node.inert = false; });
      document.body.style.overflow = overflow;
      if (lifted) slots[index].classList.remove("is-lifted");
      modal = null;
      openIndex = null;
      setRoving(index);
      slots[index].focus({ preventScroll: true });
      impulse(index, (index % 2 ? 1 : -1) * 44);
    }

    function dismiss() {
      if (closing) return;
      closing = true;
      dialog.classList.remove("is-shown");
      var target = slotRect(index);
      if (!target || reduced || typeof figure.animate !== "function") { teardown(); return; }
      var rect = figure.getBoundingClientRect();
      var scale = target.height / rect.height;
      var dx = target.left + target.width / 2 - (rect.left + rect.width / 2);
      var dy = target.top - rect.top;
      var anim = figure.animate([
        { transform: "none" },
        { transform: "translate(" + dx * 0.6 + "px," + (dy * 0.6 - 30) + "px) scale(" + (scale + 1) / 2 + ")", offset: 0.55 },
        { transform: "translate(" + dx + "px," + dy + "px) scale(" + scale + ")" }
      ], { duration: 560, easing: "cubic-bezier(.45,0,.55,1)", fill: "forwards" });
      anim.onfinish = teardown;
    }

    return { dismiss: dismiss };
  }

  /* ---- Başlangıç ---- */
  measure();
  if (typeof ResizeObserver === "function") {
    new ResizeObserver(function () { measure(); }).observe(stage);
  } else {
    window.addEventListener("resize", measure);
  }

  function onReducedChange() {
    reduced = reducedQuery.matches;
    if (reduced) { cancelAnimationFrame(sim.raf); sim.raf = 0; }
    retarget();
  }
  if (reducedQuery.addEventListener) reducedQuery.addEventListener("change", onReducedChange);
  else if (reducedQuery.addListener) reducedQuery.addListener(onReducedChange);

  /* Bölüm ilk kez göründüğünde askılara hafifçe dokunulmuş gibi sallanırlar. */
  function brush() {
    if (reduced) return;
    items.forEach(function (_, i) {
      window.setTimeout(function () { impulse(i, 46 - i * 2.5); }, 120 + i * 55);
    });
  }
  if (typeof IntersectionObserver === "function") {
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); brush(); }
    }, { threshold: 0.35 });
    io.observe(stage);
  } else {
    brush();
  }
})();
