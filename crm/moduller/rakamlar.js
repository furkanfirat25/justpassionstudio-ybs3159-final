// Paneldeki rakamlar: koyu alanda dönem, ölçü ve büyük grafik; altında sekmelere ayrılmış kırılımlar.
import { el, simge, hataBildirimi, pencereAc, veriTablosu, grafikAlani, rozet, sayi, lira, gunAraligi as aralik, gunOnce } from "../ortak.js";
import { sutunGrafigi, satirGrafigi, halka, uretimHatti, urunGrafigi, kumasGrafigi, bedenGrafigi, teslimatSeridi, lejant, bos, dilimAdi, ASAMALAR } from "./grafikler.js";

const DONEMLER = { 7: "7 gün", 30: "30 gün", 90: "90 gün", yil: "Bu yıl" };
const SEKMELER = { genel: "Genel bakış", urunler: "Ürünler", musteriler: "Müşteriler", destek: "Destek" };
const secim = { donem: "30", olcu: "satis", sekme: "genel", karsilastir: false }; // ekranlar arasında gezerken korunur, sayfa yenilenince başa döner

const saat = (n) => `${sayi(n, 1)}\u00a0saat`;
const yuzde = (n) => `%${n.toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`;

// hesap: seçili dönemde bölünen ve bölen sayılar; kullanıcı sonucu elde yeniden bulabilir.
const RAKAMLAR = {
  satis: { ad: "Net satış", yaz: lira, formul: "Geçerli siparişlerde (adet − iade) × satış fiyatı. İptal ve tam iade girmez.", kaynak: "Sipariş kalemleri, onay tarihi", hesap: (t) => lira(t.net, 2) },
  siparis: { ad: "Sipariş", yaz: sayi, formul: "Onaylanan siparişlerin sayısı. İptal ve tam iade girmez.", kaynak: "Siparişler, onay tarihi", hesap: (t) => `${sayi(t.siparis)} sipariş` },
  sepet: { ad: "Ortalama sepet", yaz: lira, formul: "Net satış ÷ sipariş", kaynak: "Yukarıdaki iki rakam", hesap: (t, d) => `${lira(t.net, 2)} ÷ ${sayi(t.siparis)} = ${lira(d.sepet, 2)}` },
  aktif: { ad: "Aktif müşteri", yaz: sayi, formul: "Dönemde siparişi olan kişi; herkes bir kez sayılır.", kaynak: "Siparişler, onay tarihi", hesap: (t) => `${sayi(t.aktif)} kişi` },
  yeni: { ad: "Yeni müşteri", yaz: sayi, formul: "İlk siparişini bu dönemde veren kişi.", kaynak: "Siparişler, müşterinin ilk onay tarihi", hesap: (t) => `${sayi(t.yeni)} kişi` },
  tekrar: { ad: "Tekrar alım", yaz: yuzde, formul: "Dönemde en az iki siparişi olan müşteri ÷ aktif müşteri", kaynak: "Siparişler, onay tarihi", hesap: (t, d) => `${sayi(t.tekrar)} ÷ ${sayi(t.aktif)} = ${yuzde(d.tekrar)}` },
  cozum: { ad: "Ortalama çözüm süresi", yaz: saat, formul: "Çözülen taleplerde (çözüm − açılış) saatlerinin ortalaması", kaynak: "Destek talepleri, çözüm tarihi", hesap: (t, d) => `${saat(t.cozumSaat)} ÷ ${sayi(t.cozulen)} talep = ${saat(d.cozum)}` }
};
const OLCULER = ["satis", "siparis", "sepet", "aktif", "yeni"]; // grafiği olanlar
const TUTAR = new Set(["satis", "sepet"]);

