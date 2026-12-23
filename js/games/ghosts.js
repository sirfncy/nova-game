import { sfx } from '../audio.js';
import { burst } from '../fx.js';
import { say, sayNext } from '../extras.js';
import { personSVG } from '../art.js';
import { scene, box, oval, hill, toned, tone, top } from '../scenes.js';
import { sunk } from '../drag.js';
import { who } from '../crew.js';

// Spökspelet: spöken gömmer sig under lakan. Tryck på ett lakan så åker det av och spöket säger "Bu!"
// Berit och Einar som bor i spökhuset är alltid med, och de säger vad de heter.
const TINTS = ['#ffffff', '#cfe8ff', '#ffd6e8', '#d8f5d6', '#fff0b8'];
const ACCS = [null, 'bow', 'hat', null, 'crown'];
const SHEET = '<svg viewBox="0 0 100 124" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="116" rx="40" ry="6" fill="rgba(0,0,0,.25)"/><path d="M8 112 Q4 44 50 12 Q96 44 92 112 Q84 102 76 112 Q68 102 60 112 Q52 102 44 112 Q36 102 28 112 Q18 102 8 112Z" fill="#f4f1fb" stroke="#d7d0ea" stroke-width="3" stroke-linejoin="round"/><path d="M24 70 Q28 40 48 26" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/><path d="M62 52 Q80 66 80 100" stroke="#cfc7e6" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/></svg>';

