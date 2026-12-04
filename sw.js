/* Service Worker HARMONI - HR PLN ES SBU
 * __BUILD__ diganti otomatis oleh GitHub Actions (commit SHA) supaya setiap deploy memicu pembaruan.
 * Hanya file kerangka (shell) di GitHub Pages yang di-cache; data Apps Script selalu diambil langsung (online).
 */
const CACHE = 'hr-portal-__BUILD__';
const SHELL = [
  './',
  './index.html',
  './offline.html',
  './config.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/favicon-48.png',
  './icons/harmoni-emblem.webp',
  './icons/harmoni-logo.webp',
  './icons/shortcut.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('hr-portal-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Apps Script, CDN, Google: tidak disentuh

  // Navigasi: network-first, cadangan cache lalu halaman offline
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const isShell = url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
          if (res.ok && isShell) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put('./index.html', copy));
          }
          return res;
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./offline.html')))
    );
    return;
  }

  // config.js: network-first agar perubahan URL langsung terpakai
  if (url.pathname.endsWith('/config.js')) {
    event.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      }).catch(() => caches.match(req))
    );
    return;
  }

  // Aset statis: stale-while-revalidate
  event.respondWith(
    caches.match(req).then((cached) => {
      const net = fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
