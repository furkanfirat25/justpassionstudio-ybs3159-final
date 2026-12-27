-- JustPassionStudio ortak veritabanı (SQLite). Site formları buraya yazar, CRM aynı dosyayı okur.
-- Sunucu açılırken çalışır; tablolar varsa dokunmaz.

CREATE TABLE IF NOT EXISTS mesajlar (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  ad             TEXT NOT NULL CHECK (length(ad) BETWEEN 2 AND 80),
  eposta         TEXT NOT NULL CHECK (length(eposta) BETWEEN 6 AND 120),
  konu           TEXT NOT NULL CHECK (konu IN ('siparis', 'toplu', 'baski', 'diger')),
  mesaj          TEXT NOT NULL CHECK (length(mesaj) BETWEEN 10 AND 1500),
  durum          TEXT NOT NULL DEFAULT 'yeni' CHECK (durum IN ('yeni', 'okundu', 'yanitlandi')),
  eposta_durumu  TEXT NOT NULL DEFAULT 'kapali' CHECK (eposta_durumu IN ('kapali', 'bekliyor', 'gonderildi', 'gonderilemedi')),
  kvkk_zamani    TEXT NOT NULL, -- aydınlatma metninin okunduğu an (UTC)
  olusturma      TEXT NOT NULL  -- mesajın geldiği an (UTC)
);

CREATE INDEX IF NOT EXISTS mesajlar_durum ON mesajlar (durum, olusturma);

CREATE TABLE IF NOT EXISTS teklifler (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  ad             TEXT NOT NULL CHECK (length(ad) BETWEEN 2 AND 80),
  eposta         TEXT NOT NULL CHECK (length(eposta) BETWEEN 6 AND 120),
  telefon        TEXT CHECK (length(telefon) <= 25),
  kalip          TEXT NOT NULL, -- website/js/products.js içindeki kimlik
  renk           TEXT NOT NULL,
  baski          TEXT NOT NULL CHECK (baski IN ('oner', 'dtg', 'dtf', 'nakis')),
  teslim         TEXT,          -- istenen gün, YYYY-AA-GG
  aciklama       TEXT CHECK (length(aciklama) <= 1500),
  durum          TEXT NOT NULL DEFAULT 'yeni' CHECK (durum IN ('yeni', 'teklif_verildi', 'onaylandi', 'iptal')),
  eposta_durumu  TEXT NOT NULL DEFAULT 'kapali' CHECK (eposta_durumu IN ('kapali', 'bekliyor', 'gonderildi', 'gonderilemedi')),
  kvkk_zamani    TEXT NOT NULL,
  olusturma      TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS teklifler_durum ON teklifler (durum, olusturma);

-- Bir talebin beden dağılımı: her beden bir satır.
CREATE TABLE IF NOT EXISTS teklif_bedenleri (
  teklif_id  INTEGER NOT NULL REFERENCES teklifler (id) ON DELETE CASCADE,
  beden      TEXT NOT NULL CHECK (beden IN ('XS', 'S', 'M', 'L', 'XL', '2XL', '3XL')),
  adet       INTEGER NOT NULL CHECK (adet BETWEEN 1 AND 999),
  PRIMARY KEY (teklif_id, beden)
);

-- CRM'i kullanan atölye çalışanları. İlk kayıt node tools/crm-kullanici.mjs ile açılır.
CREATE TABLE IF NOT EXISTS kullanicilar (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  ad            TEXT NOT NULL CHECK (length(ad) BETWEEN 2 AND 80),
  eposta        TEXT NOT NULL UNIQUE CHECK (length(eposta) BETWEEN 6 AND 120), -- küçük harfle saklanır
  rol           TEXT NOT NULL CHECK (rol IN ('yonetici', 'musteri_iliskileri', 'atolye')),
  sifre_ozeti   TEXT NOT NULL, -- şifrenin kendisi değil, scrypt özeti ve kişiye özel tuzu
  aktif         INTEGER NOT NULL DEFAULT 1 CHECK (aktif IN (0, 1)),
  olusturma     TEXT NOT NULL
);

-- Açık oturumlar. Çerezdeki anahtarın kendisi değil özeti durur; dosyayı gören biri oturuma giremez.
CREATE TABLE IF NOT EXISTS oturumlar (
  anahtar_ozeti  TEXT PRIMARY KEY,
  kullanici_id   INTEGER NOT NULL REFERENCES kullanicilar (id) ON DELETE CASCADE,
  olusturma      TEXT NOT NULL,
  bitis          TEXT NOT NULL -- girişten 12 saat sonrası (UTC)
);

CREATE INDEX IF NOT EXISTS oturumlar_kullanici ON oturumlar (kullanici_id);
