// Måla i ateljén tillsammans med Nova: välj en färg på paletten och tryck på en del av bilden så fylls den. När allt är målat kommer en pil:
// man får titta och måla om så länge man vill och går själv vidare till nästa bild.
import { sfx } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say } from '../extras.js';
import { scene, box, oval, toned, planks } from '../scenes.js';
import { stand, cheer } from '../crew.js';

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

// Penseln i Novas hand: färgen på spetsen är den man har valt
const BRUSH = '<g transform="translate(90 49) rotate(16)"><rect x="-2" y="-32" width="4" height="40" rx="2" fill="#c98f52"/><rect x="-2.8" y="-38" width="5.6" height="8" rx="1" fill="#c9ccd6"/><path class="pt-tip" d="M-3.4 -37 Q-5 -48 0 -56 Q5 -48 3.4 -37Z"/></g>';

// Ateljén: staffli med bilden, palett på ett bord (liggande) eller på staffliets hylla (stående), fönster och trägolv.
// c = bildens ruta, p = palettens ruta
const studio = (c, p) => (W, H) => {
  const u = H / 100, land = W > H, floor = H * .86, cx = c.x + c.s / 2, wood = '#d39b62', dark = '#a8723f', foot = H * (land ? .975 : .945);
  const leg = (x0, y0, x1, y1, w, f) => `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${f}" stroke-width="${w}" stroke-linecap="round"/>`;
  let svg = toned(0, 0, W, floor, ['#fff4e4', '#ffe3cb']);
  for (let x = 4 * u; x < W; x += 9 * u) svg += box(x, 0, 1 * u, floor, '#fff', 0, 'opacity=".4"');
  if (land && c.x > 34 * u) { // fönstret på väggen till vänster
    const w = Math.min(30 * u, c.x - 9 * u), x = (c.x - 2.5 * u - w) / 2, y = 17 * u, h = 25 * u;
    svg += box(x - 1.4 * u, y - 1.4 * u, w + 2.8 * u, h + 2.8 * u, '#fff', 2 * u) + toned(x, y, w, h, ['#a4daff', '#eaf7ff'], u) + `<path d="M${x} ${y + h} V${y + h * .74} Q${x + w * .3} ${y + h * .5} ${x + w * .58} ${y + h * .76} Q${x + w * .8} ${y + h * .6} ${x + w} ${y + h * .72} V${y + h}Z" fill="#8bd181"/>`
      + oval(x + w * .74, y + h * .26, 3 * u, 3 * u, '#ffe066') + box(x + w / 2 - .5 * u, y, u, h, '#fff') + box(x, y + h * .48, w, u, '#fff') + box(x - 2.6 * u, y + h + 1.2 * u, w + 5.2 * u, 2 * u, '#f1e0cc', u);
  }
  svg += planks(W, floor, H, 3, '#e3b57f', '#c8935a', u) + box(0, floor - 2.4 * u, W, 2.8 * u, '#fff') + box(0, floor + .2 * u, W, .5 * u, '#8a5a30', 0, 'opacity=".25"');
  // staffliet
  svg += oval(cx, foot, c.s * .5, 1.4 * u, '#5a3a20', .18) + leg(cx, c.y, cx, floor + 3 * u, 2.2 * u, dark) + leg(cx - c.s * .035, c.y - 5.2 * u, cx - c.s * .4, foot, 2.4 * u, wood) + leg(cx + c.s * .035, c.y - 5.2 * u, cx + c.s * .4, foot, 2.4 * u, wood)
    + box(cx - c.s * .1, c.y - 2.8 * u, c.s * .2, 3 * u, dark, u) + box(cx - c.s * .52, c.y + c.s - .4 * u, c.s * 1.04, 3 * u, wood, .8 * u) + box(cx - c.s * .52, c.y + c.s - .4 * u, c.s * 1.04, .8 * u, '#fff', .4 * u, 'opacity=".32"') + box(cx - c.s * .52, c.y + c.s + 1.9 * u, c.s * 1.04, .7 * u, dark, .35 * u);
  if (land) { // litet bord som paletten står på
    const y = p.y + p.h - .6 * u, x0 = p.x - 1.5 * u, x1 = p.x + p.w + 1.5 * u;
    svg += oval((x0 + x1) / 2, H * .955, (x1 - x0) * .52, 1.3 * u, '#5a3a20', .18) + box(x0 + 3 * u, y + 2 * u, 2.6 * u, H * .95 - y - 2 * u, dark, u) + box(x1 - 5.6 * u, y + 2 * u, 2.6 * u, H * .95 - y - 2 * u, dark, u) + box(x0 + 3 * u, y + 2 * u, x1 - x0 - 6 * u, 4 * u, '#bd8450') + box(x0, y, x1 - x0, 2.8 * u, wood, u) + box(x0, y, x1 - x0, .8 * u, '#fff', .4 * u, 'opacity=".32"');
  } else svg += box(p.x - 1.5 * u, p.y + p.h - .6 * u, p.w + 3 * u, 2.4 * u, wood, .8 * u) + box(p.x - 1.5 * u, p.y + p.h - .6 * u, p.w + 3 * u, .7 * u, '#fff', .35 * u, 'opacity=".32"') + box(p.x - 1.5 * u, p.y + p.h + 1.2 * u, p.w + 3 * u, .6 * u, dark, .3 * u);
  // paletten med tumhål
  const X = f => p.x + p.w * f, Y = f => p.y + p.h * f;
  const blob = land ? `M${X(.5)} ${Y(0)} C${X(.84)} ${Y(0)} ${X(1)} ${Y(.09)} ${X(1)} ${Y(.26)} V${Y(.6)} C${X(1)} ${Y(.67)} ${X(.9)} ${Y(.68)} ${X(.9)} ${Y(.735)} C${X(.9)} ${Y(.79)} ${X(1)} ${Y(.8)} ${X(1)} ${Y(.86)} C${X(1)} ${Y(.96)} ${X(.8)} ${Y(1)} ${X(.5)} ${Y(1)} C${X(.16)} ${Y(1)} ${X(0)} ${Y(.92)} ${X(0)} ${Y(.76)} V${Y(.24)} C${X(0)} ${Y(.09)} ${X(.16)} ${Y(0)} ${X(.5)} ${Y(0)}Z`
    : `M${X(.06)} ${Y(0)} H${X(.8)} C${X(.84)} ${Y(0)} ${X(.845)} ${Y(.12)} ${X(.875)} ${Y(.12)} C${X(.905)} ${Y(.12)} ${X(.91)} ${Y(0)} ${X(.945)} ${Y(0)} C${X(.985)} ${Y(0)} ${X(1)} ${Y(.25)} ${X(1)} ${Y(.5)} C${X(1)} ${Y(.8)} ${X(.98)} ${Y(1)} ${X(.94)} ${Y(1)} H${X(.06)} C${X(.02)} ${Y(1)} ${X(0)} ${Y(.8)} ${X(0)} ${Y(.5)} C${X(0)} ${Y(.2)} ${X(.02)} ${Y(0)} ${X(.06)} ${Y(0)}Z`;
  const hole = land ? [X(.72), Y(.875), p.w * .1, p.h * .05] : [X(.932), Y(.56), p.w * .021, p.h * .24];
  return svg + `<path d="${blob}" fill="#a8723f" transform="translate(0 ${.9 * u})"/><path d="${blob}" fill="#f0c890"/><path d="${blob}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="${.7 * u}" transform="translate(${p.x + p.w / 2} ${p.y + p.h / 2}) scale(.97) translate(${-p.x - p.w / 2} ${-p.y - p.h / 2})"/>` + oval(hole[0], hole[1], hole[2], hole[3], '#a8723f') + oval(hole[0], hole[1] + .3 * u, hole[2] * .84, hole[3] * .84, '#f7dcc2');
};

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const pick = lastPick[lv] == null ? (Math.random() * 2) | 0 : 1 - lastPick[lv]; // aldrig samma bild två gånger i rad
  lastPick[lv] = pick;
  const [name, parts, extra] = PICS[lv * 2 + pick];
  const vw = innerWidth, vh = innerHeight, land = vw > vh, u = vh / 100;
  // var bilden och paletten är (paletten: 2 x 4 rutor bredvid, eller 8 i rad under; den sista är tumhålet)
  const S = land ? Math.min(vh * .755, vw * .5) : Math.min(vw * .84, vh * .525), c = { s: S, x: vw * (land ? .49 : .5) - S / 2, y: vh * (land ? .115 : .13) };
  const d = land ? Math.min(vh * .112, vw * .085) : Math.min(vw * .096, vh * .08), cell = d * 1.2, w = land ? cell * 2 + d * .55 : cell * 8 + d * .2, h = land ? cell * 4 + d * .6 : d * 1.42;
  const pal = { w, h, x: land ? (c.x + S + vw) / 2 - w / 2 : (vw - w) / 2, y: land ? vh * .125 : c.y + S + 4 * u };
  root.classList.add('paint-game');
  root.style.setProperty('--paint', COLORS[0][0]);
  root.innerHTML = `<div class="pt-canvas" style="left:${c.x}px;top:${c.y}px;width:${S}px;height:${S}px"><svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">${parts.map((p, i) => p.replace(/^<(\w+)/, `<$1 class="pt-part" data-i="${i}" fill="#fff" stroke="#333" stroke-width="3" stroke-linejoin="round"`)).join('')}<g pointer-events="none">${extra}</g></svg></div>
    <div class="pt-pal" style="left:${pal.x + (w - cell * (land ? 2 : 8)) / 2}px;top:${pal.y + (h - cell * (land ? 4 : 1)) / 2}px;grid-template-columns:repeat(${land ? 2 : 7},${cell}px);--d:${d}px">${COLORS.map((c, i) => `<button class="pt-col${i === 0 ? ' on' : ''}" data-i="${i}" style="--c:${c[0]}" aria-label="${c[1]}"></button>`).join('')}</div>`;
  scene(root, studio(c, pal));
  // Nova målar (och hunden Kåda tittar på när det finns plats under bilden)
  const room = land ? Math.min(vh * .5, c.x * 1.5) : vh * .985 - (pal.y + h + 3 * u);
  stand(root, 'Nova', { x: land ? Math.max(room * .3, c.x * .46) : vw * .17, foot: vh * (land ? .955 : .985), h: room / .74, z: 1, prop: BRUSH });
  if (!land) stand(root, 'Kåda', { x: vw * .47, foot: vh * .985, h: room / .86, z: 1 });
  let cur = 0, done = false, left = false;
  const filled = new Set();
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  root.querySelectorAll('.pt-col').forEach(b => b.addEventListener('pointerdown', e => {
    e.preventDefault();
    cur = +b.dataset.i;
    root.querySelectorAll('.pt-col').forEach(o => o.classList.toggle('on', o === b));
    root.style.setProperty('--paint', COLORS[cur][0]);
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
      later(() => { hearts(r.left + r.width / 2, r.top + r.height * .3); say(name, null, true); cheer(root, true); }, 400);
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
