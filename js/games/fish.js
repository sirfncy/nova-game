// Fiska vid bryggan: fiskar simmar i havet – tryck på en fisk så hoppar den upp i hinken. Rösten räknar.
import { sfx } from '../audio.js';
import { burst } from '../fx.js';
import { say, sayNext, colorName } from '../extras.js';
import { scene, at, box, oval, toned, cloud, sun } from '../scenes.js';
import { stand, thing, cheer } from '../crew.js';
import { pic } from '../pics.js';

const NUM = ['', 'En', 'Två', 'Tre', 'Fyra', 'Fem', 'Sex', 'Sju'];
const COLORS = ['#ff7a45', '#ffc93c', '#4d96ff', '#ff6b9a', '#6bcb77', '#9b6bff'];

function fishSVG(c) {
  return `<svg viewBox="0 0 120 70" xmlns="http://www.w3.org/2000/svg" overflow="visible">
    <path class="ft" d="M22 35 L2 14 Q0 35 2 56Z" fill="${c}" stroke="rgba(0,0,0,.12)" stroke-width="2"/>
    <ellipse cx="66" cy="35" rx="46" ry="27" fill="${c}"/>
    <path d="M20 35 A46 27 0 0 1 112 35 Q66 18 20 35Z" fill="#000" opacity=".08"/><ellipse cx="70" cy="46" rx="33" ry="13" fill="#fff" opacity=".32"/><path d="M30 30 q5 5 0 10 M40 25 q5 5 0 10 M40 38 q5 5 0 10" stroke="#fff" stroke-opacity=".4" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M66 44 Q54 46 52 58 Q66 60 74 50Z" fill="${c}" stroke="rgba(0,0,0,.14)" stroke-width="2"/>
    <path d="M58 10 Q70 -2 84 10Z" fill="${c}" stroke="rgba(0,0,0,.1)" stroke-width="2"/>
    <path d="M80 18 Q73 32 79 45" stroke="rgba(0,0,0,.14)" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="92" cy="28" r="8" fill="#fff"/><circle cx="94" cy="28" r="4.5" fill="#2a2230"/><circle cx="95.5" cy="26.5" r="1.6" fill="#fff"/>
    <path d="M98 43 Q104 49 109 42" stroke="#2a2230" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <ellipse cx="87" cy="41" rx="4.4" ry="3" fill="#ff8fa8" opacity=".6"/></svg>`;
}
const BUCKET = `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" overflow="visible">
  <path d="M14 34 Q60 -14 106 34" stroke="#8a95a5" stroke-width="5" fill="none"/><ellipse cx="60" cy="36" rx="50" ry="9" fill="#2b5fae"/><ellipse cx="60" cy="38" rx="45" ry="6.5" fill="#8fd3ff"/><g class="fg-heap"></g>
  <path d="M10 36 Q60 54 110 36 L98 112 Q97 118 90 118 H30 Q23 118 22 112Z" fill="#4d96ff"/><path d="M110 36 L98 112 Q97 118 90 118 H66 Q92 104 96 42Z" fill="#2f6fd6" opacity=".45"/>
  <path d="M10 36 Q60 54 110 36 L109 43 Q60 62 11 43Z" fill="#8fc0ff"/><path d="M27 62 Q29 94 38 107" stroke="#fff" stroke-width="5" opacity=".35" fill="none" stroke-linecap="round"/></svg>`;
// var fiskarna sticker upp i hinken: [x, y, vridning]
const HEAP = [[34, 30, -62], [66, 28, -100], [86, 32, -70], [50, 24, -95], [76, 22, -58], [28, 24, -110], [58, 18, -80]];

// Bryggan, vattenytan och hur stora de som fiskar är. sy = ytan, dy = bryggans ovansida, end = bryggans ände, h = vuxenhöjd
function place(W, H) {
  const u = H / 100, land = W > H, sy = H * (land ? .44 : .42), dy = sy - 5 * u;
  return { u, land, sy, dy, end: W * (land ? .47 : .64), h: Math.min(H * .34, W * (land ? .3 : .35)) };
}
const WEED = (x, y, h, c, k) => [-1, 0, 1].map(i => `<path d="M${x + i * h * .13} ${y} q${h * .12 * (k % 2 ? 1 : -1)} ${-h * .25} 0 ${-h * (.5 - Math.abs(i) * .12)} t${h * .04 * i} ${-h * (.5 - Math.abs(i) * .14)}" stroke="${c}" stroke-width="${h * .085}" fill="none" stroke-linecap="round"/>`).join('');
const STONE = (x, y, r, c = '#8d9db0') => oval(x, y, r, r * .62, c) + oval(x - r * .22, y - r * .2, r * .5, r * .22, '#fff', .28);

