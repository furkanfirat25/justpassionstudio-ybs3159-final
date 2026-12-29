# JustPassionStudio — Tasarım Sistemi

> **Tek doğruluk kaynağı.** Bu belge `website/design-dna.json` ile birebir aynı kararları taşır; `website/css/tokens.css` bu kararların koda dökülmüş hâlidir. Bir değer değişecekse üç dosya birlikte güncellenir. Sonraki bütün istemler önce bu belgeyi okur.

Sürüm 1.4.0 · 12 Aralık 2026 · İstem 01 + 01-R1 + 01-R2 + 02 (header ve logo) + 03 (mobil menü)

---

## 1. Marka ve sanat yönetimi özeti

**Yön: "Warm Tactile Print Atelier" (Sıcak, dokunsal baskı atölyesi)**

JustPassionStudio, Bandırma'da hem mağazadan hem web sitesi üzerinden hizmet veren bir tişört ve sweatshirt tasarım, baskı ve nakış atölyesidir. Atölyede paralel çalışan **2× Epson DTG**, **2× DTF** baskı istasyonu ve **özel nakış** altyapısı vardır. Müşterileri markalar, üniversite toplulukları ve bağımsız tasarımcılardır.

**Neden bu yön?**

- **Sıcak (warm):** Logo, altın-sarıdan koyu kahve-siyaha inen bir geçiş taşır. Palet bu sıcak aileyi düz renklere çevirir: fildişi zemin, espresso metin, ember ve terracotta vurgu. Böylece site, logoyu taklit etmeden onunla aynı "sıcaklığı" paylaşır.
- **Dokunsal (tactile):** Satılan şey elle tutulan bir üründür. Bu yüzden sahte dijital efektler (cam, neon, parıltı) yerine kâğıt ve kumaş gibi düz, mat zeminler; gerçek dokuyu ileride atölyenin kendi fotoğrafları taşıyacak.
- **Baskı (print):** Baskı dünyasının dili tipografi, ızgara ve ince çizgidir. Fraunces başlıkları editoryal ve sıcak; 1px Warm Sand çizgiler bir baskı provasının kesim çizgilerini andırır.
- **Atölye (atelier):** Premium his, pahalı görünen efektlerden değil, özenden gelir: geniş boşluk, tutarlı ritim, sakin hareket ve dürüst metin.

**Bilinçli olarak reddettiklerimiz:** sıradan baskı sitesi ve e-ticaret şablonu klişeleri (bkz. §12). Premium his "kampanya" diliyle değil, sakin bir güvenle kurulur.

### Logo kuralları

| Kural | Uygulama |
|---|---|
| Orijinal | `website/assets/images/logo.png` (500×500). **Üzerine yazılmaz.** |
| Header kopyası | `justpassion-logo-header.webp` (404×178): yalnızca boş kenarlar kırpıldı; yeniden çizim, esnetme, renk değişimi yok |
| Favicon | `favicon.png` (512×512): orijinalin yazıyı ortalayan kare kesiti |
| Header boyutu | Yükseklik 46px (kaydırınca 40px; telefonda 40px), genişlik orandan |
| Çerçeve | 6px köşe, 1px `--logo-frame` (Ink %14). Filtre ve gölge yok. |
| Yeniden çizim / renk / oran | **Yasak.** |

Logodan ölçülen renkler (yalnızca referans, arayüz tokenı değildir): üst `#BE8A15` → orta `#72530D` → alt `#010100`, wordmark `#FFFFFF`.

---

## 2. Renk rolleri

Arayüzde **yalnızca bu yedi renk** kullanılır.

| Renk | Hex | Token | Rol |
|---|---|---|---|
| Warm Ivory | `#FEF3E2` | `--color-ivory` | Ana sayfa zemini |
| Soft Cream | `#FFF9F0` | `--color-cream` | Kart / yüzey zemini; Terracotta buton üzerindeki metin |
| Warm Sand | `#E5D3BC` | `--color-sand` | 1px kenarlık ve ayırıcı çizgi (dekoratif) |
| Espresso Ink | `#2A1A0E` | `--color-ink` | Metin ve koyu bölümler (footer) |
| Burnt Ember | `#D4621A` | `--color-ember` | Büyük vurgu ve marka imzası |
| Deep Terracotta | `#B24E10` | `--color-terracotta` | Buton zemini, normal metin vurgusu, açık zeminde odak halkası |
| Warm Amber | `#F4AE52` | `--color-amber` | Eyebrow ve koyu zeminde odak halkası |

