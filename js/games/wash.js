// Tvätta bilen: bilen är full av lera. Gnugga (eller tryck) på fläckarna med fingret så skummar det och de försvinner.
// När bilen är ren sköljs den, glittrar och kör iväg åt höger – nästa bil rullar in från vänster. Rösten säger bilens färg.
import { sfx } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say, sayNext, colorName } from '../extras.js';
import * as art from '../art.js';
import { scene, box, oval, toned, cloud, sun, ceiling, top } from '../scenes.js';
import { seat, ride, cheer } from '../crew.js';
import { pic } from '../pics.js';

// [bil, färg, den som kör, den som åker med]
const CARS = [['suv', '#4d96ff', 'Dennis', 'Edie'], ['tesla', '#d8232a', 'Farmor', 'Farfar'], ['suv', '#ffc93c', 'Pappa', 'Kåda'], ['tesla', '#6bcb77', 'Josefin', 'Yuumi'], ['suv', '#ff6b9a', 'Susanne', 'Evelin'], ['tesla', '#fbfbf8', 'Hannah', 'Max']];
// Borste som snurrar: fluffig kant, och ränder som rullar (.wg-spin i css)
const BRUSH = (a, b, c) => { let e = 'M12 0'; for (let y = 0; y < 400; y += 20) e += ` Q0 ${y + 10} 12 ${y + 20}`; e += ' H88'; for (let y = 400; y > 0; y -= 20) e += ` Q100 ${y - 10} 88 ${y - 20}`;
  return `<svg viewBox="0 0 100 400" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><clipPath id="wgb${a.slice(1)}"><path d="${e}Z"/></clipPath><g clip-path="url(#wgb${a.slice(1)})"><g class="wg-spin">${Array.from({ length: 13 }, (_, i) => `<path d="M-10 ${i * 60 - 60} L110 ${i * 60 - 120} V${i * 60 - 60} L-10 ${i * 60}Z" fill="${[a, b, c][i % 3]}"/>`).join('')}</g>
    <rect width="26" height="400" fill="#fff" opacity=".28"/><rect x="70" width="30" height="400" fill="#123" opacity=".16"/></g></svg>`; };

