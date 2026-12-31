<picture>
  <source media="(prefers-color-scheme: dark)" srcset="website/assets/images/brand/logo-white-560.webp">
  <img src="website/assets/images/justpassion-logo-header.webp" alt="JustPassionStudio" width="220">
</picture>

# JustPassionStudio

**JustPassionStudio, Bandırma'da tişört ve sweatshirt üzerine baskı ve nakış yapan, aklındaki fikri çizemeyen müşterinin tasarımını yapay zekâyla hazırlayan bir atölyedir.**

YBS3159 final projesi: birbirine bağlı bir web sitesi, bir CRM ve yapay zekâ araçları.

| | |
|---|---|
| **Canlı site** | https://justpassionstudio-ybs3159-final-production.up.railway.app |
| **CRM** | https://justpassionstudio-ybs3159-final-production.up.railway.app/crm/ |
| **Tanıtım videosu** | [docs/tanitim-videosu.mp4](docs/tanitim-videosu.mp4) |
| **CRM demo hesabı** | Giriş bilgisi Classroom teslim notundadır. Panel siteden gelen müşterilerin iletişim bilgisini de gösterdiği için buraya yazılmaz |

## Ekran görüntüleri

| Ana sayfa, masaüstü | Ana sayfa, telefon |
|---|---|
| <img src="docs/screenshots/ana-sayfa-masaustu.webp" alt="Ana sayfanın masaüstü görünümü" width="600"> | <img src="docs/screenshots/ana-sayfa-mobil.webp" alt="Ana sayfanın telefon görünümü" width="180"> |

**CRM, Yönetici Paneli** (satışlar örnek veridir)

![Yönetici Paneli: bekleyen işler ve rakamlar](docs/screenshots/crm-panel.webp)

**Just AI:** "Dağların arkasından doğan güneş ve önünde yelkenli bir tekne" fikrinden üretilen tasarım

![Just AI: yapay zekânın çizdiği yelkenli tişörtün üstünde](docs/screenshots/just-ai.webp)

**Masaüstü uygulaması:** Just AI, Windows masaüstünde kendi simgesiyle açılır

| Masaüstündeki simge | Açık uygulama |
|---|---|
| <img src="docs/screenshots/masaustu-simge.webp" alt="Masaüstündeki Just AI simgesi" width="90"> | <img src="docs/screenshots/masaustu-uygulama.webp" alt="Kendi penceresinde açılan Just AI" width="640"> |

## Kullanılan teknolojiler ve nedenleri

| Teknoloji | Neden? |
|---|---|
| HTML, CSS, JavaScript | Derleme adımı ve kütüphane gerektirmez |
| Node.js | Site, CRM ve yapay zekâ istekleri tek sunucudan yürür; anahtarlar tarayıcıya inmez |
| SQLite | Node'un içinde hazır gelir, ücretsizdir; site ve CRM aynı veritabanını kullanır |
| Railway | Sunucuyu ve kalıcı diski birlikte verir, kayıtlar yeni yayında silinmez |
| Resend | Railway'in ücretsiz planında e-posta portu kapalıdır; Resend HTTPS ile gönderir |
| Gemini | Metin üretimi için ücretsiz katmanı vardır |
| Cloudflare Workers AI (FLUX.2 klein) | Gerçek görseli ücretsiz planda üretir |

## Bilgisayarında çalıştırma

Node 22.13 veya üstü gerekir, ek paket kurulmaz.

1. Depoyu indir ve klasöründe PowerShell aç.
2. CRM'in ilk kullanıcısını kur: `node tools/crm-kullanici.mjs`. İstersen örnek veriyi de yükle: `node database/ornek-veri.mjs`
3. Sunucuyu başlat: `node sunucu/just-ai.mjs`. Site `http://localhost:5518`, CRM `http://localhost:5518/crm/` adresinde açılır.

Yapay zekâ için `.env.example` dosyasını `.env` adıyla kopyalayıp anahtarlarını yaz. Anahtar yoksa Just AI örnek modda, Atölye Asistanı hazır yanıtlarla çalışır.

## Ekip

Bireysel proje. **Nihat Furkan Fırat:** fikir, istemler, tasarım ve iş kuralı kararları, deneme ve canlı yayın. Kod, Claude Code'a CO-STAR istemleriyle yazdırıldı; istemlerin tamamı [docs/istem-kitapcigi.md](docs/istem-kitapcigi.md) içindedir.

## Just AI

Yazılan fikri birkaç cümleden baskı tasarımına çeviren yapay zekâ özelliği.

### Ne yapar?

