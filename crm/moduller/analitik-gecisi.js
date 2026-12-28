// Analitik ekranının iki görünümü arasındaki geçiş. Bağlantıdır; adres değişir, geri tuşu çalışır.
import { el } from "../ortak.js";

export const analitikGecisi = (acik) => el("nav", { class: "analitik-gecis", "aria-label": "Analitik görünümü" },
  [["gruplar", "Gruplar", "#/analitik"], ["kohort", "Geri dönüş", "#/analitik/kohort"]].map(([id, ad, adres]) => el("a", { href: adres, "aria-current": id === acik ? "page" : null }, ad)));
