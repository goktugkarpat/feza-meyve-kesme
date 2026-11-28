(function (root) {
  'use strict';

  var MEYVE_HEDEF = 12;
  var KUTLAMA_SURESI = 1.6;
  var KAYAN_YILDIZ_SURESI = 2.8;
  var SEVIN_SURESI = 1.35;

  var _kuruldu = false;
  var _zaman = 0;
  var _sonVw = 1024;
  var _sonVh = 768;

  // Düzeltilmiş mod karışım değerleri (60fps yumuşak geçiş)
  var _durum = {
    yagmur: 0,
    buz: 0,
    dev: 0,
    kombo: 0,
    kalan: 1,
    ates: 0,
    dondurma: 0
  };

  // Kristal Kokteyl Bardağı durumu
  var _bardak = {
    sayac: 0,
    seviye: 0,
    doluluk: 0,
    gorselDoluluk: 0,
    kutlamaDoluluk: 0,
    kutlamaSure: 0,
    dalgaGuc: 0,
    dalgaFaz: 0,
    sicrama: 0,
    renkler: [],
    yeniRenkler: [],
    tamamlananRenkler: [],
    manuelGuncellendi: false,
    sonDisDoluluk: 0,
    sonDisSeviye: 0,
    kabarciklar: [],
    pariltilar: []
  };

  // Meyve sepeti ve rüzgar gülü durumu
  var _sepet = {
    sevinSure: 0,
    ziplama: 0,
    pinwheelAci: 0,
    pinwheelHiz: 1.5,
    pariltilar: []
  };

  // Gökkuşağı kayan yıldız şeritleri
  var _kayanYildizlar = [];

  // Çevre parçacıkları
  var _yapraklar = [];
  var _isiltilar = [];
  var _karTaneleri = [];
  var _yagmurParilti = [];

  // Offscreen önbellekler
  var _manzaraCache = {
    canvas: null,
    vw: 0,
    vh: 0,
    olcek: 1
  };
  var _spriteCache = {
    kar: null,
    yildiz: null,
    yapraklar: []
  };

  function _sinirla(deger, min, max) {
    return deger < min ? min : (deger > max ? max : deger);
  }

  function _yumusat(mevcut, hedef, hiz, dt) {
    var k = 1 - Math.exp(-hiz * dt);
    return mevcut + (hedef - mevcut) * k;
  }

  function _rastgele(min, max) {
    return min + Math.random() * (max - min);
  }

  function _hexCoze(renk) {
    if (typeof renk !== 'string') return null;
    var s = renk.trim();
    if (s.charAt(0) === '#') {
      if (s.length === 4) {
        return {
          r: parseInt(s.charAt(1) + s.charAt(1), 16),
          g: parseInt(s.charAt(2) + s.charAt(2), 16),
          b: parseInt(s.charAt(3) + s.charAt(3), 16)
        };
      }
      if (s.length === 7) {
        return {
          r: parseInt(s.slice(1, 3), 16),
          g: parseInt(s.slice(3, 5), 16),
          b: parseInt(s.slice(5, 7), 16)
        };
      }
    }
    var m = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i.exec(s);
    if (m) {
      return {
        r: Math.round(Number(m[1])),
        g: Math.round(Number(m[2])),
        b: Math.round(Number(m[3]))
      };
    }
    return null;
  }

  function _renkKaristir(renkA, renkB, oran) {
    var a = _hexCoze(renkA) || { r: 255, g: 240, b: 220 };
    var b = _hexCoze(renkB) || { r: 200, g: 230, b: 255 };
    var t = _sinirla(oran, 0, 1);
    var r = Math.round(a.r + (b.r - a.r) * t);
    var g = Math.round(a.g + (b.g - a.g) * t);
    var bl = Math.round(a.b + (b.b - a.b) * t);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }

  function _renkAlfa(renk, alfa) {
    var c = _hexCoze(renk);
    if (!c) return renk;
    return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + _sinirla(alfa, 0, 1).toFixed(3) + ')';
  }

  function _renkGecerli(renk, yedek) {
    if (typeof renk === 'string' && renk.trim().length > 0) {
      return renk.trim();
    }
    return yedek || '#FF6B8B';
  }

  function _yuvarlakDikdortgen(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function _canvasOlustur(w, h) {
    if (typeof document === 'undefined') return null;
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }

  function _spriteOlustur() {
    if (typeof document === 'undefined' || _spriteCache.kar) return;

    // Kar kristali sprite (36x36)
    var kar = _canvasOlustur(36, 36);
    if (kar) {
      var kctx = kar.getContext('2d');
      kctx.translate(18, 18);
      kctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
      kctx.lineCap = 'round';
      for (var i = 0; i < 6; i++) {
        kctx.save();
        kctx.rotate((Math.PI / 3) * i);
        kctx.lineWidth = 2.0;
        kctx.beginPath();
        kctx.moveTo(0, 0);
        kctx.lineTo(0, -13);
        kctx.stroke();

        kctx.lineWidth = 1.4;
        kctx.beginPath();
        kctx.moveTo(0, -6.5);
        kctx.lineTo(-3.8, -9.8);
        kctx.moveTo(0, -6.5);
        kctx.lineTo(3.8, -9.8);
        kctx.moveTo(0, -10);
        kctx.lineTo(-2.4, -12);
        kctx.moveTo(0, -10);
        kctx.lineTo(2.4, -12);
        kctx.stroke();
        kctx.restore();
      }
      kctx.fillStyle = '#FFFFFF';
      kctx.beginPath();
      kctx.arc(0, 0, 2.2, 0, Math.PI * 2);
      kctx.fill();
      _spriteCache.kar = kar;
    }

    // 4 köşeli parıltı yıldızı sprite (28x28)
    var yildiz = _canvasOlustur(28, 28);
    if (yildiz) {
      var yctx = yildiz.getContext('2d');
      yctx.translate(14, 14);
      var grad = yctx.createRadialGradient(0, 0, 0, 0, 0, 12);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.35, 'rgba(255, 244, 185, 0.78)');
      grad.addColorStop(1, 'rgba(255, 230, 140, 0)');
      yctx.fillStyle = grad;
      yctx.beginPath();
      yctx.arc(0, 0, 12, 0, Math.PI * 2);
      yctx.fill();

      yctx.fillStyle = '#FFFFFF';
      yctx.beginPath();
      for (var p = 0; p < 8; p++) {
        var r = p % 2 === 0 ? 11 : 2.3;
        var a = (p * Math.PI) / 4;
        if (p === 0) yctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else yctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      yctx.closePath();
      yctx.fill();
      _spriteCache.yildiz = yildiz;
    }

    // Çiçek yaprağı sprite'ları (3 pastel ton)
    var yaprakRenkler = [
      ['#FFF6F9', '#FFC9DC'],
      ['#FFE7F0', '#FFAFC9'],
      ['#FFF9EB', '#FFE0A3']
    ];
    _spriteCache.yapraklar = [];
    for (var j = 0; j < yaprakRenkler.length; j++) {
      var yc = _canvasOlustur(22, 18);
      if (yc) {
        var cctx = yc.getContext('2d');
        cctx.translate(11, 9);
        var pg = cctx.createLinearGradient(-8, -6, 8, 6);
        pg.addColorStop(0, yaprakRenkler[j][0]);
        pg.addColorStop(1, yaprakRenkler[j][1]);
        cctx.fillStyle = pg;
        cctx.beginPath();
        cctx.moveTo(-8, 0);
        cctx.bezierCurveTo(-5, -7, 4, -7, 8, 0);
        cctx.bezierCurveTo(4, 7, -5, 7, -8, 0);
        cctx.closePath();
        cctx.fill();
        _spriteCache.yapraklar.push(yc);
      }
    }
  }

  function _parcaciklariHazirla() {
    var i;
    _yapraklar.length = 0;
    for (i = 0; i < 24; i++) {
      _yapraklar.push({
        nx: Math.random(),
        ny: Math.random(),
        vx: _rastgele(0.012, 0.032),
        vy: _rastgele(0.018, 0.042),
        faz: _rastgele(0, Math.PI * 2),
        donme: _rastgele(0, Math.PI * 2),
        donmeHiz: _rastgele(-1.6, 1.6),
        olcek: _rastgele(0.55, 1.15),
        tip: i % 3
      });
    }

    _isiltilar.length = 0;
    for (i = 0; i < 22; i++) {
      _isiltilar.push({
        nx: Math.random(),
        ny: _rastgele(0.08, 0.84),
        vx: _rastgele(-0.008, 0.008),
        vy: _rastgele(-0.012, -0.003),
        faz: _rastgele(0, Math.PI * 2),
        hiz: _rastgele(1.5, 3.2),
        yaricap: _rastgele(2.2, 4.6)
      });
    }

    _karTaneleri.length = 0;
    for (i = 0; i < 38; i++) {
      _karTaneleri.push({
        nx: Math.random(),
        ny: Math.random(),
        vy: _rastgele(0.045, 0.115),
        faz: _rastgele(0, Math.PI * 2),
        donme: _rastgele(0, Math.PI * 2),
        donmeHiz: _rastgele(-1.2, 1.2),
        olcek: _rastgele(0.35, 0.95)
      });
    }

    _yagmurParilti.length = 0;
    var gokkusagi = ['#FF7A9E', '#FFA95C', '#FFE46B', '#7CE699', '#6EC8FF', '#BE8FFF'];
    for (i = 0; i < 20; i++) {
      _yagmurParilti.push({
        nx: Math.random(),
        ny: Math.random(),
        vy: _rastgele(0.08, 0.17),
        faz: _rastgele(0, Math.PI * 2),
        renk: gokkusagi[i % gokkusagi.length],
        boyut: _rastgele(2.5, 5.0)
      });
    }

    _bardak.kabarciklar.length = 0;
    for (i = 0; i < 9; i++) {
      _bardak.kabarciklar.push({
        rx: _rastgele(-0.68, 0.68),
        ry: Math.random(),
        hiz: _rastgele(0.28, 0.58),
        r: _rastgele(1.4, 3.2),
        faz: _rastgele(0, Math.PI * 2)
      });
    }
  }

  function _olcuAl(vw, vh) {
    var w = vw || 1024;
    var h = vh || 768;
    var minKenar = Math.min(w, h);
    var olcek = _sinirla(minKenar / 760, 0.72, 1.18);
    var tezgahUstY = h - Math.round(44 + 6 * olcek);
    // Büyük, okunur bardak: eski boyutun ~2.2 katı
    var bardakOlcek = olcek * 2.5;
    var bardakX = Math.max(38 * bardakOlcek + 8, w * 0.08);
    var bardakY = tezgahUstY - Math.round(44 * bardakOlcek);
    var sepetX = bardakX + Math.round(40 * bardakOlcek + (12 + 3 * 22) * olcek * 1.35 + 48 * olcek);
    var sepetY = tezgahUstY - Math.round(2 * olcek);
    return {
      vw: w,
      vh: h,
      olcek: olcek,
      bardakOlcek: bardakOlcek,
      tezgahUstY: tezgahUstY,
      bardakX: bardakX,
      bardakY: bardakY,
      sepetX: sepetX,
      sepetY: sepetY
    };
  }

  function _agacCiz(ctx, x, y, olcek, tohum) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(olcek, olcek);

    // Gövde
    var govdeGrad = ctx.createLinearGradient(-16, -20, 16, 120);
    govdeGrad.addColorStop(0, '#B07B56');
    govdeGrad.addColorStop(1, '#825234');
    ctx.fillStyle = govdeGrad;
    ctx.beginPath();
    ctx.moveTo(-14, 130);
    ctx.quadraticCurveTo(-11, 45, -18, -15);
    ctx.lineTo(18, -15);
    ctx.quadraticCurveTo(11, 45, 16, 130);
    ctx.closePath();
    ctx.fill();

    // Ana dallar
    ctx.strokeStyle = '#996745';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, 15);
    ctx.quadraticCurveTo(-28, -15, -42, -32);
    ctx.moveTo(4, 10);
    ctx.quadraticCurveTo(28, -18, 44, -34);
    ctx.stroke();

    // Arka yaprak bulutları
    var taclar = [
      { x: -46, y: -38, r: 44, c: '#2E9E3E' },
      { x: 46, y: -36, r: 42, c: '#2E9E3E' },
      { x: 0, y: -74, r: 52, c: '#3BB34A' },
      { x: -30, y: -58, r: 40, c: '#4CC556' },
      { x: 30, y: -56, r: 40, c: '#4CC556' },
      { x: 0, y: -42, r: 46, c: '#62D467' }
    ];
    for (var i = 0; i < taclar.length; i++) {
      var t = taclar[i];
      ctx.fillStyle = t.c;
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Güneşli üst yaprak parıltısı
    ctx.fillStyle = 'rgba(220, 250, 165, 0.36)';
    ctx.beginPath();
    ctx.arc(-12, -74, 34, 0, Math.PI * 2);
    ctx.arc(24, -64, 24, 0, Math.PI * 2);
    ctx.fill();

    // Zarif bahçe çiçekleri ve minik meyve vurguları (sakin pastel)
    var susler = [
      { x: -38, y: -48, c: '#FF2E4D', r: 9 },
      { x: 18, y: -82, c: '#FF9A1F', r: 9 },
      { x: 42, y: -40, c: '#FF2E4D', r: 9 },
      { x: -8, y: -34, c: '#FFD21F', r: 8 },
      { x: -24, y: -72, c: '#FF9A1F', r: 9 },
      { x: 26, y: -50, c: '#FF2E4D', r: 9 },
      { x: -52, y: -20, c: '#FFD21F', r: 8 },
      { x: 56, y: -18, c: '#FF9A1F', r: 8 }
    ];
    for (var k = 0; k < susler.length; k++) {
      var s = susler[(k + tohum) % susler.length];
      ctx.fillStyle = s.c;
      ctx.strokeStyle = 'rgba(90, 30, 10, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.beginPath();
      ctx.arc(s.x - s.r * 0.35, s.y - s.r * 0.35, s.r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3B7A1E';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y - s.r);
      ctx.lineTo(s.x + 2, s.y - s.r - 5);
      ctx.stroke();
    }

    ctx.restore();
  }

  function _manzaraOnbellegiKur(vw, vh) {
    if (typeof document === 'undefined') return;
    var dpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
    var olcek = _sinirla(dpr, 1, 2);
    if (vw * olcek > 3600) olcek = 3600 / vw;
    if (vh * olcek > 2400) olcek = 2400 / vh;

    var c = _manzaraCache.canvas || _canvasOlustur(vw * olcek, vh * olcek);
    if (!c) return;
    c.width = Math.max(1, Math.round(vw * olcek));
    c.height = Math.max(1, Math.round(vh * olcek));

    _manzaraCache.canvas = c;
    _manzaraCache.vw = vw;
    _manzaraCache.vh = vh;
    _manzaraCache.olcek = olcek;

    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.save();
    ctx.scale(olcek, olcek);

    var olcu = _olcuAl(vw, vh);
    var tezgahY = olcu.tezgahUstY;

    // 0) Tombul beyaz bulutlar (üst kenarda, kalın yumuşak kontur)
    var bulutlar = [
      { x: 0.12, y: 0.13, r: 1.0 },
      { x: 0.44, y: 0.07, r: 0.8 },
      { x: 0.70, y: 0.17, r: 0.9 },
      { x: 0.93, y: 0.09, r: 0.75 }
    ];
    var _dikeyM = vh > vw * 1.15;
    var _ky = _dikeyM ? 0.11 : 0;
    if (_dikeyM) {
      bulutlar.push({ x: 0.24, y: 0.30, r: 1.1 }, { x: 0.78, y: 0.38, r: 0.95 }, { x: 0.50, y: 0.50, r: 0.8 });
    }
    var bulutBaz = Math.min(vw, vh) * 0.05;
    for (var bi = 0; bi < bulutlar.length; bi++) {
      var bu = bulutlar[bi];
      var br = bulutBaz * bu.r;
      var bxx = vw * bu.x;
      var byy = Math.max(vh * bu.y, 118 + br * 0.4);
      var parcalar = [[-1.5, 0.25, 0.85], [-0.6, -0.35, 1.15], [0.55, -0.25, 1.0], [1.45, 0.25, 0.8], [0, 0.35, 1.0]];
      ctx.fillStyle = 'rgba(70, 130, 200, 0.35)';
      for (var bp2 = 0; bp2 < parcalar.length; bp2++) {
        ctx.beginPath();
        ctx.arc(bxx + parcalar[bp2][0] * br, byy + parcalar[bp2][1] * br + 4, parcalar[bp2][2] * br + 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FFFFFF';
      for (var bp3 = 0; bp3 < parcalar.length; bp3++) {
        ctx.beginPath();
        ctx.arc(bxx + parcalar[bp3][0] * br, byy + parcalar[bp3][1] * br, parcalar[bp3][2] * br, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(190, 225, 255, 0.8)';
      ctx.beginPath();
      ctx.ellipse(bxx, byy + 0.75 * br, 1.9 * br, 0.32 * br, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 0b) En uzakta mor-mavi renkli tepeler
    ctx.fillStyle = '#8FA8FF';
    ctx.beginPath();
    ctx.moveTo(0, vh);
    ctx.lineTo(0, vh * (0.68 - _ky));
    ctx.quadraticCurveTo(vw * 0.12, vh * (0.58 - _ky), vw * 0.26, vh * (0.66 - _ky));
    ctx.quadraticCurveTo(vw * 0.40, vh * (0.60 - _ky), vw * 0.52, vh * (0.67 - _ky));
    ctx.quadraticCurveTo(vw * 0.70, vh * (0.57 - _ky), vw * 0.84, vh * (0.65 - _ky));
    ctx.quadraticCurveTo(vw * 0.93, vh * (0.60 - _ky), vw, vh * (0.64 - _ky));
    ctx.lineTo(vw, vh);
    ctx.closePath();
    ctx.fill();

    // 1) Uzak tepeler (orta oyun alanını açık bırakacak biçimde alçak)
    var uzakTepeGrad = ctx.createLinearGradient(0, vh * (0.64 - _ky), 0, vh * (0.9 - _ky));
    uzakTepeGrad.addColorStop(0, '#7FD4A0');
    uzakTepeGrad.addColorStop(1, '#4FB97A');
    ctx.fillStyle = uzakTepeGrad;
    ctx.beginPath();
    ctx.moveTo(0, vh);
    ctx.lineTo(0, vh * (0.72 - _ky));
    ctx.bezierCurveTo(vw * 0.22, vh * (0.65 - _ky), vw * 0.42, vh * (0.76 - _ky), vw * 0.64, vh * (0.71 - _ky));
    ctx.bezierCurveTo(vw * 0.80, vh * (0.67 - _ky), vw * 0.92, vh * (0.69 - _ky), vw, vh * (0.72 - _ky));
    ctx.lineTo(vw, vh);
    ctx.closePath();
    ctx.fill();

    // 2) Orta fıstık yeşili tepe
    var ortaTepeGrad = ctx.createLinearGradient(0, vh * (0.72 - _ky), 0, vh * (0.95 - _ky));
    ortaTepeGrad.addColorStop(0, '#8EDB4E');
    ortaTepeGrad.addColorStop(1, '#5DBB2E');
    ctx.fillStyle = ortaTepeGrad;
    ctx.beginPath();
    ctx.moveTo(0, vh);
    ctx.lineTo(0, vh * (0.79 - _ky));
    ctx.bezierCurveTo(vw * 0.18, vh * (0.74 - _ky), vw * 0.36, vh * (0.82 - _ky), vw * 0.55, vh * (0.79 - _ky));
    ctx.bezierCurveTo(vw * 0.75, vh * (0.76 - _ky), vw * 0.90, vh * (0.73 - _ky), vw, vh * (0.78 - _ky));
    ctx.lineTo(vw, vh);
    ctx.closePath();
    ctx.fill();

    // 3) Kenarlarda sıcak meyve bahçesi ağaçları (merkez meyve alanı sakin & ferah)
    var agacOlcek = _sinirla(Math.min(vw, vh) / 860, 0.62, 1.15) * (_dikeyM ? 1.45 : 1);
    // Köşelerdeki bardak ve Feza ağaçlarla çakışmasın: ağaçlar onların iç yanında
    var _ao = _olcuAl(vw, vh);
    var _bardakSag = _ao.bardakX + 40 * _ao.bardakOlcek;
    var _fezaBoy = _fezaBoyAl(vw, vh);
    var _fezaSol = vw - _fezaBoy * 0.68 - 10;
    var _solAgacX = Math.max(vw * 0.16, _bardakSag + 62 * agacOlcek * 0.9);
    var _sagAgacX = Math.min(vw * 0.84, _fezaSol - 62 * agacOlcek * 0.9);
    if (_sagAgacX - _solAgacX > vw * 0.3) {
      _agacCiz(ctx, _solAgacX, tezgahY - 84 * agacOlcek, agacOlcek * 0.86, 2);
      _agacCiz(ctx, _sagAgacX, tezgahY - 84 * agacOlcek, agacOlcek * 0.86, 3);
    }

    // 4) Yakın çimen şeridi
    var cimenGrad = ctx.createLinearGradient(0, tezgahY - 38, 0, tezgahY + 4);
    cimenGrad.addColorStop(0, '#6FD03C');
    cimenGrad.addColorStop(1, '#3FA021');
    ctx.fillStyle = cimenGrad;
    ctx.beginPath();
    ctx.moveTo(0, vh);
    ctx.lineTo(0, tezgahY - 22);
    ctx.quadraticCurveTo(vw * 0.25, tezgahY - 34, vw * 0.52, tezgahY - 22);
    ctx.quadraticCurveTo(vw * 0.78, tezgahY - 12, vw, tezgahY - 26);
    ctx.lineTo(vw, vh);
    ctx.closePath();
    ctx.fill();

    // 5) Kenarlarda minik ahşap bahçe çitleri
    var citDirekSayi = vw > 700 ? 4 : 2;
    ctx.fillStyle = '#DCA976';
    for (var s = 0; s < 2; s++) {
      var bazX = s === 0 ? vw * 0.16 : vw - vw * 0.16 - (citDirekSayi - 1) * 26;
      ctx.fillRect(bazX - 6, tezgahY - 28, (citDirekSayi - 1) * 26 + 12, 6);
      for (var d = 0; d < citDirekSayi; d++) {
        var dx = bazX + d * 26;
        _yuvarlakDikdortgen(ctx, dx - 5, tezgahY - 40, 10, 42, 4);
        ctx.fillStyle = '#E8BA88';
        ctx.fill();
      }
      ctx.fillStyle = '#DCA976';
    }

    // Çim üzerinde birkaç sevimli papatya noktası
    for (var p = 0; p < 12; p++) {
      var px = vw * (0.08 + (p * 0.077) % 0.85);
      var py = tezgahY - 14 + Math.sin(p * 2.1) * 7;
      ctx.fillStyle = '#FFFDF4';
      ctx.beginPath();
      ctx.arc(px, py, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFD859';
      ctx.beginPath();
      ctx.arc(px, py, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6) Alt kenar boyunca cilalı sıcak ahşap meyve barı tezgahı
    var ustY = tezgahY - 6;
    var ustYuk = 16;
    var ustGrad = ctx.createLinearGradient(0, ustY, 0, ustY + ustYuk);
    ustGrad.addColorStop(0, '#EAB272');
    ustGrad.addColorStop(0.55, '#D79450');
    ustGrad.addColorStop(1, '#BF7939');
    ctx.fillStyle = ustGrad;
    ctx.fillRect(0, ustY, vw, ustYuk);

    // Tezgah üst parlak cila çizgisi
    ctx.fillStyle = 'rgba(255, 244, 218, 0.55)';
    ctx.fillRect(0, ustY, vw, 3);

    // Tezgah ön yüzü
    var onY = ustY + ustYuk;
    var onYuk = vh - onY;
    var onGrad = ctx.createLinearGradient(0, onY, 0, vh);
    onGrad.addColorStop(0, '#B86E34');
    onGrad.addColorStop(0.45, '#9E5826');
    onGrad.addColorStop(1, '#7D4119');
    ctx.fillStyle = onGrad;
    ctx.fillRect(0, onY, vw, onYuk);

    // Tezgah üst kenar gölgesi
    ctx.fillStyle = 'rgba(65, 28, 6, 0.25)';
    ctx.fillRect(0, onY, vw, 4);

    // Zarif ahşap doku çizgileri ve tahta birleşim yerleri
    ctx.strokeStyle = 'rgba(110, 52, 16, 0.24)';
    ctx.lineWidth = 1.4;
    for (var g = 0; g < 4; g++) {
      var gy = onY + 7 + g * (onYuk * 0.23);
      if (gy < vh - 2) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(vw * 0.3, gy - 2, vw * 0.65, gy + 2, vw, gy - 1);
        ctx.stroke();
      }
    }

    var bolmeSayi = Math.max(4, Math.floor(vw / 220));
    ctx.strokeStyle = 'rgba(92, 42, 12, 0.28)';
    ctx.lineWidth = 1.5;
    for (var b = 1; b < bolmeSayi; b++) {
      var bx = (vw / bolmeSayi) * b;
      ctx.beginPath();
      ctx.moveTo(bx + 12, ustY);
      ctx.lineTo(bx, onY);
      ctx.lineTo(bx, vh);
      ctx.stroke();
    }

    ctx.restore();
  }

  function _flamalarCiz(ctx, vw, vh, zaman) {
    var flamaSayi = Math.max(10, Math.min(20, Math.floor(vw / 72)));
    var renkler = ['#FF9BB5', '#FFE07D', '#92E6AD', '#8CD5FF', '#CCAFFF'];
    var genislik = vw / flamaSayi;
    var sarkma = Math.min(18, vh * 0.025);

    ctx.save();
    // İnce krem ip
    ctx.strokeStyle = 'rgba(255, 246, 224, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(vw * 0.5, 4 + sarkma * 1.15, vw, 4);
    ctx.stroke();

    // Pastel üçgen flamalar
    for (var i = 0; i < flamaSayi; i++) {
      var x0 = i * genislik + 4;
      var x1 = (i + 1) * genislik - 4;
      var mx = (x0 + x1) * 0.5;
      var t0 = x0 / vw;
      var t1 = x1 / vw;
      var tm = mx / vw;
      var ipY0 = 4 + 4 * sarkma * 1.15 * t0 * (1 - t0);
      var ipY1 = 4 + 4 * sarkma * 1.15 * t1 * (1 - t1);
      var ipYm = 4 + 4 * sarkma * 1.15 * tm * (1 - tm);
      var sallanti = Math.sin(zaman * 2.1 + i * 0.75) * 2.2;
      var boy = Math.min(20, Math.max(13, vh * 0.024));

      ctx.fillStyle = renkler[i % renkler.length];
      ctx.globalAlpha = 0.84;
      ctx.beginPath();
      ctx.moveTo(x0, ipY0);
      ctx.lineTo(x1, ipY1);
      ctx.quadraticCurveTo(mx + sallanti * 0.5, ipYm + boy * 0.7, mx + sallanti, ipYm + boy);
      ctx.closePath();
      ctx.fill();

      // Üst kenar yumuşak parlaklık
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.moveTo(x0 + 2, ipY0 + 1);
      ctx.lineTo(mx, ipYm + 1);
      ctx.lineTo(mx + sallanti * 0.3, ipYm + boy * 0.45);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function _auroraCiz(ctx, vw, vh, zaman, oran) {
    if (oran <= 0.01) return;
    ctx.save();
    var seritRenkler = [
      'rgba(255, 118, 166, ',
      'rgba(255, 184, 92, ',
      'rgba(255, 238, 118, ',
      'rgba(126, 238, 166, ',
      'rgba(110, 210, 255, ',
      'rgba(196, 146, 255, '
    ];

    // Ufuk üzerinde yumuşak gökkuşağı yayı
    var yayX = vw * 0.5;
    var yayY = vh * 0.82;
    var bazR = Math.max(vw * 0.42, vh * 0.56);
    var seritKalinlik = Math.max(10, Math.min(vw, vh) * 0.022);
    for (var r = 0; r < seritRenkler.length; r++) {
      ctx.strokeStyle = seritRenkler[r] + (0.19 * oran).toFixed(3) + ')';
      ctx.lineWidth = seritKalinlik;
      ctx.beginPath();
      ctx.arc(yayX, yayY, bazR - r * seritKalinlik * 0.82, Math.PI * 1.06, Math.PI * 1.94);
      ctx.stroke();
    }

    // Üst gökyüzünde dalgalanan aurora perdeleri
    for (var i = 0; i < 4; i++) {
      var bazY = vh * (0.11 + i * 0.065);
      var grad = ctx.createLinearGradient(0, bazY - 45, 0, bazY + 55);
      var c = seritRenkler[(i * 2) % seritRenkler.length];
      grad.addColorStop(0, c + '0)');
      grad.addColorStop(0.5, c + (0.24 * oran).toFixed(3) + ')');
      grad.addColorStop(1, c + '0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, bazY + 55);
      for (var x = 0; x <= vw; x += Math.max(40, vw / 16)) {
        var dalga = Math.sin(x * 0.0045 + zaman * 1.3 + i * 1.4) * 26 +
                    Math.cos(x * 0.009 - zaman * 0.9 + i) * 14;
        ctx.lineTo(x, bazY - 22 + dalga);
      }
      ctx.lineTo(vw, bazY + 55);
      ctx.closePath();
      ctx.fill();
    }

    // Gökkuşağı yağmuru ışıltı damlaları
    for (var d = 0; d < _yagmurParilti.length; d++) {
      var yd = _yagmurParilti[d];
      var px = yd.nx * vw + Math.sin(zaman * 2.2 + yd.faz) * 8;
      var py = yd.ny * vh * 0.92;
      var alfa = oran * (0.45 + 0.45 * Math.sin(zaman * 4 + yd.faz));
      ctx.fillStyle = _renkAlfa(yd.renk, alfa);
      ctx.beginPath();
      ctx.arc(px, py, yd.boyut, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function _devSpotIsiklariCiz(ctx, vw, vh, zaman, oran) {
    if (oran <= 0.01) return;
    ctx.save();
    // Hafif sahne sıcaklığı
    ctx.fillStyle = 'rgba(72, 34, 88, ' + (0.16 * oran).toFixed(3) + ')';
    ctx.fillRect(0, 0, vw, vh);

    var spotlar = [
      { ox: vw * 0.14, oy: -20, hedefX: vw * (0.5 + Math.sin(zaman * 1.1) * 0.16), gen: vw * 0.24 },
      { ox: vw * 0.86, oy: -20, hedefX: vw * (0.5 - Math.cos(zaman * 0.95) * 0.16), gen: vw * 0.24 },
      { ox: vw * 0.50, oy: -25, hedefX: vw * (0.5 + Math.sin(zaman * 0.7 + 1.1) * 0.08), gen: vw * 0.30 }
    ];

    for (var i = 0; i < spotlar.length; i++) {
      var sp = spotlar[i];
      var g = ctx.createLinearGradient(sp.ox, sp.oy, sp.hedefX, vh * 0.86);
      g.addColorStop(0, 'rgba(255, 240, 150, ' + (0.30 * oran).toFixed(3) + ')');
      g.addColorStop(0.55, 'rgba(255, 214, 90, ' + (0.13 * oran).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255, 195, 65, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(sp.ox - 16, sp.oy);
      ctx.lineTo(sp.ox + 16, sp.oy);
      ctx.lineTo(sp.hedefX + sp.gen, vh * 0.90);
      ctx.lineTo(sp.hedefX - sp.gen, vh * 0.90);
      ctx.closePath();
      ctx.fill();
    }

    // Merkezde sıcak altın hale
    var merkezG = ctx.createRadialGradient(vw * 0.5, vh * 0.45, 10, vw * 0.5, vh * 0.45, Math.min(vw, vh) * 0.42);
    merkezG.addColorStop(0, 'rgba(255, 232, 130, ' + (0.16 * oran).toFixed(3) + ')');
    merkezG.addColorStop(1, 'rgba(255, 210, 90, 0)');
    ctx.fillStyle = merkezG;
    ctx.fillRect(0, 0, vw, vh);
    ctx.restore();
  }

  function _buzCercevesiCiz(ctx, vw, vh, zaman, oran) {
    if (oran <= 0.01) return;
    ctx.save();

    // Kenar soğuk buz parıltısı (merkez meyvelere dokunmaz)
    var koseBoy = Math.min(vw, vh) * 0.32;
    var koseler = [
      { x: 0, y: 0, sx: 1, sy: 1 },
      { x: vw, y: 0, sx: -1, sy: 1 },
      { x: 0, y: vh, sx: 1, sy: -1 },
      { x: vw, y: vh, sx: -1, sy: -1 }
    ];

    for (var k = 0; k < koseler.length; k++) {
      var ks = koseler[k];
      ctx.save();
      ctx.translate(ks.x, ks.y);
      ctx.scale(ks.sx, ks.sy);

      var buzGrad = ctx.createRadialGradient(0, 0, 6, 0, 0, koseBoy);
      buzGrad.addColorStop(0, 'rgba(235, 252, 255, ' + (0.64 * oran).toFixed(3) + ')');
      buzGrad.addColorStop(0.45, 'rgba(170, 230, 255, ' + (0.34 * oran).toFixed(3) + ')');
      buzGrad.addColorStop(1, 'rgba(150, 222, 255, 0)');
      ctx.fillStyle = buzGrad;
      ctx.fillRect(0, 0, koseBoy, koseBoy);

      // Kristal buz üçgen yüzeyleri
      ctx.fillStyle = 'rgba(255, 255, 255, ' + (0.28 * oran).toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(koseBoy * 0.56, 0);
      ctx.lineTo(koseBoy * 0.24, koseBoy * 0.22);
      ctx.lineTo(0, koseBoy * 0.52);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(185, 238, 255, ' + (0.30 * oran).toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(koseBoy * 0.36, koseBoy * 0.09);
      ctx.lineTo(koseBoy * 0.08, koseBoy * 0.38);
      ctx.closePath();
      ctx.fill();

      if (_spriteCache.kar) {
        ctx.globalAlpha = 0.55 * oran;
        ctx.drawImage(_spriteCache.kar, koseBoy * 0.11, koseBoy * 0.11, 24, 24);
      }
      ctx.restore();
    }

    // Süzülen kristal kar taneleri
    if (_spriteCache.kar) {
      for (var i = 0; i < _karTaneleri.length; i++) {
        var kt = _karTaneleri[i];
        var kx = kt.nx * vw + Math.sin(zaman * 1.4 + kt.faz) * 14;
        var ky = kt.ny * vh;
        var boyut = 28 * kt.olcek;
        ctx.save();
        ctx.translate(kx, ky);
        ctx.rotate(kt.donme);
        ctx.globalAlpha = oran * (0.45 + 0.35 * kt.olcek);
        ctx.drawImage(_spriteCache.kar, -boyut * 0.5, -boyut * 0.5, boyut, boyut);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  function _yaprakVeIsiltiCiz(ctx, vw, vh, zaman) {
    ctx.save();

    // Uçuşan bahçe çiçek yaprakları
    var buzKisma = 1 - _durum.buz * 0.6;
    for (var i = 0; i < _yapraklar.length; i++) {
      var y = _yapraklar[i];
      var px = y.nx * vw + Math.sin(zaman * 1.5 + y.faz) * 14;
      var py = y.ny * vh;
      var kirpis = 0.45 + 0.55 * Math.abs(Math.cos(zaman * 2.4 + y.faz));
      var sprite = _spriteCache.yapraklar[y.tip];
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(y.donme);
      ctx.scale(y.olcek, y.olcek * kirpis);
      ctx.globalAlpha = 0.72 * buzKisma;
      if (sprite) {
        ctx.drawImage(sprite, -11, -9);
      } else {
        ctx.fillStyle = '#FFD5E5';
        ctx.beginPath();
        ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Yumuşak ateşböceği / güneş ışığı zerrecikleri
    var coskuArtis = 1 + _durum.kombo * 0.45 + _durum.dev * 0.4;
    for (var j = 0; j < _isiltilar.length; j++) {
      var m = _isiltilar[j];
      var mx = m.nx * vw + Math.sin(zaman * 1.1 + m.faz) * 10;
      var my = m.ny * vh + Math.cos(zaman * 0.9 + m.faz) * 6;
      var parilti = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(zaman * m.hiz + m.faz));
      var alfa = _sinirla(parilti * 0.68 * coskuArtis, 0, 0.92);
      var r = m.yaricap * (0.9 + 0.25 * parilti);

      ctx.fillStyle = _durum.buz > 0.5
        ? 'rgba(220, 248, 255, ' + alfa.toFixed(3) + ')'
        : 'rgba(255, 244, 178, ' + alfa.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(mx, my, r * 1.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, ' + _sinirla(alfa * 1.15, 0, 1).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(mx, my, r * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function _kokteylBardagiPath(ctx, ustY, altY, ustR, altR) {
    ctx.beginPath();
    ctx.moveTo(-ustR, ustY);
    ctx.bezierCurveTo(-ustR * 0.98, ustY + (altY - ustY) * 0.52, -altR * 1.12, altY - (altY - ustY) * 0.14, -altR, altY);
    ctx.quadraticCurveTo(0, altY + 7, altR, altY);
    ctx.bezierCurveTo(altR * 1.12, altY - (altY - ustY) * 0.14, ustR * 0.98, ustY + (altY - ustY) * 0.52, ustR, ustY);
    ctx.closePath();
  }

  function _miniBardakCiz(ctx, x, y, olcek, renkPalet) {
    var w = 13 * olcek;
    var h = 18 * olcek;
    var ustR = w * 0.5;
    var altR = w * 0.34;
    var r0 = _renkGecerli(renkPalet && renkPalet[0], '#FF6F91');
    var r1 = _renkGecerli(renkPalet && renkPalet[1], '#FFB86B');
    var r2 = _renkGecerli(renkPalet && renkPalet[2], '#84E38E');

    ctx.save();
    ctx.translate(x, y);

    // Gölge
    ctx.fillStyle = 'rgba(70, 32, 8, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 2 * olcek, altR + 2 * olcek, 2.2 * olcek, 0, 0, Math.PI * 2);
    ctx.fill();

    // Minik çizgili pipet
    ctx.strokeStyle = '#FF7FA8';
    ctx.lineWidth = 2 * olcek;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ustR * 0.35, -h * 0.45);
    ctx.lineTo(ustR * 0.65, -h - 4 * olcek);
    ctx.lineTo(ustR * 1.15, -h - 5.5 * olcek);
    ctx.stroke();

    // Cam içindeki meyve suyu katmanları
    ctx.save();
    _kokteylBardagiPath(ctx, -h + 2 * olcek, -1 * olcek, ustR - 1.5 * olcek, altR - 1.2 * olcek);
    ctx.clip();
    var dolguGrad = ctx.createLinearGradient(0, -h, 0, 0);
    dolguGrad.addColorStop(0, r2);
    dolguGrad.addColorStop(0.5, r1);
    dolguGrad.addColorStop(1, r0);
    ctx.fillStyle = dolguGrad;
    ctx.fillRect(-ustR, -h, ustR * 2, h);
    ctx.restore();

    // Cam çerçeve & parlaklık
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.4 * olcek;
    _kokteylBardagiPath(ctx, -h, 0, ustR, altR);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-ustR * 0.48, -h * 0.52, 1.3 * olcek, h * 0.32, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function _pipetVeSemsiyeCiz(ctx, ustY, ustR, olcek, kutlamaOran) {
    // kutlamaOran: 1 -> yeni başlamış, 0 -> bitiyor
    var gecen = 1 - kutlamaOran;
    var giris = _sinirla(gecen / 0.24, 0, 1);
    var cikis = _sinirla(kutlamaOran / 0.18, 0, 1);
    var acilim = giris * cikis;
    if (acilim <= 0.01) return;

    var sicrama = acilim < 1 ? Math.sin(acilim * Math.PI * 0.5) * (1 + 0.14 * Math.sin(gecen * 16) * cikis) : 1;

    ctx.save();
    ctx.globalAlpha = _sinirla(acilim * 1.2, 0, 1);

    // 1) Çizgili bükümlü pipet (sağ taraf)
    ctx.save();
    ctx.translate(ustR * 0.42, ustY + 6 * olcek);
    ctx.scale(1, sicrama);
    ctx.rotate(0.18);
    var pipetKal = 5.2 * olcek;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = pipetKal;
    ctx.beginPath();
    ctx.moveTo(0, 14 * olcek);
    ctx.lineTo(0, -34 * olcek);
    ctx.lineTo(18 * olcek, -42 * olcek);
    ctx.stroke();

    ctx.strokeStyle = '#FF6F9C';
    ctx.lineWidth = pipetKal;
    ctx.setLineDash([4.5 * olcek, 4.5 * olcek]);
    ctx.beginPath();
    ctx.moveTo(0, 14 * olcek);
    ctx.lineTo(0, -34 * olcek);
    ctx.lineTo(18 * olcek, -42 * olcek);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 2) Minik pastel kokteyl şemsiyesi (sol taraf)
    ctx.save();
    ctx.translate(-ustR * 0.36, ustY + 5 * olcek);
    ctx.scale(sicrama, sicrama);
    ctx.rotate(-0.28 + Math.sin(_zaman * 6) * 0.06);

    // Ahşap kürdan sapı
    ctx.strokeStyle = '#E5B47A';
    ctx.lineWidth = 2.4 * olcek;
    ctx.beginPath();
    ctx.moveTo(0, 14 * olcek);
    ctx.lineTo(0, -36 * olcek);
    ctx.stroke();

    // Şemsiye kubbesi (pastel dilimler)
    var semsR = 20 * olcek;
    var semsY = -36 * olcek;
    var dilimRenk = ['#FF9BB5', '#FFF7D6', '#8DE6BA', '#90D7FF', '#FFBE7B'];
    for (var i = 0; i < 5; i++) {
      var xL = -semsR + (i * 2 * semsR) / 5;
      var xR = -semsR + ((i + 1) * 2 * semsR) / 5;
      ctx.fillStyle = dilimRenk[i];
      ctx.beginPath();
      ctx.moveTo(0, semsY - 9 * olcek);
      ctx.quadraticCurveTo(xL * 0.5, semsY - 4 * olcek, xL, semsY + 3 * olcek);
      ctx.quadraticCurveTo((xL + xR) * 0.5, semsY + 6 * olcek, xR, semsY + 3 * olcek);
      ctx.quadraticCurveTo(xR * 0.5, semsY - 4 * olcek, 0, semsY - 9 * olcek);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#FFE270';
    ctx.beginPath();
    ctx.arc(0, semsY - 10 * olcek, 2.5 * olcek, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  function olu_k(o) { return o.olcek || 1; }

  function _kokteylBardagiCiz(ctx, olcu, zaman) {
    var olcek = olcu.bardakOlcek || olcu.olcek;
    var cx = olcu.bardakX;
    var cy = olcu.bardakY;

    var ustR = 26 * olcek;
    var altR = 17 * olcek;
    var ustY = -42 * olcek;
    var altY = 38 * olcek;
    var camTabanAltY = 44 * olcek;

    // Tamamlanan minik bardakları ana bardağın yanına diz
    var maxGoster = Math.min(_bardak.seviye, 8);
    if (maxGoster > 4) {
      // İkinci sıra küçük bir tahta rafın üstünde dursun (havada değil)
      var rmo = olcu.olcek * 1.35;
      var rafX0 = cx + 40 * olcek + 2 * rmo;
      var rafW = (3 * 22 + 20) * rmo;
      var rafY = olcu.tezgahUstY - 27 * rmo;
      ctx.save();
      ctx.fillStyle = '#C98A4B';
      ctx.strokeStyle = '#5A3212';
      ctx.lineWidth = 2;
      ctx.beginPath();
      _yuvarlakDikdortgen(ctx, rafX0, rafY, rafW, 4 * rmo, 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(rafX0 + 5 * rmo, rafY + 4 * rmo);
      ctx.lineTo(rafX0 + 5 * rmo, olcu.tezgahUstY);
      ctx.moveTo(rafX0 + rafW - 5 * rmo, rafY + 4 * rmo);
      ctx.lineTo(rafX0 + rafW - 5 * rmo, olcu.tezgahUstY);
      ctx.lineWidth = 3 * rmo;
      ctx.stroke();
      ctx.restore();
    }
    for (var m = 0; m < maxGoster; m++) {
      var col = m % 4;
      var row = Math.floor(m / 4);
      var mo = olcu.olcek * 1.35;
      var mx = cx + 40 * olcek + (12 + col * 22) * mo;
      var my = olcu.tezgahUstY - (2 + row * 26) * mo;
      var palet = _bardak.tamamlananRenkler[m] || ['#FF6B8B', '#FFA94D', '#8CE99A'];
      _miniBardakCiz(ctx, mx, my, mo, palet);
    }

    // Ana bardağın sıcrama & kutlama animasyonu
    var kutlamaOran = _bardak.kutlamaSure > 0 ? _bardak.kutlamaSure / KUTLAMA_SURESI : 0;
    var popOlcek = 1 + _bardak.sicrama * 0.10 * Math.sin(_bardak.sicrama * Math.PI);
    if (kutlamaOran > 0) {
      popOlcek += 0.11 * Math.sin((1 - kutlamaOran) * Math.PI * 2.5) * kutlamaOran;
    }

    ctx.save();
    ctx.translate(cx, cy);

    // Tezgâh üstünde küçük yuvarlak peçete/altlık (dantel kenarlı)
    var altlikRx = altR + 13 * olcek, altlikRy = 6.5 * olcek, altlikY = camTabanAltY + 1 * olcek;
    ctx.fillStyle = '#FF8FB1';
    ctx.strokeStyle = '#8A2E4E';
    ctx.lineWidth = Math.max(2, 1.1 * olcek);
    ctx.beginPath();
    ctx.ellipse(0, altlikY, altlikRx, altlikRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFF4E6';
    ctx.beginPath();
    ctx.ellipse(0, altlikY - 0.6 * olcek, altlikRx * 0.8, altlikRy * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    for (var dn = 0; dn < 14; dn++) {
      var da = dn / 14 * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(da) * altlikRx * 0.9, altlikY + Math.sin(da) * altlikRy * 0.86, 1.1 * olcek, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tezgah üstü temas gölgesi
    ctx.fillStyle = 'rgba(65, 28, 8, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, camTabanAltY + 1 * olcek, (altR + 5 * olcek) * popOlcek, 4.5 * olcek, 0, 0, Math.PI * 2);
    ctx.fill();

    // Kutlama halosu
    if (kutlamaOran > 0) {
      var haloR = 42 * olcek * (1 + (1 - kutlamaOran) * 0.15);
      var hGrad = ctx.createRadialGradient(0, -6 * olcek, 6, 0, -6 * olcek, haloR);
      hGrad.addColorStop(0, 'rgba(255, 245, 165, ' + (0.62 * kutlamaOran).toFixed(3) + ')');
      hGrad.addColorStop(0.6, 'rgba(255, 180, 225, ' + (0.28 * kutlamaOran).toFixed(3) + ')');
      hGrad.addColorStop(1, 'rgba(255, 240, 160, 0)');
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.arc(0, -6 * olcek, haloR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.scale(popOlcek, popOlcek);

    // 1) Arka cam ağzı & saydam gövde
    var camGrad = ctx.createLinearGradient(-ustR, 0, ustR, 0);
    camGrad.addColorStop(0, 'rgba(190, 232, 255, 0.78)');
    camGrad.addColorStop(0.5, 'rgba(225, 245, 255, 0.62)');
    camGrad.addColorStop(1, 'rgba(160, 215, 250, 0.8)');
    ctx.fillStyle = camGrad;
    _kokteylBardagiPath(ctx, ustY, altY, ustR, altR);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.lineWidth = 1.6 * olcek;
    ctx.beginPath();
    ctx.ellipse(0, ustY, ustR, 5.2 * olcek, 0, Math.PI, Math.PI * 2);
    ctx.stroke();

    // 2) Sıvı doluluk hesaplama (kutlama ilk saniyesinde dolu kalır)
    var gorselDol = _bardak.gorselDoluluk;
    if (kutlamaOran > 0.35) {
      gorselDol = Math.max(gorselDol, _bardak.kutlamaDoluluk);
    }
    gorselDol = _sinirla(gorselDol, 0, 1);

    // 3) Meyve suyu katmanları (cam içine kırpılmış)
    if (gorselDol > 0.005) {
      var icUstY = ustY + 4 * olcek;
      var icAltY = altY - 2 * olcek;
      var icYukseklik = icAltY - icUstY;
      var siviYuzeyY = icAltY - icYukseklik * gorselDol;

      ctx.save();
      _kokteylBardagiPath(ctx, ustY + 2 * olcek, icAltY + 1 * olcek, ustR - 2.4 * olcek, altR - 2.2 * olcek);
      ctx.clip();

      var renkListesi = _bardak.renkler.length > 0 ? _bardak.renkler : ['#FF6B8B'];
      var katSayi = renkListesi.length;
      var tabanY = icAltY + 4 * olcek;
      var siviYuk = Math.max(2, tabanY - siviYuzeyY);
      var katYuk = siviYuk / katSayi;

      // Dalga yoluyla renkli katmanları çiz
      for (var k = 0; k < katSayi; k++) {
        var cAlt = tabanY - k * katYuk;
        var cUst = tabanY - (k + 1) * katYuk;
        var cRenk = _renkGecerli(renkListesi[k], '#FF6B8B');
        var karisikGrad = ctx.createLinearGradient(0, cUst, 0, cAlt);
        karisikGrad.addColorStop(0, _renkKaristir(cRenk, '#FFFFFF', 0.06));
        karisikGrad.addColorStop(1, cRenk);
        ctx.fillStyle = karisikGrad;

        ctx.beginPath();
        ctx.moveTo(-ustR - 4, cAlt + 2);
        ctx.lineTo(ustR + 4, cAlt + 2);
        if (k === katSayi - 1) {
          // Üst sıvı yüzeyi çalkalanma dalgası
          for (var wx = ustR + 2; wx >= -ustR - 2; wx -= 4) {
            var wy = siviYuzeyY + Math.sin(wx * 0.14 + _bardak.dalgaFaz) * (1.2 + _bardak.dalgaGuc * 4.2) * olcek;
            ctx.lineTo(wx, wy);
          }
        } else {
          ctx.lineTo(ustR + 4, cUst - 1.5);
          ctx.lineTo(-ustR - 4, cUst - 1.5);
        }
        ctx.closePath();
        ctx.fill();
      }

      // Sıvı içi yükselen köpük baloncukları
      for (var b = 0; b < _bardak.kabarciklar.length; b++) {
        var kb = _bardak.kabarciklar[b];
        var by = icAltY - kb.ry * (icAltY - siviYuzeyY - 2 * olcek);
        if (by > siviYuzeyY + 2 * olcek && by < icAltY) {
          var bx = kb.rx * (altR - 4 * olcek) + Math.sin(zaman * 4 + kb.faz) * 2 * olcek;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
          ctx.beginPath();
          ctx.arc(bx, by, kb.r * olcek * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Üst sıvı parlama köpüğü
      var yuzeyOran = gorselDol;
      var yuzeyR = (altR + (ustR - altR) * yuzeyOran) - 2.6 * olcek;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      ctx.ellipse(0, siviYuzeyY, Math.max(4, yuzeyR), 2.2 * olcek, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // 4) Pipet & Şemsiye (kutlama sırasında çıkar)
    // Boş bardakta da pipet + minik şemsiye hazır bekler
    _pipetVeSemsiyeCiz(ctx, ustY, ustR, olcek, (kutlamaOran > 0.18 && kutlamaOran < 0.76) ? kutlamaOran : 0.5);

    // 5) Kalın kristal taban ve ön cam parlamaları
    ctx.fillStyle = 'rgba(235, 250, 255, 0.42)';
    ctx.beginPath();
    ctx.moveTo(-altR, altY);
    ctx.quadraticCurveTo(0, altY + 7 * olcek, altR, altY);
    ctx.lineTo(altR * 0.94, camTabanAltY - 3 * olcek);
    ctx.quadraticCurveTo(0, camTabanAltY + 3 * olcek, -altR * 0.94, camTabanAltY - 3 * olcek);
    ctx.closePath();
    ctx.fill();

    // Cam dış çizgisi: kalın koyu kontur + ince beyaz parlak çizgi
    ctx.strokeStyle = '#1F3550';
    ctx.lineWidth = 4.2 * olcek;
    ctx.lineJoin = 'round';
    _kokteylBardagiPath(ctx, ustY, altY, ustR, altR);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 1.1 * olcek;
    _kokteylBardagiPath(ctx, ustY, altY, ustR, altR);
    ctx.stroke();
    ctx.strokeStyle = '#3A5A78';
    ctx.lineWidth = 2.4 * olcek;
    ctx.beginPath();
    ctx.ellipse(0, ustY, ustR, 5.2 * olcek, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Ön cam ağzı halkası
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.lineWidth = 2.1 * olcek;
    ctx.beginPath();
    ctx.ellipse(0, ustY, ustR, 5.2 * olcek, 0, 0, Math.PI);
    ctx.stroke();

    // Sol ve sağ parlak cam yansımaları
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 3.6 * olcek;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-ustR * 0.68, ustY + 11 * olcek);
    ctx.quadraticCurveTo(-ustR * 0.60, (ustY + altY) * 0.5, -altR * 0.64, altY - 7 * olcek);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 2.0 * olcek;
    ctx.beginPath();
    ctx.moveTo(ustR * 0.68, ustY + 14 * olcek);
    ctx.quadraticCurveTo(ustR * 0.62, (ustY + altY) * 0.5, altR * 0.66, altY - 12 * olcek);
    ctx.stroke();

    // Kutlama kıvılcımları
    for (var p = 0; p < Math.min(_bardak.pariltilar.length, 10); p++) {
      var pr = _bardak.pariltilar[p];
      var a = _sinirla(pr.omur / pr.maxOmur, 0, 1) * 0.85;
      ctx.save();
      ctx.translate(pr.x * olcek, pr.y * olcek);
      ctx.globalAlpha = a;
      if (_spriteCache.yildiz && pr.yildizMi) {
        var sb = pr.boyut * 2.4 * olcek;
        ctx.drawImage(_spriteCache.yildiz, -sb * 0.5, -sb * 0.5, sb, sb);
      } else {
        ctx.fillStyle = pr.renk;
        ctx.beginPath();
        ctx.arc(0, 0, pr.boyut * olcek, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  function _sepetMeyveleriCiz(ctx, olcek) {
    // Sepet ağzından taşan renkli taze meyveler ve yapraklar
    // Arka yapraklar
    ctx.fillStyle = '#6BCB63';
    ctx.beginPath();
    ctx.ellipse(-15 * olcek, -22 * olcek, 7.5 * olcek, 4 * olcek, -0.45, 0, Math.PI * 2);
    ctx.ellipse(15 * olcek, -22 * olcek, 7.5 * olcek, 4 * olcek, 0.45, 0, Math.PI * 2);
    ctx.ellipse(0, -28 * olcek, 7 * olcek, 3.8 * olcek, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Sarı muz (sol arkadan kıvrılır)
    ctx.save();
    ctx.translate(-12 * olcek, -24 * olcek);
    ctx.rotate(-0.35);
    ctx.fillStyle = '#FFE359';
    ctx.beginPath();
    ctx.arc(0, 6 * olcek, 12 * olcek, Math.PI * 1.1, Math.PI * 1.9);
    ctx.quadraticCurveTo(0, 1.5 * olcek, -11 * olcek, 1.5 * olcek);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8C6239';
    ctx.fillRect(10 * olcek, -4 * olcek, 2.5 * olcek, 2.5 * olcek);
    ctx.restore();

    // Şeftali / kavun (sağ arka)
    var seftaliGrad = ctx.createRadialGradient(8 * olcek, -27 * olcek, 2, 10 * olcek, -23 * olcek, 10 * olcek);
    seftaliGrad.addColorStop(0, '#FFD4A8');
    seftaliGrad.addColorStop(1, '#FF8F6B');
    ctx.fillStyle = seftaliGrad;
    ctx.beginPath();
    ctx.arc(10 * olcek, -23 * olcek, 8.8 * olcek, 0, Math.PI * 2);
    ctx.fill();

    // Kırmızı parlak elma (sol-orta)
    var elmaGrad = ctx.createRadialGradient(-9 * olcek, -24 * olcek, 2, -7 * olcek, -21 * olcek, 10 * olcek);
    elmaGrad.addColorStop(0, '#FF8896');
    elmaGrad.addColorStop(0.55, '#FF475C');
    elmaGrad.addColorStop(1, '#D62842');
    ctx.fillStyle = elmaGrad;
    ctx.beginPath();
    ctx.arc(-7 * olcek, -21 * olcek, 8.6 * olcek, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-10 * olcek, -24.5 * olcek, 2.5 * olcek, 1.4 * olcek, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Mor üzüm salkımı (sağ yan)
    var uzumNoktalar = [
      { x: 15, y: -18 }, { x: 19, y: -15 }, { x: 13, y: -14 },
      { x: 17, y: -11 }, { x: 21, y: -11 }
    ];
    for (var u = 0; u < uzumNoktalar.length; u++) {
      var un = uzumNoktalar[u];
      ctx.fillStyle = u % 2 === 0 ? '#9E68FF' : '#854CEB';
      ctx.beginPath();
      ctx.arc(un.x * olcek, un.y * olcek, 3.3 * olcek, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.beginPath();
      ctx.arc((un.x - 1) * olcek, (un.y - 1) * olcek, 0.9 * olcek, 0, Math.PI * 2);
      ctx.fill();
    }

    // Parlak portakal (orta ön)
    var portakalGrad = ctx.createRadialGradient(0, -22 * olcek, 2, 2 * olcek, -19 * olcek, 9 * olcek);
    portakalGrad.addColorStop(0, '#FFD27A');
    portakalGrad.addColorStop(0.55, '#FF9B38');
    portakalGrad.addColorStop(1, '#E67317');
    ctx.fillStyle = portakalGrad;
    ctx.beginPath();
    ctx.arc(2 * olcek, -19 * olcek, 8.2 * olcek, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-0.8 * olcek, -22.5 * olcek, 2.2 * olcek, 1.2 * olcek, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Şirin çilek (ön sol)
    ctx.fillStyle = '#FF3D68';
    ctx.beginPath();
    ctx.moveTo(-15 * olcek, -18 * olcek);
    ctx.quadraticCurveTo(-21 * olcek, -14 * olcek, -15 * olcek, -9 * olcek);
    ctx.quadraticCurveTo(-9 * olcek, -14 * olcek, -15 * olcek, -18 * olcek);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFE484';
    ctx.fillRect(-16 * olcek, -15 * olcek, 1.2 * olcek, 1.2 * olcek);
    ctx.fillRect(-13.8 * olcek, -13.5 * olcek, 1.2 * olcek, 1.2 * olcek);
  }

  function _ruzgarGuluCiz(ctx, x, y, olcek, zaman) {
    var sevinOran = _sepet.sevinSure > 0 ? _sepet.sevinSure / SEVIN_SURESI : 0;
    var cubukUstY = -56 * olcek;

    ctx.save();
    ctx.translate(x, y);

    // Ahşap çubuk
    var cubukGrad = ctx.createLinearGradient(-2.5 * olcek, 0, 2.5 * olcek, 0);
    cubukGrad.addColorStop(0, '#B97B42');
    cubukGrad.addColorStop(0.5, '#E9B77B');
    cubukGrad.addColorStop(1, '#A66A33');
    ctx.fillStyle = cubukGrad;
    _yuvarlakDikdortgen(ctx, -2.2 * olcek, cubukUstY, 4.4 * olcek, 56 * olcek, 2 * olcek);
    ctx.fill();

    // Çubuk üzerinde minik yeşil yaprak detayı
    ctx.fillStyle = '#7ED96E';
    ctx.beginPath();
    ctx.ellipse(4.5 * olcek, cubukUstY + 26 * olcek, 5.2 * olcek, 2.4 * olcek, -0.45, 0, Math.PI * 2);
    ctx.fill();

    // Dönen pastel rüzgar gülü başı
    ctx.save();
    ctx.translate(0, cubukUstY);

    // Sevinç anında ışıltı halesi
    if (sevinOran > 0) {
      var haloR = 28 * olcek * (0.9 + 0.25 * Math.sin(zaman * 16));
      var hGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, haloR);
      hGrad.addColorStop(0, 'rgba(255, 246, 175, ' + (0.55 * sevinOran).toFixed(3) + ')');
      hGrad.addColorStop(1, 'rgba(255, 225, 140, 0)');
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.arc(0, 0, haloR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.rotate(_sepet.pinwheelAci);

    var kanatRenkler = [
      ['#FF88AD', '#E35E88'],
      ['#FFE169', '#E6B938'],
      ['#7EE8A5', '#4CC278'],
      ['#7CD4FF', '#4AA9E0'],
      ['#C4A0FF', '#9970EB'],
      ['#FFAC7A', '#E6804D']
    ];
    var kanatBoy = 19.5 * olcek;
    for (var i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((Math.PI / 3) * i);

      // Dış parlak pastel kanat
      ctx.fillStyle = kanatRenkler[i][0];
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(kanatBoy * 0.48, -kanatBoy * 0.72, kanatBoy, -kanatBoy * 0.24);
      ctx.quadraticCurveTo(kanatBoy * 0.72, kanatBoy * 0.26, 0, 0);
      ctx.closePath();
      ctx.fill();

      // Origami kat gölgesi
      ctx.fillStyle = kanatRenkler[i][1];
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(kanatBoy * 0.72, -kanatBoy * 0.12);
      ctx.quadraticCurveTo(kanatBoy * 0.56, kanatBoy * 0.16, 0, 0);
      ctx.closePath();
      ctx.fill();

      // İnce beyaz kenar parıltısı
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 1.0 * olcek;
      ctx.beginPath();
      ctx.moveTo(2 * olcek, -1 * olcek);
      ctx.quadraticCurveTo(kanatBoy * 0.48, -kanatBoy * 0.68, kanatBoy * 0.94, -kanatBoy * 0.24);
      ctx.stroke();

      ctx.restore();
    }

    // Merkez düğme
    ctx.fillStyle = '#FFFDF2';
    ctx.beginPath();
    ctx.arc(0, 0, 4.8 * olcek, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFD147';
    ctx.beginPath();
    ctx.arc(0, 0, 2.8 * olcek, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  function _sepetVeRuzgarGuluCiz(ctx, olcu, zaman) {
    var olcek = olcu.olcek;
    var sx = olcu.sepetX;
    var sy = olcu.sepetY;
    var sevinOran = _sepet.sevinSure > 0 ? _sepet.sevinSure / SEVIN_SURESI : 0;
    var ziplama = _sepet.ziplama > 0 ? Math.abs(Math.sin(_sepet.ziplama * Math.PI * 2)) * 7 * olcek : 0;
    var esneme = 1 + (sevinOran > 0 ? Math.sin((1 - sevinOran) * Math.PI * 4) * 0.05 * sevinOran : 0);

    // 1) Sepetin arkasındaki neşeli dönen rüzgar gülü
    _ruzgarGuluCiz(ctx, sx + 23 * olcek, sy - 4 * olcek, olcek, zaman);

    // 2) Örgü hasır meyve sepeti
    ctx.save();
    ctx.translate(sx, sy);

    // Tezgah üstü temas gölgesi
    ctx.fillStyle = 'rgba(65, 28, 8, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 2 * olcek, 24 * olcek, 4.4 * olcek, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -ziplama);
    ctx.scale(1 / esneme, esneme);

    var ustR = 25 * olcek;
    var altR = 16.5 * olcek;
    var yuk = 22 * olcek;

    // Sepetin iç arka kenarı
    ctx.fillStyle = '#8F5824';
    ctx.beginPath();
    ctx.ellipse(0, -yuk, ustR - 1 * olcek, 5.2 * olcek, 0, 0, Math.PI * 2);
    ctx.fill();

    // Taşan renkli meyveler
    _sepetMeyveleriCiz(ctx, olcek);

    // Hasır sepet dış gövde yolu
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-ustR, -yuk);
    ctx.bezierCurveTo(-ustR * 0.96, -yuk * 0.35, -altR * 1.15, -yuk * 0.12, -altR, 0);
    ctx.quadraticCurveTo(0, 5.2 * olcek, altR, 0);
    ctx.bezierCurveTo(altR * 1.15, -yuk * 0.12, ustR * 0.96, -yuk * 0.35, ustR, -yuk);
    ctx.quadraticCurveTo(0, -yuk + 5 * olcek, -ustR, -yuk);
    ctx.closePath();

    var hasirGrad = ctx.createLinearGradient(-ustR, -yuk, ustR, 0);
    hasirGrad.addColorStop(0, '#E9B775');
    hasirGrad.addColorStop(0.5, '#D2944B');
    hasirGrad.addColorStop(1, '#B37331');
    ctx.fillStyle = hasirGrad;
    ctx.fill();
    ctx.clip();

    // Örgü hasır deseni (yatay + çapraz dokuma çizgileri)
    ctx.strokeStyle = 'rgba(130, 74, 24, 0.48)';
    ctx.lineWidth = 1.6 * olcek;
    for (var yw = -yuk + 4 * olcek; yw <= 3 * olcek; yw += 5.2 * olcek) {
      ctx.beginPath();
      ctx.moveTo(-ustR - 2, yw - 2 * olcek);
      ctx.quadraticCurveTo(0, yw + 4 * olcek, ustR + 2, yw - 2 * olcek);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 224, 170, 0.42)';
    ctx.lineWidth = 1.4 * olcek;
    for (var xw = -ustR + 4 * olcek; xw < ustR; xw += 7.5 * olcek) {
      ctx.beginPath();
      ctx.moveTo(xw, -yuk);
      ctx.lineTo(xw * 0.72, 4 * olcek);
      ctx.stroke();
    }
    ctx.restore();

    // Sepetin kalın örgülü üst çerçeve dudağı
    ctx.strokeStyle = '#9D6227';
    ctx.lineWidth = 4.8 * olcek;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-ustR, -yuk);
    ctx.quadraticCurveTo(0, -yuk + 5.8 * olcek, ustR, -yuk);
    ctx.stroke();

    ctx.strokeStyle = '#F2C686';
    ctx.lineWidth = 2.6 * olcek;
    ctx.beginPath();
    ctx.moveTo(-ustR + 1 * olcek, -yuk - 0.5 * olcek);
    ctx.quadraticCurveTo(0, -yuk + 5.0 * olcek, ustR - 1 * olcek, -yuk - 0.5 * olcek);
    ctx.stroke();

    ctx.restore();

    // 3) Sepet & rüzgar gülü parıltıları
    for (var sp = 0; sp < _sepet.pariltilar.length; sp++) {
      var pr = _sepet.pariltilar[sp];
      var pa = _sinirla(pr.omur / pr.maxOmur, 0, 1);
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.globalAlpha = pa;
      if (_spriteCache.yildiz) {
        var b = pr.boyut * 2.5 * olcek;
        ctx.drawImage(_spriteCache.yildiz, -b * 0.5, -b * 0.5, b, b);
      } else {
        ctx.fillStyle = pr.renk;
        ctx.beginPath();
        ctx.arc(0, 0, pr.boyut * olcek, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function _kayanYildizKonumAl(t, olcu, yaySapma) {
    // t in [0..1] üst bahçe gökyüzünde zarif gökkuşağı yayı
    var u = _sinirla(t, 0, 1);
    var basX = olcu.vw * 0.06;
    var bitX = olcu.vw * 0.94;
    var x = basX + (bitX - basX) * u;
    var tepeY = Math.max(54, olcu.vh * 0.11 + yaySapma);
    var bazY = Math.max(130, olcu.vh * 0.30 + yaySapma);
    var y = bazY - Math.sin(u * Math.PI) * (bazY - tepeY) + Math.sin(u * Math.PI * 3) * 10;
    return { x: x, y: y };
  }

  function _kayanYildizlarCiz(ctx, olcu, zaman) {
    if (_kayanYildizlar.length === 0) return;
    var olcek = olcu.olcek;
    var gokkusagi = ['#FF7096', '#FFA952', '#FFE666', '#72E595', '#67C6FF', '#BA8CFF'];

    ctx.save();
    for (var k = 0; k < _kayanYildizlar.length; k++) {
      var ky = _kayanYildizlar[k];

      // 6 şeritli ışıl ışıl gökkuşağı kurdelesi
      if (ky.iz.length > 1) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (var s = 0; s < gokkusagi.length; s++) {
          var ofsetY = (s - 2.5) * 4.2 * olcek;
          for (var i = 1; i < ky.iz.length; i++) {
            var p0 = ky.iz[i - 1];
            var p1 = ky.iz[i];
            var oran = _sinirla(p1.omur / p1.maxOmur, 0, 1);
            ctx.strokeStyle = _renkAlfa(gokkusagi[s], oran * 0.68);
            ctx.lineWidth = (5.0 * olcek) * (0.28 + 0.72 * oran);
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y + ofsetY);
            ctx.lineTo(p1.x, p1.y + ofsetY);
            ctx.stroke();
          }
        }
      }

      // Parıltılı kayan yıldız başı (aktifken)
      if (ky.sure > 0 && ky.sonVar) {
        var solma = _sinirla(ky.sure / 0.35, 0, 1) * _sinirla((KAYAN_YILDIZ_SURESI - ky.sure) / 0.18, 0, 1);
        var yildizR = 30 * olcek;
        var yGrad = ctx.createRadialGradient(ky.sonX, ky.sonY, 2, ky.sonX, ky.sonY, yildizR);
        yGrad.addColorStop(0, 'rgba(255, 255, 255, ' + (0.95 * solma).toFixed(3) + ')');
        yGrad.addColorStop(0.45, 'rgba(255, 236, 130, ' + (0.55 * solma).toFixed(3) + ')');
        yGrad.addColorStop(1, 'rgba(255, 210, 110, 0)');
        ctx.fillStyle = yGrad;
        ctx.beginPath();
        ctx.arc(ky.sonX, ky.sonY, yildizR, 0, Math.PI * 2);
        ctx.fill();

        // Dönen 5 köşeli parlak yıldız
        ctx.save();
        ctx.translate(ky.sonX, ky.sonY);
        ctx.rotate(zaman * 4.5);
        ctx.globalAlpha = solma;
        ctx.fillStyle = '#FFFDF0';
        ctx.beginPath();
        for (var p = 0; p < 10; p++) {
          var r = (p % 2 === 0 ? 13 : 5.5) * olcek;
          var a = (p * Math.PI) / 5;
          if (p === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Kayan yıldız kıvılcımları
      for (var sp = 0; sp < ky.pariltilar.length; sp++) {
        var pr = ky.pariltilar[sp];
        var pa = _sinirla(pr.omur / pr.maxOmur, 0, 1);
        ctx.save();
        ctx.translate(pr.x, pr.y);
        ctx.globalAlpha = pa;
        if (_spriteCache.yildiz) {
          var sb = pr.boyut * 2.5 * olcek;
          ctx.drawImage(_spriteCache.yildiz, -sb * 0.5, -sb * 0.5, sb, sb);
        } else {
          ctx.fillStyle = pr.renk;
          ctx.beginPath();
          ctx.arc(0, 0, pr.boyut * olcek, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function _bardakPariltiPatlat(adet) {
    var renkler = ['#FFF176', '#FF85B3', '#7CE8FF', '#98F5A6', '#FFFFFF'];
    for (var i = 0; i < adet; i++) {
      var aci = _rastgele(-Math.PI * 0.92, -Math.PI * 0.08);
      var hiz = _rastgele(48, 138);
      var omur = _rastgele(0.65, 1.35);
      _bardak.pariltilar.push({
        x: _rastgele(-16, 16),
        y: _rastgele(-38, -18),
        vx: Math.cos(aci) * hiz,
        vy: Math.sin(aci) * hiz - 18,
        boyut: _rastgele(3.2, 6.2),
        renk: renkler[i % renkler.length],
        omur: omur,
        maxOmur: omur,
        yildizMi: i % 2 === 0
      });
    }
  }

  function _sepetPariltiEkle(x, y, adet) {
    var renkler = ['#FFE875', '#FF8FC4', '#85E8FF', '#98F5A6', '#FFFFFF'];
    for (var i = 0; i < adet; i++) {
      var aci = _rastgele(-Math.PI * 0.95, -Math.PI * 0.05);
      var hiz = _rastgele(35, 108);
      var omur = _rastgele(0.5, 1.05);
      _sepet.pariltilar.push({
        x: x + _rastgele(-20, 28),
        y: y + _rastgele(-58, -18),
        vx: Math.cos(aci) * hiz,
        vy: Math.sin(aci) * hiz - 14,
        boyut: _rastgele(3.0, 5.6),
        renk: renkler[i % renkler.length],
        omur: omur,
        maxOmur: omur
      });
    }
  }

  // Sabit sözde-rastgele (her karede aynı tohum → titreme yok)
  function _tohum(i, k) {
    var v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return v - Math.floor(v);
  }

  // Ateş Kılıcı: sıcak gün batımı ışığı + yukarı süzülen yumuşak kıvılcımlar
  function _atesCiz(ctx, vw, vh, t, oran) {
    if (oran < 0.01) return;
    ctx.save();
    var g = ctx.createLinearGradient(0, vh, 0, vh * 0.25);
    g.addColorStop(0, 'rgba(255, 120, 40, ' + (0.30 * oran).toFixed(3) + ')');
    g.addColorStop(0.5, 'rgba(255, 190, 70, ' + (0.16 * oran).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(255, 220, 120, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, vw, vh);
    // Batan sıcak güneş
    var gx = vw * 0.5;
    var gy = vh * 0.66;
    var gr = Math.min(vw, vh) * 0.16;
    var sg = ctx.createRadialGradient(gx, gy, gr * 0.2, gx, gy, gr * 2.2);
    sg.addColorStop(0, 'rgba(255, 236, 120, ' + (0.55 * oran).toFixed(3) + ')');
    sg.addColorStop(0.45, 'rgba(255, 150, 60, ' + (0.25 * oran).toFixed(3) + ')');
    sg.addColorStop(1, 'rgba(255, 120, 60, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(gx, gy, gr * 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Kıvılcımlar
    var adet = 26;
    var boy = Math.min(vw, vh);
    for (var i = 0; i < adet; i++) {
      var hiz = 0.06 + _tohum(i, 1) * 0.08;
      var ny = 1 - ((t * hiz + _tohum(i, 2)) % 1);
      var nx = _tohum(i, 3) + Math.sin(t * 1.3 + i) * 0.015;
      var r = boy * (0.004 + _tohum(i, 4) * 0.006);
      var a = oran * Math.min(1, ny * 2.2) * (0.6 + 0.3 * Math.sin(t * 3 + i * 1.7));
      if (a <= 0.01) continue;
      ctx.fillStyle = 'rgba(255, ' + (150 + Math.round(_tohum(i, 5) * 90)) + ', 60, ' + (a * 0.35).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(nx * vw, ny * vh, r * 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 245, 190, ' + a.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(nx * vw, ny * vh, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Dondurma Şöleni: pembe-nane şekerleme diyarı, külah tepeler
  var _dondurmaCache = { canvas: null, vw: 0, vh: 0 };
  function _dondurmaOnbellekKur(vw, vh) {
    var c = _dondurmaCache.canvas || _canvasOlustur(vw, vh);
    if (!c) return;
    c.width = Math.max(1, Math.round(vw));
    c.height = Math.max(1, Math.round(vh));
    _dondurmaCache.canvas = c;
    _dondurmaCache.vw = vw;
    _dondurmaCache.vh = vh;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, vw, vh);
    var tabanY = vh * 0.80;
    var tepeler = [
      { x: 0.30, w: 0.11, h: 0.22, top: '#FF9EC7' },
      { x: 0.45, w: 0.08, h: 0.13, top: '#9FF0C9' },
      { x: 0.58, w: 0.08, h: 0.14, top: '#FFE08A' },
      { x: 0.70, w: 0.11, h: 0.23, top: '#C7A6FF' }
    ];
    var _kOlcu = _olcuAl(vw, vh);
    var _kSol = Math.max(300, _kOlcu.sepetX + 40 * _kOlcu.olcek);
    for (var i = 0; i < tepeler.length; i++) {
      var tp = tepeler[i];
      if (vh > vw * 1.15 && (i === 1 || i === 2)) continue;
      var w = vw * tp.w;
      var cx = Math.max(vw * tp.x, _kSol + w * 0.5 + i * w * 1.6);
      cx = Math.min(cx, vw - Math.min(vh * 0.26, vw < vh ? vw * 0.24 : 9999) * 0.9 - 14 - w * 0.5);
      var h = vh * tp.h;
      // Külah (ters değil: tepe dağı gibi yukarı daralan waffle)
      ctx.fillStyle = '#E9A55B';
      ctx.strokeStyle = '#8A4F1C';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.5, tabanY);
      ctx.lineTo(cx, tabanY - h);
      ctx.lineTo(cx + w * 0.5, tabanY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(138, 79, 28, 0.45)';
      ctx.lineWidth = 2;
      for (var k = -6; k <= 6; k++) {
        ctx.beginPath();
        ctx.moveTo(cx + k * w * 0.16 - w, tabanY);
        ctx.lineTo(cx + k * w * 0.16 + w, tabanY - h * 2);
        ctx.moveTo(cx + k * w * 0.16 + w, tabanY);
        ctx.lineTo(cx + k * w * 0.16 - w, tabanY - h * 2);
        ctx.stroke();
      }
      ctx.restore();
      // Tepede dondurma topu (kar gibi kapak)
      var tr = w * 0.26;
      ctx.fillStyle = tp.top;
      ctx.strokeStyle = 'rgba(120, 40, 80, 0.6)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, tabanY - h + tr * 0.5, tr, Math.PI * 0.95, Math.PI * 2.05);
      ctx.lineTo(cx + tr * 0.9, tabanY - h + tr * 1.1);
      ctx.quadraticCurveTo(cx + tr * 0.4, tabanY - h + tr * 1.6, cx, tabanY - h + tr * 1.2);
      ctx.quadraticCurveTo(cx - tr * 0.4, tabanY - h + tr * 1.6, cx - tr * 0.9, tabanY - h + tr * 1.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath();
      ctx.arc(cx - tr * 0.35, tabanY - h + tr * 0.2, tr * 0.25, 0, Math.PI * 2);
      ctx.fill();
      // Şeker serpintisi
      var serp = ['#FF4F8B', '#4FC3FF', '#FFD21F', '#7BE05A'];
      for (var s = 0; s < 6; s++) {
        ctx.fillStyle = serp[s % 4];
        var sx = cx + (_tohum(i * 7 + s, 8) - 0.5) * tr * 1.4;
        var sy = tabanY - h + tr * (0.1 + _tohum(i * 7 + s, 9) * 0.8);
        ctx.fillRect(sx - 3, sy - 1.5, 6, 3);
      }
      // Kiraz
      ctx.fillStyle = '#FF2E4D';
      ctx.beginPath();
      ctx.arc(cx, tabanY - h - tr * 0.35, tr * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function _dondurmaDiyariCiz(ctx, vw, vh, t, oran) {
    if (oran < 0.01) return;
    ctx.save();
    // Pembe-nane ton örtüsü
    var g = ctx.createLinearGradient(0, 0, 0, vh);
    g.addColorStop(0, 'rgba(255, 150, 205, ' + (0.18 * oran).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(150, 240, 205, ' + (0.20 * oran).toFixed(3) + ')');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, vw, vh);
    if (typeof document !== 'undefined') {
      if (!_dondurmaCache.canvas || Math.abs(_dondurmaCache.vw - vw) > 1 || Math.abs(_dondurmaCache.vh - vh) > 1) {
        _dondurmaOnbellekKur(vw, vh);
      }
      if (_dondurmaCache.canvas) {
        ctx.globalAlpha = oran;
        var yukselme = (1 - oran) * vh * 0.2;
        ctx.drawImage(_dondurmaCache.canvas, 0, yukselme, vw, vh);
        ctx.globalAlpha = 1;
      }
    }
    // Yavaş süzülen renkli şeker serpintileri
    var renk = ['#FF4F8B', '#4FC3FF', '#FFD21F', '#7BE05A', '#B57BFF'];
    var boy = Math.min(vw, vh);
    for (var i = 0; i < 22; i++) {
      var ny = ((t * (0.04 + _tohum(i, 11) * 0.05) + _tohum(i, 12)) % 1);
      var nx = _tohum(i, 13) + Math.sin(t * 0.8 + i) * 0.01;
      var aci = t * (1 + _tohum(i, 14)) + i;
      ctx.save();
      ctx.translate(nx * vw, ny * vh);
      ctx.rotate(aci);
      ctx.globalAlpha = oran * 0.9;
      ctx.fillStyle = renk[i % renk.length];
      _yuvarlakDikdortgen(ctx, -boy * 0.009, -boy * 0.0035, boy * 0.018, boy * 0.007, boy * 0.0035);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // Sağ altta oyunu izleyen Feza
  function _fezaBoyAl(vw, vh) {
    var boy = vh * 0.22;
    if (vw < vh) boy = Math.min(boy, vw * 0.3);
    return boy;
  }

  function _fezaCiz(ctx, olcu, t) {
    if (typeof window === 'undefined' || !window.FEZACIZ || typeof window.FEZACIZ.ciz !== 'function') return;
    var boy = _fezaBoyAl(olcu.vw, olcu.vh);
    var x = olcu.vw - boy * 0.34 - 10;
    var poz = 'bekle';
    if (_bardak.kutlamaSure > 0) poz = 'alkis';
    else if (_durum.dev > 0.5) poz = 'saskin';
    else if (_durum.kombo > 0.45 || _sepet.sevinSure > 0) poz = 'sevin';
    // Feza küçük tahta meyve kasasının üstüne çıkmış
    var kasaW = boy * 0.56, kasaH = boy * 0.13;
    var kasaAlt = olcu.vh - 6;
    var kasaUst = kasaAlt - kasaH;
    var y = kasaUst + 1;
    ctx.save();
    ctx.fillStyle = 'rgba(60, 25, 5, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x, kasaAlt + 1, kasaW * 0.6, kasaH * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#5A3212';
    ctx.fillStyle = '#E0A458';
    ctx.beginPath();
    _yuvarlakDikdortgen(ctx, x - kasaW / 2, kasaUst, kasaW, kasaH, 4);
    ctx.fill();
    ctx.stroke();
    // kasa tahtaları
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(110, 60, 20, 0.75)';
    ctx.beginPath();
    ctx.moveTo(x - kasaW / 2 + 4, kasaUst + kasaH * 0.5);
    ctx.lineTo(x + kasaW / 2 - 4, kasaUst + kasaH * 0.5);
    ctx.moveTo(x - kasaW * 0.18, kasaUst + 3);
    ctx.lineTo(x - kasaW * 0.18, kasaAlt - 3);
    ctx.moveTo(x + kasaW * 0.18, kasaUst + 3);
    ctx.lineTo(x + kasaW * 0.18, kasaAlt - 3);
    ctx.stroke();
    // kasanın yanında çim tutamları
    ctx.fillStyle = '#6CCB3A';
    ctx.strokeStyle = '#2F7A16';
    ctx.lineWidth = 2;
    var tutamlar = [-0.62, -0.5, 0.5, 0.62];
    for (var ti = 0; ti < tutamlar.length; ti++) {
      var tx = x + kasaW * tutamlar[ti];
      var th = kasaH * (ti % 2 ? 0.75 : 1.05);
      ctx.beginPath();
      ctx.moveTo(tx - 6, kasaAlt);
      ctx.quadraticCurveTo(tx - 3, kasaAlt - th * 0.6, tx - 5, kasaAlt - th);
      ctx.quadraticCurveTo(tx, kasaAlt - th * 0.5, tx + 1, kasaAlt - th * 0.9);
      ctx.quadraticCurveTo(tx + 3, kasaAlt - th * 0.5, tx + 7, kasaAlt - th * 0.8);
      ctx.quadraticCurveTo(tx + 4, kasaAlt - th * 0.3, tx + 6, kasaAlt);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    try {
      window.FEZACIZ.ciz(ctx, x, y, boy, poz, t);
    } catch (e) {
      // çizim hatası oyunu durdurmasın
    }
    ctx.restore();
  }

  var SAHNE = {
    kur: function () {
      _spriteOlustur();
      if (!_kuruldu) {
        _parcaciklariHazirla();
        this.sifirla();
        _kuruldu = true;
      }
    },

    sifirla: function () {
      _durum.yagmur = 0;
      _durum.buz = 0;
      _durum.dev = 0;
      _durum.kombo = 0;
      _durum.kalan = 1;

      _bardak.sayac = 0;
      _bardak.seviye = 0;
      _bardak.doluluk = 0;
      _bardak.gorselDoluluk = 0;
      _bardak.kutlamaDoluluk = 0;
      _bardak.kutlamaSure = 0;
      _bardak.dalgaGuc = 0;
      _bardak.dalgaFaz = 0;
      _bardak.sicrama = 0;
      _bardak.renkler = [];
      _bardak.yeniRenkler = [];
      _bardak.tamamlananRenkler = [];
      _bardak.manuelGuncellendi = false;
      _bardak.sonDisDoluluk = 0;
      _bardak.sonDisSeviye = 0;
      _bardak.pariltilar = [];

      _sepet.sevinSure = 0;
      _sepet.ziplama = 0;
      _sepet.pinwheelAci = 0;
      _sepet.pinwheelHiz = 1.5;
      _sepet.pariltilar = [];
      _kayanYildizlar = [];
    },

    guncelle: function (dt, modDurumu) {
      if (!_kuruldu) this.kur();
      var adim = _sinirla(Number(dt) || 0, 0, 0.05);
      _zaman += adim;

      var m = modDurumu || {};
      var hedefYagmur = _sinirla(Number(m.yagmurOran) || 0, 0, 1);
      var hedefBuz = _sinirla(Number(m.buzOran) || 0, 0, 1);
      var hedefDev = m.devAktif ? 1 : 0;
      var hedefKombo = _sinirla(Number(m.komboCosku) || 0, 0, 1);
      var hedefKalan = m.kalanOran == null ? 1 : _sinirla(Number(m.kalanOran), 0, 1);

      _durum.yagmur = _yumusat(_durum.yagmur, hedefYagmur, 4.5, adim);
      _durum.buz = _yumusat(_durum.buz, hedefBuz, 4.5, adim);
      _durum.dev = _yumusat(_durum.dev, hedefDev, 5.0, adim);
      _durum.kombo = _yumusat(_durum.kombo, hedefKombo, 6.0, adim);
      _durum.kalan = _yumusat(_durum.kalan, hedefKalan, 3.0, adim);
      _durum.ates = _yumusat(_durum.ates, _sinirla(Number(m.atesOran) || 0, 0, 1), 4.0, adim);
      _durum.dondurma = _yumusat(_durum.dondurma, _sinirla(Number(m.dondurmaOran) || 0, 0, 1), 4.0, adim);

      // Dışarıdan gelen bardakDurumu senkronizasyonu (manuel bardakMeyveEkle çağrılmadıysa veya değer değiştiyse)
      if (typeof m.bardakDoluluk === 'number' && isFinite(m.bardakDoluluk)) {
        var disDol = _sinirla(m.bardakDoluluk, 0, 1);
        var disSev = typeof m.bardakSeviye === 'number' && isFinite(m.bardakSeviye) ? Math.max(0, Math.floor(m.bardakSeviye)) : _bardak.seviye;
        var disDegisti = Math.abs(disDol - _bardak.sonDisDoluluk) > 0.001 || disSev !== _bardak.sonDisSeviye;
        if (!_bardak.manuelGuncellendi || disDegisti) {
          if (disSev > _bardak.seviye) {
            _bardak.seviye = disSev;
            _bardak.kutlamaSure = KUTLAMA_SURESI;
            _bardak.kutlamaDoluluk = 1.0;
            while (_bardak.tamamlananRenkler.length < disSev) {
              _bardak.tamamlananRenkler.push(_bardak.renkler.length > 0 ? _bardak.renkler.slice(-3) : ['#FF6B8B', '#FFA94D', '#8CE99A']);
            }
            _bardakPariltiPatlat(24);
          }
          if (!_bardak.manuelGuncellendi) {
            _bardak.doluluk = disDol;
            _bardak.seviye = disSev;
          }
          _bardak.sonDisDoluluk = disDol;
          _bardak.sonDisSeviye = disSev;
        }
      }
      if (Array.isArray(m.bardakRenkler) && m.bardakRenkler.length > 0 && (!_bardak.manuelGuncellendi || _bardak.renkler.length === 0)) {
        _bardak.renkler = m.bardakRenkler.slice(-MEYVE_HEDEF);
      }

      // Bardak animasyonları
      if (_bardak.kutlamaSure > 0) {
        _bardak.kutlamaSure = Math.max(0, _bardak.kutlamaSure - adim);
        if (_bardak.kutlamaDoluluk > 0 && _bardak.kutlamaSure <= KUTLAMA_SURESI * 0.35) {
          _bardak.kutlamaDoluluk = 0;
          _bardak.renkler = _bardak.yeniRenkler.slice(-MEYVE_HEDEF);
          _bardak.yeniRenkler = [];
        }
      }
      var hedefGorselDol = _bardak.kutlamaSure > KUTLAMA_SURESI * 0.35 ? 1 : _bardak.doluluk;
      _bardak.gorselDoluluk = _yumusat(_bardak.gorselDoluluk, hedefGorselDol, 9.5, adim);
      _bardak.dalgaGuc = Math.max(0, _bardak.dalgaGuc - adim * 1.4);
      _bardak.dalgaFaz += adim * (4.5 + _bardak.dalgaGuc * 6);
      _bardak.sicrama = Math.max(0, _bardak.sicrama - adim * 3.4);

      for (var k = 0; k < _bardak.kabarciklar.length; k++) {
        var kb = _bardak.kabarciklar[k];
        kb.ry += kb.hiz * adim;
        if (kb.ry > 1) {
          kb.ry = 0;
          kb.rx = _rastgele(-0.68, 0.68);
        }
      }

      for (var bp = _bardak.pariltilar.length - 1; bp >= 0; bp--) {
        var pr = _bardak.pariltilar[bp];
        pr.x += pr.vx * adim;
        pr.y += pr.vy * adim;
        pr.vy += 120 * adim;
        pr.omur -= adim;
        if (pr.omur <= 0) {
          _bardak.pariltilar.splice(bp, 1);
        }
      }

      // Sepet & rüzgar gülü animasyonları
      if (_sepet.sevinSure > 0) {
        _sepet.sevinSure = Math.max(0, _sepet.sevinSure - adim);
      }
      _sepet.ziplama = Math.max(0, _sepet.ziplama - adim * 2.4);

      var sevinCarpan = _sepet.sevinSure > 0 ? (_sepet.sevinSure / SEVIN_SURESI) : 0;
      var hedefPinwheelHiz = 1.6 + _durum.kombo * 5.0 + _durum.yagmur * 2.2 + sevinCarpan * 14.0;
      _sepet.pinwheelHiz = _yumusat(_sepet.pinwheelHiz, hedefPinwheelHiz, 6.5, adim);
      _sepet.pinwheelAci += _sepet.pinwheelHiz * adim;

      for (var sp = _sepet.pariltilar.length - 1; sp >= 0; sp--) {
        var spr = _sepet.pariltilar[sp];
        spr.x += spr.vx * adim;
        spr.y += spr.vy * adim;
        spr.vy += 65 * adim;
        spr.omur -= adim;
        if (spr.omur <= 0) {
          _sepet.pariltilar.splice(sp, 1);
        }
      }

      // Gökkuşağı kayan yıldız şeritleri
      var renklerYildiz = ['#FFE875', '#FF8FC4', '#85E8FF', '#C4A6FF', '#FFFFFF'];
      var olcuGuncel = _olcuAl(_sonVw, _sonVh);
      for (var kyIdx = _kayanYildizlar.length - 1; kyIdx >= 0; kyIdx--) {
        var ky = _kayanYildizlar[kyIdx];
        if (ky.sure > 0) {
          ky.sure = Math.max(0, ky.sure - adim);
          var ilerleme = _sinirla(1 - ky.sure / KAYAN_YILDIZ_SURESI, 0, 1);
          var konum = _kayanYildizKonumAl(ilerleme, olcuGuncel, ky.sapma);
          ky.sonX = konum.x;
          ky.sonY = konum.y;
          ky.sonVar = true;
          ky.iz.push({
            x: konum.x,
            y: konum.y,
            omur: 0.78,
            maxOmur: 0.78
          });
          if (ky.iz.length > 52) {
            ky.iz.shift();
          }
          if (Math.random() < adim * 32) {
            var pOmur = _rastgele(0.45, 0.85);
            ky.pariltilar.push({
              x: konum.x + _rastgele(-10, 10),
              y: konum.y + _rastgele(-10, 10),
              vx: _rastgele(-36, 14),
              vy: _rastgele(-22, 28),
              boyut: _rastgele(2.6, 5.2),
              renk: renklerYildiz[Math.floor(Math.random() * renklerYildiz.length)],
              omur: pOmur,
              maxOmur: pOmur
            });
          }
        }
        for (var ui = ky.iz.length - 1; ui >= 0; ui--) {
          ky.iz[ui].omur -= adim;
          if (ky.iz[ui].omur <= 0) {
            ky.iz.splice(ui, 1);
          }
        }
        for (var pi = ky.pariltilar.length - 1; pi >= 0; pi--) {
          var kp = ky.pariltilar[pi];
          kp.x += kp.vx * adim;
          kp.y += kp.vy * adim;
          kp.vy += 35 * adim;
          kp.omur -= adim;
          if (kp.omur <= 0) {
            ky.pariltilar.splice(pi, 1);
          }
        }
        if (ky.sure <= 0 && ky.iz.length === 0 && ky.pariltilar.length === 0) {
          _kayanYildizlar.splice(kyIdx, 1);
        }
      }

      // Bahçe çiçek yaprakları (buz modunda yavaşlar)
      var hizCarpani = (1 - _durum.buz * 0.55) * (1 + _durum.yagmur * 0.35);
      for (var i = 0; i < _yapraklar.length; i++) {
        var y = _yapraklar[i];
        y.nx += y.vx * hizCarpani * adim;
        y.ny += y.vy * hizCarpani * adim;
        y.donme += y.donmeHiz * hizCarpani * adim;
        if (y.nx > 1.05) y.nx = -0.05;
        if (y.ny > 0.94) {
          y.ny = -0.04;
          y.nx = Math.random();
        }
      }

      // Ateşböceği / güneş ışığı zerrecikleri
      for (var j = 0; j < _isiltilar.length; j++) {
        var m2 = _isiltilar[j];
        m2.nx += m2.vx * adim;
        m2.ny += m2.vy * adim;
        if (m2.nx < 0) m2.nx += 1;
        if (m2.nx > 1) m2.nx -= 1;
        if (m2.ny < 0.05) m2.ny = 0.84;
      }

      // Kar taneleri
      if (_durum.buz > 0.01) {
        for (var k2 = 0; k2 < _karTaneleri.length; k2++) {
          var kt = _karTaneleri[k2];
          kt.ny += kt.vy * adim;
          kt.donme += kt.donmeHiz * adim;
          if (kt.ny > 1.04) {
            kt.ny = -0.05;
            kt.nx = Math.random();
          }
        }
      }

      // Gökkuşağı parıltıları
      if (_durum.yagmur > 0.01) {
        for (var d = 0; d < _yagmurParilti.length; d++) {
          var yd = _yagmurParilti[d];
          yd.ny += yd.vy * adim;
          if (yd.ny > 1.02) {
            yd.ny = -0.03;
            yd.nx = Math.random();
          }
        }
      }
    },

    cizArkaPlan: function (ctx, vw, vh, zaman) {
      if (!ctx || !vw || !vh || vw <= 0 || vh <= 0) return;
      if (!_kuruldu) this.kur();
      _sonVw = vw;
      _sonVh = vh;

      var t = typeof zaman === 'number' ? zaman : _zaman;

      // 1) Gökyüzü gradyanı (güneşli -> gökkuşağı aurorası -> kristal buz)
      var ustRenk = _renkKaristir('#1E8FFF', '#7B5CFF', _durum.yagmur);
      ustRenk = _renkKaristir(ustRenk, '#3FB6F5', _durum.buz);
      ustRenk = _renkKaristir(ustRenk, '#FF6A3D', _durum.ates * 0.85);
      ustRenk = _renkKaristir(ustRenk, '#FF8FCB', _durum.dondurma * 0.9);

      var ortaRenk = _renkKaristir('#5EC4FF', '#FF8AD8', _durum.yagmur);
      ortaRenk = _renkKaristir(ortaRenk, '#A8E6FF', _durum.buz);
      ortaRenk = _renkKaristir(ortaRenk, '#FFA94D', _durum.ates * 0.85);
      ortaRenk = _renkKaristir(ortaRenk, '#9FF2D6', _durum.dondurma * 0.9);

      var altRenk = _renkKaristir('#BFF0FF', '#FFE08A', _durum.yagmur);
      altRenk = _renkKaristir(altRenk, '#E8F8FF', _durum.buz);
      altRenk = _renkKaristir(altRenk, '#FFE27A', _durum.ates * 0.85);
      altRenk = _renkKaristir(altRenk, '#FFF0C8', _durum.dondurma * 0.9);

      var gokGrad = ctx.createLinearGradient(0, 0, 0, vh * 0.84);
      gokGrad.addColorStop(0, ustRenk);
      gokGrad.addColorStop(0.55, ortaRenk);
      gokGrad.addColorStop(1, altRenk);
      ctx.fillStyle = gokGrad;
      ctx.fillRect(0, 0, vw, vh);

      // 2) Sıcak güneş halesi ve hafif bahçe ışık hüzmeleri
      var gunesX = vw * 0.84;
      var gunesY = vh * 0.16;
      var gunesR = Math.min(vw, vh) * 0.28;
      var gunesGrad = ctx.createRadialGradient(gunesX, gunesY, 6, gunesX, gunesY, gunesR);
      var gunesIc = _durum.buz > 0.5 ? 'rgba(235, 252, 255, 0.72)' : 'rgba(255, 250, 205, 0.82)';
      var gunesDis = _durum.buz > 0.5 ? 'rgba(200, 240, 255, 0)' : 'rgba(255, 232, 145, 0)';
      gunesGrad.addColorStop(0, gunesIc);
      gunesGrad.addColorStop(0.35, _durum.buz > 0.5 ? 'rgba(215, 245, 255, 0.28)' : 'rgba(255, 238, 168, 0.34)');
      gunesGrad.addColorStop(1, gunesDis);
      ctx.fillStyle = gunesGrad;
      ctx.beginPath();
      ctx.arc(gunesX, gunesY, gunesR, 0, Math.PI * 2);
      ctx.fill();

      // Bahçe güneş ışık hüzmeleri
      if (_durum.buz < 0.85) {
        ctx.save();
        var huzmeAlfa = (1 - _durum.buz) * (0.065 + 0.02 * Math.sin(t * 0.8));
        for (var h = 0; h < 3; h++) {
          var hx = vw * (0.28 + h * 0.20);
          var hg = ctx.createLinearGradient(gunesX, gunesY, hx, vh * 0.85);
          hg.addColorStop(0, 'rgba(255, 246, 195, ' + huzmeAlfa.toFixed(3) + ')');
          hg.addColorStop(1, 'rgba(255, 246, 195, 0)');
          ctx.fillStyle = hg;
          ctx.beginPath();
          ctx.moveTo(gunesX - 10, gunesY);
          ctx.lineTo(gunesX + 10, gunesY);
          ctx.lineTo(hx + vw * 0.09, vh * 0.86);
          ctx.lineTo(hx - vw * 0.09, vh * 0.86);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // 3) Gökkuşağı Yağmuru aurorası
      _auroraCiz(ctx, vw, vh, t, _durum.yagmur);

      // 4) Önbellekten bahçe tepeleri, ağaçlar ve ahşap meyve barı zemini
      if (typeof document !== 'undefined') {
        if (!_manzaraCache.canvas || Math.abs(_manzaraCache.vw - vw) > 1 || Math.abs(_manzaraCache.vh - vh) > 1) {
          _manzaraOnbellegiKur(vw, vh);
        }
        if (_manzaraCache.canvas) {
          ctx.drawImage(_manzaraCache.canvas, 0, 0, vw, vh);
        }
      }

      // Buz modunda manzaraya hafif soğuk kristal örtü
      if (_durum.buz > 0.01) {
        ctx.fillStyle = 'rgba(185, 232, 255, ' + (0.22 * _durum.buz).toFixed(3) + ')';
        ctx.fillRect(0, vh * 0.65, vw, vh * 0.35);
      }

      // Ateş: sıcak gün batımı ışığı + kıvılcımlar; Dondurma: şekerleme diyarı
      _atesCiz(ctx, vw, vh, t, _durum.ates);
      _dondurmaDiyariCiz(ctx, vw, vh, t, _durum.dondurma);

      // 5) Dev Altın Karpuz spot ışıkları
      _devSpotIsiklariCiz(ctx, vw, vh, t, _durum.dev);

      // 6) Üst kenar süs flamaları
      _flamalarCiz(ctx, vw, vh, t);

      // 7) Uçuşan çiçek yaprakları & ışık zerrecikleri
      _yaprakVeIsiltiCiz(ctx, vw, vh, t);

      // 8) Buz modu kristal kar çerçevesi & kar taneleri
      _buzCercevesiCiz(ctx, vw, vh, t, _durum.buz);
    },

    cizOnPlan: function (ctx, vw, vh, zaman) {
      if (!ctx || !vw || !vh || vw <= 0 || vh <= 0) return;
      if (!_kuruldu) this.kur();
      _sonVw = vw;
      _sonVh = vh;

      var t = typeof zaman === 'number' ? zaman : _zaman;
      var olcu = _olcuAl(vw, vh);

      // Sol altta Kristal Kokteyl Bardağı & tamamlanmış mini bardaklar
      _kokteylBardagiCiz(ctx, olcu, t);

      // Bardağın hemen yanında renkli meyve sepeti ve dönen pastel rüzgar gülü
      _sepetVeRuzgarGuluCiz(ctx, olcu, t);

      // Üst gökyüzünde kutlama kayan yıldız gökkuşağı şeritleri
      _kayanYildizlarCiz(ctx, olcu, t);

      // Sağ altta oyunu izleyen Feza
      _fezaCiz(ctx, olcu, t);
    },

    bardakHedefAl: function (vw, vh) {
      var olcu = _olcuAl(vw || 1024, vh || 768);
      var dol = _sinirla(_bardak.gorselDoluluk, 0, 1);
      var hedefY = olcu.bardakY + (24 - 52 * dol) * (olcu.bardakOlcek || olcu.olcek);
      return {
        x: olcu.bardakX,
        y: hedefY
      };
    },

    bardakMeyveEkle: function (suRenk) {
      if (!_kuruldu) this.kur();
      _bardak.manuelGuncellendi = true;
      _bardak.sayac += 1;
      _bardak.dalgaGuc = 1.0;
      _bardak.sicrama = 1.0;

      var temizRenk = _renkGecerli(suRenk, '#FF6B8B');
      if (_bardak.kutlamaSure > KUTLAMA_SURESI * 0.35) {
        _bardak.yeniRenkler.push(temizRenk);
      } else {
        _bardak.renkler.push(temizRenk);
        if (_bardak.renkler.length > MEYVE_HEDEF) {
          _bardak.renkler.shift();
        }
      }

      var tamamlandi = false;
      if (_bardak.sayac >= MEYVE_HEDEF) {
        tamamlandi = true;
        _bardak.sayac = 0;
        _bardak.seviye += 1;
        _bardak.doluluk = 0;
        _bardak.kutlamaDoluluk = 1.0;
        _bardak.kutlamaSure = KUTLAMA_SURESI;
        _bardak.yeniRenkler = [];
        _bardak.tamamlananRenkler.push(_bardak.renkler.slice(-3));
        _bardakPariltiPatlat(26);
      } else {
        _bardak.doluluk = _bardak.sayac / MEYVE_HEDEF;
      }

      return {
        tamamlandi: tamamlandi,
        seviye: _bardak.seviye,
        doluluk: _bardak.doluluk
      };
    },

    bardakSevinTetikle: function () {
      if (!_kuruldu) this.kur();
      _sepet.sevinSure = SEVIN_SURESI;
      _sepet.ziplama = 1.0;
      _sepet.pinwheelHiz = Math.max(_sepet.pinwheelHiz, 15.0);
      _bardak.sicrama = 1.0;
      var olcu = _olcuAl(_sonVw, _sonVh);
      _sepetPariltiEkle(olcu.sepetX, olcu.sepetY, 14);
      _bardakPariltiPatlat(10);
    },

    yagmurUcusTetikle: function () {
      if (!_kuruldu) this.kur();
      if (_kayanYildizlar.length >= 3) {
        _kayanYildizlar.shift();
      }
      _kayanYildizlar.push({
        sure: KAYAN_YILDIZ_SURESI,
        sapma: (_kayanYildizlar.length % 3 - 1) * 18,
        iz: [],
        pariltilar: [],
        sonX: 0,
        sonY: 0,
        sonVar: false
      });
      _sepet.sevinSure = Math.max(_sepet.sevinSure, 0.9);
    }
  };

  root.SAHNE = SAHNE;
})(typeof window !== 'undefined' ? window : globalThis);
