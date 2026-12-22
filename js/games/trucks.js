// Lasta Morfars lastbil: dra sakerna till lastbilen. När den är full tutar Morfar och kör iväg.
import { makeDrag } from '../drag.js';
import { truckSVG } from '../art2.js';
import { HOUSES } from '../data.js';
import { sfx } from '../audio.js';
import { burst } from '../fx.js';
import { say } from '../extras.js';

const CARGO = { '📦': 'Låda', '🍎': 'Äpple', '🥕': 'Morot', '🧸': 'Nalle', '⚽': 'Boll', '🍌': 'Banan', '🎁': 'Paket', '🪵': 'Ved', '🍓': 'Jordgubbe', '🐟': 'Fisk', '🧃': 'Saft', '🥔': 'Potatis' };
const morfar = HOUSES.flatMap(h => h.family).find(p => p.name === 'Morfar');

export default function start(root, ctx) {
  root.style.background = 'linear-gradient(#a9dcff, #e6f6ff 55%, #8fd18a 55%, #6bbf6a)';
  const vw = innerWidth, vh = innerHeight;
  const n = [3, 3, 4, 4, 5, 6][Math.min(ctx.level || 0, 5)];
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  // Väg
  const road = document.createElement('div');
  road.style.cssText = `position:absolute;left:0;right:0;top:${vh * 0.5}px;height:${vh * 0.12}px;background:#5d6270;
    background-image:linear-gradient(90deg,#fff 0 40%,transparent 40%);background-size:${vh * 0.12}px 4px;background-repeat:repeat-x;background-position:0 50%;`;
  root.append(road);

  // Lastbil (viewBox 260×150, flaket x 6–150)
  const tw = Math.min(vw * 0.62, vh * 0.75), th = tw * 150 / 260;
  const tx = (vw - tw) / 2, ty = vh * 0.56 - th;
  const truck = document.createElement('div');
  truck.style.cssText = `position:absolute;left:${tx}px;top:${ty}px;width:${tw}px;height:${th}px;transform:translateX(${-vw}px);transition:transform 1.4s cubic-bezier(.2,.8,.3,1);`;
  truck.innerHTML = truckSVG(morfar) + '<div class="trk-dots"></div>';
  root.append(truck);
  const dots = truck.querySelector('.trk-dots');
  dots.style.cssText = `position:absolute;left:${tw * 0.04}px;width:${tw * 0.53}px;top:${th * 0.24}px;display:flex;justify-content:center;flex-wrap:wrap;gap:${tw * 0.01}px;font-size:${th * 0.17}px;pointer-events:none;`;
  sfx.vroom();
  later(() => { truck.style.transform = 'none'; }, 50);
  later(() => sfx.honk(), 1300);
  const box = { x: tx + tw * 0.02, y: ty, w: tw * 0.58, h: th * 0.8 };

  // Saker att lasta
  const s = Math.min(Math.max(vh * 0.15, 64), vw / (n + 1.5)); // minst 64px för små fingrar
  const pick = Object.keys(CARGO).sort(() => Math.random() - 0.5).slice(0, n);
  let loaded = 0;
  pick.forEach((emo, i) => {
    const x0 = vw / 2 + (i - (n - 1) / 2) * s * 1.35 - s / 2;
    const y0 = vh * 0.72 + (i % 2) * vh * 0.06;
    const d = document.createElement('div');
    d.className = 'shape';
    d.style.cssText = `left:${x0}px;top:${y0}px;width:${s}px;height:${s}px;font-size:${s * 0.8}px;line-height:${s}px;text-align:center;`;
    d.textContent = emo;
    root.append(d);
    makeDrag(d, {
      start() { say(CARGO[emo], null, true); },
      end(el, x, y) {
        const cx = x + s / 2, cy = y + s / 2;
        if (cx > box.x && cx < box.x + box.w && cy > box.y - s * 0.5 && cy < box.y + box.h) {
          el.dataset.locked = '1';
          el.classList.add('snap');
          el.style.transform = 'scale(.2)'; el.style.opacity = '0';
          el.style.left = box.x + box.w / 2 - s / 2 + 'px'; el.style.top = box.y + box.h * 0.3 + 'px';
          dots.insertAdjacentHTML('beforeend', `<span>${emo}</span>`);
          sfx.pling(loaded);
          burst(cx, cy, { n: 8, r: s * 0.7 });
          if (++loaded === n) drive();
        } else {
          sfx.bonk();
          el.classList.add('snap');
          el.style.left = x0 + 'px'; el.style.top = y0 + 'px';
        }
      }
    });
  });

  function drive() {
    say('Nu kör morfar!', null, true);
    later(() => sfx.honk(), 300);
    later(() => {
      sfx.vroom();
      truck.style.transition = 'transform 1.6s cubic-bezier(.5,0,.8,.4)';
      truck.style.transform = `translateX(${vw}px)`;
    }, 900);
    later(() => ctx.win({ exit: true }), 1800);
  }

  return () => timers.forEach(clearTimeout);
}