Bileşenler ham renk yerine anlamsal tokenları kullanır: `--bg-page`, `--bg-surface`, `--bg-inverse`, `--text-main`, `--text-inverse`, `--text-accent`, `--text-display-accent`, `--border-subtle`, `--border-strong`, `--action-bg`, `--action-text`, `--focus-ring-light`, `--focus-ring-dark`.

### Kontrast notu (WCAG 2.2 AA)

Oranlar WCAG göreli parlaklık formülüyle hesaplanmıştır. Eşikler: normal metin **4,5:1**, büyük metin (≥24px veya ≥18,66px kalın) ve grafik/arayüz öğesi **3:1**.

| Ön plan | Zemin | Oran | Sonuç |
|---|---|---|---|
| Espresso Ink | Warm Ivory | **15,27:1** | Tüm metin (AAA) |
| Espresso Ink | Soft Cream | **16,02:1** | Tüm metin (AAA) |
| Deep Terracotta | Warm Ivory | **4,79:1** | Normal metin ✔ |
| Deep Terracotta | Soft Cream | **5,03:1** | Normal metin ✔ |
| Soft Cream | Deep Terracotta | **5,03:1** | Buton metni ✔ |
| Warm Ivory | Espresso Ink | **15,27:1** | Tüm metin (AAA) |
| Warm Amber | Espresso Ink | **8,80:1** | Tüm metin (AAA) |
| Burnt Ember | Warm Ivory | 3,44:1 | **Yalnızca büyük metin ve grafik** |
| Burnt Ember | Soft Cream | 3,61:1 | **Yalnızca büyük metin ve grafik** |
| Burnt Ember | Espresso Ink | 4,44:1 | **Yalnızca büyük metin ve grafik** |
| Deep Terracotta | Warm Sand | 3,60:1 | **Yalnızca büyük metin ve grafik** |
| Warm Amber | Warm Ivory | 1,74:1 | ✘ **Açık zeminde metin olarak kullanılmaz** |
| Warm Sand | Warm Ivory | 1,33:1 | ✘ Yalnızca dekoratif ayırıcı |

**Bu tablodan çıkan kurallar:**

1. **Terracotta / krem metin kontrastı ≥4,5:1** sağlanır (4,79 ve 5,03). Normal boyutlu vurgu metni ve bağlantılar Terracotta'dır.
2. **Burnt Ember** hiçbir zaman gövde metni olmaz; yalnızca ≥24px başlık vurgusu (`.accent-italic`, `h1 em`, `.accent-display`), alt çizgi ve grafik öğelerde kullanılır.
3. **Warm Amber açık zeminde metin olamaz.** Bu yüzden eyebrow açık zeminde **Terracotta metin ve çizgi**, koyu zeminde **Amber metin ve çizgi** olarak uygulanır.
4. **Warm Sand** etkileşimli öğelerin (form alanı vb.) sınırı olarak tek başına kullanılmaz; o öğelerde `--border-strong` (Ink) kullanılır (WCAG 1.4.11).
5. Saf beyaz ve saf siyah arayüz rengi değildir. Şeffaflık gerekiyorsa yalnızca paletteki renklerden `color-mix()` ile türetilir.

---

## 3. Tipografi

| Rol | Font | Ağırlık | Karakter |
|---|---|---|---|
| Başlık ve üst etiket | **Fraunces** (`--font-display`; eski adı `--font-heading`) | 500–700, normal + gerçek italik, `opsz` 9–144 | Editoryal serif; sıcak, zanaat odaklı |
| Gövde | **Plus Jakarta Sans** (`--font-body`) | 400 · 500 · 600 · 700 | Temiz sans-serif; uzun metinde okunur |
| Yedek | Başlık: `Georgia, serif` · Gövde: `sans-serif` | | |

