import { makeDrag } from '../drag.js';
import { shapePath } from '../art.js';
import { sfx } from '../audio.js';
import { burst } from '../fx.js';

const KINDS = ['circle', 'square', 'triangle', 'star', 'heart'];
const COLORS = { circle: '#ff6b6b', square: '#4d96ff', triangle: '#ffd93d', star: '#ff9f1c', heart: '#ff7ab8' };

export default function start(root, ctx) {
  root.style.background = 'linear-gradient(#e7f6ff, #fff5d9)';
  const vw = innerWidth, vh = innerHeight;
  const n = 3 + Math.min(ctx.level || 0, 2);
  const s = Math.min(vw / (n * 1.45 + 0.6), vh * 0.2);
  const gap = s * 1.45;
  const mid = (n - 1) / 2;
  const pick = [...KINDS].sort(() => Math.random() - 0.5).slice(0, n);
  const order = [...pick].sort(() => Math.random() - 0.5);
  const land = vw > vh;
  const slotY = vh * (land ? 0.27 : 0.25), pieceY = vh * (land ? 0.62 : 0.6);
  const svg = (k, fill) => `<svg viewBox="0 0 100 100"><g fill="${fill || 'none'}">${shapePath(k)}</g></svg>`;
  const slots = {};
  let placed = 0;

  pick.forEach((k, i) => {
    const x = vw / 2 + (i - mid) * gap - s / 2;
    const d = document.createElement('div');
    d.className = 'slotshape';
    d.style.cssText = `left:${x}px;top:${slotY}px;width:${s}px;height:${s}px;`;
    d.innerHTML = svg(k);
    root.append(d);
    slots[k] = { x, y: slotY };
  });
  order.forEach((k, i) => {
    const x0 = vw / 2 + (i - mid) * gap - s / 2, y0 = pieceY + (Math.random() - 0.5) * vh * 0.06;
    const d = document.createElement('div');
    d.className = 'shape';
    d.style.cssText = `left:${x0}px;top:${y0}px;width:${s}px;height:${s}px;`;
    d.innerHTML = svg(k, COLORS[k]);
    d.dataset.k = k;
    root.append(d);
    makeDrag(d, {
      end(el, x, y) {
        const slot = slots[k];
        if (Math.hypot(x - slot.x, y - slot.y) < s * 0.6) {
          el.classList.add('snap', 'placed');
          el.style.left = slot.x + 'px'; el.style.top = slot.y + 'px';
          el.dataset.locked = '1';
          sfx.pling(placed);
          burst(slot.x + s / 2, slot.y + s / 2, { n: 8, r: s * 0.7 });
          if (++placed === n) setTimeout(() => ctx.win({ exit: true }), 400);
        } else {
          sfx.bonk();
          el.classList.add('snap');
          el.style.left = x0 + 'px'; el.style.top = y0 + 'px';
        }
      }
    });
  });
}
