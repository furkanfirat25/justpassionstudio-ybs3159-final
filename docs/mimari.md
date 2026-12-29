# Mimari: site, sunucu, veritabanı ve CRM

Site ile CRM aynı sunucudan yayınlanır ve aynı veritabanını kullanır. Bu yüzden sitede gönderilen teklif ya da mesaj, CRM sayfası yenilenince görünür. Arada kopyalama ya da eşitleme adımı yoktur.

```mermaid
flowchart LR
  M["Müşteri<br>site: website/"] -->|"POST /api/teklif<br>POST /api/iletisim"| S
  C["Atölye çalışanı<br>panel: crm/"] -->|"GET ve POST /api/crm/…<br>oturum çereziyle"| S
  S["Sunucu<br>sunucu/just-ai.mjs, port 5518"] --> F["Form kayıtları<br>teklif.mjs, iletisim.mjs"]
  S --> K["CRM kapısı<br>sunucu/crm/crm.mjs"]
  F -->|yazar| V[("SQLite<br>database/justpassion.db")]
  K -->|okur ve yazar| V
```

## Parçalar

| Parça | Görevi |
|---|---|
| `website/` | Müşterinin gördüğü yedi sayfa ve bulunamayan adreslerin 404 sayfası |
| `crm/` | Panelin sayfası. `crm.js` girişi, menüyü ve adresi yönetir. `ortak.js` tablo, form, rozet gibi ortak parçaları tutar. `moduller/` içinde her ekranın bir dosyası vardır |
| `sunucu/just-ai.mjs` | Tek sunucu. Siteyi yayınlar, istekleri ilgili dosyaya iletir |
| `sunucu/asistan.mjs` | Atölye Asistanı: `POST /api/asistan`; bilgisi `atolye-bilgisi.json`, talebi iletişim formuyla aynı yoldan CRM'e düşer |
| `sunucu/crm/veri/asistan.mjs` | Yönetici Asistanı: `POST /api/crm/asistan`; toplam rakamları okur, hedefi `kurallar/hedefler.mjs` hesaplar |
| `sunucu/crm/crm.mjs` | CRM'in kapısı. Önce oturuma, sonra yetkiye bakar, en son veriyi verir |
| `sunucu/crm/kurallar/` | Kurallar: hangi rol neyi açar (`yetki.mjs`), şifre ve oturum (`giris.mjs`), rakamlar (`kpi.mjs`), müşteri formu (`musteri.mjs`) |
| `sunucu/crm/veri/` | Veritabanı sorguları |
| `database/schema.sql` | Tabloların tanımı. Sunucu her açılışta çalıştırır, var olan tabloya dokunmaz |

## Bir teklifin yolu

1. Müşteri `teklif.html` sayfasında formu gönderir.
2. Sunucu bilgileri denetler, `teklifler` ve `teklif_bedenleri` tablolarına yazar, müşteriye T-1001 gibi bir numara verir.
3. Çalışan CRM'de Teklifler ekranını açar. Tarayıcı `/api/crm/teklifler` adresini ister.
4. Sunucu oturumu ve rolü denetler, en yeni kaydı en üstte gönderir.
5. Satıra basınca `GET /api/crm/teklif?no=1005` ile ayrıntı gelir: ürün, bedenler, tasarım, müşterinin açıklaması ve iletişim bilgisi. Baskı Personeli teklifleri açamaz.
6. Çalışan fiyatı müşteriye kendisi iletir, sonra "Fiyatı ilettim" der (`teklif-ilerlet`). Panelde bekleyen teklif sayısı o anda azalır. Vazgeçilen teklif iptal edilir ve gerekirse yeniden açılır.
7. Müşteri kabul edince "Siparişe çevir" formu müşteri, ürün, beden, not ve tasarımla dolu açılır. `siparis-ekle` siparişi ve teklifin "onaylandı" durumunu tek işlemde yazar. Bir teklif ikinci kez siparişe dönmez.

Durum yolu yalnızca `sunucu/crm/kurallar/teklif.mjs` içindedir. Durumu Yönetici ve Müşteri İlişkileri değiştirir.