// Önceki eş uzunluktaki döneme göre değişim. Oran puanla, süre saatle, diğerleri yüzdeyle söylenir.
function degisim(id, { deger, onceki }) {
  const yeni = deger[id], eski = onceki?.[id];
  if (id === "cozum" ? yeni == null : !deger.siparis) return id === "cozum" ? "Çözülen talep yok" : "Sipariş yok";
  if (!onceki) return null; // nedeni tarih satırında yazar
  if (eski == null || (eski === 0 && yeni !== 0)) return "Önceki dönemde yoktu";
  if (yeni === eski) return "Değişmedi";
  const fark = Math.abs(yeni - eski), artti = yeni > eski, oran = (100 * fark) / eski;
  if (id !== "tekrar" && id !== "cozum" && oran < 1) return "Neredeyse aynı";
  const metin = id === "tekrar" ? `${sayi(fark, 1)} puan ${artti ? "arttı" : "azaldı"}`
    : id === "cozum" ? `${saat(fark)} ${artti ? "uzadı" : "kısaldı"}`
    : `%${sayi(oran)} ${artti ? "arttı" : "azaldı"}`;
  return [simge(artti ? "artti" : "azaldi"), metin];
}
const yon = (id, veri) => { const d = degisim(id, veri); return d && el("span", { class: Array.isArray(d) ? "yon" : "yon yon--not" }, d); };
const degerYaz = (id, deger) => (deger[id] == null ? "—" : RAKAMLAR[id].yaz(deger[id])); // sıfır paydada sayı yazılmaz

function hesapPenceresi({ donem, deger, onceki, toplamlar, acikTalep }) {
  const satirlar = Object.keys(RAKAMLAR).filter((id) => id in deger).map((id) => ({
    ...RAKAMLAR[id], sonuc: deger[id] == null ? "Hesaplanamaz, bölünecek kayıt yok" : RAKAMLAR[id].hesap(toplamlar, deger)
  }));
  satirlar.push({ ad: "Açık talep", formul: "Durumu açık ya da işlemde olan talep. Dönem sonundaki değil, şu anki sayıdır; tarih seçimi onu değiştirmez.", kaynak: "Destek talepleri, durum", sonuc: `${sayi(acikTalep)} talep` });
  pencereAc({
    baslik: "Rakamlar nasıl hesaplandı?", genis: true,
    icerik: [
      el("p", {}, `${aralik(donem)}. ${ornekNotu(toplamlar)}${onceki ? "Bugün henüz bitmediği için önceki dönem de son gününün bu saatine kadar sayılır." : "Bugün henüz bitmediği için son günün rakamları değişebilir."}`),
      veriTablosu({
        baslik: "Formül, kaynak ve bu dönemin hesabı", kayitlar: satirlar,
        sutunlar: [{ ad: "Rakam", deger: (r) => r.ad }, { ad: "Hesap", deger: (r) => r.sonuc }, { ad: "Formül", deger: (r) => r.formul }, { ad: "Kaynak", deger: (r) => r.kaynak }]
      })
    ]
  });
}
const ornekNotu = ({ siparis, ornek }) => (!ornek ? "" : ornek === siparis ? "Siparişlerin tamamı örnek kayıt. " : `${sayi(ornek)} örnek, ${sayi(siparis - ornek)} gerçek sipariş var. `);

/* --- Koyu alan -------------------------------------------------------------- */
const EN = { gun: "gün", hafta: "hafta", ay: "ay" }, SIKLIK = { gun: "Günlük", hafta: "Haftalık", ay: "Aylık" };
const SUREN = { gun: "", hafta: " İlk sütun 6 gün.", ay: " Soluk ay henüz bitmedi." };
// Aynı en yüksek sayı birden çok sütunda çıkabilir; ikisi yazılır, fazlası sayılır.
function enYuksek(birim, dilimler, deger, yaz) {
  const tepe = Math.max(...dilimler.map(deger));
  if (!tepe) return "";
  const olanlar = dilimler.filter((d) => deger(d) === tepe);
  return `En yüksek ${EN[birim]}: ${olanlar.length > 2 ? `${olanlar.length} ${EN[birim]} aynı` : olanlar.map(dilimAdi).join(" ve ")}, ${yaz(tepe)}.`;
}