// Göteborgs skärgård: klippöar med röda stugor och en fyr. Under ytan ser man ner till sandbottnen
function archipelago(W, H) {
  const { u, land, sy, dy, end } = place(W, H), post = x => { const w = 2.6 * u; return toned(x - w / 2, dy + 2 * u, w, H * .93 - dy, ['#8f6540', '#b98a5c', '#7c5534'], w * .3, true) + box(x - w / 2, sy, w, H * .93 - sy + 2 * u, '#2f86cf', w * .3, 'opacity=".55"'); };
  const isle = (x, w, h, c, d) => `<path d="M${x - w / 2} ${sy + u} Q${x - w * .42} ${sy - h * .7} ${x - w * .22} ${sy - h * .8} Q${x - w * .06} ${sy - h * 1.15} ${x + w * .1} ${sy - h * .86} Q${x + w * .34} ${sy - h * .9} ${x + w / 2} ${sy + u}Z" fill="${c}"/><path d="M${x + w * .1} ${sy - h * .86} Q${x + w * .34} ${sy - h * .9} ${x + w / 2} ${sy + u} H${x + w * .06} Q${x + w * .2} ${sy - h * .4} ${x + w * .1} ${sy - h * .86}Z" fill="${d}"/>`;
  const hut = (x, y, k) => box(x - 5 * k, y - 6 * k, 10 * k, 6.4 * k, '#c9402f') + `<path d="M${x - 6.4 * k} ${y - 5.6 * k} L${x} ${y - 10.6 * k} L${x + 6.4 * k} ${y - 5.6 * k}Z" fill="#4a3a38"/>` + box(x - 3.4 * k, y - 4.6 * k, 2.6 * k, 2.6 * k, '#fff') + box(x + .9 * k, y - 4.4 * k, 2.4 * k, 4.6 * k, '#fff');
  const lx = W * (land ? .9 : .9), ly = sy - 5.4 * u, light = `<path d="M${lx - 2.5 * u} ${ly} L${lx - 1.8 * u} ${ly - 13 * u} H${lx + 1.8 * u} L${lx + 2.5 * u} ${ly}Z" fill="#fff"/>` + [[.12, .3], [.52, .7]].map(([a, b]) => { const w = t => (2.5 - .7 * t) * u, y = t => ly - 13 * u * t; return `<path d="M${lx - w(a)} ${y(a)} L${lx - w(b)} ${y(b)} H${lx + w(b)} L${lx + w(a)} ${y(a)}Z" fill="#e8483f"/>`; }).join('') + box(lx - 1.6 * u, ly - 16 * u, 3.2 * u, 3 * u, '#ffe99a') + box(lx - 2.4 * u, ly - 13.4 * u, 4.8 * u, .9 * u, '#3b3f48') + `<path d="M${lx - 2.2 * u} ${ly - 15.8 * u} L${lx} ${ly - 18.6 * u} L${lx + 2.2 * u} ${ly - 15.8 * u}Z" fill="#e8483f"/>`;
  const sand = H * .9, rays = [.18, .4, .63, .84].map(x => `<path d="M${W * x} ${sy} l${7 * u} 0 l${10 * u} ${H * .5} l${-20 * u} 0Z" fill="#fff" opacity=".07"/>`).join('');
  let deck = toned(0, dy, end, 3.4 * u, ['#d9a873', '#b98552'], .5 * u) + box(0, dy + 2.5 * u, end, .9 * u, '#7c5534', .4 * u);
  for (let x = 7 * u; x < end - 3 * u; x += 7 * u) deck += `<path d="M${x} ${dy} v${2.5 * u}" stroke="#7c5534" stroke-opacity=".5" stroke-width="${.35 * u}"/>`;
  return toned(0, 0, W, sy, ['#8fd3ff', '#e2f6ff']) + sun(W * (land ? .665 : .31), H * (land ? .19 : .1), 5.4 * u) + cloud(W * (land ? .8 : .86), H * (land ? .2 : .24), 17 * u) + cloud(W * .04, H * .23, 17 * u, .85) + cloud(W * (land ? .53 : .72), H * (land ? .25 : .31), 13 * u, .85)
    + isle(W * (land ? .6 : .74), 24 * u, 4 * u, '#b9b3b8', '#a19ba3') + isle(W * .9, 34 * u, 6 * u, '#cfc3b8', '#b3a69d') + (land ? hut(W * .9 - 9 * u, sy - 4.4 * u, .8 * u) : '') + light
    + toned(0, sy, W, H - sy, ['#6cc4f2', '#3b95dc', '#236fb8']) + rays
    + `<path d="M0 ${H} V${sand + 2 * u} Q${W * .14} ${sand - 3 * u} ${W * .32} ${sand + u} T${W * .66} ${sand + .5 * u} T${W} ${sand - 1.4 * u} V${H}Z" fill="#f0d59c"/><path d="M0 ${H} V${sand + 5.4 * u} Q${W * .2} ${sand + 2.4 * u} ${W * .45} ${sand + 5 * u} T${W} ${sand + 3.6 * u} V${H}Z" fill="#e2c081"/>`
    + WEED(W * .035, H * .965, 24 * u, '#2f9d6a', 0) + WEED(W * .3, H * .94, 16 * u, '#3fae74', 1) + WEED(W * (land ? .955 : .95), H * .965, 27 * u, '#2f9d6a', 1) + (land ? WEED(W * .62, H * .95, 18 * u, '#d9647c', 0) : '') + STONE(W * .1, H * .955, 5 * u) + STONE(W * .13, H * .975, 3 * u, '#a3b0c0') + STONE(W * (land ? .7 : .62), H * .965, 4 * u, '#a3b0c0')
    + at(pic('star'), W * .42, H * .93, 6 * u, 6 * u, 'opacity=".9"') + at(pic('shell'), W * .215, H * .93, 5.4 * u, 5.4 * u) + [.06, .5, .94].map(f => post(4 * u + (end - 7 * u) * f)).join('') + deck;
}

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const GOAL = [3, 3, 4, 4, 5, 6][lv], SWIM = [3, 3, 4, 4, 5, 5][lv], SPEED = [.07, .09, .1, .12, .14, .16][lv];
  root.classList.add('fish-game');
  root.innerHTML = `<div class="fg-wave"></div><div class="fg-bucket">${BUCKET}<b class="fg-n">0</b></div>`;
  scene(root, archipelago);
  const vw = innerWidth, vh = innerHeight, { u, land, sy, dy, end, h } = place(vw, vh);
  root.style.setProperty('--sy', sy + 'px');
  // Hoho står längst ut på bryggan med spöt i handen, katten Elsie väntar på fisk och hinken står emellan
  const px = end - h * (land ? .34 : .3), Hh = h * 1.05, k = Hh / 168, foot = dy + .6 * u, tip = land ? [196, 8] : [140, 16], len = (sy + 3 * u - (foot - Hh * .97)) / k - tip[1];
  const rod = `<path d="M82 52 L${tip[0]} ${tip[1]}" stroke="#7a4a24" stroke-width="3.4" stroke-linecap="round"/><path d="M82 52 L104 ${52 - (52 - tip[1]) * 22 / (tip[0] - 82)}" stroke="#3b3f48" stroke-width="5.4" stroke-linecap="round"/><circle cx="103" cy="${57 - (52 - tip[1]) * 21 / (tip[0] - 82)}" r="4.4" fill="#e8483f"/><path d="M${tip[0]} ${tip[1]} v${len}" stroke="#fff" stroke-width="1.1"/><circle cx="${tip[0]}" cy="${tip[1] + len}" r="5.4" fill="#fff"/><path d="M${tip[0] - 5.4} ${tip[1] + len} a5.4 5.4 0 0 1 10.8 0Z" fill="#e8483f"/>`;
  stand(root, 'Hoho', { x: px, foot, h, prop: rod });
  stand(root, 'Elsie', { x: land ? vw * .055 : vw * .075, foot: dy + .8 * u, h: h * 1.1 });
  // båten seglar mellan bryggan och metspöets lina (spöets mått växer 1,59 gånger i Hohos hand)
  const lineX = px + (255 + (tip[0] - 186) * 1.59 - 50) * k;
  thing(root, pic('boat'), { x: (end + lineX) / 2, foot: sy + 1.6 * u, w: land ? 13 * u : 10 * u, word: 'Båt!', snd: sfx.toot, cls: 'bob' });
  thing(root, pic('crab'), { x: vw * (land ? .83 : .8), foot: vh * .985, w: 11 * u, word: 'Krabba!', snd: () => { sfx.knock(); setTimeout(sfx.knock, 160); } });
  const heap = root.querySelector('.fg-heap');
  const bucket = root.querySelector('.fg-bucket'), nEl = root.querySelector('.fg-n'), bs = Math.min(vh * .2, vw * (land ? .16 : .2));
  bucket.style.cssText = `left:${(land ? vw * .055 : vw * .075) + h * .16 + (px - h * .42 - (land ? vw * .055 : vw * .075)) / 2 - bs / 2}px;top:${dy + .9 * u - bs * .985}px;width:${bs}px;`;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  let caught = 0, raf = 0, last = performance.now(), done = false;
  const fish = [];

  function spawn(i, onScreen) {
    const W = root.clientWidth, H = root.clientHeight;
    const free = COLORS.filter(k => !fish.some(f => !f.gone && f.c === k)), c = free[(Math.random() * free.length) | 0]; // en färg som ingen annan fisk har just nu
    const el = document.createElement('button');
    el.className = 'fg-fish';
    el.setAttribute('aria-label', colorName(c) + ' fisk');
    el.innerHTML = fishSVG(c);
    root.append(el);
    const size = H * (.13 + Math.random() * .04);
    el.style.width = size * 120 / 70 + 'px';
    const dir = Math.random() < .5 ? 1 : -1;
    const f = { el, c, dir, x: onScreen ? W * (.08 + ((i * .29 + Math.random() * .12) % .7)) : dir > 0 ? -size * 2 : W + size, y: sy + 6 * u + (H * .9 - sy - 6 * u - size - 14) * (onScreen ? (i * .37 + .1) % 1 : Math.random()), ph: Math.random() * 6, v: SPEED * (0.8 + Math.random() * .5), gone: false };
    el.addEventListener('tap', () => catchFish(f));
    fish.push(f);
  }

  function tick(now) {
    const dt = Math.min(50, now - last); last = now;
    const W = root.clientWidth;
    for (const f of fish) {
      if (f.gone) continue;
      f.x += f.dir * f.v * dt * W / 1000;
      f.ph += dt / 500;
      const w = f.el.offsetWidth;
      if (f.dir > 0 && f.x > W + w) { f.dir = -1; }
      if (f.dir < 0 && f.x < -w * 2) { f.dir = 1; }
      f.el.style.transform = `translate(${f.x}px, ${f.y + Math.sin(f.ph) * 10}px) scaleX(${f.dir})`;
    }
    raf = requestAnimationFrame(tick);
  }

  function catchFish(f) {
    if (f.gone || done) return;
    if (caught >= GOAL) { sfx.splash(); return; } // de sista är redan på väg till hinken
    f.gone = true;
    const r = f.el.getBoundingClientRect(), b = bucket.getBoundingClientRect(), rr = root.getBoundingClientRect();
    sfx.splash();
    burst(r.left + r.width / 2, r.top + r.height / 2, { n: 12, r: r.width * .7, colors: ['#fff', '#bfe6ff', '#8fd3ff'] });
    const x0 = r.left - rr.left, y0 = r.top - rr.top, x1 = b.left - rr.left + b.width / 2 - r.width / 2, y1 = b.top - rr.top + b.height * .1 - r.height / 2;
    const top = Math.max(rr.height * .02, y1 - rr.height * .13);
    f.el.animate([
      { transform: `translate(${x0}px, ${y0}px) rotate(0deg) scale(1)` },
      { transform: `translate(${(x0 + x1) / 2}px, ${top}px) rotate(${f.dir * -200}deg) scale(1.1)`, offset: .5 },
      { transform: `translate(${x1}px, ${y1}px) rotate(${f.dir * -380}deg) scale(.6)` }
    ], { duration: 900, easing: 'ease-in-out', fill: 'forwards' });
    caught++;
    const n = caught;
    later(() => {
      f.el.remove();
      sfx.pling(n + 1);
      nEl.textContent = n;
      const [hx, hy, ha] = HEAP[n - 1];
      heap.insertAdjacentHTML('beforeend', `<g transform="translate(${hx} ${hy}) rotate(${ha})">${fishSVG(f.c).replace('<svg ', '<svg x="-24" y="-14" width="48" height="28" ')}</g>`);
      cheer(root, n >= GOAL);
      bucket.classList.remove('bump'); void bucket.offsetWidth; bucket.classList.add('bump');
      say(NUM[n] + '!', null, true);
      if (n >= GOAL) {
        done = true;
        later(() => sayNext(NUM[n] + ' fiskar!'), 450);
        later(() => ctx.win({ exit: true }), 1000);
      } else later(() => spawn(SWIM), 400);
    }, 900);
  }

  for (let i = 0; i < SWIM; i++) spawn(i, true);
  raf = requestAnimationFrame(tick);
  later(() => sayNext(lv === 0 ? 'Fiska! Tryck på fiskarna.' : 'Fånga ' + NUM[GOAL].toLowerCase() + ' fiskar!'), 500);
  return () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); };
}
