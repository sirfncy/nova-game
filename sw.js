// Offline-cache: visar cache direkt och uppdaterar i bakgrunden (ladda om två gånger efter ändring).
const CACHE = 'nova-v83';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css?v=20',
  'css/games.css', 'css/feed.css', 'css/count.css', 'css/edges.css', 'css/responsive.css', 'css/learn.css',
  'js/main.js', 'js/data.js', 'js/art.js', 'js/art2.js', 'js/audio.js', 'js/fx.js', 'js/drag.js', 'js/edges.js', 'js/wardrobe.js', 'js/extras.js',
  'js/games/puzzle.js', 'js/games/bubbles.js', 'js/games/xylophone.js', 'js/games/shapes.js',
  'js/games/digger.js', 'js/games/feed.js', 'js/games/count.js', 'js/games/trucks.js', 'js/games/ghosts.js', 'js/games/sounds.js', 'js/games/sizes.js',
  'assets/photos/nova1.jpg', 'assets/photos/nova2.jpg', 'assets/photos/nova3.jpg',
  'icons/nova-180.png?v=2', 'icons/nova-192.png?v=2', 'icons/nova-512.png?v=2'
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
