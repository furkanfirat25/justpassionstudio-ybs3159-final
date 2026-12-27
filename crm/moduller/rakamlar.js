// Paneldeki rakamlar: dönem seçimi, sade kartlar ve her rakamın nasıl hesaplandığını gösteren pencere.
import { el, simge, hataBildirimi, pencereAc, veriTablosu } from "../ortak.js";

const DONEMLER = { 7: "7 gün", 30: "30 gün", 90: "90 gün", yil: "Bu yıl" };
let secili = "30"; // ekranlar arasında gezerken seçim korunur, sayfa yenilenince 30 güne döner

const sayi = (n, basamak = 0) => n.toLocaleString("tr-TR", { minimumFractionDigits: basamak, maximumFractionDigits: basamak });
const lira = (kurus, basamak = 0) => `${sayi(kurus / 100, basamak)}\u00a0₺`;
const saat = (n) => `${sayi(n, 1)}\u00a0saat`;
const yuzde = (n) => `%${n.toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`;

// hesap: seçili dönemde bölünen ve bölen sayılar; kullanıcı sonucu elde yeniden bulabilir.
const RAKAMLAR = {
  satis: { ad: "Net satış", simge: "satis", yaz: lira, formul: "Geçerli siparişlerde (adet − iade) × satış fiyatı. İptal ve tam iade girmez.", kaynak: "Sipariş kalemleri, onay tarihi", hesap: (t) => lira(t.net, 2) },
  siparis: { ad: "Sipariş", simge: "siparisler", yaz: sayi, formul: "Onaylanan siparişlerin sayısı. İptal ve tam iade girmez.", kaynak: "Siparişler, onay tarihi", hesap: (t) => `${sayi(t.siparis)} sipariş` },
  sepet: { ad: "Ortalama sepet", simge: "sepet", yaz: lira, formul: "Net satış ÷ sipariş", kaynak: "Yukarıdaki iki rakam", hesap: (t, d) => `${lira(t.net, 2)} ÷ ${sayi(t.siparis)} = ${lira(d.sepet, 2)}` },
  aktif: { ad: "Aktif müşteri", simge: "musteriler", yaz: sayi, formul: "Dönemde siparişi olan kişi; herkes bir kez sayılır.", kaynak: "Siparişler, onay tarihi", hesap: (t) => `${sayi(t.aktif)} kişi` },
  yeni: { ad: "Yeni müşteri", simge: "yeni", yaz: sayi, formul: "İlk siparişini bu dönemde veren kişi.", kaynak: "Siparişler, müşterinin ilk onay tarihi", hesap: (t) => `${sayi(t.yeni)} kişi` },
  tekrar: { ad: "Tekrar alım", simge: "tekrar", yaz: yuzde, formul: "Dönemde en az iki siparişi olan müşteri ÷ aktif müşteri", kaynak: "Siparişler, onay tarihi", hesap: (t, d) => `${sayi(t.tekrar)} ÷ ${sayi(t.aktif)} = ${yuzde(d.tekrar)}` },
  cozum: { ad: "Ortalama çözüm süresi", simge: "sure", yaz: saat, formul: "Çözülen taleplerde (çözüm − açılış) saatlerinin ortalaması", kaynak: "Destek talepleri, çözüm tarihi", hesap: (t, d) => `${saat(t.cozumSaat)} ÷ ${sayi(t.cozulen)} talep = ${saat(d.cozum)}` }
};
const KARTLAR = ["satis", "siparis", "sepet", "aktif", "yeni", "tekrar"];

const GUN = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const aralik = ({ bas, son }) => GUN.formatRange(new Date(bas), new Date(son));

// Kartın tek satırı: önceki eş uzunluktaki döneme göre değişim. Oran puanla, süre saatle, diğerleri yüzdeyle söylenir.
function degisim(id, { deger, onceki }) {
  const yeni = deger[id], eski = onceki?.[id];
  if (id === "cozum" ? yeni == null : !deger.siparis) return id === "cozum" ? "Bu dönemde çözülen talep yok" : "Bu dönemde sipariş yok";
  if (!onceki) return null; // nedeni tarih satırında yazar
  if (eski == null || (eski === 0 && yeni !== 0)) return "Önceki dönemde yoktu";
  if (yeni === eski) return "Değişmedi";
  const fark = Math.abs(yeni - eski), artti = yeni > eski, oran = (100 * fark) / eski;
  const metin = id === "tekrar" ? `${sayi(fark, 1)} puan ${artti ? "arttı" : "azaldı"}`
    : id === "cozum" ? `${saat(fark)} ${artti ? "uzadı" : "kısaldı"}`
    : `${oran < 1 ? "%1'den az" : `%${sayi(oran)}`} ${artti ? "arttı" : "azaldı"}`;
  return [simge(artti ? "artti" : "azaldi"), metin];
}

const not = (icerik) => icerik && el("span", { class: Array.isArray(icerik) ? "kart__not kart__not--yon" : "kart__not" }, icerik);
const degerYaz = (id, deger) => (deger[id] == null ? "—" : RAKAMLAR[id].yaz(deger[id])); // sıfır paydada sayı yazılmaz

