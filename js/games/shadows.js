// Skuggteatern: djuren och någon ur familjen står på scenen, deras skuggor syns på den upplysta duken. Dra var och en till sin skugga.
import { makeDrag, sunk } from '../drag.js';
import { sfx } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say, sayNext } from '../extras.js';
import { personSVG } from '../art.js';
import { scene, box, oval, toned, planks, ceiling, top } from '../scenes.js';
import { stand, who, cheer } from '../crew.js';
import { pic } from '../pics.js';

const THINGS = [['elephant', 'Elefant'], ['giraffe', 'Giraff'], ['turtle', 'Sköldpadda'], ['rabbit', 'Kanin'], ['duck', 'Anka'], ['snail', 'Snigel'], ['squirrel', 'Ekorre'], ['hedgehog', 'Igelkott'], ['rooster', 'Tupp'], ['butterfly', 'Fjäril']];
// en människa och ett husdjur i taget, så att skuggorna går att skilja åt
const PEOPLE = ['Nova', 'Mamma', 'Pappa', 'Mormor', 'Morfar', 'Farmor', 'Farfar', 'Hoho', 'Evelin'], PETS = ['Kåda', 'Echo', 'Bamse', 'Elsie', 'Edie', 'Spöket'];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const one = a => a[(Math.random() * a.length) | 0];

