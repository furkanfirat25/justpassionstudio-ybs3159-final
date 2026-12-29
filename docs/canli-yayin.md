# Canlı yayın (Railway)

Site ve CRM aynı sunucuda çalışır, aynı veritabanına yazar. Netlify ve Vercel'de kalıcı disk olmadığı için bu proje oraya olduğu gibi konmaz; Railway'de sunucu ve diski birlikte durur.

## İlk kurulum

1. [Resend](https://resend.com) hesabını, bildirimlerin düşeceği e-posta adresiyle aç. API Keys ekranından anahtar oluştur. Ücretsizdir.
2. [Railway](https://railway.com)'e GitHub ile gir. New Project, ardından GitHub Repository ile bu depoyu seç. İlk yayın hata verir, çünkü disk henüz yoktur.
3. Proje alanına sağ tıkla, Volume ekle ve servise bağla. Mount path: `/veri`
4. Servisin Variables ekranına şunları yaz:

| Değişken | Değer |
|---|---|
| `YONETICI_AD` | Panelde görünecek ad |
| `YONETICI_EPOSTA` | CRM'e girerken yazılacak e-posta |
| `YONETICI_SIFRE` | En az 10 karakter, başka yerde kullanılmayan bir şifre |
| `RESEND_API_KEY` | 1. adımdaki anahtar |
| `BILDIRIM_EPOSTA` | Resend hesabının adresi |
| `GEMINI_API_KEY` | Google AI Studio anahtarı |
| `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` | Just AI'ın görsel üretimi için |
| `ORNEK_VERI` | `evet` yazılırsa boş CRM örnek müşterilerle açılır. Gerçek kullanımda ekleme |

5. Deploy'a bas. Settings, Networking altında Generate Domain ile adresi al.
6. `adres/crm/` ile giriş yap, sonra `YONETICI_SIFRE` değişkenini sil. İletişim formundan bir deneme mesajı gönder: CRM'de Destek ekranında ve e-postada görünmeli.

7. Çalışanların hesabını CRM'de Görev ve Yetki ekranından aç.

## Sonradan değişiklik

`main` dalına gönderilen her commit kendiliğinden yayınlanır. Müşteri kayıtları `/veri` diskinde durduğu için silinmez. Hatalı bir yayın, Deployments ekranından öncekine döndürülür.

## Bilinmesi gerekenler

- Disk bağlı değilse sunucu bilerek açılmaz; açılsaydı kayıtlar bir sonraki yayında silinirdi.
- Gmail'in uygulama şifresi canlıda çalışmaz, çünkü Railway ücretsiz ve Hobby planlarında SMTP'yi kapatır. Bu yüzden bildirim Resend ile gider. Bilgisayardaki sürüm Gmail'i kullanmayı sürdürür.
- Ücretsiz planda servis boşta uyur ve ilk ziyarette geç açılır; aylık kullanım hakkı bitince ay sonuna kadar durur.
- Canlıdaki kayıtlar bilgisayardakinden ayrıdır. Düzenli yedek CRM'deki Yedek ekranından alınır.
- Örnek verili bir kurulumdan gerçek kullanıma geçerken yeni ve boş bir disk bağlanır.
