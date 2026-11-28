/* feza.js — Feza karakter çizimi (canvas). window.FEZACIZ
   ciz(ctx,x,y,boy,poz,zaman)  (x,y)=ayak ortası, boy=piksel yükseklik
   buyuk(ctx,x,y,boy,zaman)    giriş ekranı için tam boy, kolu havada
   Yerel birim: toplam boy 360 birim; y yukarı doğru eksi. Rastgele sayı yok. */
(function () {
  'use strict';
  var KON = '#4a2c1a';           // ince koyu kahve kontur
  var TEN = '#fbd9c2', TEN_G = '#eab597', TEN_A = '#fff0e4';
  var SAC = '#a0704a', SAC_A = '#d2a676', SAC_G = '#6e4629';
  var KREM = '#f8f0de', LAC = '#26386e', AMAVI = '#93bde6';
  var PANT = '#4f7fc4', PANT_G = '#2f5794';

  function yuvarla(c, w) { c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = w; }

  /* ---- kol: omuz S, üst kol açısı a (0=aşağı, + dışa), dirsek bükümü b ---- */
  function kol(c, sx, sy, s, a, b, el) {
    var L1 = 50, L2 = 46;
    var ex = sx + s * Math.sin(a) * L1, ey = sy + Math.cos(a) * L1;
    var a2 = a + b;
    var hx = ex + s * Math.sin(a2) * L2, hy = ey + Math.cos(a2) * L2;
    // ten (önkol + üst kol)
    yuvarla(c, 21); c.strokeStyle = KON;
    c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke();
    yuvarla(c, 18.5); c.strokeStyle = TEN;
    c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke();
    // ışık şeridi
    yuvarla(c, 5); c.strokeStyle = 'rgba(255,245,235,0.55)';
    c.beginPath(); c.moveTo(ex - s * 2, ey - 2); c.lineTo(hx - s * 2 + (hx - ex) * -0.25, hy - 2 + (hy - ey) * -0.25); c.stroke();
    // kısa kol (çizgili)
    c.save();
    c.translate(sx, sy); c.rotate(-s * a);
    var g = c.createLinearGradient(-14, 0, 14, 0);
    g.addColorStop(0, '#e6dcc6'); g.addColorStop(0.45, KREM); g.addColorStop(1, '#ddd1b8');
    c.beginPath();
    c.moveTo(-14, -10); c.quadraticCurveTo(0, -16, 14, -10);
    c.lineTo(13, 30); c.quadraticCurveTo(0, 34, -13, 30); c.closePath();
    c.fillStyle = g; c.fill();
    c.save(); c.clip();
    for (var i = -12; i < 34; i += 7) {
      c.fillStyle = (Math.round(i / 7) % 2 === 0) ? LAC : AMAVI;
      c.fillRect(-16, i, 32, 2.2);
    }
    c.fillStyle = 'rgba(80,60,40,0.12)'; c.fillRect(6, -14, 10, 50);
    c.restore();
    c.strokeStyle = KON; c.lineWidth = 1.6; c.stroke();
    c.restore();
    el(c, hx, hy, Math.atan2(hy - ey, hx - ex));
  }

  function el(c, x, y, ang) {
    c.save(); c.translate(x, y); c.rotate(ang - Math.PI / 2);
    var g = c.createRadialGradient(-2, 2, 2, 0, 4, 12);
    g.addColorStop(0, TEN_A); g.addColorStop(1, TEN_G);
    // parmak izlenimi
    c.fillStyle = g; c.strokeStyle = KON; c.lineWidth = 1.5;
    c.beginPath(); c.ellipse(0, 5, 10, 11, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(-9, 2, 4, 6.5, 0.5, 0, Math.PI * 2); c.fill(); c.stroke(); // başparmak
    c.strokeStyle = 'rgba(140,80,50,0.55)'; c.lineWidth = 1.1;
    for (var i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 4, 10); c.lineTo(i * 4.3, 15.2); c.stroke(); }
    c.restore();
  }

  /* ---- bacaklar + ayakkabı ---- */
  function bacaklar(c, adim) {
    for (var s = -1; s <= 1; s += 2) {
      var dx = s * 16, up = (s > 0 ? adim : 0);
      var g = c.createLinearGradient(dx - 14, 0, dx + 14, 0);
      g.addColorStop(0, PANT_G); g.addColorStop(0.4, PANT); g.addColorStop(1, PANT_G);
      c.beginPath();
      c.moveTo(dx - 17, -150); c.lineTo(dx + 17, -150);
      c.lineTo(dx + 14.5, -22 - up); c.lineTo(dx - 14.5, -22 - up); c.closePath();
      c.fillStyle = g; c.fill(); c.strokeStyle = KON; c.lineWidth = 1.6; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(dx - 5, -140); c.lineTo(dx - 4, -30 - up); c.stroke();
      c.strokeStyle = 'rgba(20,40,90,0.35)'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(dx - 8, -80); c.quadraticCurveTo(dx, -76, dx + 8, -82); c.stroke();
      // ayakkabı
      var ax = dx + s * 4, ay = -up;
      c.beginPath();
      c.moveTo(ax - 17, ay - 4); c.quadraticCurveTo(ax - 18, ay - 24, ax - 4, ay - 24);
      c.quadraticCurveTo(ax + 10, ay - 22, ax + s * 6 + 14 * (s > 0 ? 1 : 0.7), ay - 10);
      c.quadraticCurveTo(ax + 22, ay - 6, ax + 20, ay - 2);
      c.lineTo(ax - 17, ay - 2); c.closePath();
      var sg = c.createLinearGradient(0, ay - 24, 0, ay);
      sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, '#dfe7f2');
      c.fillStyle = sg; c.fill(); c.strokeStyle = KON; c.lineWidth = 1.6; c.stroke();
      c.fillStyle = '#3b74c9';
      c.beginPath(); c.moveTo(ax - 8, ay - 20); c.quadraticCurveTo(ax + 2, ay - 12, ax + 12, ay - 8);
      c.lineTo(ax + 10, ay - 5); c.quadraticCurveTo(ax - 1, ay - 9, ax - 10, ay - 16); c.closePath(); c.fill();
      c.fillStyle = '#c9d6e8'; c.fillRect(ax - 18, ay - 4, 39, 4);
      c.strokeStyle = KON; c.lineWidth = 1.2; c.strokeRect(ax - 18, ay - 4, 39, 4);
    }
  }

  /* ---- gövde (krem tişört, ince lacivert + açık mavi çizgi) ---- */
  function govde(c, nefes) {
    var ust = -236 - nefes;
    c.beginPath();
    c.moveTo(-26, ust); c.quadraticCurveTo(0, ust + 6, 26, ust);
    c.quadraticCurveTo(38, ust + 2, 40, ust + 14);
    c.lineTo(37, -136); c.quadraticCurveTo(0, -129, -37, -136);
    c.lineTo(-40, ust + 14); c.quadraticCurveTo(-38, ust + 2, -26, ust); c.closePath();
    c.save(); c.fillStyle = KREM; c.fill(); c.clip();
    for (var yy = ust + 10, k = 0; yy < -132; yy += 8, k++) {
      c.strokeStyle = k % 2 ? AMAVI : LAC; c.lineWidth = 2.3;
      c.beginPath(); c.moveTo(-44, yy); c.quadraticCurveTo(0, yy + 4, 44, yy); c.stroke();
    }
    var g = c.createLinearGradient(-40, 0, 40, 0);
    g.addColorStop(0, 'rgba(90,70,40,0.28)'); g.addColorStop(0.3, 'rgba(255,255,255,0.08)');
    g.addColorStop(0.65, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(90,70,40,0.3)');
    c.fillStyle = g; c.fillRect(-45, ust - 5, 90, 115);
    // kıvrımlar
    c.strokeStyle = 'rgba(90,70,45,0.28)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-20, -165); c.quadraticCurveTo(-8, -158, 2, -160); c.stroke();
    c.beginPath(); c.moveTo(10, -175); c.quadraticCurveTo(20, -168, 28, -170); c.stroke();
    c.restore();
    c.strokeStyle = KON; c.lineWidth = 1.7; c.stroke();
    // yaka
    c.beginPath(); c.moveTo(-15, ust + 1); c.quadraticCurveTo(0, ust + 13, 15, ust + 1);
    c.strokeStyle = LAC; c.lineWidth = 3.4; c.stroke();
  }

  /* ---- baş ---- */
  function bas(c, t, poz, egim) {
    c.save(); c.translate(0, -258); c.rotate(egim); c.translate(0, 258);
    var hy = -300;
    // boyun
    c.fillStyle = TEN_G; c.fillRect(-9, -258, 18, 26);
    c.strokeStyle = KON; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(-9, -258); c.lineTo(-9, -236); c.moveTo(9, -258); c.lineTo(9, -236); c.stroke();
    // arka saç kütlesi
    var sg = c.createLinearGradient(0, hy - 58, 0, hy + 30);
    sg.addColorStop(0, SAC_A); sg.addColorStop(0.45, SAC); sg.addColorStop(1, SAC_G);
    c.fillStyle = sg; c.strokeStyle = KON; c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-46, hy + 14);
    c.bezierCurveTo(-60, hy - 30, -40, hy - 64, 2, hy - 62);
    c.bezierCurveTo(44, hy - 62, 60, hy - 28, 47, hy + 14);
    c.lineTo(38, hy + 6); c.lineTo(-38, hy + 6); c.closePath(); c.fill(); c.stroke();
    // kulaklar
    for (var s = -1; s <= 1; s += 2) {
      c.fillStyle = TEN; c.beginPath(); c.ellipse(s * 42, hy + 6, 7, 10, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(180,100,70,0.5)'; c.beginPath(); c.arc(s * 42, hy + 6, 4, s > 0 ? -1.2 : 1.9, s > 0 ? 1.2 : 4.3); c.stroke();
      c.strokeStyle = KON;
    }
    // yüz
    var fg = c.createRadialGradient(-10, hy - 2, 6, 0, hy + 6, 50);
    fg.addColorStop(0, TEN_A); fg.addColorStop(0.6, TEN); fg.addColorStop(1, TEN_G);
    c.fillStyle = fg;
    c.beginPath();
    c.moveTo(-40, hy - 10);
    c.bezierCurveTo(-42, hy + 24, -24, hy + 46, 0, hy + 47);
    c.bezierCurveTo(24, hy + 46, 42, hy + 24, 40, hy - 10);
    c.bezierCurveTo(38, hy - 44, -38, hy - 44, -40, hy - 10);
    c.closePath(); c.fill(); c.lineWidth = 1.7; c.stroke();
    // yanaklar
    for (s = -1; s <= 1; s += 2) {
      var yg = c.createRadialGradient(s * 24, hy + 22, 1, s * 24, hy + 22, 11);
      yg.addColorStop(0, 'rgba(250,130,130,0.55)'); yg.addColorStop(1, 'rgba(250,130,130,0)');
      c.fillStyle = yg; c.beginPath(); c.arc(s * 24, hy + 22, 11, 0, Math.PI * 2); c.fill();
    }
    // gözler
    var kirp = (t % 4.3) < 0.13;
    var sas = poz === 'saskin';
    for (s = -1; s <= 1; s += 2) {
      var gx = s * 16, gy = hy + 8;
      if (kirp) {
        c.strokeStyle = KON; c.lineWidth = 2.2;
        c.beginPath(); c.moveTo(gx - 9, gy + 1); c.quadraticCurveTo(gx, gy + 5, gx + 9, gy + 1); c.stroke();
      } else {
        var r = sas ? 1.12 : 1;
        c.fillStyle = '#ffffff'; c.strokeStyle = 'rgba(74,44,26,0.6)'; c.lineWidth = 1;
        c.beginPath(); c.ellipse(gx, gy, 9.5 * r, 10.5 * r, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        var ig = c.createRadialGradient(gx, gy + 3, 1, gx, gy + 1, 8);
        ig.addColorStop(0, '#c2843f'); ig.addColorStop(0.6, '#8a4f22'); ig.addColorStop(1, '#4a2510');
        c.fillStyle = ig; c.beginPath(); c.arc(gx + s * 0.5, gy + 1.2, 7.4, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#24120a'; c.beginPath(); c.arc(gx + s * 0.5, gy + 1.5, 3.6, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(gx - 2.4, gy - 2.2, 2.4, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(gx + 2.8, gy + 4, 1.2, 0, Math.PI * 2); c.fill();
        // üst kirpik çizgisi
        c.strokeStyle = '#3a2010'; c.lineWidth = 2.6;
        c.beginPath(); c.ellipse(gx, gy, 9.8 * r, 10.8 * r, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
        c.lineWidth = 1.6; c.beginPath();
        c.moveTo(gx + s * 8.6, gy - 5.5); c.lineTo(gx + s * 11.5, gy - 7.5); c.stroke();
      }
      // kaş
      c.strokeStyle = '#7a5032'; c.lineWidth = 2.6;
      var ky = gy - (sas ? 19 : 16);
      c.beginPath(); c.moveTo(gx - 7, ky + 2); c.quadraticCurveTo(gx, ky - 2, gx + 7, ky + 2); c.stroke();
    }
    // burun
    c.strokeStyle = 'rgba(170,100,70,0.8)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-2, hy + 21); c.quadraticCurveTo(1, hy + 24, 4, hy + 21); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.arc(0, hy + 17, 1.6, 0, Math.PI * 2); c.fill();
    // ağız
    c.strokeStyle = '#9a4a38'; c.lineWidth = 2;
    if (sas) {
      c.fillStyle = '#a5483c'; c.beginPath(); c.ellipse(2, hy + 34, 4, 5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (poz === 'sevin' || poz === 'alkis' || poz === 'buyuk') {
      c.fillStyle = '#b5493f';
      c.beginPath(); c.moveTo(-9, hy + 30); c.quadraticCurveTo(2, hy + 43, 12, hy + 29);
      c.quadraticCurveTo(2, hy + 33, -9, hy + 30); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-6, hy + 31); c.quadraticCurveTo(2, hy + 34, 9, hy + 30.5);
      c.lineTo(8, hy + 33); c.quadraticCurveTo(2, hy + 35, -5, hy + 33); c.closePath(); c.fill();
    } else {
      c.beginPath(); c.moveTo(-6, hy + 31); c.quadraticCurveTo(3, hy + 37, 10, hy + 29); c.stroke();
    }
    // ön perçem: yana taranmış sivri tutamlar
    percem(c, hy);
    c.restore();
  }

  var TUTAM = [ // kökx, uçx, uçy, genişlik
    [-34, -46, 12, 14], [-24, -40, 3, 16], [-12, -30, -2, 17], [0, -18, -4, 17],
    [12, -6, -5, 17], [22, 6, -7, 16], [31, 18, -7, 15], [39, 31, -3, 13], [45, 43, 8, 11]
  ];
  function percem(c, hy) {
    var g = c.createLinearGradient(0, hy - 62, 0, hy);
    g.addColorStop(0, SAC_A); g.addColorStop(0.5, SAC); g.addColorStop(1, SAC_G);
    c.strokeStyle = KON; c.lineWidth = 1.4;
    // taç
    c.fillStyle = g;
    c.beginPath(); c.moveTo(-44, hy - 6);
    c.bezierCurveTo(-50, hy - 46, -20, hy - 66, 8, hy - 62);
    c.bezierCurveTo(40, hy - 58, 54, hy - 30, 46, hy - 4);
    c.lineTo(-44, hy - 6); c.closePath(); c.fill();
    c.save(); c.beginPath(); c.ellipse(0, hy - 8, 50, 58, 0, 0, Math.PI * 2); c.clip();
    for (var i = 0; i < TUTAM.length; i++) {
      var T = TUTAM[i], kx = T[0], ux = T[1], uy = hy + T[2], w = T[3];
      var ky = hy - 50 + Math.abs(kx) * 0.25;
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(kx - w * 0.5 + 10, ky);
      c.bezierCurveTo(kx - w * 0.6, ky + 14, ux + 4, uy - 16, ux, uy);
      c.bezierCurveTo(ux + w * 0.5, uy - 12, kx + w * 0.8, ky + 10, kx + w * 0.6 + 10, ky - 2);
      c.closePath(); c.fill(); c.stroke();
      // parlama çizgisi
      c.strokeStyle = 'rgba(240,205,160,0.75)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(kx + 8, ky + 4); c.quadraticCurveTo(kx - 2, ky + 16, ux + w * 0.25, uy - 10); c.stroke();
      c.strokeStyle = KON; c.lineWidth = 1.4;
    }
    c.restore();
    c.strokeStyle = KON; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-46, hy + 4);
    c.bezierCurveTo(-60, hy - 30, -40, hy - 64, 2, hy - 62);
    c.bezierCurveTo(44, hy - 62, 60, hy - 28, 48, hy + 6); c.stroke();
    // yan saçlar (kulak üstü)
    for (var s = -1; s <= 1; s += 2) {
      c.fillStyle = g; c.beginPath();
      c.moveTo(s * 36, hy - 34); c.quadraticCurveTo(s * 52, hy - 14, s * 47, hy + 6);
      c.quadraticCurveTo(s * 44, hy - 2, s * 40, hy + 2); c.quadraticCurveTo(s * 40, hy - 14, s * 33, hy - 20);
      c.closePath(); c.fill(); c.stroke();
    }
    // tepe parıltısı
    c.strokeStyle = 'rgba(255,235,200,0.55)'; c.lineWidth = 4;
    c.beginPath(); c.arc(4, hy - 18, 40, -2.35, -1.35); c.stroke();
    // tepe tutamları
    c.fillStyle = SAC; c.strokeStyle = KON; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(-4, hy - 60); c.quadraticCurveTo(4, hy - 74, 14, hy - 70);
    c.quadraticCurveTo(8, hy - 66, 10, hy - 60); c.closePath(); c.fill(); c.stroke();
  }

  /* ---- poz tablosu: [solA, solB, sagA, sagB] ---- */
  function pozAci(poz, t) {
    var d = Math.sin(t * 6);
    switch (poz) {
      case 'sevin': return [2.55 + 0.12 * d, 0.35, 2.55 - 0.12 * d, 0.35];
      case 'saskin': return [0.7, 2.3, 0.7, 2.3];
      case 'alkis': var k = 0.18 * Math.abs(Math.sin(t * 7)); return [0.35 + k, -1.75, 0.35 + k, -1.75];
      case 'kes': return [0.2, 0.15, 1.6 + 0.9 * Math.sin(t * 5), 0.25];
      case 'buyuk': return [0.18, 0.2, 2.3 + 0.12 * Math.sin(t * 3.2), 0.5 + 0.25 * Math.sin(t * 3.2)];
      default: return [0.14 + 0.03 * d, 0.12, 0.14 - 0.03 * d, 0.12];
    }
  }

  function cizYerel(c, poz, t) {
    var nefes = Math.sin(t * 2.2) * 1.6;
    var zip = (poz === 'sevin') ? Math.abs(Math.sin(t * 5)) * 10 : 0;
    var egim = poz === 'saskin' ? -0.06 : (poz === 'buyuk' ? 0.05 * Math.sin(t * 1.5) : 0.03 * Math.sin(t * 1.3));
    var A = pozAci(poz, t);
    c.save(); c.translate(0, -zip);
    // gölge
    c.save(); c.translate(0, zip);
    c.fillStyle = 'rgba(40,30,60,' + (0.22 - zip * 0.01) + ')';
    c.beginPath(); c.ellipse(0, 0, 40 - zip, 7, 0, 0, Math.PI * 2); c.fill(); c.restore();
    bacaklar(c, 0);
    // arkadaki kol (sol) önce, gövde, sonra sağ kol önde
    kol(c, -33, -226 - nefes, -1, A[0], A[1], el);
    govde(c, nefes);
    bas(c, t, poz, egim);
    kol(c, 33, -226 - nefes, 1, A[2], A[3], el);
    c.restore();
  }

  var POZLAR = { bekle: 1, sevin: 1, saskin: 1, alkis: 1, kes: 1 };
  function ciz(ctx, x, y, boy, poz, zaman) {
    if (!ctx || !(boy > 0)) return;
    if (!POZLAR[poz]) poz = 'bekle';
    var k = boy / 360;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    try { cizYerel(ctx, poz, zaman || 0); } catch (e) {}
    ctx.restore();
  }
  function buyuk(ctx, x, y, boy, zaman) {
    if (!ctx || !(boy > 0)) return;
    var k = boy / 360;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    try { cizYerel(ctx, 'buyuk', zaman || 0); } catch (e) {}
    ctx.restore();
  }
  window.FEZACIZ = { ciz: ciz, buyuk: buyuk };
})();