function buyukGrafik(veri) {
  const { grafik: { birim, sutunlar }, oncekiSutunlar: onceki, donem } = veri, id = secim.olcu, { ad } = RAKAMLAR[id];
  const bolen = TUTAR.has(id) ? 100 : 1, deger = (d) => (d[id] == null ? null : d[id] / bolen), yaz = (n) => (n == null ? "—" : bolen === 100 ? lira(n * 100) : sayi(n));
  const hesap = el("button", { class: "dugme dugme--yazi", type: "button", onclick: () => hesapPenceresi(veri) }, "Nasıl hesaplandı?");
  if (!sutunlar.some((d) => d.siparis)) return [bos("Bu dönemde sipariş yok. Yeni sipariş onaylanınca grafik burada çizilir."), el("div", { class: "sahne__dugmeler" }, hesap)];
  const donemAdi = donem.id === "yil" ? "Bu yıl" : `Son ${donem.gun} gün`;
  const tablo = () => pencereAc({
    baslik: `${ad}, ${EN[birim]} ${EN[birim]}`, icerik: veriTablosu({
      baslik: "Siparişin onaylandığı güne göre", kayitlar: sutunlar.map((d, i) => ({ ...d, eski: onceki?.[i] })), sik: true,
      sutunlar: [{ ad: "Tarih", deger: dilimAdi }, { ad: donemAdi, deger: (d) => yaz(deger(d)) }, ...(onceki ? [{ ad: "Önceki dönem", deger: (d) => yaz(deger(d.eski)) }] : [])]
    })
  });
  const grafik = sutunGrafigi({ ad: `${ad}, ${donemAdi.toLocaleLowerCase("tr")}`, birim, dilimler: sutunlar, onceki, deger, yaz, acik: secim.karsilastir });
  const aciklama = lejant([["isaret--bu", donemAdi], ...(onceki ? [["isaret--onceki", `Önceki ${donem.gun} gün`]] : [])]);
  const eskisi = onceki && aciklama.lastElementChild;
  if (eskisi) eskisi.hidden = !secim.karsilastir;
  const dugme = onceki && el("button", { class: "karsilastir", type: "button", role: "switch", "aria-checked": String(secim.karsilastir), onclick: () => {
    secim.karsilastir = !secim.karsilastir;
    dugme.setAttribute("aria-checked", String(secim.karsilastir));
    eskisi.hidden = !secim.karsilastir;
    grafik.karsilastir(secim.karsilastir);
  } }, `Önceki ${donem.gun} günü göster`, el("i", { "aria-hidden": "true" }));
  return [
    el("div", { class: "sahne__baslik" }, el("h3", {}, `${SIKLIK[birim]} ${ad.toLocaleLowerCase("tr")}`), dugme || null),
    grafik.kok,
    el("div", { class: "sahne__alt" },
      aciklama,
      el("p", {}, enYuksek(birim, sutunlar, deger, yaz) + SUREN[birim]),
      el("div", { class: "sahne__dugmeler" },
        el("button", { class: "dugme dugme--yazi", type: "button", onclick: tablo }, "Tablo"),
        hesap))
  ];
}

function koyuAlan(veri) {
  const { deger, donem, onceki, toplamlar } = veri, olculer = OLCULER.filter((id) => id in deger);
  if (!olculer.includes(secim.olcu)) secim.olcu = olculer[0];
  const cizim = el("div", { class: "sahne__grafik" }, buyukGrafik(veri));
  return [
    el("p", { class: "sahne__donem", role: "status" }, `${aralik(donem)}, bugün dahil. `, onceki ? "" : "Daha eski dönemin tamamı kayıtlı olmadığı için karşılaştırma yok. ", ornekNotu(toplamlar)),
    el("fieldset", { class: `olculer olculer--${olculer.length}` }, el("legend", {}, "Grafikte gösterilecek rakam"), olculer.map((id) =>
      el("label", {}, el("input", { type: "radio", name: "olcu", value: id, checked: id === secim.olcu, onchange: () => { secim.olcu = id; cizim.replaceChildren(...buyukGrafik(veri)); } }),
        el("span", { class: "olcu" }, el("span", {}, RAKAMLAR[id].ad), el("strong", {}, degerYaz(id, deger)), yon(id, veri))))),
    cizim
  ];
}

/* --- Sekmeler --------------------------------------------------------------- */
const DURUMLAR = { acik: "Açık", islemde: "İşlemde", cozuldu: "Çözüldü", kapandi: "Kapandı" };
const tutarAdi = ({ alt, ust }) => (!alt ? `${sayi(ust / 100)}\u00a0₺ altı` : ust ? `${sayi(alt / 100)}–${sayi(ust / 100)}\u00a0₺` : `${sayi(alt / 100)}\u00a0₺ ve üstü`);
const SIPARIS_YOK = "Bu dönemde sipariş yok.";

const hat = ({ atolye: { asamalar } }) => {
  const suren = Object.values(asamalar).reduce((a, b) => a + b, 0);
  return grafikAlani({ baslik: "Atölyede şu an", en: 12, eylem: suren ? el("span", { class: "grafik__ek" }, `${sayi(suren)} sipariş sürüyor`) : null, icerik: suren ? uretimHatti(asamalar) : bos("Şu an süren sipariş yok.") });
};

