# CRM tasarım sistemi

Panel, siteyle aynı markadır ama vitrin değil çalışma masasıdır. Marka sıcaklığı renk ve yazı tipinden gelir, bölümler sade ve sık kullanılır düzendedir. Bütün değerler `website/css/tokens.css` dosyasından okunur, `crm/crm.css` içine ham renk ya da ölçü yazılmaz.

## Renk ve yazı

| Kullanım | Değişken | Not |
|---|---|---|
| Sayfa zemini, kart | `--bg-page`, `--bg-surface` | Krem tonları |
| Menü ve koyu alan | `--bg-inverse` | Açık menü sekmesi amber yazı ve sol çizgiyle ayrılır |
| Metin | `--text-main` | Krem zeminde 15,27:1 |
| Ana düğme, dikkat rozeti | `--action-bg` | Terrakota, üzerinde krem yazı. Ekranda en çok bir dolu düğme bulunur |
| Karttaki büyük sayı | Plus Jakarta Sans, kalın | Başlıklar Fraunces kalır; sayı düz ve net okunur |
| Başlık | Fraunces | Ekran adı `h1`, bölüm `h2` |
| Gövde, tablo, form | Plus Jakarta Sans | Rakamlar tabloda sağa yaslanır, eş genişlikli rakam kullanılır |

## Parçalar

