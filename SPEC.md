# `feza-meyve-kesme` — Ortak Modül Sözleşmesi (SPEC.md)

5 yaşındaki Feza için tek oyun modlu, okuma gerektirmeyen, iPad (yatay & dikey) + PC uyumlu büyülü meyve kesme oyunu.
Klasik `<script>` yükleme sırası (ES module YOK, harici kütüphane YOK, `file://` ile doğrudan çalışır):
`meyveler.js` → `sahne.js` → `efekt.js` → `ses.js` → `fizik.js` → `oyun.js`

---

## 1. `window.MEYVELER` (`meyveler.js`)
- `TIPLER`: Nesne haritası ve `LISTE` (normal 10 meyve id listesi) + `OZEL_LISTE` (`['gokkusagi','buz','dev_karpuz','kopuk']`).
  - Normal 10 meyve: `'karpuz'`, `'cilek'`, `'portakal'`, `'muz'`, `'elma'`, `'ananas'`, `'kivi'`, `'uzum'`, `'seftali'`, `'mersin'`
  - 4 özel öğe: `'gokkusagi'`, `'buz'`, `'dev_karpuz'`, `'kopuk'`
  - Her kayıt: `{ id, ad, yariCap, disRenk, icRenk, cekirdekRenk, suRenk, puan, ozelMi }`
- `kur()`: Parlak offscreen canvas önbelleklerini oluşturur (güvenle birden çok kez çağrılabilir).
- `bilgi(tip)`: `TIPLER[tip] || TIPLER.karpuz` döner.
- `cizButun(ctx, m, zaman)`: `m = { tip, x, y, r, aci, olcek, vurusSayisi, hedefVurus, sarsinti }` bütün meyve/özel öğe çizer (parlak 3B gölge, yaprak/sap, özel öğelerde ışıltı/hale).
- `cizYarim(ctx, parca, zaman)`: `parca = { tip, x, y, r, aci, kesikAci, taraf (-1|1), alfa }` meyveyi `kesikAci` açısıyla ikiye bölünmüş ve iç dokusu (çekirdek, dilim, kivi halkası) detaylı görünür biçimde çizer.

## 2. `window.SAHNE` (`sahne.js`)
- `kur()`
- `guncelle(dt, modDurumu)`: `modDurumu = { yagmurOran (0..1), buzOran (0..1), devAktif (bool), bardakDoluluk (0..1), bardakSeviye (int), bardakRenkler (string[]), komboCosku (0..1), kalanOran (0..1) }`
- `cizArkaPlan(ctx, vw, vh, zaman)`: Güneşli büyülü meyve bahçesi + ahşap meyve barı zemini, süzülen çiçek yaprakları, ışık hüzmeleri, Gökkuşağı Yağmurunda gökkuşağı aurorası, Buz modunda kristal kar çerçevesi, Dev Karpuzda altın spot ışığı.
- `cizOnPlan(ctx, vw, vh, zaman)`: Sol/sol-alt köşede renkli katmanlarla dolan **Kristal Kokteyl Bardağı** (dolunca şemsiyeli pipet & ışıltı!) ve yanında taze meyve sepeti + neşeli dönen rüzgârgülü.
- `bardakHedefAl(vw, vh)`: `{ x, y }` (uçan meyve damlalarının bardağa uçacağı koordinat).
- `bardakMeyveEkle(suRenk)`: `{ tamamlandi: boolean, seviye: number, doluluk: number }` (her 12 meyvede 1 bardak dolar, seviye artar, 1.5 sn kutlama animasyonu başlar).
- `yagmurUcusTetikle()`, `bardakSevinTetikle()`, `sifirla()`.

## 3. `window.EFEKT` (`efekt.js`)
- `IZ_TIPLERI`: `['gokkusagi']` (tek sabit parlak kesme izi; seçici arayüz yok)
- `izSec(id)`, `izAl()`
- `izNoktaEkle(pointerId, x, y)`, `izTemizle(pointerId)`
- `kesimPatlat(x, y, kesikAci, suRenk, ozelTip)`: Arka planda 7 sn solan meyve suyu lekesi + 18 yönlü damlacık + yıldız kıvılcımı.
- `komboPatlat(x, y, adet)`: Sadece ikon + büyük renkli sayı (`×3`, `×5`, yazı yok!).
- `baloncukPatlat(x, y)`, `konfetiPatlat(vw, vh, yogunluk)`, `ucanDamlaEkle(x, y, hedefX, hedefY, renk)`
- `guncelle(dt)`, `cizArkaLekeler(ctx)`, `cizUstEfektler(ctx, vw, vh, zaman)`, `sifirla()`.

## 4. `window.SES` (`ses.js` + `gen_voice.py` + `sesler/*.mp3`)
- `?sessiz` veya `?sessiz=1` varken `AudioContext` ve `<audio>` KESİNLİKLE açılmaz.
- `sessiz` (boolean), `SESLER_LISTESI` (uzantısız MP3 adları dizisi).
- `cal(ad, guc)`: `'kes'`, `'kilic'`, `'kombo'`, `'buz'`, `'gokkusagi'`, `'devVurus'`, `'devPatla'`, `'kopuk'`, `'bardakDoldu'`, `'zafer'`.
- `muzikBaslat()`, `muzikDurdur()`, `muzikTempo(carpan)`.
- `konus(kategori)`: `basla`, `kombo`, `gokkusagi`, `buz`, `dev_karpuz`, `bardak`, `kopuk`, `bitis` (`tr-TR-EmelNeural` MP3'leri, "Aa"/"Oo" kısaltmaları yasak).
- `sesAyar(acik)`, `durdur()`.

## 5. `window.FIZIK` (`fizik.js`)
- 3 parmağa kadar çoklu dokunmatik + fare izleme, cömert çocuk dostu kesim yarıçapı (`r * 1.24`), 0.18 sn kombo penceresi, 90 sn tek modlu artan dalga yönetmeni (normal arklar, ikiz fıskiyeler, Gökkuşağı Yağmuru, Buz Yavaşlatma, 7 vuruşlu Dev Altın Karpuz, Şakacı Köpük Balonları) ve `?oto=1` otomatik kesici bot.
- `kur(callbacks)` — callbacks: `{ onKesim(bilgi), onKombo(x, y, adet), onOzel(tip, bilgi), onDevVurus(m), onBaloncuk(x, y) }`
- `baslat(ayarlar)` (`{ sure, oto }`), `guncelle(dt, vw, vh)`, `ciz(ctx, vw, vh, zaman)`, `pointerBasla(id, x, y)`, `pointerHareket(id, x, y)`, `pointerBitir(id)`, `testMeyveFirlat(tip, vw, vh)`, `durumAl()`.

## 6. `window.OYUN` (`oyun.js`)
- `baslat()`, `molaAc()`, `molaKapat()`, `basligaDon()`, `izSec(id)`, `testMeyveFirlat(tip)`, `bilgi()`
- URL bayrakları: `?sessiz`, `?atla`, `?oto`, `?hiz=N`, `?sure=N`
- `localStorage`: `'feza-meyve-rekor'`.
