// kullanicilar ve oturumlar tablolarının sorguları.
import { vt } from "../../iletisim.mjs";

const bul = vt.prepare("SELECT id, ad, eposta, rol, sifre_ozeti FROM kullanicilar WHERE eposta = ? AND aktif = 1");
const kayitli = vt.prepare("SELECT id FROM kullanicilar WHERE eposta = ?");
const ekle = vt.prepare("INSERT INTO kullanicilar (ad, eposta, rol, sifre_ozeti, olusturma) VALUES (?, ?, ?, ?, ?)");
const sifreYaz = vt.prepare("UPDATE kullanicilar SET sifre_ozeti = ? WHERE id = ?");
const say = vt.prepare("SELECT count(*) AS sayi FROM kullanicilar");

const oturumEkle = vt.prepare("INSERT INTO oturumlar (anahtar_ozeti, kullanici_id, olusturma, bitis) VALUES (?, ?, ?, ?)");
const oturumOku = vt.prepare(`SELECT k.id, k.ad, k.rol FROM oturumlar o JOIN kullanicilar k ON k.id = o.kullanici_id
  WHERE o.anahtar_ozeti = ? AND o.bitis > ? AND k.aktif = 1`);
const oturumKapat = vt.prepare("DELETE FROM oturumlar WHERE anahtar_ozeti = ?");
const kisininOturumlari = vt.prepare("DELETE FROM oturumlar WHERE kullanici_id = ?");
const suresiBiten = vt.prepare("DELETE FROM oturumlar WHERE bitis <= ?");

const an = (ms = Date.now()) => new Date(ms).toISOString();

export const kullaniciBul = (eposta) => bul.get(eposta);
export const kullaniciNo = (eposta) => kayitli.get(eposta)?.id;
export const kullaniciSayisi = () => say.get().sayi;
export const kullaniciEkle = ({ ad, eposta, rol, sifreOzeti }) => Number(ekle.run(ad, eposta, rol, sifreOzeti, an()).lastInsertRowid);

// Şifre değişince o kişinin açık oturumları da kapanır.
export function sifreDegistir(id, sifreOzeti) {
  sifreYaz.run(sifreOzeti, id);
  kisininOturumlari.run(id);
}

export function oturumAc(anahtarOzeti, kullaniciId, saniye) {
  suresiBiten.run(an());
  oturumEkle.run(anahtarOzeti, kullaniciId, an(), an(Date.now() + saniye * 1000));
}
export const oturumBul = (anahtarOzeti) => oturumOku.get(anahtarOzeti, an());
export const oturumSil = (anahtarOzeti) => oturumKapat.run(anahtarOzeti);
