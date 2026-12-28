# Mimari: site, sunucu, veritabanı ve CRM

Site ile CRM aynı sunucudan yayınlanır ve aynı veritabanını kullanır. Bu yüzden sitede gönderilen teklif ya da mesaj, CRM sayfası yenilenince görünür. Arada kopyalama ya da eşitleme adımı yoktur.

```mermaid
flowchart LR
  M["Müşteri<br>site: website/"] -->|"POST /api/teklif<br>POST /api/iletisim"| S
  C["Atölye çalışanı<br>panel: crm/"] -->|"GET ve POST /api/crm/…<br>oturum çereziyle"| S
  S["Sunucu<br>sunucu/just-ai.mjs, port 5518"] --> F["Form kayıtları<br>teklif.mjs, iletisim.mjs"]
  S --> K["CRM kapısı<br>sunucu/crm/crm.mjs"]
  F -->|yazar| V[("SQLite<br>database/justpassion.db")]
  K -->|okur| V
```

## Parçalar

| Parça | Görevi |
|---|---|
| `website/` | Müşterinin gördüğü yedi sayfa |
| `crm/` | Panelin sayfası. `crm.js` girişi, menüyü ve adresi yönetir. `ortak.js` tablo, form, rozet gibi ortak parçaları tutar. `moduller/` içinde her ekranın bir dosyası vardır |
| `sunucu/just-ai.mjs` | Tek sunucu. Siteyi yayınlar, istekleri ilgili dosyaya iletir |
| `sunucu/crm/crm.mjs` | CRM'in kapısı. Önce oturuma, sonra yetkiye bakar, en son veriyi verir |
| `sunucu/crm/kurallar/` | Kurallar: hangi rol neyi açar (`yetki.mjs`), şifre ve oturum (`giris.mjs`), rakamlar (`kpi.mjs`), müşteri formu (`musteri.mjs`) |
| `sunucu/crm/veri/` | Veritabanı sorguları |
| `database/schema.sql` | Tabloların tanımı. Sunucu her açılışta çalıştırır, var olan tabloya dokunmaz |

## Bir teklifin yolu

1. Müşteri `teklif.html` sayfasında formu gönderir.
2. Sunucu bilgileri denetler, `teklifler` ve `teklif_bedenleri` tablolarına yazar, müşteriye T-1001 gibi bir numara verir.
3. Çalışan CRM'de Teklifler ekranını açar. Tarayıcı `/api/crm/teklifler` adresini ister.
4. Sunucu oturumu ve rolü denetler, en yeni kaydı en üstte gönderir.

Mesaj da aynı yolu `iletisim.html`, `mesajlar` tablosu ve M-1001 numarasıyla izler.

## Bir müşteri kaydının yolu

1. Çalışan formu doldurur. Tarayıcı `POST /api/crm/musteri-kaydet` adresine gönderir; arşiv için adres `musteri-arsiv`dir.
2. Sunucu isteğin panelden geldiğine, oturuma ve role bakar, sonra bilgileri denetler. Hatalı alan varsa 422 döner ve uyarı o alanın altında görünür.
3. Düzenlemede form, açıldığı andaki sürümü de gönderir. Kayıt o arada değiştiyse 409 döner, yeni bilginin üstüne eskisi yazılmaz.
4. Kayıt numarası veritabanından gelir ve hiçbir istekle değişmez. Müşteri silinmez, arşivlenir; siparişi, teklifi ve satış rakamı yerinde kalır.
5. "Site" kaynağı elle verilemez ve değişmez, çünkü gizlilik metnindeki bir yıllık silme bu kaynağa bakar.

CSV tarayıcıda, ekrandaki süzülmüş listeden üretilir. Telefon ve e-posta liste yanıtında hiç bulunmaz, harcama yalnızca Yönetici'ye gelir.

## Bir müşteri profilinin yolu

