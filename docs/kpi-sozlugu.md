# KPI sözlüğü

KPI (temel performans göstergesi), işin nasıl gittiğini tek sayıyla anlatan ölçüdür. Panelde görünen her rakam bu sözlükteki tanımla, kayıtlardan o anda hesaplanır. Hiçbir sonuç veritabanına yazılmaz.

## Ortak kurallar

| Konu | Kural |
|---|---|
| Geçerli sipariş | Onaylanmış, `asama` değeri `iptal` ya da `iade` olmayan sipariş. Ödeme onayda alındığı için üretimdeki sipariş de sayılır |
| Satış tarihi | `siparisler.siparis_zamani`, yani siparişin onaylandığı an. Satışla ilgili bütün rakamlar bu tarihe bakar |
| Dönem | Başlangıç günü dahil, bitiş gününün ertesi günü hariç. Gün ve ay sınırı Türkiye saatidir, kayıt UTC durur |
| Karşılaştırma | Seçilen dönemin hemen öncesindeki aynı uzunluktaki dönem |
| İptal | Gelire ve sipariş sayısına girmez. Sonradan iptal edilen sipariş, onaylandığı dönemden çıkar |
| Kısmi iade | İade edilen adet, **siparişin onaylandığı dönemden** düşülür. Sipariş geçerli kalır |
| Tam iade | Bütün kalemler iade edilince aşama `iade` olur, sipariş hiçbir rakama girmez |
| İade ve iptalin sonucu | İade ya da iptal ertesi ay gelse de satışın yapıldığı ay azalır. Geçmiş ayın rakamı bu yüzden sonradan düşebilir |
| Tekilleştirme | Kişi `musteri_id` ile bir kez sayılır |
| Para | Tamsayı kuruş toplanır, yalnızca ekranda ₺'ye çevrilir. Kargo ücreti satış değildir, kaydedilmez |
| Yuvarlama | Hesabın sonunda bir kez: tutar kuruşa, oran bir ondalığa, süre bir ondalık saate |
| Sıfır payda | Sonuç 0 değildir, hesaplanamaz. Panel sayı yerine "—" ve nedenini yazar |
| Örnek kayıt | Sentetik ve gerçek kayıtlar birlikte hesaplanır, panel ikisinin sayısını ayrıca yazar |

## Doğrulama kümesi

Aşağıdaki örneklerin hepsi bu küçük kümeye dayanır. Dönem 1–31 Ekim 2026'dır.

| Sipariş | Müşteri | Aşama | Onay | Tutar |
|---|---|---|---|---|
| S1 | C1 | teslim_edildi | 5 Ekim | 300 ₺ |
| S2 | C1 | baskida | 20 Ekim | 200 ₺ |
| S3 | C2 | iptal | 25 Ekim | 100 ₺ |

C1'in Ekim'den önce siparişi yoktur. Destek kaydı: D1 1 Ekim 10.00'da açıldı, 14.00'te çözüldü. D2 açık, D3 işlemde.

## Rakamlar

