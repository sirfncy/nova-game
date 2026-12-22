// Plocka äpplen: dra ett äpple från trädet ner i korgen. Rösten räknar.
// Högre nivåer: fler äpplen, i olika färger (alla ska i korgen).
import { sfx } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say } from '../extras.js';
import { scene, oval, toned, hill, tree, cloud, sun, fence, meadow } from '../scenes.js';
import { stand, cheer } from '../crew.js';

const NUM = ['', 'En', 'Två', 'Tre', 'Fyra', 'Fem', 'Sex', 'Sju'];
const KINDS = { rod: { c: '#e8483c', hl: '#ff8a7a', name: 'rött', plural: 'röda' }, gron: { c: '#b5e03a', hl: '#e4f7a0', name: 'grönt', plural: 'gröna' }, gul: { c: '#ffc93c', hl: '#ffe58f', name: 'gult', plural: 'gula' } };
const SPOTS = [[.30, .30], [.50, .20], [.70, .30], [.20, .47], [.41, .42], [.62, .45], [.83, .48], [.33, .60], [.55, .60]]; // mitt i lövverket, en bit isär

const appleSVG = k => `<svg viewBox="0 0 60 64" xmlns="http://www.w3.org/2000/svg" overflow="visible">
  <path d="M30 16 Q28 6 34 2" stroke="#6b4a33" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M33 10 Q44 2 52 8 Q44 16 33 10Z" fill="#5aa844"/>
  <path d="M30 18 Q16 10 7 22 Q-2 38 10 54 Q18 64 30 58 Q42 64 50 54 Q62 38 53 22 Q44 10 30 18Z" fill="${k.c}" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/>
  <ellipse cx="18" cy="30" rx="6" ry="9" fill="${k.hl}" opacity=".7" transform="rotate(-20 18 30)"/></svg>`;
