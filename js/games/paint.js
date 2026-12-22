// Måla: välj en färg och tryck på en del av bilden så fylls den. När allt är målat kommer en pil:
// man får titta och måla om så länge man vill och går själv vidare till nästa bild.
import { sfx } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say } from '../extras.js';

const COLORS = [['#ff5a5a', 'Röd'], ['#ffa63d', 'Orange'], ['#ffd93d', 'Gul'], ['#5ccf6a', 'Grön'], ['#4d96ff', 'Blå'], ['#b57bff', 'Lila'], ['#ff8fc8', 'Rosa']];
// bilder: [vad rösten säger när bilden är klar, delar (svg-former), detaljer som ritas ovanpå]
// Kronblad runt (100, 96). Ritas som färdig path: ett transform-attribut krockar med .pt-part (transform-box) i CSS.
const petal = deg => {
  const s = Math.sin(deg * Math.PI / 180), c = Math.cos(deg * Math.PI / 180), at = r => `${(100 + s * r).toFixed(1)} ${(96 - c * r).toFixed(1)}`;
  return `<path d="M${at(8)} A20 30 ${deg} 0 1 ${at(68)} A20 30 ${deg} 0 1 ${at(8)}Z"/>`;
};
// Två bilder per nivå, enklast först (nivå 1 = de två första); vilken man får slumpas.
const PICS = [
  ['Så fina ballonger!', ['<ellipse cx="60" cy="70" rx="34" ry="40"/>', '<ellipse cx="140" cy="56" rx="34" ry="40"/>', '<ellipse cx="100" cy="110" rx="30" ry="36"/>'],
    '<path d="M60 110 Q66 150 96 186 M140 96 Q134 150 104 186 M100 146 V186" stroke="#555" stroke-width="2.5" fill="none"/>'],
  ['Så god glass!', ['<path d="M66 98 L134 98 L100 184Z"/>', '<circle cx="100" cy="72" r="38"/>', '<circle cx="100" cy="28" r="11"/>'],
    '<path d="M80 120 L110 158 M120 120 L90 158" stroke="#333" stroke-width="2.5"/>'],
  ['Så fin fisk!', ['<path d="M30 100 Q80 40 140 100 Q80 160 30 100Z"/>', '<path d="M138 100 L184 62 L176 100 L184 138Z"/>', '<path d="M70 66 Q90 40 112 58 Q92 62 84 76Z"/>', '<path d="M70 134 Q92 160 110 142 Q92 138 84 124Z"/>'],
    '<circle cx="62" cy="92" r="7" fill="#fff" stroke="#333" stroke-width="2.5"/><circle cx="63" cy="93" r="3" fill="#333"/>'],
  ['Så fin båt!', ['<path d="M28 134 H172 L150 172 H50Z"/>', '<path d="M94 32 V124 H42Z"/>', '<path d="M106 46 V124 H154Z"/>', '<path d="M100 10 L128 20 L100 30Z"/>'],
    '<path d="M100 10 V134" stroke="#333" stroke-width="3"/><path d="M20 186 Q35 176 50 186 T80 186 T110 186 T140 186 T170 186" stroke="#4d96ff" stroke-width="4" fill="none" stroke-linecap="round"/>'],
  ['Så fint hus!', ['<rect x="44" y="90" width="112" height="90"/>', '<path d="M30 94 L100 30 L170 94Z"/>', '<rect x="86" y="126" width="28" height="54"/>', '<rect x="56" y="108" width="22" height="22"/>', '<rect x="122" y="108" width="22" height="22"/>'],
    '<path d="M100 30 V12 M100 12 H116 L110 18 L116 24 H100" stroke="#333" stroke-width="2.5" fill="none"/>'],
  ['Så fin svamp!', ['<path d="M76 98 H124 L132 180 H68Z"/>', '<path d="M24 104 Q30 26 100 26 Q170 26 176 104Z"/>', '<circle cx="66" cy="74" r="13"/>', '<circle cx="104" cy="54" r="13"/>', '<circle cx="140" cy="80" r="13"/>'],
    '<circle cx="90" cy="130" r="4" fill="#333"/><circle cx="110" cy="130" r="4" fill="#333"/><path d="M90 146 Q100 156 110 146" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>'],
  ['Så fin blomma!', [0, 72, 144, 216, 288].map(petal).concat(['<circle cx="100" cy="96" r="20"/>']),
    '<path d="M100 130 V190" stroke="#3a8a3a" stroke-width="6"/><path d="M100 168 Q76 150 70 160 Q80 174 100 170" fill="#5ccf6a"/>'],
  ['Så fin snögubbe!', ['<circle cx="100" cy="148" r="42"/>', '<circle cx="100" cy="92" r="31"/>', '<circle cx="100" cy="50" r="23"/>', '<path d="M82 32 V8 H118 V32 H130 V38 H70 V32Z"/>', '<path d="M78 66 H122 V77 H116 V102 H104 V77 H78Z"/>', '<path d="M100 48 L128 54 L100 59Z"/>'],
    '<circle cx="91" cy="46" r="3" fill="#333"/><circle cx="108" cy="46" r="3" fill="#333"/><circle cx="100" cy="134" r="3.5" fill="#333"/><circle cx="100" cy="152" r="3.5" fill="#333"/>'],
  ['Så fin bil!', ['<path d="M20 130 V108 Q20 98 32 96 L58 92 L80 64 Q86 58 98 58 H132 Q144 58 150 68 L166 94 Q184 96 184 112 V130Z"/>', '<path d="M86 70 H108 V92 H66Z"/>', '<path d="M116 70 H134 Q140 70 144 76 L154 92 H116Z"/>', '<circle cx="58" cy="134" r="20"/>', '<circle cx="146" cy="134" r="20"/>', '<circle cx="176" cy="110" r="7"/>', '<rect x="20" y="112" width="18" height="10" rx="3"/>'],
    '<circle cx="58" cy="134" r="7" fill="#ddd" stroke="#333" stroke-width="2.5"/><circle cx="146" cy="134" r="7" fill="#ddd" stroke="#333" stroke-width="2.5"/>'],
  ['Så fint tåg!', ['<path d="M40 92 V64 H34 V54 H66 V64 H60 V92Z"/>', '<rect x="22" y="90" width="98" height="50"/>', '<rect x="116" y="48" width="58" height="92"/>', '<rect x="130" y="62" width="30" height="28"/>', '<circle cx="46" cy="146" r="18"/>', '<circle cx="92" cy="146" r="18"/>', '<circle cx="146" cy="146" r="18"/>'],
    '<path d="M10 166 H190" stroke="#333" stroke-width="3"/><circle cx="50" cy="38" r="7" fill="#e6e6ea"/><circle cx="64" cy="24" r="10" fill="#e6e6ea"/>'],
  ['Så fin fjäril!', ['<path d="M98 96 Q60 30 28 52 Q14 84 96 104Z"/>', '<path d="M102 96 Q140 30 172 52 Q186 84 104 104Z"/>', '<path d="M96 108 Q48 112 44 146 Q66 168 98 116Z"/>', '<path d="M104 108 Q152 112 156 146 Q134 168 102 116Z"/>', '<ellipse cx="100" cy="110" rx="8" ry="42"/>', '<circle cx="52" cy="66" r="9"/>', '<circle cx="148" cy="66" r="9"/>', '<circle cx="100" cy="64" r="11"/>'],
    '<path d="M96 56 Q86 34 78 32 M104 56 Q114 34 122 32" stroke="#333" stroke-width="2.5" fill="none" stroke-linecap="round"/>'],
  ['Så fin sköldpadda!', ['<path d="M44 124 L14 136 L44 140Z"/>', '<rect x="56" y="128" width="26" height="34" rx="8"/>', '<rect x="124" y="128" width="26" height="34" rx="8"/>', '<circle cx="176" cy="112" r="20"/>', '<path d="M36 136 Q38 54 102 54 Q166 54 168 136Z"/>', '<path d="M84 66 H120 L130 96 H74Z"/>', '<path d="M50 128 Q52 104 66 104 H97 V128Z"/>', '<path d="M107 128 V104 H138 Q152 104 154 128Z"/>'],
    '<circle cx="182" cy="107" r="3" fill="#333"/><path d="M178 119 Q185 123 191 117" stroke="#333" stroke-width="2.5" fill="none" stroke-linecap="round"/>']
];

