// Service worker kecil: menyimpan "pintu masuk" (halaman ini + ikon) agar aplikasi tetap terbuka
// dan menampilkan pesan "tidak ada koneksi" saat luring. Isi aplikasi (Apps Script) selalu diambil dari internet.
const CACHE = 'kmh-pintu-v3';
const BERKAS = ['./', 'index.html', 'manifest.webmanifest', 'apple-touch-icon.png', 'favicon.png', 'ikon-192.png', 'ikon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BERKAS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // Apps Script tidak disentuh
  // jaringan dulu (agar pembaruan halaman ini cepat terbaca), cadangan dari cache
  e.respondWith(fetch(e.request)
    .then(r => { const salin = r.clone(); caches.open(CACHE).then(c => c.put(e.request, salin)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
