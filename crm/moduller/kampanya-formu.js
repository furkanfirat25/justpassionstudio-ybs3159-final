// Yeni kampanya penceresi: solda bilgiler, sağda mesajın telefondaki hâli ve kaç kişiye gidebileceği. Kaydetmek mesaj göndermez.
import { el, simge, hataBildirimi, formAlani, sayi } from "../ortak.js";
import { kampanyaTelefonu } from "./kampanya-telefonu.js";

let sira = 0;

export async function kampanyaFormu({ api, acildi, hedef = "hepsi" }) {
  const s = await api("kampanya-secenek"), id = `kampanya-form-${++sira}`, anahtar = `${Date.now()}-${Math.random()}`;
  const alanKur = (ad, etiket, girdi, not) => {
    const hata = el("p", { class: "alan__hata", id: `${id}-${ad}-hata`, hidden: true });
    girdi.id = `${id}-${ad}`;
    girdi.setAttribute("aria-describedby", hata.id);
    return { kok: el("div", { class: `alan kamp-form__${ad}` }, el("label", { for: girdi.id }, etiket), girdi, not ?? null, hata), girdi, hataYaz: (m) => { hata.textContent = m; hata.hidden = !m; if (m) girdi.setAttribute("aria-invalid", "true"); else girdi.removeAttribute("aria-invalid"); } };
  };
  const secim = (ad, etiket, secenekler, secili, degisince) => alanKur(ad, etiket, el("select", { class: "alan__girdi", onchange: degisince }, secenekler.map(([v, metin]) => el("option", { value: v, selected: String(v) === String(secili) }, metin))));
  const kalan = el("p", { class: "kamp-form__kalan" }), onizleme = el("div", { class: "kamp-form__telefon" }), kisi = el("p", { class: "kamp-form__kisi", role: "status" });
  const alanlar = {
    ad: formAlani({ etiket: "Kampanyanın adı", ad: "ad", autocomplete: "off", maxlength: 80, placeholder: "Örneğin Kış hoodie'leri", oninput: () => onizle() }),
    kanal: secim("kanal", "Kanal", Object.entries(s.kanallar), "whatsapp", () => { onizle(); say(); }),
    hedef: secim("hedef", "Kime?", Object.entries(s.hedefler), hedef, () => say()),
    mesaj: alanKur("mesaj", "Mesaj", el("textarea", { class: "alan__girdi", rows: 4, maxlength: s.enCokMesaj, placeholder: "Müşterinin okuyacağı metin", oninput: () => onizle() }), kalan),
    gorsel: secim("gorsel", "Fotoğraf", [["", "Fotoğrafsız"], ...s.gorseller.map((g) => [g.id, g.ad])], "", () => onizle()),
    gun: secim("gun", "Kaç gün içindeki sipariş sayılsın?", s.sureler.map((g) => [g, `${g} gün`]), 14, () => {}),
    ...(s.tutar ? { maliyet: formAlani({ etiket: "Maliyet, ₺ (isteğe bağlı)", ad: "maliyet", autocomplete: "off", inputmode: "decimal", placeholder: "Bilmiyorsan boş bırak" }) } : {})
  };
  for (const a of Object.values(alanlar)) a.girdi.addEventListener("input", () => a.hataYaz("")); // düzeltilen alanın uyarısı kalkar
  const deger = (ad) => alanlar[ad].girdi.value;
  function onizle() {
    const sms = deger("kanal") === "sms";
    alanlar.gorsel.girdi.disabled = sms; // SMS fotoğraf taşımaz
    kalan.textContent = `${sayi([...deger("mesaj")].length)} / ${s.enCokMesaj}${sms ? ". SMS'te fotoğraf olmaz." : ""}`;
    onizleme.replaceChildren(kampanyaTelefonu({ kanal: deger("kanal"), kanalAdi: s.kanallar[deger("kanal")], ad: deger("ad").trim(), mesaj: deger("mesaj").trim(), gorsel: sms ? null : s.gorseller.find((g) => g.id === deger("gorsel"))?.yol }));
  }
  let istek = 0;
  async function say() {
    const bu = ++istek;
    let h = null;
    try { h = await api(`kampanya-hedef?kanal=${deger("kanal")}&hedef=${deger("hedef")}`); } catch { /* sayı alınamazsa kaydetme yine çalışır */ }
    if (bu !== istek) return;
    kisi.replaceChildren(...(h ? [el("b", {}, `${sayi(h.izinli)} kişi`), ` listeye girer. ${h.izinsiz ? `${sayi(h.izinsiz)} kişi ${s.kanallar[h.kanal]} izni vermediği için girmez.` : "Bu grupta izinsiz kişi yok."} Kaydetmek mesaj göndermez.`] : ["Kişi sayısı alınamadı."]));
  }
  // "1.250,50" ve "1250" kabul edilir; okunamayan değer NaN olur, sunucu onu reddeder.
  const kurus = (m) => { const d = m.replace(/[\s₺]/g, ""); if (!d) return null; return /^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(d) ? Math.round(Number(d.replaceAll(".", "").replace(",", ".")) * 100) : "okunamadi"; };
  const uyari = el("div", { class: "kayit__uyari" }), gonder = el("button", { class: "dugme dugme--dolu" }, "Listeyi hazırla"), p = el("dialog", { class: "sip-form kamp-form", "aria-labelledby": `${id}-baslik`, onclose: () => p.remove() });
  p.append(el("form", {
    novalidate: true,
    onsubmit: async (o) => {
      o.preventDefault();
      if (gonder.getAttribute("aria-disabled")) return;
      gonder.setAttribute("aria-disabled", "true");
      uyari.replaceChildren();
      let no = 0;
      try {
        ({ no } = await api("kampanya-ac", { anahtar, ad: deger("ad"), kanal: deger("kanal"), hedef: deger("hedef"), mesaj: deger("mesaj"), gorsel: deger("gorsel") || null, gun: Number(deger("gun")), ...(s.tutar ? { maliyet: kurus(deger("maliyet")) } : {}) }));
      } catch (e) {
        for (const [ad, a] of Object.entries(alanlar)) a.hataYaz(e.alanlar?.[ad] ?? "");
        const ilk = Object.keys(alanlar).find((ad) => e.alanlar?.[ad]);
        if (ilk) alanlar[ilk].girdi.focus(); else uyari.replaceChildren(hataBildirimi(e.message));
      }
      gonder.removeAttribute("aria-disabled");
      if (no) { p.close(); await acildi(no); }
    }
  }, el("header", {}, el("h2", { id: `${id}-baslik` }, "Yeni kampanya"), el("button", { class: "sip-kapat", type: "button", "aria-label": "Kapat", onclick: () => p.close() }, simge("iptal"))), uyari,
    el("div", { class: "kamp-form__govde" }, el("div", { class: "kamp-form__alanlar" }, Object.values(alanlar).map((a) => a.kok)), onizleme),
    el("footer", {}, kisi, gonder)));
  onizle();
  say();
  document.body.append(p);
  p.showModal();
  alanlar.ad.girdi.focus();
}
