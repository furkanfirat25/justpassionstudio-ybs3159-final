// Ekrandaki süzülmüş müşterileri CSV metnine çevirir. Satırlar sunucunun gönderdiği alanlardan yazılır:
// telefon ve e-posta listede hiç bulunmaz, harcama yalnızca Yönetici'ye gelir.
const GUN = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" });
const gun = (zaman) => (zaman ? GUN.format(new Date(zaman)) : "");

// Excel =, +, - ve @ ile başlayan metni formül sayar; başına kesme işareti konunca yalnızca metin olur.
const hucre = (d) => {
  let m = String(d ?? "");
  if (/^[=+\-@\t\r]/.test(m)) m = `'${m}`;
  return /[";\r\n]/.test(m) ? `"${m.replaceAll('"', '""')}"` : m;
};

export function csvYap(kayitlar, { turler, kaynaklar, tutar }) {
  const sutunlar = [
    ["Kayıt no", (m) => `K-${m.no}`], ["Ad", (m) => m.ad], ["Tür", (m) => turler[m.tur]], ["Şehir", (m) => m.sehir], ["Kaynak", (m) => kaynaklar[m.kaynak]],
    ["Durum", (m) => (m.durum === "arsiv" ? "Arşiv" : "Aktif")], ["Sipariş", (m) => m.siparis],
    ...(tutar ? [["Harcama (TL)", (m) => (m.harcama / 100).toFixed(2).replace(".", ",")]] : []),
    ["Son sipariş", (m) => gun(m.son)], ["Kayıt tarihi", (m) => gun(m.kayit)], ["Kayıt türü", (m) => (m.ornek ? "Örnek" : "Gerçek")]
  ];
  // Baştaki işaret Türkçe harfler, noktalı virgül ise sütunlar Excel'de doğru açılsın diyedir.
  return `\uFEFF${[sutunlar.map(([ad]) => hucre(ad)), ...kayitlar.map((m) => sutunlar.map(([, al]) => hucre(al(m))))].map((s) => s.join(";")).join("\r\n")}\r\n`;
}
