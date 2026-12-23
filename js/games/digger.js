// Gräv med grävmaskinen: dra fingret över jorden, skopan gräver bort jorden och skatter dyker upp.
import { sfx, tone } from '../audio.js';
import { burst } from '../fx.js';
import { say } from '../extras.js';
import { upp, sunk } from '../drag.js';
import { scene as backdrop, toned, hill, tree, bush, cloud, sun, house } from '../scenes.js';
import { stand, seat, ride, cheer } from '../crew.js';
import { pic } from '../pics.js';

const TREASURES = { bone: 'Ett ben', diamond: 'En diamant', star: 'En stjärna', worm: 'En larv', carrot: 'En morot', coin: 'En peng', shell: 'En snäcka', crown: 'En krona', mushroom: 'En svamp', ladybird: 'En nyckelpiga', teddy: 'En nalle', dino: 'En dinosaurie' };
const NS = 'http://www.w3.org/2000/svg';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Ladda games.css om den inte redan finns i sidan
function ensureCss() {
  if (document.querySelector('link[href*="games.css"]')) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = new URL('../../css/games.css', import.meta.url).href;
  document.head.append(l);
}

export default function start(root, ctx) {
  ensureCss();
  const vw = innerWidth, vh = innerHeight, u = vh / 100;
  const lv = clamp(ctx.level || 0, 0, 5);
  const goal = [3, 3, 4, 4, 5, 6][lv];
  const tSize = [14, 13, 12, 11, 10, 9.5][lv] * u;       // skattens storlek
  const digR = [8, 7.5, 7, 7, 6.8, 6.5][lv] * u;         // grävradie
  const groundY = Math.round(vh * 0.4);
  const dpr = Math.min(2, devicePixelRatio || 1);
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  let raf = 0, found = 0, done = false;

  const layer = (tag, cls, z) => {
    const el = document.createElement(tag);
    el.className = 'dig-layer ' + cls;
    el.style.zIndex = z;
    root.append(el);
    return el;
  };

  // --- Himmel, kullar och farmor och farfars hus ---
  backdrop(root, (W, H) => {
    const land = W > H, far = hill(W, H, groundY - 9 * u, 3 * u, 1.3, 1.1, ['#b9e3a8', '#93cf8d']), near = hill(W, H, groundY - 3 * u, 1.4 * u, 1.8, 3, ['#9ed891', '#7cc474']);
    const hx = W * (land ? .43 : .42), T = (x, k, v) => tree(x, near.at(x) + 1.5 * u, k * u, v);
    return toned(0, 0, W, groundY, ['#9fd8ff', '#e4f5ff']) + sun(W * (land ? .665 : .67), groundY * (land ? .32 : .43), 6 * u) + cloud(W * .28, groundY * .3, 20 * u) + cloud(W * .93, groundY * .44, 17 * u) + (land ? cloud(W * .74, groundY * .52, 14 * u) : '')
      + far.svg + T(W * .22, 17, 3) + T(W * .7, 18, 3) + near.svg + T(hx - 21 * u, 20, 0) + (land ? house('farmor', hx, near.at(hx) + 2.4 * u, 21 * u) + T(hx + 22 * u, 17, 1) : T(W * .44, 22, 1)) + bush(W * .97, near.at(W * .97) + 3 * u, 14 * u);
  });

  // --- Hålbotten (mörk jord bakom) ---
  const hole = layer('div', 'dig-hole', 1);
  Object.assign(hole.style, { top: groundY + 'px', width: vw + 'px', height: vh - groundY + 'px' });

  // --- Skatter under jorden ---
  const pick = Object.keys(TREASURES).sort(() => Math.random() - 0.5).slice(0, goal);
  const items = [];
  const minX = vw * 0.05 + tSize / 2, maxX = vw * 0.95 - tSize / 2;
  const minY = groundY + 4 * u + tSize / 2, maxY = vh - tSize * 0.6;
  for (let i = 0; i < goal; i++) {
    let x, y, tries = 0;
    do {
      x = minX + Math.random() * (maxX - minX);
      y = minY + Math.random() * (maxY - minY);
      tries++;
    } while (tries < 200 && items.some(t => Math.hypot(t.x - x, t.y - y) < tSize * (tries < 120 ? 1.5 : 1.1)));
    const el = document.createElement('div');
    el.className = 'dig-treasure';
    el.innerHTML = pic(pick[i]);
    el.dataset.k = pick[i];
    Object.assign(el.style, { left: x + 'px', top: y + 'px', width: tSize + 'px', height: tSize + 'px', zIndex: 2 });
    root.append(el);
    items.push({ el, x, y, r: tSize * 0.42, got: false, near: true });
  }

  // --- Jorden (canvas som suddas bort) ---
  const dirt = layer('canvas', 'dig-dirt', 3);
  const dh = vh - groundY;
  dirt.width = Math.round(vw * dpr); dirt.height = Math.round(dh * dpr);
  Object.assign(dirt.style, { top: groundY + 'px', width: vw + 'px', height: dh + 'px' });
  const dc = dirt.getContext('2d', { willReadFrequently: true });
  dc.setTransform(dpr, 0, 0, dpr, 0, 0);
  {
    const g = dc.createLinearGradient(0, 0, 0, dh);
    g.addColorStop(0, '#b07a45'); g.addColorStop(1, '#7a4a24');
    dc.fillStyle = g; dc.fillRect(0, 0, vw, dh);
    // Vågiga lager som blir mörkare längre ner
    [[0.35, '#a26c3b'], [0.65, '#8f5c30'], [0.85, '#7d4d26']].forEach(([f, c]) => {
      dc.fillStyle = c; dc.beginPath(); dc.moveTo(0, dh);
      for (let x = 0; x <= vw + 20; x += 20) dc.lineTo(x, dh * f + Math.sin(x / (9 * u) + f * 9) * 1.6 * u);
      dc.lineTo(vw, dh); dc.closePath(); dc.fill();
    });
    // Prickar
    for (let i = 0; i < vw * dh / 900; i++) {
      dc.fillStyle = Math.random() < 0.7 ? 'rgba(70,40,15,.35)' : 'rgba(255,220,170,.25)';
      dc.beginPath(); dc.arc(Math.random() * vw, Math.random() * dh, 0.2 * u + Math.random() * 0.5 * u, 0, 7); dc.fill();
    }
    // Små stenar
    for (let i = 0; i < 26; i++) {
      const x = Math.random() * vw, y = 4 * u + Math.random() * (dh - 5 * u), r = 0.8 * u + Math.random() * 1.4 * u;
      dc.fillStyle = ['#9c958c', '#b5ada2', '#8a8178'][i % 3];
      dc.beginPath(); dc.ellipse(x, y, r * 1.3, r, Math.random() * 3, 0, 7); dc.fill();
      dc.fillStyle = 'rgba(255,255,255,.35)';
      dc.beginPath(); dc.ellipse(x - r * 0.4, y - r * 0.35, r * 0.4, r * 0.25, 0, 0, 7); dc.fill();
    }
    // Gräskant överst
    dc.fillStyle = '#6bcb77';
    dc.beginPath(); dc.moveTo(0, 0);
    for (let x = 0; x <= vw + 12; x += 12) dc.lineTo(x, 2.2 * u + Math.sin(x * 0.7) * 0.6 * u);
    dc.lineTo(vw, 0); dc.closePath(); dc.fill();
  }
  dc.globalCompositeOperation = 'destination-out';
  dc.lineCap = 'round'; dc.lineJoin = 'round';

  // --- Scen-SVG: lastbil, grävmaskin, arm ---
  const scene = document.createElementNS(NS, 'svg');
  scene.setAttribute('class', 'dig-layer dig-scene');
  scene.setAttribute('width', vw); scene.setAttribute('height', vh);
  scene.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
  scene.style.zIndex = 4;
  root.append(scene);

  // Lastbil (lokala enheter: 160 bred, ursprung nere till vänster på marken)
  const slim = vw < vh, kt = u * (slim ? .2 : .22);
  const truckX = vw - 165 * kt - vw * 0.02, truckY = groundY + 1.5 * u;
  const bedL = truckX + 56 * kt, bedR = truckX + 160 * kt, bedTop = truckY - 85 * kt;
  scene.insertAdjacentHTML('beforeend', `<g transform="translate(${truckX},${truckY}) scale(${kt})"><g class="dig-truck">
    <ellipse class="dig-heap" cx="108" cy="-85" rx="50" ry="3" fill="#8a5a2b"/>
    <path d="M55 -32 L160 -32 L165 -86 L52 -86 Z" fill="#ff9f1c" stroke="#ff9f1c" stroke-width="8" stroke-linejoin="round"/>
    <path d="M62 -44 L153 -44 M60 -60 L156 -60 M58 -75 L158 -75" stroke="#f08a00" stroke-width="4" stroke-linecap="round"/>
    <rect x="3" y="-36" width="157" height="16" rx="7" fill="#3a6fd8"/>
    <path d="M-2 -32 V-96 Q-2 -114 16 -114 H40 Q52 -114 52 -102 V-32Z" fill="#4d96ff"/><path d="M-2 -46 H52 V-32 H-2Z" fill="#2f74dd" opacity=".5"/>
    <rect x="4" y="-107" width="42" height="42" rx="9" fill="#cdeeff"/>
    ${seat('Farmor', 5, -106, 40)}
    <path d="M9 -103 L18 -103 L9 -88 Z" fill="#fff" opacity=".5" pointer-events="none"/>
    <circle cx="6" cy="-40" r="4" fill="#ffe066"/>
    ${[30, 118, 142].map(cx => `<circle cx="${cx}" cy="-14" r="14" fill="#3d3d46"/><circle cx="${cx}" cy="-14" r="6" fill="#c9c9d2"/>`).join('')}
  </g></g>`);
  // Spöket sitter bredvid lastbilen och tittar på
  stand(root, 'Spöket', { x: truckX - 5 * u, foot: groundY + .6 * u, h: 27 * u });
  const heapEl = scene.querySelector('.dig-heap');
  const truckEl = scene.querySelector('.dig-truck');

  // Grävmaskin (lokala enheter: ca 112 bred, 108 hög)
  const ke = u * (slim ? .22 : .24);
  const exY = groundY + 2 * u;
  const exMin = vw * 0.01, exMax = truckX - 118 * ke;
  // grävmaskinen vilar till höger om hemknappen när den annars skulle skymma farfar (på telefon)
  const btn = Math.max(vh * .11, 70) + 2 * u, exHome = clamp(exY - 115 * ke < btn + sunk() ? btn + 1.5 * u : vw * .02, exMin, exMax);
  let exX = exHome;
  scene.insertAdjacentHTML('beforeend', `<g class="dig-ex"><g transform="scale(${ke})">
    <rect x="0" y="-24" width="112" height="24" rx="12" fill="#4a4a52"/>
    ${[16, 40, 64, 88].map(cx => `<circle cx="${cx}" cy="-12" r="7" fill="#9a9aa5"/><circle cx="${cx}" cy="-12" r="3" fill="#6b6b75"/>`).join('')}
    <rect x="6" y="-58" width="106" height="36" rx="12" fill="#ffc93c"/>
    <rect x="6" y="-34" width="106" height="12" rx="6" fill="#f0b020"/>
    <rect x="84" y="-74" width="7" height="18" rx="3" fill="#666"/>
    <circle class="dig-beacon" cx="40" cy="-117" r="4.5" fill="#ff9f1c"/>
    <rect x="6" y="-115" width="68" height="64" rx="15" fill="#ffc93c"/>
    <rect x="14" y="-108" width="52" height="47" rx="10" fill="#cdeeff"/>
    ${seat('Farfar', 17, -106, 45)}
    <path d="M19 -103 L30 -103 L19 -87 Z" fill="#fff" opacity=".5" pointer-events="none"/>
    <circle cx="100" cy="-50" r="8" fill="#e0a800"/>
  </g></g>`);
  const exG = scene.querySelector('.dig-ex');
  const P = { x: 0, y: exY - 50 * ke };   // armens fäste (x följer maskinen)
  const placeEx = () => { P.x = exX + 100 * ke; exG.setAttribute('transform', `translate(${exX},${exY})`); };
  placeEx();
  ride(scene, el => el.dataset.who === 'Farmor' && later(() => sfx.honk(), 350));

  const BOFF = 5.5 * u;   // skopans mitt under handleden
  // Armlängder: kort bom, lång sticka. Maskinen kör i sidled så armen når.
  // (bommen är inte längre än att armbågen ryms under skärmens överkant)
  const L1 = Math.min(26 * u, P.y - upp() - 3 * u), L2 = Math.max(52 * u, (vh - P.y) * 1.05 - L1);
  const R = (L1 + L2) * 0.85;   // armen är som snyggast lagom utsträckt
  const offX = ty => Math.max(15 * u, Math.sqrt(Math.max(0, R * R - (ty - BOFF - P.y) ** 2)));
  const armW = 4.2 * u;
  // armen ritas bakom hytten så att den aldrig skymmer farfar
  exG.insertAdjacentHTML('beforebegin', `<g class="dig-arm">
    <line class="pist" stroke="#8d8d96" stroke-width="${1.3 * u}" stroke-linecap="round"/>
    <path class="seg-o" fill="none" stroke="#d99a00" stroke-width="${armW + 0.9 * u}" stroke-linecap="round" stroke-linejoin="round"/>
    <path class="seg" fill="none" stroke="#ffc93c" stroke-width="${armW}" stroke-linecap="round" stroke-linejoin="round"/>
    <circle class="elb" r="${1.6 * u}" fill="#e0a800"/>
    <g class="bucket">
      <path d="M-4.2 0 L4.2 0 Q6.4 5 3.2 9 L-3.2 9 Q-5.8 5 -4.2 0 Z" fill="#f2b705" stroke="#c98f00" stroke-width=".7" stroke-linejoin="round"/>
      <path d="M-3.2 9 L-2.3 11.5 L-1.3 9 Z M-0.6 9 L0.3 11.5 L1.2 9 Z M1.9 9 L2.8 11.3 L3.4 9 Z" fill="#8a8a94"/>
      <circle cx="0" cy="0" r="1.5" fill="#d99a00"/>
    </g>
  </g>`);
  const segO = scene.querySelector('.seg-o'), seg = scene.querySelector('.seg');
  const pist = scene.querySelector('.pist'), elb = scene.querySelector('.elb'), bucket = scene.querySelector('.bucket');

  // viloläge: skopan vid marken framför maskinen, eller ovanför flaket om skärmen är för smal
  const rest = () => { const x = P.x + R * 0.8; return x < truckX - 14 * u ? { x, y: groundY - 2 * u } : { x: (bedL + bedR) / 2, y: bedTop - 6 * u }; };
  const arm = { x: rest().x, y: rest().y, tx: rest().x, ty: rest().y, rot: 0 };
  let lastDrive = 0;
  let lastMove = 0;

  function drawArm() {
    // Handleden ska hamna så att skopans mitt är vid målet
    const wx = arm.x, wy = arm.y - BOFF;
    let dx = wx - P.x, dy = wy - P.y;
    const d = clamp(Math.hypot(dx, dy), (L1 - L2) + 0.25 * L1, L1 + L2 - 1);
    const a = Math.atan2(dy, dx);
    const A = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const ex = P.x + Math.cos(a - A) * L1, ey = P.y + Math.sin(a - A) * L1;
    const sa = Math.atan2(wy - ey, wx - ex);
    const hx = ex + Math.cos(sa) * L2, hy = ey + Math.sin(sa) * L2;
    const path = `M${P.x},${P.y} L${ex},${ey} L${hx},${hy}`;
    segO.setAttribute('d', path); seg.setAttribute('d', path);
    elb.setAttribute('cx', ex); elb.setAttribute('cy', ey);
    pist.setAttribute('x1', exX + 72 * ke); pist.setAttribute('y1', exY - 40 * ke);
    pist.setAttribute('x2', P.x + (ex - P.x) * 0.45); pist.setAttribute('y2', P.y + (ey - P.y) * 0.45);
    arm.rot += (clamp((sa * 180 / Math.PI - 90) * 0.35, -30, 30) - arm.rot) * 0.2;
    bucket.setAttribute('transform', `translate(${hx},${hy}) rotate(${arm.rot}) scale(${u})`);
  }

  // --- Partiklar (smulor) ---
  const pc = layer('canvas', 'dig-parts', 5);
  pc.width = Math.round(vw * dpr); pc.height = Math.round(vh * dpr);
  Object.assign(pc.style, { width: vw + 'px', height: vh + 'px' });
  const px = pc.getContext('2d');
  px.setTransform(dpr, 0, 0, dpr, 0, 0);
  const parts = [];
  const CRUMB = ['#8a5a2b', '#a26c3b', '#6e4424', '#b9844f'];
  function crumbs(x, y, n) {
    for (let i = 0; i < n && parts.length < 260; i++) {
      parts.push({
        x: x + (Math.random() - 0.5) * digR, y: y + (Math.random() - 0.5) * digR * 0.6,
        vx: (Math.random() - 0.5) * 0.9 * u, vy: -(0.4 + Math.random()) * u,
        r: (0.35 + Math.random() * 0.7) * u, life: 1, c: CRUMB[(Math.random() * 4) | 0]
      });
    }
  }

  // --- Ljud ---
  let lastScrape = 0;
  function scrape() {
    const now = performance.now();
    if (now - lastScrape < 110) return;
    lastScrape = now;
    tone(70 + Math.random() * 30, { dur: 0.14, type: 'sawtooth', vol: 0.05, to: 45 });
    tone(260 + Math.random() * 220, { dur: 0.06, type: 'triangle', vol: 0.03, to: 140 });
  }

  // --- Jordklumpar till flaket ---
  let heap = 0, dug = 0, flying = 0;
  function clump(x, y) {
    if (flying >= 3) return;
    flying++;
    const el = document.createElement('div');
    el.className = 'dig-clump';
    const s = 4.5 * u;
    Object.assign(el.style, { left: x + 'px', top: y + 'px', width: s + 'px', height: s * 0.8 + 'px', zIndex: 6 });
    root.append(el);
    const tx = bedL + (bedR - bedL) * (0.3 + Math.random() * 0.4) - x, ty = bedTop - 1 * u - y;
    const apex = Math.max(10 * u, -ty + 12 * u);
    const kf = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      kf.push({ transform: `translate(calc(-50% + ${tx * t}px), calc(-50% + ${ty * t - apex * 4 * t * (1 - t)}px)) rotate(${t * 300}deg)` });
    }
    el.animate(kf, { duration: 900, easing: 'linear' }).onfinish = () => {
      el.remove(); flying--;
      heap = Math.min(heap + 1, 10);
      heapEl.setAttribute('ry', 3 + heap * 2.1);
      tone(120, { dur: 0.12, type: 'triangle', vol: 0.15, to: 70 });
    };
  }

  // --- Räknare ---
  const count = document.createElement('div');
  count.className = 'count';
  count.textContent = `0/${goal}`;
  root.append(count);

  // --- Tips-glitter om inget hittas på ett tag ---
  const hint = layer('div', 'dig-hint', 5);
  hint.textContent = '✨';
  hint.style.fontSize = 7 * u + 'px';
  let lastFind = performance.now();
  function updateHint(now) {
    const left = items.filter(t => !t.got);
    if (!left.length || now - lastFind < 6000) { hint.classList.remove('on'); return; }
    if (!hint.classList.contains('on')) {
      const t = left[(Math.random() * left.length) | 0];
      hint.style.left = t.x + 'px'; hint.style.top = t.y + 'px';
      hint.classList.add('on');
    }
  }

  // --- Gräv ---
  const ptrs = new Map();
  function dig(x0, y0, x1, y1) {
    if (y1 < groundY - digR * 0.3 && y0 < groundY - digR * 0.3) return;
    dc.lineWidth = digR * 2;
    dc.beginPath(); dc.moveTo(x0, y0 - groundY); dc.lineTo(x1 + 0.01, y1 - groundY); dc.stroke();
    const dist = Math.hypot(x1 - x0, y1 - y0);
    crumbs(x1, y1, 2 + Math.min(4, (dist / u) | 0));
    scrape();
    dug += dist + 0.5 * u;
    if (dug > vh * 0.7) { dug = 0; clump(x1, y1); }
    items.forEach(t => { if (!t.got && Math.hypot(t.x - x1, t.y - y1) < t.r + digR + dist) t.near = true; });
    if (hint.classList.contains('on')) { lastFind = performance.now() - 3000; hint.classList.remove('on'); }
  }

  function coverage(t) {
    const x0 = Math.max(0, Math.floor((t.x - t.r) * dpr)), y0 = Math.max(0, Math.floor((t.y - t.r - groundY) * dpr));
    const w = Math.min(dirt.width - x0, Math.ceil(t.r * 2 * dpr)), h = Math.min(dirt.height - y0, Math.ceil(t.r * 2 * dpr));
    if (w <= 0 || h <= 0) return 1;
    const data = dc.getImageData(x0, y0, w, h).data;
    const step = Math.max(2, Math.round(3 * dpr)), cx = t.x * dpr - x0, cy = (t.y - groundY) * dpr - y0, rr = (t.r * dpr) ** 2;
    let tot = 0, clr = 0;
    for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
      if ((x - cx) ** 2 + (y - cy) ** 2 > rr) continue;
      tot++;
      if (data[(y * w + x) * 4 + 3] < 60) clr++;
    }
    return tot ? clr / tot : 1;
  }

  function reveal(t) {
    t.got = true;
    lastFind = performance.now();
    hint.classList.remove('on');
    const el = t.el;
    el.style.zIndex = 6;
    burst(t.x, t.y, { n: 12, r: tSize * 0.9 });
    sfx.pling(found + 2);
    say(TREASURES[el.dataset.k] + '!', null, true);
    later(() => cheer(root, found === goal), 900);
    const s = 0.62;
    const ex = bedL + (bedR - bedL) * (0.18 + (found % 4) * 0.21) + (Math.random() - 0.5) * 2 * u;
    const ey = bedTop - (3 + heap * 0.5) * u - Math.floor(found / 4) * 3 * u;
    const dx = ex - t.x, dy = ey - t.y, lift = 7 * u, apex = 14 * u;
    const kf = [
      { transform: 'translate(-50%,-50%) scale(1)', offset: 0 },
      { transform: `translate(-50%, calc(-50% - ${lift}px)) scale(1.4) rotate(-12deg)`, offset: 0.22 },
      { transform: `translate(-50%, calc(-50% - ${lift}px)) scale(1.35) rotate(10deg)`, offset: 0.34 }
    ];
    for (let i = 1; i <= 8; i++) {
      const k = i / 8;
      kf.push({
        transform: `translate(calc(-50% + ${dx * k}px), calc(-50% + ${dy * k - lift * (1 - k) - apex * 4 * k * (1 - k)}px)) scale(${1.35 + (s - 1.35) * k}) rotate(${10 - 10 * k}deg)`,
        offset: 0.34 + 0.66 * k
      });
    }
    const anim = el.animate(kf, { duration: 1500, easing: 'ease-in-out', fill: 'forwards' });
    anim.onfinish = () => {
      Object.assign(el.style, { left: ex + 'px', top: ey + 'px', transform: `translate(-50%,-50%) scale(${s})` });
      anim.cancel();
      el.classList.add('dig-loaded');
      sfx.pop(found);
      truckEl.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(3px)' }, { transform: 'translateY(0)' }], { duration: 250 });
      found++;
      count.textContent = `${found}/${goal}`;
      count.classList.remove('bump'); void count.offsetWidth; count.classList.add('bump');
      if (found === goal && !done) {
        done = true;
        later(() => {
          sfx.honk();
          truckEl.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }, { transform: 'translateY(-4px)' }, { transform: 'translateY(0)' }], { duration: 600 });
        }, 250);
        later(() => ctx.win({ exit: true }), 900);
      }
    };
  }

  // --- Pekare ---
  function down(e) {
    if (e.target.closest && e.target.closest('.crew, .crew-ride')) return; // man hälsar på någon, då ska skopan inte svepa dit
    e.preventDefault();
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    arm.tx = e.clientX; arm.ty = e.clientY; lastMove = performance.now();
    dig(e.clientX, e.clientY, e.clientX, e.clientY);
  }
  function move(e) {
    const p = ptrs.get(e.pointerId);
    if (!p) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    const list = evs.length ? evs : [e];
    for (const ev of list) {
      dig(p.x, p.y, ev.clientX, ev.clientY);
      p.x = ev.clientX; p.y = ev.clientY;
    }
    arm.tx = p.x; arm.ty = p.y; lastMove = performance.now();
  }
  function up(e) { ptrs.delete(e.pointerId); }
  root.addEventListener('pointerdown', down);
  addEventListener('pointermove', move);
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);

  // --- Huvudloop ---
  let lastCheck = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!ptrs.size && now - lastMove > 1500) {
      if (Math.abs(exHome - exX) > .5 && exX < exHome) { exX += Math.min(exHome - exX, .6 * u); placeEx(); }
      const r = rest(); arm.tx = r.x; arm.ty = r.y;
    }
    // Kör maskinen mot fingret så armen räcker
    if (ptrs.size) {
      const want = clamp(arm.tx - offX(arm.ty) - 100 * ke, exMin, exMax);
      const step = (want - exX) * 0.05;
      if (Math.abs(step) > 0.3) {
        exX += clamp(step, -1.2 * u, 1.2 * u);
        if (now - lastDrive > 180) { lastDrive = now; tone(55 + Math.random() * 10, { dur: 0.2, type: 'square', vol: 0.03, to: 48 }); }
      }
      placeEx();
    }
    const k = ptrs.size ? 0.4 : 0.06;
    arm.x += (arm.tx - arm.x) * k; arm.y += (arm.ty - arm.y) * k;
    drawArm();

    px.clearRect(0, 0, vw, vh);
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i];
      q.x += q.vx; q.y += q.vy; q.vy += 0.09 * u; q.life -= 0.025;
      if (q.life <= 0) { parts.splice(i, 1); continue; }
      px.globalAlpha = Math.min(1, q.life * 2);
      px.fillStyle = q.c;
      px.beginPath(); px.arc(q.x, q.y, q.r, 0, 7); px.fill();
    }
    px.globalAlpha = 1;

    if (now - lastCheck > 140) {
      lastCheck = now;
      for (const t of items) {
        if (t.got || !t.near) continue;
        t.near = false;
        if (coverage(t) > 0.55) reveal(t);
      }
      updateHint(now);
    }
  }
  drawArm();
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    timers.forEach(clearTimeout); timers.clear();
    root.removeEventListener('pointerdown', down);
    removeEventListener('pointermove', move);
    removeEventListener('pointerup', up);
    removeEventListener('pointercancel', up);
  };
}
