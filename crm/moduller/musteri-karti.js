// Seçilen müşterinin koyu kartı: rakamlar, yılın sipariş ritmi, son siparişler ve iletişim bilgisi.
import { el, simge, rozet, sayi, lira, gunOnce } from "../ortak.js";
import { ASAMALAR } from "./grafikler.js";

const AYLAR = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const AY_ADLARI = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const ASAMA = { ...ASAMALAR, iptal: "İptal", iade: "İade" };
const bicim = (secenek) => new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", ...secenek });
const GUN = bicim({ day: "numeric", month: "long" }), TAM = bicim({ day: "numeric", month: "long", year: "numeric" });
const ILK_AY = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit" });
export const ilkHarf = (m) => m.charAt(0).toLocaleUpperCase("tr") + m.slice(1);
export const kimdir = (m, turler) => [turler[m.tur], m.sehir].filter(Boolean).join(", ");

const olcu = (ad, deger, not, sinif = "") => el("div", { class: `mkart__olcu ${sinif}` }, el("dt", {}, ad), el("dd", {}, el("strong", {}, deger), not ? el("span", {}, not) : null));

// Her blok bir sipariş, her sütun bir ay. Müşteri henüz kayıtlı değilken geçen aylar taralıdır.
function ritim(m, { yil, ay }) {
  const kayit = ILK_AY.format(new Date(m.kayit)), enCok = Math.max(...m.aylar);
  const ilk = kayit.startsWith(String(yil)) ? Number(kayit.slice(5, 7)) - 1 : 0;
  return el("ol", { class: enCok > 3 ? "ritim ritim--sik" : "ritim" }, m.aylar.slice(0, Math.max(ay, 1)).map((n, i) => el("li", {},
    el("span", { class: i < ilk && !n ? "ritim__yigin ritim__yigin--yok" : "ritim__yigin", "aria-hidden": "true" }, Array.from({ length: n }, (_, j) => { const b = el("i"); b.style.animationDelay = `${240 + i * 38 + j * 95}ms`; return b; })),
    el("span", { class: "ritim__ay", "aria-hidden": "true" }, AYLAR[i]),
    el("span", { class: "gizli" }, `${AY_ADLARI[i]}: ${n} sipariş`))));
}

function sonSiparisler(m, kart, tutar) {
  if (!kart) return el("p", { class: "mkart__not", role: "status" }, "Siparişler yükleniyor");
  if (!kart.sonSiparisler.length) return el("p", { class: "mkart__not" }, "Henüz sipariş yok. İlk siparişi onaylanınca burada görünür.");
  return el("ul", { class: "sonlar" }, kart.sonSiparisler.map((s) => {
    const [urun, baski] = (s.urun ?? "Ürün yazılmamış").split(" · ");
    const suren = !["teslim_edildi", "iptal", "iade"].includes(s.asama);
    return el("li", {},
      el("span", { class: "sonlar__urun" }, el("strong", {}, urun), el("span", {}, [baski, s.cesit > 1 && `${s.cesit - 1} çeşit daha`].filter(Boolean).join(" ve "))),
      el("span", { class: "sonlar__durum" }, el("span", { class: suren ? "sonlar__asama sonlar__asama--suren" : "sonlar__asama" }, ASAMA[s.asama]), el("time", { datetime: s.zaman }, GUN.format(new Date(s.zaman)))),
      el("strong", { class: "sonlar__tutar" }, tutar ? lira(s.tutar) : `${sayi(s.adet ?? 0)} adet`));
  }));
}

