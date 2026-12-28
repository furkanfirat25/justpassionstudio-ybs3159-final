import { el, bosDurum } from "../ortak.js";

export const ciz = () => [bosDurum({
  baslik: "Sırada: kampanyalar",
  metin: "Her kampanyanın kaç kişiye ulaştığı ve kaçının siparişe döndüğü burada görünecek. Yalnızca kampanya izni olan müşteriler hedef olur.",
  eylemler: [el("a", { class: "dugme dugme--cizgi", href: "#/musteriler" }, "Müşterilere git")]
})];
