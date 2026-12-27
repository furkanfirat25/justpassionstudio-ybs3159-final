import { bosDurum, grafikAlani } from "../ortak.js";

export const ciz = () => [grafikAlani({
  baslik: "Müşteri grupları",
  icerik: bosDurum({ metin: "Müşteriler sipariş geçmişine göre gruplanacak ve her grup için bir öneri çıkacak. Hesap için önce sipariş kayıtları gerekiyor; bu ekranda şimdilik yapılacak bir iş yok." })
})];
