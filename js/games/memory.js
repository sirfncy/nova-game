// Memory: vänd två kort i taget och hitta paren. Varannan nivå är det familjens ansikten, varannan djur. Rösten säger vem det är.
import { sfx } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say } from '../extras.js';
import { HOUSES } from '../data.js';
import { personSVG } from '../art.js';

const THINGS = [['🐶', 'Hund'], ['🐱', 'Katt'], ['🐮', 'Ko'], ['🐷', 'Gris'], ['🐸', 'Groda'], ['🦆', 'Anka'], ['🐴', 'Häst'], ['🐰', 'Kanin'], ['🐻', 'Björn'], ['🐟', 'Fisk']];
// alla i husen, en gång var
const PEOPLE = [...new Map(HOUSES.flatMap(h => [...h.family, ...(h.upstairs || []), ...(h.basement || [])]).map(p => [p.name, p])).values()];
// de här liknar varandra: bara en ur varje grupp får vara med samtidigt, annars går paren inte att skilja åt
const ALIKE = [['Mamma', 'Nova'], ['Oscar', 'Max', 'Evelin'], ['Bamse', 'Chiba', 'Wasabi'], ['Elsie', 'Spöket'], ['Morfar', 'Jonatan']];
function faces(n) {
  const out = [], near = PEOPLE.filter(p => ['Mamma', 'Nova', 'Pappa', 'Kåda', 'Echo'].includes(p.name));
  // några av de närmaste är alltid med, resten slumpas
  for (const p of [...shuffle(near).slice(0, 2), ...shuffle(PEOPLE.slice())]) {
    if (out.length === n) break;
    if (out.includes(p) || ALIKE.some(g => g.includes(p.name) && out.some(o => g.includes(o.name)))) continue;
    out.push(p);
  }
  return out.map(p => [personSVG(p, { head: true }), p.name]);
}
const PHOTO = ['#ffe1ea', '#dff0ff', '#fff1c9', '#e2f6df', '#ece3ff', '#ffe6d3']; // fotobakgrunder, en per par
const BACKS = ['#ff8fab', '#6fb8ff', '#ffd23f', '#6bcb77'];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const pairs = [2, 3, 3, 4, 5, 6][lv];
  const vw = innerWidth, vh = innerHeight, land = vw > vh;
  root.classList.add('memory-game');
  const family = lv % 2 === 0, things = family ? faces(pairs) : shuffle(THINGS.slice()).slice(0, pairs);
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
    b.className = 'mm-card' + (family ? ' face' : '');
    b.dataset.k = c.i; // paret (hjälphanden i help.js letar efter samma nummer)
    b.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;--back:${back};--bg:${PHOTO[c.i % PHOTO.length]};animation-delay:${k * 50}ms`;
    b.innerHTML = `<div class="mm-in"><div class="mm-face mm-back"><i style="font-size:${size * .5}px">★</i></div><div class="mm-face mm-front" style="font-size:${size * .62}px">${c.t[0]}</div></div>`;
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
