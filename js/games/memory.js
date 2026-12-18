// Memory: vänd två kort i taget och hitta paren. Rösten säger vad som finns på kortet.
import { sfx } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say } from '../extras.js';

const THINGS = [['🐶', 'Hund'], ['🐱', 'Katt'], ['🐮', 'Ko'], ['🐷', 'Gris'], ['🐸', 'Groda'], ['🦆', 'Anka'], ['🐴', 'Häst'], ['🐰', 'Kanin'], ['🐻', 'Björn'], ['🐟', 'Fisk']];
const BACKS = ['#ff8fab', '#6fb8ff', '#ffd23f', '#6bcb77'];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const pairs = [2, 3, 3, 4, 5, 6][lv];
  const vw = innerWidth, vh = innerHeight, land = vw > vh;
  root.classList.add('memory-game');
  const things = shuffle(THINGS.slice()).slice(0, pairs);
  const cards = shuffle(things.flatMap((t, i) => [{ t, i }, { t, i }]));
  const n = cards.length;
  // rutnät som fyller skärmen
  let best = null;
  for (let cols = 2; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    const size = Math.min((vw * .9) / (cols * 1.12), (vh * .78) / (rows * 1.12));
    if (!best || size > best.size) best = { cols, rows, size };
  }
  const { cols, rows, size } = best;
  const back = BACKS[lv % BACKS.length];
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  let open = [], found = 0, lock = false;

  cards.forEach((c, k) => {
    const r = Math.floor(k / cols), col = k % cols, inRow = Math.min(cols, n - r * cols);
    const x = vw / 2 + (col - (inRow - 1) / 2) * size * 1.12 - size / 2;
    const y = vh * .12 + (vh * .84 - rows * size * 1.12) / 2 + r * size * 1.12;
    const b = document.createElement('button');
    b.className = 'mm-card';
    b.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;--back:${back};animation-delay:${k * 50}ms`;
    b.innerHTML = `<div class="mm-in"><div class="mm-face mm-back"><i>?</i></div><div class="mm-face mm-front" style="font-size:${size * .62}px">${c.t[0]}</div></div>`;
    b.setAttribute('aria-label', 'Kort');
    root.append(b);
    c.el = b;
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (lock || b.classList.contains('up') || b.classList.contains('got')) return;
      b.classList.add('up');
      sfx.pop(3);
      say(c.t[1], null, true);
      open.push(c);
      if (open.length < 2) return;
      const [a, d] = open;
      open = [];
      if (a.i === d.i) {
        later(() => {
          a.el.classList.add('got'); d.el.classList.add('got');
          sfx.pling(found + 2);
          const rr = d.el.getBoundingClientRect();
          burst(rr.left + rr.width / 2, rr.top + rr.height / 2, { n: 12, r: size * .7 });
          found++;
          if (found === pairs) {
            later(() => { hearts(vw / 2, vh * .4); say('Du hittade alla par!', null, true); }, 700);
            later(() => ctx.win({ exit: true }), 1500);
          }
        }, 350);
      } else {
        lock = true;
        later(() => { a.el.classList.remove('up'); d.el.classList.remove('up'); lock = false; }, 1000);
      }
    });
  });
  later(() => say('Hitta två som är lika!', null, true), 500);
  return () => timers.forEach(clearTimeout);
}
