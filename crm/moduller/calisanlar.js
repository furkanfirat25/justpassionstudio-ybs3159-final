// Görev ve Yetki, Çalışanlar bölümü: rollerin tanıtımı, hesap listesi, hesap formu. Kurallar sunucudadır (kurallar/calisan.mjs).
import { el, simge, formAlani, hataBildirimi, bildirimAlani, pencereAc, rozet } from "../ortak.js";
import { onayPenceresi } from "./musteri-formu.js";
import { tamTarih } from "./profil-olaylari.js";

const SIMGE = { yonetici: "panel", musteri_iliskileri: "musteri-masasi", atolye: "baski-sirasi" };
const GOREV = {
  yonetici: "Atölyenin bütününü izler. Satış tutarlarını, hesapları ve yedeği yalnızca o görür.",
  musteri_iliskileri: "Teklife yanıt verir, talebi çözer, siparişi açar. Fiyat vermek için ürünün liste fiyatını görür, satış tutarlarını ve rakamları görmez.",
  atolye: "Tasarımı hazırlar, basar, teslim eder. Yalnızca siparişleri görür; müşterinin telefonunu, e-postasını ve tutarları görmez."
};
// Birbirine benzeyen harf ve rakamlar (0 ile O, 1 ile l) yoktur; şifre çalışana kâğıtla ya da sözle iletilebilir.
const HARF = "abcdefghjkmnpqrstuvwxyz23456789";
const sifreUret = () => Array.from({ length: 3 }, () => Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => HARF[n % HARF.length]).join("")).join("-");

function hesapFormu({ k, rol, veri, kaydet }) {
  const p = el("dialog", { class: "kayit", "aria-labelledby": "calisan-baslik", onclose: () => p.remove() }), ben = k?.no === veri.ben;
  const ad = formAlani({ etiket: "Ad soyad", ad: "ad", autocomplete: "off", maxlength: 80, value: k?.ad });
  const eposta = formAlani({ etiket: "E-posta (girişte bunu yazar)", ad: "eposta", type: "email", autocomplete: "off", spellcheck: "false", maxlength: 120, value: k?.eposta });
  const sifre = formAlani({ etiket: k ? "Yeni şifre (boş bırakırsan değişmez)" : `Şifre (en az ${veri.enAzSifre} karakter)`, ad: "sifre", type: "text", autocomplete: "off", spellcheck: "false", maxlength: 200 });
  const uret = el("button", { class: "dugme dugme--yazi", type: "button", onclick: () => { sifre.girdi.value = sifreUret(); sifre.hataYaz(""); sifre.girdi.focus(); sifre.girdi.select(); } }, "Şifre üret");
  const rolHata = el("p", { class: "alan__hata", id: "calisan-rol-hata", hidden: true }), tanitim = el("div", { class: "kayit__rol" });
  const roller = el("fieldset", { class: "secenekler secenekler--rol", "aria-describedby": "calisan-rol-hata" }, el("legend", {}, "Rol"),
    el("div", {}, veri.roller.map((r) => el("label", {}, el("input", { type: "radio", name: "rol", value: r.id, checked: r.id === (k?.rol ?? rol), disabled: ben && r.id !== k.rol, onchange: () => tanit(r.id) }), el("span", {}, simge(SIMGE[r.id]), r.ad)))),
    ben ? el("p", { class: "secenekler__not" }, "Kendi rolünü değiştiremezsin.") : null, rolHata);
  const alan = { ad, eposta, rol: { girdi: roller.querySelector("input:checked"), hataYaz: (m) => { rolHata.textContent = m; rolHata.hidden = !m; } }, sifre };
  function tanit(id) {
    const r = veri.roller.find((x) => x.id === id);
    tanitim.replaceChildren(el("strong", {}, r.ad), el("p", {}, GOREV[id]), el("p", {}, `Girişte açılan ekran: ${r.ilk}`), el("ul", {}, r.ekranlar.map((e) => el("li", {}, simge("tik"), e))));
  }
  const uyari = el("div", { class: "kayit__uyari" }), gonder = el("button", { class: "dugme dugme--dolu" }, k ? "Değişiklikleri kaydet" : "Hesabı aç");
  const form = el("form", { class: "kayit__form", novalidate: true, autocomplete: "off" }, uyari, ad.kok, eposta.kok, roller, el("div", { class: "kayit__sifre" }, sifre.kok, uret),
    el("p", { class: "kayit__ipucu" }, k ? (ben ? "Şifreni yenilersen yeniden giriş yaparsın." : "Şifre ya da rol değişince açık oturumu kapanır, yeniden giriş yapar.") : "Şifreyi şimdi not al. Kaydettikten sonra kimse göremez, yalnızca yenilenir."),
    el("div", { class: "kayit__alt" }, el("button", { class: "dugme dugme--cizgi", type: "button", onclick: () => p.close() }, "Vazgeç"), gonder));
  form.addEventListener("submit", async (o) => {
    o.preventDefault();
    if (gonder.getAttribute("aria-disabled")) return;
    gonder.setAttribute("aria-disabled", "true");
    uyari.replaceChildren();
    try { const g = Object.fromEntries(new FormData(form)); await kaydet({ ...g, ...(k ? { no: k.no } : {}) }); p.close(); } catch (e) {
      for (const [id, a] of Object.entries(alan)) a.hataYaz(e.alanlar?.[id] ?? "");
      const ilk = Object.keys(alan).find((id) => e.alanlar?.[id]);
      if (ilk) alan[ilk].girdi.focus(); else uyari.replaceChildren(hataBildirimi(e.message));
    }
    gonder.removeAttribute("aria-disabled");
  });
  p.append(el("div", { class: "kayit__yan" }, el("h2", { id: "calisan-baslik" }, k ? "Hesabı düzenle" : "Yeni çalışan"), tanitim), form);
  tanit(k?.rol ?? rol);
  document.body.append(p);
  p.showModal();
  ad.girdi.focus();
}

