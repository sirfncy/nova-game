// Tvätta bilen: bilen är full av lera. Gnugga (eller tryck) på fläckarna med fingret så skummar det och de försvinner.
// När bilen är ren sköljs den, glittrar och kör iväg åt höger – nästa bil rullar in från vänster. Rösten säger bilens färg.
import { sfx } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say, colorName } from '../extras.js';
import * as art from '../art.js';

const CARS = [['suv', '#4d96ff'], ['tesla', '#d8232a'], ['suv', '#ffc93c'], ['tesla', '#6bcb77'], ['suv', '#ff6b9a'], ['tesla', '#fbfbf8']];
const mudSVG = () => `<svg viewBox="0 0 100 80" xmlns="http://www.w3.org/2000/svg"><path d="M20 30 Q10 10 32 12 Q44 0 60 10 Q82 4 84 24 Q98 34 86 50 Q90 72 66 66 Q52 80 38 68 Q14 74 14 54 Q2 44 20 30Z" fill="#7a5a3c"/>
  <circle cx="40" cy="34" r="9" fill="#8f6b48"/><circle cx="64" cy="46" r="6" fill="#6a4c31"/><circle cx="92" cy="12" r="5" fill="#7a5a3c"/><circle cx="6" cy="70" r="4" fill="#7a5a3c"/></svg>`;

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const SPOTS = [3, 4, 5, 6, 7, 8][lv];
  const [kind, color] = CARS[lv % CARS.length];
  root.classList.add('wash-game');
  root.innerHTML = `<div class="wg-wall"><i></i><i></i><i></i></div><div class="wg-floor"></div>
    <div class="wg-car">${art.carSVG(kind, color)}<div class="wg-mud"></div></div><div class="wg-sponge">🧽</div>`;
  const car = root.querySelector('.wg-car'), mudBox = root.querySelector('.wg-mud'), sponge = root.querySelector('.wg-sponge');
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  let left = SPOTS, done = false, lastSnd = 0, ready = false;
  // bilen rullar in från vänster; man kan tvätta när den stannat
  car.animate([{ transform: 'translateX(-110vw)' }, { transform: 'translateX(2vw)', offset: .85 }, { transform: 'none' }], { duration: 1100, easing: 'cubic-bezier(.2,.7,.3,1)' });
  sfx.vroom();
  later(() => { ready = true; }, 900);

  // lerfläckar på karossen (inte på fönster och hjul – ungefär mitt på bilen)
  const spots = [];
  const PLACES = [[40, 44], [62, 42], [20, 48], [84, 50], [50, 58], [28, 34], [72, 30], [90, 44], [14, 40]];
  const places = PLACES.slice(0, Math.max(SPOTS, 5)).sort(() => Math.random() - .5);
  for (let i = 0; i < SPOTS; i++) {
    const m = document.createElement('div');
    m.className = 'wg-spot';
    const [x, y] = places[i];
    m.style.left = x + '%'; m.style.top = y + '%';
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
      say(colorName(color) + ' bil, ren och fin!', null, true);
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

  later(() => say('Bilen är smutsig! Tvätta den!', null, true), 1000);
  return () => {
    timers.forEach(clearTimeout);
    removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp);
  };
}
