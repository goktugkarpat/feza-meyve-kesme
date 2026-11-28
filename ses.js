/* global window, document, Audio, AudioContext, webkitAudioContext, URLSearchParams */
(function (global) {
  'use strict';

  var ZORUNLU_SESSIZ = (function () {
    try {
      var qs = (global.location && global.location.search) || '';
      if (!qs) return false;
      if (typeof URLSearchParams === 'function') {
        var p = new URLSearchParams(qs);
        if (!p.has('sessiz')) return false;
        var deger = p.get('sessiz');
        return deger === '' || deger === '1' || deger === 'true';
      }
      return /(?:^|[?&])sessiz(?:=(?:1|true))?(?:&|$)/i.test(qs);
    } catch (_) {
      return false;
    }
  })();

  var KATEGORILER = {
    basla: ['basla_1', 'basla_2', 'basla_3'],
    kombo: ['kombo_1', 'kombo_2', 'kombo_3', 'kombo_4', 'kombo_5', 'kombo_6', 'kombo_7'],
    gokkusagi: ['gokkusagi_1', 'gokkusagi_2'],
    dondurma: ['dondurma_1', 'dondurma_2'],
    ates: ['ates_1', 'ates_2'],
    hediye: ['hediye_1', 'hediye_2'],
    buz: ['buz_1', 'buz_2'],
    dev_karpuz: ['dev_karpuz_1', 'dev_karpuz_2'],
    bardak: ['bardak_1', 'bardak_2', 'bardak_3'],
    kopuk: ['kopuk_1', 'kopuk_2'],
    bitis: ['bitis_1', 'bitis_2', 'bitis_3', 'bitis_4']
  };

  var KATEGORI_ESLESTIR = {
    basla: 'basla',
    kombo: 'kombo',
    gokkusagi: 'gokkusagi',
    buz: 'buz',
    dev_karpuz: 'dev_karpuz',
    devKarpuz: 'dev_karpuz',
    dev: 'dev_karpuz',
    bardak: 'bardak',
    kopuk: 'kopuk',
    baloncuk: 'kopuk',
    bitis: 'bitis',
    zafer: 'bitis',
    dondurma: 'dondurma',
    ates: 'ates',
    hediye: 'hediye'
  };

  var KATEGORI_BEKLEME_MS = {
    basla: 0,
    bitis: 0,
    kombo: 9000,
    gokkusagi: 7500,
    buz: 7500,
    dev_karpuz: 7500,
    bardak: 6500,
    kopuk: 11000,
    dondurma: 7500,
    ates: 7500,
    hediye: 7000
  };

  var ONCELIKLI_KATEGORI = {
    basla: true,
    bitis: true
  };

  var SESLER_LISTESI = [
    'basla_1', 'basla_2', 'basla_3',
    'kombo_1', 'kombo_2', 'kombo_3', 'kombo_4', 'kombo_5', 'kombo_6', 'kombo_7',
    'gokkusagi_1', 'gokkusagi_2',
    'dondurma_1', 'dondurma_2',
    'ates_1', 'ates_2',
    'hediye_1', 'hediye_2',
    'buz_1', 'buz_2',
    'dev_karpuz_1', 'dev_karpuz_2',
    'bardak_1', 'bardak_2', 'bardak_3',
    'kopuk_1', 'kopuk_2',
    'bitis_1', 'bitis_2', 'bitis_3', 'bitis_4'
  ];

  // Ses durumu
  var sessiz = ZORUNLU_SESSIZ;
  var ctx = null;
  var masterGain = null;
  var compressor = null;
  var sfxGain = null;
  var muzikMasterGain = null;
  var muzikDuckGain = null;
  var gurultuBuffer = null;
  var uyandirmaDinleyiciKuruldu = false;
  var iosSessizTamponCalindi = false;

  // Konuşma durumu
  var konusEl = null;
  var konusAktif = false;
  var konusSayac = 0;
  var konusBitisZamanlayici = null;
  var sonKategoriZaman = {};
  var sonGlobalKonusmaMs = 0;
  var sonSecilenKlip = {};
  var torbaKuyruk = {};

  // Müzik zamanlayıcı durumu
  var muzikCalisiyor = false;
  var muzikIstendi = false;
  var muzikTimer = null;
  var muzikSonrakiNotZaman = 0;
  var muzikAdim = 0;
  var tempoCarpani = 1.0;

  // Efekt hız sınırı
  var sonKilicSfxMs = 0;

  // ---------------------------------------------------------------------------
  // Yardımcılar
  // ---------------------------------------------------------------------------

  function simdiMs() {
    return Date.now ? Date.now() : new Date().getTime();
  }

  function sinirla(deger, min, max) {
    return deger < min ? min : (deger > max ? max : deger);
  }

  function rastgeleAralik(min, max) {
    return min + Math.random() * (max - min);
  }

  function gurultuUret(ac) {
    if (gurultuBuffer && gurultuBuffer.sampleRate === ac.sampleRate) {
      return gurultuBuffer;
    }
    var uzunluk = Math.floor(ac.sampleRate * 1.2);
    var buf = ac.createBuffer(1, uzunluk, ac.sampleRate);
    var data = buf.getChannelData(0);
    var son = 0;
    for (var i = 0; i < uzunluk; i++) {
      var beyaz = Math.random() * 2 - 1;
      // Hafif yumuşatılmış gürültü (ASMR sulu & ipeksi doku için daha doğal)
      son = son * 0.35 + beyaz * 0.65;
      data[i] = son;
    }
    gurultuBuffer = buf;
    return buf;
  }

  function kilitAcDinleyicileriKaldir() {
    if (!uyandirmaDinleyiciKuruldu || typeof document === 'undefined') return;
    uyandirmaDinleyiciKuruldu = false;
    var olaylar = ['pointerdown', 'touchstart', 'mousedown', 'keydown'];
    for (var i = 0; i < olaylar.length; i++) {
      document.removeEventListener(olaylar[i], ilkDokunmaKilidiAc, true);
    }
  }

  function ilkDokunmaKilidiAc() {
    if (ZORUNLU_SESSIZ || sessiz) return;
    var ac = ctxHazirla();
    if (!ac) return;
    if (!iosSessizTamponCalindi) {
      iosSessizTamponCalindi = true;
      try {
        var b = ac.createBuffer(1, 1, 22050);
        var src = ac.createBufferSource();
        src.buffer = b;
        src.connect(ac.destination);
        src.start(0);
      } catch (_) {}
    }
    if (ac.state === 'running') {
      kilitAcDinleyicileriKaldir();
    }
  }

  function kilitAcDinleyicileriKur() {
    if (ZORUNLU_SESSIZ || uyandirmaDinleyiciKuruldu || typeof document === 'undefined') return;
    uyandirmaDinleyiciKuruldu = true;
    var olaylar = ['pointerdown', 'touchstart', 'mousedown', 'keydown'];
    for (var i = 0; i < olaylar.length; i++) {
      document.addEventListener(olaylar[i], ilkDokunmaKilidiAc, true);
    }
  }

  function ctxHazirla() {
    if (ZORUNLU_SESSIZ || sessiz) return null;

    if (!ctx) {
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        ctx = new AudioCtx();
      } catch (_) {
        return null;
      }

      masterGain = ctx.createGain();
      masterGain.gain.value = 1.0;

      if (ctx.createDynamicsCompressor) {
        compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -14;
        compressor.knee.value = 18;
        compressor.ratio.value = 4;
        compressor.attack.value = 0.004;
        compressor.release.value = 0.14;
        masterGain.connect(compressor);
        compressor.connect(ctx.destination);
      } else {
        masterGain.connect(ctx.destination);
      }

      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.88;
      sfxGain.connect(masterGain);

      muzikDuckGain = ctx.createGain();
      muzikDuckGain.gain.value = 1.0;
      muzikDuckGain.connect(masterGain);

      muzikMasterGain = ctx.createGain();
      muzikMasterGain.gain.value = 0.25;
      muzikMasterGain.connect(muzikDuckGain);

      gurultuUret(ctx);
    }

    if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
      try {
        var p = ctx.resume();
        if (p && typeof p.catch === 'function') {
          p.catch(function () {});
        }
      } catch (_) {}
    }

    return ctx;
  }

  function muzikEgilimAyarla(konusuyorMu) {
    if (ZORUNLU_SESSIZ || !ctx || !muzikDuckGain) return;
    try {
      var t = ctx.currentTime;
      var hedef = konusuyorMu ? 0.30 : 1.0;
      var sure = konusuyorMu ? 0.14 : 0.38;
      muzikDuckGain.gain.cancelScheduledValues(t);
      muzikDuckGain.gain.setValueAtTime(muzikDuckGain.gain.value, t);
      muzikDuckGain.gain.linearRampToValueAtTime(hedef, t + sure);
    } catch (_) {}
  }

  // ---------------------------------------------------------------------------
  // Ses sentezi yardımcıları
  // ---------------------------------------------------------------------------

  function notaCal(ac, hedef, opts) {
    var t = opts.zaman || ac.currentTime;
    var sure = opts.sure || 0.22;
    var atak = opts.atak !== undefined ? opts.atak : 0.006;
    var kazanc = opts.kazanc !== undefined ? opts.kazanc : 0.2;
    var tip = opts.tip || 'sine';
    var frek = opts.frek || 440;

    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = tip;
    osc.frequency.setValueAtTime(frek, t);
    if (opts.bitisFrek) {
      if (opts.ustel) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.bitisFrek), t + sure);
      } else {
        osc.frequency.linearRampToValueAtTime(opts.bitisFrek, t + sure);
      }
    }

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(kazanc, t + atak);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + sure);

    osc.connect(gain);
    gain.connect(hedef);
    osc.start(t);
    osc.stop(t + sure + 0.02);
  }

  function gurultuCal(ac, hedef, opts) {
    var buf = gurultuUret(ac);
    var t = opts.zaman || ac.currentTime;
    var sure = opts.sure || 0.08;
    var atak = opts.atak !== undefined ? opts.atak : 0.004;
    var kazanc = opts.kazanc !== undefined ? opts.kazanc : 0.18;

    var src = ac.createBufferSource();
    src.buffer = buf;
    if (opts.hiz) {
      src.playbackRate.setValueAtTime(opts.hiz, t);
    }

    var filtre = ac.createBiquadFilter();
    filtre.type = opts.filtreTip || 'bandpass';
    filtre.frequency.setValueAtTime(opts.frek || 1500, t);
    if (opts.ortaFrek) {
      filtre.frequency.exponentialRampToValueAtTime(Math.max(40, opts.ortaFrek), t + sure * 0.45);
    }
    if (opts.bitisFrek) {
      filtre.frequency.exponentialRampToValueAtTime(Math.max(40, opts.bitisFrek), t + sure);
    }
    if (opts.q !== undefined) {
      filtre.Q.setValueAtTime(opts.q, t);
    }

    var gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(kazanc, t + atak);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + sure);

    src.connect(filtre);
    filtre.connect(gain);
    gain.connect(hedef);

    var ofset = Math.random() * Math.max(0.01, buf.duration - sure - 0.05);
    src.start(t, ofset, sure + 0.02);
  }

  // ---------------------------------------------------------------------------
  // Efektler: SES.cal(ad, guc)
  // ---------------------------------------------------------------------------

  // Arka arkaya kesimlerde perde neşeyle yükselir (pentatonik basamaklar)
  var KES_SERI_ADIM = [1.0, 1.122, 1.26, 1.498, 1.682, 2.0];
  var kesSeri = 0;
  var sonKesMs = 0;

  function sfxKes(ac, guc) {
    var t = ac.currentTime;
    var yogunluk = sinirla(guc !== undefined ? guc : 1.0, 0.7, 1.45);
    var simdi = simdiMs();
    kesSeri = (simdi - sonKesMs < 650) ? Math.min(kesSeri + 1, KES_SERI_ADIM.length - 1) : 0;
    sonKesMs = simdi;
    var seriCarpan = KES_SERI_ADIM[kesSeri];
    var p = rastgeleAralik(0.96, 1.05);

    // 0) Dolgun sulu gövde: yumuşak alçak "şlop"
    notaCal(ac, sfxGain, {
      zaman: t,
      sure: 0.13,
      atak: 0.003,
      kazanc: 0.20 * yogunluk,
      tip: 'sine',
      frek: 150 * p,
      bitisFrek: 70 * p,
      ustel: true
    });
    gurultuCal(ac, sfxGain, {
      zaman: t + 0.012,
      sure: 0.16,
      atak: 0.01,
      kazanc: 0.13 * yogunluk,
      filtreTip: 'lowpass',
      frek: 1700,
      bitisFrek: 500,
      q: 1.4
    });

    // 6) Neşeli yükselen damla notası (seri arttıkça tizleşir)
    notaCal(ac, sfxGain, {
      zaman: t + 0.05,
      sure: 0.12,
      atak: 0.004,
      kazanc: 0.09 * yogunluk,
      tip: 'sine',
      frek: 660 * seriCarpan,
      bitisFrek: 990 * seriCarpan,
      ustel: true
    });
    p = p * (1 + kesSeri * 0.035);

    // 1) Keskin kabuk çıtırtısı (bıçak girişi)
    gurultuCal(ac, sfxGain, {
      zaman: t,
      sure: 0.048,
      atak: 0.002,
      kazanc: 0.24 * yogunluk,
      filtreTip: 'bandpass',
      frek: 2100 * p,
      bitisFrek: 4400 * p,
      q: 2.1
    });

    // 2) Sulu meyve fışkırması
    gurultuCal(ac, sfxGain, {
      zaman: t + 0.008,
      sure: 0.095,
      atak: 0.006,
      kazanc: 0.20 * yogunluk,
      filtreTip: 'bandpass',
      frek: 950 * p,
      ortaFrek: 2650 * p,
      bitisFrek: 720 * p,
      q: 3.0
    });

    // 3) Parlak sulu pıtırtı (watery ASMR pop)
    notaCal(ac, sfxGain, {
      zaman: t + 0.004,
      sure: 0.068,
      atak: 0.003,
      kazanc: 0.22 * yogunluk,
      tip: 'sine',
      frek: 290 * p,
      bitisFrek: 720 * p,
      ustel: true
    });

    // 4) İkinci minik su damlası pıtı
    notaCal(ac, sfxGain, {
      zaman: t + 0.032,
      sure: 0.052,
      atak: 0.003,
      kazanc: 0.11 * yogunluk,
      tip: 'sine',
      frek: 760 * p,
      bitisFrek: 1380 * p,
      ustel: true
    });

    // 5) Tok meyve gövde darbesi
    notaCal(ac, sfxGain, {
      zaman: t,
      sure: 0.07,
      atak: 0.002,
      kazanc: 0.17 * yogunluk,
      tip: 'triangle',
      frek: 185 * p,
      bitisFrek: 78 * p,
      ustel: true
    });
  }

  function sfxKilic(ac, guc) {
    var simdi = simdiMs();
    if (simdi - sonKilicSfxMs < 65) return;
    sonKilicSfxMs = simdi;

    var t = ac.currentTime;
    var hizOlcegi = 1.0;
    if (typeof guc === 'number' && !isNaN(guc)) {
      hizOlcegi = guc > 10 ? sinirla(0.72 + guc / 1500, 0.72, 1.65) : sinirla(guc, 0.72, 1.65);
    }

    // İpeksi havadar kılıç vızıltısı
    gurultuCal(ac, sfxGain, {
      zaman: t,
      sure: 0.135,
      atak: 0.015,
      kazanc: 0.14 * sinirla(0.8 + (hizOlcegi - 0.7) * 0.4, 0.75, 1.25),
      filtreTip: 'bandpass',
      frek: 560 * hizOlcegi,
      ortaFrek: 1950 * hizOlcegi,
      bitisFrek: 820 * hizOlcegi,
      q: 1.9
    });

    // Hafif sihirli hava tonu
    notaCal(ac, sfxGain, {
      zaman: t + 0.008,
      sure: 0.11,
      atak: 0.012,
      kazanc: 0.055,
      tip: 'sine',
      frek: 340 * hizOlcegi,
      bitisFrek: 580 * hizOlcegi,
      ustel: true
    });
  }

  function sfxKombo(ac, guc) {
    var t = ac.currentTime;
    var adet = sinirla(Math.round(guc || 3), 2, 9);
    var arpejNotalar = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51, 1567.98];
    var baslangicIdx = adet >= 5 ? 1 : 0;
    var notaSayisi = Math.min(6, adet + 1);

    for (var i = 0; i < notaSayisi; i++) {
      var frek = arpejNotalar[Math.min(arpejNotalar.length - 1, baslangicIdx + i)];
      var nt = t + i * 0.044;
      // Arp / glockenspiel gövdesi
      notaCal(ac, sfxGain, {
        zaman: nt,
        sure: 0.28,
        atak: 0.004,
        kazanc: 0.15,
        tip: 'triangle',
        frek: frek
      });
      // Kristal üst armonik
      notaCal(ac, sfxGain, {
        zaman: nt,
        sure: 0.22,
        atak: 0.003,
        kazanc: 0.075,
        tip: 'sine',
        frek: frek * 2
      });
    }
  }

  function sfxBuz(ac) {
    var t = ac.currentTime;
    var kristaller = [1318.51, 1567.98, 1975.53, 2349.32, 2637.02, 3135.96];
    for (var i = 0; i < kristaller.length; i++) {
      var nt = t + i * 0.048;
      var f = kristaller[i];
      notaCal(ac, sfxGain, {
        zaman: nt,
        sure: 0.48,
        atak: 0.005,
        kazanc: 0.095,
        tip: 'sine',
        frek: f
      });
      // İnce buz titreşimi için hafif detune eşlikçi
      notaCal(ac, sfxGain, {
        zaman: nt,
        sure: 0.45,
        atak: 0.008,
        kazanc: 0.055,
        tip: 'sine',
        frek: f + 3.5
      });
    }

    // Serin kar esintisi
    gurultuCal(ac, sfxGain, {
      zaman: t,
      sure: 0.36,
      atak: 0.04,
      kazanc: 0.075,
      filtreTip: 'highpass',
      frek: 3400,
      bitisFrek: 5800,
      q: 0.9
    });
  }

  function sfxGokkusagi(ac) {
    var t = ac.currentTime;
    // Işıltılı Major-9 peri arp fanfarı (C5-E5-G5-B5-D6-E6-G6-B6-C7)
    var periler = [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51, 1567.98, 1975.53, 2093.00];
    for (var i = 0; i < periler.length; i++) {
      var nt = t + i * 0.036;
      notaCal(ac, sfxGain, {
        zaman: nt,
        sure: 0.38,
        atak: 0.004,
        kazanc: 0.13,
        tip: 'triangle',
        frek: periler[i]
      });
      notaCal(ac, sfxGain, {
        zaman: nt,
        sure: 0.30,
        atak: 0.003,
        kazanc: 0.06,
        tip: 'sine',
        frek: periler[i] * 2
      });
    }

    // Sıcak parıldayan akor halısı
    var akor = [523.25, 783.99, 1174.66];
    for (var j = 0; j < akor.length; j++) {
      notaCal(ac, sfxGain, {
        zaman: t + 0.14,
        sure: 0.65,
        atak: 0.06,
        kazanc: 0.065,
        tip: 'sine',
        frek: akor[j]
      });
    }
  }

  function sfxDevVurus(ac, guc) {
    var t = ac.currentTime;
    var idx = sinirla(Math.round(guc || 1), 1, 8) - 1;
    // Yükselen pentatonik marimba gamı (1..8 vuruş)
    var gam = [329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 1046.50];
    var frek = gam[idx];

    // Ahşap marimba vuruşu
    notaCal(ac, sfxGain, {
      zaman: t,
      sure: 0.24,
      atak: 0.003,
      kazanc: 0.24,
      tip: 'sine',
      frek: frek
    });
    // Marimba tokmak üst tınısı
    notaCal(ac, sfxGain, {
      zaman: t,
      sure: 0.035,
      atak: 0.002,
      kazanc: 0.12,
      tip: 'triangle',
      frek: frek * 3.98
    });
    // Yükseldikçe parlayan zil oktavı
    notaCal(ac, sfxGain, {
      zaman: t + 0.006,
      sure: 0.22,
      atak: 0.004,
      kazanc: 0.07 + idx * 0.012,
      tip: 'sine',
      frek: frek * 2
    });

    // Sulu tok karpuz darbesi
    notaCal(ac, sfxGain, {
      zaman: t,
      sure: 0.11,
      atak: 0.002,
      kazanc: 0.25,
      tip: 'sine',
      frek: 165,
      bitisFrek: 62,
      ustel: true
    });
    gurultuCal(ac, sfxGain, {
      zaman: t + 0.005,
      sure: 0.065,
      atak: 0.004,
      kazanc: 0.14,
      filtreTip: 'bandpass',
      frek: 1100,
      bitisFrek: 2200,
      q: 2.4
    });
  }

  function sfxDevPatla(ac) {
    var t = ac.currentTime;

    // Büyük neşeli pinyata / dev karpuz patlaması
    notaCal(ac, sfxGain, {
      zaman: t,
      sure: 0.24,
      atak: 0.002,
      kazanc: 0.34,
      tip: 'sine',
      frek: 220,
      bitisFrek: 52,
      ustel: true
    });
    gurultuCal(ac, sfxGain, {
      zaman: t,
      sure: 0.17,
      atak: 0.003,
      kazanc: 0.28,
      filtreTip: 'bandpass',
      frek: 950,
      ortaFrek: 2600,
      bitisFrek: 700,
      q: 1.3
    });

    // Üçlü sulu damla şöleni
    var damlalar = [
      { dt: 0.035, f1: 380, f2: 880 },
      { dt: 0.085, f1: 480, f2: 1120 },
      { dt: 0.14, f1: 600, f2: 1380 }
    ];
    for (var i = 0; i < damlalar.length; i++) {
      notaCal(ac, sfxGain, {
        zaman: t + damlalar[i].dt,
        sure: 0.075,
        atak: 0.003,
        kazanc: 0.16,
        tip: 'sine',
        frek: damlalar[i].f1,
        bitisFrek: damlalar[i].f2,
        ustel: true
      });
    }

    // Yıldız yağmuru akoru
    var yildizlar = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98, 2093.00];
    for (var j = 0; j < yildizlar.length; j++) {
      var yt = t + 0.04 + j * 0.042;
      notaCal(ac, sfxGain, {
        zaman: yt,
        sure: 0.45,
        atak: 0.004,
        kazanc: 0.14,
        tip: 'triangle',
        frek: yildizlar[j]
      });
      notaCal(ac, sfxGain, {
        zaman: yt,
        sure: 0.36,
        atak: 0.004,
        kazanc: 0.07,
        tip: 'sine',
        frek: yildizlar[j] * 2
      });
    }
  }

  function sfxKopuk(ac) {
    var t = ac.currentTime;
    var p = rastgeleAralik(0.92, 1.14);

    // Sevimli çizgi film "boing-pıt" sabun köpüğü
    notaCal(ac, sfxGain, {
      zaman: t,
      sure: 0.085,
      atak: 0.003,
      kazanc: 0.24,
      tip: 'sine',
      frek: 340 * p,
      bitisFrek: 1120 * p,
      ustel: true
    });

    // Köpük patlama pıtı
    gurultuCal(ac, sfxGain, {
      zaman: t + 0.045,
      sure: 0.024,
      atak: 0.002,
      kazanc: 0.16,
      filtreTip: 'highpass',
      frek: 2800,
      q: 1.2
    });
    notaCal(ac, sfxGain, {
      zaman: t + 0.048,
      sure: 0.065,
      atak: 0.002,
      kazanc: 0.12,
      tip: 'sine',
      frek: 1320 * p,
      bitisFrek: 1760 * p,
      ustel: true
    });
  }

  function sfxBardakDoldu(ac) {
    var t = ac.currentTime;

    // Köpüklü meyve suyu dökülme baloncukları
    var kabarciklar = [
      { dt: 0.00, f1: 380, f2: 560 },
      { dt: 0.05, f1: 450, f2: 650 },
      { dt: 0.10, f1: 520, f2: 750 },
      { dt: 0.15, f1: 600, f2: 860 },
      { dt: 0.20, f1: 700, f2: 1020 }
    ];
    for (var i = 0; i < kabarciklar.length; i++) {
      notaCal(ac, sfxGain, {
        zaman: t + kabarciklar[i].dt,
        sure: 0.065,
        atak: 0.003,
        kazanc: 0.16,
        tip: 'sine',
        frek: kabarciklar[i].f1,
        bitisFrek: kabarciklar[i].f2,
        ustel: true
      });
    }

    // Neşeli zafer zili (G5 - B5 - D6 - G6)
    var ziller = [783.99, 987.77, 1174.66, 1567.98];
    for (var j = 0; j < ziller.length; j++) {
      var zt = t + 0.21 + j * 0.065;
      notaCal(ac, sfxGain, {
        zaman: zt,
        sure: j === ziller.length - 1 ? 0.52 : 0.30,
        atak: 0.004,
        kazanc: 0.17,
        tip: 'triangle',
        frek: ziller[j]
      });
      notaCal(ac, sfxGain, {
        zaman: zt,
        sure: 0.34,
        atak: 0.003,
        kazanc: 0.08,
        tip: 'sine',
        frek: ziller[j] * 2
      });
    }
  }

  function sfxZafer(ac) {
    var t = ac.currentTime;
    // Tropikal bahçe kutlama fanfarı
    var melodi = [
      { dt: 0.00, f: 523.25, sure: 0.16 }, // C5
      { dt: 0.09, f: 659.25, sure: 0.16 }, // E5
      { dt: 0.18, f: 783.99, sure: 0.18 }, // G5
      { dt: 0.27, f: 1046.50, sure: 0.24 }, // C6
      { dt: 0.41, f: 783.99, sure: 0.14 }, // G5
      { dt: 0.50, f: 880.00, sure: 0.15 }, // A5
      { dt: 0.60, f: 1046.50, sure: 0.65 } // C6
    ];

    for (var i = 0; i < melodi.length; i++) {
      var m = melodi[i];
      var nt = t + m.dt;
      notaCal(ac, sfxGain, {
        zaman: nt,
        sure: m.sure,
        atak: 0.005,
        kazanc: 0.19,
        tip: 'triangle',
        frek: m.f
      });
      notaCal(ac, sfxGain, {
        zaman: nt,
        sure: m.sure * 0.85,
        atak: 0.004,
        kazanc: 0.09,
        tip: 'sine',
        frek: m.f * 2
      });
    }

    // Parıltılı final akoru
    var finalAkor = [1046.50, 1318.51, 1567.98, 2093.00];
    for (var j = 0; j < finalAkor.length; j++) {
      notaCal(ac, sfxGain, {
        zaman: t + 0.60 + j * 0.025,
        sure: 0.72,
        atak: 0.008,
        kazanc: 0.09,
        tip: 'sine',
        frek: finalAkor[j]
      });
    }
  }

  function sfxDondurma(ac) {
    var t = ac.currentTime;
    // Dondurma arabası çıngırağı: tatlı çan melodisi (E6-G6-C7-G6-E7)
    var cingirak = [1318.51, 1567.98, 2093.00, 1567.98, 2637.02];
    for (var i = 0; i < cingirak.length; i++) {
      var nt = t + i * 0.085;
      var f = cingirak[i];
      // Çan gövdesi
      notaCal(ac, sfxGain, { zaman: nt, sure: 0.42, atak: 0.003, kazanc: 0.12, tip: 'sine', frek: f });
      // Çan inharmonik tınısı (zil parıltısı)
      notaCal(ac, sfxGain, { zaman: nt, sure: 0.22, atak: 0.002, kazanc: 0.045, tip: 'sine', frek: f * 2.76 });
      // Yumuşak alt oktav
      notaCal(ac, sfxGain, { zaman: nt, sure: 0.3, atak: 0.004, kazanc: 0.06, tip: 'triangle', frek: f / 2 });
    }
    // Minik zil şıkırtısı
    for (var j = 0; j < 4; j++) {
      gurultuCal(ac, sfxGain, {
        zaman: t + 0.02 + j * 0.11,
        sure: 0.05,
        atak: 0.002,
        kazanc: 0.05,
        filtreTip: 'highpass',
        frek: 6500,
        q: 1.0
      });
    }
  }

  function sfxAtes(ac) {
    var t = ac.currentTime;
    // Sıcak "vuuş": alçaktan yükselen yumuşak hava akımı
    gurultuCal(ac, sfxGain, {
      zaman: t,
      sure: 0.5,
      atak: 0.08,
      kazanc: 0.22,
      filtreTip: 'bandpass',
      frek: 300,
      ortaFrek: 1300,
      bitisFrek: 2400,
      q: 1.1
    });
    // Sıcak gövde tonu
    notaCal(ac, sfxGain, {
      zaman: t,
      sure: 0.45,
      atak: 0.06,
      kazanc: 0.14,
      tip: 'triangle',
      frek: 140,
      bitisFrek: 330,
      ustel: true
    });
    // Kıvılcım çıtırtıları (yumuşak)
    var kivilcim = [0.18, 0.24, 0.31, 0.37, 0.45];
    for (var i = 0; i < kivilcim.length; i++) {
      gurultuCal(ac, sfxGain, {
        zaman: t + kivilcim[i],
        sure: 0.018,
        atak: 0.002,
        kazanc: 0.07,
        filtreTip: 'bandpass',
        frek: 3200 + i * 400,
        q: 3.0
      });
    }
    // Sihirli parıltı arpeji (D-majör, neşeli)
    var parilti = [587.33, 739.99, 880.00, 1174.66, 1479.98, 1760.00];
    for (var j = 0; j < parilti.length; j++) {
      var nt = t + 0.28 + j * 0.045;
      notaCal(ac, sfxGain, { zaman: nt, sure: 0.32, atak: 0.004, kazanc: 0.10, tip: 'triangle', frek: parilti[j] });
      notaCal(ac, sfxGain, { zaman: nt, sure: 0.24, atak: 0.003, kazanc: 0.045, tip: 'sine', frek: parilti[j] * 2 });
    }
  }

  function sfxHediye(ac) {
    var t = ac.currentTime;
    // "Pat!" — tıpa patlaması
    notaCal(ac, sfxGain, {
      zaman: t,
      sure: 0.09,
      atak: 0.002,
      kazanc: 0.26,
      tip: 'sine',
      frek: 520,
      bitisFrek: 130,
      ustel: true
    });
    gurultuCal(ac, sfxGain, {
      zaman: t,
      sure: 0.07,
      atak: 0.002,
      kazanc: 0.22,
      filtreTip: 'bandpass',
      frek: 1800,
      bitisFrek: 900,
      q: 1.2
    });
    // Konfeti hışırtısı
    gurultuCal(ac, sfxGain, {
      zaman: t + 0.06,
      sure: 0.55,
      atak: 0.03,
      kazanc: 0.07,
      filtreTip: 'highpass',
      frek: 4200,
      bitisFrek: 7000,
      q: 0.8
    });
    // Şenlik fanfarı: C-E-G-C üst, ardından parlak akor
    var senlik = [783.99, 987.77, 1174.66, 1567.98];
    for (var i = 0; i < senlik.length; i++) {
      var nt = t + 0.08 + i * 0.07;
      notaCal(ac, sfxGain, { zaman: nt, sure: 0.26, atak: 0.004, kazanc: 0.15, tip: 'triangle', frek: senlik[i] });
      notaCal(ac, sfxGain, { zaman: nt, sure: 0.2, atak: 0.003, kazanc: 0.06, tip: 'sine', frek: senlik[i] * 2 });
    }
    var akor = [1046.50, 1318.51, 1567.98, 2093.00];
    for (var j = 0; j < akor.length; j++) {
      notaCal(ac, sfxGain, { zaman: t + 0.38 + j * 0.02, sure: 0.6, atak: 0.01, kazanc: 0.07, tip: 'sine', frek: akor[j] });
    }
    // Saçılan meyvelerin minik "pıt"ları
    var pitlar = [0.12, 0.2, 0.27, 0.35];
    for (var k = 0; k < pitlar.length; k++) {
      notaCal(ac, sfxGain, {
        zaman: t + pitlar[k],
        sure: 0.06,
        atak: 0.002,
        kazanc: 0.08,
        tip: 'sine',
        frek: 420 + k * 90,
        bitisFrek: 980 + k * 140,
        ustel: true
      });
    }
  }

  function cal(ad, guc) {
    if (ZORUNLU_SESSIZ || sessiz) return;
    var ac = ctxHazirla();
    if (!ac || !sfxGain) return;

    switch (ad) {
      case 'kes': sfxKes(ac, guc); break;
      case 'kilic': sfxKilic(ac, guc); break;
      case 'kombo': sfxKombo(ac, guc); break;
      case 'buz': sfxBuz(ac); break;
      case 'gokkusagi': sfxGokkusagi(ac); break;
      case 'devVurus': sfxDevVurus(ac, guc); break;
      case 'devPatla': sfxDevPatla(ac); break;
      case 'kopuk': sfxKopuk(ac); break;
      case 'bardakDoldu': sfxBardakDoldu(ac); break;
      case 'zafer': sfxZafer(ac); break;
      case 'dondurma': sfxDondurma(ac); break;
      case 'ates': sfxAtes(ac); break;
      case 'hediye': sfxHediye(ac); break;
      default: break;
    }
  }

  // ---------------------------------------------------------------------------
  // Arka plan müziği: tropikal marimba / kalimba bahçe ezgisi (32 adımlı döngü)
  // ---------------------------------------------------------------------------

  // C major / F major güneşli tropikal marimba melodisi (Hz, 0 = es)
  var MARIMBA_EZGI = [
    523.25, 0, 659.25, 783.99,   0, 880.00, 783.99, 659.25,
    587.33, 0, 659.25, 523.25,   0, 392.00, 523.25, 0,
    698.46, 0, 880.00, 1046.50,  0, 880.00, 783.99, 698.46,
    783.99, 0, 659.25, 587.33,   0, 659.25, 523.25, 0
  ];

  // Kalimba yumuşak eşlik desenleri
  var KALIMBA_ESLIK = [
    392.00, 523.25, 0, 392.00,   659.25, 0, 523.25, 0,
    440.00, 587.33, 0, 440.00,   523.25, 0, 392.00, 0,
    440.00, 698.46, 0, 523.25,   698.46, 0, 587.33, 0,
    392.00, 587.33, 0, 493.88,   523.25, 0, 392.00, 0
  ];

  // Sıcak bas temeli (ölçü başlarında ve 4. vuruşta)
  var BAS_NOTALAR = [
    130.81, 0, 0, 0,   196.00, 0, 0, 0,
    146.83, 0, 0, 0,   196.00, 0, 0, 0,
    174.61, 0, 0, 0,   220.00, 0, 0, 0,
    196.00, 0, 0, 0,   130.81, 0, 0, 0
  ];

  function muzikAdimiCal(ac, adimIdx, zaman, adimSure) {
    if (!muzikMasterGain) return;
    var i = adimIdx % 32;

    var melodiF = MARIMBA_EZGI[i];
    if (melodiF > 0) {
      notaCal(ac, muzikMasterGain, {
        zaman: zaman,
        sure: Math.min(0.32, adimSure * 1.45),
        atak: 0.005,
        kazanc: 0.30,
        tip: 'sine',
        frek: melodiF
      });
      // Hafif ahşap marimba vuruş tınısı
      notaCal(ac, muzikMasterGain, {
        zaman: zaman,
        sure: 0.045,
        atak: 0.002,
        kazanc: 0.075,
        tip: 'triangle',
        frek: melodiF * 4
      });
    }

    var kalimbaF = KALIMBA_ESLIK[i];
    if (kalimbaF > 0) {
      notaCal(ac, muzikMasterGain, {
        zaman: zaman,
        sure: Math.min(0.24, adimSure * 1.15),
        atak: 0.004,
        kazanc: 0.14,
        tip: 'triangle',
        frek: kalimbaF
      });
    }

    var basF = BAS_NOTALAR[i];
    if (basF > 0) {
      notaCal(ac, muzikMasterGain, {
        zaman: zaman,
        sure: Math.min(0.55, adimSure * 2.2),
        atak: 0.012,
        kazanc: 0.22,
        tip: 'sine',
        frek: basF
      });
    }

    // Yumuşak bahçe yaprağı marakas ritmi (çift adımlarda çok hafif)
    if (i % 2 === 1) {
      gurultuCal(ac, muzikMasterGain, {
        zaman: zaman,
        sure: 0.032,
        atak: 0.004,
        kazanc: i % 4 === 3 ? 0.045 : 0.025,
        filtreTip: 'bandpass',
        frek: 5600,
        q: 2.0
      });
    }
  }

  function muzikZamanlayiciTik() {
    if (!muzikCalisiyor || ZORUNLU_SESSIZ || sessiz) return;
    var ac = ctxHazirla();
    if (!ac) return;
    if (ac.state !== 'running') {
      // iPad Safari henüz ses kilidini açmadıysa zamanı güncel tut
      muzikSonrakiNotZaman = ac.currentTime + 0.05;
      return;
    }

    var adimSure = 60 / (112 * 2 * tempoCarpani); // sekizlik adım süresi
    var ufuk = ac.currentTime + 0.16;

    if (muzikSonrakiNotZaman < ac.currentTime - 0.1) {
      muzikSonrakiNotZaman = ac.currentTime + 0.03;
    }

    while (muzikSonrakiNotZaman < ufuk) {
      muzikAdimiCal(ac, muzikAdim, muzikSonrakiNotZaman, adimSure);
      muzikSonrakiNotZaman += adimSure;
      muzikAdim = (muzikAdim + 1) % 32;
    }
  }

  function muzikBaslat() {
    if (ZORUNLU_SESSIZ) return;
    muzikIstendi = true;
    if (sessiz) return;

    var ac = ctxHazirla();
    if (!ac) return;
    if (muzikCalisiyor) return;

    muzikCalisiyor = true;
    muzikAdim = 0;
    muzikSonrakiNotZaman = ac.currentTime + 0.04;
    muzikZamanlayiciTik();
    muzikTimer = global.setInterval(muzikZamanlayiciTik, 50);
  }

  function muzikDurdur() {
    muzikIstendi = false;
    muzikCalisiyor = false;
    if (muzikTimer !== null) {
      global.clearInterval(muzikTimer);
      muzikTimer = null;
    }
  }

  function muzikTempo(carpan) {
    if (typeof carpan !== 'number' || isNaN(carpan)) return;
    tempoCarpani = sinirla(carpan, 0.45, 1.8);
  }

  // ---------------------------------------------------------------------------
  // Türkçe seslendirme (önceden kaydedilmiş EmelNeural MP3'leri)
  // ---------------------------------------------------------------------------

  function konusTemizle(muzikGeriGetir, beklenenSayac) {
    if (beklenenSayac !== undefined && beklenenSayac !== konusSayac) return;
    if (konusBitisZamanlayici !== null) {
      global.clearTimeout(konusBitisZamanlayici);
      konusBitisZamanlayici = null;
    }
    konusAktif = false;
    sonGlobalKonusmaMs = simdiMs();
    if (muzikGeriGetir !== false) {
      muzikEgilimAyarla(false);
    }
  }

  function konusElemaniHazirla() {
    if (ZORUNLU_SESSIZ) return null;
    if (!konusEl) {
      if (typeof Audio !== 'function') return null;
      try {
        konusEl = new Audio();
        konusEl.preload = 'auto';
      } catch (_) {
        return null;
      }
      var bitir = function () {
        konusTemizle(true, konusEl._buSayac);
      };
      if (konusEl.addEventListener) {
        konusEl.addEventListener('ended', bitir);
        konusEl.addEventListener('error', bitir);
      }
    }
    return konusEl;
  }

  function kategoriKlipSec(kat) {
    var liste = KATEGORILER[kat];
    if (!liste || !liste.length) return null;
    if (liste.length === 1) return liste[0];

    if (!torbaKuyruk[kat] || !torbaKuyruk[kat].length) {
      var karisik = liste.slice();
      for (var i = karisik.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = karisik[i];
        karisik[i] = karisik[j];
        karisik[j] = tmp;
      }
      // İlk öğe bir öncekiyle aynıysa sona al
      if (sonSecilenKlip[kat] && karisik[0] === sonSecilenKlip[kat] && karisik.length > 1) {
        var ilk = karisik.shift();
        karisik.push(ilk);
      }
      torbaKuyruk[kat] = karisik;
    }

    var secilen = torbaKuyruk[kat].shift();
    sonSecilenKlip[kat] = secilen;
    return secilen;
  }

  function konusDurdur(muzikGeriGetir) {
    konusSayac++;
    if (konusEl) {
      try {
        konusEl.pause();
        konusEl.currentTime = 0;
      } catch (_) {}
    }
    konusTemizle(muzikGeriGetir);
  }

  function konus(kategori, zorla) {
    if (ZORUNLU_SESSIZ || sessiz) return false;
    var kat = KATEGORI_ESLESTIR[kategori];
    if (!kat || !KATEGORILER[kat]) return false;

    var simdi = simdiMs();
    var oncelikli = !!ONCELIKLI_KATEGORI[kat] || !!zorla;

    if (konusAktif) {
      if (!oncelikli) return false;
      konusDurdur(false);
    }

    if (!oncelikli) {
      var bekleme = KATEGORI_BEKLEME_MS[kat] || 7500;
      var sonKatMs = sonKategoriZaman[kat] || 0;
      if (simdi - sonKatMs < bekleme) return false;

      // İki farklı replik arka arkaya çok sıkışmasın
      var globalAra = (kat === 'kombo' || kat === 'kopuk') ? 2600 : 1400;
      if (simdi - sonGlobalKonusmaMs < globalAra) return false;
    }

    var el = konusElemaniHazirla();
    if (!el) return false;

    var klip = kategoriKlipSec(kat);
    if (!klip) return false;

    var buSayac = ++konusSayac;
    sonKategoriZaman[kat] = simdi;
    konusAktif = true;
    muzikEgilimAyarla(true);

    // Emniyet zaman aşımı: audio ended gelmezse takılı kalmasın
    if (konusBitisZamanlayici !== null) {
      global.clearTimeout(konusBitisZamanlayici);
    }
    konusBitisZamanlayici = global.setTimeout(function () {
      konusTemizle(true, buSayac);
    }, 6500);

    try {
      el._buSayac = buSayac;
      el.src = 'sesler/' + klip + '.mp3';
      el.volume = 0.96;
      var p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {
          konusTemizle(true, buSayac);
        });
      }
      return true;
    } catch (_) {
      konusTemizle(true, buSayac);
      return false;
    }
  }

  // ---------------------------------------------------------------------------
  // Genel kontrol: sesAyar(acik), durdur()
  // ---------------------------------------------------------------------------

  function durdur() {
    muzikDurdur();
    konusDurdur(true);
  }

  function sesAyar(acik) {
    if (ZORUNLU_SESSIZ) {
      sessiz = true;
      return false;
    }

    var yeniSessiz = typeof acik === 'boolean' ? !acik : !sessiz;
    sessiz = yeniSessiz;

    if (sessiz) {
      if (masterGain && ctx) {
        try {
          masterGain.gain.setValueAtTime(0, ctx.currentTime);
        } catch (_) {}
      }
      var caliyordu = muzikCalisiyor || muzikIstendi;
      muzikDurdur();
      muzikIstendi = caliyordu;
      konusDurdur();
      return false;
    }

    kilitAcDinleyicileriKur();
    var ac = ctxHazirla();
    if (masterGain && ac) {
      try {
        masterGain.gain.setValueAtTime(1.0, ac.currentTime);
      } catch (_) {}
    }
    if (muzikIstendi && !muzikCalisiyor) {
      muzikBaslat();
    }
    return true;
  }

  if (!ZORUNLU_SESSIZ) {
    kilitAcDinleyicileriKur();
  }

  // ---------------------------------------------------------------------------
  // Dışa aktarım: window.SES
  // ---------------------------------------------------------------------------

  var api = {
    SESLER_LISTESI: SESLER_LISTESI,
    cal: cal,
    muzikBaslat: muzikBaslat,
    muzikDurdur: muzikDurdur,
    muzikTempo: muzikTempo,
    konus: konus,
    sesAyar: sesAyar,
    durdur: durdur
  };

  Object.defineProperty(api, 'sessiz', {
    enumerable: true,
    get: function () {
      return sessiz;
    },
    set: function (deger) {
      sesAyar(!deger);
    }
  });

  global.SES = api;
})(typeof window !== 'undefined' ? window : this);
