# CRM kabul testi

Hafta 11, Adım 16. Hocanın Ekim örneği CRM'in çalışan sunucusunda baştan sona denenir: müşteri açılır, sipariş verilir, teslim edilir, biri iptal edilir, sonra panelin rakamlarına bakılır.

## Örnek

| Müşteri | Ay | Durum | Tutar | Ekim'e girer mi |
|---|---|---|---:|---|
| C1 | Ekim | Tamamlandı | 200 TL | Evet |
| C1 | Ekim | Tamamlandı | 300 TL | Evet |
| C2 | Ekim | İptal | 100 TL | Hayır, iptal |
| C3 | Eylül | Tamamlandı | 150 TL | Hayır, önceki ay |

Net satış 200 + 300 = **500 TL**. Geçerli sipariş **2**. Ortalama sipariş tutarı (AOV) 500 ÷ 2 = **250 TL**. Alıcı yalnızca C1, yani **1** kişi. O da iki kez aldığı için tekrar satın alma 1 ÷ 1 = **%100**.

Panelde aynı rakamlar şu adlarla durur: geçerli sipariş "Sipariş", AOV "Ortalama sepet", alıcı "Aktif müşteri", tekrar satın alma "Tekrar alım".

![Yönetici Paneli, Ekim örneğiyle](kabul-testi-ekim.webp)

"Nasıl hesaplandı?" penceresi her rakamın payını ve paydasını gösterir, %100 tekrar alım da buradadır:

![Rakamların nasıl hesaplandığı](kabul-testi-hesap.webp)

## Sonuç

Aşağıdaki bölümü test yazar, elle değiştirilmez. PASS geçti, FAIL başarısız oldu, NOT RUN çalıştırılmadı demektir. Parantez içindeki sayı sunucunun yanıt kodudur. Bir isteğin reddedilmesi beklenen sonuçsa reddedilince satır PASS olur.

<!-- sonuc:bas -->
**48 PASS, 0 FAIL, 2 NOT RUN.** Çalıştırma: 29 Aralık 2026 16:08, Windows, Node 26.15.0. Sınanan sürüm: `5a118c3` (İstem 37) ve commit edilmemiş değişiklikler.

### Hocanın Ekim örneği

| No | Adım | Beklenen | Gerçekleşen | Kanıt | Sonuç |
|---|---|---|---|---|---|
| 1 | Hiç sipariş yokken panel | 0 TL net satış, 0 geçerli sipariş, AOV hesap yok, 0 alıcı, tekrar hesap yok | 0 TL net satış, 0 geçerli sipariş, AOV hesap yok, 0 alıcı, tekrar hesap yok | GET rakamlar?donem=30, sunucu saati 20.08.2026 | **PASS** |
| 2 | Yönetici sipariş açar, Baskı Personeli teslime kadar ilerletir | teslim_edildi | teslim_edildi | S-2: siparis-ekle, 4 kez siparis-ilerlet | **PASS** |
| 3 | C2 iptal edilmeden önce Ekim | 600 TL net satış, 3 geçerli sipariş, 200 TL AOV, 2 alıcı, %50 tekrar | 600 TL net satış, 3 geçerli sipariş, 200 TL AOV, 2 alıcı, %50 tekrar | GET rakamlar?donem=30 (2–31 Ekim) | **PASS** |
| 4 | Ekim beklenen değerleri | 500 TL net satış, 2 geçerli sipariş, 250 TL AOV, 1 alıcı, %100 tekrar | 500 TL net satış, 2 geçerli sipariş, 250 TL AOV, 1 alıcı, %100 tekrar | GET rakamlar?donem=30 (2–31 Ekim) | **PASS** |
| 5 | Eylül siparişi Ekim'e girmez, yıl toplamına girer | 650 TL net satış, 3 geçerli sipariş, 216,67 TL AOV, 2 alıcı, %50 tekrar | 650 TL net satış, 3 geçerli sipariş, 216,67 TL AOV, 2 alıcı, %50 tekrar | GET rakamlar?donem=yil | **PASS** |
| 6 | Panel, müşteri listesi ve profil aynı rakamı verir | C1 500 TL / 500 TL, C2 0 TL / 0 TL, C3 150 TL / 150 TL | C1 500 TL / 500 TL, C2 0 TL / 0 TL, C3 150 TL / 150 TL | GET musteriler ve profil | **PASS** |
| 7 | Dönüş haritasında aylar | Eylül grubu 1 kişi, Ekim'de 0/1; Ekim grubu 1 kişi | Eylül grubu 1 kişi, Ekim'de 0/1; Ekim grubu 1 kişi | GET kohort | **PASS** |

