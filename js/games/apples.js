// Plocka äpplen: dra ett äpple från trädet ner i korgen. Rösten räknar.
// Högre nivåer: äpplen i olika färger – rösten säger vilken färg man ska plocka.
import { sfx } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say } from '../extras.js';

const NUM = ['', 'En', 'Två', 'Tre', 'Fyra', 'Fem', 'Sex', 'Sju'];
const KINDS = { rod: { c: '#e8483c', hl: '#ff8a7a', name: 'rött', plural: 'röda' }, gron: { c: '#b5e03a', hl: '#e4f7a0', name: 'grönt', plural: 'gröna' }, gul: { c: '#ffc93c', hl: '#ffe58f', name: 'gult', plural: 'gula' } };
const SPOTS = [[.30, .30], [.50, .22], [.70, .32], [.22, .48], [.42, .44], [.62, .50], [.80, .46], [.36, .62], [.56, .66]];

const appleSVG = k => `<svg viewBox="0 0 60 64" xmlns="http://www.w3.org/2000/svg" overflow="visible">
  <path d="M30 16 Q28 6 34 2" stroke="#6b4a33" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M33 10 Q44 2 52 8 Q44 16 33 10Z" fill="#5aa844"/>
  <path d="M30 18 Q16 10 7 22 Q-2 38 10 54 Q18 64 30 58 Q42 64 50 54 Q62 38 53 22 Q44 10 30 18Z" fill="${k.c}" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/>
  <ellipse cx="18" cy="30" rx="6" ry="9" fill="${k.hl}" opacity=".7" transform="rotate(-20 18 30)"/></svg>`;
const TREE = `<svg viewBox="0 0 400 420" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
  <path d="M180 420 Q186 300 170 250 L230 250 Q214 300 220 420Z" fill="#8a5a3b"/><path d="M196 420 Q200 330 192 260" stroke="#6e4630" stroke-width="8" fill="none" opacity=".5"/>
  <circle cx="200" cy="150" r="140" fill="#4f9d3a"/><circle cx="110" cy="190" r="95" fill="#5aa844"/><circle cx="290" cy="190" r="95" fill="#5aa844"/>
  <circle cx="200" cy="110" r="105" fill="#66b84f"/><circle cx="150" cy="90" r="50" fill="#7cc95f" opacity=".7"/></svg>`;