export default function start(root, ctx) {
  const vw = innerWidth, vh = innerHeight, lv = Math.min(ctx.level || 0, 5);
  const n = [3, 4, 5, 6, 7, 8][lv];
  // stående skärm: så många rader som ger de största spökena
  const tall = vh > vw, size = r => Math.min(vw / (Math.ceil(n / r) * 1.2 + 0.3), vh * 0.84 / (1.06 + (r - 1) * 1.12) / 1.24);
  const rows = tall ? [1, 2, 3, 4].sort((a, b) => size(b) - size(a))[0] : n > 4 ? 2 : 1, per = Math.ceil(n / rows);
  const w = tall ? size(rows) : Math.min(vw / (per * 1.2 + 0.3), vh * (rows > 1 ? 0.3 : 0.42)), h = w * 1.24;
  const baseY = tall ? vh * (0.13 + (0.84 - (1.06 + (rows - 1) * 1.12) * h / vh) * .6) + sunk() * .7 : rows > 1 ? vh * 0.1 + sunk() : vh * 0.3;
  const feet = r => baseY + r * h * 1.12 + h * .93;
  const spot = i => { const r = Math.floor(i / per), c = i % per, cnt = Math.min(per, n - r * per); return [vw / 2 + (c - (cnt - 1) / 2) * w * 1.2 - w / 2, baseY + r * h * 1.12 + (c % 2) * h * 0.06]; };
  // stjärnorna blinkar på himlen, ovanför den bortersta kullen
  const sky = Math.max(vh * .08, feet(0) - vh * .2);
  for (let i = 0; i < 24; i++) {
    const st = document.createElement('i');
    st.className = 'gh-star';
    st.style.cssText = `left:${Math.random() * 98}%;top:${Math.random() * sky}px;--t:${1.5 + Math.random() * 2}s;font-size:${1 + Math.random() * 1.6}vh`;
    st.textContent = '✦';
    root.append(st);
  }
  // Kullar i månsken: varje rad spöken står på sin egen kulle
  scene(root, (W, H) => {
    const u = H / 100, land = W > H, mx = W * (land ? .3 : .34), mr = (land ? 7.5 : 6) * u, my = Math.max(H * (land ? .17 : .078), top && top + mr * 1.6), back = hill(W, H, feet(0) - 4 * u, 1.6 * u, 1.5, .6, ['#5a4590', '#41316d']);
    const mids = Array.from({ length: Math.max(0, rows - 2) }, (_, i) => hill(W, H, feet(i + 1) - 3.6 * u, 1.4 * u, 1.35, 4.2 + i * 2, ['#4e3c80', '#372860']).svg).join('');
    const front = hill(W, H, (rows > 1 ? feet(rows - 1) : Math.min(H * .9, feet(0) + 13 * u)) - 3.4 * u, 1.3 * u, 1.2, 2.4, ['#43326f', '#2c2050']);
    const far = hill(W, H, feet(0) - 15 * u, 4 * u, 1.3, 3.6, ['#4a3a80', '#3b2d68']), hx = W - 8.5 * u, hy = far.at(hx) + 6 * u;
    // spökhuset långt bort, med ljus i fönstren (står bakom kullen, med månsken bakom sig så att det syns mot himlen)
    const house = `<g transform="translate(${hx} ${hy}) scale(${Math.min(1, (hy - 11 * u) / (21 * u)).toFixed(2)}) translate(${-hx} ${-hy})">` + oval(hx, hy - 12 * u, 15 * u, 14 * u, '#a98be8', .16) + oval(hx, hy - 12 * u, 10.5 * u, 11 * u, '#a98be8', .2) + `<g fill="#160f33"><path d="M${hx - 7 * u} ${hy} V${hy - 10 * u} L${hx - 3 * u} ${hy - 15 * u} L${hx + u} ${hy - 10 * u} V${hy}Z"/><path d="M${hx} ${hy} V${hy - 15 * u} L${hx + 3.4 * u} ${hy - 21 * u} L${hx + 6.8 * u} ${hy - 15 * u} V${hy}Z"/></g><g fill="#ffd977">${box(hx - 4.4 * u, hy - 8.4 * u, 2.4 * u, 3 * u, '#ffd977', 1.2 * u)}${box(hx + 2.2 * u, hy - 13 * u, 2.4 * u, 3 * u, '#ffd977', 1.2 * u)}${box(hx + 2.2 * u, hy - 6.6 * u, 2.4 * u, 3 * u, '#ffd977', 1.2 * u)}</g></g>`;
    const bare = (x, y, k) => `<path d="M${x} ${y + u} Q${x + .6 * k} ${y - 7 * k} ${x - .4 * k} ${y - 13 * k} M${x + .2 * k} ${y - 6 * k} Q${x + 3 * k} ${y - 8 * k} ${x + 4.4 * k} ${y - 12 * k} M${x} ${y - 8.6 * k} Q${x - 3 * k} ${y - 9.6 * k} ${x - 4.6 * k} ${y - 13 * k} M${x + 2.9 * k} ${y - 9 * k} l${2.6 * k} ${-1.2 * k}" stroke="#2a1f4d" stroke-width="${1.1 * k}" fill="none" stroke-linecap="round"/>`;
    const pumpkin = (x, y, r) => oval(x, y + r * .1, r * 1.1, r * .2, '#000', .2) + `<path d="M${x} ${y - r * 1.5} q${r * .1} ${-r * .4} ${r * .4} ${-r * .45}" stroke="#5f8f3a" stroke-width="${r * .22}" fill="none" stroke-linecap="round"/>` + oval(x - r * .5, y - r * .7, r * .55, r * .78, '#e8782a') + oval(x + r * .5, y - r * .7, r * .55, r * .78, '#e8782a') + oval(x, y - r * .7, r * .62, r * .84, '#ff9540') + `<path d="M${x - r * .55} ${y - r * .85} l${r * .2} ${-r * .3} l${r * .2} ${r * .3}Z M${x + r * .15} ${y - r * .85} l${r * .2} ${-r * .3} l${r * .2} ${r * .3}Z M${x - r * .5} ${y - r * .5} Q${x} ${y - r * .1} ${x + r * .5} ${y - r * .5} Q${x} ${y - r * .3} ${x - r * .5} ${y - r * .5}Z" fill="#ffe27a"/>`;
    const [glow, gd] = tone(['#fffbe0', '#ffe9a0']);
    return toned(0, 0, W, H, ['#1f1740', '#4d3a80', '#7a5aa8']) + oval(mx, my, mr * 2.1, mr * 2.1, '#fff3c0', .1) + oval(mx, my, mr * 1.5, mr * 1.5, '#fff3c0', .14) + gd + oval(mx, my, mr, mr, glow) + oval(mx - mr * .3, my - mr * .2, mr * .2, mr * .17, '#f0d88a', .7) + oval(mx + mr * .35, my + mr * .3, mr * .15, mr * .13, '#f0d88a', .7) + oval(mx + mr * .1, my - mr * .5, mr * .11, mr * .09, '#f0d88a', .7)
      + house + far.svg + back.svg + bare(W * .045, back.at(W * .045), 1.25 * u) + mids + front.svg + bare(W * .972, front.at(W * .972), 1.2 * u) + pumpkins(W, H, u, pumpkin, front);
  });
  // en pumpa i varje hörn, om det finns plats som inget spöke står på
  function pumpkins(W, H, u, draw, front) {
    return [[W * .06, 4 * u], [W * .92, 3.2 * u]].map(([x, r]) => {
      x = Math.max(r * 1.5, Math.min(W - r * 1.5, x));
      const clear = y => !Array.from({ length: n }, (_, i) => spot(i)).some(([gx, gy]) => x + r * 1.2 > gx && x - r * 1.2 < gx + w && y + r * .3 > gy + h * .1 && y - r * 2 < gy + h);
      const y = [Math.min(H * .965, front.at(x) + 7 * u), H * .97, feet(rows - 1)].find(clear);
      return y ? draw(x, y, r) : '';
    }).join('');
  }
  // vilka lakan Berit och Einar sitter under
  const cells = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5), home = { [cells[0]]: 'Berit', [cells[1]]: 'Einar' };
  let found = 0;
  const order = [...TINTS].sort(() => Math.random() - 0.5);
  for (let i = 0; i < n; i++) {
    const [x, y] = spot(i);
    const cell = document.createElement('div');
    cell.className = 'gh-cell';
    cell.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;`;
    const ghost = document.createElement('div');
    ghost.className = 'gh-ghost';
    ghost.innerHTML = personSVG(home[i] ? who(home[i]) : { kind: 'ghost', tint: order[i % 5], acc: ACCS[(i + lv) % 5], mouth: i % 2 ? 'o' : 'smile' });
    const sheet = document.createElement('button');
    sheet.className = 'gh-sheet';
    sheet.style.setProperty('--d', (i * 0.37) + 's');
    sheet.setAttribute('aria-label', 'Lakan');
    sheet.innerHTML = SHEET;
    cell.append(ghost, sheet);
    root.append(cell);
    sheet.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (sheet.dataset.up) return;
      sheet.dataset.up = 1;
      const r0 = cell.getBoundingClientRect();
      sfx.boo();
      burst(r0.left + r0.width / 2, r0.top + r0.height * 0.4, { n: 14, r: r0.width * 0.8, colors: ['#fff', '#ffe066', '#c9b6ff', '#ff9ec4'] });
      sheet.style.animation = 'none';
      sheet.animate([{ transform: 'translateY(0) rotate(0)', opacity: 1 }, { transform: `translateY(-70%) rotate(${i % 2 ? 24 : -24}deg) scale(.8)`, opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' });
      ghost.classList.add('on');
      const bu = document.createElement('div');
      bu.className = 'gh-bu';
      bu.textContent = 'Bu!';
      cell.append(bu);
      setTimeout(() => bu.remove(), 1100);
      found++;
      say(home[i] ? `Bu! ${home[i]}!` : 'Bu!', null, true);
      if (found === n) setTimeout(() => { sayNext('Du hittade alla spöken!'); sfx.giggle(); ctx.win({ exit: true }); }, 700);
    });
  }
}