Mesaj da aynı yolu `iletisim.html`, `mesajlar` tablosu ve M-1001 numarasıyla izler. WhatsApp bağlantısından önce açılan pencere de (`website/js/whatsapp.js`) aynı adrese yazar; WhatsApp'taki yazışma CRM'e gelmez.

## Bir müşteri kaydının yolu

1. Çalışan formu doldurur. Tarayıcı `POST /api/crm/musteri-kaydet` adresine gönderir; arşiv için adres `musteri-arsiv`dir.
2. Sunucu isteğin panelden geldiğine, oturuma ve role bakar, sonra bilgileri denetler. Hatalı alan varsa 422 döner ve uyarı o alanın altında görünür.
3. Düzenlemede form, açıldığı andaki sürümü de gönderir. Kayıt o arada değiştiyse 409 döner, yeni bilginin üstüne eskisi yazılmaz.
4. Kayıt numarası veritabanından gelir ve hiçbir istekle değişmez. Müşteri silinmez, arşivlenir; siparişi, teklifi ve satış rakamı yerinde kalır.
5. "Site" kaynağı elle verilemez ve değişmez, çünkü gizlilik metnindeki bir yıllık silme bu kaynağa bakar.

CSV tarayıcıda, ekrandaki süzülmüş listeden üretilir. Telefon ve e-posta liste yanıtında hiç bulunmaz, harcama yalnızca Yönetici'ye gelir.

## Bir müşteri profilinin yolu

1. Adres `#/musteriler/5617` olur. Tarayıcı `GET /api/crm/profil?no=5617` ister.
2. Sunucu önce oturuma (401), sonra Müşteriler ekranının yetkisine (403), en son numaraya bakar. Numara yoksa ya da bozuksa 404 döner.
3. `sunucu/crm/veri/profil.mjs` siparişi, teklifi, görüşmeyi, mesajı, destek talebini, kampanyayı ve izni ayrı ayrı okur. Her sorgu aynı müşteri numarasıyla süzülür, başkasının kaydı yanıta girmez.
4. Tutar alanları yalnızca Yönetici'nin yanıtında bulunur. Baskı Personeli bu adresi açamaz.
5. Tarayıcı kayıtları tek listede birleştirir; yaşam çizgisi ve Olaylar aynı listeyi çizer.

## Bir siparişin yolu

1. Çalışan formda müşteriyi, ürünü, rengi, bedeni ve adedi seçer. Tarayıcı `POST /api/crm/siparis-ekle` adresine gönderir.
2. Sunucu birim fiyatı kendisi katalogdan okur. Aynı form iki kez gelirse ikinci sipariş açılmaz. Ekrandaki toplam artık geçerli değilse 409 döner, çalışan yeni tutarı görmeden sipariş açılmaz.
3. Sipariş, kalemleri ve ilk aşaması tek işlemde yazılır; biri yazılamazsa hiçbiri kalmaz.
4. Aşama `siparis-ilerlet` ile birer birer ilerler. İstek, ekranda görünen aşamayı da taşır; başkası ilerlettiyse 409 döner.
5. İptal (`siparis-iptal`) teslimden önce, iade (`siparis-iade`) teslimden sonra yapılır. Her geçiş kişisi ve saatiyle `siparis_gecisleri` tablosuna yazılır. Yanlış basılan son adımı yapan kişi 10 dakika içinde geri alır (`siparis-geri`); iptal ve iade geri alınmaz.
6. Panel ve müşteri profili satışı her açılışta kalemlerden hesaplar. Ayrıca saklanan bir toplam olmadığı için iptal hiçbir yerde ikinci kez düşülmez.

Sipariş açma, iptal ve iade Yönetici ile Müşteri İlişkileri'nin işidir. Baskı Personeli aşama ilerletir ve ne basılacağını söyleyen tasarım notunu yazar. Ürün fiyatını yalnızca Yönetici değiştirir.

## Bir tasarımın yolu

