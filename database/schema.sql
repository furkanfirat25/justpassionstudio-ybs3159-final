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
  olusturma      TEXT NOT NULL, -- mesajın geldiği an (UTC)
  musteri_id     INTEGER REFERENCES musteriler (id) ON DELETE SET NULL, -- e-posta ile eşleşir
  sentetik       INTEGER NOT NULL DEFAULT 0 CHECK (sentetik IN (0, 1)) -- 1: örnek kayıt, 0: siteden gelen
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
  olusturma      TEXT NOT NULL,
  musteri_id     INTEGER REFERENCES musteriler (id) ON DELETE SET NULL,
  sentetik       INTEGER NOT NULL DEFAULT 0 CHECK (sentetik IN (0, 1))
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

/* --- CRM (Adım 04) --------------------------------------------------------
   Tutarlar tamsayı kuruş, zamanlar UTC ISO 8601. Açıklaması: docs/veri-modeli.md */

-- Bir satır bir kişi ya da kurumdur. Silinmez, arşivlenir; siparişi olan müşteri silinemez.
CREATE TABLE IF NOT EXISTS musteriler (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  ad         TEXT NOT NULL CHECK (length(ad) BETWEEN 2 AND 80),
  tur        TEXT NOT NULL DEFAULT 'birey' CHECK (tur IN ('birey', 'topluluk', 'marka', 'kurum')),
  eposta     TEXT CHECK (length(eposta) BETWEEN 6 AND 120), -- küçük harfle; örnek kayıtta boştur
  telefon    TEXT CHECK (length(telefon) <= 25),
  sehir      TEXT CHECK (length(sehir) <= 40),
  kaynak     TEXT NOT NULL CHECK (kaynak IN ('site', 'instagram', 'tavsiye', 'dukkan')),
  durum      TEXT NOT NULL DEFAULT 'aktif' CHECK (durum IN ('aktif', 'arsiv')),
  sentetik   INTEGER NOT NULL DEFAULT 0 CHECK (sentetik IN (0, 1)),
  olusturma  TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS musteriler_eposta ON musteriler (eposta) WHERE eposta IS NOT NULL;

-- Bir satır, bir kalıbın bir baskı türüyle satılan hâlidir (6 kalıp x 3 baskı).
CREATE TABLE IF NOT EXISTS urunler (
  id            TEXT PRIMARY KEY,
  kalip         TEXT NOT NULL, -- website/js/products.js içindeki kimlik
  baski         TEXT NOT NULL CHECK (baski IN ('dtg', 'dtf', 'nakis')),
  ad            TEXT NOT NULL,
  liste_fiyati  INTEGER NOT NULL CHECK (liste_fiyati > 0), -- kuruş
  aktif         INTEGER NOT NULL DEFAULT 1 CHECK (aktif IN (0, 1)),
  UNIQUE (kalip, baski)
);

-- Bir satır bir sipariştir. Tutar burada tutulmaz, kalemlerden hesaplanır.
CREATE TABLE IF NOT EXISTS siparisler (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  musteri_id      INTEGER NOT NULL REFERENCES musteriler (id) ON DELETE RESTRICT,
  teklif_id       INTEGER REFERENCES teklifler (id) ON DELETE SET NULL, -- teklif 1 yıl sonra silinse de sipariş kalır
  teslimat        TEXT NOT NULL CHECK (teslimat IN ('dukkan', 'kargo')),
  sehir           TEXT CHECK (length(sehir) <= 40),
  kargo_firmasi   TEXT CHECK (length(kargo_firmasi) <= 40),
  takip_no        TEXT CHECK (length(takip_no) <= 40),
  tasarim_notu    TEXT CHECK (length(tasarim_notu) <= 300), -- ne basılacak, nereye
  asama           TEXT NOT NULL DEFAULT 'onaylandi' CHECK (asama IN ('onaylandi', 'tasarim_hazir', 'baskida', 'teslime_hazir', 'kargoda', 'teslim_edildi', 'iptal', 'iade')),
  siparis_zamani  TEXT NOT NULL, -- onaylandığı an; ödeme bu anda alınır, satış bu tarihe yazılır
  teslim_zamani   TEXT,
  iptal_zamani    TEXT,
  sentetik        INTEGER NOT NULL DEFAULT 0 CHECK (sentetik IN (0, 1)),
  CHECK (teslimat = 'kargo' OR (asama <> 'kargoda' AND kargo_firmasi IS NULL AND takip_no IS NULL)),
  CHECK (teslimat = 'dukkan' OR sehir IS NOT NULL),
  CHECK (teslimat = 'dukkan' OR asama NOT IN ('kargoda', 'teslim_edildi', 'iade') OR takip_no IS NOT NULL),
  CHECK ((asama IN ('teslim_edildi', 'iade')) = (teslim_zamani IS NOT NULL)),
  CHECK ((asama = 'iptal') = (iptal_zamani IS NOT NULL)),
  CHECK (teslim_zamani >= siparis_zamani),
  CHECK (iptal_zamani >= siparis_zamani)
);
CREATE INDEX IF NOT EXISTS siparisler_musteri_zaman ON siparisler (musteri_id, siparis_zamani);
CREATE INDEX IF NOT EXISTS siparisler_zaman ON siparisler (siparis_zamani);
CREATE UNIQUE INDEX IF NOT EXISTS siparisler_teklif ON siparisler (teklif_id) WHERE teklif_id IS NOT NULL; -- bir teklif bir kez siparişe döner

-- Bir satır, siparişteki bir ürün, renk ve bedendir. birim_fiyat satış anındaki fiyattır; katalog değişince değişmez.
CREATE TABLE IF NOT EXISTS siparis_kalemleri (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  siparis_id   INTEGER NOT NULL REFERENCES siparisler (id) ON DELETE CASCADE,
  urun_id      TEXT NOT NULL REFERENCES urunler (id) ON DELETE RESTRICT,
  renk         TEXT NOT NULL CHECK (renk IN ('beyaz', 'kemik-krem', 'espresso-kahve', 'antrasit', 'siyah')),
  beden        TEXT NOT NULL CHECK (beden IN ('XS', 'S', 'M', 'L', 'XL', '2XL', '3XL')),
  adet         INTEGER NOT NULL CHECK (adet BETWEEN 1 AND 999),
  birim_fiyat  INTEGER NOT NULL CHECK (birim_fiyat >= 0), -- kuruş
  iade_adet    INTEGER NOT NULL DEFAULT 0 CHECK (iade_adet BETWEEN 0 AND adet),
  iade_zamani  TEXT,
  CHECK ((iade_adet > 0) = (iade_zamani IS NOT NULL)),
  UNIQUE (siparis_id, urun_id, renk, beden)
);
CREATE INDEX IF NOT EXISTS siparis_kalemleri_urun ON siparis_kalemleri (urun_id);

-- Bir satır, müşterinin bir tasarım dosyasıdır. Dosyanın kendisi buradadır; örnek kayıtta crm/ornek-tasarimlar içindeki adı yazar.
CREATE TABLE IF NOT EXISTS tasarimlar (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  musteri_id  INTEGER NOT NULL REFERENCES musteriler (id) ON DELETE CASCADE,
  ad          TEXT NOT NULL CHECK (length(ad) BETWEEN 1 AND 60),
  dosya_adi   TEXT NOT NULL CHECK (length(dosya_adi) BETWEEN 1 AND 120),
  tur         TEXT NOT NULL CHECK (tur IN ('image/png', 'image/jpeg', 'image/webp')),
  en          INTEGER NOT NULL CHECK (en > 0), -- piksel
  boy         INTEGER NOT NULL CHECK (boy > 0),
  icerik      BLOB,
  ornek       TEXT,
  sentetik    INTEGER NOT NULL DEFAULT 0 CHECK (sentetik IN (0, 1)),
  olusturma   TEXT NOT NULL,
  CHECK ((icerik IS NULL) <> (ornek IS NULL))
);
CREATE INDEX IF NOT EXISTS tasarimlar_musteri ON tasarimlar (musteri_id);

-- Bir satır, siparişin bir yüzüne basılacak tasarım ve yeridir. Tasarım ya da yeri değişince müşteri onayı silinir.
CREATE TABLE IF NOT EXISTS siparis_tasarimlari (
  siparis_id   INTEGER NOT NULL REFERENCES siparisler (id) ON DELETE CASCADE,
  yuz          TEXT NOT NULL CHECK (yuz IN ('on', 'arka')),
  tasarim_id   INTEGER NOT NULL REFERENCES tasarimlar (id) ON DELETE RESTRICT,
  yer          TEXT NOT NULL CHECK (yer IN ('orta', 'sol-gogus', 'sag-gogus')),
  en           INTEGER NOT NULL CHECK (en BETWEEN 3 AND 40), -- cm
  ust          INTEGER NOT NULL CHECK (ust BETWEEN 0 AND 45), -- yakadan aşağı, cm
  onay_zamani  TEXT, -- müşterinin baskı yerini onayladığı an
  guncelleme   TEXT NOT NULL, -- başkasının değişikliğinin üstüne yazılmasını önler
  PRIMARY KEY (siparis_id, yuz),
  CHECK (yuz = 'on' OR yer = 'orta')
);
CREATE INDEX IF NOT EXISTS siparis_tasarimlari_tasarim ON siparis_tasarimlari (tasarim_id);

-- Bir satır, siparişin bir aşamaya geçtiği andır; iptal ve iadenin izi buradan sürülür. Kısmi iadede adet yazılır, aşama 'iade' görünür ama sipariş geçerli kalır.
CREATE TABLE IF NOT EXISTS siparis_gecisleri (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  siparis_id    INTEGER NOT NULL REFERENCES siparisler (id) ON DELETE CASCADE,
  asama         TEXT NOT NULL CHECK (asama IN ('onaylandi', 'tasarim_hazir', 'baskida', 'teslime_hazir', 'kargoda', 'teslim_edildi', 'iptal', 'iade')),
  adet          INTEGER CHECK (adet > 0), -- yalnızca iadede: geri gelen ürün sayısı
  kullanici_id  INTEGER REFERENCES kullanicilar (id) ON DELETE SET NULL,
  zaman         TEXT NOT NULL,
  CHECK ((asama = 'iade') = (adet IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS siparis_gecisleri_siparis ON siparis_gecisleri (siparis_id);
CREATE UNIQUE INDEX IF NOT EXISTS siparis_gecisleri_tek ON siparis_gecisleri (siparis_id, asama) WHERE asama <> 'iade'; -- her aşama bir kez, iptal de

-- Bir satır, müşteriyle yapılan bir görüşme ya da alınan bir nottur.
CREATE TABLE IF NOT EXISTS temaslar (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  musteri_id    INTEGER NOT NULL REFERENCES musteriler (id) ON DELETE CASCADE,
  tur           TEXT NOT NULL CHECK (tur IN ('telefon', 'whatsapp', 'eposta', 'dukkan', 'not')),
  ozet          TEXT NOT NULL CHECK (length(ozet) BETWEEN 2 AND 500),
  kullanici_id  INTEGER REFERENCES kullanicilar (id) ON DELETE SET NULL,
  zaman         TEXT NOT NULL,
  sentetik      INTEGER NOT NULL DEFAULT 0 CHECK (sentetik IN (0, 1))
);
CREATE INDEX IF NOT EXISTS temaslar_musteri ON temaslar (musteri_id, zaman);

-- Bir satır, çözülmesi gereken bir sorundur.
CREATE TABLE IF NOT EXISTS destek_talepleri (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  musteri_id   INTEGER NOT NULL REFERENCES musteriler (id) ON DELETE CASCADE,
  siparis_id   INTEGER REFERENCES siparisler (id) ON DELETE SET NULL,
  mesaj_id     INTEGER REFERENCES mesajlar (id) ON DELETE SET NULL,
  konu         TEXT NOT NULL CHECK (length(konu) BETWEEN 3 AND 120),
  oncelik      TEXT NOT NULL DEFAULT 'normal' CHECK (oncelik IN ('dusuk', 'normal', 'acil')),
  durum        TEXT NOT NULL DEFAULT 'acik' CHECK (durum IN ('acik', 'islemde', 'cozuldu', 'kapandi')),
  sorumlu_id   INTEGER REFERENCES kullanicilar (id) ON DELETE SET NULL,
  acilis       TEXT NOT NULL,
  ilk_yanit    TEXT CHECK (ilk_yanit >= acilis),
  cozum        TEXT CHECK (cozum >= acilis),
  cozum_notu   TEXT CHECK (length(cozum_notu) <= 500),
  sentetik     INTEGER NOT NULL DEFAULT 0 CHECK (sentetik IN (0, 1)),
  CHECK ((durum IN ('cozuldu', 'kapandi')) = (cozum IS NOT NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS destek_talepleri_mesaj ON destek_talepleri (mesaj_id) WHERE mesaj_id IS NOT NULL; -- bir mesajdan bir talep açılır

-- Bir satır, talebin bir duruma geçişi ya da öncelik değişikliğidir: kim, ne zaman. Çözülen talep yeniden açılırsa aynı durum birden çok kez yazılır.
CREATE TABLE IF NOT EXISTS destek_gecisleri (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  talep_id      INTEGER NOT NULL REFERENCES destek_talepleri (id) ON DELETE CASCADE,
  durum         TEXT NOT NULL CHECK (durum IN ('acik', 'islemde', 'cozuldu', 'kapandi')),
  eski_oncelik  TEXT, -- yalnızca öncelik değişikliğinde dolu; o satırda durum değişmemiştir
  oncelik       TEXT,
  kullanici_id  INTEGER REFERENCES kullanicilar (id) ON DELETE SET NULL,
  zaman         TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS destek_gecisleri_talep ON destek_gecisleri (talep_id);
CREATE INDEX IF NOT EXISTS destek_durum ON destek_talepleri (durum, acilis);
CREATE INDEX IF NOT EXISTS destek_musteri ON destek_talepleri (musteri_id);

-- Bir satır bir kampanyadır. segment: hedef grubun kimliği (kurallar/kampanya.mjs). donusum_gun: ulaştıktan sonra kaç gün içindeki sipariş kampanyaya yazılır.
CREATE TABLE IF NOT EXISTS kampanyalar (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  ad           TEXT NOT NULL CHECK (length(ad) BETWEEN 3 AND 80),
  kanal        TEXT NOT NULL CHECK (kanal IN ('eposta', 'sms', 'whatsapp')),
  segment      TEXT NOT NULL,
  baslangic    TEXT NOT NULL,
  bitis        TEXT NOT NULL,
  donusum_gun  INTEGER NOT NULL DEFAULT 14 CHECK (donusum_gun BETWEEN 1 AND 90),
  maliyet      INTEGER NOT NULL DEFAULT 0 CHECK (maliyet >= 0), -- kuruş, 0 ise yazılmamıştır
  mesaj        TEXT CHECK (length(mesaj) <= 300),
  gorsel       TEXT, -- mesaja eklenen site fotoğrafının kimliği
  ornek_yanit  TEXT, -- yalnızca örnek kampanyada: telefonda görünen örnek yanıt
  gonderildi   TEXT, -- "gönderdim" denen an; alıcısı sonradan silinse de kampanya gönderilmiş kalır
  sentetik     INTEGER NOT NULL DEFAULT 0 CHECK (sentetik IN (0, 1)),
  CHECK (bitis >= baslangic)
);

-- Bir satır, bir kampanyada bir müşterinin yaşadığı tek olaydır. donusum yazılmaz: siparişlerden her okumada hesaplanır (kurallar/kampanya.mjs, atfet).
CREATE TABLE IF NOT EXISTS kampanya_olaylari (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  kampanya_id  INTEGER NOT NULL REFERENCES kampanyalar (id) ON DELETE CASCADE,
  musteri_id   INTEGER NOT NULL REFERENCES musteriler (id) ON DELETE CASCADE,
  tur          TEXT NOT NULL CHECK (tur IN ('hedeflendi', 'ulasti', 'etkilesim', 'donusum')),
  siparis_id   INTEGER REFERENCES siparisler (id) ON DELETE CASCADE,
  zaman        TEXT NOT NULL,
  CHECK ((tur = 'donusum') = (siparis_id IS NOT NULL)),
  UNIQUE (kampanya_id, musteri_id, tur)
);

-- Bir satır bir izin kararıdır. Kanaldaki en yeni satır geçerlidir. Formdaki KVKK onayı buraya yazılmaz, ayrı duran kampanya onayı yazılır.
CREATE TABLE IF NOT EXISTS izinler (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  musteri_id  INTEGER NOT NULL REFERENCES musteriler (id) ON DELETE CASCADE,
  kanal       TEXT NOT NULL CHECK (kanal IN ('eposta', 'sms', 'whatsapp')),
  durum       TEXT NOT NULL CHECK (durum IN ('verildi', 'geri_alindi')),
  zaman       TEXT NOT NULL,
  UNIQUE (musteri_id, kanal, zaman)
);

CREATE INDEX IF NOT EXISTS teklifler_musteri ON teklifler (musteri_id);
CREATE INDEX IF NOT EXISTS mesajlar_musteri ON mesajlar (musteri_id);

-- Katalog. Baz fiyat sitedeki "başlayan" fiyattır (DTF). DTG ve nakış farkı örnektir.
INSERT OR IGNORE INTO urunler (id, kalip, baski, ad, liste_fiyati) VALUES
  ('regular-tisort-dtf', 'regular-tisort', 'dtf', 'Regular Tişört · DTF Baskı', 52000),
  ('regular-tisort-dtg', 'regular-tisort', 'dtg', 'Regular Tişört · Epson DTG Baskı', 58000),
  ('regular-tisort-nakis', 'regular-tisort', 'nakis', 'Regular Tişört · Özel Nakış', 67000),
  ('oversize-tisort-dtf', 'oversize-tisort', 'dtf', 'Oversize Tişört · DTF Baskı', 59000),
  ('oversize-tisort-dtg', 'oversize-tisort', 'dtg', 'Oversize Tişört · Epson DTG Baskı', 65000),
  ('oversize-tisort-nakis', 'oversize-tisort', 'nakis', 'Oversize Tişört · Özel Nakış', 74000),
  ('polo-yaka-dtf', 'polo-yaka', 'dtf', 'Polo Yaka · DTF Baskı', 69000),
  ('polo-yaka-dtg', 'polo-yaka', 'dtg', 'Polo Yaka · Epson DTG Baskı', 75000),
  ('polo-yaka-nakis', 'polo-yaka', 'nakis', 'Polo Yaka · Özel Nakış', 84000),
  ('bisiklet-yaka-sweatshirt-dtf', 'bisiklet-yaka-sweatshirt', 'dtf', 'Bisiklet Yaka Sweatshirt · DTF Baskı', 98000),
  ('bisiklet-yaka-sweatshirt-dtg', 'bisiklet-yaka-sweatshirt', 'dtg', 'Bisiklet Yaka Sweatshirt · Epson DTG Baskı', 104000),
  ('bisiklet-yaka-sweatshirt-nakis', 'bisiklet-yaka-sweatshirt', 'nakis', 'Bisiklet Yaka Sweatshirt · Özel Nakış', 113000),
  ('kapusonlu-hoodie-dtf', 'kapusonlu-hoodie', 'dtf', 'Kapüşonlu Hoodie · DTF Baskı', 119000),
  ('kapusonlu-hoodie-dtg', 'kapusonlu-hoodie', 'dtg', 'Kapüşonlu Hoodie · Epson DTG Baskı', 125000),
  ('kapusonlu-hoodie-nakis', 'kapusonlu-hoodie', 'nakis', 'Kapüşonlu Hoodie · Özel Nakış', 134000),
  ('fermuarli-hoodie-dtf', 'fermuarli-hoodie', 'dtf', 'Fermuarlı Hoodie · DTF Baskı', 129000),
  ('fermuarli-hoodie-dtg', 'fermuarli-hoodie', 'dtg', 'Fermuarlı Hoodie · Epson DTG Baskı', 135000),
  ('fermuarli-hoodie-nakis', 'fermuarli-hoodie', 'nakis', 'Fermuarlı Hoodie · Özel Nakış', 144000);
