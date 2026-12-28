// Siparişler ekranı: haritalı koyu üst alan, üç kart ve sipariş tablosu. Bir yerde seçilen şehir, aşama ya da gün hepsini birlikte süzer.
import { el, simge, bildirimAlani, sayi, lira, kucuk } from "../ortak.js";
import { KALIP, ASAMA } from "./profil-olaylari.js";
import { siparisHaritasi } from "./siparis-haritasi.js";
import { SEHIRLER, YAKIN } from "./dunya.js";
import { siparisDetayi, asamaAdi, YOL } from "./siparis-detayi.js";
import { siparisFormu, fiyatPenceresi } from "./siparis-formu.js";

export const karsilama = true;
export const kayitPenceresi = true; // #/siparisler/19906 siparişi yan pencerede, #/siparisler/hazir-kargo ya da hazir-dukkan bekleyenleri listede açar

const HAT = YOL.kargo.slice(0, -1), KISA = { onaylandi: "Onay", tasarim_hazir: "Tasarım", baskida: "Baskı", teslime_hazir: "Hazır", kargoda: "Kargo" };
const DUKKAN = "dukkan", KARGO = "kargo", SAYFA = 10, GUNLER = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const GRUPLAR = { suren: "Şu an sürenler", biten: "Teslim edilenler", geri: "İptal ve iade", hepsi: "Hepsi" };
const gecerli = (s) => s.asama !== "iptal" && s.asama !== "iade", suruyor = (s) => HAT.includes(s.asama);
const GRUP = { suren: suruyor, biten: (s) => s.ay && s.asama === "teslim_edildi", geri: (s) => s.ay && !gecerli(s), hepsi: (s) => s.ay };
const topla = (l, f) => l.reduce((t, x) => t + f(x), 0);

const ayYazici = (secenek) => { const f = new Intl.DateTimeFormat("tr-TR", { timeZone: "UTC", ...secenek }); return (ay) => f.format(new Date(`${ay}-01`)); };
const ayYil = ayYazici({ month: "long", year: "numeric" }), ayAdi = ayYazici({ month: "long" });
const ZAMAN = new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const kisaLira = (k) => (k >= 1e8 ? `${(k / 1e8).toLocaleString("tr-TR", { maximumFractionDigits: 2 })}\u00a0Mn\u00a0₺` : k >= 1e6 ? `${sayi(Math.round(k / 1e5))}\u00a0bin\u00a0₺` : lira(k));

const svg = (ad, ozellik, ...cocuk) => {
  const e = document.createElementNS("http://www.w3.org/2000/svg", ad);
  for (const [k, v] of Object.entries(ozellik)) e.setAttribute(k, v);
  e.append(...cocuk);
  return e;
};

