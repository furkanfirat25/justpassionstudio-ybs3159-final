// 360° müşteri profili (#/musteriler/5617): kim, ne kadar aldı, ne yaşadı, ne giyiyor. Rakamlar sunucudan hazır gelir.
import { el, simge, rozet, bosDurum, bildirimAlani, sayi, lira, gunOnce } from "../ortak.js";
import { kimdir, ilkHarf } from "./musteri-karti.js";
import { musteriFormu, arsivOnayi, izinOnayi } from "./musteri-formu.js";
import { yasamCizgisi, yilinOzeti } from "./yasam-cizgisi.js";
import { dolap } from "./dolap.js";
import { olaylar, TURLER, KALIP, BASKI, BEDENLER, ASAMA, KANAL, gunAy, tamTarih, saatli, gunSaat, saat, gunu, yili, gunFarki, sure, kumasAdi, boya } from "./profil-olaylari.js";

const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const HAT = ["onaylandi", "tasarim_hazir", "baskida", "teslime_hazir", "kargoda"];
const ONCELIK = { dusuk: "Düşük öncelik", normal: "Normal öncelik", acil: "Acil" };
const SINIR = 9; // liste ilk açılışta kısa durur
const yavas = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

export async function profilCiz({ api, no, baslikYaz }) {
  let p, liste, cizgi;
  const d = { secili: null, tur: "", yil: null, hepsi: false };
  const kok = el("div", { class: "profil" }), bildirim = bildirimAlani();
  try { p = await api(`profil?no=${encodeURIComponent(no)}`); } catch (e) {
    if (e.durum !== 404) throw e;
    baslikYaz("Müşteri bulunamadı");
    return [el("div", { class: "profil__yok" }, bosDurum({ baslik: "Bu numarada bir müşteri yok", metin: "Adres yanlış olabilir. Müşteriyi listeden arayıp profilini açabilirsin.", eylemler: [el("a", { class: "dugme dugme--dolu", href: "#/musteriler" }, "Müşterilere dön")] }))];
  }

  /* --- Kimlik ve üç rakam --- */
  function kimlik() {
    const { ozet: o } = p, arsivde = p.durum === "arsiv", haric = [o.iptal && `${sayi(o.iptal)} iptal`, o.iade && `${sayi(o.iade)} iade`].filter(Boolean).join(", ");
    const rakam = (ad, deger, not, ana) => el("div", { class: ana ? "rakam__ana" : null }, el("dt", {}, ad), el("dd", {}, el("strong", {}, deger), el("span", {}, not)));
    const iletisim = (deger, adres, isim, yok) => (deger ? el("a", { href: adres }, simge(isim), deger) : el("span", {}, simge(isim), yok));
    return el("header", { class: "kimlik" },
      el("div", {},
        el("h2", {}, p.ad),
        el("p", { class: "kimlik__kim" }, el("span", {}, kimdir(p, p.turler)), rozet(p.ornek ? "Örnek" : p.kaynak === "site" ? "Siteden" : "Gerçek kayıt"), arsivde ? rozet("Arşivde") : null),
        el("div", { class: "kimlik__eylem" },
          el("button", { class: "dugme dugme--cizgi", type: "button", "data-is": "duzenle", onclick: duzenle }, simge("tasarim"), "Düzenle"),
          el("button", { class: "dugme dugme--cizgi", type: "button", "data-is": "arsivle", onclick: arsivle }, simge(arsivde ? "geri" : "arsiv"), arsivde ? "Geri al" : "Arşivle"),
          el("p", { class: "kimlik__iletisim" }, ...(p.ornek && !p.telefon && !p.eposta ? [el("span", {}, "Örnek kayıtta telefon ve e-posta bulunmaz")] : [
            iletisim(p.telefon, `tel:${(p.telefon ?? "").replace(/[^+\d]/g, "")}`, "telefon", "Telefon yok"),
            iletisim(p.eposta, `mailto:${encodeURIComponent(p.eposta ?? "").replace("%40", "@")}`, "eposta", "E-posta yok")])))),
      el("dl", { class: "rakam" },
        p.tutar ? rakam("Net harcama", lira(o.harcama), o.siparis ? `Sipariş başına ${lira(o.harcama / o.siparis)}` : "İlk siparişle başlar", true) : null,
        rakam("Geçerli sipariş", sayi(o.siparis), haric ? `${haric} sayılmadı` : o.siparis ? `${sayi(o.urun)} ürün` : "Henüz yok"),
        rakam("Son sipariş", o.son ? ilkHarf(gunOnce(o.son)) : "—", o.son ? tamTarih(o.son) : "Henüz yok")));
  }

  /* --- Açılan olay --- */
  const kutu = el("article", { class: "olay", "aria-live": "polite" });
  const git = (id, metin) => el("button", { class: "olay__bagli", type: "button", onclick: () => { sec(id); kutu.querySelector("h3").focus({ preventScroll: true }); } }, metin);
  const varMi = (id) => liste.some((o) => o.id === id);

  function siparisIci(o) {
    const s = o.k, gruplar = Map.groupBy(s.kalemler, (k) => [k.kalip, k.baski, k.renk].join("|")), kacinci = HAT.indexOf(s.asama) + 1;
    const bag = [];
    if (s.teklif && varMi(`teklif-${s.teklif}`)) bag.push(git(`teklif-${s.teklif}`, `T-${s.teklif} teklifinden geldi`));
    bag.push(el("a", { class: "olay__bagli", href: `#/siparisler/${s.no}` }, "Siparişi aç"));
    for (const t of p.destek) if (t.siparis === s.no) bag.push(git(`destek-${t.no}`, `Destek: ${t.konu}`));
    return {
      ad: `Sipariş ${s.no}`, bag,
      orta: gruplar.size ? el("ul", { class: "olay__kalemler" }, [...gruplar.values()].map((l) => {
        const { kalip, baski, renk } = l[0], iade = l.reduce((t, k) => t + k.iade, 0);
        return el("li", {}, boya(el("span", { class: "olay__kumas", "aria-hidden": "true" }), renk), el("div", {},
          el("strong", {}, KALIP[kalip]), el("span", {}, `${BASKI[baski]}, ${kumasAdi(renk)}`),
          el("ul", { class: "olay__bedenler" }, BEDENLER.flatMap((b) => { const n = l.filter((k) => k.beden === b).reduce((t, k) => t + k.adet, 0); return n ? [el("li", {}, `${b} `, el("b", {}, `× ${sayi(n)}`))] : []; })),
          iade ? el("span", {}, `${sayi(iade)} ürün iade edildi`) : null));
      })) : el("p", {}, "Bu siparişe ürün yazılmamış."),
      son: [
        el("p", { class: "olay__sayi" }, o.yazi),
        s.gecerli ? el("div", { class: "olay__asama", "aria-hidden": "true" }, HAT.map((_, i) => el("i", { class: s.asama === "teslim_edildi" || i < kacinci ? "dolu" : null }))) : null,
        el("p", {}, el("strong", {}, ASAMA[s.asama]), !s.gecerli ? `${s.iptal ?? s.teslim ? `, ${gunAy(s.iptal ?? s.teslim)}` : ""}. ${p.tutar ? "Harcamaya" : "Sipariş sayısına"} eklenmez.`
          : s.asama === "teslim_edildi" ? `, ${gunAy(s.teslim)}, ${s.teslimat === "kargo" ? "kargoyla" : "dükkândan"}` : `, ${s.teslimat === "kargo" ? "kargoyla gidecek" : "dükkândan alınacak"}`)
      ]
    };
  }
  function teklifIci(o) {
    const t = o.k, s = o.siparis, gun = s ? gunFarki(t.zaman, s.zaman) : 0;
    return {
      ad: `Teklif T-${t.no}`, bag: [...(s ? [git(`siparis-${s.no}`, `Sipariş ${s.no}`)] : []), el("a", { class: "olay__bagli", href: `#/teklifler/${t.no}` }, "Teklifi aç")],
      orta: el("ul", { class: "olay__kalemler" }, el("li", {}, boya(el("span", { class: "olay__kumas", "aria-hidden": "true" }), t.renk), el("div", {}, el("strong", {}, KALIP[t.kalip] ?? "Kalıp seçilmedi"), el("span", {}, `${BASKI[t.baski]}, ${kumasAdi(t.renk)}`), t.adet ? el("span", {}, `${sayi(t.adet)} adet istedi`) : null))),
      son: [el("p", { class: "olay__sayi" }, o.son), s ? el("p", {}, gun ? `${gun} gün içinde siparişe döndü` : "Aynı gün siparişe döndü") : null]
    };
  }
  function destekIci(o) {
    const t = o.k, bas = new Date(t.zaman), yanit = t.yanit && new Date(t.yanit), cozum = t.cozum && new Date(t.cozum), tum = Math.max(1, (cozum || new Date(p.simdi)) - bas), pay = yanit ? (100 * (yanit - bas)) / tum : 100;
    const cubuk = el("div", { class: "olay__bekleme" }), soz = el("span", { class: "olay__yanit" }, el("strong", {}, "İlk yanıt "), yanit ? `${sure(yanit - bas)} sonra` : "henüz yok");
    cubuk.style.inlineSize = `${pay}%`;
    if (pay > 50) soz.style.insetInlineEnd = `${100 - pay}%`; else soz.style.insetInlineStart = `${pay}%`;
    return {
      ad: t.konu, bag: [...(varMi(`siparis-${t.siparis}`) ? [git(`siparis-${t.siparis}`, `Sipariş ${t.siparis} için açıldı`)] : []), el("a", { href: `#/destek/${t.no}` }, "Talebi aç")],
      orta: el("div", { class: "olay__olcek" }, el("span", {}, el("strong", {}, "Açıldı "), gunSaat(t.zaman)), el("div", { class: "olay__yol" }, cubuk), soz),
      son: [el("p", { class: "olay__sayi" }, cozum ? sure(cozum - bas) : "Açık"), el("p", {}, `${cozum ? "sonra çözüldü. " : `${sure(tum)} önce açıldı. `}${ONCELIK[t.oncelik]}.`)]
    };
  }
  const ICLER = {
    siparis: siparisIci, teklif: teklifIci, destek: destekIci,
    gorusme: (o) => ({ ad: o.alt, bag: [], orta: el("p", { class: o.k.ozet.length > 120 ? "olay__soz olay__soz--uzun" : "olay__soz" }, o.k.ozet), son: [] }),
    kampanya: (o) => ({ ad: o.ad, bag: [...(varMi(`siparis-${o.k.siparis}`) ? [git(`siparis-${o.k.siparis}`, `Sipariş ${o.k.siparis}`)] : []), el("a", { href: `#/kampanyalar/${o.k.kampanya}` }, "Kampanyayı aç")], orta: el("p", { class: "olay__soz" }, `${KANAL[o.k.kanal][0]} kampanyası`), son: [el("p", { class: "olay__sayi" }, o.son)] })
  };

  function kutuCiz() {
    const i = liste.findIndex((o) => o.id === d.secili), o = liste[i];
    kutu.classList.toggle("olay--bos", !o);
    if (!o) {
      kutu.replaceChildren(el("div", {}, el("h3", {}, "İlk kayıtla grafik oluşur"), el("p", {}, p.eposta ? "Sitedeki formu bu e-postayla doldurursa teklifi ve mesajı kendiliğinden buraya düşer." : "E-postası kayıtlıysa sitedeki formdan gönderdiği teklif ve mesaj kendiliğinden buraya düşer.")),
        ...(p.eposta ? [] : [el("button", { class: "dugme dugme--dolu", type: "button", onclick: duzenle }, simge("eposta"), "E-posta ekle")]));
      return;
    }
    const ic = ICLER[o.tur](o);
    const gez = (yon, isim, ad) => el("button", { class: "dugme dugme--cizgi", type: "button", "aria-label": ad, "data-gez": isim, disabled: !liste[i + yon], onclick: () => { sec(liste[i + yon].id); (kutu.querySelector(`[data-gez="${isim}"]:enabled`) ?? kutu.querySelector("[data-gez]:enabled"))?.focus({ preventScroll: true }); } }, simge(isim));
    kutu.replaceChildren(
      el("div", { class: "olay__kim" }, el("p", { class: "olay__tur" }, simge(o.isim), TURLER[o.tur][0]), el("h3", { tabindex: "-1", class: ic.ad.length > 40 ? "olay__uzun" : null }, ic.ad), el("p", {}, saatli(o.zaman)), ic.bag),
      el("div", { class: "olay__orta" }, ic.orta), el("div", { class: "olay__sonuc" }, ic.son),
      el("div", { class: "olay__gez" }, gez(-1, "onceki", "Önceki olay"), gez(1, "ileri", "Sonraki olay")));
  }
  function sec(id) {
    const o = liste.find((x) => x.id === id);
    if (!o) return;
    d.secili = id;
    d.yil = yili(o.zaman);
    kutuCiz();
    yilCiz();
    cizgi.guncelle({ secili: id, yil: d.yil });
    satirIsaretle();
  }

  /* --- Çizginin başlığı ve yıl seçimi --- */
  const cizgiAdi = el("h2", { id: "yc-ad" }), yillar = el("div", { class: "yc-yillar", role: "group", "aria-label": "Yıl" }), cizgiSozu = el("p");
  function yilCiz() {
    const ilk = yili(liste.length && liste[0].zaman < p.kayit ? liste[0].zaman : p.kayit), son = yili(p.simdi), n = liste.some((o) => yili(o.zaman) === d.yil);
    cizgiAdi.textContent = `${d.yil} yılı, ay ay`;
    cizgiSozu.replaceChildren(el("span", {}, yilinOzeti(p, liste, d.yil)), n ? el("small", {}, "Ayrıntı için sütuna ya da simgeye bas") : "");
    yillar.hidden = ilk === son;
    yillar.replaceChildren(...Array.from({ length: son - ilk + 1 }, (_, i) => ilk + i).map((y) => el("button", { type: "button", "aria-pressed": String(y === d.yil), onclick: () => {
      const sonu = liste.filter((o) => yili(o.zaman) === y).at(-1);
      if (sonu) sec(sonu.id); else { d.yil = y; yilCiz(); cizgi.guncelle({ yil: y }); }
      yillar.querySelector('[aria-pressed="true"]').focus();
    } }, String(y))));
  }

  /* --- Olay listesi --- */
  const listeYeri = el("section", { class: "olaylar", "aria-labelledby": "olaylar-ad" });
  const cizgiBolumu = el("section", { class: "yasam", "aria-labelledby": "yc-ad" });
  const satirIsaretle = () => { for (const s of listeYeri.querySelectorAll("[data-id]")) if (s.dataset.id === d.secili) s.setAttribute("aria-current", "true"); else s.removeAttribute("aria-current"); };
  function suz(tur) {
    d.tur = tur;
    d.hepsi = false;
    listeCiz();
    cizgi.guncelle({ tur });
  }
  function listeCiz() {
    const uyan = liste.filter((o) => !d.tur || o.tur === d.tur).reverse(), gorunen = d.hepsi || uyan.length <= SINIR + 2 ? uyan : uyan.slice(0, SINIR), buYil = String(yili(p.simdi));
    const ayAdi = (ay) => `${AYLAR[Number(ay.slice(5)) - 1]}${ay.startsWith(buYil) ? "" : ` ${ay.slice(0, 4)}`}`;
    const gunSayisi = (z) => String(Number(gunu(z).slice(8)));
    const satir = (o) => el("li", {}, el("button", { class: "satir", type: "button", "data-id": o.id, onclick: () => { sec(o.id); cizgiBolumu.scrollIntoView({ behavior: yavas(), block: "start" }); kutu.querySelector("h3").focus({ preventScroll: true }); } },
      el("span", { class: "satir__gun" }, gunSayisi(o.zaman)), el("span", { class: o.tur === "siparis" ? "satir__im satir__im--siparis" : "satir__im" }, simge(o.isim)),
      el("span", { class: "satir__ad" }, el("strong", {}, o.ad), el("span", {}, o.tur === "siparis" ? `Sipariş, ${o.alt}` : o.alt)),
      el("span", { class: "satir__son" }, o.yazi ? el("b", { class: o.k.gecerli ? null : "satir__sayilmaz" }, o.yazi) : null, o.son)));
    const kayitSatiri = el("li", {}, el("div", { class: "satir satir--sabit" }, el("span", { class: "satir__gun" }, gunSayisi(p.kayit)), el("span", { class: "satir__im" }, simge("birey")),
      el("span", { class: "satir__ad" }, el("strong", {}, "Müşteri kaydı açıldı"), el("span", {}, `Kaynak: ${p.kaynaklar[p.kaynak]}`)), el("span", { class: "satir__son" }, saat(p.kayit))));
    const satirlar = gorunen.map((o) => [o.zaman, satir(o)]);
    if (!liste.length) satirlar.push([p.kayit, kayitSatiri]); // olayı olmayan müşteride liste kayıtla başlar
    const aylar = Map.groupBy(satirlar, ([z]) => gunu(z).slice(0, 7));
    const dugme = (tur, ad, n) => el("button", { type: "button", "data-tur": tur, "aria-pressed": String(d.tur === tur), onclick: () => { suz(tur); listeYeri.querySelector(`.olaylar__sec [data-tur="${tur}"]`).focus(); } }, ad, el("b", {}, sayi(n)));
    listeYeri.replaceChildren(el("h2", { id: "olaylar-ad" }, "Olaylar"),
      ...(liste.length ? [el("div", { class: "olaylar__sec", role: "group", "aria-label": "Türe göre süz" }, dugme("", "Hepsi", liste.length), Object.entries(TURLER).map(([t, [ad]]) => dugme(t, ad, liste.filter((o) => o.tur === t).length)))] : []),
      satirlar.length ? el("ol", { class: "olaylar__aylar" }, [...aylar].map(([ay, l]) => el("li", {}, el("h3", {}, ayAdi(ay)), el("ol", {}, l.map(([, s]) => s)))))
        : d.tur === "kampanya" ? bosDurum({ baslik: "Kampanya kaydı yok", metin: "Bu müşteriye ulaşan kampanyalar burada ve yaşam çizgisinde görünür." }) : bosDurum({ baslik: "Bu türde kayıt yok", metin: "Yeni kayıt eklenince burada görünür." }),
      ...(gorunen.length < uyan.length ? [el("button", { class: "dugme dugme--cizgi", type: "button", onclick: () => { d.hepsi = true; listeCiz(); listeYeri.querySelectorAll("button.satir")[SINIR]?.focus({ preventScroll: true }); } }, `Daha eski ${sayi(uyan.length - gorunen.length)} olayı göster`)] : []));
    satirIsaretle();
  }

  /* --- İzinler, puan ve kayıt bilgisi --- */
  function yanlar() {
    return el("aside", { class: "yanlar", "aria-label": "İzinler ve kayıt bilgisi" },
      el("section", {}, el("h2", {}, "İletişim izni"), el("ul", { class: "izinler" }, Object.entries(KANAL).map(([kanal, [ad, isim]]) => {
        const i = p.izinler.find((x) => x.kanal === kanal), verildi = i?.durum === "verildi", adresYok = verildi && !p.ornek && !(kanal === "eposta" ? p.eposta : p.telefon);
        return el("li", {}, simge(isim), el("strong", {}, ad), el("span", {}, el("b", { class: verildi ? "izinler__var" : null }, verildi ? simge("tik") : null, verildi ? "İzin var" : i ? "İzni geri aldı" : "İzin yok"), adresYok ? (kanal === "eposta" ? "E-posta kayıtlı değil" : "Numara kayıtlı değil") : i ? tamTarih(i.zaman) : "Kaydı bulunmuyor"),
          verildi ? el("button", { class: "dugme dugme--yazi izinler__kapat", type: "button", "aria-label": `${ad} iznini kapat`, onclick: () => izinKapat(kanal, ad) }, "İzni kapat") : null);
      }))),
      el("section", {}, el("h2", {}, "RFM puanı"), p.rfm ? el("p", { class: "rfm__puan" }, ...[["R", p.rfm.r], ["F", p.rfm.f], ["M", p.rfm.m]].filter(([, n]) => n).map(([ad, n]) => el("b", {}, `${ad}${n}`))) : null,
        p.rfm ? el("p", {}, p.rfm.m ? el("a", { class: "rfm__bag", href: `#/analitik/${p.rfm.grup}` }, p.rfm.ad) : el("b", {}, p.rfm.ad), `. ${p.rfm.oneri}`) : el("p", {}, "Geçerli siparişi yok, puan almaz.")),
      el("section", {}, el("h2", {}, "Kayıt"), el("dl", {}, [["Kayıt no", `K-${p.no}`], ["Kaynak", p.kaynaklar[p.kaynak]], ["Kayıt tarihi", tamTarih(p.kayit)], ["Durum", p.durum === "aktif" ? "Aktif" : "Arşivde"]].map(([ad, deger]) => el("div", {}, el("dt", {}, ad), el("dd", {}, deger))))));
  }

  /* --- Düzenleme ve arşiv --- */
  let aciliyor = false;
  async function yenile() { p = await api(`profil?no=${p.no}`); kur(); }
  // Yazma bitti: ekran yenilenemese de form kapanır, işlem ikinci kez gönderilmez.
  const yenileyipSoyle = async (metin, eylem) => {
    if (!kok.isConnected) return;
    try { await yenile(); bildirim.goster(metin(), eylem); } catch (e) { if (e.name !== "AbortError") bildirim.goster("Kaydedildi ama sayfa yenilenemedi. Sayfayı yenile."); }
  };
  async function duzenle() {
    if (aciliyor) return;
    aciliyor = true;
    let kart; // form her zaman son bilgilerle açılır
    try { kart = await api(`musteri?no=${p.no}`); } catch (e) { if (e.name !== "AbortError") bildirim.goster(e.message); return; } finally { aciliyor = false; }
    if (!kok.isConnected) return;
    const form = musteriFormu({ m: { ...p, siparis: p.ozet.siparis, harcama: p.ozet.harcama }, kart, veri: p, sehirler: p.sehirler, kaydet: async (govde) => { await api("musteri-kaydet", govde); await yenileyipSoyle(() => `${p.ad} güncellendi.`); } });
    form.addEventListener("close", () => { if (document.activeElement === document.body) kok.querySelector('[data-is="duzenle"]')?.focus({ preventScroll: true }); });
  }
  const arsivYaz = async (arsiv) => { await api("musteri-arsiv", { no: p.no, arsiv }); await yenileyipSoyle(() => (arsiv ? `${p.ad} arşivlendi.` : `${p.ad} yeniden aktif listede.`), arsiv ? geriAl : null); kok.querySelector('[data-is="arsivle"]')?.focus({ preventScroll: true }); };
  const geriAl = () => arsivYaz(false).catch((e) => { if (e.name !== "AbortError") bildirim.goster(e.message); });
  const arsivle = () => (p.durum === "arsiv" ? geriAl() : arsivOnayi({ m: { ad: p.ad, siparis: p.ozet.siparis, harcama: p.ozet.harcama }, tutar: p.tutar, arsivle: () => arsivYaz(true) }));

  const izinKapat = (kanal, ad) => izinOnayi({ ad: p.ad, kanal: ad, kapat: async () => { await api("izin-geri", { no: p.no, kanal }); await yenileyipSoyle(() => `${p.ad}: ${ad} izni kapatıldı.`); } });

  // Profil en çok işe yarayan olayla açılır: çözülmemiş talep, süren sipariş, son geçerli sipariş; hiçbiri yoksa son olay.
  const ilkOlay = () => {
    const son = (uyar) => liste.findLast(uyar);
    return son((o) => o.tur === "destek" && !o.k.cozum) ?? son((o) => o.tur === "siparis" && o.k.gecerli && o.k.asama !== "teslim_edildi") ?? son((o) => o.tur === "siparis" && o.k.gecerli) ?? liste.at(-1);
  };
  function kur() {
    baslikYaz(p.ad);
    liste = olaylar(p);
    if (!varMi(d.secili)) d.secili = ilkOlay()?.id ?? null;
    const secili = liste.find((o) => o.id === d.secili);
    d.yil = secili ? yili(secili.zaman) : yili(p.simdi);
    cizgi = yasamCizgisi({ p, olaylar: liste, sec, suz });
    // Kutunun sivri ucu seçili olayın altında durur.
    cizgi.ucBagla((x) => { kutu.classList.toggle("olay--ucsuz", x === null); if (x !== null) kutu.style.setProperty("--uc", `${Math.min(kutu.clientWidth - 20, Math.max(20, x - kutu.offsetLeft + cizgi.kok.offsetLeft))}px`); });
    cizgi.guncelle({ secili: d.secili, yil: d.yil, tur: d.tur });
    cizgiBolumu.replaceChildren(el("div", { class: "yasam__ust" }, cizgiAdi, yillar, cizgiSozu), cizgi.kok, kutu);
    kutuCiz();
    yilCiz();
    listeCiz();
    kok.replaceChildren(
      el("div", { class: "sahne" }, kimlik(), cizgiBolumu),
      el("div", { class: "profil__alt" }, dolap(p, { tamamla: null }), el("div", { class: "profil__iki" }, listeYeri, yanlar())),
      bildirim.kok);
  }
  kur();
  return [kok];
}