| KPI | İş sorusu | Formül | Kaynak ve tarih | İstisna | Örnek |
|---|---|---|---|---|---|
| **Net satış** | Dönemde ne kadar sattık? | Geçerli siparişlerde toplam (`adet` − `iade_adet`) × `birim_fiyat` | `siparis_kalemleri`, `siparis_zamani` | Satış yoksa 0 ₺ | 300 + 200 = **500 ₺** |
| **Geçerli sipariş** | Kaç sipariş aldık? | Geçerli siparişlerin sayısı | `siparisler`, `siparis_zamani` | İptal ve tam iade hariç | S1, S2 = **2** |
| **Aktif müşteri** | Kaç kişi bizden aldı? | Geçerli siparişi olan benzersiz müşteri | `siparisler.musteri_id`, `siparis_zamani` | Yalnızca teklif isteyen sayılmaz | C1 = **1** |
| **Yeni müşteri** | Kaç kişi ilk kez aldı? | Tüm geçmişteki ilk geçerli siparişi döneme düşen müşteri | `siparisler`, en küçük `siparis_zamani` | Kayıt tarihi değil, ilk satış tarihi | C1 = **1** |
| **Ortalama sepet (AOV)** | Bir sipariş ortalama kaç lira? | Net satış ÷ geçerli sipariş | Yukarıdaki iki KPI | Sipariş yoksa hesaplanamaz | 500 ÷ 2 = **250 ₺** |
| **Tekrar satın alma** | Alanların kaçı yeniden aldı? | Dönemde en az iki geçerli siparişi olan müşteri ÷ dönemin aktif müşterisi | `siparisler`, `siparis_zamani` | Alıcı yoksa hesaplanamaz | 1 ÷ 1 = **%100** |
| **Açık talep** | Şu an kaç sorun bekliyor? | Durumu `acik` ya da `islemde` olan talep | `destek_talepleri.durum` | Dönemden bağımsız, anlık sayıdır | D2, D3 = **2** |
| **Ortalama çözüm süresi** | Sorunu kaç saatte çözüyoruz? | Ortalama (`cozum` − `acilis`) | `destek_talepleri`, dönemi `cozum` belirler | Çözülmemiş talep girmez. Çözülen yoksa hesaplanamaz | D1 = **4,0 saat** |
| **İlk yanıt hedefi** | Müşteriye zamanında dönüyor muyuz? | `ilk_yanit` − `acilis`, yalnızca açık saatler | `destek_talepleri`, dönemi `acilis` belirler | Yanıt yoksa şu ana kadar geçen süre sayılır; hedefi henüz aşmamış yanıtsız talep orana girmez | Acil 2 saat, normal 4 saat, düşük 1 iş günü |
| **Çözüm hedefi** | Sorunu söz verdiğimiz sürede çözüyor muyuz? | `cozum` − `acilis`, yalnızca açık saatler | `destek_talepleri`, dönemi `acilis` belirler | İlk yanıttan ayrı ölçülür | Acil ve normal 1 iş günü, düşük 2 iş günü |

Karşı örnek: S3 iptal edilmeseydi net satış 600 ₺, sipariş 3, ortalama sepet 200 ₺, aktif müşteri 2, tekrar satın alma %50 olurdu.

## Kim görür?

Net satış ve ortalama sepet yalnızca Yönetici rolüne gönderilir. Yönetici Paneli'ni yalnızca Yönetici açar. Müşteri İlişkileri bekleyen iş sayılarını Müşteri Masası'nda görür. İkisine de sipariş tutarı gönderilmez.

## Paneldeki dönem seçimi

Panelde yer kazanmak için iki ad kısadır: "Sipariş" geçerli sipariştir, "Tekrar alım" tekrar satın almadır. Açık talep hem en üstteki iş kartında hem Destek sekmesinde aynı sayıdır; şikâyetin yanında beden değişikliği ve teslim sorusu gibi talepler de bu sayıya girer.

| Seçim | Dönem | Karşılaştırma |
|---|---|---|
| 7, 30, 90 gün | Bugün dahil son 7, 30 ya da 90 gün. Panel 30 günle açılır | Hemen öncesindeki aynı sayıda gün |
| Bu yıl | 1 Ocak'tan bugüne | Öncesindeki aynı sayıda gün |

- Önceki dönemin ilk günü ilk siparişten eskiyse o dönem tam kayıtlı değildir; panel karşılaştırma yapmaz ve nedenini yazar.
- Bugün henüz bitmediği için dönemin son günü eksiktir. Kıyas adil olsun diye önceki dönem de son gününün aynı saatinde kesilir: saat 14.00'te bakılıyorsa önceki dönemin son günü de 14.00'e kadar sayılır.
- Değişim tutar ve sayılarda yüzde, tekrar satın almada puan, çözüm süresinde saat olarak yazılır.
- Açık saat pazartesi–cumartesi 09.30–19.00'dur, bir iş günü 9,5 saattir. Hedefler açık saatle, ortalama çözüm süresi takvim saatiyle (gece ve pazar dahil) ölçülür; bu yüzden ortalama 9,5 saati geçse de talepler hedefte olabilir.
- Çözüldü ve Kapandı müşterinin memnun olduğunu göstermez; memnuniyet ölçülmüyor.
- Rakamlar şu ana kadar olan kayıtları sayar; saati gelmemiş örnek kayıt girmez, çözüm saati gelmemiş talep açık sayılır.
- Açık talep anlıktır: dönem sonundaki değil, şu anki sayıdır. Tarih seçimi onu değiştirmez.

## Paneldeki grafikler

