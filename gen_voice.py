# -*- coding: utf-8 -*-
"""
Feza Meyve Kesme — Türkçe Seslendirme Üreticisi (tr-TR-EmelNeural + ffmpeg)

Kullanım:
    python gen_voice.py           # Tüm 31 MP3 dosyasını sesler/ klasörüne üretir
    python gen_voice.py --missing # Yalnızca eksik veya boş olan dosyaları üretir
"""

import argparse
import asyncio
import os
import shutil
import subprocess
import sys

try:
    import edge_tts
except ImportError:
    print("Hata: 'edge-tts' paketi bulunamadı. Kurmak için: pip install edge-tts")
    sys.exit(1)

SES_ADI = "tr-TR-EmelNeural"
KONUSMA_HIZI = "+4%"
KONUSMA_TONU = "+0Hz"

REPLIKLER = [
    ("basla_1", "Haydi Feza! Meyve şöleni başlıyor!"),
    ("basla_2", "Parmağını kaydır, rengarenk meyveleri kes!"),
    ("basla_3", "Bak bak, meyveler uçuyor! Hazırsan başlayalım!"),
    ("kombo_1", "Vay canına! Hepsini bir çırpıda kestin!"),
    ("kombo_2", "Harikasın Feza! Süper kesim!"),
    ("kombo_3", "İşte bu! Yıldızlar yağıyor!"),
    ("kombo_4", "Aferin sana! Çok hızlısın!"),
    ("gokkusagi_1", "Gökkuşağı meyvesi! Meyve yağmuru başlıyor!"),
    ("gokkusagi_2", "Yaşasın! Gökkuşağından rengarenk meyveler yağıyor!"),
    ("buz_1", "Buz çileği! Her şey yavaşladı, şimdi rahatça kes!"),
    ("buz_2", "Kar taneleri uçuşuyor! Hepsi yavaşça süzülüyor!"),
    ("dev_karpuz_1", "Dev altın karpuz geldi! Hızlı hızlı kes Feza!"),
    ("dev_karpuz_2", "Kocaman karpuz! Üst üste kesip patlat!"),
    ("bardak_1", "Yaşasın! Nefis bir meyve kokteyli hazır!"),
    ("bardak_2", "Bardağın doldu Feza! Rengarenk görünüyor!"),
    ("bardak_3", "Süper kokteyl! Tadı harika görünüyor!"),
    ("kopuk_1", "Puf! Köpük balonları çıktı, onları da patlat!"),
    ("kopuk_2", "Hihi, sabun köpüğü! Dokunup patlatabilirsin!"),
    ("bitis_1", "Şahane oynadın Feza! Rengarenk kokteyller yaptın!"),
    ("bitis_2", "Tebrikler Feza! Meyve şöleninin yıldızı sensin!"),
    ("bitis_3", "Harika bir meyve partisiydi! Tekrar oynamak ister misin?"),
    ("bitis_4", "Aferin Feza! Bütün bahçe seni alkışlıyor!"),
    ("kombo_5", "Süpersin! Bir harika kesim daha!"),
    ("kombo_6", "Bravo Feza! Meyveler havada dans ediyor!"),
    ("kombo_7", "Ne güzel kestin! Elin çok çabuk!"),
    ("dondurma_1", "Dondurma geldi! Tatlı toplar yağıyor, hepsini kes!"),
    ("dondurma_2", "Nefis! Dondurma şöleni başladı! Çilekli, çikolatalı toplar!"),
    ("ates_1", "Ateş meyvesi! Kılıcın alev alev parlıyor!"),
    ("ates_2", "Sıcacık bir kılıç! Kestiğin meyveler yan yana patlıyor!"),
    ("hediye_1", "Sürpriz hediye! İçinden bir sürü meyve çıktı!"),
    ("hediye_2", "Hediye kutusu açıldı! Yaşasın, meyve yağmuru!"),
]

# Başta ve sondaki sessizliği kırpar; cümle ortasındaki doğal duraklamalara dokunmaz.
FFMPEG_SESSIZLIK_FILTRESI = (
    "silenceremove=start_periods=1:start_duration=0:start_threshold=-45dB:start_silence=0.03,"
    "areverse,"
    "silenceremove=start_periods=1:start_duration=0:start_threshold=-45dB:start_silence=0.05,"
    "areverse"
)


def ffmpeg_yolu_bul():
    yol = shutil.which("ffmpeg")
    if yol:
        return yol
    adaylar = [
        "/opt/homebrew/bin/ffmpeg",
        "/usr/local/bin/ffmpeg",
        os.path.expandvars(r"%LOCALAPPDATA%\Microsoft\WinGet\Links\ffmpeg.exe"),
    ]
    for aday in adaylar:
        if aday and os.path.isfile(aday):
            return aday
    return None