Yükleme: Google Fonts, `preconnect` + `display=block` (font gelene kadar metin boş durur, 3 saniyede gelmezse yedek fontla görünür).

```
family=Fraunces:ital,opsz,wght@0,9..144,500..700;1,9..144,500..700
family=Plus+Jakarta+Sans:wght@400;500;600;700
```

**Türkçe karakter desteği:** İki aile de Google Fonts'ta `latin-ext` alt kümesiyle sunulur. `ğ Ğ ş Ş İ` latin-ext içindedir; `ı ö ü ç` temel latin kümesindedir. Google Fonts CSS'i alt kümeleri `unicode-range` ile ayırır, ek parametre gerekmez.

**Kurallar:**

| Öğe | Kural |
|---|---|
| h1, h2, h3 | Fraunces, Espresso Ink (koyu zeminde okunurluk için Warm Ivory) |
| h1 | 700, satır yüksekliği 1.08, harf aralığı −0.025em |
| `h1 em`, `.accent-italic` | Fraunces **gerçek italik**, 600, Burnt Ember. Ember yalnızca büyük metinde kullanılır |
| `.eyebrow` | Fraunces 500, BÜYÜK HARF, 0.12em, Deep Terracotta; solda 1px yatay çizgi (metin rengiyle). Koyu zeminde Warm Amber. Monospace kullanılmaz |
| Gövde paragrafı | Plus Jakarta Sans 400, Espresso Ink, satır yüksekliği 1.65 (`.lead` dahil) |

Marka adı, menü bağlantıları, butonlar ve tanım terimleri `--font-heading` kullandığı için Fraunces ile görünür.

> **Revizyon (İstem 01-R1, 12.12.2026):** Gövde fontu Plus Jakarta Sans → Manrope olarak değiştirildi.
>
> **Revizyon (İstem 01-R2, 12.12.2026):** Başlık Space Grotesk → Fraunces, gövde Manrope → Plus Jakarta Sans. Eyebrow ve h1 kuralları güncellendi, gövde satır yüksekliği 1.6 → 1.65 oldu. Renk paleti, boşluk ve düzen değişmedi.

### Akışkan ölçek (`clamp()`)

| Token | Değer | 320px → 1200px | Kullanım |
|---|---|---|---|
| `--text-display` | `clamp(2.25rem, 1.6rem + 3.2vw, 4.5rem)` | 36 → 72px | Sayfanın tek h1'i |
| `--text-h2` | `clamp(1.75rem, 1.35rem + 2vw, 3rem)` | 28 → 48px | Bölüm başlığı |
| `--text-h3` | `clamp(1.375rem, 1.2rem + 0.8vw, 1.875rem)` | 22 → 30px | Alt başlık |
| `--text-h4` | `1.25rem` | 20px | Küçük başlık, tanım terimi |
| `--text-lead` | `clamp(1.125rem, 1.05rem + 0.4vw, 1.3125rem)` | 18 → 21px | Giriş paragrafı |
| `--text-body` | `1rem` | 16px | Gövde |
| `--text-small` | `0.875rem` | 14px | Yardımcı metin |
| `--text-eyebrow` | `0.8125rem` | 13px | BÜYÜK HARF, 0.12em aralık, 500 |

Satır yüksekliği: h1 1.08 · h2 1.1 · h3–h4 1.3 · gövde 1.65. Harf aralığı: h1 −0.025em, h2–h3 −0.02em. Okuma genişliği en fazla **65ch**.

Kurallar: sayfada **tek h1**; başlık seviyeleri atlanmaz; gövde metni 16px altına inmez; başlıklarda `text-wrap: balance`, paragraflarda `text-wrap: pretty` (desteklemeyen tarayıcı normal kırar).

---

## 4. Boşluk — 8px sistemi

1 birim = 8px. Tüm iç/dış boşluklar bu ölçekten seçilir.

| Token | Değer | | Token | Değer |
|---|---|---|---|---|
| `--space-half` | 4px (yalnızca ince ayar) | | `--space-6` | 48px |
| `--space-1` | 8px | | `--space-8` | 64px |
| `--space-2` | 16px | | `--space-10` | 80px |
| `--space-3` | 24px | | `--space-12` | 96px |
| `--space-4` | 32px | | `--space-16` | 128px |
| `--space-5` | 40px | | | |

