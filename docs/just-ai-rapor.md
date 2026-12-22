# Just AI · Kısa Rapor

**Özellik:** JustPassionStudio'da, tasarım bilmeyen müşteriler için "aklımdaki baskıyı anlatamıyorum" sorununu çözen AI özelliği.

## Neyi neden seçtim?

**Fikir.** Baskı atölyesine gelen müşterinin çoğunun kafasında bir fikir var ama çizimi yok. Just AI, yazılan fikri tasarıma çeviriyor ve seçilen ürünün üstünde gösteriyor. Bir sohbet kutusu değil: müşteri yazıyor, baskı türü, kalıp ve renk seçiyor, sonucu indirip teklif isteyebiliyor.

**Metin modeliyle çizim.** İlk düşüncem Nano Banana kullanmaktı. Görsel üretim modelleri Gemini'nin ücretsiz katmanında olmadığı için vazgeçtim. Bunun yerine ücretsiz Flash metin modeli tasarımı SVG koduyla çiziyor. SVG'nin zemini şeffaf ve büyütünce bozulmuyor, bu da baskı için uygun.

**Ürün görselleri önceden hazır.** Ürün fotoğrafları önceden üretildi ve uygulamanın içinde duruyor. Ürün değiştirmek internet istemiyor, anında oluyor. Yapay zekâ yalnızca çizim için çağrılıyor.

**Node ile paketleme.** Özellik siteye ekleneceği için uygulama sitenin kendi kodunu kullanıyor. Bu yüzden PyInstaller yerine Node'un tek dosya özelliğini seçtim; Python'a çevirmek aynı işi iki kez yazmak olurdu.

## Nerede zorlandım?

- **Yedek mod yanlış anlıyordu.** İlk sürüm "Çamaşır makinesi" yazınca çam ormanı çiziyordu. Kelimeler artık tam eşleşiyor; çizime giremeyen kelimeleri uygulama açıkça yazıyor.
- **Uzun yazı kırpılıyordu.** "İşletme Fakültesi 2026 Mezunları" gibi yazıların başı kayboluyordu. Yazı artık satırlara bölünüyor, sığmıyorsa uyarı çıkıyor.
- **Gelen çizime güvenilemez.** JSON'un biçimi doğru olsa da içindeki SVG'de istenmeyen kod olabilir. Uygulama yalnızca izin verilen çizim öğelerini kabul ediyor.
- **Dosya boyutu.** `.exe` 107 MB oldu. GitHub 100 MB'tan büyük dosyayı depoya almadığı için Releases bölümüne konuyor.

## Ajanla nasıl çalıştım?

Ödev belgesi Antigravity istiyor; ben uygulamayı Claude Code ajanıyla geliştirdim. Önce fikri anlattım ve uygulanabilir bir yol istedim. Ücretsiz olması şartını koyunca plan değişti. Arayüz önce hazır motiflerle denendi, LLM bağlantısı taklit bir servisle sınandı, en son `.exe` paketlendi. Sayfayı ilk kez gören ikinci bir ajan inceledi; yukarıdaki ilk iki hatayı o buldu.

## Ne denendi, ne denenmedi?

| Deneme | Sonuç |
|---|---|
| `.exe` başka klasörde, çift tıklama penceresi, kapanış | Çalıştı |
| Boş, anlamsız, uzun, logolu ve tekrarlanan girdi | Beklenen mesajlar çıktı |
| Yanlış anahtar, yoğunluk, kota, internetsiz | Taklit Gemini servisiyle denendi, çalıştı |
| Gerçek Gemini anahtarıyla çizim | Henüz denenmedi |
| Başka bir bilgisayar | Henüz denenmedi |
