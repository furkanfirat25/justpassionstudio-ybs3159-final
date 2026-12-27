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
| Panelin açılışı | Gün, selam ve sıradaki iki işi söyleyen bir cümle; altında beş iş kartı |
| İş kartı | Simge, büyük sayı, işin adı ve tek kısa satır; kişi ya da liste yazmaz. Çizgi yerine yumuşak gölge taşır. Bekleyen şikâyet varsa yalnızca o kart koyudur. Listesi hazır olan kartın tamamı tıklanır ve ok taşır |
| Rakam kartı | İş kartıyla aynı görünür: simge, sayı, ad ve önceki döneme göre tek satır değişim. Formül kartta değil, "Nasıl hesaplandı?" penceresindedir |
| Dönem seçimi | Yan yana dört seçenek; seçili olan koyudur. Altında tarihler açıkça yazar |
| Diğer kartlar | İnce kum rengi çizgi, gölge yok. Kart içine kart konmaz |
| Tablo | İlk sütun satırın adıdır. Telefonda her satır etiketli bir karta döner |
| Form | Etiket her zaman görünür. Hata, alanın altında yazıyla söylenir |
| Durum rozeti | Durum adı her zaman yazılır, renk tek başına anlam taşımaz. Dolu rozet "ilgi bekliyor" demektir, diğer durumlar çizgilidir |
| Örnek kayıt | Listede "Kaynak" sütununda "Örnek" yazar. Siteden gelen gerçek kayıt "Siteden" rozetiyle ayrılır |
| Boş durum | Burada ne görüneceğini ve şimdi ne yapılabileceğini söyler |
| Hata | Ne olduğunu yazar, "Yeniden dene" düğmesi verir |
| Grafik | Altında kaynağı yazar, aynı veri tabloyla da okunabilir |

## Erişilebilirlik

- Klavye odağı 3 piksel terrakota halkadır, koyu zeminde amber olur.
- Dokunma alanı en az 44 pikseldir.
- Normal metin en az 4,5:1 karşıtlık taşır.
- Ekran değişince odak başlığa gider, ekran okuyucu yeni ekranı duyar.

## Kontrol adımları

1. 1440 pikselde sekiz ekranı menüden aç, menüyü daralt ve genişlet.
2. 390 pikselde menüyü aç, Tab ile gez, Escape ile kapat.
3. 320 pikselde sekiz ekranda yatay kaydırma çubuğu çıkmadığına bak.
