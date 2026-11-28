(function (global) {
  'use strict';

  var IZ_TIPLERI = ['gokkusagi', 'ates'];

  var IZ_OMUR = 0.26;
  var LEKE_OMUR = 7.5;
  var MAX_AKTIF_IZ = 3;
  var MAX_SOLAN_IZ = 6;
  var MAX_NOKTA_IZ = 20;
  var MAX_LEKELER = 12;
  var MAX_KESIKLER = 16;
  var MAX_PARCACIK = 260;
  var MAX_HALKALAR = 20;
  var MAX_KOMBOLAR = 10;
  var MAX_KONFETI = 170;

  var DONDURMA_RENKLER = ['#FF6FAE', '#FFD84D', '#6FE0FF', '#9CF08A', '#C69CFF', '#FF8A5C', '#FFFFFF'];
  var ATES_RENKLER = ['#FF5A1F', '#FF7A1A', '#FFA62B', '#FFD23F'];

  function cokRenkListesi(ozelTip) {
    if (ozelTip === 'gokkusagi') { return GOKKUSAGI_RENKLER; }
    if (ozelTip === 'dondurma') { return DONDURMA_RENKLER; }
    if (ozelTip === 'hediye') { return KONFETI_RENKLER; }
    return null;
  }
  var MAX_UCAN_DAMLA = 28;

  var GOKKUSAGI_RENKLER = [
    '#FF4F8B',
    '#FF9233',
    '#FFE047',
    '#5CE68A',
    '#3EC8FF',
    '#B89AF8'
  ];

  var KONFETI_RENKLER = [
    '#FF4F8B',
    '#FFD43B',
    '#4CE08A',
    '#3EC8FF',
    '#B89AF8',
    '#FF8844',
    '#A9E880',
    '#FF75B5'
  ];

  var aktifIzTip = 'gokkusagi';
  var icZaman = 0;
  var sonVw = 1024;
  var sonVh = 768;

  var aktifIzler = {};
  var aktifAnahtarlar = [];
  var solanIzler = [];

  var lekeler = [];
  var kesikler = [];
  var parcaciklar = [];
  var halkalar = [];
  var kombolar = [];
  var konfetiler = [];
  var ucanDamlalar = [];

  // Yeniden kullanilan egri tamponlari (GC azaltimi)
  var egriX = new Float64Array(64);
  var egriY = new Float64Array(64);
  var egriCan = new Float64Array(64);
  var egriW = new Float64Array(64);
  var normX = new Float64Array(64);
  var normY = new Float64Array(64);

  function clamp(v, min, max) {
    return v < min ? min : (v > max ? max : v);
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(arr) {
    return arr[(Math.random() * arr.length) | 0];
  }

  function kompaktEt(dizi, silKontrol) {
    var yaz = 0;
    var i;
    for (i = 0; i < dizi.length; i++) {
      if (!silKontrol(dizi[i])) {
        dizi[yaz++] = dizi[i];
      }
    }
    dizi.length = yaz;
  }

  function parcacikEkle(p) {
    if (parcaciklar.length >= MAX_PARCACIK) {
      parcaciklar.shift();
    }
    parcaciklar.push(p);
  }

  function halkaEkle(h) {
    if (halkalar.length >= MAX_HALKALAR) {
      halkalar.shift();
    }
    halkalar.push(h);
  }

  // --- Iz Secimi & Nokta Yonetimi ---

  function izSec(id) {
    if (IZ_TIPLERI.indexOf(id) !== -1) {
      aktifIzTip = id;
    }
    return aktifIzTip;
  }

  function izAl() {
    return aktifIzTip;
  }

  function enEskiBayatAnahtariBul() {
    var i;
    var enEski = null;
    var enBuyukYas = 0;
    for (i = 0; i < aktifAnahtarlar.length; i++) {
      var k = aktifAnahtarlar[i];
      var iz = aktifIzler[k];
      if (!iz || iz.noktalar.length === 0) {
        return k;
      }
      var sonNokta = iz.noktalar[iz.noktalar.length - 1];
      if (sonNokta.yas > 0.22 && sonNokta.yas > enBuyukYas) {
        enBuyukYas = sonNokta.yas;
        enEski = k;
      }
    }
    return enEski;
  }

  function izSolmayaAl(anahtar) {
    var iz = aktifIzler[anahtar];
    if (iz) {
      if (iz.noktalar.length >= 2) {
        if (solanIzler.length >= MAX_SOLAN_IZ) {
          solanIzler.shift();
        }
        solanIzler.push(iz);
      }
      delete aktifIzler[anahtar];
    }
    var idx = aktifAnahtarlar.indexOf(anahtar);
    if (idx !== -1) {
      aktifAnahtarlar.splice(idx, 1);
    }
  }

  function izKivilcimUret(x, y, vx, vy, tip) {
    var hizAci = Math.atan2(vy, vx);
    var yanAci = hizAci + (Math.random() < 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5);
    var surukle = rand(18, 65);
    var pvX = Math.cos(yanAci) * surukle + vx * 0.08 + rand(-18, 18);
    var pvY = Math.sin(yanAci) * surukle + vy * 0.08 + rand(-18, 18);

    if (tip === 'gokkusagi') {
      parcacikEkle({
        tur: Math.random() < 0.65 ? 'yildiz4' : 'yildiz5',
        x: x + rand(-6, 6),
        y: y + rand(-6, 6),
        vx: pvX,
        vy: pvY,
        yercekimi: 30,
        surutme: 0.94,
        boyut: rand(5.5, 10.5),
        aci: rand(0, Math.PI * 2),
        donus: rand(-5, 5),
        renk: pick(GOKKUSAGI_RENKLER),
        yas: 0,
        omur: rand(0.32, 0.52)
      });
    } else if (tip === 'ates') {
      if (Math.random() < 0.62) {
        parcacikEkle({
          tur: 'alev',
          x: x + rand(-7, 7),
          y: y + rand(-7, 7),
          vx: pvX * 0.45,
          vy: pvY * 0.35 - rand(50, 110),
          yercekimi: -80,
          surutme: 0.93,
          boyut: rand(9, 15),
          aci: 0,
          donus: 0,
          renk: pick(ATES_RENKLER),
          yas: 0,
          omur: rand(0.32, 0.52)
        });
      } else {
        parcacikEkle({
          tur: 'yildiz4',
          x: x + rand(-6, 6),
          y: y + rand(-6, 6),
          vx: pvX * 1.2,
          vy: pvY * 1.2 - 30,
          yercekimi: 160,
          surutme: 0.94,
          boyut: rand(4.5, 8),
          aci: rand(0, Math.PI * 2),
          donus: rand(-6, 6),
          renk: pick(['#FFE45E', '#FFF3B0', '#FFA62B']),
          yas: 0,
          omur: rand(0.3, 0.5)
        });
      }
    } else if (tip === 'yildiz') {
      var yildizRenk = Math.random() < 0.55 ? '#FFE055' : (Math.random() < 0.6 ? '#FFF3B0' : '#FFB940');
      parcacikEkle({
        tur: Math.random() < 0.5 ? 'yildiz4' : 'yildiz5',
        x: x + rand(-7, 7),
        y: y + rand(-7, 7),
        vx: pvX * 0.9,
        vy: pvY * 0.9 - 10,
        yercekimi: 18,
        surutme: 0.94,
        boyut: rand(6, 12),
        aci: rand(0, Math.PI * 2),
        donus: rand(-6, 6),
        renk: yildizRenk,
        yas: 0,
        omur: rand(0.35, 0.58)
      });
    } else if (tip === 'kalp') {
      var kalpRenk = pick(['#FF4D94', '#FF7EB8', '#FFB3D9', '#FF6B9E']);
      parcacikEkle({
        tur: Math.random() < 0.72 ? 'kalp' : 'yildiz4',
        x: x + rand(-8, 8),
        y: y + rand(-8, 8),
        vx: pvX * 0.75,
        vy: pvY * 0.6 - rand(32, 68),
        yercekimi: -16,
        surutme: 0.95,
        boyut: rand(6.5, 11.5),
        aci: rand(-0.45, 0.45),
        donus: rand(-1.8, 1.8),
        renk: kalpRenk,
        yas: 0,
        omur: rand(0.42, 0.66)
      });
    } else if (tip === 'simsek') {
      if (Math.random() < 0.58) {
        parcacikEkle({
          tur: 'simsek_ark',
          x: x + rand(-8, 8),
          y: y + rand(-8, 8),
          vx: pvX * 1.15,
          vy: pvY * 1.15,
          yercekimi: 0,
          surutme: 0.9,
          boyut: rand(13, 22),
          aci: hizAci + rand(-1.3, 1.3),
          donus: rand(-2, 2),
          renk: Math.random() < 0.65 ? '#48ECFF' : '#FFE854',
          tohum: Math.random() * 100,
          yas: 0,
          omur: rand(0.16, 0.28)
        });
      } else {
        parcacikEkle({
          tur: 'yildiz4',
          x: x + rand(-6, 6),
          y: y + rand(-6, 6),
          vx: pvX * 1.1,
          vy: pvY * 1.1,
          yercekimi: 10,
          surutme: 0.92,
          boyut: rand(5, 9),
          aci: rand(0, Math.PI),
          donus: rand(-7, 7),
          renk: Math.random() < 0.5 ? '#7BF4FF' : '#FFE854',
          yas: 0,
          omur: rand(0.24, 0.4)
        });
      }
    } else {
      // 'cicek' - mercan pembe (#FF7EB3) ve gunes altini (#FFD452) bahce cicegi ve polen isiltilari
      if (Math.random() < 0.64) {
        var cicekRenk = pick(['#FF7EB3', '#FFA6CC', '#FFD452', '#FFE89E', '#FF8FB8']);
        parcacikEkle({
          tur: 'cicek',
          x: x + rand(-8, 8),
          y: y + rand(-8, 8),
          vx: pvX * 0.82,
          vy: pvY * 0.82 - rand(10, 26),
          yercekimi: 16,
          surutme: 0.94,
          boyut: rand(6.5, 11.5),
          aci: rand(0, Math.PI * 2),
          donus: rand(-4.5, 4.5),
          renk: cicekRenk,
          yas: 0,
          omur: rand(0.40, 0.65)
        });
      } else {
        var polenRenk = pick(['#FFD452', '#FFE97D', '#FFF3B0', '#FFB3D1']);
        parcacikEkle({
          tur: 'polen_toz',
          x: x + rand(-7, 7),
          y: y + rand(-7, 7),
          vx: pvX * 0.92,
          vy: pvY * 0.92 - 14,
          yercekimi: -8,
          surutme: 0.94,
          boyut: rand(4.5, 8.5),
          aci: rand(0, Math.PI * 2),
          donus: rand(-4, 4),
          renk: polenRenk,
          yas: 0,
          omur: rand(0.34, 0.56)
        });
      }
    }
  }

  function izNoktaEkle(pointerId, x, y) {
    if (!isFinite(x) || !isFinite(y)) {
      return;
    }
    var anahtar = String(pointerId == null ? '0' : pointerId);
    var iz = aktifIzler[anahtar];

    if (!iz) {
      if (aktifAnahtarlar.length >= MAX_AKTIF_IZ) {
        var bayat = enEskiBayatAnahtariBul();
        if (bayat !== null) {
          izSolmayaAl(bayat);
        } else {
          return;
        }
      }
      iz = {
        anahtar: anahtar,
        tip: aktifIzTip,
        noktalar: [],
        kivilcimMesafe: 0
      };
      aktifIzler[anahtar] = iz;
      aktifAnahtarlar.push(anahtar);
    } else {
      iz.tip = aktifIzTip;
    }

    var noktalar = iz.noktalar;
    if (noktalar.length > 0) {
      var son = noktalar[noktalar.length - 1];
      // Ayni parmak kimligi cok uzun duraklama sonrasi tekrar geldiyse sicrama cizgisi cizme
      if (son.yas > 0.16) {
        izSolmayaAl(anahtar);
        izNoktaEkle(pointerId, x, y);
        return;
      }
      var dx = x - son.x;
      var dy = y - son.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 2.5) {
        son.yas = 0;
        return;
      }
      iz.kivilcimMesafe += dist;
      var adimEsik = iz.tip === 'simsek' ? 16 : 13;
      if (iz.kivilcimMesafe >= adimEsik) {
        var uretimSayi = Math.min(3, (iz.kivilcimMesafe / adimEsik) | 0);
        iz.kivilcimMesafe -= uretimSayi * adimEsik;
        var s;
        for (s = 0; s < uretimSayi; s++) {
          var t = (s + 1) / (uretimSayi + 1);
          izKivilcimUret(son.x + dx * t, son.y + dy * t, dx * 4.5, dy * 4.5, iz.tip);
        }
      }
    } else {
      izKivilcimUret(x, y, 0, -25, iz.tip);
    }

    if (noktalar.length >= MAX_NOKTA_IZ) {
      noktalar.shift();
    }
    noktalar.push({ x: x, y: y, yas: 0 });
  }

  function izTemizle(pointerId) {
    var anahtar = String(pointerId == null ? '0' : pointerId);
    if (aktifIzler[anahtar]) {
      izSolmayaAl(anahtar);
    }
  }

  // --- Meyve Kesim & Ozel Patlamalar ---

  function lekeOlustur(x, y, kesikAci, suRenk, ozelTip) {
    var anaOlcek = (ozelTip === 'dev_karpuz' ? 1.55 : (ozelTip === 'gokkusagi' || ozelTip === 'dondurma' || ozelTip === 'hediye' || ozelTip === 'ates' ? 1.25 : 1.0)) * 1.15;
    var cokRenk = cokRenkListesi(ozelTip);
    var loblar = [];
    var i;
    var lobSayi = 6;
    for (i = 0; i < lobSayi; i++) {
      var a = (i / lobSayi) * Math.PI * 2 + rand(-0.3, 0.3);
      var uz = rand(5, 19) * anaOlcek;
      loblar.push({
        dx: Math.cos(a) * uz,
        dy: Math.sin(a) * uz,
        r: rand(12, 24) * anaOlcek,
        renk: cokRenk ? cokRenk[i % cokRenk.length] : suRenk
      });
    }

    var uydu = [];
    var uyduSayi = 8;
    for (i = 0; i < uyduSayi; i++) {
      var cift = i % 2 === 0 ? kesikAci : kesikAci + Math.PI;
      var sa = (i < 5 ? cift + rand(-0.65, 0.65) : rand(0, Math.PI * 2));
      var dist = rand(24, 58) * anaOlcek;
      uydu.push({
        dx: Math.cos(sa) * dist,
        dy: Math.sin(sa) * dist,
        r: rand(3.2, 8.5) * anaOlcek,
        renk: cokRenk ? cokRenk[i % cokRenk.length] : suRenk
      });
    }

    if (lekeler.length >= MAX_LEKELER) {
      lekeler.shift();
    }
    // Kalabalik olunca en eski lekeler yumusakca soner (camurlu bulut olmasin)
    var ki;
    for (ki = 0; ki < lekeler.length - 8; ki++) {
      lekeler[ki].yas = Math.max(lekeler[ki].yas, lekeler[ki].omur * 0.8);
    }

    lekeler.push({
      x: x,
      y: y,
      anaR: rand(18, 25) * anaOlcek,
      renk: ozelTip === 'buz' ? '#9EEBFF' : (ozelTip === 'kopuk' ? '#B3F0FF' : (ozelTip === 'ates' ? '#FF7A1A' : suRenk)),
      ozelTip: ozelTip || null,
      cokRenk: !!cokRenk,
      loblar: loblar,
      uydu: uydu,
      yas: 0,
      omur: LEKE_OMUR
    });
  }

  function kesimPatlat(x, y, kesikAci, suRenk, ozelTip) {
    if (!isFinite(x) || !isFinite(y)) {
      return;
    }
    var aci = isFinite(kesikAci) ? kesikAci : 0;
    var renk = suRenk || '#FF5E7E';

    // 1. Arka plan meyve suyu lekesi
    lekeOlustur(x, y, aci, renk, ozelTip);

    // 2. Keskin beyaz kilic parlamasi (kopukte yok: ortada yapay cizgi kalmasin)
    var atesKesik = aktifIzTip === 'ates' || ozelTip === 'ates';
    if (kesikler.length >= MAX_KESIKLER) {
      kesikler.shift();
    }
    if (ozelTip !== 'kopuk') kesikler.push({
      ates: atesKesik,
      x: x,
      y: y,
      aci: aci,
      boy: ozelTip === 'dev_karpuz' ? 215 : (ozelTip === 'dondurma_topu' ? 120 : 170),
      kalinlik: ozelTip === 'dev_karpuz' ? 20 : 15,
      renk: ozelTip === 'gokkusagi' ? '#FF75B5' : (ozelTip === 'buz' ? '#7CE8FF' : (ozelTip === 'ates' ? '#FF8A1F' : renk)),
      cakimR: ozelTip === 'dev_karpuz' ? 95 : (ozelTip === 'dondurma_topu' ? 52 : 70),
      yas: 0,
      omur: atesKesik ? 0.38 : 0.24
    });
    if (atesKesik) {
      // Alevli kilic: kesim cizgisi boyunca kivilcimlar
      var ak;
      for (ak = -3; ak <= 3; ak++) {
        izKivilcimUret(x + Math.cos(aci) * ak * 26, y + Math.sin(aci) * ak * 26, Math.cos(aci) * 160, Math.sin(aci) * 160 - 60, 'ates');
      }
    }

    // 2b. Her kesimde renkli genisleyen halka
    halkaEkle({ x: x, y: y, r0: 14, r1: ozelTip === 'dondurma_topu' ? 62 : 84, renk: renk, kalinlik: 6, yas: 0, omur: 0.34 });

    // 3. 18-22 yonlu parlak meyve suyu damlacigi + sis kivilcimlari
    var damlaSayi = ozelTip === 'dev_karpuz' ? 22 : (ozelTip === 'dondurma_topu' ? 12 : 18);
    var cokRenkD = cokRenkListesi(ozelTip);
    var i;
    for (i = 0; i < damlaSayi; i++) {
      var tabanAci;
      if (i < damlaSayi * 0.62) {
        tabanAci = (i % 2 === 0 ? aci : aci + Math.PI) + rand(-0.62, 0.62);
      } else {
        tabanAci = rand(0, Math.PI * 2);
      }
      var hiz = rand(140, 440) * (ozelTip === 'dev_karpuz' ? 1.22 : 1);
      var damlaRenk = cokRenkD ? pick(cokRenkD) : (ozelTip === 'ates' ? pick(ATES_RENKLER) : renk);
      parcacikEkle({
        tur: 'damla',
        x: x + Math.cos(tabanAci) * rand(4, 14),
        y: y + Math.sin(tabanAci) * rand(4, 14),
        vx: Math.cos(tabanAci) * hiz,
        vy: Math.sin(tabanAci) * hiz - rand(40, 120),
        yercekimi: 640,
        surutme: 0.98,
        boyut: i < 5 ? rand(11, 16) : rand(6, 12),
        aci: tabanAci,
        donus: 0,
        renk: damlaRenk,
        yas: 0,
        omur: rand(0.45, 0.78)
      });
    }

    var sisSayi = ozelTip === 'dondurma_topu' ? 5 : 8;
    for (i = 0; i < sisSayi; i++) {
      var sa = rand(0, Math.PI * 2);
      var sh = rand(70, 230);
      parcacikEkle({
        tur: Math.random() < 0.65 ? 'yildiz4' : 'polen_toz',
        x: x + rand(-10, 10),
        y: y + rand(-10, 10),
        vx: Math.cos(sa) * sh,
        vy: Math.sin(sa) * sh - 35,
        yercekimi: 140,
        surutme: 0.94,
        boyut: rand(5, 9.5),
        aci: rand(0, Math.PI * 2),
        donus: rand(-5, 5),
        renk: cokRenkD ? pick(cokRenkD) : (Math.random() < 0.45 ? '#FFFFFF' : renk),
        yas: 0,
        omur: rand(0.32, 0.56)
      });
    }

    // 4. Ozel meyve ekstra patlamalari
    if (ozelTip === 'hediye') {
      hediyePatlat(x, y);
    } else if (ozelTip === 'dondurma') {
      halkaEkle({ x: x, y: y, r0: 16, r1: 130, renk: '#FF6FAE', kalinlik: 8, yas: 0, omur: 0.46 });
      halkaEkle({ x: x, y: y, r0: 10, r1: 96, renk: '#FFF1C9', kalinlik: 5, yas: 0, omur: 0.38 });
      for (i = 0; i < 18; i++) {
        var dda = (i / 18) * Math.PI * 2 + rand(-0.15, 0.15);
        var ddh = rand(170, 330);
        parcacikEkle({
          tur: i % 3 === 0 ? 'kalp' : 'serpinti',
          x: x, y: y,
          vx: Math.cos(dda) * ddh,
          vy: Math.sin(dda) * ddh - 60,
          yercekimi: 300,
          surutme: 0.95,
          boyut: i % 3 === 0 ? rand(9, 13) : rand(8, 12),
          aci: rand(0, Math.PI * 2),
          donus: rand(-7, 7),
          renk: DONDURMA_RENKLER[i % DONDURMA_RENKLER.length],
          yas: 0,
          omur: rand(0.6, 0.95)
        });
      }
    } else if (ozelTip === 'dondurma_topu') {
      for (i = 0; i < 8; i++) {
        var dta = rand(0, Math.PI * 2);
        var dth = rand(120, 250);
        parcacikEkle({
          tur: 'serpinti',
          x: x, y: y,
          vx: Math.cos(dta) * dth,
          vy: Math.sin(dta) * dth - 50,
          yercekimi: 320,
          surutme: 0.95,
          boyut: rand(7, 10),
          aci: rand(0, Math.PI * 2),
          donus: rand(-7, 7),
          renk: DONDURMA_RENKLER[i % DONDURMA_RENKLER.length],
          yas: 0,
          omur: rand(0.5, 0.8)
        });
      }
    } else if (ozelTip === 'ates') {
      halkaEkle({ x: x, y: y, r0: 18, r1: 140, renk: '#FF7A1A', kalinlik: 9, yas: 0, omur: 0.46 });
      halkaEkle({ x: x, y: y, r0: 10, r1: 100, renk: '#FFD23F', kalinlik: 5, yas: 0, omur: 0.38 });
      for (i = 0; i < 20; i++) {
        var aa = (i / 20) * Math.PI * 2 + rand(-0.12, 0.12);
        var ah = rand(150, 320);
        var alevMi = i % 2 === 0;
        parcacikEkle({
          tur: alevMi ? 'alev' : 'yildiz4',
          x: x, y: y,
          vx: Math.cos(aa) * ah,
          vy: Math.sin(aa) * ah - 50,
          yercekimi: alevMi ? -60 : 200,
          surutme: 0.93,
          boyut: alevMi ? rand(12, 19) : rand(6, 10),
          aci: rand(0, Math.PI * 2),
          donus: rand(-6, 6),
          renk: alevMi ? pick(ATES_RENKLER) : pick(['#FFE45E', '#FFF3B0']),
          yas: 0,
          omur: rand(0.5, 0.8)
        });
      }
    } else if (ozelTip === 'gokkusagi') {
      halkaEkle({ x: x, y: y, r0: 16, r1: 115, renk: '#FF5992', kalinlik: 7, yas: 0, omur: 0.42 });
      halkaEkle({ x: x, y: y, r0: 10, r1: 86, renk: '#42D4FF', kalinlik: 5, yas: 0, omur: 0.36 });
      for (i = 0; i < 14; i++) {
        var ga = (i / 14) * Math.PI * 2 + rand(-0.15, 0.15);
        var gh = rand(180, 340);
        parcacikEkle({
          tur: 'yildiz5',
          x: x,
          y: y,
          vx: Math.cos(ga) * gh,
          vy: Math.sin(ga) * gh - 45,
          yercekimi: 220,
          surutme: 0.95,
          boyut: rand(8, 14),
          aci: rand(0, Math.PI * 2),
          donus: rand(-6, 6),
          renk: GOKKUSAGI_RENKLER[i % GOKKUSAGI_RENKLER.length],
          yas: 0,
          omur: rand(0.55, 0.85)
        });
      }
    } else if (ozelTip === 'buz') {
      halkaEkle({ x: x, y: y, r0: 14, r1: 105, renk: '#8EEBFF', kalinlik: 6, yas: 0, omur: 0.4 });
      for (i = 0; i < 14; i++) {
        var ba = (i / 14) * Math.PI * 2 + rand(-0.2, 0.2);
        var bh = rand(130, 300);
        var karMi = i % 2 === 0;
        parcacikEkle({
          tur: karMi ? 'kar' : 'kristal',
          x: x + rand(-8, 8),
          y: y + rand(-8, 8),
          vx: Math.cos(ba) * bh,
          vy: Math.sin(ba) * bh - 30,
          yercekimi: karMi ? 85 : 320,
          surutme: 0.95,
          boyut: rand(7.5, 13.5),
          aci: rand(0, Math.PI * 2),
          donus: rand(-4.5, 4.5),
          renk: karMi ? '#FFFFFF' : '#7CE8FF',
          yas: 0,
          omur: rand(0.55, 0.92)
        });
      }
    } else if (ozelTip === 'dev_karpuz') {
      halkaEkle({ x: x, y: y, r0: 20, r1: 155, renk: '#FFD84D', kalinlik: 9, yas: 0, omur: 0.48 });
      halkaEkle({ x: x, y: y, r0: 12, r1: 112, renk: '#FFF4A8', kalinlik: 5, yas: 0, omur: 0.38 });
      for (i = 0; i < 18; i++) {
        var da = (i / 18) * Math.PI * 2 + rand(-0.14, 0.14);
        var dh = rand(210, 420);
        parcacikEkle({
          tur: i % 3 === 0 ? 'yildiz4' : 'yildiz5',
          x: x,
          y: y,
          vx: Math.cos(da) * dh,
          vy: Math.sin(da) * dh - 65,
          yercekimi: 260,
          surutme: 0.95,
          boyut: rand(9, 16),
          aci: rand(0, Math.PI * 2),
          donus: rand(-6, 6),
          renk: i % 2 === 0 ? '#FFD43B' : '#FFF199',
          yas: 0,
          omur: rand(0.6, 0.95)
        });
      }
    } else if (ozelTip === 'kopuk') {
      halkaEkle({ x: x, y: y, r0: 14, r1: 92, renk: '#9CEEFF', kalinlik: 5, yas: 0, omur: 0.36 });
      for (i = 0; i < 14; i++) {
        var ka = rand(0, Math.PI * 2);
        var kh = rand(70, 220);
        parcacikEkle({
          tur: 'kabarcik',
          x: x + rand(-10, 10),
          y: y + rand(-10, 10),
          vx: Math.cos(ka) * kh,
          vy: Math.sin(ka) * kh - rand(45, 95),
          yercekimi: -55,
          surutme: 0.94,
          boyut: rand(6.5, 14.5),
          aci: rand(0, Math.PI * 2),
          donus: rand(-2, 2),
          renk: pick(['#A2F0FF', '#FFC2E8', '#D3B8FF', '#B2FFDC']),
          yas: 0,
          omur: rand(0.55, 0.95)
        });
      }
    }
  }

  // --- Kombo Rozeti (Okumasiz Sadece Ikon + Buyuk Sayi) ---

  function komboPatlat(x, y, adet) {
    if (!isFinite(x) || !isFinite(y)) {
      return;
    }
    var sayi = Math.max(2, Math.round(Number(adet) || 3));
    if (kombolar.length >= MAX_KOMBOLAR) {
      kombolar.shift();
    }

    var anaRenk = '#FFB703';
    var koyuRenk = '#8A2800';
    var yildizRenk = '#FFE45E';
    if (sayi === 4) {
      anaRenk = '#FF3B8D';
      koyuRenk = '#750B3F';
      yildizRenk = '#FFB3D9';
    } else if (sayi >= 5) {
      anaRenk = '#9B5DE5';
      koyuRenk = '#411078';
      yildizRenk = '#E3CCFF';
    }

    kombolar.push({
      x: x,
      y: y,
      sayi: sayi,
      metin: '\u00D7' + sayi,
      anaRenk: anaRenk,
      koyuRenk: koyuRenk,
      yildizRenk: yildizRenk,
      aci: rand(-0.14, 0.14),
      yas: 0,
      omur: 0.7
    });

    // Rozet etrafinda neseli yildiz patlamasi + minik konfeti
    var i;
    var kAdet = Math.min(22, 8 + sayi * 3);
    for (i = 0; i < kAdet; i++) {
      if (konfetiler.length >= MAX_KONFETI) {
        konfetiler.shift();
      }
      var kca = rand(0, Math.PI * 2);
      var kch = rand(160, 340);
      konfetiler.push({
        x: x, y: y,
        vx: Math.cos(kca) * kch,
        vy: Math.sin(kca) * kch - 120,
        en: rand(8, 13), boy: rand(5, 8),
        sekil: i % 3 === 0 ? 'yildiz' : 'serit',
        renk: KONFETI_RENKLER[i % KONFETI_RENKLER.length],
        aci: rand(0, Math.PI * 2), donus: rand(-6, 6),
        taklaFaz: rand(0, Math.PI * 2), taklaHiz: rand(5, 11),
        salinimFaz: rand(0, Math.PI * 2),
        yas: 0, omur: rand(1.2, 1.8)
      });
    }
    var adetYildiz = Math.min(14, 7 + sayi * 2);
    for (i = 0; i < adetYildiz; i++) {
      var a = (i / adetYildiz) * Math.PI * 2 + rand(-0.15, 0.15);
      var h = rand(125, 250);
      parcacikEkle({
        tur: i % 2 === 0 ? 'yildiz5' : 'yildiz4',
        x: x,
        y: y,
        vx: Math.cos(a) * h,
        vy: Math.sin(a) * h - 30,
        yercekimi: 170,
        surutme: 0.94,
        boyut: rand(7, 13),
        aci: rand(0, Math.PI * 2),
        donus: rand(-6, 6),
        renk: i % 3 === 0 ? '#FFFFFF' : (sayi >= 5 ? pick(GOKKUSAGI_RENKLER) : yildizRenk),
        yas: 0,
        omur: rand(0.45, 0.72)
      });
    }
  }

  // --- Baloncuk Patlatma ---

  function baloncukPatlat(x, y) {
    if (!isFinite(x) || !isFinite(y)) {
      return;
    }
    halkaEkle({ x: x, y: y, r0: 16, r1: 68, renk: '#8EEBFF', kalinlik: 5, yas: 0, omur: 0.32 });
    halkaEkle({ x: x, y: y, r0: 10, r1: 52, renk: '#FFB8E6', kalinlik: 3, yas: 0, omur: 0.28 });

    var i;
    for (i = 0; i < 12; i++) {
      var a = (i / 12) * Math.PI * 2 + rand(-0.2, 0.2);
      var h = rand(95, 220);
      var miniBaloncuk = i % 3 === 0;
      parcacikEkle({
        tur: miniBaloncuk ? 'kabarcik' : (i % 2 === 0 ? 'damla' : 'yildiz4'),
        x: x + Math.cos(a) * 10,
        y: y + Math.sin(a) * 10,
        vx: Math.cos(a) * h,
        vy: Math.sin(a) * h - 25,
        yercekimi: miniBaloncuk ? -40 : 280,
        surutme: 0.94,
        boyut: miniBaloncuk ? rand(6, 10) : rand(3.8, 6.8),
        aci: a,
        donus: rand(-4, 4),
        renk: pick(['#A2F0FF', '#FFC2E8', '#D3B8FF', '#FFFFFF']),
        yas: 0,
        omur: rand(0.32, 0.56)
      });
    }
  }

  // --- Hediye Kutusu Patlamasi (kurdele + konfeti + yildiz) ---

  function hediyePatlat(x, y) {
    if (!isFinite(x) || !isFinite(y)) {
      return;
    }
    halkaEkle({ x: x, y: y, r0: 18, r1: 150, renk: '#FFD43B', kalinlik: 9, yas: 0, omur: 0.5 });
    halkaEkle({ x: x, y: y, r0: 12, r1: 110, renk: '#FF4F8B', kalinlik: 6, yas: 0, omur: 0.42 });
    var i;
    // Kurdeleler
    for (i = 0; i < 8; i++) {
      var ka = -Math.PI * 0.5 + (i / 7 - 0.5) * Math.PI * 1.5;
      var kh = rand(220, 360);
      parcacikEkle({
        tur: 'kurdele',
        x: x, y: y,
        vx: Math.cos(ka) * kh,
        vy: Math.sin(ka) * kh - 40,
        yercekimi: 260,
        surutme: 0.95,
        boyut: rand(16, 22),
        aci: ka,
        donus: rand(-3, 3),
        renk: i % 2 === 0 ? '#FF3B8D' : '#3EC8FF',
        tohum: rand(0, 6),
        yas: 0,
        omur: rand(0.8, 1.1)
      });
    }
    // Yildizlar
    for (i = 0; i < 12; i++) {
      var ya = (i / 12) * Math.PI * 2 + rand(-0.15, 0.15);
      var yh = rand(160, 330);
      parcacikEkle({
        tur: 'yildiz5',
        x: x, y: y,
        vx: Math.cos(ya) * yh,
        vy: Math.sin(ya) * yh - 60,
        yercekimi: 220,
        surutme: 0.95,
        boyut: rand(9, 15),
        aci: rand(0, Math.PI * 2),
        donus: rand(-6, 6),
        renk: i % 2 === 0 ? '#FFD43B' : '#FFF199',
        yas: 0,
        omur: rand(0.6, 0.9)
      });
    }
    // Yerel konfeti fiskirmasi
    for (i = 0; i < 34; i++) {
      if (konfetiler.length >= MAX_KONFETI) {
        konfetiler.shift();
      }
      var ca = -Math.PI * 0.5 + rand(-1.25, 1.25);
      var ch = rand(240, 520);
      konfetiler.push({
        x: x + rand(-10, 10),
        y: y + rand(-10, 10),
        vx: Math.cos(ca) * ch,
        vy: Math.sin(ca) * ch,
        en: rand(9, 15),
        boy: rand(5, 9),
        sekil: i % 5 === 0 ? 'yildiz' : (i % 4 === 0 ? 'daire' : 'serit'),
        renk: KONFETI_RENKLER[i % KONFETI_RENKLER.length],
        aci: rand(0, Math.PI * 2),
        donus: rand(-6, 6),
        taklaFaz: rand(0, Math.PI * 2),
        taklaHiz: rand(5, 11),
        salinimFaz: rand(0, Math.PI * 2),
        yas: 0,
        omur: rand(1.8, 2.6)
      });
    }
  }

  // --- Dondurma Soleni Serpintisi (renkli sekerleme) ---

  function dondurmaSerp(vw, vh) {
    var genislik = (isFinite(vw) && vw > 0) ? vw : sonVw;
    var yukseklik = (isFinite(vh) && vh > 0) ? vh : sonVh;
    sonVw = genislik;
    sonVh = yukseklik;
    var adet = 60;
    var i;
    for (i = 0; i < adet; i++) {
      if (konfetiler.length >= MAX_KONFETI) {
        konfetiler.shift();
      }
      konfetiler.push({
        x: rand(genislik * 0.03, genislik * 0.97),
        y: rand(-yukseklik * 0.25, -10),
        vx: rand(-50, 50),
        vy: rand(40, 160),
        en: rand(14, 20),
        boy: rand(5.5, 7.5),
        sekil: i % 6 === 0 ? 'daire' : 'serpinti',
        renk: DONDURMA_RENKLER[i % DONDURMA_RENKLER.length],
        aci: rand(0, Math.PI * 2),
        donus: rand(-4, 4),
        taklaFaz: rand(0, Math.PI * 2),
        taklaHiz: rand(2, 5),
        salinimFaz: rand(0, Math.PI * 2),
        yas: 0,
        omur: rand(3.0, 4.0)
      });
    }
  }

  // --- Konfeti Yagmuru ---

  function konfetiPatlat(vw, vh, yogunluk) {
    var genislik = (isFinite(vw) && vw > 0) ? vw : sonVw;
    var yukseklik = (isFinite(vh) && vh > 0) ? vh : sonVh;
    sonVw = genislik;
    sonVh = yukseklik;

    var adet;
    if (yogunluk == null) {
      adet = 45;
    } else if (yogunluk <= 5) {
      adet = Math.round(45 * Math.max(0.35, yogunluk));
    } else {
      adet = Math.round(yogunluk);
    }
    adet = clamp(adet, 12, 110);

    var i;
    for (i = 0; i < adet; i++) {
      if (konfetiler.length >= MAX_KONFETI) {
        konfetiler.shift();
      }
      var kenarPuskurtme = i < adet * 0.28;
      var sx, sy, svx, svy;
      if (kenarPuskurtme) {
        var solMu = i % 2 === 0;
        sx = solMu ? genislik * rand(0.02, 0.14) : genislik * rand(0.86, 0.98);
        sy = yukseklik * rand(0.28, 0.58);
        svx = (solMu ? 1 : -1) * rand(180, 420);
        svy = -rand(240, 460);
      } else {
        sx = rand(genislik * 0.05, genislik * 0.95);
        sy = rand(-40, yukseklik * 0.14);
        svx = rand(-110, 110);
        svy = rand(-140, 60);
      }

      konfetiler.push({
        x: sx,
        y: sy,
        vx: svx,
        vy: svy,
        en: rand(8, 14),
        boy: rand(5, 9),
        sekil: i % 5 === 0 ? 'yildiz' : (i % 4 === 0 ? 'daire' : 'serit'),
        renk: KONFETI_RENKLER[i % KONFETI_RENKLER.length],
        aci: rand(0, Math.PI * 2),
        donus: rand(-6, 6),
        taklaFaz: rand(0, Math.PI * 2),
        taklaHiz: rand(5, 11),
        salinimFaz: rand(0, Math.PI * 2),
        yas: 0,
        omur: rand(2.5, 3.6)
      });
    }
  }

  // --- Bardaga Ucan Meyve Suyu Damlasi ---

  function ucanDamlaEkle(x, y, hedefX, hedefY, renk) {
    if (!isFinite(x) || !isFinite(y) || !isFinite(hedefX) || !isFinite(hedefY)) {
      return;
    }
    if (ucanDamlalar.length >= MAX_UCAN_DAMLA) {
      ucanDamlalar.shift();
    }

    var dx = hedefX - x;
    var dy = hedefY - y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    var yanKavis = (dx >= 0 ? -1 : 1) * Math.min(68, dist * 0.14);
    var cx = x + dx * 0.45 + yanKavis;
    var cy = Math.max(24, Math.min(y, hedefY) - clamp(dist * 0.34, 85, 200));

    ucanDamlalar.push({
      x0: x,
      y0: y,
      cx: cx,
      cy: cy,
      x1: hedefX,
      y1: hedefY,
      x: x,
      y: y,
      izX: [x],
      izY: [y],
      renk: renk || '#FF5E7E',
      yaricap: rand(8.5, 11.5),
      yas: 0,
      omur: clamp(0.46 + dist * 0.00018, 0.48, 0.64)
    });
  }

  // --- Guncelleme (60fps Fizik & Yaslandirma) ---

  function izNoktalariYaslandir(iz, dt) {
    var noktalar = iz.noktalar;
    var yaz = 0;
    var i;
    for (i = 0; i < noktalar.length; i++) {
      var n = noktalar[i];
      n.yas += dt;
      if (n.yas < IZ_OMUR) {
        noktalar[yaz++] = n;
      }
    }
    noktalar.length = yaz;
  }

  function guncelle(dt) {
    if (!isFinite(dt) || dt <= 0) {
      return;
    }
    if (dt > 0.06) {
      dt = 0.06;
    }
    icZaman += dt;

    var i;

    // Aktif izler
    for (i = aktifAnahtarlar.length - 1; i >= 0; i--) {
      var k = aktifAnahtarlar[i];
      var iz = aktifIzler[k];
      if (iz) {
        izNoktalariYaslandir(iz, dt);
        if (iz.noktalar.length === 0) {
          delete aktifIzler[k];
          aktifAnahtarlar.splice(i, 1);
        }
      }
    }

    // Solan izler
    for (i = 0; i < solanIzler.length; i++) {
      izNoktalariYaslandir(solanIzler[i], dt);
    }
    kompaktEt(solanIzler, function (iz) {
      return iz.noktalar.length === 0;
    });

    // Arka plan lekeleri
    for (i = 0; i < lekeler.length; i++) {
      lekeler[i].yas += dt;
    }
    kompaktEt(lekeler, function (l) {
      return l.yas >= l.omur;
    });

    // Kesik parlamalari
    for (i = 0; i < kesikler.length; i++) {
      kesikler[i].yas += dt;
    }
    kompaktEt(kesikler, function (k) {
      return k.yas >= k.omur;
    });

    // Sok halkalari
    for (i = 0; i < halkalar.length; i++) {
      halkalar[i].yas += dt;
    }
    kompaktEt(halkalar, function (h) {
      return h.yas >= h.omur;
    });

    // Genel parcaciklar
    var surutmeFaktor = dt * 60;
    for (i = 0; i < parcaciklar.length; i++) {
      var p = parcaciklar[i];
      p.yas += dt;
      if (p.yas >= p.omur) {
        continue;
      }
      var d = Math.pow(p.surutme, surutmeFaktor);
      p.vx *= d;
      p.vy = p.vy * d + p.yercekimi * dt;
      if (p.tur === 'kabarcik') {
        p.x += (p.vx + Math.sin(p.yas * 9 + p.aci) * 28) * dt;
      } else {
        p.x += p.vx * dt;
      }
      p.y += p.vy * dt;
      p.aci += p.donus * dt;
    }
    kompaktEt(parcaciklar, function (p) {
      return p.yas >= p.omur;
    });

    // Kombo rozetleri
    for (i = 0; i < kombolar.length; i++) {
      var kb = kombolar[i];
      kb.yas += dt;
      kb.y -= 28 * dt;
    }
    kompaktEt(kombolar, function (kb) {
      return kb.yas >= kb.omur;
    });

    // Konfeti
    for (i = 0; i < konfetiler.length; i++) {
      var kf = konfetiler[i];
      kf.yas += dt;
      if (kf.yas >= kf.omur) {
        continue;
      }
      var kd = Math.pow(0.975, surutmeFaktor);
      kf.vx *= kd;
      kf.vy = Math.min(230, kf.vy * kd + 320 * dt);
      kf.x += (kf.vx + Math.sin(kf.yas * 4.5 + kf.salinimFaz) * 42) * dt;
      kf.y += kf.vy * dt;
      kf.aci += kf.donus * dt;
      kf.taklaFaz += kf.taklaHiz * dt;
    }
    kompaktEt(konfetiler, function (kf) {
      return kf.yas >= kf.omur || kf.y > sonVh + 60;
    });

    // Bardağa ucan damlalar (kuadratik Bezier)
    for (i = 0; i < ucanDamlalar.length; i++) {
      var ud = ucanDamlalar[i];
      ud.yas += dt;
      var hamT = clamp(ud.yas / ud.omur, 0, 1);
      // Yumusak kalkis + bardaga hizlanan dalis
      var t = 0.32 * hamT + 0.68 * hamT * hamT;
      var u = 1 - t;
      ud.x = u * u * ud.x0 + 2 * u * t * ud.cx + t * t * ud.x1;
      ud.y = u * u * ud.y0 + 2 * u * t * ud.cy + t * t * ud.y1;
      ud.izX.push(ud.x);
      ud.izY.push(ud.y);
      if (ud.izX.length > 7) {
        ud.izX.shift();
        ud.izY.shift();
      }
      if (hamT >= 1) {
        // Bardaga varis mini kivilcimi
        var s;
        for (s = 0; s < 5; s++) {
          var sa = -Math.PI * 0.15 - rand(0, Math.PI * 0.7);
          var sh = rand(55, 130);
          parcacikEkle({
            tur: s % 2 === 0 ? 'yildiz4' : 'damla',
            x: ud.x1,
            y: ud.y1,
            vx: Math.cos(sa) * sh,
            vy: Math.sin(sa) * sh,
            yercekimi: 220,
            surutme: 0.93,
            boyut: rand(4, 7.5),
            aci: rand(0, Math.PI * 2),
            donus: rand(-5, 5),
            renk: s === 0 ? '#FFFFFF' : ud.renk,
            yas: 0,
            omur: rand(0.24, 0.38)
          });
        }
      }
    }
    kompaktEt(ucanDamlalar, function (ud) {
      return ud.yas >= ud.omur;
    });
  }

  // --- Sekil Cizim Yardimcilari ---

  function cizYildiz4(ctx, r) {
    var ic = r * 0.32;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(ic, -ic);
    ctx.lineTo(r, 0);
    ctx.lineTo(ic, ic);
    ctx.lineTo(0, r);
    ctx.lineTo(-ic, ic);
    ctx.lineTo(-r, 0);
    ctx.lineTo(-ic, -ic);
    ctx.closePath();
  }

  function cizYildiz5(ctx, r) {
    var ic = r * 0.46;
    var i;
    ctx.beginPath();
    for (i = 0; i < 10; i++) {
      var a = -Math.PI * 0.5 + i * (Math.PI / 5);
      var rad = (i % 2 === 0) ? r : ic;
      var px = Math.cos(a) * rad;
      var py = Math.sin(a) * rad;
      if (i === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.closePath();
  }

  function cizKalp(ctx, r) {
    ctx.beginPath();
    ctx.moveTo(0, r * 0.85);
    ctx.bezierCurveTo(-r * 1.15, r * 0.15, -r * 0.95, -r * 0.85, 0, -r * 0.32);
    ctx.bezierCurveTo(r * 0.95, -r * 0.85, r * 1.15, r * 0.15, 0, r * 0.85);
    ctx.closePath();
  }

  function cizCicek5(ctx, r) {
    var i;
    ctx.beginPath();
    for (i = 0; i < 5; i++) {
      var a = -Math.PI * 0.5 + i * (Math.PI * 2 / 5);
      var ca = Math.cos(a);
      var sa = Math.sin(a);
      var cx = ca * r * 0.50;
      var cy = sa * r * 0.50;
      var rx = r * 0.48;
      var ry = r * 0.33;
      ctx.moveTo(cx + rx * ca, cy + rx * sa);
      ctx.ellipse(cx, cy, rx, ry, a, 0, Math.PI * 2);
    }
  }

  function cizKarTanesi(ctx, r) {
    var i;
    ctx.beginPath();
    for (i = 0; i < 6; i++) {
      var a = (i / 6) * Math.PI * 2;
      var ca = Math.cos(a);
      var sa = Math.sin(a);
      ctx.moveTo(0, 0);
      ctx.lineTo(ca * r, sa * r);
      var mx = ca * r * 0.58;
      var my = sa * r * 0.58;
      var dal = r * 0.28;
      ctx.moveTo(mx, my);
      ctx.lineTo(mx + Math.cos(a + 0.7) * dal, my + Math.sin(a + 0.7) * dal);
      ctx.moveTo(mx, my);
      ctx.lineTo(mx + Math.cos(a - 0.7) * dal, my + Math.sin(a - 0.7) * dal);
    }
  }

  // --- Arka Plan Lekeleri Cizimi ---

  function cizArkaLekeler(ctx) {
    if (!ctx || lekeler.length === 0) {
      return;
    }
    ctx.save();
    var i, j;
    for (i = 0; i < lekeler.length; i++) {
      var l = lekeler[i];
      var oran = l.yas / l.omur;
      var solma = oran < 0.6 ? 1 : Math.pow(1 - (oran - 0.6) / 0.4, 1.3);
      var giris = l.yas < 0.08 ? (0.7 + 0.3 * (l.yas / 0.08)) : 1;
      var alfa = 0.82 * solma * giris;
      if (alfa <= 0.005) {
        continue;
      }

      if (l.cokRenk) {
        for (j = 0; j < l.loblar.length; j++) {
          var lb = l.loblar[j];
          ctx.globalAlpha = alfa * 0.85;
          ctx.fillStyle = lb.renk;
          ctx.beginPath();
          ctx.arc(l.x + lb.dx, l.y + lb.dy, lb.r * 0.92, 0, Math.PI * 2);
          ctx.fill();
        }
        for (j = 0; j < l.uydu.length; j++) {
          var ud = l.uydu[j];
          ctx.globalAlpha = alfa * 0.9;
          ctx.fillStyle = ud.renk;
          ctx.beginPath();
          ctx.arc(l.x + ud.dx, l.y + ud.dy, ud.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.globalAlpha = alfa;
        ctx.fillStyle = l.renk;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.anaR, 0, Math.PI * 2);
        for (j = 0; j < l.loblar.length; j++) {
          var lob = l.loblar[j];
          ctx.moveTo(l.x + lob.dx + lob.r, l.y + lob.dy);
          ctx.arc(l.x + lob.dx, l.y + lob.dy, lob.r, 0, Math.PI * 2);
        }
        for (j = 0; j < l.uydu.length; j++) {
          var uy = l.uydu[j];
          ctx.moveTo(l.x + uy.dx + uy.r, l.y + uy.dy);
          ctx.arc(l.x + uy.dx, l.y + uy.dy, uy.r, 0, Math.PI * 2);
        }
        ctx.fill();

        // Ic sulu parlaklik
        ctx.globalAlpha = alfa * 0.45;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(l.x - l.anaR * 0.25, l.y - l.anaR * 0.25, l.anaR * 0.36, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // --- Kilic Izleri Cizimi (Yumusak Egri & Konik Parlak Serit) ---

  function egriNoktalariHazirla(noktalar) {
    var n = noktalar.length;
    if (n < 2) {
      return 0;
    }
    var adet = 0;

    function ekle(x, y, yas) {
      if (adet >= 63) {
        return;
      }
      egriX[adet] = x;
      egriY[adet] = y;
      egriCan[adet] = clamp(1 - yas / IZ_OMUR, 0, 1);
      adet++;
    }

    if (n === 2) {
      var s;
      for (s = 0; s <= 3; s++) {
        var f = s / 3;
        ekle(
          noktalar[0].x + (noktalar[1].x - noktalar[0].x) * f,
          noktalar[0].y + (noktalar[1].y - noktalar[0].y) * f,
          noktalar[0].yas + (noktalar[1].yas - noktalar[0].yas) * f
        );
      }
      return adet;
    }

    // Kuadratik orta-nokta B-spline orneklemesi
    ekle(noktalar[0].x, noktalar[0].y, noktalar[0].yas);

    var m0x = (noktalar[0].x + noktalar[1].x) * 0.5;
    var m0y = (noktalar[0].y + noktalar[1].y) * 0.5;
    var m0yas = (noktalar[0].yas + noktalar[1].yas) * 0.5;
    ekle(m0x, m0y, m0yas);

    var i;
    for (i = 1; i < n - 1; i++) {
      var pPrev = noktalar[i - 1];
      var pCurr = noktalar[i];
      var pNext = noktalar[i + 1];

      var ax = (pPrev.x + pCurr.x) * 0.5;
      var ay = (pPrev.y + pCurr.y) * 0.5;
      var ayas = (pPrev.yas + pCurr.yas) * 0.5;

      var bx = (pCurr.x + pNext.x) * 0.5;
      var by = (pCurr.y + pNext.y) * 0.5;
      var byas = (pCurr.yas + pNext.yas) * 0.5;

      var adimlar = (adet < 48) ? 2 : 1;
      var k;
      for (k = 1; k <= adimlar; k++) {
        var t = k / adimlar;
        var u = 1 - t;
        ekle(
          u * u * ax + 2 * u * t * pCurr.x + t * t * bx,
          u * u * ay + 2 * u * t * pCurr.y + t * t * by,
          u * ayas + t * byas
        );
      }
    }

    var son = noktalar[n - 1];
    ekle(son.x, son.y, son.yas);
    return adet;
  }

  function seritGeometrisiKur(adet, maxYariGenislik) {
    var i;
    var sonNx = 0;
    var sonNy = -1;
    for (i = 0; i < adet; i++) {
      var i0 = i > 0 ? i - 1 : 0;
      var i1 = i < adet - 1 ? i + 1 : adet - 1;
      var tx = egriX[i1] - egriX[i0];
      var ty = egriY[i1] - egriY[i0];
      var len = Math.sqrt(tx * tx + ty * ty);
      if (len > 0.001) {
        sonNx = -ty / len;
        sonNy = tx / len;
      }
      normX[i] = sonNx;
      normY[i] = sonNy;

      var can = egriCan[i];
      var w = maxYariGenislik * Math.pow(can, 1.18) * (0.28 + 0.72 * Math.sin(can * Math.PI * 0.58));
      egriW[i] = w;
    }
  }

  function ikizSeritCiz(ctx, adet, isaret, zaman, renk) {
    var i;
    ctx.beginPath();
    for (i = 0; i < adet; i++) {
      var ofset = isaret * Math.sin(i * 0.52 - zaman * 14) * egriW[i] * 0.48;
      var w = egriW[i] * 0.56;
      var px = egriX[i] + normX[i] * (ofset + w);
      var py = egriY[i] + normY[i] * (ofset + w);
      if (i === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }
    var son = adet - 1;
    var sonOfset = isaret * Math.sin(son * 0.52 - zaman * 14) * egriW[son] * 0.48;
    var sonW = egriW[son] * 0.56;
    if (sonW > 0.4) {
      var aci = Math.atan2(normY[son], normX[son]);
      ctx.arc(
        egriX[son] + normX[son] * sonOfset,
        egriY[son] + normY[son] * sonOfset,
        sonW,
        aci,
        aci - Math.PI,
        true
      );
    }
    for (i = adet - 1; i >= 0; i--) {
      var ofset2 = isaret * Math.sin(i * 0.52 - zaman * 14) * egriW[i] * 0.48;
      var w2 = egriW[i] * 0.56;
      ctx.lineTo(egriX[i] + normX[i] * (ofset2 - w2), egriY[i] + normY[i] * (ofset2 - w2));
    }
    ctx.closePath();
    ctx.fillStyle = renk;
    ctx.fill();
  }

  function seritPoligonCiz(ctx, adet, olcek, tipKap) {
    var i;
    ctx.beginPath();
    ctx.moveTo(egriX[0] + normX[0] * egriW[0] * olcek, egriY[0] + normY[0] * egriW[0] * olcek);
    for (i = 1; i < adet; i++) {
      var w = egriW[i] * olcek;
      ctx.lineTo(egriX[i] + normX[i] * w, egriY[i] + normY[i] * w);
    }
    if (tipKap) {
      var son = adet - 1;
      var r = egriW[son] * olcek;
      if (r > 0.4) {
        var aci = Math.atan2(normY[son], normX[son]);
        ctx.arc(egriX[son], egriY[son], r, aci, aci - Math.PI, true);
      }
    }
    for (i = adet - 1; i >= 0; i--) {
      var w2 = egriW[i] * olcek;
      ctx.lineTo(egriX[i] - normX[i] * w2, egriY[i] - normY[i] * w2);
    }
    ctx.closePath();
    ctx.fill();
  }

  function tekIzCiz(ctx, iz, zaman) {
    var adet = egriNoktalariHazirla(iz.noktalar);
    if (adet < 2) {
      return;
    }

    var tip = iz.tip || 'gokkusagi';
    var maxW = tip === 'gokkusagi' ? 19 : (tip === 'ates' ? 21 : (tip === 'cicek' ? 11.5 : 11));
    seritGeometrisiKur(adet, maxW);

    var son = adet - 1;
    var p0x = egriX[0];
    var p0y = egriY[0];
    var p1x = egriX[son];
    var p1y = egriY[son];
    var ucCan = egriCan[son];
    if (ucCan <= 0.02) {
      return;
    }

    if (tip === 'gokkusagi') {
      // Dis yumusak parlak hale
      ctx.globalAlpha = 0.32 * ucCan;
      ctx.fillStyle = '#FFFFFF';
      seritPoligonCiz(ctx, adet, 1.6, true);

      // Kesintisiz gokkusagi gradient serit
      var gx0 = p0x;
      var gy0 = p0y;
      var gDist = Math.hypot(p1x - gx0, p1y - gy0);
      if (gDist < 22) {
        var enUzakIdx = 0;
        var enUzakD = 0;
        var fi;
        for (fi = 0; fi < adet - 1; fi++) {
          var fd = Math.hypot(p1x - egriX[fi], p1y - egriY[fi]);
          if (fd > enUzakD) {
            enUzakD = fd;
            enUzakIdx = fi;
          }
        }
        if (enUzakD >= 8) {
          gx0 = egriX[enUzakIdx];
          gy0 = egriY[enUzakIdx];
        } else {
          gx0 = p1x - 42;
          gy0 = p1y - 42;
        }
      }

      var rGrad = ctx.createLinearGradient(gx0, gy0, p1x, p1y);
      var duraklar = 6;
      var gi;
      for (gi = 0; gi <= duraklar; gi++) {
        var stopT = gi / duraklar;
        var hue = ((stopT * 300) - zaman * 220) % 360;
        if (hue < 0) {
          hue += 360;
        }
        rGrad.addColorStop(stopT, 'hsl(' + (hue | 0) + ', 100%, 58%)');
      }

      ctx.globalAlpha = 0.97 * ucCan;
      ctx.fillStyle = rGrad;
      seritPoligonCiz(ctx, adet, 1.0, true);

      // Parlak beyaz ic cekirdek
      ctx.globalAlpha = 0.95 * ucCan;
      ctx.fillStyle = '#FFFFFF';
      seritPoligonCiz(ctx, adet, 0.34, true);
    } else if (tip === 'ates') {
      // Alev dilleri: dis kenari dalgali turuncu-kirmizi hale
      ctx.globalAlpha = 0.5 * ucCan;
      ctx.fillStyle = '#FF5A1F';
      ctx.beginPath();
      var ai;
      for (ai = 0; ai < adet; ai++) {
        var dil = egriW[ai] * (1.55 + 0.5 * Math.sin(ai * 1.25 - zaman * 16));
        var ax0 = egriX[ai] + normX[ai] * dil;
        var ay0 = egriY[ai] + normY[ai] * dil - egriW[ai] * 0.35;
        if (ai === 0) { ctx.moveTo(ax0, ay0); } else { ctx.lineTo(ax0, ay0); }
      }
      for (ai = adet - 1; ai >= 0; ai--) {
        var dil2 = egriW[ai] * (1.55 + 0.5 * Math.sin(ai * 1.25 + 1.7 - zaman * 16));
        ctx.lineTo(egriX[ai] - normX[ai] * dil2, egriY[ai] - normY[ai] * dil2 - egriW[ai] * 0.35);
      }
      ctx.closePath();
      ctx.fill();

      var aGrad = ctx.createLinearGradient(p0x, p0y, p1x, p1y);
      aGrad.addColorStop(0, '#FF3D1F');
      aGrad.addColorStop(0.5, '#FF8A1F');
      aGrad.addColorStop(1, '#FFC93C');
      ctx.globalAlpha = 0.95 * ucCan;
      ctx.fillStyle = aGrad;
      seritPoligonCiz(ctx, adet, 1.0, true);

      ctx.globalAlpha = 0.95 * ucCan;
      ctx.fillStyle = '#FFE873';
      seritPoligonCiz(ctx, adet, 0.55, true);

      ctx.globalAlpha = 0.9 * ucCan;
      ctx.fillStyle = '#FFFBE6';
      seritPoligonCiz(ctx, adet, 0.24, true);
    } else if (tip === 'yildiz') {
      ctx.globalAlpha = 0.30 * ucCan;
      ctx.fillStyle = '#FFC640';
      seritPoligonCiz(ctx, adet, 1.8, true);

      var yGrad = ctx.createLinearGradient(p0x, p0y, p1x, p1y);
      yGrad.addColorStop(0, 'rgba(255, 192, 56, 0.15)');
      yGrad.addColorStop(0.55, '#FFD34D');
      yGrad.addColorStop(1, '#FFF4B8');
      ctx.globalAlpha = 0.90 * ucCan;
      ctx.fillStyle = yGrad;
      seritPoligonCiz(ctx, adet, 1.0, true);

      ctx.globalAlpha = 0.95 * ucCan;
      ctx.fillStyle = '#FFFDF4';
      seritPoligonCiz(ctx, adet, 0.44, true);
    } else if (tip === 'kalp') {
      ctx.globalAlpha = 0.30 * ucCan;
      ctx.fillStyle = '#FF69B4';
      seritPoligonCiz(ctx, adet, 1.82, true);

      var kGrad = ctx.createLinearGradient(p0x, p0y, p1x, p1y);
      kGrad.addColorStop(0, 'rgba(255, 77, 148, 0.18)');
      kGrad.addColorStop(0.5, '#FF5C9E');
      kGrad.addColorStop(1, '#FFB8DE');
      ctx.globalAlpha = 0.88 * ucCan;
      ctx.fillStyle = kGrad;
      seritPoligonCiz(ctx, adet, 1.0, true);

      ctx.globalAlpha = 0.92 * ucCan;
      ctx.fillStyle = '#FFF2F8';
      seritPoligonCiz(ctx, adet, 0.42, true);
    } else if (tip === 'simsek') {
      ctx.globalAlpha = 0.32 * ucCan;
      ctx.fillStyle = '#38D9FF';
      seritPoligonCiz(ctx, adet, 1.85, true);

      var sGrad = ctx.createLinearGradient(p0x, p0y, p1x, p1y);
      sGrad.addColorStop(0, 'rgba(46, 232, 255, 0.16)');
      sGrad.addColorStop(0.55, '#3BE8FF');
      sGrad.addColorStop(1, '#FFE869');
      ctx.globalAlpha = 0.92 * ucCan;
      ctx.fillStyle = sGrad;
      seritPoligonCiz(ctx, adet, 1.0, true);

      ctx.globalAlpha = 0.96 * ucCan;
      ctx.fillStyle = '#FFFFFF';
      seritPoligonCiz(ctx, adet, 0.40, true);

      // Oyuncu elektrik zigzagi ic cizgi
      ctx.globalAlpha = 0.85 * ucCan;
      ctx.strokeStyle = '#FFF9C4';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      var j;
      for (j = 0; j < adet; j++) {
        var tit = (j === 0 || j === son) ? 0 : Math.sin(j * 3.1 + zaman * 42) * egriW[j] * 0.42;
        var zx = egriX[j] + normX[j] * tit;
        var zy = egriY[j] + normY[j] * tit;
        if (j === 0) {
          ctx.moveTo(zx, zy);
        } else {
          ctx.lineTo(zx, zy);
        }
      }
      ctx.stroke();
    } else {
      // 'cicek': Mercan Pembe (#FF7EB3) ve Gunes Altini (#FFD452) ikiz bahce cicegi seridi
      ctx.globalAlpha = 0.28 * ucCan;
      ctx.fillStyle = '#FFB8D9';
      seritPoligonCiz(ctx, adet, 1.85, true);

      // Mercan pembe & gunes altini birbirine dolanan yumusak ikiz serit poligonlari
      ctx.globalAlpha = 0.88 * ucCan;
      ikizSeritCiz(ctx, adet, 1, zaman, '#FF7EB3');
      ikizSeritCiz(ctx, adet, -1, zaman, '#FFD452');

      // Merkez cicek kremi isiltisi
      ctx.globalAlpha = 0.94 * ucCan;
      ctx.fillStyle = '#FFF9F4';
      seritPoligonCiz(ctx, adet, 0.40, true);
    }

    // Parmak ucunda parlak yildizimsi nokta parlamasi
    if (ucCan > 0.72) {
      var ucYaricap = 6.5 + Math.sin(zaman * 18) * 1.4;
      ctx.save();
      ctx.translate(p1x, p1y);
      ctx.rotate(zaman * 3.5);
      ctx.globalAlpha = (ucCan - 0.72) / 0.28 * 0.92;
      ctx.fillStyle = '#FFFFFF';
      cizYildiz4(ctx, ucYaricap * 1.45);
      ctx.fill();
      ctx.restore();
    }
  }

  // --- Ust Efektlerin Cizimi ---

  function cizKesikler(ctx) {
    var i;
    for (i = 0; i < kesikler.length; i++) {
      var k = kesikler[i];
      var t = k.yas / k.omur;
      var alfa = 1 - t * t;
      var genis = t < 0.25 ? (0.45 + 0.55 * (t / 0.25)) : 1;
      var boy = k.boy * genis;
      var kal = k.kalinlik * (1 - t * 0.78);

      ctx.save();
      ctx.translate(k.x, k.y);

      // Kisa yumusak beyaz cakim (tek sefer solar, yanip sonmez)
      if (k.cakimR && t < 0.6) {
        var ct = t / 0.6;
        var cGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, k.cakimR * (0.6 + 0.4 * ct));
        cGrad.addColorStop(0, 'rgba(255,255,255,0.85)');
        cGrad.addColorStop(0.45, 'rgba(255,255,240,0.45)');
        cGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = (1 - ct) * 0.75;
        ctx.fillStyle = cGrad;
        ctx.beginPath();
        ctx.arc(0, 0, k.cakimR * (0.6 + 0.4 * ct), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.rotate(k.aci);

      if (k.ates) {
        // Alevli kesim: kalin turuncu alev, sari govde, ince beyaz cekirdek
        var akal = Math.max(kal, 10) * 1.6;
        ctx.globalAlpha = alfa * 0.9;
        ctx.fillStyle = '#FF5A14';
        ctx.beginPath();
        ctx.moveTo(-boy * 1.1, 0);
        ctx.quadraticCurveTo(0, -akal * 2.2, boy * 1.1, 0);
        ctx.quadraticCurveTo(0, akal * 2.2, -boy * 1.1, 0);
        ctx.fill();
        ctx.fillStyle = '#FFB020';
        ctx.beginPath();
        ctx.moveTo(-boy, 0);
        ctx.quadraticCurveTo(0, -akal * 1.4, boy, 0);
        ctx.quadraticCurveTo(0, akal * 1.4, -boy, 0);
        ctx.fill();
        ctx.fillStyle = '#FFF27A';
        ctx.beginPath();
        ctx.moveTo(-boy * 0.9, 0);
        ctx.quadraticCurveTo(0, -akal * 0.7, boy * 0.9, 0);
        ctx.quadraticCurveTo(0, akal * 0.7, -boy * 0.9, 0);
        ctx.fill();
        ctx.restore();
        continue;
      }

      // Renkli hale
      ctx.globalAlpha = alfa * 0.6;
      ctx.fillStyle = k.renk;
      ctx.beginPath();
      ctx.moveTo(-boy, 0);
      ctx.quadraticCurveTo(0, -kal * 1.9, boy, 0);
      ctx.quadraticCurveTo(0, kal * 1.9, -boy, 0);
      ctx.fill();

      // Parlak beyaz kilic parlamasi
      ctx.globalAlpha = alfa * 0.95;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-boy * 0.92, 0);
      ctx.quadraticCurveTo(0, -kal * 0.78, boy * 0.92, 0);
      ctx.quadraticCurveTo(0, kal * 0.78, -boy * 0.92, 0);
      ctx.fill();

      ctx.restore();
    }
  }

  function cizHalkalar(ctx) {
    var i;
    for (i = 0; i < halkalar.length; i++) {
      var h = halkalar[i];
      var t = clamp(h.yas / h.omur, 0, 1);
      var ease = 1 - Math.pow(1 - t, 2.2);
      var r = h.r0 + (h.r1 - h.r0) * ease;
      var alfa = (1 - t) * 0.88;

      ctx.save();
      ctx.globalAlpha = alfa * 0.45;
      ctx.strokeStyle = h.renk;
      ctx.lineWidth = h.kalinlik * (1 - t * 0.55) * 1.8;
      ctx.beginPath();
      ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
      ctx.stroke();

      // Acik gokyuzunde de okunsun: ince koyu kontur
      var beyazW = Math.max(1.5, h.kalinlik * (1 - t * 0.7) * 0.75);
      ctx.globalAlpha = alfa * 0.7;
      ctx.strokeStyle = '#3A1F5C';
      ctx.lineWidth = beyazW + 3;
      ctx.beginPath();
      ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = alfa;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = beyazW;
      ctx.beginPath();
      ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function cizParcaciklar(ctx, zaman) {
    var i;
    for (i = 0; i < parcaciklar.length; i++) {
      var p = parcaciklar[i];
      var t = clamp(p.yas / p.omur, 0, 1);
      var alfa = t < 0.15 ? (t / 0.15) : (1 - Math.pow((t - 0.15) / 0.85, 1.35));
      if (alfa <= 0.01) {
        continue;
      }

      var r = p.boyut * (p.tur === 'damla' ? (1 - t * 0.45) : (1 - t * 0.25));
      if (r <= 0.3) {
        continue;
      }

      ctx.save();
      ctx.translate(p.x, p.y);

      if (p.tur === 'damla') {
        var hiz = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        var uzama = clamp(1 + hiz / 360, 1, 1.85);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.globalAlpha = alfa;
        ctx.fillStyle = p.renk;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * uzama, r * 0.76, 0, 0, Math.PI * 2);
        ctx.fill();

        // Parlak sulu isik noktasi
        ctx.globalAlpha = alfa * 0.85;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(r * 0.22 * uzama, -r * 0.26, Math.max(1.2, r * 0.26), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.tur === 'yildiz4' || p.tur === 'yildiz5') {
        var pirp = 0.8 + 0.2 * Math.sin(zaman * 22 + i);
        ctx.rotate(p.aci);
        ctx.globalAlpha = alfa * 0.35;
        ctx.fillStyle = p.renk;
        if (p.tur === 'yildiz4') {
          cizYildiz4(ctx, r * 1.45 * pirp);
        } else {
          cizYildiz5(ctx, r * 1.35 * pirp);
        }
        ctx.fill();

        ctx.globalAlpha = alfa * 0.95;
        ctx.fillStyle = p.renk;
        if (p.tur === 'yildiz4') {
          cizYildiz4(ctx, r * pirp);
        } else {
          cizYildiz5(ctx, r * pirp);
        }
        ctx.fill();

        ctx.globalAlpha = alfa * 0.85;
        ctx.fillStyle = '#FFFFFF';
        if (p.tur === 'yildiz4') {
          cizYildiz4(ctx, r * 0.45 * pirp);
        } else {
          cizYildiz5(ctx, r * 0.42 * pirp);
        }
        ctx.fill();
      } else if (p.tur === 'alev') {
        // Yukari dogru sivri alev dili: turuncu dis, sari ic
        var ar = r * (1 - t * 0.35);
        ctx.globalAlpha = alfa * 0.9;
        ctx.fillStyle = p.renk;
        ctx.beginPath();
        ctx.moveTo(0, -ar * 1.7);
        ctx.bezierCurveTo(ar * 0.9, -ar * 0.5, ar, ar * 0.55, 0, ar);
        ctx.bezierCurveTo(-ar, ar * 0.55, -ar * 0.9, -ar * 0.5, 0, -ar * 1.7);
        ctx.fill();
        ctx.globalAlpha = alfa * 0.95;
        ctx.fillStyle = '#FFE45E';
        ctx.beginPath();
        ctx.moveTo(0, -ar * 0.8);
        ctx.bezierCurveTo(ar * 0.5, -ar * 0.1, ar * 0.55, ar * 0.6, 0, ar * 0.65);
        ctx.bezierCurveTo(-ar * 0.55, ar * 0.6, -ar * 0.5, -ar * 0.1, 0, -ar * 0.8);
        ctx.fill();
      } else if (p.tur === 'serpinti') {
        ctx.rotate(p.aci);
        ctx.lineCap = 'round';
        ctx.globalAlpha = alfa * 0.96;
        ctx.strokeStyle = p.renk;
        ctx.lineWidth = Math.max(3, r * 0.55);
        ctx.beginPath();
        ctx.moveTo(-r, 0);
        ctx.lineTo(r, 0);
        ctx.stroke();
        ctx.globalAlpha = alfa * 0.6;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1.2, r * 0.16);
        ctx.beginPath();
        ctx.moveTo(-r * 0.6, -r * 0.1);
        ctx.lineTo(r * 0.2, -r * 0.1);
        ctx.stroke();
      } else if (p.tur === 'kurdele') {
        ctx.rotate(p.aci);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        var dalga = p.yas * 14 + (p.tohum || 0);
        var kk;
        ctx.beginPath();
        for (kk = 0; kk <= 8; kk++) {
          var kx = -r * 1.3 + (kk / 8) * r * 2.6;
          var ky = Math.sin(dalga + kk * 0.9) * r * 0.35;
          if (kk === 0) { ctx.moveTo(kx, ky); } else { ctx.lineTo(kx, ky); }
        }
        ctx.globalAlpha = alfa * 0.95;
        ctx.strokeStyle = p.renk;
        ctx.lineWidth = Math.max(4, r * 0.42);
        ctx.stroke();
        ctx.globalAlpha = alfa * 0.55;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1.4, r * 0.12);
        ctx.stroke();
      } else if (p.tur === 'kalp') {
        ctx.rotate(p.aci);
        ctx.globalAlpha = alfa * 0.92;
        ctx.fillStyle = p.renk;
        cizKalp(ctx, r);
        ctx.fill();

        ctx.globalAlpha = alfa * 0.75;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(-r * 0.34, -r * 0.24, Math.max(1.2, r * 0.22), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.tur === 'simsek_ark') {
        ctx.rotate(p.aci);
        var adim = r * 0.33;
        var s1 = Math.sin(p.tohum) * r * 0.28;
        var s2 = Math.cos(p.tohum * 1.7) * r * 0.28;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.beginPath();
        ctx.moveTo(-r * 0.5, 0);
        ctx.lineTo(-r * 0.5 + adim, s1);
        ctx.lineTo(-r * 0.5 + adim * 2, -s2);
        ctx.lineTo(r * 0.5, 0);

        ctx.globalAlpha = alfa * 0.55;
        ctx.strokeStyle = p.renk;
        ctx.lineWidth = 4.6;
        ctx.stroke();

        ctx.globalAlpha = alfa * 0.96;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.9;
        ctx.stroke();
      } else if (p.tur === 'kristal') {
        ctx.rotate(p.aci);
        ctx.globalAlpha = alfa * 0.9;
        ctx.fillStyle = p.renk;
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.15);
        ctx.lineTo(r * 0.65, 0);
        ctx.lineTo(0, r * 1.15);
        ctx.lineTo(-r * 0.65, 0);
        ctx.closePath();
        ctx.fill();

        ctx.globalAlpha = alfa * 0.85;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      } else if (p.tur === 'kar') {
        ctx.rotate(p.aci);
        ctx.lineCap = 'round';
        ctx.globalAlpha = alfa * 0.38;
        ctx.strokeStyle = '#7CE8FF';
        ctx.lineWidth = 3.6;
        cizKarTanesi(ctx, r);
        ctx.stroke();

        ctx.globalAlpha = alfa * 0.95;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.7;
        cizKarTanesi(ctx, r);
        ctx.stroke();
      } else if (p.tur === 'kabarcik') {
        ctx.globalAlpha = alfa * 0.30;
        ctx.fillStyle = p.renk;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = alfa * 0.88;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = alfa * 0.92;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(-r * 0.34, -r * 0.34, Math.max(1.4, r * 0.24), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.tur === 'cicek') {
        ctx.rotate(p.aci);
        ctx.globalAlpha = alfa * 0.28;
        ctx.fillStyle = '#FFFFFF';
        cizCicek5(ctx, r * 1.18);
        ctx.fill();

        ctx.globalAlpha = alfa * 0.94;
        ctx.fillStyle = p.renk;
        cizCicek5(ctx, r);
        ctx.fill();

        ctx.globalAlpha = alfa * 0.96;
        ctx.fillStyle = (p.renk === '#FFD452' || p.renk === '#FFE89E') ? '#FF7EB3' : '#FFD452';
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(1.8, r * 0.30), 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = alfa * 0.85;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(-r * 0.08, -r * 0.08, Math.max(1.0, r * 0.12), 0, Math.PI * 2);
        ctx.fill();
      } else {
        // 'polen_toz'
        ctx.globalAlpha = alfa * 0.34;
        ctx.fillStyle = p.renk;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = alfa * 0.94;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  function cizUcanDamlalar(ctx) {
    var i, j;
    for (i = 0; i < ucanDamlalar.length; i++) {
      var ud = ucanDamlalar[i];
      var izLen = ud.izX.length;

      // Kuyruk izi
      for (j = 0; j < izLen - 1; j++) {
        var f = (j + 1) / izLen;
        ctx.save();
        ctx.globalAlpha = f * 0.42;
        ctx.fillStyle = ud.renk;
        ctx.beginPath();
        ctx.arc(ud.izX[j], ud.izY[j], ud.yaricap * f * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(ud.x, ud.y);

      // Dis isilti halesi
      ctx.globalAlpha = 0.34;
      ctx.fillStyle = ud.renk;
      ctx.beginPath();
      ctx.arc(0, 0, ud.yaricap * 1.75, 0, Math.PI * 2);
      ctx.fill();

      // Ana meyve suyu kuresi
      ctx.globalAlpha = 0.96;
      ctx.fillStyle = ud.renk;
      ctx.beginPath();
      ctx.arc(0, 0, ud.yaricap, 0, Math.PI * 2);
      ctx.fill();

      // Beyaz cerceve & parlama noktasi
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-ud.yaricap * 0.3, -ud.yaricap * 0.3, ud.yaricap * 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  function cizKonfetiler(ctx) {
    var i;
    for (i = 0; i < konfetiler.length; i++) {
      var kf = konfetiler[i];
      var t = clamp(kf.yas / kf.omur, 0, 1);
      var alfa = t < 0.72 ? 0.96 : (1 - (t - 0.72) / 0.28) * 0.96;
      if (alfa <= 0.01) {
        continue;
      }

      ctx.save();
      ctx.translate(kf.x, kf.y);
      ctx.rotate(kf.aci);
      ctx.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(kf.taklaFaz)));
      ctx.globalAlpha = alfa;
      ctx.fillStyle = kf.renk;

      if (kf.sekil === 'serpinti') {
        ctx.lineCap = 'round';
        ctx.lineWidth = kf.boy;
        ctx.strokeStyle = kf.renk;
        ctx.beginPath();
        ctx.moveTo(-kf.en * 0.5, 0);
        ctx.lineTo(kf.en * 0.5, 0);
        ctx.stroke();
        ctx.globalAlpha = alfa * 0.6;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1.2, kf.boy * 0.3);
        ctx.beginPath();
        ctx.moveTo(-kf.en * 0.3, -kf.boy * 0.18);
        ctx.lineTo(kf.en * 0.15, -kf.boy * 0.18);
        ctx.stroke();
      } else if (kf.sekil === 'yildiz') {
        cizYildiz5(ctx, kf.en * 0.65);
        ctx.fill();
      } else if (kf.sekil === 'daire') {
        ctx.beginPath();
        ctx.arc(0, 0, kf.boy * 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-kf.en * 0.5, -kf.boy * 0.5, kf.en, kf.boy);
      }
      ctx.restore();
    }
  }

  function cizKombolar(ctx, vw, vh, zaman) {
    var i, j;
    for (i = 0; i < kombolar.length; i++) {
      var kb = kombolar[i];
      var t = clamp(kb.yas / kb.omur, 0, 1);

      // Elastik pop-in + yumusak solma
      var olcek;
      if (t < 0.22) {
        var u = t / 0.22;
        var s = 1.7;
        u -= 1;
        olcek = 1 + (u * u * ((s + 1) * u + s));
        olcek = Math.max(0.25, olcek);
      } else if (t > 0.78) {
        olcek = 1 + (t - 0.78) * 0.5;
      } else {
        olcek = 1 + Math.sin((t - 0.22) * Math.PI * 3) * 0.04;
      }

      var alfa = t < 0.72 ? 1 : clamp(1 - (t - 0.72) / 0.28, 0, 1);
      if (alfa <= 0.01) {
        continue;
      }

      var bx = clamp(kb.x, 72, Math.max(72, vw - 72));
      var by = clamp(kb.y, 76, Math.max(76, vh - 76));

      // Sonerken katmanlar ust uste binip kararmasin: once ayri tuvale tam opak ciz,
      // sonra tek parca olarak saydamlastir (renk degismez, yalniz opaklik azalir).
      var anaCtx = ctx;
      var katman = null;
      if (alfa < 0.999) {
        katman = komboKatmanAl(anaCtx);
      }
      if (katman) {
        ctx = katman.ctx;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, katman.boyut, katman.boyut);
        ctx.setTransform(katman.olcek, 0, 0, katman.olcek, katman.boyut / 2, katman.boyut / 2);
        alfa = 1;
      }

      ctx.save();
      if (!katman) {
        ctx.translate(bx, by);
      }
      ctx.rotate(kb.aci + Math.sin(zaman * 8 + i) * 0.04);
      ctx.scale(olcek, olcek);
      ctx.globalAlpha = alfa;

      var buyut = 1 + Math.min(0.3, Math.max(0, kb.sayi - 2) * 0.08);
      ctx.scale(buyut, buyut);

      // Arkada yavas donen gokkusagi isin demeti
      ctx.save();
      ctx.rotate(zaman * 0.9 + i);
      for (j = 0; j < 12; j++) {
        var ia = (j / 12) * Math.PI * 2;
        ctx.globalAlpha = alfa * 0.55;
        ctx.fillStyle = GOKKUSAGI_RENKLER[j % GOKKUSAGI_RENKLER.length];
        ctx.beginPath();
        ctx.moveTo(Math.cos(ia - 0.12) * 30, Math.sin(ia - 0.12) * 30);
        ctx.lineTo(Math.cos(ia) * 88, Math.sin(ia) * 88);
        ctx.lineTo(Math.cos(ia + 0.12) * 30, Math.sin(ia + 0.12) * 30);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = alfa;

      // Dis yildiz rozet (10 uclu yumusak patlama)
      var noktaSayi = 20;
      var disR = 54;
      var icR = 41;

      // Hafif golge katmani (shadowBlur kullanmadan)
      ctx.fillStyle = 'rgba(40, 12, 58, 0.24)';
      ctx.beginPath();
      for (j = 0; j < noktaSayi; j++) {
        var ga = (j / noktaSayi) * Math.PI * 2;
        var gr = (j % 2 === 0 ? disR : icR) + 3;
        var gx = Math.cos(ga) * gr;
        var gy = Math.sin(ga) * gr + 4;
        if (j === 0) {
          ctx.moveTo(gx, gy);
        } else {
          ctx.lineTo(gx, gy);
        }
      }
      ctx.closePath();
      ctx.fill();

      // Ana yildiz rozet
      ctx.beginPath();
      for (j = 0; j < noktaSayi; j++) {
        var a = (j / noktaSayi) * Math.PI * 2;
        var r = j % 2 === 0 ? disR : icR;
        var px = Math.cos(a) * r;
        var py = Math.sin(a) * r;
        if (j === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.closePath();
      var rozetGrad = ctx.createRadialGradient(-12, -14, 4, 0, 0, disR);
      rozetGrad.addColorStop(0, '#FFFFFF');
      rozetGrad.addColorStop(0.15, kb.yildizRenk);
      rozetGrad.addColorStop(0.5, kb.anaRenk);
      rozetGrad.addColorStop(1, kb.anaRenk);
      ctx.fillStyle = rozetGrad;
      ctx.fill();
      ctx.lineJoin = 'round';
      ctx.lineWidth = 9;
      ctx.strokeStyle = kb.koyuRenk;
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      // Rozet etrafinda 3 donen minik yildiz ikonu
      for (j = 0; j < 3; j++) {
        var ya = zaman * 2.8 + j * (Math.PI * 2 / 3);
        ctx.save();
        ctx.translate(Math.cos(ya) * 62, Math.sin(ya) * 62);
        ctx.rotate(zaman * 4 + j);
        ctx.fillStyle = GOKKUSAGI_RENKLER[(j * 2) % GOKKUSAGI_RENKLER.length];
        cizYildiz5(ctx, 11);
        ctx.fill();
        ctx.restore();
      }

      // Sadece buyuk renkli sayi ("x3", "x4", "x5" - kelime YOK!)
      ctx.font = '900 46px "Fredoka", "Nunito", "Arial Rounded MT Bold", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 9;
      ctx.strokeStyle = kb.koyuRenk;
      ctx.strokeText(kb.metin, 0, 2);

      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(kb.metin, 0, 2);

      ctx.restore();

      if (katman) {
        ctx = anaCtx;
        var solAlfa = t < 0.72 ? 1 : clamp(1 - (t - 0.72) / 0.28, 0, 1);
        var yarim = katman.boyut / katman.olcek / 2;
        ctx.save();
        ctx.globalAlpha = solAlfa;
        ctx.drawImage(katman.tuval, bx - yarim, by - yarim, yarim * 2, yarim * 2);
        ctx.restore();
      }
    }
  }

  var komboKatman = null;
  function komboKatmanAl(anaCtx) {
    try {
      var olcek = 1;
      if (anaCtx && typeof anaCtx.getTransform === 'function') {
        var m = anaCtx.getTransform();
        olcek = clamp(Math.sqrt(m.a * m.a + m.b * m.b) || 1, 1, 3);
      }
      var boyut = Math.ceil(360 * olcek);
      if (!komboKatman) {
        var tv = document.createElement('canvas');
        komboKatman = { tuval: tv, ctx: tv.getContext('2d'), boyut: 0, olcek: 1 };
      }
      if (!komboKatman.ctx) {
        return null;
      }
      if (komboKatman.boyut !== boyut) {
        komboKatman.tuval.width = boyut;
        komboKatman.tuval.height = boyut;
        komboKatman.boyut = boyut;
      }
      komboKatman.olcek = olcek;
      return komboKatman;
    } catch (e) {
      return null;
    }
  }

  function cizUstEfektler(ctx, vw, vh, zaman) {
    if (!ctx) {
      return;
    }
    var w = (isFinite(vw) && vw > 0) ? vw : sonVw;
    var h = (isFinite(vh) && vh > 0) ? vh : sonVh;
    sonVw = w;
    sonVh = h;
    var z = isFinite(zaman) ? zaman : icZaman;

    ctx.save();

    // 1. Sok halkalari & kesik parlamalari
    cizHalkalar(ctx);
    cizKesikler(ctx);

    // 2. Bardaga ucan meyve suyu damlalari
    cizUcanDamlalar(ctx);

    // 3. Parcaciklar
    cizParcaciklar(ctx, z);

    // 4. Solan ve aktif sihirli kilic izleri (en fazla 3 aktif parmak)
    var i;
    for (i = 0; i < solanIzler.length; i++) {
      tekIzCiz(ctx, solanIzler[i], z);
    }
    for (i = 0; i < aktifAnahtarlar.length; i++) {
      var iz = aktifIzler[aktifAnahtarlar[i]];
      if (iz) {
        tekIzCiz(ctx, iz, z);
      }
    }

    // 5. Konfeti & kombo rozetleri
    cizKonfetiler(ctx);
    cizKombolar(ctx, w, h, z);

    ctx.restore();
  }

  // --- Sifirlama ---

  function sifirla() {
    aktifIzler = {};
    aktifAnahtarlar = [];
    solanIzler = [];
    lekeler = [];
    kesikler = [];
    parcaciklar = [];
    halkalar = [];
    kombolar = [];
    konfetiler = [];
    ucanDamlalar = [];
    icZaman = 0;
  }

  global.EFEKT = {
    IZ_TIPLERI: IZ_TIPLERI,
    izSec: izSec,
    izAl: izAl,
    izNoktaEkle: izNoktaEkle,
    izTemizle: izTemizle,
    kesimPatlat: kesimPatlat,
    komboPatlat: komboPatlat,
    baloncukPatlat: baloncukPatlat,
    hediyePatlat: hediyePatlat,
    dondurmaSerp: dondurmaSerp,
    konfetiPatlat: konfetiPatlat,
    ucanDamlaEkle: ucanDamlaEkle,
    guncelle: guncelle,
    cizArkaLekeler: cizArkaLekeler,
    cizUstEfektler: cizUstEfektler,
    sifirla: sifirla
  };
})(window);
