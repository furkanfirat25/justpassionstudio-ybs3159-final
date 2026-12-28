// Yalnızca kabul testinde yüklenir: sunucunun saatini istenen güne alır. Kullanım: node --import ./tools/deneme-saati.mjs sunucu/just-ai.mjs
const Gercek = Date;
let kayma = 0;
globalThis.Date = class extends Gercek {
  constructor(...d) { if (d.length) super(...d); else super(Gercek.now() + kayma); }
  static now() { return Gercek.now() + kayma; }
};
process.on("message", (m) => { if (m?.saat) { kayma = Gercek.parse(m.saat) - Gercek.now(); process.send({ saat: m.saat }); } });
process.channel?.unref();
