// Teklifin tek kural kaynağı: durum yolu, siparişe dönme şartı ve müşterinin gördüğü numara.
export const NO_BASI = 1000; // müşterinin gördüğü T-1001 numarası, kayıt numarasından 1000 fazladır

// "onaylandi" elle seçilmez: müşteri kabul edince teklif siparişe çevrilir ve bu duruma siparişle birlikte geçer. İptal edilen teklif yeniden açılabilir.
const GECIS = { yeni: ["teklif_verildi", "iptal"], teklif_verildi: ["iptal"], onaylandi: ["iptal"], iptal: ["yeni"] };
export const gecilir = ({ durum, siparis }) => (siparis ? [] : GECIS[durum]); // siparişe dönen teklifin durumu artık siparişte izlenir
export const cevrilir = ({ durum, siparis }) => !siparis && ["teklif_verildi", "onaylandi"].includes(durum);
