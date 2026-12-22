import { sfx } from '../audio.js';
import { burst } from '../fx.js';
import { say } from '../extras.js';

const COLORS = ['#ff6b6b', '#ff9f1c', '#ffd93d', '#6bcb77', '#4dc9c9', '#4d96ff', '#9b6bff', '#ff7ab8'];

export default function start(root, ctx) {
  root.style.background = 'linear-gradient(#fff0d9, #ffe3f0)';
  const wrap = document.createElement('div');
  wrap.className = 'xylo';
  const lv = ctx.level || 0, nBars = [4, 6, 8, 8, 8, 8][lv], goal = [5, 8, 10, 14, 18, 24][lv];
  const IDX = nBars === 8 ? [0, 1, 2, 3, 4, 5, 6, 7] : Array.from({ length: nBars }, (_, k) => Math.round(k * 7 / (nBars - 1)));
  const bars = IDX.map((ci, i) => {
    const c = COLORS[ci];
    const b = document.createElement('div');
    b.className = 'bar';
    b.style.background = c;
    b.style.height = 78 - ci * 6 + '%';
    b.dataset.i = i;
    wrap.append(b);
    return b;
  });
  root.append(wrap);

  let notes = 0, target = -1;
  function nextTarget() {
    let t;
    do { t = Math.floor(Math.random() * nBars); } while (t === target);
    bars.forEach(b => b.classList.remove('target'));
    target = t;
    bars[t].classList.add('target');
  }
  nextTarget();
  const last = new Map();
  function hit(i, x, y) {
    const b = bars[i];
    sfx.note(IDX[i]);
    b.classList.add('hit');
    setTimeout(() => b.classList.remove('hit'), 140);
    burst(x, y, { n: 6, r: 50, colors: [COLORS[IDX[i]], '#fff'] });
    if (i === target) { if (++notes >= goal) { bars.forEach(b => b.classList.remove('target')); target = -1; say('Vad fint du spelar!', null, true); ctx.win({ exit: true }); } else nextTarget(); }
  }
  function at(e) {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    return el && el.classList.contains('bar') ? +el.dataset.i : -1;
  }
  wrap.addEventListener('pointerdown', e => {
    e.preventDefault();
    const i = at(e);
    last.set(e.pointerId, i);
    if (i >= 0) hit(i, e.clientX, e.clientY);
  });
  wrap.addEventListener('pointermove', e => {
    if (!last.has(e.pointerId)) return;
    const i = at(e);
    if (i >= 0 && i !== last.get(e.pointerId)) hit(i, e.clientX, e.clientY);
    last.set(e.pointerId, i);
  });
  const end = e => last.delete(e.pointerId);
  wrap.addEventListener('pointerup', end);
  wrap.addEventListener('pointercancel', end);
  // Pekare fångas implicit på touch – släpp så glidande svep funkar.
  wrap.addEventListener('gotpointercapture', e => e.target.releasePointerCapture && e.target.releasePointerCapture(e.pointerId));
}
