// Offline-cache: visar cache direkt och uppdaterar i bakgrunden (ladda om två gånger efter ändring).
const CACHE = 'nova-v24';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/main.js', 'js/data.js', 'js/art.js', 'js/audio.js', 'js/fx.js', 'js/drag.js',
  'js/games/puzzle.js', 'js/games/bubbles.js', 'js/games/xylophone.js', 'js/games/shapes.js',
  'assets/photos/nova1.jpg', 'assets/photos/nova2.jpg', 'assets/photos/nova3.jpg',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request);
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
