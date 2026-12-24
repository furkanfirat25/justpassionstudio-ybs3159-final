-- JustPassionStudio ortak veritabanı (SQLite). Site formları buraya yazar, CRM aynı dosyayı okuyacak.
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
