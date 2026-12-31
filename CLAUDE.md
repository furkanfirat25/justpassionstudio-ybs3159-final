# JustPassionStudio web sitesi

Bandırma'daki tişört ve sweatshirt baskı/nakış atölyesinin yedi sayfalık sitesi. Saf HTML, CSS ve JavaScript; derleme adımı ve kütüphane yok. Tek backend, Just AI, formlar ve CRM için paketsiz küçük Node sunucusudur; site onsuz da açılır. Kullanıcıya görünen metinler ve kod yorumları Türkçe.

## Dosyalar
- İstem kitapçığı `docs/istem-kitapcigi.md` (İstem 40'a kadar adı çift uzantılıydı). Classroom'a yüklenen PDF bununla aynı olmalı.
- `website/css/tokens.css` renk, font ve boşluk değişkenleri; ham değer yerine bunları kullan.
- `website/js/script.js` header ve mobil menü, `main.js` ortak bölümler, `rail-gallery.js` askı, `waves-bg.js` dalgalı arka plan (`<body data-waves-bg>`), `products.js` ürünler. Ürün kartları (`urunler.html`) ve teklif formunun kalıp, renk, bedenleri HTML'dedir; `products.js` ile aynı kaldıklarını site-kontrol denetler.
- Just AI (`tasarla.html`): `tasarla.js` arayüz, `just-ai-ornek.js` sunucusuz örnek mod, `just-ai-gorsel.js` zemin silme ve yazı ekleme, `sunucu/just-ai.mjs` sunucu: Gemini tarif yazar, Cloudflare'daki FLUX.2 klein görseli üretir; Cloudflare yoksa Gemini SVG çizer. Ürün adları ve beş temel renk `products.js`, `tasarla.js`, `tasarla.html` ve sunucuda; baskı türleri son üçünde aynı olmalı. `rail/*-on-bos.webp` ön fotoğrafların amblemsiz kopyasıdır, yalnızca bu sayfa kullanır; güvenli baskı alanları `urun-tonu.js` içindedir. Ücretsiz kalması kullanıcının şartıdır; ücretli model veya servis ekleme.
- Atölye Asistanı (her sayfada sağ altta): `website/js/asistan.js` → `POST /api/asistan` → `sunucu/asistan.mjs`. Tek bilgi kaynağı `sunucu/atolye-bilgisi.json`; fiyat bilerek yoktur, fiyat ve bilinmeyen konuda sabit personel cümlesi çıkar (kullanıcının kararı). Ürün, beden, ölçü ya da istem değişince `node tools/asistan-kontrol.mjs` çalıştır. İstemlerin kopyası `ai-app/prompts/` içindedir.
- İletişim formu: `iletisim.html` + `js/iletisim.js` → `POST /api/iletisim` → `sunucu/iletisim.mjs` → SQLite `database/justpassion.db` (depoya girmez; şema `database/schema.sql`). Denetim kuralları iki tarafta aynı olmalı. CRM aynı veritabanını okur. İsteğe bağlı kampanya onayı iki formda aynıdır ve `kampanyaIzni` ile `izinler` tablosuna yazılır; KVKK onayı izin sayılmaz. Denemede `VERITABANI` ile ayrı dosya kullan. `GMAIL_ADRES` ve `GMAIL_UYGULAMA_SIFRESI` varsa mesaj Gmail'e de düşer.
- WhatsApp penceresi: `website/js/whatsapp.js` sekiz sayfada WhatsApp bağlantısından önce açılır, bilgiyi `POST /api/iletisim` ile kaydeder. Kaydı zaten alınmış bağlantılar `DOGRUDAN` listesindedir; `JustAI.exe` içinde pencere yoktur.
- KVKK metninin tek kaynağı `iletisim.html` içindeki `#kvkk-metni` bölümüdür; `website/js/kvkk.js` onu her sayfada pencerede açar. Teklif formunun kendi metni ayrıdır.
- Teklif formu: `teklif.html` + `js/teklif.js` → `POST /api/teklif` → `sunucu/teklif.mjs` → `teklifler` ve `teklif_bedenleri` tabloları. Just AI'dan gelen tasarımı `js/tasarim-tasi.js` tarayıcıda taşır (`?tasarim=just-ai`); kalıp, renk ve XS kuralı `sunucu/teklif.mjs` içinde de aynı olmalı. E-posta, saatlik sınır ve 1 yıllık silme `iletisim.mjs` ile ortaktır.
- `js/urun-tonu.js` boş kalıp fotoğrafını seçilen kumaş rengine boyar; Just AI ve teklif sayfası ortak kullanır.
- `node sunucu/just-ai.mjs` siteyi 5518 portunda açar. Anahtarlar `.env` dosyasında (`.env.example`) ya da sayfadaki pencereden girilince `%APPDATA%\JustAI\ayar.json` içindedir; Gemini anahtarı yoksa örnek mod çalışır.
- Canlı yayın Railway'dedir: `railway.json`, `package.json` (yalnızca başlatma ve Node sürümü), ilk yönetici `sunucu/ilk-kurulum.mjs`, anlatımı `docs/canli-yayin.md`. `main` dalına gönderilen canlıya geçer. Veritabanı `/veri` diskindedir; canlıda e-posta Resend ile (HTTPS), bilgisayarda Gmail ile gider.
- 8. hafta ödevi: `node tools/exe-paketle.mjs` → `dist/JustAI.exe` (depoya girmez, GitHub Releases); simgesi `tools/just-ai.ico`. Site veya sunucu değişince yeniden paketle. Sistem talimatı değişince `docs/just-ai-istemler.md` içindeki kopyayı da güncelle.
- `website/404.html` olmayan adreste 404 koduyla gelir. Sunucu sayfalara içerik güvenlik kuralı (CSP) ekler: dışarıdan yalnızca Google yazı tipleri yüklenir; yeni bir dış kaynak eklenirse `guvenlik()` içine de yazılır.
- Header ve footer sekiz HTML dosyasında (yedi sayfa ve 404) ayrı ayrı durur. Birini değiştirince sekizini de değiştir.

## CRM
- `/crm/` paneli `crm/` klasöründedir, verisi `/api/crm/` adresinden gelir; anlatımı `docs/mimari.md`, istemleri `docs/crm-istemler.md`.
- `sunucu/crm/crm.mjs` kapı (oturum 401, yetki 403, sonra veri), `sunucu/crm/kurallar/` iş kuralları, `sunucu/crm/veri/` sorgular. Yeni veri adresi `VERILER` listesine ekranıyla birlikte eklenir.
- Ekran adları ve roller yalnızca `sunucu/crm/kurallar/yetki.mjs` içindedir. Ekrandaki rol adları Yönetici, Müşteri İlişkileri ve Baskı Personeli (`atolye`). Müşterinin e-postası ve telefonu `atolye` rolüne sunucudan gönderilmez. İlk ekranlar: Yönetici Paneli, Müşteri Masası, Baskı Sırası (son ikisinin sorguları `sunucu/crm/veri/masalar.mjs`). Girişte seçilen rol yetki vermez, yalnızca ilk ekranı belirler (`ilkEkran`).
- Veri değiştiren adresler `crm.mjs` içindeki `YAZMALAR` listesindedir. Müşteri formunun kuralları yalnızca `sunucu/crm/kurallar/musteri.mjs` içinde durur; müşteri silinmez, arşivlenir.
- Sipariş aşaması, iptal ve iade kuralları yalnızca `sunucu/crm/kurallar/siparis.mjs` içindedir. Birim fiyatı sunucu katalogdan yazar, tarayıcıdan gelen fiyat kullanılmaz. `YAZMALAR` içindeki `roller`, işi ekrandan daha dar bir role açar; aynı liste `YETKILI_ISLER` ile Görev ve Yetki ekranında yazar.
- Teklifin durum yolu ve siparişe dönme şartı yalnızca `sunucu/crm/kurallar/teklif.mjs` içindedir. "onaylandi" elle yazılmaz, siparişle birlikte yazılır. Müşterinin açıklaması `atolye` rolüne gönderilmez. Ekranda ve adreste T-1005 numarası kullanılır (kayıt numarası + 1000).
- Destek talebinin durum yolu, öncelikleri ve hedef süreleri yalnızca `sunucu/crm/kurallar/destek.mjs` içindedir. Hedefin aşılması kaydedilmez, her okumada hesaplanır. İki kez gönderilebilen formlar `sunucu/crm/veri/bir-kez.mjs` ile korunur.
- Kampanyanın izin şartı, atıf kuralı, süreleri ve ROI hesabı yalnızca `sunucu/crm/kurallar/kampanya.mjs` içindedir. Dönüşüm kaydedilmez, her okumada siparişten hesaplanır; sistem gerçek mesaj göndermez. Örnek kampanyalar `node database/ornek-veri.mjs --kampanya` ile tek başına yenilenir.
- RFM puan sınırları, on grubun yeri ve önerileri yalnızca `sunucu/crm/kurallar/rfm.mjs` içindedir; anlatımı `docs/rfm-stratejileri.md`. Puan kaydedilmez, her okumada hesaplanır. 3B harita `crm/moduller/musteri-kabartmasi.js`, kırılımları (860 ve 560 piksel) `crm.css` ile aynı kalmalı.
- Kohort (Geri dönüş görünümü, `#/analitik/kohort`) kuralı yalnızca `sunucu/crm/kurallar/kohort.mjs` içindedir: payda sabittir, süren ay `kismi`, gelmeyen ay `gozlenmedi` olur, sıfır yazılmaz. Oran kaydedilmez. 3B şehir `crm/moduller/kohort-sehri.js` içindedir; 1059 piksel ve altında tablo görünür, eşik `kohort.js` içinde durur.
- Tasarım dosyaları veritabanındadır, siteye konmaz. Tür denetimi `sunucu/gorsel.mjs`, izin verilen yer ve ölçüler yalnızca `sunucu/crm/kurallar/tasarim.mjs`, santimetre ölçeği ve güvenli baskı alanı `website/js/urun-tonu.js` içindedir (Just AI, teklif sayfası ve baskı masası ortak kullanır). `px` ve `boy` piksel, `en` ve `ust` santimetredir. Örnek tasarımlar `node database/ornek-veri.mjs --tasarim` ile tek başına yenilenir.
- Yönetici Asistanı: `crm/moduller/asistan.js` → `/api/crm/asistan` → `sunucu/crm/veri/asistan.mjs`; hedefin sayısı ve istemi yalnızca `sunucu/crm/kurallar/hedefler.mjs` içindedir, anlatımı `docs/yonetici-asistani.md`. Yalnızca yönetici sorar. Modele müşteri bilgisi gitmez, veride olmayan rakam gösterilmez.
- Siparişler haritası `crm/moduller/siparis-haritasi.js`, coğrafya verisi `dunya.js` içindedir; yerleşim eşikleri `crm.css` ile aynı kalmalı.
- Ekranlar `crm/moduller/`, ortak parçalar `crm/ortak.js`. Metin `el()` ile yazılır, `innerHTML` kullanılmaz. CRM'in güvenlik başlığı satır içi stil ve betiği engeller.
- İlk kullanıcı `node tools/crm-kullanici.mjs` ile, diğer çalışanlar Görev ve Yetki ekranından açılır; kuralları yalnızca `sunucu/crm/kurallar/calisan.mjs` içindedir. CRM kodu `JustAI.exe` içinde yüklenmez.
- `tools/site-kontrol.mjs` yalnızca `website/` klasörünü sınar, CRM'i görmez. CRM'in veri kuralları için `node tools/crm-kontrol.mjs` çalıştır.
- Hocanın Ekim örneği `node tools/kabul-testi.mjs` ile çalışan sunucuda ve tarayıcıda sınanır; `--yaz`, `docs/kabul-testi.md` içindeki tabloyu ve iki görüntüyü yeniler. Tablo elle değiştirilmez.
- Yedek (`#/yetki/yedek`) kuralları yalnızca `sunucu/crm/kurallar/yedek.mjs` içindedir, anlatımı `docs/yedek.md`. Yeni tablo eklenince `TABLOLAR` listesine de girer, bağlandığı tablodan sonra. Çalışan hesabı ve oturum yedeğe yazılmaz. Yedek dosyası müşteri bilgisi taşır, depoya girmez.
- Örnek veri `node database/ornek-veri.mjs` ile yüklenir; yalnızca `sentetik = 1` kayıtları yeniler. Varsayım değişince `docs/veri-profili.md` de değişir, ardından `node tools/veri-denetimi.mjs` çalıştırılır.
- Rakamların tanımı `docs/kpi-sozlugu.md`, tablolar ve aşamalar `docs/veri-modeli.md`, görünüş `docs/crm-tasarim-sistemi.md` içindedir; hesap ya da şema değişince belgesi de değişir.

## Çelişirse hangisi geçerli
Kullanıcının mesajı > kitapçıktaki en yeni istem > sitenin bugünkü hâli > `design-system.md` ve `design-dna.json`.

`design-system.md` İstem 03'te kaldı. Buzlu cam, degrade ve hap buton yasağı ile footer, logo ve sayfa durumu bölümleri artık geçerli değil; İstem 04-R, 07, 08-R1 ve 09 bunları değiştirdi. Palet, tipografi, kontrast ve üslup kuralları geçerli.

## Yeni istem kaydı
`/istem` ile gelen iş kitapçığın sonuna `## İSTEM NN — Başlık` olarak, Parça / Araç / Tarih satırlarıyla eklenir. Gövde COSTAR başlıklarını (Bağlam, Amaç, Üslup, Ton, Hedef Kitle, Çıktı) ve Kabul Kriterleri'ni taşır, bir sayfayı geçmez. İş bitince altına ne değiştiğini söyleyen bir "Sonuç notu" yaz. Eski kayıtları silme.

## Kontrol
```
node tools/site-kontrol.mjs                      # bütün sayfalar
node tools/site-kontrol.mjs urunler.html --foto  # tek sayfa + ekran görüntüleri
```
Taşma, tek h1, görseller, bağlantılar, kimlikler, yasak ifadeler, konsol hataları ve hareket azaltma modunu 320, 390, 768 ve 1440 pikselde sınar. Bunları tarayıcıda elle tekrar ölçme. Göremediği şeyler: dalgalı zemin üstünde kontrast, tıklama ve klavye davranışı, estetik.

`--foto` görüntülerini `taze-goz` ajanına ver.

## İçerik
- Bilinmeyen işletme bilgisi uydurulmaz: `[Adres eklenecek]`. Örnek olarak yazılan ölçü ve fiyatları teslimde belirt.
- "GSM" ve sayısal gramaj geçmez; ürün kalıp ve kumaş türüyle anlatılır. "Ağır gramajlı" ifadesi İstem 07 ve 08'in onaylı metinlerinde var, kendiliğinden silme.
- "En ucuz", "süper kalite", "kaçırma", "hemen tıkla" ve ünlemli satış cümlesi yok.
- Fiyat, beden ve ürün adı ana sayfa ile ürünler sayfasında aynı olmalı.
- Logo yeniden çizilmez, oranı değişmez. Fotoğraflar WebP olarak kullanılır.
