// Måla: välj en färg och tryck på en del av bilden så fylls den. När allt är målat är bilden klar.
import { sfx } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say } from '../extras.js';

const COLORS = [['#ff5a5a', 'Röd'], ['#ffa63d', 'Orange'], ['#ffd93d', 'Gul'], ['#5ccf6a', 'Grön'], ['#4d96ff', 'Blå'], ['#b57bff', 'Lila'], ['#ff8fc8', 'Rosa']];
// bilder: [vad rösten säger när bilden är klar, delar (svg-former), detaljer som ritas ovanpå]
const PICS = [
  ['Så fina ballonger!', ['<ellipse cx="60" cy="70" rx="34" ry="40"/>', '<ellipse cx="140" cy="56" rx="34" ry="40"/>', '<ellipse cx="100" cy="110" rx="30" ry="36"/>'],
    '<path d="M60 110 Q66 150 96 186 M140 96 Q134 150 104 186 M100 146 V186" stroke="#555" stroke-width="2.5" fill="none"/>'],
  ['Så fin fisk!', ['<path d="M30 100 Q80 40 140 100 Q80 160 30 100Z"/>', '<path d="M138 100 L184 62 L176 100 L184 138Z"/>', '<path d="M70 66 Q90 40 112 58 Q92 62 84 76Z"/>', '<path d="M70 134 Q92 160 110 142 Q92 138 84 124Z"/>'],
    '<circle cx="62" cy="92" r="7" fill="#fff" stroke="#333" stroke-width="2.5"/><circle cx="63" cy="93" r="3" fill="#333"/>'],
  ['Så fint hus!', ['<rect x="44" y="90" width="112" height="90"/>', '<path d="M30 94 L100 30 L170 94Z"/>', '<rect x="86" y="126" width="28" height="54"/>', '<rect x="56" y="108" width="22" height="22"/>', '<rect x="122" y="108" width="22" height="22"/>'],
    '<path d="M100 30 V12 M100 12 H116 L110 18 L116 24 H100" stroke="#333" stroke-width="2.5" fill="none"/>'],
  ['Så fin blomma!', [0, 1, 2, 3, 4].map(k => `<ellipse cx="100" cy="58" rx="20" ry="30" transform="rotate(${k * 72} 100 96)"/>`).concat(['<circle cx="100" cy="96" r="20"/>']),
    '<path d="M100 130 V190" stroke="#3a8a3a" stroke-width="6"/><path d="M100 168 Q76 150 70 160 Q80 174 100 170" fill="#5ccf6a"/>'],
  ['Så fin bil!', ['<path d="M20 130 V108 Q20 98 32 96 L58 92 L80 64 Q86 58 98 58 H132 Q144 58 150 68 L166 94 Q184 96 184 112 V130Z"/>', '<path d="M86 70 H108 V92 H66Z"/>', '<path d="M116 70 H134 Q140 70 144 76 L154 92 H116Z"/>', '<circle cx="58" cy="134" r="20"/>', '<circle cx="146" cy="134" r="20"/>', '<circle cx="176" cy="110" r="7"/>', '<rect x="20" y="112" width="18" height="10" rx="3"/>'],
    '<circle cx="58" cy="134" r="7" fill="#ddd" stroke="#333" stroke-width="2.5"/><circle cx="146" cy="134" r="7" fill="#ddd" stroke="#333" stroke-width="2.5"/>'],
  ['Så fin fjäril!', ['<path d="M98 96 Q60 30 28 52 Q14 84 96 104Z"/>', '<path d="M102 96 Q140 30 172 52 Q186 84 104 104Z"/>', '<path d="M96 108 Q48 112 44 146 Q66 168 98 116Z"/>', '<path d="M104 108 Q152 112 156 146 Q134 168 102 116Z"/>', '<ellipse cx="100" cy="110" rx="8" ry="42"/>', '<circle cx="52" cy="66" r="9"/>', '<circle cx="148" cy="66" r="9"/>', '<circle cx="100" cy="64" r="11"/>'],
    '<path d="M96 56 Q86 34 78 32 M104 56 Q114 34 122 32" stroke="#333" stroke-width="2.5" fill="none" stroke-linecap="round"/>']
];

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const [name, parts, extra] = PICS[lv];
  const land = innerWidth > innerHeight;
  root.classList.add('paint-game');
  root.innerHTML = `<div class="pt-canvas"><svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">${parts.map((p, i) => p.replace(/^<(\w+)/, `<$1 class="pt-part" data-i="${i}" fill="#fff" stroke="#333" stroke-width="3" stroke-linejoin="round"`)).join('')}<g pointer-events="none">${extra}</g></svg></div>
    <div class="pt-pal">${COLORS.map((c, i) => `<button class="pt-col${i === 0 ? ' on' : ''}" data-i="${i}" style="--c:${c[0]}" aria-label="${c[1]}"></button>`).join('')}</div>`;
  root.classList.toggle('pt-port', !land);
  let cur = 0, done = false;
  const filled = new Set();
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  root.querySelectorAll('.pt-col').forEach(b => b.addEventListener('pointerdown', e => {
    e.preventDefault();
    cur = +b.dataset.i;
    root.querySelectorAll('.pt-col').forEach(o => o.classList.toggle('on', o === b));
    sfx.pop(cur);
    say(COLORS[cur][1], null, true);
  }));
  root.querySelectorAll('.pt-part').forEach(p => p.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (done) return;
    p.setAttribute('fill', COLORS[cur][0]);
    p.classList.remove('pop'); void p.getBBox(); p.classList.add('pop');
    sfx.pling(filled.size % 7);
    burst(e.clientX, e.clientY, { n: 8, r: 40, colors: [COLORS[cur][0], '#fff'] });
    filled.add(p.dataset.i);
    if (filled.size === parts.length) {
      done = true;
      const r = root.querySelector('.pt-canvas').getBoundingClientRect();
      later(() => { hearts(r.left + r.width / 2, r.top + r.height * .3); say(name, null, true); }, 400);
      later(() => ctx.win({ exit: true }), 1400);
    }
  }));
  later(() => say('Välj en färg och måla!', null, true), 500);
  return () => timers.forEach(clearTimeout);
}
