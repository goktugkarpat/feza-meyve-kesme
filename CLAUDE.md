# FEZA · MEYVE ŞÖLENİ (`feza-meyve-kesme`)

Genel kurallar: `../CLAUDE.md`. 5 yaşındaki Feza için hazırlanmış, **okuma gerektirmeyen**, tek oyun modlu (`90` sn), iPad (yatay & dikey) + masaüstü uyumlu büyülü meyve kesme oyunu (`file://` ile doğrudan açılır).

## Dosyalar ve Yükleme Sırası
Klasik `<script>` sırası (ES module yok, harici kütüphane yok):
`meyveler.js` → `sahne.js` → `efekt.js` → `ses.js` → `fizik.js` → `oyun.js`

- **Sayfa & arayüz:** `index.html`, `style.css`, `kapak.jpg` (güneşli meyve bahçesi ve Feza kapak görseli)
- **PWA & çevrimdışı:** `manifest.webmanifest`, `sw.js` (`feza-meyve-kesme-` önekli önbellek; yalnızca kendi önekiyle başlayan eski önbellekleri siler, `index.html` için önce ağ, diğer dosyalar için önce önbellek), `icons/icon-{180,192,512}.png`
- **Sesler & seslendirme:** `ses.js` (Web Audio ASMR meyve kesme efektleri + tropikal marimba/kalimba müziği) ve `gen_voice.py` (`tr-TR-EmelNeural` + `ffmpeg` sessizlik kırpma; `sesler/*.mp3` 22 Türkçe seslendirme; "Aa"/"Oo" kısaltmaları kullanılmaz)
- **Yayın:** `yayinla.command` (`goktugkarpat/feza-meyve-kesme` deposuna gönderir; **yalnızca ebeveyn istediğinde** çalıştırılır)

## Öne Çıkan Özellikler
- **Okumasız Resimli Arayüz:** Yalnızca başlık (`FEZA · MEYVE ŞÖLENİ`) yazı içerir; tüm düğmeler, HUD göstergeleri, mola ve final ekranı ikon + resim + sayılarla çalışır.
- **Tek Sihirli Kesme İzi:** Seçici menü olmadan doğrudan tek bir parlak gökkuşağı-prizma kesme izi (`gokkusagi`) kullanılır.
- **Meyveler ve Özel Anlar:** 10 taze meyve + Gökkuşağı Yıldızı (güneşli meyve bahçesinde gökkuşağı meyve yağmuru), Buz Çileği (kar taneli yavaşlatma), 7 vuruşlu Dev Altın Karpuz ve patlatılabilir Şakacı Köpük Balonları.
- **Kristal Kokteyl Bardağı:** Güneşli meyve bahçesindeki tezgâhta her 12 meyvede 1 rengarenk kokteyl bardağı dolar (`#sonuc-bardaklar` final vitrininde sergilenir).
- **Kayıtlar (`localStorage`):** `'feza-meyve-rekor'`.

## Test Bayrakları (`index.html?...`)
- `?sessiz` (veya `?sessiz=1`) — tüm sesleri ve konuşmaları açılışta tamamen sustur
- `?atla` — giriş ekranını atlayıp oyunu doğrudan başlat
- `?oto` — otomatik kesim botunu etkinleştir
- `?hiz=N` — simülasyon hız çarpanı
- `?sure=N` — tur süresini saniye cinsinden ayarla (varsayılan `90`)
- `?sw0` — service worker kaydını devre dışı bırak

## Büyük cila (28 Kasım 2026)
- Yeni dosyalar: `feza.js` (`window.FEZACIZ`: Feza çizimi, 5 poz + giriş için `buyuk`), `giris.js` (giriş ekranı tuvali; `kapak.jpg` artık kullanılmıyor).
  Yükleme sırası: `feza.js` → `meyveler.js` → `sahne.js` → `efekt.js` → `ses.js` → `fizik.js` → `oyun.js` → `giris.js`.
- 3 yeni özel öğe: `dondurma` (6 sn dondurma şöleni, `dondurma_topu` yağar), `ates` (6 sn alevli iz + zincirleme kesim), `hediye` (içinden meyve fışkırır).
  `fizik.durumAl()` ve `SAHNE.guncelle` modDurumu: `dondurmaOran`, `atesOran`. HUD rozetleri: `#rozet-dondurma`, `#rozet-ates`, `#rozet-hediye`.
- Meyveler ~%30 büyük; sağ altta Feza, sol altta büyük bardak: meyveler bu iki köşeye doğmaz/düşmez (`kenarIcAl`).
- Anlatıcı: 31 kayıt (yeni: `kombo_5..7`, `dondurma_1..2`, `ates_1..2`, `hediye_1..2`). Yeni dosya eklenince `sw.js` listesini ve `CACHE` sürümünü güncelle.
- Feza'nın görüntüsü: `feza-kayip-isiklar` oyunundaki ONAYLI 3B modelden çıkarılmış resimler — giriş için `feza_kapak.png`, oyun içi için `feza_poz_{bekle,sevin,saskin,alkis,kes}.png` (`feza_resim.js` bunları `FEZACIZ.ciz`'e bağlar; `feza.js` yalnız yedek çizim). Elle çizilmiş Feza ebeveynce beğenilmedi; yeni poz gerekirse aynı modelden resim çıkar.
- Meyve boyu: ebeveyn büyük meyveyi istemedi; `fizik.js` `meyveYaricapAl` → iPad'de ortalama çap ≈ 125 px.
