# JustPassionStudio — Görsel ve Video Üretim İstemleri (Prompt Listesi)

**Proje:** JustPassionStudio Web Sitesi (YBS3159 Final Projesi)
**Görsel Kimlik:** Warm Tactile Print Atelier (Sıcak krem `#FEF3E2`, espresso kahve `#2A1A0E`, yanık kiremit `#B24E10`, sıcak amber `#F4AE52`)
**Güncelleme:** 14.12.2026

Bu belge, projede kullanılan tüm yapay zekâ destekli görsel ve video varlıklarının üretim istemlerini, teknik özelliklerini ve tasarım revizyon notlarını içerir. Kod geliştirme istemleri için bkz. `docs/istem-kitapcigi.md`.

---

## 1. Ana Sayfa Hero Medya Seti (İstem 04)

| Kod | Dosya Yolu | Oran / Format | Kullanım Alanı |
| :--- | :--- | :--- | :--- |
| **H01** | `website/assets/images/hero-desktop.webp` | 16:9 · Yatay WebP | Masaüstü (≥ 768px) Hero görseli ve video posteri |
| **H02** | `website/assets/images/hero-mobile.webp` | 9:16 · Dikey WebP | Mobil (< 768px) Hero görseli (`<picture>` art direction) |
| **V01** | `website/assets/video/hero-atelier.mp4` | 1280×720 · 24 fps · 10 sn · 3,80 MB | Masaüstü sessiz, döngülü arka plan videosu |

### H01 & H02 — Atölye DTF Sweatshirt Sahnesi
* **Kompozisyon Amacı:** Masaüstünde sol yarıda, mobilde alt yarıda tipografi ve butonlar için yüksek kontrastlı koyu espresso negatif alan bırakmak; ürün odağını sıcak altın yan ışıkla öne çıkarmak.
* **Kullanılan Prompt Özeti:**
  > Editorial studio photograph for a boutique garment print atelier website hero background. Warm golden sidelight illuminating a deep espresso cotton sweatshirt with crisp DTF transfer film and subtle earth-tone swatch cards on a wooden workbench; calm out-of-focus warm espresso-brown negative space on the left (desktop 16:9) / bottom (mobile 9:16) for clean typography. High-end minimalist craft cinema aesthetic, 85mm lens, shallow depth of field, warm color grading, no text.

### V01 — Sinematik Atölye Videosu (`hero-atelier.mp4`)
* **Kullanılan Prompt Özeti:**
  > Slow-motion artisanal print atelier video in warm golden sidelight: deep espresso cotton sweatshirt and DTF transfer film in warm ivory, burnt terracotta, and amber tones, smooth natural hand movement over the print press with calm dark espresso negative space on the left for website typography, cinematic realism, no text.
* **Revizyon Notu:** İlk video denemesindeki el–kâğıt geçiş hataları giderilerek daha akıcı yavaş çekim ritmiyle yeniden üretildi; web performansı için 3,80 MB boyutunda H.264 MP4 olarak optimize edildi.

### Rezerv Görsel (Ürünler / Galeri Bölümü İçin Ayrıldı)
* **Konu:** 9:16 dikey makro nakış fotoğrafı (krem pamuk sweatshirt üzerinde yanık amber iplikli hassas nakış iğnesi).
* **Karar Notu:** Hero'da H01/H02 görsel bütünlüğünü korumak adına ilerideki Ürünler / Galeri bölümlerinde kullanılmak üzere ayrıldı.

---

## 2. İnteraktif Kıyafet Askısı Galerisi — 12 Parçalık Ürün Seti (İstem 05)

**Klasör:** `website/assets/images/rail/`
**Ortak Teknik Standartlar:** `2:3` dikey tuval, şeffaf arka planlı (cut-out PNG/WebP), düz cephe ghost mannequin çekimi, askısız (ortak ahşap askı `hanger="wood"` bileşen içinde otomatik takılır), 3D çevirme için birebir eşit omuz/boy ölçeği.

| # | Ürün Kalıbı | Renk | Ön Dosya (`image`) | Arka Dosya (`backImage`) | Ön Yüz Detayı | Arka Yüz |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | Polo Yaka Tişört | Doğal Beyaz | `polo-yaka-on.png` | `polo-yaka-arka.png` | Sol göğüs minimal geometrik nakış | Tamamen düz |
| **2** | Regular Fit Tişört | Krem (Ekru) | `regular-tisort-on.png` | `regular-tisort-arka.png` | Sol göğüs minimal çizgisel baskı | Tamamen düz |
| **3** | Oversize Tişört | Mat Siyah | `oversize-tisort-on.png` | `oversize-tisort-arka.png` | Sol göğüs minimal geometrik amblem | Tamamen düz |
| **4** | Sweatshirt | Espresso Kahve | `sweatshirt-on.png` | `sweatshirt-arka.png` | Sol göğüs minimal krem amblem | Tamamen düz |
| **5** | Hoodie | Taş / Bej | `hoodie-on.png` | `hoodie-arka.png` | Göğüs ortası minimal çizgisel motif | Tamamen düz |
| **6** | Fermuarlı Hoodie | Koyu Antrasit | `fermuarli-hoodie-on.png` | `fermuarli-hoodie-arka.png` | Sol göğüs minimal krem/kum amblem | Tamamen düz |

