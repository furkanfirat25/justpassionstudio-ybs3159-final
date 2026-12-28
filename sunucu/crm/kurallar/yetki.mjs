// Soldaki adlar kodda ve veritabanında kalır, ekranda `ad` görünür. `ilk`, girişten sonra açılan ekrandır.
// `sirada`, içeriği sonraki adımda gelecek ekrandır; menüde bu yazar.
// Kim hangi ekranı açar? Menü, Görev ve Yetki tablosu ve sunucu denetimi bu tek listeyi kullanır.
export const ROLLER = {
  yonetici: { ad: "Yönetici", ilk: "panel" },
  musteri_iliskileri: { ad: "Müşteri İlişkileri", ilk: "panel" },
  atolye: { ad: "Baskı Personeli", ilk: "siparisler" }
};

const OFIS = ["yonetici", "musteri_iliskileri"];
const HERKES = [...OFIS, "atolye"];

export const EKRANLAR = [
  { id: "panel", ad: "Yönetici Paneli", soru: "Dün ne oldu, bugün kimi aramalıyım?", roller: OFIS },
  { id: "musteriler", ad: "Müşteriler", soru: "Bu kişiyle geçmişimiz ne?", roller: OFIS },
  { id: "siparisler", ad: "Siparişler", soru: "Ne aldı, işi hangi aşamada?", roller: HERKES },
  { id: "teklifler", ad: "Teklifler", soru: "Kim ne istiyor, yanıt bekliyor mu?", roller: HERKES },
  { id: "destek", ad: "Mesajlar ve Destek", soru: "Hangi sorun kimin sorumluluğunda?", roller: OFIS },
  { id: "kampanyalar", ad: "Kampanyalar", soru: "Kimlere ulaştık, kaç kişi döndü?", roller: OFIS, sirada: true },
  { id: "analitik", ad: "Analitik", soru: "Hangi müşteri grubuna ne yapmalıyız?", roller: OFIS, sirada: true },
  { id: "yetki", ad: "Görev ve Yetki", soru: "Kim neyi görebilir ve değiştirebilir?", roller: ["yonetici"] }
];

export const acabilir = (rol, ekranId) => EKRANLAR.some((e) => e.id === ekranId && e.roller.includes(rol));
export const ekranlari = (rol) => EKRANLAR.filter((e) => e.roller.includes(rol)).map(({ id, ad, soru, sirada }) => ({ id, ad, soru, sirada }));
