// Çevrimdışı çalışma: dosyalar önbellekte. Değişiklikten sonra VERSION'ı artır.
const VERSION = 'pitir-v1';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css?v=1',
  'js/data.js?v=1', 'js/store.js?v=1', 'js/pics.js?v=1', 'js/speech.js?v=1',
  'js/games.js?v=1', 'js/parent.js?v=1', 'js/app.js?v=1',
  'icons/icon-192.png', 'icons/icon-512.png',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // sözlük kayıtları vb. ağdan
  // Önce ağ (güncel kalsın), olmazsa önbellek
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone();
    caches.open(VERSION).then(c => c.put(e.request, copy));
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