// Şifre bir daha görülemeyeceği için özet kendiliğinden kapanmaz.
function hesapOzeti({ ad, eposta, sifre }) {
  const adres = `${location.origin}/crm/`, sonuc = el("p", { role: "status" });
  const satirlar = [["Adres", adres], ["E-posta", eposta.trim().toLowerCase()], ["Şifre", sifre]];
  const kopyala = async () => { try { await navigator.clipboard.writeText(satirlar.map(([a, d]) => `${a}: ${d}`).join("\n")); sonuc.textContent = "Kopyalandı. Yalnızca bu kişiye gönder."; } catch { sonuc.textContent = "Kopyalanamadı. Bilgileri elle seçip kopyala."; } };
  pencereAc({ baslik: `${ad.trim()} için hesap açıldı`, icerik: el("div", { class: "hesap-ozeti" },
    el("p", {}, "Bu üç bilgiyi kendisine ilet. Pencere kapanınca şifre bir daha görünmez."),
    el("dl", {}, satirlar.map(([a, d]) => el("div", {}, el("dt", {}, a), el("dd", {}, d)))),
    el("button", { class: "dugme dugme--dolu", type: "button", onclick: kopyala }, "Bilgileri kopyala"), sonuc) });
}

export async function calisanlarCiz({ api, gecis }) {
  let veri = await api("calisanlar");
  const { kok: bildirim, goster } = bildirimAlani(), roller = el("ul", { class: "roller" }), liste = el("ul", { class: "ekip" });
  const rolAdi = (id) => veri.roller.find((r) => r.id === id).ad;
  const yenile = async () => { veri = await api("calisanlar"); ciz(); };
  const formAc = (k, rol = "musteri_iliskileri") => hesapFormu({ k, rol, veri, kaydet: async (g) => {
    await api("calisan-kaydet", g);
    if (k?.no === veri.ben && g.sifre) { location.reload(); return; } // kendi şifresi değişti, oturumu kapandı
    await yenile();
    if (k) goster(`${g.ad} güncellendi.`); else hesapOzeti(g);
  } });
  const durum = async (k, aktif) => { await api("calisan-durum", { no: k.no, aktif }); await yenile(); goster(aktif ? `${k.ad} yeniden girebilir.` : `${k.ad} artık giriş yapamaz.`); };
  const kapat = (k) => onayPenceresi({ baslik: `${k.ad} hesabı kapatılsın mı?`, metin: "Açık oturumu hemen kapanır ve giriş yapamaz. Yaptığı işlerde adı kalır, hesabı istediğin zaman yeniden açarsın.", dugme: "Hesabı kapat", is: () => durum(k, false) });

  function ciz() {
    roller.replaceChildren(...veri.roller.map((r) => {
      const kisiler = veri.kayitlar.filter((k) => k.aktif && k.rol === r.id);
      return el("li", { class: "kart" },
        el("span", { class: "kart__ust" }, el("span", { class: "kart__simge" }, simge(SIMGE[r.id])), rozet(kisiler.length ? `${kisiler.length} kişi` : "Kimse yok", !kisiler.length)),
        el("h3", {}, r.ad), el("p", {}, GOREV[r.id]),
        el("p", { class: "roller__ilk" }, "Girişte açılan ekran: ", el("a", { href: `#/${r.ilkId}` }, r.ilk)),
        el("button", { class: "dugme dugme--cizgi", type: "button", onclick: () => formAc(null, r.id) }, simge("arti"), "Bu rolde hesap aç"));
    }));
    liste.replaceChildren(...veri.kayitlar.map((k) => el("li", { class: k.aktif ? null : "ekip--kapali" },
      el("span", { class: "kart__simge" }, simge(SIMGE[k.rol])),
      el("div", { class: "ekip__kim" }, el("b", {}, k.ad, k.no === veri.ben ? " (sen)" : ""), el("span", {}, k.eposta), el("small", {}, `${tamTarih(k.olusturma)} tarihinde açıldı`)),
      rozet(k.aktif ? rolAdi(k.rol) : `${rolAdi(k.rol)}, kapalı`),
      el("div", { class: "ekip__dugmeler" },
        el("button", { class: "dugme dugme--cizgi", type: "button", "aria-label": `${k.ad}, düzenle`, onclick: () => formAc(k) }, "Düzenle"),
        k.no === veri.ben ? null : el("button", { class: "dugme dugme--cizgi", type: "button", "aria-label": k.aktif ? `${k.ad}, hesabı kapat` : `${k.ad}, hesabı yeniden aç`, onclick: () => (k.aktif ? kapat(k) : durum(k, true).catch((e) => goster(e.message))) }, k.aktif ? "Hesabı kapat" : "Yeniden aç")))));
  }
  ciz();
  return [
    gecis,
    el("p", { class: "soru" }, "Kim çalışıyor, hangi ekranla başlıyor?"),
    el("section", { class: "calisanlar", "aria-labelledby": "roller-baslik" }, el("h2", { id: "roller-baslik" }, "Üç rol, üç ekran"), roller),
    el("section", { class: "calisanlar", "aria-labelledby": "ekip-baslik" }, el("h2", { id: "ekip-baslik" }, "Hesaplar"), liste),
    bildirim
  ];
}
