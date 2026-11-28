const ONEK = 'feza-meyve-kesme-';
const CACHE = 'feza-meyve-kesme-v5';

const SESLER = [
  'basla_1', 'basla_2', 'basla_3',
  'kombo_1', 'kombo_2', 'kombo_3', 'kombo_4', 'kombo_5', 'kombo_6', 'kombo_7',
  'dondurma_1', 'dondurma_2', 'ates_1', 'ates_2', 'hediye_1', 'hediye_2',
  'gokkusagi_1', 'gokkusagi_2',
  'buz_1', 'buz_2',
  'dev_karpuz_1', 'dev_karpuz_2',
  'bardak_1', 'bardak_2', 'bardak_3',
  'kopuk_1', 'kopuk_2',
  'bitis_1', 'bitis_2', 'bitis_3', 'bitis_4'
];

const CORE = [
  './',
  'index.html',
  'style.css',
  'manifest.webmanifest',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'feza_kapak.png',
  'feza.js',
  'feza_resim.js',
  'feza_poz_bekle.png',
  'feza_poz_sevin.png',
  'feza_poz_saskin.png',
  'feza_poz_alkis.png',
  'feza_poz_kes.png',
  'meyveler.js',
  'sahne.js',
  'efekt.js',
  'ses.js',
  'fizik.js',
  'oyun.js',
  'giris.js'
].concat(SESLER.map(function (s) {
  return 'sesler/' + s + '.mp3';
}));

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(CORE);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (k) {
          if (k.startsWith(ONEK) && k !== CACHE) {
            return caches.delete(k);
          }
          return null;
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

function rangeYanitOlustur(request, cached) {
  const rangeBaslik = request.headers.get('range');
  if (!rangeBaslik) {
    return Promise.resolve(cached);
  }
  return cached.arrayBuffer().then(function (buf) {
    const toplam = buf.byteLength;
    const eslesme = /^bytes=(\d*)-(\d*)$/i.exec(rangeBaslik.trim());
    if (!eslesme) {
      return cached;
    }
    let bas = eslesme[1] !== '' ? parseInt(eslesme[1], 10) : 0;
    let son = eslesme[2] !== '' ? parseInt(eslesme[2], 10) : toplam - 1;
    if (eslesme[1] === '' && eslesme[2] !== '') {
      bas = Math.max(0, toplam - son);
      son = toplam - 1;
    }
    if (bas >= toplam || bas > son) {
      return new Response(null, {
        status: 416,
        headers: { 'Content-Range': 'bytes */' + toplam }
      });
    }
    son = Math.min(son, toplam - 1);
    const parca = buf.slice(bas, son + 1);
    const basliklar = new Headers(cached.headers);
    basliklar.set('Content-Range', 'bytes ' + bas + '-' + son + '/' + toplam);
    basliklar.set('Content-Length', String(parca.byteLength));
    return new Response(parca, {
      status: 206,
      statusText: 'Partial Content',
      headers: basliklar
    });
  });
}

function belgeIstegiMi(request, url) {
  if (request.mode === 'navigate') return true;
  if (url.pathname.endsWith('/index.html') || url.pathname === '/' || url.pathname.endsWith('/')) {
    return true;
  }
  return false;
}

self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Gezinti ve index.html için önce ağ, çevrimdışıyken önbellek
  if (belgeIstegiMi(request, url)) {
    event.respondWith(
      fetch(request).then(function (networkRes) {
        if (networkRes && networkRes.status === 200) {
          const kopya = networkRes.clone();
          caches.open(CACHE).then(function (cache) {
            cache.put('index.html', kopya).catch(function () {});
          });
        }
        return networkRes;
      }).catch(function () {
        return caches.match(request, { ignoreSearch: true }).then(function (cached) {
          return cached || caches.match('index.html', { ignoreSearch: true }) || caches.match('./', { ignoreSearch: true });
        });
      })
    );
    return;
  }

  // Tüm varlıklar için önce önbellek (query parametrelerini yoksay), yoksa ağ
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then(function (cached) {
      if (cached) {
        if (request.headers.has('range')) {
          return rangeYanitOlustur(request, cached);
        }
        return cached;
      }
      return fetch(request).then(function (networkRes) {
        if (networkRes && networkRes.status === 200 && networkRes.type === 'basic') {
          const kopya = networkRes.clone();
          caches.open(CACHE).then(function (cache) {
            cache.put(request, kopya).catch(function () {});
          });
        }
        return networkRes;
      });
    })
  );
});
