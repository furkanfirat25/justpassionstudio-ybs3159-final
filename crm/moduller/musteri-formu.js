// Müşteri ekleme ve düzenleme penceresi ile arşiv onayı. Alan kuralları sunucudadır (kurallar/musteri.mjs); hatalar alanın altına yazılır.
import { el, simge, formAlani, hataBildirimi, sayi, lira } from "../ortak.js";
import { kimdir } from "./musteri-karti.js";

const SIMGE = { birey: "birey", topluluk: "musteriler", marka: "siparisler", kurum: "kurum" };
export const turSimgesi = (tur) => simge(SIMGE[tur] ?? "birey");

function pencere(sinif, basligi) {
  const p = el("dialog", { class: sinif, "aria-labelledby": basligi, onclose: () => p.remove() });
  return p;
}
const ac = (p) => { document.body.append(p); p.showModal(); };

function secim({ etiket, ad, secenekler, secili, simgeli, degisince }) {
  const hataId = `${ad}-hata`, hata = el("p", { class: "alan__hata", id: hataId, hidden: true });
  const kok = el("fieldset", { class: "secenekler", "aria-describedby": hataId }, el("legend", {}, etiket),
    el("div", {}, Object.entries(secenekler).map(([id, metin]) => el("label", {}, el("input", { type: "radio", name: ad, value: id, checked: id === secili, onchange: degisince }), el("span", {}, simgeli ? turSimgesi(id) : null, metin)))), hata);
  return { kok, girdi: kok.querySelector("input"), hataYaz: (metin) => { hata.textContent = metin; hata.hidden = !metin; } };
}

// m yoksa yeni müşteri. kaydet(govde) sunucuya yazar; alan hatasında e.alanlar gelir.
export function musteriFormu({ m: satir, kart, veri, sehirler, kaydet }) {
  const m = satir && { ...satir, ...kart }; // düzenlemede sunucudan yeni gelen bilgiler geçerlidir
  const p = pencere("kayit", "kayit-baslik"), liste = "sehir-listesi";
  const onizleme = el("div", { class: "kayit__onkart" });
  const ciz = () => {
    const d = oku();
    onizleme.replaceChildren(
      el("span", { class: "kart__simge" }, turSimgesi(d.tur)),
      el("div", {}, el("strong", {}, d.ad.trim() || (m ? m.ad : "Yeni müşteri")), el("span", {}, kimdir(d, veri.turler) || "Türü ve şehri seçilmedi")),
      el("p", {}, veri.tutar ? lira(m?.harcama ?? 0) : `${sayi(m?.siparis ?? 0)} sipariş`), el("span", {}, m?.siparis ? `${sayi(m.siparis)} sipariş` : "Son sipariş —"));
  };
  const alan = {
    ad: formAlani({ etiket: "Ad, topluluk ya da kurum adı", ad: "ad", autocomplete: "off", maxlength: 80, value: m?.ad, oninput: () => ciz() }),
    tur: secim({ etiket: "Tür", ad: "tur", secenekler: veri.turler, secili: m?.tur ?? "birey", simgeli: true, degisince: () => ciz() }),
    // Siteden gelen kaydın kaynağı değişmez, elle de "Site" seçilemez; kural sunucudadır.
    kaynak: secim({ etiket: "Bizi nereden buldu?", ad: "kaynak", secenekler: Object.fromEntries(Object.entries(veri.kaynaklar).filter(([id]) => (id === "site") === (m?.kaynak === "site"))), secili: m?.kaynak ?? "dukkan" }),
    sehir: formAlani({ etiket: "Şehir (isteğe bağlı)", ad: "sehir", autocomplete: "off", maxlength: 40, list: liste, value: m?.sehir, oninput: () => ciz() }),
    telefon: formAlani({ etiket: "Telefon (isteğe bağlı)", ad: "telefon", type: "tel", autocomplete: "off", maxlength: 25, value: m?.telefon }),
    eposta: formAlani({ etiket: "E-posta (isteğe bağlı)", ad: "eposta", type: "email", autocomplete: "off", spellcheck: "false", maxlength: 120, value: m?.eposta })
  };
  const uyari = el("div", { class: "kayit__uyari" });
  const gonder = el("button", { class: "dugme dugme--dolu" }, m ? "Değişiklikleri kaydet" : "Müşteriyi ekle");
  const form = el("form", { class: "kayit__form", novalidate: true },
    uyari,
    alan.ad.kok, alan.tur.kok,
    el("div", { class: "kayit__cift" }, alan.sehir.kok, alan.telefon.kok), alan.eposta.kok, alan.kaynak.kok,
    el("datalist", { id: liste }, sehirler.map((s) => el("option", { value: s }))),
    el("div", { class: "kayit__alt" }, el("button", { class: "dugme dugme--cizgi", type: "button", onclick: () => p.close() }, "Vazgeç"), gonder));
  const oku = () => Object.fromEntries(new FormData(form));
  form.addEventListener("submit", async (o) => {
    o.preventDefault();
    if (gonder.getAttribute("aria-disabled")) return;
    gonder.setAttribute("aria-disabled", "true");
    uyari.replaceChildren();
    try {
      await kaydet({ ...oku(), ...(m ? { no: m.no, surum: kart.surum } : {}) });
      p.close();
    } catch (e) {
      for (const [ad, a] of Object.entries(alan)) a.hataYaz(e.alanlar?.[ad] ?? "");
      const ilk = Object.keys(alan).find((ad) => e.alanlar?.[ad]);
      if (ilk) alan[ilk].girdi.focus(); else uyari.replaceChildren(hataBildirimi(e.message));
    }
    gonder.removeAttribute("aria-disabled");
  });
  p.append(
    el("div", { class: "kayit__yan" },
      el("h2", { id: "kayit-baslik" }, m ? "Müşteriyi düzenle" : "Yeni müşteri"),
      onizleme,
      el("p", { class: "kayit__no" }, simge("yetki"), m ? `Kayıt no K-${m.no}, değişmez` : "Numarası kaydedince verilir, sonra değişmez"),
      el("p", {}, m ? "Harcama ve sipariş sayısı siparişlerden hesaplanır." : "Harcama, ilk siparişi onaylanınca başlar.")),
    form);
  ciz();
  ac(p);
  alan.ad.girdi.focus();
  return p;
}

