// Çalışan hesabının kuralları: form denetimi ve yöneticinin kendini dışarıda bırakmasını önleyen sınır.
import { ROLLER } from "./yetki.mjs";
import { EN_AZ_SIFRE, EN_COK_SIFRE, epostaDuzelt, epostaGecerli } from "./giris.mjs";
import { tekSatir } from "./siparis.mjs";

export const KAPALI_OZET = "giris-yok"; // örnek verideki personel; hesabı yoktur, listede görünmez

// h boşsa v kaydedilebilir. Düzenlemede boş bırakılan şifre değişmez.
export function calisanDenetle(govde, yeni) {
  const g = govde && typeof govde === "object" && !Array.isArray(govde) ? govde : {}, h = {};
  const v = { ad: tekSatir(g.ad), eposta: epostaDuzelt(g.eposta), rol: typeof g.rol === "string" && Object.hasOwn(ROLLER, g.rol) ? g.rol : "", sifre: typeof g.sifre === "string" ? g.sifre : "" };
  if (v.ad.length < 2 || v.ad.length > 80) h.ad = "Adını yaz, 2 ile 80 karakter arası.";
  if (!epostaGecerli(v.eposta)) h.eposta = "E-posta adresi eksik görünüyor. Örnek: ad@ornek.com";
  if (!v.rol) h.rol = "Rolünü seç.";
  if (yeni || v.sifre) {
    if (v.sifre.length < EN_AZ_SIFRE) h.sifre = `Şifre en az ${EN_AZ_SIFRE} karakter olmalı.`;
    else if (v.sifre.length > EN_COK_SIFRE) h.sifre = `Şifre en fazla ${EN_COK_SIFRE} karakter olabilir.`;
  }
  return { v, h };
}

// Yönetici kendi hesabını kapatamaz, kendi rolünü değiştiremez. Bu yüzden panelde her zaman en az bir yönetici kalır.
export const kendiEngeli = ({ no, kim, rol = "yonetici", aktif = true }) => (no !== kim ? "" : !aktif ? "Kendi hesabını kapatamazsın." : rol !== "yonetici" ? "Kendi rolünü değiştiremezsin." : "");
