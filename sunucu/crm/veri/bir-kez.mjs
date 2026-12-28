// Yanıtı yolda kaybolan form yeniden gönderilirse ikinci kayıt açılmaz, ilk yanıt döner. Anahtarı form açılırken tarayıcı üretir.
export function birKez(is) {
  const yanitlar = new Map();
  return (govde, kisi = {}) => {
    const anahtar = typeof govde?.anahtar === "string" && govde.anahtar.length <= 60 ? `${kisi.kim ?? ""}:${govde.anahtar}` : null;
    if (yanitlar.has(anahtar)) return yanitlar.get(anahtar);
    const yanit = is(govde, kisi);
    if (anahtar && yanit.durum === 201) yanitlar.set(anahtar, yanit);
    if (yanitlar.size > 500) yanitlar.delete(yanitlar.keys().next().value);
    return yanit;
  };
}
