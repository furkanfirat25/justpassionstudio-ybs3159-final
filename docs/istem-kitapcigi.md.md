ORTAK KISITLAR (her istemde geçerli)- Önce docs/design-system.md, css/tokens.css ve ilgili HTML dosyalarını oku.- Proje klasik çok sayfalı HTML sitesidir (MPA). SPA, React, Vue, Next.js

kullanma.- Yalnızca bu istemin konusu olan bileşeni geliştir; diğer bölümlere dokunma.- Renk, font, boşluk ve radius değerlerini yalnızca tokens.css

değişkenlerinden al.- Semantik HTML kullan; klavye odağı her zaman görünür kalsın.- Animasyonlarda prefers-reduced-motion tercihine uy.- Var olmayan işletme bilgisini gerçekmiş gibi yazma; açık yer tutucu kullan.- Sonda değiştirdiğin dosyaları ve doğruladığın / doğrulayamadığın kabul

kriterlerini ayrı listele.

SKILL KURALLARI (Claude'a yüklü skill'ler: Design DNA, Taste Skill, Frontend

Design, Scrollcraft, Modern Web Guidance, UI UX Pro Max)- Bu istemde adı geçen skill'leri kullan; adı geçmeyenleri devreye sokma.- Öncelik sırası: bu istemdeki kısıtlar > docs/design-system.md ve design

dna.json (Design DNA) > Taste Skill > Frontend Design / Scrollcraft

önerileri. UI UX Pro Max yalnızca danışmandır: önerdiği palet veya font marka

DNA'sının yerine geçmez.- Bir web API'si veya CSS özelliği kullanmadan önce Modern Web Guidance ile

güncel en iyi uygulamayı ve tarayıcı desteğini kontrol et (yüklüyse).- Skill React, Tailwind, GSAP, Lenis gibi bir kütüphane önerirse kullanma;

aynı etkiyi HTML5, CSS3 ve Vanilla JavaScript ile kur (CSS scroll-driven

animation, IntersectionObserver). Gerçekten gerekiyorsa önce gerekçesini yaz

ve onay iste.- Skill doğrudan uygulamaya geçmek istese bile önce kısa uygulama planını

göster.- Raporun sonunda hangi skill'in hangi kararı etkilediğini tek satırla yaz.

Istem 01 · Tasarım sistemi ve proje iskeleti

C - CONTEXT / BAĞLAM

Sen kıdemli bir UI/UX tasarımcısı, sanat yönetmeni ve frontend mimarısın.

Bandırma'da konumlandırılmış çağdaş modern şekilde müşterilere hem magazadan hem de websitesi üzerinde hizmet verecek olan bir tişört ve de sweatshirt atölyesi olacak. Müşterilere Premium bir his yaratmak amacım. Markalar, topluluklar ve bağımsız tasarımcılar için farklı kumaş gramajlarında hızlı üretim yapan tasarım ve baskı atölyesi JustPassionStudio için çok sayfalı bir web sitesi geliştiriyoruz. Atölyemizde paralel çalışan 2× Epson DTG, 2× DTF baskı istasyonu ve özel nakış altyapısı bulunuyor. Orijinal logo assets/images/logo.png yolundadır: \[daha minimal ve sade şık his uyandıran sarı tonlarının bulunduğu geçişli bir logo]. Bu aşamada siteyi bitirmeyeceğiz; yalnızca tasarım sistemini ve 6 sayfalık proje iskeletini kuracağız." O - OBJECTIVE / AMAÇ

1\) Klasörü incele. 2) Kısa bir tasarım gerekçesi yaz. 3) Renk, tipografi, 8px

Page 6 of 25

Hafta 9 Case Study: Kendi Start-up'ın İçin Web Sitesi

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

KABUL KRITERLERI- Altı bağımsız HTML dosyası var ve hepsi lang="tr".- Navigasyon bağlantıları gerçek .html dosyalarına gidiyor.- Bütün sayfalar aynı tokens.css ve style.css dosyalarını kullanıyor.- 320px genişlikte yatay taşma yok.- Terracotta / krem metin kontrastı en az 4,5:1.- Tasarım kararları design-system.md içinde belgelenmiş.ORTAK KISITLAR (her istemde geçerli)- Önce docs/design-system.md, css/tokens.css ve ilgili HTML dosyalarını oku.- Proje klasik çok sayfalı HTML sitesidir (MPA). SPA, React, Vue, Next.js

kullanma.- Yalnızca bu istemin konusu olan bileşeni geliştir; diğer bölümlere dokunma.- Renk, font, boşluk ve radius değerlerini yalnızca tokens.css

