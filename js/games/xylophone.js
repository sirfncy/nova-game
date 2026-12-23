import { sfx } from '../audio.js';
import { burst } from '../fx.js';
import { say } from '../extras.js';
import { scene, box, oval, tone, toned, planks, ceiling, top } from '../scenes.js';
import { behind, stand, who, fits, bop, cheer } from '../crew.js';

const COLORS = ['#ff6b6b', '#ff9f1c', '#ffd93d', '#6bcb77', '#4dc9c9', '#4d96ff', '#9b6bff', '#ff7ab8'];

// Varje nivå är en riktig melodi: den stav som lyser är nästa ton. (Gamla visor, ingen upphovsrätt.)
// Siffrorna är tonerna i C-dur: 0 = C, 1 = D … 7 = höga C. Varje rad är en fras och blir en grupp noter överst.
const SONGS = [
  { name: 'Broder Jakob', bars: 4, notes: [[0, 1, 2, 0], [0, 1, 2, 0]] },
  { name: 'Gubben Noak', bars: 5, notes: [[0, 0, 0, 2], [1, 1, 1, 3], [2, 2, 1, 1, 0]] },
  { name: 'Blinka lilla stjärna', bars: 6, notes: [[0, 0, 4, 4, 5, 5, 4], [3, 3, 2, 2, 1, 1, 0]] },
  { name: 'Imse vimse spindel', bars: 6, notes: [[0, 3, 3, 3, 4, 5, 5], [5, 4, 3, 4, 5, 3]] },
  { name: 'Bjällerklang', bars: 8, notes: [[2, 2, 2], [2, 2, 2], [2, 4, 0, 1, 2], [3, 3, 3, 3, 3, 2, 2, 2, 2], [4, 4, 3, 1, 0]] },
  { name: 'Broder Jakob', bars: 8, notes: [[0, 1, 2, 0], [0, 1, 2, 0], [2, 3, 4], [2, 3, 4], [4, 5, 4, 3, 2, 0], [4, 5, 4, 3, 2, 0], [0, 4, 0], [0, 4, 0]] }
];

const topOf = i => 78 - i * 6; // stavens höjd i % av xylofonen
// xylofonens trälåda bakom stavarna (de som dansar står bakom den) och de två listerna som håller stavarna
const rails = n => `<svg class="xy-rails" viewBox="0 0 100 100" preserveAspectRatio="none"><path class="xy-box" d="M-3.5 ${104 - topOf(0)} L103.5 ${104 - topOf(n - 1)} V97 H-3.5Z"/><path d="M-2.5 ${105 - topOf(0) - 1} L102.5 ${105 - topOf(n - 1) + 1} M-2.5 93.5 H102.5" vector-effect="non-scaling-stroke"/></svg>`;
const MALLET = '<svg viewBox="0 0 60 90" xmlns="http://www.w3.org/2000/svg"><path d="M18 20 L50 84" stroke="#a9754a" stroke-width="6.5" stroke-linecap="round"/><circle cx="15" cy="15" r="13" fill="#ff5d5d" stroke="#fff" stroke-width="3"/><circle cx="11" cy="10" r="3.6" fill="#fff" opacity=".7"/></svg>';

// Scenen: ridå, varmt ljus och ett golv av plankor
function stage(W, H) {
  const u = H / 100, floor = H * .84, side = Math.max(W * .075, 7 * u), [glow, gd] = tone(['#fff6df', '#ffe2cf']);
  const folds = (x, w, n) => Array.from({ length: n }, (_, i) => { const a = x + w * i / n, b = w / n; return toned(a, 0, b + 1, floor + 2 * u, ['#ff9c8f', '#e9685f']) + box(a, 0, b * .35, floor + 2 * u, '#fff', 0, 'opacity=".16"') + box(a + b * .78, 0, b * .22, floor + 2 * u, '#7a1f2a', 0, 'opacity=".16"'); }).join('');
  const n = Math.round(W / (13 * u)), s = W / n, v = 5 * u + top * .4;
  return gd + box(0, 0, W, floor, glow) + oval(W / 2, floor * .62, W * .42, H * .42, '#fffdf2', .75) + folds(0, side, 3) + folds(W - side, side, 3)
    + Array.from({ length: n }, (_, i) => `<path d="M${i * s} 0 H${(i + 1) * s} V${v} A${s / 2} ${4 * u} 0 0 1 ${i * s} ${v}Z" fill="${i % 2 ? '#e9685f' : '#f27d72'}"/><path d="M${i * s + s * .08} ${v + .4 * u} A${s * .42} ${3 * u} 0 0 0 ${i * s + s * .92} ${v + .4 * u}" stroke="#ffd98a" stroke-width="${.7 * u}" fill="none"/>`).join('') + ceiling(W, u, '#ee7369', '#ffd98a')
    + planks(W, floor, H, 3, '#d99a62', '#bd7c47', u) + box(0, floor, W, .8 * u, '#f0bd87');
}

