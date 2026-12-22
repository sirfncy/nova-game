// Lägga ved: vedträn ligger utspridda på marken i skogen. Dra dem till vedboden så läggs de i en fin trave.
// Rösten räknar. Högre nivåer: fler vedträn och en högre trave.
import { makeDrag } from '../drag.js';
import { sfx } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say } from '../extras.js';

const NUM = ['', 'En', 'Två', 'Tre', 'Fyra', 'Fem', 'Sex', 'Sju', 'Åtta', 'Nio', 'Tio'];
// vedträ sett från änden: bark runt om och årsringar
const logSVG = (k = 0) => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <circle cx="50" cy="50" r="47" fill="${['#7a4e2d', '#8a5a34', '#6e4426'][k % 3]}"/>
  <circle cx="50" cy="50" r="38" fill="${['#f0cf98', '#e9c38a', '#f3d6a4'][k % 3]}"/>
  <circle cx="${48 + k % 3 * 2}" cy="51" r="27" fill="none" stroke="#d2a466" stroke-width="3"/>
  <circle cx="${48 + k % 3 * 2}" cy="51" r="16" fill="none" stroke="#d2a466" stroke-width="3"/>
  <circle cx="${48 + k % 3 * 2}" cy="51" r="5" fill="#c58f50"/>
  <path d="M18 30 Q14 40 16 52" stroke="#5a3a20" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/></svg>`;
const treeSVG = () => `<svg viewBox="0 0 120 200" xmlns="http://www.w3.org/2000/svg"><rect x="52" y="120" width="16" height="80" rx="5" fill="#8a5a3b"/><path d="M60 8 L100 80 H20Z M60 50 L108 130 H12Z" fill="#3f8f5e"/><path d="M60 8 L100 80 H60Z M60 50 L108 130 H60Z" fill="#000" opacity=".1"/></svg>`;

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const n = [3, 4, 6, 6, 8, 10][lv];
  const vw = innerWidth, vh = innerHeight, land = vw > vh;
  root.classList.add('wood-game');

  // trave: rader nerifrån och upp (som en pyramid)
  let base = 1; while (base * (base + 1) / 2 < n) base++;
  const rows = []; let left = n;
  for (let c = base; left > 0; c--) { const k = Math.min(c, left); rows.push(k); left -= k; }
  // horizon: där gräset börjar. groundY: där vedboden står. Vedträna ligger på gräset, aldrig i luften.
  const horizon = vh * .46, groundY = vh * (land ? .84 : .62);
  const s = Math.min(vh * (land ? .15 : .1), (land ? vw * .4 : vw * .7) / (base + .4));
  const shedCx = land ? vw * .72 : vw * .5;
  const slots = [];
  rows.forEach((c, r) => {
    for (let i = 0; i < c; i++) slots.push({ x: shedCx + (i - (c - 1) / 2) * s * 1.02 - s / 2, y: groundY - s - r * s * .88 });
  });
  const pileTop = groundY - s - (rows.length - 1) * s * .88;

  // bakgrund: skog, mark och vedbod med tak
  const shedW = base * s * 1.02 + s * 1.2, roofY = pileTop - s * .9;
  root.innerHTML = `<div class="wd-sky"></div>
    <div class="wd-trees" style="top:0;height:${horizon + vh * .03}px">${[8, 22, 40, 58, 80, 94].map((x, i) => `<i style="left:${x}%;height:${[38, 46, 34, 50, 40, 44][i]}vh">${treeSVG()}</i>`).join('')}</div>
    <div class="wd-ground" style="top:${horizon}px"></div>
    <div class="wd-shed" style="left:${shedCx - shedW / 2}px;width:${shedW}px;top:${roofY}px;height:${groundY - roofY}px"><b class="wd-roof"></b><i class="wd-post l"></i><i class="wd-post r"></i></div>`;
  const shed = root.querySelector('.wd-shed');
  slots.forEach(p => {
    const d = document.createElement('div');
    d.className = 'wd-slot';
    d.style.cssText = `left:${p.x}px;top:${p.y}px;width:${s}px;height:${s}px`;
    root.append(d);
    p.el = d;
  });

  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  let placed = 0, done = false;
  const nextSlot = () => { slots.forEach((p, i) => p.el.classList.toggle('next', i === placed)); };
  nextSlot();

  // vedträn utspridda på gräset (till vänster, eller nedtill i stående läge), var och en i sin ruta så de inte täcker varandra
  const area = land ? { x0: vw * .03, x1: shedCx - shedW / 2 - s * .3, y0: horizon + s * .15, y1: vh * .97 } : { x0: vw * .03, x1: vw * .97, y0: groundY + s * .3, y1: vh * .98 };
  const aw = area.x1 - area.x0, ah = area.y1 - area.y0;
  let cols = Math.max(1, Math.floor(aw / (s * 1.08))), nr = Math.max(1, Math.floor(ah / (s * 1.02)));
  while (cols * nr < n) { if (aw / (cols + 1) > ah / (nr + 1)) cols++; else nr++; }
  const cw = aw / cols, ch = ah / nr;
  const cells = Array.from({ length: cols * nr }, (_, i) => i).sort(() => Math.random() - .5);
  const spots = [];
  for (let i = 0; i < n; i++) {
    const c = cells[i];
    const x = area.x0 + (c % cols + .5) * cw - s / 2 + (Math.random() - .5) * Math.max(0, cw - s) * .8;
    const y = area.y0 + (Math.floor(c / cols) + .5) * ch - s / 2 + (Math.random() - .5) * Math.max(0, ch - s) * .8;
    spots.push({ x, y });
    const d = document.createElement('div');
    d.className = 'wd-log';
    d.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;rotate:${(Math.random() - .5) * 40}deg;animation-delay:${i * 60}ms`;
    d.innerHTML = logSVG(i);
    root.append(d);
    makeDrag(d, {
      start() { sfx.pop(2); shed.classList.add('want'); },
      end(el, ex, ey) {
        shed.classList.remove('want');
        const cx = ex + s / 2, cy = ey + s / 2, r = shed.getBoundingClientRect(), m = s * .6;
        if (!done && cx > r.left - m && cx < r.right + m && cy > r.top - m && cy < r.bottom + m) {
          const p = slots[placed];
          el.dataset.locked = '1';
          el.classList.add('snap', 'stacked');
          el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; el.style.rotate = '0deg';
          el.style.zIndex = 2 + placed;
          p.el.classList.add('full');
          placed++;
          nextSlot();
          sfx.pling(placed);
          sfx.knock && sfx.knock();
          burst(p.x + s / 2, p.y + s / 2, { n: 8, r: s * .6, colors: ['#d2a466', '#8a5a34', '#fff'] });
          say(NUM[placed] + '!', null, true);
          if (placed === n) {
            done = true;
            later(() => { hearts(shedCx, pileTop); say('Vilken fin vedtrave!', null, true); }, 450);
            later(() => ctx.win({ exit: true }), 1300);
          }
        } else {
          // tillbaka till marken
          el.classList.add('snap');
          el.style.left = spots[i].x + 'px'; el.style.top = spots[i].y + 'px';
        }
      }
    });
  }
  later(() => say('Lägg veden i vedboden!', null, true), 500);
  return () => timers.forEach(clearTimeout);
}
