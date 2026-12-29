/* WhatsApp'a geçmeden önce açılan pencere (İstem 39). Yazılan bilgi iletişim formuyla aynı adrese gider, CRM'e düşer.
   WhatsApp bağlantısı olan bütün sayfalarda çalışır. Betik yüklenmezse ya da sunucuya ulaşılamazsa bağlantı bildiğin gibi açılır.
   Görünüşü style.css §8o'dadır; alanlar asistanın iletme formuyla ortaktır. */
(() => {
  if (!HTMLDialogElement.prototype.showModal) return;
  const KOK = new URL("..", document.currentScript.src).href; // 404 sayfası iç adreslerde de açılır
  // Kaydı zaten alınmış ya da alınamamış formların bağlantıları doğrudan açılır.
  const DOGRUDAN = "[data-yedek], [data-dosya], .asistan-talep a, .kayip__not a, .wp-pencere a";

  // Bir kez dolduran ya da geçen kişiye aynı sekmede yeniden sorulmaz.
  const ANAHTAR = "jps-whatsapp";
  let soruldu = false;
  try { soruldu = Boolean(sessionStorage.getItem(ANAHTAR)); } catch { /* depolama kapalı */ }
  // Kapatan kişi de WhatsApp'a ulaşabilsin diye bağlantı bundan sonra doğrudan açılır.
  const sorma = () => { soruldu = true; try { sessionStorage.setItem(ANAHTAR, "1"); } catch { /* saklanmaz */ } };

  const el = (etiket, ozellik = {}, ...cocuk) => {
    const e = document.createElement(etiket);
    for (const [ad, d] of Object.entries(ozellik)) {
      if (ad.startsWith("on")) e.addEventListener(ad.slice(2), d); else if (d !== false) e.setAttribute(ad, d === true ? "" : d);
    }
    e.append(...cocuk);
    return e;
  };

  // Kurallar sunucudakiyle aynıdır (sunucu/iletisim.mjs).
  const KURALLAR = {
    ad: (a) => [...a.value.trim()].length < 2 && "Adını yaz.",
    eposta: (a) => !/^[^\s@<>,;]+@(?:[^\s@<>,;.]+\.)+[^\s@<>,;.]{2,}$/.test(a.value.trim()) && "Örnek: ad@ornek.com",
    telefon: (a) => a.value.trim() && !(/^[\d\s()+-]+$/.test(a.value) && /^\d{10,15}$/.test(a.value.replace(/\D/g, ""))) && "Telefonu 10 ya da 11 haneli yaz.",
    kvkk: (a) => !a.checked && "Kaydetmek için bu kutuyu işaretle."
  };

  function pencereAc(bag) {
    const metin = new URL(bag.href).searchParams.get("text") ?? "";
    const wp = (no) => {
      const u = new URL(bag.href), m = [metin || (no ? "Merhaba, sitenizden yazıyorum." : ""), no && `Kayıt numaram: ${no}`].filter(Boolean).join("\n");
      return `${u.origin}${u.pathname}${m ? `?text=${encodeURIComponent(m)}` : ""}`;
    };
    const alan = (ad, etiket, ozellik) => el("label", {}, el("span", {}, etiket),
      el("input", { name: ad, "aria-describedby": `wp-${ad}-hata`, ...ozellik }), el("small", { id: `wp-${ad}-hata`, "data-hata": ad }));
    const kapat = () => pencere.close();
    const sorun = el("p", { class: "asistan-talep__sorun", role: "alert" });
    const kaydet = el("button", { class: "btn", type: "submit" }, "Kaydet ve WhatsApp'a geç");
    const gec = el("a", { class: "btn btn--outline", "data-gec": true, href: wp(), target: "_blank", rel: "noopener", onclick: kapat }, "Bilgi vermeden geç");
    const form = el("form", { class: "asistan-talep wp-form", novalidate: true },
      alan("ad", "Ad soyad", { autocomplete: "name", maxlength: 80, required: true }),
      alan("eposta", "E-posta", { type: "email", inputmode: "email", autocomplete: "email", maxlength: 120, required: true }),
      alan("telefon", "Telefon (isteğe bağlı)", { type: "tel", autocomplete: "tel", maxlength: 20 }),
      el("div", { class: "iletisim-form__tuzak", "aria-hidden": "true" }, el("input", { name: "web_sitesi", tabindex: "-1", autocomplete: "off" })),
      el("div", {},
        el("label", { class: "asistan-talep__onay" }, el("input", { type: "checkbox", name: "kvkk", required: true, "aria-describedby": "wp-kvkk-hata" }),
          el("span", {}, el("a", { href: `${KOK}iletisim.html#kvkk-metni`, target: "_blank" }, "Aydınlatma metnini"), " okudum.")),
        el("small", { id: "wp-kvkk-hata", "data-hata": "kvkk" })),
      sorun, el("div", { class: "wp-form__son" }, kaydet, gec));
    const govde = el("div", { class: "wp-pencere__govde" },
      el("h2", { id: "wp-baslik", tabindex: "-1" }, "WhatsApp'a geçmeden"),
      el("p", {}, "İstersen adını ve e\u2060-\u2060postanı bırak, konuşma yarım kalırsa sana ulaşalım. Bırakmadan da geçebilirsin."), form);
    const pencere = el("dialog", { class: "wp-pencere", "aria-labelledby": "wp-baslik", onclose: () => { sorma(); pencere.remove(); } },
      el("button", { class: "wp-pencere__kapat", type: "button", "aria-label": "Kapat", onclick: kapat }, "×"), govde);
    pencere.addEventListener("click", (o) => { if (o.target === pencere && ![...form.elements].some((a) => a.type !== "checkbox" && a.value)) kapat(); }); // yazılan bilgi yanlış dokunuşla silinmez

    const d = form.elements;
    const goster = (ad, hata) => {
      form.querySelector(`[data-hata="${ad}"]`).textContent = hata || "";
      if (hata) d[ad].setAttribute("aria-invalid", "true"); else d[ad].removeAttribute("aria-invalid");
      return !hata;
    };
    form.addEventListener("input", (o) => { if (o.target.getAttribute("aria-invalid")) goster(o.target.name, KURALLAR[o.target.name](o.target)); });

    // Aynı kayıt iki kez yazılmasın diye pencerenin anahtarı vardır.
    let anahtar = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    form.addEventListener("change", () => { anahtar = `${Date.now()}-${Math.random().toString(36).slice(2)}`; });
    form.addEventListener("submit", async (o) => {
      o.preventDefault();
      if (kaydet.getAttribute("aria-disabled")) return;
      sorun.textContent = "";
      if (!Object.keys(KURALLAR).map((ad) => goster(ad, KURALLAR[ad](d[ad]))).every(Boolean)) { form.querySelector("[aria-invalid]").focus(); return; }
      kaydet.setAttribute("aria-disabled", "true");
      kaydet.textContent = "Kaydediliyor";
      try {
        const tel = d.telefon.value.trim(), sayfa = document.title.split(/ [—|] /)[0].replace("JustPassionStudio", "Ana Sayfa");
        const not = [`WhatsApp'tan yazacak. Geldiği sayfa: ${sayfa}`, tel && `Telefon: ${tel}`, metin && `\nHazır mesajı:\n${metin}`].filter(Boolean).join("\n");
        const y = await fetch("/api/iletisim", {
          method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(10000),
          body: JSON.stringify({ ad: d.ad.value, eposta: d.eposta.value, telefon: d.telefon.value, konu: "diger", mesaj: [...not].slice(0, 1450).join(""), kvkk: d.kvkk.checked, web_sitesi: d.web_sitesi.value, anahtar })
        });
        const v = await y.json().catch(() => null);
        if (y.status === 201 && v?.no) { tamam(v.no); return; }
        if (v?.hatalar) { for (const [ad, h] of Object.entries(v.hatalar)) if (KURALLAR[ad]) goster(ad, h); form.querySelector("[aria-invalid]")?.focus(); }
        else sorun.textContent = "Bilgilerin şu an kaydedilemedi. WhatsApp'a yine de geçebilirsin.";
      } catch { sorun.textContent = "Bağlantı kurulamadı, bilgilerin kaydedilmedi. WhatsApp'a yine de geçebilirsin."; }
      kaydet.removeAttribute("aria-disabled");
      kaydet.textContent = "Kaydet ve WhatsApp'a geç";
      if (sorun.textContent) gec.textContent = "WhatsApp'a geç";
    });

    function tamam(no) {
      const baslik = el("h2", { id: "wp-baslik", tabindex: "-1" }, "Kaydın alındı");
      govde.replaceChildren(baslik, el("p", {}, "Kayıt numaran", el("strong", { class: "wp-pencere__no" }, no)),
        el("p", {}, "WhatsApp'ta mesajın hazır, göndermen yeterli. WhatsApp açılmadıysa düğmeye bas."),
        el("a", { class: "btn", href: wp(no), target: "_blank", rel: "noopener", onclick: kapat }, "WhatsApp'ı aç"));
      baslik.focus();
      const sekme = window.open(wp(no), "_blank"); // tarayıcı engellerse düğme kalır
      if (sekme) sekme.opener = null;
    }

    document.body.append(pencere);
    pencere.showModal();
    // Telefonda klavye hemen açılıp düğmeleri örtmesin.
    (matchMedia("(pointer: coarse)").matches ? govde.querySelector("h2") : d.ad).focus();
  }

  document.addEventListener("click", (o) => {
    const bag = o.target.closest?.('a[href^="https://wa.me/"]');
    if (!bag || soruldu || o.defaultPrevented || o.ctrlKey || o.metaKey || o.shiftKey || bag.matches(DOGRUDAN)) return;
    o.preventDefault();
    pencereAc(bag);
  });
})();