function kart(id, veri) {
  return el("li", { class: id === "satis" || (id === "tekrar" && "satis" in veri.deger) ? "kartlar__genis" : null }, el("div", { class: "kart" },
    el("span", { class: "kart__ust" }, el("span", { class: "kart__simge" }, simge(RAKAMLAR[id].simge))),
    el("span", { class: "kart__sayi" }, degerYaz(id, veri.deger)),
    el("span", { class: "kart__ad" }, RAKAMLAR[id].ad),
    not(degisim(id, veri))));
}

const gosterge = (isim, ad, deger, aciklama) => el("li", {}, el("div", { class: "kart kart--serit" },
  el("span", { class: "kart__simge" }, simge(isim)),
  el("span", {}, el("span", { class: "kart__ad" }, ad), not(aciklama)),
  el("strong", { class: "kart__deger" }, deger)));

function hesapPenceresi({ donem, deger, toplamlar, acikTalep }) {
  const satirlar = [...KARTLAR, "cozum"].filter((id) => id in deger).map((id) => ({
    ...RAKAMLAR[id], sonuc: deger[id] == null ? "Hesaplanamaz, bölünecek kayıt yok" : RAKAMLAR[id].hesap(toplamlar, deger)
  }));
  satirlar.push({ ad: "Açık destek talebi", formul: "Durumu açık ya da işlemde olan talep. Dönem sonundaki değil, şu anki sayıdır; tarih seçimi onu değiştirmez.", kaynak: "Destek talepleri, durum", sonuc: `${sayi(acikTalep)} talep` });
  pencereAc({
    baslik: "Rakamlar nasıl hesaplandı?", genis: true,
    icerik: [
      el("p", {}, `${aralik(donem)}. ${ornekNotu(toplamlar)}Bugün henüz bitmediği için son günün rakamları değişebilir.`),
      veriTablosu({
        baslik: "Formül, kaynak ve bu dönemin hesabı", kayitlar: satirlar,
        sutunlar: [{ ad: "Rakam", deger: (r) => r.ad }, { ad: "Hesap", deger: (r) => r.sonuc }, { ad: "Formül", deger: (r) => r.formul }, { ad: "Kaynak", deger: (r) => r.kaynak }]
      })
    ]
  });
}

const ornekNotu = ({ siparis, ornek }) => (!ornek ? "" : ornek === siparis ? "Bu dönemdeki siparişlerin tamamı örnek kayıt. " : `Bu dönemde ${sayi(ornek)} örnek, ${sayi(siparis - ornek)} gerçek sipariş var. `);

function icerik(veri) {
  const { donem, deger, onceki, toplamlar, acikTalep } = veri;
  return [
    el("p", { class: "rakamlar__donem", role: "status" }, `${aralik(donem)}, bugün dahil. `,
      onceki ? `Değişimler önceki ${sayi(donem.gun)} güne göre (${aralik(donem.onceki)}). ` : `Önceki ${sayi(donem.gun)} günün tamamı kayıtlı olmadığı için karşılaştırma yok. `,
      ornekNotu(toplamlar)),
    el("ul", { class: "kartlar kartlar--rakam", "aria-label": "Dönemin rakamları" }, KARTLAR.filter((id) => id in deger).map((id) => kart(id, veri))),
    el("ul", { class: "kartlar kartlar--serit", "aria-label": "Destek göstergeleri" },
      gosterge("destek", "Açık destek talebi", sayi(acikTalep), "Şu anki sayı, tarihe bağlı değil"),
      gosterge(RAKAMLAR.cozum.simge, RAKAMLAR.cozum.ad, degerYaz("cozum", deger), degisim("cozum", veri))),
    el("button", { class: "dugme dugme--yazi", type: "button", onclick: () => hesapPenceresi(veri) }, "Nasıl hesaplandı?")
  ];
}

export async function rakamlarBolumu(api) {
  const getir = () => api(`rakamlar?donem=${secili}`);
  const govde = el("div", { class: "rakamlar__govde" }, icerik(await getir()));
  let istek = 0;
  async function yenile() {
    const bu = ++istek; // hızlı seçimde yalnızca son yanıt yazılır
    govde.setAttribute("aria-busy", "true");
    try {
      const veri = await getir();
      if (bu === istek) govde.replaceChildren(...icerik(veri));
    } catch (e) {
      if (e.durum === 401) location.reload(); // oturum bittiyse giriş ekranı açılır
      else if (bu === istek && e.name !== "AbortError") govde.replaceChildren(hataBildirimi(e.message, yenile));
    } finally {
      if (bu === istek) govde.removeAttribute("aria-busy");
    }
  }
  return el("section", { class: "rakamlar", "aria-labelledby": "rakamlar-baslik" },
    el("div", { class: "rakamlar__ust" },
      el("h2", { id: "rakamlar-baslik" }, "Rakamlar"),
      el("fieldset", { class: "secim" }, el("legend", {}, "Dönem"), Object.entries(DONEMLER).map(([id, ad]) =>
        el("label", {}, el("input", { type: "radio", name: "donem", value: id, checked: id === secili, onchange: () => { secili = id; yenile(); } }), el("span", {}, ad))))),
    govde);
}
