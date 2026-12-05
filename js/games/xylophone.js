import { sfx } from '../audio.js';
import { burst } from '../fx.js';

const COLORS = ['#ff6b6b', '#ff9f1c', '#ffd93d', '#6bcb77', '#4dc9c9', '#4d96ff', '#9b6bff', '#ff7ab8'];

export default function start(root, ctx) {
  root.style.background = 'linear-gradient(#fff0d9, #ffe3f0)';
  const wrap = document.createElement('div');
  wrap.className = 'xylo';
  const bars = COLORS.map((c, i) => {
    const b = document.createElement('div');
    b.className = 'bar';
    b.style.background = c;
    b.style.height = 78 - i * 6 + '%';
    b.dataset.i = i;
    wrap.append(b);
    return b;
  });
  root.append(wrap);

  let notes = 0;
  const last = new Map();
  function hit(i, x, y) {
    const b = bars[i];
    sfx.note(i);
    b.classList.add('hit');
    setTimeout(() => b.classList.remove('hit'), 140);
    burst(x, y, { n: 6, r: 50, colors: [COLORS[i], '#fff'] });
    if (++notes % 25 === 0) ctx.win({ exit: false });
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