### Boş dönem ve filtre

| No | Adım | Beklenen | Gerçekleşen | Kanıt | Sonuç |
|---|---|---|---|---|---|
| 8 | Sipariş olmayan son 7 gün | 0 TL net satış, 0 geçerli sipariş, AOV hesap yok, 0 alıcı, tekrar hesap yok | 0 TL net satış, 0 geçerli sipariş, AOV hesap yok, 0 alıcı, tekrar hesap yok | GET rakamlar?donem=7 (25–31 Ekim) | **PASS** |
| 9 | Tanınmayan dönem ve ay reddedilir | 2 isteğin hepsi: geçersiz bilgi (422) | 2 isteğin hepsi: geçersiz bilgi (422) | GET rakamlar?donem=gecen, siparisler?ay=2026-13 | **PASS** |
| 10 | Siparişler ekranı aya göre süzer | Eylül 1, Ekim 3 | Eylül 1, Ekim 3 | GET siparisler?ay= | **PASS** |

### Rol ve oturum

| No | Adım | Beklenen | Gerçekleşen | Kanıt | Sonuç |
|---|---|---|---|---|---|
| 11 | Oturumsuz istek | 3 isteğin hepsi: giriş yapılmamış (401) | 3 isteğin hepsi: giriş yapılmamış (401) | Çerezsiz rakamlar, musteriler, siparisler | **PASS** |
| 12 | Yanlış şifre | giriş yapılmamış (401) | giriş yapılmamış (401) | POST giris | **PASS** |
| 13 | Baskı Personeli panel, müşteri, destek, kampanya ve analitik verisini alamaz | 5 isteğin hepsi: yetki yok (403) | 5 isteğin hepsi: yetki yok (403) | GET rakamlar, musteriler, destek, kampanyalar, rfm | **PASS** |
| 14 | Baskı Personeli iptal edemez, sipariş açamaz, fiyat değiştiremez | 3 isteğin hepsi: yetki yok (403) | 3 isteğin hepsi: yetki yok (403) | POST siparis-iptal, siparis-ekle, urun-fiyat | **PASS** |
| 15 | Müşteri İlişkileri tutar görmez | Tutar alanı yok | Tutar alanı yok | GET musteri-masasi, musteriler, profil | **PASS** |
| 16 | Başka siteden gelen yazma isteği | yetki yok (403) | yetki yok (403) | POST musteri-kaydet, Origin: baska.test | **PASS** |

### Geçersiz giriş

| No | Adım | Beklenen | Gerçekleşen | Kanıt | Sonuç |
|---|---|---|---|---|---|
| 17 | Hatalı müşteri formu alan alan reddedilir | geçersiz bilgi (422): ad, eposta, telefon | geçersiz bilgi (422): ad, eposta, telefon | POST musteri-kaydet | **PASS** |
| 18 | Tarayıcıdan ucuz fiyat gönderilirse sipariş açılmaz | duruma uymuyor (409) | duruma uymuyor (409) | POST siparis-ekle, toplam 1 TL | **PASS** |
| 19 | Sıfır adet ve olmayan ürün reddedilir | 2 isteğin hepsi: geçersiz bilgi (422) | 2 isteğin hepsi: geçersiz bilgi (422) | POST siparis-ekle | **PASS** |
| 20 | Bozuk numara ve SQL denemesi kayıt açmaz | 2 isteğin hepsi: bulunamadı (404) | 2 isteğin hepsi: bulunamadı (404) | GET profil?no=abc, no=1 OR 1=1 | **PASS** |
| 21 | Reddedilen istekler veriyi değiştirmez | 3 müşteri; 500 TL net satış, 2 geçerli sipariş, 250 TL AOV, 1 alıcı, %100 tekrar | 3 müşteri; 500 TL net satış, 2 geçerli sipariş, 250 TL AOV, 1 alıcı, %100 tekrar | Tekrar GET musteriler, rakamlar | **PASS** |

