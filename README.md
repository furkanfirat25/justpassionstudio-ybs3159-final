# Just AI · JustPassionStudio

**JustPassionStudio, tasarım bilmeyen müşterilerin "aklımdaki baskıyı anlatamıyorum" sorununu çözen bir baskı atölyesidir; Just AI, yazılan fikri birkaç cümleden baskı tasarımına çeviren yapay zekâ özelliğidir.**

![Just AI: yazılan fikir sweatshirtün arka yüzünde](docs/just-ai-ekran.png)

*Görüntü, internet gerektirmeyen örnek modda alınmıştır.*

## Ne yapar?

1. Müşteri fikrini yazar; baskı türünü (Epson DTG, DTF, Özel Nakış), kalıbını ve beş temel kumaş renginden birini seçer.
2. Gemini fikri JSON olarak yanıtlar: ad, slogan, açıklama, önerilen baskı yöntemi, nedeni, varsa teknik uyarı ve vektör çizim (SVG).
3. Çizim, kalıbın ön ya da arka yüzünde belirir. Müşteri onu fareyle, parmağıyla veya klavyeyle güvenli baskı alanı içinde taşır ve boyutlandırır.
4. Müşteri tasarımı düzelttirir, PNG ya da SVG olarak indirir, WhatsApp'tan yer, ölçek ve renk bilgisiyle teklif ister.

Aynı kod hem web sitesindeki `tasarla.html` sayfasıdır hem de tek dosyalık Windows uygulaması `JustAI.exe`'dir.

## Nasıl çalıştırılır?

**Windows uygulaması:** `JustAI.exe` dosyasını [Releases](https://github.com/furkanfirat25/justpassionstudio-ybs3159-final/releases) bölümünden indir ve çift tıkla. Python, Node ya da başka bir kurulum gerekmez. Pencere, Windows'ta hazır gelen Microsoft Edge ile (yoksa Chrome ile) açılır.

- **İlk açılış:** Uygulama Gemini API anahtarını sorar. Ücretsiz anahtar [Google AI Studio](https://aistudio.google.com/apikey)'dan alınır. "Şimdilik geç" dersen örnek mod çalışır.
- **"Tanınmayan uygulama" uyarısı:** Dosya imzasız olduğu için Windows uyarabilir. "Ek bilgi" ve "Yine de çalıştır" seçeneklerini yalnızca dosyayı bu deponun sahibinden aldıysan kullan.

**Kaynak koddan (Node 22 veya üstü):**

```
node sunucu/just-ai.mjs
```

Sonra `http://localhost:5518/tasarla.html` adresini aç.

## Nasıl paketlenir?

```
node tools/exe-paketle.mjs
```

Windows'ta Node 26 ile çalışır, ek paket istemez. Sayfaları ve görselleri tek dosyaya koyar, konsol penceresini kapatır ve `dist/JustAI.exe` dosyasını üretir. Ödev belgesindeki PyInstaller yerine Node'un kendi paketleyicisi kullanıldı, çünkü uygulama zaten web sitesinin JavaScript koduyla çalışıyor.

`.exe` yaklaşık 107 MB'tır. GitHub depoya 100 MB üstü dosya kabul etmediği için depoda değil, **Releases** bölümünde paylaşılır.

## API anahtarı nerede durur?

- Kodda, depoda ve `.exe` içinde **anahtar yoktur**. Paketleyici, kodda anahtar görürse durur.
- Kullanıcının girdiği anahtar kendi bilgisayarında `%APPDATA%\JustAI\ayar.json` dosyasında saklanır, uygulamadan silinebilir. Dosya şifreli değildir.
- İstersen `GEMINI_API_KEY` ortam değişkenini ya da `.env` dosyasını (`.env.example`) kullanabilirsin. `.env` ve `ayar.json`, `.gitignore` içindedir.
- Gerçek üründe anahtar atölyenin sunucusunda durur, müşteriden istenmez.

## Beklenmeyen durumlar

| Durum | Uygulama ne yapar? |
|---|---|
| Boş girdi | "Önce fikrini yaz" der, istek göndermez |
| Aynı fikir ikinci kez | Yeni istek göndermez, kayıtlı tasarımı gösterir |
| Servis yoğun | Geri sayar, en çok iki kez kendisi yeniden dener |
| Anahtar ya da internet yok, kota bitti, servis hata verdi | Nedenini yazar ve hazır motiflerle çizer; çizemezse kayıtlı bir örnek gösterir ve bunu söyler |
| Logo, takım arması, film karakteri | Nedenini söyleyip çizmez |

## Bilinen sınırlar

- Gemini'nin ücretsiz katmanında günlük istek sınırı vardır ve gönderilen metin Google'ın hizmetlerini geliştirmesinde kullanılabilir. Kişisel bilgi yazma.
- Çizimler vektördür: poster, arma ve çizgi tarzına uygundur, fotoğraf gerçekliği vermez.
- Örnek mod yapay zekâ değildir; 11 konu tanır.
- Çizim taslaktır. Renk, ölçü ve yazı üretimden önce atölyede kontrol edilir.
- İnternet yokken site yazı tipleri yerine Windows'un hazır yazı tipleri görünür.

## Dosyalar

| Yol | İçerik |
|---|---|
| `website/tasarla.html`, `website/js/tasarla.js` | Arayüz |
| `website/js/just-ai-ornek.js` | İnternetsiz çalışan örnek mod |
| `sunucu/just-ai.mjs` | Gemini bağlantısı, sistem talimatı, anahtar ve uygulama penceresi |
| `tools/exe-paketle.mjs` | `.exe` paketleyici |
| `docs/just-ai-istemler.md` | CO-STAR istemleri |
| `docs/just-ai-rapor.md` | Kısa rapor |
