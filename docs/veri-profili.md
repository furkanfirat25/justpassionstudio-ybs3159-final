# Örnek veri profili

Bu kayıtların tamamı üretilmiştir, gerçek kişi ya da satış değildir. Müşteriler "Müşteri 0001" gibi adlandırılır, telefon ve e-posta taşımaz. Teklif kaydında e-posta zorunlu olduğu için oraya hiçbir yere ulaşmayan `@ornek.invalid` adresi yazılır.

- **Üretici:** `database/ornek-veri.mjs`
- **Tohum (seed):** 3159, destek talepleri için ayrı dizi 3169. Destek dizisi, son günlerde açık talep kalacak biçimde seçildi. Aynı tohum ve bitiş günü her zaman aynı veriyi verir.
- **Dönem:** 1 Ocak – 29 Aralık 2026 saat 10.00. Son günlerin kayıtları ileri saatli olabilir; panel bir kaydı saati gelince sayar
- **İmza:** `f9d2bdd3ecf3ea4b`. Üreticinin çıktısından hesaplanır: üretici değişirse imza da değişir. Veritabanında elle yapılan değişikliği göstermez, onu `node tools/veri-denetimi.mjs` arar.

```
node database/ornek-veri.mjs                      # yükler ya da yeniler
node database/ornek-veri.mjs --bitis 2026-12-31   # bitiş gününü değiştirir
```

Yeniden çalıştırınca yalnızca `sentetik = 1` olan kayıtlar yenilenir. Siteden ve CRM'den girilen kayıtlara dokunulmaz.

## Hedef ve gerçekleşen

| Ölçü | Hedef | Gerçekleşen | Açıklama |
|---|---|---|---|
| Müşteri | 800 | 800 | |
| Sipariş | yaklaşık 2.500 | 2.471 | Geçerli olan: 2.322 |
| Teklif talebi | yaklaşık 1.200 | 1.192 | Dersteki rezervasyonun karşılığı |
| İptal | %3–6 | %4,3 | |
| Dükkândan teslim | yaklaşık %50 | %53,1 | Kalanı kargo |
| Tişört ve polo payı | yaklaşık %60 | %54,8 | Satılan adede göre |
| Ortalama sepet, bireysel | yaklaşık 1.300 ₺ | 1.272,55 ₺ | Aşağıdaki gerekçe |

**Ortalama sepet neden 350–450 ₺ değil?** O hedef restoran içindir. Atölyenin en ucuz ürünü 520 ₺ olduğu için tek tişört bile bu aralığı aşar. Bireysel siparişte ürün başına ortalama 860 ₺ ve sipariş başına 1,5 ürün varsayıldı, bu da yaklaşık 1.300 ₺ eder. Topluluk, marka ve kurum siparişleri (sipariş payı %21,0) katılınca genel ortalama 4.210,64 ₺ olur.

**Dönem neden 31 Ekim'de bitmiyor?** Ders örneği ekimde biter. Panel son günleri gösterdiği için dönem sunumun yapılacağı 29 Aralık'a uzatıldı.

## Aylar

| Ay | Geçerli sipariş | Net satış (₺) | Alıcı |
|---|---|---|---|
| Ocak | 65 | 206.080 | 63 |
| Şubat | 62 | 274.900 | 60 |
| Mart | 98 | 374.020 | 94 |
| Nisan | 126 | 414.310 | 121 |
| Mayıs | 230 | 789.200 | 189 |
| Haziran | 190 | 647.430 | 176 |
| Temmuz | 174 | 738.540 | 162 |
| Ağustos | 193 | 683.600 | 177 |
| Eylül | 269 | 1.154.120 | 222 |
| Ekim | 327 | 1.542.950 | 274 |
| Kasım | 292 | 1.504.940 | 256 |
| Aralık (29 gün) | 296 | 1.447.010 | 236 |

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

Aralıklar yoğun aylarda kısalır, sakin aylarda uzar. Sonuçta geçerli siparişi olan 713 kişi vardır. Bir kez alan 309, 2–3 kez alan 167, 4–7 kez alan 173, 8 ve daha çok kez alan 64 kişidir.

## Destek ve görüşmeler

- 180 destek talebi vardır. Dönem sonunda 1 talep yanıt bekler, 2 talep işlemdedir; panel o andan önce bakıldığında, çözüm saati henüz gelmemiş talepleri de açık sayar. Son 14 günde yılbaşı yoğunluğu nedeniyle talep payı yükseltilmiştir.
- Teslim tarihi sorusu ve kargo gecikmesi teslimden önce, ürün şikâyeti teslimden sonra açılır.
- Yanıt ve çözüm yalnızca çalışma saatindedir. Bir şikâyet en geç bir iş günü içinde çözülür. Bu süre ve pazar gününün kapalı olması atölyeden alınan bilgidir.

## Örnek kampanyalar

2026 içinde altı kampanya vardır. Kişiler o günkü izin kaydından seçilir; sipariş uydurulmaz, var olan siparişler atıf kuralıyla kampanyaya yazılır. 28 Aralık 2026 itibarıyla:

| Kampanya | Kanal | İzinli | Ulaşan | İlgilenen | Sipariş veren | Dönüşüm |
|---|---|---|---|---|---|---|
| Sevgililer Günü çift tişörtleri, 2 Şubat | SMS | 18 | 17 | 2 | 0 | %0 |
| Bahar polo yakaları, 6 Nisan | E-posta | 92 | 91 | 25 | 18 | %19,8 |
| Mezuniyet hoodie'leri, 4 Mayıs | WhatsApp | 111 | 106 | 44 | 21 | %19,8 |
| Yaz tişörtleri, 22 Haziran | E-posta | 27 | 26 | 5 | 3 | %11,5 |
| Okula dönüş, 1 Eylül | SMS | 88 | 85 | 26 | 15 | %17,6 |
| Yılbaşı sweatshirtleri, 1 Aralık | WhatsApp | 260 | 246 | 107 | 33 | %13,4 |

- Sevgililer Günü'nün siparişi, Bahar'ın maliyeti yoktur; ikisi "hesaplanamaz" ROI örneğidir.
- Örnek siparişler kampanyadan etkilenerek üretilmedi. Oranlar, bu dönemde zaten alan kişileri de içerir; kampanyanın etkisi olarak okunmaz.
- `node database/ornek-veri.mjs --kampanya` yalnızca bu altı kampanyayı yeniler, başka kayda dokunmaz.

## Örnek tasarımlar

Örnek siparişlerin bir bölümünde sitenin kendi galerisinden kesilmiş yedi tasarım durur (`crm/ornek-tasarimlar/`). Ekranda "Örnek tasarım" yazar; gerçek müşterinin dosyası değildir. Siparişe dönmemiş örnek tekliflerin yaklaşık yarısında da dosya vardır. `node database/ornek-veri.mjs --tasarim` yalnızca bunları yeniler.

## Varsayımlar

- Çalışma saati 09.30–19.00 sayıldı. Pazar günü sipariş onaylanmaz.
- "Toplu" adetle değil müşteri türüyle ayrılır: topluluk, marka ve kurum.
- DTG için 60 ₺, nakış için 150 ₺ fark ve haziran sonuna kadar yaklaşık %8 düşük fiyat **örnektir**.
- Müşteri türü, şehir, kaynak, renk ve beden payları gözleme dayanmaz.
- Destek taleplerinin sorumluları "Örnek Personel 1" ve "Örnek Personel 2"dir. Hesapları kapalıdır, giriş yapamazlar.
- Kampanyaların mesajı, maliyeti, iletilememe ve ilgilenme payı **örnektir**.
