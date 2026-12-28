# RFM grupları ve stratejileri

Analitik ekranı her müşteriye üç puan verir ve onu on gruptan birine koyar. Kurallar `sunucu/crm/kurallar/rfm.mjs` içindedir; ekran, profil ve kampanya aynı dosyayı kullanır.

Bu bir tahmin modeli değildir. Sınırlar elle konmuştur, müşterinin ne yapacağını söylemez; yalnızca bugüne kadar ne yaptığını düzenler.

## Puanlar

| Puan | R · Yakınlık (son geçerli siparişten bu yana) | F · Sıklık (geçerli sipariş) | M · Tutar (net harcama) |
|---|---|---|---|
| 5 | 30 gün ve daha az | 6 ve daha çok | 15.000 ₺ ve üstü |
| 4 | 31–60 gün | 4–5 | 5.000 ₺ ve üstü |
| 3 | 61–120 gün | 3 | 2.500 ₺ ve üstü |
| 2 | 121–180 gün | 2 | 1.000 ₺ ve üstü |
| 1 | 180 günden fazla | 1 | 1.000 ₺ altı |

- Sınırın kendisi yüksek puanı alır: tam 30 gün R5, 31 gün R4.
- Yakın tarih her zaman daha yüksek R puanı verir. Gün, Türkiye takvimine göre sayılır.
- İptal ve tam iade sayılmaz, kısmi iade tutardan düşer. Bütün geçmiş siparişler hesaba girer.
- Geçerli siparişi olmayan müşteri puan almaz, haritanın yanındaki "Henüz almadı" tepsisinde durur. Arşivdeki müşteri haritaya girmez.
- M haritadaki yeri değiştirmez; listede ve müşteri profilinde yazar, yalnızca Yönetici görür.
- Eşikler örnek veriye bakılarak önerildi. Tişört sık alınan bir ürün olmadığı için "yeni aldı" sınırı 30 gün tutuldu. Atölye kendi satışına göre yalnızca `ESIKLER` listesini değiştirir.

## On grup

| Grup | R | F | Ne yapmalı? | Kaçınılacak |
|---|---|---|---|---|
| Şampiyonlar | 5 | 4–5 | Teşekkür et, yeni sezon baskılarını önce onlara göster | Zaten alacağı ürüne indirim yapmak |
| Sadık müşteriler | 3–4 | 4–5 | Son aldığı ürünün yeni rengini ya da kalıbını göster | Her hafta yazmak |
| Potansiyel sadıklar | 4–5 | 2–3 | Sıradaki siparişi kolaylaştır: tasarımı hazır, bedeni kayıtlı | Baştan bilgi istemek |
| Yeni müşteriler | 5 | 1 | Hoş geldin de, yıkama ve bakım bilgisini gönder | Hemen satış mesajı |
| Umut vadeden | 4 | 1 | Memnun kaldı mı, sor; ikinci sipariş için fikir ver | Aynı ürünü yeniden önermek |
| İlgi bekliyor | 3 | 3 | Yazıp hâlini sor, numune fotoğrafı yolla | Toplu mesajla yetinmek |
| Uyumak üzere | 3 | 1–2 | Aldığı ürünün yeni baskılarını göster | Uzun süre beklemek |
| Risk altında | 1–2 | 3–4 | İzni olanlara geri dönüş teklifi gönder, 30 gün izle | İzinsiz kişiye yazmak |
| Kaybetmemeliyiz | 1–2 | 5 | Tek tek ara, eski tasarımını yeniden basmayı öner | Toplu mesaj |
| Uykuda | 1–2 | 1–2 | Az zaman ayır, sezonda bir mesaj yeter | Yüksek maliyetli kampanya |

On grup 5 × 5 haritanın 25 karesini boşluksuz ve çakışmadan doldurur; `tools/crm-kontrol.mjs` bunu sınar.

## Sınıf görevi: kime ayrıcalık, kime geri kazanım?

Karşılaştırma: Şampiyonlar'a ayrıcalık (yeni sezon baskılarını önce görmek), Risk altında grubuna izinli geri kazanım teklifi.

| | Şampiyonlar | Risk altında |
|---|---|---|
| Teklif | Ayrıcalık, indirim yok | Geri dönüş teklifi |
| Kime | O kanalda izni olan üyeler | O kanalda izni olan üyeler |
| Süre | 30 gün | 30 gün |
| Pay | Mesaj ulaştıktan sonraki 30 günde geçerli siparişi olan kişi | Aynı |
| Payda | Mesajın ulaştığı kişi | Aynı |
| Maliyet | Mesaj ve hazırlık | Mesaj, hazırlık ve verilen indirim |
| Mesajsız dönüş (28.12.2026, örnek veri) | 96 / 137 kişi, %70 | 0 / 26 kişi, %0 |

1. Analitik ekranında gruba basılır, "Mesaj hazırla" denir. Kampanya formu o grupla açılır; izni olmayan kişi listeye giremez. Süre 30 gün seçilir.
2. Dönüşüm Kampanyalar ekranında payı ve paydasıyla görünür. Maliyet yazıldıysa satışa göre ROI de hesaplanır.
3. Risk altında grubundaki sıfır örnek veriden gelir: 120 günden uzun süre sessiz kalan hiçbir örnek müşteri geri dönmüyor. Gerçek satışla bu oran değişir.
4. İki grubun oranı birbiriyle değil, kendi mesajsız dönüşüyle karşılaştırılır. Şampiyonların %70'i mesaj gelmeden de alıyordu; %70 dönüşüm orada kazanç sayılmaz. Risk altında grubunda tek tük dönüş bile yenidir.
5. Kesin yanıt için grubun rastgele bir bölümüne mesaj gönderilmez ve iki bölüm karşılaştırılır. Bu ayrım CRM'de yoktur, elle yapılmalıdır. 30 kişiden küçük grupta oran tek siparişle çok oynar.

## Ekranda

- Her boncuk bir müşteri, her blok bir gruptur. Yönetici'de blok yüksekliği grubun bugüne kadarki net satışı, Müşteri İlişkileri'nde kişi sayısıdır.
- "Yılı oynat" ay sonlarını sırayla gösterir. Geçmiş ay, o güne kadarki siparişlerle hesaplanır; sonradan iptal ya da iade edilen sipariş geçmişten de düşer.
- "30 günde dönen": 30 gün önce o grupta olan kişilerden, o günden beri yeniden sipariş verenler. Mesajın etkisini kanıtlamaz, karşılaştırma için başlangıç noktasıdır.
