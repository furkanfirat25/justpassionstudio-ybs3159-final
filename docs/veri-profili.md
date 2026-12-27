# Örnek veri profili

Bu kayıtların tamamı üretilmiştir, gerçek kişi ya da satış değildir. Müşteriler "Müşteri 0001" gibi adlandırılır, telefon ve e-posta taşımaz. Teklif kaydında e-posta zorunlu olduğu için oraya hiçbir yere ulaşmayan `@ornek.invalid` adresi yazılır.

- **Üretici:** `database/ornek-veri.mjs`
- **Tohum (seed):** 3159. Aynı tohum ve bitiş günü her zaman aynı veriyi verir.
- **Dönem:** 1 Ocak – 27 Aralık 2026
- **İmza:** `b64e6960b71760a4`. Üreticinin çıktısından hesaplanır: üretici değişirse imza da değişir. Veritabanında elle yapılan değişikliği göstermez, onu `node tools/veri-denetimi.mjs` arar.

```
node database/ornek-veri.mjs                      # yükler ya da yeniler
node database/ornek-veri.mjs --bitis 2026-12-28   # bitiş gününü değiştirir
```

Yeniden çalıştırınca yalnızca `sentetik = 1` olan kayıtlar yenilenir. Siteden ve CRM'den girilen kayıtlara dokunulmaz.

## Hedef ve gerçekleşen

| Ölçü | Hedef | Gerçekleşen | Açıklama |
|---|---|---|---|
| Müşteri | 800 | 800 | |
| Sipariş | yaklaşık 2.500 | 2.527 | Geçerli olan: 2.383 |
| Teklif talebi | yaklaşık 1.200 | 1.172 | Dersteki rezervasyonun karşılığı |
| İptal | %3–6 | %4,2 | |
| Dükkândan teslim | yaklaşık %50 | %54,8 | Kalanı kargo |
| Tişört ve polo payı | yaklaşık %60 | %58,2 | Satılan adede göre |
| Ortalama sepet, bireysel | yaklaşık 1.300 ₺ | 1.279,64 ₺ | Aşağıdaki gerekçe |

**Ortalama sepet neden 350–450 ₺ değil?** O hedef restoran içindir. Atölyenin en ucuz ürünü 520 ₺ olduğu için tek tişört bile bu aralığı aşar. Bireysel siparişte ürün başına ortalama 860 ₺ ve sipariş başına 1,5 ürün varsayıldı, bu da yaklaşık 1.300 ₺ eder. Topluluk, marka ve kurum siparişleri (sipariş payı %20,4) katılınca genel ortalama 4.050,93 ₺ olur.

**Dönem neden 31 Ekim'de bitmiyor?** Ders örneği ekimde biter. Panel son günleri gösterdiği için dönem 27 Aralık'a uzatıldı.

## Aylar

| Ay | Geçerli sipariş | Net satış (₺) | Alıcı |
|---|---|---|---|
| Ocak | 71 | 270.900 | 68 |
| Şubat | 52 | 161.910 | 50 |
| Mart | 95 | 402.660 | 89 |
| Nisan | 121 | 451.410 | 110 |
| Mayıs | 239 | 947.870 | 194 |
| Haziran | 210 | 687.640 | 197 |
| Temmuz | 178 | 620.700 | 163 |
| Ağustos | 206 | 767.460 | 189 |
| Eylül | 282 | 1.086.550 | 232 |
| Ekim | 346 | 1.673.670 | 279 |
| Kasım | 291 | 1.428.370 | 250 |
| Aralık (27 gün) | 292 | 1.154.230 | 234 |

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

Aralıklar yoğun aylarda kısalır, sakin aylarda uzar. Sonuçta geçerli siparişi olan 715 kişi vardır. Bir kez alan 277, 2–3 kez alan 191, 4–7 kez alan 189, 8 ve daha çok kez alan 58 kişidir.

## Destek ve görüşmeler

- 206 destek talebi vardır. Yanıt bekleyen 3, işlemde olan 1 taleptir. Son 14 günde yılbaşı yoğunluğu nedeniyle talep payı yükseltilmiştir.
- Teslim tarihi sorusu ve kargo gecikmesi teslimden önce, ürün şikâyeti teslimden sonra açılır.
- Yanıt ve çözüm yalnızca çalışma saatindedir. Bir şikâyet en geç bir iş günü içinde çözülür. Bu süre ve pazar gününün kapalı olması atölyeden alınan bilgidir.

## Varsayımlar

- Çalışma saati 09.30–19.00 sayıldı. Pazar günü sipariş onaylanmaz.
- "Toplu" adetle değil müşteri türüyle ayrılır: topluluk, marka ve kurum.
- DTG için 60 ₺, nakış için 150 ₺ fark ve haziran sonuna kadar yaklaşık %8 düşük fiyat **örnektir**.
- Müşteri türü, şehir, kaynak, renk ve beden payları gözleme dayanmaz.
- Destek taleplerinin sorumluları "Örnek Personel 1" ve "Örnek Personel 2"dir. Hesapları kapalıdır, giriş yapamazlar.
- Kampanyalar bu adımda üretilmez. İzinler kampanya adımı için hazırdır.
