// Panelin girişi: oturumu sorar, menüyü kurar, adresteki ekranı açar.
import { el, simge, simgeleriYukle, yukleniyor, bosDurum, hataBildirimi, formAlani } from "./ortak.js";
import * as panel from "./moduller/panel.js";
import * as musteriMasasi from "./moduller/musteri-masasi.js";
import * as baskiSirasi from "./moduller/baski-sirasi.js";
import * as musteriler from "./moduller/musteriler.js";
import * as siparisler from "./moduller/siparisler.js";
import * as teklifler from "./moduller/teklifler.js";
import * as destek from "./moduller/destek.js";
import * as kampanyalar from "./moduller/kampanyalar.js";
import * as analitik from "./moduller/analitik.js";
import * as yetki from "./moduller/yetki.js";
import { asistanAc, asistaniUnut } from "./moduller/asistan.js";

const MODULLER = { panel, "musteri-masasi": musteriMasasi, "baski-sirasi": baskiSirasi, musteriler, siparisler, teklifler, destek, kampanyalar, analitik, yetki };
const kok = document.getElementById("uygulama");
const genis = matchMedia("(min-width: 960px)");
let oturum = null; // { ad, rol, ilk, ekranlar } sunucudan gelir; menü yalnızca izinli ekranları gösterir
let acik = null;   // açık ekranın istekleri; ekran değişince iptal edilir

/* --- Sunucu ----------------------------------------------------------------- */
class ApiHatasi extends Error {
  constructor(durum, mesaj, alanlar, ek) { super(mesaj); this.durum = durum; this.alanlar = alanlar; this.ek = ek; } // alanlar: formda düzeltilecek yerler
}

async function api(yol, { govde, signal } = {}) {
  let yanit;
  try {
    yanit = await fetch(`/api/crm/${yol}`, govde
      ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(govde), signal }
      : { signal });
  } catch (e) {
    if (e.name === "AbortError") throw e;
    throw new ApiHatasi(0, "Sunucuya ulaşılamadı. Atölye bilgisayarında sunucunun açık olduğundan emin ol.");
  }
  const veri = await yanit.json().catch(() => null);
  if (!yanit.ok || !veri) throw new ApiHatasi(yanit.status, veri?.mesaj || "Beklenmeyen bir sorun oldu. Yeniden dene.", veri?.alanlar, veri);
  return veri;
}

/* --- Giriş ------------------------------------------------------------------ */
const sablon = (ad) => document.getElementById(`sablon-${ad}`).content.cloneNode(true);

const pencereleriKapat = () => { for (const p of document.querySelectorAll("dialog[open]")) p.close(); };

// Son seçilen giriş bu bilgisayarda hatırlanır. Rol adları sunucudan gelir; gelmezse giriş seçeneksiz de çalışır.
const ROL = "crm-giris-rol";
const rolOku = () => { try { return localStorage.getItem(ROL) || ""; } catch { return ""; } };
const rolYaz = (rol) => { try { localStorage.setItem(ROL, rol); } catch { /* seçim hatırlanmaz */ } };
let roller = [];

function rolSecimi() {
  if (!roller.length) return null;
  const aciklama = el("p", { class: "giris__is", "aria-live": "polite" });
  const kutular = roller.map((r) => el("label", {}, el("input", { type: "radio", name: "rol", value: r.id }), el("span", {}, simge(r.ilk), r.ad)));
  const kok = el("fieldset", { class: "giris__rol" }, el("legend", {}, "Nasıl giriyorsun?"), el("div", {}, kutular), aciklama);
  const secili = () => kok.querySelector("input:checked")?.value ?? "";
  const yaz = () => { aciklama.textContent = roller.find((r) => r.id === secili())?.is ?? "Seçmezsen hesabının kendi ekranı açılır."; };
  const onceki = kutular.find((k) => k.firstChild.value === rolOku());
  if (onceki) onceki.firstChild.checked = true;
  kok.addEventListener("change", yaz);
  yaz();
  return { kok, secili };
}

