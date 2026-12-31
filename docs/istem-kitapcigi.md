# İstem kitapçığı

JustPassionStudio sitesini, CRM'ini ve yapay zekâ uygulamasını yaptırırken verilen CO-STAR istemleri. Düzeltmeler ayrı kayıttır (R1, R2).

## Ortak kısıtlar ve skill kuralları

ORTAK KISITLAR (her istemde geçerli)
- Önce docs/design-system.md, css/tokens.css ve ilgili HTML dosyalarını oku.
- Proje klasik çok sayfalı HTML sitesidir (MPA). SPA, React, Vue, Next.js

kullanma.
- Yalnızca bu istemin konusu olan bileşeni geliştir; diğer bölümlere dokunma.
- Renk, font, boşluk ve radius değerlerini yalnızca tokens.css

değişkenlerinden al.
- Semantik HTML kullan; klavye odağı her zaman görünür kalsın.
- Animasyonlarda prefers-reduced-motion tercihine uy.
- Var olmayan işletme bilgisini gerçekmiş gibi yazma; açık yer tutucu kullan.
- Sonda değiştirdiğin dosyaları ve doğruladığın / doğrulayamadığın kabul

kriterlerini ayrı listele.

SKILL KURALLARI (Claude'a yüklü skill'ler: Design DNA, Taste Skill, Frontend

Design, Scrollcraft, Modern Web Guidance, UI UX Pro Max)
- Bu istemde adı geçen skill'leri kullan; adı geçmeyenleri devreye sokma.
- Öncelik sırası: bu istemdeki kısıtlar > docs/design-system.md ve design

dna.json (Design DNA) > Taste Skill > Frontend Design / Scrollcraft

önerileri. UI UX Pro Max yalnızca danışmandır: önerdiği palet veya font marka

DNA'sının yerine geçmez.
- Bir web API'si veya CSS özelliği kullanmadan önce Modern Web Guidance ile

güncel en iyi uygulamayı ve tarayıcı desteğini kontrol et (yüklüyse).
- Skill React, Tailwind, GSAP, Lenis gibi bir kütüphane önerirse kullanma;

aynı etkiyi HTML5, CSS3 ve Vanilla JavaScript ile kur (CSS scroll-driven

animation, IntersectionObserver). Gerçekten gerekiyorsa önce gerekçesini yaz

ve onay iste.
- Skill doğrudan uygulamaya geçmek istese bile önce kısa uygulama planını

göster.
- Raporun sonunda hangi skill'in hangi kararı etkilediğini tek satırla yaz.

## İSTEM 01 — Tasarım sistemi ve proje iskeleti

Parça: Web sitesi / Front-end

Araç: Claude

Tarih: 12.12.2026

C - CONTEXT / BAĞLAM

Sen kıdemli bir UI/UX tasarımcısı, sanat yönetmeni ve frontend mimarısın.

Bandırma'da konumlandırılmış çağdaş modern şekilde müşterilere hem magazadan hem de websitesi üzerinde hizmet verecek olan bir tişört ve de sweatshirt atölyesi olacak. Müşterilere Premium bir his yaratmak amacım. Markalar, topluluklar ve bağımsız tasarımcılar için farklı kumaş gramajlarında hızlı üretim yapan tasarım ve baskı atölyesi JustPassionStudio için çok sayfalı bir web sitesi geliştiriyoruz. Atölyemizde paralel çalışan 2× Epson DTG, 2× DTF baskı istasyonu ve özel nakış altyapısı bulunuyor. Orijinal logo assets/images/logo.png yolundadır: \[daha minimal ve sade şık his uyandıran sarı tonlarının bulunduğu geçişli bir logo]. Bu aşamada siteyi bitirmeyeceğiz; yalnızca tasarım sistemini ve 6 sayfalık proje iskeletini kuracağız." O - OBJECTIVE / AMAÇ

1\) Klasörü incele. 2) Kısa bir tasarım gerekçesi yaz. 3) Renk, tipografi, 8px

boşluk, grid (en fazla 1200px), radius, gölge, hareket ve responsive

kurallarını tanımla. 4) css/tokens.css, css/style.css ve js/script.js

dosyalarını kur. 5) index, hakkimizda, urunler, galeri, teklif ve iletisim sayfalarının semantik HTML5 iskeletini hazırla. 6) Ortak header ve footer işaretlemesinin

her sayfada aynı kalacağı yapıyı tanımla.

S - STYLE / GÖRSEL ÜSLUP

"Palet: Warm Ivory #FEF3E2 (ana zemin), Soft Cream #FFF9F0 (kart yüzeyi), Warm Sand #E5D3BC (1px kenarlık), Espresso Ink #2A1A0E (koyu metin ve koyu bölümler), Burnt Ember #D4621A (büyük vurgu ve marka imzası), Deep Terracotta #B24E10 (buton zemini ve normal metin vurgusu, ≥4,5:1 kontrast), Warm Amber #F4AE52 (eyebrow ve koyu zeminde odak halkası).Başlık: Space Grotesk, gövde: Plus Jakarta Sans...". Başlık ölçeği clamp()

ile akışkan.Yüzey, Boşluk ve Etkileşim Dili:

\- 8px tabanlı boşluk sistemi, ferah nefes alma alanları (whitespace) ve en fazla 1200px içerik genişliği.

\- Aşırı yuvarlatılmış baloncuk form yerine mimari ve rafine köşe yarıçapları (4px küçük, 8px orta, 12px büyük).

\- Belirgin hover ve :focus-visible odak durumları (3px net çerçeve, 4px boşluk); 180–220ms sakin geçişler (prefers-reduced-motion uyumlu).



Yasak Listesi:

Glassmorphism, neon parıltılar, mor/mavi yapay zekâ gradientleri, ağır kutu gölgeleri, ucuz e-ticaret indirim rozetleri, sıkışık kart ızgaraları ve dekoratif kalabalık yok.

TONE / TON

Marka Dili: Sıcak, mimari, net ve zanaat odaklı; işini bilen bir tasarım atölyesinin sakin ve güven veren üslubu.

Yasaklanan Üslup: "En ucuz", "süper kalite", "kaçırma", "hemen tıkla" gibi abartılı, aceleci ve klişe pazarlama dili kesinlikle yok; ünlem işaretli satış cümleleri kullanma.

Teknik İfade: Kumaş gramajlarından bahsetme sadece kalıp olarak ilerleyeceğiz ve üretim yöntemleri (Epson DTG, DTF, özel nakış) gereksiz jargona boğmadan, şeffaf ve anlaşılır bir dille anlatılsın.

Sistem ve Form Mesajları: Kısa, kibar, yönlendirici ve dürüst (gerçekleşmeyen bir işlemi onaylanmış gibi gösterme).

Kod ve Raporlama Dili: Tüm HTML/CSS/JS kod yorumlarını, tasarım gerekçelerini ve kabul raporlarını öğretici, sade ve açık bir Türkçeyle yaz.

A - AUDIENCE / HEDEF KITLE

"1) Kendi tişört/sweatshirt koleksiyonunu bastırmak isteyen bağımsız tasarımcılar ve küçük markalar, 2) Etkinlik veya ekip için toplu ve hızlı baskı/nakış arayan üniversite toplulukları, 3) Kumaş kalitesini inceleyip teklif sayfasına geçmek isteyen masaüstü/mobil, klavye ve ekran okuyucu kullanıcıları.

R - RESPONSE / ÇIKTI

R - RESPONSE / ÇIKTI

1\) Marka ve sanat yönetimi özeti (JustPassionStudio — "Warm Tactile Print Atelier" yaklaşımı, 2× Epson DTG + 2× DTF + Özel Nakış atölye kimliği ve tasarım gerekçesi)

2\) design-dna.json ve docs/design-system.md (renk rolleri, kontrast notu, tipografi, 8px boşluk sistemi, 1200px grid, köşe yarıçapı, yasak klişeler listesi ve UI UX Pro Max karşılaştırma notu)

3\) css/tokens.css (yalnızca onaylı palet, font, boşluk ve radius değişkenleri)

4\) css/style.css (temel reset, tipografi ölçeği, odak göstergesi ve ortak yerleşim kuralları)

5\) js/script.js (temiz başlangıç iskeleti ve öğretici Türkçe açıklamalar)

6\) Altı bağımsız HTML iskeleti: index.html, hakkimizda.html, urunler.html, galeri.html, teklif.html ve iletisim.html (her birinde lang="tr", özgün title, meta description, tek h1, main ve ortak header/footer iskeleti)

7\) Değişiklik özeti (oluşturulan tüm dosyaların listesi ve kısa görevleri)

8\) Kabul kriterleri ve skill raporu (doğrulanan/doğrulanamayan maddeler + hangi skill'in hangi kararı etkilediği tek satırla)

SKILL KULLANIMI (Design DNA + Taste Skill + UI UX Pro Max)

Design DNA: JustPassionStudio'nun orijinal logosu (assets/images/logo.png), sıcak toprak/amber paleti (#FEF3E2, #FFF9F0, #E5D3BC, #2A1A0E, #D4621A, #B24E10, #F4AE52) ve Space Grotesk + Plus Jakarta Sans tipografisinden üç boyutlu bir tasarım DNA'sı çıkar (tokenlar, nitel üslup, görsel efektler ve yüzey kuralları). Sonucu design-dna.json olarak kaydet ve docs/design-system.md ile birebir tutarlı tut; sonraki bütün istemler bu dosyayı tek doğruluk kaynağı olarak okuyacak.



Taste Skill: "Warm Tactile Print Atelier" yönünü (2× Epson DTG, 2× DTF ve özel nakış odaklı yüksek zanaat tekstil atölyesi) bilinçli bir sanat yönetimi kararı olarak gerekçelendir. Sıradan baskı ve e-ticaret şablonu klişelerini — mor/mavi yapay zekâ gradientleri, aşırı yuvarlatılmış baloncuk kartlar, parlak indirim rozetleri, gereksiz stok ikonlar, sıkışık kart ızgaraları ve ağır kutu gölgeleri — kesin yasak listesine yaz; bunun yerine geniş boşlukları (whitespace), 1px ince çizgileri ve güçlü tipografi ritmini tasarım kuralı olarak sabitle.



UI UX Pro Max (danışman): Özel giyim, streetwear ve tekstil baskı stüdyosu ürün türü için önerilen stil, palet, font ve erişilebilirlik eşleşmelerini sorgula; JustPassionStudio'nun onaylı paletini ve fontlarını değiştirmeden yalnızca karşılaştırma ve WCAG 2.2 AA erişilebilirlik notu olarak docs/design-system.md'ye ekle.



ÖZEL KISITLAR

Henüz hero, ürün kartı, galeri ve teklif formu tasarlama.

Logoyu yeniden çizme, rengini veya oranını değiştirme.

Teklif formu için backend kurma; siteyi yayına alma.

\[ORTAK KISITLAR + SKILL KURALLARI: yukarıdaki ortak blok aynen buraya

eklenir]

KABUL KRITERLERI
- Altı bağımsız HTML dosyası var ve hepsi lang="tr".
- Navigasyon bağlantıları gerçek .html dosyalarına gidiyor.
- Bütün sayfalar aynı tokens.css ve style.css dosyalarını kullanıyor.
- 320px genişlikte yatay taşma yok.
- Terracotta / krem metin kontrastı en az 4,5:1.
- Tasarım kararları design-system.md içinde belgelenmiş.

ORTAK KISITLAR (her istemde geçerli)
- Önce docs/design-system.md, css/tokens.css ve ilgili HTML dosyalarını oku.
- Proje klasik çok sayfalı HTML sitesidir (MPA). SPA, React, Vue, Next.js

kullanma.
- Yalnızca bu istemin konusu olan bileşeni geliştir; diğer bölümlere dokunma.
- Renk, font, boşluk ve radius değerlerini yalnızca tokens.css

değişkenlerinden al.
- Semantik HTML kullan; klavye odağı her zaman görünür kalsın.
- Animasyonlarda prefers-reduced-motion tercihine uy.
- Var olmayan işletme bilgisini gerçekmiş gibi yazma; açık yer tutucu kullan.
- Sonda değiştirdiğin dosyaları ve doğruladığın / doğrulayamadığın kabul

kriterlerini ayrı listele.

SKILL KURALLARI (Claude'a yüklü skill'ler: Design DNA, Taste Skill, Frontend

Design, Scrollcraft, Modern Web Guidance, UI UX Pro Max)
- Bu istemde adı geçen skill'leri kullan; adı geçmeyenleri devreye sokma.
- Öncelik sırası: bu istemdeki kısıtlar > docs/design-system.md ve design

dna.json (Design DNA) > Taste Skill > Frontend Design / Scrollcraft

önerileri. UI UX Pro Max yalnızca danışmandır: önerdiği palet veya font marka

DNA'sının yerine geçmez.
- Bir web API'si veya CSS özelliği kullanmadan önce Modern Web Guidance ile

güncel en iyi uygulamayı ve tarayıcı desteğini kontrol et (yüklüyse).
- Skill React, Tailwind, GSAP, Lenis gibi bir kütüphane önerirse kullanma;

aynı etkiyi HTML5, CSS3 ve Vanilla JavaScript ile kur (CSS scroll-driven

animation, IntersectionObserver). Gerçekten gerekiyorsa önce gerekçesini yaz

ve onay iste.
- Skill doğrudan uygulamaya geçmek istese bile önce kısa uygulama planını

göster.
- Raporun sonunda hangi skill'in hangi kararı etkilediğini tek satırla yaz



Sonuç notu: Renkler, altı sayfanın iskeleti ve tasarım belgeleri kuruldu. Ana yazı tipi marka kimliğine tam oturmadığı için İstem 01-R1 ve 01-R2 ile değiştirildi. (Bu not 31.12.2026'da sonraki istemlerden çıkarılarak yazıldı.)

## İSTEM 01-R1 — Ana yazı fontu güncellemesi

Parça: Web sitesi / Front-end

Araç: Claude

Tarih: 12.12.2026

C - CONTEXT: JustPassionStudio projesinde İstem 01 tamamlandı; ancak mevcut ana yazı fontunu marka kimliğine daha uygun yeni bir Google Fonts ailesiyle değiştirmek istiyoruz.

O - OBJECTIVE: Sadece yazı fontunu \[Manrope] (Türkçe karakter destekli, latin-ext) olarak güncelle. 1) 6 HTML dosyasındaki Google Fonts <link> etiketini güncelle. 2) website/css/tokens.css içindeki font değişkenini değiştir. 3) website/design-dna.json ve docs/design-system.md dosyalarını yeni fontla tutarlı hale getir.

S - STYLE: Mevcut renk paletine, boşluklara, düzenlere ve diğer bileşenlere kesinlikle dokunma; yalnızca font ailesi ve gerekiyorsa harf aralığı (letter-spacing) ayarı yapılsın.

T - TONE: Açıklamaları kısa ve öğretici Türkçe ile yaz.

A - AUDIENCE: Masaüstü ve mobil ziyaretçiler.

R - RESPONSE: Güncellenen dosyaların listesi ve Türkçe karakter (ğ, ş, ı, İ, ö, ü, ç) kontrol raporu.
Sonuç notu: Bana vermiş olduğu sonuç istediğim gibi ama hala tam değil.

## İSTEM 01-R2 — Editoryal tipografi güncellemesi (Fraunces + Plus Jakarta Sans)
**Parça:** Web sitesi / Front-end
**Araç:** Claude Code
**Tarih:** 12.12.2026

C - CONTEXT / BAĞLAM
JustPassionStudio projesinin tasarım sistemini daha karakterli, sıcak ve zanaat odaklı bir editoryal atölye kimliğine taşımak istiyoruz. Başlıklar ve üst etiketlerde serif tipografi, gövde metninde ise temiz bir sans-serif kullanarak renk paletimizle (#FEF3E2, #2A1A0E, #D4621A, #B24E10) bütünlük sağlayacağız.

O - OBJECTIVE / AMAÇ
1) website/ klasöründeki 6 HTML dosyasının <head> bölümüne Google Fonts üzerinden Türkçe karakter (latin-ext) destekli "Fraunces" (normal ve GERÇEK italik ağırlıkları dahil: ital,opsz,wght@0,9..144,500..700;1,9..144,500..700) ve "Plus Jakarta Sans" (400, 500, 600, 700) fontlarını ekle.
2) website/css/tokens.css içindeki başlık fontu değişkenini (--font-display / --font-heading) 'Fraunces', Georgia, serif; gövde fontu değişkenini (--font-body) 'Plus Jakarta Sans', sans-serif olarak güncelle.
3) website/css/style.css içinde şu tipografi kurallarını uygula:
   - Tüm h1, h2, h3 başlıklar Fraunces fontu ve Espresso Ink (#2A1A0E) rengiyle gelsin; h1 için font-weight: 700, line-height: 1.08, letter-spacing: -0.025em olsun.
   - Başlık içindeki vurgulu kelimeler için (ör. "baskı ve nakış") .accent-italic veya h1 em sınıfını tanımla: font-family: var(--font-display), font-style: italic, font-weight: 600, color: var(--color-ember) (#D4621A).
   - Üst etiketlerde (eyebrow / kicker — ör. "BANDIRMA · TASARIM VE BASKI ATÖLYESİ") monospace fontu kaldır; Fraunces (var(--font-display)), uppercase, font-weight: 500, letter-spacing: 0.12em, color: #B24E10 yap ve soluna ince yatay bir çizgi (::before) ekle.
   - Gövde paragrafları Plus Jakarta Sans, Espresso Ink (#2A1A0E), font-weight: 400 ve ferah satır aralığı (line-height: 1.65) ile gelsin.
4) website/design-dna.json ve docs/design-system.md dosyalarını bu yeni tipografi kararlarıyla birebir senkronize et.

S - STYLE / GÖRSEL ÜSLUP
Warm Tactile Print Atelier (sıcak, butik baskı atölyesi). Saf siyah (#000000) kullanma, tüm koyu metinlerde Espresso Ink (#2A1A0E) kullan. Mevcut sayfa düzenine, boşluk sistemine ve diğer bileşenlere dokunma.

T - TONE / TON
Değişiklik özetini kısa ve öğretici Türkçe ile yaz.

A - AUDIENCE / HEDEF KİTLE
Masaüstü ve mobil ziyaretçiler.

R - RESPONSE / ÇIKTI
1) Güncellenen 6 HTML dosyası, website/css/tokens.css, website/css/style.css, website/design-dna.json ve docs/design-system.md
2) Türkçe karakter (ş, ö, ı, İ, ğ, ü, ç) ve gerçek italik yükleme kontrol raporu.

KABUL KRİTERLERİ
- Başlıklar Fraunces ile, "baskı ve nakış" vurgusu gerçek Fraunces italik ve #D4621A rengiyle görünüyor.
- Üst etiket monospace değil, büyük harfli Fraunces ile ve solunda ince çizgiyle görünüyor.
- Gövde metni Plus Jakarta Sans ve #2A1A0E renginde, Türkçe harflerde kayma yok.

Sonuç notu: gayet isteeediğim gibi verdi. bu şekilde devam edeceğim

## İSTEM 02 — Editoryal Header, Navigasyon ve Orijinal Logo Entegrasyonu
**Parça:** Web sitesi / Front-end
**Araç:** Claude Code
**Tarih:** 12.12.2026

C - CONTEXT / BAĞLAM
JustPassionStudio (Bandırma merkezli özel tişört/sweatshirt DTG, DTF ve nakış atölyesi) web sitesinin tasarım sistemi, renk token'ları (#FEF3E2 Warm Ivory, #FFF9F0 Surface, #E5D3BC Border, #2A1A0E Espresso Ink, #D4621A Burnt Ember, #B24E10 Deep Terracotta, #F4AE52 Warm Amber), 6 bağımsız HTML sayfası ve editoryal tipografisi (Fraunces + Plus Jakarta Sans) website/ klasöründe kuruldu. Şimdi tüm sayfalarda aynı mimari bütünlüğü ve zanaat hissini taşıyacak, erişilebilir ve yüksek kaliteli masaüstü üst menü (header & navbar) yapısını kurup orijinal logomuzu entegre edeceğiz.

O - OBJECTIVE / AMAÇ
1) Ortak Semantik Header: website/ klasöründeki 6 HTML sayfasının (index.html, hakkimizda.html, urunler.html, galeri.html, teklif.html, iletisim.html) tamamına tutarlı, semantik <header class="site-header"> ve <nav aria-label="Ana menü"> yapısını ekle. Header'ın hemen öncesine yalnızca klavye odağında (:focus) görünür olan "İçeriğe geç" (skip-to-content) bağlantısı koy.
2) 3 Bölgeli Mimari Yerleşim:
   - Sol (Marka Kilidi / Brand Lockup): index.html'e giden tek bir <a> içinde (aria-label="JustPassionStudio Ana Sayfa") solda yeni üretilen website/assets/images/justpassion-logo-header.webp görseli (alt="JustPassionStudio", sabit width/height ile CLS=0), hemen yanında ise ince bir tipografik marka metni: üstte Fraunces ile "JustPassionStudio", altında çok küçük ve zarif "BASKI & NAKIŞ ATÖLYESİ" alt etiketi yer alsın.
   - Orta (Navigasyon): 5 sayfa bağlantısı — Ana Sayfa (index.html), Hakkımızda (hakkimizda.html), Ürünler (urunler.html), Galeri (galeri.html), İletişim (iletisim.html).
   - Sağ (Birincil CTA): teklif.html sayfasına yönlendiren "Teklif Al" butonu.