// kart: sunucudan sonradan gelen ayrıntı; gelene kadar listedeki bilgiler görünür. hata varsa siparişlerin yerine yazılır.
export function musteriKarti({ m, kart, hata, veri, profileGit, duzenle, arsivle, kapat }) {
  const arsivde = m.durum === "arsiv";
  const satir = (ad, deger) => el("div", {}, el("dt", {}, ad), el("dd", {}, deger || "—"));
  return el("article", { class: "mkart", "aria-labelledby": "mkart-ad" },
    el("header", { class: "mkart__ust" },
      el("div", {},
        el("h2", { id: "mkart-ad", tabindex: "-1", class: m.ad.length > 28 ? "mkart__uzun" : null }, m.ad),
        el("p", { class: "mkart__kim" }, el("span", {}, kimdir(m, veri.turler)), rozet(m.ornek ? "Örnek" : m.kaynak === "site" ? "Siteden" : "Gerçek kayıt"), arsivde ? rozet("Arşivde") : null, m.talep ? rozet(`${m.talep} açık talep`, true) : null)),
      el("a", { class: "dugme mkart__profil", href: `#/musteriler/${m.no}`, onclick: profileGit }, "Profili aç", simge("ileri")),
      el("div", { class: "mkart__eylem" },
        el("button", { class: "dugme dugme--cizgi", type: "button", "data-is": "duzenle", onclick: duzenle }, simge("tasarim"), "Düzenle"),
        el("button", { class: "dugme dugme--cizgi", type: "button", "data-is": "arsivle", onclick: arsivle }, simge(arsivde ? "geri" : "arsiv"), arsivde ? "Geri al" : "Arşivle"),
        kapat ? el("button", { class: "dugme dugme--cizgi mkart__kapat", type: "button", "data-is": "kapat", onclick: kapat }, "Kapat") : null)),
    !kart ? el("p", { class: "mkart__iletisim" }) : el("p", { class: "mkart__iletisim" }, ...(m.ornek && !kart.telefon && !kart.eposta ? [el("span", {}, "Örnek kayıtta telefon ve e-posta bulunmaz")] : [
      kart.telefon ? el("a", { href: `tel:${kart.telefon.replace(/[^+\d]/g, "")}` }, simge("telefon"), kart.telefon) : el("span", {}, simge("telefon"), "Telefon yok"),
      kart.eposta ? el("a", { href: `mailto:${encodeURIComponent(kart.eposta).replace("%40", "@")}` }, simge("eposta"), kart.eposta) : el("span", {}, simge("eposta"), "E-posta yok")])),
    el("dl", { class: "mkart__olculer" },
      veri.tutar ? olcu("Harcama", lira(m.harcama), m.siparis ? `Sipariş başına ${lira(m.harcama / m.siparis)}` : "Henüz sipariş yok", "mkart__olcu--ana") : null,
      olcu("Sipariş", sayi(m.siparis), null, "mkart__olcu--adet"),
      olcu("Son sipariş", m.son ? ilkHarf(gunOnce(m.son)) : "—", m.son ? TAM.format(new Date(m.son)) : null)),
    m.ilgi ? el("p", { class: "mkart__ilgi" }, simge("sikayet"), `${veri.tutar ? `${lira(veri.ilgi.harcama)} ve üstü harcadı` : "Değerli müşteri"}, ${veri.ilgi.gun} gündür almadı. Aramaya değer.`) : null,
    el("section", {}, el("div", { class: "mkart__baslik" }, el("h3", {}, `${veri.yil} sipariş ritmi`), el("p", {}, "Her blok bir sipariş")), ritim(m, veri)),
    el("section", { class: "mkart__sonlar" }, el("div", { class: "mkart__baslik" }, el("h3", {}, "Son siparişler"), kart?.toplamSiparis > kart?.sonSiparisler.length ? el("p", {}, `Toplam ${kart.toplamSiparis} siparişten`) : null), hata ?? sonSiparisler(m, kart, veri.tutar)),
    el("dl", { class: "mkart__kunye" },
      satir("Kayıt no", `K-${m.no}`), satir("Kaynak", veri.kaynaklar[m.kaynak]), satir("Kayıt tarihi", TAM.format(new Date(m.kayit)))));
}

// Sunucudan gelen ayrıntı, açılış canlandırması bozulmasın diye yalnızca kendi yerine yazılır.
export function ayrintiyiYaz(eleman, yeni) {
  for (const s of [".mkart__iletisim", ".mkart__sonlar"]) eleman.querySelector(s).replaceWith(yeni.querySelector(s));
}

// Kart açılırken satırlar sırayla gelir, sipariş blokları düşüp yerine oturur, rakamlar önceki kişinin değerinden yenisine akar.
export function kartiCanlandir(eleman, m, onceki) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  eleman.classList.add("mkart--gelis");
  setTimeout(() => eleman.classList.remove("mkart--gelis"), 2400);
  const akan = [[".mkart__olcu--ana strong", onceki?.harcama ?? 0, m.harcama, (n) => lira(Math.round(n / 1000) * 1000)], [".mkart__olcu--adet strong", onceki?.siparis ?? 0, m.siparis, (n) => sayi(Math.round(n))]]
    .map(([s, a, b, yaz]) => ({ e: eleman.querySelector(s), a, b, yaz })).filter((x) => x.e && x.a !== x.b).map((x) => ({ ...x, son: x.e.textContent }));
  if (!akan.length) return;
  const bas = performance.now(), SURE = 900;
  const kare = (simdi) => {
    const t = Math.min(1, Math.max(0, (simdi - bas) / SURE)), yol = 1 - (1 - t) ** 4;
    for (const x of akan) x.e.textContent = t < 1 ? x.yaz(x.a + (x.b - x.a) * yol) : x.son;
    if (t < 1) requestAnimationFrame(kare);
  };
  kare(bas);
}
