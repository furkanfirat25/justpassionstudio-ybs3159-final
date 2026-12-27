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
| Sıfır payda | Sonuç 0 değil "Hesap yok" olur |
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
| **Ortalama sepet (AOV)** | Bir sipariş ortalama kaç lira? | Net satış ÷ geçerli sipariş | Yukarıdaki iki KPI | Sipariş yoksa "Hesap yok" | 500 ÷ 2 = **250 ₺** |
| **Tekrar satın alma** | Alanların kaçı yeniden aldı? | Dönemde en az iki geçerli siparişi olan müşteri ÷ dönemin aktif müşterisi | `siparisler`, `siparis_zamani` | Alıcı yoksa "Hesap yok" | 1 ÷ 1 = **%100** |
| **Açık talep** | Şu an kaç sorun bekliyor? | Durumu `acik` ya da `islemde` olan talep | `destek_talepleri.durum` | Dönemden bağımsız, anlık sayıdır | D2, D3 = **2** |
| **Ortalama çözüm süresi** | Sorunu kaç saatte çözüyoruz? | Ortalama (`cozum` − `acilis`) | `destek_talepleri`, dönemi `cozum` belirler | Çözülmemiş talep girmez. Çözülen yoksa "Hesap yok" | D1 = **4,0 saat** |

Karşı örnek: S3 iptal edilmeseydi net satış 600 ₺, sipariş 3, ortalama sepet 200 ₺, aktif müşteri 2, tekrar satın alma %50 olurdu.

## Kim görür?

Net satış ve ortalama sepet yalnızca Yönetici rolüne gönderilir. Müşteri İlişkileri rolü bekleyen iş sayılarını görür. Baskı Personeli paneli açmaz, sipariş tutarı da ona gönderilmez.