1. Adres `#/musteriler/5617` olur. Tarayıcı `GET /api/crm/profil?no=5617` ister.
2. Sunucu önce oturuma (401), sonra Müşteriler ekranının yetkisine (403), en son numaraya bakar. Numara yoksa ya da bozuksa 404 döner.
3. `sunucu/crm/veri/profil.mjs` siparişi, teklifi, görüşmeyi, mesajı, destek talebini, kampanyayı ve izni ayrı ayrı okur. Her sorgu aynı müşteri numarasıyla süzülür, başkasının kaydı yanıta girmez.
4. Tutar alanları yalnızca Yönetici'nin yanıtında bulunur. Baskı Personeli bu adresi açamaz.
5. Tarayıcı kayıtları tek listede birleştirir; yaşam çizgisi ve Olaylar aynı listeyi çizer.

## Giriş ve yetki

- **Şifre:** Kendisi saklanmaz. scrypt adlı yavaş bir özet işleminden geçer. Her kişiye ayrı tuz (rastgele ek) kullanılır, aynı şifre iki kişide farklı görünür.
- **Oturum:** Tarayıcıya rastgele bir anahtar çerez olarak verilir. Sayfadaki kod bu çerezi okuyamaz (HttpOnly), başka site onu gönderemez (SameSite=Strict). Veritabanında anahtarın yalnızca özeti durur. Oturum girişten 12 saat sonra biter, Çıkış düğmesi onu sunucudan da siler.
- **Yanlış deneme:** Beş yanlış şifreden sonra o e-posta 15 dakika bekler. Sayaç bellekte durur, sunucu yeniden başlarsa sıfırlanır.
- **Yanıtlar:** Oturum yoksa 401 (giriş gerekli), rolün yetkisi yoksa 403 (yetki yok) döner.

| Koddaki rol | Ekrandaki adı | İlk ekran | Açabildiği ekranlar |
|---|---|---|---|
| `yonetici` | Yönetici | Yönetici Paneli | Sekiz ekranın hepsi |
| `musteri_iliskileri` | Müşteri İlişkileri | Yönetici Paneli | Görev ve Yetki dışındakiler |
| `atolye` | Baskı Personeli | Siparişler | Siparişler ve Teklifler |

Bu tablonun kaynağı `sunucu/crm/kurallar/yetki.mjs` dosyasıdır. Menü, sunucu denetimi ve Görev ve Yetki ekranı aynı listeyi okur.

Müşterinin e-postası ve telefonu `atolye` rolüne gönderilmez. Listeler bu iki bilgiyi hiçbir role göndermez; yalnızca tek müşteri kartı açılınca Yönetici ve Müşteri İlişkileri rollerine gelir.

## Kararlar

| Karar | Nedeni |
|---|---|
| Ayrı bir CRM sunucusu yok | Tek veritabanı, tek komut. Kayıt iki yerde tutulmaz |
| React yok, saf JavaScript var | Site ve sunucu zaten böyle; paket ve derleme adımı gerekmez |
| Adresin `#/teklifler` bölümü ekranı tutar | Yenileme ve geri tuşu çalışır, sunucuya ek kural gerekmez |
| CRM `JustAI.exe` içinde yok | O dosya müşteride çalışır. CRM kodu yalnızca `.exe` dışında yüklenir, içeride bu adresler 404 döner |

## Bilinen sınırlar

- Sunucu varsayılan olarak yalnızca kendi bilgisayarından açılır. Telefondan girmek için `HOST=0.0.0.0` ile ağa açmak gerekir. Bağlantı o zaman şifresizdir, bu yüzden yalnızca güvenilen ağda denenmelidir.
- Listeler en yeni 500 kaydı gösterir, toplam sayı ayrıca yazar.
- Siteden gelen kayıtlar en fazla 1 yıl saklanır (`sunucu/iletisim.mjs`). Süresi dolan kayıt CRM'den de kaybolur.
