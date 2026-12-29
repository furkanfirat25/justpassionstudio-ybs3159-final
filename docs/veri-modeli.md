# Veri modeli

Veritabanı SQLite'tır, tanımı `database/schema.sql` dosyasındadır. PK (birincil anahtar) satırın kimliğidir. FK (yabancı anahtar) başka tablodaki bir satırı gösterir.

```mermaid
erDiagram
  musteriler ||--o{ siparisler : verir
  siparisler ||--|{ siparis_kalemleri : icerir
  urunler ||--o{ siparis_kalemleri : satilir
  musteriler |o--o{ teklifler : ister
  teklifler ||--|{ teklif_bedenleri : dagilir
  teklifler |o--o| siparisler : donusur
  musteriler |o--o{ mesajlar : yazar
  musteriler ||--o{ temaslar : gorusulur
  musteriler ||--o{ destek_talepleri : acar
  siparisler |o--o{ destek_talepleri : ilgilidir
  mesajlar |o--o{ destek_talepleri : baslatir
  kampanyalar ||--o{ kampanya_olaylari : uretir
  musteriler ||--o{ kampanya_olaylari : yasar
  siparisler |o--o{ kampanya_olaylari : donusum
  musteriler ||--o{ izinler : verir
  kullanicilar |o--o{ destek_talepleri : sorumlu
  destek_talepleri ||--o{ destek_gecisleri : gecer
  kullanicilar |o--o{ destek_gecisleri : yapar
  kullanicilar |o--o{ temaslar : yazar
  kullanicilar ||--o{ oturumlar : acar
  siparisler ||--o{ siparis_gecisleri : gecer
  musteriler ||--o{ tasarimlar : gonderir
  tasarimlar ||--o{ siparis_tasarimlari : basilir
  siparisler ||--o{ siparis_tasarimlari : tasir
  tasarimlar |o--o{ teklifler : eklenir
  kullanicilar |o--o{ siparis_gecisleri : yapar
```

## Tablolar

| Tablo (dersteki adı) | Bir satır neyi temsil eder? | PK | FK | Zorunlu alanlar | Durum değerleri |
|---|---|---|---|---|---|
| `musteriler` (Customers) | Bir kişi ya da kurum | `id` | yok | ad, tur, kaynak, durum, olusturma | aktif, arsiv |
| `urunler` (Products) | Bir kalıbın bir baskı türüyle satılan hâli | `id` | yok | kalip, baski, ad, liste_fiyati | aktif 1 ya da 0 |
| `siparisler` (Orders) | Bir sipariş | `id` | musteri_id, teklif_id | musteri_id, teslimat, asama, siparis_zamani | aşağıda |
| `siparis_kalemleri` (OrderItems) | Siparişteki bir ürün, renk ve beden | `id` | siparis_id, urun_id | adet, birim_fiyat, renk, beden | iade_adet |
| `siparis_gecisleri` | Bir siparişin bir aşamaya geçişi ya da bir iade | `id` | siparis_id, kullanici_id | asama, zaman | sipariş aşamaları; adet yalnızca iadede |
| `tasarimlar` | Müşterinin bir tasarım görseli | `id` | musteri_id | ad, dosya_adi, tur, en ve boy (piksel); ya dosyanın kendisi (`icerik`) ya da örnek görselin adı (`ornek`) | yok |
| `siparis_tasarimlari` | Bir siparişin bir yüzüne basılacak tasarım | siparis_id, yuz | siparis_id, tasarim_id | yer, en ve ust (santimetre) | onay_zamani doluysa müşteri onayladı |
| `teklifler` (Reservations) | Siteden gelen bir teklif talebi | `id` | musteri_id, tasarim_id | ad, eposta, kalip, renk, baski | yeni, teklif_verildi, onaylandi, iptal |
| `teklif_bedenleri` | Teklifteki bir beden ve adedi | teklif_id, beden | teklif_id | adet | yok |
| `mesajlar` | İletişim formundan gelen bir mesaj | `id` | musteri_id | ad, eposta, konu, mesaj | yeni, okundu, yanitlandi |
| `temaslar` (Interactions) | Bir görüşme ya da not | `id` | musteri_id, kullanici_id | tur, ozet, zaman | yok |
| `destek_talepleri` (Tickets) | Çözülecek bir sorun | `id` | musteri_id, siparis_id, mesaj_id, sorumlu_id | konu, oncelik, durum, acilis | acik, islemde, cozuldu, kapandi |
| `destek_gecisleri` | Bir talebin bir duruma geçişi | `id` | talep_id, kullanici_id | durum, zaman | talep durumları |
| `kampanyalar` (Campaigns) | Bir kampanya | `id` | yok | ad, kanal, segment, baslangic, bitis, donusum_gun, mesaj, gonderildi | hazır, sürüyor, bitti; gönderildiği andan ve bitiş tarihinden hesaplanır |
| `kampanya_olaylari` (CampaignEvents) | Bir müşterinin kampanyadaki bir olayı | `id` | kampanya_id, musteri_id, siparis_id | tur, zaman | hedeflendi, ulasti, etkilesim. Dönüşüm yazılmaz, siparişten hesaplanır |
| `izinler` (Consents) | Bir kanal için bir izin kararı | `id` | musteri_id | kanal, durum, zaman | verildi, geri_alindi |
| `kullanicilar`, `oturumlar` | CRM çalışanı ve açık girişi | id, anahtar_ozeti | kullanici_id | `docs/mimari.md` | aktif 1 ya da 0 |

