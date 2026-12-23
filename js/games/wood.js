// Lägga ved: vedträn ligger utspridda på marken i skogen. Dra dem till vedboden så läggs de i en fin trave.
// Rösten räknar. Högre nivåer: fler vedträn och en högre trave.
import { makeDrag } from '../drag.js';
import { sfx } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say, sayNext } from '../extras.js';
import { scene, at, oval, toned, hill, tree, cloud, sun, meadow } from '../scenes.js';
import { stand, cheer } from '../crew.js';
import { pic } from '../pics.js';

const NUM = ['', 'En', 'Två', 'Tre', 'Fyra', 'Fem', 'Sex', 'Sju', 'Åtta', 'Nio', 'Tio'];
// vedträ sett från änden: bark runt om och årsringar
const logSVG = (k = 0) => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <circle cx="50" cy="50" r="47" fill="${['#7a4e2d', '#8a5a34', '#6e4426'][k % 3]}"/>
  <circle cx="50" cy="50" r="38" fill="${['#f0cf98', '#e9c38a', '#f3d6a4'][k % 3]}"/>
  <circle cx="${48 + k % 3 * 2}" cy="51" r="27" fill="none" stroke="#d2a466" stroke-width="3"/>
  <circle cx="${48 + k % 3 * 2}" cy="51" r="16" fill="none" stroke="#d2a466" stroke-width="3"/>
  <circle cx="${48 + k % 3 * 2}" cy="51" r="5" fill="#c58f50"/>
  <path d="M18 30 Q14 40 16 52" stroke="#5a3a20" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/></svg>`;
// Vedboden: brädvägg längst in, stolpar, golv och ett tak med tegel
function shedSVG(w, h) {
  const r = Math.max(h * .16, w * .13), n = Math.round(w / 26), rows = 3;
  const wall = Array.from({ length: n + 1 }, (_, i) => `<path d="M${w * i / n} 0 V${h}" stroke="#4c3122" stroke-width="2.4" opacity=".55"/>`).join('');
  let tiles = '';
  for (let k = 0; k < rows; k++) { const y0 = -r + r * 1.06 * k / rows, y1 = -r + r * 1.06 * (k + 1) / rows, m = Math.round(w / 34), f = t => w * (.07 - .17 * t), a0 = f(k / rows), a1 = f((k + 1) / rows);
    for (let i = 0; i < m; i++) { const xa = a1 + (w - 2 * a1) * i / m, xb = a1 + (w - 2 * a1) * (i + 1) / m, ya = a0 + (w - 2 * a0) * i / m, yb = a0 + (w - 2 * a0) * (i + 1) / m; tiles += `<path d="M${ya} ${y0} H${yb} L${xb} ${y1} Q${(xa + xb) / 2} ${y1 + r * .16} ${xa} ${y1}Z" fill="${(i + k) % 2 ? '#c8483a' : '#d95b48'}"/>`; } }
  const post = x => `<rect x="${x}" y="0" width="${w * .045 + 6}" height="${h}" rx="4" fill="#a9754c"/><rect x="${x + w * .026 + 4}" y="0" width="${w * .019 + 2}" height="${h}" rx="4" fill="#7c5236"/>`;
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" overflow="visible" xmlns="http://www.w3.org/2000/svg"><ellipse cx="${w / 2}" cy="${h + 6}" rx="${w * .58}" ry="${h * .035 + 5}" fill="#143a1c" opacity=".28"/>
    <rect width="${w}" height="${h}" fill="#7a5238"/>${wall}<rect width="${w}" height="${h * .3}" fill="#2a1a12" opacity=".22"/><rect width="${w}" height="${h * .14}" fill="#2a1a12" opacity=".25"/>
    ${post(-3)}${post(w - w * .045 - 3)}<rect x="-6" y="${h - 9}" width="${w + 12}" height="15" rx="6" fill="#8f6242"/><rect x="-6" y="${h - 9}" width="${w + 12}" height="5" rx="2.5" fill="#c08c60"/>${tiles}<path d="M${w * .07} ${-r} H${w * .93}" stroke="#a5382d" stroke-width="${r * .14}" stroke-linecap="round"/></svg>`;
}
// Bodens form i en enda färg: skenet runt den när man håller i ett vedträ
function glowSVG(w, h) {
  const r = Math.max(h * .16, w * .13);
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" overflow="visible" xmlns="http://www.w3.org/2000/svg"><path d="M${w * .07} ${-r} H${w * .93} L${w * 1.1} ${r * .06} H${w + 6} V${h + 6} H-6 V${r * .06} H${-w * .1}Z" fill="#fff6a8"/></svg>`;
}

