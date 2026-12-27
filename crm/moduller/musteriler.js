import { el, bosDurum } from "../ortak.js";

export const ciz = () => [bosDurum({
  baslik: "Müşteri kartları henüz yapılmadı",
  metin: "Her müşterinin teklifleri, siparişleri ve görüşmeleri burada tek kartta toplanacak. Şimdilik kişileri teklif listesinde adıyla arayabilirsin.",
  eylemler: [el("a", { class: "dugme dugme--cizgi", href: "#/teklifler" }, "Tekliflerde ara")]
})];
