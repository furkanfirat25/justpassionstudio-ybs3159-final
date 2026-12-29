/* Teklif formu (teklif.html): seçimleri özetler, talebi /api/teklif adresine gönderir.
   Kalıp, renk, beden ve fiyat products.js'ten gelir. Ürünler sayfasındaki çekmece
   seçimi adresle taşır: teklif.html?kalip=…&renk=…&beden=…
   Onay yalnızca sunucu talebi kaydedip numara verirse görünür. */
(() => {
  const form = document.querySelector("[data-teklif-form]");
  if (!form || !window.UrunVerisi) return;
  const { PRODUCTS, COLORS, SIZES } = window.UrunVerisi;
  const bul = (ad) => document.querySelector(`[data-${ad}]`);
  const alan = form.elements;
  const dugme = bul("gonder"), sorun = bul("sorun"), yedek = bul("yedek"), onay = bul("onay");
  const WHATSAPP = "https://wa.me/905524373925?text=";
  const EN_COK = 999; // bir bedenden

  /* --- Seçenekler --------------------------------------------------------- */
  // Kartlar HTML'dedir, sayfa açılırken yer değiştirmez. Seçili renge boyanırlar; her
  // fotoğrafın parlaklığı farklı olduğu için süzgeci de ayrıdır.
  const SVG = "http://www.w3.org/2000/svg", suzgecler = bul("ton").closest("svg"), kartTonu = {};
  for (const u of PRODUCTS) {
    const suzgec = document.createElementNS(SVG, "filter");
    suzgec.id = `ton-${u.id}`;
    suzgec.setAttribute("color-interpolation-filters", "sRGB");
    kartTonu[u.id] = suzgec.appendChild(document.createElementNS(SVG, "feColorMatrix"));
    suzgecler.append(suzgec);
    form.querySelector(`[name="kalip"][value="${u.id}"]`).closest("label").querySelector("img").style.filter = `url(#${suzgec.id})`;
  }
  const bedenler = SIZES.map((b) => ({ b, giris: alan[`adet-${b}`] }));

  // Ürün seçimi sekme açık kaldıkça saklanır: ölçü rehberine gidip dönünce silinmez.
  // Ad, e-posta, telefon ve açıklama saklanmaz.
  const ANAHTAR = "teklif-secimi";
  const oku = () => { try { return JSON.parse(sessionStorage.getItem(ANAHTAR)); } catch { return null; } };
  const sakla = () => {
    const adetler = Object.fromEntries(bedenler.map((x) => [x.b, x.giris.value]));
    try { sessionStorage.setItem(ANAHTAR, JSON.stringify({ kalip: alan.kalip.value, renk: alan.renk.value, baski: alan.baski.value, adetler })); } catch { /* depo kapalıysa saklanmaz */ }
  };
  function uygula(s) {
    const urunu = PRODUCTS.find((u) => u.id === s?.kalip) || PRODUCTS[0];
    alan.kalip.value = urunu.id;
    alan.renk.value = (COLORS.find((r) => r.id === s?.renk) || COLORS.find((r) => r.id === urunu.color)).id;
    if (["oner", "dtg", "dtf", "nakis"].includes(s?.baski)) alan.baski.value = s.baski;
    bedenler.forEach((x) => { x.giris.value = String(s?.adetler?.[x.b] ?? "").replace(/\D/g, "").slice(0, 5); });
  }
  // Çekmeceden yeni gelindiyse adresteki seçim, geri dönüldüyse saklanan seçim geçerlidir.
  const adres = new URLSearchParams(location.search);
  const justAi = adres.get("tasarim") === "just-ai"; // tasarla.html'den hazır tasarımla gelindi
  const donus = ["back_forward", "reload"].includes(performance.getEntriesByType("navigation")[0]?.type);
  uygula((!adres.has("kalip") || donus) && oku() || { kalip: adres.get("kalip"), renk: adres.get("renk"), baski: adres.get("baski"), adetler: justAi ? oku()?.adetler : { [adres.get("beden")]: "1" } }); // Just AI'dan dönünce yazılan adetler durur

  const gun = (fark) => new Date(Date.now() + fark * 86400000).toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });
  alan.teslim.min = gun(1);
  alan.teslim.max = gun(365);

  /* --- Tasarım dosyası: özetteki ürünün üstünde görünür, taleple birlikte gider ---- */
  let tasarim = null, okunan = 0, okuma = Promise.resolve();
  const baskiFoto = bul("ozet-baski-foto"), EN_COK_BAYT = 8 * 1024 * 1024; // sunucu/gorsel.mjs ile aynı
  function baskiyiCiz() {
    baskiFoto.hidden = !tasarim;
    bul("ai-oneri").hidden = Boolean(tasarim); // tasarımı olana önerilmez
    if (!tasarim) { baskiFoto.removeAttribute("src"); return; }
    const oran = tasarim.boy / tasarim.en, y = UrunTonu.baski(alan.kalip.value, "on", UrunTonu.ilkYer(alan.kalip.value, "on", oran), oran);
    if (baskiFoto.getAttribute("src") !== tasarim.adres) baskiFoto.src = tasarim.adres;
    Object.assign(baskiFoto.style, { left: `${y.sol}%`, top: `${y.ust}%`, width: `${y.en}%` });
  }
  function dosyayiKaldir() {
    okunan++;
    tasarim = null;
    alan.tasarim.value = "";
    bul("dosya-kaldir").hidden = true;
    bul("dosya-adi").hidden = true;
    baskiyiCiz();
  }
  // Just AI'dan gelen tasarım dosya seçilmiş gibi eklenir; açıklama boşsa yüzü ve yeri de yazılır.
  async function justAiTasarimi() {
    const bu = ++okunan;
    try {
      const k = await TasarimTasi.al();
      if (!k) throw new Error();
      const d = await dosyayiOku(new File([k.blob], k.ad, { type: k.blob.type }));
      if (bu !== okunan) return;
      tasarim = d;
      bul("dosya-adi").textContent = `Just AI tasarımın eklendi: ${k.ad}`;
      bul("dosya-adi").hidden = bul("dosya-kaldir").hidden = false;
      if (!alan.aciklama.value.trim()) alan.aciklama.value = k.not;
      baskiyiCiz();
    } catch { if (bu === okunan) goster("tasarim", "Just AI tasarımın taşınamadı. Orada PNG indirip buraya ekleyebilirsin."); }
  }
  async function dosyayiOku(f) {
    if (!/^image\/(png|jpeg|webp)$/.test(f.type)) throw new Error("PNG, JPG ya da WebP bir görsel seç.");
    if (f.size > EN_COK_BAYT) throw new Error("Dosya 8 MB'tan büyük. Daha küçük bir kopyasını seç.");
    const adres = await new Promise((ok, hata) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => hata(new Error("Dosya okunamadı. Yeniden seç.")); r.readAsDataURL(f); });
    const resim = new Image();
    resim.src = adres;
    try { await resim.decode(); } catch { throw new Error("Bu dosya görsel olarak açılamadı. Başka bir kopyasını seç."); }
    return { ad: f.name, adres, en: resim.naturalWidth, boy: resim.naturalHeight };
  }
  alan.tasarim.addEventListener("change", () => { okuma = dosyaSecildi(); });
  async function dosyaSecildi() {
    const f = alan.tasarim.files[0], bu = ++okunan;
    tasarim = null; // yeni dosya okunana dek eskisi gönderilmez
    baskiyiCiz();
    goster("tasarim", "");
    bul("dosya-adi").hidden = true;
    if (!f) { dosyayiKaldir(); return; }
    try {
      const d = await dosyayiOku(f);
      if (bu !== okunan) return; // bu sırada başka dosya seçildi
      tasarim = d;
      bul("dosya-kaldir").hidden = false;
      baskiyiCiz();
    } catch (e) { if (bu === okunan) { dosyayiKaldir(); goster("tasarim", e.message); } }
  }
  bul("dosya-kaldir").addEventListener("click", () => { dosyayiKaldir(); TasarimTasi.sil(); anahtar = yeniAnahtar(); history.replaceState(null, "", "teklif.html"); goster("tasarim", ""); alan.tasarim.focus(); });

  /* --- Özet --------------------------------------------------------------- */
  const urun = () => PRODUCTS.find((u) => u.id === alan.kalip.value);
  const renk = () => COLORS.find((r) => r.id === alan.renk.value);
  const baskiAdi = () => form.querySelector('[name="baski"]:checked').closest("label").querySelector(".ai-tarz__ad").textContent;
  const secilenler = () => bedenler.filter((x) => Number(x.giris.value) > 0);
  const toplam = () => secilenler().reduce((t, x) => t + Number(x.giris.value), 0);
  const fazla = () => bedenler.some((x) => Number(x.giris.value) > EN_COK);
  const dagilim = () => secilenler().map((x) => `${x.b}: ${Number(x.giris.value)}`).join(", ");
  // products.js'te "En ideal" yazan kalıplarda DTG önerilmez; seçim yine de serbesttir.
  const baskiNotu = () => (alan.baski.value === "dtg" && urun().print.startsWith("En ideal") ? `${urun().name} için özel nakış ya da DTF öneririz.` : "");
  const tarih = () => alan.teslim.value && alan.teslim.value.split("-").reverse().join(".");

  function bedenleriKur() {
    const u = urun(), ilk = SIZES.indexOf(u.minSize), silinen = [];
    bedenler.forEach(({ b, giris }, i) => {
      if (i < ilk && Number(giris.value) > 0) silinen.push(b);
      giris.disabled = i < ilk;
      if (i < ilk) giris.value = "";
    });
    bul("beden-notu").textContent = ilk < 1 ? "" : `${u.name} ${u.minSize} bedenden başlar.${silinen.length ? ` ${silinen.join(", ")} için yazdığın adet silindi.` : ""}`;
  }

  function ozetle() {
    const u = urun(), r = renk(), n = toplam();
    const foto = bul("ozet-foto"), kaynak = UrunTonu.adres(u.id, "on");
    if (foto.getAttribute("src") !== kaynak) foto.src = kaynak;
    foto.alt = `${r.name} ${u.name}, önden görünüm`;
    baskiyiCiz();
    bul("ton").setAttribute("values", UrunTonu.matris(u.id, r.id, r.hex, "on"));
    bul("ozet-ad").textContent = u.name;
    // Tasarımı olmayan, seçtiği kalıp ve renkle Just AI'a geçer; "Siz önerin" orada olmadığı için taşınmaz.
    bul("ai-git").href = `tasarla.html?${new URLSearchParams({ urun: u.id, kumas: r.id, ...(alan.baski.value === "oner" ? {} : { baski: alan.baski.value }) })}`;
    const fiyat = `${u.price} fiyatla`;
    bul("ozet-fiyat").textContent = fiyat;
    bul("kisa-fiyat").textContent = fiyat;
    PRODUCTS.forEach((p) => kartTonu[p.id].setAttribute("values", UrunTonu.matris(p.id, r.id, r.hex, "on")));
    bul("baski-notu").textContent = baskiNotu();
    bul("ozet-renk").textContent = r.name;
    bul("ozet-baski").textContent = baskiAdi();
    bul("ozet-adet").textContent = n ? `${n} adet (${dagilim()})` : "Henüz yazmadın";
    bul("ozet-teslim").textContent = tarih() || "Belirtmedin";
    bul("toplam").textContent = n;
    bul("kisa-ozet").textContent = [u.name, r.name, baskiAdi(), n ? `${n} adet` : "adet yazılmadı"].join(", ");
  }

  /* --- Denetim: kurallar sunucudakiyle aynıdır (sunucu/teklif.mjs) ---------- */
  const kurallar = {
    bedenler: () => (fazla() && `Bir bedenden en fazla ${EN_COK} adet yazılabilir. Daha çoğunu "Ne basalım?" kutusuna yaz.`) || (!toplam() && "En az bir bedene adet yaz."),
    teslim: () => (alan.teslim.validity.badInput && "Tarihi gün, ay ve yıl olarak yaz.") || (alan.teslim.value && (alan.teslim.value < gun(1) || alan.teslim.value > gun(365)) && "Yarından başlayan, bir yıl içinde bir tarih seç."),
    ad: () => [...alan.ad.value.trim()].length < 2 && "Adını yaz.",
    eposta: () => { const d = alan.eposta.value.trim(); return (!d && "E-posta adresini yaz.") || (!/^[^\s@<>,;]+@(?:[^\s@<>,;.]+\.)+[^\s@<>,;.]{2,}$/.test(d) && "E-posta adresi eksik görünüyor. Örnek: ad@ornek.com"); },
    telefon: () => { const d = alan.telefon.value.trim(); return d && !(/^[\d\s()+-]+$/.test(d) && /^\d{10,15}$/.test(d.replace(/\D/g, ""))) && "Telefon numarası eksik görünüyor. Örnek: 0532 000 00 00"; },
    kvkk: () => !alan.kvkk.checked && "Göndermek için aydınlatma metnini okuduğunu işaretle."
  };
  const girisler = (ad) => (ad === "bedenler" ? bedenler.map((x) => x.giris).filter((g) => !g.disabled) : [alan[ad]]);
  const hatali = new Set();
  function goster(ad, metin) {
    const yer = form.querySelector(`[data-hata="${ad}"]`);
    if (!yer) return false;
    yer.textContent = metin || "";
    hatali[metin ? "add" : "delete"](ad);
    girisler(ad).forEach((g) => (metin ? g.setAttribute("aria-invalid", "true") : g.removeAttribute("aria-invalid")));
    return !metin;
  }
  const denetle = (ad) => goster(ad, kurallar[ad]());
  const ilkHata = () => form.querySelector('[aria-invalid="true"]:not(:disabled)')?.focus();

  // Hata yazıldıktan sonra kişi düzelttikçe silinir; henüz dokunulmamış alana hata yazılmaz.
  form.addEventListener("input", (olay) => {
    const g = olay.target;
    if (g.name.startsWith("adet-") && /\D/.test(g.value)) {
      g.value = g.value.replace(/\D.*/, "");
      bul("beden-notu").textContent = "Adedi tam sayı olarak yaz.";
    }
    if (g.name === "kalip") bedenleriKur();
    const ad = g.name.startsWith("adet-") ? "bedenler" : g.name;
    if ((hatali.has(ad) || (ad === "bedenler" && fazla())) && kurallar[ad]) denetle(ad); // fazla adet beklemeden söylenir
    ozetle();
    sakla();
  });
  for (const ad of ["teslim", "ad", "eposta", "telefon"]) alan[ad].addEventListener("change", () => { if (alan[ad].value.trim()) denetle(ad); });

  /* --- Gönderim ------------------------------------------------------------ */
  const mesaj = () => [
    "Merhaba, teklif almak istiyorum.",
    `${urun().name}, ${renk().name}, ${baskiAdi()}`,
    `Adet: ${toplam()} (${dagilim()})`,
    tarih() && `Teslim: ${tarih()}`,
    alan.aciklama.value.trim()
  ].filter(Boolean).join("\n");
  const sorunYaz = (metin, whatsapp) => {
    sorun.textContent = metin;
    yedek.hidden = !whatsapp;
    if (whatsapp) yedek.href = WHATSAPP + encodeURIComponent(mesaj());
  };

  // Aynı talep iki kez kaydedilmesin diye gönderimin anahtarı vardır; bir alan değişince talep de yenidir.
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
    const eskiHata = hatali.has("tasarim");
    await okuma; // seçilen dosya hâlâ okunuyorsa beklenir
    if (!eskiHata && hatali.has("tasarim")) { dugme.removeAttribute("aria-disabled"); dugme.textContent = "Teklif iste"; ilkHata(); return; }
    try {
      const yanit = await fetch("/api/teklif", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kalip: alan.kalip.value, renk: alan.renk.value, baski: alan.baski.value,
          bedenler: Object.fromEntries(secilenler().map((x) => [x.b, Number(x.giris.value)])),
          teslim: alan.teslim.value, aciklama: alan.aciklama.value,
          ad: alan.ad.value, eposta: alan.eposta.value, telefon: alan.telefon.value,
          ...(tasarim ? { tasarim: { ad: tasarim.ad, veri: tasarim.adres.slice(tasarim.adres.indexOf(",") + 1) } } : {}),
          anahtar, kvkk: alan.kvkk.checked, kampanya: alan.kampanya.checked, web_sitesi: alan.web_sitesi.value
        }),
        signal: AbortSignal.timeout(tasarim ? 90000 : 15000)
      });
      const veri = await yanit.json().catch(() => null);
      if (yanit.status === 201 && veri?.no) {
        bul("no").textContent = veri.no;
        bul("dosya").href = WHATSAPP + encodeURIComponent(`Merhaba, ${veri.no} numaralı teklif talebimin tasarımını gönderiyorum.`);
        bul("dosya").hidden = Boolean(tasarim);
        bul("dosya-notu").textContent = tasarim ? "Tasarım dosyan da talebinle birlikte ulaştı." : "Logon ya da çizimin varsa WhatsApp'tan gönder. Kayıt numaran mesajda hazır yazar.";
        anahtar = yeniAnahtar();
        sessionStorage.removeItem(ANAHTAR);
        if (justAi) { TasarimTasi.sil(); history.replaceState(null, "", "teklif.html"); }
        form.hidden = true;
        onay.hidden = false;
        onay.focus();
        onay.scrollIntoView({ block: "center" });
      } else if (veri?.hatalar) {
        const yazilan = Object.entries(veri.hatalar).filter(([ad, metin]) => { goster(ad, metin); return hatali.has(ad); });
        if (yazilan.length) ilkHata();
        else sorunYaz(Object.values(veri.hatalar)[0], true);
      } else sorunYaz(veri?.mesaj || "Talebin şu an kaydedilemedi. Seçimlerin duruyor.", true);
    } catch {
      sorunYaz("Bağlantı kurulamadı, talebin gönderilmedi. Seçimlerin duruyor.", true);
    } finally {
      dugme.removeAttribute("aria-disabled");
      dugme.textContent = "Teklif iste";
    }
  });

  // Yeni talepte ürün seçimi sıfırlanır; ad ve iletişim bilgisi durur.
  bul("yeni-talep").addEventListener("click", () => {
    bedenler.forEach((x) => { x.giris.value = ""; });
    alan.aciklama.value = "";
    dosyayiKaldir();
    alan.teslim.value = "";
    ozetle();
    onay.hidden = true;
    form.hidden = false;
    form.querySelector('[name="kalip"]:checked').focus();
  });

  bedenleriKur();
  ozetle();
  // Tarayıcı, geri dönülen sayfada alanları sonradan kendisi doldurur; seçim ve özet yeniden eşitlenir.
  addEventListener("pageshow", () => {
    const s = oku();
    if (!s || form.hidden) return;
    uygula(s);
    bedenleriKur();
    ozetle();
  });
  sakla();
  if (justAi) okuma = justAiTasarimi();
})();