### İptal ve iade

| No | Adım | Beklenen | Gerçekleşen | Kanıt | Sonuç |
|---|---|---|---|---|---|
| 22 | Aynı sipariş ikinci kez iptal edilemez | duruma uymuyor (409) | duruma uymuyor (409) | S-4: siparis-iptal | **PASS** |
| 23 | Teslim edilen sipariş iptal edilemez | duruma uymuyor (409) | duruma uymuyor (409) | S-2: siparis-iptal | **PASS** |
| 24 | Tam iade satıştan düşer, tekrarı reddedilir | kabul (200), duruma uymuyor (409); 300 TL net satış, 1 geçerli sipariş, 300 TL AOV, 1 alıcı, %0 tekrar | kabul (200), duruma uymuyor (409); 300 TL net satış, 1 geçerli sipariş, 300 TL AOV, 1 alıcı, %0 tekrar | S-2: siparis-iade, ardından rakamlar | **PASS** |

### Yedek dönüşü

| No | Adım | Beklenen | Gerçekleşen | Kanıt | Sonuç |
|---|---|---|---|---|---|
| 25 | Veritabanı silinir, yedekten geri konur, sunucu yeniden açılır. Yedek bir önceki adımdaki iadeden önce alındı, bu yüzden rakam 500 TL'ye döner | 3 müşteri, 4 sipariş; 500 TL net satış, 2 geçerli sipariş, 250 TL AOV, 1 alıcı, %100 tekrar | 3 müşteri, 4 sipariş; 500 TL net satış, 2 geçerli sipariş, 250 TL AOV, 1 alıcı, %100 tekrar | SQLite dosya yedeği (VACUUM INTO), yeni sunucu süreci | **PASS** |
| 26 | Yedekten dönen dosyada bağlantılar sağlam | ok, 0 kopuk bağlantı | ok, 0 kopuk bağlantı | PRAGMA integrity_check, foreign_key_check | **PASS** |

### Bütünleştirme ve JSON yedeği

| No | Adım | Beklenen | Gerçekleşen | Kanıt | Sonuç |
|---|---|---|---|---|---|
| 27 | Yeni müşteri açılır, siparişi tamamlanır, profil ve panel birlikte artar | profil 400 TL, liste 400 TL; 900 TL net satış, 3 geçerli sipariş, 300 TL AOV, 2 alıcı, %50 tekrar | profil 400 TL, liste 400 TL; 900 TL net satış, 3 geçerli sipariş, 300 TL AOV, 2 alıcı, %50 tekrar | POST musteri-kaydet, siparis-ekle, siparis-ilerlet; GET profil, musteriler, rakamlar | **PASS** |
| 28 | Müşteri grupları ve dönüş haritası da yeni alıcıyı sayar | Gruplarda puanı var, Ekim grubu 2 kişi | Gruplarda puanı var, Ekim grubu 2 kişi | GET rfm, kohort | **PASS** |
| 29 | Sunucu kapanıp açılınca kayıtlar yerinde | profil 400 TL, liste 400 TL | profil 400 TL, liste 400 TL | Yeni sunucu süreci, aynı veritabanı | **PASS** |
| 30 | JSON yedeği indirilir, şifre ve oturum içermez | 4 müşteri, 5 sipariş, şifre yok | 4 müşteri, 5 sipariş, şifre yok | GET yedek | **PASS** |
| 31 | Bağlantısı ya da biçimi bozuk yedek reddedilir, kayıt değişmez | 2 isteğin hepsi: geçersiz bilgi (422); profil 400 TL, liste 400 TL | 2 isteğin hepsi: geçersiz bilgi (422); profil 400 TL, liste 400 TL | POST yedek-dene: olmayan müşteriye sipariş, sayı yerine metin | **PASS** |
| 32 | Yedekten sonra kayıtlar değişir, JSON yedeği geri yüklenir, rakamlar yeniden hesaplanır | önce 1.300 TL net satış; sonra profil 400 TL, liste 400 TL; 900 TL net satış, 3 geçerli sipariş, 300 TL AOV, 2 alıcı, %50 tekrar | önce 1.300 TL net satış; sonra profil 400 TL, liste 400 TL; 900 TL net satış, 3 geçerli sipariş, 300 TL AOV, 2 alıcı, %50 tekrar | Yeni 400 TL'lik sipariş; POST yedek-dene, yedek-yukle | **PASS** |
| 33 | Geri yüklenen kayıtlar yedekle birebir aynı | Aynı | Aynı | İki JSON yedeğinin karşılaştırması | **PASS** |
| 34 | Yedeği yalnızca Yönetici indirebilir | 2 isteğin hepsi: yetki yok (403) | 2 isteğin hepsi: yetki yok (403) | GET yedek, iki ayrı rol | **PASS** |

