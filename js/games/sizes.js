// Stora och små – dra de stora sakerna till den stora lådan (hos stora pappa) och de små till den lilla (hos lilla Nova).
// Rösten säger "Stor!" och "Liten!" så man lär sig orden.
import { makeDrag } from '../drag.js';
import { sfx } from '../audio.js';
import { burst } from '../fx.js';
import { say, sayNext } from '../extras.js';
import { scene, box, oval, toned, planks, shelf, bunting, ceiling, top } from '../scenes.js';
import { stand, cheer } from '../crew.js';
import { pic } from '../pics.js';

const THINGS = ['teddy', 'apple', 'elephant', 'ball', 'car', 'duck', 'strawberry', 'dino', 'gift', 'rabbit', 'flower', 'turtle', 'snail', 'crown'];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

const boxSVG = (c1, c2, c3) => `<svg viewBox="0 0 200 140" preserveAspectRatio="none">
  <path d="M10 40 L190 40 L176 134 Q175 138 170 138 L30 138 Q25 138 24 134Z" fill="${c1}"/>
  <path d="M10 40 L190 40 L186 62 L14 62Z" fill="${c2}"/>
  <path d="M40 76 V124 M70 76 V124 M100 76 V124 M130 76 V124 M160 76 V124" stroke="rgba(0,0,0,.08)" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="100" cy="40" rx="92" ry="10" fill="${c3}"/><ellipse cx="100" cy="38" rx="86" ry="6" fill="rgba(0,0,0,.12)"/></svg>`;

