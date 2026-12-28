import { el, bosDurum } from "../ortak.js";

export const ciz = () => [bosDurum({
  baslik: "Sırada: müşteri grupları",
  metin: "Müşteriler ne kadar yakın zamanda ve ne sıklıkla aldığına göre gruplanacak, her grup için bir öneri çıkacak. İlk işaret olan \"İlgi bekliyor\" listesi Müşteriler ekranında hazır.",
  eylemler: [el("a", { class: "dugme dugme--cizgi", href: "#/musteriler" }, "Müşterilere git")]
})];
