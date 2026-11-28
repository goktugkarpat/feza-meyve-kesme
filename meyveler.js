(function (global) {
  'use strict';

  var RETINA = 2;
  var OUTLINE_COLOR = 'rgba(48, 16, 22, 0.88)';
  var KESIT_ACI_SAYISI = 32;
  var IC_R = 64;
  var IC_PAD = 8;
  var IC_BOX = (IC_R + IC_PAD) * 2; // 144

  var TIPLER = {
    karpuz: {
      id: 'karpuz',
      ad: 'Karpuz',
      yariCap: 65,
      disRenk: '#1D9E4B',
      icRenk: '#FF3B5C',
      cekirdekRenk: '#23181A',
      suRenk: '#FF3B5C',
      puan: 2,
      ozelMi: false
    },
    cilek: {
      id: 'cilek',
      ad: 'Çilek',
      yariCap: 47,
      disRenk: '#F01E4A',
      icRenk: '#FFB8C8',
      cekirdekRenk: '#FFD859',
      suRenk: '#FF2E63',
      puan: 1,
      ozelMi: false
    },
    portakal: {
      id: 'portakal',
      ad: 'Portakal',
      yariCap: 52,
      disRenk: '#FF7B1A',
      icRenk: '#FFA82B',
      cekirdekRenk: '#FFF3D1',
      suRenk: '#FF8C1A',
      puan: 1,
      ozelMi: false
    },
    muz: {
      id: 'muz',
      ad: 'Muz',
      yariCap: 56,
      disRenk: '#FFD82E',
      icRenk: '#FFF6CC',
      cekirdekRenk: '#D4B06A',
      suRenk: '#FFE047',
      puan: 1,
      ozelMi: false
    },
    elma: {
      id: 'elma',
      ad: 'Elma',
      yariCap: 51,
      disRenk: '#E8222E',
      icRenk: '#FFF3D6',
      cekirdekRenk: '#5A321F',
      suRenk: '#FF4D4D',
      puan: 1,
      ozelMi: false
    },
    ananas: {
      id: 'ananas',
      ad: 'Ananas',
      yariCap: 60,
      disRenk: '#F2A918',
      icRenk: '#FFE347',
      cekirdekRenk: '#F7C222',
      suRenk: '#FFD026',
      puan: 2,
      ozelMi: false
    },
    kivi: {
      id: 'kivi',
      ad: 'Kivi',
      yariCap: 47,
      disRenk: '#9E6B3B',
      icRenk: '#78E836',
      cekirdekRenk: '#1E1A16',
      suRenk: '#6EEB34',
      puan: 1,
      ozelMi: false
    },
    uzum: {
      id: 'uzum',
      ad: 'Üzüm',
      yariCap: 52,
      disRenk: '#8834F0',
      icRenk: '#C99BFF',
      cekirdekRenk: '#5B209E',
      suRenk: '#9B4DFF',
      puan: 2,
      ozelMi: false
    },
    seftali: {
      id: 'seftali',
      ad: 'Şeftali',
      yariCap: 52,
      disRenk: '#FF6B5B',
      icRenk: '#FFBE78',
      cekirdekRenk: '#8A3B28',
      suRenk: '#FF7E6B',
      puan: 1,
      ozelMi: false
    },
    mersin: {
      id: 'mersin',
      ad: 'Yaban Mersini',
      yariCap: 44,
      disRenk: '#3E5FE0',
      icRenk: '#9FB8FF',
      cekirdekRenk: '#25357A',
      suRenk: '#5A7DFF',
      puan: 1,
      ozelMi: false
    },
    gokkusagi: {
      id: 'gokkusagi',
      ad: 'Gökkuşağı Yıldızı',
      yariCap: 56,
      disRenk: '#FF5CF4',
      icRenk: '#FFF380',
      cekirdekRenk: '#FFFFFF',
      suRenk: '#FF5CF4',
      puan: 5,
      ozelMi: true
    },
    buz: {
      id: 'buz',
      ad: 'Buz Çileği',
      yariCap: 52,
      disRenk: '#45D9FF',
      icRenk: '#D8F8FF',
      cekirdekRenk: '#FFFFFF',
      suRenk: '#5CE6FF',
      puan: 3,
      ozelMi: true
    },
    dev_karpuz: {
      id: 'dev_karpuz',
      ad: 'Dev Altın Karpuz',
      yariCap: 88,
      disRenk: '#FFD43B',
      icRenk: '#FF4769',
      cekirdekRenk: '#2B1B17',
      suRenk: '#FFD43B',
      puan: 10,
      ozelMi: true
    },
    dondurma: {
      id: 'dondurma',
      ad: 'Dondurma',
      yariCap: 56,
      disRenk: '#E8A04A',
      icRenk: '#FF8FC8',
      cekirdekRenk: '#A0623A',
      suRenk: '#FF8FC8',
      puan: 3,
      ozelMi: true
    },
    ates: {
      id: 'ates',
      ad: 'Ateş Meyvesi',
      yariCap: 54,
      disRenk: '#FF2E5A',
      icRenk: '#FFE45C',
      cekirdekRenk: '#1E0A0E',
      suRenk: '#FF6A1F',
      puan: 3,
      ozelMi: true
    },
    hediye: {
      id: 'hediye',
      ad: 'Hediye',
      yariCap: 52,
      disRenk: '#2FA8FF',
      icRenk: '#FFF7D6',
      cekirdekRenk: '#FF3D7F',
      suRenk: '#FF5C95',
      puan: 3,
      ozelMi: true
    },
    dondurma_topu: {
      id: 'dondurma_topu',
      ad: 'Dondurma Topu',
      yariCap: 48,
      disRenk: '#FF8FC8',
      icRenk: '#FFD1EA',
      cekirdekRenk: '#FFFFFF',
      suRenk: '#FF8FC8',
      puan: 2,
      ozelMi: false
    },
    kopuk: {
      id: 'kopuk',
      ad: 'Köpük Balonu',
      yariCap: 52,
      disRenk: '#A8F0FF',
      icRenk: '#FFFFFF',
      cekirdekRenk: '#FFE3FF',
      suRenk: '#A8F0FF',
      puan: 2,
      ozelMi: true
    }
  };

  var LISTE = [
    'karpuz',
    'cilek',
    'portakal',
    'muz',
    'elma',
    'ananas',
    'kivi',
    'uzum',
    'seftali',
    'mersin'
  ];

  var OZEL_LISTE = ['gokkusagi', 'buz', 'dev_karpuz', 'kopuk', 'dondurma', 'ates', 'hediye'];

  var _cache = {};
  var _shadowCanvas = null;
  var _hazir = false;

  function bilgi(tip) {
    return Object.prototype.hasOwnProperty.call(TIPLER, tip) ? TIPLER[tip] : TIPLER.karpuz;
  }

  function sinirla(v, min, max) {
    return v < min ? min : (v > max ? max : v);
  }

  function tuvalOlustur(w, h, retina) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    var c = document.createElement('canvas');
    var scale = retina || 1;
    c.width = Math.max(1, Math.round(w * scale));
    c.height = Math.max(1, Math.round(h * scale));
    var g = c.getContext('2d');
    if (!g) return null;
    if (scale !== 1) g.scale(scale, scale);
    g.lineJoin = 'round';
    g.lineCap = 'round';
    return { canvas: c, ctx: g };
  }

  // --- Shared Art Helpers ---

  // Outline thickness cap (R * 0.06) so small fruits don't look heavy
  var _konturMax = Infinity;

  function cizCevreCizgi(ctx, kalinlik, renk) {
    ctx.strokeStyle = renk || OUTLINE_COLOR;
    ctx.lineWidth = Math.min((kalinlik || 2.2) * 1.6, _konturMax);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Soft bottom shade + clean top-left shine, painted only over the fruit's own pixels
  function cizCilaKatmani(ctx, R) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    var gg = ctx.createRadialGradient(0, R * 1.15, R * 0.2, 0, R * 0.9, R * 1.05);
    gg.addColorStop(0, 'rgba(30, 10, 40, 0.22)');
    gg.addColorStop(1, 'rgba(30, 10, 40, 0)');
    ctx.fillStyle = gg;
    ctx.fillRect(-R * 1.5, -R * 1.5, R * 3, R * 3);
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(-R * 0.4, -R * 0.46, R * 0.17, R * 0.08, -0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(-R * 0.18, -R * 0.6, R * 0.045, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function cizParlaklik(ctx, x, y, rx, ry, aci, alfa) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(aci || 0);
    ctx.globalAlpha *= (alfa != null ? alfa : 0.72);
    var grad = ctx.createLinearGradient(0, -ry, 0, ry);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.12)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function cizKavisParlaklik(ctx, r, basAci, bitAci, yaricapOran, kalinlik, alfa) {
    ctx.save();
    ctx.globalAlpha *= (alfa != null ? alfa : 0.65);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = kalinlik;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, r * yaricapOran, basAci, bitAci);
    ctx.stroke();
    ctx.restore();
  }

  function cizAlttanYansima(ctx, r, aci, renk, kalinlik) {
    ctx.save();
    ctx.strokeStyle = renk;
    ctx.lineWidth = kalinlik || Math.max(2.5, r * 0.1);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.84, aci - 0.65, aci + 0.65);
    ctx.stroke();
    ctx.restore();
  }

  function cizYaprak(ctx, x, y, aci, uzunluk, genislik, renkAcik, renkKoyu) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(aci);
    var grad = ctx.createLinearGradient(0, 0, uzunluk, 0);
    grad.addColorStop(0, renkAcik || '#8AF55B');
    grad.addColorStop(1, renkKoyu || '#239E2D');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(uzunluk * 0.48, -genislik, uzunluk, 0);
    ctx.quadraticCurveTo(uzunluk * 0.48, genislik, 0, 0);
    ctx.closePath();
    ctx.fill();
    cizCevreCizgi(ctx, Math.max(1.5, uzunluk * 0.08));

    ctx.strokeStyle = 'rgba(225, 255, 200, 0.55)';
    ctx.lineWidth = Math.max(1.2, uzunluk * 0.06);
    ctx.beginPath();
    ctx.moveTo(uzunluk * 0.12, 0);
    ctx.quadraticCurveTo(uzunluk * 0.52, -genislik * 0.12, uzunluk * 0.84, 0);
    ctx.stroke();
    ctx.restore();
  }

  function cizSap(ctx, x1, y1, cx, cy, x2, y2, kalinlik) {
    ctx.save();
    ctx.strokeStyle = '#6E3B1F';
    ctx.lineWidth = kalinlik;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.stroke();

    ctx.strokeStyle = '#A8643B';
    ctx.lineWidth = kalinlik * 0.42;
    ctx.beginPath();
    ctx.moveTo(x1 - kalinlik * 0.15, y1);
    ctx.quadraticCurveTo(cx - kalinlik * 0.15, cy, x2 - kalinlik * 0.15, y2);
    ctx.stroke();
    ctx.restore();
  }

  function cizCekirdekDamla(ctx, x, y, w, h, aci, renk, parlak) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(aci);
    ctx.fillStyle = renk;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.58);
    ctx.bezierCurveTo(w * 0.56, -h * 0.1, w * 0.52, h * 0.55, 0, h * 0.55);
    ctx.bezierCurveTo(-w * 0.52, h * 0.55, -w * 0.56, -h * 0.1, 0, -h * 0.58);
    ctx.closePath();
    ctx.fill();
    if (parlak !== false) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.beginPath();
      ctx.ellipse(-w * 0.13, h * 0.05, Math.max(0.7, w * 0.14), Math.max(1, h * 0.2), -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function cizYildiz(ctx, x, y, disR, icR, kolSayisi, aci) {
    var k = kolSayisi || 5;
    ctx.save();
    ctx.translate(x, y);
    if (aci) ctx.rotate(aci);
    ctx.beginPath();
    for (var i = 0; i < k * 2; i++) {
      var r = (i % 2 === 0) ? disR : icR;
      var a = (i * Math.PI) / k - Math.PI / 2;
      var px = Math.cos(a) * r;
      var py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.restore();
  }

  function cizYumusakYildizYolu(ctx, disR, icR, kolSayisi) {
    var k = kolSayisi || 5;
    var adim = Math.PI / k;
    ctx.beginPath();
    for (var i = 0; i < k; i++) {
      var a0 = i * 2 * adim - Math.PI / 2;
      var aPrev = a0 - adim;
      var aNext = a0 + adim;
      var pPrevX = Math.cos(aPrev) * icR;
      var pPrevY = Math.sin(aPrev) * icR;
      var tipX = Math.cos(a0) * disR;
      var tipY = Math.sin(a0) * disR;
      var pNextX = Math.cos(aNext) * icR;
      var pNextY = Math.sin(aNext) * icR;

      var t1x = pPrevX + (tipX - pPrevX) * 0.68;
      var t1y = pPrevY + (tipY - pPrevY) * 0.68;
      var t2x = tipX + (pNextX - tipX) * 0.32;
      var t2y = tipY + (pNextY - tipY) * 0.32;

      if (i === 0) ctx.moveTo(pPrevX, pPrevY);
      ctx.lineTo(t1x, t1y);
      ctx.quadraticCurveTo(tipX, tipY, t2x, t2y);
      ctx.lineTo(pNextX, pNextY);
    }
    ctx.closePath();
  }

  function cizKarTanesi(ctx, x, y, r, aci, renk, alfa) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(aci || 0);
    ctx.globalAlpha *= (alfa != null ? alfa : 0.9);
    ctx.strokeStyle = renk || '#E8FCFF';
    ctx.lineWidth = Math.max(1.3, r * 0.2);
    ctx.lineCap = 'round';
    for (var i = 0; i < 3; i++) {
      var a = (i * Math.PI) / 3;
      var dx = Math.cos(a) * r;
      var dy = Math.sin(a) * r;
      ctx.beginPath();
      ctx.moveTo(-dx, -dy);
      ctx.lineTo(dx, dy);
      ctx.stroke();
      for (var s = -1; s <= 1; s += 2) {
        var bx = dx * 0.56 * s;
        var by = dy * 0.56 * s;
        var a1 = a + (s > 0 ? 0.55 : Math.PI - 0.55);
        var a2 = a - (s > 0 ? 0.55 : Math.PI - 0.55);
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a1) * r * 0.35, by + Math.sin(a1) * r * 0.35);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a2) * r * 0.35, by + Math.sin(a2) * r * 0.35);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // --- Silhouette Paths (used for both rendering and body-span measurement) ---

  function cilekYolu(ctx, R) {
    var w = R * 0.94;
    var h = R * 1.02;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.72);
    ctx.bezierCurveTo(w * 0.96, -h * 0.78, w * 1.08, -h * 0.04, w * 0.64, h * 0.54);
    ctx.bezierCurveTo(w * 0.36, h * 0.9, w * 0.16, h * 0.98, 0, h * 0.98);
    ctx.bezierCurveTo(-w * 0.16, h * 0.98, -w * 0.36, h * 0.9, -w * 0.64, h * 0.54);
    ctx.bezierCurveTo(-w * 1.08, -h * 0.04, -w * 0.96, -h * 0.78, 0, -h * 0.72);
    ctx.closePath();
  }

  function elmaYolu(ctx, R) {
    var w = R * 0.98;
    var h = R * 0.96;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.68);
    ctx.bezierCurveTo(w * 0.38, -h * 1.04, w * 1.12, -h * 0.68, w * 0.98, h * 0.1);
    ctx.bezierCurveTo(w * 0.88, h * 0.78, w * 0.36, h * 1.02, 0.1 * w, h * 0.88);
    ctx.quadraticCurveTo(0, h * 0.84, -0.1 * w, h * 0.88);
    ctx.bezierCurveTo(-w * 0.36, h * 1.02, -w * 0.88, h * 0.78, -w * 0.98, h * 0.1);
    ctx.bezierCurveTo(-w * 1.12, -h * 0.68, -w * 0.38, -h * 1.04, 0, -h * 0.68);
    ctx.closePath();
  }

  function seftaliYolu(ctx, R) {
    var w = R * 0.98;
    var h = R * 0.98;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.72);
    ctx.bezierCurveTo(w * 0.44, -h * 1.02, w * 1.08, -h * 0.55, w * 0.96, h * 0.14);
    ctx.bezierCurveTo(w * 0.82, h * 0.68, w * 0.25, h * 0.95, 0, h * 1.0);
    ctx.bezierCurveTo(-w * 0.25, h * 0.95, -w * 0.82, h * 0.68, -w * 0.96, h * 0.14);
    ctx.bezierCurveTo(-w * 1.08, -h * 0.55, -w * 0.44, -h * 1.02, 0, -h * 0.72);
    ctx.closePath();
  }

  // Banana: thick curved crescent built from a spine arc (belly passes near the center)
  var MUZ_A = 1.0;
  function muzNokta(R, th, ofs) {
    var C = R * 1.1, Rs = R * 1.2;
    var r = Rs + ofs;
    return [C - Math.cos(th) * r, Math.sin(th) * r];
  }
  function muzKalin(R, th) {
    var u = th / MUZ_A;
    return R * 0.43 * (1 - 0.7 * u * u);
  }
  function muzYolu(ctx, R) {
    var N = 22, i, th, p;
    ctx.beginPath();
    for (i = 0; i <= N; i++) {
      th = -MUZ_A + (2 * MUZ_A * i) / N;
      p = muzNokta(R, th, muzKalin(R, th));
      if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
    }
    var uc = muzNokta(R, MUZ_A + 0.07, 0);
    p = muzNokta(R, MUZ_A, -muzKalin(R, MUZ_A));
    ctx.quadraticCurveTo(uc[0], uc[1], p[0], p[1]);
    for (i = N; i >= 0; i--) {
      th = -MUZ_A + (2 * MUZ_A * i) / N;
      p = muzNokta(R, th, -muzKalin(R, th));
      ctx.lineTo(p[0], p[1]);
    }
    uc = muzNokta(R, -MUZ_A - 0.07, 0);
    p = muzNokta(R, -MUZ_A, muzKalin(R, -MUZ_A));
    ctx.quadraticCurveTo(uc[0], uc[1], p[0], p[1]);
    ctx.closePath();
  }
  function muzCizgi(ctx, R, ofsOran, a0, a1) {
    ctx.beginPath();
    for (var i = 0; i <= 16; i++) {
      var th = a0 + ((a1 - a0) * i) / 16;
      var p = muzNokta(R, th, muzKalin(R, th) * ofsOran);
      if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
    }
  }

  // --- Whole-Fruit Drawing (Body vs Decorations) ---

  function cizKarpuzGovde(ctx, R, altinMi) {
    var rx = R * 0.98;
    var ry = R * 0.92;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    var grad = ctx.createRadialGradient(-rx * 0.34, -ry * 0.34, R * 0.08, 0, 0, R * 1.08);
    if (altinMi) {
      grad.addColorStop(0, '#FFF8B3');
      grad.addColorStop(0.45, '#FFD43B');
      grad.addColorStop(0.85, '#F09800');
      grad.addColorStop(1, '#B86200');
    } else {
      grad.addColorStop(0, '#72F07D');
      grad.addColorStop(0.42, '#22AA52');
      grad.addColorStop(0.84, '#137A37');
      grad.addColorStop(1, '#0B5023');
    }
    ctx.fillStyle = grad;
    ctx.fill();

    // Wavy stripes clipped inside shell
    ctx.save();
    ctx.clip();
    var seritRenk = altinMi ? '#AD6000' : '#0B4E23';
    var seritOffsets = [-0.56, -0.2, 0.2, 0.56];
    for (var i = 0; i < seritOffsets.length; i++) {
      var ox = seritOffsets[i] * rx;
      ctx.fillStyle = seritRenk;
      ctx.globalAlpha = altinMi ? 0.55 : 0.72;
      ctx.beginPath();
      var wBase = rx * (Math.abs(seritOffsets[i]) > 0.4 ? 0.11 : 0.13);
      ctx.moveTo(ox * 0.35, -ry * 1.05);
      for (var s = -16; s <= 16; s++) {
        var yy = (s / 16) * ry * 1.05;
        var curveX = ox * (1 - 0.55 * (yy / ry) * (yy / ry));
        var wave = Math.sin(s * 0.75 + i) * wBase * 0.3;
        ctx.lineTo(curveX + wBase * 0.5 + wave, yy);
      }
      for (var s2 = 16; s2 >= -16; s2--) {
        var yy2 = (s2 / 16) * ry * 1.05;
        var curveX2 = ox * (1 - 0.55 * (yy2 / ry) * (yy2 / ry));
        var wave2 = -Math.sin(s2 * 0.75 + i + 0.6) * wBase * 0.3;
        ctx.lineTo(curveX2 - wBase * 0.5 + wave2, yy2);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    cizAlttanYansima(ctx, R * 0.94, Math.PI * 0.26, altinMi ? 'rgba(255, 245, 160, 0.48)' : 'rgba(150, 255, 145, 0.35)', R * 0.08);
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    cizCevreCizgi(ctx, Math.max(2, R * 0.045));
    cizParlaklik(ctx, -rx * 0.36, -ry * 0.38, rx * 0.3, ry * 0.13, -0.58, 0.56);
    cizParlaklik(ctx, -rx * 0.54, -ry * 0.14, rx * 0.08, ry * 0.06, -0.4, 0.45);
    ctx.restore();
  }

  function cizKarpuzSus(ctx, R, altinMi) {
    ctx.save();
    ctx.strokeStyle = altinMi ? '#B87500' : '#258733';
    ctx.lineWidth = Math.max(2.5, R * 0.075);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -R * 0.9);
    ctx.quadraticCurveTo(R * 0.05, -R * 1.08, R * 0.16, -R * 1.04);
    ctx.stroke();
    ctx.fillStyle = altinMi ? '#FFE066' : '#58D658';
    ctx.beginPath();
    ctx.arc(R * 0.16, -R * 1.04, R * 0.045, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function cizCilekGovde(ctx, R, buzMu) {
    ctx.save();
    cilekYolu(ctx, R);
    var grad = ctx.createRadialGradient(-R * 0.32, -R * 0.3, R * 0.08, 0, R * 0.1, R * 1.15);
    if (buzMu) {
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.28, '#B8F6FF');
      grad.addColorStop(0.7, '#45D9FF');
      grad.addColorStop(1, '#148CD6');
    } else {
      grad.addColorStop(0, '#FF809A');
      grad.addColorStop(0.38, '#F01E4A');
      grad.addColorStop(0.82, '#C80D36');
      grad.addColorStop(1, '#8F0724');
    }
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    if (buzMu) {
      // Crystal facet highlights inside ice berry
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.beginPath();
      ctx.moveTo(-R * 0.6, -R * 0.5);
      ctx.lineTo(0, -R * 0.2);
      ctx.lineTo(-R * 0.25, R * 0.45);
      ctx.lineTo(-R * 0.8, R * 0.1);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(18, 120, 195, 0.22)';
      ctx.beginPath();
      ctx.moveTo(R * 0.75, -R * 0.35);
      ctx.lineTo(R * 0.05, R * 0.1);
      ctx.lineTo(R * 0.45, R * 0.75);
      ctx.closePath();
      ctx.fill();
    }

    // Dimpled seeds
    var satirlar = [
      { y: -0.44, xs: [-0.48, -0.16, 0.16, 0.48] },
      { y: -0.14, xs: [-0.6, -0.3, 0, 0.3, 0.6] },
      { y: 0.18, xs: [-0.46, -0.15, 0.15, 0.46] },
      { y: 0.48, xs: [-0.26, 0, 0.26] },
      { y: 0.74, xs: [-0.1, 0.1] }
    ];
    for (var r = 0; r < satirlar.length; r++) {
      var row = satirlar[r];
      for (var c = 0; c < row.xs.length; c++) {
        var sx = row.xs[c] * R;
        var sy = row.y * R;
        var tilt = -row.xs[c] * 0.35;
        ctx.fillStyle = buzMu ? 'rgba(12, 95, 165, 0.38)' : 'rgba(120, 0, 26, 0.45)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + R * 0.015, R * 0.048, R * 0.068, tilt, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = buzMu ? '#F2FFFF' : '#FFE066';
        ctx.beginPath();
        ctx.ellipse(sx, sy, R * 0.036, R * 0.056, tilt, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    cizAlttanYansima(ctx, R * 0.92, Math.PI * 0.28, buzMu ? 'rgba(220, 252, 255, 0.55)' : 'rgba(255, 145, 175, 0.4)', R * 0.075);
    ctx.restore();

    cilekYolu(ctx, R);
    cizCevreCizgi(ctx, Math.max(1.8, R * 0.05), buzMu ? 'rgba(18, 70, 110, 0.38)' : OUTLINE_COLOR);
    cizParlaklik(ctx, -R * 0.38, -R * 0.32, R * 0.24, R * 0.11, -0.62, 0.65);
    ctx.restore();
  }

  function cizCilekSus(ctx, R, buzMu) {
    var acik = buzMu ? '#E6FFFF' : '#7EF056';
    var koyu = buzMu ? '#47C9FF' : '#25962B';
    cizYaprak(ctx, 0, -R * 0.7, -2.65, R * 0.52, R * 0.17, acik, koyu);
    cizYaprak(ctx, 0, -R * 0.7, -0.48, R * 0.52, R * 0.17, acik, koyu);
    cizYaprak(ctx, 0, -R * 0.72, -2.1, R * 0.44, R * 0.15, acik, koyu);
    cizYaprak(ctx, 0, -R * 0.72, -1.04, R * 0.44, R * 0.15, acik, koyu);
    cizYaprak(ctx, 0, -R * 0.74, -1.57, R * 0.36, R * 0.14, acik, koyu);
    ctx.save();
    ctx.strokeStyle = buzMu ? '#7CEBFF' : '#268C28';
    ctx.lineWidth = Math.max(2, R * 0.075);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -R * 0.74);
    ctx.quadraticCurveTo(R * 0.06, -R * 0.94, R * 0.14, -R * 0.98);
    ctx.stroke();
    ctx.restore();
  }

  function cizPortakalGovde(ctx, R) {
    var r = R * 0.96;
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    var grad = ctx.createRadialGradient(-r * 0.35, -r * 0.36, r * 0.08, 0, 0, r * 1.08);
    grad.addColorStop(0, '#FFD25A');
    grad.addColorStop(0.38, '#FF881B');
    grad.addColorStop(0.84, '#EE5900');
    grad.addColorStop(1, '#BD3C00');
    ctx.fillStyle = grad;
    ctx.fill();

    // Citrus peel dimples
    ctx.save();
    ctx.clip();
    for (var i = 0; i < 24; i++) {
      var a = i * 2.39996;
      var dist = Math.sqrt((i + 0.5) / 24) * r * 0.82;
      var px = Math.cos(a) * dist;
      var py = Math.sin(a) * dist;
      ctx.fillStyle = (i % 3 === 0) ? 'rgba(255, 232, 160, 0.32)' : 'rgba(175, 62, 0, 0.25)';
      ctx.beginPath();
      ctx.arc(px, py, R * 0.026, 0, Math.PI * 2);
      ctx.fill();
    }
    cizAlttanYansima(ctx, r, Math.PI * 0.26, 'rgba(255, 200, 95, 0.42)', R * 0.075);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    cizCevreCizgi(ctx, Math.max(1.8, R * 0.045));
    cizParlaklik(ctx, -r * 0.35, -r * 0.38, r * 0.26, r * 0.12, -0.58, 0.62);
    cizParlaklik(ctx, -r * 0.54, -r * 0.14, r * 0.07, r * 0.055, -0.3, 0.5);
    ctx.restore();
  }

  function cizPortakalSus(ctx, R) {
    cizYaprak(ctx, R * 0.04, -R * 0.92, -0.45, R * 0.48, R * 0.17, '#8AF55B', '#25962B');
    ctx.save();
    ctx.fillStyle = '#338C2E';
    ctx.beginPath();
    ctx.arc(0, -R * 0.92, R * 0.085, 0, Math.PI * 2);
    ctx.fill();
    cizCevreCizgi(ctx, Math.max(1.2, R * 0.035));
    ctx.restore();
  }

  function cizMuzGovde(ctx, R) {
    ctx.save();
    muzYolu(ctx, R);
    var grad = ctx.createLinearGradient(-R * 0.5, 0, R * 0.55, 0);
    grad.addColorStop(0, '#E8A800');
    grad.addColorStop(0.22, '#FFD21F');
    grad.addColorStop(0.5, '#FFE94A');
    grad.addColorStop(0.78, '#FFF27A');
    grad.addColorStop(1, '#F5C400');
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Shaded outer belly + bright inner face (3D sides of the banana)
    ctx.fillStyle = 'rgba(214, 138, 0, 0.32)';
    muzCizgi(ctx, R, 1.4, -1.1, 1.1);
    for (var i = 16; i >= 0; i--) {
      var th = -1.1 + (2.2 * i) / 16;
      var p = muzNokta(R, th, muzKalin(R, th) * 0.45);
      ctx.lineTo(p[0], p[1]);
    }
    ctx.closePath();
    ctx.fill();
    // Ridge lines along the length
    ctx.strokeStyle = 'rgba(190, 120, 0, 0.55)';
    ctx.lineWidth = Math.max(1.6, R * 0.04);
    muzCizgi(ctx, R, 0.42, -0.9, 0.9);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200, 135, 0, 0.35)';
    muzCizgi(ctx, R, -0.35, -0.85, 0.85);
    ctx.stroke();
    // Big glossy highlight stripe
    ctx.strokeStyle = 'rgba(255, 255, 225, 0.85)';
    ctx.lineWidth = Math.max(2.5, R * 0.085);
    muzCizgi(ctx, R, -0.62, -0.62, 0.45);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = Math.max(1.5, R * 0.04);
    muzCizgi(ctx, R, -0.62, -0.5, -0.2);
    ctx.stroke();
    // Brown ends
    var uclar = [-MUZ_A - 0.05, MUZ_A + 0.05];
    for (var u = 0; u < 2; u++) {
      var q = muzNokta(R, uclar[u], 0);
      var g2 = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], R * 0.26);
      g2.addColorStop(0, 'rgba(58, 30, 8, 1)');
      g2.addColorStop(0.5, 'rgba(92, 52, 14, 0.95)');
      g2.addColorStop(1, 'rgba(160, 110, 20, 0)');
      ctx.fillStyle = g2;
      ctx.fillRect(q[0] - R * 0.3, q[1] - R * 0.3, R * 0.6, R * 0.6);
    }
    // A couple of cute ripe freckles
    ctx.fillStyle = 'rgba(130, 80, 20, 0.5)';
    var nokta = [[0.25, 0.1], [-0.35, -0.2], [0.55, 0.3]];
    for (var n = 0; n < nokta.length; n++) {
      var np = muzNokta(R, nokta[n][0], muzKalin(R, nokta[n][0]) * nokta[n][1]);
      ctx.beginPath();
      ctx.ellipse(np[0], np[1], R * 0.03, R * 0.02, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    muzYolu(ctx, R);
    cizCevreCizgi(ctx, Math.max(1.8, R * 0.045));
    ctx.restore();
  }

  function cizMuzSus(ctx, R) {
    ctx.save();
    // Stem at the top end
    var a = muzNokta(R, -MUZ_A - 0.03, 0);
    var b = muzNokta(R, -MUZ_A - 0.2, R * 0.1);
    ctx.strokeStyle = '#3A2208';
    ctx.lineWidth = Math.max(5, R * 0.17);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
    ctx.strokeStyle = '#6E4A1E';
    ctx.lineWidth = Math.max(2.5, R * 0.09);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
    ctx.fillStyle = '#4A2E10';
    ctx.beginPath();
    ctx.ellipse(b[0], b[1], R * 0.075, R * 0.06, 0.6, 0, Math.PI * 2);
    ctx.fill();
    cizCevreCizgi(ctx, Math.max(1.2, R * 0.03));
    // Dark blossom tip at the bottom
    var c = muzNokta(R, MUZ_A + 0.06, 0);
    ctx.fillStyle = '#3A2208';
    ctx.beginPath();
    ctx.arc(c[0], c[1], R * 0.085, 0, Math.PI * 2);
    ctx.fill();
    cizCevreCizgi(ctx, Math.max(1.2, R * 0.025));
    ctx.restore();
  }

  function cizElmaGovde(ctx, R) {
    ctx.save();
    elmaYolu(ctx, R);
    var grad = ctx.createRadialGradient(-R * 0.34, -R * 0.32, R * 0.08, 0, R * 0.05, R * 1.12);
    grad.addColorStop(0, '#FF8C7A');
    grad.addColorStop(0.36, '#ED2430');
    grad.addColorStop(0.82, '#BC0E1D');
    grad.addColorStop(1, '#850612');
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Golden sunny cheek blush
    var blush = ctx.createRadialGradient(-R * 0.42, R * 0.15, R * 0.02, -R * 0.42, R * 0.15, R * 0.48);
    blush.addColorStop(0, 'rgba(255, 224, 110, 0.48)');
    blush.addColorStop(1, 'rgba(255, 224, 110, 0)');
    ctx.fillStyle = blush;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    // Top stem dimple shadow
    ctx.strokeStyle = 'rgba(110, 8, 18, 0.45)';
    ctx.lineWidth = Math.max(2, R * 0.065);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-R * 0.22, -R * 0.65);
    ctx.quadraticCurveTo(0, -R * 0.56, R * 0.22, -R * 0.65);
    ctx.stroke();

    cizAlttanYansima(ctx, R * 0.92, Math.PI * 0.28, 'rgba(255, 165, 145, 0.38)', R * 0.075);
    ctx.restore();

    elmaYolu(ctx, R);
    cizCevreCizgi(ctx, Math.max(1.8, R * 0.045));
    cizParlaklik(ctx, -R * 0.42, -R * 0.34, R * 0.22, R * 0.11, -0.68, 0.68);
    cizParlaklik(ctx, -R * 0.56, -R * 0.08, R * 0.065, R * 0.055, -0.2, 0.52);
    ctx.restore();
  }

  function cizElmaSus(ctx, R) {
    cizSap(ctx, 0, -R * 0.64, -R * 0.04, -R * 0.88, R * 0.08, -R * 1.06, Math.max(2.6, R * 0.085));
    cizYaprak(ctx, R * 0.03, -R * 0.86, -0.45, R * 0.48, R * 0.17, '#8AF55B', '#22962A');
  }

  function cizAnanasGovde(ctx, R) {
    var cy = R * 0.14;
    var rx = R * 0.74;
    var ry = R * 0.80;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2);
    var grad = ctx.createRadialGradient(-rx * 0.34, cy - ry * 0.34, R * 0.08, 0, cy, R * 1.05);
    grad.addColorStop(0, '#FFE86B');
    grad.addColorStop(0.44, '#F5AE18');
    grad.addColorStop(0.84, '#CC7406');
    grad.addColorStop(1, '#9E4D00');
    ctx.fillStyle = grad;
    ctx.fill();

    // Diamond crisscross texture
    ctx.save();
    ctx.clip();
    var step = R * 0.34;
    ctx.strokeStyle = 'rgba(138, 58, 0, 0.52)';
    ctx.lineWidth = Math.max(1.6, R * 0.045);
    for (var d = -6; d <= 6; d++) {
      var off = d * step;
      ctx.beginPath();
      ctx.moveTo(off - ry, cy - ry);
      ctx.lineTo(off + ry, cy + ry);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(off + ry, cy - ry);
      ctx.lineTo(off - ry, cy + ry);
      ctx.stroke();
    }
    // Bright gold highlight dots inside diamond centers
    for (var rIdx = -3; rIdx <= 3; rIdx++) {
      for (var cIdx = -3; cIdx <= 3; cIdx++) {
        var px = (cIdx + (rIdx % 2 === 0 ? 0 : 0.5)) * step * 1.0;
        var py = cy + rIdx * step * 0.5;
        ctx.fillStyle = 'rgba(255, 240, 145, 0.42)';
        ctx.beginPath();
        ctx.arc(px, py - R * 0.03, R * 0.045, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(150, 62, 0, 0.45)';
        ctx.beginPath();
        ctx.arc(px, py + R * 0.03, R * 0.035, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2);
    cizCevreCizgi(ctx, Math.max(1.8, R * 0.045));
    cizParlaklik(ctx, -rx * 0.34, cy - ry * 0.36, rx * 0.24, ry * 0.11, -0.52, 0.5);
    ctx.restore();
  }

  function cizAnanasSus(ctx, R) {
    // Lush spiky green pineapple crown
    var yBase = -R * 0.56;
    var yapraklar = [
      { dx: -0.22, aci: -2.35, u: 0.58, g: 0.14, c1: '#74EB4D', c2: '#1C8227' },
      { dx: 0.22, aci: -0.79, u: 0.58, g: 0.14, c1: '#74EB4D', c2: '#1C8227' },
      { dx: -0.12, aci: -1.96, u: 0.70, g: 0.16, c1: '#86F75C', c2: '#259A30' },
      { dx: 0.12, aci: -1.18, u: 0.70, g: 0.16, c1: '#86F75C', c2: '#259A30' },
      { dx: 0, aci: -1.57, u: 0.80, g: 0.18, c1: '#9BFF73', c2: '#2BA835' },
      { dx: -0.14, aci: -2.55, u: 0.46, g: 0.12, c1: '#A8FF85', c2: '#33B53D' },
      { dx: 0.14, aci: -0.59, u: 0.46, g: 0.12, c1: '#A8FF85', c2: '#33B53D' }
    ];
    for (var i = 0; i < yapraklar.length; i++) {
      var l = yapraklar[i];
      cizYaprak(ctx, l.dx * R, yBase, l.aci, l.u * R, l.g * R, l.c1, l.c2);
    }
  }

  function cizKiviGovde(ctx, R) {
    var rx = R * 0.90;
    var ry = R * 1.02;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    var grad = ctx.createRadialGradient(-rx * 0.34, -ry * 0.32, R * 0.08, 0, 0, R * 1.12);
    grad.addColorStop(0, '#C9A964');
    grad.addColorStop(0.45, '#9A7A3C');
    grad.addColorStop(0.85, '#6E5524');
    grad.addColorStop(1, '#4A3812');
    ctx.fillStyle = grad;
    ctx.fill();

    // Fuzzy short fibers
    ctx.save();
    ctx.clip();
    for (var i = 0; i < 42; i++) {
      var a = i * 2.39996;
      var dist = Math.sqrt((i + 0.5) / 42) * 0.88;
      var fx = Math.cos(a) * rx * dist;
      var fy = Math.sin(a) * ry * dist;
      ctx.strokeStyle = (i % 2 === 0) ? 'rgba(65, 36, 12, 0.38)' : 'rgba(235, 190, 140, 0.32)';
      ctx.lineWidth = Math.max(1.1, R * 0.032);
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + Math.cos(a + 0.4) * R * 0.075, fy + Math.sin(a + 0.4) * R * 0.075);
      ctx.stroke();
    }
    cizAlttanYansima(ctx, R * 0.92, Math.PI * 0.28, 'rgba(218, 165, 110, 0.36)', R * 0.07);
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    cizCevreCizgi(ctx, Math.max(1.8, R * 0.045));
    cizParlaklik(ctx, -rx * 0.34, -ry * 0.36, rx * 0.22, ry * 0.1, -0.5, 0.35);
    // Sliced-open green face on the right side so it reads as a kiwi
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();
    var fx0 = rx * 0.42, frx = rx * 0.62, fry = ry * 0.86;
    ctx.beginPath();
    ctx.ellipse(fx0, 0, frx, fry, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#E8F7A0';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(fx0, 0, frx * 0.9, fry * 0.92, 0, 0, Math.PI * 2);
    var yg = ctx.createRadialGradient(fx0, 0, R * 0.05, fx0, 0, fry);
    yg.addColorStop(0, '#C8F060');
    yg.addColorStop(0.55, '#6FD02A');
    yg.addColorStop(1, '#3E9E18');
    ctx.fillStyle = yg;
    ctx.fill();
    ctx.fillStyle = '#FBFFE6';
    ctx.beginPath();
    ctx.ellipse(fx0, 0, frx * 0.26, fry * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1E1408';
    for (var k = 0; k < 14; k++) {
      var ka = (k / 14) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(fx0 + Math.cos(ka) * frx * 0.42, Math.sin(ka) * fry * 0.45, R * 0.035, R * 0.06, ka + Math.PI / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(fx0, 0, frx, fry, 0, -Math.PI * 0.62, Math.PI * 0.62);
    cizCevreCizgi(ctx, Math.max(1.6, R * 0.04));
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    cizCevreCizgi(ctx, Math.max(1.8, R * 0.045));
    ctx.restore();
  }

  function cizKiviSus(ctx, R) {
    ctx.save();
    ctx.fillStyle = '#C99562';
    ctx.beginPath();
    ctx.ellipse(0, -R * 0.94, R * 0.14, R * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5E3818';
    ctx.beginPath();
    ctx.arc(0, -R * 0.94, R * 0.045, 0, Math.PI * 2);
    ctx.fill();
    // Little green leaf
    ctx.beginPath();
    ctx.moveTo(-R * 0.02, -R * 0.96);
    ctx.quadraticCurveTo(-R * 0.2, -R * 1.32, -R * 0.52, -R * 1.22);
    ctx.quadraticCurveTo(-R * 0.34, -R * 0.94, -R * 0.02, -R * 0.96);
    ctx.closePath();
    ctx.fillStyle = '#4CC23A';
    ctx.fill();
    cizCevreCizgi(ctx, Math.max(1.2, R * 0.03));
    ctx.strokeStyle = '#2E8A22';
    ctx.lineWidth = Math.max(1, R * 0.025);
    ctx.beginPath();
    ctx.moveTo(-R * 0.04, -R * 0.97);
    ctx.quadraticCurveTo(-R * 0.25, -R * 1.12, -R * 0.46, -R * 1.18);
    ctx.stroke();
    ctx.restore();
  }

  function cizTekUzum(ctx, x, y, r) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    var grad = ctx.createRadialGradient(x - r * 0.34, y - r * 0.34, r * 0.08, x, y, r * 1.05);
    grad.addColorStop(0, '#DFB5FF');
    grad.addColorStop(0.38, '#8E38F5');
    grad.addColorStop(0.84, '#5D19B8');
    grad.addColorStop(1, '#3D0B85');
    ctx.fillStyle = grad;
    ctx.fill();
    cizCevreCizgi(ctx, Math.max(1.4, r * 0.1));
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.32, y - r * 0.32, r * 0.24, r * 0.12, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function cizUzumGovde(ctx, R) {
    var gr = R * 0.31;
    // Back-to-front overlapping cluster tightly packed around (0, 0)
    var taneler = [
      { x: -0.46, y: -0.34, s: 0.95 },
      { x: 0.46, y: -0.34, s: 0.95 },
      { x: -0.02, y: -0.44, s: 0.98 },
      { x: -0.42, y: 0.12, s: 0.96 },
      { x: 0.42, y: 0.12, s: 0.96 },
      { x: -0.22, y: 0.50, s: 0.92 },
      { x: 0.22, y: 0.50, s: 0.92 },
      { x: 0, y: 0.72, s: 0.88 },
      { x: -0.24, y: -0.14, s: 1.02 },
      { x: 0.24, y: -0.14, s: 1.02 },
      { x: 0, y: 0.20, s: 1.06 }
    ];
    for (var i = 0; i < taneler.length; i++) {
      var t = taneler[i];
      cizTekUzum(ctx, t.x * R, t.y * R, gr * t.s);
    }
  }

  function cizUzumSus(ctx, R) {
    cizSap(ctx, 0, -R * 0.58, R * 0.04, -R * 0.84, R * 0.12, -R * 1.02, Math.max(2.2, R * 0.075));
    cizYaprak(ctx, R * 0.03, -R * 0.76, -0.5, R * 0.48, R * 0.2, '#86F257', '#25962C');
    // Cute curly vine tendril
    ctx.save();
    ctx.strokeStyle = '#33A834';
    ctx.lineWidth = Math.max(1.5, R * 0.045);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-R * 0.02, -R * 0.78);
    ctx.bezierCurveTo(-R * 0.34, -R * 0.95, -R * 0.46, -R * 0.72, -R * 0.26, -R * 0.68);
    ctx.bezierCurveTo(-R * 0.16, -R * 0.66, -R * 0.22, -R * 0.82, -R * 0.34, -R * 0.80);
    ctx.stroke();
    ctx.restore();
  }

  function cizSeftaliGovde(ctx, R) {
    ctx.save();
    seftaliYolu(ctx, R);
    var grad = ctx.createRadialGradient(-R * 0.32, -R * 0.24, R * 0.08, R * 0.08, R * 0.12, R * 1.15);
    grad.addColorStop(0, '#FFE078');
    grad.addColorStop(0.42, '#FF8066');
    grad.addColorStop(0.84, '#F04556');
    grad.addColorStop(1, '#BD2238');
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Soft peach cleft groove
    ctx.strokeStyle = 'rgba(175, 30, 45, 0.35)';
    ctx.lineWidth = Math.max(2, R * 0.055);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -R * 0.7);
    ctx.bezierCurveTo(R * 0.18, -R * 0.25, R * 0.18, R * 0.38, 0, R * 0.92);
    ctx.stroke();
    cizAlttanYansima(ctx, R * 0.92, Math.PI * 0.28, 'rgba(255, 200, 145, 0.42)', R * 0.07);
    ctx.restore();

    seftaliYolu(ctx, R);
    cizCevreCizgi(ctx, Math.max(1.8, R * 0.045));
    cizParlaklik(ctx, -R * 0.4, -R * 0.3, R * 0.24, R * 0.12, -0.62, 0.6);
    ctx.restore();
  }

  function cizSeftaliSus(ctx, R) {
    cizSap(ctx, 0, -R * 0.68, 0, -R * 0.86, R * 0.06, -R * 1.0, Math.max(2.2, R * 0.075));
    cizYaprak(ctx, R * 0.02, -R * 0.82, -0.45, R * 0.46, R * 0.16, '#88F25A', '#249429');
  }

  function cizTekMersin(ctx, x, y, r, tacliMi) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    var grad = ctx.createRadialGradient(x - r * 0.34, y - r * 0.34, r * 0.06, x, y, r * 1.08);
    grad.addColorStop(0, '#9EC0FF');
    grad.addColorStop(0.36, '#486AE8');
    grad.addColorStop(0.82, '#283EA8');
    grad.addColorStop(1, '#19266E');
    ctx.fillStyle = grad;
    ctx.fill();
    cizCevreCizgi(ctx, Math.max(1.6, r * 0.09));

    // Frosty bloom sheen
    ctx.fillStyle = 'rgba(215, 232, 255, 0.42)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.28, y - r * 0.28, r * 0.32, r * 0.16, -0.58, 0, Math.PI * 2);
    ctx.fill();

    if (tacliMi) {
      // Cute 5-point blueberry crown calyx
      ctx.save();
      ctx.translate(x + r * 0.05, y - r * 0.66);
      ctx.fillStyle = '#25398E';
      cizYildiz(ctx, 0, 0, r * 0.24, r * 0.11, 5, 0.15);
      ctx.fill();
      ctx.fillStyle = '#151E59';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function cizMersinGovde(ctx, R) {
    // Cozy overlapping trio centered tightly around (0, 0)
    cizTekMersin(ctx, -R * 0.36, -R * 0.12, R * 0.56, true);
    cizTekMersin(ctx, R * 0.38, -R * 0.04, R * 0.52, true);
    cizTekMersin(ctx, 0, R * 0.24, R * 0.62, true);
  }

  function cizMersinSus(ctx, R) {
    cizYaprak(ctx, R * 0.06, -R * 0.48, -0.85, R * 0.44, R * 0.16, '#84F056', '#219026');
  }

  function cizGokkusagiGovde(ctx, R) {
    ctx.save();
    cizYumusakYildizYolu(ctx, R * 1.02, R * 0.56, 5);
    var grad = ctx.createLinearGradient(-R * 0.85, -R * 0.85, R * 0.85, R * 0.85);
    grad.addColorStop(0.0, '#FF6CE6');
    grad.addColorStop(0.22, '#FF8F5E');
    grad.addColorStop(0.45, '#FFE854');
    grad.addColorStop(0.68, '#6BF29A');
    grad.addColorStop(0.84, '#63D8FF');
    grad.addColorStop(1.0, '#9E6BFF');
    ctx.fillStyle = grad;
    ctx.fill();

    // Inner bright luminous pillow
    ctx.save();
    ctx.clip();
    var glow = ctx.createRadialGradient(-R * 0.16, -R * 0.18, R * 0.05, 0, 0, R * 0.72);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    glow.addColorStop(0.45, 'rgba(255, 255, 255, 0.28)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4);
    ctx.restore();

    cizYumusakYildizYolu(ctx, R * 1.02, R * 0.56, 5);
    cizCevreCizgi(ctx, Math.max(2, R * 0.048), 'rgba(90, 28, 100, 0.35)');
    cizParlaklik(ctx, -R * 0.22, -R * 0.26, R * 0.2, R * 0.09, -0.5, 0.75);
    ctx.restore();
  }

  // --- New specials: dondurma, ates, hediye, dondurma_topu ---

  function renkKaristir(hex, hedef, oran) {
    var h = String(hex || '#FF8FC8').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    if (isNaN(r) || isNaN(g) || isNaN(b)) { r = 255; g = 143; b = 200; }
    var t = hedef === 'beyaz' ? 255 : 0;
    r = Math.round(r + (t - r) * oran); g = Math.round(g + (t - g) * oran); b = Math.round(b + (t - b) * oran);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function topYolu(ctx, x, y, r) {
    // Scoop: round top with a wavy drippy bottom edge
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI * 0.85, Math.PI * 2.15);
    var n = 5;
    var x0 = x + Math.cos(Math.PI * 0.15) * r, x1 = x + Math.cos(Math.PI * 0.85) * r;
    var yb = y + Math.sin(Math.PI * 0.15) * r;
    for (var i = 0; i < n; i++) {
      var ax = x0 + ((x1 - x0) * i) / n;
      var bx = x0 + ((x1 - x0) * (i + 1)) / n;
      var derin = (i % 2 === 0) ? r * 0.42 : r * 0.26;
      ctx.bezierCurveTo(ax, yb + derin, bx, yb + derin, bx, yb);
    }
    ctx.closePath();
  }

  function cizTop(ctx, x, y, r, renk, serpme) {
    ctx.save();
    topYolu(ctx, x, y, r);
    var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r * 1.2);
    g.addColorStop(0, renkKaristir(renk, 'beyaz', 0.6));
    g.addColorStop(0.45, renk);
    g.addColorStop(1, renkKaristir(renk, 'siyah', 0.3));
    ctx.fillStyle = g;
    ctx.fill();
    cizCevreCizgi(ctx, Math.max(1.6, r * 0.07));
    if (serpme) {
      var sr = ['#FF4D6D', '#4DD2FF', '#FFE14D', '#7CFF6B', '#FFFFFF', '#B266FF'];
      ctx.lineWidth = Math.max(1.6, r * 0.09);
      ctx.lineCap = 'round';
      for (var i = 0; i < 9; i++) {
        var a = i * 2.39996 + 0.4;
        var d = Math.sqrt((i + 0.5) / 9) * r * 0.72;
        var px = x + Math.cos(a) * d, py = y - r * 0.12 + Math.sin(a) * d * 0.7;
        ctx.strokeStyle = sr[i % sr.length];
        ctx.beginPath();
        ctx.moveTo(px - Math.cos(a * 3) * r * 0.08, py - Math.sin(a * 3) * r * 0.08);
        ctx.lineTo(px + Math.cos(a * 3) * r * 0.08, py + Math.sin(a * 3) * r * 0.08);
        ctx.stroke();
      }
    }
    cizParlaklik(ctx, x - r * 0.4, y - r * 0.45, r * 0.28, r * 0.13, -0.6, 0.8);
    ctx.restore();
  }

  function koniYolu(ctx, R) {
    ctx.beginPath();
    ctx.moveTo(-R * 0.5, R * 0.05);
    ctx.lineTo(R * 0.5, R * 0.05);
    ctx.lineTo(R * 0.04, R * 1.22);
    ctx.quadraticCurveTo(0, R * 1.3, -R * 0.04, R * 1.22);
    ctx.closePath();
  }

  function cizDondurmaGovde(ctx, R) {
    ctx.save();
    // Waffle cone
    koniYolu(ctx, R);
    var g = ctx.createLinearGradient(-R * 0.5, 0, R * 0.5, 0);
    g.addColorStop(0, '#E8A04A');
    g.addColorStop(0.45, '#FFC46B');
    g.addColorStop(1, '#C97A2A');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(150, 82, 20, 0.7)';
    ctx.lineWidth = Math.max(1.5, R * 0.035);
    for (var d = -4; d <= 4; d++) {
      ctx.beginPath();
      ctx.moveTo(d * R * 0.24 - R * 0.6, 0);
      ctx.lineTo(d * R * 0.24 + R * 0.6, R * 1.3);
      ctx.moveTo(d * R * 0.24 + R * 0.6, 0);
      ctx.lineTo(d * R * 0.24 - R * 0.6, R * 1.3);
      ctx.stroke();
    }
    ctx.restore();
    koniYolu(ctx, R);
    cizCevreCizgi(ctx, Math.max(1.8, R * 0.04));
    // Three scoops: mint, chocolate, strawberry on top
    cizTop(ctx, -R * 0.27, -R * 0.1, R * 0.42, '#6FE3B4', false);
    cizTop(ctx, R * 0.27, -R * 0.1, R * 0.42, '#A0623A', false);
    cizTop(ctx, 0, -R * 0.55, R * 0.46, '#FF8FC8', true);
    // Cherry
    ctx.strokeStyle = '#3E8A2A';
    ctx.lineWidth = Math.max(2, R * 0.04);
    ctx.beginPath();
    ctx.moveTo(0, -R * 0.98);
    ctx.quadraticCurveTo(R * 0.08, -R * 1.2, R * 0.22, -R * 1.24);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -R * 0.94, R * 0.14, 0, Math.PI * 2);
    var cg = ctx.createRadialGradient(-R * 0.05, -R * 0.99, R * 0.01, 0, -R * 0.94, R * 0.15);
    cg.addColorStop(0, '#FF8A8A');
    cg.addColorStop(1, '#D1001F');
    ctx.fillStyle = cg;
    ctx.fill();
    cizCevreCizgi(ctx, Math.max(1.4, R * 0.03));
    cizParlaklik(ctx, -R * 0.05, -R * 0.99, R * 0.05, R * 0.03, -0.5, 0.9);
    ctx.restore();
  }

  function cizIcDondurma(ctx, R) {
    // Three-flavour swirl slice
    var rEt = cizIcDiskTabani(ctx, R, '#E8A04A', '#FFE2B0', '#FFF0F8', '#FFB3DA', 0.88);
    var renk = ['#FF8FC8', '#6FE3B4', '#A0623A'];
    for (var i = 0; i < 3; i++) {
      ctx.fillStyle = renk[i];
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, rEt * 0.92, i * 2.094 - 0.3, (i + 1) * 2.094 - 0.3);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = Math.max(2, R * 0.05);
    ctx.beginPath();
    for (var k = 0; k < 40; k++) {
      var a = k * 0.32, dd = rEt * 0.85 * (k / 40);
      if (k === 0) ctx.moveTo(0, 0); else ctx.lineTo(Math.cos(a) * dd, Math.sin(a) * dd);
    }
    ctx.stroke();
    cizParlaklik(ctx, -rEt * 0.35, -rEt * 0.4, rEt * 0.3, rEt * 0.1, -0.6, 0.7);
  }

  var DONDURMA_DOYGUN = {
    '#FF8FC8': '#FF4FA8', '#FFE36E': '#FFCC1F', '#8EE6FF': '#36C2FF', '#B8F28C': '#5ED93C',
    '#C9A2FF': '#9B5CFF', '#FFB27A': '#FF8433', '#FFFFFF': '#FFEFC9'
  };
  function dondurmaRengi(renk) {
    var k = String(renk || '#FF8FC8').toUpperCase();
    return DONDURMA_DOYGUN[k] || (k.charAt(0) === '#' ? k : '#FF4FA8');
  }

  function cizDondurmaTopuGovde(ctx, R, renk) {
    var r = dondurmaRengi(renk);
    var kontur = Math.max(1.8, R * 0.06);
    ctx.save();
    ctx.globalAlpha = 1;
    // Small waffle cone tip under the scoop
    ctx.beginPath();
    ctx.moveTo(-R * 0.5, R * 0.38);
    ctx.lineTo(R * 0.5, R * 0.38);
    ctx.lineTo(R * 0.06, R * 1.05);
    ctx.quadraticCurveTo(0, R * 1.12, -R * 0.06, R * 1.05);
    ctx.closePath();
    var kg = ctx.createLinearGradient(-R * 0.5, 0, R * 0.5, 0);
    kg.addColorStop(0, '#E39136');
    kg.addColorStop(0.45, '#FFC462');
    kg.addColorStop(1, '#C06E1E');
    ctx.fillStyle = kg;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = '#9A5414';
    ctx.lineWidth = Math.max(1.4, R * 0.045);
    for (var d = -3; d <= 3; d++) {
      ctx.beginPath();
      ctx.moveTo(d * R * 0.26 - R * 0.5, R * 0.3);
      ctx.lineTo(d * R * 0.26 + R * 0.5, R * 1.15);
      ctx.moveTo(d * R * 0.26 + R * 0.5, R * 0.3);
      ctx.lineTo(d * R * 0.26 - R * 0.5, R * 1.15);
      ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(-R * 0.5, R * 0.38);
    ctx.lineTo(R * 0.5, R * 0.38);
    ctx.lineTo(R * 0.06, R * 1.05);
    ctx.quadraticCurveTo(0, R * 1.12, -R * 0.06, R * 1.05);
    ctx.closePath();
    cizCevreCizgi(ctx, kontur);
    // Round scoop
    ctx.beginPath();
    ctx.arc(0, -R * 0.16, R * 0.8, 0, Math.PI * 2);
    var g = ctx.createRadialGradient(-R * 0.3, -R * 0.5, R * 0.06, 0, -R * 0.16, R * 0.95);
    g.addColorStop(0, renkKaristir(r, 'beyaz', 0.4));
    g.addColorStop(0.3, r);
    g.addColorStop(1, renkKaristir(r, 'siyah', 0.3));
    ctx.fillStyle = g;
    ctx.fill();
    cizCevreCizgi(ctx, kontur);
    // Creamy wavy ledge where scoop meets cone
    ctx.beginPath();
    ctx.moveTo(-R * 0.78, R * 0.3);
    for (var w = 0; w < 6; w++) {
      var ax = -R * 0.78 + (R * 1.56 * w) / 6;
      var bx = -R * 0.78 + (R * 1.56 * (w + 1)) / 6;
      ctx.quadraticCurveTo((ax + bx) / 2, R * (w % 2 === 0 ? 0.62 : 0.5), bx, R * 0.3);
    }
    ctx.quadraticCurveTo(R * 0.4, R * 0.12, 0, R * 0.14);
    ctx.quadraticCurveTo(-R * 0.4, R * 0.12, -R * 0.78, R * 0.3);
    ctx.closePath();
    ctx.fillStyle = renkKaristir(r, 'siyah', 0.12);
    ctx.fill();
    cizCevreCizgi(ctx, kontur);
    // Sprinkles
    var sr = ['#FF2D55', '#1EA7FF', '#FFE11F', '#33D05A', '#FFFFFF', '#8A3CFF'];
    var noktalar = [[-0.45, -0.35, 0.6], [-0.15, -0.6, 2.1], [0.3, -0.45, 1.2], [0.5, -0.1, 2.6], [-0.5, 0.0, 1.9], [0.05, -0.15, 0.3], [-0.2, 0.1, 2.8], [0.28, 0.08, 1.6]];
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(2, R * 0.08);
    for (var i = 0; i < noktalar.length; i++) {
      var p = noktalar[i];
      ctx.strokeStyle = sr[i % sr.length];
      ctx.beginPath();
      ctx.moveTo(p[0] * R - Math.cos(p[2]) * R * 0.08, p[1] * R - Math.sin(p[2]) * R * 0.08);
      ctx.lineTo(p[0] * R + Math.cos(p[2]) * R * 0.08, p[1] * R + Math.sin(p[2]) * R * 0.08);
      ctx.stroke();
    }
    cizParlaklik(ctx, -R * 0.35, -R * 0.55, R * 0.22, R * 0.1, -0.6, 0.85);
    // Cherry on top
    ctx.strokeStyle = '#2F7A1E';
    ctx.lineWidth = Math.max(2, R * 0.05);
    ctx.beginPath();
    ctx.moveTo(0, -R * 1.02);
    ctx.quadraticCurveTo(R * 0.08, -R * 1.25, R * 0.26, -R * 1.28);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -R * 0.96, R * 0.18, 0, Math.PI * 2);
    var cg = ctx.createRadialGradient(-R * 0.06, -R * 1.02, R * 0.01, 0, -R * 0.96, R * 0.19);
    cg.addColorStop(0, '#FF8A8A');
    cg.addColorStop(1, '#D1001F');
    ctx.fillStyle = cg;
    ctx.fill();
    cizCevreCizgi(ctx, Math.max(1.4, R * 0.04));
    cizParlaklik(ctx, -R * 0.06, -R * 1.02, R * 0.06, R * 0.035, -0.5, 0.9);
    ctx.restore();
  }

  function cizIcDondurmaTopu(ctx, R, renk) {
    var r = dondurmaRengi(renk);
    var rEt = cizIcDiskTabani(ctx, R, renkKaristir(r, 'siyah', 0.15), renkKaristir(r, 'beyaz', 0.3), renkKaristir(r, 'beyaz', 0.65), r, 0.9);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = Math.max(2, R * 0.05);
    ctx.beginPath();
    ctx.arc(0, 0, rEt * 0.55, 0.3, 4.4);
    ctx.stroke();
    cizParlaklik(ctx, -rEt * 0.35, -rEt * 0.4, rEt * 0.3, rEt * 0.1, -0.6, 0.7);
  }

  function alevYolu(ctx, x, y, w, h, egim) {
    ctx.beginPath();
    ctx.moveTo(x - w, y);
    ctx.bezierCurveTo(x - w * 1.1, y - h * 0.5, x + egim - w * 0.2, y - h * 0.7, x + egim, y - h);
    ctx.bezierCurveTo(x + egim + w * 0.3, y - h * 0.6, x + w * 1.2, y - h * 0.45, x + w, y);
    ctx.quadraticCurveTo(x, y + w * 0.6, x - w, y);
    ctx.closePath();
  }

  function cizAtesGovde(ctx, R) {
    ctx.save();
    // Flame crown behind the fruit
    var alevler = [[-0.42, 0.7, -0.15], [0.42, 0.7, 0.15], [-0.18, 0.95, -0.05], [0.2, 0.9, 0.08], [0, 1.18, 0]];
    for (var i = 0; i < alevler.length; i++) {
      var a = alevler[i];
      alevYolu(ctx, a[0] * R, -R * 0.45, R * 0.2, a[1] * R, a[2] * R);
      var ag = ctx.createLinearGradient(0, -R * 0.45, 0, -R * 0.45 - a[1] * R);
      ag.addColorStop(0, '#FF5A1F');
      ag.addColorStop(0.55, '#FFA51F');
      ag.addColorStop(1, '#FFE45C');
      ctx.fillStyle = ag;
      ctx.fill();
      cizCevreCizgi(ctx, Math.max(1.4, R * 0.03), 'rgba(150, 30, 0, 0.8)');
      alevYolu(ctx, a[0] * R, -R * 0.45, R * 0.09, a[1] * R * 0.6, a[2] * R * 0.6);
      ctx.fillStyle = 'rgba(255, 250, 200, 0.9)';
      ctx.fill();
    }
    // Plump dragon-fruit body
    ctx.beginPath();
    ctx.ellipse(0, R * 0.12, R * 0.74, R * 0.84, 0, 0, Math.PI * 2);
    var g = ctx.createRadialGradient(-R * 0.25, -R * 0.15, R * 0.06, 0, R * 0.12, R * 0.95);
    g.addColorStop(0, '#FF9AA8');
    g.addColorStop(0.45, '#FF2E5A');
    g.addColorStop(1, '#B3002E');
    ctx.fillStyle = g;
    ctx.fill();
    cizCevreCizgi(ctx, Math.max(1.8, R * 0.045));
    // Flame-shaped scales (orange with yellow tips)
    var pul = [[-0.5, 0.15, -0.5], [0.5, 0.15, 0.5], [-0.3, 0.6, -0.3], [0.3, 0.6, 0.3], [0, 0.85, 0], [-0.55, -0.25, -0.7], [0.55, -0.25, 0.7]];
    for (var p = 0; p < pul.length; p++) {
      var s = pul[p];
      ctx.save();
      ctx.translate(s[0] * R, s[1] * R);
      ctx.rotate(s[2]);
      alevYolu(ctx, 0, R * 0.1, R * 0.1, R * 0.3, 0);
      var pg = ctx.createLinearGradient(0, R * 0.1, 0, -R * 0.2);
      pg.addColorStop(0, '#FF6A00');
      pg.addColorStop(1, '#FFE45C');
      ctx.fillStyle = pg;
      ctx.fill();
      cizCevreCizgi(ctx, Math.max(1.2, R * 0.025), 'rgba(150, 30, 0, 0.75)');
      ctx.restore();
    }
    // Cute friendly face
    ctx.fillStyle = '#2A0E12';
    ctx.beginPath();
    ctx.ellipse(-R * 0.22, R * 0.02, R * 0.07, R * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(R * 0.22, R * 0.02, R * 0.07, R * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-R * 0.24, -R * 0.02, R * 0.03, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(R * 0.2, -R * 0.02, R * 0.03, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 220, 120, 0.7)';
    ctx.beginPath();
    ctx.ellipse(-R * 0.38, R * 0.2, R * 0.09, R * 0.05, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(R * 0.38, R * 0.2, R * 0.09, R * 0.05, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2A0E12';
    ctx.lineWidth = Math.max(2, R * 0.045);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, R * 0.14, R * 0.14, 0.25, Math.PI - 0.25);
    ctx.stroke();
    cizParlaklik(ctx, -R * 0.4, -R * 0.3, R * 0.2, R * 0.09, -0.7, 0.75);
    ctx.restore();
  }

  function cizIcAtes(ctx, R) {
    var rEt = cizIcDiskTabani(ctx, R, '#FF2E5A', '#FF8A3D', '#FFE45C', '#FF3D6E', 0.86);
    // Black dragon-fruit seeds speckled through the flesh
    for (var i = 0; i < 34; i++) {
      var a = i * 2.39996;
      var d = Math.sqrt((i + 0.5) / 34) * rEt * 0.86;
      cizCekirdekDamla(ctx, Math.cos(a) * d, Math.sin(a) * d, R * 0.04, R * 0.06, a, '#1E0A0E', false);
    }
    cizParlaklik(ctx, -rEt * 0.35, -rEt * 0.4, rEt * 0.3, rEt * 0.1, -0.6, 0.7);
  }

  function cizHediyeGovde(ctx, R) {
    ctx.save();
    var w = R * 0.78, ust = -R * 0.3, alt = R * 0.82;
    // Box
    ctx.beginPath();
    ctx.rect(-w, ust, w * 2, alt - ust);
    var g = ctx.createLinearGradient(-w, 0, w, 0);
    g.addColorStop(0, '#2FA8FF');
    g.addColorStop(0.5, '#5CC8FF');
    g.addColorStop(1, '#1B7FD6');
    ctx.fillStyle = g;
    ctx.fill();
    cizCevreCizgi(ctx, Math.max(1.8, R * 0.045));
    // Polka dots
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    var nk = [[-0.55, 0.0], [0.55, 0.0], [-0.55, 0.62], [0.55, 0.62], [-0.32, 0.05], [0.32, 0.62]];
    for (var i = 0; i < nk.length; i++) {
      ctx.beginPath();
      ctx.arc(nk[i][0] * R, nk[i][1] * R, R * 0.06, 0, Math.PI * 2);
      ctx.fill();
    }
    // Lid
    ctx.beginPath();
    ctx.rect(-w * 1.1, ust - R * 0.24, w * 2.2, R * 0.26);
    ctx.fillStyle = '#7DD6FF';
    ctx.fill();
    cizCevreCizgi(ctx, Math.max(1.8, R * 0.045));
    // Ribbon
    ctx.fillStyle = '#FF3D7F';
    ctx.beginPath();
    ctx.rect(-R * 0.13, ust - R * 0.24, R * 0.26, alt - ust + R * 0.24);
    ctx.fill();
    cizCevreCizgi(ctx, Math.max(1.4, R * 0.03));
    ctx.beginPath();
    ctx.rect(-w, R * 0.2, w * 2, R * 0.2);
    ctx.fill();
    cizCevreCizgi(ctx, Math.max(1.4, R * 0.03));
    // Bow
    var by = ust - R * 0.26;
    for (var s = -1; s <= 1; s += 2) {
      ctx.beginPath();
      ctx.moveTo(0, by);
      ctx.bezierCurveTo(s * R * 0.55, by - R * 0.5, s * R * 0.7, by + R * 0.05, 0, by);
      ctx.fillStyle = '#FF5C95';
      ctx.fill();
      cizCevreCizgi(ctx, Math.max(1.4, R * 0.035));
      ctx.beginPath();
      ctx.moveTo(0, by);
      ctx.quadraticCurveTo(s * R * 0.2, by + R * 0.2, s * R * 0.28, by + R * 0.32);
      ctx.strokeStyle = '#FF3D7F';
      ctx.lineWidth = Math.max(3, R * 0.09);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, by, R * 0.11, 0, Math.PI * 2);
    ctx.fillStyle = '#FF3D7F';
    ctx.fill();
    cizCevreCizgi(ctx, Math.max(1.4, R * 0.03));
    cizParlaklik(ctx, -w * 0.6, ust + R * 0.12, R * 0.16, R * 0.06, -0.3, 0.7);
    ctx.restore();
  }

  function cizIcHediye(ctx, R) {
    // Inside of the gift: a nest of tiny fruits and confetti
    var rEt = cizIcDiskTabani(ctx, R, '#2FA8FF', '#FFF7D6', '#FFFDF2', '#FFE9A8', 0.86);
    var renk = ['#FF3B5C', '#FFD82E', '#7CFF6B', '#FF8C1A', '#9B4DFF', '#4DD2FF'];
    for (var i = 0; i < 11; i++) {
      var a = i * 2.39996;
      var d = Math.sqrt((i + 0.5) / 11) * rEt * 0.72;
      ctx.fillStyle = renk[i % renk.length];
      ctx.beginPath();
      ctx.arc(Math.cos(a) * d, Math.sin(a) * d, R * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * d - R * 0.04, Math.sin(a) * d - R * 0.04, R * 0.035, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Dispatch table for body & decoration rendering (zero duplication)
  var MEYVE_CIZICILER = {
    karpuz: {
      govde: function (ctx, R) { cizKarpuzGovde(ctx, R, false); },
      sus: function (ctx, R) { cizKarpuzSus(ctx, R, false); }
    },
    cilek: {
      govde: function (ctx, R) { cizCilekGovde(ctx, R, false); },
      sus: function (ctx, R) { cizCilekSus(ctx, R, false); }
    },
    portakal: {
      govde: cizPortakalGovde,
      sus: cizPortakalSus
    },
    muz: {
      govde: cizMuzGovde,
      sus: cizMuzSus
    },
    elma: {
      govde: cizElmaGovde,
      sus: cizElmaSus
    },
    ananas: {
      govde: cizAnanasGovde,
      sus: cizAnanasSus
    },
    kivi: {
      govde: cizKiviGovde,
      sus: cizKiviSus
    },
    uzum: {
      govde: cizUzumGovde,
      sus: cizUzumSus
    },
    seftali: {
      govde: cizSeftaliGovde,
      sus: cizSeftaliSus
    },
    mersin: {
      govde: cizMersinGovde,
      sus: cizMersinSus
    },
    gokkusagi: {
      govde: cizGokkusagiGovde,
      sus: null
    },
    buz: {
      govde: function (ctx, R) { cizCilekGovde(ctx, R, true); },
      sus: function (ctx, R) { cizCilekSus(ctx, R, true); }
    },
    dev_karpuz: {
      govde: function (ctx, R) { cizKarpuzGovde(ctx, R, true); },
      sus: function (ctx, R) { cizKarpuzSus(ctx, R, true); }
    },
    dondurma: { govde: cizDondurmaGovde, sus: null },
    ates: { govde: cizAtesGovde, sus: null },
    hediye: { govde: cizHediyeGovde, sus: null },
    dondurma_topu: { govde: function (ctx, R) { cizDondurmaTopuGovde(ctx, R); }, sus: null }
  };

  // --- Interior Cross-Section Renderers (circular disk of radius R inside ic canvas) ---

  function cizIcDiskTabani(ctx, R, disRenk, ozRenk, icRenk1, icRenk2, ozKal) {
    // Outer skin rim
    ctx.fillStyle = disRenk;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();

    // Pith / inner rim
    var rOz = R * (ozKal != null ? ozKal : 0.9);
    ctx.fillStyle = ozRenk;
    ctx.beginPath();
    ctx.arc(0, 0, rOz, 0, Math.PI * 2);
    ctx.fill();

    // Juicy flesh gradient
    var rEt = rOz * 0.93;
    var grad = ctx.createRadialGradient(0, 0, R * 0.05, 0, 0, rEt);
    grad.addColorStop(0, icRenk1);
    grad.addColorStop(1, icRenk2);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rEt, 0, Math.PI * 2);
    ctx.fill();
    return rEt;
  }

  function cizIcKarpuz(ctx, R, altinMi) {
    var rEt = cizIcDiskTabani(
      ctx,
      R,
      altinMi ? '#F0AD00' : '#198C40',
      altinMi ? '#FFF0A8' : '#E0F7CF',
      '#FF6E88',
      '#F22449',
      0.90
    );
    // Subtle juicy sheen rays
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    for (var s = 0; s < 6; s++) {
      var a = (s * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, rEt * 0.9, a, a + 0.22);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Ring of glossy teardrop seeds
    var adet = 8;
    for (var i = 0; i < adet; i++) {
      var aci = (i * Math.PI * 2) / adet + 0.2;
      var dist = rEt * 0.56;
      var sx = Math.cos(aci) * dist;
      var sy = Math.sin(aci) * dist;
      if (altinMi) {
        cizCekirdekDamla(ctx, sx, sy, R * 0.13, R * 0.19, aci + Math.PI / 2, '#FFD24D', false);
      }
      cizCekirdekDamla(ctx, sx, sy, R * 0.10, R * 0.16, aci + Math.PI / 2, '#24181A', true);
    }
  }

  function cizIcCilek(ctx, R, buzMu) {
    var rEt = cizIcDiskTabani(
      ctx,
      R,
      buzMu ? '#2AC4FA' : '#E61942',
      buzMu ? '#BFF8FF' : '#FF5C7F',
      buzMu ? '#FFFFFF' : '#FFE3EB',
      buzMu ? '#7CEBFF' : '#FF7897',
      0.92
    );
    // Cute pale heart / star center
    ctx.save();
    ctx.fillStyle = buzMu ? '#FFFFFF' : '#FFD4E0';
    cizYildiz(ctx, 0, 0, rEt * 0.48, rEt * 0.26, 6, 0.2);
    ctx.fill();
    ctx.fillStyle = buzMu ? 'rgba(130, 235, 255, 0.5)' : 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.arc(0, 0, rEt * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Tiny seeds around outer flesh
    for (var i = 0; i < 12; i++) {
      var a = (i * Math.PI * 2) / 12;
      ctx.fillStyle = buzMu ? '#E6FFFF' : '#FFE066';
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * rEt * 0.8, Math.sin(a) * rEt * 0.8, R * 0.036, R * 0.022, a, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function cizIcPortakal(ctx, R) {
    var rEt = cizIcDiskTabani(ctx, R, '#FF7B1A', '#FFF4DB', '#FFB836', '#FF840F', 0.90);
    // White pith background behind radial citrus segments
    ctx.fillStyle = '#FFF5DF';
    ctx.beginPath();
    ctx.arc(0, 0, rEt, 0, Math.PI * 2);
    ctx.fill();

    // 8 plump radial citrus wedges
    var dilim = 8;
    var bosluk = 0.085;
    for (var i = 0; i < dilim; i++) {
      var a1 = (i * Math.PI * 2) / dilim + bosluk;
      var a2 = ((i + 1) * Math.PI * 2) / dilim - bosluk;
      var aMid = (a1 + a2) * 0.5;
      var grad = ctx.createRadialGradient(
        Math.cos(aMid) * rEt * 0.25,
        Math.sin(aMid) * rEt * 0.25,
        R * 0.02,
        Math.cos(aMid) * rEt * 0.5,
        Math.sin(aMid) * rEt * 0.5,
        rEt * 0.85
      );
      grad.addColorStop(0, '#FFD45C');
      grad.addColorStop(0.55, '#FF961C');
      grad.addColorStop(1, '#FF6800');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(Math.cos(aMid) * rEt * 0.14, Math.sin(aMid) * rEt * 0.14);
      ctx.arc(0, 0, rEt * 0.92, a1, a2);
      ctx.closePath();
      ctx.fill();

      // Tiny juicy highlight on wedge
      ctx.fillStyle = 'rgba(255, 255, 235, 0.35)';
      ctx.beginPath();
      ctx.arc(Math.cos(aMid) * rEt * 0.56, Math.sin(aMid) * rEt * 0.56, R * 0.055, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center white star + 2 tiny cream pips
    ctx.fillStyle = '#FFF7E6';
    ctx.beginPath();
    ctx.arc(0, 0, rEt * 0.15, 0, Math.PI * 2);
    ctx.fill();
    cizCekirdekDamla(ctx, R * 0.12, -R * 0.06, R * 0.07, R * 0.11, 0.8, '#FFFBE8', false);
  }

  function cizIcMuz(ctx, R) {
    var rEt = cizIcDiskTabani(ctx, R, '#F5C400', '#FFEFA0', '#FFFDF0', '#FFF0BE', 0.86);
    ctx.save();
    // Soft creamy tri-lobed center
    ctx.fillStyle = 'rgba(240, 215, 150, 0.55)';
    for (var i = 0; i < 3; i++) {
      var a = (i * Math.PI * 2) / 3 - Math.PI / 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * rEt * 0.2, Math.sin(a) * rEt * 0.2, rEt * 0.22, rEt * 0.12, a, 0, Math.PI * 2);
      ctx.fill();
    }
    // Tiny brown seed dots around the core
    ctx.fillStyle = '#8A5A28';
    for (var k = 0; k < 9; k++) {
      var ak = (k * Math.PI * 2) / 9 + 0.3;
      ctx.beginPath();
      ctx.arc(Math.cos(ak) * rEt * 0.36, Math.sin(ak) * rEt * 0.36, R * 0.03, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#B88A4A';
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.05, 0, Math.PI * 2);
    ctx.fill();
    // Wet shine
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-rEt * 0.35, -rEt * 0.4, rEt * 0.28, rEt * 0.1, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function cizIcElma(ctx, R) {
    var rEt = cizIcDiskTabani(ctx, R, '#DE1B28', '#FFE8C8', '#FFFBE8', '#FFEBC2', 0.92);
    // Subtle 5-point apple core
    ctx.save();
    ctx.strokeStyle = 'rgba(205, 160, 100, 0.55)';
    ctx.lineWidth = Math.max(1.5, R * 0.035);
    cizYildiz(ctx, 0, 0, rEt * 0.34, rEt * 0.18, 5, 0);
    ctx.stroke();
    ctx.restore();
    // Two cute apple pips
    cizCekirdekDamla(ctx, -R * 0.11, 0, R * 0.09, R * 0.15, -0.35, '#5A321F', true);
    cizCekirdekDamla(ctx, R * 0.11, 0, R * 0.09, R * 0.15, 0.35, '#5A321F', true);
  }

  function cizIcAnanas(ctx, R) {
    var rEt = cizIcDiskTabani(ctx, R, '#E08E0B', '#FFD238', '#FFF066', '#FFD022', 0.90);
    // Radiating pineapple flesh fibers
    ctx.save();
    ctx.strokeStyle = 'rgba(220, 145, 0, 0.25)';
    ctx.lineWidth = Math.max(1.4, R * 0.03);
    for (var i = 0; i < 16; i++) {
      var a = (i * Math.PI * 2) / 16;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * rEt * 0.3, Math.sin(a) * rEt * 0.3);
      ctx.lineTo(Math.cos(a) * rEt * 0.9, Math.sin(a) * rEt * 0.9);
      ctx.stroke();
    }
    // Pale sunny core
    ctx.fillStyle = '#FFF9C4';
    ctx.beginPath();
    ctx.arc(0, 0, rEt * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(240, 185, 30, 0.5)';
    ctx.lineWidth = Math.max(1.4, R * 0.03);
    ctx.stroke();
    ctx.restore();
  }

  function cizIcKivi(ctx, R) {
    var rEt = cizIcDiskTabani(ctx, R, '#8C582B', '#A8E858', '#9CF759', '#49C71D', 0.91);
    // Juicy pale-green striations
    ctx.save();
    ctx.strokeStyle = 'rgba(235, 255, 210, 0.45)';
    ctx.lineWidth = Math.max(1.2, R * 0.028);
    for (var i = 0; i < 20; i++) {
      var a = (i * Math.PI * 2) / 20;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * rEt * 0.28, Math.sin(a) * rEt * 0.28);
      ctx.lineTo(Math.cos(a) * rEt * 0.85, Math.sin(a) * rEt * 0.85);
      ctx.stroke();
    }
    // Iconic white starburst core
    ctx.fillStyle = '#F5FFE3';
    cizYildiz(ctx, 0, 0, rEt * 0.38, rEt * 0.22, 12, 0);
    ctx.fill();
    ctx.restore();

    // Ring of tiny black kiwi seeds
    for (var k = 0; k < 14; k++) {
      var ak = (k * Math.PI * 2) / 14;
      cizCekirdekDamla(ctx, Math.cos(ak) * rEt * 0.46, Math.sin(ak) * rEt * 0.46, R * 0.055, R * 0.09, ak + Math.PI / 2, '#1E1A16', false);
    }
  }

  function cizIcUzum(ctx, R) {
    var rEt = cizIcDiskTabani(ctx, R, '#6E1ED1', '#C899FF', '#F3E5FF', '#B87BFF', 0.90);
    // Translucent radial highlight
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.ellipse(-rEt * 0.2, -rEt * 0.2, rEt * 0.42, rEt * 0.28, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    cizCekirdekDamla(ctx, -R * 0.14, R * 0.02, R * 0.085, R * 0.13, -0.3, '#521A8F', true);
    cizCekirdekDamla(ctx, R * 0.14, -R * 0.02, R * 0.085, R * 0.13, 0.4, '#521A8F', true);
  }

  function cizIcSeftali(ctx, R) {
    var rEt = cizIcDiskTabani(ctx, R, '#F24D52', '#FFD099', '#FF8E6B', '#FFCA6B', 0.91);
    // Sculpted warm reddish-brown peach pit
    ctx.save();
    var grad = ctx.createRadialGradient(-R * 0.08, -R * 0.08, R * 0.02, 0, 0, rEt * 0.36);
    grad.addColorStop(0, '#C76148');
    grad.addColorStop(0.6, '#8F3623');
    grad.addColorStop(1, '#5E1E12');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, rEt * 0.34, rEt * 0.28, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 195, 165, 0.38)';
    ctx.lineWidth = Math.max(1.2, R * 0.03);
    ctx.beginPath();
    ctx.arc(-R * 0.04, -R * 0.04, rEt * 0.18, -2.5, -0.6);
    ctx.stroke();
    ctx.restore();
  }

  function cizIcMersin(ctx, R) {
    // Blueberry inside: juicy purple-pink flesh, thin dark-blue skin ring, tiny seeds in the middle
    var rEt = cizIcDiskTabani(ctx, R, '#1C2A78', '#3A3FA8', '#F08CCB', '#A9479E', 0.93);
    ctx.save();
    ctx.fillStyle = 'rgba(255, 170, 220, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, rEt * 0.42, 0, Math.PI * 2);
    ctx.fill();
    for (var i = 0; i < 7; i++) {
      var a = (i * Math.PI * 2) / 7 + 0.3;
      var d = (i % 2 === 0) ? 0.22 : 0.3;
      cizCekirdekDamla(ctx, Math.cos(a) * rEt * d, Math.sin(a) * rEt * d, R * 0.04, R * 0.06, a + Math.PI / 2, '#5A2A58', false);
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.ellipse(-rEt * 0.35, -rEt * 0.42, rEt * 0.26, rEt * 0.09, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function cizIcGokkusagi(ctx, R) {
    var rEt = cizIcDiskTabani(ctx, R, '#FF5CF4', '#FFFFFF', '#FFFCE6', '#FFD9FA', 0.88);
    var grad = ctx.createLinearGradient(-rEt, -rEt, rEt, rEt);
    grad.addColorStop(0, '#FF75E6');
    grad.addColorStop(0.35, '#FFE85E');
    grad.addColorStop(0.7, '#70F5AE');
    grad.addColorStop(1, '#68D9FF');
    ctx.fillStyle = grad;
    cizYildiz(ctx, 0, 0, rEt * 0.68, rEt * 0.34, 5, 0);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    cizYildiz(ctx, 0, 0, rEt * 0.32, rEt * 0.15, 5, 0);
    ctx.fill();
  }

  var IC_CIZICILER = {
    karpuz: function (ctx, R) { cizIcKarpuz(ctx, R, false); },
    cilek: function (ctx, R) { cizIcCilek(ctx, R, false); },
    portakal: cizIcPortakal,
    muz: cizIcMuz,
    elma: cizIcElma,
    ananas: cizIcAnanas,
    kivi: cizIcKivi,
    uzum: cizIcUzum,
    seftali: cizIcSeftali,
    mersin: cizIcMersin,
    gokkusagi: cizIcGokkusagi,
    buz: function (ctx, R) { cizIcCilek(ctx, R, true); },
    dev_karpuz: function (ctx, R) { cizIcKarpuz(ctx, R, true); },
    dondurma: cizIcDondurma,
    ates: cizIcAtes,
    hediye: cizIcHediye,
    dondurma_topu: function (ctx, R) { cizIcDondurmaTopu(ctx, R); }
  };

  // --- Pre-computing Accurate Body Cut Spans for cizYarim ---

  function olcKesitTablosu(tip, R) {
    var tablo = [];
    var varsayilanRx = R * 0.92;
    var varsayilan = { cx: 0, rx: varsayilanRx, ryMax: R * 0.34 };
    var MASK_SIZE = 96;
    var MASK_YARI = MASK_SIZE / 2;
    var SCALE = 30 / R;
    var mask = tuvalOlustur(MASK_SIZE, MASK_SIZE, 1);

    if (!mask || !MEYVE_CIZICILER[tip] || typeof mask.ctx.getImageData !== 'function') {
      for (var k = 0; k < KESIT_ACI_SAYISI; k++) tablo.push(varsayilan);
      return tablo;
    }

    var mCtx = mask.ctx;
    mCtx.save();
    mCtx.translate(MASK_YARI, MASK_YARI);
    mCtx.scale(SCALE, SCALE);
    MEYVE_CIZICILER[tip].govde(mCtx, R);
    mCtx.restore();

    var data;
    try {
      data = mCtx.getImageData(0, 0, MASK_SIZE, MASK_SIZE).data;
    } catch (e) {
      for (var k2 = 0; k2 < KESIT_ACI_SAYISI; k2++) tablo.push(varsayilan);
      return tablo;
    }

    function alfa(px, py) {
      var ix = Math.round(px);
      var iy = Math.round(py);
      if (ix < 0 || ix >= MASK_SIZE || iy < 0 || iy >= MASK_SIZE) return 0;
      return data[(iy * MASK_SIZE + ix) * 4 + 3];
    }

    for (var i = 0; i < KESIT_ACI_SAYISI; i++) {
      var aci = (i * Math.PI) / KESIT_ACI_SAYISI;
      var ux = Math.cos(aci);
      var uy = Math.sin(aci);
      var nx = -uy;
      var ny = ux;

      // Find contiguous opaque span along the cut line passing through center
      var minD = 0;
      var maxD = 0;
      var d;
      for (d = 0; d <= 44; d += 0.5) {
        if (alfa(MASK_YARI + ux * d, MASK_YARI + uy * d) > 100) maxD = d;
        else if (d > 4) break;
      }
      for (d = 0; d >= -44; d -= 0.5) {
        if (alfa(MASK_YARI + ux * d, MASK_YARI + uy * d) > 100) minD = d;
        else if (d < -4) break;
      }

      var rxMask = (maxD - minD) * 0.5;
      var cxMask = (maxD + minD) * 0.5;
      if (rxMask < 4) {
        tablo.push(varsayilan);
        continue;
      }

      // Measure perpendicular thickness around the cut center to avoid overhang on curved fruits
      var pPos = 0;
      var pNeg = 0;
      var midX = MASK_YARI + ux * cxMask;
      var midY = MASK_YARI + uy * cxMask;
      for (d = 0; d <= 44; d += 0.5) {
        if (alfa(midX + nx * d, midY + ny * d) > 100) pPos = d;
        else if (d > 4) break;
      }
      for (d = 0; d >= -44; d -= 0.5) {
        if (alfa(midX + nx * d, midY + ny * d) > 100) pNeg = -d;
        else if (d < -4) break;
      }
      var perpHalf = Math.max(4, Math.min(pPos, pNeg)) / SCALE;

      tablo.push({
        cx: cxMask / SCALE,
        rx: sinirla((rxMask / SCALE) * 0.97, R * 0.18, R * 0.98),
        ryMax: sinirla(perpHalf * 0.72, R * 0.14, R * 0.34)
      });
    }
    return tablo;
  }

  function kesitOlcuAl(entry, R, aci) {
    var tablo = entry && entry.kesitler;
    if (!tablo || !tablo.length) {
      return { cx: 0, rx: R * 0.92, ry: R * 0.32 };
    }
    var ikiPi = Math.PI * 2;
    var norm = ((aci % ikiPi) + ikiPi) % ikiPi;
    var isaret = 1;
    if (norm >= Math.PI) {
      norm -= Math.PI;
      isaret = -1;
    }
    var idxFloat = (norm / Math.PI) * KESIT_ACI_SAYISI;
    var i0 = Math.floor(idxFloat) % KESIT_ACI_SAYISI;
    var i1 = (i0 + 1) % KESIT_ACI_SAYISI;
    var frac = idxFloat - Math.floor(idxFloat);
    var a = tablo[i0];
    var b = tablo[i1];
    // Notice wrapping at PI flips cx sign!
    var bCx = i1 === 0 ? -b.cx : b.cx;
    var cx = (a.cx + (bCx - a.cx) * frac) * isaret;
    var rx = a.rx + (b.rx - a.rx) * frac;
    var ryMax = a.ryMax + (b.ryMax - a.ryMax) * frac;
    var ry = Math.min(rx * 0.38, ryMax);
    return { cx: cx, rx: rx, ry: Math.max(4, ry) };
  }

  // --- Initialization & Caching ---

  function golgeTuvaliKur() {
    if (_shadowCanvas) return;
    var S = 64;
    var t = tuvalOlustur(S, S, 1);
    if (!t) return;
    var g = t.ctx;
    var grad = g.createRadialGradient(S * 0.5, S * 0.5, S * 0.08, S * 0.5, S * 0.5, S * 0.48);
    grad.addColorStop(0, 'rgba(30, 12, 18, 0.22)');
    grad.addColorStop(0.65, 'rgba(30, 12, 18, 0.08)');
    grad.addColorStop(1, 'rgba(30, 12, 18, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, S, S);
    _shadowCanvas = t.canvas;
  }

  function kur() {
    if (_hazir) return;
    if (typeof document === 'undefined' || !document.createElement) return;

    golgeTuvaliKur();

    var tumIdler = LISTE.concat(['gokkusagi', 'buz', 'dev_karpuz', 'dondurma', 'ates', 'hediye', 'dondurma_topu']);
    for (var i = 0; i < tumIdler.length; i++) {
      var id = tumIdler[i];
      var info = TIPLER[id];
      var R = info.yariCap;
      var box = Math.ceil(R * 2.75);
      var yariBox = box * 0.5;

      // 1) Whole-fruit 2x Retina cache
      var butunT = tuvalOlustur(box, box, RETINA);
      if (butunT) {
        var bCtx = butunT.ctx;
        bCtx.save();
        bCtx.translate(yariBox, yariBox);
        _konturMax = R * 0.06;
        MEYVE_CIZICILER[id].govde(bCtx, R);
        if (MEYVE_CIZICILER[id].sus) {
          MEYVE_CIZICILER[id].sus(bCtx, R);
        }
        _konturMax = Infinity;
        cizCilaKatmani(bCtx, R);
        bCtx.restore();
      }

      // 2) Interior cross-section 2x Retina cache
      var icT = tuvalOlustur(IC_BOX, IC_BOX, RETINA);
      if (icT) {
        var iCtx = icT.ctx;
        iCtx.save();
        iCtx.translate(IC_BOX * 0.5, IC_BOX * 0.5);
        IC_CIZICILER[id](iCtx, IC_R);
        iCtx.restore();
      }

      _cache[id] = {
        butun: butunT ? butunT.canvas : null,
        ic: icT ? icT.canvas : null,
        box: box,
        kesitler: olcKesitTablosu(id, R)
      };
    }

    _hazir = true;
  }

  // --- Special Live Drawing ---

  function cizKopukGovde(ctx, R, zaman) {
    var nefes = 1 + Math.sin(zaman * 5.2) * 0.025;
    var r = R * 0.96 * nefes;

    ctx.save();
    // Soft pastel outer aura
    var aura = ctx.createRadialGradient(0, 0, r * 0.65, 0, 0, r * 1.18);
    aura.addColorStop(0, 'rgba(170, 244, 255, 0)');
    aura.addColorStop(0.75, 'rgba(175, 240, 255, 0.24)');
    aura.addColorStop(1, 'rgba(255, 195, 250, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.18, 0, Math.PI * 2);
    ctx.fill();

    // Translucent iridescent soap bubble body
    var faz = zaman * 1.6;
    var grad = ctx.createRadialGradient(-r * 0.32, -r * 0.34, r * 0.08, 0, 0, r);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
    grad.addColorStop(0.45, 'rgba(195, 244, 255, 0.22)');
    grad.addColorStop(0.78, 'rgba(195, 222, 255, 0.36)');
    grad.addColorStop(0.92, 'rgba(255, 195, 245, 0.52)');
    grad.addColorStop(1, 'rgba(168, 240, 255, 0.72)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Rainbow iridescent inner swirl rim
    ctx.save();
    ctx.rotate(faz);
    var irid = ctx.createLinearGradient(-r, -r, r, r);
    irid.addColorStop(0, 'rgba(255, 130, 225, 0.55)');
    irid.addColorStop(0.35, 'rgba(130, 240, 255, 0.55)');
    irid.addColorStop(0.7, 'rgba(255, 238, 130, 0.45)');
    irid.addColorStop(1, 'rgba(165, 145, 255, 0.55)');
    ctx.strokeStyle = irid;
    ctx.lineWidth = Math.max(2.4, R * 0.08);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Crisp soap-bubble outline
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = Math.max(1.8, R * 0.045);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    // Curved window reflection & glossy dots
    cizKavisParlaklik(ctx, r, -2.55, -1.55, 0.74, Math.max(3, R * 0.1), 0.88);
    cizKavisParlaklik(ctx, r, 0.5, 1.15, 0.78, Math.max(2, R * 0.055), 0.55);
    cizParlaklik(ctx, -r * 0.42, -r * 0.42, r * 0.13, r * 0.08, -0.7, 0.92);

    // Playful tiny attached mini-bubbles
    for (var b = 0; b < 3; b++) {
      var ba = b * 2.1 + zaman * 1.4;
      var bx = Math.cos(ba) * r * 1.06;
      var by = Math.sin(ba) * r * 1.06;
      var br = R * (0.14 - b * 0.025);
      ctx.fillStyle = 'rgba(220, 252, 255, 0.48)';
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(bx - br * 0.3, by - br * 0.3, br * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function cizGokkusagiSus(ctx, R, zaman) {
    // Radiant rainbow aura behind star + orbiting pastel stars
    ctx.save();
    var nefes = 1 + Math.sin(zaman * 4.2) * 0.06;
    var auraR = R * 1.42 * nefes;
    var aura = ctx.createRadialGradient(0, 0, R * 0.35, 0, 0, auraR);
    aura.addColorStop(0, 'rgba(255, 255, 190, 0.45)');
    aura.addColorStop(0.55, 'rgba(255, 120, 240, 0.28)');
    aura.addColorStop(0.82, 'rgba(105, 225, 255, 0.16)');
    aura.addColorStop(1, 'rgba(105, 225, 255, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function cizGokkusagiUydu(ctx, R, zaman) {
    var renkler = ['#FFE866', '#FF8CEB', '#7BF2FF', '#9EFF8A', '#FFB36B'];
    for (var i = 0; i < 5; i++) {
      var aci = zaman * 2.2 + (i * Math.PI * 2) / 5;
      var rx = R * 1.18;
      var ry = R * 0.96;
      var sx = Math.cos(aci) * rx;
      var sy = Math.sin(aci) * ry;
      var boy = R * (0.14 + 0.04 * Math.sin(zaman * 6 + i * 1.7));
      ctx.save();
      ctx.fillStyle = renkler[i];
      cizYildiz(ctx, sx, sy, boy, boy * 0.46, 4, zaman * 3 + i);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
  }

  function cizBuzSus(ctx, R, zaman) {
    ctx.save();
    var auraR = R * (1.35 + Math.sin(zaman * 3.8) * 0.05);
    var aura = ctx.createRadialGradient(0, 0, R * 0.4, 0, 0, auraR);
    aura.addColorStop(0, 'rgba(175, 250, 255, 0.35)');
    aura.addColorStop(0.68, 'rgba(92, 230, 255, 0.22)');
    aura.addColorStop(1, 'rgba(92, 230, 255, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function cizBuzKarlar(ctx, R, zaman) {
    for (var i = 0; i < 4; i++) {
      var a = zaman * 1.35 + (i * Math.PI) / 2;
      var dist = R * (1.12 + 0.08 * Math.sin(zaman * 3.5 + i));
      var kx = Math.cos(a) * dist;
      var ky = Math.sin(a) * dist;
      var alfa = 0.65 + 0.35 * Math.sin(zaman * 5 + i * 1.5);
      cizKarTanesi(ctx, kx, ky, R * 0.16, zaman * 1.5 + i, '#E8FFFF', alfa);
    }
  }

  function cizDevKarpuzHale(ctx, R, zaman) {
    ctx.save();
    var auraR = R * (1.36 + Math.sin(zaman * 4.5) * 0.05);
    var aura = ctx.createRadialGradient(0, 0, R * 0.55, 0, 0, auraR);
    aura.addColorStop(0, 'rgba(255, 235, 110, 0.48)');
    aura.addColorStop(0.65, 'rgba(255, 200, 40, 0.26)');
    aura.addColorStop(1, 'rgba(255, 200, 40, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function cizDevKarpuzHalka(ctx, R, m, zaman) {
    var hedef = (typeof m.hedefVurus === 'number' && m.hedefVurus > 0) ? m.hedefVurus : 7;
    var vurus = (typeof m.vurusSayisi === 'number' && m.vurusSayisi > 0) ? sinirla(m.vurusSayisi, 0, hedef) : 0;
    var oran = vurus / hedef;
    var ringR = R + Math.max(10, R * 0.17);
    var bas = -Math.PI / 2;
    var bit = bas + Math.PI * 2 * oran;

    ctx.save();
    // Glowing fissures on giant watermelon when damaged
    if (vurus > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 95, 110, ' + (0.28 + 0.45 * oran) + ')';
      ctx.lineWidth = 2 + oran * 2;
      ctx.lineCap = 'round';
      for (var c = 0; c < Math.min(6, Math.ceil(vurus)); c++) {
        var ca = c * 1.05 + 0.3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ca) * R * 0.22, Math.sin(ca) * R * 0.22);
        ctx.lineTo(Math.cos(ca + 0.14) * R * 0.52, Math.sin(ca + 0.14) * R * 0.52);
        ctx.lineTo(Math.cos(ca - 0.08) * R * 0.78, Math.sin(ca - 0.08) * R * 0.78);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Track ring
    ctx.strokeStyle = 'rgba(42, 22, 6, 0.32)';
    ctx.lineWidth = Math.max(8, R * 0.13);
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 240, 175, 0.38)';
    ctx.lineWidth = Math.max(4.5, R * 0.075);
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // Progress arc
    if (oran > 0) {
      ctx.strokeStyle = '#FFD43B';
      ctx.lineWidth = Math.max(6, R * 0.095);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, ringR, bas, bit);
      ctx.stroke();

      ctx.strokeStyle = '#FFF9C2';
      ctx.lineWidth = Math.max(2.2, R * 0.036);
      ctx.beginPath();
      ctx.arc(0, 0, ringR, bas, bit);
      ctx.stroke();

      // Sparkle star at arc head
      var headX = Math.cos(bit) * ringR;
      var headY = Math.sin(bit) * ringR;
      ctx.fillStyle = '#FFFFFF';
      cizYildiz(ctx, headX, headY, R * 0.13, R * 0.055, 4, zaman * 4);
      ctx.fill();
    }

    // Individual hit pips around the ring (reading-free progress for 5-year-old!)
    var pipAdet = Math.min(12, Math.max(1, Math.round(hedef)));
    for (var i = 0; i < pipAdet; i++) {
      var pa = bas + ((i + 0.5) * Math.PI * 2) / pipAdet;
      var px = Math.cos(pa) * ringR;
      var py = Math.sin(pa) * ringR;
      var aktif = i < vurus;
      ctx.fillStyle = aktif ? '#FFF6A8' : 'rgba(255, 250, 220, 0.55)';
      ctx.beginPath();
      ctx.arc(px, py, aktif ? R * 0.068 : R * 0.042, 0, Math.PI * 2);
      ctx.fill();
      if (aktif) {
        ctx.strokeStyle = '#FF8C00';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }

    // Orbiting golden twinkle sparkles
    for (var s = 0; s < 4; s++) {
      var sa = zaman * 1.8 + (s * Math.PI) / 2;
      var sd = ringR + R * 0.16;
      var sb = R * (0.10 + 0.035 * Math.sin(zaman * 5.5 + s * 2));
      ctx.fillStyle = '#FFF49E';
      cizYildiz(ctx, Math.cos(sa) * sd, Math.sin(sa) * sd, sb, sb * 0.42, 4, zaman * 2.5 + s);
      ctx.fill();
    }
    ctx.restore();
  }

  // --- Public Drawing Functions ---

  function cizCachedVeyaProsedurButun(ctx, id, R, renk) {
    if (id === 'dondurma_topu' && renk) {
      cizDondurmaTopuGovde(ctx, R, renk);
      return;
    }
    var entry = _cache[id];
    if (entry && entry.butun) {
      var yariBox = entry.box * 0.5;
      ctx.drawImage(entry.butun, -yariBox, -yariBox, entry.box, entry.box);
      return;
    }
    var cizici = MEYVE_CIZICILER[id];
    if (cizici) {
      cizici.govde(ctx, R);
      if (cizici.sus) cizici.sus(ctx, R);
    }
  }

  function cizButun(ctx, m, zaman) {
    if (!ctx || !m) return;
    if (!_hazir) kur();

    var info = bilgi(m.tip);
    var id = info.id;
    var R = info.yariCap;
    var verilenR = (typeof m.r === 'number' && m.r > 0) ? m.r : R;
    var olcek = (typeof m.olcek === 'number') ? m.olcek : 1;
    var toplamOlcek = (verilenR / R) * olcek;
    if (toplamOlcek <= 0.001) return;

    var t = (typeof zaman === 'number') ? zaman : 0;
    var aci = (typeof m.aci === 'number') ? m.aci : 0;
    var sarsinti = (typeof m.sarsinti === 'number' && m.sarsinti > 0) ? m.sarsinti : 0;

    var sx = 0;
    var sy = 0;
    var sarsintiOlcek = 1;
    if (sarsinti > 0) {
      var genlik = Math.min(12, sarsinti <= 1.2 ? sarsinti * 8 : sarsinti);
      sx = Math.sin(t * 58) * genlik;
      sy = Math.cos(t * 49) * genlik * 0.7;
      sarsintiOlcek = 1 + Math.sin(t * 42) * Math.min(0.11, genlik * 0.014);
    }

    ctx.save();
    if (typeof m.alfa === 'number' && m.alfa < 1) {
      ctx.globalAlpha *= Math.max(0, m.alfa);
    }
    ctx.translate(m.x + sx, m.y + sy);
    if (toplamOlcek * sarsintiOlcek !== 1) {
      ctx.scale(toplamOlcek * sarsintiOlcek, toplamOlcek * sarsintiOlcek);
    }

    // Soft drop shadow (non-rotating)
    if (_shadowCanvas && id !== 'kopuk') {
      var golgeCap = R * 2.25;
      ctx.drawImage(_shadowCanvas, -golgeCap * 0.5 + 3, -golgeCap * 0.5 + 6, golgeCap, golgeCap);
    }

    // Special background auras (non-rotating)
    if (id === 'gokkusagi') cizGokkusagiSus(ctx, R, t);
    else if (id === 'buz') cizBuzSus(ctx, R, t);
    else if (id === 'dev_karpuz') cizDevKarpuzHale(ctx, R, t);

    // Rotated fruit body
    ctx.save();
    if (aci !== 0) ctx.rotate(aci);
    if (id === 'kopuk') {
      cizKopukGovde(ctx, R, t);
    } else {
      cizCachedVeyaProsedurButun(ctx, id, R, m.renk);
    }
    ctx.restore();

    // Foreground special animations (upright / orbiting)
    if (id === 'gokkusagi') cizGokkusagiUydu(ctx, R, t);
    else if (id === 'buz') cizBuzKarlar(ctx, R, t);
    else if (id === 'dev_karpuz') cizDevKarpuzHalka(ctx, R, m, t);

    ctx.restore();
  }

  function cizKopukYarim(ctx, R, taraf, kesikAci, zaman) {
    ctx.save();
    ctx.rotate(kesikAci);
    ctx.beginPath();
    if (taraf < 0) {
      ctx.arc(0, -R * 0.12, R * 0.85, Math.PI, Math.PI * 2);
    } else {
      ctx.arc(0, R * 0.12, R * 0.85, 0, Math.PI);
    }
    ctx.strokeStyle = 'rgba(205, 250, 255, 0.82)';
    ctx.lineWidth = Math.max(3, R * 0.1);
    ctx.stroke();
    ctx.fillStyle = 'rgba(220, 252, 255, 0.3)';
    ctx.fill();

    // Little splash foam dots along the cut
    for (var i = -2; i <= 2; i++) {
      var bx = i * R * 0.28;
      var by = Math.sin(zaman * 8 + i) * R * 0.08;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.arc(bx, by, R * (0.11 - Math.abs(i) * 0.015), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Half of an ice-cream scoop: own-colour creamy, bumpy cut face (no glossy disc), cone only on the lower half
  function cizDondurmaTopuYarim(ctx, R, r, taraf, kesikAci) {
    var kontur = R * 0.06;
    var rr = R * 0.8;
    var yon = taraf < 0 ? -1 : 1;
    ctx.save();
    ctx.rotate(kesikAci);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (yon > 0) {
      // waffle cone tip hanging below the lower half
      ctx.beginPath();
      ctx.moveTo(-rr * 0.62, rr * 0.55);
      ctx.lineTo(rr * 0.62, rr * 0.55);
      ctx.lineTo(rr * 0.07, rr * 1.45);
      ctx.quadraticCurveTo(0, rr * 1.53, -rr * 0.07, rr * 1.45);
      ctx.closePath();
      ctx.fillStyle = '#F0A845';
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = '#A85E18';
      ctx.lineWidth = R * 0.04;
      for (var d = -3; d <= 3; d++) {
        ctx.beginPath();
        ctx.moveTo(d * rr * 0.3 - rr * 0.6, rr * 0.5);
        ctx.lineTo(d * rr * 0.3 + rr * 0.6, rr * 1.5);
        ctx.moveTo(d * rr * 0.3 + rr * 0.6, rr * 0.5);
        ctx.lineTo(d * rr * 0.3 - rr * 0.6, rr * 1.5);
        ctx.stroke();
      }
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(-rr * 0.62, rr * 0.55);
      ctx.lineTo(rr * 0.62, rr * 0.55);
      ctx.lineTo(rr * 0.07, rr * 1.45);
      ctx.quadraticCurveTo(0, rr * 1.53, -rr * 0.07, rr * 1.45);
      ctx.closePath();
      ctx.strokeStyle = OUTLINE_COLOR;
      ctx.lineWidth = kontur;
      ctx.stroke();
    }
    // Dome half with a wavy, creamy cut edge
    var N = 9;
    function kubbeYolu() {
      ctx.beginPath();
      ctx.moveTo(-rr, 0);
      if (yon < 0) ctx.arc(0, 0, rr, Math.PI, Math.PI * 2);
      else ctx.arc(0, 0, rr, Math.PI, 0, true);
      for (var k = 0; k < N; k++) {
        var x0 = rr - (2 * rr * k) / N;
        var x1 = rr - (2 * rr * (k + 1)) / N;
        ctx.quadraticCurveTo((x0 + x1) / 2, yon * rr * ((k % 2 === 0) ? -0.12 : 0.05), x1, 0);
      }
      ctx.closePath();
    }
    kubbeYolu();
    var g = ctx.createRadialGradient(-rr * 0.35, -rr * 0.45 * (yon < 0 ? 1 : -0.2), rr * 0.05, 0, 0, rr * 1.1);
    g.addColorStop(0, renkKaristir(r, 'beyaz', 0.35));
    g.addColorStop(0.45, r);
    g.addColorStop(1, renkKaristir(r, 'siyah', 0.25));
    ctx.fillStyle = g;
    ctx.fill();
    // Creamy texture band along the cut (scoop's own colour, slightly lighter, soft swirls)
    ctx.save();
    ctx.clip();
    ctx.fillStyle = renkKaristir(r, 'beyaz', 0.22);
    ctx.beginPath();
    ctx.moveTo(-rr, 0);
    for (var b = 0; b <= 12; b++) {
      var bx = -rr + (2 * rr * b) / 12;
      ctx.lineTo(bx, yon * rr * (0.2 + 0.06 * Math.sin(b * 1.7)));
    }
    ctx.lineTo(rr, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = renkKaristir(r, 'siyah', 0.18);
    ctx.lineWidth = R * 0.035;
    var kivrim = [[-0.55, 0.1], [-0.15, 0.13], [0.3, 0.09], [0.6, 0.14]];
    for (var q = 0; q < kivrim.length; q++) {
      ctx.beginPath();
      ctx.arc(kivrim[q][0] * rr, yon * kivrim[q][1] * rr, rr * 0.08, 0.3, 3.6);
      ctx.stroke();
    }
    ctx.fillStyle = renkKaristir(r, 'siyah', 0.12);
    var delik = [[-0.38, 0.3], [0.1, 0.34], [0.45, 0.28], [-0.7, 0.22]];
    for (var h = 0; h < delik.length; h++) {
      ctx.beginPath();
      ctx.arc(delik[h][0] * rr, yon * delik[h][1] * rr, rr * 0.035, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    kubbeYolu();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = kontur;
    ctx.stroke();
    // A few sprinkles on the dome
    var sr = ['#FF2D55', '#1EA7FF', '#FFE11F', '#33D05A'];
    ctx.lineWidth = R * 0.07;
    var nok = [[-0.4, 0.6, 0.6], [0.05, 0.75, 2.1], [0.45, 0.55, 1.2]];
    for (var i = 0; i < nok.length; i++) {
      var px = nok[i][0] * rr, py = yon * nok[i][1] * rr, pa = nok[i][2];
      ctx.strokeStyle = sr[i % sr.length];
      ctx.beginPath();
      ctx.moveTo(px - Math.cos(pa) * rr * 0.08, py - Math.sin(pa) * rr * 0.08);
      ctx.lineTo(px + Math.cos(pa) * rr * 0.08, py + Math.sin(pa) * rr * 0.08);
      ctx.stroke();
    }
    if (yon < 0) cizParlaklik(ctx, -rr * 0.4, -rr * 0.62, rr * 0.22, rr * 0.08, -0.5, 0.8);
    ctx.restore();
  }

  function cizYarim(ctx, parca, zaman) {
    if (!ctx || !parca) return;
    if (!_hazir) kur();

    var alfa = (typeof parca.alfa === 'number') ? sinirla(parca.alfa, 0, 1) : 1;
    if (alfa <= 0.004) return;
    // Stay solid while falling; fade only in the very last moment (no ghostly halves)
    alfa = sinirla(alfa * 8, 0, 1);

    var info = bilgi(parca.tip);
    var id = info.id;
    var R = info.yariCap;
    var verilenR = (typeof parca.r === 'number' && parca.r > 0) ? parca.r : R;
    var olcek = (typeof parca.olcek === 'number') ? parca.olcek : 1;
    var toplamOlcek = (verilenR / R) * olcek;
    if (toplamOlcek <= 0.001) return;

    var t = (typeof zaman === 'number') ? zaman : 0;
    var aci = (typeof parca.aci === 'number') ? parca.aci : 0;
    var kesikAci = (typeof parca.kesikAci === 'number') ? parca.kesikAci : 0;
    var taraf = (typeof parca.taraf === 'number' && parca.taraf >= 0) ? 1 : -1;

    ctx.save();
    if (alfa < 1) ctx.globalAlpha *= alfa;
    ctx.translate(parca.x, parca.y);
    if (toplamOlcek !== 1) ctx.scale(toplamOlcek, toplamOlcek);
    if (aci !== 0) ctx.rotate(aci);

    if (id === 'kopuk') {
      cizKopukYarim(ctx, R, taraf, kesikAci, t);
      ctx.restore();
      return;
    }

    if (id === 'dondurma_topu') {
      cizDondurmaTopuYarim(ctx, R, dondurmaRengi(parca.renk), taraf, kesikAci);
      ctx.restore();
      return;
    }

    var entry = _cache[id];
    var kesimAlani = entry ? entry.box * 1.15 : R * 3.1;

    // 1) Half of whole-fruit sprite clipped cleanly along kesikAci
    ctx.save();
    ctx.rotate(kesikAci);
    ctx.beginPath();
    ctx.rect(-kesimAlani, taraf < 0 ? -kesimAlani : 0, kesimAlani * 2, kesimAlani);
    ctx.clip();
    ctx.rotate(-kesikAci);
    cizCachedVeyaProsedurButun(ctx, id, R, parca.renk);
    ctx.restore();

    // 2) Exposed juicy 3D cross-section along the cut plane
    var olcu = kesitOlcuAl(entry, R, kesikAci);
    var cx = olcu.cx;
    var rx = olcu.rx;
    var ry = olcu.ry;

    ctx.save();
    ctx.rotate(kesikAci);

    // 3D outer rind lip thickness curving toward the cut opening
    var kalinlikY = (taraf < 0 ? 1 : -1) * Math.max(1.8, R * 0.055);
    var topRenk = (id === 'dondurma_topu') ? dondurmaRengi(parca.renk) : null;
    ctx.fillStyle = topRenk || (id === 'mersin' ? '#1C2A78' : info.disRenk);
    ctx.beginPath();
    ctx.ellipse(cx, kalinlikY, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    cizCevreCizgi(ctx, Math.max(1.5, R * 0.04));

    // Cached 2x Retina cross-section mapped seamlessly into the cut ellipse
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();
    if (topRenk) {
      ctx.translate(cx, 0);
      ctx.scale(rx / R, ry / R);
      cizIcDondurmaTopu(ctx, R, topRenk);
    } else if (entry && entry.ic) {
      var sPos = IC_PAD * RETINA;
      var sBoy = IC_R * 2 * RETINA;
      ctx.drawImage(entry.ic, sPos, sPos, sBoy, sBoy, cx - rx, -ry, rx * 2, ry * 2);
    } else if (IC_CIZICILER[id]) {
      ctx.translate(cx, 0);
      ctx.scale(rx / R, ry / R);
      IC_CIZICILER[id](ctx, R);
    }
    ctx.restore();

    // Crisp rim outline & wet juicy sheen across cut plane
    ctx.beginPath();
    ctx.ellipse(cx, 0, rx, ry, 0, 0, Math.PI * 2);
    cizCevreCizgi(ctx, Math.max(1.2, R * 0.03), 'rgba(40, 18, 20, 0.25)');

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.lineWidth = Math.max(1.4, ry * 0.16);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(cx, 0, rx * 0.72, ry * 0.62, 0, Math.PI * 1.1, Math.PI * 1.75);
    ctx.stroke();

    // Juicy drops clinging to the cut edge + sparkle
    ctx.fillStyle = topRenk || info.suRenk;
    var damlaY = (taraf < 0 ? 1 : -1);
    var damlalar = [[-0.45, 0.13], [0.15, 0.1], [0.55, 0.08]];
    for (var di = 0; di < damlalar.length; di++) {
      var dx = cx + rx * damlalar[di][0];
      var dr = R * damlalar[di][1];
      var dy = damlaY * ry * Math.sqrt(Math.max(0, 1 - damlalar[di][0] * damlalar[di][0]));
      ctx.beginPath();
      ctx.arc(dx, dy, dr * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(cx - rx * 0.42, -ry * 0.25, Math.max(1.5, ry * 0.12), 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  global.MEYVELER = {
    TIPLER: TIPLER,
    LISTE: LISTE,
    OZEL_LISTE: OZEL_LISTE,
    kur: kur,
    bilgi: bilgi,
    cizButun: cizButun,
    cizYarim: cizYarim
  };
})(typeof window !== 'undefined' ? window : globalThis);