export async function ciz({ api, kayit }) {
  let veri = await api("siparisler");
  const hazir = /^hazir-(dukkan|kargo)$/.exec(kayit)?.[1];
  const f = { sehir: hazir ?? "", asama: hazir ? "teslime_hazir" : "", gun: 0, olcu: "adet", grup: "suren", sayfa: 0, ara: "" };
  const { kok: bildirim, goster } = bildirimAlani();
  const eskiBoy = {}; // çubuklar yeni boyuna önceki boyundan kayar

  const boyla = (e, ozellik, ad, deger) => {
    e.style.setProperty(ozellik, eskiBoy[ad] ?? "0%");
    eskiBoy[ad] = deger;
    requestAnimationFrame(() => requestAnimationFrame(() => e.style.setProperty(ozellik, deger)));
    return e;
  };
  // Yeniden çizilen düğme odağı kaybetmez.
  const koy = (kutu, ...icerik) => {
    const odak = kutu.contains(document.activeElement) ? document.activeElement.dataset.odak : null;
    kutu.replaceChildren(...icerik.flat().filter((x) => x != null));
    if (odak) [...kutu.querySelectorAll("[data-odak]")].find((e) => e.dataset.odak === odak)?.focus({ preventScroll: true });
  };

  const sehirUyar = (s) => !f.sehir || ([DUKKAN, KARGO].includes(f.sehir) ? s.teslimat === f.sehir : s.sehir === f.sehir);
  const YOLLAR = { [DUKKAN]: "Dükkândan teslim", [KARGO]: "Kargoyla teslim" }, sehirAdi = () => YOLLAR[f.sehir] ?? f.sehir;
  const tutarla = () => veri.tutar && f.olcu === "tutar";
  const olc = (l) => (tutarla() ? topla(l, (s) => s.net) : l.length), yaz = (n) => (tutarla() ? kisaLira(n) : sayi(n));
  const buAy = () => veri.ay === veri.aylar[0];
  const aralik = () => (buAy() && veri.bugun > 1 ? `1–${veri.bugun} ${ayAdi(veri.ay)}` : ayYil(veri.ay));

  function suz(yeni) {
    Object.assign(f, yeni, { sayfa: 0 });
    hepsi();
  }

  /* --- Üst sıra --- */
  const aySecimi = el("select", { class: "sip-secim sip-secim--ay", "aria-label": "Ay", onchange: () => ayAc(aySecimi.value) });
  const sehirSecimi = el("select", { class: "sip-secim", "aria-label": "Teslimat ve şehir", onchange: () => suz({ sehir: sehirSecimi.value }) });
  const olcuSecimi = el("fieldset", { class: "secim" }, el("legend", {}, "Ölçü"), [["adet", "Sipariş"], ["tutar", "Net satış"]].map(([id, ad]) =>
    el("label", {}, el("input", { type: "radio", name: "sip-olcu", value: id, checked: id === f.olcu, onchange: () => suz({ olcu: id }) }), el("span", {}, ad))));
  const oynat = svg("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, svg("path", {}));
  const durdur = el("button", { class: "sip-durdur", type: "button", onclick: () => { harita.durdur(); durdurYaz(); } }, oynat);
  const durdurYaz = () => {
    durdur.setAttribute("aria-label", harita.duruyorMu() ? "Haritayı oynat" : "Haritayı durdur");
    oynat.firstChild.setAttribute("d", harita.duruyorMu() ? "M8 5v14l11-7z" : "M7 5h3.5v14H7zM13.500 5H17v14h-3.500z");
  };

  /* --- Harita ve iki yanı --- */
  const sahne = el("section", { class: `sahne siparis${!veri.ofis ? " siparis--is" : kayit ? "" : " siparis--ucus"}`, "aria-label": "Siparişlerin özeti" });
  // Baskı Personeli'nin işi listededir; onun ekranı haritasız, doğrudan aşamalar ve siparişlerle açılır.
  const harita = !veri.ofis ? null : siparisHaritasi({
    etiket: "Kargoyla giden siparişlerin şehirlere dağılımı. Aynı sayılar haritanın yanındaki listede yazıyor.", acilis: !kayit,
    sehreBas: (ad) => suz({ sehir: f.sehir === ad ? "" : ad }), ucus: (suruyorMu) => sahne.classList.toggle("siparis--ucus", suruyorMu)
  });
  const sol = el("div", { class: "sip-sol" }), sag = el("div", { class: "sip-sag" }), kartlar = el("div", { class: "sip-kartlar" });

  function ustCiz() {
    const ay = veri.kayitlar.filter((s) => s.ay && gecerli(s)), l = ay.filter(sehirUyar), haric = veri.kayitlar.filter((s) => s.ay && !gecerli(s) && sehirUyar(s)).length, kargolar = Map.groupBy(ay.filter((s) => s.teslimat === "kargo"), (s) => s.sehir);
    const net = veri.tutar ? topla(l, (s) => s.net) : 0, dukkan = l.filter((s) => s.teslimat === "dukkan").length;
    const adlar = [...new Set([...kargolar.keys(), ...(f.sehir && !YOLLAR[f.sehir] ? [f.sehir] : [])])].sort((a, b) => a.localeCompare(b, "tr"));
    sehirSecimi.replaceChildren(el("option", { value: "" }, "Bütün siparişler"), ...Object.entries(YOLLAR).map(([id, ad]) => el("option", { value: id }, ad)), ...adlar.map((a) => el("option", {}, a)));
    sehirSecimi.value = f.sehir;
    aySecimi.replaceChildren(...veri.aylar.map((a) => el("option", { value: a }, ayYil(a))));
    aySecimi.value = veri.ay;

    const bilgi = (ad, deger) => el("div", {}, el("dt", {}, ad), el("dd", {}, deger));
    koy(sol,
      f.sehir ? el("p", { class: "sip-sol__secili" }, sehirAdi()) : null,
      el("strong", { class: "sip-sol__sayi" }, tutarla() ? kisaLira(net) : sayi(l.length)),
      el("p", {}, `${tutarla() ? "net satış" : "sipariş"}, ${aralik()}`), haric ? el("p", { class: "sip-sol__haric" }, `${sayi(haric)} iptal ve iade sayılmadı`) : null,
      el("dl", {},
        f.sehir ? null : [bilgi("Dükkândan", sayi(dukkan)), bilgi("Kargoyla", sayi(l.length - dukkan))],
        veri.tutar ? bilgi("Ortalama sepet", l.length ? lira(net / l.length) : "—") : null, bilgi("Ürün", sayi(topla(l, (s) => s.netAdet)))),
      el("ul", { class: "sip-lejant" }, el("li", {}, "Kargoyla giden sipariş"), el("li", {}, "Atölye, Bandırma"), el("li", {}, "Şu an yolda")));

    const sirali = [...kargolar].map(([ad, s]) => [ad, olc(s)]).sort((a, b) => b[1] - a[1]), uzak = sirali.filter(([ad]) => !YAKIN.includes(ad)), yakin = sirali.filter(([ad]) => YAKIN.includes(ad));
    const enCok = Math.max(1, ...uzak.map(([, n]) => n));
    koy(sag, el("h2", {}, "Kargo nereye gidiyor?"),
      !sirali.length ? el("p", {}, "Bu ay kargoyla giden sipariş yok.") : [
        el("ol", {}, uzak.slice(0, 6).map(([ad, n]) => el("li", {}, el("button", { type: "button", "data-odak": ad, "aria-pressed": String(f.sehir === ad), onclick: () => suz({ sehir: f.sehir === ad ? "" : ad }) },
          el("span", {}, ad), el("b", {}, yaz(n)), el("i", { "aria-hidden": "true" }, boyla(el("em", {}), "inline-size", `sehir-${ad}`, `${(100 * n) / enCok}%`)))))),
        yakin.length ? el("p", { class: "sip-sag__yakin" }, el("span", {}, yakin.length > 1 ? YAKIN.join(" ve ") : yakin[0][0]), el("b", {}, yaz(topla(yakin, ([, n]) => n)))) : null,
        uzak.length > 6 ? el("p", {}, `${uzak.length - 6} şehir daha, üstteki listeden seçilir.`) : null
      ]);
    harita?.veriYaz({
      cubuklar: uzak.filter(([ad]) => SEHIRLER[ad]).map(([ad, n]) => ({ ad, deger: n, yazi: yaz(n) })), secili: YOLLAR[f.sehir] ? "" : f.sehir,
      yolda: [...new Set(veri.kayitlar.filter((s) => s.asama === "kargoda" && SEHIRLER[s.sehir] && !YAKIN.includes(s.sehir)).map((s) => s.sehir))]
    });
  }

  /* --- Üç kart --- */
  const kart = (baslik, not, ...icerik) => el("section", { class: "sip-kart" }, el("header", {}, el("h2", {}, baslik), not), icerik);

  function surenKarti(l) {
    const suren = l.filter(suruyor), sayilar = HAT.map((a) => suren.filter((s) => s.asama === a).length), enCok = Math.max(1, ...sayilar);
    const gun = Math.max(0, ...suren.map((s) => Math.floor((Date.parse(veri.simdi) - Date.parse(s.zaman)) / 86400000)));
    return kart("Şu an süren siparişler", el("p", {}, !suren.length ? "Bekleyen yok" : gun ? `En eskisi ${gun} günlük` : "Hepsi bugünün"),
      el("strong", { class: "sip-kart__sayi" }, sayi(suren.length)),
      el("div", { class: "sip-hat" }, HAT.map((a, i) => el("button", {
        type: "button", "data-odak": a, class: sayilar[i] === enCok ? "sip-hat__yogun" : null, "aria-pressed": String(f.asama === a), "aria-label": `${ASAMA[a]}, ${sayilar[i]} sipariş`,
        onclick: () => suz(f.asama === a ? { asama: "" } : { asama: a, gun: 0, grup: "suren" })
      }, el("span", { class: "sip-hat__cubuk" }, el("b", {}, sayi(sayilar[i])), boyla(el("i", {}), "block-size", `asama-${a}`, `${(72 * sayilar[i]) / enCok}%`)), el("span", {}, KISA[a])))));
  }

  function takvimKarti(gunler) {
    const d = gunler.map(olc), enCok = Math.max(...d), yogun = enCok > 0 ? d.indexOf(enCok) : -1, bosluk = (new Date(`${veri.ay}-01`).getUTCDay() + 6) % 7;
    return kart("Takvim", el("p", {}, yogun < 0 ? "Bu seçimde sipariş yok" : ["En yoğun ", `${yogun + 1} ${ayAdi(veri.ay)}, `, el("b", {}, tutarla() ? kisaLira(enCok) : `${enCok} sipariş`)]),
      el("div", { class: "sip-takvim" }, GUNLER.map((g) => el("span", { "aria-hidden": "true" }, g)), Array.from({ length: bosluk }, () => el("span", {})),
        d.map((n, i) => {
          const b = el("button", {
            type: "button", "data-odak": `gun-${i}`, disabled: i >= veri.bugun, class: i === yogun ? "sip-takvim__yogun" : null, "aria-pressed": String(f.gun === i + 1),
            "aria-label": `${i + 1} ${ayAdi(veri.ay)}, ${tutarla() ? lira(n) : `${n} sipariş`}`, onclick: () => suz(f.gun === i + 1 ? { gun: 0 } : { gun: i + 1, asama: "", grup: "hepsi" })
          }, String(i + 1));
          b.style.setProperty("--isi", `${enCok ? Math.round((34 * n) / enCok) : 0}%`);
          return b;
        })));
  }

  // Tutar görmeyen rolde aynı çizgi ürün adedini gösterir.
  function birikenKarti(gunler) {
    const olcu = veri.tutar ? (s) => s.net : (s) => s.netAdet;
    let toplam = 0;
    const birikim = gunler.slice(0, veri.bugun).map((l) => (toplam += topla(l, olcu))), son = birikim.length - 1, enCok = Math.max(1, toplam);
    const x = (i) => (300 * i) / (veri.gunSayisi - 1), y = (n) => 94 - (86 * n) / enCok, cizgi = birikim.map((n, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(n).toFixed(1)}`).join("");
    const uc = el("i", { "aria-hidden": "true" });
    Object.assign(uc.style, { insetInlineStart: `${x(son) / 3}%`, insetBlockStart: `${y(toplam)}%` });
    return kart(veri.tutar ? "Net satış" : "Satılan ürün", el("p", {}, "Ay başından beri toplam"),
      el("strong", { class: "sip-kart__sayi" }, veri.tutar ? kisaLira(toplam) : sayi(toplam)),
      el("div", { class: "sip-biriken" }, svg("svg", { viewBox: "0 0 300 100", preserveAspectRatio: "none", "aria-hidden": "true" },
        svg("path", { class: "sip-biriken__alan", d: `${cizgi}L${x(son)} 100L0 100Z` }), svg("path", { class: "sip-biriken__cizgi", d: cizgi })), uc),
      el("div", { class: "sip-eksen", "aria-hidden": "true" }, [1, 8, 15, 22, veri.gunSayisi].map((n) => el("span", {}, String(n)))));
  }

  function kartlariCiz() {
    const l = veri.kayitlar.filter(sehirUyar), gunler = Array.from({ length: veri.gunSayisi }, () => []);
    for (const s of l) if (s.ay && gecerli(s)) gunler[s.gun - 1].push(s);
    koy(kartlar, surenKarti(l), takvimKarti(gunler), birikenKarti(gunler));
  }

  /* --- Tablo --- */
  const sekmeler = el("div", { class: "sekmeler sip-sekmeler", role: "group", "aria-label": "Sipariş durumu" }), etiketler = el("div", { class: "sip-etiketler" });
  const govde = el("tbody", {}), sayfalar = el("div", { class: "sip-sayfalar" });
  const aramaKutusu = el("input", { type: "search", placeholder: "Sipariş no ya da müşteri", "aria-label": "Sipariş ara", autocomplete: "off", oninput: () => { f.ara = kucuk(aramaKutusu.value.trim()); f.sayfa = 0; tabloCiz(); } });

  function satir(s) {
    const yol = YOL[s.teslimat], sira = yol.indexOf(s.asama);
    return el("tr", { onclick: (o) => { if (!o.target.closest("a, button")) detayAc(s.no); } },
      el("th", { scope: "row" }, el("button", { type: "button", "data-no": s.no, "aria-label": `Sipariş ${s.no}, ${s.ad}`, onclick: () => detayAc(s.no) }, String(s.no)), s.ornek ? null : el("small", {}, "Gerçek kayıt")),
      el("td", {}, s.ad), el("td", {}, KALIP[s.kalip] ?? "Ürün yazılmamış", s.cesit > 1 ? el("small", { class: "sip-arti", "aria-label": `ve ${s.cesit - 1} model daha` }, `+${s.cesit - 1}`) : null),
      el("td", { class: "sip-sayi", "data-birim": "adet" }, sayi(s.adet)), el("td", {}, s.teslimat === "kargo" ? s.sehir : "Dükkân"),
      el("td", {}, el("span", { class: "sip-asama" }, gecerli(s) ? el("span", { "aria-hidden": "true" }, yol.map((_, i) => el("i", { class: i <= sira ? "dolu" : null }))) : null, asamaAdi(s))),
      el("td", {}, ZAMAN.format(new Date(s.zaman))), veri.tutar ? el("td", { class: "sip-sayi" }, el("b", {}, lira(s.net))) : null);
  }

  function tabloCiz() {
    const l = veri.kayitlar.filter((s) => sehirUyar(s) && (!f.gun || (s.ay && s.gun === f.gun)) && (!f.asama || s.asama === f.asama) && (!f.ara || kucuk(`${s.no} ${s.ad}`).includes(f.ara)));
    koy(sekmeler, Object.entries(GRUPLAR).map(([id, ad]) => el("button", { type: "button", "data-odak": id, "aria-pressed": String(f.grup === id), onclick: () => suz({ grup: id, ...(id === "suren" ? {} : { asama: "" }) }) }, ad, el("b", {}, sayi(l.filter(GRUP[id]).length)))));
    const secili = [f.sehir && ["sehir", sehirAdi()], f.asama && ["asama", asamaAdi({ teslimat: f.sehir, asama: f.asama })], f.gun && ["gun", `${f.gun} ${ayAdi(veri.ay)}`]].filter(Boolean);
    koy(etiketler, secili.map(([ad, metin]) => el("button", { type: "button", "aria-label": `${metin} süzgecini kaldır`, onclick: () => suz({ [ad]: ad === "gun" ? 0 : "" }) }, metin, simge("iptal"))));
    const grup = l.filter(GRUP[f.grup]);
    f.sayfa = Math.min(f.sayfa, Math.max(0, Math.ceil(grup.length / SAYFA) - 1)); // son sayfanın tek kaydı gidince bir önceki sayfa açılır
    const bas = f.sayfa * SAYFA, sayfa = grup.slice(bas, bas + SAYFA);
    govde.replaceChildren(...(sayfa.length ? sayfa.map(satir) : [el("tr", { class: "sip-bos" }, el("td", { colspan: veri.tutar ? 8 : 7 }, l.length ? "Bu durumda sipariş yok. Üstteki diğer sekmelere bak." : "Bu seçime uyan sipariş yok."))]));
    const gez = (yon, ad, isim, kapali) => el("button", { type: "button", "data-odak": isim, "aria-label": ad, disabled: kapali, onclick: () => { f.sayfa += yon; tabloCiz(); } }, simge(isim));
    koy(sayfalar, grup.length > SAYFA ? [el("p", {}, `${bas + 1}–${Math.min(grup.length, bas + SAYFA)} / ${sayi(grup.length)} sipariş`), gez(-1, "Önceki sayfa", "onceki", !f.sayfa), gez(1, "Sonraki sayfa", "ileri", bas + SAYFA >= grup.length)] : null);
  }

  const hepsi = () => { ustCiz(); kartlariCiz(); tabloCiz(); };

  /* --- İşler --- */
  let ayIstegi = 0;
  async function ayAc(ay) {
    const bu = ++ayIstegi;
    try {
      const yeni = await api(`siparisler?ay=${ay}`);
      if (bu !== ayIstegi) return;
      veri = yeni;
      suz({ gun: 0, asama: "", grup: buAy() ? "suren" : "hepsi" });
    } catch (e) { if (e.name !== "AbortError" && bu === ayIstegi) { goster(e.message); aySecimi.value = veri.ay; } }
  }
  async function yenile() {
    const bu = ayIstegi; // bu sırada başka ay seçildiyse geç gelen yanıt ekranı geri almaz
    try { const yeni = await api(`siparisler?ay=${veri.ay}`); if (bu === ayIstegi) { veri = yeni; hepsi(); } } catch (e) { if (e.name !== "AbortError") goster(e.message); }
  }
  const detayAc = (no, ilkMesaj) => siparisDetayi({ api, no, ilkMesaj, degisti: yenile, kapandi: () => { // satır yeniden çizildiyse odak aynı siparişe, yoksa listeye döner
    if (document.querySelector("dialog[open]") || !defter.isConnected) return;
    (govde.querySelector(`[data-no="${Number(no)}"]`) ?? sekmeler.querySelector("[aria-pressed=true]"))?.focus({ preventScroll: true });
  } });
  let aciliyor = false;
  const pencereAc = async (is) => { // çift tıklama iki pencere açmaz
    if (aciliyor) return;
    aciliyor = true;
    try { await is(); } catch (e) { if (e.name !== "AbortError") goster(e.message); }
    aciliyor = false;
  };
  const yeniSiparis = () => pencereAc(() => siparisFormu({ api, eklendi: async (no, mesaj) => {
    ayIstegi++;
    try { veri = await api("siparisler"); suz({ sehir: "", asama: "", gun: 0, grup: "suren" }); } catch { goster(`Sipariş ${no} açıldı ama liste yenilenemedi. Sayfayı yenile.`); return; }
    detayAc(no, mesaj);
  } }));

  sahne.append(
    el("div", { class: "sip-ust" }, aySecimi, veri.tutar ? olcuSecimi : null, sehirSecimi, harita ? durdur : null,
      veri.ofis ? el("button", { class: "dugme sip-yeni", type: "button", onclick: yeniSiparis }, simge("arti"), "Yeni sipariş") : null),
    ...(harita ? [el("div", { class: "sip-orta" }, harita.kok, sol, sag)] : []), kartlar);
  const defter = el("section", { class: "sip-defter", "aria-label": "Sipariş listesi" },
    el("div", { class: "sip-defter__ust" }, sekmeler,
      veri.fiyatlar ? el("button", { class: "dugme dugme--cizgi", type: "button", onclick: () => pencereAc(() => fiyatPenceresi({ api, goster })) }, "Ürün fiyatları") : null,
      el("label", { class: "sip-ara" }, simge("ara"), aramaKutusu)),
    etiketler,
    el("table", { class: "sip-tablo" }, el("caption", { class: "gizli" }, "Siparişler. Satıra basınca ayrıntısı açılır."),
      el("thead", {}, el("tr", {}, ["Sipariş", "Müşteri", "Ürün", "Adet", "Teslimat", "Aşama", "Onay", ...(veri.tutar ? ["Net tutar"] : [])].map((ad) => el("th", { scope: "col", class: ad === "Adet" || ad === "Net tutar" ? "sip-sayi" : null }, ad)))), govde),
    sayfalar, bildirim);
  if (harita) durdurYaz();
  hepsi();
  // Başka ekrandan gelirken sayfa geçişle birkaç kare sonra yerleşir.
  const yerlesince = (is, kare = 0) => requestAnimationFrame(() => { if (sahne.isConnected) is(); else if (kare < 120) yerlesince(is, kare + 1); });
  if (hazir) yerlesince(() => defter.scrollIntoView()); else if (kayit) yerlesince(() => detayAc(kayit));
  return [sahne, defter];
}
