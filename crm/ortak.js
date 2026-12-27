// Ekranların ortak parçaları. Metinler textContent ile yazılır; siteden gelen ad ya da mesaj HTML olarak çalışamaz.

export function el(etiket, ozellik = {}, ...cocuklar) {
  const e = document.createElement(etiket);
  for (const [ad, deger] of Object.entries(ozellik)) {
    if (deger == null || deger === false) continue;
    if (ad.startsWith("on")) e.addEventListener(ad.slice(2), deger);
    else e.setAttribute(ad, deger === true ? "" : deger);
  }
  e.append(...cocuklar.flat().filter((c) => c != null));
  return e;
}

export function simge(ad) {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("class", "simge");
  s.setAttribute("aria-hidden", "true");
  const u = document.createElementNS("http://www.w3.org/2000/svg", "use");
  u.setAttribute("href", `/crm/simgeler.svg#${ad}`);
  s.append(u);
  return s;
}

let sayac = 0;
const kimlik = (on) => `${on}-${++sayac}`;

/* --- Durumlar --------------------------------------------------------------- */
export const yukleniyor = (metin = "Yükleniyor") => el("p", { class: "yukleniyor", role: "status" }, metin);

// Boş ekran iki şey söyler: burada ne görünecek, şimdi ne yapılabilir.
export const bosDurum = ({ baslik, metin, eylemler = [] }) => el("div", { class: "bos" },
  baslik && el("p", { class: "bos__baslik" }, baslik),
  el("p", {}, metin),
  eylemler.length ? el("div", { class: "bos__eylemler" }, eylemler) : null);

export const hataBildirimi = (metin, yeniden) => el("div", { class: "hata", role: "alert" },
  el("p", {}, metin),
  yeniden && el("button", { class: "dugme dugme--cizgi", type: "button", onclick: yeniden }, "Yeniden dene"));

export const rozet = (metin, vurgulu = false) => el("span", { class: vurgulu ? "rozet rozet--vurgulu" : "rozet" }, metin);

/* --- Yüzeyler --------------------------------------------------------------- */
export const bolum = (baslik, ...icerik) => el("section", { class: "bolum" }, el("h2", {}, baslik), icerik);

// Değer kayıtlardan hesaplanır; hesap yoksa sayı yerine "Hesap yok" yazar.
export const kpiKarti = ({ ad, deger, aciklama }) => el("div", { class: "kpi" },
  el("p", { class: "kpi__ad" }, ad),
  el("p", { class: "kpi__deger" }, deger ?? "Hesap yok"),
  aciklama && el("p", { class: "kpi__aciklama" }, aciklama));

// Grafiğin çerçevesi: başlık, çizim ya da boş durum ve altında kaynağı anlatan not.
export const grafikAlani = ({ baslik, icerik, not }) => el("figure", { class: "bolum grafik" },
  el("figcaption", {}, el("h2", {}, baslik)), icerik, not && el("p", { class: "grafik__not" }, not));

/* --- Veri tablosu ----------------------------------------------------------- */
// sutunlar: [{ ad, deger: (kayit) => metin ya da öğe }]. İlk sütun satır başlığıdır. Dar alanda her satır karta döner.
export function veriTablosu({ baslik, sutunlar, kayitlar }) {
  const id = kimlik("tablo");
  return el("div", { class: "tablo", tabindex: "0", role: "region", "aria-labelledby": id },
    el("table", {},
      el("caption", { id }, baslik),
      el("thead", {}, el("tr", {}, sutunlar.map((s) => el("th", { scope: "col" }, s.ad)))),
      el("tbody", {}, kayitlar.map((k) => el("tr", {}, sutunlar.map((s, i) =>
        el(i ? "td" : "th", i ? { "data-etiket": s.ad } : { scope: "row" }, s.deger(k))))))));
}

/* --- Form ------------------------------------------------------------------- */
export function formAlani({ etiket, ad, ...ozellik }) {
  const id = kimlik("alan");
  const hata = el("p", { class: "alan__hata", id: `${id}-hata`, hidden: true });
  const girdi = el("input", { class: "alan__girdi", id, name: ad, "aria-describedby": hata.id, ...ozellik });
  const hataYaz = (metin) => {
    hata.textContent = metin;
    hata.hidden = !metin;
    if (metin) girdi.setAttribute("aria-invalid", "true"); else girdi.removeAttribute("aria-invalid");
  };
  return { kok: el("div", { class: "alan" }, el("label", { for: id }, etiket), girdi, hata), girdi, hataYaz };
}

export function arama({ etiket, degisince }) {
  const id = kimlik("arama");
  const girdi = el("input", { class: "alan__girdi", id, type: "search", autocomplete: "off", oninput: () => degisince(girdi.value) });
  return { kok: el("div", { class: "alan" }, el("label", { for: id }, etiket), girdi), girdi };
}

export function filtre({ etiket, secenekler, degisince }) {
  const id = kimlik("filtre");
  const secim = el("select", { class: "alan__girdi", id, onchange: () => degisince(secim.value) },
    el("option", { value: "" }, "Hepsi"), Object.entries(secenekler).map(([deger, ad]) => el("option", { value: deger }, ad)));
  return { kok: el("div", { class: "alan" }, el("label", { for: id }, etiket), secim), girdi: secim };
}

/* --- Pencere (modal) -------------------------------------------------------- */
// Escape, odağı içeride tutma ve odağı geri verme <dialog> öğesinin kendi davranışıdır.
export function pencereAc({ baslik, icerik }) {
  const id = kimlik("pencere");
  const p = el("dialog", { class: "pencere", "aria-labelledby": id, onclose: () => p.remove() },
    el("h2", { id }, baslik), icerik,
    el("form", { method: "dialog" }, el("button", { class: "dugme dugme--cizgi", autofocus: true }, "Kapat")));
  document.body.append(p);
  p.showModal();
  return p;
}

/* --- Biçim ------------------------------------------------------------------ */
const TARIH = new Intl.DateTimeFormat("tr-TR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Istanbul" });
export const tarih = (iso) => TARIH.format(new Date(iso));
// Türkiye takvim gününe göre "bugün", "dün" ya da "3 gün önce" yazar.
const GUN = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" });
const ONCE = new Intl.RelativeTimeFormat("tr-TR", { numeric: "auto" });
export const gunOnce = (iso) => ONCE.format(Math.round((Date.parse(GUN.format(new Date(iso))) - Date.parse(GUN.format(new Date()))) / 86400000), "day");
export const kucuk = (metin) => metin.toLocaleLowerCase("tr");