const sonSiparisler = ({ atolye: { sonSiparisler: s } }) => grafikAlani({
  baslik: "Son siparişler", en: 8, eylem: el("a", { class: "grafik__ek", href: "#/siparisler" }, "Hepsini gör"),
  icerik: s.length ? el("div", { class: "sonlar" }, veriTablosu({
    baslik: "En son onaylanan altı sipariş", kayitlar: s,
    sutunlar: [
      { ad: "Müşteri", deger: (k) => el("span", { class: "kisi" }, el("a", { href: `#/siparisler/${k.id}` }, k.musteri), el("small", {}, k.ornek ? gunOnce(k.zaman) : `${gunOnce(k.zaman)}, gerçek kayıt`)) },
      { ad: "Ürün", deger: (k) => el("span", { class: "kisi" }, k.model > 1 ? `${k.urun} ve ${k.model - 1} model` : k.urun, el("small", {}, `${sayi(k.adet)} adet, ${k.teslimat === "kargo" ? "kargoyla" : "dükkândan"}`)) },
      { ad: "Aşama", deger: (k) => rozet(ASAMALAR[k.asama]) },
      ...("tutar" in s[0] ? [{ ad: "Tutar", deger: (k) => el("b", {}, lira(k.tutar)) }] : [])
    ]
  })) : bos("Henüz onaylanan sipariş yok.")
});

function musteriler(veri, en) {
  const { grafik: { alici }, ilkKayit, donem, deger } = veri, var_ = alici.yeni + alici.donen > 0, gecmis = Boolean(ilkKayit) && ilkKayit < donem.bas;
  return grafikAlani({
    baslik: "Yeni ve geri dönen", en,
    icerik: !var_ ? bos("Bu dönemde alışveriş yapan yok.")
      : el("div", { class: "musteri" },
        gecmis ? halka([{ ad: "Yeni", sayi: alici.yeni }, { ad: "Geri dönen", sayi: alici.donen }], "müşteri") : bos("Sipariş kayıtları bu dönemde başlıyor. Geri dönenleri ayırmak için daha eski kayıt yok."),
        el("p", { class: "vurgu" }, el("span", {}, el("b", {}, "Tekrar alım"), "Bu dönemde birden çok sipariş verenler"), el("strong", {}, degerYaz("tekrar", deger)), yon("tekrar", veri)))
  });
}

const PANOLAR = {
  genel: (v) => [hat(v), sonSiparisler(v), musteriler(v, 4)],
  urunler: ({ grafik: g }) => (!g.urunler.length ? [grafikAlani({ baslik: "Ürünler", en: 12, icerik: bos(SIPARIS_YOK) })] : [
    grafikAlani({ baslik: "ciro" in g.urunler[0] ? "En çok kazandıran ürünler" : "En çok satan ürünler", en: 7, icerik: urunGrafigi(g.urunler) }),
    grafikAlani({ baslik: "Kumaş rengi ve beden", en: 5, icerik: [kumasGrafigi(g.renkler), bedenGrafigi(g.bedenler)] })
  ]),
  musteriler: (v) => {
    const { tutar, teslimat, sehirler } = v.grafik, siparisVar = teslimat.dukkan + teslimat.kargo > 0;
    return [
      musteriler(v, 4),
      grafikAlani({ baslik: "Teslimat ve şehir", en: tutar ? 4 : 8, icerik: !siparisVar ? bos(SIPARIS_YOK) : [teslimatSeridi(teslimat), sehirler.length ? satirGrafigi(sehirler.map((s) => ({ ad: s.ad, sayi: s.n }))) : bos("Bu dönemde kargo yok.")], not: siparisVar && sehirler.length ? "Kargoyla en çok gönderilen şehirler." : null }),
      tutar ? grafikAlani({ baslik: "Tutara göre sipariş", en: 4, icerik: siparisVar ? satirGrafigi(tutar.map((t) => ({ ad: tutarAdi(t), sayi: t.siparis }))) : bos(SIPARIS_YOK), not: "İadeler düşüldükten sonraki tutar." }) : null
    ];
  },
  destek: (v) => {
    const { talep, konular } = v.grafik, durumlar = Object.entries(DURUMLAR).map(([id, ad]) => ({ ad, sayi: talep[id] })), yok = "Bu dönemde açılan talep yok.";
    return [
      grafikAlani({
        baslik: "Çözüm süresi", en: 4, icerik: el("div", { class: "sure" },
          el("p", {}, el("strong", {}, degerYaz("cozum", v.deger)), el("span", {}, "ortalama"), yon("cozum", v)),
          el("p", {}, el("strong", {}, sayi(v.acikTalep)), el("span", {}, "şu an açık talep"))), not: "Açık talep şu anki sayıdır, tarih seçimi onu değiştirmez."
      }),
      grafikAlani({ baslik: "Taleplerin durumu", en: 4, icerik: konular.length ? satirGrafigi(durumlar) : bos(yok), not: "Bu dönemde açılan taleplerin şu anki durumu." }),
      grafikAlani({ baslik: "En çok ne soruluyor?", en: 4, icerik: konular.length ? satirGrafigi(konular.map((k) => ({ ad: k.ad, sayi: k.n }))) : bos(yok) })
    ];
  }
};

