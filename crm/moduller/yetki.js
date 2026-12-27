import { el, veriTablosu, rozet } from "../ortak.js";

export async function ciz({ api }) {
  const { roller, ekranlar } = await api("yetkiler");
  return [
    veriTablosu({
      baslik: "Hangi rol hangi ekranı açar?",
      kayitlar: ekranlar,
      sutunlar: [
        { ad: "Ekran", deger: (e) => e.ad },
        ...roller.map((r) => ({ ad: r.ad, deger: (e) => (e.roller.includes(r.id) ? rozet("Açar") : "Göremez") }))
      ]
    }),
    el("p", { class: "aciklama" }, "Bu kuralları sunucu uygular; yetkisi olmayan rol, adresi elle yazsa da veriyi alamaz. Baskı Personeli müşterinin e-postasını ve telefonunu göremez. Şimdilik listeler bu iki bilgiyi hiçbir role göndermiyor."),
    el("p", { class: "aciklama" }, "Kullanıcı ekleme ve yetki değiştirme bu ekranda henüz yok. Yeni kullanıcı, atölye bilgisayarında ", el("code", {}, "node tools/crm-kullanici.mjs"), " komutuyla açılır.")
  ];
}
