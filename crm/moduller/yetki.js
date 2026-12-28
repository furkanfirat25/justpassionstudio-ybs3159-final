import { el, simge, veriTablosu } from "../ortak.js";

const isaret = (var_, evet, hayir) => el("span", { class: var_ ? "yetki yetki--var" : "yetki" }, simge(var_ ? "tik" : "iptal"), var_ ? evet : hayir);

export async function ciz({ api }) {
  const { roller, ekranlar, isler } = await api("yetkiler");
  const tablo = (baslik, ilk, kayitlar, evet, hayir) => veriTablosu({
    baslik, kayitlar, sutunlar: [{ ad: ilk, deger: (k) => k.ad }, ...roller.map((r) => ({ ad: r.ad, deger: (k) => isaret(k.roller.includes(r.id), evet, hayir) }))]
  });
  return [
    tablo("Hangi rol hangi ekranı açar?", "Ekran", ekranlar, "Açar", "Göremez"),
    tablo("Hangi rol ne yapabilir?", "İş", isler, "Yapar", "Yapamaz"),
    el("p", { class: "aciklama" }, "Bu kuralları sunucu uygular; yetkisi olmayan rol, adresi elle yazsa da veriyi alamaz. Baskı Personeli müşterinin e-postasını ve telefonunu göremez."),
    el("p", { class: "aciklama" }, "Yeni kullanıcı bu ekrandan açılmaz, sistemi kuran kişi atölye bilgisayarında açar.")
  ];
}
