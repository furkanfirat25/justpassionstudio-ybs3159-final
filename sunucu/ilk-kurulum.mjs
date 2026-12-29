// Canlı yayında ilk açılış: terminal olmadığı için ilk yöneticiyi barındırma panelindeki değişkenlerden açar.
// Yalnızca hiç kullanıcı yokken çalışır; sonradan değişkeni değiştirmek var olan şifreyi değiştirmez.
// ORNEK_VERI=evet ise ve hiç müşteri yoksa sentetik örnek kayıtları da yükler.
import { vt, birlikte } from "./iletisim.mjs";
import { EN_AZ_SIFRE, EN_COK_SIFRE, epostaDuzelt, epostaGecerli, sifreOzeti } from "./crm/kurallar/giris.mjs";
import { kullaniciEkle, kullaniciSayisi } from "./crm/veri/kullanicilar.mjs";

export async function ilkKurulum(ortam = process.env) {
  const notlar = [];
  const eposta = epostaDuzelt(ortam.YONETICI_EPOSTA), sifre = ortam.YONETICI_SIFRE || "";
  if (!kullaniciSayisi()) {
    if (!eposta && !sifre) notlar.push("CRM'de henüz kullanıcı yok: YONETICI_EPOSTA ve YONETICI_SIFRE değişkenlerini ekle.");
    else if (!epostaGecerli(eposta)) notlar.push("İlk yönetici açılmadı: YONETICI_EPOSTA geçerli bir adres değil.");
    else if (sifre.length < EN_AZ_SIFRE || sifre.length > EN_COK_SIFRE) notlar.push(`İlk yönetici açılmadı: YONETICI_SIFRE en az ${EN_AZ_SIFRE} karakter olmalı.`);
    else {
      kullaniciEkle({ ad: (ortam.YONETICI_AD || "").trim().slice(0, 80) || "Yönetici", eposta, rol: "yonetici", sifreOzeti: await sifreOzeti(sifre) });
      notlar.push("İlk yönetici açıldı. YONETICI_SIFRE değişkenini artık silebilirsin.");
    }
  }
  if (/^evet$/i.test((ortam.ORNEK_VERI || "").trim()) && !vt.prepare("SELECT 1 FROM musteriler LIMIT 1").get()) {
    const { yukle } = await import("../database/ornek-veri.mjs");
    yukle(vt, birlikte);
    notlar.push("Örnek müşteriler ve siparişler yüklendi.");
  }
  return notlar;
}