export function onayPenceresi({ baslik, metin, ozet = null, dugme, is }) {
  const p = pencere("kayit kayit--onay", "onay-baslik"), uyari = el("div", { class: "kayit__uyari" });
  const evet = el("button", {
    class: "dugme dugme--dolu", type: "button",
    onclick: async () => {
      if (evet.getAttribute("aria-disabled")) return;
      evet.setAttribute("aria-disabled", "true");
      try { await is(); p.close(); } catch (e) { uyari.replaceChildren(hataBildirimi(e.message)); evet.removeAttribute("aria-disabled"); }
    }
  }, dugme);
  p.append(el("div", { class: "kayit__form" },
    el("h2", { id: "onay-baslik" }, baslik),
    el("p", {}, metin),
    ozet,
    uyari,
    el("div", { class: "kayit__alt" }, el("button", { class: "dugme dugme--cizgi", type: "button", autofocus: true, onclick: () => p.close() }, "Vazgeç"), evet)));
  ac(p);
}

export const arsivOnayi = ({ m, tutar, arsivle }) => onayPenceresi({
  baslik: `${m.ad} arşivlensin mi?`, metin: "Aktif listeden kalkar. Geçmiş siparişleri silinmez, satış rakamları değişmez.", dugme: "Arşivle", is: arsivle,
  ozet: el("dl", { class: "kayit__ozet" },
    el("div", {}, el("dt", {}, "Korunan sipariş"), el("dd", {}, sayi(m.siparis))),
    tutar ? el("div", {}, el("dt", {}, "Korunan harcama"), el("dd", {}, lira(m.harcama))) : null)
});

export const izinOnayi = ({ ad, kanal, kapat }) => onayPenceresi({
  baslik: `${kanal} izni kapatılsın mı?`, metin: `${ad} bundan sonra bu kanaldaki kampanyaların listesine girmez. İzni buradan yeniden açamazsın, müşterinin sitedeki formda yeniden onay vermesi gerekir.`, dugme: "İzni kapat", is: kapat
});
