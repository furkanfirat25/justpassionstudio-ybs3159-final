// Teklifler ile Mesajlar ve Destek ekranlarının ortak listesi: arama, durum filtresi, tablo. Salt okunurdur.
import { el, arama, filtre, veriTablosu, rozet, bosDurum, tarih, kucuk } from "../ortak.js";

export function kayitListesi({ baslik, veri, durumlar, bos }) {
  if (!veri.kayitlar.length) return bosDurum(bos);
  let aranan = "", durum = "";
  const sayi = el("p", { class: "liste__sayi", role: "status" });
  const yer = el("div");

  const ciz = () => {
    const secilen = veri.kayitlar.filter((k) => (!durum || k.durum === durum) && kucuk(`${k.no} ${k.ad}`).includes(kucuk(aranan.trim())));
    const sinirli = veri.toplam > veri.kayitlar.length ? ` En yeni ${veri.kayitlar.length} kayıt içinde aranıyor, toplam ${veri.toplam}.` : "";
    sayi.textContent = `${secilen.length} kayıt.${sinirli}`;
    yer.replaceChildren(secilen.length
      ? veriTablosu({
        baslik, kayitlar: secilen,
        sutunlar: [
          { ad: "Kayıt no", deger: (k) => k.no },
          { ad: "Ad", deger: (k) => k.ad },
          { ad: "Kaynak", deger: (k) => (k.ornek ? "Örnek" : rozet("Siteden")) },
          { ad: "Tarih", deger: (k) => el("time", { datetime: k.olusturma }, tarih(k.olusturma)) },
          { ad: "Durum", deger: (k) => rozet(durumlar[k.durum] ?? k.durum, k.durum === "yeni") }
        ]
      })
      : bosDurum({ metin: "Aramana uyan kayıt yok.", eylemler: [el("button", { class: "dugme dugme--cizgi", type: "button", onclick: temizle }, "Aramayı temizle")] }));
  };
  const ara = arama({ etiket: "Ad ya da kayıt no ara", degisince: (d) => { aranan = d; ciz(); } });
  const suz = filtre({ etiket: "Durum", secenekler: durumlar, degisince: (d) => { durum = d; ciz(); } });
  const temizle = () => { aranan = durum = ara.girdi.value = suz.girdi.value = ""; ciz(); ara.girdi.focus(); };
  ciz();
  return el("div", { class: "liste" }, el("div", { class: "liste__araclar" }, ara.kok, suz.kok), sayi, yer);
}