### Destek ve müşteri izolasyonu

| No | Adım | Beklenen | Gerçekleşen | Kanıt | Sonuç |
|---|---|---|---|---|---|
| 35 | Sitedeki iletişim formu CRM'e düşer | kayıt açıldı (201); CRM'de 1 mesaj | kayıt açıldı (201); CRM'de 1 mesaj | POST /api/iletisim, GET mesajlar | **PASS** |
| 36 | Mesajdan talep açılır, ikinci talep açılmaz | kayıt açıldı (201), duruma uymuyor (409) | kayıt açıldı (201), duruma uymuyor (409) | POST talep-ac | **PASS** |
| 37 | Talep açık, işlemde, çözüldü sırasıyla ilerler; adım atlanamaz | duruma uymuyor (409), kabul (200), kabul (200) | duruma uymuyor (409), kabul (200), kabul (200) | D-1: talep-ilerlet | **PASS** |
| 38 | Her profil yalnızca kendi siparişini gösterir | C1: 2, 3; C2: 4; C3: 1 | C1: 2, 3; C2: 4; C3: 1 | GET profil | **PASS** |
| 39 | Başkasının siparişi bir talebe bağlanamaz | geçersiz bilgi (422) | geçersiz bilgi (422) | C2'ye S-2 bağlanmak istendi | **PASS** |

### Ekranda

| No | Adım | Beklenen | Gerçekleşen | Kanıt | Sonuç |
|---|---|---|---|---|---|
| 40 | Formdan giriş yapılır, panelin kartları Ekim rakamlarını yazar | Net satış 500 ₺, Sipariş 2, Ortalama sepet 250 ₺, Aktif müşteri 1 | Net satış 500 ₺, Sipariş 2, Ortalama sepet 250 ₺, Aktif müşteri 1 | Tarayıcı, #/panel; ilk görüntü | **PASS** |
| 41 | 'Nasıl hesaplandı?' penceresi tekrar alımı payı ve paydasıyla yazar | 1 ÷ 1 = %100 | 1 ÷ 1 = %100 | Tarayıcı, #/panel; ikinci görüntü | **PASS** |
| 42 | Son 7 gün seçilince boş dönem anlaşılır yazar | 0 ₺ yazar, NaN yok | 0 ₺ yazar, NaN yok | Tarayıcı, dönem seçimi | **PASS** |
| 43 | On ekran menüden açılır, hata çıkmaz | 10 ekran, 0 hata | 10 ekran, 0 hata | Tarayıcı, menü bağlantıları | **PASS** |
| 44 | Müşteri araması süzer | Yalnızca Test C2 | Yalnızca Test C2 | Tarayıcı, #/musteriler | **PASS** |
| 45 | Yenileyince aynı ekran kalır | Müşteriler | Müşteriler | Tarayıcı, sayfa yenileme | **PASS** |
| 46 | On ekran dört genişlikte yana taşmaz | 40 görünüm, 0 taşma | 40 görünüm, 0 taşma | Tarayıcı, 320, 390, 768, 1440 piksel | **PASS** |
| 47 | Baskı Personeli yalnızca kendi ekranlarını görür, tutar görmez | Baskı Sırası: ₺ yok, Siparişler: ₺ yok | Baskı Sırası: ₺ yok, Siparişler: ₺ yok | Tarayıcı, ikinci oturum, iki ekran da açıldı | **PASS** |