function girisGoster(uyari = "") {
  pencereleriKapat();
  asistaniUnut();
  oturum = null;
  acik?.abort();
  document.title = "Giriş · JustPassionStudio CRM";
  const s = sablon("giris");
  const form = s.querySelector("form"), yer = s.querySelector("[data-yer=uyari]");
  if (uyari) yer.append(hataBildirimi(uyari));

  const eposta = formAlani({ etiket: "E-posta", ad: "eposta", type: "email", autocomplete: "username", spellcheck: "false", required: true, enterkeyhint: "next" });
  const sifre = formAlani({ etiket: "Şifre", ad: "sifre", type: "password", autocomplete: "current-password", required: true, enterkeyhint: "done" });
  const goster = el("button", {
    class: "dugme dugme--yazi", type: "button", "aria-pressed": "false",
    onclick: () => {
      const acikMi = sifre.girdi.type === "password";
      sifre.girdi.type = acikMi ? "text" : "password";
      goster.setAttribute("aria-pressed", String(acikMi));
    }
  }, "Şifreyi göster");
  const gir = el("button", { class: "dugme dugme--dolu" }, "Giriş yap");
  const rol = rolSecimi();
  form.append(...(rol ? [rol.kok] : []), eposta.kok, sifre.kok, goster, gir);

  form.addEventListener("submit", async (o) => {
    o.preventDefault();
    if (gir.getAttribute("aria-disabled")) return;
    eposta.hataYaz(eposta.girdi.value.trim() ? "" : "E-posta adresini yaz.");
    sifre.hataYaz(sifre.girdi.value ? "" : "Şifreni yaz.");
    const eksik = [eposta, sifre].find((a) => a.girdi.hasAttribute("aria-invalid"));
    if (eksik) { eksik.girdi.focus(); return; }
    gir.setAttribute("aria-disabled", "true");
    gir.textContent = "Giriş yapılıyor";
    try {
      oturum = await api("giris", { govde: { eposta: eposta.girdi.value, sifre: sifre.girdi.value, rol: rol?.secili() } });
      const secilen = rol?.secili() ?? "", degisti = secilen !== rolOku();
      rolYaz(secilen);
      if (degisti || !oturum.ekranlar.some((e) => e.id === adrestekiEkran())) history.replaceState(null, "", `#/${oturum.ilk}`);
      panelGoster();
      ekranGoster(true);
    } catch (e) {
      yer.replaceChildren(hataBildirimi(e.message));
      gir.removeAttribute("aria-disabled");
      gir.textContent = "Giriş yap";
      sifre.girdi.select();
      sifre.girdi.focus();
    }
  });
  kok.replaceChildren(s);
  eposta.girdi.focus();
}

/* --- Geçiş ------------------------------------------------------------------ */
// İki ekran birbirine erir (crm.css, view-transition). Tarayıcı desteklemiyorsa ya da hareket azaltma açıksa doğrudan değişir.
let suren = null; // süren geçiş
function gecis(degistir) {
  if (!document.startViewTransition || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) { degistir(); return; }
  // Ekranın açılması animasyona bağlı değildir: tarayıcı yeni kare çizmezse geçiş hiç başlamaz, o zaman ekran doğrudan değişir.
  let degisti = false;
  const birKez = () => { if (!degisti) { degisti = true; degistir(); } };
  let g;
  try { g = document.startViewTransition(birKez); } catch { birKez(); return; }
  suren = g;
  const bekci = setTimeout(() => { if (!degisti) { birKez(); g.skipTransition(); } }, 250);
  const sinir = setTimeout(() => g.skipTransition(), 1500); // takılan geçiş eski görüntüyü ekranda tutmasın
  for (const s of [g.ready, g.updateCallbackDone, g.finished]) s.catch(() => {}); // hızlı basışta yarıda kalan geçiş hata sayılmaz
  g.finished.catch(() => {}).finally(() => { clearTimeout(bekci); clearTimeout(sinir); if (suren === g) suren = null; });
}
// Geçişin ilk anında tarayıcı tıklamayı bağlantıya değil sayfanın köküne verir; menüde basılan yer yine o ekranı açar.
addEventListener("click", (o) => {
  if (!suren || o.target !== document.documentElement) return;
  for (const a of kok.querySelectorAll(".yan .menu a")) {
    const k = a.getBoundingClientRect();
    if (o.clientX >= k.left && o.clientX <= k.right && o.clientY >= k.top && o.clientY <= k.bottom) { a.click(); return; }
  }
});

// Menüdeki seçili kutu, basılan ekrana kayarak gider.
function menuIsareti(menu) {
  const isaret = el("i", { class: "menu__isaret", "aria-hidden": "true" });
  menu.append(isaret);
  const koy = (kayarak) => {
    const a = menu.querySelector("[aria-current]");
    isaret.classList.toggle("menu__isaret--kayar", kayarak && isaret.style.opacity === "1");
    isaret.style.opacity = a ? "1" : "0";
    if (a) { isaret.style.translate = `0 ${a.offsetTop}px`; isaret.style.blockSize = `${a.offsetHeight}px`; }
  };
  let en = "";
  new ResizeObserver(() => { const yeni = `${menu.clientWidth}x${menu.clientHeight}`; if (yeni !== en) { en = yeni; koy(false); } }).observe(menu);
  menu.isaretKoy = koy;
}