"Şu anki" yazanlar dışında bütün çizimler seçilen döneme uyar ve rakamlarla aynı siparişlerden bölünür. Net satış ve sipariş sütunlarının toplamı üstteki rakama eşittir; aktif müşteride eşit değildir, çünkü aynı kişi iki ayrı günde sayılabilir.

| Grafik | Ne gösterir? | Kaynak ve tarih | Kim görür? |
|---|---|---|---|
| Büyük grafik | Seçilen ölçü (net satış, sipariş, ortalama sepet, aktif müşteri, yeni müşteri) için gün, hafta ya da ay; arkasında önceki dönem | `siparisler` ve `siparis_kalemleri`, `siparis_zamani` | Net satış ve ortalama sepet yalnızca Yönetici |
| Atölyede şu an | Süren siparişlerin **şu anki** aşaması | `siparisler`, `asama` | Paneli açan roller |
| Son siparişler | En son onaylanan altı sipariş | `siparisler`, `siparis_zamani` | Paneli açan roller; tutar yalnızca Yönetici |
| En çok kazandıran ürünler | Modele ve baskı türüne göre net satış; Müşteri İlişkileri aynı yerde adedi görür | `siparis_kalemleri`, `siparis_zamani` | Tutar yalnızca Yönetici |
| Kumaş rengi ve beden | İadesi düşülmüş adet | `siparis_kalemleri`, `siparis_zamani` | Paneli açan roller |
| Teslimat ve şehir | Dükkândan ve kargoyla giden sipariş; kargoda ilk altı şehir | `siparisler`, `siparis_zamani` | Paneli açan roller |
| Tutara göre sipariş sayısı | Kaç siparişin hangi tutar aralığında olduğu, iadesi düşülmüş tutarla | `siparis_kalemleri`, `siparis_zamani` | Yalnızca Yönetici |
| Yeni ve geri dönen müşteri | Yeni müşteri kartındaki kişiler ile dönemden önce de siparişi olan aktif müşteriler | `siparisler`, müşterinin ilk `siparis_zamani` | Paneli açan roller |
| Taleplerin durumu | **Dönemde açılan** taleplerin **şu anki** durumu | `destek_talepleri`, `acilis` | Paneli açan roller |
| En çok ne soruluyor? | Dönemde açılan taleplerin konusu, en çok yedi konu | `destek_talepleri`, `acilis` | Paneli açan roller |

- Sütunlar 7 ve 30 günde gün, 90 günde bugünden geriye yedişer gün, bu yılda aydır. 90 gün yediye bölünmediği için ilk sütun 6 gündür. Bitmemiş gün ve ay soluk çizilir. "Bu yıl" görünümünde önceki dönem sütun olarak çizilmez, çünkü aylar aynı uzunlukta değildir.
- Tutar aralıklarında alt sınır dahildir: tam 1.000 ₺ olan sipariş "1.000–2.000 ₺" satırına girer. Aralıklar eşit genişlikte değildir.
- Açık talep bütün açık talepleri, Taleplerin durumu yalnızca seçilen dönemde açılanları sayar. Eski bir talep hâlâ açıksa iki sayı farklı olur.
- Sipariş kayıtları seçilen dönemde başlıyorsa geri dönen ayrımı yapılamaz; grafik yerine nedeni yazar.
- Geri dönen ile tekrar alım farklıdır: geri dönen, dönemden önce de siparişi olandır; tekrar alım, dönem içinde en az iki siparişi olanların oranıdır.

## Elde yeniden hesap: ortalama sepet

Dönem 30 Kasım – 29 Aralık 2026, örnek verinin tamamı (29 Aralık saat 10.00 itibarıyla):

1. Net satış: 1.501.180,00 ₺
2. Geçerli sipariş: 310
3. 1.501.180,00 ÷ 310 = 4.842,516… → **4.842,52 ₺**

Panelde "Nasıl hesaplandı?" düğmesi aynı iki sayıyı ve bölmeyi seçilen her dönem için gösterir.

Hesabın kodu `sunucu/crm/kurallar/kpi.mjs` (dönem ve formül) ile `sunucu/crm/veri/rakamlar.mjs` (sorgu ve grafik verisi) dosyalarındadır. Doğrulama kümesi `node tools/crm-kontrol.mjs` ile sınanır.

## Müşteriler ekranındaki rakamlar

Hepsi her açılışta siparişlerden hesaplanır. İptal ve tam iade sayılmaz, kısmi iadede iade edilen adet düşülür.

