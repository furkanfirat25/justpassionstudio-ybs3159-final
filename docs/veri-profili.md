# Örnek veri profili

Bu kayıtların tamamı üretilmiştir, gerçek kişi ya da satış değildir. Müşteriler "Müşteri 0001" gibi adlandırılır, telefon ve e-posta taşımaz. Teklif kaydında e-posta zorunlu olduğu için oraya hiçbir yere ulaşmayan `@ornek.invalid` adresi yazılır.

- **Üretici:** `database/ornek-veri.mjs`
- **Tohum (seed):** 3159. Aynı tohum ve bitiş günü her zaman aynı veriyi verir.
- **Dönem:** 1 Ocak – 27 Aralık 2026
- **İmza:** `3af86873755cf44a`. Bu değer değişirse veri de değişmiştir.

```
node database/ornek-veri.mjs                      # yükler ya da yeniler
node database/ornek-veri.mjs --bitis 2026-12-28   # bitiş gününü değiştirir
```

Yeniden çalıştırınca yalnızca `sentetik = 1` olan kayıtlar yenilenir. Siteden ve CRM'den girilen kayıtlara dokunulmaz.

## Hedef ve gerçekleşen

| Ölçü | Hedef | Gerçekleşen | Açıklama |
|---|---|---|---|
| Müşteri | 800 | 800 | |
| Sipariş | yaklaşık 2.500 | 2.542 | 2.386'sı geçerli |
| Teklif talebi | yaklaşık 1.200 | 1.194 | Dersteki rezervasyonun karşılığı |
| İptal | %3–6 | %4,4 | |
| Dükkândan teslim | yaklaşık %50 | %53,2 | Kalanı kargo |
| Tişört ve polo payı | yaklaşık %60 | %57,9 | Satılan adede göre |
| Ortalama sepet, bireysel | yaklaşık 1.300 ₺ | 1.315,62 ₺ | Aşağıdaki gerekçe |

**Ortalama sepet neden 350–450 ₺ değil?** O hedef restoran içindir. Atölyenin en ucuz ürünü 520 ₺ olduğu için tek tişört bile bu aralığı aşar. Bireysel siparişte ürün başına ortalama 860 ₺ ve sipariş başına 1,5 ürün varsayıldı, bu da yaklaşık 1.300 ₺ eder. Toplu siparişler (siparişlerin %19,8'i) katılınca genel ortalama 4.146,60 ₺ olur.

**Dönem neden 31 Ekim'de bitmiyor?** Ders örneği ekimde biter. Panel son günleri gösterdiği için dönem 27 Aralık'a uzatıldı.

## Aylar

| Ay | Geçerli sipariş | Net satış (₺) | Alıcı |
|---|---|---|---|
| Ocak | 69 | 370.920 | 68 |
| Şubat | 67 | 259.530 | 67 |
| Mart | 115 | 438.390 | 105 |
| Nisan | 137 | 418.270 | 128 |
| Mayıs | 240 | 752.860 | 195 |
| Haziran | 218 | 792.660 | 200 |
| Temmuz | 176 | 675.180 | 161 |
| Ağustos | 187 | 699.380 | 173 |
| Eylül | 302 | 1.282.530 | 240 |
| Ekim | 311 | 1.289.790 | 257 |
| Kasım | 291 | 1.504.870 | 248 |
| Aralık (27 gün) | 273 | 1.409.400 | 221 |

Yıl boyunca artış vardır. Mayıs mezuniyet, eylül okul açılışı ile yükselir, yaz sakindir. Aralık eksik aydır. Sweatshirt ve hoodie payı kışın artar.

## Müşteri davranışı

| Davranış | Nasıl üretildi? |
|---|---|
| Tek seferlik | Bir kez alır |
| Ara sıra | 2–4 siparişe kadar, 5–14 hafta arayla |
| Düzenli | 4–7 hafta arayla alır |
| Sadık | 2–4 hafta arayla alır |
| Pasifleşen | 4–7 sipariş sık alır, sonra kesilir |
| Hiç almamış | 60 kişi yalnızca teklif istemiştir |

Aralıklar yoğun aylarda kısalır, sakin aylarda uzar. Sonuçta geçerli siparişi olan 728 kişinin 304'ü bir kez, 186'sı 2–3 kez, 172'si 4–7 kez, 66'sı 8 ve daha çok kez almıştır.

## Varsayımlar

- DTG için 60 ₺, nakış için 150 ₺ fark ve haziran sonuna kadar yaklaşık %8 düşük fiyat **örnektir**.
- Müşteri türü, şehir, kaynak, renk ve beden payları gözleme dayanmaz.
- Destek taleplerinin sorumluları "Örnek Personel 1" ve "Örnek Personel 2"dir. Hesapları kapalıdır, giriş yapamazlar.
- Kampanyalar bu adımda üretilmez. İzinler kampanya adımı için hazırdır.