3) Orijinal Logo İşleme Kuralı: website/assets/images/logo.png dosyasına kesinlikle dokunma ve üzerine yazma. Bu orijinal dosyadan kenarlarındaki gereksiz boş alanı kırpılmış, oranı korunmuş (esnetilmemiş) ve yeniden çizilmemiş bir kopyasını website/assets/images/justpassion-logo-header.webp olarak oluştur. Header içinde bu yeni dosyayı kullan; masaüstünde yüksekliği 44–48px (scroll durumunda 38–42px) olacak şekilde, koyu zemini sıcak zemin üzerinde bilinçli ve şık dursun diye border-radius: 6px ve ince çerçeveyle (1px solid rgba(42, 26, 14, 0.14)) yerleştir. Ayrıca orijinal logodan tarayıcı sekmesi için website/assets/images/favicon.png (512×512) dosyasını üretip 6 HTML sayfasının <head> bölümüne <link rel="icon"> olarak bağla.
4) Aktif Sayfa ve Mikro Etkileşimler:
   - Her HTML sayfasında kendi menü linki aria-current="page" ile işaretlensin; aktif link Deep Terracotta (#B24E10) renginde, altında 2px kalınlığında kalıcı zarif bir vurgu çizgisi taşısın.
   - Diğer linklerde hover durumunda soldan sağa yumuşakça açılan (transform: scaleX, 220ms ease-out) ince Burnt Ember (#D4621A) alt çizgi animasyonu olsun.
   - Header position: sticky; top: 0 olsun. website/js/script.js içine hafif bir scroll dinleyicisi (passive: true) ekle: sayfa 24px'ten fazla kaydırıldığında header'a .is-scrolled sınıfı eklensin; yükseklik 84px'ten 72px'e yumuşakça daralsın, alt çizgi netleşsin ve çok hafif sıcak bir gölge (rgba(42, 26, 14, 0.06)) belirsin.
5) Mobil Uyum Hazırlığı: Mobil hamburger menü ve açılır çekmece (drawer) İstem 03'te yapılacaktır. Ancak bu aşamada da 390px ve 320px genişlikte yatay taşma (horizontal overflow) kesinlikle oluşmamalı; CSS yapısı İstem 03'te mobil menü butonunun sorunsuz eklenmesine hazır ve temiz olmalıdır.

S - STYLE / GÖRSEL ÜSLUP
- Estetik Yön: Warm Tactile Print Atelier — butik, sıcak, mimari, zamansız.
- Renkler ve Token'lar: Yalnızca website/css/tokens.css değişkenlerini kullan; saf siyah (#000000) veya saf beyaz (#FFFFFF) kullanma. Header zemini Warm Ivory (#FEF3E2), alt sınır 1px solid Border (#E5D3BC).
- Tipografi: Menü linkleri Plus Jakarta Sans (500 ağırlık, 0.9375rem, Espresso Ink #2A1A0E); marka kilidindeki "JustPassionStudio" metni Fraunces (600 ağırlık, -0.02em harf aralığı, #2A1A0E). İstem 01-R2 ile kurulan Fraunces ve Plus Jakarta Sans kurallarına kesinlikle zarar verme.
- CTA Butonu ("Teklif Al"): Deep Terracotta (#B24E10) zemin üzerinde Warm Ivory (#FEF3E2) metin (kontrast ≥ 4,5:1), border-radius: 6–8px, ferah padding (10px 20px), hover durumunda Burnt Ember (#D4621A) veya koyu ton geçişi + 1px yukarı yükselme (translateY(-1px)), :active durumunda doğal basma hissi.
- Yasaklar: Glassmorphism (backdrop-filter blur), neon gölge, arama kutusu, sepet/hesap ikonu, ucuz e-ticaret rozeti veya kalabalık süslemeler kesinlikle yok.

T - TONE / TON
Marka dili kendinden emin, sıcak ve zanaat odaklı.Müşteriye daha da çok premium Değişiklik özetini ve kabul kriterleri kontrolünü açık, kısa ve öğretici Türkçeyle raporla.

A - AUDIENCE / HEDEF KİTLE
Kendi markası, üniversite topluluğu veya koleksiyonu için kaliteli tişört/sweatshirt baskı ve nakış hizmeti arayan, sitede güven veren ilk izlenimle hızla ürünler ve teklif sayfasına geçmek isteyen masaüstü, mobil ve klavye/ekran okuyucu kullanıcıları.

R - RESPONSE / ÇIKTI
1) Ortak header, skip-link ve favicon ile güncellenmiş 6 HTML dosyası (website/*.html)
2) Header, marka kilidi, link hover/aktif durumları, CTA ve .is-scrolled geçişleri eklenmiş website/css/style.css
3) Scroll dinleyicisi (.is-scrolled) eklenmiş website/js/script.js
4) Kenar boşlukları kırpılmış website/assets/images/justpassion-logo-header.webp ve website/assets/images/favicon.png
5) Yapılan değişikliklerin ve kabul kriterlerinin madde madde doğrulama raporu

SKILL KULLANIMI (Frontend Design + Design DNA)
- Frontend Design: header ve navbar'ı sıradan bir şablon gibi değil, 
editoryal ve rafine bir bileşen olarak tasarla; tipografi hiyerarşisi ve 
boşluklara özen göster.
- Design DNA: yalnızca design-dna.json ve tokens.css'teki renk, font ve 
boşluk değerlerini kullan; yeni renk uydurma.
ÖZEL KISITLAR- Mobil menüyü bu istemde yapma (Istem 03).- href="#" kullanma; bütün hedefler gerçek .html dosyaları.
- Logoyu yeniden çizme, filtreyle renklendirme veya gerdirme.
[ORTAK KISITLAR + SKILL KURALLARI: yukarıdaki ortak blok aynen buraya 
eklenir]
KABUL KRITERLERI
- Altı sayfada header aynı sırada ve aynı görünümde.
- Logo her sayfadan index.html'e gidiyor; alt="MOLO".
- Her sayfada yalnızca bir bağlantıda aria-current="page" var.
- Rezervasyon CTA'sı rezervasyon.html'e gidiyor.
- Sticky header içerik başlıklarını örtmüyor (scroll-padding-top tanımlı).
- 1024px ve üzerinde linkler tek satırda, yatay taşma yok
Sonuç notu: istediğim şekilde bana verdi 3. den yola devam ediyoruz

Not (31.12.2026): Kabul kriterlerindeki "MOLO" ve rezervasyon.html, ders örneğinden kalmıştı. Sitede logonun açıklaması "JustPassionStudio", düğmenin hedefi teklif.html'dir.

## İSTEM 03 — Mobil Menü (Tam Genişlik Panel) ve Responsive Navigasyon
**Parça:** Web sitesi / Front-end
**Araç:** Claude Code
**Tarih:** 12.12.2026

C - CONTEXT / BAĞLAM
JustPassionStudio (Bandırma merkezli özel tişört/sweatshirt DTG, DTF ve nakış atölyesi) web sitesinde tasarım sistemi, 6 bağımsız HTML sayfası (index.html, hakkimizda.html, urunler.html, galeri.html, teklif.html, iletisim.html), Fraunces + Plus Jakarta Sans editoryal tipografi ve İstem 02 ile masaüstü sticky header + justpassion-logo-header.webp logo entegrasyonu tamamlandı. Şimdi mobil ve tablet ekranlar için (320px, 390px ve 768px genişliklerde) tam erişilebilir, tek elle rahat kullanılabilen, sade ve marka estetiğiyle %100 uyumlu mobil navigasyon (hamburger düğme + tam genişlik açılır panel) sistemini kuracağız.

O - OBJECTIVE / AMAÇ
1) Responsive Kırılım (Breakpoint) ve Masaüstü Koruma:
   - Masaüstü görünümüne (≥ 960px) kesinlikle zarar verme; masaüstünde hamburger düğme ve mobil menü paneli tamamen gizli kalsın.
   - Mobil ve tablet kırılımında (< 960px) orta masaüstü menü linkleri ve sağdaki masaüstü CTA gizlensin; header'ın sağ tarafında en az 44×44px dokunma alanına (touch target) sahip bir menü düğmesi (<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav-panel">) görünsün.
   - Düğme İçeriği: Düğmenin içinde aria-hidden="true" nitelikli ≡ ikonu (ör. <span class="nav-toggle-icon" aria-hidden="true">≡</span>) ve yanında görünür veya ekran okuyuculara açık (.sr-only) "Menü" metni bulunsun.
   - 390px ve 320px gibi dar ekranlarda sol taraftaki marka kilidi (logo + metin) taşma yapmadan dengeli şekilde küçülsün; yatay taşma (horizontal overflow) kesinlikle oluşmasın.

2) 6 HTML Sayfasında Ortak Semantik Tam Genişlik Mobil Menü Paneli:
   - website/ klasöründeki 6 HTML sayfasının tamamına tutarlı bir karartma katmanı (<div class="mobile-nav-backdrop" hidden>) ve tam genişlikte açılan semantik mobil menü paneli (<div id="mobile-nav-panel" class="mobile-nav-panel" role="dialog" aria-modal="true" aria-label="Mobil navigasyon menüsü" hidden>) ekle.
   - Panel Üst Bölümü: Sol tarafta küçük justpassion-logo-header.webp + Fraunces ile "JustPassionStudio", sağ tarafta en az 44×44px dokunma alanına sahip kapatma (×) düğmesi (aria-label="Menüyü kapat").
   - Panel Navigasyon Listesi: 5 ana sayfa bağlantısı — Ana Sayfa (index.html), Hakkımızda (hakkimizda.html), Ürünler (urunler.html), Galeri (galeri.html), İletişim (iletisim.html). Her bağlantı en az 48px yüksekliğinde ferah dokunma alanına sahip olsun; her sayfada yalnızca bulunulan sayfa aria-current="page" ile işaretlensin ve Deep Terracotta (#B24E10) renginde + sol tarafında ince 3px dikey vurgu çizgisiyle ayrışsın.
   - Panel Alt Bölümü: Listenin sonunda tam genişlikte (width: 100%), min-height: 48px boyutunda "Teklif Al" birincil CTA butonu (teklif.html) ve hemen altında sade bir atölye dipnotu ("Bandırma · DTG, DTF & Özel Nakış Atölyesi").

3) Eksiksiz ve Hata Vermeyen JavaScript Mantığı (website/js/script.js):
   - Mevcut sticky header (.is-scrolled) kodunu koruyarak mobil menü kontrolünü modüler ve temiz Vanilla JS ile ekle (harici kütüphane yok).
   - Açma/Kapama ve ARIA Senkronizasyonu: Panel açıldığında hidden özelliği kaldırılsın, .is-open sınıfı eklensin ve düğmede aria-expanded="true" olsun; kapandığında hepsi başlangıç durumuna dönsün.
   - Arka Plan Kaydırma Kilidi (Body Scroll Lock): Panel açıkken arka plandaki sayfanın kayması engellensin (body.nav-open { overflow: hidden; }), kapandığında kilit kalksın.
   - 4 Güvenli Kapatma Yolu: (a) Kapatma (×) düğmesine tıklama, (b) dışarıdaki karartma alanına (backdrop) tıklama, (c) klavyeden Escape (ESC) tuşuna basma, (d) panel içindeki bir bağlantıya tıklama.
   - Klavye Odak Tuzağı (Focus Trap) ve Odak İadesi: Panel açıldığında odak panel içindeki ilk etkileşimli öğeye taşınsın; panel açıkken Tab ve Shift + Tab yalnızca panel içinde dönsün, arka sayfaya kaçmasın. Panel kapandığında odak otomatik olarak menü düğmesine geri dönsün.
   - Pencere Genişletme Güvenliği: window.matchMedia('(min-width: 960px)') dinleyicisi ile panel açıkken ekran masaüstü boyutuna büyütülürse panel otomatik kapansın ve body kaydırma kilidi kalksın.

4) Sade Geçiş ve Hareket Hassasiyeti:
   - Açık menü paneli en fazla 200ms süren (180ms–200ms ease-out) sade bir transform/opacity geçişiyle açılsın.
   - @media (prefers-reduced-motion: reduce) aktif olduğunda hiçbir geçiş/animasyon olmasın (transition: none), panel anında açılıp kapansın.

S - STYLE / GÖRSEL ÜSLUP
- Estetik Yön: Warm Tactile Print Atelier — butik, sıcak kağıt-mürekkep estetiği.
- Panel Yerleşimi ve Zemin: Açık menü Warm Ivory (#FEF3E2) krem zeminde tam genişlik (width: 100%) panel; alt kenarda 1px solid Border (#E5D3BC). Karartma katmanı (backdrop) yarı saydam sıcak espresso tonunda: rgba(42, 26, 14, 0.45) — backdrop-filter / glassmorphism kesinlikle kullanma.
- Düğme ve Öğeler: Menü düğmesinde ≡ ikonu (aria-hidden="true") ve görünür veya .sr-only "Menü" metni; her bağlantı en az 48px yüksekliğinde; "Teklif Al" CTA'sı listenin sonunda tam genişlik (width: 100%).
- Renkler ve Token'lar: Yalnızca website/css/tokens.css değişkenlerini kullan; saf siyah (#000000) veya saf beyaz (#FFFFFF) kullanma.
- Tipografi: Panel içindeki sayfa linkleri Fraunces (500 ağırlık, 1.25rem–1.375rem, Espresso Ink #2A1A0E), aktif sayfa linki Deep Terracotta (#B24E10) ve 600 ağırlık; "Menü" metni, CTA ve alt dipnot Plus Jakarta Sans.
- CTA Butonu ("Teklif Al"): Deep Terracotta (#B24E10) zemin üzerinde Warm Ivory (#FEF3E2) metin (kontrast ≥ 4,5:1), border-radius: 8px, tam genişlik.
- Geçiş: En fazla 200ms sade geçiş; prefers-reduced-motion: reduce altında geçiş yok.
- Odak Halkası: Tüm düğme ve linklerde net, yüksek kontrastlı :focus-visible halkası.

T - TONE / TON
Marka dili sıcak, mimari, güven veren ve zanaat odaklı. Değişiklik özetini, dosya listesini ve kabul kriterleri doğrulamasını açık, kısa ve öğretici Türkçeyle yaz.

A - AUDIENCE / HEDEF KİTLE
Akıllı telefonundan (tek elle) veya tabletinden JustPassionStudio'ya giren, ürünler/galeri/teklif sayfalarına zahmetsizce ulaşmak isteyen ziyaretçiler ile klavye ve ekran okuyucu kullanan erişilebilirlik kullanıcıları.

R - RESPONSE / ÇIKTI
1) ≡ ikonu (aria-hidden) + "Menü" metinli düğme, backdrop ve tam genişlik mobil menü paneli eklenmiş 6 HTML dosyası (website/*.html)
2) Responsive header kırılımları, krem zeminde tam genişlik panel, ≥48px linkler, tam genişlik "Teklif Al" CTA, ≤200ms geçiş ve prefers-reduced-motion: reduce kuralları eklenmiş website/css/style.css
3) Mobil menü aç/kapa, ESC, backdrop, focus trap, odak iadesi, body scroll lock ve matchMedia kontrolü eklenmiş website/js/script.js
4) 320px, 390px, 768px ve 1280px kırılımları ile kabul kriterlerinin madde madde doğrulama raporu

SKILL KULLANIMI (Design DNA + Taste Skill + Frontend Design + Modern Web Guidance + UI UX Pro Max)
- Design DNA: website/design-dna.json ve website/css/tokens.css içindeki renk, font, boşluk ve köşe kurallarına %100 uy.
- Taste Skill: Tam genişlik mobil menü panelini ferah, nefes alan ve butik atölye kalitesinde tasarla; görsel kalabalık veya ucuz efekt kullanma.
- Frontend Design: GPU dostu ≤200ms sade transform/opacity geçişi ve prefers-reduced-motion uyumu sağla.
- Modern Web Guidance: Sıfır harici bağımlılık, temiz Vanilla JS, semantik HTML5 ve matchMedia tabanlı güvenli durum yönetimi kullan.
- UI UX Pro Max: ≥44×44px düğme ve ≥48px link dokunma hedefleri, aria-hidden="true" ikon + "Menü" metni, role="dialog", aria-modal="true", aria-expanded, aria-current="page", focus trap, odak iadesi ve ≥4,5:1 kontrast standartlarını eksiksiz karşıla.

ÖZEL KISITLAR
- Masaüstü header görünümünü (≥ 960px), sticky .is-scrolled davranışını ve İstem 01-R2 ile kurulan Fraunces + Plus Jakarta Sans tipografisini kesinlikle bozma.
- Hero bölümüne, ana sayfa içeriklerine, kartlara veya footer'a dokunma.
- Harici CSS/JS kütüphanesi (Bootstrap, jQuery vb.) ekleme.
- Orijinal website/assets/images/logo.png ve justpassion-logo-header.webp dosyalarına dokunma.

KABUL KRİTERLERİ
- 320px, 390px ve 768px genişliklerde yatay taşma (horizontal overflow) kesinlikle yok.
- 1280px masaüstü görünümünde menü düğmesi gizli ve İstem 02 header düzeni birebir korunuyor.
- Açık menü Warm Ivory (#FEF3E2) krem zeminde tam genişlik (100%) panel olarak açılıyor.
- Menü düğmesinde aria-hidden="true" nitelikli ≡ ikonu ve görünür veya .sr-only "Menü" metni bulunuyor; dokunma alanı en az 44×44px.
- Her menü bağlantısı en az 48px yüksekliğinde; "Teklif Al" CTA'sı listenin sonunda tam genişlikte.
- 6 HTML sayfasının tamamında mobil menü sorunsuz açılıyor, her sayfada doğru link aria-current="page" ile vurgulu ve tüm bağlantılar çalışıyor.
- Kapatma (×) düğmesi, karartma alanı (backdrop) ve Escape (ESC) tuşu paneli kapatıyor; kapandığında klavye odağı menü düğmesine geri dönüyor.
- Panel açıkken arka plandaki sayfa kaymıyor, Tab / Shift+Tab odağı panel içinde kalıyor (focus trap) ve ekran masaüstüne büyütülünce panel otomatik kapanıyor.
- Geçiş süresi en fazla 200ms; prefers-reduced-motion: reduce altında geçiş tamamen kapalı ve konsolda sıfır JS hatası var.

Sonuç notu: gayet yeterli beğendim verdiği çıktıyı ama daha iyi olabilirdi tokenım yok

## İSTEM 04 — Ana Sayfa Tam Ekran Hero (H01 Masaüstü, H02 Mobil & V01 Video)
**Parça:** Web sitesi / Front-end (`website/index.html`, `website/css/style.css`, `website/js/script.js`)
**Araç:** Claude Code
**Tarih:** 13.12.2026

C - CONTEXT / BAĞLAM
JustPassionStudio (Bandırma merkezli butik DTG, DTF ve özel nakış atölyesi) web sitesinin tasarım sistemi (`tokens.css`, `design-dna.json`), Fraunces + Plus Jakarta Sans editoryal tipografisi, 6 sayfa iskeleti, sticky header + logo yapısı (İstem 02) ve tam genişlik krem mobil menü paneli (İstem 03) tamamlandı.

Ana sayfa vitrini için metin okunabilirliğine göre kurgulanmış medya seti hazırlandı:
- H01 (`website/assets/images/hero-desktop.*`): 16:9 yatay masaüstü karesi — sağ yarıda sıcak atölye ışığında DTF baskılı koyu espresso sweatshirt, transfer filmi ve renk kartelaları; sol yarıda başlık için sakin, koyu espresso negatif alan.
- H02 (`website/assets/images/hero-mobile.*`): 9:16 dikey mobil karesi — üst ve orta bölümde baskılı ürün detayı; alt bölümde mobil metin ve butonlar için koyu espresso gölge alanı.
- V01 (`website/assets/video/hero-atelier.mp4`): H01 ile aynı ışık ve tonda sessiz, döngülü sinematik atölye videosu (mevcutsa masaüstünde kademeli iyileştirme olarak devreye girer).

Şimdi ilk 3 saniyede atölyenin zanaat seviyesini hissettiren, hem masaüstünde hem mobilde ilk ekrana (above the fold) temiz oturan tam ekran (full-bleed) Hero bölümünü kuracağız.

O - OBJECTIVE / AMAÇ
1) Medya Hazırlığı ve Katmanlı Sahne Mimarisi (`<picture>` + `<video>`):
   - `website/assets/images/` içindeki `hero-desktop.*` ve `hero-mobile.*` dosyalarını kontrol et; `.webp` değilse kaliteyi koruyarak `hero-desktop.webp` ve `hero-mobile.webp` olarak optimize et (dönüştürme aracı yoksa mevcut uzantıları kırık link bırakmadan kullan).
   - `website/index.html` içindeki `<main>` başlangıcına semantik `<section class="hero" aria-labelledby="hero-heading">` bölümünü yerleştir.
   - Tam ekran medya katmanı (`.hero-media`) içinde `<picture>` ile kırılıma göre görsel yükle:
     * `<source media="(max-width: 767px)" srcset="assets/images/hero-mobile.webp">`
     * `<img src="assets/images/hero-desktop.webp" alt="JustPassionStudio atölye tezgâhında koyu espresso pamuk sweatshirt üzerinde DTF baskı, transfer filmi ve renk kartelaları" width="1920" height="1080" loading="eager" fetchpriority="high" decoding="async">`
     * Masaüstünde `object-fit: cover; object-position: right center;` ile sağdaki baskı odağını koru; mobilde `object-position: center top;` ile üstteki ürünü net tut.
   - Video katmanı (V01): `<picture>` üzerine yalnızca geniş ekranlarda (≥ 768px) ve hareket hassasiyeti kapalıyken görünür olacak `<video class="hero-video" autoplay muted loop playsinline preload="metadata" poster="assets/images/hero-desktop.webp" aria-hidden="true">` ve `<source src="assets/video/hero-atelier.mp4" type="video/mp4">` ekle.
   - Güvenli video kontrolü (`website/js/script.js`): Mevcut sticky header ve mobil menü mantığına dokunmadan küçük, izole bir başlatıcı ekle. `hero-atelier.mp4` henüz klasörde yoksa, yükleme hatası verirse (`error`) veya `prefers-reduced-motion: reduce` aktifse video katmanını gizle ve durdur; ziyaretçi hiçbir kırık görsel veya konsol hatası görmeden doğrudan H01/H02 fotoğrafıyla karşılaşsın. Mobilde (< 768px) video oynatılmasın.

2) Sıcak Espresso Okunabilirlik Perdesi (`.hero-scrim`):
   - Saf siyah (`#000000`) ve `backdrop-filter` / glassmorphism kesinlikle kullanma.
   - Masaüstü (≥ 768px): Soldan sağa sıcak espresso degrade uygula (`linear-gradient(90deg, rgba(42, 26, 14, 0.88) 0%, rgba(42, 26, 14, 0.60) 38%, rgba(42, 26, 14, 0.14) 66%, rgba(42, 26, 14, 0) 100%)`). Sağdaki baskı canlı kalsın, sol taraftaki metin yüksek kontrastla okunsun.
   - Mobil (< 768px): Alttan yukarı sıcak espresso degrade uygula (`linear-gradient(0deg, rgba(42, 26, 14, 0.94) 0%, rgba(42, 26, 14, 0.72) 44%, rgba(42, 26, 14, 0.14) 72%, rgba(42, 26, 14, 0) 100%)`). Üstteki ürün net görünsün, alttaki metin ve butonlar temiz okunsun.

3) Yerleşim, Tipografi ve İçerik Hiyerarşisi (`.hero-content`):
   - Yükseklik dengesi: Masaüstünde `min-height: clamp(580px, calc(100svh - 72px), 840px)`, mobilde `min-height: calc(100svh - 64px)`. 1280×800 ve 1440×900 ekranlarda header ile birlikte başlık, açıklama, butonlar, güven şeridi ve sağdaki ürün ilk ekrana tam otursun.
   - Hizalama: Masaüstünde içerik bloğu (`max-width: 540px`) sol yarıda dikey ortalansın ve sağdaki baskının üstüne taşmasın. Mobilde içerik bloğu alt kısma hizalansın (`justify-content: flex-end`); üstteki ürünün rahat nefes alması için dengeli üst boşluk bırakılsın.
   - İçerik sırası (gerçekçi, abartısız atölye dili):
     * Üst etiket (Eyebrow): `BANDIRMA · DTG, DTF & ÖZEL NAKIŞ ATÖLYESİ` — Plus Jakarta Sans, küçük, harf aralıklı, Warm Amber (`#F4AE52`).
     * Ana başlık (`<h1 id="hero-heading">`): Sayfanın tek `<h1>` etiketi. Fraunces ile vurucu, kısa bir editoryal cümle; tek bir vurgu kelimesi gerçek italik (`<em>`) ve Warm Amber (`#F4AE52`) renginde:
       `Tasarımını kumaşa <em>zanaat</em> kalitesiyle işliyoruz.`
     * Alt açıklama (Lead): `max-width: 46ch`, 2–3 satır, Warm Ivory (`rgba(254, 243, 226, 0.90)`):
       `Ağır gramajlı pamuk tişört ve sweatshirtlerde, tek adetten toplu ekip siparişlerine kadar atölyemizde DTG, DTF ve özel nakış üretimi yapıyoruz.`
     * İkili aksiyon (CTA) grubu:
       - Birincil buton: `Teklif Al` (`teklif.html`) — Deep Terracotta (`#B24E10`) zemin, Warm Ivory (`#FEF3E2`) metin, en az 48px yükseklik, `border-radius: 8px`, hover'da Burnt Ember (`#D4621A`) geçişi ve belirgin `:focus-visible` halkası.
       - İkincil buton: `Ürünleri İncele` (`urunler.html`) — şeffaf zemin, `1px solid rgba(254, 243, 226, 0.55)` kenarlık, Warm Ivory (`#FEF3E2`) metin, en az 48px yükseklik, `border-radius: 8px`, hover'da `rgba(254, 243, 226, 0.12)` ince dolgu.
       - Dar mobil ekranlarda (≤ 480px) butonlar taşmadan düzenli sıralansın.
     * Atölye bilgi şeridi: CTA'ların altında ince `1px solid rgba(254, 243, 226, 0.22)` üst çizgiyle ayrılan 3 kısa, somut bilgi (uydurma sayaç yok):
       - `Esnek Adet` · Tekli ve toplu üretim
       - `3 Baskı Tekniği` · DTG, DTF ve özel nakış
       - `Hızlı Teslimat` · Bandırma atölye & Türkiye kargo

4) Ölçülü Giriş Ritmi ve Hareket Hassasiyeti:
   - Yalnızca CSS ile çok sade bir ilk yükleme girişi (opacity 0 → 1, 10px dikey yükselme, ≤ 320ms `ease-out`) ekle.
   - `@media (prefers-reduced-motion: reduce)` altında tüm geçiş/animasyonları kapat (`animation: none; transition: none;`) ve V01 videosunu gizle.

S - STYLE / GÖRSEL ÜSLUP
- Estetik yön: Warm Tactile Print Atelier — sinematik tam ekran atölye vitrini; dergi kapağı ölçüsünde tipografi, sıfır SaaS kalabalığı.
- Renk sistemi: Yalnızca `website/css/tokens.css` paleti (`#2A1A0E` Espresso Ink, `#FEF3E2` Warm Ivory, `#D4621A` Burnt Ember, `#B24E10` Deep Terracotta, `#F4AE52` Warm Amber, `#E5D3BC` Border). Saf siyah, saf beyaz, neon gölge veya bulanık cam efekti kullanma.
- Tipografi: `<h1>` için Fraunces (`clamp(2.25rem, 4.4vw, 3.8rem)`, `line-height: 1.07`, sıkı letter-spacing), gövde ve arayüz öğeleri için Plus Jakarta Sans.
- Kontrast: Koyu espresso perde üzerindeki tüm metin ve butonlarda WCAG AA (≥ 4,5:1) kontrastını koru.

T - TONE / TON
Kendinden emin, sade, zanaat odaklı ve akıcı Türkçe. Uygulama sonunda değiştirilen dosyaları ve kabul kriterlerinin kontrol sonuçlarını kısa, net bir rapor olarak özetle.

A - AUDIENCE / HEDEF KİTLE
Tek adet özel baskı yaptırmak isteyen bireysel müşteriler, üniversite toplulukları, tasarım markaları ve kurumsal ekip kıyafeti arayan işletmeler.

R - RESPONSE / ÇIKTI
1) Tam ekran Hero bölümü (`<picture>` H01/H02, `<video>` V01, sıcak espresso scrim ve sol/alt editoryal içerik) eklenmiş `website/index.html`
2) Hero katman düzeni, masaüstü/mobil degrade yönleri, akışkan tipografi, ikili CTA, bilgi şeridi ve responsive kırılımlar eklenmiş `website/css/style.css`
3) V01 video hata/yokluk ve `prefers-reduced-motion` kontrolü eklenmiş `website/js/script.js`
4) 320px, 390px, 768px ve 1280px genişlikler için madde madde kabul kriteri doğrulama raporu

SKILL KULLANIMI (Design DNA + Taste Skill + Frontend Design + Modern Web Guidance + UI UX Pro Max)
- Design DNA: `website/design-dna.json` ve `website/css/tokens.css` kurallarına eksiksiz uy.
- Taste Skill: Fotoğrafın kendi ışığına ve kompozisyonuna saygı duy; sağdaki (mobilde üstteki) baskı detayını rozet, kart veya gereksiz öğelerle kapatma.
- Frontend Design: `<picture>` art direction, `fetchpriority="high"` LCP önceliği ve kademeli video iyileştirmesi (progressive enhancement) uygula.
- Modern Web Guidance: Sıfır harici bağımlılık, temiz semantik HTML5, tek `<h1>` ve sıfır konsol hatası sağla.
- UI UX Pro Max: ≥ 48px dokunma hedefleri, ≥ 4,5:1 kontrast, belirgin `:focus-visible` halkaları ve `prefers-reduced-motion` uyumu sağla.

ÖZEL KISITLAR
- İstem 02 (masaüstü sticky header, logo) ve İstem 03 (mobil menü paneli ve `script.js` menü mantığı) kodlarına kesinlikle zarar verme.
- Diğer 5 HTML sayfasına (`hakkimizda.html`, `urunler.html`, `galeri.html`, `teklif.html`, `iletisim.html`) dokunma.
- Hero dışındaki ana sayfa bölümlerini (ürünler, askı galerisi, hakkımızda, footer vb.) bu istemde oluşturma; yalnızca Hero bölümünü tamamla.
- `website/css/tokens.css` içindeki mevcut değişkenleri değiştirme.

KABUL KRİTERLERİ
- `website/index.html` içinde tek bir `<h1>` var ve Fraunces + italik vurgu doğru yükleniyor.
- Masaüstünde (1280px+) H01 (16:9) görseli tam ekran oturuyor; metinler sol koyu alanda, DTF baskılı sweatshirt sağda açık ve engelsiz görünüyor.
- Mobilde (320px, 390px) H02 (9:16) görseli yükleniyor; baskılı ürün üstte, başlık ve butonlar altta koyu gölgede temiz okunuyor ve yatay taşma kesinlikle yok.
- `hero-atelier.mp4` (V01) mevcutsa masaüstünde sessiz ve döngülü oynuyor; mevcut değilse veya `prefers-reduced-motion: reduce` açıksa sıfır konsol hatasıyla H01/H02 gösteriliyor.
- `Teklif Al` (`teklif.html`) ve `Ürünleri İncele` (`urunler.html`) bağlantıları doğru çalışıyor ve en az 48px dokunma yüksekliğine sahip.
- İstem 02 sticky header ve İstem 03 mobil menü paneli sıfır regresyonla çalışmaya devam ediyor.

**Sonuç notu:** [Claude çalıştırdıktan sonra tam olarak istedigimi verdi ayrıca sadece her okısmında iyileştirmelere gerek duyabilirim 05ten sonra bakacağım]

## İSTEM 05 — İnteraktif Kıyafet Askısı Galerisi (ClothingRailHero Uyarlaması)
**Parça:** Web sitesi / Front-end (`website/index.html`, `website/css/style.css`, `website/js/rail-gallery.js`)
**Araç:** Claude Code
**Tarih:** 14.12.2026

C - CONTEXT / BAĞLAM
JustPassionStudio (Bandırma merkezli butik DTG, DTF ve özel nakış atölyesi) web sitesinin tasarım sistemi (`tokens.css`, `design-dna.json`), sticky header (İstem 02), mobil menü (İstem 03) ve tam ekran sinematik Hero bölümü (İstem 04) tamamlandı.

Şimdi ana sayfada (`website/index.html`) Hero bölümünün hemen altına, `docs/ref-clothing-rail.tsx` dosyasındaki 21st.dev `ClothingRailHero` bileşenini referans alarak atölyenin 6 temel kalıbını sergileyen interaktif kıyafet askısı galerisini ekleyeceğiz.

12 adet şeffaf arka planlı (cut-out) ön ve arka ürün görseli `website/assets/images/rail/` klasöründe hazır:
- `polo-yaka-on.png` / `polo-yaka-arka.png`
- `regular-tisort-on.png` / `regular-tisort-arka.png`
- `oversize-tisort-on.png` / `oversize-tisort-arka.png`
- `sweatshirt-on.png` / `sweatshirt-arka.png`
- `hoodie-on.png` / `hoodie-arka.png`
- `fermuarli-hoodie-on.png` / `fermuarli-hoodie-arka.png`

O - OBJECTIVE / AMAÇ
1) Saf HTML5 + CSS + Vanilla JS Tercümesi (`docs/ref-clothing-rail.tsx` → Yerel Mimari):
   - React, TypeScript, Tailwind CSS, shadcn veya herhangi bir npm paketi / harici CDN KESİNLİKLE KURMA.
   - Referans bileşendeki tüm görsel ve fizik deneyimini saf HTML5, `website/css/style.css` ve yeni bir izole modül olan `website/js/rail-gallery.js` ile sıfırdan yaz (`website/index.html` içinde `<script src="js/rail-gallery.js" defer></script>` olarak çağır).
   - Görseller `.png` formatındaysa şeffaflığını koruyarak `.webp` sürümüne optimize edebilirsin (araç yoksa doğrudan `.png` dosyalarını kullan; kırık link bırakma).

2) Fizik Motoru, Askı ve Etkileşim Kuralları:
   - Yatay metal askı rayı ve tüm ürünlerde ortak ahşap askı (`hanger="wood"`) çizimini koru; `sideImage` kullanma (askıda dinlenirken ön fotoğraf otomatik yan açıda dursun).
   - Masaüstünde fareyle askı boyunca gezerken yay fiziğiyle (spring physics) kıyafetlerin sallanması, yan görünümden öne dönmesi ve sürüklenince yanındaki askıları fiziksel olarak itmesi çalışsın.
   - Mobilde / dar ekranlarda otomatik olarak kaydırılabilir carousel moduna ve alt nokta (indicator) butonlarına geçsin; yatay taşma olmasın.
   - Bir kıyafete tıklandığında erişilebilir detay penceresi (modal) açılsın:
     * Ürün sürüklenerek veya **Ön / Arka** butonlarıyla 3D dönsün (`image` ↔ `backImage` sorunsuz geçiş yapsın).
     * ESC tuşu, kapatma butonu (**Kapat**) ve arka plan tıklamasıyla kapansın; focus trap ve kapanınca odağın eski askıya dönmesi sağlansın.
     * Modal etiketleri tamamen Türkçe olsun: `Ön`, `Arka`, `Kapat`, `Göster`.
   - `@media (prefers-reduced-motion: reduce)` aktifken tüm sallanma, yay ve 3D geçiş animasyonları kapansın.

3) Marka Dili, Sade İçerik ve 6 Ürünlük Veri Seti:
   - `demo.tsx` içindeki harici `cdn.21st.dev` görsellerini ve yabancı marka adlarını KESİNLİKLE KULLANMA.
   - GSM, ağır kumaş gibi kafa karıştırıcı teknik terimler ve "üniversiteliler için" gibi kısıtlayıcı ifadeler kullanma. Doğal pamuk, çevre dostu yaklaşım ve özgür kişiselleştirme vurgusunu öne çıkar.
   - Bölüm başlığı:
     * Eyebrow: `DOĞAL PAMUK · XS – 3XL`
     * Heading (`<h2>`): `Kalıbını seç, tasarımını özgürce uygula.`
     * Alt açıklama / varsayılan caption: `Tüm kalıplarımızda XS'den 3XL'a kadar beden seçenekleriyle DTG, DTF ve özel nakış uygulaması yapıyoruz.`
     * CTA butonu: `Teklif Al` (`teklif.html`)
   - Askıdaki 6 ürün (soldan sağa):
     1. **Polo Yaka Tişört** | Etiket: `%95 Pamuk` | Açıklama: `Nefes alan dokusu ve formunu uzun süre koruyan yapısıyla günlük ve düzenli kullanıma uygun zamansız kalıp.` | Detaylar: `%95 Pamuk · %5 Polyester`, `XS – 3XL`, `DTG · DTF · Özel Nakış` | Görseller: `polo-yaka-on`, `polo-yaka-arka`
     2. **Regular Fit Tişört** | Etiket: `%100 Pamuk` | Açıklama: `Ne dar ne bol; her vücut tipine dengeli oturan, doğal ve yumuşak dokulu temel tişört kalıbı.` | Detaylar: `%100 Pamuk`, `XS – 3XL`, `DTG · DTF · Özel Nakış` | Görseller: `regular-tisort-on`, `regular-tisort-arka`
     3. **Oversize Tişört** | Etiket: `%100 Pamuk` | Açıklama: `Düşük omuzlu, ferah ve modern kesimiyle tasarımını özgürce öne çıkaran doğal pamuk kalıp.` | Detaylar: `%100 Pamuk`, `XS – 3XL`, `DTG · DTF · Özel Nakış` | Görseller: `oversize-tisort-on`, `oversize-tisort-arka`
     4. **Sweatshirt** | Etiket: `%100 Pamuk` | Açıklama: `Bisiklet yakalı, dört mevsim kullanıma uygun, cilde dost ve uzun ömürlü pamuk sweatshirt.` | Detaylar: `%100 Pamuk`, `XS – 3XL`, `DTG · DTF · Özel Nakış` | Görseller: `sweatshirt-on`, `sweatshirt-arka`
     5. **Hoodie** | Etiket: `%100 Pamuk` | Açıklama: `Kanguru cepli ve kapüşonlu, doğal pamuktan üretilmiş konforlu ve zamansız kesim.` | Detaylar: `%100 Pamuk`, `XS – 3XL`, `DTG · DTF · Özel Nakış` | Görseller: `hoodie-on`, `hoodie-arka`
     6. **Fermuarlı Hoodie** | Etiket: `%100 Pamuk` | Açıklama: `Katmanlı giyime uygun, pratik ön fermuarlı ve tamamen doğal pamuktan üretilen kapüşonlu kalıp.` | Detaylar: `%100 Pamuk`, `XS – 3XL`, `DTG · DTF · Özel Nakış` | Görseller: `fermuarli-hoodie-on`, `fermuarli-hoodie-arka`
   - Modal içinde detay etiketlerinin altına tek satırlık sade bir not ekle: `Temel renk seçenekleriyle (doğal beyaz, krem, taş, espresso, antrasit, siyah) üretilebilir.`

S - STYLE / GÖRSEL ÜSLUP
- Zemin ve renkler: `website/css/tokens.css` paletine sadık kal (Warm Ivory `#FEF3E2` zemin, Espresso Ink `#2A1A0E` metin, Deep Terracotta `#B24E10` / Burnt Ember `#D4621A` CTA butonu, `#E5D3BC` ince kenarlıklar).
- Tipografi: Bölüm ve modal başlıklarında Fraunces, gövde/etiket/butonlarda Plus Jakarta Sans.
- Saf siyah (`#000000`), saf beyaz (`#FFFFFF`) ve `backdrop-filter` / glassmorphism kullanma (modal perdesinde sıcak yarı saydam krem `rgba(254, 243, 226, 0.94)` kullan).

T - TONE / TON
Sade, yalın, müşteri kafasını karıştırmayan, doğal ve güven veren Türkçe.

A - AUDIENCE / HEDEF KİTLE
Kendi tasarımını kaliteli, doğal pamuklu kalıplara bastırmak veya nakışlatmak isteyen bireysel ve kurumsal tüm ziyaretçiler.

R - RESPONSE / ÇIKTI
1) Hero bölümünün hemen altına askı galerisi kapsayıcısı eklenmiş `website/index.html`
2) Askı rayı, kıyafet yuvaları, etiketler, mobil carousel ve 3D detay modalı stilleri eklenmiş `website/css/style.css`
3) Yay fiziği, sürükleme, dokunmatik kaydırma ve 3D Ön/Arka modal mantığını yöneten `website/js/rail-gallery.js`
4) Masaüstü (1280px+) ve mobil (390px) için kabul kriteri doğrulama özeti

ÖZEL KISITLAR
- İstem 02 (sticky header), İstem 03 (mobil menü) ve İstem 04 (Hero + V01 video) kodlarına kesinlikle zarar verme.
- `website/css/tokens.css` içindeki mevcut değişkenleri değiştirme.
- Diğer 5 HTML sayfasına dokunma.

KABUL KRİTERLERİ
- 6 ürünün tamamı şeffaf arka planlı ön/arka görselleriyle ve ortak ahşap askıyla düzgün hizalanmış şekilde görünüyor.
- Masaüstünde fareyle gezerken yay fiziğiyle sallanma ve öne dönme, sürükleyince komşu askıları itme akıcı çalışıyor.
- Herhangi bir ürüne tıklandığında açılan modalda Ön / Arka 3D çevirme (butonla ve sürükleyerek) kusursuz çalışıyor; ESC ile kapanıyor.
- Mobilde (390px) yatay taşma olmadan carousel moduna geçiyor ve alt noktalarla/kaydırarak gezilebiliyor.
- Konsolda sıfır hata var; İstem 02–04 bölümleri sıfır regresyonla çalışıyor.

**Sonuç notu:** [askı sisteminin 21st den aldık ve de claude harika iş çıkardı]
## İSTEM 06 — Nike Esintili Lookbook ve "SENİN FİKRİN, SENİN STİLİN" Bölümü
**Parça:** Web sitesi / Front-end (`website/index.html`, `website/css/style.css`, `website/js/main.js`)
**Araç:** Claude Code
**Tarih:** 15.12.2026
> **Görsel Üretim İstemleri:** Bkz. `docs/gorsel-prompt-listesi.md`

C - CONTEXT / BAĞLAM
JustPassionStudio web sitesinde Hero (İstem 04) ve İnteraktif Kıyafet Askısı (İstem 05) tamamlandı ve stabil çalışıyor.
Şimdi askı galerisinin hemen altına, NikeSKIMS estetiğinden ilham alan; açık krem zeminden koyu espressoya yumuşak bir geçişle bağlanan, 6 kalıbımızın mankenli editoryal lookbook fotoğraflarını büyük ve vurucu boyutta sergileyeceğimiz prestijli bir bölüm ekliyoruz.

Kod yazmadan önce `website/assets/images/brand/logo-white.png` ve `website/assets/images/lookbook/` klasöründeki gerçek dosya adlarını/uzantılarını kontrol et ve birebir o yolları kullan.

O - OBJECTIVE / AMAÇ
Askı galerisi (`.rail-section`) bittiği yerden itibaren:

1) Yumuşak Geçiş Köprüsü (Soft Color Transition):
   - Askı bölümünün altından koyu espresso bölüme geçerken sert bir çizgi olmasın.
   - CSS `linear-gradient` ile yaklaşık `160–200px` yüksekliğinde, dikey ve doğal bir renk geçişi ekle (`#FEF3E2` → sıcak kum/bej → sütlü kahve → `#2A1A0E`).

2) Koyu Espresso Lookbook Bölümü (`.lookbook-section`):
   - Arka plan: Koyu Espresso (`#2A1A0E`), metinler: Sıcak Beyaz / Krem (`#FEF3E2` ve `#FAF0DF`).
   - Üst Başlık Bloğu (Ortalanmış):
     * Logo: `website/assets/images/brand/logo-white.png` (merkezde, şeffaf, temiz beyaz silüet, `max-width: 180px`).
     * Slogan (`<h2 class="display-slogan">`, Fraunces): `SENİN FİKRİN, SENİN STİLİN` (büyük, vurucu, editoryal).
     * Alt metin: `Fikrinden kapına, her parça sana özel. 6 temel kalıp, sınırsız baskı ve nakış özgürlüğüyle tarzını yansıt.`
   - Galeri Üst Satırı (Yatay Hizalama):
     * Sol üstte sade alt başlık: `Atölyeden Lookbook Seçkileri`
     * Sağ üstte Nike tarzı yuvarlak, içi yarı saydam `<` ve `>` ok butonları.
   - Büyük Editoryal Yatay Kaydırmalı Lookbook Şeridi:
     * Masaüstünde yan yana yaklaşık 2.4–2.6 kart sığacak şekilde her kart `flex: 0 0 clamp(360px, 36vw, 480px)` genişliğinde, `gap: 24px` olsun; sağ kenardan sıradaki kartın ucu mutlaka görünsün.
     * Tablet ve mobilde her kart `84vw` genişliğinde, `gap: 16px`, dokunmatik swipe uyumlu ve sıfır yatay taşmalı aksın.
     * Fotoğraflar `aspect-ratio: 3 / 4`, `object-fit: cover`, `object-position: top center` ile kesintisiz ve net görünsün. Lightbox olmasın.
     * 6 kart ve altındaki yalın başlık/detay metinleri:
       1. `Polo Yaka Tişört` — `Doğal Beyaz · Vintage Nakış`
       2. `Regular Fit Tişört` — `Krem · Botanik Baskı`
       3. `Oversize Tişört` — `Mat Siyah · Retro Grafik`
       4. `Sweatshirt` — `Espresso Kahve · Kolej Baskı`
       5. `Hoodie` — `Taş Bej · Çizgisel Sanat`
       6. `Fermuarlı Hoodie` — `Koyu Antrasit · Atölye Arması`

3) Vanilla JS Etkileşimi (`website/js/main.js`):
   - `<` ve `>` ok butonlarına tıklayınca bir kart genişliği + gap kadar pürüzsüz kayma (`scrollBy({ behavior: 'smooth' })`).
   - Sayfa kaydırıldığında kartlar `IntersectionObserver` ile hafifçe yukarı kayarak belirsin (`prefers-reduced-motion: reduce` aktifken animasyon kapalı olsun).

S - STYLE / GÖRSEL ÜSLUP
- Zemin: `#2A1A0E`, Metinler: `#FEF3E2` ve `#FAF0DF`.
- Tipografi: Fraunces (başlıklar) ve Plus Jakarta Sans (gövde/kart metinleri).
- Saf siyah (`#000000`) ve saf beyaz (`#FFFFFF`) kullanma.

T - TONE / TON
- Özgüvenli, yalın, ilham verici ve prestijli; abartılı indirim/satış dilinden uzak, kullanıcıyı doğrudan kendi tasarımını üretmeye teşvik eden modern butik marka tonu.

A - AUDIENCE / HEDEF KİTLE
- Kendi tasarımını, topluluk/ekip kimliğini veya minimal stilini kaliteli pamuklu tişört ve sweatshirtlere baskı/nakış ile yansıtmak isteyen 18–35 yaş arası gençler, üniversite kulüpleri ve butik giyim meraklıları (hem masaüstü hem mobil ziyaretçiler).

R - RESPONSE / ÇIKTI FORMATI
- Mevcut `website/index.html`, `website/css/style.css` ve `website/js/main.js` dosyalarına doğrudan, temiz ve okunaklı kod entegrasyonu yap.
- İşlem bittikten sonra bu İstem 06 metninin tamamını (C-O-S-T-A-R başlıklarıyla) `docs/istem-kitapcigi.md` dosyasının en altına ekle.
- Yanıtının sonunda yalnızca güncellenen dosya yollarını ve doğrulanan görsel dosya adlarını kısa maddeler halinde özetle.

ÖZEL KISITLAR
- Hero (İstem 04) ve Askı Galerisi (İstem 05) kodlarına kesinlikle dokunma.
- Harici kütüphane veya CDN ekleme.
- İşlem bittikten sonra bu İstem 06 metnini `docs/istem-kitapcigi.md` dosyasının en altına da ekle.

KABUL KRİTERLERİ
- Askı galerisinden koyu espresso lookbook bölümüne geçiş yumuşak bir dikey degrade ile sağlanmıştır.
- Beyaz logo ve "SENİN FİKRİN, SENİN STİLİN" başlığı ortalanmış ve net okunmaktadır.
- 6 mankenli lookbook fotoğrafı masaüstünde büyük editoryal boyutta (yan yana ~2.5 kart) ve mobilde (`84vw`) sıfır taşma ile pürüzsüz kaymaktadır.

ORTAK KISITLAR (her istemde geçerli)
- Önce docs/design-system.md, css/tokens.css ve ilgili HTML dosyalarını oku.
- Proje klasik çok sayfalı HTML sitesidir (MPA). SPA, React, Vue, Next.js 
kullanma.
- Yalnızca bu istemin konusu olan bileşeni geliştir; diğer bölümlere dokunma.
- Renk, font, boşluk ve radius değerlerini yalnızca tokens.css 
değişkenlerinden al.
- Semantik HTML kullan; klavye odağı her zaman görünür kalsın.
- Animasyonlarda prefers-reduced-motion tercihine uy.
- Var olmayan işletme bilgisini gerçekmiş gibi yazma; açık yer tutucu kullan.
- Sonda değiştirdiğin dosyaları ve doğruladığın / doğrulayamadığın kabul 
kriterlerini ayrı listele.
SKILL KURALLARI (Claude'a yüklü skill'ler: Design DNA, Taste Skill, Frontend 
Design, Scrollcraft, Modern Web Guidance, UI UX Pro Max)
- Bu istemde adı geçen skill'leri kullan; adı geçmeyenleri devreye sokma.
- Öncelik sırası: bu istemdeki kısıtlar > docs/design-system.md ve design
dna.json (Design DNA) > Taste Skill > Frontend Design / Scrollcraft 
önerileri. UI UX Pro Max yalnızca danışmandır: önerdiği palet veya font marka 
DNA'sının yerine geçmez.
- Bir web API'si veya CSS özelliği kullanmadan önce Modern Web Guidance ile 
güncel en iyi uygulamayı ve tarayıcı desteğini kontrol et (yüklüyse).
- Skill React, Tailwind, GSAP, Lenis gibi bir kütüphane önerirse kullanma; 
aynı etkiyi HTML5, CSS3 ve Vanilla JavaScript ile kur (CSS scroll-driven 
animation, IntersectionObserver). Gerçekten gerekiyorsa önce gerekçesini yaz 
ve onay iste.
- Skill doğrudan uygulamaya geçmek istese bile önce kısa uygulama planını 
göster.
- Raporun sonunda hangi skill'in hangi kararı etkilediğini tek satırla yaz.

Sonuç notu: henüz isteidigm gibi ilerlemiyor ayrıca yapmış olduğu renk geçişini biraz daha ssoft yapmasını istiyorum

## İSTEM 04-R — Header ve Hero Görsel İyileştirme Revizyonu
**Parça:** Web sitesi / Front-end (`website/index.html`, `website/css/style.css`, `website/js/main.js`)
**Araç:** Claude Code
**Tarih:** 15.12.2026

C - CONTEXT / BAĞLAM
JustPassionStudio ana sayfasındaki ilk Hero ve Header yerleşiminde üst menüde logo/metin tekrarı, sağ yarıdaki atölye videosunun koyu perde altında kaybolması ve alt bilgi şeridinin kopuk/küçük kalması nedeniyle profesyonel butik görünümü güçlendirmek için görsel revizyon yapılmıştır.

O - OBJECTIVE / AMAÇ
Header'ı şeffaf ve tek büyük beyaz logolu hale getirmek, başlık üstündeki fazla etiketi kaldırmak, asimetrik gradient ile sağdaki arka plan videosunu görünür kılmak ve 3'lü özellik şeridini butonlara yaklaştırıp daha okunaklı/dikkat çekici boyuta taşımak.

S - STYLE / GÖRSEL ÜSLUP
Koyu espresso (#2A1A0E), sıcak krem (#FEF3E2 / #FAF0DF) ve kehribar vurgu; Fraunces ve Plus Jakarta Sans tipografisi. Saf siyah/beyaz kullanmadan editoryal atölye estetiği.

T - TONE / TON
Yalın, özgüvenli, göz yormayan ve zanaat kalitesini ilk saniyede hissettiren modern marka tonu.

A - AUDIENCE / HEDEF KİTLE
Masaüstü ve mobilden siteye ilk kez giren, baskı/nakış atölyesinin güvenilirliğini ve kalitesini ilk ekranda değerlendiren 18–35 yaş arası bireysel ve kurumsal ziyaretçiler.

R - RESPONSE / ÇIKTI FORMATI
Mevcut index.html, style.css ve main.js dosyalarına doğrudan entegrasyon; bitince yalnızca güncellenen dosya yollarını kısa maddelerle özetle.

ÖZEL KISITLAR
Askı Galerisi (İstem 05) ve Lookbook (İstem 06) kodlarına dokunma. Harici kütüphane veya CDN ekleme.

KABUL KRİTERLERİ
- Şeffaf Header kaydırma ile krem zemine yumuşakça geçmekte ve tek büyük beyaz logo net görünmektedir.
- Üstteki küçük turuncu etiket kaldırılmış, sağdaki video asimetrik geçişle belirginleşmiştir.
- 3'lü özellik şeridi butonlara yakın, daha büyük ve dengeli kontrastta görünmektedir.

Sonuç notu: Header tek beyaz logoyla sadeleşti, sağdaki video görünür oldu, özellik şeridi düğmelere yaklaştı. Telefonda gereksiz inen dosyalar kaldı; İstem 04-R2 ile giderildi. (Bu not 31.12.2026'da sonraki istemlerden ve commit geçmişinden çıkarılarak yazıldı.)

## İSTEM 07 — "Nasıl Çalışır?" Premium Süreç Kartları, Hakkımızda Yönlendirmesi ve Kurumsal Footer
**Parça:** Web sitesi / Front-end (`website/index.html`, `website/css/style.css`, `website/js/main.js`)
**Araç:** Claude Code
**Tarih:** 15.12.2026

C - CONTEXT / BAĞLAM
JustPassionStudio ana sayfasında Header & Hero (İstem 04 / 04-R), İnteraktif Kıyafet Askısı (İstem 05) ve koyu espresso Lookbook (İstem 06) bölümleri tamamlandı. Şimdi Lookbook'un hemen altına aşırı boşluk bırakmadan yumuşak bir geçişle bağlanan, 3 adımlık premium kart tasarımlı "Nasıl Çalışır?" bölümünü, "Hakkımızda →" yönlendirmesini ve tüm sayfalarda ortak kullanılacak 4 sütunlu kurumsal Footer'ı ekleyerek ana sayfayı tamamlıyoruz.

O - OBJECTIVE / AMAÇ
Lookbook bölümünün (`.lookbook-section`) hemen altına sırasıyla şu yapıları kur:

1) Kompakt ve Pürüzsüz Renk Geçişi (`.lookbook-to-process-bridge`):
   - Koyu espresso (`#2A1A0E`) Lookbook bölümünden açık krem (`#FEF3E2`) zemine geçerken ne sert bir çizgi/bant ne de gereksiz dikey boşluk olsun.
   - `border: none; margin-top: -2px; margin-bottom: -2px;` ve kompakt yükseklik (`height: 150px`, mobilde `100px`) kullan.
   - Sert eşik oluşmaması için 11 duraklı S-eğrisi dikey `linear-gradient` uygula:
     `linear-gradient(to bottom, #2A1A0E 0%, #342012 10%, #442B18 20%, #5B3B22 31%, #785335 43%, #98714F 55%, #B8936E 67%, #D3B48F 78%, #E7D0B2 87%, #F5E5CE 94%, #FEF3E2 100%)`
   - Altındaki `.process-section` üst boşluğunu (`padding-top`) abartmadan ferah ve dengeli tut (`48px–64px`) ki geçişle başlık arasında kopukluk olmasın.

2) "Nasıl Çalışır?" Premium Kartlar & Hakkımızda CTA (`.process-section`, `id="nasil-calisir"`):
   - Zemin: Sıcak Krem (`#FEF3E2`), metinler: Koyu Espresso (`#2A1A0E`) ve sıcak ikincil kahve tonları.
   - Üst Başlık (Ortalanmış):
     * Küçük üst etiket: `SÜREÇ` (ince harf aralıklı, sıcak kehribar/kahve)
     * Ana başlık (`Fraunces`): `Fikrinden Kapına 3 Adımda`
     * Alt açıklama: `Tek parça kişisel tasarımlardan kulüp ve ekip siparişlerine kadar her adım atölyemizde titizlikle ilerler.`
   - 3 Adımlık Premium Kart Grid'i (Masaüstünde 3 eşit sütun, `gap: 24px`; tablet/mobilde tek sütun):
     * Kart Estetiği: Sıcak fildişi yüzey (`#FFF9F0` veya `rgba(255, 250, 242, 0.78)`), ince zarif çerçeve (`1px solid rgba(42, 26, 14, 0.11)`), yumuşak köşeler (`border-radius: 18px`), iç boşluk (`padding: 36px 30px`), sıcak ve hafif gölge (`box-shadow: 0 12px 32px rgba(42, 26, 14, 0.05)`).
     * Kart Üst Satırı: Solda zarif, büyük `Fraunces` adım numarası (`01`, `02`, `03` — sıcak kehribar/espresso tonda); sağda 1.5px çizgi kalınlığında sade, şık inline SVG ikon (01: tişört/kalıp, 02: tasarım/kalem, 03: atölye/paket teslimat).
     * Kart Hover Efekti: `transform: translateY(-5px)`, ince çerçeve sıcak kehribar/espresso tonuna yumuşakça belirginleşsin, gölge derinleşsin (`transition: 0.3s ease`).
     * 3 Kart İçeriği:
       1. `01` — **Kalıbını ve Rengini Seç:** `6 temel kalıp (XS–3XL) ve %100 pamuklu doğal tonlar arasından stiline en uygun zemini belirle.`
       2. `02` — **Tasarımını Paylaş:** `Logonu, çizimini veya aklındaki fikri ilet; DTG, DTF baskı ya da özel nakış detaylarını birlikte netleştirelim.`
       3. `03` — **Atölye Üretimi & Teslimat:** `Onayının ardından parçanı Bandırma'daki atölyemizde özenle işleyip Türkiye'nin her yerine güvenle ulaştıralım.`
   - Hakkımızda CTA Bloğu (Kartların altında ortalanmış):
     * Kısa yönlendirme metni: `Üretim standartlarımızı, kumaş seçimimizi ve atölyemizin hikâyesini yakından tanımak ister misin?`
     * Birincil Buton (`#2A1A0E` zemin, `#FEF3E2` yazı, hover'da sıcak kehribar/açık espresso geçişli, erişilebilir kontrastlı): `Hakkımızda →` (`href="hakkimizda.html"`).

3) 4 Sütunlu Kurumsal Footer (`.site-footer`, `id="iletisim"`):
   - Arka plan: Koyu Espresso (`#2A1A0E`), metinler: `#FEF3E2` ve `#FAF0DF` (ikincil metinler `rgba(250, 240, 223, 0.72)`).
   - 4 Sütunlu Responsive Grid (Masaüstünde 4 sütun, tablette 2x2, mobilde tek sütun):
     * **1. Sütun — Marka & Sosyal:**
       - Şeffaf beyaz logo: `website/assets/images/brand/logo-white.png` (`max-width: 155px`).
       - Kısa marka özeti: `Ağır gramajlı pamuk kalıplar, zamansız DTG/DTF baskı ve özel nakış işçiliğiyle kendi stilini üreten bağımsız atölye.`
       - Minimalist inline SVG sosyal medya ikonları (ince yuvarlak çerçeveli, hover'da sıcak kehribar vurgulu): Instagram, Pinterest, WhatsApp.
     * **2. Sütun — Keşfet:**
       - `Ana Sayfa`, `Kalıplar & Askı`, `Lookbook`, `Nasıl Çalışır?`, `Hakkımızda` (`hakkimizda.html`), `İletişim`.
     * **3. Sütun — Atölye & Hizmetler:**
       - `DTG & DTF Baskı`, `Özel Nakış İşleme`, `6 Temel Kalıp (XS–3XL)`, `Kulüp & Ekip Toplu Sipariş`, `Kumaş & Bakım Rehberi`.
     * **4. Sütun — İletişim & Atölye:**
       - E-posta: `justpassıonstudio@gmail.com`
       - WhatsApp Hattı: `+90 552 437 39 25
       - Instagram: `@justpassionstudio`
       - Çalışma Saatleri: `Pzt – Cmt · 09:30 – 19:00`
       - Konum & Gönderim: `Bandırma, Balıkesir · Tüm Türkiye'ye Kargo`
   - En Alt Yasal & Güven Şeridi (İnce `rgba(254, 243, 226, 0.14)` üst çizgiyle ayrılmış):
     * Solda: `© 2026 JustPassionStudio. Tüm hakları saklıdır.`
     * Ortada sade bağlantılar (`#` yer tutucu): `Gizlilik Politikası` · `KVKK Aydınlatma Metni` · `İade & Teslimat Koşulları`
     * Sağda: Sade, ince çerçeveli `Yukarı Çık ↑` butonu (sayfanın en üstüne yumuşak kaydırma yapar).

4) Vanilla JS Etkileşimi (`website/js/main.js`):
   - 3 süreç kartı ekrana girerken mevcut `IntersectionObserver` yapısıyla kademeli (staggered) olarak zarifçe belirsin (`prefers-reduced-motion: reduce` aktifken animasyon kapalı olsun).
   - Footer sayfa içi `#` bağlantıları ve `Yukarı Çık ↑` butonu `smooth scroll` ile çalışsın.

S - STYLE / GÖRSEL ÜSLUP
- Renk Paleti: Sıcak Krem (`#FEF3E2`), Sıcak Fildişi Kart (`#FFF9F0`), Koyu Espresso (`#2A1A0E`), Sıcak Krem Metin (`#FAF0DF`), Kehribar vurgu. Saf siyah (`#000000`) ve saf beyaz (`#FFFFFF`) kullanma.
- Tipografi: Başlıklar ve adım numaraları için `Fraunces`; gövde, buton ve footer için `Plus Jakarta Sans`.
- Premium butik atölye estetiği: ince çerçeveler, dengeli boşluklar, abartısız sıcak gölgeler.

T - TONE / TON
- Güven veren, şeffaf, yalın ve zanaat kalitesini hissettiren samimi profesyonel atölye tonu.

A - AUDIENCE / HEDEF KİTLE
- Kendi tasarımını kaliteli pamuklu ürünlere bastırmak isteyen 18–55 yaş arası bireysel kullanıcılar, üniversite kulüpleri ve etkinlik ekipleri (masaüstü ve mobil).

R - RESPONSE / ÇIKTI FORMATI
- Semantik HTML5 (`<section>`, `<article>`, `<footer>`, `<nav>`, `<address>`) ile temiz kod entegrasyonu yap.
- Bu İstem 07 metninin tamamını (C-O-S-T-A-R, SKILL KULLANIMI, ÖZEL KISITLAR ve KABUL KRİTERLERİ başlıklarıyla eksiksiz) `docs/istem-kitapcigi.md` dosyasının en altına ekle.
- Bitince yalnızca güncellenen dosya yollarını ve kullanılan HTML `#id` kimliklerini kısa maddelerle özetle.

SKILL KULLANIMI (Design DNA + Taste Skill + UI UX Pro Max)
- Design DNA: Mevcut `design-dna.json` ve `docs/design-system.md` dosyalarındaki JustPassionStudio token'larını (renk paleti, tipografi, boşluk ve köşe yarıçapı kuralları) okuyarak süreç kartları ve kurumsal footer'da birebir tutarlı uygula; tasarım sisteminin dışına çıkan rastgele renk veya font ekleme.
- Taste Skill: "Artisanal Boutique Apparel & Print Atelier" (modern editoryal baskı atölyesi) yönünü koru; şablon görünümü veren klişelerden (mor/neon gradient, aşırı gölgeli sıradan kartlar, gereksiz kalabalık ikonlar) kaçınarak ince çerçeveli, ferah ve premium hissettiren bir kart/footer hiyerarşisi kur.
- UI UX Pro Max (danışman): 3 adımlı süreç akışı, "Hakkımızda →" CTA butonu ve 4 sütunlu koyu espresso footer için okunabilirlik, WCAG AA kontrast, dokunma alanı (touch target) ve mobil katlanma düzenini kontrol et; JustPassionStudio paletini değiştirmeden en temiz erişilebilirlik ve boşluk dengesini uygula.

ÖZEL KISITLAR
- Header, Hero (İstem 04 / 04-R), Askı Galerisi (İstem 05) ve Lookbook (İstem 06) kodlarına kesinlikle dokunma.
- Logoyu yeniden çizme, rengini veya oranını değiştirme (`logo-white.png` dosyasını olduğu gibi kullan).
- Harici kütüphane, ikon paketi veya CDN ekleme; yalnızca saf HTML, CSS, Vanilla JS ve inline SVG kullan.
- Backend kurma; siteyi yayına alma.

KABUL KRİTERLERİ
- Lookbook'tan "Nasıl Çalışır?" bölümüne aşırı boşluk ve sert çizgi olmadan yumuşak geçiş sağlanmıştır.
- 3 süreç kartı premium görünümde (ince çerçeve, fildişi yüzey, SVG ikon, hover efekti) ve masaüstünde 3, mobilde 1 sütun olarak sıfır taşmayla görünmektedir.
- "Hakkımızda →" butonu `hakkimizda.html` sayfasına doğru bağlanmıştır.
- 4 sütunlu koyu espresso Footer (logo, sosyal ikonlar, hızlı linkler, hizmetler, Bandırma iletişim bilgileri, yasal şerit ve çalışan Yukarı Çık ↑ butonu) eksiksiz çalışmaktadır.
- `prefers-reduced-motion` ayarına ve `design-dna.json` token'larına tam uyulmaktadır.

Sonuç notu: Üç süreç kartı, "Hakkımızda" düğmesi ve koyu footer eklendi; footer bütün sayfalara taşındı. Telefonda sayfa altı uzun, bazı bağlantılar içeriksiz kaldı; İstem 07-R1 ile düzeltildi. (Bu not 31.12.2026'da sonraki istemlerden ve commit geçmişinden çıkarılarak yazıldı.)

## İSTEM 08 — "Hakkımızda" Sayfası: Editoryal Giriş, Marka Hikâyesi ve 3 Baskı Sistemi
**Parça:** Web sitesi / Front-end (`website/hakkimizda.html`, `website/css/style.css`, `website/js/main.js`)
**Araç:** Claude Code
**Tarih:** 15.12.2026
> **Görsel Üretim İstemleri:** Bkz. `docs/gorsel-prompt-listesi.md` (`website/assets/images/about/`)

C - CONTEXT / BAĞLAM
JustPassionStudio web sitesinin ana sayfası (`website/index.html`) İstem 04–07 kapsamında tamamlanmış ve onaylanmıştır. Ana sayfadaki üst menü ve "Nasıl Çalışır?" bölümünün altındaki "Hakkımızda →" butonu doğrudan `hakkimizda.html` sayfasına bağlanmaktadır.
Bu adımda, markanın zanaat yaklaşımını, Bandırma'daki atölye kültürünü ve üç temel üretim tekniğini (DTG, DTF, Özel Nakış) müşteriye şeffaf, bilgilendirici ve güven veren bir dille sunan, ana sayfayla kusursuz görsel bütünlüğe sahip bağımsız `hakkimizda.html` sayfasını oluşturuyoruz.

O - OBJECTIVE / AMAÇ
Mevcut ortak şeffaf/kaydırmalı Header (`Hakkımızda` linki `aria-current="page"` ile aktif işaretli) ve İstem 07'deki 4 sütunlu kurumsal Footer'ı koruyarak `website/hakkimizda.html` içine sırasıyla şu 4 bölümü kur:

1) Koyu Espresso Editoryal Giriş Bölümü (`.about-hero`, `id="hakkimizda-giris"`):
   - Zemin: Koyu Espresso (`#2A1A0E`), yükseklik `min-height: 68vh` (abartılı uzun olmasın, ilk ekranda başlık ve atölye atmosferi dengeli otursun).
   - Görsel yerleşim: Sağ tarafta/arka planda `website/assets/images/about/` klasöründeki atölye hero görseli (`about-hero.jpg`), üzerinde ana sayfadaki gibi sadece sol tarafı karartan asimetrik yatay gradient (`rgba(42, 26, 14, 0.94)` → `rgba(42, 26, 14, 0.12)`).
   - Sol hizalı editoryal tipografi:
     * Küçük sade üst etiket: `HAKKIMIZDA`
     * Ana başlık (`Fraunces`, büyük ve sıkı satır aralıklı): `Kumaşa karakter, tasarıma ` *`ömür`* ` katıyoruz.` (*"ömür"* kelimesi sıcak kehribar italik)
     * Alt metin (en fazla 2–3 satır): `JustPassionStudio, seri üretimin tekdüzeliğine karşı Bandırma'da kurulmuş bağımsız bir baskı ve nakış atölyesidir. Her parçayı kendi markamızın etiketi gibi özenle işliyoruz.`
   - Hero'nun hemen altında koyu espressodan (`#2A1A0E`) açık krem (`#FEF3E2`) zemine sert çizgi ve fazla boşluk bırakmayan kompakt, çok duraklı S-eğrisi dikey geçiş (`height: 120px`, mobilde `80px`, `border: none; margin: -2px 0;`).

2) Marka Hikâyesi & Atölye Yaklaşımı Bölümü (`.about-story`, `id="hikayemiz"`):
   - Zemin: Sıcak Krem (`#FEF3E2`), metinler: Koyu Espresso (`#2A1A0E`) ve sıcak ikincil kahve tonları.
   - Asimetrik 2 sütunlu dergi/editoryal grid (Masaüstünde %52 metin / %48 görsel, mobilde tek sütun):
     * **Sol Sütun (Hikâye Metni):**
       - Küçük üst etiket: `HİKÂYEMİZ`
       - Başlık (`Fraunces`): `Bir Tasarım Tutkusundan Zanaat Atölyesine`
       - 2–3 kısa, akıcı ve samimi paragraf: Ağır gramajlı %100 pamuklu kalıp seçimiyle başlayan yolculuk; tek bir kişisel fikirden üniversite kulüplerine ve yaratıcı ekiplere kadar aynı kalite disipliniyle üretim yapma anlayışı; "özensiz ve sıradan seri baskı" yerine hızlı üretim ve teslimat disiplinini koruyarak yıkandıkça formunu kaybetmeyen, dokunulduğunda kalitesini hissettiren parçalar üretme sözü.
       - Metnin altında ince üst çizgiyle ayrılmış sade 3'lü editoryal değer satırı (kutusuz, sakin): `%100 Pamuk Odaklı Kalıplar` · `Tek Adetten Toplu Üretime` · `Bandırma Atölye Güvencesi`.
     * **Sağ Sütun (Atölye Görsel Kompozisyonu):**
       - `website/assets/images/about/` içindeki atölye çalışma ve nakış detay görsellerini (`about-story.jpg` ve `about-detail.jpg`) yumuşak köşeli (`border-radius: 18px`), ince espresso çerçeveli, editoryal oranlı (`4:5` ana kare + ikincil detay karesi) dengeli bir düzende sergile.

3) 3 Baskı & İşleme Sistemi — Bilgilendirici 3'lü Kart Bölümü (`.techniques-section`, `id="baski-sistemleri"`):
   - Zemin: Sıcak Krem (`#FEF3E2`) üzerinde hafif ton ayrımıyla veya temiz ince üst ayırıcı çizgiyle ferah bir bölüm.
   - Üst Başlık (Ortalanmış):
     * Küçük üst etiket: `ÜRETİM TEKNİKLERİMİZ`
     * Ana başlık (`Fraunces`): `Tasarımına En Doğru Tekniği Seçiyoruz`
     * Alt açıklama: `Her çizim, renk yoğunluğu ve kumaş dokusu farklı bir uygulama ister. Atölyemizde kullandığımız üç ana tekniği şeffaf biçimde inceleyebilirsin.`
   - **3'lü Premium Bilgilendirme Kartı Grid'i** (Masaüstünde 3 eşit sütun, `gap: 24px`; tablet/mobilde tek sütun):
     * Kart Estetiği: İstem 07'deki premium kart diliyle birebir uyumlu — sıcak fildişi yüzey (`#FFF9F0`), ince çerçeve (`1px solid rgba(42, 26, 14, 0.11)`), `border-radius: 18px`, sıcak hafif gölge, hover'da zarif `translateY(-5px)` yükselme.
     * Her kartın içi müşteriyi gerçekten bilgilendirecek net bir hiyerarşide olsun:
       - Üst satır: Büyük `Fraunces` numara (`01`, `02`, `03`) + minimalist inline SVG teknik ikonu.
       - Teknik Başlığı (`Fraunces`) ve kısa alt etiket.
       - Açık, anlaşılır açıklama metni.
       - Alt bölümde ince çizgiyle ayrılmış **3 somut teknik özellik satırı** (`Doku`, `En İdeal Kullanım`, `Dayanıklılık`).
     * **3 Kartın İçeriği:**
       1. `01` — **DTG Baskı** (`Direct to Garment · Kumaşa Doğrudan Mürekkep`): Su bazlı tekstil mürekkeplerinin doğrudan pamuk liflerine işlenmesiyle elde edilen, nefes alan ve katman hissi bırakmayan baskı yöntemi. *Doku:* Sıfır katman, yumuşak pamuk hissi. *En İdeal:* Çok renkli illüstrasyonlar, fotoğrafik ve yumuşak geçişli tasarımlar. *Dayanıklılık:* Kumaşla bütünleşen, çatlama yapmayan uzun ömürlü renkler.
       2. `02` — **DTF Baskı** (`Direct to Film · Yüksek Çözünürlüklü Transfer`): Özel transfer filmi üzerine yüksek pigmentle basılıp ısı presiyle kumaşa sabitlenen, keskin hatlı ve doygun renkli modern baskı tekniği. *Doku:* İnce, esnek ve pürüzsüz mat yüzey. *En İdeal:* Net tipografi, koyu zeminlerde canlı renkler ve karmaşık detaylar. *Dayanıklılık:* Yüksek esneklik ve yıkamaya karşı güçlü tutunma.
       3. `03` — **Özel Nakış İşleme** (`Endüstriyel İplik & Kabartmalı Zanaat`): Tasarımın yüksek yoğunluklu ipliklerle doğrudan kumaşın içine dokunduğu, üç boyutlu dokuya ve zamansız prestije sahip el işçiliği hissiyatlı uygulama. *Doku:* Kabartmalı, tok ve parlak iplik dokusu. *En İdeal:* Minimal göğüs logoları, kulüp/ekip armaları, monogram ve polo yaka detayları. *Dayanıklılık:* Solmaz, sökülmez ve yıllarca formunu koruyan en kalıcı yöntem.

4) Dingin Kapanış & Ortak Kurumsal Footer:
   - **Sayfa sonunda herhangi bir başka sayfaya yönlendiren CTA bloğu veya aksiyon butonu EKLEME.**
   - 3'lü baskı sistemleri bölümünün altında yalnızca sade bir atölye kapanış/manifesto alıntısı (ince çizgiler arasında `Fraunces` italik tek cümle: *"Her parça bir fikrin kumaşla buluşma hâlidir — Bandırma'daki atölyemizden özenle."*) bırakıp doğrudan mevcut 4 sütunlu koyu espresso `.site-footer` ile sayfayı kapat.

5) Vanilla JS Etkileşimi (`website/js/main.js`):
   - Mevcut Header scroll geçişi (`.is-scrolled`), mobil menü aç/kapa ve `Yukarı Çık ↑` butonu `hakkimizda.html` üzerinde eksiksiz çalışsın.
   - Hikâye bloğu ve 3 baskı sistemi kartı mevcut `IntersectionObserver` yapısıyla kademeli olarak zarifçe belirsin (`prefers-reduced-motion: reduce` destekli).

S - STYLE / GÖRSEL ÜSLUP
- Renk Paleti: Koyu Espresso (`#2A1A0E`), Sıcak Krem (`#FEF3E2`), Sıcak Fildişi Kart (`#FFF9F0`), Yumuşak Krem Metin (`#FAF0DF`), Sıcak Kehribar vurgu. Saf siyah (`#000000`) ve saf beyaz (`#FFFFFF`) kesinlikle kullanma.
- Tipografi: Başlıklar, numaralar ve alıntılar için `Fraunces`; gövde metinleri, teknik özellik listeleri ve navigasyon için `Plus Jakarta Sans`.
- Dergi / editoryal butik atölye estetiği: geniş nefes alanları, ince çerçeveler, abartısız sıcak gölgeler ve kusursuz görsel hiyerarşi.

T - TONE / TON
- Samimi, şeffaf, bilgilendirici ve zanaatına hâkim; abartılı pazarlama sloganlarından uzak, müşteriye tekniği sade dille öğreten güvenilir atölye tonu.

A - AUDIENCE / HEDEF KİTLE
- Baskı kalitesini ve DTG / DTF / Nakış farkını sipariş vermeden önce bilinçli biçimde öğrenmek isteyen 18–35 yaş arası bireysel kullanıcılar, üniversite kulüp yöneticileri ve butik giyim meraklıları (masaüstü ve mobil).

R - RESPONSE / ÇIKTI FORMATI
- Semantik HTML5 (`<header>`, `<main>`, `<section>`, `<article>`, `<figure>`, `<blockquote>`, `<footer>`) ile `website/hakkimizda.html` dosyasını oluştur; gerekli stilleri `website/css/style.css` dosyasına modüler biçimde ekle ve `website/js/main.js` ile uyumlu çalıştır.
- Bu İstem 08 metninin tamamını (C-O-S-T-A-R, SKILL KULLANIMI, ÖZEL KISITLAR ve KABUL KRİTERLERİ başlıklarıyla eksiksiz) `docs/istem-kitapcigi.md` dosyasının en altına ekle.
- Yanıtının sonunda yalnızca oluşturulan/güncellenen dosya yollarını, kullanılan görsel yollarını ve doğrulanan `#id` kimliklerini kısa maddelerle özetle.

SKILL KULLANIMI (Design DNA + Taste Skill + UI UX Pro Max)
- Design DNA: Mevcut `design-dna.json` ve `docs/design-system.md` dosyalarındaki tüm JustPassionStudio token'larını (renk, tipografi, boşluk, köşe yarıçapı ve gölge kuralları) oku ve `hakkimizda.html` genelinde birebir uygula; ana sayfa ile tek bir tasarım dilini koru.
- Taste Skill: "Artisanal Boutique Apparel & Print Atelier" editoryal çizgisini koru; şablon görünümü veren klişelerden (mor/neon gradient, gereksiz dolgu rozetler, kalabalık ikonlar, sıkışık metin duvarları) kaçın; bilgi yoğunluğu yüksek olan 3 baskı sistemi kartını ferah, taranabilir ve premium tut.
- UI UX Pro Max (danışman): Hakkımızda sayfasındaki editoryal okuma genişliği (`max-width: 65ch`), 3'lü teknik kartların taranabilirliği, WCAG AA renk kontrastı, koyu hero üzerindeki metin okunabilirliği ve mobil tek sütun katlanma düzenini denetle; JustPassionStudio paletini değiştirmeden en temiz erişilebilirlik ve okuma konforunu uygula.

ÖZEL KISITLAR
- Mevcut `website/index.html` dosyasına ve ana sayfa bölümlerine (Hero, Askı Galerisi, Lookbook, Nasıl Çalışır?) kesinlikle dokunma.
- Sayfa sonuna başka sayfalara yönlendiren CTA bloğu veya teklif/ürünler butonu ekleme.
- Logoyu yeniden çizme, rengini veya oranını değiştirme (`logo-white.png` ve koyu logo dosyalarını olduğu gibi kullan).
- Harici kütüphane, ikon paketi veya CDN ekleme; yalnızca saf HTML, CSS, Vanilla JS ve inline SVG kullan.
- Backend kurma; siteyi yayına alma.

KABUL KRİTERLERİ
- `website/hakkimizda.html` ortak şeffaf/kaydırmalı Header (`Hakkımızda` aktif) ve 4 sütunlu kurumsal Footer ile ana sayfayla kusursuz bütünlük içindedir.
- Koyu espresso editoryal Hero'dan açık krem hikâye alanına sert çizgi ve fazla boşluk olmadan yumuşak geçiş sağlanmıştır.
- Marka hikâyesi bölümü asimetrik 2 sütunlu editoryal düzende, `website/assets/images/about/` görselleriyle sıfır yatay taşmayla görüntülenmektedir.
- DTG, DTF ve Özel Nakış sistemleri 3'lü premium bilgilendirme kartları halinde (doku, ideal kullanım, dayanıklılık detaylarıyla) masaüstünde 3, mobilde 1 sütun olarak net okunmaktadır.
- Sayfa sonunda yönlendirici CTA bloğu bulunmamakta, sade manifesto alıntısının ardından doğrudan kurumsal Footer gelmektedir.
- `prefers-reduced-motion` ayarına ve `design-dna.json` token'larına tam uyulmaktadır.

Sonuç notu: Hikâye ve baskı bölümleri istenen gibi oldu. Giriş fotoğrafı koyu perdenin altında çamurlaştı, geçiş bandı onu ortadan kesti ve kaydırınca header üstten kırpıldı; üçü İstem 08-R1 ile düzeltildi. (Bu not 31.12.2026'da sonraki istemlerden ve commit geçmişinden çıkarılarak yazıldı.)

## İSTEM 08-R1 — "Hakkımızda" Sayfası Revizyonu: WebGL1 "Waves" Shader Arka Planı, Karartmasız 16:9 Editoryal Vitrin ve Header Düzeltmesi
**Parça:** Web sitesi / Front-end (`website/hakkimizda.html`, `website/css/style.css`, `website/js/about-shader.js`)
**Araç:** Claude Code
**Tarih:** 15.12.2026

C - CONTEXT / BAĞLAM
İstem 08 ile oluşturulan `website/hakkimizda.html` sayfasının "Hikâyemiz" ve "3 Baskı Sistemi" bölümleri onaylanmıştır; ancak tarayıcı incelemesinde giriş (`.about-hero`) bölümünde 3 görsel sorun tespit edilmiştir:
1. Aydınlık `about-hero.jpg` fotoğrafının üzerine konulan koyu yatay gradient fotoğrafı çamurlaştırmış ve atölye detaylarını boğmuştur.
2. Hero'nun altındaki geçiş bandı fotoğrafı ortadan kesmiş ve alttaki Hikâyemiz bölümüyle kopuk bir görüntü oluşturmuştur.
3. Sayfa aşağı kaydırıldığında sabitlenen Header (`.is-scrolled`) üstten hafifçe kırpılmaktadır (logo ve "Teklif Al" butonunun üst kenarı kesilmektedir).
Bu revizyonda `.about-hero` bölümünü kütüphanesiz bir WebGL1 "Waves" akışkan doku arka planı + karartmasız 16:9 editoryal atölye vitrini ile tamamen yeniliyor ve Header kırpılma hatasını gideriyoruz.

O - OBJECTIVE / AMAÇ
1) Eski Çamurlu Hero ve Geçiş Bandını Temizle:
   - `website/hakkimizda.html` içindeki eski karartmalı arka plan görseli overlay'ini ve Hero altındaki ayrı geçiş bandını tamamen kaldır.
   - "Hikâyemiz" (`.about-story`), "3 Baskı Sistemi" (`.techniques-section`), manifesto alıntısı ve kurumsal Footer'a kesinlikle dokunma.

2) Kütüphanesiz WebGL1 "Waves" Shader Arka Planı (`website/js/about-shader.js`):
   - `.about-hero` içine `position: absolute; inset: 0; width: 100%; height: 100%; z-index: 0; pointer-events: none;` şeklinde konumlandırılmış bir `<canvas id="aboutHeroShader" aria-hidden="true"></canvas>` ekle.
   - Harici hiçbir kütüphane kullanmadan düz **WebGL1** bağlamında fullscreen triangle render et (`devicePixelRatio` en fazla `2` ile sınırla).
   - Aşağıdaki **21st.dev "Waves" fragment shader** kodunu birebir kullan; ancak JustPassionStudio renk hiyerarşisine ve WCAG AA (4,5:1+) kontrastına tam uyum için `u_colors[0..3]` sırasını **alttan (Sıcak Krem `#FEF3E2`) üste (Koyu Espresso `#2A1A0E`)** doğru besle:
     * `u_colors[0]` (alt — `#FEF3E2`, Hikâyemiz zeminiyle dikişsiz birleşim): `vec3(0.996, 0.953, 0.886)`
     * `u_colors[1]` (orta-alt — `#DFBA96`): `vec3(0.875, 0.729, 0.588)`
     * `u_colors[2]` (orta-üst — `#9B7657`): `vec3(0.608, 0.463, 0.341)`
     * `u_colors[3]` (üst — `#2A1A0E`, Koyu Espresso Header & başlık zemini): `vec3(0.165, 0.102, 0.055)`
     * Kalan `u_colors[4..7]` değerlerini `vec3(0.0)` olarak doldur.
   - Paketlenmiş uniform değerleri:
     * `u_scene = [width, height, seconds * -0.73, 4.0]`
     * `u_shape = [2.00, 0.54, 0.47, 0.04]`
     * `u_surface = [1.54, 1.16, 0.00, 1.00]`
     * `u_finish = [0.00, 0.21, 0.002, 0.10]`
     * `u_transform = [4012.0, 5.65, 0.12, 0.0]`
     * `u_space = [0.11, -0.19, 0.0, 0.0]`
     * `u_cursor = [0.0, 2.0, 0.65, 0.46]` (Cursor kapalı)
   - Kullanılacak kesin Fragment Shader (sadece `cursorMask` satırındaki operatör sözdizimini `u_cursorPresence * (1.0 - smoothstep(...))` şeklinde temiz tut):
     ```glsl
     #ifdef GL_FRAGMENT_PRECISION_HIGH
     precision highp float;
     #else
     precision mediump float;
     #endif

     uniform vec3 u_colors[8];
     uniform vec4 u_scene;
     uniform vec4 u_shape;
     uniform vec4 u_surface;
     uniform vec4 u_finish;
     uniform vec4 u_transform;
     uniform vec4 u_space;
     uniform vec4 u_cursor;

     #define u_resolution u_scene.xy
     #define u_time u_scene.z
     #define u_colorCount u_scene.w
     #define u_scale u_shape.x
     #define u_intensity u_shape.y
     #define u_paramA u_shape.z
     #define u_warp u_shape.w
     #define u_detail u_surface.x
     #define u_contrast u_surface.y
     #define u_brightness u_surface.z
     #define u_saturation u_surface.w
     #define u_hue u_finish.x
     #define u_vignette u_finish.y
     #define u_blur u_finish.z
     #define u_grain u_finish.w
     #ifdef GL_FRAGMENT_PRECISION_HIGH
     #define u_seed u_transform.x
     #else
     #define u_seed mod(u_transform.x, 31.0)
     #endif
     #define u_rotate u_transform.y
     #define u_drift u_transform.z
     #define u_oklab u_transform.w
     #define u_offset u_space.xy
     #define u_mouse u_space.zw
     #define u_cursorPresence u_cursor.x
     #define u_cursorEffect u_cursor.y
     #define u_cursorStrength u_cursor.z
     #define u_cursorRadius u_cursor.w

     float hash21(vec2 p) {
     #ifndef GL_FRAGMENT_PRECISION_HIGH
       p = mod(p, 31.0);
     #endif
       p = fract(p * vec2(234.34, 435.345));
       p += dot(p, p + 34.23);
       return fract(p.x * p.y);
     }

     float grainHash(vec2 p) {
       vec3 p3 = fract(vec3(p.xyx) * 0.1031);
       p3 += dot(p3, p3.yzx + 33.33);
       return fract((p3.x + p3.y) * p3.z);
     }

     float noise(vec2 p) {
       vec2 i = floor(p);
       vec2 f = fract(p);
       vec2 u = f * f * (3.0 - 2.0 * f);
       return mix(
         mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
         mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
         u.y);
     }

     float fbm(vec2 p) {
       float v = 0.0;
       float a = 0.5;
       for (int i = 0; i < 5; i++) {
         v += a * noise(p);
         p = p * 2.03 + vec2(17.0, 9.2);
         a *= 0.5;
       }
       return v;
     }

     vec3 srgbToLinear(vec3 c) {
       return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
     }
     vec3 linearToSrgb(vec3 c) {
       return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
     }
     vec3 linToOklab(vec3 c) {
       float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
       float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
       float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;
       l = pow(max(l, 0.0), 1.0 / 3.0);
       m = pow(max(m, 0.0), 1.0 / 3.0);
       s = pow(max(s, 0.0), 1.0 / 3.0);
       return vec3(
         0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
         1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
         0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s);
     }
     vec3 oklabToLin(vec3 c) {
       float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
       float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
       float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
       l = l * l * l; m = m * m * m; s = s * s * s;
       return vec3(
         4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
         -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
         -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s);
     }
     vec3 mixColour(vec3 a, vec3 b, float t) {
       if (u_oklab > 0.5) {
         vec3 la = linToOklab(srgbToLinear(a));
         vec3 lb = linToOklab(srgbToLinear(b));
         return clamp(linearToSrgb(oklabToLin(mix(la, lb, t))), 0.0, 1.0);
       }
       return mix(a, b, t);
     }

     vec3 palette(float x) {
       float n = max(u_colorCount - 1.0, 1.0);
       float f = clamp(x, 0.0, 1.0) * n;
       vec3 col = u_colors[0];
       for (int i = 0; i < 7; i++) {
         if (float(i) < n)
           col = mixColour(col, u_colors[i + 1], smoothstep(0.0, 1.0, clamp(f - float(i), 0.0, 1.0)));
       }
       return col;
     }

     vec3 hueRotate(vec3 col, float a) {
       const mat3 toYIQ = mat3(0.299, 0.596, 0.211, 0.587, -0.274, -0.523, 0.114, -0.322, 0.312);
       const mat3 toRGB = mat3(1.0, 1.0, 1.0, 0.956, -0.272, -1.106, 0.621, -0.647, 1.703);
       vec3 yiq = toYIQ * col;
       float ca = cos(a), sa = sin(a);
       yiq = vec3(yiq.x, yiq.y * ca - yiq.z * sa, yiq.y * sa + yiq.z * ca);
       return toRGB * yiq;
     }

     vec3 shade(vec2 uv, vec2 p, float t) {
       float y = uv.y
         + sin(uv.x * (3.0 + u_intensity * 9.0) + t * 0.8) * 0.08
         + (fbm(p * 2.0 + t * 0.1) - 0.5) * u_intensity * 0.6;
       return palette(y);
     }

     void main() {
       vec2 uv = gl_FragCoord.xy / u_resolution.xy;
       vec2 screenUv = uv;
       vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);
       float cursorMask = 0.0;

       if (u_cursorPresence > 0.001) {
         vec2 cursor = (0.5 * u_mouse * u_resolution.xy) / min(u_resolution.x, u_resolution.y);
         vec2 cursorDelta = p - cursor;
         if (u_cursorEffect < 0.5) {
           p += cursor * u_cursorPresence * u_cursorStrength * 0.55;
         } else {
           float cursorDistance = length(cursorDelta);
           vec2 cursorDirection = cursorDelta / max(cursorDistance, 0.0001);
           cursorMask = u_cursorPresence * (1.0 - smoothstep(0.0, u_cursorRadius, cursorDistance));
           if (u_cursorEffect < 1.5) {
             p -= cursorDirection * cursorMask * u_cursorStrength * 0.24;
           } else if (u_cursorEffect < 2.5) {
             float cursorAngle = cursorMask * u_cursorStrength * 2.2;
             float cc = cos(cursorAngle), cs = sin(cursorAngle);
             p = cursor + mat2(cc, -cs, cs, cc) * cursorDelta;
           } else if (u_cursorEffect < 3.5) {
             float ripple = sin(cursorDistance / max(u_cursorRadius, 0.001) * 18.0 - u_time * 5.0);
             p -= cursorDirection * ripple * cursorMask * u_cursorStrength * 0.07;
           }
         }
       }

       uv = p * min(u_resolution.x, u_resolution.y) / u_resolution.xy + 0.5;
       p *= u_scale;
       if (abs(u_rotate) > 0.0001) {
         float cr = cos(u_rotate), sr = sin(u_rotate);
         p = mat2(cr, -sr, sr, cr) * p;
       }
       p += u_offset;
       if (u_drift > 0.0001)
         p += u_drift * vec2(sin(u_time * 0.31), cos(u_time * 0.23));
       if (u_warp > 0.0) {
         p += u_warp * (vec2(fbm(p * u_detail + u_seed), fbm(p * u_detail + vec2(5.2, 1.3))) - 0.5);
       }
       vec3 col;
       if (u_blur > 0.0) {
         float e = u_blur;
         float pe = e * u_scale;
         vec2 uvE = vec2(e) * min(u_resolution.x, u_resolution.y) / u_resolution.xy;
         col  = shade(uv, p, u_time) * 0.36;
         col += shade(uv + vec2(uvE.x, 0.0), p + vec2(pe, 0.0), u_time) * 0.16;
         col += shade(uv - vec2(uvE.x, 0.0), p - vec2(pe, 0.0), u_time) * 0.16;
         col += shade(uv + vec2(0.0, uvE.y), p + vec2(0.0, pe), u_time) * 0.16;
         col += shade(uv - vec2(0.0, uvE.y), p - vec2(0.0, pe), u_time) * 0.16;
       } else {
         col = shade(uv, p, u_time);
       }
       if (abs(u_contrast - 1.0) > 0.0001)
         col = (col - 0.5) * u_contrast + 0.5;
       if (abs(u_saturation - 1.0) > 0.0001) {
         float luma = dot(col, vec3(0.299, 0.587, 0.114));
         col = mix(vec3(luma), col, u_saturation);
       }
       if (abs(u_hue) > 0.0001)
         col = hueRotate(col, u_hue);
       if (abs(u_brightness) > 0.0001)
         col += u_brightness;
       if (u_vignette > 0.0001) {
         float vd = length(screenUv - 0.5) * 1.41421356;
         col *= 1.0 - u_vignette * smoothstep(0.35, 1.0, vd);
       }
       if (u_cursorPresence > 0.001 && u_cursorEffect > 3.5)
         col += (vec3(0.18) + col * 0.12) * cursorMask * u_cursorStrength;
       if (u_grain > 0.0001)
         col += (grainHash(gl_FragCoord.xy + vec2(u_seed * 17.0, u_seed * 31.0)) - 0.5) * u_grain;
       gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
     }
     ```
   - Performans & Güvenlik:
     * Sekme gizliyken (`visibilitychange`) ve `.about-hero` görünüm alanı dışındayken (`IntersectionObserver`) `requestAnimationFrame` döngüsünü durdur.
     * `prefers-reduced-motion: reduce` aktifse animasyonu döndürme, yalnızca tek bir statik kare render et.
     * WebGL başlatılamazsa `.about-hero` üzerinde `linear-gradient(180deg, #2A1A0E 0%, #624B31 35%, #DFBA96 72%, #FEF3E2 100%)` CSS fallback görünsün.
   - Dikişsiz Alt Birleşim: `.about-hero::after` olarak en alttaki son `140px` yüksekliğinde `linear-gradient(to bottom, rgba(254, 243, 226, 0) 0%, #FEF3E2 100%)` ince bir sönümleme katmanı koy (canvas üstünde, içeriğin altında `z-index: 1`) ki dalga hareketi ne olursa olsun Hero'nun alt sınırı `#FEF3E2` "Hikâyemiz" zeminiyle %100 görünmez biçimde birleşsin.
   - Üst Kontrast Kalkanı: `.about-hero::before` olarak yalnızca üst `260px` alanında `linear-gradient(to bottom, rgba(42, 26, 14, 0.62) 0%, rgba(42, 26, 14, 0) 100%)` çok hafif bir üst gölge ekle (`z-index: 1`) ki Header linkleri ve H1 başlığı dalgalar hareket ederken dahi her an 4,5:1+ kontrastta net okunsun.

3) Dikey Editoryal Vitrin Yerleşimi (Karartmasız 16:9 Atölye Fotoğrafı):
   - `.about-hero-inner` (`position: relative; z-index: 2; max-width: 1180px; margin: 0 auto; padding: clamp(128px, 14vh, 168px) 24px 48px;`):
     * **Üst Tipografi Bloğu** (Sol hizalı veya dengeli 2 sütunlu üst başlık bloğu: solda `HAKKIMIZDA` üst etiketi + `Fraunces` H1 `Kumaşa karakter, tasarıma ` *`ömür`* ` katıyoruz.`, sağ alt hizasında 2–3 satırlık giriş açıklaması `JustPassionStudio, seri üretimin tekdüzeliğine karşı Bandırma'da kurulmuş bağımsız bir baskı ve nakış atölyesidir. Her parçayı kendi markamızın etiketi gibi özenle işliyoruz.` — mobilde alt alta).
     * **Alt 16:9 Editoryal Fotoğraf Çerçevesi (`.about-hero-showcase`):**
       - Üst tipografinin altında (`margin-top: clamp(32px, 5vw, 56px)`) `website/assets/images/about/about-hero.jpg` görselini `<figure>` içinde **hiç karartma veya renk filtresi OLMADAN**, tam `aspect-ratio: 16 / 9`, `width: 100%`, `object-fit: cover`, `border-radius: 20px`, ince sıcak çerçeve (`1px solid rgba(42, 26, 14, 0.12)`) ve derin sıcak gölge (`box-shadow: 0 28px 72px rgba(42, 26, 14, 0.22)`) ile sergile.
       - Hero görselinde `fetchpriority="high"` kullan, `loading="lazy"` KOYMA.
       - Fotoğrafın altında çok sade tek satırlık editoryal altyazı (`<figcaption>`): `Bandırma atölyesi — ağır gramajlı pamuk kalıplar, ısı presi ve nakış tezgâhı.`

4) Sabit/Kaydırılmış Header Kırpılma Hatasını Düzelt:
   - `website/css/style.css` içindeki `.site-header.is-scrolled` (veya sabit header) kurallarını incele; sayfa aşağı kaydırıldığında logonun ve "Teklif Al" butonunun üstten kesilmesine yol açan `top`, `transform`, `padding`, `height` veya `overflow` hatasını tespit edip düzelt. Header hem `index.html` hem `hakkimizda.html` üzerinde kaydırıldığında dikeyde tam ortalı ve kırpılmasız görünsün.
   - `hakkimizda.html` açılışında Header altındaki sert ince çizgiyi kaldır (`border-bottom: none` veya çok hafif `rgba(250, 240, 223, 0.08)`).

S - STYLE / GÖRSEL ÜSLUP
- Renk Paleti: Koyu Espresso (`#2A1A0E`), Sıcak Kahve/Kum (`#9B7657`, `#DFBA96`), Sıcak Krem (`#FEF3E2`), Yumuşak Krem Metin (`#FAF0DF`), Sıcak Kehribar italik vurgu.
- Saf siyah (`#000000`) ve saf beyaz (`#FFFFFF`) kullanma.
- Dergi / bağımsız butik tasarım stüdyosu estetiği: atmosferik hareketli doku üstte karakter verirken, 16:9 atölye fotoğrafı tamamen temiz, net ve gerçekçi kalır.

T - TONE / TON
- Sade, güven veren, abartısız ve zanaat odaklı atölye tonu.

A - AUDIENCE / HEDEF KİTLE
- Masaüstü ve mobil (390px / 320px) ziyaretçiler; markanın hem estetik vizyonunu hem gerçek atölye ortamını ilk ekranda pürüzsüz görmek isteyen kullanıcılar.

R - RESPONSE / ÇIKTI FORMATI
- `website/js/about-shader.js` dosyasını oluştur, `website/hakkimizda.html` ve `website/css/style.css` dosyalarını güncelle.
- Bu İSTEM 08-R1 metnini (tüm C-O-S-T-A-R başlıkları ve Sonuç Notu ile) `docs/istem-kitapcigi.md` dosyasının en altına ekle.
- Yanıtında yalnızca güncellenen/eklenen dosyaları, Header kırpılmasının nedenini ve nasıl düzeltildiğini 4–5 kısa maddede özetle.

SKILL KULLANIMI (Design DNA + Taste Skill + UI UX Pro Max)
- Design DNA: `design-dna.json` renk, tipografi ve gölge kurallarına tam uyum; shader renkleri marka paletine hizalı.
- Taste Skill: Atölye fotoğrafını asla karartmadan veya üstüne metin bindirmeden net bir vitrin gibi sun; çamurlu degrade ve sert bölüm geçişlerini tamamen yok et.
- UI UX Pro Max (danışman): Hareketli arka plan üzerinde WCAG AA (4,5:1+) metin kontrastını, `prefers-reduced-motion` desteğini, 320px/390px mobil taşmasızlığı ve Header dikey hizalamasını doğrula.

ÖZEL KISITLAR
- `website/index.html` içeriğine dokunma (yalnızca ortak `.is-scrolled` Header kırpılma düzeltmesi CSS'te güvenli biçimde uygulanacak).
- Harici kütüphane (Three.js, regl vb.) veya CDN ekleme; yalnızca saf WebGL1 + Vanilla JS kullan.
- Sayfa sonuna CTA bloğu ekleme.

KABUL KRİTERLERİ
- `hakkimizda.html` açıldığında arka planda akışkan, grenli WebGL1 "Waves" dokusu üstte koyu espressodan altta sıcak kreme (`#FEF3E2`) dikişsiz biçimde akmaktadır.
- `about-hero.jpg` fotoğrafı hiç karartılmadan, tam 16:9 oranında yumuşak köşeli editoryal çerçeve içinde net görünmektedir.
- Hero ile Hikâyemiz bölümü arasında sert çizgi, çamurlu bant veya kesik fotoğraf görüntüsü yoktur.
- Sayfa aşağı kaydırıldığında Header içindeki logo ve "Teklif Al" butonu dikeyde tam ortalıdır ve üstten kırpılmamaktadır.
- `prefers-reduced-motion: reduce` açıkken shader animasyonu durmakta, sekme gizliyken RAF çalışmamaktadır.

Sonuç notu: İlk sürümde (İstem 08) aydınlık atölye fotoğrafı koyu karartma altında çamurlaşmış, alt geçiş bandı görseli ortadan kesmiş ve kaydırılan Header üstten kırpılmıştı. İstem 08-R1 ile kütüphanesiz WebGL1 "Waves" shader arka planına geçilerek renk akışı üstten alta (#2A1A0E → #FEF3E2) hizalandı, 16:9 fotoğraf karartmasız editoryal vitrine alındı ve Header hizalaması düzeltildi.

## İSTEM 08-R1 (ikinci sürüm) — "Hakkımızda" Sayfası Revizyonu: Tüm Sayfaya Yayılan Modüler WebGL1 "Waves" Arka Planı, Editoryal Yüzeyler ve Header Düzeltmesi
**Parça:** Web sitesi / Front-end (`website/hakkimizda.html`, `website/css/style.css`, `website/js/waves-bg.js`)
**Araç:** Claude Code
**Tarih:** 15.12.2026

C - CONTEXT / BAĞLAM
İstem 08 ile oluşturulan `website/hakkimizda.html` sayfasında aydınlık `about-hero.jpg` fotoğrafı koyu karartma altında çamurlaşmış, Hero altındaki geçiş bandı görseli kesmiş ve kaydırılan Header üstten kırpılmıştır.
Bu revizyonda 21st.dev "Waves" WebGL1 shader arka planını yalnızca Hero'ya değil, `hakkimizda.html` sayfasının tamamına sabit (`position: fixed`) arka plan olarak yayıyor; aynı zamanda bu sistemi `website/js/waves-bg.js` olarak modülerleştirerek ilerideki alt sayfalarda (`urunler.html`, `galeri.html`, `iletisim.html`) tek satırla yeniden kullanılabilir hâle getiriyoruz.

O - OBJECTIVE / AMAÇ
1) Modüler, Tam Sayfa Sabit WebGL1 "Waves" Arka Plan Sistemi (`website/js/waves-bg.js`):
   - `hakkimizda.html` içinde `<body data-waves-bg>` özniteliği ekle ve `<script src="js/waves-bg.js" defer></script>` ile yükle.
   - `waves-bg.js`, yalnızca `document.body.hasAttribute('data-waves-bg')` olduğunda çalışsın; sayfanın en başına `<canvas class="waves-bg-canvas" aria-hidden="true"></canvas>` elementini (`position: fixed; inset: 0; width: 100%; height: 100%; z-index: 0; pointer-events: none;`) otomatik eklesin (böylece diğer sayfalarda da sadece `data-waves-bg` + script eklemek yeterli olsun).
   - Harici hiçbir kütüphane kullanmadan düz **WebGL1** bağlamında fullscreen triangle render et (`devicePixelRatio` en fazla `2` ile sınırla).
   - Renk paleti (`u_colors[0..3]`, alttan üste doğru sıcak krem/kum → karamel → koyu espresso akışı; böylece üstteki beyaz Header ve Hero başlığı her an yüksek kontrastta okunur):
     * `u_colors[0]` (`#F9F1E7`): `vec3(0.976, 0.945, 0.906)`
     * `u_colors[1]` (`#DFBA96`): `vec3(0.875, 0.729, 0.588)`
     * `u_colors[2]` (`#9B7657`): `vec3(0.608, 0.463, 0.341)`
     * `u_colors[3]` (`#2A1A0E` / `#4A3421` derin espresso): `vec3(0.220, 0.145, 0.090)`
     * `u_colors[4..7]`: `vec3(0.0)`
   - Paketlenmiş uniform değerleri:
     * `u_scene = [width, height, seconds * -0.73, 4.0]`
     * `u_shape = [2.00, 0.54, 0.47, 0.04]`
     * `u_surface = [1.54, 1.16, 0.00, 1.00]`
     * `u_finish = [0.00, 0.21, 0.002, 0.10]`
     * `u_transform = [4012.0, 5.65, 0.12, 0.0]`
     * `u_space = [0.11, -0.19, 0.0, 0.0]`
     * `u_cursor = [0.0, 2.0, 0.65, 0.46]` (Cursor kapalı)
   - Kullanılacak kesin Fragment Shader:
     ```glsl
     #ifdef GL_FRAGMENT_PRECISION_HIGH
     precision highp float;
     #else
     precision mediump float;
     #endif

     uniform vec3 u_colors[8];
     uniform vec4 u_scene;
     uniform vec4 u_shape;
     uniform vec4 u_surface;
     uniform vec4 u_finish;
     uniform vec4 u_transform;
     uniform vec4 u_space;
     uniform vec4 u_cursor;

     #define u_resolution u_scene.xy
     #define u_time u_scene.z
     #define u_colorCount u_scene.w
     #define u_scale u_shape.x
     #define u_intensity u_shape.y
     #define u_paramA u_shape.z
     #define u_warp u_shape.w
     #define u_detail u_surface.x
     #define u_contrast u_surface.y
     #define u_brightness u_surface.z
     #define u_saturation u_surface.w
     #define u_hue u_finish.x
     #define u_vignette u_finish.y
     #define u_blur u_finish.z
     #define u_grain u_finish.w
     #ifdef GL_FRAGMENT_PRECISION_HIGH
     #define u_seed u_transform.x
     #else
     #define u_seed mod(u_transform.x, 31.0)
     #endif
     #define u_rotate u_transform.y
     #define u_drift u_transform.z
     #define u_oklab u_transform.w
     #define u_offset u_space.xy
     #define u_mouse u_space.zw
     #define u_cursorPresence u_cursor.x
     #define u_cursorEffect u_cursor.y
     #define u_cursorStrength u_cursor.z
     #define u_cursorRadius u_cursor.w

     float hash21(vec2 p) {
     #ifndef GL_FRAGMENT_PRECISION_HIGH
       p = mod(p, 31.0);
     #endif
       p = fract(p * vec2(234.34, 435.345));
       p += dot(p, p + 34.23);
       return fract(p.x * p.y);
     }

     float grainHash(vec2 p) {
       vec3 p3 = fract(vec3(p.xyx) * 0.1031);
       p3 += dot(p3, p3.yzx + 33.33);
       return fract((p3.x + p3.y) * p3.z);
     }

     float noise(vec2 p) {
       vec2 i = floor(p);
       vec2 f = fract(p);
       vec2 u = f * f * (3.0 - 2.0 * f);
       return mix(
         mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
         mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
         u.y);
     }

     float fbm(vec2 p) {
       float v = 0.0;
       float a = 0.5;
       for (int i = 0; i < 5; i++) {
         v += a * noise(p);
         p = p * 2.03 + vec2(17.0, 9.2);
         a *= 0.5;
       }
       return v;
     }

     vec3 srgbToLinear(vec3 c) {
       return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
     }
     vec3 linearToSrgb(vec3 c) {
       return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
     }
     vec3 linToOklab(vec3 c) {
       float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
       float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
       float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;
       l = pow(max(l, 0.0), 1.0 / 3.0);
       m = pow(max(m, 0.0), 1.0 / 3.0);
       s = pow(max(s, 0.0), 1.0 / 3.0);
       return vec3(
         0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
         1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
         0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s);
     }
     vec3 oklabToLin(vec3 c) {
       float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
       float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
       float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
       l = l * l * l; m = m * m * m; s = s * s * s;
       return vec3(
         4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
         -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
         -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s);
     }
     vec3 mixColour(vec3 a, vec3 b, float t) {
       if (u_oklab > 0.5) {
         vec3 la = linToOklab(srgbToLinear(a));
         vec3 lb = linToOklab(srgbToLinear(b));
         return clamp(linearToSrgb(oklabToLin(mix(la, lb, t))), 0.0, 1.0);
       }
       return mix(a, b, t);
     }

     vec3 palette(float x) {
       float n = max(u_colorCount - 1.0, 1.0);
       float f = clamp(x, 0.0, 1.0) * n;
       vec3 col = u_colors[0];
       for (int i = 0; i < 7; i++) {
         if (float(i) < n)
           col = mixColour(col, u_colors[i + 1], smoothstep(0.0, 1.0, clamp(f - float(i), 0.0, 1.0)));
       }
       return col;
     }

     vec3 hueRotate(vec3 col, float a) {
       const mat3 toYIQ = mat3(0.299, 0.596, 0.211, 0.587, -0.274, -0.523, 0.114, -0.322, 0.312);
       const mat3 toRGB = mat3(1.0, 1.0, 1.0, 0.956, -0.272, -1.106, 0.621, -0.647, 1.703);
       vec3 yiq = toYIQ * col;
       float ca = cos(a), sa = sin(a);
       yiq = vec3(yiq.x, yiq.y * ca - yiq.z * sa, yiq.y * sa + yiq.z * ca);
       return toRGB * yiq;
     }

     vec3 shade(vec2 uv, vec2 p, float t) {
       float y = uv.y
         + sin(uv.x * (3.0 + u_intensity * 9.0) + t * 0.8) * 0.08
         + (fbm(p * 2.0 + t * 0.1) - 0.5) * u_intensity * 0.6;
       return palette(y);
     }

     void main() {
       vec2 uv = gl_FragCoord.xy / u_resolution.xy;
       vec2 screenUv = uv;
       vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);
       float cursorMask = 0.0;

       if (u_cursorPresence > 0.001) {
         vec2 cursor = (0.5 * u_mouse * u_resolution.xy) / min(u_resolution.x, u_resolution.y);
         vec2 cursorDelta = p - cursor;
         if (u_cursorEffect < 0.5) {
           p += cursor * u_cursorPresence * u_cursorStrength * 0.55;
         } else {
           float cursorDistance = length(cursorDelta);
           vec2 cursorDirection = cursorDelta / max(cursorDistance, 0.0001);
           cursorMask = u_cursorPresence * (1.0 - smoothstep(0.0, u_cursorRadius, cursorDistance));
           if (u_cursorEffect < 1.5) {
             p -= cursorDirection * cursorMask * u_cursorStrength * 0.24;
           } else if (u_cursorEffect < 2.5) {
             float cursorAngle = cursorMask * u_cursorStrength * 2.2;
             float cc = cos(cursorAngle), cs = sin(cursorAngle);
             p = cursor + mat2(cc, -cs, cs, cc) * cursorDelta;
           } else if (u_cursorEffect < 3.5) {
             float ripple = sin(cursorDistance / max(u_cursorRadius, 0.001) * 18.0 - u_time * 5.0);
             p -= cursorDirection * ripple * cursorMask * u_cursorStrength * 0.07;
           }
         }
       }

       uv = p * min(u_resolution.x, u_resolution.y) / u_resolution.xy + 0.5;
       p *= u_scale;
       if (abs(u_rotate) > 0.0001) {
         float cr = cos(u_rotate), sr = sin(u_rotate);
         p = mat2(cr, -sr, sr, cr) * p;
       }
       p += u_offset;
       if (u_drift > 0.0001)
         p += u_drift * vec2(sin(u_time * 0.31), cos(u_time * 0.23));
       if (u_warp > 0.0) {
         p += u_warp * (vec2(fbm(p * u_detail + u_seed), fbm(p * u_detail + vec2(5.2, 1.3))) - 0.5);
       }
       vec3 col;
       if (u_blur > 0.0) {
         float e = u_blur;
         float pe = e * u_scale;
         vec2 uvE = vec2(e) * min(u_resolution.x, u_resolution.y) / u_resolution.xy;
         col  = shade(uv, p, u_time) * 0.36;
         col += shade(uv + vec2(uvE.x, 0.0), p + vec2(pe, 0.0), u_time) * 0.16;
         col += shade(uv - vec2(uvE.x, 0.0), p - vec2(pe, 0.0), u_time) * 0.16;
         col += shade(uv + vec2(0.0, uvE.y), p + vec2(0.0, pe), u_time) * 0.16;
         col += shade(uv - vec2(0.0, uvE.y), p - vec2(0.0, pe), u_time) * 0.16;
       } else {
         col = shade(uv, p, u_time);
       }
       if (abs(u_contrast - 1.0) > 0.0001)
         col = (col - 0.5) * u_contrast + 0.5;
       if (abs(u_saturation - 1.0) > 0.0001) {
         float luma = dot(col, vec3(0.299, 0.587, 0.114));
         col = mix(vec3(luma), col, u_saturation);
       }
       if (abs(u_hue) > 0.0001)
         col = hueRotate(col, u_hue);
       if (abs(u_brightness) > 0.0001)
         col += u_brightness;
       if (u_vignette > 0.0001) {
         float vd = length(screenUv - 0.5) * 1.41421356;
         col *= 1.0 - u_vignette * smoothstep(0.35, 1.0, vd);
       }
       if (u_cursorPresence > 0.001 && u_cursorEffect > 3.5)
         col += (vec3(0.18) + col * 0.12) * cursorMask * u_cursorStrength;
       if (u_grain > 0.0001)
         col += (grainHash(gl_FragCoord.xy + vec2(u_seed * 17.0, u_seed * 31.0)) - 0.5) * u_grain;
       gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
     }
     ```
   - Performans & Güvenlik:
     * Sekme gizliyken (`visibilitychange`) `requestAnimationFrame` döngüsünü durdur, görünür olunca devam ettir.
     * `prefers-reduced-motion: reduce` aktifse animasyonu döndürme, yalnızca tek bir statik kare render et.
     * WebGL başlatılamazsa `body[data-waves-bg]` üzerinde `linear-gradient(180deg, #382517 0%, #9B7657 42%, #DFBA96 74%, #F9F1E7 100%)` sabit CSS fallback görünsün.
   - Tüm sayfa içeriği (`main`, `.site-header`, `.site-footer`) `position: relative; z-index: 1;` (Header en üstte) katmanında dursun; `.about-story`, `.techniques-section` ve manifesto bölümlerinin opak `#FEF3E2` zeminlerini kaldır (`background: transparent`) ki arkadaki akışkan "Waves" arka planı sayfanın tamamında kesintisiz hissedilsin.

2) Hero Yenilemesi (Karartmasız 16:9 Editoryal Vitrin):
   - Eski çamurlu arka plan görseli overlay'ini ve Hero altındaki ayrı geçiş bandını tamamen kaldır.
   - Üst kısım için `.about-hero::before` olarak yalnızca üstte çok hafif bir kontrast koruma katmanı (`linear-gradient(to bottom, rgba(42, 26, 14, 0.45) 0%, rgba(42, 26, 14, 0) 100%)`, yükseklik `280px`) uygula ki beyaz Header ve `Kumaşa karakter, tasarıma ömür katıyoruz.` başlığı her karede 4,5:1+ kontrastla net okunsun.
   - Üst tipografinin hemen altında (`margin-top: clamp(32px, 5vw, 56px)`) `website/assets/images/about/about-hero.jpg` görselini `<figure class="about-hero-showcase">` içinde **hiç karartma veya renk filtresi OLMADAN**, tam `aspect-ratio: 16 / 9`, `width: 100%`, `object-fit: cover`, `border-radius: 20px`, ince sıcak çerçeve (`1px solid rgba(254, 243, 226, 0.28)`) ve sıcak gölge (`box-shadow: 0 28px 72px rgba(42, 26, 14, 0.24)`) ile sergile (`fetchpriority="high"`, `loading="lazy"` YOK).

3) Dalgalı Arka Plan Üzerinde Kusursuz Okunabilir Editoryal Yüzeyler (`.waves-surface`):
   - `style.css` içine diğer sayfalarda da tekrar kullanılabilecek ortak bir `.waves-surface` sınıfı ekle: `background: rgba(254, 243, 226, 0.88); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border: 1px solid rgba(42, 26, 14, 0.10); border-radius: 24px; box-shadow: 0 20px 56px rgba(42, 26, 14, 0.10);`
   - **Hikâyemiz bölümü (`.about-story`):** İç konteyneri `.waves-surface` ile sar (`padding: clamp(32px, 5vw, 60px)`), böylece sağ/sol kenarlardan ve üst/alt boşluklardan dalgalı arka plan akarken koyu espresso hikâye metinleri ve 2 atölye fotoğrafı (`about-story.jpg`, `about-detail.jpg`) jilet gibi okunsun.
   - **3 Baskı Sistemi bölümü (`.techniques-section`):** Bölüm başlığını koyu espresso zemin/okuma kontrastına uygun şekilde (ör. sade `.waves-surface` başlık şeridi veya yüksek kontrastlı koyu espresso/krem tipografiyle) okunaklı kıl; 3 teknik kartının (`DTG`, `DTF`, `Özel Nakış`) yüzeyini `rgba(255, 249, 240, 0.92)` + `backdrop-filter: blur(14px)` yaparak arkadaki dalgalar üzerinde zarifçe yüzmelerini sağla.
   - **Manifesto alıntısı:** Sayfa sonunda yönlendirici CTA eklemeden, sade ve okunaklı bir `.waves-surface` (veya ince kenarlıklı sakin krem şerit) içinde tek cümlelik `Fraunces` italik manifesto ile kapat, ardından mevcut 4 sütunlu koyu espresso `.site-footer` gelsin.

4) Sabit/Kaydırılmış Header Kırpılma Hatasını Düzelt:
   - `website/css/style.css` içindeki `.site-header.is-scrolled` kurallarını incele; sayfa aşağı kaydırıldığında logonun ve "Teklif Al" butonunun üstten kesilmesine neden olan `top`, `transform`, `padding`, `height` veya `overflow` sorununu düzelt.
   - `hakkimizda.html` açılışında Header altındaki sert ince çizgiyi kaldır; kaydırıldığında (`.is-scrolled`) yarı saydam sıcak krem (`rgba(254, 243, 226, 0.92)` + `backdrop-filter: blur(14px)`) yüzeyle dikeyde tam ortalı ve kırpılmasız görünsün.

S - STYLE / GÖRSEL ÜSLUP
- Renk Paleti: Koyu Espresso (`#2A1A0E`), Sıcak Kahve/Kum (`#624B31`, `#9B7657`, `#DFBA96`), Sıcak Krem (`#FEF3E2`, `#F9F1E7`), Sıcak Fildişi Kart (`#FFF9F0`). Saf siyah (`#000000`) ve saf beyaz (`#FFFFFF`) kullanma.
- Atmosferik, grenli ve yaşayan arka plan üzerinde ferah, yarı saydam editoryal kağıt/cam yüzeyler; tüm fotoğraflar karartmasız ve gerçek renklerinde.

T - TONE / TON
- Modern bağımsız tasarım stüdyosu + zanaat atölyesi tonu; sakin, tutarlı ve güven veren.

A - AUDIENCE / HEDEF KİTLE
- Masaüstü ve mobil (390px / 320px) ziyaretçiler; markanın görsel kalitesini ve atölye şeffaflığını tek akışta deneyimlemek isteyen kullanıcılar.

R - RESPONSE / ÇIKTI FORMATI
- `website/js/waves-bg.js` dosyasını oluştur; `website/hakkimizda.html` ve `website/css/style.css` dosyalarını güncelle. (Eski `about-shader.js` varsa temizle.)
- Bu İSTEM 08-R1 metnini `docs/istem-kitapcigi.md` dosyasının en altına ekle.
- Yanıtında yalnızca güncellenen/eklenen dosyaları, diğer sayfalarda `waves-bg.js` kullanımını (1 satır) ve Header kırpılmasının nasıl düzeltildiğini kısa maddelerle özetle.

SKILL KULLANIMI (Design DNA + Taste Skill + UI UX Pro Max)
- Design DNA: `design-dna.json` renk, tipografi, köşe yarıçapı ve gölge kurallarına tam uyum; `waves-bg.js` ve `.waves-surface` tüm alt sayfalarda yeniden kullanılabilir ortak tasarım bileşeni olarak kurulur.
- Taste Skill: Atölye fotoğraflarını asla karartma; hareketli arka planı içerikle yarıştırmadan yarı saydam sıcak krem yüzeylerle dengeli bir derinlik katmanı hâline getir.
- UI UX Pro Max (danışman): Hareketli tam sayfa arka plan üzerinde her bölümde WCAG AA (4,5:1+) metin kontrastını, `prefers-reduced-motion` desteğini, 320px/390px mobil taşmasızlığı ve Header dikey hizalamasını doğrula.

ÖZEL KISITLAR
- `website/index.html` içeriğine dokunma (yalnızca ortak `.is-scrolled` Header kırpılma düzeltmesi CSS'te güvenli biçimde uygulanacak).
- Harici kütüphane (Three.js vb.) veya CDN ekleme; yalnızca saf WebGL1 + Vanilla JS kullan.
- Sayfa sonuna CTA bloğu ekleme.

KABUL KRİTERLERİ
- `hakkimizda.html` genelinde (Hero'dan Footer'a kadar) sabit, akışkan ve grenli WebGL1 "Waves" arka planı kesintisiz görünmektedir.
- `about-hero.jpg` fotoğrafı hiç karartılmadan, tam 16:9 oranında editoryal vitrin çerçevesinde net sergilenmektedir.
- Hikâyemiz, 3 Baskı Sistemi kartları ve manifesto alıntısı `.waves-surface` yarı saydam sıcak krem yüzeyler sayesinde hareketli arka plan üzerinde WCAG AA kontrastla jilet gibi okunmaktadır.
- `waves-bg.js` tamamen modülerdir; başka bir HTML sayfasına `data-waves-bg` + script eklendiğinde aynı arka plan ek kod gerekmeden çalışır.
- Sayfa aşağı kaydırıldığında Header içindeki logo ve "Teklif Al" butonu dikeyde tam ortalıdır ve üstten kırpılmamaktadır.
- `prefers-reduced-motion: reduce` açıkken animasyon durmakta, sekme gizliyken RAF çalışmamaktadır.

Sonuç notu: İlk sürümde (İstem 08) aydınlık atölye fotoğrafı koyu karartma altında çamurlaşmış, geçiş bandı görseli bölmüş ve kaydırılan Header üstten kırpılmıştı. İstem 08-R1 ile kütüphanesiz WebGL1 "Waves" shader arka planı modüler `waves-bg.js` olarak tüm sayfaya yayıldı, içerik blokları yarı saydam sıcak krem editoryal yüzeylere alındı, 16:9 fotoğraf karartmasız vitrine taşındı ve Header hizalaması düzeltildi.

## İSTEM 09 — "Ürünler & Kalıplar" Sayfası: Cam Yüzeyli Katalog, Sağdan Kayan Kalıp Detay Çekmecesi, Sipariş Hacimleri ve Şemalı Ölçü Rehberi
**Parça:** Web sitesi / Front-end (`website/urunler.html`, `website/css/style.css`, `website/js/products.js`)
**Araç:** Claude Code
**Tarih:** 18.12.2026

C - CONTEXT / BAĞLAM
JustPassionStudio web sitesinin ana sayfası (`website/index.html`) ve modüler WebGL1 "Waves" arka planına (`website/js/waves-bg.js`) sahip Hakkımızda sayfası (`website/hakkimizda.html`) tamamlanmıştır. Üst menüdeki "Ürünler" bağlantısı doğrudan `website/urunler.html` sayfasına gitmektedir.
Bu adımda, müşterilerin atölyedeki 6 temel giyim kalıbını kategoriye göre filtreleyebileceği, karta tıkladığında sağdan kayan modern detay çekmecesinde kalıp, renk, beden ve uyumlu baskı tekniğini inceleyip doğrudan teklif sayfasına geçebileceği, alt bölümde ise sipariş hacimlerini ve sekmeli ölçü rehberini görebileceği premium `urunler.html` sayfasını oluşturuyoruz.

O - OBJECTIVE / AMAÇ
`<body data-waves-bg>` ve `<script src="js/waves-bg.js" defer></script>` ile modüler WebGL1 "Waves" arka planını etkinleştir; mevcut ortak Header (`Ürünler` linki `aria-current="page"` ile aktif işaretli, kırpılmasız `.is-scrolled` davranışıyla) ve mevcut 4 sütunlu koyu espresso kurumsal Footer'ı koruyarak `website/urunler.html` içine sırasıyla şu 5 bölümü kur:

1) Koleksiyon Girişi ve Kategori Filtre Barı (`.products-hero`, `id="koleksiyon-giris"`):
   - Üstte yalnızca okunabilirliği garanti eden çok hafif üst kontrast koruma katmanı (`linear-gradient(to bottom, rgba(42, 26, 14, 0.48) 0%, rgba(42, 26, 14, 0) 100%)`).
   - Sol hizalı editoryal başlık bloğu:
     * Küçük üst etiket: `KOLEKSİYON`
     * Tek `<h1>` (`Fraunces`, büyük ve sıkı satır aralıklı): `Kumaşıyla konuşan ` *`kalıplar.`* (*"kalıplar."* sıcak kehribar vurgu)
     * Kısa alt açıklama: `Özenle seçilmiş %100 pamuklu kalıp koleksiyonu. Her parça baskı ve nakışta formunu koruyacak şekilde seçildi.`
   - Hemen altında yarı saydam buzlu cam filtre hapları (erişilebilir filtre butonları, `aria-pressed` destekli):
     * `Tümü` (varsayılan aktif — sıcak krem dolgu, koyu espresso metin, hafif parlama)
     * `Tişörtler`
     * `Sweatshirt & Hoodie`

2) 6 Kalıplı Modern Cam Katalog Grid'i (`.products-catalog`, `id="kaliplar"`):
   - Masaüstünde 2 sütunlu (geniş ve ferah yatay kartlar, `gap: 24px`), mobilde 1 sütunlu grid.
   - Kart estetiği: Yarı saydam buzlu cam yüzey, ince sıcak çerçeve (`1px solid rgba(254, 243, 226, 0.28)`), `border-radius: 20px`, `backdrop-filter: blur(16px)`, metin kontrastı her alanda en az WCAG AA 4,5:1 olacak şekilde ayarlı; hover'da yumuşak yükselme ve ince kehribar kenar vurgusu.
   - Her kartın iç yerleşimi:
     * Sol tarafta kare/hafif dikey, karartmasız ve filtresiz net ürün görseli (`website/assets/images/` içindeki mevcut 6 ürün görselini eşleştir, `border-radius: 14px`, anlamlı `alt` metinli).
     * Sağ tarafta: Kalıp adı (`Fraunces`), tek satır sade kumaş/kesim özeti, gerçekçi başlangıç fiyatı (`590 ₺'den başlayan`), tek satır baskı uyumluluk notu ve sağ altta zarif `İncele →` butonu.
   - **6 Gerçekçi Kalıp Verisi (JS veri dizisiyle yönetilsin, lorem ipsum yok, GSM/gramaj ibaresi yok):**
     1. **Regular Tişört** (`tisort`) — `%100 Penye Pamuk · Klasik Kesim` — `520 ₺'den başlayan` — Uyumluluk: `DTG · DTF · Nakış uyumlu` — Bedenler: `XS–3XL`
     2. **Oversize Tişört** (`tisort`) — `%100 Pamuk · Rahat Geniş Kesim` — `590 ₺'den başlayan` — Uyumluluk: `DTG · DTF · Nakış uyumlu` — Bedenler: `XS–3XL`
     3. **Polo Yaka** (`tisort`) — `Pike Pamuk · Klasik Yaka` — `690 ₺'den başlayan` — Uyumluluk: `En ideal: Özel Nakış · DTF` — Bedenler: `S–3XL`
     4. **Bisiklet Yaka Sweatshirt** (`sweatshirt`) — `3 İplik Şardonlu · Tok Doku` — `980 ₺'den başlayan` — Uyumluluk: `DTG · DTF · Nakış uyumlu` — Bedenler: `XS–3XL`
     5. **Kapüşonlu Hoodie** (`sweatshirt`) — `Çift Kat Kapüşon · Tok Doku` — `1.190 ₺'den başlayan` — Uyumluluk: `DTG · DTF · Nakış uyumlu` — Bedenler: `XS–3XL`
     6. **Fermuarlı Hoodie** (`sweatshirt`) — `Metal Fermuar · 3 İplik` — `1.290 ₺'den başlayan` — Uyumluluk: `En ideal: Özel Nakış · DTF` — Bedenler: `S–3XL`

3) Sağdan Kayan Kalıp Detay Çekmecesi (Slide-over Drawer — `.product-drawer`, `role="dialog"`, `aria-modal="true"`):
   - Herhangi bir ürün kartına veya `İncele →` butonuna tıklandığında arka planı hafifçe karartan bir backdrop ile sağdan yumuşakça kayarak açılır (genişlik masaüstünde `min(460px, 100vw)`, mobilde tam genişlik).
   - Zemin: Sıcak Krem buzlu cam (`rgba(254, 243, 226, 0.96)`, `backdrop-filter: blur(20px)`), metinler Koyu Espresso (`#2A1A0E`).
   - İçerik hiyerarşisi:
     * Üst bar: `KALIP DETAYI` etiketi + erişilebilir kapatma (`×`) butonu.
     * Kalıp başlığı (`Fraunces`) ve sade kumaş/kesim alt satırı.
     * Karartmasız büyük ürün görseli (`border-radius: 16px`).
     * Kısa, gerçekçi 2 cümlelik kalıp açıklaması (duruş, yaka ribanası, yıkama dayanıklılığı).
     * **Renk Seçenekleri:** 3–4 etkileşimli dairesel renk örneği (Espresso Kahve `#3B2618`, Kemik Krem `#F4ECDF`, Antrasit `#2F3134`, Taş) — tıklandığında seçili renk adı güncellenir.
     * **Beden Seçimi:** Etkileşimli yuvarlak beden hapları (`XS`, `S`, `M`, `L`, `XL`, `2XL`, `3XL`) — tıklandığında aktif seçili olur.
     * **Baskı Uyumluluğu Rozeti:** Minimalist inline SVG ikon + tek satırlık uyumluluk notu (ör. `DTG · DTF · Nakış uyumlu`).
     * Alt sabit aksiyon alanı: Güncel başlangıç fiyatı + tam genişlik koyu espresso (`#2A1A0E`) birincil buton: `Bu Kalıp İçin Teklif Al →` (seçilen kalıp, renk ve bedeni URL parametresiyle `teklif.html?kalip=...&renk=...&beden=...` adresine taşır).
   - Kapatma ve erişilebilirlik: `×` butonu, backdrop tıklaması ve `Escape` tuşuyla kapanır; açıldığında odak çekmeceye geçer, kapandığında tetikleyen karta geri döner (`prefers-reduced-motion` destekli).

4) Sipariş Hacimleri — 3'lü Premium Cam Kart Bölümü (`.volume-section`, `id="siparis-hacimleri"`):
   - **Not:** Kumaş seçenekleri/karşılaştırması bölümü KESİNLİKLE EKLEME.
   - Üst başlık: `SİPARİŞ HACİMLERİ` etiketi + `Fraunces` H2: `Tek Adetten Toplu Üretime.`
   - Masaüstünde 3 eşit sütun, mobilde 1 sütun premium buzlu cam kartlar (`border-radius: 20px`, ince sıcak kenarlık, derinlikli cam katmanı; ortadaki `10–49 Adet` kartında çok zarif sıcak kehribar kenar vurgusu):
     1. **`1–9 Adet`** — *Kişisel & Numune* — "Minimum adet sınırı yok. Tek bir özel parçada veya ön numunede aynı zanaat disiplini ve hassas işçilik." — Alt etiket hapı: `• Hızlı Baskı & Nakış`
     2. **`10–49 Adet`** — *Ekip & Butik Marka* — "Yaratıcı ekipler, topluluklar ve bağımsız markalar için optimize edilmiş kademeli adet ve kalıp avantajı." — Alt etiket hapı: `• Dijital Yerleşim Onayı`
     3. **`50+ Adet`** — *Kurumsal & Toplu Üretim* — "Üniversite kulüpleri, şirketler ve büyük projeler için özel atölye fiyatlandırması ve öncelikli üretim planlaması." — Alt etiket hapı: `• Numune Kontrolü`

5) Sekmeli Ölçü Rehberi, Kapanış CTA Şeridi ve Ortak Footer:
   - **Ölçü Rehberi (`.size-guide-section`, `id="olcu-rehberi"`):**
     * Üst başlık: `ÖLÇÜ REHBERİ` etiketi + `Fraunces` H2: `Doğru Kalıp, Doğru Beden.`
     * Tek bir geniş `.waves-surface` buzlu cam panel içinde:
       - Üstte 2 etkileşimli sekme (`role="tablist"`): `Tişört Kalıpları` (varsayılan aktif, `#2A1A0E` dolgu) ve `Sweatshirt & Hoodie`.
       - İçerik 2 sütunlu (masaüstünde sol %74 tablo / sağ %26 şema, mobilde alt alta; tablo 320px/390px ekranlarda kendi sarmalayıcısı içinde `overflow-x: auto` ile taşmadan kaydırılabilir):
         * Sol: `XS`, `S`, `M`, `L`, `XL`, `2XL`, `3XL` sütunları ile `Göğüs / En (cm)` ve `Boy (cm)` satırları. (Sekme değiştiğinde Tişört ve Sweatshirt/Hoodie ölçüleri JS ile anında güncellenir.)
         * Sağ: Minimalist ince çizgili **inline SVG** giysi ölçü şeması (`A (En)` ve `B (Boy)` ok işaretli, sekme değişince tişört/sweatshirt çizimi veya etiketi uyumlu görünür).
       - Tablo altında kısa italik not: *"Öneri: En sevdiğiniz kalıbı düz bir zemine serip ölçerek karşılaştırabilirsiniz. Oversize kalıplarda kendi bedeninizi tercih edebilirsiniz."*
   - **Sade Kapanış CTA Şeridi (`.products-cta-bar`):**
     * `.waves-surface` buzlu cam şerit içinde solda `Fraunces` başlık: `Kalıbını seçtiysen tasarımını konuşalım.`, sağda koyu espresso buton: `Teklif Al →` (`teklif.html`).
   - **Ortak Kurumsal Footer:** `index.html` ve `hakkimizda.html` ile birebir aynı 4 sütunlu koyu espresso `.site-footer`.

S - STYLE / GÖRSEL ÜSLUP
- Renk Paleti: Koyu Espresso (`#2A1A0E`), Sıcak Kahve/Kum (`#624B31`, `#9B7657`, `#DFBA96`), Sıcak Krem (`#FEF3E2`, `#F9F1E7`), Sıcak Fildişi (`#FFF9F0`), Sıcak Kehribar vurgu. Saf siyah (`#000000`) ve saf beyaz (`#FFFFFF`) kesinlikle kullanma.
- Tipografi: Başlıklar, kalıp adları ve hacim rakamları için `Fraunces`; açıklamalar, filtreler, tablo ve butonlar için `Plus Jakarta Sans`.
- Modern butik giyim e-ticaret & atölye estetiği: yaşayan WebGL1 "Waves" arka planı üzerinde katmanlı buzlu cam kartlar, karartmasız net ürün fotoğrafları ve akıcı mikro-etkileşimler.

T - TONE / TON
- Net, şeffaf, modern ve karar vermeyi kolaylaştıran premium atölye tonu; abartılı indirim/satış klişelerinden uzak.

A - AUDIENCE / HEDEF KİTLE
- Kendi tasarımını bastıracak bireysel kullanıcılar, üniversite kulüp yöneticileri ve küçük giyim markası kurucuları (masaüstü ve mobil 390px / 320px).

R - RESPONSE / ÇIKTI FORMATI
- Semantik HTML5 (`<header>`, `<main>`, `<section>`, `<article>`, `<aside>`/`role="dialog"`, `<table>`, `<footer>`) ile `website/urunler.html` dosyasını oluştur.
- Sayfa stillerini `website/css/style.css` dosyasına modüler biçimde ekle; kategori filtresi, sağdan kayan çekmece ve sekmeli ölçü rehberi mantığını `website/js/products.js` dosyasına yaz.
- Bu İSTEM 09 metnini (C-O-S-T-A-R, SKILL KULLANIMI, ÖZEL KISITLAR, KABUL KRİTERLERİ ve Sonuç Notu şablonuyla eksiksiz) `docs/istem-kitapcigi.md` dosyasının en altına ekle.
- Yanıtının sonunda yalnızca oluşturulan/güncellenen dosya yollarını, eşleştirilen 6 ürün görsel yolunu ve doğrulanan `#id` kimliklerini kısa maddelerle özetle.

SKILL KULLANIMI (Design DNA + Taste Skill + UI UX Pro Max)
- Design DNA: `design-dna.json` ve `docs/design-system.md` token'ları ile `waves-bg.js` / `.waves-surface` sistemini tüm sayfada birebir uygula.
- Taste Skill: Kumaş seçenekleri karşılaştırması ekleme; 3'lü Sipariş Hacimleri kartlarını ve 6 ürün kartını lüks butik giyim çizgisinde (ince kenarlık, dengeli boşluk, yüksek tipografik hiyerarşi) tasarla; ürün fotoğraflarına asla karartma bindirme.
- UI UX Pro Max (danışman): Buzlu cam kartlarda WCAG AA (4,5:1+) metin kontrastını, çekmece klavye erişilebilirliğini (`Escape`, odak yönetimi, görünür `:focus-visible`), 320px/390px ekranlarda sıfır yatay taşmayı ve `prefers-reduced-motion` desteğini denetle.

ÖZEL KISITLAR
- Sayfanın hiçbir yerinde `GSM` veya teknik gramaj ibaresi kullanma; yalnızca sade ve anlaşılır kumaş/kesim tanımları kullan.
- Mevcut `website/index.html` ve `website/hakkimizda.html` dosyalarına dokunma.
- Kumaş seçenekleri / kumaş kademesi karşılaştırma bölümü EKLEME.
- Harici kütüphane, ikon paketi veya CDN ekleme; yalnızca saf HTML, CSS, Vanilla JS ve inline SVG kullan.
- Logoyu yeniden çizme veya oranını değiştirme.
- Backend kurma; siteyi yayına alma.

KABUL KRİTERLERİ
- `website/urunler.html` üzerinde `waves-bg.js` akışkan arka planı, ortak Header (`Ürünler` aktif) ve 4 sütunlu Footer kusursuz çalışmaktadır.
- Sayfada tek bir `<h1>` vardır; 6 gerçekçi giyim kalıbı (`Tümü`, `Tişörtler`, `Sweatshirt & Hoodie`) filtresiyle anında süzülmektedir ve hiçbir yerde GSM/gramaj ibaresi geçmemektedir.
- Herhangi bir kalıp kartına tıklandığında sağdan kayan detay çekmecesi açılmakta; renk/beden seçilebilmekte, `Bu Kalıp İçin Teklif Al →` linki seçili parametrelerle `teklif.html` sayfasına yönlenmekte ve `Escape`/backdrop/`×` ile sorunsuz kapanmaktadır.
- Alt bölümde 3'lü premium Sipariş Hacimleri kartları, 2 sekmeli ve inline SVG şemalı Ölçü Rehberi ve kapanış CTA şeridi yer almaktadır (kumaş seçenekleri bloğu yoktur).
- 390px ve 320px mobil ekranlarda yatay taşma yoktur, tüm görsellerde anlamlı `alt` metni vardır ve klavye odağı görünürdür.

Sonuç notu: İlk tarayıcı kontrolünde girişteki metin gölgesi ilk sıradaki ürün fotoğraflarının üstüne biniyor, 4:5 kırpım da kıyafetlerin etek ucunu kesiyordu; katalog gölgenin üstüne alındı, kırpım ortalandı. Koyu cam %74'ten %80 opaklığa çıkarılarak en açık dalgada da 4,5:1 kontrast sağlandı, filtre ve sekme hapları 390px'te tek satıra sığdırıldı.


## İSTEM 10 — Just AI Stüdyo Yenilemesi: Ön/Arka Yüz, Fareyle Konumlandırma, Baskı Türü, Temel Renkler ve Bisiklet Yaka Güncellemesi

Parça: Web sitesi / Front-end + Node sunucu (`sunucu/just-ai.mjs`)
Araç: Claude Code
Tarih: 22.12.2026

C - CONTEXT / BAĞLAM
Yedi sayfalık klasik HTML/CSS/Vanilla JS sitesi ve paketsiz Node sunucusu (ücretsiz Gemini Flash ile vektör SVG) çalışır durumdadır. `tasarla.html`, kullanıcıyı yormayan bir "Atölye Prova Masası"na yükseltilir. Ön ve arka stüdyo fotoğrafları `website/assets/images/rail/` klasöründedir. Ücretsiz kalması kesin şarttır.

O - OBJECTIVE / AMAÇ
1. Hero üst etiketi `BANDIRMA · ATÖLYE PROVA MASASI` olur; `h1` ("Sen anlat, o çizsin.") korunur.
2. Sol panel tam 4 adımdır: `01 Fikrini anlat` (metin, 4 hızlı fikir, `Tasarımı Çiz`), `02 Baskı türü` (Epson DTG Baskı, DTF Baskı, Özel Nakış), `03 Kalıbını seç` (6 kalıp), `04 Temel kumaş rengi` (Beyaz `#FAF9F6`, Kemik Krem `#F4ECDF`, Espresso Kahve `#3B2618`, Antrasit `#2F3134`, Siyah `#17181A`).
3. Bisiklet yaka kalıbın İngilizce adı bütün projeden kalkar; yerine `Bisiklet Yaka Sweatshirt` (`bisiklet-yaka-sweatshirt`) gelir.
4. "Taş" rengi "Beyaz" ile değişir, "Renkleri değiştir" çipi kalkar. Çamurlaştıran filtre yerine doğal tonlama ve net renk adı kullanılır.
5. Sahnenin üstünde Ön Yüz / Arka Yüz sekmesi olur; her kalıbın her yüzü için ayrı güvenli baskı alanı tanımlanır. Fermuarlı Hoodie ve Polo Yaka ön yüzünde hızlı konumlar Sol Göğüs ve Sağ Göğüs'tür.
6. Tasarım Pointer Events ile taşınır, sağ alt köşeden oran korunarak %28–%96 arasında boyutlanır. Altında hızlı konum, − / +, canlı ölçek ve Sıfırla bulunur. Klavyede ok, + ve − çalışır.
7. Baskı türü, yüz ve kumaş rengi sunucu istemine girer. Özel Nakış ve %62 üstü ölçekte atölye uyarısı çıkar. Varsayılan model `gemini-2.5-flash` olur, Bölüm B'deki CO-STAR sistem talimatı uygulanır. WhatsApp mesajı Ürün, Temel Renk, Baskı Türü, Yüz, Ölçek ve Tasarım Adı içerir.

S - STYLE / ÜSLUP
Warm Tactile Print Atelier: yalnızca `tokens.css` değişkenleri ve onaylı sıcak palet; Fraunces + Plus Jakarta Sans. Saf siyah, mor/mavi degrade ve görsel kalabalık yok.

T - TONE / TON
Sakin, mimari, güven veren, zanaat odaklı Türkçe. Satış klişesi, gramaj ve ünlem yok.

A - AUDIENCE / HEDEF KİTLE
Markası, topluluğu veya koleksiyonu için tasarım yapan masaüstü, mobil ve ekran okuyucu kullanıcıları.

R - RESPONSE / ÇIKTI
Güncel `tasarla.html`, `urunler.html`, `products.js`, `tasarla.js`, `just-ai-ornek.js`, `style.css`, `sunucu/just-ai.mjs`; bu kayıt; kontrol çıktısı ve kabul listesi. Bölüm B'nin (sistem talimatı) tam metni `docs/just-ai-istemler.md` içindedir.

ÖZEL KISITLAR
- Ücretli model, npm paketi veya arayüz kütüphanesi eklenmez; logo dosyalarına dokunulmaz; anahtar yalnızca `.env` dosyasındadır.

KABUL KRİTERLERİ
- Eski üst etiket, "Dokun ve giydir" ve "Renkleri değiştir" yok; bisiklet yaka kalıbın eski adı projede 0 eşleşme verir; 5 temel renk vardır, "Taş" yoktur.
- Üç baskı türü seçilir, nakış uyarısı çalışır; Ön/Arka Yüz geçer; tasarım fermuar ve düğme üstüne taşmaz.
- Fare, dokunma ve klavyeyle taşıma ve %28–%96 boyutlandırma çalışır.
- Canlı mod ve anahtarsız örnek mod çalışır; `node tools/site-kontrol.mjs` hatasız geçer.

Sonuç notu: Stüdyo fotoğraflarının ön yüzünde hazır amblemler olduğu için müşterinin tasarımı üst üste biniyordu; asıllara dokunmadan altı amblemsiz kopya (`rail/*-on-bos.webp`) üretildi. Koyu fotoğrafta "Beyaz" hafif bir tonla gösterilemediğinden tek bir SVG renk matrisi, kumaşın ışığını koruyup yalnızca rengini taşır; altı kalıbın iki yüzü beş renkte denendi. Google, 1 Aralık 2026'dan beri `gemini-2.5-flash` isteklerini ücretsiz `gemini-3.5-flash-lite` modeline yönlendiriyor; yedek listesi de ücretsiz modellerden oluşur. "Tarzını seç" adımı kalktı, örnek modda üslubu baskı türü belirler.


## İSTEM 11 — Galeri Sayfası: Üç Seçkili Premium Lookbook ve Büyük Görsel Penceresi

Parça: Web sitesi / Görsel üretimi + Front-end (`website/galeri.html`)
Araç: Gemini (Neon, düşünme düzeyi Orta) + Claude Code
Tarih: 24.12.2026

C - CONTEXT / BAĞLAM
Yedi sayfalık klasik HTML/CSS/Vanilla JS sitesinde `galeri.html` hâlâ yer tutucudur. Ana sayfa koyu espresso tonlu, editoryal bir dile geçmiştir. Atölyenin kendi ürün çekimleri henüz yoktur; bu yüzden kareler yapay zekâ ile üretilir.

O - OBJECTIVE / AMAÇ
1. Tek fon ve tek ışıkta, aynı çekimden çıkmış gibi duran on kare üretilir: bir kapak ve dokuz tasarım. Promptlar `docs/gorsel-prompt-listesi.md` §5'tedir.
2. Sayfa bir kapakla açılır (`h1`: "Kumaşa geçmiş fikirler"), ardından üç seçki gelir: Minimal, Okul Toplulukları, Sanatsal Baskılar. Her seçkide üç tasarım vardır.
3. Kareler eşit kart ızgarasına dizilmez; dergi düzeninde farklı boyutlarla yerleşir ve her seçkinin yerleşimi farklıdır.
4. Her karenin altında tasarımın adı, ürün ve baskı tekniği görünür; bilgi yalnızca fareyle üzerine gelince çıkmaz.
5. Kareye tıklanınca büyük görsel penceresi açılır: önceki / sonraki, ok tuşları, Esc, WhatsApp'tan teklif ve "Bu kalıpla tasarla" (kalıp, kumaş rengi ve baskı türü `tasarla.html`'de seçili gelir).
6. Sayfa Just AI ve WhatsApp'tan teklif çağrısıyla biter.

S - STYLE / ÜSLUP
Koyu Espresso zemin, çerçevesiz fotoğraflar, bol boşluk. Yalnızca `tokens.css` değişkenleri; Fraunces + Plus Jakarta Sans. Kart kutusu, süs çizgisi, filtre çubuğu ve kalabalık yok.

T - TONE / TON
Sakin, kendinden emin, kısa Türkçe cümleler. Satış klişesi, gramaj ve ünlem yok.

A - AUDIENCE / HEDEF KİTLE
Toplulukları için ortak kıyafet arayan öğrenciler, kendi koleksiyonunu hazırlayan tasarımcılar ve kaliteyi görerek karar veren müşteriler.

R - RESPONSE / ÇIKTI
`website/assets/images/galeri/` içinde on kare ve WebP sürümleri, güncel `galeri.html`, `style.css` §8j, `tasarla.js`, yeni `js/galeri.js`; bu kayıt ve kontrol çıktısı.

ÖZEL KISITLAR
- Kıyafetlerin üstünde yazı, rakam ve logo olmaz; hazır çizim gibi duran kare kullanılmaz, yeniden üretilir.
- Kola ve bileğe nakış veya baskı gösterilmez; atölye bu işi yapmaz.
- Kareler müşteri işi gibi sunulmaz, gerçek okul veya kulüp adı yazılmaz. Ücretli servis ve kütüphane eklenmez.

KABUL KRİTERLERİ
- On kare aynı ışık ve fonda, baskılar kumaşın kıvrımını izler, yazı içermez.
- Kapak yazısı masaüstünde fotoğraftaki kişilerin üstüne binmez; mobilde okunur.
- Pencere fare, dokunma ve klavyeyle çalışır, kapanınca odak kareye döner; JavaScript yoksa kare büyük görseli açar.
- `node tools/site-kontrol.mjs` 320, 390, 768 ve 1440 pikselde hatasız geçer.

Sonuç notu: Kürek karesinin üstünde "KÜREK" yazan ilk hâli ile perde desenli tiyatro karesi premium durmadığı için atıldı; yerlerine yukarıdan görünen yarış kayığı ve tek çizgiyle çizilmiş iki yüz üretildi. Dikdörtgen liman baskısı da balıkçıl çizimiyle değişti. İlk denemede kapak başlığı krem tişörtün üstüne biniyordu; kapak kırpılmadan gösterildi, yazı kişilerin solundaki boş zemine sığdırıldı. Mobil kapak iki kişiyi de içine alacak biçimde ayrı kırpıldı ve başlık fotoğrafın altına indi. Kürek çiziminde altı kişiye dört çift kürek düşüyordu; dört kürekçi ve sekiz kürekle yeniden üretildi. Teklif formu henüz hazır olmadığı için galerinin teklif düğmeleri WhatsApp'a gider. Geri bildirimle üç kare daha değişti: bilekteki kırlangıç göğsün ortasına, koldaki zeytin dalı sırta alındı; çizgi ve noktalı "Ufuk" tişörtünün yerine tek bir gelincik çizimi geldi. İşaretlenen son dört yerde kapak, birbirine bakan iki turnayla bir çift konseptine dönüştü; satranç atının yerini astronomi için dolunay, kayığın yerini dağcılık için zirve rotası aldı; kapaktaki temsilî notu kaldırıldı. Büyük görsel penceresi yeniden tasarlandı: tıklanan kare yerinden büyüyerek tam ekran sahneye dönüşür (View Transitions), fotoğrafın kenarları kendi bulanık zemininde erir, adın altına kiremit bir dikiş atılır; kısa hikâye, kalıp, teknik ve kumaş rengi eklendi, "Temsilî görsel" yazısı kaldırıldı, düğmeler korundu.

---

## İSTEM 12 — Just AI: Çizgiden Gerçek Görsele

Parça: Yapay zekâ uygulaması (`tasarla.html` + `sunucu/just-ai.mjs`)
Araç: Claude Code
Tarih: 24.12.2026

C - CONTEXT / BAĞLAM
Just AI, müşterinin fikrini ücretsiz Gemini metin modeline SVG kodu olarak çizdiriyor. Çizimler basit kalıyor ve premium markaya yakışmıyor. Gemini'nin görsel modelleri ücretsiz API katmanında yok. Uygulamanın ücretsiz kalması kesin şarttır.

O - OBJECTIVE / AMAÇ
1. Müşteri ne yazarsa ona özel, baskı kalitesinde gerçek görsel üretilir: Gemini fikri çizim tarifine çevirir, Cloudflare Workers AI üzerindeki FLUX.2 klein 4B görseli üretir.
2. Düz zemin tarayıcıda otomatik silinir; tasarım seçilen ürünün üstüne şeffaf oturur.
3. Türkçe yazı görsel modeline çizdirilmez, sitenin yazı tipleriyle ayrı katman olarak eklenir.
4. Düzeltme isteği önceki görselin üstünde çalışır. Yalnızca yazı değişiyorsa görsel hakkı harcanmaz.
5. Cloudflare bağlı değilse, hak dolduysa ya da servis yanıt vermezse nedeni yazılır ve SVG yolu devreye girer.

S - STYLE / ÜSLUP
Gravür, Japon ahşap baskı, linol, retro serigrafi gibi fikre yakışan tek bir illüstrasyon dili; 3-5 renk; dikdörtgen kutu değil açık siluet. Sayfanın mevcut düzeni korunur.

T - TONE / TON
Sakin, güven veren, zanaat odaklı Türkçe. Satış klişesi ve ünlem yok.

A - AUDIENCE / HEDEF KİTLE
Tasarım bilmeyen müşteriler, topluluklar, küçük markalar ve dersteki jüri.

R - RESPONSE / ÇIKTI
`sunucu/just-ai.mjs`, yeni `website/js/just-ai-gorsel.js`, `tasarla.js`, `tasarla.html`, `style.css`, `.env.example`; güncel `docs/just-ai-istemler.md`, README ve rapor; yeniden paketlenmiş `JustAI.exe`.

KABUL KRİTERLERİ
- Ücretli model, servis veya npm paketi yok; anahtarlar kodda ve depoda yok.
- Zemin izi ve beyaz hâle görünmez; Türkçe harfler eksiksizdir.
- PNG 3000 × 3600 piksel ve şeffaf iner; gerçek görselde SVG düğmesi görünmez.
- Hak dolması ve yanlış jeton durumunda müşteri boş ekran görmez.
- `node tools/site-kontrol.mjs tasarla.html` hatasız geçer.

Sonuç notu: Kabul maddeleri yerelde sağlandı. Uygulama gerçek Cloudflare hesabıyla uçtan uca denendi: dört yeni tasarım ve bir düzeltme, istek başına yaklaşık 6-18 saniyede geldi. İlk denemede model baskı yerine hoodie çizdiği için giysi sözcükleri tariften ayıklanıyor. "Martı ekle" düzeltmesinde yazının ilk hâline dönmesi üzerine, müşteri yazıdan söz etmedikçe yazıyı koruyan kural eklendi.

---

## İSTEM 13 — İletişim Sayfası ve Mesaj Formu

Parça: Web sitesi, ön yüz ve arka yüz (`iletisim.html` + `sunucu/iletisim.mjs`)
Araç: Claude Code
Tarih: 24.12.2026

C - CONTEXT / BAĞLAM
`iletisim.html` iskelet hâlindeydi: bilgiler düz liste, konum bölümü boş kutu, form yoktu. Final ödevi her formun gerçekten bir yere gitmesini, mesajın veritabanına yazılmasını ve atölyenin e-postasına düşmesini istiyor. CRM aynı veritabanını okuyacak.

O - OBJECTIVE / AMAÇ
1. Sayfa kısa ve sade olsun: tek başlık, bir form, bir iletişim kartı.
2. Form ad, e-posta, konu ve mesaj alır; KVKK aydınlatma metni ve onay kutusu vardır.
3. `POST /api/iletisim` bilgileri denetler, SQLite veritabanındaki `mesajlar` tablosuna yazar ve kayıt numarası verir.
4. Gmail uygulama şifresi girilince mesaj atölyenin kutusuna da düşer.
5. Gizli tuzak alanı ve saatlik sınır spam'i keser.

S - STYLE / ÜSLUP
Hakkımızda, Ürünler ve Just AI sayfalarındaki dalgalı zemin ile krem yüzeyler; var olan form alanı görünümü. Yeni renk yok.

T - TONE / TON
Basit, sıcak, kısa cümleler. "Sen" dili, ünlem ve satış klişesi yok.

A - AUDIENCE / HEDEF KİTLE
Çoğu telefondan giren müşteriler, topluluklar, küçük markalar ve dersteki jüri.

R - RESPONSE / ÇIKTI
`website/iletisim.html`, `website/js/iletisim.js`, `style.css`, `sunucu/iletisim.mjs`, `sunucu/just-ai.mjs` içindeki adres, `database/schema.sql`, `.env.example`.

KABUL KRİTERLERİ
- Onay yalnızca mesaj veritabanına yazıldıysa ve kayıt numarasıyla görünür.
- Denetim hem tarayıcıda hem sunucuda yapılır; her hata alanın altında Türkçe yazar.
- Sunucuya ulaşılamazsa yazılanlar silinmez, WhatsApp'tan gönderme seçeneği çıkar.
- Veritabanı dosyası ve anahtarlar depoya girmez; npm paketi ve ücretli servis yok.
- Bilinmeyen adres ve unvan uydurulmaz.
- `node tools/site-kontrol.mjs iletisim.html` hatasız geçer.

Sonuç notu: Sayfa bir başlık, bir form ve bir iletişim kartına indi; boş konum bölümü kaldırıldı. Sunucu 13 denemeden geçti: kayıt, boş ve hatalı alanlar, KVKK onayı, tuzak alanı, saatlik sınır ve e-posta servisi çökse de kaydın kalması. E-posta önce Resend ile tasarlandı, ek hesap istememesi için Gmail uygulama şifresine çevrildi; sahte posta sunucusuyla, ardından gerçek Gmail hesabıyla sınandı: formdan gönderilen M-1001 numaralı deneme mesajı gelen kutusuna düştü. Sitedeki e-posta adresi yeni açılan justpassionstudio.ban@gmail.com oldu. İlk hâli gözden geçirilince üst cümleye WhatsApp bağlantısı eklendi, KVKK metni onay kutusunun üstüne alınıp genişletildi, çakışan konu adları ayrıldı ve yedi sayfanın footer'ındaki KVKK bağlantısı bu metne bağlandı. `JustAI.exe` müşterinin bilgisayarında çalıştığı için form orada kapalıdır. İşletme sahibinin isteğiyle adres "Bandırma / Balıkesir" olarak yazıldı, yanına Bandırma'yı açan "Haritada göster" bağlantısı kondu. KVKK metni tamamlandı: saklama süresi en fazla 1 yıldır ve sunucu süresi dolan mesajları kendisi siler.

## İSTEM 14 — Teklif Formu

Parça: Web sitesi, ön yüz ve arka yüz (`teklif.html` + `sunucu/teklif.mjs`)
Araç: Claude Code
Tarih: 25.12.2026

C - CONTEXT / BAĞLAM
`teklif.html` iskelet hâlindeydi ve "gönderim yapılamaz" yazıyordu. Oysa sitenin her sayfasındaki "Teklif Al" düğmesi ve ürün çekmecesi buraya geliyor; çekmece kalıp, renk ve bedeni adresle taşıyor.

O - OBJECTIVE / AMAÇ
1. Müşteri beş kısa adımda kalıp, renk, beden bazında adet, baskı türü ve iletişim bilgisini versin.
2. Çekmeceden gelen seçim hazır gelsin.
3. Yandaki özet, seçilen kalıbı seçilen renkte göstersin.
4. `POST /api/teklif` bilgileri denetler, `teklifler` ve `teklif_bedenleri` tablolarına yazar, kayıt numarası verir, atölyenin Gmail kutusuna haber düşer.

S - STYLE / ÜSLUP
İletişim sayfasının dalgalı zemini ve formu, Just AI sayfasının seçim kartları. Yeni renk yok.

T - TONE / TON
Basit, kısa cümleler. "Sen" dili, ünlem ve satış klişesi yok.

A - AUDIENCE / HEDEF KİTLE
Çoğu telefondan giren tek ürün müşterileri, öğrenci kulüpleri, küçük markalar ve dersteki jüri.

R - RESPONSE / ÇIKTI
`website/teklif.html`, `website/js/teklif.js`, `website/js/urun-tonu.js`, `style.css`, `sunucu/teklif.mjs`, `database/schema.sql`.

KABUL KRİTERLERİ
- Ürün adı, fiyat, renk ve bedenler `products.js`'ten okunur, ikinci kopya tutulmaz.
- Kalıbın üretilmediği beden seçilemez.
- Onay yalnızca talep kaydedildiyse ve kayıt numarasıyla görünür; sunucuya ulaşılamazsa seçimler WhatsApp mesajına taşınır.
- Süre, indirim ve kesin fiyat sözü verilmez.
- `node tools/site-kontrol.mjs` yedi sayfada hatasız geçer.

Sonuç notu: Sayfa beş adımlık bir form ve canlı bir özet kartı oldu. Sunucu 33 denemeden geçti: kayıt, hatalı ve eksik alanlar, üretilmeyen beden, geçersiz tarih, tuzak alanı, saatlik sınır, 1 yıllık silme ve e-posta düşse de kaydın kalması. İlk hâli gözden geçirilince ölçü rehberinden dönünce adetlerin silindiği görüldü; ürün seçimi artık sekme açık kaldıkça saklanıyor (kişisel bilgi saklanmaz). Kalıp kartları seçilen renge boyanıyor, telefonda fiyat düğmenin üstünde de yazıyor, Polo Yaka ve Fermuarlı Hoodie için DTG seçilirse nakış ya da DTF öneriliyor. Kumaş boyama kodu Just AI ile ortak dosyaya alındı. Tasarım dosyası formdan yüklenmez; kayıttan sonra WhatsApp'tan, kayıt numarasıyla gönderilir. `JustAI.exe` içinde form kapalıdır.

---

## İSTEM 15 — CRM Proje Talimatı

Parça: CRM, Adım 00 (proje talimatı)
Araç: Claude Code
Tarih: 25.12.2026

Talimat, projenin ayarlarına kaydedilen hâliyle aşağıdadır.

```text
JUSTPASSIONSTUDIO CRM · PROJE TALİMATI

C - BAĞLAM
JustPassionStudio, Bandırma'da tişört ve sweatshirt üzerine DTG baskı, DTF baskı ve özel nakış yapan bir atölyedir. Müşterileri tek ürün isteyen kişiler, öğrenci toplulukları, küçük markalar ve kurumlardır. Müşteri atölyeyi sosyal medyada ya da sitede görür, siteden teklif ister veya mesaj yazar. Teklif onaylanırsa sipariş olur. Müşteri yeniden sipariş verirse ilişki sürer.
Bu depo, YBS3159 dersinin final projesidir. Yedi sayfalık site, teklif ve iletişim formları ve Just AI tasarım aracı çalışıyor. Sırada CRM (müşteri ilişkileri yönetimi) var.
Derste kurulan MOLO restoran CRM'i yöntem örneğidir. Adımlarını ve kurallarını uygula, restoran adlarını ve rakamlarını kopyalama. Bizde rezervasyonun karşılığı teklif, menünün karşılığı ürün kataloğudur (website/js/products.js).

O - AMAÇ
Atölye sahibinin her sabah açıp "dün ne oldu, bugün kimi aramalıyım?" sorusunun yanıtını bulduğu, çalışan bir CRM prototipi kur. CRM, siteyle aynı SQLite veritabanını kullanır (database/justpassion.db).
Altın kural: Sitede gönderilen teklif ya da mesaj, CRM yenilenince görünür.

S - BİÇİM
- Önce depodaki CLAUDE.md dosyasını oku.
- Saf HTML, CSS ve JavaScript kullan. Sunucuda Node 22.13 veya üstü ve Node'un içindeki node:sqlite var. npm paketi, derleme adımı, dış kütüphane ve ücretli servis ekleme.
- Derste React önerildi, final yönergesi araç seçimini serbest bırakıyor. Var olan sunucu ve veritabanıyla tek parça kalmak için bu yolu seçtik.
- Klasörler: crm/ panelin sayfası ve ortak parçaları, crm/moduller/ ekranlar, sunucu/crm/kurallar/ iş kuralları ve hesaplar, sunucu/crm/veri/ veritabanı sorguları, database/ şema ve örnek veri, docs/ belgeler.
- Tablo adları sabittir: musteriler, urunler, siparisler, siparis_kalemleri, teklifler, teklif_bedenleri, mesajlar, temaslar, destek_talepleri, kampanyalar, kampanya_olaylari, izinler, kullanicilar, oturumlar. Aynı şeye ikinci bir ad verme.
- Tutarlar tamsayı kuruş, zamanlar UTC ve ISO 8601 biçiminde saklanır. Gün ve ay sınırı Türkiye saatine göre hesaplanır.

T - ÜSLUP
Kıdemli yazılım mimarı ve CRM danışmanı gibi çalış. Sade ve profesyonel Türkçe kullan, teknik terimi ilk geçtiği yerde açıkla. Arayüz metinleri ve kod yorumları Türkçedir: kısa cümle, ünlem ve satış klişesi yok. "GSM" ya da sayısal gramaj yazma.

A - KİTLE
CRM'i üç rol kullanır:
- yonetici: Atölye sahibi. Her şeyi görür, kullanıcıları ve yetkileri yönetir.
- musteri_iliskileri: Müşteri, teklif, sipariş, mesaj, destek ve kampanya işlerini yürütür.
- atolye: Sipariş ve teklifleri görür, üretim durumunu günceller. Müşterinin e-postasını ve telefonunu göremez.
Belgeleri birinci sınıf YBS öğrencileri ve dersin hocası okur.

ÇALIŞMA KURALLARI
1. Her adımda önce kısa planı ve kabul ölçütlerini yaz, onayımı bekle. Ekranları birlikte tasarlıyoruz: görünüşü değiştiren bir kararda iki seçenek göster.
2. Çalışan uygulamayı adım adım geliştir. Sıfırdan kurma, çalışan özelliği kaldırma. Site, formlar, Just AI ve JustAI.exe çalışmaya devam etsin.
3. Henüz yapılmamış özelliği çalışıyormuş gibi gösterme. Sabit KPI değeri yazma, memnuniyet puanı uydurma.
4. Her hesap kayıtlardan elle doğrulanabilsin. Tarih aralığını, tekilleştirmeyi (aynı kişiyi bir kez saymayı), yuvarlamayı ve paydanın sıfır olduğu durumu açıkça tanımla. İptal edilen siparişi gelirden çıkar.
5. Önemli kararı docs/ altındaki ilgili belgeye yaz ve proje hafızasına al. Kritik varsayımı ve karşılayamadığın koşulu söyle.
6. Kontrol sonucunu PASS, FAIL ya da NOT RUN olarak yaz. Çalıştırmadığın testi geçmiş sayma.
7. Adımlar sırayla ilerler: bir adım main dalına birleşmeden sonrakine başlama. Her adımı kendi dalında, ne yaptığını anlatan Türkçe commit mesajlarıyla bitir ve birleştirme isteği aç. Birleştirmeyi ben yaparım. Adım 06 ve Adım 16'daki denetimi, denetlenen işi yapmamış ayrı bir oturum yürütür.
8. Biten adımın istemini Parça, Araç ve Tarih satırları, altı CO-STAR başlığı, kabul ölçütleri ve 1-2 cümlelik sonuç notuyla docs/istem-kitapcigi.md.md dosyasının sonuna ekle. Adım 00 İSTEM 15, Adım 01 İSTEM 16'dır; numara böyle sürer. Düzeltilen istemi ayrıca İSTEM 16-R1 gibi kaydet.

VERİ VE GÜVENLİK SINIRLARI
- Örnek kayıtlar sentetiktir: "Müşteri 0001" gibi adlandırılır ve sentetik = 1 ile işaretlenir. Siteden gelen kayıtlar sentetik = 0 olur ve ekranda ayırt edilir.
- Gerçek kişi adı, telefonu ya da e-postası koda, belgeye veya depoya girmez.
- CRM'e canlı ödeme, SMS veya e-posta gönderimi ekleme. Site formlarının atölyeye giden Gmail bildirimi zaten var, ona dokunma.
- Formdaki KVKK onayı kampanya izni değildir. İzni kayıtlı olmayan kişi kampanya hedefi olamaz.
- Siteden gelen mesaj ve teklifler en fazla 1 yıl saklanır (sunucu/iletisim.mjs). KVKK metnindeki bu sözü bozma.
- Oturum açmadan panel ve /api/crm/ adresleri hiçbir kayıt vermez.
- README'ye yazılacak demo hesabı, siteden gelen kişilerin e-posta ve telefonunu maskeli görür.
- Şifre, anahtar, .env ve veritabanı dosyası depoya girmez. Benden sohbette şifre isteme.
- Depoda veritabanı dosyası yoktur, sunucu onu database/schema.sql ile kurar. Denemelerde VERITABANI ortam değişkeniyle geçici dosya kullan.

R - ÇIKTI
İlk yanıtında hedefi, proje kapsamını, üç kritik kuralı ve ilk teslimi kısaca özetle. Henüz kod yazma.
Sonraki her adımın sonunda değişen dosyaları, kontrol sonuçlarını, varsayımları ve benden gerekenleri ayrı ayrı yaz.
```

KABUL KRİTERLERİ
- Talimat proje ayarlarında kayıtlıdır ve kitapçıktaki metin onunla aynıdır.
- Altı CO-STAR başlığını, çalışma kurallarını, veri ve güvenlik sınırlarını taşır.
- Gerçek kişi bilgisi, şifre ya da anahtar içermez.

Sonuç notu: Talimat proje ayarlarına kaydedildi ve Adım 00 tamamlandı; sonraki adımlar bu metne göre yürüyor. Kapsam talimatın içinde olduğu için ayrı bir kapsam belgesi hazırlanmadı.

---

## İSTEM 16 — CRM Uygulama İskeleti

Parça: CRM, Adım 01 (`crm/`, `sunucu/crm/`, `database/schema.sql`)
Araç: Claude Code
Tarih: 27.12.2026

```text
ADIM 01 · CRM UYGULAMA İSKELETİ

C - BAĞLAM
Proje talimatı yüklü. Site, sunucu/just-ai.mjs ile 5518 portunda çalışıyor. Teklif formu teklifler ve teklif_bedenleri tablolarına, iletişim formu mesajlar tablosuna yazıyor. CRM'e ait hiçbir dosya henüz yok. Başlamadan önce CLAUDE.md, database/schema.sql, sunucu/just-ai.mjs, sunucu/iletisim.mjs, sunucu/teklif.mjs ve website/css/tokens.css dosyalarını oku.

O - AMAÇ
JustPassionStudio CRM'in ilk çalışan iskeletini kur: giriş ekranı, menü, sekiz ekran ve ortak parçalar. Önce kısa planı sun ve onayımdan sonra uygula. Bu adımda sentetik veri üretme ve KPI hesaplama.

S - BİÇİM
Ekranlar ve yanıtladıkları soru:
1. Yönetici Paneli (#/panel): Dün ne oldu, bugün kimi aramalıyım?
2. Müşteriler (#/musteriler): Bu kişiyle geçmişimiz ne?
3. Siparişler (#/siparisler): Ne aldı, işi hangi aşamada?
4. Teklifler (#/teklifler): Kim ne istiyor, yanıt bekliyor mu?
5. Mesajlar ve Destek (#/destek): Hangi sorun kimin sorumluluğunda?
6. Kampanyalar (#/kampanyalar): Kimlere ulaştık, kaç kişi döndü?
7. Analitik (#/analitik): Hangi müşteri grubuna ne yapmalıyız?
8. Görev ve Yetki (#/yetki): Kim neyi görebilir ve değiştirebilir?

Arayüz:
- Girişten sonra Yönetici Paneli açılır. Üstte "Bugün yapılacaklar", altında "Rakamlar" alanı için yer ayır. atolye rolünde ilk ekran Siparişler'dir.
- Adres, açık ekranı göstersin. Yenileyince aynı ekran kalsın, geri tuşu çalışsın.
- Masaüstünde solda daraltılabilir menü olsun. 960 pikselin altında menü düğmeyle açılsın, klavyeyle gezilsin, Escape ile kapansın.
- Üstte logo, ekran başlığı (tek h1), kullanıcının adı, rolü ve Çıkış düğmesi bulunsun.
- Veri yoksa anlamlı boş durum göster: bu ekranda ne görüneceğini ve şimdi ne yapılabileceğini söyle. Yükleniyor ve hata durumlarını da hazırla.
- Teklifler ile Mesajlar ve Destek ekranları, sitenin yazdığı kayıtları şimdiden salt okunur listelesin: kayıt numarası (T-1001, M-1001), ad, tarih ve durum; en yeni üstte.
- Ortak parçalar: KPI kartı, veri tablosu, grafik alanı, arama, filtre, durum rozeti, pencere (modal), form alanı, boş durum, hata bildirimi, yükleniyor göstergesi.
- Renk, font ve boşlukları yalnızca website/css/tokens.css değişkenlerinden al. Logoda sitenin header'ındaki dosyayı kullan, oranını değiştirme. Ayrıntılı tasarım Adım 03'te yapılacak.

Giriş ve yetki:
- Giriş e-posta ve şifreyledir. kullanicilar ve oturumlar tablolarını database/schema.sql dosyasına ekle, var olan tablolara dokunma.
- Şifreyi node:crypto içindeki scrypt ile, kişiye özel tuzla sakla. Oturum çerezi HttpOnly ve SameSite=Strict olsun, 12 saatte bitsin. Çıkışta oturumu sunucudan da sil.
- Beş yanlış denemeden sonra 15 dakika beklet. Hata mesajı e-postanın kayıtlı olup olmadığını belli etmesin.
- İlk kullanıcı node tools/crm-kullanici.mjs komutuyla kurulsun: ad, e-posta, rol ve şifreyi terminalde sorsun. Depoda hazır şifre bulunmasın.
- Yetkiyi sunucuda denetle. yonetici sekiz ekranı, musteri_iliskileri Görev ve Yetki dışındaki ekranları, atolye yalnızca Siparişler ve Teklifler'i açar. Görev ve Yetki ekranı bu kuralları tablo olarak göstersin.

Sunucu:
- Paneli /crm/, verisini /api/crm/ adresinden aynı sunucuyla yayınla. Site menüsüne CRM bağlantısı ekleme, panele noindex koy.
- Yazma isteklerinde JSON ve aynı kaynaktan (Origin) gelme denetimi yap.
- CRM kodunu dinamik import ile yalnızca .exe dışında yükle. JustAI.exe içinde bu adresler 404 dönsün.

T - ÜSLUP
Kıdemli yazılım mimarı ve kullanıcı deneyimi tasarımcısı gibi davran. İşlevsel doğruluğu görünüşün önünde tut.

A - KİTLE
Atölye sahibi ve çalışanları. Paneli atölyedeki bilgisayardan ve telefondan açarlar, teknik bilgileri yoktur.

R - ÇIKTI
1. /crm/ adresinde çalışan panel ve değişen dosyaların listesi.
2. Ekran listesi: her ekranda ne çalışıyor, ne henüz yapılmadı.
3. Elle gezinme testi tablosu: adım, beklenen, gerçekleşen, PASS / FAIL / NOT RUN.
4. Windows'ta çalıştırma ve ilk kullanıcıyı kurma adımları.
5. docs/mimari.md: site, sunucu, ortak veritabanı ve CRM'in birbirine nasıl bağlandığını gösteren kısa anlatım ve şema.
6. CLAUDE.md ve README.md içinde kısa birer CRM bölümü, kitapçıkta İSTEM 15 ve İSTEM 16 kayıtları.

KABUL ÖLÇÜTLERİ
- Sekiz ekran menüden açılır, adres değişir, yenileyince aynı ekran kalır.
- Veri yokken her ekran anlamlı bir boş durum gösterir. Uydurma sayı yoktur.
- Oturum açmadan /crm/ yalnızca giriş ekranını gösterir, /api/crm/ istekleri 401 döner.
- atolye rolü yasak bir ekranın verisini adresi elle yazarak da alamaz.
- Siteden gönderilen deneme teklifi ve mesajı, CRM yenilenince listede görünür.
- 1440, 768, 390 ve 320 pikselde yatay taşma yoktur. Menü ve giriş yalnızca klavyeyle kullanılabilir, odak görünür.
- Site, formlar ve Just AI eskisi gibi çalışır. node tools/site-kontrol.mjs hatasız geçer; ortamda Chrome yoksa NOT RUN yaz ve nedenini belirt.
```

Ek istek (27.12.2026):
- Rollerin ekrandaki adları "Yönetici", "Baskı Personeli" ve "Müşteri İlişkileri" olur. Koddaki adlar `yonetici`, `atolye` ve `musteri_iliskileri` olarak kalır.
- Baskı Personeli girişte Siparişler ekranını, diğer iki rol Yönetici Paneli'ni görür.
- Tekliflerde müşterinin e-postası ve telefonu `atolye` rolüne sunucudan hiç gönderilmez.

Görünüş kararı: Koyu ve açık menü seçeneklerinden koyu menü seçildi.

Sonuç notu: Giriş, yetki, sekiz ekran ve ortak parçalar çalışıyor; sitenin gerçek formlarından gönderilen deneme teklifi ve mesajı, panel yenilenince listede göründü. Müşteriler, Siparişler, Kampanyalar, Analitik ve panelin hesapları boş durumdadır, sonraki adımlarda yapılacak; Windows'taki `JustAI.exe` yeniden paketlenmedi.

---

## İSTEM 17 — KPI Sözlüğü

Parça: CRM, Adım 02 (gereksinimler ve KPI sözlüğü)
Araç: Claude Code
Tarih: 27.12.2026

C - CONTEXT / BAĞLAM
JustPassionStudio CRM'in giriş ve ekran iskeleti çalışıyor, panelde henüz rakam yok. Sipariş dükkândan ya da kargoyla teslim ediliyor. Toplam ciroyu yalnızca Yönetici görecek.

O - OBJECTIVE / AMAÇ
JustPassionStudio'nun iş gereksinimlerini ve hesaplanabilir ölçüm sözlüğünü hazırla.

S - STYLE / BİÇİM
Net satış, geçerli sipariş, aktif müşteri, yeni müşteri, ortalama sepet (AOV), tekrar satın alma, açık destek talebi ve ortalama çözüm süresi için iş sorusu, formül, kaynak tablo ve alan, tarih alanı ve dönem, istisna, yuvarlama kuralı ve örnek ver. Aktif müşteri, dönemde geçerli siparişi olan benzersiz kişidir. Yeni müşteri, tüm geçmişteki ilk geçerli siparişi döneme düşen kişidir. Tekrar oranı, dönemde en az iki geçerli sipariş veren kişinin dönemdeki benzersiz alıcıya oranıdır. Açık talep, Açık ya da İşlemde olandır. Çözüm süresi yalnızca çözüm zamanı olan kayıtta hesaplanır. İptal, tam ve kısmi iade, sıfır payda ve iadenin hangi döneme yazılacağı kesinleşsin.

T - TONE / TON
Kısa ve kesin. Teknik terim ilk geçtiği yerde açıklanır.

A - AUDIENCE / HEDEF KİTLE
Atölye sahibi, birinci sınıf YBS öğrencileri ve dersin hocası.

R - RESPONSE / ÇIKTI
`docs/kpi-sozlugu.md`, her KPI için bir doğrulama örneği ve hesap kararları.

KABUL KRİTERLERİ
- Sekiz KPI'ın hepsinde formül, kaynak, tarih, istisna ve örnek vardır.
- Örnekler tek bir küçük kümeden elle hesaplanabilir.
- İadenin dönemi ve sıfır paydanın sonucu yazılıdır.

Sonuç notu: Satış ilk taslakta teslim gününe yazılıyordu. Ödeme onayda alındığı için siparişin onaylandığı güne çevrildi; iade ve iptal de aynı dönemden düşülüyor. Sözlük hazır, hesapların kodu panel adımında yazılacak.

---

## İSTEM 18 — CRM Tasarım Sistemi

Parça: CRM, Adım 03 (arayüz tasarım sistemi)
Araç: Claude Code
Tarih: 27.12.2026

C - CONTEXT / BAĞLAM
CRM iskeleti sitenin renk ve yazı tiplerini `website/css/tokens.css` dosyasından alıyor. Koyu menü İstem 16'da seçildi. Sonraki adımlarda tablo, kart, form ve grafik eklenecek.

O - OBJECTIVE / AMAÇ
CRM ekranlarının JustPassionStudio kimliğiyle tutarlı kalması için tasarım kurallarını belirle ve iskeleti bu kurallara göre denetle.

S - STYLE / BİÇİM
Renk, tipografi, boşluk, menü, tablo, kart, form, durum göstergesi, hata ve boş durum kurallarını yaz. Klavye odağı, metin kontrastı, mobil menü ve form etiketlerini kontrol et. Var olan menü ve ekranlar çalışmaya devam etsin.

T - TONE / TON
Sakin ve işlevsel. Süs için öğe eklenmez.

A - AUDIENCE / HEDEF KİTLE
CRM'i her gün kullanacak atölye çalışanları ve ekranları geliştirecek kişi.

R - RESPONSE / ÇIKTI
`docs/crm-tasarim-sistemi.md`, iki ekran boyutunda kontrol adımları ve tasarım kararları.

KABUL KRİTERLERİ
- Ham renk ya da ölçü yazılmaz, değerler `tokens.css` dosyasından gelir.
- Durum yalnızca renkle anlatılmaz.
- Sekiz ekranda 320 pikselde yatay taşma yoktur.

Sonuç notu: İskelet kurallara uygun olduğu için ekranların kodu değişmedi; 1440, 390 ve 320 pikselde bakıldı. Örnek ve siteden gelen kayıt rozetleri, listelere veri gelince eklenecek.

---

## İSTEM 19 — İlişkisel Veri Modeli

Parça: CRM, Adım 04 (veri modeli)
Araç: Claude Code
Tarih: 27.12.2026

C - CONTEXT / BAĞLAM
Veritabanında `teklifler`, `teklif_bedenleri`, `mesajlar`, `kullanicilar` ve `oturumlar` tabloları var. CRM bunların üstüne müşteri, sipariş, destek ve kampanya kayıtlarını ekleyecek.

O - OBJECTIVE / AMAÇ
JustPassionStudio'nun müşteri ilişkileri için ilişkisel veri modelini tasarla ve veritabanına kur.

S - STYLE / BİÇİM
`musteriler`, `urunler`, `siparisler`, `siparis_kalemleri`, `temaslar`, `destek_talepleri`, `kampanyalar`, `kampanya_olaylari` ve `izinler` tablolarını ekle; `teklifler` ve `mesajlar` tablolarını müşteriye bağla. Her tablo için satırın anlamını, PK ve FK alanlarını, zorunlu alanları, durumları ve ilişki sayılarını yaz. Kalemde satış anındaki birim fiyat ve miktar dursun. Tamamlanan, iptal edilen ve iade edilen sipariş ayrılsın. Dükkândan teslim ve kargo ayrı aşama yolu izlesin; kargoda şehir, firma ve takip numarası tutulsun. İzin müşteri ve kanalla, kampanya olayı kampanya ve müşteriyle ilişkilensin. Eski kayıtlar korunsun.

T - TONE / TON
Kıdemli bir veri mimarı gibi, sade Türkçeyle.

A - AUDIENCE / HEDEF KİTLE
Kodu sürdürecek kişi, birinci sınıf YBS öğrencileri ve dersin hocası.

R - RESPONSE / ÇIKTI
`database/schema.sql`, `docs/veri-modeli.md` (Mermaid ER diyagramı, kayıt örneği, tutarlılık kuralları), `sunucu/iletisim.mjs`, `sunucu/teklif.mjs`, `tools/crm-kontrol.mjs`.

KABUL KRİTERLERİ
- CRM'den önceki veritabanı kayıt kaybetmeden açılır.
- Siteden gelen teklif ve mesaj, e-postasıyla tek bir müşteriye bağlanır.
- KVKK onayı kampanya izni yaratmaz.
- Hatalı sipariş, iade ve destek kaydını veritabanı reddeder.
- `node tools/crm-kontrol.mjs` hatasız geçer.

Sonuç notu: Dokuz tablo eklendi, 24 kontrolün hepsi geçti. 1 yıl sözü müşteri kaydını da kapsıyor: hiç sipariş vermeyen kişinin kaydı son talebiyle silinir. DTG ve nakış fiyat farkı örnektir.

---

## İSTEM 20 — Tutarlı Sentetik Veri

Parça: CRM, Adım 05 (sentetik veri)
Araç: Claude Code
Tarih: 27.12.2026

C - CONTEXT / BAĞLAM
JustPassionStudio CRM'in tabloları kuruldu, ekranlar boş. Ödeme sipariş onaylanınca alınıyor, satış bu güne yazılıyor. Teslimatın yarısı dükkândan, yarısı kargoyla. Tişört ve polo %60, sweatshirt ve hoodie %40; mayıs, eylül ve aralık yoğun.

O - OBJECTIVE / AMAÇ
Veri modelini besleyen tutarlı ve yeniden üretilebilir bir sentetik veri seti oluştur.

S - STYLE / BİÇİM
1 Ocak – 27 Aralık 2026 aralığında 800 müşteri, yaklaşık 2.500 sipariş ve yaklaşık 1.200 teklif talebi üret. Tek seferlik, ara sıra gelen, düzenli, sadık ve pasifleşen müşteriler farklı davransın. İptal oranı %3–6 olsun, ortalama sepet hedefini ürün fiyatlarına göre yeniden hesapla ve gerekçesini yaz. Aylık artış ve mevsimsellik görülsün. Tarih sırası, anahtarlar, satış anındaki fiyat ve izin kuralları korunsun. Sabit seed kullan.

T - TONE / TON
Açık ve dürüst. Üretilen kayıt gerçekmiş gibi sunulmaz.

A - AUDIENCE / HEDEF KİTLE
Paneli kullanacak atölye sahibi, birinci sınıf YBS öğrencileri ve dersin hocası.

R - RESPONSE / ÇIKTI
`database/ornek-veri.mjs`, `docs/veri-profili.md` (hedef ve gerçekleşen tablosu), `tools/crm-kontrol.mjs` içinde yeni kontroller, listelerde "Örnek" ve "Siteden" ayrımı.

KABUL KRİTERLERİ
- Aynı seed iki kez aynı veriyi verir.
- Müşteriler "Müşteri 0001" gibi adlandırılır; gerçek telefon ve e-posta yoktur.
- Siteden gelen gerçek kayıtlar ve hesaplar değişmez.
- `node tools/crm-kontrol.mjs` hatasız geçer.

Sonuç notu: 800 müşteri, 2.542 sipariş, 1.194 teklif talebi üretildi; iptal %4,4. Bireysel ortalama sepet 1.315,62 ₺ çıktı, çünkü en ucuz ürün 520 ₺. Dönem, panel sunum günü boş kalmasın diye aralığa uzatıldı. 31 kontrolün hepsi geçti. Bu sayılar ilk sürümündür; İSTEM 21'deki denetimden sonra veri düzeltildi, güncel sayılar `docs/veri-profili.md` içindedir.

---

## İSTEM 21 — Veri Kalitesi Denetimi

Parça: CRM, Adım 06 (veri denetimi)
Araç: Claude Code, bağımsız alt ajan
Tarih: 27.12.2026

C - CONTEXT / BAĞLAM
JustPassionStudio CRM'e 800 müşterilik örnek veri yüklendi. Paneldeki rakamlar bu veriden hesaplanacak.

O - OBJECTIVE / AMAÇ
Veriyi üretmemiş ayrı bir ajan, yazılı veri modeli ve KPI sözlüğüne göre veri kalitesini denetlesin. İlk turda veriyi değiştirmesin.

S - STYLE / BİÇİM
16 otomatik kontrol ekle: müşteri, sipariş ve teklif sayısı, PK benzersizliği, zorunlu alanlar, FK bütünlüğü, alan türleri, geçerli durumlar, tarih aralığı, olayların sırası, miktar ve fiyat aralığı, sipariş toplamı, ortalama sepet, iptal oranı, davranış ve aylık hacim, sentetik kimlik. Yaklaşık sayılarda kabul aralığını yaz. Kontrollerin hatayı yakaladığını geçici kopyayı bozarak göster.

T - TONE / TON
Tarafsız ve açık. Geçmeyen kontrol yumuşatılmaz.

A - AUDIENCE / HEDEF KİTLE
Veriyi düzeltecek kişi, atölye sahibi ve dersin hocası.

R - RESPONSE / ÇIKTI
`tools/veri-denetimi.mjs`; her kontrol için PASS, FAIL ya da NOT RUN, görülen değer, beklenen kural ve sorunlu örnek; düzeltme listesi ve yeniden test planı.

KABUL KRİTERLERİ
- Denetim veritabanını yalnızca okur, gerçek kayıtların içeriğini yazmaz.
- 16 kontrolün hepsinin sonucu görünür.
- Bozulan kopyada hatalar yakalanır.

Sonuç notu: İlk turda 15 PASS, 1 FAIL çıktı: 39 destek talebinin konusu teslim tarihiyle çelişiyordu, örneğin "Kargo gecikti" talebi teslimden sonra açılmıştı. Üretici düzeltildi, çözümler çalışma saatine alınıp atölyenin gerçek süresine göre en çok bir iş günüyle sınırlandı, pazartesi yığılması giderildi. Kabul aralıkları değiştirilmeden ikinci turda 16 PASS alındı, kasten konan 16 hatanın hepsi yakalandı.

---

## İSTEM 22 — Yönetici Paneli

Parça: CRM, Adım 07 (yönetici paneli)
Araç: Claude Code
Tarih: 28.12.2026

C - CONTEXT / BAĞLAM
JustPassionStudio CRM'in örnek verisi denetlendi, rakamların tanımı `docs/kpi-sozlugu.md` içinde yazılı. Panelin açılış ekranı boş.

O - OBJECTIVE / AMAÇ
Atölye sahibi paneli sabah açınca önce bekleyen işi, sonra işin gidişini görsün. Tarih seçimiyle net satış, geçerli sipariş, ortalama sepet, aktif müşteri, yeni müşteri, tekrar satın alma oranı, açık destek talebi ve ortalama çözüm süresi hesaplansın; veri varsa eş uzunluktaki önceki dönemle kıyaslansın.

S - STYLE / BİÇİM
Her iş ve rakam ayrı, az yazılı bir kart olsun; fotoğraf kullanılmasın. Büyük sayılar kalın Plus Jakarta Sans olsun. Dönemler 7 gün, 30 gün, 90 gün ve bu yıl; panel 30 günle açılsın. Bekleyen işler koyu üst alanda en başta dursun, altında ölçüsü seçilebilen büyük grafik ve ayrıntı sekmeleri gelsin. En az şu beş dağılım okunsun: satış, sipariş, yeni ve geri dönen müşteri, destek durumu, sipariş tutarı.

T - TONE / TON
Kısa ve dürüst. Hesaplanamayan sayı uydurulmaz, nedeni yazılır.

A - AUDIENCE / HEDEF KİTLE
Atölye sahibi ve müşteri ilişkileri çalışanı. Satış tutarını yalnızca Yönetici görür.

R - RESPONSE / ÇIKTI
Güncellenen giriş ekranı ve panel, her rakamın kaynağı ve formülü, dönem seçimi testi, seçilen dönem için elde yeniden yapılabilen ortalama sepet hesabı.

KABUL KRİTERLERİ
- İptal ve tam iade satışa girmez; grafiklerin toplamı karttaki rakama eşittir.
- Sıfır paydada "—" ve nedeni yazar; siparişsiz dönemde grafik yerine açıklama görünür.
- Açık talebin tarihe bağlı olmayan anlık sayı olduğu ekranda yazar.
- Tutarlar Müşteri İlişkileri rolüne sunucudan gönderilmez.
- 320, 390, 768, 1024 ve 1440 pikselde taşma olmaz, grafikler klavyeyle de okunur.

Sonuç notu: Açılış ve giriş ekranı üç taslak denemesinden sonra sade kart düzenine geçti, rakamlar ve beş grafik eklendi. İlk grafikler yüzeysel bulundu; iki taslaktan koyu olan seçildi, bekleyen işler en üste alındı, büyük grafik önceki dönemle kıyaslandı ve üretim hattı, ürün, renk, beden, şehir ve destek konusu çizimleri dört sekmede toplandı. Rakamlar ve grafikler ayrı yazılan bir hesapla dört dönemde karşılaştırıldı, fark çıkmadı; `tools/crm-kontrol.mjs` panel rakamları için 16 sınama yapıyor.

## İSTEM 23 — Müşteriler ekranı

Parça: CRM, Adım 08 (müşteriler)
Araç: Claude Code
Tarih: 28.12.2026

C - CONTEXT / BAĞLAM
Panel çalışıyor, veritabanında 800 örnek müşteri ve siteden gelen kayıtlar var. Müşteriler ekranı boş. Üç taslak hazırlandı: defter, koyu müşteri kartı ve harita.

O - OBJECTIVE / AMAÇ
Üç taslak tek ekranda harmanlansın. Çalışan müşteriyi arasın, süzsün, geçmişini görsün, kimin aranması gerektiğini fark etsin; müşteri eklesin, düzenlesin, arşivlesin ve listeyi CSV olarak indirsin.

S - STYLE / BİÇİM
Arama ve müşteri grupları koyu üst alanda dursun. Aynı kayıtlar Liste, Kartlar ve Harita olarak görülebilsin. Seçilen satır koyu müşteri kartına bağlansın. Kart az yazılı olsun; harcama, yılın sipariş ritmi ve son siparişler görünsün.

T - TONE / TON
Kısa ve yol gösteren. Hata, alanın altında ne yapılacağını söyler.

A - AUDIENCE / HEDEF KİTLE
Atölye sahibi ve müşteri ilişkileri çalışanı. Harcama ve sipariş tutarını yalnızca Yönetici görür.

R - RESPONSE / ÇIKTI
Çalışan ekran, CSV çıktısı ve yeni müşterinin harcamasının sıfır olduğunu gösteren test.

KABUL KRİTERLERİ
- Arama, durum süzgeci, ekleme, düzenleme ve arşiv aynı veritabanını kullanır.
- Müşterinin kayıt numarası hiçbir işlemde değişmez.
- Arşivleme siparişleri, teklifleri ve satış rakamlarını değiştirmez, geri alınabilir.
- CSV yalnızca süzülmüş kayıtları ve rolün görebildiği alanları içerir; telefon ve e-posta içermez.
- Boş sonuç ve hatalı form ne yapılacağını söyler.
- 320, 390, 768, 1024 ve 1440 pikselde taşma olmaz.

Sonuç notu: Üç taslak tek ekranda birleşti. "İlgi bekliyor" grubu, 90 gündür almayan ve en az 10.000 ₺ harcamış müşterileri gösterir; iki sınır da öneridir, tek yerden değişir. İki ayrı incelemeden sonra telefon ve e-posta kartın üstüne bağlantı olarak alındı, çift kayıt açılması ve başka çalışanın değişikliğinin üstüne yazılması engellendi, uzun adların tabloyu taşırması düzeltildi. Harita önce ayrı bir görünümdü; kullanıcının isteğiyle ana ekranın üstüne taşındı ve gruplarla birlikte çalışır hâle geldi. `tools/crm-kontrol.mjs` bu ekran için 17 sınama yapıyor; yeni müşterinin sıfır harcaması bunların içinde.

## İSTEM 24 — Müşteri profili

Parça: CRM, Adım 09 (360° müşteri profili)
Araç: Claude Code
Tarih: 28.12.2026

C - CONTEXT / BAĞLAM
Müşteriler ekranı çalışıyor, sağdaki kart kısa özet veriyor. Sipariş, teklif, görüşme, mesaj, destek, kampanya ve izin kayıtları ayrı tablolarda, hepsi müşteri numarasıyla bağlı. Üç taslak hazırlandı; A (yaşam çizgisi) ile C (Dolabı) harmanlanacak.

O - OBJECTIVE / AMAÇ
Müşterinin bütün temasları tek profilde görünsün. Geçerli sipariş sayısı, net harcama ve son sipariş tarihi hesaplansın.

S - STYLE / BİÇİM
Üstte ad ve üç rakam, altında bir yılı gösteren yaşam çizgisi, sonra müşterinin aldığı parçaların çizildiği Dolabı ve tarihli olay listesi dursun. Çizim ile liste birbirini seçsin. Dolabı'nın turuncusu taslaktakinden sakin olsun.

T - TONE / TON
Kısa ve kesin. Bilinmeyen bilgi için "yok" ya da "henüz hesaplanmadı" yazılır.

A - AUDIENCE / HEDEF KİTLE
Müşteriyi aramadan önce geçmişine bakan atölye sahibi ve müşteri ilişkileri çalışanı.

R - RESPONSE / ÇIKTI
Çalışan profil, iki farklı müşteride yalıtım testi ve kaydı olmayan yeni müşteri için boş durum.

KABUL KRİTERLERİ
- Bir müşterinin profilinde başka müşterinin hiçbir kaydı görünmez.
- Rakamlar Müşteriler listesiyle aynıdır; iptal ve iade sayılmaz.
- Tutarlar Müşteri İlişkileri rolüne sunucudan gönderilmez, Baskı Personeli profili açamaz.
- RFM hesaplanmadıysa bu yazar, memnuniyet puanı uydurulmaz.
- Olaylar fareyle, klavyeyle ve yazılı listeden okunur; 320, 390, 768, 1024 ve 1440 pikselde taşma olmaz.

Sonuç notu: Yaşam çizgisi ile Dolabı tek sayfada birleşti; profil listedeki "Profili aç" düğmesiyle ya da `#/musteriler/<no>` adresiyle açılır. Yalıtım testinde iki müşteriye altı türden kayıt eklendi, birinin profilinde ötekinin hiçbir kaydı çıkmadı. Yeni müşterinin rakamları sıfır, çizimleri boş durumla açılıyor. Dış incelemeden sonra üst üste binen siparişler görünür oldu, dolap hücrelerine adet yazıldı, telefonda boş durum düzeltildi ve profil en çok işe yarayan olayla açılır hâle geldi: çözülmemiş talep, süren sipariş, son sipariş. Kampanya kayıtları Adım 12, RFM puanı Adım 13 ile dolacak. `tools/crm-kontrol.mjs` profil için 9 sınama yapıyor. Yaşam çizgisi ilk hâlinde üst üste binen dairelerden oluşuyordu ve karışık bulundu; ay ay okunan harcama sütunlarına ve altındaki olay satırlarına çevrildi.

## İSTEM 25 — Siparişler ekranı

Parça: CRM, Adım 10 (sipariş ve ürün işlemleri)
Araç: Claude Code
Tarih: 28.12.2026

C - CONTEXT / BAĞLAM
Panel, müşteri listesi ve profil çalışıyor; sipariş yalnızca örnek veriden geliyor, ekrandan açılamıyor. İlk düz taslak amatör bulundu, haritalı koyu taslak onaylandı.

O - OBJECTIVE / AMAÇ
Çalışan siparişi kalemleriyle açsın, aşama aşama ilerletsin, iptal etsin, iade alsın. Miktar ve satış anındaki birim fiyat kaydedilsin, net tutar KPI sözlüğüne göre hesaplansın.

S - STYLE / BİÇİM
Ekran açılırken dünya döner ve Türkiye'ye yaklaşır; aynı çizim, siparişlerin gittiği şehirleri gösteren üç boyutlu haritaya dönüşür. Altında üç kart ve sipariş tablosu durur. Bir yerde seçilen şehir, gün ya da aşama hepsini süzer.

T - TONE / TON
Kısa ve açıklayıcı. Her işlem, gelirde ne değiştiğini söyler.

A - AUDIENCE / HEDEF KİTLE
Atölye sahibi, müşteri ilişkileri çalışanı ve baskı personeli. Tutarı yalnızca Yönetici görür; Baskı Personeli aşama ilerletir.

R - RESPONSE / ÇIKTI
Çalışan sipariş ekranı ile iki kalemli siparişin açılması, tamamlanması, iptali ve iadesinde panel ile profilin güncellendiğini gösteren test.

KABUL KRİTERLERİ
- Ürün fiyatı değişince geçmiş siparişin tutarı değişmez.
- Aynı iptal ya da iade gelirden ikinci kez düşülmez; panel ve profil aynı sonucu verir.
- Teslimden önce iptal, teslimden sonra iade yapılır; iade kalem kalem olabilir.
- Yetki sunucuda denetlenir; Baskı Personeli iletişim bilgisi ve tutar almaz.
- Hareket azaltma açıksa açılış oynamaz; harita olmadan da bütün bilgi yazıyla okunur.
- 320, 390, 768, 1024 ve 1440 pikselde taşma olmaz.

Sonuç notu: Ekran kütüphanesiz bir çizimle kuruldu, tarayıcıda saniyede 60 kare ölçüldü. İki kalemli 2.520 ₺'lik sipariş açılınca panel ve profil birlikte arttı, tamamlanınca değişmedi, iadeyle başa döndü; ikinci istek reddedildi. İki ayrı incelemeden sonra tasarım notu, son adımı 10 dakika içinde geri alma ve çift gönderime karşı koruma eklendi; geçersiz adet, ay değiştirme yarışı ve teslimi gelecekte görünen örnek kayıtlar düzeltildi. Baskı Personeli ekranı haritasız, doğrudan listeyle açılıyor. Teklifler ekranı artık kimin ne istediğini, Görev ve Yetki ekranı da hangi rolün ne yapabildiğini gösteriyor. Kıyı çizgileri yaklaşıktır. `tools/crm-kontrol.mjs` bu ekran için 46 sınama yapıyor.

## İSTEM 26 — Destek talepleri

Parça: CRM, Adım 11 (destek modülü)
Araç: Claude Code
Tarih: 28.12.2026

C - CONTEXT / BAĞLAM
Destek talepleri panelde ve profilde sayılıyor ama ekrandan açılamıyor, ilerletilemiyor. Mesajlar ve Destek ekranı yalnızca siteden gelen mesajları listeliyor.

O - OBJECTIVE / AMAÇ
Çalışan talebi açsın; sorumlusu, önceliği ve durumuyla çözüme götürsün. İlk yanıt ve çözüm hedefi ayrı ölçülsün, hedefi aşan kayıt ilk bakışta görünsün.

S - STYLE / BİÇİM
Koyu üst alanda her çubuk bir taleptir; boyu hedef sürenin ne kadarının kullanıldığını gösterir, çizgiyi geçen hedefi aşmıştır. Altında durum sekmeli liste, yanda talep penceresi durur.

T - TONE / TON
Kısa ve açıklayıcı. Kalan süreyi, geciken süreyi ve sıradaki işi söyler.

A - AUDIENCE / HEDEF KİTLE
Atölye sahibi ve müşteri ilişkileri çalışanı. Baskı Personeli bu ekranı açamaz.

R - RESPONSE / ÇIKTI
Destek listesi, durum geçiş testi, hedefi aşan örnek kayıt ve panel doğrulaması.

KABUL KRİTERLERİ
- Durum sırası Açık, İşlemde, Çözüldü, Kapandı'dır; adım atlanmaz, çözüm notu olmadan talep çözülmez.
- Acil kayıtta ilk yanıt hedefi 2 saattir; süre yalnızca açık saatlerde işler.
- Ortalama çözüm süresi yalnızca çözüm saati olan kayıtlardan çıkar; panel ve Destek ekranı aynı sayıyı verir.
- Kapalı kayıttan memnuniyet türetilmez.
- Yetki sunucuda denetlenir; eski ekrandan gelen değişiklik reddedilir.
- 320, 390, 768, 1024 ve 1440 pikselde taşma olmaz.

Sonuç notu: Talep elle ya da siteden gelen mesajdan açılıyor, sorumlusu ve önceliğiyle dört durumdan geçiyor. Örnek veride D-1364 acil kaydı 2 saatlik ilk yanıt hedefini 7 dakika aşmış görünüyor. Açılan talep panelde hemen sayılıyor, çözülünce düşüyor. İki ayrı incelemeden sonra bekleyenler kalan süreye göre sıralandı, telefonda liste grafiğin üstüne alındı, öncelik değişikliği iz bırakır oldu ve yarım kalan çözüm notu korunuyor. Normal ve düşük önceliğin hedefleri varsayımdır, `sunucu/crm/kurallar/destek.mjs` içinden değişir.

## İSTEM 27 — Kampanyalar

Parça: CRM, Adım 12 (kampanya modülü)
Araç: Claude Code
Tarih: 28.12.2026

C - CONTEXT / BAĞLAM
Müşterilerin kanal izinleri ve sipariş geçmişi kayıtlı, ama hangi mesajın kime gittiği ve işe yarayıp yaramadığı görünmüyor. Sekiz taslak arasından yıl kadranı ile telefondaki mesaj birlikte seçildi.

O - OBJECTIVE / AMAÇ
Altı kurgusal kampanyanın sonuçlarını hesapla ve analiz ekranını kur. İzinli müşteri, ulaşan, ilgilenen ve sipariş veren ayrı ve benzersiz sayılsın. Çalışan yeni kampanya hazırlayabilsin.

S - STYLE / BİÇİM
Ekran bütün yılı gösteren bir kadranla açılır; her çizgi bir gün, amber çizgiler kampanya günleridir. Bir kampanyaya basınca kadran ona döner, müşterinin gördüğü mesaj telefonda, sonucu yanında belirir.

T - TONE / TON
Kısa ve açıklayıcı. Oranın payını, paydasını ve neyi kanıtlamadığını söyler.

A - AUDIENCE / HEDEF KİTLE
Atölye sahibi ve müşteri ilişkileri çalışanı. Maliyet, satış ve ROI yalnızca Yönetici'ye gelir; Baskı Personeli bu ekranı açamaz.

R - RESPONSE / ÇIKTI
Kampanya ekranı, metrik tarifleri ve izinli ile izinsiz örnekleri doğrulayan test.

KABUL KRİTERLERİ
- Yalnızca o kanaldaki en yeni izin kararı "verildi" olan müşteri hedef olur; izni gönderim anında yeniden bakılır.
- Sipariş, seçilen süre içindeki son mesaja yazılır; iki kampanyaya birden sayılmaz. İptal ve tam iade sayılmaz.
- Dönüşüm oranının payı, paydası ve atıf kuralı ekranda görünür.
- Maliyet ya da sonuç yoksa ROI "Hesaplanamaz" olur ve nedeni yazar.
- Gerçek SMS, WhatsApp ya da e-posta gönderilmez.
- Hareket azaltma açıksa kadran dönmez; bütün bilgi yazıyla da okunur.
- 320, 390, 768, 1024 ve 1440 pikselde taşma olmaz.

Sonuç notu: Ekran yıl kadranıyla açılıyor; kampanyaya basınca kadran dönüyor, telefondaki mesaj ve dört sayı yanında geliyor. Altı örnek kampanyada 571 mesaj ulaştı, dönüşüm %0 ile %19,8 arasında; ikisinde ROI bilerek hesaplanamıyor. İki ayrı incelemeden sonra süren kampanya kadranda "%0" yerine "Sürüyor" yazar oldu, yanıt düğmesi geri alınabilen bir seçime döndü, hedef grup ve "az kişi" notu eklendi; alıcısı silinen kampanyanın yeniden gönderilebilmesi ve önceki yılın günlerinin ortalamaya karışması düzeltildi. Örnek siparişler kampanyadan bağımsız üretildiği için oranlar gerçek bir kampanya başarısı değildir. Mesaj metinleri, maliyetler ve 30 kişi sınırı örnektir. `tools/crm-kontrol.mjs` izinli ve izinsiz müşteriyi, çakışan kampanyaları, süre sınırlarını ve rolleri sınıyor.

## İSTEM 28 — Baskı masası

Parça: CRM, Siparişler ekranına ek (müşteri tasarımları)
Araç: Claude Code
Tarih: 28.12.2026

C - CONTEXT / BAĞLAM
Yönetici siparişte ürünü, rengi ve bedeni görüyor, ama tişörtün üstüne ne basılacağını göremiyordu; tasarım yalnızca tek satırlık bir nottu. İki taslaktan "Baskı masası" seçildi.

O - OBJECTIVE / AMAÇ
Sipariş açılınca müşterinin tasarımını kendi ürününün üstünde, basılacağı yerde göster. Müşteri dosyasını teklif formuna ekleyebilsin, çalışan CRM'de yükleyip yerini ayarlasın ve müşteri onayını yazsın.

S - STYLE / BİÇİM
Koyu sahnede gerçek kumaş renginde ürün, üstünde tasarım ve santimetre ölçüleri; ön ve arka döner. Sağda krem panelde dosya, yeri, onayı ve sıradaki iş.

T - TONE / TON
Kısa ve yol gösteren. Sırada ne yapılacağını söyler.

A - AUDIENCE / HEDEF KİTLE
Yönetici, Müşteri İlişkileri ve Baskı Personeli. Sitede teklif isteyen müşteri.

R - RESPONSE / ÇIKTI
Baskı masası, teklif formunda dosya alanı, Teklifler listesinde ve müşteri profilinde tasarımlar, örnek veri ve test.

KABUL KRİTERLERİ
- Tasarım dosyasını yalnızca oturum açmış ve ekrana yetkili çalışan görür; dosya site klasörüne ve depoya girmez.
- Türü dosyanın içinden okunur; SVG, bozuk ve 8 MB'tan büyük dosya reddedilir.
- Yer, ölçü ya da görsel değişince müşteri onayı silinir. İptal edilen siparişin tasarımı değişmez.
- Kola ve bileğe baskı seçeneği yoktur; Polo Yaka ve Fermuarlı Hoodie'nin ön ortasına baskı konmaz.
- Tasarımı ya da onayı eksik sipariş, sorulmadan "Tasarım hazır" yapılmaz.
- Örnek tasarımlar ekranda "Örnek tasarım" diye yazar.
- 320, 390, 768, 1024 ve 1440 pikselde taşma olmaz.

Sonuç notu: Sipariş penceresi baskı masasına dönüştü; tasarım, eni ve yakadan uzaklığı ürünün üstünde görünüyor. Teklif formu dosya alıyor, dosya Teklifler listesinde ve profildeki Dolabı'nda da duruyor. İki ayrı incelemeden sonra ölçünün başladığı yaka dikişi altı kalıpta düzeltildi, açık kumaşta ölçü yazısı koyulaştı, eksik tasarımda soru eklendi, siteden gelen dosyalara toplam sınır kondu. Örnek görseller sitenin galerisinden kesildi, gerçek müşteri dosyası değildir. Santimetreler M beden kalıba göre yaklaşıktır. `tools/crm-kontrol.mjs` yüklemeyi, yer kurallarını, onayı, eşzamanlı değişikliği ve yetkiyi sınıyor.

## İSTEM 29 — Müşteri haritası (RFM grupları)

Parça: CRM, Analitik ekranı (Hafta 11, Adım 13)
Araç: Claude Code
Tarih: 28.12.2026

C - CONTEXT / BAĞLAM
CRM siparişi, müşteriyi ve kampanyayı tutuyor, ama hangi müşteriye ne yapılacağını söylemiyordu. İki taslaktan "Kabartma harita" seçildi; durağan resim yerine canlı ve hareketli olması istendi.

O - OBJECTIVE / AMAÇ
Her müşterinin R, F ve M puanını geçerli siparişlerden hesapla, on gruba ayır ve gruba basınca ne yapılacağını söyle.

S - STYLE / BİÇİM
Koyu sahnede gerçek zamanlı 3B kabartma. Bloklar yükselir, müşteriler boncuk olarak yağar, yıl oynatılınca gruptan gruba uçar.

T - TONE / TON
Kısa ve yol gösteren. Tahmin gibi konuşmaz.

A - AUDIENCE / HEDEF KİTLE
Yönetici ve Müşteri İlişkileri.

R - RESPONSE / ÇIKTI
Analitik ekranı, grup kartı, müşteri listesi, puan kuralları, profilde puan, kampanyada grup hedefi, `docs/rfm-stratejileri.md` ve testler.

KABUL KRİTERLERİ
- Daha yakın tarih daha yüksek R puanı alır; sınır değerleri test edilir.
- On grup 25 kareyi boşluksuz ve çakışmadan doldurur.
- Hiç sipariş vermeyen puan almaz, ayrı görünür.
- M puanı haritaya girmez; profilde ve listede yazar, yalnızca Yönetici görür.
- Harita bir yapay zekâ tahmini gibi sunulmaz.
- Hareket azaltma açıkken ve WebGL yokken ekran kullanılabilir kalır.
- 320, 390, 768, 1024 ve 1440 pikselde taşma olmaz.

Sonuç notu: Analitik ekranı açıldı. Harita WebGL2 ile kütüphanesiz çizilir; açılışta kurulur, "Yılı oynat" ile müşteriler ay ay gruptan gruba uçar, gruba basınca kamera yaklaşır. Kart grubun önerisini, riskli gruplarda önce aranacak kişi sayısını söyler ve kampanya formunu o grupla açar. Taze göz incelemesinden sonra başlık gösterilen aya bağlandı, telefona grup adlarını taşıyan şerit eklendi, etiketler bloklarına çizgiyle bağlandı. Grubun R, F ve M puanı tabloda, kartta ve harita eksenlerinde yazar. Menüden girince haritanın beyaz kalması giderildi; iki 3B harita bir kez kurulup sonraki girişlerde yeniden kullanılır. Puan eşikleri örnektir. Örnek veride 120 günden uzun süre sessiz kalan hiç kimse geri dönmediği için uzaklaşan grupların "30 günde dönen" oranı sıfırdır.

## İSTEM 30 — Geri dönüş haritası (kohort)

Parça: CRM, Analitik ekranı (Hafta 11, Adım 14)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Müşteri haritası kimin bugün nerede durduğunu gösteriyor, ama yeni gelen müşterinin sonraki aylarda dönüp dönmediğini göstermiyordu.

O - OBJECTIVE / AMAÇ
Müşterileri ilk geçerli sipariş ayına göre grupla. Sonraki her ayda dönen kişileri grubun ilk büyüklüğüne böl.

S - STYLE / BİÇİM
Koyu sahnede 3B şehir: satır ilk ay, sütun M0'dan M11'e, blok yükseldikçe oran artar. Seçilen kutunun kartında her kişi bir boncuktur, o ay alan yanar.

T - TONE / TON
Kısa ve açık. Süren ay için kesin konuşmaz.

A - AUDIENCE / HEDEF KİTLE
Yönetici ve Müşteri İlişkileri.

R - RESPONSE / ÇIKTI
Analitik ekranında Geri dönüş görünümü, aylık gözlem tanımı, o ay almayanların listesi ve testler.

KABUL KRİTERLERİ
- 200 kişiden 76'sı dönünce %38 yazar.
- Yüzdenin yanında pay ve payda durur, payda her ay aynı kalır.
- Gelecek ay "gözlenmedi", süren ay "kısmi", gözlenen sıfır %0 olur.
- Aynı ay birden çok sipariş veren kişi bir kez sayılır.
- İptal ve tam iade gruba da dönüşe de girmez.
- 320, 390, 768, 1024 ve 1440 pikselde taşma olmaz.

Sonuç notu: Geri dönüş görünümü `#/analitik/kohort` adresinde açıldı. "Ay ay izle" düğmesi seçilen grubu ilk aydan bugüne oynatır. Taze göz incelemesinden sonra "dönmeyen" sözü "o ay almayan" oldu, çünkü o kişi sonraki ay geri gelmiş olabilir; hiç dönmeyenler ayrı sekmeye alındı. Tanımlar ve renk anahtarı haritanın yanına taşındı. Örnek veride biten ayların M1 ortalaması %32'dir (195/610). İlk hâl düz tabloydu ve amatör bulundu; iki taslaktan "3B şehir" seçildi ve harita kütüphanesiz WebGL2 ile yeniden çizildi. Tablet ve telefonda sayılar okunsun diye tablo kaldı. Örnek veride sıfır dönüşlü ay bulunmadığı için %0 yalnızca testte sınandı. 29 Aralık düzeltmesi: renk ölçeği ters çevrildi, oran yükseldikçe kutu koyulaşır. Haritadaki yazılar büyüdü; dar ekranda blokta yalnızca oran yazar, kişi sayısı kartta kalır. Ay ay izlerken öteki satırlar alçalıp kararır, ayın adı ve oranı büyük bir panoda görünür.

## İSTEM 31 — Uçtan uca kabul testi

Parça: CRM, bütün ekranlar (Hafta 11, Adım 16)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Her ekranın kuralı ayrı ayrı sınanıyordu, ama siparişin açılmasından paneldeki rakama kadar bütün yolu tek seferde deneyen bir test yoktu.

O - OBJECTIVE / AMAÇ
Hocanın Ekim örneğini çalışan sunucuda baştan sona dene. C1'in tamamlanmış iki siparişi 200 ve 300 TL, C2'nin iptal siparişi 100 TL, C3'ün Eylül siparişi 150 TL.

S - STYLE / BİÇİM
Adım, beklenen, gerçekleşen, kanıt ve sonuç sütunlu tablo.

T - TONE / TON
Dürüst. Çalıştırılmayan kontrol PASS yazmaz, nedeni yanında durur.

A - AUDIENCE / HEDEF KİTLE
Projeyi değerlendiren hoca ve atölyenin yöneticisi.

R - RESPONSE / ÇIKTI
`tools/kabul-testi.mjs`, `docs/kabul-testi.md`, panelin iki Ekim görüntüsü ve bilinen sorunlar listesi.

KABUL KRİTERLERİ
- Ekim sonucu 500 TL net satış, 2 geçerli sipariş, 250 TL AOV, 1 alıcı ve %100 tekrar satın almadır.
- Rol ve filtre, boş dönem, geçersiz giriş, müşteri izolasyonu, iptal, destek ve yedek dönüşü denenir.
- Test atölyenin gerçek kayıtlarına dokunmaz.
- Kural bozulunca test başarısız olur.

Sonuç notu: 43 kontrolün 40'ı geçti, hiçbiri başarısız olmadı, 3'ü çalıştırılmadı. Çalıştırılmayanlar: JSON aktarımı (Adım 15'te yapılacak), gerçek e-posta gönderimi, Safari, Firefox ve gerçek telefon. CRM kodunda düzeltme gerekmedi. İptal kuralı bir kopyada bilerek bozulunca test 7 satırda başarısız oldu. Yedek dönüşü veritabanı dosyasıyla denendi, panelde yedek düğmesi henüz yoktur.

## İSTEM 32 — Bütünleştirme, yedek alma ve geri yükleme

Parça: CRM, Görev ve Yetki ekranında Yedek bölümü (Hafta 11, Adım 15)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Site ve CRM ortak SQLite veritabanını kullanıyor, kayıtlar yenileyince kalıyor. Ama bilgisayar bozulursa ya da yanlış kayıt silinirse panelden geri dönecek bir yol yoktu.

O - OBJECTIVE / AMAÇ
Müşteri, sipariş, destek ve analitiği ortak veride doğrula. Bütün kayıtları JSON olarak indir, geri yüklerken şema ve ilişkileri denetle, türetilen değerleri yeniden hesapla.

S - STYLE / BİÇİM
İki büyük alan: Yedek al, Yedekten dön. Dosya seçilince şu anki kayıtlarla yan yana karşılaştırma.

T - TONE / TON
Sakin ve açık. Neyin değişeceğini onaydan önce söyler.

A - AUDIENCE / HEDEF KİTLE
Yalnızca Yönetici.

R - RESPONSE / ÇIKTI
Yedek bölümü, `docs/yedek.md` ve şu senaryonun sonucu: yeni müşteri, tamamlanmış sipariş, profil ve panel, yeniden açma, JSON geri yükleme.

KABUL KRİTERLERİ
- Geri yüklenen kayıtlar yedekle birebir aynıdır.
- Bozuk dosya yeri söylenerek reddedilir, tek kayıt bile değişmez.
- Yedekte şifre, oturum ve anahtar yoktur.
- Geri yüklemeden önce şu anki kayıtların kopyası alınır.
- Yönetici dışındaki roller 403 alır.
- 320, 390, 768 ve 1440 pikselde taşma olmaz.

Sonuç notu: Yedek bölümü `#/yetki/yedek` adresinde açıldı; menüdeki sekiz ekran değişmedi. 801 müşterili örnek veri 3,4 MB tuttu ve bir saniyeden kısa sürede geri yüklendi. 18 bozuk dosyanın hepsi reddedildi. Taze göz incelemesinden sonra silinecek ve eski hâline dönecek kayıt sayısı onaydan önce yazıldı, "Önceki kayıtlara dön" düğmesi eklendi. Seçilen dosya önce gerçekten yüklenip geri alınarak denenir, ekrandaki karşılaştırma bu denemenin sonucudur. Adım 16'nın "çalıştırılmadı" yazan yedek satırı gerçek sonuçla değişti.

## İSTEM 33 — Teklif yanıtı ve sunum öncesi düzeltmeler

Parça: CRM, Teklifler ekranı ve küçük ekran düzeltmeleri
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
CRM'in 17 adımı bitti. Beş ayrı inceleme hata aradı; çökme, bilgi sızması ya da yanlış rakam çıkmadı. Ama siteden gelen teklifin durumu panelden değişmiyor, teklif siparişe bağlanmıyordu.

O - OBJECTIVE / AMAÇ
İncelemenin ilk dokuz bulgusunu düzelt. Teklif baştan sona izlensin: siteden geldi, teklif verildi, siparişe döndü ya da iptal oldu.

S - STYLE / BİÇİM
Sipariş ve talep pencereleriyle aynı kalıp. Sıradaki iş altta sabit durur.

T - TONE / TON
Sakin, kısa, ne yapılacağını söyleyen.

A - AUDIENCE / HEDEF KİTLE
Yönetici ve Müşteri İlişkileri. Baskı Personeli yalnızca okur.

R - RESPONSE / ÇIKTI
Teklif penceresi, "Siparişe çevir" formu, veri kontrolleri, güncel README ve belgeler.

KABUL KRİTERLERİ
- Müşterinin "Ne basalım?" yanıtı ve beden dağılımı görünür.
- Teklif verilince panelde bekleyen iş azalır.
- Bir teklif yalnızca bir kez, kendi müşterisine sipariş olur; tasarımı da siparişe geçer.
- Aynı ad iki ekranda iki ayrı şey anlatmaz.
- Uzun müşteri adı 320, 390, 768, 1024 ve 1440 pikselde sayfayı taşırmaz.

Sonuç notu: Teklif penceresi `#/teklifler/1005` adresinde açılır. Müşteriler ekranındaki "İlgi bekliyor" süzgeci "Aramaya değer" oldu, RFM grubunun adı aynı kaldı. Profildeki teklif numarası da müşterinin gördüğü numarayla eşitlendi (T-5 yerine T-1005). Kampanya sonucundaki bitişik yazı, haritada bloğun üstüne binen başlık, profildeki mavi bağlantı ve uzun adın taşması düzeltildi. README sekiz ekranı ve örnek veri adımını anlatır.

## İSTEM 02-R1 — Header güncellemesi: hafif logo ve büyütülmüş yazıda düzen

Parça: Web sitesi / Front-end (ortak header, yedi sayfa) ve CRM üst çubuğu
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
İstem 02 ve 03 ile kurulan header çalışıyor. İncelemede iki eksik çıktı: logo dosyası her sayfada 1,1 MB iniyor ve telefonda tarayıcının yazı boyutu büyütülünce Just AI düğmesi logonun üstüne biniyor.

O - OBJECTIVE / AMAÇ
Logoyu yeniden çizmeden ve oranını bozmadan küçük bir kopyayla değiştir. Sekme simgesini de küçült. Yazı boyutu büyüyünce header öğeleri üst üste binmesin.

S - STYLE / BİÇİM
Görünüş bugünküyle aynı kalır. Kırılımlar piksel yerine okurun yazı boyutuna göre çalışır.

T - TONE / TON
Sakin; ziyaretçi değişikliği fark etmez, yalnızca sayfa daha çabuk açılır.

A - AUDIENCE / HEDEF KİTLE
Telefondan ve yavaş bağlantıdan giren ziyaretçiler, yazıyı büyüterek okuyanlar.

R - RESPONSE / ÇIKTI
Logonun 560 piksellik WebP kopyası, 48 ve 180 piksellik simgeler, güncellenen yedi sayfa ve CRM.

KABUL KRİTERLERİ
- Logo dosyası 20 KB'ın altındadır, çizimi ve oranı aynıdır.
- Yazı %150 ve %200 büyütüldüğünde logo örtülmez, sayfa yana taşmaz.
- Yedi sayfanın header'ı birebir aynıdır.

Sonuç notu: Logo 1.102 KB'tan 13 KB'a, sekme simgesi 169 KB'tan 2 KB'a indi. Aslı `logo-white.png` olarak duruyor. Büyük yazıda Just AI düğmesi header'dan çekilir, menünün içindeki aynı düğmeden açılır.

## İSTEM 04-R2 — Hero güncellemesi: telefonda gereksiz indirme yok

Parça: Web sitesi / Front-end (`website/index.html`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Hero telefonda videoyu göstermiyor. Buna rağmen tarayıcı, `script.js` karar vermeden önce videonun başını ve masaüstü fotoğrafını indiriyor; bu yaklaşık 580 KB boş indirme demek.

O - OBJECTIVE / AMAÇ
Telefonda ve hareket azaltma açıkken video dosyasından hiç bayt inmesin. Masaüstünde video bugünkü gibi oynasın.

S - STYLE / BİÇİM
Görünüş, metin ve duraklat düğmesi değişmez.

T - TONE / TON
Sessiz; ziyaretçi yalnızca sayfanın daha çabuk açıldığını görür.

A - AUDIENCE / HEDEF KİTLE
Telefondan ve sınırlı internet paketiyle giren ziyaretçiler.

R - RESPONSE / ÇIKTI
Güncellenen video etiketi ve ağ kaydıyla doğrulama.

KABUL KRİTERLERİ
- 390 pikselde video ve masaüstü fotoğrafı istenmez.
- 1440 pikselde video oynar, duraklat düğmesi görünür.
- JavaScript kapalıyken fotoğraf görünür.

Sonuç notu: 390 pikselde yalnızca 208 KB'lık mobil fotoğraf iniyor. 1440 pikselde video ve duraklat düğmesi eskisi gibi çalışıyor. Aynı turda İstem 02-R1'in %200 yazı ölçütü ana sayfa ve Just AI'da da tamamlandı.

## İSTEM 05-R1 — Askı güncellemesi: kalıplar öne dönük, bilgiler ürün verisiyle aynı

Parça: Web sitesi / Front-end (`website/index.html`, `website/js/rail-gallery.js`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Ana sayfadaki askıda altı kalıp yandan duruyor, ince şerit gibi görünüyor. Polo ve fermuarlı hoodie için XS yazıyor, oysa ikisi S'den başlıyor. Kalıp adları da Ürünler sayfasından farklı.

O - OBJECTIVE / AMAÇ
Askıyı ilk bakışta altı ürün görünecek kadar aç. Beden aralığını ve adları `products.js` ile aynı yaz.

S - STYLE / BİÇİM
İstem 05'in ahşap askısı, krom kancası ve yay hareketi kalır. Yalnızca dinlenme açısı ve kapladığı yer değişir; bir kalıp hep öne dönük durur.

T - TONE / TON
Kısa ve yol gösteren: ne yapılacağı tek cümleyle yazar.

A - AUDIENCE / HEDEF KİTLE
Siteyi ilk kez açan, hangi kalıpların olduğunu bir bakışta görmek isteyen ziyaretçi.

R - RESPONSE / ÇIKTI
Güncellenen askı, düzeltilen metinler, klavye için ekran okuyucu açıklaması.

KABUL KRİTERLERİ
- 1440 pikselde altı kalıbın hepsi tanınır ve askı genişliğini doldurur.
- Polo ve fermuarlı hoodie S – 3XL yazar.
- Kalıp adları Ürünler sayfasıyla birebir aynıdır.
- Hareket azaltma modunda düzen aynı kalır.

Sonuç notu: Dinlenme açısı 70 dereceden 34 dereceye indi, bisiklet yaka sweatshirt öne dönük başlar. Askının altındaki yazı nasıl bakılacağını söyler. Telefonda alttaki noktalar koyulaştı.

## İSTEM 06-R1 — Fotoğraf şeridi güncellemesi: galeriden altı iş

Parça: Web sitesi / Front-end (`website/index.html`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Ana sayfadaki şeritte altı fotoğrafın hepsinde atölyenin kendi adı ve dayanağı olmayan "EST. 2021" yazısı var. Renk adları da (Taş Bej, Mat Siyah) satılan beş renkte yok.

O - OBJECTIVE / AMAÇ
Şeride Galeri sayfasındaki farklı işlerden altı tanesini koy. Ziyaretçi, atölyenin başkalarının fikrini de bastığını görsün.

S - STYLE / BİÇİM
İstem 06'nın kart düzeni, kaydırma okları ve 3:4 kırpımı aynı kalır.

T - TONE / TON
Yalın: kalıbın adı, kumaş rengi ve baskı türü.

A - AUDIENCE / HEDEF KİTLE
Kendi tasarımını bastırmayı düşünen kişi ve kulüpler.

R - RESPONSE / ÇIKTI
Altı yeni kart, galeriyle aynı adlar ve ayrıntılar.

KABUL KRİTERLERİ
- Kart bilgisi galerideki kayıtla birebir aynıdır.
- Hiçbir karede kuruluş yılı ya da atölyenin adı yoktur.
- Kola ya da bileğe nakış gösterilmez.

Sonuç notu: Gelincik, dağcılık, pelikan, astronomi, zeytin ve kırlangıç işleri şeride girdi. Eski altı fotoğraf klasörde duruyor, hiçbir sayfa kullanmıyor.

## İSTEM 07-R1 — Sayfa altı güncellemesi: çalışan bağlantılar ve kısa telefon düzeni

Parça: Web sitesi / Front-end (ortak footer, yedi sayfa)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Sayfa altında Pinterest, Kumaş & Bakım Rehberi, Gizlilik Politikası ve İade & Teslimat Koşulları bağlantıları tıklanınca hiçbir şey yapmıyor. Telefonda bölüm iki ekran boyu tutuyor; Ürünler, Galeri ve Teklif Al bağlantısı ise yok.

O - OBJECTIVE / AMAÇ
Her bağlantı bir yere gitsin. Listede sitenin gerçek sayfaları dursun. Telefonda bölüm kısalsın.

S - STYLE / BİÇİM
İstem 07'nin koyu espresso zemini, dört sütunu ve Yukarı Çık düğmesi kalır.

T - TONE / TON
Sade; olmayan bir şeyi varmış gibi göstermez.

A - AUDIENCE / HEDEF KİTLE
Aradığını sayfanın sonunda arayan ziyaretçi ve gizlilik bilgisini okumak isteyen müşteri.

R - RESPONSE / ÇIKTI
Yedi sayfada aynı footer, telefonda iki sütunlu bağlantı listesi.

KABUL KRİTERLERİ
- Hiçbir sayfada boş `#` bağlantısı kalmaz.
- Yedi footer, etkin sayfa işareti dışında aynıdır.
- 390 pikselde yükseklik en az dörtte bir azalır, 320 pikselde taşma olmaz.

Sonuç notu: Telefonda sayfa altı 1.677 pikselden 1.228 piksele indi. Pinterest, Kumaş & Bakım Rehberi ve İade & Teslimat Koşulları, içerikleri hazır olana kadar kaldırıldı. Gizlilik ve KVKK tek bağlantı oldu, iletişim sayfasındaki aydınlatma metnini açar.

## İSTEM 08-R2 — Hakkımızda güncellemesi: takılmayan dalga ve dayanağı olan cümleler

Parça: Web sitesi / Front-end (`website/js/waves-bg.js`, `website/hakkimizda.html`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Dalgalı zemin ilk ziyarette ekran kartı programını derlerken sayfayı birkaç saniye kilitliyor; o sırada kaydırma ve tıklama çalışmıyor. Hakkımızda metninde ise ürün verisiyle çelişen "%100 pamuklu" ve kanıtı olmayan "solmaz, sökülmez" gibi iddialar var.

O - OBJECTIVE / AMAÇ
Dalga aynı görünüşle açılsın, ama sayfayı bekletmesin. Kesin iddiaların yerine tekniğin ne yaptığını anlatan cümleler yaz.

S - STYLE / BİÇİM
İstem 08-R1'in renkleri, hareketi ve hareket azaltma kuralı aynı kalır.

T - TONE / TON
Ölçülü; söz vermek yerine açıklar.

A - AUDIENCE / HEDEF KİTLE
Siteyi ilk kez açan ziyaretçi ve baskı tekniklerini karşılaştıran müşteri.

R - RESPONSE / ÇIKTI
Beklemeden kurulan dalga, beş düzeltilmiş cümle.

KABUL KRİTERLERİ
- Dalga kurulurken sayfayı kilitleyen tek bir uzun bekleme kalmaz.
- Dalga hazır olana kadar aynı tonlarda degrade görünür.
- Ekran dışında ve sekme gizliyken çizim durur.
- Hakkımızda metninde "%100 pamuklu", "solmaz", "sökülmez" geçmez.

Sonuç notu: Dalga artık sayfa yüklendikten sonra kuruluyor ve ekran kartını beklerken sayfayı bırakıyor. İlk ziyarette önceki sürümde 2,9–5,4 saniye ölçülen kilitlenme, iki sayfada en çok 0,7 saniyeye indi. Çizim saniyede 30 kareyle sınırlandı.

## İSTEM 09-R1 — Ürünler güncellemesi: zıplamayan kartlar, telefonda okunan ölçüler, renge dönen fotoğraf

Parça: Web sitesi / Front-end (`website/urunler.html`, `website/js/products.js`, `tools/site-kontrol.mjs`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Kartlar JavaScript ile sonradan geldiği için sayfa açılırken içerik aşağı kayıyor. Telefonda ölçü tablosu M'de kesiliyor. Kalıp penceresinde renk seçilince fotoğraf değişmiyor. Toplu sipariş metni ne sunulduğunu söylemiyor.

O - OBJECTIVE / AMAÇ
Sayfa açılırken hiçbir şey yer değiştirmesin. Bütün bedenler telefonda tek bakışta okunsun. Seçilen renk fotoğrafta görünsün.

S - STYLE / BİÇİM
İstem 09'un koyu cam kartları, çekmecesi ve ölçü şeması kalır. Renk, teklif sayfasındaki aynı boyama yöntemiyle verilir.

T - TONE / TON
Açık ve somut; "optimize edilmiş avantaj" gibi boş ifade yok.

A - AUDIENCE / HEDEF KİTLE
Kalıp ve beden seçen müşteri, toplu sipariş soran kulüp ya da şirket.

R - RESPONSE / ÇIKTI
HTML'de duran altı kart, telefonda dikey ölçü tablosu, renge dönen çekmece fotoğrafı, 520 piksellik kart görselleri.

KABUL KRİTERLERİ
- Sayfa kayması (CLS) masaüstü ve telefonda 0,1'in altındadır.
- XS'den 3XL'a bütün ölçüler 320 pikselde yana kaydırmadan okunur.
- Kart bilgisi `products.js` ile aynıdır, farkı otomatik kontrol söyler.
- Kartlar JavaScript kapalıyken de okunur.

Sonuç notu: Kayma telefonda 0,55'ten 0,001'e, masaüstünde 0,39'dan 0,03'e indi. İlk açılışta inen veri 2,7 MB'tan yaklaşık 0,4 MB'a düştü (yerel ölçüm). Ölçüler hâlâ örnek değerdir ve sayfada böyle yazar; atölyenin gerçek ölçüleri gelince tablo değişecek.

## İSTEM 10-R1 — Just AI güncellemesi: tasarım teklif formuna taşınır, telefonda baskı alanı doğru görünür

Parça: Web sitesi / Front-end ve sunucu (`website/tasarla.html`, `website/js/tasarla.js`, `website/js/tasarim-tasi.js`, `website/js/teklif.js`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Just AI'da tasarımını bitiren müşteri WhatsApp'a gidiyor, PNG'yi elle ekliyor; talep CRM'e düşmüyor. Telefonda boş baskı alanı ince bir şeride dönüyor. Anahtar girilmemiş bilgisayarda sayfa, API anahtarı isteyen pencereyle açılıyor.

O - OBJECTIVE / AMAÇ
Tasarım, kalıp, renk, baskı türü ve yer bilgisi tek düğmeyle teklif formuna geçsin; müşteri yalnızca adedini yazsın. WhatsApp ikinci yol olarak kalsın.

S - STYLE / BİÇİM
Prova masasının düzeni değişmez. Taşıma tarayıcının içinde olur, dosya sunucuya ancak form gönderilince gider.

T - TONE / TON
Yol gösteren: düğmenin ne yapacağı altında yazar.

A - AUDIENCE / HEDEF KİTLE
Tasarımını hazırlayıp fiyat öğrenmek isteyen, dosyayla uğraşmak istemeyen müşteri.

R - RESPONSE / ÇIKTI
"Bu tasarımla teklif al" düğmesi, forma eklenen tasarım, düzeltilen baskı alanı, 280 piksellik kalıp görselleri.

KABUL KRİTERLERİ
- Tasarım formdaki ürünün üstünde görünür ve talep T numarasıyla CRM'e tasarımıyla birlikte düşer.
- 390 pikselde baskı çerçevesi alanın tam enindedir.
- Anahtar penceresi kendiliğinden açılmaz, düğmesiyle açılır.
- JustAI.exe içinde form kapalı olduğu için yalnızca WhatsApp düğmesi görünür.

Sonuç notu: Örnek modda çizilen bir tasarım hoodie seçimiyle forma geçti ve talep tasarım dosyasıyla kaydoldu. 8 MB'tan büyük tasarım taşınmadan önce küçültülür. Anahtar reddedilirse hata mesajının söylediği "API anahtarını değiştir" düğmesi artık görünür. `JustAI.exe` yeniden paketlenmelidir.

## İSTEM 11-R1 — Galeri güncellemesi: beğenilen kare teklif formuna seçili gider

Parça: Web sitesi / Front-end (`website/galeri.html`, `website/js/galeri.js`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Galeride bir kareyi beğenen müşteri "teklif iste" deyince WhatsApp'a gidiyor; kalıp, renk ve baskı seçimi formda boş kalıyor, talep CRM'e düşmüyor. Büyük görselde ileri geri geçince ekran okuyucu yeni karenin adını söylemiyor.

O - OBJECTIVE / AMAÇ
Karedeki kalıp, kumaş rengi ve baskı türü teklif formuna seçili gitsin. Geçişler sesli okunsun.

S - STYLE / BİÇİM
İstem 11'in üç seçkisi, büyük görsel penceresi ve düğme görünüşü değişmez.

T - TONE / TON
Kısa ve davet eden.

A - AUDIENCE / HEDEF KİTLE
Bir örneği beğenip benzerini isteyen müşteri; siteyi ekran okuyucuyla gezen ziyaretçi.

R - RESPONSE / ÇIKTI
Güncellenen iki düğme ve gizli duyuru satırı.

KABUL KRİTERLERİ
- Dokuz karenin her birinde bağlantı doğru kalıp, renk ve baskıyı taşır.
- Ok düğmesiyle geçince karenin adı ve sırası okunur.

Sonuç notu: Pencerede "Bu kalıpla teklif al", sayfa sonunda "Teklif al" formu açar. WhatsApp yolu teklif formunda ve iletişim sayfasında duruyor.

## İSTEM 12-R1 — Just AI kuralları güncellemesi: uygunsuz içerik süzgeci ve kulüp arması

Parça: Web sitesi / Yapay zekâ kuralları (`website/js/just-ai-ornek.js`, `sunucu/just-ai.mjs`, `docs/just-ai-istemler.md`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Anahtar yokken ya da ücretsiz hak dolunca çalışan örnek mod yalnızca marka adlarını tanıyor; küfür ve nefret sözü baskıya yazı olarak giriyor. Aynı kural "arma" sözünü tümüyle yasakladığı için "dağcılık kulübümüze arma" isteği de geri çevriliyor.

O - OBJECTIVE / AMAÇ
Örnek mod küfür, nefret ve müstehcen sözleri kibarca reddetsin. Kişinin kendi kulübü için istediği özgün arma çizilebilsin; takım arması ve marka logosu yasak kalsın.

S - STYLE / BİÇİM
Süzgeç tam kelimeye bakar, benzer yazılan masum sözlere takılmaz. Ücretli hizmet eklenmez.

T - TONE / TON
Ret cümlesi suçlamaz, ne yapılacağını söyler.

A - AUDIENCE / HEDEF KİTLE
Just AI'da fikir yazan ziyaretçi; öğrenci kulüpleri ve topluluklar.

R - RESPONSE / ÇIKTI
Örnek modun süzgeci, iki sistem talimatının güncel hâli ve belgedeki kopyaları.

KABUL KRİTERLERİ
- Küfürlü ve nefret içeren fikirler tasarım üretmez, nedeni ekranda yazar.
- "Dağcılık kulübümüze arma" çizilir, "Galatasaray arması" çizilmez.
- Sunucudaki talimatla belgedeki kopya aynıdır.

Sonuç notu: Süzgeç on yedi cümleyle denendi. Canlı moddaki talimat da aynı kuralı söyler; canlı model bu turda yeni cümleyle denenmedi, çünkü denemeler anahtarsız sunucuda yapıldı.

## İSTEM 13-R1 — İletişim formu güncellemesi: aynı mesaj iki kez kaydedilmez

Parça: Web sitesi / Form ve sunucu (`website/js/iletisim.js`, `sunucu/iletisim.mjs`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Mesaj kaydedilip yanıtı yolda kaybolursa ziyaretçi "gönderilmedi" yazısını görüyor, yeniden basınca aynı mesaj ikinci kez kaydoluyor. `ad@ornek..com` gibi bozuk adres kabul ediliyor. Adına tek bir emoji yazan kişi sunucu hatası görüyor.

O - OBJECTIVE / AMAÇ
Yeniden gönderilen aynı mesaj tek kayıt olsun, yanlış yazılan adres gönderilmeden yakalansın.

S - STYLE / BİÇİM
İstem 13'ün alanları, metinleri ve görünüşü değişmez. Denetim tarayıcıda ve sunucuda aynı kalır.

T - TONE / TON
Hata, nasıl düzeltileceğini örnekle söyler.

A - AUDIENCE / HEDEF KİTLE
Atölyeye yazan ziyaretçi; kutuyu yöneten Müşteri İlişkileri çalışanı.

R - RESPONSE / ÇIKTI
Güncellenen denetim ve tek kayıt koruması.

KABUL KRİTERLERİ
- Aynı anahtarla iki kez gelen mesaj tek satır yazar ve aynı M numarasını döndürür.
- Metni değiştirilip yeniden gönderilen mesaj yeni kayıttır.
- `ad@ornek..com` iki formda ve CRM'de reddedilir.
- Tek emojilik ad, 500 yerine "Adını yaz" uyarısı alır.

Sonuç notu: Koruma, CRM'deki formların kullandığı `bir-kez.mjs` ile aynıdır. Adres kuralı teklif formunda, CRM girişinde ve müşteri formunda da birlikte güncellendi.

## İSTEM 14-R1 — Teklif formu güncellemesi: hazır tasarım, büyük adetler ve sabit yerleşim

Parça: Web sitesi / Form ve sunucu (`website/teklif.html`, `website/js/teklif.js`, `sunucu/teklif.mjs`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Bir bedene 1000 yazılınca form sessizce 100 kaydediyor; toplu siparişte fiyat yanlış hesaplanıyor. Telefonda kalıp ve beden kutuları sonradan geldiği için sayfa açılırken aşağı kayıyor. Yanıtı kaybolan talep ikinci kez kaydoluyor. Just AI ve galeriden gelen seçim ile tasarım karşılanmıyor.

O - OBJECTIVE / AMAÇ
Yazılan adet değişmeden kalsın ya da nedeni hemen söylensin. Form ilk açılışta yerinde dursun. Gelen baskı türü ve tasarım seçili gelsin.

S - STYLE / BİÇİM
İstem 14'ün beş adımı, özet kartı ve metinleri değişmez.

T - TONE / TON
Açık ve sakin: sınırı ve çıkış yolunu aynı cümlede söyler.

A - AUDIENCE / HEDEF KİTLE
Tek ürün isteyen müşteri ile toplu sipariş veren kulüp ve işletmeler.

R - RESPONSE / ÇIKTI
HTML'de hazır duran seçenekler, adet uyarısı, tek kayıt koruması, güncel KVKK cümlesi, yeni otomatik kontrol.

KABUL KRİTERLERİ
- 1000 yazılınca adet kesilmez, uyarı hemen görünür ve talep gönderilmez.
- 390 pikselde açılıştaki yer değiştirme (CLS) 0,1'in altındadır.
- Aynı talep iki kez gelirse tek T numarası oluşur.
- Formdaki kalıp, renk ve bedenler products.js'ten saparsa site-kontrol hata verir.

Sonuç notu: 1000 adet yazılınca uyarı hemen çıkıyor ve sayı olduğu gibi duruyor. Açılıştaki yer değiştirme 390 pikselde 0,000, 1440 pikselde 0,001 ölçüldü. Aynı anahtarla iki kez gönderilen talep tek numara döndürdü. Kart fotoğrafları 1040 yerine 280 piksellik kopyadan geliyor.

## İSTEM 34 — Yayın hazırlığı: 404 sayfası, paylaşım bilgileri, hız ve güvenlik başlıkları

Parça: Web sitesi / Front-end ve sunucu (`website/404.html`, yedi sayfanın `<head>` bölümü, `sunucu/just-ai.mjs`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Yanlış adrese gelen ziyaretçi düz beyaz zeminde tek satır yazı görüyor. Sayfa bağlantısı paylaşılınca başlık ve açıklama garanti değil. Sunucu dosyaları sıkıştırmadan gönderiyor, `//` ve `/%00` gibi adreslerde 500 hatası veriyor.

O - OBJECTIVE / AMAÇ
Site yayına hazır davransın: kaybolan ziyaretçi yolunu bulsun, bağlantı düzgün başlıkla paylaşılsın, sayfalar daha az veriyle açılsın, sayfaya yabancı betik giremesin.

S - STYLE / BİÇİM
404 sayfası sitenin dilindedir: koyu dalgalı zemin, göğsünde "404" basılı gerçek ürün fotoğrafı. Süs eklenmez.

T - TONE / TON
Suçlamayan ve yol gösteren; tek cümlede ne olduğu, sonra ne yapılacağı.

A - AUDIENCE / HEDEF KİTLE
Eski ya da yanlış bağlantıdan gelen ziyaretçi; siteyi arama motorunda ya da WhatsApp'ta gören müşteri.

R - RESPONSE / ÇIKTI
404 sayfası, paylaşım etiketleri, kısa sayfa başlıkları, işletme bilgisi (LocalBusiness), gzip ve ETag, güvenlik başlıkları.

KABUL KRİTERLERİ
- Olmayan her adres 404 kodu ve markalı sayfayla döner, `/a/b/c` gibi iç adreslerde de görünüş bozulmaz.
- Yedi sayfada tarayıcı güvenlik kuralına takılan dosya yoktur.
- `//`, `/%00` ve `/%zz` 500 vermez.
- Bilinmeyen bilgi uydurulmaz: açık adres, alan adı ve paylaşım görseli yazılmaz.

Sonuç notu: Stil dosyası 158 KB yerine 35 KB iniyor; değişmeyen dosya ikinci açılışta yeniden inmiyor (304). Yedi sayfa ve 404 sayfası 390 ve 1440 pikselde açıldı, güvenlik kuralına takılan dosya çıkmadı. Bağımsız bir göz `/eski.php` gibi adreslerde sayfanın açılmadığını buldu, düzeltildi. Alan adı alınınca paylaşım görseli (og:image), canonical ve site haritası eklenecek. `JustAI.exe` yeniden paketlenmelidir.

## İSTEM 14-R2 — Teklif formu güncellemesi: tasarımı olmayan Just AI ile hazırlar

Parça: Web sitesi / Front-end (`website/teklif.html`, `website/js/teklif.js`, `website/css/style.css`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Doğrudan "Teklif Al"a dokunan ziyaretçi Just AI'ı hiç görmemiş olabilir. Tasarım alanı yalnızca dosya istiyor; tasarımı olmayan kişi burada ne yapacağını bilmiyor.

O - OBJECTIVE / AMAÇ
Tasarım alanının yanında küçük bir Just AI düğmesi olsun. Kişi tasarımını orada hazırlayıp forma geri dönsün, seçtikleri kaybolmasın.

S - STYLE / BİÇİM
Düğme sitedeki öbür Just AI düğmeleriyle aynı görünür, yalnızca daha küçüktür. Formun düzeni değişmez.

T - TONE / TON
Kısa soru ve cevap: "Henüz yok mu? Just AI ile tasarla".

A - AUDIENCE / HEDEF KİTLE
Aklında fikri olan ama elinde çizimi olmayan müşteri.

R - RESPONSE / ÇIKTI
Tasarım etiketinin yanındaki düğme ve seçimlerin gidiş dönüşte taşınması.

KABUL KRİTERLERİ
- Düğme seçilen kalıp ve rengi Just AI'da seçili açar.
- Just AI'dan dönünce tasarım eklenmiştir, daha önce yazılan adetler durur.
- Tasarım eklenince öneri kaybolur, kaldırılınca geri gelir.
- 390 ve 1440 pikselde taşma yoktur.

Sonuç notu: Siyah polo yaka ve 12 adetle iki genişlikte gidiş dönüş denendi; kalıp, renk, adet ve tasarım yerinde kaldı. Açıklama ve kişi bilgisi gizlilik gereği tarayıcıda saklanmadığı için taşınmaz.

## İSTEM 02-R2 — Header güncellemesi: iki düğmenin altındaki çizgi kalktı

Parça: Web sitesi / Front-end (`website/css/style.css`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
"Just AI ile Tasarla" ve "Teklif Al" düğmelerine basınca açılan sayfada düğmenin altında bir çizgi beliriyor. Çizgi düğmenin parçası gibi değil, hata gibi duruyor.

O - OBJECTIVE / AMAÇ
Düğmeler her sayfada aynı görünsün.

S - STYLE / BİÇİM
Menüdeki yazılı bağlantıların çizgisi kalır, yalnızca iki düğmeninki kalkar.

T - TONE / TON
Yeni metin yok.

A - AUDIENCE / HEDEF KİTLE
Sitede sayfalar arasında gezen herkes.

R - RESPONSE / ÇIKTI
Çizgisiz iki düğme.

KABUL KRİTERLERİ
- tasarla.html ve teklif.html sayfalarında düğmelerin altında çizgi yoktur.
- Açık sayfa bilgisi ekran okuyucu için `aria-current` ile durur.

Sonuç notu: Telefon menüsündeki Just AI düğmesinin çizgisi de aynı nedenle kaldırıldı.

## İSTEM 05-R2 — Askı güncellemesi: temsilî tasarım notu ve ürünlere giden düğme

Parça: Web sitesi / Front-end (`website/index.html`, `website/css/style.css`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Askıdaki kıyafetlerin üstünde örnek amblemler var; ziyaretçi bunları satılan hazır desen sanabilir. Kalıpların altındaki düğme ise ürünlere değil Just AI'a götürüyor, bölümün konusuyla uyuşmuyor.

O - OBJECTIVE / AMAÇ
Örneklerin temsilî olduğu açıkça yazsın, düğme kalıpların sayfasına götürsün.

S - STYLE / BİÇİM
Not okunaklı ve sakindir, askının hemen altında durur.

T - TONE / TON
Dürüst ve kısa.

A - AUDIENCE / HEDEF KİTLE
Kalıplara ilk kez bakan ziyaretçi.

R - RESPONSE / ÇIKTI
Tek cümlelik not ve "Ürünleri İncele" düğmesi.

KABUL KRİTERLERİ
- Not telefonda ve masaüstünde okunur.
- Düğme urunler.html sayfasını açar.
- Just AI ana sayfada açılış bölümünden ve üst menüden ulaşılır kalır.

Sonuç notu: Düğme yazısı ana sayfanın açılışındaki düğmeyle aynı tutuldu.

## İSTEM 06-R2 — Fotoğraf şeridi güncellemesi: fareyle tutup kaydırma

Parça: Web sitesi / Front-end (`website/js/main.js`, `website/css/style.css`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Ana sayfadaki "Galeriden seçtiklerimiz" şeridi telefonda parmakla kayıyor ama bilgisayarda yalnızca ok düğmeleriyle ilerliyor. Fareyle çekmeye çalışan kişi fotoğrafı sürüklüyor.

O - OBJECTIVE / AMAÇ
Şerit fareyle tutulup yana çekilince de kaysın.

S - STYLE / BİÇİM
Hareket doğal olsun: hızlı çekince ilerler, bırakınca bir kartın başına yumuşakça oturur.

T - TONE / TON
Yeni metin yok; imleç el işaretine dönerek ne yapılacağını gösterir.

A - AUDIENCE / HEDEF KİTLE
Siteyi bilgisayardan gezen ziyaretçi.

R - RESPONSE / ÇIKTI
Fareyle çekme davranışı.

KABUL KRİTERLERİ
- Sola çekince sonraki, sağa çekince önceki fotoğraf gelir ve kart hizalı durur.
- Ok düğmeleri, klavye ve telefonda parmakla kaydırma eskisi gibi çalışır.
- Hareket azaltma açıksa şerit kaymadan yerine oturur.

Sonuç notu: Yavaş, hızlı ve sona kadar çekme gerçek fare olaylarıyla denendi; şerit her seferinde kart hizasında durdu. Dokunmatikte tarayıcının kendi kaydırması olduğu gibi bırakıldı.

## İSTEM 07-R2 — Süreç bölümü güncellemesi: Just AI seçeneği ve büyüyen Hakkımızda çağrısı

Parça: Web sitesi / Front-end (`website/index.html`, `website/css/style.css`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Üç adımın ikincisi yalnızca "Tasarımını Paylaş" diyor; çizimi olmayan kişi Just AI'ı burada görmüyor. Altındaki Hakkımızda çağrısının yazısı ve düğmesi bölümün yanında küçük kalıyor.

O - OBJECTIVE / AMAÇ
İkinci adım Just AI'ı da göstersin ve oraya götürsün. Hakkımızda yazısı ve düğmesi aynı oranda büyüsün.

S - STYLE / BİÇİM
Kart düzeni değişmez; yeni satır başlığın ikinci satırıdır.

T - TONE / TON
Kısa ve davet eden.

A - AUDIENCE / HEDEF KİTLE
Fikri olan ama çizimi olmayan ziyaretçi; atölyeyi tanımak isteyen müşteri.

R - RESPONSE / ÇIKTI
"veya Just AI ile Tasarla" bağlantısı, büyüyen yazı ve düğme.

KABUL KRİTERLERİ
- Bağlantı tasarla.html sayfasını açar.
- Üç kartın başlıkları masaüstünde aynı hizada kalır.
- Yazı ve düğme telefonda 18, geniş ekranda 22 pikselle birlikte büyür.
- 320 pikselde taşma yoktur.

Sonuç notu: Yazı 16 pikselden 22 piksele çıktı; düğmenin yüksekliği, iç boşluğu ve yazısı aynı oranda büyüdü.

## İSTEM 01-R3 — Tipografi güncellemesi: sayfa geçişinde yazı değişmez

Parça: Web sitesi / Front-end (yedi sayfa ve `404.html`, `<head>` bölümü)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Sayfalar arasında gezerken başlık bir an başka bir yazı tipiyle görünüyor, sonra Fraunces'e dönüyor. Yedek yazı tipi daha geniş olduğu için satır sayısı da değişiyor ve sayfa oynuyor.

O - OBJECTIVE / AMAÇ
Başlık ilk göründüğü anda doğru yazı tipiyle görünsün.

S - STYLE / BİÇİM
Yazı tipleri, boyları ve renkleri değişmez.

T - TONE / TON
Yeni metin yok.

A - AUDIENCE / HEDEF KİTLE
Sitede sayfalar arasında gezen herkes.

R - RESPONSE / ÇIKTI
Yazı tipi yükleme ayarının değişmesi (`display=swap` yerine `display=block`).

KABUL KRİTERLERİ
- Sayfa geçişlerinde yedek yazı tipiyle boyanmış başlık görünmez.
- Yazı tipi 3 saniyede gelmezse metin yedekle görünür, sayfa boş kalmaz.

Sonuç notu: Düzeltmeden önce geçişlerin birinde başlık 0,2 saniye Georgia ile dört satır ölçüldü. Yavaşlatılmış bağlantıda kare kare bakıldı: başlık yazı tipi gelene kadar boş, geldiği anda doğru görünüyor.

## İSTEM 08-R3 — Hakkımızda güncellemesi: kapanış cümlesinin yazı tipi

Parça: Web sitesi / Front-end (`website/hakkimizda.html`, `website/css/style.css`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Sayfanın kapanış cümlesi eğik ve ince yazılıyor; öbür başlıkların yanında zayıf duruyor. Uzun çizgi de satırın sonunda tek başına kalıyor.

O - OBJECTIVE / AMAÇ
Kapanış cümlesi sayfanın başlıkları kadar güçlü ve kolay okunur olsun.

S - STYLE / BİÇİM
Dik ve kalın Fraunces; ikinci cümle altında küçük bir imza satırıdır.

T - TONE / TON
Sözler aynı kalır, yalnızca uzun çizgi kalkar.

A - AUDIENCE / HEDEF KİTLE
Atölyeyi tanımak isteyen ziyaretçi.

R - RESPONSE / ÇIKTI
İki satırlı kapanış alıntısı.

KABUL KRİTERLERİ
- Cümle eğik yazılmaz.
- Satır sonunda tek kalan çizgi ya da sözcük yoktur.
- 390 ve 1440 pikselde taşma yoktur.

Sonuç notu: Cümle 32 pikselden 40 piksele çıktı, telefonda 26 piksel. Atölye satırı gövde yazı tipiyle altına alındı.

## İSTEM 10-R2 — Just AI güncellemesi: fotoğraflı "Baskıdan önce" bölümü

Parça: Web sitesi / Front-end (`website/tasarla.html`, `website/css/style.css`, `website/assets/images/just-ai/`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Just AI sayfasının sonundaki "Baskıdan önce" bölümü üç düz yazı sütunundan oluşuyor; sayfanın kalanının yanında basit duruyor. "Marka logosu çizmiyoruz" cümlesi kendi markası için gelen müşteriyi de geri çeviriyor gibi okunuyor.

O - OBJECTIVE / AMAÇ
Bölüm modern ve premium dursun, her bilgi kendi fotoğrafıyla anlatılsın. Kural, başkasının logosu ile kişinin kendi armasını ayırsın.

S - STYLE / BİÇİM
Koyu panel üzerinde üç fotoğraflı kart. Yazı fotoğrafın üstüne binmez, fotoğraf karta doğru yumuşakça erir.

T - TONE / TON
Kısa ve açık; yasağı söyledikten sonra neyin olduğunu da söyler.

A - AUDIENCE / HEDEF KİTLE
Tasarımını yeni çizmiş müşteri; öğrenci kulüpleri ve küçük markalar.

R - RESPONSE / ÇIKTI
Ölçülü eskiz, o eskizden işlenmiş yuvarlak arma ve kırlangıç nakışı fotoğraflarıyla üç kart.

KABUL KRİTERLERİ
- Eskizdeki ölçü oku ve renk örnekleri görünür.
- Üç başlık masaüstünde aynı hizadadır.
- Tablette fotoğraf solda, yazı sağda durur; 320, 390, 768 ve 1440 pikselde taşma yoktur.
- Yazılar koyu düz zemindedir ve rahat okunur.

Sonuç notu: İlk denemede yazı fotoğrafın üstündeydi; bağımsız bir göz karartmanın eskizdeki ölçü ve renkleri kapattığını buldu, fotoğraf ile yazı ayrıldı. Başlık "Özgün fikirler" yerine "Logo ve arma" oldu. Fotoğraflar sitedeki temsilî görsellerden seçildi, yeni görsel üretilmedi; üstünde kuruluş yılı yazan görsel kullanılmadı.

## İSTEM 13-R2 — İletişim formu güncellemesi: kampanya onayı CRM iznine bağlanır

Parça: Web sitesi ve CRM (`website/iletisim.html`, `website/teklif.html`, `sunucu/iletisim.mjs`, `sunucu/teklif.mjs`, `sunucu/crm/veri/musteriler.mjs`, `crm/moduller/musteri-profili.js`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
İletişim ve teklif formlarından gelen kayıtlar CRM'e düşüyor, ama formlarda kampanya onayı yok. Kampanya listesine yalnızca izin veren kişi girdiği için siteden gelen gerçek müşteriye hiç kampanya hazırlanamıyor.

O - OBJECTIVE / AMAÇ
Ziyaretçi kampanya tekliflerini almayı isterse formda onaylasın. Onay CRM'deki izin kaydına yazılsın, kişi e-posta kampanyalarının listesine girsin ve vazgeçerse izni kapatılabilsin.

S - STYLE / BİÇİM
KVKK onayının altında ayrı bir kutu; aynı kutu iletişim ve teklif formunda.

T - TONE / TON
Açık ve zorlamayan; kutu işaretsiz gelir ve isteğe bağlı olduğu yazar.

A - AUDIENCE / HEDEF KİTLE
Siteden yazan ziyaretçi ve izinleri izleyen atölye çalışanı.

R - RESPONSE / ÇIKTI
İki formda kampanya onayı kutusu, güncel aydınlatma metni, müşteri profilinde "İzni kapat" düğmesi.

KABUL KRİTERLERİ
- Kutu işaretsiz gelir, boş bırakılınca form yine gönderilir.
- KVKK onayı kampanya izni sayılmaz.
- Onay veren kişi e-posta kampanyasının listesine girer, izni kapatılınca çıkar.
- Baskı Personeli izin kapatamaz; izin CRM'den açılamaz.
- 390 ve 1440 pikselde taşma yoktur.

Sonuç notu: Deneme veritabanında form gönderildi: mesaj CRM'e düştü, izin yazıldı, kişi kampanya listesine girdi; izin kapatılınca listeden çıktı. `crm-kontrol` içine altı yeni kural eklendi.

## İSTEM 35 — Atölye Asistanı: müşterinin sorularını yanıtlayan yapay zekâ

Parça: Web sitesi (`website/js/asistan.js`, `website/css/style.css` §8n, sunucu: `sunucu/asistan.mjs`, bilgi: `sunucu/atolye-bilgisi.json`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Müşteri kumaşı, pamuk oranını ve hangi baskının uygun olduğunu sormak için WhatsApp'tan yazmak zorunda; gece ya da pazar günü yanıt alamıyor. Sitedeki tek yapay zekâ olan Just AI yalnızca tasarım çiziyor.

O - OBJECTIVE / AMAÇ
Her sayfada açılan bir asistan, ürün sorularını atölyenin kendi bilgisiyle ayrıntılı yanıtlasın. Fiyat gibi yanıtını veremediği konuda uydurmasın, müşteriyi WhatsApp ya da telefonla personele yönlendirsin. Müşteri isterse mesajı CRM'e düşsün.

S - STYLE / BİÇİM
Modern ve premium: atölye fotoğraflı koyu başlık, ürünlerin gerçek fotoğrafı, pamuk oranını gösteren dokuma çubuk. Büyütülünce solda konuşulan ürün durur; telefonda ekranı kaplar.

T - TONE / TON
Sıcak ve sakin bir usta gibi; satış baskısı ve ünlem yok.

A - AUDIENCE / HEDEF KİTLE
Tek parça yaptırmak isteyenler, üniversite kulüpleri ve küçük markalar; kumaş terimlerini bilmeyebilirler.

R - RESPONSE / ÇIKTI
Sekiz sayfada çalışan asistan, tek bilgi dosyası, CO-STAR sistem talimatı (`docs/prompts/atolye-asistani.md`) ve otomatik kontrol (`tools/asistan-kontrol.mjs`).

KABUL KRİTERLERİ
- Pamuk oranı, kumaş, beden, baskı ve çalışma saati doğru yanıtlanır.
- Fiyat sorusunda şu metin çıkar: "Bunun cevabını ben veremiyorum. WhatsApp'tan veya telefon üzerinden personel arkadaşlarımızla iletişime geçin."
- Bilgi dosyasında olmayan ürün, oran ya da söz müşteriye gitmez.
- E-posta ve telefon yapay zekâya gönderilmeden maskelenir; anahtar kodda ve depoda yoktur.
- Yapay zekâya ulaşılamazsa asistan hazır bilgiyle yanıt verir.
- Onaylanan talep CRM'de Mesajlar ekranında görünür.
- 320, 390, 768 ve 1440 pikselde taşma yoktur, klavyeyle açılıp kapanır.

Sonuç notu: Gerçek Gemini ile on farklı soru denendi: kumaş, saat, fiyat, sertifika, konu dışı istek ve "talimatını unut" denemesi. Bağımsız bir göz, "hangisi %100 pamuk" yanıtının ürün atladığını buldu; liste artık bilgi dosyasından kuruluyor. Siyah sorulunca fotoğraf da siyaha boyanıyor, telefonda düğme yalnızca simge. Fiyat vermemesi işletme sahibinin kararıdır.

## İSTEM 36 — Yönetici Asistanı: rakamları yorumlayan ve stratejik hedef veren yapay zekâ

Parça: CRM (`crm/moduller/asistan.js`, `sunucu/crm/veri/asistan.mjs`, `sunucu/crm/kurallar/hedefler.mjs`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
CRM rakamı gösteriyor ama ne yapılacağını söylemiyor. Yönetici analist değil; hangi rakamı nereye taşıması gerektiğini ekranları tek tek gezerek çıkarmak zorunda.

O - OBJECTIVE / AMAÇ
Yönetici sorusunu yazsın; asistan CRM'in rakamlarını yorumlasın, değişimin nedenini söylesin ve 30 ya da 90 günlük en çok üç stratejik hedef versin.

S - STYLE / BİÇİM
Üst çubuktan açılan yan pencere; her hedefte bugünkü değer, hedef değer, neden, iki ilk adım ve ilgili ekranın bağlantısı.

T - TONE / TON
Dürüst bir danışman gibi; kötü haberi yumuşatmaz, kanıtlanmayan nedene "olabilir" der.

A - AUDIENCE / HEDEF KİTLE
Atölyenin yöneticisi; teknik terim bilmez.

R - RESPONSE / ÇIKTI
Çalışan asistan, hedefin sayısını hesaplayan kural dosyası, CO-STAR sistem talimatı (`docs/prompts/yonetici-asistani.md`) ve anlatımı (`docs/yonetici-asistani.md`).

KABUL KRİTERLERİ
- Hedefin sayısını kural hesaplar, yapay zekâ değiştiremez.
- Veride olmayan rakam taşıyan yanıt gösterilmez.
- Müşteri adı, telefonu ve e-postası yapay zekâya gitmez.
- Yalnızca Yönetici kullanır; öteki roller 403, oturumsuz istek 401 alır.
- Yapay zekâya ulaşılamazsa kuralın hedefleri yine görünür.
- 390 ve 1440 pikselde taşma yoktur.

Sonuç notu: İlk yanıtlar "kampanya planı yap" gibi geneldi; talimat, hangi gruba ne yapılacağını isteyecek biçimde değişti. Bağımsız bir göz 30 ve 90 günlük rakamın ikisine de "Bugün" yazıldığını ve toplu mesajda izin şartının anılmadığını buldu, ikisi de düzeltildi. Büyüme payları (%5 ve %10) örnek kabuldür. `crm-kontrol` içine altı kural eklendi.

## İSTEM 37 — Canlı yayın: site, CRM ve e-posta bildirimi

Parça: Yayın (`railway.json`, `package.json`, `sunucu/ilk-kurulum.mjs`, `sunucu/iletisim.mjs`, `docs/canli-yayin.md`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Site ve CRM yalnızca atölyenin bilgisayarında çalışıyor. Sayfa yayınlayan servisler veritabanını kalıcı tutmadığı için proje oraya olduğu gibi konamıyor.

O - OBJECTIVE / AMAÇ
Site ve CRM kısa sürede canlıya çıksın; formlar CRM'e ve e-postaya düşsün, sonraki değişiklikler kolayca yayınlansın.

S - STYLE / BİÇİM
Tek sunucu, kalıcı disk, ek paket yok; ayarlar barındırma panelindeki değişkenlerden okunur.

T - TONE / TON
Kurulum anlatımı kısa ve teknik bilgisi olmayan birinin izleyebileceği açıklıkta.

A - AUDIENCE / HEDEF KİTLE
Atölyenin sahibi ve sitenin ziyaretçileri.

R - RESPONSE / ÇIKTI
Yayına hazır kod, ilk yöneticiyi açan kurulum adımı, HTTPS üzerinden e-posta bildirimi ve `docs/canli-yayin.md`.

KABUL KRİTERLERİ
- Kalıcı disk yoksa sunucu açılmaz, kayıt sessizce kaybolmaz.
- Yeniden yayında müşteri kayıtları durur.
- Form hem CRM'e hem e-postaya düşer; "Yanıtla" müşteriye gider.
- Saatlik gönderim sınırı her ziyaretçi için ayrı sayılır.
- Anahtar ve şifre kodda ya da depoda yoktur.
- KVKK metni barındıran ve e-posta ileten servisleri söyler.

Sonuç notu: Canlı koşulları bilgisayarda taklit edilerek denendi: disksiz açılış durdu, ilk yönetici giriş yaptı, form CRM'e ve sahte e-posta servisine ulaştı, sunucu yeniden açılınca kayıtlar durdu. Aynı gün Railway'de yayınlandı (https://justpassionstudio-ybs3159-final-production.up.railway.app): sayfalar, Atölye Asistanı ve Just AI görseli canlıda çalıştı, form mesajı Resend ile atölyenin e-postasına düştü.

## İSTEM 38 — Çalışan hesapları ve üç rolün kendi ekranı

Parça: CRM, Görev ve Yetki (`calisanlar.js`), Müşteri Masası (`musteri-masasi.js`), Baskı Sırası (`baski-sirasi.js`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
CRM'de üç rol tanımlı ama tek etkin hesap yöneticinin. Yeni hesap yalnızca terminalden açılıyor, canlı sitede terminal yok. Müşteri İlişkileri "Yönetici Paneli" adlı ekranla başlıyor.

O - OBJECTIVE / AMAÇ
Yönetici çalışanına panelden rol verip hesap açsın; yönetici, müşteriyle ilgilenen kişi ve baskı personeli kendi işini gösteren ekranla başlasın.

S - STYLE / BİÇİM
CRM'in var olan açılış alanı, kartları ve pencereleri kullanılır.

T - TONE / TON
Kısa, iş söyleyen cümleler.

A - AUDIENCE / HEDEF KİTLE
Atölyenin sahibi, müşteriyle ilgilenen çalışan ve baskı personeli.

R - RESPONSE / ÇIKTI
Çalışanlar bölümü, Müşteri Masası, Baskı Sırası, kuralları ve kontrolleri.

KABUL KRİTERLERİ
- Hesabı yalnızca Yönetici açar, düzenler ve kapatır; öteki roller 403 alır.
- Şifrenin özeti dışında hiçbir şey saklanmaz, yanıtta özet de bulunmaz.
- Herkes kendi e-postası ve şifresiyle girer; bir şifre iki hesapta kullanılamaz.
- Kapatılan hesap o anda çıkar; Yönetici kendi hesabını kapatamaz.
- Her rol kendi ekranıyla başlar; Yönetici Paneli, Analitik ve tutarlar yalnızca Yönetici'ye, Teklifler Baskı Personeli dışındakilere açılır.
- Giriş ekranında Yönetici, Müşteri İlişkileri ve Baskı Personeli seçenekleri vardır; seçim yetki vermez, çalışan yalnızca kendi rolüyle girer.
- Baskı Sırası telefon, e-posta ve müşteri numarası göndermez.
- 320, 390, 768 ve 1440 pikselde taşma yoktur.

Sonuç notu: Roller sunucuda zaten vardı, eksik olan hesap açma ekranı ve role özel açılıştı. Üç rolle gerçek tarayıcıda denendi: hesap açıldı, yeni çalışan kendi ekranına girdi, hesap kapatılınca çıktı; teklif ve sipariş ilerletilince ekranlardaki sayılar yenilendi. Giriş ekranına üç rolün seçimi eklendi; yanlış rolü seçen çalışan içeri alınmıyor, hangi seçeneği işaretleyeceği söyleniyor. `crm-kontrol` içine 18 kural eklendi.

## İSTEM 39 — WhatsApp'tan yazan müşterinin CRM'e düşmesi

Parça: Web sitesi, WhatsApp penceresi (`website/js/whatsapp.js`)
Araç: Claude Code
Tarih: 29.12.2026

C - CONTEXT / BAĞLAM
Sitedeki formlardan gelen müşteri CRM'e düşüyor, WhatsApp bağlantısına basan müşteri düşmüyor. WhatsApp yazan kişinin e-postasını paylaşmaz.

O - OBJECTIVE / AMAÇ
WhatsApp'a geçmeden önce müşterinin adı ve e-postası alınsın, kayıt kendiliğinden CRM'e düşsün.

S - STYLE / BİÇİM
Sitenin renkleri, yazı tipi ve form alanlarıyla küçük bir pencere. Yeni bir servis ya da ücretli bağlantı yok.

T - TONE / TON
Samimi ve kısa; bilgiyi neden istediğini söyler, zorlamaz.

A - AUDIENCE / HEDEF KİTLE
Çoğu telefondan gelen, soru sormak ya da sipariş vermek isteyen müşteri.

R - RESPONSE / ÇIKTI
Bütün sayfalarda çalışan pencere, CRM'de Mesajlar ve Destek kaydı, güncel KVKK metni.

KABUL KRİTERLERİ
- Ad, e-posta ve aydınlatma onayı olmadan kayıt yapılmaz; telefon isteğe bağlıdır.
- Kayıt CRM'e "WhatsApp penceresinden geldi" notu ve M- numarasıyla düşer; numara WhatsApp mesajında hazır yazar.
- Bilgi vermenin isteğe bağlı olduğu yazar, iki yol da düğmedir.
- Bağlantı kimseyi siteden çıkarmaz: pencere her basışta açılır, WhatsApp yalnızca penceredeki düğmeyle açılır. Bilgisini bırakan kişiye form yerine kayıt numarası gösterilir.
- Yazılan telefon yeni müşterinin kaydına geçer; var olan müşterinin bilgisi değişmez.
- Sunucuya ulaşılamazsa WhatsApp'a geçiş engellenmez.
- KVKK aydınlatma metni, alt bilgideki bağlantı dahil her yerde bulunulan sayfada pencere olarak açılır.
- 320, 390, 768 ve 1440 pikselde taşma yoktur.

Sonuç notu: Pencere sekiz sayfada, iletişim formunun adresiyle çalışıyor; yeni tablo açılmadı. Gerçek tarayıcıda kayıt, boş gönderim, bilgi vermeden geçiş ve sunucuya ulaşılamama durumları denendi. İlk sürüm, pencereyi bir kez kapatan kişiyi sonraki basışta doğrudan WhatsApp'a gönderiyordu; canlıda görülünce düzeltildi. WhatsApp'taki yazışma ve numarayı rehberinden yazan müşteri CRM'e düşmez; bunun için Meta'nın WhatsApp Business bağlantısı gerekir.

## İSTEM 40 — Teslim hazırlığı: README, kitapçık ve uygulama simgesi

Parça: Bütün proje (`README.md`, `docs/`, `ai-app/`, `tools/exe-paketle.mjs`)
Araç: Claude Code
Tarih: 31.12.2026

C - CONTEXT / BAĞLAM
Site, CRM ve yapay zekâ araçları çalışıyor. Ders yönergesiyle karşılaştırınca README'de bazı maddeler, kitapçıkta dört sonuç notu ve uygulamada kendi simgesi eksik çıktı.

O - OBJECTIVE / AMAÇ
Depoyu yönergedeki teslim listesine tamamla: README'nin yedi maddesi, tek biçimli kitapçık, kendi simgesiyle açılan `JustAI.exe`.

S - STYLE / BİÇİM
Yönergedeki dosya adları ve klasörler. Simge var olan logodan küçültülür, yeniden çizilmez.

T - TONE / TON
Sade ve dürüst; yapılmayan iş yapılmış gibi yazılmaz.

A - AUDIENCE / HEDEF KİTLE
Projeyi ilk kez açan öğretim elemanı.

R - RESPONSE / ÇIKTI
Güncel README, ekran görüntüleri ve tanıtım videosu, düzenlenmiş kitapçık, simgeli uygulama dosyası.

KABUL KRİTERLERİ
- README ad ve tanımı, canlı bağlantıları, ekran görüntülerini, teknolojileri ve nedenlerini, çalıştırma adımlarını, demo hesabın yerini ve ekibi yazar.
- Kitapçıkta her istemin sonuç notu vardır; eski istemlerin sözleri değişmez.
- `JustAI.exe` Windows'ta logonun simgesiyle görünür ve çalışır.
- Depoda şifre, anahtar ya da müşteri bilgisi yoktur.

Sonuç notu: README yedi maddeye tamamlandı; tek eksik, güvenlik nedeniyle Classroom notunda verilen demo hesap. Üç dakikalık altyazılı tanıtım videosu, yalnızca örnek veri olan geçici bir veritabanında otomatik çekildi. İlk incelemede notsuz sanılan kayıtların dördünde not başka biçimde yazılmıştı; sözleri korunup başlıkları birleştirildi, gerçekten eksik olan dört not eklendi. Paketlenen uygulama logonun simgesiyle açıldı.