### Otomatik kontroller ve kapsam dışı

| No | Adım | Beklenen | Gerçekleşen | Kanıt | Sonuç |
|---|---|---|---|---|---|
| 48 | CRM iş kuralları | 0 FAIL | 0 FAIL | tools/crm-kontrol.mjs, 286 kontrol | **PASS** |
| 49 | Mesajın Gmail'e düşmesi | E-posta gelir | Çalıştırılmadı | Test sırasında gerçek e-posta gönderilmez; e-posta ayarı bilerek kapalıdır | **NOT RUN** |
| 50 | Safari, Firefox ve gerçek telefon | Ekranlar açılır | Çalıştırılmadı | Bu bilgisayarda yalnızca Chrome ile denendi; telefon genişliği taklit edildi | **NOT RUN** |
<!-- sonuc:son -->

## Nasıl çalışır

```
node tools/kabul-testi.mjs          # yaklaşık bir dakika, sonucu ekrana yazar
node tools/kabul-testi.mjs --yaz    # bu dosyadaki tabloyu ve görüntüyü de yeniler
```

- Gerçek sunucu, geçici ve boş bir veritabanıyla açılır. Atölyenin kayıtlarına dokunulmaz, sonunda geçici dosyalar silinir.
- İşlemler panelin kullandığı adreslerden ve tarayıcıdan yapılır. Veritabanına elle sipariş yazılmaz.
- Siparişler Eylül ve Ekim'de verilmiş olsun diye sunucunun saati yalnızca bu testte o günlere alınır (`tools/deneme-saati.mjs`).
- Panelde "Son 30 gün" seçilir. Saat 31 Ekim'de durduğu için bu dönem 2–31 Ekim'dir. 1 Ekim'de sipariş yoktur, sonuç Ekim ayıyla aynıdır. Takvim ayının tamamı `tools/crm-kontrol.mjs` içinde ayrıca sınanır.
- Test kullanıcılarının şifresi her çalışmada rastgele üretilir, hiçbir yere yazılmaz.

## Çıkan hatalar

- **CRM'de:** Bu testte CRM hatası çıkmadı.
- **Testin kendisinde:** İlk çalıştırmalarda bazı satırlar başarısız oldu. Dört neden bulundu: müşteri türü yanlış yazılmıştı, mesaj numarası yanlış okunuyordu, menü iki kez sayılıyordu, yeniden açılan sunucunun saati birkaç saniye geride kalıyordu. Dördü testte düzeltildi, CRM kodu değişmedi.
- **Test hatayı yakalıyor mu:** Projenin geçici bir kopyasında iptal kuralı bilerek bozuldu, iptal edilen sipariş satışa sayıldı. Test 7 satırda FAIL verdi ve Ekim için 500 TL yerine 600 TL buldu.

## Bilinen sorunlar

- Yedek kendiliğinden alınmaz; Yönetici'nin Yedek bölümünden indirmesi gerekir (`docs/yedek.md`).
- CRM 29 Aralık 2026'dan beri canlıda. Bu test canlı adreste değil, bilgisayardaki sunucuda ve geçici veritabanında çalışır.
- 3B haritaların ilk açılışı ekran kartına göre yarım saniye ile bir saniye sürebilir. Sonraki girişlerde beklemez.
- CRM'de değişen ürün fiyatı siteye kendiliğinden geçmez.
- Diğer sınırlar `docs/mimari.md` içindeki "Bilinen sınırlar" bölümündedir.

## Son sürüm

- Kod: [github.com/furkanfirat25/justpassionstudio-ybs3159-final](https://github.com/furkanfirat25/justpassionstudio-ybs3159-final), `main` dalı. Testin çalıştığı sürüm sonuç bölümünün başında yazar.
- Açmak için proje klasöründe `node sunucu/just-ai.mjs` çalıştırılır. Aşağıdaki adresler yalnızca sunucu açıkken ve o bilgisayarda çalışır.
- Panel `http://localhost:5518/crm/`, site `http://localhost:5518/`.
- Sitenin yedi sayfası `node tools/site-kontrol.mjs` ile ayrıca sınandı, sorun çıkmadı (29.12.2026).