export default function start(root, ctx) {
  scene(root, stage);
  const song = SONGS[(ctx.level || 0) % SONGS.length], n = song.bars, tune = song.notes.flat();
  const wrap = document.createElement('div');
  wrap.className = 'xylo';
  wrap.style.setProperty('--n', n);
  wrap.style.setProperty('--d', tune.length > 16 ? 'min(3.6vh, 3.5vw)' : 'min(5vh, 5vw)'); // notprickarnas storlek
  let k = 0;
  wrap.innerHTML = `<div class="xy-song">${song.notes.map(p => `<span>${p.map(t => `<i data-n="${k++}" style="--c:${COLORS[t]}"></i>`).join('')}</span>`).join('')}</div><div class="xy-in">${rails(n)}</div><div class="xy-mallet">${MALLET}</div>`;
  const inner = wrap.querySelector('.xy-in'), dots = [...wrap.querySelectorAll('.xy-song i')], mallet = wrap.querySelector('.xy-mallet');
  const bars = Array.from({ length: n }, (_, i) => {
    const b = document.createElement('div');
    b.className = 'bar';
    b.style.background = COLORS[i];
    b.style.height = topOf(i) + '%';
    b.dataset.i = i;
    inner.append(b);
    return b;
  });
  root.append(wrap);
  // Familjen bakom xylofonen, var och en mitt bakom en stav. Katten sitter uppe på den högsta.
  {
    const b = inner.getBoundingClientRect(), top = wrap.querySelector('.xy-song').getBoundingClientRect().bottom + innerHeight * .02;
    const R = bars.map(el => ({ l: el.offsetLeft, r: el.offsetLeft + el.offsetWidth, t: el.offsetTop })), glow = b.height * .022; // staven som lyser växer lite
    // den högsta staven framför någon som är w bred
    const edgeAt = (x, w) => b.top - glow + Math.min(...R.filter(q => q.r > x - w / 2 && q.l < x + w / 2).map(q => q.t));
    const F = [['Max', .37], ['Oscar', .63], ['Hannah', .88]].map(([name, f]) => { const q = R[Math.floor(f * n)]; return [name, (q.l + q.r) / 2]; });
    // samma skala på alla: så stora de kan bli utan att nå upp till noterna
    let h = Math.min(innerHeight * .66, b.width * .56);
    for (let k = 0; k < 3; k++) h = Math.min(h, ...F.map(([name, x]) => { const e = edgeAt(x, h * .36); return fits(name, e - top, b.bottom - b.height * .05 - e); }));
    F.forEach(([name, x]) => { x = Math.min(x, innerWidth - b.left - h * .18); behind(root, name, { x: b.left + x, edge: edgeAt(x, h * .36), h }); }); // (hela huvudet på skärmen)
    const cat = who('Elsie').size, foot = b.top + R[0].t + innerHeight * .012; // (kattens bild är tom i översta tredjedelen)
    stand(root, 'Elsie', { x: b.left + (R[0].l + R[0].r) / 2, foot, z: 3, h: Math.min(h, (foot - top) / cat / .66, (R[0].r - R[0].l) * 2 / cat) });
  }

  let at = 0; // hur långt i melodin man har kommit
  function light() {
    bars.forEach(b => b.classList.remove('target'));
    dots.forEach((d, i) => d.className = i < at ? 'on' : i === at ? 'now' : '');
    if (at >= tune.length) return;
    void inner.offsetWidth; // samma stav igen: skenet börjar om så att man ser att den ska slås en gång till
    bars[tune[at]].classList.add('target');
  }
  light();

  const swing = (x, y) => {
    const r = wrap.getBoundingClientRect();
    mallet.style.left = x - r.left + 'px'; mallet.style.top = y - r.top + 'px';
    mallet.getAnimations().forEach(a => a.cancel());
    mallet.animate([{ opacity: 1, rotate: '34deg' }, { opacity: 1, rotate: '0deg', offset: .16 }, { opacity: 1, rotate: '14deg', offset: .3 }, { opacity: 1, rotate: '14deg', offset: .75 }, { opacity: 0, rotate: '20deg' }], { duration: 620 });
  };
  const last = new Map();
  function hit(i, x, y) {
    const b = bars[i];
    sfx.note(i);
    b.classList.add('hit');
    setTimeout(() => b.classList.remove('hit'), 140);
    burst(x, y, { n: 6, r: 50, colors: [COLORS[i], '#fff'] });
    swing(x, y);
    bop(root);
    if (i !== tune[at]) return;
    at++;
    light();
    if (at < tune.length) return;
    dots.forEach((d, j) => d.animate([{ translate: '0 0' }, { translate: '0 -1.6vh' }, { translate: '0 0' }], { duration: 380, delay: j * 900 / dots.length }));
    say(`Bravo! ${song.name}!`, null, true);
    cheer(root, true);
    ctx.win({ exit: true });
  }
  function under(e) {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    return el && el.classList.contains('bar') ? +el.dataset.i : -1;
  }
  root.addEventListener('pointerdown', e => {
    e.preventDefault();
    const i = under(e);
    last.set(e.pointerId, i);
    if (i >= 0) hit(i, e.clientX, e.clientY);
  });
  root.addEventListener('pointermove', e => {
    if (!last.has(e.pointerId)) return;
    const i = under(e);
    if (i >= 0 && i !== last.get(e.pointerId)) hit(i, e.clientX, e.clientY);
    last.set(e.pointerId, i);
  });
  const end = e => last.delete(e.pointerId);
  root.addEventListener('pointerup', end);
  root.addEventListener('pointercancel', end);
  // Pekare fångas implicit på touch – släpp så glidande svep funkar.
  root.addEventListener('gotpointercapture', e => e.target.releasePointerCapture && e.target.releasePointerCapture(e.pointerId));
}