| Rakam | Tanım |
|---|---|
| Harcama | Müşterinin geçerli siparişlerinin net tutarı, bütün zamanlar. Yalnızca Yönetici görür |
| Son 30 günde aldı | Bugün dahil son 30 takvim gününde geçerli siparişi olan. Panelin 30 günlük aktif müşteri sayısıyla aynıdır; arşivlenen müşteri burada sayılmaz, panelde sayılır |
| 90 gündür almadı | Son geçerli siparişi 90 gün ya da daha önce olan |
| Hiç almadı | Geçerli siparişi olmayan |
| İlgi bekliyor | 90 gündür almamış ve 10.000 ₺ ya da üstü harcamış olan. Sınırlar `sunucu/crm/kurallar/musteri.mjs` içindeki `ILGI` değeridir |
| Açık talebi var | Çözülmemiş destek talebi olan |

## Kampanyalar ekranındaki rakamlar

Kaynak `kampanya_olaylari` ve `siparisler` tablolarıdır. Hiçbiri saklanmaz, her açılışta hesaplanır. Bir kişi her adımda bir kez sayılır.

| Rakam | Tanım |
|---|---|
| İzni vardı | Kampanyanın listesine giren kişi. Hedef grupta olmalı, o kanaldaki en yeni izin kararı "verildi" olmalı |
| İzni yoktu | Hedef grupta olup o kanalda geçerli izni bulunmayan kişi. Bu kişiye yazılmaz |
| Ulaştı | Mesajın iletildiği kişi. Gerçek kampanyada "gönderdim" denince listedeki herkes ulaşmış sayılır, ulaşmayan elle işaretlenir |
| İlgilendi | Mesaja yanıt yazan ya da siteye giren kişi |
| Sipariş verdi | Mesaj ulaştıktan sonra, süre içinde geçerli siparişi onaylanan kişi |
| Dönüşüm oranı | Sipariş veren kişi ÷ ulaşan kişi. Ulaşan yoksa hesaplanamaz. 30 kişiden azına ulaşan kampanyada "az kişi" yazar ve "en yüksek dönüşüm" sıralamasına girmez |
| Satışa göre ROI | (Kampanyaya yazılan net satış − maliyet) ÷ maliyet. Kâr değildir. Maliyet ya da sipariş yoksa "Hesaplanamaz" ve nedeni yazar. Yalnızca Yönetici görür |
| Günde sipariş, kampanya günlerinde | Dönüşüm süresine giren günlerin ortalaması |
| Günde sipariş, hemen öncesinde | Her kampanyadan önceki eşit sayıda günün ortalaması; başka bir kampanyanın süresine giren gün sayılmaz |

- **Süre:** Kampanya kurulurken 7, 14 ya da 30 gün seçilir. Sürenin tam sonundaki sipariş sayılır.
- **Atıf:** Sipariş, süresi içinde müşteriye en son ulaşan mesaja yazılır. Bir sipariş iki kampanyaya birden sayılmaz.
- **Uygun sipariş:** İptal ve tam iade sayılmaz. Sonradan iptal edilen sipariş oranı kendiliğinden düşürür.
- Günlük ortalamalara pazar ve bitmemiş bugün girmez. Süren kampanyada yalnızca geçen günler ve öncesinden o kadar gün alınır.
- Oran, mesajdan sonra alanları gösterir. Mesaj gelmeseydi alacak olanlar da içindedir.

Kurallar `sunucu/crm/kurallar/kampanya.mjs` içindedir.

## Analitik ekranındaki rakamlar

Kaynak `siparisler` ve `siparis_kalemleri` tablolarıdır; arşivdeki müşteri girmez. Puan sınırları ve grupların önerileri `docs/rfm-stratejileri.md` içindedir.

| Rakam | Tanım |
|---|---|
| R, F, M | Son geçerli siparişten bu yana geçen gün, geçerli sipariş sayısı, net harcama; her biri 1 ile 5 arası puan |
| Grubun RFM puanı | R ve F, grubun haritadaki puan aralığıdır. M, gruptakilerin bugünkü M puanlarının ortalamasıdır, yalnızca Yönetici görür |
| Gruptaki müşteri | R ve F puanı grubun alanına düşen kişi |
| Satış payı | Grubun bugüne kadarki net satışı ÷ haritadaki bütün müşterilerin net satışı. Yalnızca Yönetici görür |
| 30 günde dönen | 30 gün önce o grupta olup sonra yeniden geçerli sipariş veren kişi ÷ 30 gün önce o grupta olan kişi. Payda sıfırsa "—" yazar |
| Henüz almadı | Kaydı olan, geçerli siparişi olmayan kişi. Puan almaz |