// Gläntan i skogen: granar, kullar och en huggkubbe med yxa. hz = där gräset börjar, stump = [x, y, storlek]
const glade = (hz, stump) => (W, H) => {
  const u = H / 100, land = W > H, far = hill(W, H, hz - 6 * u, 2.8 * u, 1.3, 2.2, ['#bfe5c0', '#9fd4a2']), near = hill(W, H, hz - 1 * u, 1.3 * u, 1.7, .6, ['#97d78d', '#74c26e']);
  const back = Array.from({ length: Math.round(W / (8 * u)) + 1 }, (_, i) => { const x = i * 8 * u + (i % 3) * 2 * u; return `<g opacity=".5">${tree(x, far.at(x) + 1.5 * u, (20 + i * 7 % 9) * u, 3)}</g>`; }).join('');
  const T = land ? [[.015, 40, 3], [.12, 30, 0], [.225, 37, 3], [.34, 29, 1], [.44, 38, 3], [.55, 31, 0], [.985, 42, 3], [.9, 30, 1]] : [[.02, 32, 3], [.17, 25, 0], [.33, 29, 3], [.52, 25, 1], [.7, 30, 3], [.86, 25, 0], [1, 33, 3]];
  const [sx, sy, k] = stump;
  return toned(0, 0, W, hz + 4 * u, ['#a4daff', '#eef9e6']) + sun(W * (land ? .29 : .34), H * .12, 5.4 * u) + cloud(W * (land ? .44 : .62), H * .16, 20 * u, .9) + cloud(W * (land ? .66 : .9), H * .19, 16 * u, .8)
    + far.svg + back + near.svg + T.map(([x, h, v]) => tree(W * x, near.at(W * x) + 2 * u, h * u, v)).join('') + toned(0, hz + 2 * u, W, H - hz, ['#8bd181', '#5fb35c']) + meadow(W * .01, W * .99, hz + 6 * u, H * .995, land ? 48 : 60, u)
    + oval(sx, sy, k * .62, k * .12, '#143a1c', .25) + `<path d="M${sx - k * .42} ${sy - k * .5} L${sx - k * .5} ${sy} Q${sx} ${sy + k * .13} ${sx + k * .5} ${sy} L${sx + k * .42} ${sy - k * .5}Z" fill="#7d5636"/><path d="M${sx + k * .1} ${sy - k * .5} L${sx + k * .14} ${sy + k * .06} Q${sx + k * .36} ${sy + k * .05} ${sx + k * .5} ${sy} L${sx + k * .42} ${sy - k * .5}Z" fill="#5f3f28" opacity=".7"/>` + oval(sx, sy - k * .5, k * .42, k * .13, '#f0cf98') + oval(sx, sy - k * .5, k * .27, k * .08, '#dcb377') + oval(sx, sy - k * .5, k * .14, k * .04, '#f0cf98')
    + `<g transform="translate(${sx} ${sy - k * .52}) rotate(24)"><rect x="${-k * .035}" y="${-k * .98}" width="${k * .085}" height="${k * .96}" rx="${k * .04}" fill="#c98f52"/><path d="M${-k * .2} ${-k * .24} Q${-k * .04} ${-k * .2} ${k * .1} ${-k * .22} L${k * .1} ${-k * .02} Q${-k * .06} ${k * .04} ${-k * .24} ${k * .05} Q${-k * .28} ${-k * .1} ${-k * .2} ${-k * .24}Z" fill="#b7c2cf"/><path d="M${-k * .2} ${-k * .24} Q${-k * .28} ${-k * .1} ${-k * .24} ${k * .05} L${-k * .17} ${k * .035} Q${-k * .2} ${-k * .1} ${-k * .14} ${-k * .22}Z" fill="#eef3f7"/></g>`
    + [[-.75, .02], [.8, -.05], [.62, .12], [-.6, .14]].map(([a, b], i) => `<rect x="${sx + a * k}" y="${sy + b * k}" width="${k * .15}" height="${k * .05}" rx="${k * .02}" fill="#f0cf98" transform="rotate(${i * 50 - 30} ${sx + a * k} ${sy + b * k})"/>`).join('') + (land ? at(pic('mushroom'), W - 11 * u, H * .885, 7 * u, 7 * u) + at(pic('mushroom'), W - 6 * u, H * .915, 5 * u, 5 * u) : at(pic('mushroom'), 4 * u, H * .9, 6 * u, 6 * u) + at(pic('mushroom'), 9 * u, H * .93, 4.4 * u, 4.4 * u));
};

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
  const shedCx = land ? vw * .72 : vw * .5;
  const s = Math.min(vh * (land ? .137 : .1), (land ? vw * .4 : vw * .7) / (base + .4),
    (groundY - vh * .12) / ((1 + (rows.length - 1) * .88 + .9) * 1.16), // taket ryms under stjärnorna
    land ? (shedCx - vw * .03) / (Math.ceil(n / 2) * 1.09 + (base * 1.02 + 1.2) / 2 + .3) : 1e4); // veden ryms i två rader nedanför pappa och Echo
  const slots = [];
  rows.forEach((c, r) => {
    for (let i = 0; i < c; i++) slots.push({ x: shedCx + (i - (c - 1) / 2) * s * 1.02 - s / 2, y: groundY - s - r * s * .88 });
  });
  const pileTop = groundY - s - (rows.length - 1) * s * .88;

  // bakgrund: skog, mark och vedbod med tak
  const shedW = base * s * 1.02 + s * 1.2, roofY = pileTop - s * .9;
  root.innerHTML = `<div class="wd-shed" style="left:${shedCx - shedW / 2}px;width:${shedW}px;top:${roofY}px;height:${groundY - roofY}px"><div class="wd-glow">${glowSVG(shedW, groundY - roofY)}</div>${shedSVG(shedW, groundY - roofY)}</div>`;
  scene(root, glade(horizon, land ? [vw * .245, vh * .6, vh * .13] : [vw * .86, vh * .965, vh * .078]));
  const shed = root.querySelector('.wd-shed');
  // Pappa har huggit veden och hunden Echo tittar på
  const h = Math.min(vh * (land ? .46 : .3), vw * .42);
  stand(root, 'Pappa', land ? { x: vw * .125, foot: vh * .66, h, z: 0 } : { x: vw * .135, foot: groundY + vh * .02, h, z: 3 });
  stand(root, 'Echo', land ? { x: vw * .36, foot: vh * .6, h: h * .9, z: 0 } : { x: vw * .9, foot: groundY + vh * .015, h, z: 2 });
  slots.forEach(p => {
    const d = document.createElement('div');
    d.className = 'wd-slot';
    d.style.cssText = `left:${p.x}px;top:${p.y}px;width:${s}px;height:${s}px`;
    root.append(d);
    p.el = d;
  });

  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  let placed = 0, done = false;
  const nextSlot = () => { slots.forEach((p, i) => p.el.classList.toggle('next', i === placed)); };
  nextSlot();

  // vedträn utspridda på gräset (till vänster, eller nedtill i stående läge), var och en i sin ruta så de inte täcker varandra
  const area = land ? { x0: vw * .03, x1: shedCx - shedW / 2 - s * .3, y0: horizon + s * .15, y1: vh * .97 } : { x0: vw * .03, x1: vw * .97, y0: groundY + s * .3, y1: vh * .855 }; // (kubben står längst ner)
  // liggande skärm: så långt ner som möjligt, så att pappa, kubben och hunden syns
  if (land) area.y0 = Math.max(area.y0, area.y1 - Math.max(2, Math.ceil(n / Math.max(1, Math.floor((area.x1 - area.x0) / (s * 1.08))))) * s * 1.08);
  const aw = area.x1 - area.x0, ah = area.y1 - area.y0;
  let cols = Math.max(1, Math.floor(aw / (s * 1.08))), nr = Math.max(1, Math.floor(ah / (s * 1.02)));
  while (cols * nr < n) { if (aw / (cols + 1) > ah / (nr + 1)) cols++; else nr++; }
  const cw = aw / cols, ch = ah / nr;
  const cells = Array.from({ length: cols * nr }, (_, i) => i).sort(() => Math.random() - .5);
  for (let i = 0; i < n; i++) {
    const c = cells[i];
    const x = area.x0 + (c % cols + .5) * cw - s / 2 + (Math.random() - .5) * Math.max(0, cw - s) * .8;
    const y = area.y0 + (Math.floor(c / cols) + .5) * ch - s / 2 + (Math.random() - .5) * Math.max(0, ch - s) * .8;
    const d = document.createElement('div');
    d.className = 'wd-log';
    d.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;rotate:${(Math.random() - .5) * 40}deg;animation-delay:${i * 60}ms`;
    d.innerHTML = logSVG(i);
    root.append(d);
    makeDrag(d, {
      start(el) { el.classList.remove('fall'); clearTimeout(el._land); sfx.pop(2); shed.classList.add('want'); },
      end(el, ex, ey) {
        if (!root.querySelector('.wd-log.drag')) shed.classList.remove('want'); // ett annat finger kan hålla i ett till
        const cx = ex + s / 2, cy = ey + s / 2, r = shed.getBoundingClientRect(), m = s * .6;
        if (!done && cx > r.left - m && cx < r.right + m && cy < r.bottom + m) { // ovanför taket räknas också: det ramlar ner i boden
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
          cheer(root, placed === n);
          if (placed === n) {
            done = true;
            later(() => { hearts(shedCx, pileTop); sayNext('Vilken fin vedtrave!'); }, 450);
            later(() => ctx.win({ exit: true }), 1300);
          }
        } else drop(el, ex, ey);
      }
    });
  }
  // Släppt bredvid boden: vedträet ligger kvar där. I luften ramlar det först ner på gräset.
  const lowest = land ? vh * .66 - s : area.y0; // nedanför fötterna på pappa och hunden
  function drop(el, ex, ey) {
    const x = Math.max(vw * .03, Math.min(vw * .97 - s, ex)), y = Math.max(lowest, Math.min(area.y1 - s, ey)), t = ey < y ? 160 + 330 * Math.sqrt((y - ey) / vh) : 0;
    el.style.setProperty('--t', Math.max(t, 200) + 'ms');
    if (t || x !== ex || y !== ey) el.classList.add('fall');
    el.style.left = x + 'px'; el.style.top = y + 'px';
    el._land = later(() => {
      sfx.knock();
      if (t) el.animate([{ translate: '0 0' }, { translate: `0 ${-s * .16}px`, easing: 'ease-in' }, { translate: '0 0' }], { duration: 220, easing: 'ease-out' });
    }, t);
  }
  later(() => sayNext('Lägg veden i vedboden!'), 500);
  return () => timers.forEach(clearTimeout);
}
