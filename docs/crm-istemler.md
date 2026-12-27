# CRM · CO-STAR istemleri

Hafta 11 CRM atölyesindeki 17 adımın (00-16) JustPassionStudio'ya uyarlanmış istemleri. Her istem, bir önceki adımın sonucu görüldükten sonra yazılır. Biten adımın istemi, sonuç notuyla birlikte `istem-kitapcigi.md.md` dosyasına da eklenir.

## Adım 00 · Proje talimatı

Projenin talimat alanına yapıştırılır (Project settings > General > Project instructions).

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

**Kontrol sorusu:** Claude çalışma kurallarını, veri sınırlarını ve teslim ölçütlerini doğru özetliyor mu?

## Adım 01 · Uygulama iskeleti

Projenin sohbetine yapıştırılır.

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
- Girişten sonra Yönetici Paneli açılır. Üstte "Bugün yapılacaklar", altında "Rakamlar" alanı için yer ayır. atolye rolünde ilk ekran Siparişler'dir, diğer iki rolde Yönetici Paneli'dir.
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
- Rollerin ekrandaki adları "Yönetici", "Baskı Personeli" ve "Müşteri İlişkileri" olsun. Koddaki karşılıkları yonetici, atolye ve musteri_iliskileri olarak kalsın.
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
- atolye rolü yasak bir ekranın verisini adresi elle yazarak da alamaz. Tekliflerde müşterinin e-postası ve telefonu bu role sunucudan hiç gönderilmez.
- Siteden gönderilen deneme teklifi ve mesajı, CRM yenilenince listede görünür.
- 1440, 768, 390 ve 320 pikselde yatay taşma yoktur. Menü ve giriş yalnızca klavyeyle kullanılabilir, odak görünür.
- Site, formlar ve Just AI eskisi gibi çalışır. node tools/site-kontrol.mjs hatasız geçer; ortamda Chrome yoksa NOT RUN yaz ve nedenini belirt.
```

**Kontrol sorusu:** Menüden ekran değişiyor mu? Veri yokken ne gösteriliyor?