const lastPick = [];

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const pick = lastPick[lv] == null ? (Math.random() * 2) | 0 : 1 - lastPick[lv]; // aldrig samma bild två gånger i rad
  lastPick[lv] = pick;
  const [name, parts, extra] = PICS[lv * 2 + pick];
  const land = innerWidth > innerHeight;
  root.classList.add('paint-game');
  root.innerHTML = `<div class="pt-canvas"><svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">${parts.map((p, i) => p.replace(/^<(\w+)/, `<$1 class="pt-part" data-i="${i}" fill="#fff" stroke="#333" stroke-width="3" stroke-linejoin="round"`)).join('')}<g pointer-events="none">${extra}</g></svg></div>
    <div class="pt-pal">${COLORS.map((c, i) => `<button class="pt-col${i === 0 ? ' on' : ''}" data-i="${i}" style="--c:${c[0]}" aria-label="${c[1]}"></button>`).join('')}</div>`;
  root.classList.toggle('pt-port', !land);
  let cur = 0, done = false, left = false;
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
    if (left) return;
    p.setAttribute('fill', COLORS[cur][0]);
    p.classList.remove('pop'); void p.getBBox(); p.classList.add('pop');
    sfx.pling(filled.size % 7);
    burst(e.clientX, e.clientY, { n: 8, r: 40, colors: [COLORS[cur][0], '#fff'] });
    filled.add(p.dataset.i);
    if (!done && filled.size === parts.length) {
      done = true;
      const r = root.querySelector('.pt-canvas').getBoundingClientRect();
      later(() => { hearts(r.left + r.width / 2, r.top + r.height * .3); say(name, null, true); }, 400);
      later(nextButton, 900);
    }
  }));
  function nextButton() {
    const b = document.createElement('button');
    b.className = 'pt-next';
    b.setAttribute('aria-label', 'Nästa bild');
    b.innerHTML = '<svg viewBox="0 0 100 100"><path d="M22 50 H74 M52 26 L76 50 L52 74" stroke="#fff" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (left) return;
      left = true;
      ctx.win({ exit: true });
    });
    root.append(b);
  }
  later(() => say('Välj en färg och måla!', null, true), 500);
  return () => timers.forEach(clearTimeout);
}