// Trädet: kronan är många runda bollar, med ljus uppe till vänster, skugga nere till höger och små blad
const CROWN = [[200, 150, 140], [110, 190, 95], [290, 190, 95], [200, 110, 105], [64, 158, 62], [336, 158, 62], [126, 84, 70], [274, 84, 70], [200, 250, 54]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
const LEAVES = Array.from({ length: 46 }, (_, i) => { const x = 24 + (i * 61.8 + 17) % 352, y = 22 + (i * 37.7 + 9) % 262, a = (i * 47) % 360; return `<path d="M-9 0 Q0 -8 9 0 Q0 8 -9 0Z" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${a})" fill="${i % 3 ? '#9be07a' : '#3b8a3a'}" opacity="${i % 3 ? .5 : .4}"/>`; }).join('');
const TREE = `<svg viewBox="0 0 400 420" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none"><defs><clipPath id="agc">${CROWN}</clipPath>
  <linearGradient id="agt" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#b07a4e"/><stop offset=".5" stop-color="#8f5f3d"/><stop offset="1" stop-color="#694330"/></linearGradient>
  <radialGradient id="agl" cx=".32" cy=".22" r=".85"><stop offset="0" stop-color="#8bd768"/><stop offset=".5" stop-color="#5fb34d"/><stop offset="1" stop-color="#3f8d3d"/></radialGradient>
  <radialGradient id="agh"><stop offset="0" stop-color="#d2f7ae" stop-opacity=".6"/><stop offset="1" stop-color="#d2f7ae" stop-opacity="0"/></radialGradient><radialGradient id="ags"><stop offset="0" stop-color="#1f5a2c" stop-opacity=".42"/><stop offset="1" stop-color="#1f5a2c" stop-opacity="0"/></radialGradient></defs>
  <path d="M158 420 Q184 404 182 350 Q182 296 150 236 L192 262 L200 236 L208 262 L250 232 Q218 296 219 350 Q218 404 246 420 Q224 414 214 418 Q202 410 190 418 Q176 413 158 420Z" fill="url(#agt)"/><path d="M194 402 Q199 350 192 292 M208 396 Q206 356 212 316" stroke="#5c3a28" stroke-width="5" fill="none" stroke-linecap="round" opacity=".4"/>
  <g fill="#357c36" transform="translate(0 7)">${CROWN}</g><g clip-path="url(#agc)"><rect width="400" height="310" fill="url(#agl)"/><ellipse cx="130" cy="78" rx="130" ry="92" fill="url(#agh)"/><ellipse cx="290" cy="270" rx="190" ry="100" fill="url(#ags)"/>${LEAVES}</g></svg>`;
// Korgen: bakkanten och handtaget, sedan äpplena som landat (.ag-heap), sedan flätningen framför
const BASKET = `<svg viewBox="0 0 140 100" xmlns="http://www.w3.org/2000/svg" overflow="visible"><ellipse cx="70" cy="98" rx="60" ry="6" fill="#1d4a24" opacity=".25"/>
  <path d="M20 40 Q70 -34 120 40" stroke="#8f5f32" stroke-width="9" fill="none"/><path d="M20 38 Q70 -36 120 38" stroke="#c98f52" stroke-width="5" fill="none"/><ellipse cx="70" cy="40" rx="64" ry="9" fill="#8a5a2e"/><g class="ag-heap"></g>
  <path d="M6 40 H134 L120 93 Q118 100 109 100 H31 Q22 100 20 93Z" fill="#dba35c"/><path d="M134 40 L120 93 Q118 100 109 100 H78 Q112 88 118 40Z" fill="#a86f36" opacity=".4"/>
  <g stroke="#b57a3c" stroke-width="3.4" fill="none" stroke-linecap="round">${[56, 70, 84].map((y, r) => Array.from({ length: 7 }, (_, i) => `<path d="M${17 + r * 3.4 + i * (106 - r * 7) / 7 + (r % 2 ? 4 : 0)} ${y} q${5} -5 10 0"/>`).join('')).join('')}</g>
  <rect x="2" y="33" width="136" height="14" rx="7" fill="#c98f4e"/><path d="M8 37 H132" stroke="#f0c68a" stroke-width="3" stroke-linecap="round" opacity=".7"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${13 + i * 11.6} 35 l-4 10" stroke="#9a6430" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>`).join('')}</svg>`;
// var äpplena hamnar i korgen (x, y), bakersta först
const HEAP = [[70, 26], [42, 28], [98, 28], [57, 33], [84, 33], [29, 36], [111, 36]];

// Fruktträdgården hos Mormor och Morfar
function orchard(W, H) {
  const u = H / 100, land = W > H, hz = H * .64;
  const far = hill(W, H, hz - 9 * u, 3 * u, 1.2, 1.4, ['#c3e9b2', '#9bd695']), near = hill(W, H, hz - 2 * u, 1.6 * u, 1.5, 3.4, ['#a6de99', '#83ca7b']);
  const T = (x, k, v, on = near) => tree(W * x, on.at(W * x) + 1.4 * u, k * u, v), tw = Math.min(H * .84 * 400 / 420, W * (land ? .62 : .72)), tx = W * (land ? .08 : .04) + tw / 2;
  return toned(0, 0, W, H, ['#9bd6ff', '#e8f7ff']) + sun(W * (land ? .87 : .88), H * (land ? .225 : .19), 6 * u) + cloud(W * (land ? .73 : .62), H * .3, 21 * u) + cloud(W * .1, H * .27, 18 * u, .8) + cloud(W * .97, H * .38, 16 * u, .8)
    + far.svg + [.03, .13, .24, .52, .66, .76, .9].map((x, i) => T(x, 11 + i % 3 * 1.6, 0, far)).join('') + near.svg + T(.02, 19, 1) + T(.72, 20, 0) + T(.985, 24, 0) + (land ? T(.86, 17, 1) : '')
    + fence(-2 * u, W + 2 * u, H * .67, 7.5 * u) + toned(0, H * .665, W, H * .34, ['#92d889', '#62b45f']) + meadow(W * .02, W * .98, H * .72, H * .995, land ? 40 : 54, u) + oval(tx, H * .902, tw * .3, 2.2 * u, '#1d4a24', .24);
}

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const total = [3, 4, 5, 5, 6, 7][lv];
  // olika färger för att det ska se roligt ut, men alla äpplen ska i korgen
  const kinds = Array.from({ length: total }, (_, i) => lv < 2 ? 'rod' : ['rod', 'gron', 'gul'][i % 3]);

  root.classList.add('apple-game');
  root.innerHTML = `<div class="ag-tree">${TREE}</div><div class="ag-basket">${BASKET}<b class="ag-n">0</b></div>`;
  const tree = root.querySelector('.ag-tree'), basket = root.querySelector('.ag-basket'), nEl = root.querySelector('.ag-n');
  scene(root, orchard);
  // Mormor och Nova står vid korgen och hejar
  const vw = innerWidth, vh = innerHeight, br = basket.getBoundingClientRect(), h = Math.min(vh * .52, vw * .4);
  stand(root, 'Mormor', { x: br.left + br.width * .06, foot: vh * .9, h });
  stand(root, 'Nova', { x: Math.min(br.right - br.width * .02, vw - h * .25), foot: vh * .895, h });
  const heap = root.querySelector('.ag-heap');
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  let picked = 0, done = false, lastHint = 0, holding = null;

  shuffle(SPOTS.slice()).slice(0, total).forEach(([x, y], i) => {
    const k = KINDS[kinds[i]];
    const a = document.createElement('button');
    a.className = 'ag-apple';
    a.setAttribute('aria-label', 'Äpple');
    a.style.left = x * 100 + '%'; a.style.top = y * 100 + '%';
    a.style.animationDelay = -Math.random() * 3 + 's';
    a.innerHTML = appleSVG(k);
    a._kind = kinds[i];
    a.addEventListener('pointerdown', e => grab(a, e));
    tree.append(a);
  });

  // Dra äpplet till korgen. Äpplet stannar kvar i trädets element medan man drar
  // (det flyttas bara med transform), så pekaren tappas aldrig på surfplattan.
  function grab(a, e) {
    if (done || a._busy || holding) return;
    e.preventDefault();
    try { a.setPointerCapture(e.pointerId); } catch (err) {}
    a._busy = true; holding = a;
    const pid = e.pointerId, sx = e.clientX, sy = e.clientY;
    let dx = 0, dy = 0, moved = 0;
    a.classList.add('held');
    a.style.transform = 'translate(0px, 0px)';
    sfx.pop(3);
    basket.classList.add('want');
    const mv = ev => {
      if (ev.pointerId !== pid) return;
      dx = ev.clientX - sx; dy = ev.clientY - sy;
      moved = Math.max(moved, Math.hypot(dx, dy));
      a.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    const up = ev => {
      if (ev.pointerId !== pid) return;
      removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
      holding = null;
      basket.classList.remove('want');
      const ar = a.getBoundingClientRect(), b = basket.getBoundingClientRect();
      const cx = ar.left + ar.width / 2, cy = ar.top + ar.height / 2, m = b.width * .3;
      if (cx > b.left - m && cx < b.right + m && cy > b.top - b.height && cy < b.bottom + m) drop(a, dx, dy);
      else goHome(a, dx, dy, moved < 12);
    };
    addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  }
  function goHome(a, dx, dy, tapped) {
    a.classList.remove('held');
    const anim = a.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0px, 0px)' }], { duration: 350, easing: 'cubic-bezier(.3,1.3,.5,1)' });
    a.style.transform = '';
    const fin = () => { a._busy = false; };
    anim.onfinish = fin; anim.oncancel = fin;
    const now = Date.now();
    if (tapped && now - lastHint > 3000) { lastHint = now; say('Dra äpplet till korgen!', null, true); }
  }
  function drop(a, dx, dy) {
    a.classList.remove('held');
    a.classList.add('in');
    const ar = a.getBoundingClientRect(), b = basket.getBoundingClientRect();
    const tx = dx + b.left + b.width / 2 - (ar.left + ar.width / 2) + (Math.random() - .5) * b.width * .3;
    const ty = dy + b.top + b.height * .35 - (ar.top + ar.height / 2);
    a.animate([{ transform: `translate(${dx}px, ${dy}px)`, opacity: 1 }, { transform: `translate(${tx}px, ${ty}px) scale(.7)`, opacity: 0 }], { duration: 350, easing: 'ease-in', fill: 'forwards' });
    a.style.transform = '';
    picked++;
    const n = picked;
    later(() => {
      a.style.visibility = 'hidden';
      sfx.pling(n + 1);
      nEl.textContent = n;
      const [hx, hy] = HEAP[n - 1];
      heap.insertAdjacentHTML('beforeend', appleSVG(KINDS[a._kind]).replace('<svg ', `<svg x="${hx - 14}" y="${hy - 15}" width="28" height="30" `));
      cheer(root, n >= total);
      basket.classList.remove('bump'); void basket.offsetWidth; basket.classList.add('bump');
      burst(b.left + b.width / 2, b.top + b.height * .2, { n: 10, r: b.width * .5, colors: [KINDS[a._kind].c, '#fff', '#ffd93d'] });
      say(NUM[n] + '!', null, true);
      if (n >= total) {
        done = true;
        hearts(b.left + b.width / 2, b.top);
        later(() => say(NUM[n] + ' äpplen!', null, true), 450);
        later(() => ctx.win({ exit: true }), 1100);
      }
    }, 350);
  }

  later(() => say('Dra äpplena till korgen!', null, true), 500);
  return () => timers.forEach(clearTimeout);
}