1. Müşteri fikrini yazar; baskı türünü (Epson DTG, DTF, Özel Nakış), kalıbını ve beş temel kumaş renginden birini seçer.
2. Gemini sanat yönetmeni gibi çalışır: fikri çizim tarifine çevirir; ad, slogan, açıklama, önerilen baskı yöntemi ve nedenini JSON olarak verir. Tarifi Cloudflare'daki FLUX.2 klein modeli gerçek görsele dönüştürür. Uygulama zemini siler, yazıyı Türkçe harfleri bozulmasın diye gerçek yazı tipiyle ekler.
3. Çizim, kalıbın ön ya da arka yüzünde belirir. Müşteri onu fareyle, parmağıyla veya klavyeyle güvenli baskı alanı içinde taşır ve boyutlandırır.
4. Müşteri tasarımı düzelttirir, şeffaf PNG olarak (çizgi modunda SVG olarak da) indirir, WhatsApp'tan yer, ölçek ve renk bilgisiyle teklif ister.

Aynı kod hem web sitesindeki `tasarla.html` sayfasıdır hem de tek dosyalık Windows uygulaması `JustAI.exe`'dir.

### Windows uygulaması

**Windows uygulaması:** `JustAI.exe` dosyasını [Releases](https://github.com/furkanfirat25/justpassionstudio-ybs3159-final/releases) bölümünden indir ve çift tıkla. Python, Node ya da başka bir kurulum gerekmez. Pencere, Windows'ta hazır gelen Microsoft Edge ile (yoksa Chrome ile) açılır.

- **İlk açılış:** Uygulama Gemini API anahtarını sorar. Ücretsiz anahtar [Google AI Studio](https://aistudio.google.com/apikey)'dan alınır. "Şimdilik geç" dersen örnek mod çalışır.
- **Gerçek görsel için:** Aynı pencereye ücretsiz Cloudflare hesabının kimliği (Account ID) ve Workers AI jetonu da girilir. Girilmezse Gemini tasarımı çizgi (SVG) olarak çizer.
- **"Tanınmayan uygulama" uyarısı:** Dosya imzasız olduğu için Windows uyarabilir. "Ek bilgi" ve "Yine de çalıştır" seçeneklerini yalnızca dosyayı bu deponun sahibinden aldıysan kullan.

## Atölye Asistanı

![Atölye Asistanı: fiyat sorusunda personele yönlendirme](docs/atolye-asistani-ekran.webp)

Sitenin her sayfasında sağ altta duran sohbet penceresi. Müşterinin kumaş, pamuk oranı, beden, baskı ve çalışma saati sorularını `sunucu/atolye-bilgisi.json` dosyasındaki bilgiyle yanıtlar; ürünü fotoğrafı ve pamuk çubuğuyla gösterir. Fiyat, teslim süresi ve bilmediği konularda uydurmaz, WhatsApp ve telefon düğmeleriyle personele yönlendirir. Müşteri isterse mesajı formla CRM'e düşer. Gemini anahtarı yoksa ya da servis yanıt vermezse aynı bilgi dosyasından hazır yanıt verir.

## Canlı yayın

Site ve CRM, Railway üzerinde tek sunucu ve kalıcı diskle yayınlanır; `main` dalına gönderilen değişiklik kendiliğinden canlıya geçer. Adımlar: [docs/canli-yayin.md](docs/canli-yayin.md)

## İletişim formu

`iletisim.html` sayfasındaki mesaj `POST /api/iletisim` adresine gider. Sunucu bilgileri denetler, `database/justpassion.db` dosyasındaki `mesajlar` tablosuna yazar ve kayıt numarası verir. `.env` dosyasında `GMAIL_ADRES` ve `GMAIL_UYGULAMA_SIFRESI` varsa mesaj atölyenin Gmail kutusuna da düşer; "Yanıtla" denince yanıt müşteriye gider. WhatsApp bağlantısına basan müşteriye de önce kısa bir pencere açılır; adı ve e-postası aynı yolla CRM'e düşer.

SQLite seçildi, çünkü Node'un içinde hazır gelir: hesap, ücret ve ek paket gerektirmez, CRM aynı dosyayı okuyabilir. Veritabanı kişisel bilgi içerdiği için depoya girmez, yalnızca şeması (`database/schema.sql`) girer. Form `JustAI.exe` içinde kayıt almaz; oradan WhatsApp'a yönlendirir.

## Teklif formu

`teklif.html` sayfasında müşteri kalıp, renk, beden bazında adet ve baskı türü seçer. Talep `POST /api/teklif` ile `teklifler` ve `teklif_bedenleri` tablolarına yazılır, aynı Gmail kutusuna düşer. Mesajlar ve teklif talepleri en fazla 1 yıl saklanır; sunucu süresi dolanları kendisi siler.

## CRM paneli

CRM (müşteri ilişkileri yönetimi) atölyenin iç panelidir. Siteyle aynı sunucuda ve aynı veritabanında çalışır: sitede gönderilen teklif ya da mesaj, panel yenilenince görünür. On ekranın hepsi çalışır:

| Ekran | Ne yapılır? |
|---|---|
| Yönetici Paneli | Bekleyen işler, dönem seçimi, rakamlar ve grafikler |
| Müşteri Masası | Müşteri İlişkileri'nin ilk ekranı: bekleyen talep, teklif, teslimat ve mesajlar |
| Baskı Sırası | Baskı Personeli'nin ilk ekranı: atölyedeki siparişler dört aşamada, en eskisi başta |
| Müşteriler | Arama, süzme, harita, ekleme, düzenleme, arşiv, CSV; müşterinin bütün geçmişini gösteren profil |
| Siparişler | Aylık liste ve harita, yeni sipariş, aşama ilerletme, iptal, iade, tasarımın ürün üstündeki yeri |
| Teklifler | Müşterinin açıklaması ve bedenleri, teklif verildi ya da iptal işareti, siparişe çevirme |
| Mesajlar ve Destek | Siteden gelen mesajlar, destek talepleri, yanıt ve çözüm hedefleri |
| Kampanyalar | İzinli hedef liste, sonuç, dönüşüm oranı ve ROI |
| Analitik | RFM müşteri grupları ve geri dönüş (kohort) haritası |
| Görev ve Yetki | Çalışan hesabı açma, rol ve şifre değiştirme, kapatma; kim neyi görür ve değiştirir; JSON yedek alma ve geri yükleme |

**Yönetici Asistanı:** Yönetici, üstteki "Asistan" düğmesinden rakamları sorar ve 30 ya da 90 günlük stratejik hedef alır. Hedefin sayısını CRM'in kuralı hesaplar, yapay zekâ nedenini ve ilk adımları yazar. Müşteri bilgisi yapay zekâya gitmez: [docs/yonetici-asistani.md](docs/yonetici-asistani.md).

CRM'i ilk kez kurma:

1. Depo klasöründe PowerShell aç ve ilk kullanıcıyı kur: `node tools/crm-kullanici.mjs`. E-posta, ad, rol ve şifreyi sorar. Şifre en az 10 karakterdir, yazarken yıldız olarak görünür. İlk kullanıcı için rol olarak 1 (Yönetici) seç.
2. İstersen örnek veriyi yükle: `node database/ornek-veri.mjs`. Yaklaşık 800 müşterilik uydurma kayıt gelir, ekranlar dolu açılır. Komut yeniden çalışınca yalnızca örnek kayıtlar yenilenir, gerçek kayıtlara dokunulmaz.
3. Sunucuyu başlat: `node sunucu/just-ai.mjs`
4. `http://localhost:5518/crm/` adresini aç ve giriş yap.

Diğer çalışanların hesabı panelde, Görev ve Yetki ekranından açılır ve şifresi oradan yenilenir. Yöneticinin şifresi unutulursa aynı komutu aynı e-postayla çalıştır, yenilemeyi önerir. Depoda hazır hesap ya da şifre yoktur. Panel `JustAI.exe` içinde bulunmaz. Parçaların nasıl bağlandığı [docs/mimari.md](docs/mimari.md) dosyasındadır.

## Nasıl paketlenir?

```
node tools/exe-paketle.mjs
```

Windows'ta Node 26 ile çalışır, ek paket istemez. Sayfaları ve görselleri tek dosyaya koyar, atölyenin simgesini ekler, konsol penceresini kapatır ve `dist/JustAI.exe` dosyasını üretir. Ödev belgesindeki PyInstaller yerine Node'un kendi paketleyicisi kullanıldı, çünkü uygulama zaten web sitesinin JavaScript koduyla çalışıyor.

`.exe` yaklaşık 125 MB'tır. GitHub depoya 100 MB üstü dosya kabul etmediği için depoda değil, **Releases** bölümünde paylaşılır.

## API anahtarı nerede durur?

- Kodda, depoda ve `.exe` içinde **anahtar yoktur**. Paketleyici, kodda anahtar görürse durur.
- Kullanıcının girdiği anahtar kendi bilgisayarında `%APPDATA%\JustAI\ayar.json` dosyasında saklanır, uygulamadan silinebilir. Dosya şifreli değildir.
- İstersen `GEMINI_API_KEY`, `CLOUDFLARE_ACCOUNT_ID` ve `CLOUDFLARE_API_TOKEN` ortam değişkenlerini ya da `.env` dosyasını (`.env.example`) kullanabilirsin. `.env` ve `ayar.json`, `.gitignore` içindedir.
- Gerçek üründe anahtar atölyenin sunucusunda durur, müşteriden istenmez.

## Beklenmeyen durumlar

| Durum | Uygulama ne yapar? |
|---|---|
| Boş girdi | "Önce fikrini yaz" der, istek göndermez |
| Aynı fikir ikinci kez | Yeni istek göndermez, kayıtlı tasarımı gösterir |
| Servis yoğun | Geri sayar, en çok iki kez kendisi yeniden dener |
| Anahtar ya da internet yok, kota bitti, servis hata verdi | Nedenini yazar ve hazır motiflerle çizer; çizemezse kayıtlı bir örnek gösterir ve bunu söyler |
| Ücretsiz görsel hakkı bitti ya da Cloudflare yanıt vermedi | Nedenini yazar, tasarımı Gemini'ye çizgi (SVG) olarak çizdirir |
| Logo, takım arması, film karakteri | Nedenini söyleyip çizmez |

## Bilinen sınırlar

- Gemini'nin ücretsiz katmanında günlük istek sınırı vardır ve gönderilen metin Google'ın hizmetlerini geliştirmesinde kullanılabilir. Kişisel bilgi yazma.
- Cloudflare'ın ücretsiz planı günde 10.000 birim verir; bu ölçüde günde yaklaşık 85 görsel eder.
- Görsel 960 × 1152 piksel üretilir, 3000 × 3600 PNG'ye büyütülür. Büyük baskıda atölye çizimi ayrıca netleştirir.
- Örnek mod yapay zekâ değildir; 11 konu tanır.
- Çizim taslaktır. Renk, ölçü ve yazı üretimden önce atölyede kontrol edilir.
- İnternet yokken site yazı tipleri yerine Windows'un hazır yazı tipleri görünür.

## Dosyalar

| Yol | İçerik |
|---|---|
| `website/tasarla.html`, `website/js/tasarla.js` | Arayüz |
| `website/js/just-ai-gorsel.js` | Zemin silme, yazı ekleme, yerleştirme |
| `website/js/just-ai-ornek.js` | İnternetsiz çalışan örnek mod |
| `sunucu/just-ai.mjs` | Gemini ve Cloudflare bağlantısı, sistem talimatları, anahtar ve uygulama penceresi |
| `website/js/asistan.js`, `sunucu/asistan.mjs`, `sunucu/atolye-bilgisi.json` | Atölye Asistanı: ekranı, kuralları ve bilgi kaynağı |
| `crm/moduller/asistan.js`, `sunucu/crm/veri/asistan.mjs`, `sunucu/crm/kurallar/hedefler.mjs` | Yönetici Asistanı: ekranı, okuduğu rakamlar ve hedef kuralı |
| `tools/asistan-kontrol.mjs` | Asistanın bilgisini siteyle, güvenlik kurallarını örneklerle sınar |
| `ai-app/prompts/` | Bütün istemlerin listesi ve iki asistanın CO-STAR istemi |
| `website/iletisim.html`, `website/js/iletisim.js` | İletişim sayfası ve form |
| `website/js/whatsapp.js` | WhatsApp'tan önce açılan bilgi penceresi |
| `website/js/kvkk.js` | KVKK metnini bulunulan sayfada açan pencere |
| `website/404.html` | Olmayan adreste 404 koduyla açılan sayfa |
| `website/teklif.html`, `website/js/teklif.js`, `sunucu/teklif.mjs` | Teklif sayfası, form ve kaydı |
| `sunucu/iletisim.mjs`, `database/schema.sql` | Mesaj kaydı, e-posta bildirimi ve veritabanı şeması |
| `crm/`, `sunucu/crm/` | CRM paneli, kuralları ve sorguları |
| `tools/crm-kullanici.mjs` | CRM kullanıcısı açar, şifre yeniler |
| `docs/kpi-sozlugu.md`, `docs/veri-modeli.md`, `docs/crm-tasarim-sistemi.md` | Rakamların tanımı, tablolar ve ilişkileri, panelin görünüş kuralları |
| `docs/veri-profili.md`, `database/ornek-veri.mjs` | Örnek verinin hedefi ve sonucu, üreticisi |
| `tools/veri-denetimi.mjs` | Örnek veriyi 16 kontrolle denetler, yalnızca okur |
| `tools/crm-kontrol.mjs` | Veri kurallarını geçici veritabanında sınar |
| `docs/kabul-testi.md`, `tools/kabul-testi.mjs` | Uçtan uca kabul testi ve PASS/FAIL tablosu |
| `docs/rfm-stratejileri.md`, `docs/yedek.md` | Müşteri gruplarının önerileri, yedek alma ve geri yükleme |
| `docs/crm-istemler.md`, `docs/istem-kitapcigi.md` | CRM'in ve projenin istemleri |
| `docs/mimari.md` | Site, sunucu, veritabanı ve CRM'in bağlantısı |
| `tools/exe-paketle.mjs`, `tools/exe-simge.ps1`, `tools/just-ai.ico` | `.exe` paketleyici, simgeyi ekleyen betik ve simge |
| `docs/just-ai-istemler.md` | CO-STAR istemleri |
| `docs/just-ai-rapor.md` | Kısa rapor |
