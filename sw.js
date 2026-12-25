// Offline-cache: visar cache direkt och uppdaterar i bakgrunden (ladda om två gånger efter ändring).
const CACHE = 'nova-v95';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css?v=24',
  'css/games.css', 'css/feed.css', 'css/count.css', 'css/edges.css', 'css/responsive.css', 'css/learn.css', 'css/spots.css', 'css/toys.css', 'css/scenes.css',
  'js/main.js', 'js/rest.js', 'js/data.js', 'js/art.js', 'js/art2.js', 'js/audio.js', 'js/voice.js', 'js/fx.js', 'js/drag.js', 'js/edges.js', 'js/wardrobe.js', 'js/extras.js', 'js/help.js', 'js/toys.js', 'js/street.js', 'js/scenes.js', 'js/crew.js', 'js/pics.js', 'js/gamer.js', 'js/top.js',
  'js/games/puzzle.js', 'js/games/bubbles.js', 'js/games/xylophone.js', 'js/games/shapes.js',
  'js/games/digger.js', 'js/games/feed.js', 'js/games/count.js', 'js/games/trucks.js', 'js/games/ghosts.js', 'js/games/sizes.js', 'js/games/fish.js', 'js/games/apples.js', 'js/games/peek.js', 'js/games/wash.js', 'js/games/wood.js', 'js/games/memory.js', 'js/games/paint.js', 'js/games/shadows.js',
  'assets/rost.bin', 'assets/photos/nova1.jpg', 'assets/photos/nova2.jpg', 'assets/photos/nova3.jpg',
  'icons/nova-180.png?v=2', 'icons/nova-192.png?v=2', 'icons/nova-512.png?v=2'
];
// Varje fil hämtas för sig: en fil som strular stoppar inte resten av offline-cachen
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f =>
    fetch(new Request(f, { cache: 'reload' })).then(r => { if (r.ok) return c.put(f, r); throw new Error(f); })
  ))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    // cache först (snabb start), annars utan ?-parametrar, och sidor faller tillbaka på index.html
    const hit = await c.match(req) || await c.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await c.match('index.html') || await c.match('./') : undefined);
    const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; })
      .catch(() => hit || new Response('', { status: 504, statusText: 'offline' }));
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