// Lekrummet: prickig tapet, vimplar, hyllorna som sakerna står på, trägolv och matta
const playroom = shelves => (W, H) => {
  const u = H / 100, land = W > H, floor = H * .86;
  let dots = '';
  for (let r = 0, y = 5 * u; y < floor; r++, y += 9 * u) for (let x = (r % 2 ? 4.5 : 0) * u; x < W + 5 * u; x += 9 * u) dots += oval(x, y, 1 * u, 1 * u, ['#ffd9a8', '#ffc9d6', '#c9e6f7'][(r + Math.round(x / 9 / u)) % 3]);
  return toned(0, 0, W, floor, ['#fff6e2', '#ffeccb']) + dots + bunting(W * (land ? .13 : .2), W * (land ? .715 : .97), Math.max(H * (land ? .015 : .105), top + u), (top ? 3 : 4) * u, u) + ceiling(W, u, '#fff4de') + shelves.map(y => shelf(W * .025, W * .975, y, u)).join('')
    + planks(W, floor, H, 3, '#e3b57f', '#c8935a', u) + box(0, floor - 2.4 * u, W, 2.8 * u, '#fff') + box(0, floor + .2 * u, W, .5 * u, '#8a5a30', 0, 'opacity=".25"') + oval(W / 2, H * .955, Math.min(W * .47, 70 * u), 5 * u, '#8ec7f2') + oval(W / 2, H * .952, Math.min(W * .43, 64 * u), 4 * u, '#b9defa');
};

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const PAIRS = [1, 1, 2, 2, 3, 3][lv];
  root.classList.add('sz-game');
  const vw = innerWidth, vh = innerHeight, land = vw > vh;
  const rows = !land && PAIRS > 2 ? 2 : 1, per = PAIRS * 2 / rows; // stående skärm: två hyllor när det är många saker
  const BIG = Math.min(vh * (PAIRS > 2 && land ? .22 : .25), vw * .2, vw * .95 / per * .94), SMALL = BIG * .46;
  // hyllorna: sakerna står på dem, nedanför hemknappen
  const shelves = rows > 1 ? [vh * .335, vh * .545] : [Math.max(vh * .43, Math.max(vh * .13, 80) + BIG)];
  scene(root, playroom(shelves));
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  // Lådorna: en stor och en liten, med en stor och en liten nalle som visar vilken som är vilken
  const bigW = Math.min(vw * .44, vh * .62), bigH = vh * .32, smW = bigW * .5, smH = bigH * .58;
  const mk = (cls, x, w, h, c1, c2, c3, hs) => {
    const b = document.createElement('div');
    b.className = 'sz-box ' + cls;
    b.style.cssText = `left:${x}px;top:${vh - h - vh * .04}px;width:${w}px;height:${h}px`;
    b.innerHTML = `${boxSVG(c1, c2, c3)}<span class="sz-hint" style="width:${hs}px;height:${hs}px">${pic('teddy')}</span>`;
    root.append(b);
    return b;
  };
  const gap = vw * .06;
  const total = bigW + smW + gap, x0 = (vw - total) / 2;
  const bigBox = mk('big', x0, bigW, bigH, '#ff9f5a', '#ffb877', '#c9642a', bigH * .5);
  const smallBox = mk('small', x0 + bigW + gap, smW, smH, '#5aa9ff', '#86c2ff', '#2f73c4', smH * .44);
  // stora pappa står vid den stora lådan, lilla Nova vid den lilla
  const h = Math.min(vh * .5, vw * .36, (vh * .925 - shelves[shelves.length - 1] - vh * .03) / 1.03);
  stand(root, 'Pappa', { x: Math.max(h * .27, x0 + bigW * .02), foot: vh * .925, h, z: 0 });
  stand(root, 'Nova', { x: Math.min(vw - h * .25, x0 + bigW + gap + smW * 1.02), foot: vh * .925, h, z: 0 });
  bigBox.addEventListener('tap', () => { say('Stor', null, true); sfx.boing(0); });
  smallBox.addEventListener('tap', () => { say('Liten', null, true); sfx.boing(6); });

  // Sakerna: samma sak i stor och liten storlek
  const kinds = shuffle([...THINGS]).slice(0, PAIRS);
  const items = shuffle(kinds.flatMap(k => [{ k, big: true }, { k, big: false }]));
  const slotW = vw * .95 / per;
  let left = items.length;
  items.forEach((it, i) => {
    const s = it.big ? BIG : SMALL;
    const d = document.createElement('div');
    d.className = 'sz-item' + (it.big ? ' big' : ' small');
    const x = vw * .025 + slotW * (i % per) + (slotW - s) / 2, y = shelves[(i / per) | 0] - s * .95;
    d.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;animation-delay:${i * .1}s`;
    d.innerHTML = pic(it.k);
    root.append(d);
    const home = { x, y };
    makeDrag(d, {
      start() { say(it.big ? 'Stor' : 'Liten', null, true); },
      end(el, ex, ey) {
        const cx = ex + s / 2, cy = ey + s / 2;
        const inBox = b => { const r = b.getBoundingClientRect(); return cx > r.left - s * .2 && cx < r.right + s * .2 && cy > r.top - s * .5 && cy < r.bottom; };
        const right = it.big ? bigBox : smallBox, wrong = it.big ? smallBox : bigBox;
        if (inBox(right)) {
          const r = right.getBoundingClientRect();
          el.dataset.locked = '1';
          el.classList.add('snap', 'in');
          el.style.left = r.left + r.width / 2 - s / 2 + (Math.random() - .5) * r.width * .4 + 'px';
          el.style.top = r.top + r.height * .18 - s / 2 + 'px';
          sfx.pling(items.length - left + 1);
          burst(r.left + r.width / 2, r.top + r.height * .2, { n: 12, r: r.width * .5 });
          say(it.big ? 'Stor!' : 'Liten!', null, true);
          restart(right, 'gulp');
          cheer(root, left === 1);
          if (--left === 0) later(() => { sayNext('Bra sorterat!'); ctx.win({ exit: true }); }, 600);
        } else {
          if (inBox(wrong)) { sfx.bonk(); say(it.big ? 'Den är stor' : 'Den är liten', null, true); restart(wrong, 'nope'); }
          el.classList.add('snap');
          el.style.left = home.x + 'px'; el.style.top = home.y + 'px';
        }
      }
    });
  });
  later(() => sayNext('Stor och liten'), 500);
  return () => { timers.forEach(clearTimeout); timers.clear(); };
}
function restart(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
