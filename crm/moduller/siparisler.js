import { el, bosDurum } from "../ortak.js";

export const ciz = () => [bosDurum({
  baslik: "Sipariş takibi henüz yapılmadı",
  metin: "Onaylanan teklifler burada siparişe dönüşecek ve üretim aşamasıyla izlenecek. Şimdilik gelen işleri Teklifler ekranından görebilirsin.",
  eylemler: [el("a", { class: "dugme dugme--cizgi", href: "#/teklifler" }, "Tekliflere git")]
})];