1. Müşteri dosyayı `teklif.html` formuna ekler ya da çalışan onu CRM'de siparişe yükler. PNG, JPG ve WebP kabul edilir, sınır 8 MB'tır.
2. `sunucu/gorsel.mjs` dosyanın adına değil içine bakar: türünü ve piksel ölçüsünü oradan okur. SVG kod taşıyabildiği için alınmaz; yarım kalan ya da 50 megapikselden büyük dosya da reddedilir. Siteden gelip siparişe girmemiş dosyaların toplamı 500 MB'ı geçemez.
3. Dosya veritabanındaki `tasarimlar` tablosuna yazılır, site klasörüne konmaz. Görsel yalnızca `GET /api/crm/tasarim-dosya?no=…` ile, oturum ve yetki denetiminden sonra gelir.
4. Yer, en ve yakadan uzaklık `siparis_tasarimlari` tablosunda santimetredir. İzin verilen yerler `sunucu/crm/kurallar/tasarim.mjs` içindedir. Ekran santimetreyi `website/js/urun-tonu.js` içindeki ölçekle fotoğrafa çevirir.
5. Çalışan müşterinin onayını yazar. Görsel, yer ya da ölçü değişirse onay silinir. Başkası o arada değiştirdiyse 409 döner.
6. İptal edilen siparişin tasarımı değişmez. Siparişten kaldırılan tasarım müşterinin dosyaları arasında kalır; hiçbir siparişte kullanılmayan dosya 1 yıl sonra silinir.

## Bir destek talebinin yolu

1. Çalışan talebi elle ya da siteden gelen bir mesajdan açar (`talep-ac`). Mesajın müşterisi sunucudan okunur; bir mesajdan ikinci talep açılmaz, "yeni" mesaj "okundu" olur.
2. `talep-ilerlet` yalnızca sıradaki duruma geçirir: açık, işlemde, çözüldü, kapandı. "Müşteriye dönüldü" ilk yanıt saatini, "Çözüldü" çözüm saatini ve notunu yazar. Çözülen talep yeniden açılabilir, o zaman çözüm saati silinir, ilk yanıt kalır. Kapanan talep açılmaz.
3. İstek ekranda görünen durumu, sorumluyu ve önceliği de taşır; başkası değiştirdiyse 409 döner. Her geçiş kişisi ve saatiyle `destek_gecisleri` tablosuna yazılır.
4. Hedefin aşılıp aşılmadığı saklanmaz, her okumada zamanlardan hesaplanır. Öncelik değişince hedef de değişir.
5. Ekrandaki ortalama çözüm süresi panelin hesabından gelir.

Destek ekranını Yönetici ile Müşteri İlişkileri kullanır. Sistem müşteriye mesaj göndermez; yanıt telefonla, WhatsApp'tan ya da e-postayla verilir, burada kaydedilir.

## Bir kampanyanın yolu

İzin, sitedeki iletişim ve teklif formlarındaki isteğe bağlı kutudan gelir (`kampanyaIzni`, `sunucu/iletisim.mjs`). Geri almak müşteri profilindeki "İzni kapat" düğmesiyledir (`izin-geri`).

1. Çalışan formda kanalı, hedef grubu, mesajı ve dönüşüm süresini seçer. `kampanya-hedef` kaç kişinin izinli, kaçının izinsiz olduğunu canlı söyler.
2. `kampanya-ac` listeyi kurar: yalnızca o kanaldaki en yeni kararı "verildi" olan aktif müşteriler girer. Kampanya "Gönderilmedi" durumunda bekler ve silinebilir.
3. Sistem mesaj göndermez. Çalışan mesajı kendi telefonundan ya da e-postasından gönderir, sonra "Mesajları gönderdim" der (`kampanya-gonderildi`). Liste o anda yeniden kurulur; arada iznini geri alan çıkar. Dönüşüm süresi bu anda başlar, işaret geri alınmaz.
4. Her kişinin durumu listeden seçilir: yanıt yok, yanıt verdi, ulaşmadı (`kampanya-isaret`). Yanlış işaret aynı yerden düzeltilir; ulaşmayan kişi oranın paydasından çıkar.
5. Sipariş veren kişi hiçbir yere yazılmaz. `sunucu/crm/kurallar/kampanya.mjs` içindeki `atfet` her okumada siparişi, süresi içindeki son mesaja bağlar.

