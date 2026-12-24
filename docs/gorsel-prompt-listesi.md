# JustPassionStudio — Görsel ve Video Üretim İstemleri (Prompt Listesi)

**Proje:** JustPassionStudio Web Sitesi (YBS3159 Final Projesi)
**Görsel Kimlik:** Warm Tactile Print Atelier (Sıcak krem `#FEF3E2`, espresso kahve `#2A1A0E`, yanık kiremit `#B24E10`, sıcak amber `#F4AE52`)
**Güncelleme:** 15.12.2026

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

---

## 4. İSTEM 08 — Hakkımızda Sayfası Görselleri

**Durum:** Promptlar hazır, görseller henüz üretilmedi.
**Sayfa:** `website/hakkimizda.html`

| Kod | Dosya Yolu (önerilen) | Oran | Kullanım Alanı |
| :--- | :--- | :--- | :--- |
| **A01** | `website/assets/images/about-hero.jpg` | 16:9 · Yatay | Koyu espresso Hero alanının sağ yarısı; sol 1/3 gölgeli negatif alan |
| **A02** | `website/assets/images/about-story.jpg` | 4:5 · Dikey | Hikâye bölümü; atölyede gerçek çalışma anı |
| **A03** | `website/assets/images/about-detail.jpg` | 4:5 · Dikey | Yakın plan zanaat detayı; nakış ipliği ve ağır pamuk dokusu |