// Tvätthallen: kakel, fönster, hylla med flaskor, vattenrör i taket och ett blött golv med brunn
function hall(W, H) {
  const u = H / 100, land = W > H, floor = H * .72, t = 9 * u, wx = W * (land ? .19 : .2), ww = land ? 30 * u : W * .27, lift = top ? top - 1.2 * u : 0, wy = H * (land ? .125 : .22) + lift, wh = 19 * u; // lift: på iPad hänger röret under taklisten
  const lines = Array.from({ length: Math.ceil(W / t) + 1 }, (_, i) => `M${i * t} 0 V${floor}`).join('') + Array.from({ length: Math.ceil(floor / t) }, (_, i) => `M0 ${floor - i * t} H${W}`).join('');
  const bottle = (x, y, h, c, d) => box(x - h * .19, y - h * .7, h * .38, h * .7, c, h * .08) + box(x - h * .08, y - h * .84, h * .16, h * .16, d) + box(x - h * .12, y - h, h * .3, h * .17, d, h * .05) + box(x - h * .19, y - h * .5, h * .38, h * .26, '#fff', 0, 'opacity=".85"');
  const sx = W * (land ? .58 : .53), sy = H * (land ? .315 : .4), sw = land ? 34 * u : W * .3;
  const pipe = 3.4 * u + lift, n0 = Math.max(H * .145, 88) + 2 * u, n1 = W - Math.max(H * .355, 165) - 3 * u, nn = Math.max(2, Math.round((n1 - n0) / (W * .15))); // munstycken mellan hemknappen och stjärnorna
  const noz = Array.from({ length: nn + 1 }, (_, i) => n0 + (n1 - n0) * i / nn).map(x => box(x - 1.3 * u, pipe + 1.6 * u, 2.6 * u, 2.6 * u, '#7e8b9c', .6 * u) + `<path d="M${x - .8 * u} ${pipe + 5 * u} l${-.8 * u} ${2.6 * u} M${x} ${pipe + 5 * u} v${2.8 * u} M${x + .8 * u} ${pipe + 5 * u} l${.8 * u} ${2.6 * u}" stroke="#7cc8f4" stroke-width="${.5 * u}" stroke-linecap="round"/>`).join('');
  const grate = Array.from({ length: 9 }, (_, i) => box(W / 2 - 13 * u + i * 3 * u, H * .945, 1.7 * u, 2.4 * u, '#5b6878', .5 * u)).join('');
  return toned(0, 0, W, floor, ['#e4f6fd', '#c2e4f3']) + `<path d="${lines}" stroke="#fff" stroke-width="${.4 * u}" opacity=".85"/>` + ceiling(W, u, '#e4f5fc') + box(0, floor - 3 * t, W, t * .5, '#4d96ff') + box(0, floor - 2.5 * t, W, t * .22, '#ffd23f')
    + box(wx - 1.4 * u, wy - 1.4 * u, ww + 2.8 * u, wh + 2.8 * u, '#fff', 1.6 * u) + toned(wx, wy, ww, wh, ['#9fdcff', '#dff4ff']) + `<path d="M${wx} ${wy + wh} V${wy + wh * .72} Q${wx + ww * .3} ${wy + wh * .42} ${wx + ww * .62} ${wy + wh * .74} T${wx + ww} ${wy + wh * .66} V${wy + wh}Z" fill="#8fd18a"/>` + sun(wx + ww * .72, wy + wh * .3, 2.4 * u) + cloud(wx + ww * .28, wy + wh * .32, 9 * u) + box(wx + ww / 2 - .5 * u, wy, u, wh, '#fff') + box(wx - 2.2 * u, wy + wh + .8 * u, ww + 4.4 * u, 1.8 * u, '#e6eef4', .8 * u)
    + bottle(sx + sw * .13, sy, 11 * u, '#ff8fab', '#d9577a') + bottle(sx + sw * .3, sy, 13 * u, '#6bcb77', '#3f9a50') + bottle(sx + sw * .46, sy, 9.6 * u, '#ffc93c', '#d99a17') + `<path d="M${sx + sw * .6} ${sy - 7 * u} h${sw * .27} l${-sw * .04} ${7 * u} h${-sw * .19}Z" fill="#4d96ff"/>` + [[.62, 0, 2.2], [.68, -1.2, 2.8], [.75, -.4, 2.5], [.82, -1, 2.4]].map(([a, b, r]) => oval(sx + sw * a, sy - 7 * u + b * u, r * u, r * u, '#fff')).join('') + box(sx, sy, sw, 1.7 * u, '#c9a27c', .6 * u) + box(sx + sw * .1, sy + 1.6 * u, 1.4 * u, 2.6 * u, '#a5794f') + box(sx + sw * .86, sy + 1.6 * u, 1.4 * u, 2.6 * u, '#a5794f')
    + box(0, pipe - 1.3 * u, W, 2.8 * u, '#9aa7b8') + box(0, pipe - 1 * u, W, .8 * u, '#fff', 0, 'opacity=".5"') + noz
    + toned(0, floor, W, H - floor, ['#b9c9d6', '#93a8b9']) + box(0, floor - 1 * u, W, 1.8 * u, '#fff') + [.08, .3, .7, .93].map(x => `<path d="M${W * (.5 + (x - .5) * .7)} ${floor + 1 * u} L${W * (.5 + (x - .5) * 1.5)} ${H}" stroke="#fff" stroke-opacity=".28" stroke-width="${.4 * u}"/>`).join('') + `<path d="M0 ${H * .81} H${W}" stroke="#fff" stroke-opacity=".28" stroke-width="${.4 * u}"/>`
    + oval(W * .5, H * .9, W * .4, 6 * u, '#dff4ff', .45) + oval(W * .16, H * .95, 13 * u, 2.4 * u, '#dff4ff', .5) + oval(W * .87, H * .935, 11 * u, 2 * u, '#dff4ff', .5) + box(W / 2 - 14.4 * u, H * .938, 28.6 * u, 3.8 * u, '#7e8b9c', 1.2 * u) + grate
    + [[.05, .9, 2.6], [.075, .915, 1.8], [.03, .925, 1.7], [.94, .885, 2.2], [.965, .9, 2.8], [.36, .975, 1.5], [.385, .982, 1.1]].map(([x, y, r]) => oval(W * x, H * y, r * u, r * u, '#fff', .95) + oval(W * x + r * .25 * u, H * y + r * .25 * u, r * .6 * u, r * .6 * u, '#d9effb')).join('');
}
const mudSVG = () => `<svg viewBox="0 0 100 80" xmlns="http://www.w3.org/2000/svg"><path d="M20 30 Q10 10 32 12 Q44 0 60 10 Q82 4 84 24 Q98 34 86 50 Q90 72 66 66 Q52 80 38 68 Q14 74 14 54 Q2 44 20 30Z" fill="#7a5a3c"/>
  <circle cx="40" cy="34" r="9" fill="#8f6b48"/><circle cx="64" cy="46" r="6" fill="#6a4c31"/><circle cx="92" cy="12" r="5" fill="#7a5a3c"/><circle cx="6" cy="70" r="4" fill="#7a5a3c"/></svg>`;

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const SPOTS = [3, 4, 5, 6, 7, 8][lv];
  const [kind, color, driver, mate] = CARS[lv % CARS.length], suv = kind === 'suv';
  root.classList.add('wash-game');
  const folk = suv ? seat(mate, 73, 14.6, 23) + seat(driver, 124, 14.6, 23) : seat(mate, 88, 16, 20) + seat(driver, 121, 16, 20);
  root.innerHTML = `<div class="wg-brush l">${BRUSH('#4d96ff', '#ff6b9a', '#ffd23f')}</div><div class="wg-brush r">${BRUSH('#6bcb77', '#ffb03a', '#9b8cff')}</div>
    <div class="wg-car">${art.carSVG(kind, color, folk)}<div class="wg-mud"></div></div><div class="wg-sponge">${pic('sponge')}</div>`;
  scene(root, hall);
  ride(root);
  const car = root.querySelector('.wg-car'), mudBox = root.querySelector('.wg-mud'), sponge = root.querySelector('.wg-sponge');
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  let left = SPOTS, done = false, lastSnd = 0, ready = false;
  // bilen rullar in från vänster; man kan tvätta när den stannat
  car.animate([{ transform: 'translateX(-110vw)' }, { transform: 'translateX(2vw)', offset: .85 }, { transform: 'none' }], { duration: 1100, easing: 'cubic-bezier(.2,.7,.3,1)' });
  sfx.vroom();
  later(() => { ready = true; }, 900);

  // lerfläckar i en rad längs karossen, under fönstren så att man ser de som åker (de fem första är väl utspridda)
  const spots = [];
  const PLACES = [[44, 62], [19, 55], [80, 55], [57, 61], [92, 63], [8, 63], [32, 57], [69, 57]];
  const places = PLACES.slice(0, Math.max(SPOTS, 5)).sort(() => Math.random() - .5);
  for (let i = 0; i < SPOTS; i++) {
    const m = document.createElement('div');
    m.className = 'wg-spot';
    const [x, y] = places[i];
    m.style.left = x + '%'; m.style.top = y + '%';
    if (SPOTS > 5) m.style.width = '12.5%';
    m.style.rotate = (i * 47) % 360 + 'deg';
    m.innerHTML = mudSVG();
    m._dirt = 1;
    mudBox.append(m);
    spots.push(m);
  }

  function scrub(x, y, power) {
    if (done || !ready) return;
    sponge.style.translate = `${x - sponge.offsetWidth / 2}px ${y - sponge.offsetHeight / 2}px`;
    sponge.classList.add('on');
    for (const m of spots) {
      if (m._dirt <= 0) continue;
      const r = m.getBoundingClientRect(), pad = r.width * .25;
      if (x < r.left - pad || x > r.right + pad || y < r.top - pad || y > r.bottom + pad) continue;
      m._dirt -= power;
      if (m._dirt < .15) m._dirt = 0; // knappt synlig = ren, annars fastnar man på en fläck man inte ser
      m.style.opacity = Math.max(0, m._dirt);
      m.style.scale = .6 + .4 * Math.max(0, m._dirt);
      const now = performance.now();
      if (now - lastSnd > 140) { lastSnd = now; sfx.pop(2 + ((Math.random() * 4) | 0)); burst(x, y, { n: 5, r: r.width * .5, colors: ['#fff', '#dff3ff', '#bfe6ff'] }); }
      if (m._dirt <= 0) {
        m.remove();
        left--;
        sfx.pling(SPOTS - left + 1);
        if (left === 0) finish();
      }
    }
  }
  function finish() {
    done = true;
    sponge.classList.remove('on');
    later(() => {
      root.classList.add('rinse');
      sfx.splash();
      const r = car.getBoundingClientRect();
      for (let i = 0; i < 5; i++) later(() => burst(r.left + r.width * (.15 + i * .18), r.top + r.height * .3, { n: 10, r: r.width * .15, colors: ['#bfe6ff', '#fff', '#8fd3ff'] }), i * 120);
    }, 300);
    later(() => {
      car.classList.add('shine');
      const r = car.getBoundingClientRect();
      hearts(r.left + r.width / 2, r.top);
      sayNext(colorName(color) + ' bil, ren och fin!');
      cheer(root, true);
    }, 900);
    // den rena bilen kör iväg åt höger
    later(() => {
      sfx.vroom();
      car.animate([{ transform: 'none' }, { transform: 'translateX(-2vw)', offset: .15 }, { transform: 'translateX(115vw)' }], { duration: 1000, easing: 'cubic-bezier(.5,0,.8,.5)', fill: 'forwards' });
    }, 1700);
    later(() => ctx.win({ exit: true }), 2300);
  }

  // gnugga: följ fingret medan det är nere; ett tryck tvättar också en bit
  const down = new Set();
  const onDown = e => { down.add(e.pointerId); scrub(e.clientX, e.clientY, .45); };
  const onMove = e => { if (down.has(e.pointerId)) scrub(e.clientX, e.clientY, .09); };
  const onUp = e => { down.delete(e.pointerId); if (!down.size) sponge.classList.remove('on'); };
  root.addEventListener('pointerdown', onDown);
  addEventListener('pointermove', onMove);
  addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);

  later(() => sayNext('Bilen är smutsig! Tvätta den!'), 1000);
  return () => {
    timers.forEach(clearTimeout);
    removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp);
  };
}
