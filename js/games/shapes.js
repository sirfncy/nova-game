import { makeDrag } from '../drag.js';
import { shapePath } from '../art.js';
import { sfx } from '../audio.js';
import { burst } from '../fx.js';
import { say, colorName } from '../extras.js';
import { scene, box, oval, toned, planks } from '../scenes.js';
import { peep, cheer } from '../crew.js';

// Rösten säger färg och form när man lägger en bit rätt ("Röd cirkel!", "Rosa hjärta!")
const NAMES = { circle: 'cirkel', square: 'fyrkant', triangle: 'triangel', star: 'stjärna', heart: 'hjärta', diamond: 'diamant', moon: 'måne', drop: 'droppe' };
const NEUTER = { Röd: 'Rött', Blå: 'Blått', Gul: 'Gult', Grön: 'Grönt', Turkos: 'Turkost', Vit: 'Vitt', Grå: 'Grått', Svart: 'Svart', Brun: 'Brunt' };
const sayShape = k => { const c = colorName(COLORS[k]); say(`${k === 'heart' ? (NEUTER[c] || c) : c} ${NAMES[k]}`, null, true); };

const KINDS = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond', 'moon', 'drop'];
const COLORS = { circle: '#ff6b6b', square: '#4d96ff', triangle: '#ffd93d', star: '#ff9f1c', heart: '#ff7ab8', diamond: '#6bcb77', moon: '#9b6bff', drop: '#4dc9c9' };

// små runda och fyrkantiga prickar på tapeten
const shapeDot = (i, x, y, r) => i % 3 ? `M${x - r} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0Z` : `M${x} ${y - r} L${x + r} ${y + r * .8} H${x - r}Z`;

export default function start(root, ctx) {
  const vw = innerWidth, vh = innerHeight;
  const n = [3, 4, 5, 6, 7, 8][Math.min(ctx.level || 0, 5)];
  // en eller två rader – det som ger störst bitar på just den här skärmen
  const G = 1.24, fit = rows => { const per = Math.ceil(n / rows); return { rows, per, s: Math.min(vw * .96 / (per * G), vh * (rows < 2 ? .24 : vw > vh ? .165 : .155)) }; };
  const { rows, per, s } = [fit(1), fit(2)].sort((a, b) => b.s - a.s)[0];
  const gap = s * G, wide = Math.min(s * 1.6, vw * .96 / per), tall = s * (1 + (rows - 1) * G); // avstånd i höjdled och i sidled
  const pick = [...KINDS].sort(() => Math.random() - 0.5).slice(0, n);
  const order = [...pick].sort(() => Math.random() - 0.5);
  // tavlan med hål: familjen kikar fram över kanten
  // (två rader på stående skärm: lite längre ner, så att de får plats ovanför)
  const slotY = vh * (rows < 2 ? .345 : vw > vh ? .37 : .39) - tall / 2, pieceY = vh * (rows < 2 ? .77 : vw > vh ? .78 : .787) - tall / 2, m = Math.min(s * .24, vh * .045);
  const bw = Math.min(vw * .98, per * wide - (wide - s) + m * 3), top = slotY - m, bottom = slotY + tall + m;
  scene(root, (W, H) => {
    const u = H / 100, floor = Math.min(bottom - 2 * u, H * .56), x = (W - bw) / 2;
    return toned(0, 0, W, floor, ['#e6f4ff', '#d2e9fb']) + Array.from({ length: 14 }, (_, i) => `<path d="${shapeDot(i, W * ((i * .618 + .08) % 1), floor * ((i * .377 + .12) % 1), 2.6 * u)}" fill="#fff" opacity=".55"/>`).join('')
      + planks(W, floor, H, 4, '#ecc79c', '#dbaf7d', u, true) + box(0, floor - 1.6 * u, W, 2.2 * u, '#fff')
      + oval(W / 2, pieceY + tall / 2 + s * .1, Math.min(W * .49, bw * .62), tall * .5 + 6 * u, '#9fd8c4') + oval(W / 2, pieceY + tall / 2 + s * .1, Math.min(W * .46, bw * .585), tall * .5 + 4.4 * u, '#b9e8d6')
      + box(x + bw * .12, bottom - u, 5 * u, 4.4 * u, '#a96f3e', u) + box(x + bw * .88 - 5 * u, bottom - u, 5 * u, 4.4 * u, '#a96f3e', u)
      + box(x, top + .9 * u, bw, bottom - top, '#a96f3e', 3 * u) + toned(x, top, bw, bottom - top, ['#e2ac74', '#d1965b'], 3 * u) + `<rect x="${x + .9 * u}" y="${top + .9 * u}" width="${bw - 1.8 * u}" height="${bottom - top - 1.8 * u}" rx="${2.3 * u}" fill="none" stroke="#f3c897" stroke-width="${.7 * u}"/>`
      + [.3, .62, .86].map((f, i) => `<path d="M${x + bw * .05} ${top + (bottom - top) * f} q${bw * .22} ${(i % 2 ? 1 : -1) * 1.6 * u} ${bw * .45} 0 t${bw * .45} 0" stroke="#a96f3e" stroke-opacity=".28" stroke-width="${.45 * u}" fill="none" stroke-linecap="round"/>`).join('');
  });
  {
    const land = vw > vh, x0 = land ? Math.max(vh * .17, 96) : Math.max(vh * .135, 96), x1 = land ? vw - Math.max(vh * .4, 190) : vw * .96, F = ['Josefin', 'Yuumi', 'Wasabi', 'Jonatan'];
    const a = Math.max(x0, (vw - bw) / 2 + vh * .02), z = Math.min(x1, (vw + bw) / 2 - vh * .02), step = Math.min((z - a) / F.length, vh * .2), h = Math.min(top - vh * (land ? .025 : .09), step * .72, vh * .14);
    F.forEach((name, i) => peep(root, name, { x: (a + z) / 2 + (i - 1.5) * step, edge: top + vh * .006, h: h * (i === 1 || i === 2 ? .8 : 1) }));
  }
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
          cheer(root, placed === n - 1);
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