// Sekme düğmeleri: sol ve sağ ok gezer, seçilen sekme açılır.
function sekmeler(veriAl) {
  const pano = el("div", { class: "pano", role: "tabpanel", id: "pano", tabindex: "-1" });
  const dugmeler = Object.entries(SEKMELER).map(([id, ad]) => el("button", { type: "button", role: "tab", id: `sekme-${id}`, "aria-controls": "pano", onclick: () => ac(id) }, ad));
  const idler = Object.keys(SEKMELER);
  function ac(id) {
    secim.sekme = id;
    dugmeler.forEach((d, i) => { const bu = idler[i] === id; d.setAttribute("aria-selected", String(bu)); d.tabIndex = bu ? 0 : -1; });
    pano.setAttribute("aria-labelledby", `sekme-${id}`);
    pano.replaceChildren(...PANOLAR[id](veriAl()).filter(Boolean));
  }
  const tus = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const i = idler.indexOf(secim.sekme), yeni = { ArrowRight: (i + 1) % idler.length, ArrowLeft: (i + idler.length - 1) % idler.length, Home: 0, End: idler.length - 1 }[e.key];
    if (yeni === undefined) return;
    e.preventDefault();
    ac(idler[yeni]);
    dugmeler[yeni].focus();
  };
  return { kok: el("section", { class: "kirilimlar", "aria-label": "Ayrıntılar" }, el("div", { class: "sekmeler", role: "tablist", "aria-label": "Ayrıntılar", onkeydown: tus }, dugmeler), pano), ciz: () => ac(secim.sekme) };
}

// { ust, alt }: koyu alana ve altındaki açık alana konacak iki parça.
export async function rakamlarBolumu(api) {
  const getir = () => api(`rakamlar?donem=${secim.donem}`);
  let veri = await getir(), istek = 0;
  const govde = el("div", { class: "rakamlar__govde" }, koyuAlan(veri)), alt = sekmeler(() => veri);
  alt.ciz();
  async function yenile() {
    const bu = ++istek; // hızlı seçimde yalnızca son yanıt yazılır
    for (const e of [govde, alt.kok]) e.setAttribute("aria-busy", "true");
    try {
      const gelen = await getir();
      if (bu !== istek) return;
      veri = gelen;
      govde.replaceChildren(...koyuAlan(veri));
      alt.kok.hidden = false;
      alt.ciz();
    } catch (e) {
      if (e.durum === 401) location.reload(); // oturum bittiyse giriş ekranı açılır
      else if (bu === istek && e.name !== "AbortError") { govde.replaceChildren(hataBildirimi(e.message, yenile)); alt.kok.hidden = true; }
    } finally {
      if (bu === istek) for (const e of [govde, alt.kok]) e.removeAttribute("aria-busy");
    }
  }
  const ust = el("section", { class: "rakamlar", "aria-labelledby": "rakamlar-baslik" },
    el("div", { class: "rakamlar__ust" },
      el("h2", { id: "rakamlar-baslik" }, "Rakamlar"),
      el("fieldset", { class: "secim" }, el("legend", {}, "Dönem"), Object.entries(DONEMLER).map(([id, ad]) =>
        el("label", {}, el("input", { type: "radio", name: "donem", value: id, checked: id === secim.donem, onchange: () => { secim.donem = id; yenile(); } }), el("span", {}, ad))))),
    govde);
  return { ust, alt: alt.kok };
}