### Geri dönüş (kohort)

Kaynak `siparisler` tablosudur. Geçerli sipariş, iptal ve tam iade dışındaki sipariştir. Ay, Türkiye takvim ayıdır. Arşivdeki müşteri de sayılır, çünkü payda sonradan küçülmez. Kurallar `sunucu/crm/kurallar/kohort.mjs` içindedir.

| Rakam | Tanım |
|---|---|
| Kohort (grup) | İlk geçerli siparişini aynı ayda veren müşteriler. Kişi tek bir gruba girer ve grubu değişmez |
| M0, M1, M2 | İlk sipariş ayı, onu izleyen ay, ondan sonraki ay |
| Geri dönüş oranı | O ay en az bir geçerli sipariş veren farklı kişi ÷ grubun M0'daki kişi sayısı. Örnek: 76 / 200 = %38. Aynı ay birden çok sipariş veren kişi bir kez sayılır |
| Tam ay | Bitmiş ay. Kimse dönmediyse %0 yazar |
| Kısmi ay | İçinde bulunduğumuz ay. Kesikli çerçeveyle gösterilir, sayı artabilir |
| Gözlenmedi | Henüz gelmemiş ay. Pay ve payda yazmaz, sıfır sayılmaz |
| Ortalama | Bitmiş ayların payları toplamı ÷ paydaları toplamı. Kısmi ay girmez |

Haritada en yeni 12 grup görünür.

## Siparişler ekranındaki rakamlar

Ekran seçilen ayı gösterir. Ay sınırı Türkiye saatidir ve siparişin onaylandığı güne bakar.

| Rakam | Tanım |
|---|---|
| Net tutar | Kalemlerde (adet - iade edilen adet) × satış anındaki birim fiyat. İptal ve tam iadede satışa giren tutar sıfırdır. Yalnızca Yönetici görür |
| Birim fiyat | Sipariş açılırken katalogdan alınır ve kaleme yazılır. Ürün fiyatı sonradan değişse de eski siparişin tutarı değişmez |
| İptal | Teslimden önce yapılır. Aşama bir kez `iptal` olur, ikinci istek 409 ile döner; gelirden iki kez düşülemez |
| Geri alınan adım | Son aşamayı yapan kişi 10 dakika içinde geri alabilir. Gelir onayda yazıldığı için bu işlem hiçbir tutarı değiştirmez |
| Teslim | Teslim saati gelmemiş örnek kayıt teslim edilmiş sayılmaz, bir önceki aşamasında görünür |
| İade | Teslimden sonra yapılır, kalem kalem olabilir. İade edilen adet satın alınanı aşamaz; aynı isteğin tekrarı 409 ile döner |

## Müşteri profilindeki rakamlar

Müşteriler listesiyle aynı kuralı kullanır; iki ekranın aynı sonucu verdiği `tools/crm-kontrol.mjs` içinde sınanır.

| Rakam | Tanım |
|---|---|
| Geçerli sipariş | İptal ve tam iade dışındaki siparişler. Sayılmayanlar altında ayrıca yazar |
| Net harcama | Geçerli siparişlerde (adet - iade edilen adet) × satış anındaki fiyat. Yalnızca Yönetici görür |
| Sipariş başına | Net harcama / geçerli sipariş |
| Son sipariş | En yeni geçerli siparişin günü ve bugüne uzaklığı |
| Dolabı | Geçerli siparişlerdeki ürün adedi, iade edilen düşülür |
| Çözüm süresi | Talebin açılışından çözülmesine geçen süre; açık talepte şu ana kadar geçen süre |
| Aylık harcama | Yıl grafiğindeki sütun: o ayın geçerli siparişlerinin net tutarı. Tutarı görmeyen rolde net ürün adedi |
| RFM puanı | Analitik ekranındaki kuralla hesaplanır, saklanmaz. Geçerli siparişi olmayan puan almaz. M puanını yalnızca Yönetici görür |

Memnuniyet puanı toplanmadığı için hiçbir ekranda gösterilmez.
