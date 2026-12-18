// Skuggspel: djuren står nere, deras skuggor uppe. Dra varje djur till sin skugga.
import { makeDrag } from '../drag.js';
import { sfx } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say } from '../extras.js';

const THINGS = [['🐘', 'Elefant'], ['🦒', 'Giraff'], ['🐢', 'Sköldpadda'], ['🐇', 'Kanin'], ['🦆', 'Anka'], ['🐌', 'Snigel'], ['🐿️', 'Ekorre'], ['🦔', 'Igelkott'], ['🐓', 'Tupp'], ['🦋', 'Fjäril']];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const n = [2, 3, 3, 4, 5, 6][lv];
  const vw = innerWidth, vh = innerHeight;
  root.classList.add('shadow-game');
  const pick = shuffle(THINGS.slice()).slice(0, n);
  const s = Math.min(vh * .22, vw / (n * 1.35 + .4));
  const gap = s * 1.35;
  const xs = i => vw / 2 + (i - (n - 1) / 2) * gap - s / 2;
  const topY = vh * .2, botY = vh * .62;
  const order = shuffle(pick.map((_, i) => i)); // skuggorna i annan ordning än djuren
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  let done = 0;

  const shadows = pick.map((t, i) => {
    const d = document.createElement('div');
    d.className = 'sh-shadow';
    const x = xs(order.indexOf(i));
    d.style.cssText = `left:${x}px;top:${topY}px;width:${s}px;height:${s}px;font-size:${s * .8}px`;
    d.innerHTML = `<span>${t[0]}</span>`;
    root.append(d);
    return { el: d, x, y: topY };
  });
  pick.forEach((t, i) => {
    const d = document.createElement('div');
    d.className = 'sh-animal';
    const x0 = xs(i), y0 = botY + (i % 2) * vh * .04;
    d.style.cssText = `left:${x0}px;top:${y0}px;width:${s}px;height:${s}px;font-size:${s * .8}px;animation-delay:${i * 80}ms`;
    d.innerHTML = `<span>${t[0]}</span>`;
    root.append(d);
    makeDrag(d, {
      start() { say(t[1], null, true); },
      end(el, x, y) {
        const sh = shadows[i];
        if (Math.hypot(x - sh.x, y - sh.y) < s * .75) {
          el.dataset.locked = '1';
          el.classList.add('snap', 'home');
          el.style.left = sh.x + 'px'; el.style.top = sh.y + 'px';
          sh.el.classList.add('full');
          sfx.pling(done + 1);
          burst(sh.x + s / 2, sh.y + s / 2, { n: 12, r: s * .7 });
          say(t[1] + '!', null, true);
          if (++done === n) {
            later(() => { hearts(vw / 2, topY); say('Alla hittade sin skugga!', null, true); }, 600);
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
  later(() => say('Var är skuggan?', null, true), 500);
  return () => timers.forEach(clearTimeout);
}
