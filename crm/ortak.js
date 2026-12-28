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
  u.setAttribute("href", document.getElementById(`s-${ad}`) ? `#s-${ad}` : `/crm/simgeler.svg#${ad}`);
  s.append(u);
  return s;
}

// Simgeler açılışta sayfaya bir kez alınır; ekran her yenilendiğinde dosyadan yeniden okunup titremez.
export async function simgeleriYukle() {
  try {
    const svg = new DOMParser().parseFromString(await (await fetch("/crm/simgeler.svg")).text(), "image/svg+xml").documentElement;
    if (svg.localName !== "svg") return;
    for (const s of svg.querySelectorAll("symbol")) s.id = `s-${s.id}`;
    svg.setAttribute("hidden", "");
    document.body.append(document.adoptNode(svg));
  } catch { /* alınamazsa simge() dosyayı kullanır */ }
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
// Grafiğin çerçevesi: başlık, varsa sağında ek, çizim ya da boş durum ve altında kısa not. en: 12 sütunluk düzende kapladığı yer.
export const grafikAlani = ({ baslik, icerik, not, eylem, en = 12 }) => el("figure", { class: `kart grafik grafik--${en}` },
  el("figcaption", {}, el("h3", {}, baslik), eylem || null), icerik, not ? el("p", { class: "grafik__not" }, not) : null);

/* --- Veri tablosu ----------------------------------------------------------- */
// sutunlar: [{ ad, deger: (kayit) => metin ya da öğe }]. İlk sütun satır başlığıdır. Dar alanda her satır karta döner; sik: sayı listesi gibi dar tablolarda dönmez.
export function veriTablosu({ baslik, sutunlar, kayitlar, sik = false }) {
  const id = kimlik("tablo");
  return el("div", { class: sik ? "tablo tablo--sik" : "tablo", tabindex: "0", role: "region", "aria-labelledby": id },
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

/* --- Pencere (modal) -------------------------------------------------------- */
// Escape, odağı içeride tutma ve odağı geri verme <dialog> öğesinin kendi davranışıdır.
export function pencereAc({ baslik, icerik, genis = false }) {
  const id = kimlik("pencere");
  const p = el("dialog", { class: genis ? "pencere pencere--genis" : "pencere", "aria-labelledby": id, onclose: () => p.remove() },
    el("div", { class: "pencere__ust" }, // uzun pencerede başlık ve Kapat üstte sabit kalır
      el("h2", { id, tabindex: "-1", autofocus: true }, baslik),
      el("form", { method: "dialog" }, el("button", { class: "dugme dugme--cizgi" }, "Kapat"))),
    icerik);
  document.body.append(p);
  p.showModal();
  return p;
}

// Yalnızca pencerenin dışına yapılan tek tık kapatır; çift tıkın ikincisi ve iç boşluk kapatmaz.
export function disTik(o, p) {
  const r = p.getBoundingClientRect();
  return o.target === p && o.detail < 2 && (o.clientX < r.left || o.clientX > r.right || o.clientY < r.top || o.clientY > r.bottom);
}

/* --- Kısa bildirim ---------------------------------------------------------- */
export function bildirimAlani() {
  const kok = el("div", { class: "bildirim", role: "status" });
  let sure = 0;
  const goster = (metin, geriAl) => {
    kok.replaceChildren(el("div", {}, el("p", {}, metin), geriAl ? el("button", { type: "button", onclick: geriAl }, "Geri al") : null));
    clearTimeout(sure);
    sure = setTimeout(() => kok.replaceChildren(), 9000);
  };
  return { kok, goster };
}

/* --- Biçim ------------------------------------------------------------------ */
export const sayi = (n, basamak = 0) => n.toLocaleString("tr-TR", { minimumFractionDigits: basamak, maximumFractionDigits: basamak });
export const lira = (kurus, basamak = 0) => `${sayi(kurus / 100, basamak)}\u00a0₺`;
const GUN_ARALIGI = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const gunAraligi = ({ bas, son }) => GUN_ARALIGI.formatRange(new Date(bas), new Date(son));
const TARIH = new Intl.DateTimeFormat("tr-TR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Istanbul" });
export const tarih = (iso) => TARIH.format(new Date(iso));
// Türkiye takvim gününe göre "bugün", "dün" ya da "2 gün önce" yazar.
const GUN = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" });
const YAKIN = new Intl.RelativeTimeFormat("tr-TR", { numeric: "auto" }), UZAK = new Intl.RelativeTimeFormat("tr-TR");
export const gunOnce = (iso) => {
  const gun = Math.round((Date.parse(GUN.format(new Date(iso))) - Date.parse(GUN.format(new Date()))) / 86400000);
  return (Math.abs(gun) < 2 ? YAKIN : UZAK).format(gun, "day");
};
export const kucuk = (metin) => metin.toLocaleLowerCase("tr");

export const yuzde = (n) => `%${sayi(n, n > 0 && n < 1 ? 1 : 0)}`;
// "%47'sini": ek, sayının okunuşuna uyar.
const EK = { 1: "ini", 2: "sini", 3: "ünü", 4: "ünü", 5: "ini", 6: "sını", 7: "sini", 8: "ini", 9: "unu" }, ONLAR = { 10: "unu", 20: "sini", 30: "unu", 40: "ını", 50: "sini", 60: "ını", 70: "ini", 80: "ini", 90: "ını", 100: "ünü" };
const yuzdeEki = (n) => EK[n % 10] ?? ONLAR[n] ?? "ını";
export const yuzdesini = (n) => `${yuzde(n)}'${yuzdeEki(n)}`;
export const yuzdeninEki = (n) => `${yuzde(n)}'${yuzdeEki(n).slice(0, -2)}`; // "%47'si"
