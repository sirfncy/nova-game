// Fiska vid bryggan: fiskar simmar i havet – tryck på en fisk så hoppar den upp i hinken. Rösten räknar.
import { sfx } from '../audio.js';
import { burst } from '../fx.js';
import { say, colorName } from '../extras.js';

const NUM = ['', 'En', 'Två', 'Tre', 'Fyra', 'Fem', 'Sex', 'Sju'];
const COLORS = ['#ff7a45', '#ffc93c', '#4d96ff', '#ff6b9a', '#6bcb77', '#9b6bff'];

function fishSVG(c) {
  return `<svg viewBox="0 0 120 70" xmlns="http://www.w3.org/2000/svg" overflow="visible">
    <path class="ft" d="M22 35 L2 14 Q0 35 2 56Z" fill="${c}" stroke="rgba(0,0,0,.12)" stroke-width="2"/>
    <ellipse cx="66" cy="35" rx="46" ry="27" fill="${c}"/>
    <ellipse cx="70" cy="44" rx="34" ry="14" fill="#fff" opacity=".28"/>
    <path d="M58 10 Q70 -2 84 10Z" fill="${c}" stroke="rgba(0,0,0,.1)" stroke-width="2"/>
    <path d="M52 22 Q46 35 52 48" stroke="rgba(0,0,0,.14)" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="92" cy="28" r="8" fill="#fff"/><circle cx="94" cy="28" r="4.5" fill="#2a2230"/><circle cx="95.5" cy="26.5" r="1.6" fill="#fff"/>
    <path d="M104 42 Q109 44 104 47" stroke="#2a2230" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="38" r="3" fill="#ff9aa8" opacity=".6"/></svg>`;
}
const BUCKET = `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" overflow="visible">
  <path d="M14 34 Q60 -14 106 34" stroke="#8a95a5" stroke-width="5" fill="none"/>
  <path d="M10 36 H110 L98 112 Q97 118 90 118 H30 Q23 118 22 112Z" fill="#4d96ff"/>
  <path d="M10 36 H110 L108 50 H12Z" fill="#3a7fe0"/><ellipse cx="60" cy="36" rx="50" ry="9" fill="#2b5fae"/>
  <path d="M28 60 Q30 96 40 108" stroke="#fff" stroke-width="5" opacity=".3" fill="none" stroke-linecap="round"/></svg>`;

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const GOAL = [3, 3, 4, 4, 5, 6][lv], SWIM = [3, 3, 4, 4, 5, 5][lv], SPEED = [.07, .09, .1, .12, .14, .16][lv];
  root.classList.add('fish-game');
  root.innerHTML = `<div class="fg-sky"><div class="fg-sun"></div></div><div class="fg-sea"><i class="w1"></i><i class="w2"></i></div>
    <div class="fg-pier"></div><div class="fg-bucket">${BUCKET}<b class="fg-n">0</b></div>`;
  const bucket = root.querySelector('.fg-bucket'), nEl = root.querySelector('.fg-n');
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  let caught = 0, raf = 0, last = performance.now(), done = false;
  const fish = [];

  function spawn(i, onScreen) {
    const W = root.clientWidth, H = root.clientHeight;
    const c = COLORS[(Math.random() * COLORS.length) | 0];
    const el = document.createElement('button');
    el.className = 'fg-fish';
    el.setAttribute('aria-label', colorName(c) + ' fisk');
    el.innerHTML = fishSVG(c);
    root.append(el);
    const size = H * (.13 + Math.random() * .04);
    el.style.width = size * 120 / 70 + 'px';
    const dir = Math.random() < .5 ? 1 : -1;
    const f = { el, c, dir, x: onScreen ? W * (.08 + ((i * .29 + Math.random() * .12) % .7)) : dir > 0 ? -size * 2 : W + size, y: H * (.36 + (onScreen ? (i * .37) % 1 : Math.random()) * .22), ph: Math.random() * 6, v: SPEED * (0.8 + Math.random() * .5), gone: false };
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
    f.gone = true;
    const r = f.el.getBoundingClientRect(), b = bucket.getBoundingClientRect(), rr = root.getBoundingClientRect();
    sfx.splash();
    burst(r.left + r.width / 2, r.top + r.height / 2, { n: 12, r: r.width * .7, colors: ['#fff', '#bfe6ff', '#8fd3ff'] });
    const x0 = r.left - rr.left, y0 = r.top - rr.top, x1 = b.left - rr.left + b.width / 2 - r.width / 2, y1 = b.top - rr.top + b.height * .1 - r.height / 2;
    const top = Math.min(y0, y1) - rr.height * .3;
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
      bucket.classList.remove('bump'); void bucket.offsetWidth; bucket.classList.add('bump');
      say(NUM[n] + '!', null, true);
      if (n >= GOAL) {
        done = true;
        later(() => say(NUM[n] + ' fiskar!', null, true), 900);
        later(() => ctx.win({ exit: true }), 1500);
      } else later(() => spawn(SWIM), 400);
    }, 900);
  }

  for (let i = 0; i < SWIM; i++) spawn(i, true);
  raf = requestAnimationFrame(tick);
  later(() => say(lv === 0 ? 'Fiska! Tryck på fiskarna.' : 'Fånga ' + NUM[GOAL].toLowerCase() + ' fiskar!', null, true), 500);
  return () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); };
}