Türetilmiş yerleşim boşlukları: `--gutter` 16 → 32px, `--grid-gap` 16 → 32px, `--section-space` 64 → 128px.

İlke: **ferah nefes alanı.** Bölümler arası boşluk cömerttir; içerik sıkıştırılmaz.

---

## 5. Grid ve yerleşim (en fazla 1200px)

- **Container:** içerik genişliği en fazla **1200px**, iki yanda eşit `--gutter`. Sınıf: `.container`.
- **Grid:** `.grid` → mobilde 1, **600px+** 6, **900px+** 12 sütun; aralık `--grid-gap`.
- **Bölüm:** `.section` → üst/alt `--section-space`; ardışık bölümler 1px Warm Sand çizgiyle ayrılır.
- **Eşit kenarlar:** her blok container çizgisine oturur; bir yana taşan öğe olmaz.

### Responsive kurallar

| Kırılım | Davranış |
|---|---|
| < 600px | Tek sütun; butonlar dokunma için ≥44px |
| < 960px | Header: marka · "Menü" düğmesi; bağlantılar ve CTA mobil panelde (JavaScript yoksa açık satırda kalır) |
| ≥ 600px | 6 sütunlu grid |
| ≥ 900px | 12 sütun, footer 3 sütun |
| ≥ 960px | Header tek satır: marka · menü · CTA |
| 1200px | Container sınırı; daha geniş ekranda içerik ortalanır |
| ≤ 360px | Logo küçülür, "Menü" yazısı yalnızca ekran okuyucuya kalır (JavaScript yoksa: marka yazısı gizlenir, menü 3 + 2) |
| 320px | **Yatay taşma yok** (uzun kelimeler `overflow-wrap: break-word` ile kırılır) |

Kırılım değerleri CSS değişkeni olamadığı için `style.css` ve `script.js` içinde sabittir; değişirse ikisi birlikte güncellenir.

---

## 6. Köşe yarıçapı

| Token | Değer | Kullanım |
|---|---|---|
| `--radius-sm` | 4px | Buton, etiket, odak halkası |
| `--radius-md` | 8px | Kart, form alanı, yer tutucu |
| `--radius-lg` | 12px | Büyük panel, görsel çerçevesi |
| `--radius-control` | 6px | Yalnızca header logosu ve header CTA'sı |

Mimari ve rafine. **Hap (pill) buton, 12px üstü yarıçap ve baloncuk kart yoktur.**

---

## 7. Yüzey ve gölge

