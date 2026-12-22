// Lasta Morfars lastbil: dra sakerna till lastbilen. När den är full tutar Morfar och kör iväg.
import { makeDrag } from '../drag.js';
import { truckSVG } from '../art2.js';
import { sfx } from '../audio.js';
import { burst } from '../fx.js';
import { say, sayNext } from '../extras.js';
import { scene, box, oval, toned, hill, tree, bush, cloud, sun, house, meadow } from '../scenes.js';
import { stand, who, hello, cheer } from '../crew.js';
import { pic } from '../pics.js';

const CARGO = { box: 'Låda', apple: 'Äpple', carrot: 'Morot', teddy: 'Nalle', ball: 'Boll', banana: 'Banan', gift: 'Paket', log: 'Ved', strawberry: 'Jordgubbe', fish: 'Fisk', juice: 'Saft', potato: 'Potatis' };

// Mormor och morfars hus vid vägen, och en brygga där sakerna väntar. bw = bryggans bredd
const yard = bw => (W, H) => {
  const u = H / 100, land = W > H, hz = H * .5, far = hill(W, H, hz - 9 * u, 3.2 * u, 1.4, .5, ['#b9e3a8', '#93cf8d']), near = hill(W, H, hz - 3.4 * u, 1.6 * u, 1.9, 2.2, ['#9ed891', '#7cc474']);
  const hx = W * (land ? .17 : .24), hh = Math.min(30 * u, W * .3), T = (x, k, v) => tree(x, near.at(x) + 1.5 * u, k * u, v);
  const y0 = H * .785, y1 = H * .94, a = (W - bw) / 2, slant = bw * .035;
  let deck = '';
  const cols = Math.max(6, Math.round(bw / (11 * u)));
  for (let i = 1; i < cols; i++) { const f = i / cols; deck += `<path d="M${a + slant + (bw - 2 * slant) * f} ${y0} L${a + bw * f} ${y1}" stroke="#8a5a30" stroke-opacity=".35" stroke-width="${.4 * u}"/>`; }
  return toned(0, 0, W, hz, ['#9fd8ff', '#e4f5ff']) + sun(W * (land ? .215 : .36), H * (land ? .115 : .15), 5.6 * u) + cloud(W * (land ? .47 : .5), H * (land ? .13 : .19), 22 * u) + cloud(W * .88, H * .24, 19 * u)
    + far.svg + T(W * .36, 17, 3) + T(W * .97, 24, 0) + near.svg + house('mormor', hx, near.at(hx) + 2.4 * u, hh) + T(hx + hh * .92, 21, 1) + bush(hx - hh * .74, near.at(hx) + 3 * u, 12 * u) + T(W * .72, 19, 0) + T(W * .78, 14, 1) + bush(W * .86, near.at(W * .86) + 3 * u, 13 * u)
    + toned(0, H * .5, W, H * .5, ['#8fd587', '#66b863']) + meadow(W * .02, W * .98, H * .665, H * .99, land ? 34 : 60, u)
    + `<path d="M${a + slant} ${y0} H${a + bw - slant} L${a + bw} ${y1} H${a}Z" fill="#dba671"/><path d="M${a + slant} ${y0} H${a + bw - slant} L${a + bw - slant * .6} ${y0 + (y1 - y0) * .4} H${a + slant * .6}Z" fill="#fff" opacity=".14"/>${deck}` + box(a, y1, bw, 3 * u, '#a8723f', .6 * u) + box(a, y1, bw, .8 * u, '#f0c491') + oval(W / 2, y1 + 3.6 * u, bw * .5, .9 * u, '#1d4a24', .2);
};

export default function start(root, ctx) {
  const vw = innerWidth, vh = innerHeight;
  const n = [3, 3, 4, 4, 5, 6][Math.min(ctx.level || 0, 5)];
  const s = Math.min(Math.max(vh * 0.15, 64), vw / (n + 1.5)); // sakernas storlek, minst 64px för små fingrar
  const gap = Math.min(s * 1.35, (vw * .95 - s) / (n - 1)); // så att även de yttersta ryms på skärmen
  scene(root, yard(Math.min(vw * .99, (n - 1) * gap + s * 1.5)));
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  // Väg
  const road = document.createElement('div');
  road.style.cssText = `position:absolute;left:0;right:0;top:${vh * 0.5}px;height:${vh * 0.12}px;background:#5d6270;box-shadow:0 ${-vh * .008}px 0 #cfd3da,0 ${vh * .008}px 0 #cfd3da;
    background-image:linear-gradient(90deg,#fff 0 40%,transparent 40%);background-size:${vh * 0.12}px 4px;background-repeat:repeat-x;background-position:0 50%;`;
  root.append(road);

  // Lastbil (viewBox 260×150, flaket x 6–150)
  const tw = Math.min(vw * 0.62, vh * 0.75), th = tw * 150 / 260;
  const tx = (vw - tw) / 2, ty = vh * 0.56 - th;
  const truck = document.createElement('div');
  truck.style.cssText = `position:absolute;left:${tx}px;top:${ty}px;width:${tw}px;height:${th}px;transform:translateX(${-vw}px);transition:transform 1.4s cubic-bezier(.2,.8,.3,1);`;
  truck.innerHTML = truckSVG(who('Morfar')) + '<div class="trk-dots"></div>';
  truck.addEventListener('tap', () => { sfx.honk(); say('Morfar', null, true); });
  root.append(truck);
  // Mormor står vid vägen och hejar, och vinkar när lastbilen kör
  stand(root, 'Mormor', { x: vw - Math.min(vw * .1, vh * .17), foot: vh * .7, h: Math.min(vh * .37, vw * .34) });
  const dots = truck.querySelector('.trk-dots');
  dots.style.cssText = `position:absolute;left:${tw * 0.04}px;width:${tw * 0.53}px;top:${th * 0.24}px;display:flex;justify-content:center;flex-wrap:wrap;gap:${tw * 0.01}px;font-size:${th * 0.17}px;pointer-events:none;`;
  sfx.vroom();
  later(() => { truck.style.transform = 'none'; }, 50);
  later(() => sfx.honk(), 1300);
  const box = { x: tx + tw * 0.02, y: ty, w: tw * 0.58, h: th * 0.8 };

  // Saker att lasta
  const pick = Object.keys(CARGO).sort(() => Math.random() - 0.5).slice(0, n);
  let loaded = 0;
  pick.forEach((k, i) => {
    const x0 = vw / 2 + (i - (n - 1) / 2) * gap - s / 2;
    const y0 = vh * (.87 + (i % 2) * .06) - s; // står på bryggan
    const d = document.createElement('div');
    d.style.cssText = `left:${x0}px;top:${y0}px;width:${s}px;height:${s}px;`;
    d.className = 'shape thing';
    d.innerHTML = pic(k);
    root.append(d);
    makeDrag(d, {
      start() { say(CARGO[k], null, true); },
      end(el, x, y) {
        const cx = x + s / 2, cy = y + s / 2;
        if (cx > box.x && cx < box.x + box.w && cy > box.y - s * 0.5 && cy < box.y + box.h) {
          el.dataset.locked = '1';
          el.classList.add('snap');
          el.style.transform = 'scale(.2)'; el.style.opacity = '0';
          el.style.left = box.x + box.w / 2 - s / 2 + 'px'; el.style.top = box.y + box.h * 0.3 + 'px';
          dots.insertAdjacentHTML('beforeend', `<span>${pic(k)}</span>`);
          cheer(root);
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
    sayNext('Nu kör morfar!');
    cheer(root, true);
    later(() => root.querySelector('.crew').classList.add('wave'), 1750);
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
