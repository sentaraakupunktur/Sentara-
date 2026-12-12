// Service worker: menyimpan "kerangka" aplikasi agar terbuka cepat dan terdeteksi sebagai PWA.
// Data pasien selalu diambil langsung dari server (tidak di-cache) agar tidak basi.
const CACHE = 'sentara-v14';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'config.js', 'logo.png', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'tcm-lidah.jpg', 'tcm-wuxing.jpg', 'tcm-food.jpg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return; // API Apps Script lewat jaringan
  // network-first, cadangan dari cache bila offline
  e.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match('index.html')))
  );
});
