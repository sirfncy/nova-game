// Badbubblor: Evelin badar, Victor och Susanne blåser bubblor. Tryck på bubblorna så säger rösten färgen.
import { sfx } from '../audio.js';
import { burst } from '../fx.js';
import { say, colorName } from '../extras.js';
import { scene, box, oval, toned, ceiling } from '../scenes.js';
import { stand, thing, cheer } from '../crew.js';
import { pic } from '../pics.js';

const FOAM = [[30, 26, 15], [52, 18, 18], [80, 22, 17], [106, 14, 20], [136, 20, 18], [164, 14, 19], [194, 19, 18], [222, 13, 20], [252, 20, 18], [280, 14, 19], [308, 21, 17], [336, 16, 18], [366, 25, 15]];
const TUB = `<svg viewBox="0 0 400 150" xmlns="http://www.w3.org/2000/svg"><ellipse cx="200" cy="146" rx="160" ry="6" fill="#3a6a80" opacity=".22"/>
  <g fill="#e8b84a"><path d="M72 128 Q58 146 74 148 Q92 148 92 130Z M328 128 Q342 146 326 148 Q308 148 308 130Z"/></g>
  <g class="foam" fill="#fff">${FOAM.map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x + r * .3}" cy="${y + r * .3}" r="${r * .62}" fill="${i % 3 ? '#e6f4ff' : '#ffeaf4'}"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .2}"/>`).join('')}</g>
  <path class="hit" d="M14 32 H386 Q380 134 316 136 H84 Q20 134 14 32Z" fill="#fff"/><path d="M386 32 Q380 134 316 136 H84 Q58 135 42 116 Q90 128 200 128 Q340 128 362 32Z" fill="#cfe3ef"/>
  <path d="M40 48 Q46 96 78 112" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/><rect class="hit" x="4" y="24" width="392" height="16" rx="8" fill="#fff"/><path d="M10 38 H390" stroke="#c3d9e6" stroke-width="3" stroke-linecap="round"/></svg>`;
const WAND = '<path d="M90 52 V31" stroke="#ff8fab" stroke-width="4.5" stroke-linecap="round"/><circle cx="90" cy="19" r="11" fill="#dff4ff" fill-opacity=".6" stroke="#ff8fab" stroke-width="4"/><path d="M84 15 Q86 11 91 11" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>';

// Badrummet: kaklad vägg med färgad bård, runt fönster, handdukar och golv med matta
function bathroom(W, H) {
  const u = H / 100, floor = H * .87, t = Math.max(8.5 * u, W / 16), land = W > H;
  const lines = Array.from({ length: Math.ceil(W / t) }, (_, i) => `M${i * t} 0 V${floor}`).join('') + Array.from({ length: Math.ceil(floor / t) }, (_, i) => `M0 ${floor - i * t} H${W}`).join('');
  const by = floor - 5 * t, band = Array.from({ length: Math.ceil(W / t * 2) }, (_, i) => box(i * t / 2 + t * .03, by + t * .03, t * .44, t * .44, ['#8fd6e8', '#ffb9cf', '#fff', '#ffe08a'][i % 4], t * .06)).join('');
  const wx = W * (land ? .3 : .27), wy = H * (land ? .3 : .285), wr = Math.min(12 * u, W * .13), rx = W * (land ? .6 : .56), ry = H * (land ? .24 : .225), rw = Math.min(26 * u, W * .3);
  const towel = (x, w, h, c, d) => box(x, ry, w, h, c, w * .1) + box(x, ry + h * .72, w, h * .1, d) + box(x + w * .8, ry, w * .2, h, '#000', w * .08, 'opacity=".07"');
  return toned(0, 0, W, floor, ['#e9f8fd', '#cdebf5']) + `<path d="${lines}" stroke="#fff" stroke-width="${.45 * u}" opacity=".8"/>` + ceiling(W, u, '#ecf9fd') + band
    + oval(wx, wy, wr * 1.14, wr * 1.14, '#fff') + oval(wx, wy, wr, wr, '#9fdcff') + `<path d="M${wx - wr * .97} ${wy + wr * .25} Q${wx - wr * .3} ${wy - wr * .25} ${wx + wr * .97} ${wy + wr * .25} A${wr} ${wr} 0 0 1 ${wx - wr * .97} ${wy + wr * .25}Z" fill="#8fd18a"/>` + oval(wx + wr * .35, wy - wr * .42, wr * .22, wr * .22, '#ffe066') + `<path d="M${wx} ${wy - wr} V${wy + wr} M${wx - wr} ${wy} H${wx + wr}" stroke="#fff" stroke-width="${.9 * u}"/>`
    + towel(rx + rw * .08, rw * .36, 19 * u, '#ffb3c8', '#fff') + towel(rx + rw * .54, rw * .36, 15 * u, '#ffe08a', '#fff') + box(rx, ry - .9 * u, rw, 1.8 * u, '#c9a27c', .9 * u)
    + toned(0, floor, W, H - floor, ['#bcd6e4', '#a3c3d5']) + box(0, floor - 1.2 * u, W, 2.2 * u, '#fff') + oval(W / 2, H * .965, Math.min(W * .46, 62 * u), 3.6 * u, '#ff9db8') + oval(W / 2, H * .962, Math.min(W * .43, 58 * u), 2.8 * u, '#ffc4d5');
}

export default function start(root, ctx) {
  const vw = innerWidth, vh = innerHeight;
  scene(root, bathroom);
  let pops = 0;
  const lv = ctx.level || 0, goal = [8, 12, 16, 20, 25, 30][lv];
  const sizeK = [1, 0.85, 0.75, 0.66, 0.58, 0.5][lv], speed = [1, 0.85, 0.72, 0.62, 0.55, 0.48][lv];
  const count = document.createElement('div');
  count.className = 'count';
  count.textContent = `0/${goal}`;
  root.append(count);

  // Karet mitt på golvet, Evelin i skummet och de vuxna vid kortsidorna
  const tw = Math.min(vw * .7, vh * .84), th = tw * .375, tx = (vw - tw) / 2, ty = vh * .965 - th, foam = ty + th * .1;
  const adult = Math.min(vh * .56, vw * .48), kid = Math.min(vh * .66, vw * .6), side = Math.min(tw / 2 + adult * .2, vw / 2 - adult * .26);
  stand(root, 'Victor', { x: vw / 2 - side, foot: vh * .955, h: adult, prop: WAND });
  stand(root, 'Susanne', { x: vw / 2 + side, foot: vh * .955, h: adult, prop: WAND, flip: true });
  stand(root, 'Evelin', { x: vw / 2, foot: foam + kid * .66 * .4, h: kid, more: { outfit: 'tank', shirt: '#ff8fb5', scarf: null, sleeves: null } });
  const tub = document.createElement('div');
  tub.className = 'tub';
  tub.style.cssText = `left:${tx}px;top:${ty}px;width:${tw}px;height:${th}px;`;
  tub.innerHTML = TUB;
  tub.addEventListener('tap', () => { sfx.splash(); tub.classList.remove('bop'); void tub.offsetWidth; tub.classList.add('bop'); spawn(0); });
  root.append(tub);
  thing(root, pic('duck'), { x: tx + tw * .76 + th * .23, foot: ty + th * .1, w: th * .46, z: 4, word: 'Kvack!', snd: sfx.quack, cls: 'bob' });
  // var bubblorna kommer ifrån: skummet och de två ringarna (ringen är vid 90,19 i figuren)
  const ring = (dir, name) => { const f = adult * (name === 'Victor' ? 1.08 : 1); return { x: vw / 2 + dir * side - dir * f * .4 * 100 / 168, y: vh * .955 - f * .97 + f * 19 / 168 }; };
  const rings = [ring(-1, 'Victor'), ring(1, 'Susanne')];

  let k = 0;
  const spawn = from => {
    if (root.querySelectorAll('.bubble:not([data-popped])').length >= 9) return;
    const b = document.createElement('div');
    b.className = 'bubble';
    const size = Math.max(70, Math.min(vw, vh) * (0.14 + Math.random() * 0.1) * sizeK), hue = Math.random() * 360;
    const s = from ?? k++ % 4, src = s === 1 ? rings[0] : s === 3 ? rings[1] : { x: tx + tw * (.16 + Math.random() * .68), y: ty + th * .3 };
    const x1 = size * .55 + Math.random() * (vw - size * 1.1), up = src.y + size;
    b.style.cssText = `width:${size}px;height:${size}px;left:${src.x - size / 2}px;top:${src.y - size / 2}px;--dx:${x1 - src.x}px;--up:${-up}px;--t:${(8 + Math.random() * 5) * speed * (up / (vh * 1.15)) + 1}s;background:radial-gradient(circle at 35% 30%, hsla(${hue},90%,92%,.9), hsla(${hue},85%,72%,.75));`;
    b.dataset.hue = hue;
    b.addEventListener('animationend', () => b.remove());
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (b.dataset.popped || pops >= goal) return;
      b.dataset.popped = 1;
      const r = b.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      burst(cx, cy, { n: 12, r: r.width * 0.7, colors: [`hsl(${hue},90%,70%)`, '#fff', `hsl(${hue + 40},90%,75%)`] });
      sfx.pop();
      say(colorName(hue), null, true); // rösten säger färgen
      b.animate([{ transform: getComputedStyle(b).transform + ' scale(1)', opacity: 1 }, { transform: getComputedStyle(b).transform + ' scale(1.5)', opacity: 0 }], { duration: 160, fill: 'forwards' });
      setTimeout(() => b.remove(), 170);
      pops++;
      count.textContent = `${pops}/${goal}`;
      count.classList.remove('bump'); void count.offsetWidth; count.classList.add('bump');
      cheer(root, pops === goal);
      if (pops === goal) ctx.win({ exit: true });
    });
    root.append(b);
  };
  spawn(0); spawn(1);
  const t = setInterval(spawn, [750, 630, 530, 450, 390, 330][lv]);
  return () => clearInterval(t);
}
