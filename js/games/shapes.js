import { makeDrag } from '../drag.js';
import { shapePath } from '../art.js';
import { sfx } from '../audio.js';
import { burst } from '../fx.js';
import { say, colorName } from '../extras.js';

// Rösten säger färg och form när man lägger en bit rätt ("Röd cirkel!", "Rosa hjärta!")
const NAMES = { circle: 'cirkel', square: 'fyrkant', triangle: 'triangel', star: 'stjärna', heart: 'hjärta', diamond: 'diamant', moon: 'måne', drop: 'droppe' };
const NEUTER = { Röd: 'Rött', Blå: 'Blått', Gul: 'Gult', Grön: 'Grönt', Turkos: 'Turkost', Vit: 'Vitt', Grå: 'Grått', Svart: 'Svart', Brun: 'Brunt' };
const sayShape = k => { const c = colorName(COLORS[k]); say(`${k === 'heart' ? (NEUTER[c] || c) : c} ${NAMES[k]}`, null, true); };

const KINDS = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond', 'moon', 'drop'];
const COLORS = { circle: '#ff6b6b', square: '#4d96ff', triangle: '#ffd93d', star: '#ff9f1c', heart: '#ff7ab8', diamond: '#6bcb77', moon: '#9b6bff', drop: '#4dc9c9' };

export default function start(root, ctx) {
  root.style.background = 'linear-gradient(#e7f6ff, #fff5d9)';
  const vw = innerWidth, vh = innerHeight;
  const n = [3, 4, 5, 6, 7, 8][Math.min(ctx.level || 0, 5)];
  // en eller två rader – det som ger störst bitar på just den här skärmen
  const G = 1.24, fit = rows => { const per = Math.ceil(n / rows); return { rows, per, s: Math.min(vw * .96 / (per * G), vh * (rows > 1 ? .165 : .24)) }; };
  const { rows, per, s } = [fit(1), fit(2)].sort((a, b) => b.s - a.s)[0];
  const gap = s * G, wide = Math.min(s * 1.6, vw * .96 / per), tall = s * (1 + (rows - 1) * G); // avstånd i höjdled och i sidled
  const pick = [...KINDS].sort(() => Math.random() - 0.5).slice(0, n);
  const order = [...pick].sort(() => Math.random() - 0.5);
  const slotY = vh * .325 - tall / 2, pieceY = vh * .765 - tall / 2;
  const pos = (i, baseY) => {
    const r = Math.floor(i / per), c = i % per, cnt = Math.min(per, n - r * per);
    return [vw / 2 + (c - (cnt - 1) / 2) * wide - s / 2, baseY + r * gap];
  };
  const svg = (k, fill) => `<svg viewBox="0 0 100 100"><g fill="${fill || 'none'}">${shapePath(k)}</g></svg>`;
  const slots = {};
  let placed = 0;

  pick.forEach((k, i) => {
    const [x, sy] = pos(i, slotY);
    const d = document.createElement('div');
    d.className = 'slotshape';
    d.style.cssText = `left:${x}px;top:${sy}px;width:${s}px;height:${s}px;`;
    d.innerHTML = svg(k);
    root.append(d);
    slots[k] = { x, y: sy };
  });
  order.forEach((k, i) => {
    const [x0, py] = pos(i, pieceY), y0 = py + (Math.random() - 0.5) * vh * 0.03;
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
          sayShape(k);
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