## Sipariş aşamaları

| Teslimat | Yol |
|---|---|
| Dükkândan (`dukkan`) | onaylandi → tasarim_hazir → baskida → teslime_hazir → teslim_edildi |
| Kargo (`kargo`) | onaylandi → tasarim_hazir → baskida → teslime_hazir ("Kargoya hazır" görünür) → kargoda → teslim_edildi |

Ödeme onayda alınır, bu yüzden satış `siparis_zamani` ile sayılır. Tamamlanan, iptal edilen ve iade edilen sipariş ayrı durumlardır:

- **teslim_edildi:** İş bitti, `teslim_zamani` doludur.
- **iptal:** Teslimden önce vazgeçildi, `iptal_zamani` doludur. Gelire girmez.
- **iade:** Teslim edildi, sonra bütün kalemler geri geldi. Kısmi iadede aşama değişmez, kalemdeki `iade_adet` artar.

## Kayıt örneği

Örnek sayılardır.

| siparisler | musteri_id | teslimat | asama | teslim_zamani |
|---|---|---|---|---|
| S-1001 | 1 (Müşteri 0001) | dukkan | teslim_edildi | 2026-10-05T11:00:00.000Z |

| siparis_kalemleri | urun_id | renk, beden | adet | birim_fiyat | iade_adet |
|---|---|---|---|---|---|
| 1 | regular-tisort-dtg | siyah, M | 3 | 58000 | 1 |

Satış anındaki fiyat 580 ₺'dir. Bir ürün iade edildiği için net tutar (3 − 1) × 580 = 1.160 ₺ olur.

## Tutarlılık kuralları

"Veritabanı" yazan kuralı tablo tanımı engeller, "Kontrol" yazan kural kodla ya da Adım 06'daki veri kontrolüyle aranır.

| Kural | Kim korur? |
|---|---|
| Her sipariş bir müşteriye, her kalem bir siparişe ve ürüne bağlıdır | Veritabanı |
| Satış fiyatı kalemde saklanır, katalog değişince değişmez | Veritabanı alanı |
| İade adedi satılandan çok olamaz | Veritabanı |
| Teslim ve iptal zamanı siparişten önce olamaz | Veritabanı |
| Kargoda şehir, kargoya verilince takip numarası zorunludur | Veritabanı |
| Bir teklif en çok bir siparişe dönüşür | Veritabanı |
| Siparişi olan müşteri silinmez, arşivlenir | Veritabanı |
| Çözülen talebin çözüm zamanı vardır | Veritabanı |
| Her siparişin en az bir kalemi vardır | Kontrol |
| Müşteri kaydı ilk siparişinden sonra açılmış olamaz | Kontrol |
| Kampanya hedefinin o kanalda, o tarihte geçerli izni vardır | Kontrol |
| Bir yüzde tek tasarım vardır; sırtta yalnızca orta kullanılır | Veritabanı |
| Tasarım siparişin kendi müşterisinindir | Kontrol |
| Polo Yaka ve Fermuarlı Hoodie'nin ön ortasına baskı konmaz | Kontrol |
| Üretilmeyen beden satılmaz (Polo Yaka ve Fermuarlı Hoodie'de XS yok) | Kontrol |

## Siteden gelen kişi

Teklif ya da mesaj gönderen kişi e-postasıyla `musteriler` tablosunda aranır, yoksa eklenir. Kayıt varsa adı ve telefonu değiştirilmez, çünkü formu dolduran başkasının e-postasını yazmış olabilir. Formdaki KVKK onayı `izinler` tablosuna yazılmaz.

Kampanya onayı ayrı ve isteğe bağlı bir kutudur. İşaretlenirse e-posta kanalına "verildi" satırı yazılır; zaten izni olan kişiye ikinci satır açılmaz. Kutuyu boş bırakmak ret sayılmaz, eski izin durur. Müşteri vazgeçerse çalışan profilden izni kapatır (`izin-geri`), "geri_alindi" satırı eklenir. İzin CRM'den açılamaz. E-posta adresinin gerçekten o kişiye ait olduğu doğrulanmaz.

Teklif ve mesaj 1 yıl sonra silinir. Hiç sipariş vermemiş kişinin müşteri kaydı da son talebiyle birlikte silinir. Teklif silinse de ondan doğan sipariş kalır.

## Varsayım

Katalogdaki DTF fiyatı sitedeki "başlayan" fiyattır. DTG için 60 ₺, nakış için 150 ₺ fark **örnektir**, atölyenin gerçek fiyatı değildir.
