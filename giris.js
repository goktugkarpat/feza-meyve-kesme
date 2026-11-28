/* Giriş ekranı canlı tuvali: meyve bahçesi + gökkuşağı + büyük Feza + süzülen meyveler. */
(function () {
  'use strict';
  var perde = document.getElementById('perde-baslik');
  var tuval = document.getElementById('giris-tuval');
  if (!perde || !tuval || !tuval.getContext) return;
  var ctx = tuval.getContext('2d');
  var zemin = document.createElement('canvas');
  var W = 0, H = 0, DPR = 1, bas = 0, son = 0;
  // 3B Feza resmi (öteki oyunumuzdaki onaylı model); yüklenemezse çizim yedeği kullanılır
  var kapak = new Image(), kapakHazir = false;
  kapak.onload = function () { kapakHazir = kapak.naturalWidth > 0; };
  kapak.src = 'feza_kapak.png';

  // sabit (titremesiz) meyve yerleşimi; tipler meyveler.js'ten
  // tanınır meyveler; Feza'nın çevresinde bir yay üzerinde sabit yuvalar
  var TIPLER = ['cilek', 'muz', 'portakal', 'karpuz', 'elma', 'ananas', 'uzum'];
  var MEYVE = [];
  for (var i = 0; i < TIPLER.length; i++) {
    MEYVE.push({ tip: TIPLER[i], yuva: i / (TIPLER.length - 1), faz: i * 1.7, hiz: 0.7 + (i % 3) * 0.15,
      boy: 0.92 + (i % 3) * 0.1 });
  }

  function yatayMi() { return W >= H; }

  function zeminCiz() {
    zemin.width = Math.round(W * DPR); zemin.height = Math.round(H * DPR);
    var g = zemin.getContext('2d');
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    var gok = g.createLinearGradient(0, 0, 0, H);
    gok.addColorStop(0, '#2FB4FF'); gok.addColorStop(0.55, '#8EE0FF'); gok.addColorStop(0.62, '#FFE58A');
    gok.addColorStop(1, '#FFC24D');
    g.fillStyle = gok; g.fillRect(0, 0, W, H);
    var m = Math.min(W, H);
    // güneş
    var gx = W * 0.86, gy = H * 0.14;
    var gp = g.createRadialGradient(gx, gy, 0, gx, gy, m * 0.28);
    gp.addColorStop(0, 'rgba(255,250,190,1)'); gp.addColorStop(0.35, 'rgba(255,226,90,0.9)'); gp.addColorStop(1, 'rgba(255,226,90,0)');
    g.fillStyle = gp; g.fillRect(0, 0, W, H);
    // gökkuşağı
    var renk = ['#FF3B5C', '#FF8A1F', '#FFD21F', '#3DDC5A', '#2FA8FF', '#7A5CFF'];
    var rx = W * 0.5, ry = H * 0.78, R0 = Math.max(W, H) * 0.62, kal = m * 0.035;
    g.lineWidth = kal;
    for (var k = 0; k < renk.length; k++) {
      g.strokeStyle = renk[k]; g.globalAlpha = 0.85;
      g.beginPath(); g.arc(rx, ry, R0 - k * kal, Math.PI, 0); g.stroke();
    }
    g.globalAlpha = 1;
    // bulutlar
    function bulut(x, y, s) {
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.arc(x, y, s, 0, 7); g.arc(x + s, y - s * 0.4, s * 1.2, 0, 7); g.arc(x + s * 2.1, y, s * 0.95, 0, 7); g.fill();
    }
    bulut(W * 0.08, H * 0.12, m * 0.045); bulut(W * 0.55, H * 0.08, m * 0.035);
    // tepeler
    function tepe(y0, renk1, renk2, gen, kay) {
      var tg = g.createLinearGradient(0, y0 - gen, 0, H);
      tg.addColorStop(0, renk1); tg.addColorStop(1, renk2);
      g.fillStyle = tg; g.strokeStyle = '#1E6B2A'; g.lineWidth = Math.max(3, m * 0.006);
      g.beginPath(); g.moveTo(0, H);
      for (var x = 0; x <= W + 20; x += 20) g.lineTo(x, y0 - Math.sin(x / W * Math.PI * 2 + kay) * gen);
      g.lineTo(W, H); g.closePath(); g.fill(); g.stroke();
    }
    tepe(H * 0.7, '#6FE05A', '#2FA83A', H * 0.04, 0.6);
    // meyve ağaçları
    function agac(x, y, s, meyveRenk) {
      g.lineWidth = Math.max(3, s * 0.08); g.strokeStyle = '#3A2410';
      g.fillStyle = '#8A5A2B'; g.fillRect(x - s * 0.12, y - s * 0.9, s * 0.24, s * 0.9); g.strokeRect(x - s * 0.12, y - s * 0.9, s * 0.24, s * 0.9);
      g.fillStyle = '#2EC44A'; g.strokeStyle = '#17652A';
      g.beginPath(); g.arc(x, y - s * 1.25, s * 0.62, 0, 7); g.arc(x - s * 0.45, y - s * 1.0, s * 0.42, 0, 7); g.arc(x + s * 0.45, y - s * 1.0, s * 0.42, 0, 7); g.fill(); g.stroke();
      g.fillStyle = meyveRenk; g.strokeStyle = '#5A1020'; g.lineWidth = Math.max(2, s * 0.04);
      var yer = [[-0.3, -1.3], [0.25, -1.45], [0.4, -1.0], [-0.45, -0.95], [0.02, -1.05]];
      for (var j = 0; j < yer.length; j++) { g.beginPath(); g.arc(x + yer[j][0] * s, y + yer[j][1] * s, s * 0.1, 0, 7); g.fill(); g.stroke(); }
    }
    var s = m * 0.16;
    agac(W * 0.06, H * 0.74, s, '#FF3048'); agac(W * 0.94, H * 0.73, s * 1.1, '#FF9A1F');
    agac(W * 0.66, H * 0.71, s * 0.75, '#FFD21F');
    tepe(H * 0.82, '#4FD04A', '#1F8A30', H * 0.03, 2.2);
    // çiçekler (sabit desen)
    var cr = ['#FF4D79', '#FFD43B', '#FFFFFF', '#B06CFF'];
    for (var c = 0; c < 26; c++) {
      var cx = ((c * 0.383) % 1) * W, cy = H * (0.86 + ((c * 0.57) % 1) * 0.12), r = m * 0.009;
      g.fillStyle = cr[c % 4];
      for (var p = 0; p < 5; p++) { g.beginPath(); g.arc(cx + Math.cos(p * 1.256) * r, cy + Math.sin(p * 1.256) * r, r * 0.8, 0, 7); g.fill(); }
      g.fillStyle = '#FF9F1C'; g.beginPath(); g.arc(cx, cy, r * 0.6, 0, 7); g.fill();
    }
  }

  function boyutla() {
    var w = tuval.clientWidth || window.innerWidth, h = tuval.clientHeight || window.innerHeight;
    DPR = Math.min(2, window.devicePixelRatio || 1);
    if (w === W && h === H && tuval.width === Math.round(w * DPR)) return;
    W = w; H = h;
    tuval.width = Math.round(W * DPR); tuval.height = Math.round(H * DPR);
    zeminCiz();
  }

  function kare(ms) {
    if (perde.classList.contains('gizli')) { son = 0; setTimeout(function () { requestAnimationFrame(kare); }, 400); return; }
    requestAnimationFrame(kare);
    if (!bas) bas = ms;
    var t = (ms - bas) / 1000;
    try {
      boyutla();
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(zemin, 0, 0, W, H);
      var m = Math.min(W, H), yat = yatayMi();
      // Feza: yatayda solda, dikeyde üst-ortada
      var kartSol = yat ? W * 0.555 : W;           // başlık kartının sol sınırı
      var kk = perde.querySelector('.kart-kutu');
      if (kk && kk.getBoundingClientRect) { var kr = kk.getBoundingClientRect(); if (kr.width > 0 && kr.left > kartSol) kartSol = kr.left - 12; }
      var fx = yat ? kartSol * 0.5 : W * 0.5;
      var fy = yat ? H * 0.93 : H * 0.53;
      var fboy = yat ? H * 0.6 : H * 0.36;
      if (kapakHazir) {   // resim: biraz daha büyük, yine kartla çakışmadan
        var oran = kapak.naturalWidth / kapak.naturalHeight;
        fboy = yat ? Math.min(H * 0.72, (fx - m * 0.02) * 2 / oran) : H * 0.4;
        if (!yat) fy = H * 0.55;
      }
      // ayak altı yumuşak gölge
      ctx.save(); ctx.translate(fx, fy); ctx.scale(1, 0.18);
      var gol = ctx.createRadialGradient(0, 0, 0, 0, 0, fboy * 0.24);
      gol.addColorStop(0, 'rgba(20,70,20,0.38)'); gol.addColorStop(1, 'rgba(20,70,20,0)');
      ctx.fillStyle = gol; ctx.beginPath(); ctx.arc(0, 0, fboy * 0.24, 0, 7); ctx.fill(); ctx.restore();
      // süzülen meyveler: Feza'nın başı ve omuzları çevresinde bir yay; yüz/gövde üstünden geçmez
      var rTemel = m * (yat ? 0.055 : 0.06);
      var ycx = fx, ycy = fy - fboy * 0.55;
      var yrx = yat ? Math.min(fboy * 0.66, fx - rTemel * 1.05)
                    : Math.min(fboy * 0.62, W * 0.5 - rTemel * 1.2);
      yrx = Math.max(yrx, fboy * 0.3);
      // sağda kaldırılmış kol var: o yandaki meyveler daha dışarıda (başlık kartına değmeden)
      var yrxSag = yat ? Math.max(yrx, Math.min(fboy * 0.85, kartSol - fx - rTemel * 1.2)) : yrx;
      var yry = Math.max(fboy * 0.6, ycy - rTemel * 1.15);   // tepesi ekranın üstüne kadar: baştan uzak
      function meyveler(on) {
        if (!on) return;
        if (!(window.MEYVELER && MEYVELER.cizButun)) return;
        for (var i = 0; i < MEYVE.length; i++) {
          var mv = MEYVE[i];
          // yay: soldaki kalçadan başın üstünden sağdaki kalçaya (π+0.45 .. 2π-0.45 ... biraz aşağı uzar)
          var a = Math.PI - 0.35 + mv.yuva * (Math.PI + 0.7) + Math.sin(t * mv.hiz * 0.6 + mv.faz) * 0.07;
          // köşeli elips (süperelips): çaprazlarda da baştan/kaldırılmış koldan uzak dursun
          var ca = Math.cos(a), sa = Math.sin(a);
          var x = ycx + (ca < 0 ? -1 : 1) * Math.pow(Math.abs(ca), 0.65) * (ca < 0 ? yrx : yrxSag);
          var y = ycy + (sa < 0 ? -1 : 1) * Math.pow(Math.abs(sa), 0.65) * yry;
          y += Math.sin(t * 1.4 + mv.faz) * m * 0.012;
          try {
            MEYVELER.cizButun(ctx, { tip: mv.tip, x: x, y: y, r: rTemel * mv.boy, aci: Math.sin(t * 0.8 + mv.faz) * 0.35 }, t);
          } catch (e) { /* bilinmeyen tip: atla */ }
        }
      }
      meyveler(false);
      if (kapakHazir) {
        // hafif nefes/yaylanma: ayaklar yerde, ölçek ±%1,5
        var nf = 1 + 0.015 * Math.sin(t * 2.2);
        var ch = fboy * nf, cw = ch * kapak.naturalWidth / kapak.naturalHeight;
        ctx.drawImage(kapak, fx - cw / 2, fy - ch + fboy * 0.01, cw, ch);
      } else if (window.FEZACIZ && FEZACIZ.buyuk) {
        try { FEZACIZ.buyuk(ctx, fx, fy, fboy, t); } catch (e2) { /* yoksa boş geç */ }
      }
      meyveler(true);
    } catch (e3) { /* giriş tuvali oyunu asla bozmasın */ }
  }

  window.addEventListener('resize', function () { W = 0; });
  requestAnimationFrame(kare);
})();
