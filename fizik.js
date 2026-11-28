/**
 * Feza Meyve Kesme — Çoklu Dokunmatik Kesim Fiziği & Dalga Yönetmeni
 * 3 parmağa kadar çoklu dokunmatik + fare desteği, çocuk dostu kesim yarıçapı,
 * 0.18 sn kombo penceresi, 4 özel meyve/öğe, 90 sn tek modlu dalga yönetmeni ve ?oto=1 bot.
 * Klasik IIFE: window.FIZIK (ES module yok, harici kütüphane yok).
 */
(function () {
  'use strict';

  var NORMAL_YEDEK = [
    'karpuz', 'cilek', 'portakal', 'muz', 'elma',
    'ananas', 'kivi', 'uzum', 'seftali', 'mersin'
  ];

  var MAX_PARMAK = 3;
  var KESIM_CARPAN = 1.24;
  var KOMBO_PENCERE = 0.18;
  var TEMEL_YERCEKIMI = 560; // px/s^2 (768px yükseklik referansı)
  var BUZ_HIZ_ORANI = 0.38;
  var BUZ_SURE = 5.2;
  var YAGMUR_SURE = 6.5;
  var DEV_MAX_SURE = 5.5;
  var DEV_HEDEF_VURUS = 7;
  var DEV_VURUS_BEKLEME = 0.11;
  var BALONCUK_SURE = 6.0;
  var DONDURMA_SURE = 6.0;
  var ATES_SURE = 6.0;
  var ATES_MENZIL = 260; // 768px referansında
  var ATES_ARALIK = 0.12;
  var OZEL_TIPLER = { gokkusagi: 1, buz: 1, dev_karpuz: 1, kopuk: 1, dondurma: 1, ates: 1, hediye: 1 };
  var DONDURMA_RENKLER = ['#FF8FC8', '#FFE36E', '#8EE6FF', '#B8F28C', '#C9A2FF', '#FFB27A', '#FFFFFF'];

  var cb = {
    onKesim: null,
    onKombo: null,
    onOzel: null,
    onDevVurus: null,
    onBaloncuk: null
  };

  var durum = {
    aktif: false,
    toplamSure: 90,
    gecenSure: 0,
    otoModu: false,
    sonVw: 1024,
    sonVh: 768,

    meyveler: [],
    yarimlar: [],
    baloncuklar: [],
    bekleyenFirlatmalar: [],

    parmaklar: Object.create(null),
    parmakSirasi: [],

    kombo: {
      adet: 0,
      sure: 0,
      sumX: 0,
      sumY: 0
    },

    yagmurSure: 0,
    yagmurOran: 0,
    yagmurSayac: 0,
    yagmurTaraf: 1,

    buzSure: 0,
    buzOran: 0,

    dondurmaSure: 0,
    dondurmaOran: 0,
    dondurmaSayac: 0,
    atesSure: 0,
    atesOran: 0,
    zincir: [],

    anSayac: 6,
    anAd: '',
    sonAn: '',
    dolguSayac: 0,

    dalgaSayac: 0.25,
    dalgaNo: 0,
    ozelPlan: [],

    kesilenToplam: 0,
    enBuyukKombo: 0,

    bot: {
      x: 512,
      y: 420,
      basili: false,
      sonAci: -0.4,
      devYon: 1,
      bekle: 0
    }
  };

  function clamp(v, min, max) {
    return v < min ? min : (v > max ? max : v);
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function meyveListesiAl() {
    if (window.MEYVELER && Array.isArray(window.MEYVELER.LISTE) && window.MEYVELER.LISTE.length > 0) {
      return window.MEYVELER.LISTE;
    }
    return NORMAL_YEDEK;
  }

  function meyveBilgiAl(tip) {
    if (window.MEYVELER && typeof window.MEYVELER.bilgi === 'function') {
      var b = window.MEYVELER.bilgi(tip);
      if (b) return b;
    }
    var ozelMi = Boolean(OZEL_TIPLER[tip]);
    return {
      id: tip || 'karpuz',
      ad: tip || 'Karpuz',
      yariCap: tip === 'dev_karpuz' ? 88 : 46,
      disRenk: '#FF5E7E',
      icRenk: '#FFD166',
      cekirdekRenk: '#3A231E',
      suRenk: '#FF5E7E',
      puan: tip === 'dev_karpuz' ? 15 : (ozelMi ? 3 : 1),
      ozelMi: ozelMi
    };
  }

  function ekranOlcegiAl(vw, vh) {
    var minBoyut = Math.min(vw, vh);
    return clamp(minBoyut / 768, 0.78, 1.28);
  }

  function yercekimiAl(vh) {
    return TEMEL_YERCEKIMI * clamp(vh / 768, 0.78, 1.38);
  }

  var _refYariCap = 0;
  function refYariCapAl() {
    if (_refYariCap > 0) return _refYariCap;
    var liste = meyveListesiAl();
    var top = 0, n = 0;
    for (var i = 0; i < liste.length; i++) {
      var b = meyveBilgiAl(liste[i]);
      if (b && b.yariCap > 0) { top += b.yariCap; n++; }
    }
    _refYariCap = n > 0 ? top / n : 46;
    return _refYariCap;
  }

  // Ortalama meyve yarıçapı ekranın kısa kenarının ~%11'i (iPad'de çap ≈ 150–190 px).
  function meyveYaricapAl(tip, vw, vh) {
    var bilgi = meyveBilgiAl(tip);
    var baz = (bilgi && bilgi.yariCap) ? bilgi.yariCap : 46;
    var minB = Math.min(vw, vh);
    var hedefOrt = clamp(minB * 0.062, 34, 68); // 768→48, 1024→63 px yarıçap (ebeveyn: önceki çok büyüktü)
    var r = baz / refYariCapAl() * hedefOrt;
    if (tip === 'dev_karpuz') {
      return Math.max(r, minB * 0.17);
    }
    if (tip === 'dondurma_topu') {
      return clamp(r, hedefOrt * 0.7, hedefOrt * 0.95);
    }
    return r;
  }

  function ozelPlanOlustur(toplamSure) {
    // 90 sn bazlı özel olay oranları; kısa ?sure=N testlerinde orantılı sıkışır.
    // Mod açan özeller (buz, dondurma, gokkusagi, ates, dev) en az ~7 sn arayla; arada köpük/hediye.
    var oranlar = [
      { oran: 9 / 90, tip: 'hediye' },
      { oran: 14 / 90, tip: 'buz' },
      { oran: 22 / 90, tip: 'dondurma' },
      { oran: 30 / 90, tip: 'kopuk' },
      { oran: 36 / 90, tip: 'ates' },
      { oran: 45 / 90, tip: 'dev_karpuz' },
      { oran: 53 / 90, tip: 'hediye' },
      { oran: 58 / 90, tip: 'gokkusagi' },
      { oran: 66 / 90, tip: 'dondurma' },
      { oran: 74 / 90, tip: 'ates' },
      { oran: 82 / 90, tip: 'hediye' }
    ];
    var plan = [];
    for (var i = 0; i < oranlar.length; i++) {
      plan.push({
        zaman: toplamSure * oranlar[i].oran,
        tip: oranlar[i].tip,
        atildi: false
      });
    }
    return plan;
  }

  function aktifDevKarpuzAl() {
    for (var i = 0; i < durum.meyveler.length; i++) {
      if (durum.meyveler[i].tip === 'dev_karpuz' && !durum.meyveler[i].sil) {
        return durum.meyveler[i];
      }
    }
    return null;
  }

  function rastgeleNormalTip() {
    var liste = meyveListesiAl();
    return liste[Math.floor(Math.random() * liste.length)];
  }

  /**
   * Parabolik yörünge hesaplayarak meyveyi alttan veya yandan fırlatır.
   * Tepe noktası her ekran oranında (iPad yatay & dikey) görünür alanın %18..%48 bandında kalır.
   */
  function meyveOlustur(tip, vw, vh, secenek) {
    var opts = secenek || {};
    var bilgi = meyveBilgiAl(tip);
    var r = meyveYaricapAl(tip, vw, vh);
    var g = yercekimiAl(vh);

    if (tip === 'dev_karpuz') {
      var devBaslangicY = opts.ortada ? vh * 0.44 : (vh + r + 24);
      var devMeyve = {
        tip: 'dev_karpuz',
        bilgi: bilgi,
        x: vw * 0.5,
        y: devBaslangicY,
        vx: 0,
        vy: 0,
        r: r,
        aci: 0,
        vAci: 0,
        olcek: opts.ortada ? 1 : 0.85,
        vurusSayisi: 0,
        hedefVurus: DEV_HEDEF_VURUS,
        sarsinti: 0,
        vurusBekleme: 0,
        yas: 0,
        maxYas: DEV_MAX_SURE,
        sil: false
      };
      durum.meyveler.push(devMeyve);
      if (cb.onOzel) {
        cb.onOzel('dev_karpuz', devMeyve);
      }
      return devMeyve;
    }

    var x0, y0, vx, vy;
    var gCarpan = 1;
    if (typeof opts.boyCarpan === 'number') r *= opts.boyCarpan;

    if (opts.patla) {
      x0 = opts.patla.x; y0 = opts.patla.y; vx = opts.patla.vx; vy = opts.patla.vy;
    } else if (opts.dusen) {
      // Yukarıdan yavaşça yağan (dondurma topu / meyve yağmuru)
      var kIcD = kenarIcAl(vw);
      x0 = clamp((typeof opts.x === 'number') ? opts.x : rand(kIcD, vw - kIcD), kIcD, vw - kIcD);
      y0 = -r - rand(5, 40);
      vx = rand(-25, 25);
      vy = rand(50, 110) * clamp(vh / 768, 0.8, 1.3);
      gCarpan = 0.2;
    } else if (opts.ortada) {
      x0 = vw * 0.5;
      y0 = vh * 0.48;
      vx = 0;
      vy = -85 * clamp(vh / 768, 0.8, 1.25);
    } else {
      var minTepeY = Math.max(r + 10, vh * 0.10);
      var maxTepeY = Math.max(minTepeY + 12, vh * 0.42);
      var tepeY = (typeof opts.tepeY === 'number') ? clamp(opts.tepeY, minTepeY, opts.serbestTepe ? vh * 0.7 : maxTepeY) : rand(minTepeY, maxTepeY);

      if (opts.yanTaraf === -1 || opts.yanTaraf === 1) {
        var sol = opts.yanTaraf === -1;
        x0 = sol ? (vw * rand(0.03, 0.10)) : (vw * rand(0.90, 0.97));
        y0 = vh * rand(0.42, 0.60);
        var hYan = Math.max(70, y0 - tepeY);
        vy = -Math.sqrt(2 * g * hYan);
        var tTepeYan = Math.abs(vy) / g;
        var hedefTepeX = sol ? vw * rand(0.40, 0.70) : vw * rand(0.30, 0.60);
        if (typeof opts.hedefX === 'number') hedefTepeX = opts.hedefX;
        // Düşüş noktası köşelerdeki Feza / bardak bölgesine girmesin
        var kIcY = kenarIcAl(vw);
        hedefTepeX = clamp(hedefTepeX, Math.min((kIcY + x0) * 0.5, vw * 0.5), Math.max((vw - kIcY + x0) * 0.5, vw * 0.5));
        vx = (hedefTepeX - x0) / Math.max(0.25, tTepeYan);
      } else {
        var kenarBosluk = Math.max(r + 12, vw * 0.07);
        var kIc = Math.max(kenarBosluk, kenarIcAl(vw));
        x0 = (typeof opts.x === 'number') ? opts.x : rand(kIc, Math.max(kIc + 10, vw - kIc));
        x0 = clamp(x0, kIc, Math.max(kIc, vw - kIc));
        x0 = cakismaKaydir(x0, r, vw, vh, kIc);
        y0 = vh + r + rand(10, 36);
        var hAlt = Math.max(100, y0 - tepeY);
        vy = -Math.sqrt(2 * g * hAlt);
        var tTepe = Math.abs(vy) / g;

        // Tüm uçuş boyunca meyvenin yan kenarlardan taşmaması için hedef tepe X'i sınırla
        var minHedefX = Math.max(kenarBosluk, x0 * 0.5 + r * 0.6 + 10, (kIc + x0) * 0.5);
        var maxHedefX = Math.min(vw - kenarBosluk, (vw + x0) * 0.5 - r * 0.6 - 10, (vw - kIc + x0) * 0.5);
        if (minHedefX > maxHedefX) { minHedefX = maxHedefX = x0; }
        var hedefX = rand(minHedefX, maxHedefX);
        if (typeof opts.hedefX === 'number') {
          hedefX = clamp(opts.hedefX, minHedefX, maxHedefX);
        }
        if (opts.dikey) hedefX = x0;
        vx = (hedefX - x0) / Math.max(0.25, tTepe);
      }
    }

    var m = {
      tip: tip,
      bilgi: bilgi,
      x: x0,
      y: y0,
      vx: vx,
      vy: vy,
      gCarpan: gCarpan,
      renk: opts.renk || null,
      r: r,
      aci: rand(-0.45, 0.45),
      vAci: rand(-2.1, 2.1),
      olcek: 1,
      vurusSayisi: 0,
      hedefVurus: 1,
      sarsinti: 0,
      yas: 0,
      sil: false
    };
    durum.meyveler.push(m);
    return m;
  }

  // Köşelerde (sol alt bardak, sağ alt Feza) meyve doğmasın / düşmesin
  function kenarIcAl(vw) {
    return Math.min(270, vw * 0.27);
  }

  // Aynı anda doğan meyveler üst üste binmesin: en az 1 yarıçap boşluk
  function cakismaKaydir(x0, r, vw, vh, kIc) {
    var lo = kIc, hi = Math.max(kIc, vw - kIc);
    for (var deneme = 0; deneme < 8; deneme++) {
      var cakisan = null;
      for (var i = 0; i < durum.meyveler.length; i++) {
        var o = durum.meyveler[i];
        if (o.sil || o.yas > 0.45 || o.y < vh * 0.6) continue;
        if (Math.abs(o.x - x0) < r + o.r + r) { cakisan = o; break; }
      }
      if (!cakisan) return x0;
      var yon = (x0 >= cakisan.x) ? 1 : -1;
      var yeni = cakisan.x + yon * (r + cakisan.r + r + 4);
      if (yeni < lo || yeni > hi) yeni = cakisan.x - yon * (r + cakisan.r + r + 4);
      if (yeni < lo || yeni > hi) yeni = rand(lo, hi);
      x0 = yeni;
    }
    return x0;
  }

  function gecikmeliFirlat(gecikme, tip, secenek) {
    durum.bekleyenFirlatmalar.push({
      kalan: gecikme,
      tip: tip,
      secenek: secenek || null
    });
  }

  function yarimParcalarOlustur(m, kesikAci) {
    var cosA = Math.cos(kesikAci);
    var sinA = Math.sin(kesikAci);
    var normalHiz = rand(115, 155);

    for (var k = 0; k < 2; k++) {
      var taraf = k === 0 ? -1 : 1;
      // Kesim çizgisine dik vektör: taraf=-1 üst/sol yarıya, taraf=+1 alt/sağ yarıya iter
      var dikX = -taraf * sinA;
      var dikY = taraf * cosA;
      durum.yarimlar.push({
        tip: m.tip,
        bilgi: m.bilgi,
        x: m.x + dikX * (m.r * 0.16),
        y: m.y + dikY * (m.r * 0.16),
        vx: m.vx * 0.62 + dikX * normalHiz + cosA * 34,
        vy: m.vy * 0.52 + dikY * normalHiz + sinA * 34 - 45,
        r: m.r,
        aci: m.aci,
        vAci: taraf * rand(1.6, 3.1),
        kesikAci: kesikAci - m.aci,
        taraf: taraf,
        renk: m.renk || null,
        alfa: 1,
        yas: 0
      });
    }
    if (durum.yarimlar.length > 64) {
      durum.yarimlar.splice(0, durum.yarimlar.length - 64);
    }
  }

  function devPatlamaDilimleriOlustur(m) {
    var dilimSayisi = 6;
    for (var i = 0; i < dilimSayisi; i++) {
      var aci = (Math.PI * 2 * i) / dilimSayisi + rand(-0.18, 0.18);
      var hiz = rand(230, 340);
      durum.yarimlar.push({
        tip: 'dev_karpuz',
        bilgi: m.bilgi,
        x: m.x + Math.cos(aci) * (m.r * 0.28),
        y: m.y + Math.sin(aci) * (m.r * 0.28),
        vx: Math.cos(aci) * hiz,
        vy: Math.sin(aci) * hiz - 170,
        r: m.r * 0.62,
        aci: 0,
        vAci: (i % 2 === 0 ? -1 : 1) * rand(2.4, 4.4),
        kesikAci: aci,
        taraf: (i % 2 === 0 ? -1 : 1),
        alfa: 1,
        yas: 0
      });
    }
  }

  function baloncuklarOlustur(m, vw, vh) {
    var adet = 5 + Math.floor(Math.random() * 3); // 5..7 baloncuk
    var olcek = ekranOlcegiAl(vw, vh);
    var renkler = ['#FF9CE6', '#8CE8FF', '#B8F7A6', '#FFE588', '#C6B7FF'];

    for (var i = 0; i < adet; i++) {
      var aci = (Math.PI * 2 * i) / adet + rand(-0.25, 0.25);
      var r = rand(26, 36) * olcek;
      durum.baloncuklar.push({
        x: m.x + Math.cos(aci) * rand(14, 34),
        y: m.y + Math.sin(aci) * rand(14, 34),
        vx: Math.cos(aci) * rand(75, 135),
        vy: Math.sin(aci) * rand(45, 95) - rand(65, 115),
        r: r,
        faz: rand(0, Math.PI * 2),
        renk: renkler[i % renkler.length],
        yas: 0,
        maxYas: BALONCUK_SURE,
        alfa: 1,
        sil: false
      });
    }
    if (durum.baloncuklar.length > 36) {
      durum.baloncuklar.splice(0, durum.baloncuklar.length - 36);
    }
  }

  function komboTemizle() {
    durum.kombo.adet = 0;
    durum.kombo.sure = 0;
    durum.kombo.sumX = 0;
    durum.kombo.sumY = 0;
  }

  function komboBildir() {
    if (durum.kombo.adet >= 3) {
      var adet = durum.kombo.adet;
      var avgX = durum.kombo.sumX / adet;
      var avgY = durum.kombo.sumY / adet;
      if (adet > durum.enBuyukKombo) {
        durum.enBuyukKombo = adet;
      }
      komboTemizle();
      if (cb.onKombo) {
        cb.onKombo(avgX, avgY, adet);
      }
    } else {
      komboTemizle();
    }
  }

  function komboyaEkle(x, y) {
    if (durum.kombo.adet === 0) {
      durum.kombo.sure = KOMBO_PENCERE;
    }
    durum.kombo.adet += 1;
    durum.kombo.sumX += x;
    durum.kombo.sumY += y;
    if (durum.kombo.adet >= 3 && durum.kombo.adet > durum.enBuyukKombo) {
      durum.enBuyukKombo = durum.kombo.adet;
    }
  }

  function dogruCemberKesisir(x1, y1, x2, y2, cx, cy, R) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var lenSq = dx * dx + dy * dy;
    if (lenSq <= 0.0001) {
      var pdx = x2 - cx;
      var pdy = y2 - cy;
      return (pdx * pdx + pdy * pdy) <= R * R;
    }
    var t = ((cx - x1) * dx + (cy - y1) * dy) / lenSq;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    var nx = x1 + t * dx;
    var ny = y1 + t * dy;
    var rx = nx - cx;
    var ry = ny - cy;
    return (rx * rx + ry * ry) <= R * R;
  }

  function meyveyiKes(m, kesikAci) {
    if (m.sil) return;

    if (m.tip === 'dev_karpuz') {
      if (m.vurusBekleme > 0) return;
      m.vurusBekleme = DEV_VURUS_BEKLEME;
      m.vurusSayisi += 1;
      m.sarsinti = 1.0;
      m.olcek = 1.15;
      m.aci += rand(-0.22, 0.22);

      if (cb.onDevVurus) {
        cb.onDevVurus(m);
      }

      if (m.vurusSayisi >= m.hedefVurus) {
        m.sil = true;
        durum.kesilenToplam += 1;
        devPatlamaDilimleriOlustur(m);
        if (cb.onOzel) {
          cb.onOzel('dev_karpuz_patla', {
            tip: 'dev_karpuz',
            x: m.x,
            y: m.y,
            r: m.r,
            kesikAci: kesikAci,
            suRenk: m.bilgi.suRenk,
            puan: m.bilgi.puan || 15,
            ozelMi: true,
            vurusSayisi: m.vurusSayisi,
            hedefVurus: m.hedefVurus
          });
        }
      }
      return;
    }

    m.sil = true;
    durum.kesilenToplam += 1;
    komboyaEkle(m.x, m.y);

    var bilgiPaketi = {
      tip: m.tip,
      ad: m.bilgi.ad,
      x: m.x,
      y: m.y,
      r: m.r,
      kesikAci: kesikAci,
      suRenk: m.renk || m.bilgi.suRenk,
      renk: m.renk || null,
      puan: m.bilgi.puan || 1,
      ozelMi: Boolean(m.bilgi.ozelMi || (OZEL_TIPLER[m.tip] && m.tip !== 'dondurma_topu')),
      zincir: Boolean(m.zincirde),
      kesilenToplam: durum.kesilenToplam
    };
    if (m.tip === 'dondurma_topu') {
      bilgiPaketi.ozelMi = false;
      bilgiPaketi.puan = (m.bilgi.puan || 1) * 2;
      bilgiPaketi.cift = true;
    }

    // Ateş Kılıcı: kesilen meyvenin çevresindekiler sırayla zincirleme kesilir
    if (durum.atesSure > 0) {
      atesZinciriKur(m);
    }

    if (m.tip === 'dondurma') {
      modlariBitir();
      durum.dondurmaSure = DONDURMA_SURE;
      durum.dondurmaSayac = 0.15;
      yarimParcalarOlustur(m, kesikAci);
      if (cb.onOzel) cb.onOzel('dondurma', bilgiPaketi);
      return;
    }

    if (m.tip === 'ates') {
      modlariBitir();
      durum.atesSure = ATES_SURE;
      yarimParcalarOlustur(m, kesikAci);
      atesZinciriKur(m);
      if (cb.onOzel) cb.onOzel('ates', bilgiPaketi);
      return;
    }

    if (m.tip === 'hediye') {
      yarimParcalarOlustur(m, kesikAci);
      hediyeFiskirt(m, durum.sonVw, durum.sonVh);
      if (cb.onOzel) cb.onOzel('hediye', bilgiPaketi);
      return;
    }

    if (m.tip === 'gokkusagi') {
      modlariBitir();
      durum.yagmurSure = YAGMUR_SURE;
      durum.yagmurSayac = 0.06;
      yarimParcalarOlustur(m, kesikAci);
      if (cb.onOzel) {
        cb.onOzel('gokkusagi', bilgiPaketi);
      }
      return;
    }

    if (m.tip === 'buz') {
      modlariBitir();
      durum.buzSure = BUZ_SURE;
      yarimParcalarOlustur(m, kesikAci);
      if (cb.onOzel) {
        cb.onOzel('buz', bilgiPaketi);
      }
      return;
    }

    if (m.tip === 'kopuk') {
      baloncuklarOlustur(m, durum.sonVw, durum.sonVh);
      if (cb.onOzel) {
        cb.onOzel('kopuk', bilgiPaketi);
      }
      return;
    }

    yarimParcalarOlustur(m, kesikAci);
    if (cb.onKesim) {
      cb.onKesim(bilgiPaketi);
    }
  }

  // Yeni mod başlarken eskisini kapat: iki mod üst üste binmez
  function modlariBitir() {
    durum.yagmurSure = 0;
    durum.buzSure = 0;
    durum.dondurmaSure = 0;
    durum.atesSure = 0;
  }

  function atesZinciriKur(kaynak) {
    var menzil = ATES_MENZIL * clamp(Math.min(durum.sonVw, durum.sonVh) / 768, 0.6, 1.5);
    var adaylar = [];
    for (var i = 0; i < durum.meyveler.length; i++) {
      var n = durum.meyveler[i];
      if (n === kaynak || n.sil || n.zincirde || n.tip === 'dev_karpuz' || (n.korunma || 0) > 0) continue;
      var d = Math.hypot(n.x - kaynak.x, n.y - kaynak.y);
      if (d <= menzil + n.r * 0.5) adaylar.push({ m: n, d: d });
    }
    adaylar.sort(function (a, b) { return a.d - b.d; });
    var adet = Math.min(adaylar.length, 6);
    for (var k = 0; k < adet; k++) {
      adaylar[k].m.zincirde = true;
      durum.zincir.push({ m: adaylar[k].m, kalan: ATES_ARALIK * (k + 1) });
    }
  }

  function zincirGuncelle(dt) {
    if (!durum.zincir.length) return;
    var kesildi = false;
    for (var i = durum.zincir.length - 1; i >= 0; i--) {
      var z = durum.zincir[i];
      z.kalan -= dt;
      if (z.kalan <= 0) {
        durum.zincir.splice(i, 1);
        if (!z.m.sil && durum.meyveler.indexOf(z.m) !== -1) {
          meyveyiKes(z.m, rand(-1.2, 1.2));
          kesildi = true;
        }
      }
    }
    if (kesildi) {
      durum.meyveler = durum.meyveler.filter(function (item) { return !item.sil; });
    }
  }

  function hediyeFiskirt(m, vw, vh) {
    var adet = 8 + Math.floor(Math.random() * 3);
    var hizOlcek = clamp(vh / 768, 0.75, 1.4);
    for (var i = 0; i < adet; i++) {
      var aci = -Math.PI * (0.12 + 0.76 * (i / (adet - 1))) + rand(-0.08, 0.08);
      var hiz = rand(380, 600) * hizOlcek;
      var yeni = meyveOlustur(rastgeleNormalTip(), vw, vh, {
        boyCarpan: 0.62,
        patla: { x: m.x, y: m.y, vx: Math.cos(aci) * hiz * 0.8, vy: Math.sin(aci) * hiz - 120 * hizOlcek }
      });
      yeni.korunma = 0.3;
      yeni.olcek = 0.3;
    }
  }

  function cizgiIleKesimKontrol(x1, y1, x2, y2, kesikAci) {
    var i, m, b;

    // Önce mevcut baloncukları kontrol et; yeni doğan baloncuklar aynı darbede patlamasın diye 0.15 sn koruma uygula
    var baloncukPatladi = false;
    for (i = 0; i < durum.baloncuklar.length; i++) {
      b = durum.baloncuklar[i];
      if (b.sil || b.yas < 0.15) continue;
      if (dogruCemberKesisir(x1, y1, x2, y2, b.x, b.y, b.r * KESIM_CARPAN)) {
        b.sil = true;
        baloncukPatladi = true;
        if (cb.onBaloncuk) {
          cb.onBaloncuk(b.x, b.y);
        }
      }
    }

    if (baloncukPatladi) {
      durum.baloncuklar = durum.baloncuklar.filter(function (item) { return !item.sil; });
    }

    var degisenVar = false;
    for (i = 0; i < durum.meyveler.length; i++) {
      m = durum.meyveler[i];
      if (m.sil || (m.korunma || 0) > 0) continue;
      if (dogruCemberKesisir(x1, y1, x2, y2, m.x, m.y, m.r * KESIM_CARPAN)) {
        meyveyiKes(m, kesikAci);
        degisenVar = true;
      }
    }

    if (degisenVar) {
      durum.meyveler = durum.meyveler.filter(function (item) { return !item.sil; });
    }
  }

  function dalgaFirlat(vw, vh) {
    var oran = durum.toplamSure > 0 ? clamp(durum.gecenSure / durum.toplamSure, 0, 1) : 0;
    var no = durum.dalgaNo;
    durum.dalgaNo += 1;

    // İlk dalga her zaman 2–3 büyük, yumuşak meyveyle başlar ki Feza 1. saniyede hemen kessin
    if (no === 0) {
      var baslangicTipler = ['karpuz', 'cilek', 'portakal'];
      var adet0 = 3;
      for (var i = 0; i < adet0; i++) {
        var xOran = 0.30 + i * 0.20;
        gecikmeliFirlat(i * 0.14, baslangicTipler[i % baslangicTipler.length], {
          x: vw * xOran,
          hedefX: vw * clamp(xOran + (0.5 - xOran) * 0.25, 0.25, 0.75),
          tepeY: vh * rand(0.28, 0.40)
        });
      }
      durum.dalgaSayac = clamp(2.1 * (durum.toplamSure / 90), 1.25, 2.2);
      return;
    }

    // Koreografili dalga desenleri
    var desenIndex = no % 4;
    if (oran < 0.18 && desenIndex === 3) desenIndex = 0;

    if (desenIndex === 0) {
      // Yumuşak ark (2-3 meyve)
      var sayi0 = oran > 0.55 ? 3 : 2;
      for (var a = 0; a < sayi0; a++) {
        gecikmeliFirlat(a * 0.18, rastgeleNormalTip(), {
          tepeY: vh * rand(0.11, 0.38)
        });
      }
    } else if (desenIndex === 1) {
      // İkiz fıskiye (sağlı-sollu simetrik fırlatma + opsiyonel orta)
      gecikmeliFirlat(0, rastgeleNormalTip(), {
        x: vw * rand(0.25, 0.34),
        hedefX: vw * rand(0.36, 0.48),
        tepeY: vh * rand(0.11, 0.38)
      });
      gecikmeliFirlat(0.08, rastgeleNormalTip(), {
        x: vw * rand(0.66, 0.75),
        hedefX: vw * rand(0.52, 0.64),
        tepeY: vh * rand(0.11, 0.38)
      });
      if (oran > 0.30) {
        gecikmeliFirlat(0.26, rastgeleNormalTip(), {
          x: vw * 0.50,
          hedefX: vw * rand(0.45, 0.55),
          tepeY: vh * rand(0.11, 0.38)
        });
      }
    } else if (desenIndex === 2) {
      // Yan yaylım (soldan ve sağdan çapraz geçiş)
      var yanAdet = oran > 0.5 ? 4 : 3;
      for (var s = 0; s < yanAdet; s++) {
        gecikmeliFirlat(s * 0.22, rastgeleNormalTip(), {
          yanTaraf: (s % 2 === 0) ? -1 : 1,
          tepeY: vh * rand(0.11, 0.38)
        });
      }
    } else {
      // Büyük parti dalgası (4-5 meyve yelpaze)
      var fanAdet = oran > 0.68 ? 5 : 4;
      for (var f = 0; f < fanAdet; f++) {
        var frac = fanAdet > 1 ? f / (fanAdet - 1) : 0.5;
        gecikmeliFirlat(f * 0.13, rastgeleNormalTip(), {
          x: vw * (0.22 + frac * 0.56),
          hedefX: vw * (0.28 + frac * 0.44),
          tepeY: vh * rand(0.11, 0.38)
        });
      }
    }

    // Ara sıra yandan çapraz gelen bir sürpriz meyve
    if (Math.random() < 0.35) {
      gecikmeliFirlat(rand(0.3, 0.7), rastgeleNormalTip(), {
        yanTaraf: Math.random() < 0.5 ? -1 : 1,
        tepeY: vh * rand(0.12, 0.35)
      });
    }

    var bazBekleme = 1.95 - oran * 0.6; // 1.95s -> 1.35s arası yumuşak hızlanma
    if (durum.toplamSure < 45) {
      bazBekleme *= clamp(durum.toplamSure / 45, 0.65, 1);
    }
    durum.dalgaSayac = Math.max(1.0, bazBekleme);
  }

  // --- "Anlar": her 8–12 sn'de bir farklı koreografi ---
  var AN_LISTESI = ['cesme', 'gecit', 'kalp', 'daire', 'ikizler', 'dev', 'yagmur'];

  function dikeyAtis(tip, hx, hy, Tmax, vw, vh, boyCarpan) {
    var g = yercekimiAl(vh);
    var r = meyveYaricapAl(tip, vw, vh) * (boyCarpan || 1);
    var h = Math.max(100, vh + r + 23 - hy);
    var t = Math.sqrt(2 * h / g);
    gecikmeliFirlat(Math.max(0, Tmax - t), tip, { x: hx, dikey: true, tepeY: hy, serbestTepe: true, boyCarpan: boyCarpan || 1 });
  }

  function anBaslat(vw, vh) {
    var secenekler = AN_LISTESI.filter(function (a) { return a !== durum.sonAn; });
    var an = secenekler[Math.floor(Math.random() * secenekler.length)];
    durum.sonAn = an;
    durum.anAd = an;
    var sure = 3;
    var i, n, tip, g = yercekimiAl(vh);
    var Tmax = Math.sqrt(2 * (vh * 1.05) / g);

    if (an === 'cesme') {
      // Ortadan yelpaze gibi fışkıran meyve çeşmesi
      n = 10;
      for (i = 0; i < n; i++) {
        var f = i / (n - 1);
        var yonlu = (i % 2 === 0) ? f : 1 - f;
        gecikmeliFirlat(i * 0.16, rastgeleNormalTip(), {
          x: vw * rand(0.46, 0.54),
          hedefX: vw * (0.12 + yonlu * 0.76),
          tepeY: vh * rand(0.10, 0.32)
        });
      }
      sure = 2.6;
    } else if (an === 'gecit') {
      // Sıra sıra geçit: önce soldan, sonra sağdan aynı yükseklikte dizi
      tip = rastgeleNormalTip();
      for (i = 0; i < 5; i++) {
        gecikmeliFirlat(i * 0.3, tip, { yanTaraf: -1, tepeY: vh * 0.2, hedefX: vw * 0.62 });
      }
      tip = rastgeleNormalTip();
      for (i = 0; i < 5; i++) {
        gecikmeliFirlat(1.9 + i * 0.3, tip, { yanTaraf: 1, tepeY: vh * 0.36, hedefX: vw * 0.38 });
      }
      sure = 3.8;
    } else if (an === 'kalp' || an === 'daire') {
      // Meyveler tepe noktasında aynı anda bir kalp / daire çizer
      n = an === 'kalp' ? 10 : 8;
      var S = Math.min(vw, vh) * 0.30;
      var cx = vw * 0.5;
      var cy = an === 'kalp' ? vh * 0.30 : vh * 0.32;
      tip = rastgeleNormalTip();
      for (i = 0; i < n; i++) {
        var t = (Math.PI * 2 * i) / n;
        var hx, hy;
        if (an === 'kalp') {
          var s = Math.sin(t);
          hx = cx + S * (s * s * s);
          hy = cy - S * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16;
        } else {
          hx = cx + Math.cos(t) * S * 0.8;
          hy = cy + Math.sin(t) * S * 0.62;
        }
        dikeyAtis(an === 'kalp' ? tip : rastgeleNormalTip(), hx, hy, Tmax, vw, vh, 0.72);
      }
      sure = Tmax + 1.2;
    } else if (an === 'ikizler') {
      // Aynı meyveden ikizler, ayna gibi simetrik
      for (i = 0; i < 4; i++) {
        tip = rastgeleNormalTip();
        var d = rand(0.18, 0.36);
        var ty = vh * rand(0.12, 0.30);
        gecikmeliFirlat(i * 0.6, tip, { x: vw * (0.5 - d), hedefX: vw * (0.5 - d * 0.45), tepeY: ty });
        gecikmeliFirlat(i * 0.6, tip, { x: vw * (0.5 + d), hedefX: vw * (0.5 + d * 0.45), tepeY: ty });
      }
      sure = 2.8;
    } else if (an === 'dev') {
      // Tek kocaman meyve (tek kesişte biter), yanında iki minik arkadaş
      tip = rastgeleNormalTip();
      dikeyAtis(tip, vw * 0.5, vh * 0.22, Tmax, vw, vh, 1.9);
      dikeyAtis(rastgeleNormalTip(), vw * 0.22, vh * 0.30, Tmax + 0.5, vw, vh, 0.7);
      dikeyAtis(rastgeleNormalTip(), vw * 0.78, vh * 0.30, Tmax + 0.5, vw, vh, 0.7);
      sure = Tmax + 1.2;
    } else {
      // Gökten yavaşça yağan meyveler
      n = 12;
      for (i = 0; i < n; i++) {
        gecikmeliFirlat(i * 0.25, rastgeleNormalTip(), {
          dusen: true,
          x: vw * (0.08 + ((i * 0.37) % 1) * 0.84)
        });
      }
      sure = 3.6;
    }
    return sure;
  }

  function modAktifMi() {
    return durum.yagmurSure > 0 || durum.buzSure > 0 || durum.dondurmaSure > 0 ||
      durum.atesSure > 0 || Boolean(aktifDevKarpuzAl());
  }

  function ekrandakiSayi(vh) {
    var n = durum.bekleyenFirlatmalar.length;
    for (var i = 0; i < durum.meyveler.length; i++) {
      var m = durum.meyveler[i];
      if (!m.sil && m.y < vh + m.r) n++;
    }
    return n;
  }

  function dalgaYonetmeniGuncelle(dt, vw, vh) {
    // Bekleyen gecikmeli fırlatmalar (dev karpuz varken yeni normal akışı duraklat)
    var devVar = Boolean(aktifDevKarpuzAl());
    for (var i = durum.bekleyenFirlatmalar.length - 1; i >= 0; i--) {
      var item = durum.bekleyenFirlatmalar[i];
      item.kalan -= dt;
      if (item.kalan <= 0) {
        durum.bekleyenFirlatmalar.splice(i, 1);
        if (!devVar || item.tip === 'dev_karpuz') {
          meyveOlustur(item.tip, vw, vh, item.secenek);
        }
      }
    }

    // Planlanmış özel meyveler (her round uzunluğunda garantili!)
    for (var p = 0; p < durum.ozelPlan.length; p++) {
      var ozel = durum.ozelPlan[p];
      if (!ozel.atildi && durum.gecenSure >= ozel.zaman) {
        // Mod açan özeller başka bir mod sürerken bekler (üst üste binmesin)
        var modlu = ozel.tip !== 'kopuk' && ozel.tip !== 'hediye';
        if (modlu && modAktifMi()) continue;
        if (durum.gecenSure > durum.toplamSure - 2.5) { ozel.atildi = true; continue; }
        ozel.atildi = true;
        if (ozel.tip === 'dev_karpuz') {
          if (!devVar) {
            meyveOlustur('dev_karpuz', vw, vh, { ortada: false });
            devVar = true;
          }
        } else {
          meyveOlustur(ozel.tip, vw, vh, {
            x: vw * rand(0.30, 0.70),
            hedefX: vw * rand(0.40, 0.60),
            tepeY: vh * rand(0.14, 0.30)
          });
        }
      }
    }

    // Son 0.8s kala yeni dalga açma
    if (durum.gecenSure >= Math.max(0, durum.toplamSure - 0.8)) {
      return;
    }

    if (devVar) {
      return;
    }

    // Gökkuşağı Yağmuru: sağdan ve soldan hızlı meyve fıskiyesi (~4-5 meyve/sn)
    if (durum.yagmurSure > 0) {
      durum.yagmurSayac -= dt;
      if (durum.yagmurSayac <= 0) {
        durum.yagmurTaraf = -durum.yagmurTaraf;
        meyveOlustur(rastgeleNormalTip(), vw, vh, {
          yanTaraf: durum.yagmurTaraf,
          tepeY: vh * rand(0.19, 0.43)
        });
        durum.yagmurSayac = 0.22; // ~4.5 meyve/sn
      }
      return;
    }

    // Dondurma Şöleni: renkli dondurma topları gökten yavaşça yağar
    if (durum.dondurmaSure > 0) {
      durum.dondurmaSayac -= dt;
      if (durum.dondurmaSayac <= 0) {
        meyveOlustur('dondurma_topu', vw, vh, {
          dusen: true,
          renk: DONDURMA_RENKLER[Math.floor(Math.random() * DONDURMA_RENKLER.length)]
        });
        durum.dondurmaSayac = 0.24;
      }
      return;
    }

    // Anlar (çeşme, geçit, kalp...) — mod yokken her 8–12 sn
    durum.anSayac -= dt;
    if (durum.anSayac <= 0 && durum.gecenSure < durum.toplamSure - 4) {
      if (modAktifMi()) {
        durum.anSayac = 1.5;
      } else {
        var anSure = anBaslat(vw, vh);
        durum.dalgaSayac = Math.max(durum.dalgaSayac, anSure + 0.5);
        durum.anSayac = anSure + rand(8, 12) * clamp(durum.toplamSure / 90, 0.4, 1);
        durum.dolguSayac = anSure;
      }
    }

    durum.dalgaSayac -= dt;
    if (durum.dalgaSayac <= 0) {
      durum.anAd = '';
      dalgaFirlat(vw, vh);
    }

    // Sakin anda bile ekranda en az 3 meyve olsun
    durum.dolguSayac -= dt;
    if (durum.dolguSayac <= 0 && ekrandakiSayi(vh) < 4) {
      var yandan = Math.random() < 0.3;
      gecikmeliFirlat(0, rastgeleNormalTip(), yandan
        ? { yanTaraf: Math.random() < 0.5 ? -1 : 1, tepeY: vh * rand(0.12, 0.38) }
        : { tepeY: vh * rand(0.10, 0.40) });
      durum.dolguSayac = 0.4;
    }
  }

  function botEfektNoktasiGonder(x, y, bitir) {
    if (!window.EFEKT) return;
    if (bitir) {
      if (typeof window.EFEKT.izTemizle === 'function') {
        window.EFEKT.izTemizle('oto-bot');
      }
    } else if (typeof window.EFEKT.izNoktaEkle === 'function') {
      window.EFEKT.izNoktaEkle('oto-bot', x, y);
    }
  }

  function botGuncelle(dt, vw, vh) {
    if (!durum.otoModu) return;
    var bot = durum.bot;
    if (bot.bekle > 0) {
      bot.bekle -= dt;
    }

    var dev = aktifDevKarpuzAl();
    var hedefX = null;
    var hedefY = null;
    var hiz = 1750 * ekranOlcegiAl(vw, vh);

    if (dev) {
      // Dev Karpuz'a hızlı ve enerjik sağ-sol kesimler yap
      var yanOfset = bot.devYon * (dev.r * 0.78);
      hedefX = dev.x + yanOfset;
      hedefY = dev.y + Math.sin(durum.gecenSure * 11) * (dev.r * 0.25);
      hiz = 2400 * ekranOlcegiAl(vw, vh);

      if (!bot.basili) {
        bot.x = dev.x - dev.r * 0.85;
        bot.y = dev.y;
        bot.basili = true;
        pointerBasla('oto-bot', bot.x, bot.y);
        botEfektNoktasiGonder(bot.x, bot.y, false);
      }

      var dxDev = hedefX - bot.x;
      var dyDev = hedefY - bot.y;
      var distDev = Math.hypot(dxDev, dyDev);
      if (distDev <= hiz * dt + 8) {
        bot.x = hedefX;
        bot.y = hedefY;
        bot.devYon = -bot.devYon;
      } else {
        bot.x += (dxDev / distDev) * hiz * dt;
        bot.y += (dyDev / distDev) * hiz * dt;
      }
      pointerHareket('oto-bot', bot.x, bot.y);
      botEfektNoktasiGonder(bot.x, bot.y, false);
      return;
    }

    // Görünür alandaki kesilebilir hedefi seç (özel meyveler -> en yakın meyve -> baloncuklar)
    var enIyi = null;
    var enIyiSkor = Infinity;
    var meyveHizCarpan = durum.meyveler.length >= 2 ? 1.45 : 1.0;
    hiz *= meyveHizCarpan;

    for (var i = 0; i < durum.meyveler.length; i++) {
      var m = durum.meyveler[i];
      if (m.sil) continue;
      var gorunurEsik = (m.vy > 0) ? vh * 0.88 : vh * 0.70;
      if (m.y > gorunurEsik || m.y < -m.r || m.x < 10 || m.x > vw - 10) continue;
      var mesafe = Math.hypot(m.x - bot.x, m.y - bot.y);
      var oncelik = (OZEL_TIPLER[m.tip] && m.tip !== 'dev_karpuz') ? mesafe * 0.45 : mesafe;
      if (oncelik < enIyiSkor) {
        enIyiSkor = oncelik;
        enIyi = m;
      }
    }

    if (!enIyi) {
      for (var b = 0; b < durum.baloncuklar.length; b++) {
        var bal = durum.baloncuklar[b];
        if (bal.sil || bal.yas < 0.15) continue;
        if (bal.y > vh * 0.90 || bal.y < 10) continue;
        var dBal = Math.hypot(bal.x - bot.x, bal.y - bot.y);
        if (dBal < enIyiSkor) {
          enIyiSkor = dBal;
          enIyi = bal;
        }
      }
    }

    if (!enIyi) {
      if (bot.basili) {
        bot.basili = false;
        pointerBitir('oto-bot');
        botEfektNoktasiGonder(bot.x, bot.y, true);
      }
      return;
    }

    if (!bot.basili) {
      // Meyveyi doğal kesmek için hemen kenarından başlat
      var girisAci = Math.atan2(enIyi.y - vh * 0.5, enIyi.x - vw * 0.5) + 0.7;
      var basX = clamp(enIyi.x - Math.cos(girisAci) * (enIyi.r + 36), 16, vw - 16);
      var basY = clamp(enIyi.y - Math.sin(girisAci) * (enIyi.r + 36), 16, vh - 16);
      bot.x = basX;
      bot.y = basY;
      bot.basili = true;
      pointerBasla('oto-bot', bot.x, bot.y);
      botEfektNoktasiGonder(bot.x, bot.y, false);
    }

    var dx = enIyi.x - bot.x;
    var dy = enIyi.y - bot.y;
    var dist = Math.hypot(dx, dy);

    if (dist <= 0.001) {
      pointerHareket('oto-bot', enIyi.x, enIyi.y);
      botEfektNoktasiGonder(enIyi.x, enIyi.y, false);
      return;
    }

    // Hedefin biraz ötesine doğru süpür ki kesim açısı doğal olsun
    var adim = hiz * dt;
    if (adim >= dist) {
      var ileri = Math.min(enIyi.r + 22, adim - dist + enIyi.r * 0.65);
      bot.x = clamp(enIyi.x + (dx / dist) * ileri, 8, vw - 8);
      bot.y = clamp(enIyi.y + (dy / dist) * ileri, 8, vh - 8);
    } else {
      bot.x += (dx / dist) * adim;
      bot.y += (dy / dist) * adim;
    }

    pointerHareket('oto-bot', bot.x, bot.y);
    botEfektNoktasiGonder(bot.x, bot.y, false);
  }

  // --- Genel API Metotları ---

  function kur(callbacks) {
    callbacks = callbacks || {};
    cb.onKesim = typeof callbacks.onKesim === 'function' ? callbacks.onKesim : null;
    cb.onKombo = typeof callbacks.onKombo === 'function' ? callbacks.onKombo : null;
    cb.onOzel = typeof callbacks.onOzel === 'function' ? callbacks.onOzel : null;
    cb.onDevVurus = typeof callbacks.onDevVurus === 'function' ? callbacks.onDevVurus : null;
    cb.onBaloncuk = typeof callbacks.onBaloncuk === 'function' ? callbacks.onBaloncuk : null;
  }

  function baslat(ayarlar) {
    var opts = ayarlar || {};
    durum.aktif = true;
    durum.toplamSure = (typeof opts.sure === 'number' && opts.sure > 0) ? opts.sure : 90;
    durum.gecenSure = 0;
    durum.otoModu = Boolean(opts.oto);

    durum.meyveler = [];
    durum.yarimlar = [];
    durum.baloncuklar = [];
    durum.bekleyenFirlatmalar = [];

    durum.parmaklar = Object.create(null);
    durum.parmakSirasi = [];
    komboTemizle();

    durum.yagmurSure = 0;
    durum.yagmurOran = 0;
    durum.yagmurSayac = 0;
    durum.yagmurTaraf = 1;

    durum.buzSure = 0;
    durum.buzOran = 0;

    durum.dondurmaSure = 0;
    durum.dondurmaOran = 0;
    durum.dondurmaSayac = 0;
    durum.atesSure = 0;
    durum.atesOran = 0;
    durum.zincir = [];
    durum.anSayac = clamp(6 * (durum.toplamSure / 90), 2.5, 6);
    durum.anAd = '';
    durum.sonAn = '';
    durum.dolguSayac = 1.5;
    _refYariCap = 0;

    durum.dalgaSayac = 0.22;
    durum.dalgaNo = 0;
    durum.ozelPlan = ozelPlanOlustur(durum.toplamSure);

    durum.kesilenToplam = 0;
    durum.enBuyukKombo = 0;

    durum.bot.x = durum.sonVw * 0.5;
    durum.bot.y = durum.sonVh * 0.52;
    durum.bot.basili = false;
    durum.bot.devYon = 1;
    durum.bot.bekle = 0;
  }

  function guncelle(dt, vw, vh) {
    if (!durum.aktif) return;
    dt = clamp(dt || 0, 0, 0.05);
    if (vw > 0) durum.sonVw = vw;
    if (vh > 0) durum.sonVh = vh;
    vw = durum.sonVw;
    vh = durum.sonVh;

    durum.gecenSure += dt;

    // Özel mod süreleri ve yumuşak geçiş oranları (0..1)
    if (durum.yagmurSure > 0) {
      durum.yagmurSure = Math.max(0, durum.yagmurSure - dt);
    }
    var yagmurHedef = durum.yagmurSure > 0 ? 1 : 0;
    durum.yagmurOran += (yagmurHedef - durum.yagmurOran) * Math.min(1, dt * 6.5);
    if (durum.yagmurOran < 0.004 && yagmurHedef === 0) durum.yagmurOran = 0;

    if (durum.buzSure > 0) {
      durum.buzSure = Math.max(0, durum.buzSure - dt);
    }
    var buzHedef = durum.buzSure > 0 ? 1 : 0;
    durum.buzOran += (buzHedef - durum.buzOran) * Math.min(1, dt * 6.5);
    if (durum.buzOran < 0.004 && buzHedef === 0) durum.buzOran = 0;

    if (durum.dondurmaSure > 0) durum.dondurmaSure = Math.max(0, durum.dondurmaSure - dt);
    var donHedef = durum.dondurmaSure > 0 ? 1 : 0;
    durum.dondurmaOran += (donHedef - durum.dondurmaOran) * Math.min(1, dt * 6.5);
    if (durum.dondurmaOran < 0.004 && donHedef === 0) durum.dondurmaOran = 0;

    if (durum.atesSure > 0) durum.atesSure = Math.max(0, durum.atesSure - dt);
    var atesHedef = durum.atesSure > 0 ? 1 : 0;
    durum.atesOran += (atesHedef - durum.atesOran) * Math.min(1, dt * 6.5);
    if (durum.atesOran < 0.004 && atesHedef === 0) durum.atesOran = 0;

    zincirGuncelle(dt);

    // Buz yavaşlatma zaman ölçeği: 1.0 -> 0.38x
    var zamanCarpan = 1 - (1 - BUZ_HIZ_ORANI) * durum.buzOran;
    var meyveDt = dt * zamanCarpan;
    var g = yercekimiAl(vh);

    // Kombo penceresi (0.18 sn)
    if (durum.kombo.adet > 0) {
      durum.kombo.sure -= dt;
      if (durum.kombo.sure <= 0) {
        komboBildir();
      }
    }

    dalgaYonetmeniGuncelle(dt, vw, vh);

    // Bütün meyveleri güncelle
    for (var i = durum.meyveler.length - 1; i >= 0; i--) {
      var m = durum.meyveler[i];
      if (m.sil) {
        durum.meyveler.splice(i, 1);
        continue;
      }

      if (m.tip === 'dev_karpuz') {
        m.yas += dt;
        if (m.vurusBekleme > 0) {
          m.vurusBekleme = Math.max(0, m.vurusBekleme - dt);
        }
        if (m.sarsinti > 0) {
          m.sarsinti = Math.max(0, m.sarsinti - dt * 4.2);
        }
        m.olcek += (1 - m.olcek) * Math.min(1, dt * 12);
        m.aci *= Math.pow(0.05, dt);

        if (m.yas <= m.maxYas) {
          var hedefDevX = vw * 0.5;
          var hedefDevY = vh * 0.44 + Math.sin(m.yas * 3.1) * 8;
          m.x += (hedefDevX - m.x) * Math.min(1, dt * 7.2);
          m.y += (hedefDevY - m.y) * Math.min(1, dt * 6.4);
        } else {
          // 5.5 sn sonunda patlamadıysa ceza olmadan zarifçe aşağı süzülerek kaybolur
          m.vy += g * 0.65 * dt;
          m.y += m.vy * dt;
          if (m.y > vh + m.r + 80) {
            durum.meyveler.splice(i, 1);
          }
        }
        continue;
      }

      m.yas += meyveDt;
      if (m.korunma > 0) m.korunma -= dt;
      m.vy += g * (m.gCarpan || 1) * meyveDt;
      m.x += m.vx * meyveDt;
      m.y += m.vy * meyveDt;
      m.aci += m.vAci * meyveDt;
      m.olcek += (1 - m.olcek) * Math.min(1, dt * 10);

      if (m.y > vh + m.r + 95 && m.vy > 0) {
        durum.meyveler.splice(i, 1);
      }
    }

    // Kesilmiş yarımları güncelle
    for (var j = durum.yarimlar.length - 1; j >= 0; j--) {
      var p = durum.yarimlar[j];
      p.yas += meyveDt;
      p.vy += g * 0.92 * meyveDt;
      p.x += p.vx * meyveDt;
      p.y += p.vy * meyveDt;
      p.aci += p.vAci * meyveDt;

      p.alfa = 1;

      if (p.y > vh + p.r + 100 || p.yas > 8 || p.x < -p.r - 200 || p.x > vw + p.r + 200) {
        durum.yarimlar.splice(j, 1);
      }
    }

    // Süzülen mini sabun baloncuklarını güncelle (6 sn yukarı ve yana nazik süzülme)
    for (var b = durum.baloncuklar.length - 1; b >= 0; b--) {
      var bal = durum.baloncuklar[b];
      if (bal.sil) {
        durum.baloncuklar.splice(b, 1);
        continue;
      }
      bal.yas += dt;
      bal.vx *= Math.pow(0.32, dt);
      bal.vy += (-38 - bal.vy) * Math.min(1, dt * 1.4);

      bal.x += (bal.vx + Math.sin(bal.yas * 2.6 + bal.faz) * 30) * dt;
      bal.y += bal.vy * dt;

      // Ekran kenarlarından yumuşakça içeri yansıt
      if (bal.x < bal.r + 10) {
        bal.x = bal.r + 10;
        bal.vx = Math.abs(bal.vx) + 20;
      } else if (bal.x > vw - bal.r - 10) {
        bal.x = vw - bal.r - 10;
        bal.vx = -Math.abs(bal.vx) - 20;
      }
      if (bal.y < bal.r + 18) {
        bal.y = bal.r + 18;
        bal.vy = Math.abs(bal.vy) * 0.4 + 12;
      }

      if (bal.yas > bal.maxYas - 0.8) {
        bal.alfa = clamp((bal.maxYas - bal.yas) / 0.8, 0, 1);
      }
      if (bal.yas >= bal.maxYas) {
        durum.baloncuklar.splice(b, 1);
      }
    }

    botGuncelle(dt, vw, vh);
  }

  function yedekMeyveCiz(ctx, m) {
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(m.aci || 0);
    ctx.scale(m.olcek || 1, m.olcek || 1);
    ctx.beginPath();
    ctx.arc(0, 0, m.r, 0, Math.PI * 2);
    ctx.fillStyle = (m.bilgi && m.bilgi.disRenk) ? m.bilgi.disRenk : '#FF6B6B';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.stroke();
    ctx.restore();
  }

  function cizBaloncuk(ctx, b, zaman) {
    ctx.save();
    ctx.globalAlpha = b.alfa;
    var nefes = 1 + Math.sin((zaman || b.yas) * 4.2 + b.faz) * 0.055;
    var rx = b.r * nefes;
    var ry = b.r / nefes;

    ctx.translate(b.x, b.y);
    ctx.scale(rx / b.r, ry / b.r);

    var r = b.r;
    var grad = ctx.createRadialGradient(-r * 0.25, -r * 0.28, r * 0.1, 0, 0, r);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
    grad.addColorStop(0.55, 'rgba(180, 238, 255, 0.16)');
    grad.addColorStop(0.86, b.renk || 'rgba(255, 170, 240, 0.42)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.78)');

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.lineWidth = 2.2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.stroke();

    // Parlak baloncuk yansıması
    ctx.beginPath();
    ctx.ellipse(-r * 0.34, -r * 0.34, r * 0.24, r * 0.12, -0.65, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(r * 0.32, r * 0.34, r * 0.09, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.fill();

    ctx.restore();
  }

  function ciz(ctx, vw, vh, zaman) {
    if (!ctx) return;
    var meyvelerApi = window.MEYVELER;
    var cizYarimFn = (meyvelerApi && typeof meyvelerApi.cizYarim === 'function') ? meyvelerApi.cizYarim : null;
    var cizButunFn = (meyvelerApi && typeof meyvelerApi.cizButun === 'function') ? meyvelerApi.cizButun : null;

    var i;
    for (i = 0; i < durum.yarimlar.length; i++) {
      var parca = durum.yarimlar[i];
      ctx.save();
      if (cizYarimFn) {
        cizYarimFn(ctx, parca, zaman);
      } else {
        ctx.globalAlpha = parca.alfa;
        yedekMeyveCiz(ctx, parca);
      }
      ctx.restore();
    }

    for (i = 0; i < durum.meyveler.length; i++) {
      var m = durum.meyveler[i];
      ctx.save();
      if (cizButunFn) {
        cizButunFn(ctx, m, zaman);
      } else {
        yedekMeyveCiz(ctx, m);
      }
      ctx.restore();
    }

    for (i = 0; i < durum.baloncuklar.length; i++) {
      cizBaloncuk(ctx, durum.baloncuklar[i], zaman);
    }
  }

  function pointerBasla(id, x, y) {
    var key = String(id);
    if (!durum.parmaklar[key]) {
      if (durum.parmakSirasi.length >= MAX_PARMAK) {
        return;
      }
      durum.parmakSirasi.push(key);
    }
    durum.parmaklar[key] = {
      id: id,
      x: x,
      y: y,
      prevX: x,
      prevY: y,
      sonAci: -0.35
    };

    if (!durum.aktif) return;
    // Doğrudan dokunuş (prevX === x nokta-daire kontrolü): baloncuklar, dev karpuz ve meyveler hemen tepki verir
    cizgiIleKesimKontrol(x, y, x, y, -0.35);
  }

  function pointerHareket(id, x, y) {
    var key = String(id);
    var p = durum.parmaklar[key];
    if (!p) return;

    p.prevX = p.x;
    p.prevY = p.y;
    p.x = x;
    p.y = y;

    var dx = x - p.prevX;
    var dy = y - p.prevY;
    var aci = (dx * dx + dy * dy > 0.0001) ? Math.atan2(dy, dx) : p.sonAci;
    p.sonAci = aci;

    if (!durum.aktif) return;
    cizgiIleKesimKontrol(p.prevX, p.prevY, p.x, p.y, aci);
  }

  function pointerBitir(id) {
    var key = String(id);
    if (durum.parmaklar[key]) {
      delete durum.parmaklar[key];
      var idx = durum.parmakSirasi.indexOf(key);
      if (idx !== -1) {
        durum.parmakSirasi.splice(idx, 1);
      }
    }

    if (durum.kombo.adet >= 3) {
      komboBildir();
    }
  }

  function testMeyveFirlat(tip, vw, vh) {
    var w = vw || durum.sonVw || (typeof window !== 'undefined' ? window.innerWidth : 1024) || 1024;
    var h = vh || durum.sonVh || (typeof window !== 'undefined' ? window.innerHeight : 768) || 768;
    durum.sonVw = w;
    durum.sonVh = h;
    if (!durum.aktif) {
      durum.aktif = true;
    }

    var secilenTip = tip || 'karpuz';
    if (secilenTip === 'dev_karpuz') {
      durum.meyveler = durum.meyveler.filter(function (m) {
        return m.tip !== 'dev_karpuz';
      });
    }

    return meyveOlustur(secilenTip, w, h, { ortada: true });
  }

  function durumAl() {
    return {
      meyveSayisi: durum.meyveler.length,
      yarimSayisi: durum.yarimlar.length,
      baloncukSayisi: durum.baloncuklar.length,
      yagmurOran: durum.yagmurOran,
      buzOran: durum.buzOran,
      dondurmaOran: durum.dondurmaOran,
      atesOran: durum.atesOran,
      an: durum.anAd,
      devAktif: Boolean(aktifDevKarpuzAl()),
      kesilenToplam: durum.kesilenToplam,
      enBuyukKombo: durum.enBuyukKombo
    };
  }

  window.FIZIK = {
    kur: kur,
    baslat: baslat,
    guncelle: guncelle,
    ciz: ciz,
    pointerBasla: pointerBasla,
    pointerHareket: pointerHareket,
    pointerBitir: pointerBitir,
    testMeyveFirlat: testMeyveFirlat,
    durumAl: durumAl
  };
})();