Hedef grup, Analitik ekranındaki on gruptan biri de olabilir (`rfm-` ile başlayan kimlik). İzin şartı aynıdır.

Kampanyaları Yönetici ile Müşteri İlişkileri kullanır. Maliyet, satış ve ROI yalnızca Yönetici'nin yanıtında bulunur.

## Giriş ve yetki

- **Şifre:** Kendisi saklanmaz. scrypt adlı yavaş bir özet işleminden geçer. Her kişiye ayrı tuz (rastgele ek) kullanılır, aynı şifre iki kişide farklı görünür.
- **Oturum:** Tarayıcıya rastgele bir anahtar çerez olarak verilir. Sayfadaki kod bu çerezi okuyamaz (HttpOnly), başka site onu gönderemez (SameSite=Strict). Veritabanında anahtarın yalnızca özeti durur. Oturum girişten 12 saat sonra biter, Çıkış düğmesi onu sunucudan da siler.
- **Yanlış deneme:** Beş yanlış şifreden sonra o e-posta 15 dakika bekler. Sayaç bellekte durur, sunucu yeniden başlarsa sıfırlanır.
- **Yanıtlar:** Oturum yoksa 401 (giriş gerekli), rolün yetkisi yoksa 403 (yetki yok) döner.

| Koddaki rol | Ekrandaki adı | İlk ekran | Açabildiği ekranlar |
|---|---|---|---|
| `yonetici` | Yönetici | Yönetici Paneli | On ekranın hepsi |
| `musteri_iliskileri` | Müşteri İlişkileri | Müşteri Masası | Müşteri Masası, Müşteriler, Siparişler, Teklifler, Mesajlar ve Destek, Kampanyalar |
| `atolye` | Baskı Personeli | Baskı Sırası | Baskı Sırası ve Siparişler |

Bu tablonun kaynağı `sunucu/crm/kurallar/yetki.mjs` dosyasıdır. Menü, sunucu denetimi ve Görev ve Yetki ekranı aynı listeyi okur.

Müşterinin e-postası ve telefonu `atolye` rolüne gönderilmez. Listeler bu iki bilgiyi hiçbir role göndermez; yalnızca tek müşteri kartı açılınca Yönetici ve Müşteri İlişkileri rollerine gelir.

### Çalışan hesabı

1. Yönetici Görev ve Yetki ekranında "Bu rolde hesap aç" der; ad, e-posta, rol ve şifre yazar. Tarayıcı `POST /api/crm/calisan-kaydet` gönderir. Kurallar `sunucu/crm/kurallar/calisan.mjs` içindedir.
2. Herkes kendi e-postası ve şifresiyle girer; başka hesapta kullanılan şifre kabul edilmez. Şifrenin yalnızca özeti saklanır, sonradan kimse göremez; yönetici yenisini yazar.
3. Şifre ya da rol değişince o kişinin açık oturumu kapanır. Hesap silinmez, kapatılır (`calisan-durum`); kapanan hesap o anda çıkar, yaptığı işlerde adı kalır.
4. Yönetici kendi hesabını kapatamaz ve kendi rolünü değiştiremez, bu yüzden panel yöneticisiz kalmaz.

### Rol ekranları

Müşteri Masası (`GET /api/crm/musteri-masasi`) bekleyen talep, teklif, teslimat ve mesajı kişi kişi dizer. Baskı Sırası (`GET /api/crm/baski-sirasi`) atölyedeki siparişleri dört aşamada, en eskiden yeniye dizer. İkisi yalnızca okur, tutar göndermez; işler var olan sipariş, teklif ve talep pencerelerinde yapılır. Sorgular `sunucu/crm/veri/masalar.mjs` içindedir.

## Kararlar

