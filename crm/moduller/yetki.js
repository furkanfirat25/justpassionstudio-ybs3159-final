// Görev ve Yetki ekranı: çalışan hesapları, #/yetki/tablo adresindeki rol tabloları ve #/yetki/yedek adresindeki yedek bölümü.
import { el, simge, veriTablosu } from "../ortak.js";
import { yedekCiz } from "./yedek.js";
import { calisanlarCiz } from "./calisanlar.js";

export const karsilama = true; // soru satırını ekran kendi yazar
export const kayitPenceresi = true;

const isaret = (var_, evet, hayir) => el("span", { class: var_ ? "yetki yetki--var" : "yetki" }, simge(var_ ? "tik" : "iptal"), var_ ? evet : hayir);
const gecis = (acik) => el("nav", { class: "analitik-gecis yetki-gecis", "aria-label": "Görev ve Yetki bölümleri" },
  [["calisanlar", "Çalışanlar", "#/yetki"], ["tablo", "Yetkiler", "#/yetki/tablo"], ["yedek", "Yedek", "#/yetki/yedek"]].map(([id, ad, adres]) => el("a", { href: adres, "aria-current": id === acik ? "page" : null }, ad)));

export async function ciz({ api, kayit, ekranlar: menu }) {
  if (kayit === "yedek") return yedekCiz({ api, gecis: gecis("yedek") });
  if (kayit !== "tablo") return calisanlarCiz({ api, gecis: gecis("calisanlar") });
  const { roller, ekranlar, isler } = await api("yetkiler");
  const tablo = (baslik, ilk, kayitlar, evet, hayir) => veriTablosu({
    baslik, kayitlar, sutunlar: [{ ad: ilk, deger: (k) => k.ad }, ...roller.map((r) => ({ ad: r.ad, deger: (k) => isaret(k.roller.includes(r.id), evet, hayir) }))]
  });
  return [
    gecis("tablo"),
    el("p", { class: "soru" }, menu.find((e) => e.id === "yetki").soru),
    tablo("Hangi rol hangi ekranı açar?", "Ekran", ekranlar, "Açar", "Göremez"),
    tablo("Hangi rol ne yapabilir?", "İş", isler, "Yapar", "Yapamaz"),
    el("p", { class: "aciklama" }, "Bu kuralları sunucu uygular; yetkisi olmayan rol, adresi elle yazsa da veriyi alamaz. Baskı Personeli müşterinin e-postasını ve telefonunu göremez.")
  ];
}
