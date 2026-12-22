import { sfx } from '../audio.js';
import { burst } from '../fx.js';
import { say } from '../extras.js';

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
const rails = n => `<svg class="xy-rails" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M-2.5 ${105 - topOf(0) - 1} L102.5 ${105 - topOf(n - 1) + 1} M-2.5 93.5 H102.5" vector-effect="non-scaling-stroke"/></svg>`;
const MALLET = '<svg viewBox="0 0 60 90" xmlns="http://www.w3.org/2000/svg"><path d="M18 20 L50 84" stroke="#a9754a" stroke-width="6.5" stroke-linecap="round"/><circle cx="15" cy="15" r="13" fill="#ff5d5d" stroke="#fff" stroke-width="3"/><circle cx="11" cy="10" r="3.6" fill="#fff" opacity=".7"/></svg>';

export default function start(root, ctx) {
  root.style.background = 'linear-gradient(#fff0d9, #ffe3f0)';
  const song = SONGS[(ctx.level || 0) % SONGS.length], n = song.bars, tune = song.notes.flat();
  const wrap = document.createElement('div');
  wrap.className = 'xylo';
  wrap.style.setProperty('--n', n);
  wrap.style.setProperty('--d', tune.length > 16 ? 'min(3.6vh, 3.5vw)' : 'min(5vh, 5vw)'); // notprickarnas storlek
  let k = 0;
  wrap.innerHTML = `<div class="xy-song">${song.notes.map(p => `<span>${p.map(t => `<i data-n="${k++}" style="--c:${COLORS[t]}"></i>`).join('')}</span>`).join('')}</div><div class="xy-in">${rails(n)}</div><div class="xy-mallet">${MALLET}</div>`;
  const box = wrap.querySelector('.xy-in'), dots = [...wrap.querySelectorAll('.xy-song i')], mallet = wrap.querySelector('.xy-mallet');
  const bars = Array.from({ length: n }, (_, i) => {
    const b = document.createElement('div');
    b.className = 'bar';
    b.style.background = COLORS[i];
    b.style.height = topOf(i) + '%';
    b.dataset.i = i;
    box.append(b);
    return b;
  });
  root.append(wrap);

  let at = 0; // hur långt i melodin man har kommit
  function light() {
    bars.forEach(b => b.classList.remove('target'));
    dots.forEach((d, i) => d.className = i < at ? 'on' : i === at ? 'now' : '');
    if (at >= tune.length) return;
    void box.offsetWidth; // samma stav igen: skenet börjar om så att man ser att den ska slås en gång till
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
    if (i !== tune[at]) return;
    at++;
    light();
    if (at < tune.length) return;
    dots.forEach((d, j) => d.animate([{ translate: '0 0' }, { translate: '0 -1.6vh' }, { translate: '0 0' }], { duration: 380, delay: j * 900 / dots.length }));
    say(`Bravo! ${song.name}!`, null, true);
    ctx.win({ exit: true });
  }
  function under(e) {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    return el && el.classList.contains('bar') ? +el.dataset.i : -1;
  }
  wrap.addEventListener('pointerdown', e => {
    e.preventDefault();
    const i = under(e);
    last.set(e.pointerId, i);
    if (i >= 0) hit(i, e.clientX, e.clientY);
  });
  wrap.addEventListener('pointermove', e => {
    if (!last.has(e.pointerId)) return;
    const i = under(e);
    if (i >= 0 && i !== last.get(e.pointerId)) hit(i, e.clientX, e.clientY);
    last.set(e.pointerId, i);
  });
  const end = e => last.delete(e.pointerId);
  wrap.addEventListener('pointerup', end);
  wrap.addEventListener('pointercancel', end);
  // Pekare fångas implicit på touch – släpp så glidande svep funkar.
  wrap.addEventListener('gotpointercapture', e => e.target.releasePointerCapture && e.target.releasePointerCapture(e.pointerId));
}