const BASKET = `<svg viewBox="0 0 140 100" xmlns="http://www.w3.org/2000/svg" overflow="visible">
  <path d="M20 40 Q70 -30 120 40" stroke="#a8743f" stroke-width="7" fill="none"/>
  <path d="M8 40 H132 L118 94 Q116 100 108 100 H32 Q24 100 22 94Z" fill="#d79b55"/>
  <path d="M14 56 H126 M18 72 H122 M22 86 H118" stroke="#b57a3c" stroke-width="4"/>
  <path d="M40 40 V98 M70 40 V100 M100 40 V98" stroke="#b57a3c" stroke-width="3" opacity=".6"/><rect x="4" y="34" width="132" height="12" rx="6" fill="#c48745"/></svg>`;

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const colorMode = lv >= 3;
  const total = [3, 4, 5, 5, 6, 7][lv];
  const target = colorMode ? shuffle(Object.keys(KINDS))[0] : null;
  const others = Object.keys(KINDS).filter(k => k !== target);
  const want = colorMode ? [2, 3, 3][lv - 3] : total;
  const kinds = colorMode ? shuffle([...Array(want).fill(target), ...Array.from({ length: total - want }, (_, i) => others[i % others.length])]) : Array(total).fill('rod');

  root.classList.add('apple-game');
  root.innerHTML = `<div class="ag-hill"></div><div class="ag-tree">${TREE}</div><div class="ag-basket">${BASKET}<b class="ag-n">0</b></div>`;
  const tree = root.querySelector('.ag-tree'), basket = root.querySelector('.ag-basket'), nEl = root.querySelector('.ag-n');
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  let picked = 0, done = false;

  shuffle(SPOTS.slice()).slice(0, total).forEach(([x, y], i) => {
    const k = KINDS[kinds[i]];
    const a = document.createElement('button');
    a.className = 'ag-apple';
    a.setAttribute('aria-label', k.name + ' äpple');
    a.style.left = x * 100 + '%'; a.style.top = y * 100 + '%';
    a.style.animationDelay = -Math.random() * 3 + 's';
    a.innerHTML = appleSVG(k);
    a._home = [x, y]; a._kind = kinds[i];
    a.addEventListener('pointerdown', e => grab(a, e));
    tree.append(a);
  });

  // Dra äpplet från trädet till korgen. Släpper man det utanför flyger det tillbaka till sin gren.
  let lastHint = 0;
  const nope = a => { a.classList.remove('nope'); void a.offsetWidth; a.classList.add('nope'); };
  function grab(a, e) {
    if (done || a._busy) return;
    e.preventDefault();
    const kind = a._kind;
    if (colorMode && kind !== target) {
      nope(a); sfx.bonk();
      say('Det är ett ' + KINDS[kind].name + ' äpple', null, true);
      return;
    }
    try { a.setPointerCapture(e.pointerId); } catch (err) {}
    a._busy = true;
    const r = a.getBoundingClientRect(), rr = root.getBoundingClientRect();
    const ox = e.clientX - r.left, oy = e.clientY - r.top, pid = e.pointerId, sx = e.clientX, sy = e.clientY;
    root.append(a);
    a.classList.add('held');
    a.style.width = r.width + 'px';
    const place = (cx, cy) => { a.style.left = cx - ox - rr.left + 'px'; a.style.top = cy - oy - rr.top + 'px'; };
    place(e.clientX, e.clientY);
    sfx.pop(3);
    basket.classList.add('want');
    let moved = 0;
    const mv = ev => { if (ev.pointerId !== pid) return; moved = Math.max(moved, Math.hypot(ev.clientX - sx, ev.clientY - sy)); place(ev.clientX, ev.clientY); };
    const up = ev => {
      if (ev.pointerId !== pid) return;
      removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      basket.classList.remove('want');
      const ar = a.getBoundingClientRect(), b = basket.getBoundingClientRect();
      const cx = ar.left + ar.width / 2, cy = ar.top + ar.height / 2, m = b.width * .25;
      if (cx > b.left - m && cx < b.right + m && cy > b.top - b.height * .8 && cy < b.bottom + m * .5) drop(a, kind);
      else goHome(a, moved < 12);
    };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  function goHome(a, tapped) {
    const ar = a.getBoundingClientRect(), tr = tree.getBoundingClientRect();
    const hx = tr.left + tr.width * a._home[0] - ar.width / 2, hy = tr.top + tr.height * a._home[1] - ar.height / 2;
    a.classList.remove('held');
    const anim = a.animate([{ transform: 'translate(0, 0)' }, { transform: `translate(${hx - ar.left}px, ${hy - ar.top}px)` }], { duration: 350, easing: 'cubic-bezier(.3,1.3,.5,1)' });
    anim.onfinish = () => {
      tree.append(a);
      a.style.width = ''; a.style.left = a._home[0] * 100 + '%'; a.style.top = a._home[1] * 100 + '%';
      a._busy = false;
    };
    const now = Date.now();
    if (tapped && now - lastHint > 2500) { lastHint = now; say('Dra äpplet till korgen!', null, true); }
  }
  function drop(a, kind) {
    a.classList.remove('held');
    const ar = a.getBoundingClientRect(), b = basket.getBoundingClientRect();
    const tx = b.left + b.width / 2 - ar.width / 2 + (Math.random() - .5) * b.width * .3, ty = b.top + b.height * .1;
    a.animate([{ transform: 'translate(0, 0) rotate(0)' }, { transform: `translate(${tx - ar.left}px, ${ty - ar.top}px) rotate(160deg) scale(.8)` }], { duration: 380, easing: 'ease-in', fill: 'forwards' });
    picked++;
    const n = picked;
    later(() => {
      a.style.opacity = '0';
      sfx.pling(n + 1);
      nEl.textContent = n;
      basket.classList.remove('bump'); void basket.offsetWidth; basket.classList.add('bump');
      burst(b.left + b.width / 2, b.top + b.height * .2, { n: 10, r: b.width * .5, colors: [KINDS[kind].c, '#fff', '#ffd93d'] });
      say(NUM[n] + '!', null, true);
      if (n >= want) {
        done = true;
        hearts(b.left + b.width / 2, b.top);
        later(() => say(NUM[n] + (colorMode ? ' ' + KINDS[target].plural : '') + ' äpplen!', null, true), 900);
        later(() => ctx.win({ exit: true }), 1600);
      }
    }, 380);
  }

  later(() => say(colorMode ? 'Dra de ' + KINDS[target].plural + ' äpplena till korgen!' : 'Dra äpplena till korgen!', null, true), 500);
  return () => timers.forEach(clearTimeout);
}