### İterasyon ve Revizyon Notları
1. **Arka Yüzlerin Sadeleştirilmesi:** Müşteriye daha yalın ve doğal pamuk dokusunu öne çıkaran bir deneyim sunmak için tüm 6 ürünün arka yüzleri tamamen düz ve baskısız olacak şekilde yeniden üretildi.
2. **Fermuarlı Hoodie Revizyonu:** İlk denemede fermuar hattını kesen göğüs ortası baskı temizlenip minimal amblem sol göğse taşındı.
3. **3D Çevirme Ölçek Tutarlılığı:** Ön ve arka görünümler dönerken boyut sıçraması yaşanmaması için her arka yüz doğrudan kendi ön yüz görseli referans verilerek üretildi.

---

## 3. Nike Esintili Lookbook ve Şeffaf Marka Logosu (İstem 06)

**Klasörler:**
* Mankenli Lookbook Fotoğrafları: `website/assets/images/lookbook/` (`3:4` dikey editoryal stüdyo çekimi)
* Şeffaf Beyaz Logo: `website/assets/images/brand/logo-white.png`

### Şeffaf Beyaz Marka Logosu (`logo-white.png`)
* **Amaç:** Turuncu degradeli orijinal marka logosunun arka planını tamamen temizleyerek koyu espresso (`#2A1A0E`) zeminde yalnızca saf beyaz silüet olarak kullanmak.
* **Kullanılan Düzenleme Promptu:**
  > Isolate only the white typography ("just passion STUDIO") from the uploaded brand logo image, completely removing the orange-to-black gradient background. Export as a crisp, clean pure white logo silhouette on a 100% transparent PNG background, preserving the exact original font shapes and spacing with no orange halo or artifacts.

### 6 Parçalık Mankenli Lookbook Seti (Revize — Pinterest Esintili Editoryal Baskılar)

| # | Dosya Yolu | Kalıp & Renk | Manken | Uygulanan Tasarım Stili |
| :--- | :--- | :--- | :--- | :--- |
| **1** | `lookbook-polo.jpg` | Polo Yaka Tişört · Doğal Beyaz | Erkek | Sol göğüste vintage güneş & defne dalı nakış arması |
| **2** | `lookbook-regular.jpg` | Regular Fit Tişört · Krem | Kadın | Göğüste botanik çerçeveli retro güneş illüstrasyonu |
| **3** | `lookbook-oversize.jpg` | Oversize Tişört · Mat Siyah | Erkek | Göğüste vintage tipografili el & güneş grafik baskı |
| **4** | `lookbook-sweatshirt.jpg` | Sweatshirt · Espresso Kahve | Kadın | Göğüste krem tonlu kolej (varsity) amblem baskı |
| **5** | `lookbook-hoodie.jpg` | Hoodie · Taş Bej | Erkek | Göğüste ince çizgisel güneş & botanik atölye baskısı |
| **6** | `lookbook-fermuarli.jpg` | Fermuarlı Hoodie · Koyu Antrasit | Kadın | Sol göğüste minimal botanik atölye arması |

#### Temel Stüdyo Çekim Prompt Şablonu
> High-end editorial studio lookbook photograph in the style of NikeSKIMS, 3:4 vertical portrait. A young, natural-looking [erkek / kadın] model wearing a [renk] [kalıp] made of natural matte cotton, standing in a relaxed minimalist pose against a warm textured dark-taupe / espresso studio backdrop. The garment features a refined, eye-catching Pinterest-inspired vintage artisanal graphic print/embroidery ([ürüne özel motif]) in warm earth tones (ivory, terracotta, espresso). Soft directional boutique studio lighting, natural fabric drape, 85mm lens, ultra-realistic fashion photography, no watermarks.

#### İterasyon ve Revizyon Notu
* **İlk Deneme → Revizyon:** İlk üretilen 6 manken fotoğrafında yalnızca çok küçük geometrik amblemler yer alıyordu. Ana sayfada ziyaretçinin dikkatini daha güçlü çekmek amacıyla tüm 6 model; vintage tipografi, botanik illüstrasyon ve kolej/atölye armaları içeren daha karakterli tasarımlarla yeniden üretildi.