async def tts_kaydet_ve_kirp(ffmpeg_yolu, cikis_klasoru, ad, metin):
    ham_yol = os.path.join(cikis_klasoru, f".{ad}.raw.mp3")
    hedef_yol = os.path.join(cikis_klasoru, f"{ad}.mp3")

    son_hata = None
    try:
        for deneme in range(1, 4):
            try:
                iletisim = edge_tts.Communicate(
                    text=metin,
                    voice=SES_ADI,
                    rate=KONUSMA_HIZI,
                    pitch=KONUSMA_TONU,
                )
                await iletisim.save(ham_yol)
                if os.path.isfile(ham_yol) and os.path.getsize(ham_yol) > 512:
                    break
                raise RuntimeError("Boş veya bozuk TTS çıktısı alındı")
            except Exception as hata:
                son_hata = hata
                if deneme < 3:
                    await asyncio.sleep(0.8 * deneme)
        else:
            raise RuntimeError(f"edge-tts başarısız ({ad}): {son_hata}")

        komut = [
            ffmpeg_yolu,
            "-y",
            "-hide_banner",
            "-loglevel",
            "error",
            "-i",
            ham_yol,
            "-af",
            FFMPEG_SESSIZLIK_FILTRESI,
            "-vn",
            "-c:a",
            "libmp3lame",
            "-q:a",
            "3",
            hedef_yol,
        ]
        sonuc = subprocess.run(komut, capture_output=True, text=True, check=False)
        if sonuc.returncode != 0:
            raise RuntimeError(f"ffmpeg hatası ({ad}): {sonuc.stderr.strip()}")
        if not os.path.isfile(hedef_yol) or os.path.getsize(hedef_yol) < 512:
            raise RuntimeError(f"Kırpılmış çıktı geçersiz ({ad})")

        boyut_kb = os.path.getsize(hedef_yol) / 1024.0
        print(f"  [OK] {ad}.mp3 ({boyut_kb:.1f} KB) -> {metin}")
    finally:
        if os.path.exists(ham_yol):
            try:
                os.remove(ham_yol)
            except OSError:
                pass


async def calistir(sadece_eksik=False):
    ffmpeg_yolu = ffmpeg_yolu_bul()
    if not ffmpeg_yolu:
        print("Hata: 'ffmpeg' bulunamadı. PATH içinde olduğundan emin olun.")
        return 1

    proje_klasoru = os.path.dirname(os.path.abspath(__file__))
    cikis_klasoru = os.path.join(proje_klasoru, "sesler")
    os.makedirs(cikis_klasoru, exist_ok=True)

    print(f"Ses motoru : {SES_ADI} (hız={KONUSMA_HIZI}, ton={KONUSMA_TONU})")
    print(f"FFmpeg     : {ffmpeg_yolu}")
    print(f"Hedef      : {cikis_klasoru}")
    print(f"Klip sayısı: {len(REPLIKLER)}")

    hatalar = []
    atlanan = 0
    for ad, metin in REPLIKLER:
        hedef_yol = os.path.join(cikis_klasoru, f"{ad}.mp3")
        if sadece_eksik and os.path.isfile(hedef_yol) and os.path.getsize(hedef_yol) > 512:
            atlanan += 1
            print(f"  [ATLA] {ad}.mp3 zaten mevcut")
            continue
        try:
            await tts_kaydet_ve_kirp(ffmpeg_yolu, cikis_klasoru, ad, metin)
        except Exception as hata:
            hatalar.append((ad, str(hata)))
            print(f"  [HATA] {ad}: {hata}")

    if hatalar:
        print(f"\nTamamlandı ancak {len(hatalar)} klipte hata oluştu.")
        return 1

    uretilen = len(REPLIKLER) - atlanan
    print(f"\nBaşarılı! {uretilen} yeni klip üretildi, {atlanan} klip korundu (toplam {len(REPLIKLER)}).")
    return 0


def main():
    if hasattr(sys.stdout, "reconfigure"):
        try:
            sys.stdout.reconfigure(encoding="utf-8")
        except Exception:
            pass

    parser = argparse.ArgumentParser(
        description="Feza Meyve Kesme için Türkçe MP3 seslendirmelerini üretir."
    )
    parser.add_argument(
        "--missing",
        action="store_true",
        help="Yalnızca eksik veya bozuk olan MP3 dosyalarını üret",
    )
    args = parser.parse_args()
    kod = asyncio.run(calistir(sadece_eksik=args.missing))
    sys.exit(kod)


if __name__ == "__main__":
    main()
