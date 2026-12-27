import { el, bolum, bosDurum } from "../ortak.js";

const git = (id, ad) => el("a", { class: "dugme dugme--cizgi", href: `#/${id}` }, ad);

export const ciz = () => [
  bolum("Bugün yapılacaklar", bosDurum({
    metin: "Yanıt bekleyen teklif ve mesajlar burada sıralanacak. Bu bölüm henüz yapılmadı; şimdilik listelere bakabilirsin.",
    eylemler: [git("teklifler", "Tekliflere git"), git("destek", "Mesajlara git")]
  })),
  bolum("Rakamlar", bosDurum({ metin: "Günlük özet, kayıtlardan hesaplanınca burada görünecek. Hesaplar henüz yapılmadı, bu yüzden sayı gösterilmiyor." }))
];
