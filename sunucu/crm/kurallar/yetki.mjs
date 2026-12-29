// Soldaki adlar kodda ve veritabanında kalır, ekranda `ad` görünür. `ilk`, girişten sonra açılan ekrandır; `is`, giriş ekranında rolün altında yazar.
// `sirada`, içeriği sonraki adımda gelecek ekrandır; menüde bu yazar.
// Kim hangi ekranı açar? Menü, Görev ve Yetki tablosu ve sunucu denetimi bu tek listeyi kullanır.
export const ROLLER = {
  yonetici: { ad: "Yönetici", ilk: "panel", is: "Rakamlar, hedefler ve bütün ekranlar" },
  musteri_iliskileri: { ad: "Müşteri İlişkileri", ilk: "musteri-masasi", is: "Mesajlar, teklifler ve müşteri kayıtları" },
  atolye: { ad: "Baskı Personeli", ilk: "baski-sirasi", is: "Sıradaki baskı işleri ve sipariş aşamaları" }
};

const OFIS = ["yonetici", "musteri_iliskileri"];
const HERKES = [...OFIS, "atolye"];

export const EKRANLAR = [
  { id: "panel", ad: "Yönetici Paneli", soru: "Dün ne oldu, bugün kimi aramalıyım?", roller: ["yonetici"] },
  { id: "musteri-masasi", ad: "Müşteri Masası", soru: "Bugün kime dönmeliyim?", roller: OFIS },
  { id: "baski-sirasi", ad: "Baskı Sırası", soru: "Sırada hangi iş var?", roller: ["yonetici", "atolye"] },
  { id: "musteriler", ad: "Müşteriler", soru: "Bu kişiyle geçmişimiz ne?", roller: OFIS },
  { id: "siparisler", ad: "Siparişler", soru: "Ne aldı, işi hangi aşamada?", roller: HERKES },
  { id: "teklifler", ad: "Teklifler", soru: "Kim ne istiyor, yanıt bekliyor mu?", roller: OFIS },
  { id: "destek", ad: "Mesajlar ve Destek", soru: "Hangi sorun kimin sorumluluğunda?", roller: OFIS },
  { id: "kampanyalar", ad: "Kampanyalar", soru: "Kimlere ulaştık, kaç kişi döndü?", roller: OFIS },
  { id: "analitik", ad: "Analitik", soru: "Hangi müşteri grubuna ne yapmalıyız?", roller: ["yonetici"] },
  { id: "yetki", ad: "Görev ve Yetki", soru: "Kim neyi görebilir ve değiştirebilir?", roller: ["yonetici"] }
];

// Giriş ekranında seçilen rol yetki vermez, yalnızca açılacak ekranı belirler. Yetki her zaman hesabın kendi rolünden gelir.
// Yönetici her rolün ekranıyla başlayabilir; öteki hesaplar yalnızca kendi rolüyle. null: hesap bu seçimle giremez.
export const girisRolleri = () => Object.entries(ROLLER).map(([id, r]) => ({ id, ad: r.ad, is: r.is, ilk: r.ilk }));
export function ilkEkran(rol, secilen) {
  if (secilen === undefined || secilen === "") return ROLLER[rol].ilk;
  return Object.hasOwn(ROLLER, secilen) && acabilir(rol, ROLLER[secilen].ilk) && (secilen === rol || rol === "yonetici") ? ROLLER[secilen].ilk : null;
}

export const acabilir = (rol, ekranId) => EKRANLAR.some((e) => e.id === ekranId && e.roller.includes(rol));
// Rolün kendi ekranı menüde en üsttedir.
export const ekranlari = (rol) => EKRANLAR.filter((e) => e.roller.includes(rol)).sort((a, b) => (b.id === ROLLER[rol].ilk) - (a.id === ROLLER[rol].ilk))
  .map(({ id, ad, soru, sirada }) => ({ id, ad, soru, sirada }));
