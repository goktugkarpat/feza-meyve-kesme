// Feza'nın 3B modelinden çıkarılmış hazır resimler (feza_poz_*.png). Yüklenirse FEZACIZ.ciz bunları kullanır; yoksa eski çizim.
(function () {
  'use strict';
  var POZLAR = ['bekle', 'sevin', 'saskin', 'alkis', 'kes'];
  var res = {}, kalan = POZLAR.length, hazir = false;
  // resimde ayak tabanı alttan bu oranda yukarıda; görünür beden yüksekliği tuvalin bu oranı
  var TABAN = 0.012, BEDEN = 0.926;
  POZLAR.forEach(function (p) {
    var im = new Image();
    im.onload = function () { res[p] = im; if (--kalan === 0) hazir = true; };
    im.onerror = function () { kalan = -99; };
    im.src = 'feza_poz_' + p + '.png';
  });

  var F = window.FEZACIZ = window.FEZACIZ || {};
  var eski = typeof F.ciz === 'function' ? F.ciz : null;
  var son = 'bekle', onceki = null, gecisBas = -1;

  function tekCiz(ctx, x, y, boy, poz, zaman, alfa) {
    var im = res[poz]; if (!im) return;
    var olcek = 1, zip = 0;
    if (poz === 'bekle') olcek = 1 + 0.012 * Math.sin(zaman * 2.2);
    if (poz === 'sevin') zip = Math.abs(Math.sin(zaman * 6)) * boy * 0.06;
    var h = boy / BEDEN * olcek, w = h * im.width / im.height;
    ctx.save();
    ctx.globalAlpha *= alfa;
    ctx.drawImage(im, x - w / 2, y - zip - h * (1 - TABAN), w, h);
    ctx.restore();
  }

  function ciz(ctx, x, y, boy, poz, zaman) {
    if (POZLAR.indexOf(poz) < 0) poz = 'bekle';
    zaman = zaman || 0;
    if (!hazir) { if (eski) return eski.apply(F, arguments); return; }
    if (poz !== son) { onceki = son; son = poz; gecisBas = zaman; }
    // yumuşak yer gölgesi
    ctx.save();
    var g = ctx.createRadialGradient(x, y, 0, x, y, boy * 0.24);
    g.addColorStop(0, 'rgba(0,0,0,0.28)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, boy * 0.24, boy * 0.05, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    var t = gecisBas < 0 ? 1 : (zaman - gecisBas) / 0.15;
    if (!(t >= 0) || t > 1) t = 1;
    if (t < 1 && onceki) tekCiz(ctx, x, y, boy, onceki, zaman, 1 - t);
    tekCiz(ctx, x, y, boy, poz, zaman, t);
  }
  F.ciz = ciz;
  F.resimHazir = function () { return hazir; };
})();
