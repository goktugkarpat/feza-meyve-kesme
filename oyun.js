/**
 * Feza Meyve Şöleni — Ana Oyun Motoru & Döngü Orkestratörü
 * Klasik IIFE: window.OYUN (ES module yok, harici kütüphane yok, file:// ve 60/120Hz ProMotion uyumlu).
 */
(function (global) {
  'use strict';

  var SABIT_IZ = 'gokkusagi';
  var REKOR_ANAHTAR = 'feza-meyve-rekor';
  var SURE_CEVRE = 113.1;
  var VARSAYILAN_SURE = 90;
  var MAX_HATA_KAYIT = 50;

  var CUP_PALETLER = [
    ['#FF4D79', '#FFD43B', '#4CE08A'],
    ['#3EC8FF', '#8CE99A', '#FFE047'],
    ['#B89AF8', '#FF75B5', '#FFD43B'],
    ['#FF9233', '#FF4D94', '#7CE8FF'],
    ['#5CE68A', '#3EC8FF', '#FF75B5']
  ];

  // --- URL Bayrakları & Güvenli Depolama ---

  function clamp(deger, min, max) {
    return deger < min ? min : (deger > max ? max : deger);
  }

  function bayraklariOku() {
    var sonuc = {
      sessiz: false,
      atla: false,
      oto: false,
      hiz: 1,
      sure: VARSAYILAN_SURE
    };
    try {
      var qs = (global.location && global.location.search) || '';
      if (!qs) return sonuc;

      if (typeof URLSearchParams === 'function') {
        var p = new URLSearchParams(qs);
        if (p.has('sessiz')) {
          var sDeg = p.get('sessiz');
          sonuc.sessiz = (sDeg === '' || sDeg === '1' || sDeg === 'true');
        }
        if (p.has('atla')) {
          var aDeg = p.get('atla');
          sonuc.atla = (aDeg !== '0' && aDeg !== 'false');
        }
        if (p.has('oto')) {
          var oDeg = p.get('oto');
          sonuc.oto = (oDeg === '' || oDeg === '1' || oDeg === 'true');
        }
        if (p.has('hiz')) {
          var hDeg = Number(p.get('hiz'));
          if (isFinite(hDeg) && hDeg > 0) {
            sonuc.hiz = clamp(hDeg, 0.5, 6);
          }
        }
        if (p.has('sure')) {
          var suDeg = Number(p.get('sure'));
          if (isFinite(suDeg) && suDeg > 0) {
            sonuc.sure = clamp(suDeg, 8, 300);
          }
        }
      } else {
        sonuc.sessiz = /(?:^|[?&])sessiz(?:=(?:1|true))?(?:&|$)/i.test(qs);
        sonuc.atla = /(?:^|[?&])atla(?:=(?:1|true))?(?:&|$)/i.test(qs);
        sonuc.oto = /(?:^|[?&])oto(?:=(?:1|true))?(?:&|$)/i.test(qs);
        var hMatch = /[?&]hiz=([0-9.]+)/i.exec(qs);
        if (hMatch) {
          var hv = Number(hMatch[1]);
          if (isFinite(hv) && hv > 0) sonuc.hiz = clamp(hv, 0.5, 6);
        }
        var suMatch = /[?&]sure=([0-9.]+)/i.exec(qs);
        if (suMatch) {
          var suv = Number(suMatch[1]);
          if (isFinite(suv) && suv > 0) sonuc.sure = clamp(suv, 8, 300);
        }
      }
    } catch (_) {}
    return sonuc;
  }

  function depoOku(anahtar, yedek) {
    try {
      if (global.localStorage) {
        var deger = global.localStorage.getItem(anahtar);
        return deger !== null ? deger : yedek;
      }
    } catch (_) {}
    return yedek;
  }

  function depoYaz(anahtar, deger) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(anahtar, String(deger));
      }
    } catch (_) {}
  }

  var bayraklar = bayraklariOku();
  var kayitliRekor = parseInt(depoOku(REKOR_ANAHTAR, '0'), 10);
  if (!isFinite(kayitliRekor) || kayitliRekor < 0) kayitliRekor = 0;

  // --- Durum & DOM Referansları ---

  var durum = 'baslik'; // 'baslik' | 'oyun' | 'mola' | 'sonuc'
  var puan = 0;
  var rekor = kayitliRekor;
  var turBasiRekor = kayitliRekor;
  var toplamSure = bayraklar.sure;
  var kalanSure = bayraklar.sure;
  var bardakSeviye = 0;
  var bardakDoluluk = 0;
  var bardakRenkler = [];
  var tamamlananBardakRenkleri = [];
  var aktifIz = SABIT_IZ;
  var komboCosku = 0;
  var zaman = 0;
  var sonTempo = 1.0;

  var vw = 1024;
  var vh = 768;
  var dpr = 1;
  var ctx = null;

  var olculenFps = 60;
  var fpsSayac = 0;
  var fpsSure = 0;
  var sonZaman = 0;
  var rafId = 0;

  var hatalar = [];
  var aktifPointerlar = Object.create(null);

  var dom = {};
  var hudCache = {
    puan: null,
    rekor: null,
    sure: null,
    azKaldi: null,
    halkaOffset: null,
    gokkusagi: null,
    buz: null,
    dev: null,
    dondurma: null,
    ates: null,
    hediye: null
  };
  var hediyeBitisMs = 0;

  // Konuşma kısıtı: iki konuşma arası en az 6 sn; övgüler ara sıra.
  var KONUSMA_ARALIK_MS = 6000;
  var sonKonusmaMs = -1e9;
  var konusmaSayisi = 0;
  var ozelSayac = { gokkusagi: 0, buz: 0, dev_karpuz: 0, kopuk: 0, dondurma: 0, ates: 0, hediye: 0 };
  var sonucZamanlayicilar = [];

  function hataKaydet(kaynak, hata) {
    var mesaj = (hata && hata.message) ? hata.message : String(hata);
    if (hatalar.length >= MAX_HATA_KAYIT) {
      hatalar.shift();
    }
    hatalar.push(kaynak + ': ' + mesaj);
  }

  function guvenliCalistir(kaynak, fn) {
    try {
      return fn();
    } catch (e) {
      hataKaydet(kaynak, e);
      return undefined;
    }
  }

  function domTopla() {
    dom.tuval = document.getElementById('oyun-tuval');
    dom.perdeBaslik = document.getElementById('perde-baslik');
    dom.perdeMola = document.getElementById('perde-mola');
    dom.perdeSonuc = document.getElementById('perde-sonuc');

    dom.btnBasla = document.getElementById('btn-basla');

    dom.puanSayi = document.getElementById('puan-sayi');
    dom.rekorSayi = document.getElementById('rekor-sayi');
    dom.sureKutu = document.getElementById('sure-kutu');
    dom.sureHalka = document.getElementById('sure-halka');
    dom.sureSayi = document.getElementById('sure-sayi');

    dom.modRozet = document.getElementById('mod-rozet');
    dom.rozetGokkusagi = document.getElementById('rozet-gokkusagi');
    dom.rozetBuz = document.getElementById('rozet-buz');
    dom.rozetDev = document.getElementById('rozet-dev');
    dom.rozetDondurma = document.getElementById('rozet-dondurma');
    dom.rozetAtes = document.getElementById('rozet-ates');
    dom.rozetHediye = document.getElementById('rozet-hediye');

    dom.btnSes = document.getElementById('btn-ses');
    dom.btnMola = document.getElementById('btn-mola');

    dom.btnMolaDevam = document.getElementById('btn-mola-devam');
    dom.btnMolaYeniden = document.getElementById('btn-mola-yeniden');
    dom.btnMolaEv = document.getElementById('btn-mola-ev');

    dom.sonucPuan = document.getElementById('sonuc-puan');
    dom.sonucYeniRekor = document.getElementById('sonuc-yeni-rekor');
    dom.sonucBardaklar = document.getElementById('sonuc-bardaklar');
    dom.btnTekrar = document.getElementById('btn-tekrar');
    dom.btnSonucEv = document.getElementById('btn-sonuc-ev');
  }

  // --- Yardımcılar ---

  function sessizMi() {
    if (bayraklar.sessiz) return true;
    return Boolean(global.SES && global.SES.sessiz);
  }

  function sesDurumSenkronla() {
    var kapali = sessizMi();
    if (dom.btnSes) {
      dom.btnSes.classList.toggle('sessiz', kapali);
      dom.btnSes.setAttribute('aria-pressed', kapali ? 'true' : 'false');
    }
  }

  function ekranGoster(yeniDurum) {
    if (dom.perdeBaslik) {
      dom.perdeBaslik.classList.toggle('gizli', yeniDurum !== 'baslik');
    }
    if (dom.perdeMola) {
      dom.perdeMola.classList.toggle('gizli', yeniDurum !== 'mola');
    }
    if (dom.perdeSonuc) {
      dom.perdeSonuc.classList.toggle('gizli', yeniDurum !== 'sonuc');
    }
  }

  function tabletDokunmatikMi() {
    try {
      var ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
      var maxDokunma = (typeof navigator !== 'undefined' && navigator.maxTouchPoints) ? navigator.maxTouchPoints : 0;
      var kabaIsaretci = Boolean(global.matchMedia && global.matchMedia('(pointer: coarse)').matches);
      var mobilUa = /iPad|iPhone|iPod|Android/i.test(ua);
      var ipadOsUa = /Macintosh/i.test(ua) && maxDokunma > 1;
      return kabaIsaretci || mobilUa || ipadOsUa || (maxDokunma > 0 && 'ontouchstart' in global);
    } catch (_) {
      return false;
    }
  }

  function tuvalBoyutlandir() {
    if (!dom.tuval) return;
    var rect = dom.tuval.getBoundingClientRect();
    vw = Math.max(1, Math.round(rect.width || global.innerWidth || 1024));
    vh = Math.max(1, Math.round(rect.height || global.innerHeight || 768));

    var hamDpr = (typeof global.devicePixelRatio === 'number' && global.devicePixelRatio > 0)
      ? global.devicePixelRatio
      : 1;
    dpr = Math.min(tabletDokunmatikMi() ? 1.5 : 2, hamDpr);

    var hedefW = Math.max(1, Math.round(vw * dpr));
    var hedefH = Math.max(1, Math.round(vh * dpr));
    if (dom.tuval.width !== hedefW || dom.tuval.height !== hedefH) {
      dom.tuval.width = hedefW;
      dom.tuval.height = hedefH;
    }

    if (!ctx && dom.tuval.getContext) {
      ctx = dom.tuval.getContext('2d', { alpha: false }) || dom.tuval.getContext('2d');
    }
  }

  function puanEkle(miktar) {
    var artis = Math.round(Number(miktar) || 0);
    if (artis <= 0) return;
    puan += artis;
    if (puan > rekor) {
      rekor = puan;
      depoYaz(REKOR_ANAHTAR, rekor);
    }
  }

  function fizikDurumGuvenliAl() {
    if (global.FIZIK && typeof global.FIZIK.durumAl === 'function') {
      var fd = guvenliCalistir('FIZIK.durumAl', function () {
        return global.FIZIK.durumAl();
      });
      if (fd) return fd;
    }
    return {
      meyveSayisi: 0,
      yarimSayisi: 0,
      baloncukSayisi: 0,
      yagmurOran: 0,
      buzOran: 0,
      devAktif: false,
      kesilenToplam: 0,
      enBuyukKombo: 0
    };
  }

  function hudGuncelle(zorla, fizikDurum) {
    var fd = fizikDurum || fizikDurumGuvenliAl();

    if (zorla || hudCache.puan !== puan) {
      hudCache.puan = puan;
      if (dom.puanSayi) dom.puanSayi.textContent = String(puan);
    }

    if (zorla || hudCache.rekor !== rekor) {
      hudCache.rekor = rekor;
      if (dom.rekorSayi) dom.rekorSayi.textContent = String(rekor);
    }

    var gosterSure = Math.ceil(Math.max(0, kalanSure));
    if (zorla || hudCache.sure !== gosterSure) {
      hudCache.sure = gosterSure;
      if (dom.sureSayi) dom.sureSayi.textContent = String(gosterSure);
    }

    var azKaldi = kalanSure < 12 && (durum === 'oyun' || durum === 'mola');
    if (zorla || hudCache.azKaldi !== azKaldi) {
      hudCache.azKaldi = azKaldi;
      if (dom.sureKutu) dom.sureKutu.classList.toggle('az-kaldi', azKaldi);
    }

    var kalanOran = toplamSure > 0 ? clamp(kalanSure / toplamSure, 0, 1) : 0;
    var offsetStr = (SURE_CEVRE * (1 - kalanOran)).toFixed(2);
    if (zorla || hudCache.halkaOffset !== offsetStr) {
      hudCache.halkaOffset = offsetStr;
      if (dom.sureHalka) dom.sureHalka.style.strokeDashoffset = offsetStr;
    }

    var gokAktif = Boolean(fd.yagmurOran > 0.05);
    var buzAktif = Boolean(fd.buzOran > 0.05);
    var devAktif = Boolean(fd.devAktif);

    if (zorla || hudCache.gokkusagi !== gokAktif) {
      hudCache.gokkusagi = gokAktif;
      if (dom.rozetGokkusagi) dom.rozetGokkusagi.classList.toggle('aktif', gokAktif);
      if (dom.modRozet) dom.modRozet.classList.toggle('gokkusagi', gokAktif);
    }

    if (zorla || hudCache.buz !== buzAktif) {
      hudCache.buz = buzAktif;
      if (dom.rozetBuz) dom.rozetBuz.classList.toggle('aktif', buzAktif);
      if (dom.modRozet) dom.modRozet.classList.toggle('buz', buzAktif);
    }

    if (zorla || hudCache.dev !== devAktif) {
      hudCache.dev = devAktif;
      if (dom.rozetDev) dom.rozetDev.classList.toggle('aktif', devAktif);
      if (dom.modRozet) dom.modRozet.classList.toggle('dev', devAktif);
    }

    var dondurmaAktif = Boolean((Number(fd.dondurmaOran) || 0) > 0.02);
    var atesAktif = Boolean((Number(fd.atesOran) || 0) > 0.02);

    if (zorla || hudCache.dondurma !== dondurmaAktif) {
      hudCache.dondurma = dondurmaAktif;
      if (dom.rozetDondurma) dom.rozetDondurma.classList.toggle('aktif', dondurmaAktif);
      if (dom.modRozet) dom.modRozet.classList.toggle('dondurma', dondurmaAktif);
    }

    var hediyeAktif = durum === 'oyun' && performance.now() < hediyeBitisMs;
    if (zorla || hudCache.hediye !== hediyeAktif) {
      hudCache.hediye = hediyeAktif;
      if (dom.rozetHediye) dom.rozetHediye.classList.toggle('aktif', hediyeAktif);
      if (dom.modRozet) dom.modRozet.classList.toggle('hediye', hediyeAktif);
    }

    if (zorla || hudCache.ates !== atesAktif) {
      hudCache.ates = atesAktif;
      if (dom.rozetAtes) dom.rozetAtes.classList.toggle('aktif', atesAktif);
      if (dom.modRozet) dom.modRozet.classList.toggle('ates', atesAktif);
    }
  }

  // Ateş Kılıcı süresince alevli iz; bitince gökkuşağı.
  function izModGuncelle(fd) {
    var istenen = (fd && (Number(fd.atesOran) || 0) > 0.02) ? 'ates' : SABIT_IZ;
    if (istenen === aktifIz) return;
    aktifIz = istenen;
    if (global.EFEKT && typeof global.EFEKT.izSec === 'function') {
      guvenliCalistir('EFEKT.izSec', function () {
        global.EFEKT.izSec(istenen);
      });
    }
  }

  function efektCagir(ad, argumanlar) {
    if (!global.EFEKT || typeof global.EFEKT[ad] !== 'function') return;
    guvenliCalistir('EFEKT.' + ad, function () {
      global.EFEKT[ad].apply(global.EFEKT, argumanlar || []);
    });
  }

  function sahneFezaPoz(poz) {
    if (global.SAHNE && typeof global.SAHNE.fezaPoz === 'function') {
      guvenliCalistir('SAHNE.fezaPoz', function () {
        global.SAHNE.fezaPoz(poz);
      });
    }
  }

  function sahneModDurumuAl(fizikDurum) {
    var fd = fizikDurum || fizikDurumGuvenliAl();
    var kalanOran = toplamSure > 0 ? clamp(kalanSure / toplamSure, 0, 1) : 0;
    return {
      yagmurOran: Number(fd.yagmurOran) || 0,
      buzOran: Number(fd.buzOran) || 0,
      devAktif: Boolean(fd.devAktif),
      dondurmaOran: Number(fd.dondurmaOran) || 0,
      atesOran: Number(fd.atesOran) || 0,
      bardakDoluluk: bardakDoluluk,
      bardakSeviye: bardakSeviye,
      bardakRenkler: bardakRenkler,
      komboCosku: komboCosku,
      kalanOran: kalanOran
    };
  }

  function sahneHookCagir(metotAdi) {
    if (!global.SAHNE) return;
    if (typeof global.SAHNE[metotAdi] === 'function') {
      guvenliCalistir('SAHNE.' + metotAdi, function () {
        global.SAHNE[metotAdi]();
      });
    }
  }

  function sesCal(ad, guc) {
    if (sessizMi() || !global.SES || typeof global.SES.cal !== 'function') return;
    guvenliCalistir('SES.cal', function () {
      global.SES.cal(ad, guc);
    });
  }

  // Övgü kategorileri her seferinde değil, ara sıra (olasılıkla) söylenir.
  var OVGU_OLASILIK = { kombo: 0.45, bardak: 0.6 };

  function sesKonus(kategori, zorla) {
    var simdiMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    if (!zorla) {
      if (simdiMs - sonKonusmaMs < KONUSMA_ARALIK_MS) return;
      var olasilik = OVGU_OLASILIK[kategori];
      if (typeof olasilik === 'number' && Math.random() > olasilik) return;
    }
    sonKonusmaMs = simdiMs;
    konusmaSayisi += 1;
    if (sessizMi() || !global.SES || typeof global.SES.konus !== 'function') return;
    guvenliCalistir('SES.konus', function () {
      global.SES.konus(kategori, zorla);
    });
  }

  function sesTempoAyarla(carpan) {
    if (sonTempo === carpan) return;
    sonTempo = carpan;
    if (!sessizMi() && global.SES && typeof global.SES.muzikTempo === 'function') {
      guvenliCalistir('SES.muzikTempo', function () {
        global.SES.muzikTempo(carpan);
      });
    }
  }

  function bardagaDamlaGonder(x, y, suRenk) {
    var renk = suRenk || '#FF4D79';
    var hedef = { x: Math.max(58, vw * 0.065), y: vh - 78 };

    if (global.SAHNE && typeof global.SAHNE.bardakHedefAl === 'function') {
      var h = guvenliCalistir('SAHNE.bardakHedefAl', function () {
        return global.SAHNE.bardakHedefAl(vw, vh);
      });
      if (h && isFinite(h.x) && isFinite(h.y)) {
        hedef = h;
      }
    }

    if (global.EFEKT && typeof global.EFEKT.ucanDamlaEkle === 'function') {
      guvenliCalistir('EFEKT.ucanDamlaEkle', function () {
        global.EFEKT.ucanDamlaEkle(x, y, hedef.x, hedef.y, renk);
      });
    }

    bardakRenkler.push(renk);
    if (bardakRenkler.length > 12) {
      bardakRenkler.shift();
    }

    if (global.SAHNE && typeof global.SAHNE.bardakMeyveEkle === 'function') {
      var bSonuc = guvenliCalistir('SAHNE.bardakMeyveEkle', function () {
        return global.SAHNE.bardakMeyveEkle(renk);
      });
      if (bSonuc) {
        bardakSeviye = Number(bSonuc.seviye) || 0;
        bardakDoluluk = Number(bSonuc.doluluk) || 0;
        if (bSonuc.tamamlandi) {
          tamamlananBardakRenkleri.push(bardakRenkler.slice(-3));
          bardakRenkler = [];
          sesCal('bardakDoldu');
          sesKonus('bardak');
          if (global.EFEKT && typeof global.EFEKT.konfetiPatlat === 'function') {
            guvenliCalistir('EFEKT.konfetiPatlat', function () {
              global.EFEKT.konfetiPatlat(vw, vh, 0.7);
            });
          }
          sahneHookCagir('bardakSevinTetikle');
          komboCosku = Math.max(komboCosku, 0.9);
          puanEkle(10);
        }
      }
    }
  }

  // --- FIZIK Geri Çağrıları ---

  function fizikKur() {
    if (!global.FIZIK || typeof global.FIZIK.kur !== 'function') return;
    guvenliCalistir('FIZIK.kur', function () {
      global.FIZIK.kur({
        onKesim: function (bilgi) {
          if (!bilgi) return;
          puanEkle(bilgi.puan || 1);
          sesCal('kes', clamp(0.85 + (bilgi.puan || 1) * 0.14, 0.85, 1.35));
          if (global.EFEKT && typeof global.EFEKT.kesimPatlat === 'function') {
            guvenliCalistir('EFEKT.kesimPatlat', function () {
              global.EFEKT.kesimPatlat(
                bilgi.x,
                bilgi.y,
                bilgi.kesikAci,
                bilgi.suRenk,
                bilgi.ozelMi ? bilgi.tip : null
              );
            });
          }
          bardagaDamlaGonder(bilgi.x, bilgi.y, bilgi.suRenk);
        },

        onKombo: function (x, y, adet) {
          var sayi = Math.max(3, Math.round(Number(adet) || 3));
          puanEkle(sayi * 2);
          komboCosku = 1.0;
          if (global.EFEKT && typeof global.EFEKT.komboPatlat === 'function') {
            guvenliCalistir('EFEKT.komboPatlat', function () {
              global.EFEKT.komboPatlat(x, y, sayi);
            });
          }
          sesCal('kombo', sayi);
          sesKonus('kombo');
          sahneHookCagir('bardakSevinTetikle');
        },

        onOzel: function (tip, bilgi) {
          var x = (bilgi && isFinite(bilgi.x)) ? bilgi.x : vw * 0.5;
          var y = (bilgi && isFinite(bilgi.y)) ? bilgi.y : vh * 0.45;
          var aci = (bilgi && isFinite(bilgi.kesikAci)) ? bilgi.kesikAci : -0.4;
          var suRenk = (bilgi && bilgi.suRenk) ? bilgi.suRenk : '#FF5CF4';
          if (Object.prototype.hasOwnProperty.call(ozelSayac, tip)) ozelSayac[tip] += 1;
          // Sahnedeki Feza özel anlarda sevinsin (komboCosku > 0.45 → 'sevin' pozu).
          if (tip !== 'dev_karpuz') komboCosku = Math.max(komboCosku, 1.0);

          if (tip === 'dondurma') {
            puanEkle((bilgi && bilgi.puan) || 5);
            efektCagir('kesimPatlat', [x, y, aci, (bilgi && bilgi.suRenk) || '#FFB3D9', 'dondurma']);
            efektCagir('dondurmaSerp', [vw, vh]);
            efektCagir('konfetiPatlat', [vw, vh, 0.4]);
            bardagaDamlaGonder(x, y, (bilgi && bilgi.suRenk) || '#FFB3D9');
            sesCal('dondurma');
            sesKonus('dondurma');
            sahneFezaPoz('sevin');
            sahneHookCagir('bardakSevinTetikle');
          } else if (tip === 'ates') {
            puanEkle((bilgi && bilgi.puan) || 5);
            efektCagir('kesimPatlat', [x, y, aci, (bilgi && bilgi.suRenk) || '#FF7A1A', 'ates']);
            bardagaDamlaGonder(x, y, (bilgi && bilgi.suRenk) || '#FF7A1A');
            sesCal('ates');
            sesKonus('ates');
            sesTempoAyarla(1.15);
            aktifIz = 'ates';
            efektCagir('izSec', ['ates']);
            sahneFezaPoz('saskin');
          } else if (tip === 'hediye') {
            puanEkle((bilgi && bilgi.puan) || 5);
            efektCagir('kesimPatlat', [x, y, aci, (bilgi && bilgi.suRenk) || '#FF4D79', 'hediye']);
            efektCagir('hediyePatlat', [x, y]);
            hediyeBitisMs = performance.now() + 2500;
            bardagaDamlaGonder(x, y, (bilgi && bilgi.suRenk) || '#FF4D79');
            sesCal('hediye');
            sesKonus('hediye');
            sahneFezaPoz('alkis');
          } else if (tip === 'gokkusagi') {
            puanEkle((bilgi && bilgi.puan) || 5);
            if (global.EFEKT && typeof global.EFEKT.kesimPatlat === 'function') {
              guvenliCalistir('EFEKT.kesimPatlat', function () {
                global.EFEKT.kesimPatlat(x, y, aci, suRenk, 'gokkusagi');
              });
            }
            bardagaDamlaGonder(x, y, suRenk);
            sesCal('gokkusagi');
            sesKonus('gokkusagi');
            sesTempoAyarla(1.22);
            sahneHookCagir('yagmurUcusTetikle');
            if (global.EFEKT && typeof global.EFEKT.konfetiPatlat === 'function') {
              guvenliCalistir('EFEKT.konfetiPatlat', function () {
                global.EFEKT.konfetiPatlat(vw, vh, 0.5);
              });
            }
          } else if (tip === 'buz') {
            puanEkle((bilgi && bilgi.puan) || 3);
            if (global.EFEKT && typeof global.EFEKT.kesimPatlat === 'function') {
              guvenliCalistir('EFEKT.kesimPatlat', function () {
                global.EFEKT.kesimPatlat(x, y, aci, suRenk, 'buz');
              });
            }
            bardagaDamlaGonder(x, y, suRenk);
            sesCal('buz');
            sesKonus('buz');
            sesTempoAyarla(0.72);
          } else if (tip === 'dev_karpuz') {
            sesKonus('dev_karpuz');
          } else if (tip === 'dev_karpuz_patla') {
            puanEkle(15);
            if (global.EFEKT && typeof global.EFEKT.kesimPatlat === 'function') {
              guvenliCalistir('EFEKT.kesimPatlat', function () {
                global.EFEKT.kesimPatlat(x, y, aci, '#FFD43B', 'dev_karpuz');
              });
            }
            bardagaDamlaGonder(x, y, '#FFD43B');
            sesCal('devPatla');
            if (global.EFEKT && typeof global.EFEKT.konfetiPatlat === 'function') {
              guvenliCalistir('EFEKT.konfetiPatlat', function () {
                global.EFEKT.konfetiPatlat(vw, vh, 1.0);
              });
            }
            sahneHookCagir('bardakSevinTetikle');
          } else if (tip === 'kopuk') {
            puanEkle((bilgi && bilgi.puan) || 2);
            if (global.EFEKT && typeof global.EFEKT.kesimPatlat === 'function') {
              guvenliCalistir('EFEKT.kesimPatlat', function () {
                global.EFEKT.kesimPatlat(x, y, aci, '#A8F0FF', 'kopuk');
              });
            }
            sesCal('kopuk');
            sesKonus('kopuk');
          }
        },

        onDevVurus: function (m) {
          if (!m) return;
          sesCal('devVurus', m.vurusSayisi || 1);
          if (global.EFEKT && typeof global.EFEKT.kesimPatlat === 'function') {
            guvenliCalistir('EFEKT.kesimPatlat', function () {
              global.EFEKT.kesimPatlat(m.x, m.y, Math.random() * Math.PI, '#FFD43B', 'dev_karpuz');
            });
          }
          puanEkle(2);
        },

        onBaloncuk: function (x, y) {
          sesCal('kopuk', 0.85);
          if (global.EFEKT && typeof global.EFEKT.baloncukPatlat === 'function') {
            guvenliCalistir('EFEKT.baloncukPatlat', function () {
              global.EFEKT.baloncukPatlat(x, y);
            });
          }
          puanEkle(1);
        }
      });
    });
  }

  // --- Sonuç Kokteyl SVG Vitrin Oluşturucu ---

  function guvenliRenk(renk, yedek) {
    if (typeof renk === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(renk.trim())) {
      return renk.trim();
    }
    return yedek;
  }

  function kokteylBardakSvgOlustur(idx, renkler) {
    var ns = 'http://www.w3.org/2000/svg';
    var palet = (Array.isArray(renkler) && renkler.length >= 3)
      ? renkler
      : CUP_PALETLER[idx % CUP_PALETLER.length];
    var r0 = guvenliRenk(palet[0], '#FF4D79');
    var r1 = guvenliRenk(palet[1], '#FFD43B');
    var r2 = guvenliRenk(palet[2], '#4CE08A');
    var clipId = 'feza-bardak-clip-' + idx + '-' + Math.floor(Math.random() * 100000);

    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 48 60');
    svg.setAttribute('class', 'sonuc-bardak');
    svg.setAttribute('aria-hidden', 'true');

    var defs = document.createElementNS(ns, 'defs');
    var clipPath = document.createElementNS(ns, 'clipPath');
    clipPath.setAttribute('id', clipId);
    var clipShape = document.createElementNS(ns, 'path');
    clipShape.setAttribute('d', 'M12 22h24l-3 28c-.2 2.2-2 3.8-4.2 3.8h-9.6c-2.2 0-4-1.6-4.2-3.8z');
    clipPath.appendChild(clipShape);
    defs.appendChild(clipPath);
    svg.appendChild(defs);

    function ekle(etiket, ozellikler, ebeveyn) {
      var el = document.createElementNS(ns, etiket);
      var anahtarlar = Object.keys(ozellikler);
      for (var i = 0; i < anahtarlar.length; i++) {
        el.setAttribute(anahtarlar[i], String(ozellikler[anahtarlar[i]]));
      }
      (ebeveyn || svg).appendChild(el);
      return el;
    }

    // Şemsiye sapı ve renkli kokteyl şemsiyesi (sol üst)
    ekle('line', {
      x1: '18', y1: '27', x2: '13', y2: '9',
      stroke: '#E0A458', 'stroke-width': '2', 'stroke-linecap': 'round'
    });
    ekle('path', {
      d: 'M5 13C8 6 18 4 23 11Q14 14 5 13Z',
      fill: idx % 2 === 0 ? '#FF6BA8' : '#5CE68A',
      stroke: '#381648', 'stroke-width': '1.2', 'stroke-linejoin': 'round'
    });
    ekle('path', {
      d: 'M10 12C12 7.5 16 6.5 18 11.5Q14 13 10 12Z',
      fill: '#FFF7B2'
    });

    // Çizgili bükümlü pipet (sağ üst)
    ekle('path', {
      d: 'M28 28L31 11L41 7',
      fill: 'none', stroke: '#FFFFFF', 'stroke-width': '3.6',
      'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    });
    ekle('path', {
      d: 'M28 28L31 11L41 7',
      fill: 'none', stroke: idx % 2 === 0 ? '#3EC8FF' : '#FF4D79', 'stroke-width': '2.4',
      'stroke-dasharray': '3 3', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    });

    // Bardak içi renkli smoothie katmanları
    var siviGrup = ekle('g', { 'clip-path': 'url(#' + clipId + ')' });
    ekle('rect', { x: '10', y: '43', width: '28', height: '13', fill: r0 }, siviGrup);
    ekle('rect', { x: '10', y: '34', width: '28', height: '10', fill: r1 }, siviGrup);
    ekle('rect', { x: '10', y: '25', width: '28', height: '10', fill: r2 }, siviGrup);
    ekle('ellipse', { cx: '24', cy: '25', rx: '12', ry: '2.4', fill: '#FFFFFF', opacity: '0.45' }, siviGrup);

    // Kristal cam çerçevesi ve parlaklık çizgisi
    ekle('path', {
      d: 'M11 21h26l-3.2 29.5c-.3 2.5-2.3 4.3-4.8 4.3H19c-2.5 0-4.5-1.8-4.8-4.3z',
      fill: 'rgba(255,255,255,0.16)', stroke: '#381648', 'stroke-width': '2', 'stroke-linejoin': 'round'
    });
    ekle('ellipse', {
      cx: '24', cy: '21', rx: '13', ry: '2.5',
      fill: 'rgba(255,255,255,0.42)', stroke: '#381648', 'stroke-width': '1.6'
    });
    ekle('line', {
      x1: '15.5', y1: '26', x2: '17.2', y2: '48',
      stroke: '#FFFFFF', 'stroke-width': '2.2', 'stroke-linecap': 'round', opacity: '0.78'
    });

    // Küçük parıltı yıldızı
    ekle('path', {
      d: 'M37 16l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z',
      fill: '#FFD43B'
    });

    return svg;
  }

  function sonucBardaklariniCiz() {
    if (!dom.sonucBardaklar) return;
    dom.sonucBardaklar.innerHTML = '';
    var adet = Math.max(1, bardakSeviye);
    // Kart taşmasın: en çok 8 bardak; fazlası için rakamlı rozet (×N).
    var gosterimAdet = Math.min(8, adet);
    if (adet > gosterimAdet) {
      var sayiRozet = document.createElement('span');
      sayiRozet.className = 'sonuc-bardak-sayi bardak-giris';
      sayiRozet.textContent = '×' + adet;
      sayiRozet.style.animationDelay = (0.25 + gosterimAdet * 0.12).toFixed(2) + 's';
      sayiRozet.style.cssText += ';display:inline-flex;align-items:center;font-weight:900;font-size:2.2em;line-height:1;color:#FF4D79;-webkit-text-stroke:1px #381648;margin-left:8px;';
    }
    for (var i = 0; i < gosterimAdet; i++) {
      var palet = tamamlananBardakRenkleri[i] || (i === 0 && bardakRenkler.length >= 3 ? bardakRenkler.slice(-3) : null);
      var bardakSvg = kokteylBardakSvgOlustur(i, palet);
      // Vitrin: bardaklar sırayla zıplayarak gelsin (CSS yoksa yine görünür).
      bardakSvg.classList.add('bardak-giris');
      bardakSvg.style.animationDelay = (0.25 + i * 0.12).toFixed(2) + 's';
      dom.sonucBardaklar.appendChild(bardakSvg);
    }
    if (sayiRozet) dom.sonucBardaklar.appendChild(sayiRozet);
  }

  function sonucZamanlayicilariTemizle() {
    for (var i = 0; i < sonucZamanlayicilar.length; i++) {
      clearTimeout(sonucZamanlayicilar[i]);
    }
    sonucZamanlayicilar = [];
  }

  // Tur sonu kutlaması: birkaç dalga konfeti + her bardak için minik fışkırma.
  function sonucKutlamasi(bardakAdet) {
    sonucZamanlayicilariTemizle();
    var dalgalar = [0, 650, 1400];
    for (var i = 0; i < dalgalar.length; i++) {
      (function (gecikme, yog) {
        sonucZamanlayicilar.push(setTimeout(function () {
          if (durum !== 'sonuc') return;
          efektCagir('konfetiPatlat', [vw, vh, yog]);
        }, gecikme));
      })(dalgalar[i], i === 0 ? 1.0 : 0.6);
    }
    var fiskirma = Math.min(6, bardakAdet);
    for (var j = 0; j < fiskirma; j++) {
      (function (k) {
        sonucZamanlayicilar.push(setTimeout(function () {
          if (durum !== 'sonuc') return;
          var hx = vw * (0.2 + 0.6 * ((k + 0.5) / fiskirma));
          if (global.EFEKT && typeof global.EFEKT.hediyePatlat === 'function') {
            efektCagir('hediyePatlat', [hx, vh * 0.72]);
          } else {
            efektCagir('komboPatlat', [hx, vh * 0.72, 3]);
          }
        }, 400 + k * 260));
      })(j);
    }
  }

  // --- İşaretçi & Klavye Girişleri ---

  function tuvalNoktasiAl(olay) {
    if (!dom.tuval) return { x: 0, y: 0 };
    var rect = dom.tuval.getBoundingClientRect();
    return {
      x: (olay.clientX || 0) - rect.left,
      y: (olay.clientY || 0) - rect.top
    };
  }

  function tumParmaklariBitir() {
    var anahtarlar = Object.keys(aktifPointerlar);
    for (var i = 0; i < anahtarlar.length; i++) {
      var k = anahtarlar[i];
      var id = aktifPointerlar[k] ? aktifPointerlar[k].id : k;
      delete aktifPointerlar[k];
      if (global.FIZIK && typeof global.FIZIK.pointerBitir === 'function') {
        guvenliCalistir('FIZIK.pointerBitir', function () {
          global.FIZIK.pointerBitir(id);
        });
      }
      if (global.EFEKT && typeof global.EFEKT.izTemizle === 'function') {
        guvenliCalistir('EFEKT.izTemizle', function () {
          global.EFEKT.izTemizle(id);
        });
      }
    }
  }

  function pointerDownIsle(e) {
    var n = tuvalNoktasiAl(e);
    var key = String(e.pointerId);
    aktifPointerlar[key] = {
      id: e.pointerId,
      x: n.x,
      y: n.y,
      t: performance.now()
    };

    try {
      if (dom.tuval && dom.tuval.setPointerCapture) {
        dom.tuval.setPointerCapture(e.pointerId);
      }
    } catch (_) {}

    if (durum !== 'oyun') return;

    if (global.FIZIK && typeof global.FIZIK.pointerBasla === 'function') {
      guvenliCalistir('FIZIK.pointerBasla', function () {
        global.FIZIK.pointerBasla(e.pointerId, n.x, n.y);
      });
    }
    if (global.EFEKT && typeof global.EFEKT.izNoktaEkle === 'function') {
      guvenliCalistir('EFEKT.izNoktaEkle', function () {
        global.EFEKT.izNoktaEkle(e.pointerId, n.x, n.y);
      });
    }
  }

  function pointerMoveIsle(e) {
    var key = String(e.pointerId);
    var kayit = aktifPointerlar[key];
    if (!kayit) return;
    if (durum !== 'oyun') return;

    var olaylar = (typeof e.getCoalescedEvents === 'function') ? e.getCoalescedEvents() : null;
    if (!olaylar || !olaylar.length) {
      olaylar = [e];
    }

    for (var i = 0; i < olaylar.length; i++) {
      var pt = tuvalNoktasiAl(olaylar[i]);
      var simdiMs = performance.now();
      var dx = pt.x - kayit.x;
      var dy = pt.y - kayit.y;
      var dist = Math.hypot(dx, dy);
      var dtSn = Math.max(0.004, (simdiMs - kayit.t) / 1000);
      var hiz = dist / dtSn;

      kayit.x = pt.x;
      kayit.y = pt.y;
      kayit.t = simdiMs;

      if (global.FIZIK && typeof global.FIZIK.pointerHareket === 'function') {
        guvenliCalistir('FIZIK.pointerHareket', function () {
          global.FIZIK.pointerHareket(e.pointerId, pt.x, pt.y);
        });
      }
      if (global.EFEKT && typeof global.EFEKT.izNoktaEkle === 'function') {
        guvenliCalistir('EFEKT.izNoktaEkle', function () {
          global.EFEKT.izNoktaEkle(e.pointerId, pt.x, pt.y);
        });
      }
      if (dist > 14 && hiz > 420) {
        sesCal('kilic', hiz);
      }
    }
  }

  function pointerUpIsle(e) {
    var key = String(e.pointerId);
    if (!aktifPointerlar[key]) return;
    delete aktifPointerlar[key];

    try {
      if (dom.tuval && dom.tuval.hasPointerCapture && dom.tuval.hasPointerCapture(e.pointerId)) {
        dom.tuval.releasePointerCapture(e.pointerId);
      }
    } catch (_) {}

    if (global.FIZIK && typeof global.FIZIK.pointerBitir === 'function') {
      guvenliCalistir('FIZIK.pointerBitir', function () {
        global.FIZIK.pointerBitir(e.pointerId);
      });
    }
    if (global.EFEKT && typeof global.EFEKT.izTemizle === 'function') {
      guvenliCalistir('EFEKT.izTemizle', function () {
        global.EFEKT.izTemizle(e.pointerId);
      });
    }
  }

  function klavyeIsle(e) {
    var tus = e.key;
    if (tus === 'Escape' || tus === 'p' || tus === 'P') {
      if (durum === 'oyun') {
        e.preventDefault();
        molaAc();
      } else if (durum === 'mola') {
        e.preventDefault();
        molaKapat();
      }
      return;
    }

    if (tus === 'Enter' || tus === ' ') {
      var hedef = e.target;
      if (hedef && hedef.closest && hedef.closest('button')) {
        return;
      }
      if (durum === 'baslik' || durum === 'sonuc') {
        e.preventDefault();
        baslat();
      }
    }
  }

  // --- Ana Oyun Akışı ---

  function oyunuBitir() {
    if (durum === 'sonuc') return;
    durum = 'sonuc';
    tumParmaklariBitir();

    var yeniRekor = puan > turBasiRekor && puan > 0;
    if (puan > rekor) {
      rekor = puan;
      depoYaz(REKOR_ANAHTAR, rekor);
    }

    hudGuncelle(true);

    if (dom.sonucPuan) {
      dom.sonucPuan.textContent = String(puan);
    }
    if (dom.sonucYeniRekor) {
      dom.sonucYeniRekor.classList.toggle('gizli', !yeniRekor);
    }
    guvenliCalistir('sonucBardaklariniCiz', sonucBardaklariniCiz);
    ekranGoster('sonuc');

    aktifIz = SABIT_IZ;
    efektCagir('izSec', [SABIT_IZ]);
    guvenliCalistir('sonucKutlamasi', function () {
      sonucKutlamasi(Math.max(1, bardakSeviye));
    });
    sahneHookCagir('bardakSevinTetikle');
    sahneFezaPoz('alkis');

    if (!sessizMi() && global.SES) {
      if (typeof global.SES.muzikDurdur === 'function') {
        guvenliCalistir('SES.muzikDurdur', function () {
          global.SES.muzikDurdur();
        });
      }
      sesTempoAyarla(1.0);
      sesCal('zafer');
      sesKonus('bitis', true);
    }
  }

  function baslat() {
    tuvalBoyutlandir();
    tumParmaklariBitir();

    durum = 'oyun';
    puan = 0;
    turBasiRekor = rekor;
    toplamSure = bayraklar.sure;
    kalanSure = toplamSure;
    bardakSeviye = 0;
    bardakDoluluk = 0;
    bardakRenkler = [];
    tamamlananBardakRenkleri = [];
    komboCosku = 0;
    sonTempo = 1.0;
    sonZaman = performance.now();
    sonucZamanlayicilariTemizle();
    sonKonusmaMs = -1e9;
    hediyeBitisMs = 0;
    for (var ozAd in ozelSayac) {
      if (Object.prototype.hasOwnProperty.call(ozelSayac, ozAd)) ozelSayac[ozAd] = 0;
    }

    ekranGoster('oyun');

    if (global.SAHNE && typeof global.SAHNE.sifirla === 'function') {
      guvenliCalistir('SAHNE.sifirla', function () {
        global.SAHNE.sifirla();
      });
    }
    if (global.EFEKT && typeof global.EFEKT.sifirla === 'function') {
      guvenliCalistir('EFEKT.sifirla', function () {
        global.EFEKT.sifirla();
      });
    }
    izSec(aktifIz);

    if (global.FIZIK && typeof global.FIZIK.baslat === 'function') {
      guvenliCalistir('FIZIK.baslat', function () {
        global.FIZIK.baslat({
          sure: toplamSure,
          oto: bayraklar.oto
        });
      });
    }

    hudGuncelle(true);

    if (!sessizMi() && global.SES) {
      if (typeof global.SES.muzikTempo === 'function') {
        guvenliCalistir('SES.muzikTempo', function () {
          global.SES.muzikTempo(1.0);
        });
      }
      if (typeof global.SES.muzikBaslat === 'function') {
        guvenliCalistir('SES.muzikBaslat', function () {
          global.SES.muzikBaslat();
        });
      }
      sesKonus('basla', true);
    }
  }

  function molaAc() {
    if (durum !== 'oyun') return;
    durum = 'mola';
    tumParmaklariBitir();
    ekranGoster('mola');
    if (global.SES && typeof global.SES.durdur === 'function') {
      guvenliCalistir('SES.durdur', function () {
        global.SES.durdur();
      });
    }
  }

  function molaKapat() {
    if (durum !== 'mola') return;
    durum = 'oyun';
    sonZaman = performance.now();
    ekranGoster('oyun');
    if (!sessizMi() && global.SES) {
      if (typeof global.SES.muzikTempo === 'function') {
        guvenliCalistir('SES.muzikTempo', function () {
          global.SES.muzikTempo(sonTempo);
        });
      }
      if (typeof global.SES.muzikBaslat === 'function') {
        guvenliCalistir('SES.muzikBaslat', function () {
          global.SES.muzikBaslat();
        });
      }
    }
  }

  function basligaDon() {
    durum = 'baslik';
    tumParmaklariBitir();
    sonucZamanlayicilariTemizle();
    kalanSure = toplamSure;
    komboCosku = 0;
    sonTempo = 1.0;

    if (global.SES && typeof global.SES.durdur === 'function') {
      guvenliCalistir('SES.durdur', function () {
        global.SES.durdur();
      });
    }
    if (global.SAHNE && typeof global.SAHNE.sifirla === 'function') {
      guvenliCalistir('SAHNE.sifirla', function () {
        global.SAHNE.sifirla();
      });
    }
    if (global.EFEKT && typeof global.EFEKT.sifirla === 'function') {
      guvenliCalistir('EFEKT.sifirla', function () {
        global.EFEKT.sifirla();
      });
    }

    ekranGoster('baslik');
    hudGuncelle(true);
  }

  function izSec() {
    aktifIz = SABIT_IZ;
    if (global.EFEKT && typeof global.EFEKT.izSec === 'function') {
      guvenliCalistir('EFEKT.izSec', function () {
        global.EFEKT.izSec(SABIT_IZ);
      });
    }
    return SABIT_IZ;
  }

  function testMeyveFirlat(tip) {
    tuvalBoyutlandir();
    if (durum === 'mola') {
      molaKapat();
    } else if (durum !== 'oyun') {
      baslat();
    }
    if (global.FIZIK && typeof global.FIZIK.testMeyveFirlat === 'function') {
      return guvenliCalistir('FIZIK.testMeyveFirlat', function () {
        return global.FIZIK.testMeyveFirlat(tip, vw, vh);
      });
    }
    return null;
  }

  function bilgi() {
    var fd = fizikDurumGuvenliAl();
    var ozKopya = {};
    for (var k in ozelSayac) {
      if (Object.prototype.hasOwnProperty.call(ozelSayac, k)) ozKopya[k] = ozelSayac[k];
    }
    return {
      dondurmaOran: Number(fd.dondurmaOran) || 0,
      atesOran: Number(fd.atesOran) || 0,
      ozelSayac: ozKopya,
      konusmaSayisi: konusmaSayisi,
      bardakAdet: tamamlananBardakRenkleri.length,
      durum: durum,
      puan: puan,
      rekor: rekor,
      kalanSure: kalanSure,
      bardakSeviye: bardakSeviye,
      bardakDoluluk: bardakDoluluk,
      aktifIz: aktifIz,
      oto: bayraklar.oto,
      sessiz: sessizMi(),
      fps: olculenFps,
      hatalar: hatalar.slice(),
      fizik: fd
    };
  }

  // --- ProMotion 60fps / 120Hz Kare Döngüsü ---

  function sahneCiz() {
    if (!ctx || vw <= 0 || vh <= 0) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (global.SAHNE && typeof global.SAHNE.cizArkaPlan === 'function') {
      guvenliCalistir('SAHNE.cizArkaPlan', function () {
        global.SAHNE.cizArkaPlan(ctx, vw, vh, zaman);
      });
    } else {
      ctx.fillStyle = '#AEE4FF';
      ctx.fillRect(0, 0, vw, vh);
    }

    if (global.EFEKT && typeof global.EFEKT.cizArkaLekeler === 'function') {
      guvenliCalistir('EFEKT.cizArkaLekeler', function () {
        global.EFEKT.cizArkaLekeler(ctx);
      });
    }

    if (durum !== 'baslik' && global.FIZIK && typeof global.FIZIK.ciz === 'function') {
      guvenliCalistir('FIZIK.ciz', function () {
        global.FIZIK.ciz(ctx, vw, vh, zaman);
      });
    }

    if (global.SAHNE && typeof global.SAHNE.cizOnPlan === 'function') {
      guvenliCalistir('SAHNE.cizOnPlan', function () {
        global.SAHNE.cizOnPlan(ctx, vw, vh, zaman);
      });
    }

    if (global.EFEKT && typeof global.EFEKT.cizUstEfektler === 'function') {
      guvenliCalistir('EFEKT.cizUstEfektler', function () {
        global.EFEKT.cizUstEfektler(ctx, vw, vh, zaman);
      });
    }
  }

  function dongu(simdi) {
    rafId = global.requestAnimationFrame(dongu);

    if (!sonZaman) sonZaman = simdi;
    var hamDt = (simdi - sonZaman) / 1000;
    sonZaman = simdi;
    if (!isFinite(hamDt) || hamDt < 0) hamDt = 0.016;

    fpsSayac += 1;
    fpsSure += hamDt;
    if (fpsSure >= 0.5) {
      olculenFps = Math.max(1, Math.round(fpsSayac / fpsSure));
      fpsSayac = 0;
      fpsSure = 0;
    }

    var frameDt = Math.min(0.05, hamDt);
    var fizikDurum = null;

    if (durum === 'oyun') {
      var simDt = frameDt * bayraklar.hiz;
      kalanSure = Math.max(0, kalanSure - simDt);

      var adimSayisi = Math.max(1, Math.ceil(simDt / 0.02));
      var adimDt = simDt / adimSayisi;

      for (var i = 0; i < adimSayisi; i++) {
        zaman += adimDt;
        komboCosku = Math.max(0, komboCosku - adimDt * 1.15);

        if (global.FIZIK && typeof global.FIZIK.guncelle === 'function') {
          guvenliCalistir('FIZIK.guncelle', function () {
            global.FIZIK.guncelle(adimDt, vw, vh);
          });
        }
        if (global.EFEKT && typeof global.EFEKT.guncelle === 'function') {
          guvenliCalistir('EFEKT.guncelle', function () {
            global.EFEKT.guncelle(adimDt);
          });
        }

        fizikDurum = fizikDurumGuvenliAl();
        if (global.SAHNE && typeof global.SAHNE.guncelle === 'function') {
          var modDurum = sahneModDurumuAl(fizikDurum);
          guvenliCalistir('SAHNE.guncelle', function () {
            global.SAHNE.guncelle(adimDt, modDurum);
          });
        }
      }

      if (fizikDurum) {
        izModGuncelle(fizikDurum);
        if ((Number(fizikDurum.atesOran) || 0) > 0.02) {
          sesTempoAyarla(1.15);
        } else if (fizikDurum.yagmurOran > 0.05 || (Number(fizikDurum.dondurmaOran) || 0) > 0.02) {
          sesTempoAyarla(1.22);
        } else if (fizikDurum.buzOran > 0.05) {
          sesTempoAyarla(0.72);
        } else {
          sesTempoAyarla(1.0);
        }
      }

      hudGuncelle(false, fizikDurum);

      if (kalanSure <= 0) {
        oyunuBitir();
      }
    } else if (durum === 'sonuc' || durum === 'baslik') {
      zaman += frameDt;
      if (global.EFEKT && typeof global.EFEKT.guncelle === 'function') {
        guvenliCalistir('EFEKT.guncelle', function () {
          global.EFEKT.guncelle(frameDt);
        });
      }
      if (global.SAHNE && typeof global.SAHNE.guncelle === 'function') {
        var pasifMod = sahneModDurumuAl({ yagmurOran: 0, buzOran: 0, devAktif: false, dondurmaOran: 0, atesOran: 0 });
        guvenliCalistir('SAHNE.guncelle', function () {
          global.SAHNE.guncelle(frameDt, pasifMod);
        });
      }
    }

    sahneCiz();
  }

  // --- Olay Bağlama & Başlatma ---

  function olaylariBagla() {
    if (dom.btnBasla) {
      dom.btnBasla.addEventListener('click', function () {
        baslat();
      });
    }

    if (dom.btnSes) {
      dom.btnSes.addEventListener('click', function () {
        if (bayraklar.sessiz) {
          if (global.SES && typeof global.SES.sesAyar === 'function') {
            guvenliCalistir('SES.sesAyar', function () {
              global.SES.sesAyar(false);
            });
          }
          sesDurumSenkronla();
          return;
        }
        if (global.SES && typeof global.SES.sesAyar === 'function') {
          guvenliCalistir('SES.sesAyar', function () {
            global.SES.sesAyar();
          });
        }
        sesDurumSenkronla();
      });
    }

    if (dom.btnMola) {
      dom.btnMola.addEventListener('click', function () {
        molaAc();
      });
    }
    if (dom.btnMolaDevam) {
      dom.btnMolaDevam.addEventListener('click', function () {
        molaKapat();
      });
    }
    if (dom.btnMolaYeniden) {
      dom.btnMolaYeniden.addEventListener('click', function () {
        baslat();
      });
    }
    if (dom.btnMolaEv) {
      dom.btnMolaEv.addEventListener('click', function () {
        basligaDon();
      });
    }
    if (dom.btnTekrar) {
      dom.btnTekrar.addEventListener('click', function () {
        baslat();
      });
    }
    if (dom.btnSonucEv) {
      dom.btnSonucEv.addEventListener('click', function () {
        basligaDon();
      });
    }

    if (dom.tuval) {
      dom.tuval.addEventListener('pointerdown', pointerDownIsle);
      dom.tuval.addEventListener('pointermove', pointerMoveIsle);
      dom.tuval.addEventListener('pointerup', pointerUpIsle);
      dom.tuval.addEventListener('pointercancel', pointerUpIsle);
    }

    global.addEventListener('keydown', klavyeIsle);
    global.addEventListener('load', tuvalBoyutlandir);
    global.addEventListener('resize', tuvalBoyutlandir);
    global.addEventListener('orientationchange', tuvalBoyutlandir);
    if (global.visualViewport && global.visualViewport.addEventListener) {
      global.visualViewport.addEventListener('resize', tuvalBoyutlandir);
    }
    global.addEventListener('blur', tumParmaklariBitir);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        tumParmaklariBitir();
      } else {
        sonZaman = performance.now();
      }
    });

    global.addEventListener('error', function (e) {
      if (e && e.message) {
        hataKaydet('window', e.message + (e.filename ? ' @' + String(e.filename).split('/').pop() + ':' + e.lineno : ''));
      }
    });
    global.addEventListener('unhandledrejection', function (e) {
      var r = e && e.reason;
      var msg = (r && r.message) ? r.message : String(r);
      // Tarayıcının otomatik ses oynatma engeli hata sayılmaz.
      if (/play\(\)|NotAllowedError|AbortError|interrupted/i.test(msg)) return;
      hataKaydet('promise', msg);
    });
  }

  function kurulum() {
    domTopla();
    tuvalBoyutlandir();

    if (global.MEYVELER && typeof global.MEYVELER.kur === 'function') {
      guvenliCalistir('MEYVELER.kur', function () {
        global.MEYVELER.kur();
      });
    }
    if (global.SAHNE && typeof global.SAHNE.kur === 'function') {
      guvenliCalistir('SAHNE.kur', function () {
        global.SAHNE.kur();
      });
    }

    fizikKur();
    olaylariBagla();

    if (bayraklar.sessiz && global.SES && typeof global.SES.sesAyar === 'function') {
      guvenliCalistir('SES.sesAyar', function () {
        global.SES.sesAyar(false);
      });
    }
    sesDurumSenkronla();
    izSec(aktifIz);
    hudGuncelle(true);

    if (bayraklar.atla) {
      baslat();
    } else {
      ekranGoster('baslik');
    }

    sonZaman = performance.now();
    if (!rafId && typeof global.requestAnimationFrame === 'function') {
      rafId = global.requestAnimationFrame(dongu);
    }
  }

  global.OYUN = {
    baslat: baslat,
    molaAc: molaAc,
    molaKapat: molaKapat,
    basligaDon: basligaDon,
    izSec: izSec,
    testMeyveFirlat: testMeyveFirlat,
    bilgi: bilgi
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', kurulum);
    } else {
      kurulum();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