- **Derinlik gölgeyle değil, zemin tonuyla kurulur:** Ivory (sayfa) → Cream (yüzey) → Ink (koyu bölüm), aralarında 1px Sand çizgi.
- İki gölge: `--shadow-lift` (hover'da kalkan buton/kart) ve `--shadow-header` (kaydırılmış header). İkisi de Ink'in %6'sı, yumuşak.
- Gradient zemin, blur, cam yüzey **yok.** Logo gradienti arayüzde taklit edilmez.

---

## 8. Hareket

| Değişken | Değer |
|---|---|
| `--duration-fast` | 180ms |
| `--duration-base` | 200ms |
| `--duration-slow` | 220ms |
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` |

Kalıplar: buton hover'da 1px kalkar ve hafif gölge alır, tıklamada iner · menü bağlantısının Ember alt çizgisi soldan sağa açılır (`scaleX`, 220ms ease-out) · kaydırınca header 84 → 72px daralır (960px ve üstü) · mobil panel 200ms opacity/translate ile açılır.

**`prefers-reduced-motion: reduce`** → tüm geçişler ~0ms; içerik asla gizli kalmaz. Scroll-jacking, sekme/yaylanma, her bölümde fade-in yoktur. İleride kaydırmaya bağlı bir an gerekirse yalnızca CSS scroll-driven animation veya IntersectionObserver ile, tek ve ölçülü olarak eklenir.

---

## 9. Odak ve etkileşim durumları

- **`:focus-visible`** → `outline: 3px solid`, **`outline-offset: 4px`**, radius 4px.
- Açık zeminde halka **Deep Terracotta** (zemine 4,79:1), koyu zeminde **Warm Amber** (8,8:1).
- Odak halkası hiçbir koşulda `outline: none` ile kaldırılmaz.
- Her sayfanın ilk odaklanabilir öğesi **"İçeriğe geç"** bağlantısıdır (`#icerik`).
- Sabit header odaklanan öğenin üstünü örtmesin diye `scroll-padding-top` tanımlıdır (WCAG 2.4.11).
- Dokunma hedefleri en az 44px yüksekliktedir.

---

## 10. Ortak header ve footer yapısı

Proje klasik çok sayfalı (MPA) bir sitedir; derleme aracı veya şablon motoru yoktur. Bu yüzden ortak header ve footer **her HTML dosyasında birebir aynı işaretlemeyle** bulunur. Tek fark: `aria-current="page"` yalnızca bulunulan sayfanın bağlantısında durur (JavaScript gerektirmez).

**Değişiklik kuralı:** header veya footer'da bir şey değişirse altı dosyada aynı değişiklik yapılır.

### Her sayfanın sabit iskeleti

```html
<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>[Sayfaya özgün başlık]</title>
  <meta name="description" content="[Sayfaya özgün açıklama]">
  <!-- fontlar → css/tokens.css → css/style.css → js sınıfı → js/script.js (defer) -->
</head>
<body>
  <a class="skip-link" href="#icerik">İçeriğe geç</a>
  <header class="site-header"> … </header>
  <main id="icerik">
    <section class="page-intro"> eyebrow + TEK h1 + .lead </section>
    <section class="section"> eyebrow + h2 + içerik / yer tutucu </section>
  </main>
  <footer class="site-footer surface-dark"> … </footer>
</body>
</html>
```

### Header (İstem 02)

Üç bölge: **marka kilidi** (logo + "JustPassionStudio" + "BASKI & NAKIŞ ATÖLYESİ") · **menü** (5 bağlantı) · **"Teklif Al"** CTA'sı.

```html
<header class="site-header">
  <div class="container site-header__inner">
    <a class="brand" href="index.html" aria-label="JustPassionStudio Ana Sayfa">
      <img class="brand__logo" src="assets/images/justpassion-logo-header.webp" width="404" height="178" alt="JustPassionStudio">
      <span class="brand__text">
        <span class="brand__name">JustPassionStudio</span>
        <span class="brand__tagline">BASKI &amp; NAKIŞ ATÖLYESİ</span>
      </span>
    </a>
    <nav class="site-nav" id="site-nav" aria-label="Ana menü">
      <ul class="site-nav__list" role="list">
        <li><a class="site-nav__link" href="index.html">Ana Sayfa</a></li>
        <li><a class="site-nav__link" href="hakkimizda.html">Hakkımızda</a></li>
        <li><a class="site-nav__link" href="urunler.html">Ürünler</a></li>
        <li><a class="site-nav__link" href="galeri.html">Galeri</a></li>
        <li><a class="site-nav__link" href="iletisim.html">İletişim</a></li>
      </ul>
    </nav>
    <a class="btn site-header__cta" href="teklif.html">Teklif Al</a>
  </div>
</header>
```

- Yapışkan (`sticky`), Ivory zemin, 1px Sand alt çizgi. 24px'ten fazla kaydırınca `.is-scrolled`: çizgi koyulaşır, `--shadow-header` belirir, 960px ve üstünde yükseklik 84 → 72px. Daralan 12px alt boşluk olarak geri verilir; içerik zıplamaz.
- Menü: Plus Jakarta Sans 500, 15px, Ink. Aktif sayfa Terracotta + 2px kalıcı çizgi. `teklif.html`'de `aria-current="page"` CTA'dadır.
- CTA: Terracotta zemin, Ivory metin (4,79:1), 6px köşe; hover Ink + 1px yükselme, basınca 1px iner.
- **Mobil menü (İstem 03, < 960px):** `.nav-toggle` (≡ + "Menü", ≥44×44px) üstten açılan tam genişlik Ivory paneli (`#mobile-nav-panel`, `role="dialog"`) ve Ink %45 karartmayı açar. Bağlantılar Fraunces 500, 20–22px, satır ≥48px; aktif sayfa Terracotta 600 + 3px sol çizgi. Altta tam genişlik "Teklif Al" ve atölye dipnotu. Kapanma: ×, karartma, Escape, bağlantı, ekranın ≥960px'e büyümesi. Odak panelde döner, kapanınca düğmeye döner; arka plan kaymaz. Geçiş 200ms; hareket azaltmada yok. Token'lar: `tokens.css` bölüm 6. JavaScript yoksa bağlantılar açık satırda kalır.

### Footer

Espresso Ink zemin (`.surface-dark`), üç sütun: marka cümlesi · sayfalar (`<nav aria-label="Alt menü">`) · iletişim (`<address>`). İşletme bilgileri henüz bilinmediği için **köşeli parantezli açık yer tutucular** kullanılır: `[Adres eklenecek], Bandırma / Balıkesir`, `[E-posta adresi eklenecek]`, `[Telefon numarası eklenecek]`, `[Çalışma saatleri eklenecek]`.

---

## 11. Sayfalar ve bileşen durumu

| Dosya | Tek h1 | Durum |
|---|---|---|
| `index.html` | Tişört ve sweatshirt için baskı ve nakış atölyesi | İskelet; hero sonra |
| `hakkimizda.html` | Bandırma'da çalışan bir tasarım ve baskı atölyesi | İskelet |
| `urunler.html` | Tişört ve sweatshirt kalıpları | İskelet; ürün kartları sonra |
| `galeri.html` | Atölyeden işler | İskelet; galeri sonra |
| `teklif.html` | Projeniz için teklif isteyin | İskelet; form sonra (backend yok) |
| `iletisim.html` | Atölyemize ulaşın | İskelet; adres yer tutucu |

Hazır ortak parçalar: `.container`, `.grid`, `.section`, `.section__header`, `.flow`, `.eyebrow`, `.accent-display`, `.lead`, `.btn` / `.btn--outline`, `.surface-cream`, `.surface-dark`, `.rule`, `.placeholder`, `.def-list`, `.visually-hidden`, `.skip-link`.

**Henüz tasarlanmayanlar:** hero, ürün kartı, galeri, teklif formu.

---

## 12. Yasak listesi

### Görsel klişeler

- Glassmorphism (buzlu cam, `backdrop-filter` yüzeyler)
- Neon parıltılar ve renkli parıltı gölgeler
- Mor/mavi "yapay zekâ" gradientleri — arayüzde hiç gradient zemin yok
- Ağır, geniş, koyu kutu gölgeleri
- Aşırı yuvarlatılmış baloncuk kartlar ve hap butonlar
- Parlak, ucuz e-ticaret indirim rozetleri ("%50", "FIRSAT")
- Gereksiz stok ikonlar ve stok "mutlu ekip" fotoğrafları
- Sıkışık kart ızgaraları
- Dekoratif kalabalık (rastgele şekiller, desenler, süsler)

### Bunun yerine sabit kurallar

- **Geniş boşluk** (8px ölçeği, 64–128px bölüm aralığı)
- **1px ince çizgiler** (Warm Sand)
- **Güçlü tipografi ritmi** (Fraunces başlık + Plus Jakarta Sans gövde, akışkan ölçek)

### Üslup (ton)

- **Marka dili:** sıcak, mimari, net, zanaat odaklı; sakin ve güven veren.
- **Yasak:** "en ucuz", "süper kalite", "kaçırma", "hemen tıkla" gibi abartılı, aceleci, klişe dil; ünlemli satış cümleleri.
- **Teknik ifade:** Epson DTG, DTF ve özel nakış jargonsuz, şeffaf anlatılır. Kumaş gramajından bahsedilmez; ürünler **kalıp** üzerinden anlatılır.
- **Sistem/form mesajları:** kısa, kibar, yönlendirici, dürüst; gerçekleşmeyen bir işlem onaylanmış gibi gösterilmez.
- **Bilinmeyen bilgi:** uydurulmaz; `[… eklenecek]` biçiminde açık yer tutucu kullanılır.

---

## 13. UI UX Pro Max karşılaştırma notu (danışman)

UI UX Pro Max'in "custom apparel streetwear print studio" sorgusu için önerisi ve kararımız:

| Konu | UI UX Pro Max önerisi | JustPassionStudio kararı | Gerekçe |
|---|---|---|---|
| Stil | Motion-Driven; parallax (3–5 katman), sayfa geçişleri, giriş animasyonları | **Sakin, minimal hareket** (180–220ms mikro etkileşimler) | Premium atölye hissi sükûnetten gelir; yoğun hareket "sıkışık/kalabalık" yasağıyla çatışır ve erişilebilirlik riski taşır. |
| Desen | Scroll-triggered storytelling, bölüm başına farklı renk | Tek tutarlı palet; anlatı sonraki istemlerde, efektsiz | Her bölüme ayrı renk, 7 renkli onaylı paleti aşar. |
| Palet | Saf siyah `#000000` zemin, beyaz metin, slate gri | **Onaylı sıcak palet değişmez** (Ivory/Ink/Ember/Terracotta/Amber) | Sıcak palet logoyla aynı aileden; soğuk siyah-gri streetwear şablonu marka DNA'sının yerine geçmez. |
| Font | Başlık Archivo, gövde Space Grotesk | **Başlık Fraunces, gövde Plus Jakarta Sans** | Onaylı tipografi (İstem 01-R2): editoryal atölye kimliği. |
| Hover süresi | 300–400ms | **180–220ms** | İstem kararı; daha kısa süre daha net ve sakin hissettirir. |
| Erişilebilirlik | 4,5:1 kontrast, görünür odak, klavye, reduced-motion, emoji yerine SVG ikon | **Aynen benimsendi** | Bkz. aşağıdaki WCAG notu. |

**Benimsenen tek şey erişilebilirlik kontrol listesidir; palet ve fontlar değiştirilmemiştir.**

### WCAG 2.2 AA erişilebilirlik notu

| Ölçüt | Uygulama |
|---|---|
| 1.4.3 Kontrast (Minimum) | Tüm normal metin ≥4,5:1 (Ink 15,27; Terracotta 4,79/5,03; buton 5,03). Ember yalnızca büyük metinde, Amber yalnızca koyu zeminde metin. |
| 1.4.11 Metin dışı kontrast | Odak halkaları ≥3:1 (Terracotta 4,79, Amber 8,8). Sand çizgi yalnızca dekoratif. |
| 1.4.10 Yeniden akış | 320px'de yatay kaydırma yok. |
| 1.4.4 / 1.4.12 Metin boyutu ve aralığı | rem tabanlı ölçek; satır yüksekliği 1.65. |
| 2.1.1 Klavye | Tüm bağlantı ve düğmeler yerel öğe. |
| 2.4.1 Blokları atlama | "İçeriğe geç" bağlantısı. |
| 2.4.2 Sayfa başlığı | Her sayfada özgün `<title>`. |
| 2.4.7 / 2.4.11 Odak görünür / gizlenmez | `:focus-visible` 3px + 4px boşluk; `scroll-padding-top`. |
| 2.5.8 Hedef boyutu (Minimum) | Etkileşimli öğeler ≥44px (≥24px eşiğinin üzerinde). |
| 3.1.1 Sayfa dili | `lang="tr"`. |
| 4.1.2 Ad, rol, değer | Marka bağlantısında `aria-label`; bulunulan sayfa `aria-current="page"`. |
| 2.3.3 Etkileşimden doğan animasyon | `prefers-reduced-motion` desteklenir. |

---

## 14. Dosya haritası

```
docs/
  design-system.md      ← bu belge (tek doğruluk kaynağı, insan için)
  istem-kitapcigi.md.md ← istemler
website/
  design-dna.json       ← aynı kararlar, makine okunur (Design DNA)
  index.html · hakkimizda.html · urunler.html · galeri.html · teklif.html · iletisim.html
  css/tokens.css        ← yalnızca palet, font, ölçek, boşluk, radius değişkenleri
  css/style.css         ← reset, tipografi, odak, yerleşim, header/footer, buton, hareket
  js/script.js          ← header kaydırma durumu; sonraki modüller için iskelet
  assets/images/logo.png (orijinal) · justpassion-logo-header.webp · favicon.png
```
