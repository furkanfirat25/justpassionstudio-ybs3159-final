// Yedek bölümü: bütün kayıtları tek dosyaya indirir, dosyayı önce karşılaştırıp sonra geri yükler. Denetimin tamamı sunucudadır.
import { el, simge, pencereAc, sayi, lira, tarih } from "../ortak.js";

const DOKUNMATIK = matchMedia("(pointer: coarse)");
const RAKAMLAR = [["musteri", "Müşteri"], ["siparis", "Sipariş"], ["satis", "Net satış, bütün zamanlar"], ["teklif", "Teklif"], ["mesaj", "Mesaj"], ["talep", "Destek talebi"], ["kampanya", "Kampanya"], ["dosya", "Yüklenen tasarım"]];
const yaz = (id, n) => (id === "satis" ? lira(n) : sayi(n));
const boy = (bayt) => (bayt < 1e6 ? `${sayi(Math.max(1, Math.round(bayt / 1e3)))} KB` : `${sayi(bayt / 1e6, 1)} MB`);
const GUN = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" });

export async function yedekCiz({ api, gecis }) {
  let ozet = await api("yedek-ozet");
  const sonuc = el("div", { class: "yedek__sonuc", role: "region", "aria-label": "Seçilen yedek", tabindex: "-1" });
  const alt = el("div", { class: "kirilimlar yedek__alt", hidden: true }, sonuc);
  const goster = (...p) => { sonuc.replaceChildren(...p.filter(Boolean)); alt.hidden = false; sonuc.focus({ preventScroll: true }); sonuc.scrollIntoView({ block: "nearest" }); };

  const baslik = el("h2"), basligiYaz = () => { baslik.textContent = `${sayi(ozet.musteri)} müşteri, ${sayi(ozet.siparis)} sipariş tek dosyada`; };
  basligiYaz();

  /* --- İndirme --- */
  const indirNotu = el("p", { class: "yedek__not", role: "status" }, "Müşterilerin telefonu ve e-postası da dosyadadır, yalnızca sende duran bir yere koy.");
  const indir = el("button", { class: "dugme yedek__ana", type: "button", onclick: async () => {
    if (indir.disabled) return;
    indir.disabled = true;
    try {
      const icerik = new Blob([JSON.stringify(await api("yedek"))], { type: "application/json" }), adres = URL.createObjectURL(icerik);
      const ad = `justpassion-yedek-${GUN.format(new Date()).replace(" ", "-").replace(":", "")}.json`;
      el("a", { href: adres, download: ad }).click();
      setTimeout(() => URL.revokeObjectURL(adres), 10000);
      indirNotu.textContent = `${ad} indirildi, ${boy(icerik.size)}. İçinde telefon ve e-posta var, yalnızca sende dursun.`;
    } catch (e) { indirNotu.textContent = `Yedek alınamadı. ${e.message}`; }
    indir.disabled = false;
  } }, simge("indir"), "Yedeği indir");

  /* --- Geri yükleme --- */
  const secNotu = el("p", { class: "yedek__not", role: "status" }, "Dosya önce denetlenir. Sen onaylamadan hiçbir kayıt değişmez.");
  const girdi = el("input", { type: "file", accept: ".json,application/json", "aria-label": "Yedek dosyası seç", onchange: () => { if (girdi.files[0]) oku(girdi.files[0]); } });
  const sec = el("label", { class: "yedek__sec" }, girdi, simge("arsiv"), el("span", {}, el("b", {}, "Yedek dosyasını seç"), DOKUNMATIK.matches ? null : el("small", {}, "ya da buraya bırak")));
  for (const olay of ["dragenter", "dragover"]) sec.addEventListener(olay, (o) => { o.preventDefault(); sec.classList.add("yedek__sec--uzerinde"); });
  for (const olay of ["dragleave", "drop"]) sec.addEventListener(olay, () => sec.classList.remove("yedek__sec--uzerinde"));
  sec.addEventListener("drop", (o) => { o.preventDefault(); if (o.dataTransfer.files[0]) oku(o.dataTransfer.files[0]); });

  const sorunlu = (ad, mesaj, sorunlar = [], hepsi = 0) => goster(
    el("div", { class: "yedek__durum yedek__durum--red" }, simge("sikayet"), el("div", {}, el("h3", {}, mesaj), el("p", {}, ad))),
    sorunlar.length ? el("ol", { class: "yedek__sorunlar" }, sorunlar.map((s) => el("li", {}, el("b", {}, s.yer), el("span", {}, s.sorun)))) : null,
    hepsi > sorunlar.length ? el("p", { class: "yedek__not" }, `${sayi(hepsi - sorunlar.length)} sorun daha var.`) : null,
    el("p", {}, "Başka bir yedek dosyası seç. Dosyayı elle değiştirdiysen ilk indirdiğin hâlini kullan."));

  let calisiyor = false;
  async function oku(dosya) {
    if (calisiyor) return;
    calisiyor = true;
    girdi.disabled = true;
    secNotu.textContent = `${dosya.name} denetleniyor.`;
    try {
      let yedek;
      try { yedek = JSON.parse(await dosya.text()); } catch { sorunlu(dosya.name, "Bu dosya okunamadı. Kayıtların değişmedi."); return; }
      const y = await api("yedek-dene", { yedek });
      karsilastir(dosya.size, yedek, y);
    } catch (e) { sorunlu(dosya.name, e.message, e.ek?.sorunlar, e.ek?.sayi); } finally {
      calisiyor = false;
      girdi.disabled = false;
      girdi.value = ""; // aynı dosya yeniden seçilebilsin
      secNotu.textContent = "Dosya önce denetlenir. Sen onaylamadan hiçbir kayıt değişmez.";
    }
  }

  const tablo = (simdi, dosyada, basliklar = ["Şu an", "Yedekte"]) => el("table", { class: "yedek__tablo" },
    el("caption", { class: "gizli" }, "Şu anki kayıtlar ile yedekteki kayıtların karşılaştırması"),
    el("thead", {}, el("tr", {}, ["Kayıt", ...basliklar, "Fark"].map((b) => el("th", { scope: "col" }, b)))),
    el("tbody", {}, RAKAMLAR.map(([id, ad]) => {
      const fark = dosyada[id] - simdi[id];
      return el("tr", { class: fark ? "yedek__degisen" : null }, el("th", { scope: "row" }, ad), el("td", {}, yaz(id, simdi[id])), el("td", {}, yaz(id, dosyada[id])),
        el("td", {}, fark ? `${fark > 0 ? "+" : "−"}${yaz(id, Math.abs(fark))}` : "Aynı"));
    })));

  // "3 kayıt silinir, 1 kayıt eski hâline döner": adetler aynı kalsa da içeriği değişen kayıtlar burada görünür.
  const farkSozu = (f) => [[f.silinecek, "silinir"], [f.gelecek, "geri gelir"], [f.donecek, "eski hâline döner"]].filter(([n]) => n).map(([n, soz]) => `${sayi(n)} kayıt ${soz}`).join(", ");

  // Yanlış yedeğe dönüldüyse önceki kayıtlar aynı karşılaştırmadan geçerek geri yüklenir.
  const geriAl = (onceki) => { const d = el("button", { class: "dugme dugme--cizgi", type: "button", onclick: async () => {
    d.disabled = true;
    try { karsilastir(JSON.stringify(onceki).length, onceki, await api("yedek-dene", { yedek: onceki })); } catch (e) { sorunlu("Önceki kayıtlar", e.message, e.ek?.sorunlar, e.ek?.sayi); }
  } }, simge("geri"), "Önceki kayıtlara dön"); return d; };

  function karsilastir(bayt, yedek, { alindi, simdi, dosyada, fark, imza }) {
    const ayni = !farkSozu(fark);
    ozet = simdi;
    basligiYaz();
    const don = el("button", { class: "dugme dugme--dolu", type: "button", onclick: () => onay() }, simge("geri"), "Bu yedeğe dön");
    goster(
      el("div", { class: "yedek__durum" }, simge("tik"), el("div", {},
        el("h3", {}, ayni ? "Yedek, şu anki kayıtlarla aynı" : "Dosya sağlam, yüklenebilir"),
        el("p", {}, `${tarih(alindi)} tarihli yedek, ${boy(bayt)}`))),
      ayni ? null : el("p", { class: "yedek__fark" }, `Bu yedeğe dönersen ${farkSozu(fark)}.`),
      tablo(simdi, dosyada),
      dosyada.ayiklanan ? el("p", { class: "yedek__not" }, `Bir yıllık saklama süresi dolan ${sayi(dosyada.ayiklanan)} kayıt yedekte olsa da geri gelmez.`) : null,
      ayni ? el("p", { class: "yedek__not" }, "Geri yüklemeye gerek yok.") : don);

    function onay() {
      const hata = el("p", { class: "alan__hata", role: "alert", hidden: true });
      const evet = el("button", { class: "dugme dugme--dolu", type: "button", onclick: async () => {
        if (evet.disabled) return;
        evet.disabled = true;
        evet.textContent = "Yükleniyor";
        try {
          const onceki = await api("yedek"), y = await api("yedek-yukle", { yedek, imza });
          ozet = y.ozet;
          basligiYaz();
          p.close();
          goster(
            el("div", { class: "yedek__durum" }, simge("tik"), el("div", {}, el("h3", {}, "Kayıtlar yedekteki hâline döndü"), el("p", {}, "Panel, profiller ve analitik bu kayıtlardan yeniden hesaplanır."))),
            tablo(simdi, y.ozet, ["Önce", "Şimdi"]),
            el("div", { class: "yedek__dugmeler" }, el("a", { class: "dugme dugme--dolu", href: "#/panel" }, "Yönetici Paneli'ni aç"), geriAl(onceki)),
            el("p", { class: "yedek__not" }, "Yüklemeden önceki kayıtların kopyası atölye bilgisayarında da duruyor: ", el("b", {}, `database/yedekler/${y.kopya}`)));
        } catch (e) { hata.textContent = e.message; hata.hidden = false; evet.disabled = false; evet.textContent = "Evet, yedeği yükle"; }
      } }, "Evet, yedeği yükle");
      const p = pencereAc({ baslik: "Bu yedeğe dönülsün mü?", icerik: el("div", { class: "yedek__onay" },
        el("p", {}, `Şu anki bütün kayıtların yerini ${tarih(alindi)} tarihli yedek alır. O tarihten sonra eklenen kayıtlar silinir, yapılan değişiklikler geri alınır.`),
        el("p", { class: "yedek__fark" }, `${farkSozu(fark)}.`),
        el("p", {}, "Önce şu anki kayıtların bir kopyası atölye bilgisayarına yazılır. Çalışan hesapları ve şifreler değişmez."), hata, el("div", { class: "yedek__dugmeler" }, evet, el("button", { class: "dugme dugme--cizgi", type: "button", onclick: () => p.close() }, "Vazgeç"))) });
    }
  }

  return [
    el("div", { class: "sahne yedek" }, gecis,
      el("div", { class: "yedek__baslik" }, baslik, el("p", {}, "Bilgisayar bozulursa ya da yanlış bir şey silinirse buradan geri dönersin.")),
      el("div", { class: "yedek__ikili" },
        el("section", { "aria-labelledby": "yedek-al" }, el("h3", { id: "yedek-al" }, "Yedek al"), indir,
          el("div", { class: "yedek__icinde" }, el("p", {}, el("b", {}, "İçinde: "), "müşteri, sipariş, teklif, mesaj, destek, kampanya ve tasarımlar"), el("p", {}, el("b", {}, "İçinde yok: "), "çalışan hesapları ve şifreler"), indirNotu)),
        el("section", { "aria-labelledby": "yedek-don" }, el("h3", { id: "yedek-don" }, "Yedekten dön"), sec, secNotu))),
    alt
  ];
}
