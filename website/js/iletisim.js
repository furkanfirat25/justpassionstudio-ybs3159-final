/* İletişim formu (iletisim.html): alanları denetler, mesajı /api/iletisim adresine gönderir.
   Onay yalnızca sunucu mesajı kaydedip numara verirse görünür. Sunucuya ulaşılamazsa
   yazılanlar silinmez ve aynı mesajı WhatsApp'tan gönderme seçeneği çıkar. */
(() => {
  const form = document.querySelector("[data-iletisim]");
  if (!form) return;
  const alan = form.elements;
  const dugme = form.querySelector("[data-gonder]");
  const sorun = form.querySelector("[data-sorun]");
  const yedek = form.querySelector("[data-yedek]");
  const onay = document.querySelector("[data-onay]");

  // Kurallar sunucudakiyle aynıdır (sunucu/iletisim.mjs).
  const kurallar = {
    ad: (d) => [...d].length < 2 && "Adını yaz.",
    eposta: (d) => (!d && "E-posta adresini yaz.") || (!/^[^\s@<>,;]+@(?:[^\s@<>,;.]+\.)+[^\s@<>,;.]{2,}$/.test(d) && "E-posta adresi eksik görünüyor. Örnek: ad@ornek.com"),
    konu: (d) => !d && "Bir konu seç.",
    mesaj: (d) => d.length < 10 && "Mesajını biraz daha aç, en az 10 karakter yaz.",
    kvkk: () => !alan.kvkk.checked && "Göndermek için aydınlatma metnini okuduğunu işaretle."
  };

  const goster = (ad, metin) => {
    form.querySelector(`[data-hata="${ad}"]`).textContent = metin || "";
    if (metin) alan[ad].setAttribute("aria-invalid", "true");
    else alan[ad].removeAttribute("aria-invalid");
    return !metin;
  };
  const denetle = (ad) => goster(ad, kurallar[ad](alan[ad].value.trim()));
  const ilkHata = () => form.querySelector('[aria-invalid="true"]')?.focus();

  // Hata yazıldıktan sonra kişi düzelttikçe silinir; henüz dokunulmamış alana hata yazılmaz.
  for (const ad of Object.keys(kurallar)) {
    alan[ad].addEventListener("input", () => { if (alan[ad].getAttribute("aria-invalid")) denetle(ad); });
    if (ad !== "kvkk") alan[ad].addEventListener("change", () => { if (alan[ad].value.trim()) denetle(ad); });
  }

  const sorunYaz = (metin, whatsapp) => {
    sorun.textContent = metin;
    yedek.hidden = !whatsapp;
    if (whatsapp) yedek.href = `https://wa.me/905524373925?text=${encodeURIComponent(alan.mesaj.value.trim())}`;
  };

  // Aynı mesaj iki kez kaydedilmesin diye gönderimin anahtarı vardır; bir alan değişince mesaj da yenidir.
  const yeniAnahtar = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  let anahtar = yeniAnahtar();
  form.addEventListener("input", () => { anahtar = yeniAnahtar(); });

  form.addEventListener("submit", async (olay) => {
    olay.preventDefault();
    if (dugme.getAttribute("aria-disabled") === "true") return;
    sorunYaz("");
    if (!Object.keys(kurallar).map(denetle).every(Boolean)) { ilkHata(); return; }

    dugme.setAttribute("aria-disabled", "true");
    dugme.textContent = "Gönderiliyor";
    try {
      const yanit = await fetch("/api/iletisim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ad: alan.ad.value, eposta: alan.eposta.value, konu: alan.konu.value, mesaj: alan.mesaj.value,
          anahtar, kvkk: alan.kvkk.checked, kampanya: alan.kampanya.checked, web_sitesi: alan.web_sitesi.value
        }),
        signal: AbortSignal.timeout(15000)
      });
      const veri = await yanit.json().catch(() => null);
      if (yanit.status === 201 && veri?.no) {
        onay.querySelector("[data-no]").textContent = veri.no;
        form.reset();
        anahtar = yeniAnahtar();
        form.hidden = true;
        onay.hidden = false;
        onay.focus();
      } else if (veri?.hatalar) {
        for (const [ad, metin] of Object.entries(veri.hatalar)) goster(ad, metin);
        ilkHata();
      } else sorunYaz(veri?.mesaj || "Mesajın şu an kaydedilemedi. Yazdıkların duruyor.", true);
    } catch {
      sorunYaz("Bağlantı kurulamadı, mesajın gönderilmedi. Yazdıkların duruyor.", true);
    } finally {
      dugme.removeAttribute("aria-disabled");
      dugme.textContent = "Mesajı gönder";
    }
  });

  // Footer'daki "KVKK Aydınlatma Metni" bağlantısı metni açık getirir.
  const kvkkAc = () => {
    if (location.hash !== "#kvkk-metni") return;
    const metin = document.querySelector("#kvkk-metni");
    metin.open = true;
    metin.scrollIntoView({ block: "center" });
  };
  addEventListener("hashchange", kvkkAc);
  kvkkAc();

  document.querySelector("[data-yeni-mesaj]").addEventListener("click", () => {
    onay.hidden = true;
    form.hidden = false;
    alan.ad.focus();
  });
})();
