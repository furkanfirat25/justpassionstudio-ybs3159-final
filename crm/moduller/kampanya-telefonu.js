// Müşterinin göreceği mesajın telefondaki hâli. Kampanya ekranı ve yeni kampanya formu ortak kullanır; hiçbir yere mesaj göndermez.
import { el } from "../ortak.js";

const SAAT = new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" }), GUN = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "Europe/Istanbul" });

// zaman yoksa mesaj henüz gitmemiştir. yanit yalnızca örnek kampanyada bulunur.
export function kampanyaTelefonu({ kanal, kanalAdi, ad, mesaj, gorsel, yanit, zaman }) {
  const an = zaman ? new Date(zaman) : new Date(), foto = gorsel ? el("img", { src: gorsel, alt: "", width: 700, height: 700 }) : null;
  const saat = zaman ? el("small", {}, SAAT.format(an)) : null, metin = mesaj || "Mesajın burada görünecek.";
  return el("figure", { class: `telefon telefon--${kanal}` },
    el("div", { class: "telefon__ekran" },
      el("p", { class: "telefon__cubuk", "aria-hidden": "true" }, SAAT.format(an)),
      el("div", { class: "telefon__kim" }, el("i", { "aria-hidden": "true" }, el("img", { src: "/assets/images/brand/logo-white.png", alt: "", width: 1574, height: 647 })), el("p", {}, el("b", {}, "JustPassionStudio"), el("span", {}, kanalAdi))),
      el("div", { class: "telefon__yazisma" },
        zaman ? el("p", { class: "telefon__gun" }, GUN.format(an)) : null,
        kanal === "eposta" ? el("div", { class: "telefon__mesaj" }, el("b", {}, ad || "Konu"), foto, el("p", {}, metin), saat) : el("div", { class: "telefon__mesaj" }, foto, el("p", {}, metin), saat),
        yanit ? el("div", { class: "telefon__mesaj telefon__mesaj--yanit" }, el("p", {}, yanit), el("small", {}, "Örnek yanıt")) : null)),
    el("figcaption", { class: "gizli" }, `Müşterinin göreceği ${kanalAdi} mesajı`));
}