### Üç Karede Sabit Kalanlar
* **Mekân:** Açık renk sade sıvalı duvar, aşınmış açık gri seramik zemin, kenarları kullanımdan koyulaşmış huş kontrplak çalışma masası, gri ısı presi, tek kafalı endüstriyel nakış makinesi.
* **Işık:** Bulutlu gün ışığı, her karede sağdaki aynı pencereden gelir. Hero'nun sol tarafı bu yüzden kendiliğinden gölgede kalır.
* **Ürünler:** Koyu espresso (`#2A1A0E`), kırık krem ve antrasit ağır pamuklu ürünler. A01'de masada duran espresso sweatshirt, A03'te yakından görülen üründür.
* **Kamera:** 35mm full-frame gövde, 50mm f/2.8 lens (yalnızca A03'te 85mm macro), hafif Kodak Portra 400 greni.

### A01 — `about-hero.jpg` (16:9 yatay)

```text
Wide 16:9 horizontal photograph of a small independent garment printing and embroidery workshop, seen during an ordinary working day.

Documentary editorial photography shot on 35mm full-frame camera, 50mm f/2.8 lens, natural overcast window light, subtle Kodak Portra 400 grain, unretouched authentic textures, candid framing.

Setting: the ground floor of an ordinary building. Plain light plaster walls, slightly uneven, with a few scuffs and old screw holes. Worn light-grey ceramic tile floor. One long worktable with a pale birch plywood top, its edges darkened from years of use, on simple steel legs. A grey swing-away heat press on a steel stand at the far end of the table, and a single-head industrial embroidery machine behind it with a few thread cones on top.

Composition: eye-level view from slightly off to one side. The table, heat press and embroidery machine sit in the right two thirds of the frame. The left third is an unlit corner of the same room, where a plain garment rail of espresso brown and charcoal sweatshirts falls into deep, soft, warm-brown shadow (close to #2A1A0E), with very little detail and no bright objects. The change from light to shadow is gradual and comes only from distance to the window.

On the table: a heavyweight espresso brown cotton sweatshirt laid out with soft creases and one sleeve folded under, an uneven stack of off-white and charcoal T-shirts, fabric scissors, a roll of masking tape, a cloth measuring tape lying blank side up, a few fabric offcuts and a test swatch. Things are where someone left them a minute ago. Nobody is in the frame.

Light: soft, flat daylight from one large window just outside the right edge of the frame, on an overcast day. Neutral white balance, gentle shadows, natural muted colours.

Avoid: exposed brick, New York loft look, Edison bulbs, symmetrical or styled arrangement, spotless surfaces, golden hour or orange light, artificial cinematic lighting, light beams, floating dust, HDR, CGI look, oversaturated colours, any text, letters, numbers, logos, labels or watermarks.
```

### A02 — `about-story.jpg` (4:5 dikey)

```text
Vertical 4:5 photograph of a garment maker preparing a heavyweight cotton sweatshirt for printing, caught in the middle of the job in a small independent printing and embroidery workshop.

Documentary editorial photography shot on 35mm full-frame camera, 50mm f/2.8 lens, natural overcast window light, subtle Kodak Portra 400 grain, unretouched authentic textures, candid framing.

Setting: the ground floor of an ordinary building. Plain light plaster walls, slightly uneven, with a few scuffs and old screw holes. Worn light-grey ceramic tile floor. One long worktable with a pale birch plywood top, its edges darkened from years of use, on simple steel legs. A grey swing-away heat press on a steel stand at the end of the table, and a single-head industrial embroidery machine in the background, slightly out of focus.

Action: one adult in a faded charcoal T-shirt and a worn espresso brown canvas apron stands at the open heat press and smooths a blank off-white heavyweight sweatshirt flat on the lower plate, checking that the chest area is straight before printing. One palm lies flat on the fabric, the other hand holds the hem. The person looks down at the work, unaware of the camera, with the face in three-quarter profile and partly turned away. Natural skin with pores, slightly dry working hands, short plain nails, a few loose hairs. A cloth measuring tape hangs around the neck, blank side out.

Composition: taken from across the corner of the table, a little below shoulder height. The hands and the sweatshirt are the sharpest point. The blurred edge of a folded espresso brown sweatshirt (close to #2A1A0E) cuts into the lower foreground. Fabric scissors, a roll of masking tape and cotton offcuts lie loosely on the table. The framing is slightly imperfect, as if taken between two movements.

Light: soft, flat daylight from one large window just outside the right edge of the frame, on an overcast day. Neutral white balance, gentle shadows on the left side of the person, natural muted colours.

Avoid: exposed brick, New York loft look, Edison bulbs, posing, smiling at the camera, symmetrical or styled arrangement, spotless surfaces, golden hour or orange light, artificial cinematic lighting, light beams, floating dust, glossy or plastic skin, extra or distorted fingers, HDR, CGI look, oversaturated colours, any text, letters, numbers, logos, labels or watermarks.
```

### A03 — `about-detail.jpg` (4:5 dikey)

```text
Vertical 4:5 close-up photograph of fresh embroidery on the chest of a heavyweight espresso brown cotton sweatshirt (close to #2A1A0E), lying on a workshop table just after coming off the embroidery machine.

Documentary editorial photography shot on 35mm full-frame camera, 85mm macro lens, natural overcast window light, subtle Kodak Portra 400 grain, unretouched authentic textures, candid framing.

Subject: a small, simple half-sun motif, about five centimetres wide, stitched in matte off-white thread with a few short rays in muted terracotta. Dense satin stitches with visible individual threads, slightly uneven tension, tiny gaps at the edges and one loose thread end not yet trimmed. The fabric puckers a little around the stitching, and the faint round mark of the embroidery hoop is still pressed into the cotton.

Fabric: thick brushed-back cotton sweatshirt jersey with a visible fine knit on the outer face, light surface fuzz, a bit of lint and soft natural creases. Matte, dense and heavy.

Composition: low diagonal angle, with the motif slightly off-centre. The stitching is sharp and the focus falls away gradually across the fabric. At the soft edge of the frame are the pale birch plywood tabletop with worn, darkened edges, the tips of a pair of fabric scissors and a small charcoal cotton offcut. No people or hands.

Light: soft, flat daylight from one large window on the right side, on an overcast day. It grazes the fabric gently, so each thread has a small natural shadow on its left. Neutral white balance, natural muted colours.

Avoid: perfect computer-drawn stitching, smooth plastic-looking fabric, shiny metallic thread, styled product-shot arrangement, golden hour or orange light, artificial cinematic lighting, light beams, floating dust, HDR, CGI look, oversaturated colours, any text, letters, numbers, logos, labels or watermarks.
```

### Üretim Notları
1. **Sıra:** Önce A01 üretilir. Beğenilen kare, A02 ve A03 için referans görsel olarak yüklenir; mekân ve ışık tutarlılığını en çok bu adım sağlar.
2. **Seçim kontrolü:** Eller ve parmaklar, makine üzerinde beliren sahte yazılar, mezura rakamları ve ışığın sağdan gelip gelmediği kontrol edilir.
3. **Yerine geçecek fotoğraflar:** `design-dna.json` → `imagery` kuralı atölyenin kendi fotoğraflarını öngörür. Bu üç görsel temsilîdir; gerçek çekimler hazır olduğunda aynı dosya adlarıyla değiştirilir.

---

## 5. Galeri Sayfası Görselleri

**Durum:** On kare de üretildi ve sayfaya yerleşti (24.12.2026, Gemini, Neon, düşünme düzeyi Orta). G01, G02, G04, G05, G06, G07, G09 ve G10'un tasarımları üretim sırasında değişti; aşağıda son promptları durur.
**Sayfa:** `website/galeri.html` · **Klasör:** `website/assets/images/galeri/`

Bir kapak ve üç seçki: Minimal, Okul Toplulukları, Sanatsal Baskılar. Toplam on kare. Zemin ve ışık ana sayfadaki lookbook ile aynı ailedendir; tasarımlar bilerek farklıdır, güneş ve defne arması tekrarlanmaz. Pelikan, balıkçıl ve zeytin dalı Bandırma çevresinden gelir. Kıyafetlerin üstünde yazı yoktur. Atölye kola ve bileğe nakış yapmaz; nakış göğse veya sırta yerleşir.

| Kod | Dosya adı | Oran | Seçki | Ürün ve teknik |
| :--- | :--- | :--- | :--- | :--- |
| **G01** | `galeri-kapak` | 16:9 yatay | Kapak | Çift konsepti: Oversize Tişört ve Hoodie, iki sırtta birbirine bakan turnalar; başlık sol tarafa yazılır |
| **G02** | `minimal-gelincik-tisort` | 16:9 yatay | Minimal | Oversize Tişört · Kemik krem · DTG |
| **G03** | `minimal-kemer-hoodie` | 4:5 dikey | Minimal | Hoodie · Siyah · Ton sür ton nakış |
| **G04** | `minimal-kirlangic-nakis` | 1:1 kare | Minimal | Sweatshirt · Kemik krem · Göğüs ortasında nakış |
| **G05** | `topluluk-dagcilik` | 4:5 dikey | Okul Toplulukları | Sweatshirt · Espresso kahve · DTF sırt baskısı |
| **G06** | `topluluk-tiyatro` | 16:9 yatay | Okul Toplulukları | Regular Tişört · Siyah · DTF sırt baskısı |
| **G07** | `topluluk-astronomi` | 4:5 dikey | Okul Toplulukları | Hoodie · Siyah · DTF sırt baskısı |
| **G08** | `sanat-pelikan-tisort` | 4:5 dikey | Sanatsal Baskılar | Oversize Tişört · Kemik krem · DTG sırt baskısı |
| **G09** | `sanat-zeytin-fermuarli` | 4:5 dikey | Sanatsal Baskılar | Fermuarlı Hoodie · Antrasit · Sırt nakışı |
| **G10** | `sanat-balikcil-sweatshirt` | 1:1 kare | Sanatsal Baskılar | Sweatshirt · Espresso kahve · DTG |

### Nasıl Üretilir
1. Önce G08 üretilir. Beğenilen kare, diğer promptlarla birlikte "aynı ışık ve arka plan" için referans olarak yüklenir.
2. Her prompttan 3-4 deneme alınıp en iyisi seçilir. Oran, aracın kendi ayarından da seçilir.
3. Seçerken bakılacaklar: parmaklar, baskının kumaş kıvrımını izlemesi, G06'da bütün baskıların aynı olması, tasarımın hazır çizim (clip art) gibi durmaması.
4. En yüksek çözünürlükte indirilir ve tablodaki adla kaydedilir. WebP sürümleri sonradan üretilir.
5. Kareler temsilîdir. Sayfada müşteri işi gibi değil, "tasarım fikri" olarak sunulur; gerçek fotoğraf geldikçe değiştirilir.

### G01 — Kapak: Çift konsepti: iki sırtta birbirine bakan turnalar (16:9 yatay)

```text
Wide 16:9 photograph of a young couple seen from behind, sitting close on a low wooden bench with their shoulders touching, her head leaning gently towards his. Both sit in the right half of the frame, the left half is empty dark backdrop, left free for a headline.

Garments, clearly designed as one matching couple set: she wears a bone-cream oversized heavyweight cotton T-shirt, he wears a charcoal-grey heavyweight cotton hoodie with the hood down.

Design on the garments: one drawing of two cranes that belong together, one crane on each back. The crane on her back faces right, the crane on his back faces left, they look at each other and their raised wings mirror each other. Same size, same height, same fine-line engraving style: espresso-brown ink on her cream shirt, bone-cream ink on his charcoal hoodie. The small natural patch of feathers on top of each head is flat terracotta. Sleeves completely plain.

Dark taupe hand-painted canvas backdrop, one large soft window light from the left, subtle film grain, natural skin.

Avoid: any text, letters, numbers, logos, badges, king crowns, hearts, stray marks, watermarks, HDR, CGI look.
```

### G02 — Minimal: Oversize Tişört · Kemik krem · DTG (16:9 yatay)

```text
Wide 16:9 premium fashion lookbook photograph of a young man with short dark curly hair in a bone-cream oversized heavyweight cotton T-shirt, standing in the centre of the frame facing the camera, looking calmly to the side, framed from just above the head to the waist, plenty of dark backdrop on both sides.

Design on the garment: one single wild poppy printed in the centre of the chest, tall and slender, about twenty-five centimetres high. The curved stem and one bud are a hair-thin espresso-brown pen line, the open flower is made of four translucent, softly layered terracotta petals with fine dark veins and a small dark centre. Sleeves completely plain.

Backdrop, light and colour mood from the G03 frame, uploaded as reference. 70mm lens, subtle film grain, natural skin. It looks like a limited edition from a high-end fashion label, not clip art.

Avoid: any text, letters, numbers, logos, badges, sleeve embroidery, watermarks, HDR, CGI look.
```

### G03 — Minimal: Hoodie · Siyah · Ton sür ton nakış (4:5 dikey)

```text
Vertical 4:5 photograph of a young woman in a matte black cotton hoodie, hood up, head turned down and away so the face is mostly in shadow.

Design on the garment: black-on-black satin stitch embroidery on the centre of the chest, three nested arches about ten centimetres wide. It is visible only because the thread catches the side light differently from the cotton.

Composition: tight crop from the top of the hood to the ribs, hands inside the front pocket. Light grazes the chest from the left so every stitch has a small shadow.

Setting: a quiet photo studio with a hand-painted canvas backdrop in warm dark taupe and espresso brown (close to #2A1A0E), visible brush texture, plain worn wooden floor where the floor is in frame. One large soft window light from the left, gentle falloff into shadow on the right. Muted warm colours, true-to-life fabric tones.

Editorial fashion photography for a printed lookbook, full-frame camera, 85mm f/2.8 lens, subtle film grain, natural skin texture, real fabric weight and creases, the print follows every fold of the cloth.

Avoid: smiling at the camera, stiff catalogue pose, glossy or plastic skin, distorted hands or extra fingers, print floating above the fabric, neon colours, gradients on the garment, sun motifs, laurel wreaths, vintage badge layouts, brand logos, any text, letters or numbers anywhere, watermarks, HDR, CGI look.
```

### G04 — Minimal: Sweatshirt · Kemik krem · Göğüs ortasında nakış (1:1 kare)

```text
Square 1:1 premium fashion lookbook photograph, close crop of the torso of a young woman facing the camera in a bone-cream heavyweight cotton crewneck sweatshirt, framed from the chin to the waist, arms relaxed at her sides.

Design on the garment: one small swallow in flight, about six centimetres wide, embroidered exactly in the centre of the chest in espresso-brown thread, with a tiny terracotta throat. Dense satin stitches, individual threads visible, a slight natural pucker in the cotton around it. Both sleeves, cuffs and collar are completely plain.

Backdrop, light and colour mood from the G03 frame, uploaded as reference. 85mm lens, subtle film grain, natural skin. It looks like a limited edition from a high-end fashion label.

Avoid: any text, letters, numbers, logos, badges, sleeve embroidery, watermarks, HDR, CGI look.
```

### G05 — Okul Toplulukları: Sweatshirt · Espresso kahve · DTF sırt baskısı, dağcılık (4:5 dikey)

```text
Vertical 4:5 premium fashion lookbook photograph of a young man with medium-length wavy brown hair, seen from behind in an espresso-brown heavyweight cotton crewneck sweatshirt, head turned slightly to the right, arms relaxed.

Design on the garment, made for a university mountaineering society: a large back print of one majestic mountain peak seen from the side, with two lower ridges behind it, drawn only with very fine bone-cream engraved lines that follow the slopes, dense on the shadow side and almost empty on the snowy light side, like a nineteenth-century travel engraving. The base dissolves into a few thin lines of mist, open edges, no frame. One thin terracotta route line climbs the light side and ends at the summit in a small solid terracotta dot. About thirty centimetres wide, sleeves completely plain.

Same backdrop and light as the G03 frame. 85mm lens, subtle film grain. It looks like a limited edition from a high-end fashion label, not clip art.

Avoid: any text, letters, numbers, logos, badges, stray marks, watermarks, HDR, CGI look.
```

### G06 — Okul Toplulukları: Regular Tişört · Siyah · DTF sırt baskısı (16:9 yatay)

```text
Wide 16:9 premium fashion lookbook photograph of four students from a school theatre club standing close together with their backs to the camera, mixed heights and hair, relaxed, one turning her head to the side.

Design on the garments: all four wear the same black heavyweight cotton T-shirt with the same back print, two theatre faces, one calm and one laughing, drawn in one single continuous fine line in bone cream that flows from one face into the other, with one small solid terracotta dot. Elegant contemporary line art, medium size, centred between the shoulder blades. Identical size and position on every shirt.

Same dark taupe hand-painted canvas backdrop and soft window light as the other frames. Cropped from the heads to the hips, all prints complete, unobstructed and in focus. 50mm lens, subtle film grain, natural skin and hands. It looks like a limited edition from a high-end fashion label, not clip art.

Avoid: any text, letters, numbers, logos, badges, watermarks, HDR, CGI look.
```

### G07 — Okul Toplulukları: Hoodie · Siyah · DTF sırt baskısı, astronomi (4:5 dikey)

```text
Vertical 4:5 premium fashion lookbook photograph of a young woman with long dark wavy hair swept over one shoulder, seen from behind in a washed-black heavyweight cotton hoodie, hood down, looking slightly to the left.

Design on the garment, made for a university astronomy society: a large back print of the full moon, about thirty centimetres wide, rendered in very fine bone-cream stippling and engraved lines like a nineteenth-century astronomical plate, with real craters and dark seas. One hair-thin elliptical orbit line passes around it with a single tiny amber dot on it. Sleeves completely plain.

Backdrop, light and colour mood from the G03 frame, uploaded as reference. Print complete, unobstructed by hair or hood. 85mm lens, subtle film grain. It looks like a limited edition from a high-end fashion label, not clip art.

Avoid: any text, letters, numbers, logos, badges, stray marks, watermarks, HDR, CGI look.
```

### G08 — Sanatsal Baskılar: Oversize Tişört · Kemik krem · DTG sırt baskısı (4:5 dikey)

```text
Vertical 4:5 photograph of a young woman seen from behind in a bone-cream oversized cotton T-shirt, dark hair tied up, one hand resting on the back of her neck.

Design on the garment: a full back print in the style of a hand-pulled linocut, a pelican in flight above reeds and low waves, in espresso brown with one flat terracotta area on the beak. Visible carving marks and slightly uneven ink.

Composition: framed from the top of the head to the hips, the print is centred, complete and unobstructed.

Setting: a quiet photo studio with a hand-painted canvas backdrop in warm dark taupe and espresso brown (close to #2A1A0E), visible brush texture, plain worn wooden floor where the floor is in frame. One large soft window light from the left, gentle falloff into shadow on the right. Muted warm colours, true-to-life fabric tones.

Editorial fashion photography for a printed lookbook, full-frame camera, 85mm f/4 lens, subtle film grain, natural skin texture, real fabric weight and creases, the print follows every fold of the cloth.

Avoid: smiling at the camera, stiff catalogue pose, glossy or plastic skin, distorted hands or extra fingers, print floating above the fabric, neon colours, gradients on the garment, sun motifs, laurel wreaths, vintage badge layouts, brand logos, any text, letters or numbers anywhere, watermarks, HDR, CGI look.
```

### G09 — Sanatsal Baskılar: Fermuarlı Hoodie · Antrasit · Sırt nakışı (4:5 dikey)

```text
Vertical 4:5 premium fashion lookbook photograph of a young man seen from behind in a charcoal-grey heavyweight cotton zip hoodie, hood down, head turned slightly to the right, arms relaxed, framed from the top of the head to the hips.

Design on the garment: one olive branch embroidered in the centre of the back, below the hood, about twenty-five centimetres wide, rising in a gentle diagonal curve, slender leaves in muted sage and bone-cream thread, three olives in dark terracotta. Fine embroidery, asymmetrical, individual threads visible. Both sleeves and cuffs are completely plain.

Backdrop, light and colour mood from the G03 frame, uploaded as reference. 85mm lens, subtle film grain, natural skin and hands. It looks like a limited edition from a high-end fashion label.

Avoid: any text, letters, numbers, logos, badges, sleeve embroidery, watermarks, HDR, CGI look.
```

### G10 — Sanatsal Baskılar: Sweatshirt · Espresso kahve · DTG (1:1 kare)

```text
Square 1:1 premium fashion still life, photographed from directly above: an espresso-brown heavyweight cotton sweatshirt lying loosely on a dark worn wooden table, natural creases, slightly at an angle, filling most of the frame. No people.

Design on the garment: one large heron standing in water, its body and long neck made only of flowing, evenly spaced fine lines in bone cream that dissolve downward into rippling water, with a single amber line for the beak. Organic open edges, no rectangle, no frame. The drawing is tall and takes up most of the chest, calm like a contemporary Japanese-inspired line print, ink sunk into the cotton.

50mm lens, subtle film grain. It looks like a limited edition from a high-end fashion label, not clip art.

Avoid: any text, letters, numbers, logos, badges, watermarks, HDR, CGI look.
```