| Parça | Kural |
|---|---|
| Menü | 960 pikselin üstünde solda, daraltılabilir. Altında "Menü" düğmesiyle açılır, Escape ile kapanır |
| Giriş ekranı | Ortada tek kart: üstü koyu zeminde logo, altı form. Fotoğraf yok |
| Panelin üst alanı | Koyu zemin, üst çubuk dahil. Sıra değişmez: gün ve selam, bekleyen beş iş, rakamlar ve büyük grafik. İşler en üstte durur, çünkü sayfa açılınca ilk onlar görülmelidir |
| İş kartı | Krem kart, koyu zeminde öne çıkar: simge, büyük sayı, işin adı ve tek kısa satır; kişi ya da liste yazmaz. Bekleyen talep varsa yalnızca o kart amberdir. Listesi hazır olan kartın tamamı tıklanır ve ok taşır |
| Ölçü kutusu | Rakam, adı ve önceki döneme göre değişimi. Aynı zamanda büyük grafiğin düğmesidir; seçilenin altı amber çizilir, dolu amber yalnızca iş kartınındır. Formül "Nasıl hesaplandı?" penceresindedir |
| Dönem seçimi | Yan yana dört seçenek; seçili olan amberdir. Altında tarihler açıkça yazar |
| Sekmeler | Genel bakış, Ürünler, Müşteriler, Destek. Seçilenin altı terrakota çizilir, sol ve sağ okla gezilir. Seçim dönem değişince korunur |
| Müşteri grupları | Koyu alanda altı sayılı sekme; seçilen krem olur ve alttaki sayfayla birleşir. "Aramaya değer" sayısı amberdir |
| Müşteri görünümleri | Liste ve Kartlar aynı süzülmüş kayıtları gösterir. Listede seçilen satır koyulaşıp sağdaki karta akar |
| Müşteri kartı | Koyu yüzey: ad, harcama, sipariş, son sipariş, yılın sipariş ritmi, son siparişler, iletişim. 1200 pikselin altında sağdan açılan penceredir |
| Sipariş ritmi | Her blok bir sipariş, her sütun bir ay. Kayıttan önceki aylar taralıdır |
| Müşteri haritası | Koyu alanda, müşteri gruplarının üstünde durur; ekrana her girişte yumuşakça açılır, noktalar soldan sağa belirir. Yuvarlak oklu düğmeyle kapanır; hareket azaltma açıksa canlandırma olmaz. Her nokta bir müşteri, amber olanlar aramaya değer müşterilerdir. Süzgeç uymayanı soluklaştırır, noktaya basınca kişi listede ve kartta açılır. Aynı bilgi listede yazıyla okunur |
| Müşteri profili | Sıra değişmez: ad ve üç rakam, yaşam çizgisi, Dolabı, Olaylar. Başlıktaki "Müşteriler" listeye döner, liste bırakıldığı gibi açılır |
| Yaşam çizgisi | "2026 yılı, ay ay" başlığıyla durur. Üstte yılı anlatan tek cümle, altında aylık sütunlar: her blok bir sipariş, çizgili blok teslim edilmemiş olan. Aynı aylara hizalı satırlarda teklif, iptal ve iade, görüşme, destek ve kampanya simgeleri; kaydı olmayan tür çizilmez. Seçilen ay açık bantla vurgulanır, ayrıntısı alttaki krem kutuda açılır. Ok tuşlarıyla gezilir, telefonda kaydırmadan sığar |
| Dolabı | Amberin açık tonunda tek kart. Her simge müşterinin aldığı bir parçadır ve kumaşın kendi rengindedir. 60 parçadan sonra bedenlere ayrılır, her hücrede adet yazar. İptal ve iade edilen parça girmez |
| Olaylar | Yaşam çizgisinin yazılı hâli, en yeni üstte. Tür düğmeleri çizimi de süzer |
| Siparişler açılışı | Dünya döner, Türkiye'ye yaklaşır ve aynı çizim ayın haritasına dönüşür. Her ziyarette bir kez oynar, dokununca atlanır, hareket azaltma açıksa hiç oynamaz |
| Sipariş haritası | Şehir sütununun boyu o aydaki sipariş sayısıdır. Şehre basınca tablo da o şehre süzülür; aynı bilgi yandaki şehir listesinde yazıyla okunur. WebGL yoksa düz çizim açılır |
| Sipariş ayrıntısı | Sağdan açılan pencere, telefonda tam ekran. Sıra değişmez: aşama çizgisi, tasarım notu, kalemler, tutar, altta sıradaki iş ile iptal ya da iade |
| Hedef çizimi | Her çubuk bir talep, boyu hedef sürenin kullanılan payı. Noktalı çizgi hedeftir; üstündeki kızıl alana giren hedefi aşmıştır ve numarası yazar. Bekleyen talep amber ve halkalıdır. Çubuğa basınca talep açılır, aynı bilgi listede yazıyla durur |
| Talep penceresi | Sipariş ayrıntısıyla aynı kalıp. Sıra değişmez: sorun, durum çizgisi, iki hedef, sorumlu ve öncelik, altta sıradaki iş |
| Teklif penceresi | Talep penceresiyle aynı kalıp. Sıra değişmez: ürün, bedenler ve tasarım, müşteri, notu, durum çizgisi, bilgiler, altta sabit duran sıradaki iş |
| Baskı masası | Sipariş açılınca koyu sahnede ürün gerçek kumaş renginde durur, tasarım basılacağı yerdedir; amber çizgiler enini ve yakadan uzaklığını yazar. Ön ve arka küçük resimlerle değişir. Sağda dosya, yeri, müşteri onayı, altta sıradaki iş durur |
| Yıl kadranı | Her çizgi bir gün, boyu o günkü sipariş; amber olanlar kampanyanın dönüşüm süresidir. Çevresinde kampanyanın adı ve dönüşüm oranı yazar, ibre bugünü gösterir. Ada ya da çizgilere basınca kadran büyür, sola kayar ve o kampanyayı mesajın yanına çevirir. Dar ekranda adlar yalnızca listede durur |
| Kampanya mesajı | Telefon çizimi müşterinin göreceği mesajdır, yanında izinli, ulaşan, ilgilenen ve sipariş veren sayıları ile oranın payı ve paydası durur. Altında "Bu sonuç nasıl hesaplandı?" atıf kuralını ve ROI'yi yazar |
| Rolün ekranı | Üç rol aynı açılışla başlar: gün, selam, sıradaki iş ve sayı kartları. Altında Yönetici rakamları, Müşteri İlişkileri bekleyen kişileri, Baskı Personeli dört aşamalı iş sırasını görür. Baskı Personeli Siparişler ekranını haritasız açar |
| Çalışan hesapları | Üç rol kartı ne yaptığını ve ilk ekranını yazar, altında hesap listesi durur. Kimsesi olmayan rol dolu rozetle "Kimse yok" der |
| Müşteri haritası | Koyu sahnede 5 × 5 kabartma: blok grup, boncuk müşteri, yükseklik satış. Açılışta bloklar yükselir, boncuklar yağar; "Yılı oynat" aylar arasında uçurur. Gruba basınca kamera yaklaşır, sağdaki kart ne yapılacağını söyler. Renk grubundur, sıraya göre değişmez. Hareket azaltma açıksa doğrudan son hâli çizilir |
| Yapılmamış ekran | Menüde "Sırada" yazar. İçinde ne geleceği tek cümleyle ve şimdi gidilecek yer bir düğmeyle durur |
| Hareket | Ekran değişince sağ taraf yarım saniyede erir, menüdeki seçili kutu basılan ekrana kayar. Müşteri kartında satırlar sırayla gelir, sipariş blokları düşüp yerine oturur, rakamlar önceki kişinin değerinden akar. Hareket azaltma açıksa hiçbiri oynamaz |
| Diğer kartlar | Krem yüzey, yumuşak gölge, çizgi yok. Kart içine kart konmaz |
| Tablo | İlk sütun satırın adıdır. Telefonda her satır etiketli bir karta döner |
| Form | Etiket her zaman görünür. Hata, alanın altında yazıyla söylenir |
| Durum rozeti | Durum adı her zaman yazılır, renk tek başına anlam taşımaz. Dolu rozet "ilgi bekliyor" demektir, diğer durumlar çizgilidir |
| Kayıt listesi | Teklifler ile mesajlar aynı parçayı kullanır: sayılı durum sekmeleri, arama ve 12 satırlık sayfalar. Yeni kayıt varsa "Yeni" sekmesi açık gelir |
| Örnek kayıt | Müşteri kartında adın altında "Örnek" yazar. Teklif ve mesaj listesinde siteden gelen kayıt "Gerçek kayıt" notuyla ayrılır |
| Boş durum | Burada ne görüneceğini ve şimdi ne yapılabileceğini söyler |
| Hata | Ne olduğunu yazar, "Yeniden dene" düğmesi verir |
| Grafik | Kart içinde başlık, çizim ve gerekiyorsa tek satır not; kaynaklar `docs/kpi-sozlugu.md` içindedir |
| Sütun grafiği | Zaman için, koyu zeminde. Önce yalnızca seçilen dönem görünür. "Önceki 30 günü göster" düğmesi açılınca önceki dönemin aynı sıradaki günü, amber sütunun arkasında soluk ve geniş bir sütun olarak yükselir; eksen değişmez. Sayı fareyle, dokunarak ya da ok tuşlarıyla okunur, "Tablo" düğmesi aynı veriyi tabloda açar |
| Satır grafiği | Durum, konu, şehir ve tutar aralığı için. Sayı her satırda yazar |
| Üretim hattı | Siparişin beş aşaması soldan sağa, telefonda alt alta. En kalabalık aşamanın simgesi doludur |
| Ürün çubuğu | Her model bir çubuk; parçaları baskı türüdür: DTF terrakota, DTG koyulaştırılmış amber, nakış koyu |
| Kumaş şeridi | Tek yer burasıdır ki ham renk kullanılır: kumaşın kendi rengi ürün verisidir, yanında adı ve payı yazar |
| Isı haritası | Geniş ekranda 3B şehir: blok yükseldikçe ve ambere yaklaştıkça oran artar. Tablet ve telefonda düz tablo, koyudan ambere yedi basamak. Yüzde ve pay/payda her kutuda yazar. Kısmi ay kesikli çerçeve, gözlenmeyen ay boş yuvadır. Ok tuşlarıyla gezilir |
| Halka | Yeni ve geri dönen müşteri. Terrakota ile koyulaştırılmış amber; renk körlüğü sınamasından geçti, yanında adı, sayısı ve payı yazar |

## Erişilebilirlik

- Klavye odağı 3 piksel terrakota halkadır, koyu zeminde amber olur.
- Dokunma alanı en az 44 pikseldir.
- Normal metin en az 4,5:1 karşıtlık taşır.
- Ekran değişince odak başlığa gider, ekran okuyucu yeni ekranı duyar.

## Kontrol adımları

1. 1440 pikselde on ekranı menüden aç, menüyü daralt ve genişlet.
2. 390 pikselde menüyü aç, Tab ile gez, Escape ile kapat.
3. 320 pikselde on ekranda yatay kaydırma çubuğu çıkmadığına bak.
