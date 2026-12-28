# Yedek alma ve geri yükleme

Hafta 11, Adım 15. Site formları ve CRM'in bütün ekranları aynı veritabanını okur ve yazar. Bu belge, o veritabanının tek dosyaya nasıl indirildiğini ve nasıl geri yüklendiğini anlatır.

## Kullanım

1. Yönetici, Görev ve Yetki ekranında **Yedek** bölümünü açar (`#/yetki/yedek`).
2. **Yedeği indir** bütün kayıtları `justpassion-yedek-2026-12-29-1405.json` gibi bir dosyaya yazar.
3. Geri dönmek için aynı bölümde dosyayı seçer. Sunucu dosyayı denetler, şu anki kayıtlarla yan yana gösterir; kaç kaydın silineceğini, geri geleceğini ve eski hâline döneceğini yazar.
4. **Bu yedeğe dön** onaylanınca kayıtlar yedekteki hâline döner. Vazgeçilirse aynı yerde **Önceki kayıtlara dön** düğmesi durur.

## Dosyada ne var, ne yok

Müşteri, sipariş, teklif, mesaj, destek, kampanya, izin ve tasarım kayıtlarının hepsi vardır; yüklenen tasarım dosyaları da içindedir. Çalışan hesapları, şifre özetleri, oturumlar ve anahtarlar yoktur. Çalışanın yalnızca adı ve rolü yazar.

Dosyada müşterilerin telefonu ve e-postası bulunur. Paylaşılmaz, depoya konmaz (`.gitignore` engeller).

## Geri yüklerken ne denetlenir

| Denetim | Örnek |
|---|---|
| Dosya | CRM'in yedeği mi, sürümü uyuyor mu, yazdığı kayıt sayısı içindekiyle aynı mı |
| Şema | Her alan var mı, türü doğru mu, tarih geçerli mi, tanınmayan alan var mı |
| İlişki | Siparişin müşterisi, kalemin siparişi dosyada var mı, numara iki kez geçiyor mu |
| İş kuralı | Adet, aşama, teslim ve iptal zamanı veritabanının kendi kurallarına uyuyor mu |
| Tasarım dosyası | Türü içinden yeniden tanınır, görsel olmayan dosya reddedilir |

Bir sorun varsa dosyanın tamamı reddedilir ve hangi kaydın sorunlu olduğu yazar. Kayıtların bir kısmı yüklenip bir kısmı kalmaz: hepsi tek işlemde değişir.

## Güvenceler

- Yüklemeden hemen önce şu anki kayıtların kopyası `database/yedekler/` klasörüne yazılır. Son üç kopya durur; hepsi aynı ekrandan geri yüklenebilir.
- Dosya seçildikten sonra siteden yeni bir kayıt gelirse yükleme durur, karşılaştırma yenilenir.
- Bir yıllık saklama süresi dolan mesaj ve teklif, yedekte olsa da geri gelmez.
- Başka bir bilgisayarda aynı numaralı çalışan başka biriyse geçmiş ona yazılmaz, boş kalır.
- Yedeği yalnızca Yönetici indirir ve yükler; diğer roller 403 alır.

## Türetilen değerler

Net satış, ortalama sepet, tekrar alım, müşteri grubu ve dönüş oranı hiçbir yerde saklanmaz, yedeğe de yazılmaz. Her açılışta siparişlerden hesaplanır, bu yüzden geri yüklemeden sonra kendiliğinden doğru olur.

## Senaryonun sonucu

Yeni müşteri, tamamlanmış sipariş, profil ve panel, yeniden açma, JSON geri yükleme sırası `node tools/kabul-testi.mjs` ile denenir. Sonuçlar [kabul testinin](kabul-testi.md) "Bütünleştirme ve JSON yedeği" bölümündedir. 18 ayrı bozuk dosya `node tools/crm-kontrol.mjs` içinde sınanır.

Kurallar `sunucu/crm/kurallar/yedek.mjs`, işlemler `sunucu/crm/veri/yedek.mjs`, ekran `crm/moduller/yedek.js` içindedir.
