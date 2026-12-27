// Panel rakamlarının kuralları: dönem sınırları ve formüller. Tanımların kaynağı docs/kpi-sozlugu.md dosyasıdır.
const GUN_MS = 86400000;
const GUN = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" });
export const gunu = (zaman) => GUN.format(new Date(zaman)); // Türkiye takvim günü, "2026-12-27"
const ekle = (gun, n) => new Date(Date.parse(gun) + n * GUN_MS).toISOString().slice(0, 10);
const kacGun = (bas, son) => (Date.parse(son) - Date.parse(bas)) / GUN_MS + 1;
const an = (gun) => new Date(`${gun}T00:00:00+03:00`).toISOString();

const DONEMLER = {
  7: (bugun) => ekle(bugun, -6),
  30: (bugun) => ekle(bugun, -29),
  90: (bugun) => ekle(bugun, -89),
  yil: (bugun) => `${bugun.slice(0, 4)}-01-01`
};

// Bugün dahil biten dönem ve hemen öncesindeki eş uzunluktaki dönem. Bilinmeyen ad null döner.
export function donemBul(id, simdi = new Date()) {
  if (!Object.hasOwn(DONEMLER, id)) return null;
  const son = gunu(simdi), bas = DONEMLER[id](son), gun = kacGun(bas, son);
  return { id, bas, son, gun, onceki: { bas: ekle(bas, -gun), son: ekle(bas, -1) } };
}

// Veritabanı UTC tutar: başlangıç gününün başı dahil, bitişin ertesi gününün başı hariç.
export const sinirlar = ({ bas, son }) => [an(bas), an(ekle(son, 1))];

const oran = (pay, payda, yuvarla) => (payda ? yuvarla(pay / payda) : null); // sıfır paydada hesap yok
const ondalik = (x) => Math.round(x * 10) / 10;

export const hesapla = (t) => ({
  satis: t.net,
  siparis: t.siparis,
  sepet: oran(t.net, t.siparis, Math.round),
  aktif: t.aktif,
  yeni: t.yeni,
  tekrar: oran(100 * t.tekrar, t.aktif, ondalik),
  cozum: oran(t.cozumSaat, t.cozulen, ondalik)
});
