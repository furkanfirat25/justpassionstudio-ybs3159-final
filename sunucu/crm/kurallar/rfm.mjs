// Müşteri gruplarının tek kural kaynağı: R, F, M puan sınırları, on grubun haritadaki yeri ve önerisi.
// Elle yazılmış eşiklerdir, tahmin yapan bir model değildir. Gerekçesi docs/rfm-stratejileri.md içindedir.

// Sınırların kendisi yüksek puanı alır: tam 30 gün R5, 31 gün R4; tam 6 sipariş F5; tam 15.000 ₺ M5.
export const ESIKLER = {
  r: [30, 60, 120, 180],                // son siparişin üstünden en çok kaç gün geçti: 5, 4, 3, 2; daha eskisi 1
  f: [6, 4, 3, 2],                      // en az kaç geçerli sipariş: 5, 4, 3, 2; tek sipariş 1
  m: [1500000, 500000, 250000, 100000]  // en az kaç kuruş net harcama: 5, 4, 3, 2; daha azı 1
};
const puan = (sira) => (sira === -1 ? 1 : 5 - sira);
export const rPuani = (gun) => puan(ESIKLER.r.findIndex((e) => gun <= e));
export const fPuani = (siparis) => puan(ESIKLER.f.findIndex((e) => siparis >= e));
export const mPuani = (kurus) => puan(ESIKLER.m.findIndex((e) => kurus >= e));

// r ve f: grubun 5 × 5 haritada kapladığı aralık. On grup 25 kareyi boşluksuz ve çakışmadan doldurur.
export const GRUPLAR = [
  { id: "kaybetme", ad: "Kaybetmemeliyiz", r: [1, 2], f: [5, 5], kim: "Çok sık alıyordu, 120 günden uzun süredir yok.", oneri: "Tek tek ara. Eski tasarımını yeniden basmayı öner." },
  { id: "sadik", ad: "Sadık müşteriler", r: [3, 4], f: [4, 5], kim: "Düzenli alıyor, son bir ayda uğramadı.", oneri: "Son aldığı ürünün yeni rengini ya da kalıbını göster." },
  { id: "sampiyon", ad: "Şampiyonlar", r: [5, 5], f: [4, 5], kim: "Hem sık alıyor hem yeni aldı.", oneri: "Teşekkür et. Yeni sezon baskılarını önce onlara göster." },
  { id: "risk", ad: "Risk altında", r: [1, 2], f: [3, 4], kim: "Birkaç kez aldı, 120 günden uzun süredir yok.", oneri: "İzni olanlara geri dönüş teklifi gönder, dönüşü 30 gün izle." },
  { id: "ilgi", ad: "İlgi bekliyor", r: [3, 3], f: [3, 3], kim: "Üç kez aldı, araya 60 günden fazla girdi.", oneri: "Yazıp hâlini sor. Aklında yeni bir iş varsa numune fotoğrafı yolla." },
  { id: "potansiyel", ad: "Potansiyel sadıklar", r: [4, 5], f: [2, 3], kim: "Son 60 günde aldı, ikinci ya da üçüncü siparişi.", oneri: "Sıradaki siparişini kolaylaştır: tasarımı hazır, bedeni kayıtlı." },
  { id: "uykuda", ad: "Uykuda", r: [1, 2], f: [1, 2], kim: "Bir iki kez aldı, 120 günden uzun süredir yok.", oneri: "Çok zaman ayırma. İzni olanlara sezonda bir mesaj yeter." },
  { id: "uyumak", ad: "Uyumak üzere", r: [3, 3], f: [1, 2], kim: "Bir iki kez aldı, 60 günden uzun süredir yok.", oneri: "Uykuya dalmadan hatırlat: aldığı ürünün yeni baskılarını göster." },
  { id: "umut", ad: "Umut vadeden", r: [4, 4], f: [1, 1], kim: "İlk siparişini 31 ile 60 gün önce verdi.", oneri: "Memnun kaldı mı, sor. İkinci sipariş için fikir ver." },
  { id: "yeni", ad: "Yeni müşteriler", r: [5, 5], f: [1, 1], kim: "İlk siparişini son 30 günde verdi.", oneri: "Hoş geldin de. Yıkama ve bakım bilgisini gönder." }
];
const icinde = ([alt, ust], p) => p >= alt && p <= ust;
export const grupSirasi = (r, f) => GRUPLAR.findIndex((g) => icinde(g.r, r) && icinde(g.f, f));

export const DONUS_GUN = 30; // grubun kendiliğinden dönüşü bu kadar günde ölçülür

// Hiç geçerli siparişi olmayan müşteriye puan verilmez.
export function rfmPuanla({ gun, siparis, harcama }) {
  if (!siparis) return null;
  const r = rPuani(gun), f = fPuani(siparis);
  return { r, f, m: mPuani(harcama), grup: grupSirasi(r, f) };
}