| Karar | Nedeni |
|---|---|
| Ayrı bir CRM sunucusu yok | Tek veritabanı, tek komut. Kayıt iki yerde tutulmaz |
| React yok, saf JavaScript var | Site ve sunucu zaten böyle; paket ve derleme adımı gerekmez |
| Adresin `#/teklifler` bölümü ekranı tutar | Yenileme ve geri tuşu çalışır, sunucuya ek kural gerekmez |
| CRM `JustAI.exe` içinde yok | O dosya müşteride çalışır. CRM kodu yalnızca `.exe` dışında yüklenir, içeride bu adresler 404 döner |

## Bilinen sınırlar

- Tasarım dosyası olduğu gibi saklanır; telefon fotoğrafı konum bilgisi taşıyorsa o da dosyada kalır.
- Baskı masasındaki yer ve ölçü M beden kalıba göre yaklaşıktır, üretim ölçüsü sayılmaz. Bir siparişin bütün ürünleri aynı ön ve arka tasarımı kullanır.
- Sunucu varsayılan olarak yalnızca kendi bilgisayarından açılır. Telefondan girmek için `HOST=0.0.0.0` ile ağa açmak gerekir. Bağlantı o zaman şifresizdir, bu yüzden yalnızca güvenilen ağda denenmelidir.
- Teklif ve mesaj listeleri en yeni 2.000 kaydı gösterir; fazlası varsa toplam ayrıca yazar.
- CRM'de değişen ürün fiyatı yalnızca yeni siparişlerde geçerlidir, sitedeki fiyat `website/js/products.js` içinde ayrıca değiştirilir.
- Yedek kendiliğinden alınmaz, Yönetici indirir. Tablo sütunu değişirse eski yedek dosyası yeni sürümde açılmaz.
- Haritadaki kıyı çizgileri yaklaşıktır, ölçüm için kullanılmaz.
- Siteden gelen kayıtlar en fazla 1 yıl saklanır (`sunucu/iletisim.mjs`). Süresi dolan kayıt CRM'den de kaybolur.

## Bir müşterinin grubunun yolu

1. Tarayıcı `GET /api/crm/rfm` ister. Yönetici dışındaki roller 403 alır.
2. `sunucu/crm/veri/rfm.mjs` geçerli siparişleri okur, bugün ve son ay sonları için her müşterinin özetini çıkarır. Puan ve grup `sunucu/crm/kurallar/rfm.mjs` içinden gelir, hiçbiri saklanmaz.
3. Yanıtta her müşterinin aylık yolu tek satırlık bir dizidir. `crm/moduller/musteri-kabartmasi.js` bununla boncukları gruptan gruba uçurur; WebGL2 kullanır, kütüphane yoktur. WebGL2 yoksa ekran tabloyla çalışır.
4. "Mesaj hazırla" kampanya formunu o grupla açar; profildeki puan aynı kuraldan hesaplanır ve haritaya bağlanır.

Harcama, satış payı ve M puanı yalnızca Yönetici'nin yanıtında bulunur.

## Geri dönüş haritasının yolu

1. `#/analitik/kohort` açılınca tarayıcı `GET /api/crm/kohort` ister. Yönetici dışındaki roller 403 alır.
2. `sunucu/crm/veri/kohort.mjs` geçerli siparişlerin müşteri numarasını ve zamanını okur. `sunucu/crm/kurallar/kohort.mjs` ilk aya göre grupları kurar, her ayı tam, kısmi ya da gözlenmedi diye işaretler. Hiçbir oran saklanmaz.
3. `crm/moduller/kohort-sehri.js` haritayı 3B şehir olarak çizer: WebGL2 kullanır, kütüphane yoktur. Bloklar yükselirken hızlı ışık hesabı çalışır, durunca ışık yolları üst üste toplanır; toplama bitince çizim durur. Düğmeler tablonun kendi düğmeleridir, blokların üstüne yerleştirilir; bu yüzden klavye ve ekran okuyucu aynı kalır. 1059 piksel ve altında ya da WebGL2 yokken tablo görünür.
4. `crm/moduller/kohort.js` seçilen kutunun kartını ve dönmeyenlerin listesini çizer. Yanıtta tutar bulunmaz.
