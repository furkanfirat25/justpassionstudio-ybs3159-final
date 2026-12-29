/* Just AI'da hazırlanan tasarımı teklif formuna taşır (tasarla.html → teklif.html?tasarim=just-ai).
   Dosya birkaç MB olabildiği için tarayıcının kendi veritabanında (IndexedDB) bekler; sunucuya
   ancak form gönderilince gider. Kayıt tektir, bir gün sonra ya da talep gönderilince silinir. */
(function () {
  "use strict";

  var EN_COK_BAYT = 8 * 1024 * 1024; // sunucu/gorsel.mjs ile aynı
  var BIR_GUN = 86400000;

  function islem(kip, is) {
    return new Promise(function (tamam, hata) {
      var ac = window.indexedDB.open("just-ai", 1);
      ac.onupgradeneeded = function () { ac.result.createObjectStore("tasarim"); };
      ac.onerror = function () { hata(ac.error); };
      ac.onsuccess = function () {
        var vt = ac.result, t = vt.transaction("tasarim", kip), istek = is(t.objectStore("tasarim"));
        t.oncomplete = function () { vt.close(); tamam(istek.result); };
        t.onerror = t.onabort = function () { vt.close(); hata(t.error); };
      };
    });
  }

  // 8 MB'ı aşan görsel, saydamlığını koruyan WebP'ye çevrilir.
  function sigdir(blob) {
    if (blob.size <= EN_COK_BAYT) return Promise.resolve(blob);
    return window.createImageBitmap(blob).then(function (resim) {
      var c = document.createElement("canvas");
      c.width = 2400;
      c.height = Math.round(2400 * resim.height / resim.width);
      c.getContext("2d").drawImage(resim, 0, 0, c.width, c.height);
      return new Promise(function (tamam, hata) {
        c.toBlob(function (b) { if (b && b.size <= EN_COK_BAYT) tamam(b); else hata(new Error("Tasarım küçültülemedi.")); }, "image/webp", 0.92);
      });
    });
  }

  window.TasarimTasi = {
    koy: function (blob, ad, not) {
      return sigdir(blob).then(function (b) {
        return islem("readwrite", function (d) {
          return d.put({ blob: b, ad: ad + (b.type === "image/webp" ? ".webp" : ".png"), not: not, zaman: Date.now() }, "son");
        });
      });
    },
    al: function () {
      return islem("readonly", function (d) { return d.get("son"); }).then(function (k) {
        return k && Date.now() - k.zaman < BIR_GUN ? k : null;
      });
    },
    sil: function () { return islem("readwrite", function (d) { return d.delete("son"); }).catch(function () {}); }
  };
})();