// Scenen: röda ridåer, en upplyst duk och ett trägolv. d = dukens ruta, lines = marken som skuggorna står på, floor = där golvet börjar
let k = 0;
const theatre = (d, lines, floor) => (W, H) => {
  const u = H / 100, R = '#e9546b', M = '#cf3d56', D = '#a52a44';
  const folds = (x0, w) => { const id = 'fold' + k++; return [`url(#${id})`, `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x0}" y1="0" x2="${x0 + w / 2}" y2="0" spreadMethod="reflect"><stop offset="0" stop-color="${D}"/><stop offset=".4" stop-color="${M}"/><stop offset="1" stop-color="${R}"/></linearGradient>`]; };
  const drape = (x0, x1, y1) => { const n = Math.max(1, Math.round((x1 - x0) / (6 * u))), w = (x1 - x0) / n, [f, def] = folds(x0, w); return `${def}<path d="M${x0} 0 H${x1} V${y1} ${`q${-w / 2} ${1.8 * u} ${-w} 0 `.repeat(n)}Z" fill="${f}"/>`; };
  const side = Math.max(d.x + 2 * u, 7 * u), n = Math.round(W / (13 * u)), w = W / n, [vf, vdef] = folds(0, w / 3), y = 7 * u + top * .45, dip = `q${w / 2} ${9 * u} ${w} 0 `.repeat(n);
  return toned(0, 0, W, floor, ['#5d3a78', '#8a5a9e']) + planks(W, floor, H, 4, '#e0ab70', '#b87d46', u, true) + toned(0, floor, W, 5 * u, ['rgba(60,25,50,.4)', 'rgba(60,25,50,0)'])
    + drape(0, side, floor + 5 * u) + drape(W - side, W, floor + 5 * u)
    // duken lyser
    + box(d.x - 3 * u, d.y - 3 * u, d.w + 6 * u, d.h + 6 * u, '#ffe9a8', 4 * u, 'opacity=".25"') + box(d.x - 1.6 * u, d.y - 1.6 * u, d.w + 3.2 * u, d.h + 3.2 * u, '#c98a3e', 2.4 * u) + box(d.x - 1.6 * u, d.y - 1.6 * u, d.w + 3.2 * u, 1 * u, '#ffd98a', .5 * u, 'opacity=".7"')
    + `<radialGradient id="shlight" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#fffdf0"/><stop offset=".55" stop-color="#fff1bd"/><stop offset="1" stop-color="#ffd987"/></radialGradient>` + box(d.x, d.y, d.w, d.h, 'url(#shlight)', 1.4 * u)
    + lines.map((ly, i) => { let g = `M${d.x + 1 * u} ${ly + 1.8 * u} Q${d.x + 1 * u} ${ly} ${d.x + 3 * u} ${ly}`; for (let x = d.x + 3 * u; x < d.x + d.w - 5 * u; x += 2 * u) g += ` l${.5 * u} ${-1.3 * u} l${.5 * u} ${1.3 * u} h${1 * u}`; return `<path d="${g} H${d.x + d.w - 3 * u} Q${d.x + d.w - 1 * u} ${ly} ${d.x + d.w - 1 * u} ${ly + 1.8 * u}${i === lines.length - 1 ? ` V${d.y + d.h - 1.4 * u} Q${d.x + d.w - 1 * u} ${d.y + d.h - .4 * u} ${d.x + d.w - 2 * u} ${d.y + d.h - .4 * u} H${d.x + 2 * u} Q${d.x + 1 * u} ${d.y + d.h - .4 * u} ${d.x + 1 * u} ${d.y + d.h - 1.4 * u}` : ''}Z" fill="#4a3444" opacity=".8"/>`; }).join('')
    // kappan högst upp med guldkant
    + vdef + `<path d="M0 0 H${W} V${y} ${`q${-w / 2} ${9 * u} ${-w} 0 `.repeat(n)}Z" fill="${vf}"/><path d="M0 ${y} ${dip}" stroke="#ffcf5a" stroke-width="${1.1 * u}" fill="none"/>` + ceiling(W, u, '#b93049', '#ffcf5a');
};

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const n = [2, 3, 3, 4, 5, 6][lv];
  const vw = innerWidth, vh = innerHeight, land = vw > vh;
  root.classList.add('shadow-game');
  const fam = [one(PEOPLE), ...(n > 3 ? [one(PETS)] : [])];
  const pick = shuffle([...fam.map(name => ({ k: name, name, svg: personSVG(who(name)) })), ...shuffle(THINGS.slice()).slice(0, n - fam.length).map(([k, name]) => ({ k, name, svg: pic(k) }))]);
  // stående skärm: två rader när det är många
  const rows = !land && n > 3 ? 2 : 1, cols = Math.ceil(n / rows);
  const s = Math.min(vh * (rows > 1 ? .165 : land ? .25 : .21), vw * .92 / (cols * 1.1)), gap = Math.min(s * 1.3, vw * .92 / cols), line = s * 1.12;
  const xs = i => { const r = (i / cols) | 0, inRow = Math.min(cols, n - r * cols); return vw / 2 + (i % cols - (inRow - 1) / 2) * gap - s / 2; };
  const d = { w: Math.min(vw * .965, cols * gap + s * .3), h: rows * line + vh * .035 }, btn = Math.max(vh * .135, 80); // btn = hemknappens hörn
  d.x = (vw - d.w) / 2;
  const topY = Math.max(vh * .165, d.x - vh * .03 < btn ? btn + sunk() + vh * .058 : 0);
  d.y = topY - vh * .03;
  const floor = Math.max(d.y + d.h + vh * .035, vh * (land ? .6 : .58)), botY = vh * (rows > 1 ? .965 : land ? .93 : .9) - s - (rows - 1) * line;
  scene(root, theatre(d, Array.from({ length: rows }, (_, r) => topY + r * line + s * .95), floor));
  // två ur familjen vid ridån när det finns plats
  const side = d.x - vw * .01, others = shuffle(['Farfar', 'Nova', 'Mormor', 'Evelin', 'Morfar', 'Mamma'].filter(x => !fam.includes(x)));
  if (land ? side > vh * .13 : rows < 2) [0, 1].forEach(i => {
    const H = land ? Math.min(vh * .5, side * 2.1) : vh * .25, W = H * .6, x = land ? Math.max(W * .5, side * .52) : W * .5 + vw * .015;
    stand(root, others[i], { x: i ? vw - x : x, foot: land ? floor + vh * .07 : floor + vh * .075, h: H / Math.max(.8, who(others[i]).size || 1), z: 1 });
  });
  const order = shuffle(pick.map((_, i) => i)); // skuggorna i annan ordning än de som står på scenen
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  let done = 0;

  const shadows = pick.map((t, i) => {
    const el = document.createElement('div'), o = order.indexOf(i), x = xs(o), y = topY + ((o / cols) | 0) * line;
    el.className = 'sh-shadow';
    el.dataset.k = t.k; // hjälphanden i help.js letar efter samma
    el.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px`;
    el.innerHTML = t.svg;
    root.append(el);
    return { el, x, y };
  });
  pick.forEach((t, i) => {
    const el = document.createElement('div');
    el.className = 'sh-animal';
    el.dataset.k = t.k;
    const x0 = xs(i), y0 = botY + ((i / cols) | 0) * line;
    el.style.cssText = `left:${x0}px;top:${y0}px;width:${s}px;height:${s}px;animation-delay:${i * 80}ms`;
    el.innerHTML = t.svg;
    root.append(el);
    makeDrag(el, {
      start() { say(t.name, null, true); },
      end(el, x, y) {
        const sh = shadows[i];
        if (Math.hypot(x - sh.x, y - sh.y) < s * .75) {
          el.dataset.locked = '1';
          el.classList.add('snap', 'home');
          el.style.left = sh.x + 'px'; el.style.top = sh.y + 'px';
          sh.el.classList.add('full');
          sfx.pling(done + 1);
          burst(sh.x + s / 2, sh.y + s / 2, { n: 12, r: s * .7 });
          say(t.name + '!', null, true);
          cheer(root, done + 1 === n);
          if (++done === n) {
            later(() => { hearts(vw / 2, topY); sayNext('Alla hittade sin skugga!'); }, 600);
            later(() => ctx.win({ exit: true }), 1500);
          }
        } else {
          sfx.bonk();
          el.classList.add('snap');
          el.style.left = x0 + 'px'; el.style.top = y0 + 'px';
        }
      }
    });
  });
  later(() => sayNext('Var är skuggan?'), 500);
  return () => timers.forEach(clearTimeout);
}
