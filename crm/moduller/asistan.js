// Yönetici Asistanı: her ekranın üstündeki düğmeyle açılan yan pencere. Rakamı ve hedefi sunucu hesaplar (sunucu/crm/kurallar/hedefler.mjs), burada yalnızca çizilir.
import { el, simge, disTik } from "../ortak.js";

const HAZIR = [
  ["Stratejik hedef ver", "Önümüzdeki 90 gün için stratejik hedeflerimiz ne olmalı?"],
  ["Bu ayın hedefleri", "Bu ay hangi hedeflere odaklanmalıyız?"],
  ["Satış nasıl gidiyor?", "Satış nasıl gidiyor, değişimin nedeni ne?"],
  ["Kimi geri kazanalım?", "Hangi müşteri grubunu geri kazanmalıyız?"]
];
const PARCA = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "Europe/Istanbul" });
const bitis = (gun) => { const t = PARCA.format(new Date(Date.now() + gun * 86400000)); return `${t}'${/[eiöü][^aeıioöuü]*$/.test(t) ? "e" : "a"} kadar`; };

let konusma = []; // pencere kapansa da durur; çıkışta silinir
export const asistaniUnut = () => { konusma = []; };

// Hedef kartı: bugünkü değer, gidilecek değer, neden ve ilk adımlar.
function hedefKarti(h, sira, sure, ekranAdi, kapat) {
  return el("li", { class: "danisman-hedef" },
    el("h4", {}, `${sira}. ${h.ad}`),
    el("p", { class: "danisman-hedef__sayi" }, el("span", {}, el("small", {}, h.donem), h.simdi), simge("ileri"), el("strong", {}, el("small", {}, bitis(sure)), h.hedef)),
    el("progress", { max: 100, value: Math.round(h.oran * 100), "aria-label": `${h.ad}: hedefin yüzde ${Math.round(h.oran * 100)} kadarı` }),
    h.neden ? el("p", {}, h.neden) : null,
    el("ul", {}, h.adimlar.map((a) => el("li", {}, a))),
    el("p", { class: "danisman-hedef__alt" }, el("span", {}, `Hedefin kuralı: ${h.kural.charAt(0).toLocaleLowerCase("tr")}${h.kural.slice(1)}`), ekranAdi ? el("a", { href: `#/${h.ekran}`, onclick: kapat }, `${ekranAdi} ekranını aç`) : null));
}

export function asistanAc({ api, ekranlar }) {
  const ekranAdi = (id) => ekranlar.find((e) => e.id === id)?.ad;
  const akis = el("div", { class: "danisman__akis", role: "log", "aria-label": "Konuşma", tabindex: "0" });
  const girdi = el("textarea", { rows: 1, maxlength: 300, "aria-label": "Sorun", placeholder: "Rakamları ya da hedefleri sor", enterkeyhint: "send" });
  const gonder = el("button", { class: "danisman__gonder", type: "submit", "aria-label": "Gönder" }, simge("artti"));
  const p = el("dialog", { class: "danisman", "aria-labelledby": "danisman-baslik", onclick: (o) => { if (disTik(o, p)) p.close(); }, onclose: () => p.remove() },
    el("header", { class: "danisman__ust" },
      el("div", {}, el("h2", { id: "danisman-baslik", tabindex: "-1", autofocus: true }, "Yönetici Asistanı"), el("p", {}, "Rakamları okur, hedef önerir")),
      el("button", { type: "button", "aria-label": "Kapat", onclick: () => p.close() }, simge("iptal"))),
    akis,
    el("form", { class: "danisman__yaz", onsubmit: (o) => { o.preventDefault(); sor(girdi.value); } }, girdi, gonder),
    el("p", { class: "danisman__not" }, "Müşteri bilgisi yapay zekâya gitmez. Karardan önce rakamı ekranında kontrol et."));
  const kapat = () => p.close();
  const sorular = (liste) => el("div", { class: "danisman__sorular" }, liste.map(([ad, soru]) => el("button", { type: "button", onclick: () => sor(soru) }, ad)));

  function balon(m, sonuncu) {
    if (m.kim === "yonetici") return el("li", { class: "danisman__ben" }, m.metin);
    const hedefli = new Set((m.hedefler ?? []).map((h) => h.ekran)), acilacak = (m.ekranlar ?? []).filter((e) => ekranAdi(e) && !hedefli.has(e));
    return el("li", { class: "danisman__o" }, el("p", {}, m.metin),
      m.hedefler?.length ? el("section", {}, el("h3", {}, `${m.sure} günlük hedefler`), el("ol", {}, m.hedefler.map((h, i) => hedefKarti(h, i + 1, m.sure, ekranAdi(h.ekran), kapat)))) : null,
      acilacak.length ? el("p", { class: "danisman__ekran" }, acilacak.map((e) => el("a", { href: `#/${e}`, onclick: kapat }, `${ekranAdi(e)} ekranını aç`))) : null,
      sonuncu && m.sorular?.length ? sorular(m.sorular.map((s) => [s, s])) : null);
  }
  function ciz() {
    akis.replaceChildren(konusma.length ? el("ol", { class: "danisman__liste" }, konusma.map((m, i) => balon(m, i === konusma.length - 1)))
      : el("div", { class: "danisman__bos" }, el("p", {}, "Neye karar vermek istiyorsun?"), sorular(HAZIR)));
    const son = akis.querySelector(".danisman__liste > :last-child");
    if (son) akis.scrollTop = (son.previousElementSibling ?? son).offsetTop - akis.offsetTop - 16;
  }
  const boyla = () => { girdi.rows = Math.min(4, Math.max(1, Math.ceil(girdi.value.length / 38))); };
  girdi.addEventListener("input", boyla);
  girdi.addEventListener("keydown", (o) => { if (o.key === "Enter" && !o.shiftKey && !o.isComposing) { o.preventDefault(); sor(girdi.value); } });

  let mesgul = false;
  async function sor(ham) {
    const soru = ham.replace(/\s+/g, " ").trim();
    if (!soru || mesgul) { if (!soru) girdi.focus(); return; }
    mesgul = true;
    gonder.setAttribute("aria-disabled", "true");
    const gecmis = konusma.slice(-6).map((m) => ({ kim: m.kim, metin: m.metin })), benim = konusma;
    benim.push({ kim: "yonetici", metin: soru });
    girdi.value = "";
    boyla();
    ciz();
    akis.firstChild.append(el("li", { class: "danisman__bekle" }, "Rakamlar okunuyor"));
    akis.scrollTop = akis.scrollHeight;
    try {
      const { yanit, ...v } = await api("asistan", { soru, gecmis });
      benim.push({ kim: "asistan", metin: yanit, ...v });
    } catch (e) { benim.push({ kim: "asistan", metin: e.message }); }
    mesgul = false;
    gonder.removeAttribute("aria-disabled");
    if (p.isConnected) ciz();
  }
  document.body.append(p);
  ciz();
  p.showModal();
  ciz();
}
