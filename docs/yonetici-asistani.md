# Yönetici Asistanı

CRM'in üst çubuğundaki "Asistan" düğmesiyle açılır, yalnızca Yönetici rolü kullanır. Rakamları okur, ne anlama geldiğini söyler ve stratejik hedef önerir.

![Yönetici Asistanı, örnek kayıtlarla](yonetici-asistani-ekran.webp)

## Kim ne yapar?

| İş | Kim yapar? |
|---|---|
| Rakamı hesaplamak | CRM'in kendi sorguları (`docs/kpi-sozlugu.md` tanımlarıyla) |
| Hedefin sayısını bulmak | `sunucu/crm/kurallar/hedefler.mjs` içindeki kural |
| Hedefi seçmek, nedenini ve ilk adımlarını yazmak | Yapay zekâ |
| Yanıttaki rakamın veride olduğunu denetlemek | Sunucu; uydurma rakam taşıyan yanıt gösterilmez |

## Hedefin sayısı nasıl bulunur?

| Durum | Hedef |
|---|---|
| Rakam önceki döneme göre geriledi | Önceki dönemin değerine dönmek |
| Rakam ilerledi | 30 günde %5, 90 günde %10 üstü |
| Uzun süredir gelmeyen sık müşteri | 30 günde %10'u, 90 günde %20'si geri gelir |
| Destek talebine zamanında ilk yanıt | %95 |
| Yanıt bekleyen teklif | 0 |

Bu oranlar örnek kabuldür; atölyenin gerçek hedefi belli olunca aynı dosyada değiştirilir. Net satış, sipariş ve ortalama sepet aynı şeyi ölçtüğü için bir yanıtta yalnızca biri hedef olur.

## Yapay zekâya ne gider?

Yalnızca toplamlar: satış, sipariş, sepet, ürün ve şehir dağılımı, müşteri gruplarının kişi sayısı, kampanya sonuçları, bekleyen işler. Müşteri adı, telefonu ve e-postası gitmez; soruya yazılan telefon ve e-posta maskelenir. `node tools/crm-kontrol.mjs` bunu her çalışmada sınar.

## Sınırlar

- Bir kullanıcı saatte en çok 40 soru sorar. Konuşma kaydedilmez, çıkışta silinir.
- Yapay zekâya ulaşılamazsa aynı kuralın hedefleri hazır adımlarıyla gösterilir ve bu ekranda söylenir.
- Atölyenin maliyeti ve kârı CRM'de olmadığı için asistan kâr hesaplamaz.
- Örnek kayıtlarla çalışırken çıkan yorumlar da örnektir.
