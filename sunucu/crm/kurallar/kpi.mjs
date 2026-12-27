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

// Bugün dahil biten dönem ve hemen öncesindeki eş uzunluktaki dönem. Dönem şu anda biter; bugün bitmediği için önceki dönem de son gününün aynı saatinde kesilir. Bilinmeyen ad null döner.
export function donemBul(id, simdi = new Date()) {
  if (!Object.hasOwn(DONEMLER, id)) return null;
  const son = gunu(simdi), bas = DONEMLER[id](son), gun = kacGun(bas, son);
  return { id, bas, son, gun, bit: new Date(simdi).toISOString(), onceki: { bas: ekle(bas, -gun), son: ekle(bas, -1), bit: new Date(+new Date(simdi) - gun * GUN_MS).toISOString() } };
}

// Veritabanı UTC tutar: başlangıç gününün başı dahil, bitişin ertesi gününün başı (ya da verilen an) hariç.
export const sinirlar = ({ bas, son, bit }) => [an(bas), bit ?? an(ekle(son, 1))];

// Grafikteki sütunlar: 30 güne kadar gün, 90 günde bugünden geriye yedişer gün, yılda ay. Kenardaki dilim kısa kalabilir.
export function dilimler({ id, bas, son, gun }) {
  const liste = [];
  if (id === "yil") {
    for (let ay = Number(bas.slice(5, 7)), yil = bas.slice(0, 4); ay <= Number(son.slice(5, 7)); ay++) {
      const ilk = `${yil}-${String(ay).padStart(2, "0")}-01`, sonGun = new Date(Date.UTC(yil, ay, 0)).toISOString().slice(0, 10);
      liste.push({ bas: ilk, son: sonGun < son ? sonGun : son });
    }
    return { birim: "ay", liste };
  }
  const boy = gun > 31 ? 7 : 1;
  for (let bit = son; bit >= bas; bit = ekle(bit, -boy)) {
    const ilk = ekle(bit, 1 - boy);
    liste.unshift({ bas: ilk < bas ? bas : ilk, son: bit });
  }
  return { birim: boy === 7 ? "hafta" : "gun", liste };
}

// Sipariş tutarı aralıklarının alt sınırları, kuruş. Alt sınır dahil, bir sonrakinin başı hariç.
export const TUTAR_SINIRLARI = [0, 100000, 200000, 500000, 1000000, 2000000];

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