/* --- Panel ------------------------------------------------------------------ */
// "#/musteriler/5617" iki parçadır: ekran ve o ekranda açılan kayıt. Kayıt sayfası olmayan ekranda ikinci parça kabul edilmez.
const adrestekiEkran = () => location.hash.replace(/^#\//, "").split("/")[0];
const adrestekiKayit = () => location.hash.replace(/^#\//, "").split("/").slice(1).join("/");

// Dar menü tercihi bu bilgisayarda kalır; depolama kapalıysa menü geniş açılır.
const DAR = "crm-menu-dar";
const darOku = () => { try { return localStorage.getItem(DAR) === "1"; } catch { return false; } };
const darYaz = (dar) => { try { localStorage.setItem(DAR, dar ? "1" : "0"); } catch { /* tercih saklanmaz */ } };

function panelGoster() {
  const s = sablon("panel");
  const cerceve = s.querySelector(".panel"), daralt = s.querySelector(".yan__daralt");
  const cekmece = s.querySelector(".cekmece"), menuDugmesi = s.querySelector(".ust__menu");
  s.querySelector(".ust__kisi strong").textContent = oturum.ad;
  s.querySelector(".ust__kisi span").textContent = oturum.rol;
  for (const menu of s.querySelectorAll(".menu")) menu.append(el("ul", {}, oturum.ekranlar.map((e) =>
    el("li", {}, el("a", { href: `#/${e.id}`, "data-ekran": e.id }, simge(e.id), el("span", {}, e.ad, e.sirada ? el("small", {}, " Sırada") : null))))));

  // Yönetici Asistanı yalnızca sunucunun izin verdiği rolde görünür.
  if (oturum.asistan) s.querySelector(".ust h1").after(el("button", { class: "dugme ust__asistan", type: "button", "aria-haspopup": "dialog", onclick: () => asistanAc({
    ekranlar: oturum.ekranlar,
    api: async (yol, govde) => { try { return await api(yol, { govde }); } catch (e) { if (e.durum === 401) girisGoster("Oturumun bitti. Yeniden giriş yap."); throw e; } }
  }) }, simge("sohbet"), "Asistan"));

  menuIsareti(s.querySelector(".yan .menu"));

  const daraltUygula = (dar) => {
    cerceve.classList.toggle("panel--dar", dar);
    daralt.setAttribute("aria-expanded", String(!dar));
    daralt.replaceChildren(simge("daralt"), el("span", {}, dar ? "Menüyü genişlet" : "Menüyü daralt"));
    // Dar menüde yazı görünmez; fareyle üzerine gelince ekran adı çıkar.
    for (const a of cerceve.querySelectorAll(".yan a")) if (dar) a.title = a.textContent; else a.removeAttribute("title");
    daralt.title = dar ? "Menüyü genişlet" : "";
  };
  daraltUygula(darOku());
  daralt.addEventListener("click", () => {
    const dar = !cerceve.classList.contains("panel--dar");
    daraltUygula(dar);
    darYaz(dar);
  });

  menuDugmesi.addEventListener("click", () => { cekmece.showModal(); menuDugmesi.setAttribute("aria-expanded", "true"); });
  cekmece.addEventListener("close", () => menuDugmesi.setAttribute("aria-expanded", "false"));
  cekmece.addEventListener("click", (o) => {
    // closedby desteklemeyen tarayıcı için: menünün dışına dokununca da kapanır.
    const k = cekmece.getBoundingClientRect();
    if (o.target.closest("a") || (o.target === cekmece && o.clientX > k.right)) cekmece.close();
  });

  // Adresin # bölümü ekranı tuttuğu için bağlantı adresi değiştirmeden odağı taşır.
  s.querySelector(".atla").addEventListener("click", (o) => { o.preventDefault(); document.getElementById("icerik").focus(); });
  s.querySelector(".ust__cikis").addEventListener("click", cikisYap);
  kok.replaceChildren(s);
}

genis.addEventListener("change", () => { if (genis.matches) document.getElementById("cekmece")?.close(); });

async function cikisYap() {
  try { await api("cikis", { govde: {} }); } catch (e) {
    if (e.durum !== 401) { // oturum sunucuda kapanmadıysa kapandı denmez
      document.getElementById("icerik").prepend(hataBildirimi(`Çıkış yapılamadı. ${e.message}`, (o) => { o.target.closest(".hata").remove(); cikisYap(); }));
      return;
    }
  }
  history.replaceState(null, "", location.pathname);
  girisGoster();
}

async function ekranGoster(odakla) {
  const id = adrestekiEkran();
  if (!id) { history.replaceState(null, "", `#/${oturum.ilk}`); ekranGoster(odakla); return; }
  acik?.abort();
  pencereleriKapat(); // önceki ekranın formu yeni ekranın üstünde kalmaz
  const bu = (acik = new AbortController());
  const kayit = adrestekiKayit();
  const ekran = oturum.ekranlar.find((e) => e.id === id && (!kayit || MODULLER[id].kayitSayfasi || MODULLER[id].kayitPenceresi));
  const ad = ekran?.ad ?? "Ekran açılamadı";
  const baslik = kok.querySelector(".ust h1"), icerik = document.getElementById("icerik");

  const baslikYaz = (metin) => { if (!bu.signal.aborted) document.title = `${metin} · JustPassionStudio CRM`; };
  baslikYaz(ad);
  // Kayıt sayfasında başlık, listeye dönen bağlantıdır.
  const baslikKoy = () => baslik.replaceChildren(ekran && kayit && !MODULLER[id].kayitPenceresi ? el("a", { class: "ust__geri", href: `#/${id}` }, simge("onceki"), ad) : ad);
  for (const a of kok.querySelectorAll(".menu a")) {
    if (a.dataset.ekran === id) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  }
  kok.querySelector(".yan .menu").isaretKoy(true);

  // Yeni ekran hazır olana kadar eskisi yerinde durur; araya boş sayfa girmez.
  let yerlesti = false;
  const yerlestir = (...parcalar) => {
    const degistir = () => {
      if (bu.signal.aborted) return;
      icerik.inert = false;
      icerik.replaceChildren(...parcalar);
      if (yerlesti) return;
      yerlesti = true;
      baslikKoy();
      if (odakla) { scrollTo(0, 0); baslik.focus({ preventScroll: true }); }
    };
    if (odakla) gecis(degistir); else degistir();
  };

  if (!ekran) {
    yerlestir(bosDurum({
      baslik: "Bu ekranı açamazsın", metin: "Adres yanlış olabilir ya da rolün bu ekranı görmüyor.",
      eylemler: [el("a", { class: "dugme dugme--cizgi", href: `#/${oturum.ilk}` }, "İlk ekrana dön")]
    }));
    return;
  }
  icerik.inert = true;
  if (!odakla) yerlestir(yukleniyor());
  const gecikti = setTimeout(() => yerlestir(yukleniyor()), 700); // sunucu yavaşsa beklendiği söylenir
  // Okuma, ekran değişince iptal edilir; kayıt yazma yarıda kesilmez. Oturum bittiyse ekran giriş sayfasına döner.
  const ekranApi = async (yol, govde) => {
    try { return await api(yol, govde ? { govde } : { signal: bu.signal }); } catch (e) {
      if (e.durum === 401 && !bu.signal.aborted) girisGoster("Oturumun bitti. Yeniden giriş yap.");
      throw e;
    }
  };
  try {
    const parcalar = await MODULLER[id].ciz({ api: ekranApi, ekranlar: oturum.ekranlar, kisi: oturum.ad, kayit, baslikYaz });
    clearTimeout(gecikti);
    if (!bu.signal.aborted) yerlestir(...(MODULLER[id].karsilama ? [] : [el("p", { class: "soru" }, ekran.soru)]), ...parcalar);
  } catch (e) {
    clearTimeout(gecikti);
    if (bu.signal.aborted) return;
    if (!(e instanceof ApiHatasi)) console.error(e);
    yerlestir(hataBildirimi(e instanceof ApiHatasi ? e.message : "Ekran açılamadı. Yeniden dene.", () => ekranGoster(true)));
  }
}

addEventListener("hashchange", () => { if (oturum) ekranGoster(true); });

async function basla() {
  kok.replaceChildren(el("div", { class: "acilis" }, yukleniyor()));
  const rollerHazir = api("giris").then((y) => { roller = y.roller; }).catch(() => {});
  try {
    [oturum] = await Promise.all([api("oturum"), simgeleriYukle()]);
  } catch (e) {
    if (e.durum === 401) { await rollerHazir; girisGoster(); }
    else kok.replaceChildren(el("div", { class: "acilis" }, hataBildirimi(e.message, basla)));
    return;
  }
  panelGoster();
  ekranGoster(false);
}
basla();