değişkenlerinden al.- Semantik HTML kullan; klavye odağı her zaman görünür kalsın.- Animasyonlarda prefers-reduced-motion tercihine uy.- Var olmayan işletme bilgisini gerçekmiş gibi yazma; açık yer tutucu kullan.- Sonda değiştirdiğin dosyaları ve doğruladığın / doğrulayamadığın kabul

kriterlerini ayrı listele.

SKILL KURALLARI (Claude'a yüklü skill'ler: Design DNA, Taste Skill, Frontend

Design, Scrollcraft, Modern Web Guidance, UI UX Pro Max)- Bu istemde adı geçen skill'leri kullan; adı geçmeyenleri devreye sokma.- Öncelik sırası: bu istemdeki kısıtlar > docs/design-system.md ve design

dna.json (Design DNA) > Taste Skill > Frontend Design / Scrollcraft

önerileri. UI UX Pro Max yalnızca danışmandır: önerdiği palet veya font marka

DNA'sının yerine geçmez.- Bir web API'si veya CSS özelliği kullanmadan önce Modern Web Guidance ile

güncel en iyi uygulamayı ve tarayıcı desteğini kontrol et (yüklüyse).- Skill React, Tailwind, GSAP, Lenis gibi bir kütüphane önerirse kullanma;

aynı etkiyi HTML5, CSS3 ve Vanilla JavaScript ile kur (CSS scroll-driven

animation, IntersectionObserver). Gerçekten gerekiyorsa önce gerekçesini yaz

ve onay iste.- Skill doğrudan uygulamaya geçmek istese bile önce kısa uygulama planını

göster.- Raporun sonunda hangi skill'in hangi kararı etkilediğini tek satırla yaz



İstem 01-R1. Ana yazı fontu güncellemesi

Parça: Web sitesi / Front-end

Araç: Claude

Tarih: 12.12.2026

C - CONTEXT: JustPassionStudio projesinde İstem 01 tamamlandı; ancak mevcut ana yazı fontunu marka kimliğine daha uygun yeni bir Google Fonts ailesiyle değiştirmek istiyoruz.

O - OBJECTIVE: Sadece yazı fontunu \[Manrope] (Türkçe karakter destekli, latin-ext) olarak güncelle. 1) 6 HTML dosyasındaki Google Fonts <link> etiketini güncelle. 2) website/css/tokens.css içindeki font değişkenini değiştir. 3) website/design-dna.json ve docs/design-system.md dosyalarını yeni fontla tutarlı hale getir.

S - STYLE: Mevcut renk paletine, boşluklara, düzenlere ve diğer bileşenlere kesinlikle dokunma; yalnızca font ailesi ve gerekiyorsa harf aralığı (letter-spacing) ayarı yapılsın.

T - TONE: Açıklamaları kısa ve öğretici Türkçe ile yaz.

A - AUDIENCE: Masaüstü ve mobil ziyaretçiler.

R - RESPONSE: Güncellenen dosyaların listesi ve Türkçe karakter (ğ, ş, ı, İ, ö, ü, ç) kontrol raporu.
**Sonuç notu**-Bana vermiş olduğu sonuç istediğim gibi ama hala tam değil.-**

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

*sonuc-gayet isteeediğim gibi verdi. bu şekilde devam edeceğim-*

## İSTEM 02 — Editoryal Header, Navigasyon ve Orijinal Logo Entegrasyonu
**Parça:** Web sitesi / Front-end
**Araç:** Claude Code
**Tarih:** 12.12.2026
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

SKILL KULLANIMI (Frontend Design + Design DNA)- Frontend Design: header ve navbar'ı sıradan bir şablon gibi değil, 
editoryal ve rafine bir bileşen olarak tasarla; tipografi hiyerarşisi ve 
boşluklara özen göster.- Design DNA: yalnızca design-dna.json ve tokens.css'teki renk, font ve 
boşluk değerlerini kullan; yeni renk uydurma.
ÖZEL KISITLAR- Mobil menüyü bu istemde yapma (Istem 03).- href="#" kullanma; bütün hedefler gerçek .html dosyaları.- Logoyu yeniden çizme, filtreyle renklendirme veya gerdirme.
[ORTAK KISITLAR + SKILL KURALLARI: yukarıdaki ortak blok aynen buraya 
eklenir]
KABUL KRITERLERI- Altı sayfada header aynı sırada ve aynı görünümde.- Logo her sayfadan index.html'e gidiyor; alt="MOLO".- Her sayfada yalnızca bir bağlantıda aria-current="page" var.- Rezervasyon CTA'sı rezervasyon.html'e gidiyor.- Sticky header içerik başlıklarını örtmüyor (scroll-padding-top tanımlı).- 1024px ve üzerinde linkler tek satırda, yatay taşma yok
**sonuç:istediğim şekilde bana verdi 3. den yola devam ediyoruz-**