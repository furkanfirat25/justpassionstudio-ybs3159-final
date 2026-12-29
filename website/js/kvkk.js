/* KVKK aydınlatma metni, bağlantısına basılan sayfada pencere olarak açılır (alt bilgi, asistan ve WhatsApp penceresi).
   Metnin tek kaynağı iletisim.html içindeki #kvkk-metni bölümüdür; alınamazsa bağlantı o sayfaya gider.
   Görünüşü style.css §8o'dadır. */
(() => {
  if (!HTMLDialogElement.prototype.showModal) return;
  let metin; // bir kez alınır

  async function metniAl(adres) {
    const y = await fetch(adres, { signal: AbortSignal.timeout(6000) });
    const m = new DOMParser().parseFromString(await y.text(), "text/html").querySelector("#kvkk-metni .flow");
    if (!y.ok || !m) throw new Error("metin yok");
    return document.importNode(m, true);
  }

  function pencereAc() {
    const pencere = document.createElement("dialog"), baslik = document.createElement("h2"), kapat = document.createElement("button"), govde = document.createElement("div");
    pencere.className = "wp-pencere kvkk-pencere";
    pencere.setAttribute("aria-labelledby", "kvkk-baslik");
    baslik.id = "kvkk-baslik";
    baslik.tabIndex = -1;
    baslik.textContent = "KVKK aydınlatma metni";
    kapat.className = "wp-pencere__kapat";
    kapat.type = "button";
    kapat.setAttribute("aria-label", "Kapat");
    kapat.textContent = "×";
    govde.className = "kvkk-pencere__metin";
    govde.tabIndex = 0; // klavyeyle kaydırılır
    govde.setAttribute("role", "region");
    govde.setAttribute("aria-labelledby", "kvkk-baslik");
    govde.append(metin.cloneNode(true));
    pencere.append(baslik, kapat, govde);
    kapat.addEventListener("click", () => pencere.close());
    pencere.addEventListener("click", (o) => { if (o.target === pencere) pencere.close(); });
    pencere.addEventListener("close", () => pencere.remove());
    document.body.append(pencere);
    pencere.showModal();
    baslik.focus();
  }

  document.addEventListener("click", async (o) => {
    const bag = o.target.closest?.('a[href$="iletisim.html#kvkk-metni"]');
    if (!bag || o.defaultPrevented || o.ctrlKey || o.metaKey || o.shiftKey) return;
    o.preventDefault();
    try { metin ??= await metniAl(bag.href.split("#")[0]); } catch { location.href = bag.href; return; }
    if (!document.querySelector(".kvkk-pencere")) pencereAc();
  });
})();
