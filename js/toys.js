// Varje hus har en egen sak att leka med i rummet (utöver spelet), så att alla hus känns olika:
//   victor: tåget · nova: stjärnlampan med vaggvisa · gbg: klosstornet · mormor: gökuret · farmor: akvariet
//   tyringe: garnnystanet som katten jagar · tyringe2: godisautomaten · ghost: spindeln och tavlan som tittar
// openRoom i main.js anropar addToy. api = { el, restart, later, flyer, setT, carry, eat, inRoom }
// Saker på väggen har klassen rt-wall: då håller sig garderoben och hyllan undan (se liftWardrobe och placeShelf).
import { sfx, call } from './audio.js';
import { burst, hearts } from './fx.js';
import { say, colorName } from './extras.js';
import { personSVG, birdSVG } from './art.js';
import { face } from './pics.js';

const NS = 'xmlns="http://www.w3.org/2000/svg"';
const pick = a => a[(Math.random() * a.length) | 0];
const mid = (el, fy = .3) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * fy]; };

// ---------- Tåget (Victor, Susanne och Evelin) ----------
const PASSENGERS = [['bear', 'björnen'], ['rabbit', 'kaninen'], ['dog', 'hunden'], ['cat', 'katten'], ['pig', 'grisen'], ['frog', 'grodan'], ['fox', 'räven'], ['owl', 'ugglan'], ['sheep', 'fåret'], ['cow', 'kon']];
const passenger = (k, x) => face(k).replace('<svg ', `<svg x="${x + 4}" y="-10" width="74" height="74" `);
const wheel = (x, y, r) => `<g class="tr-w" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="#3a3d45"/><circle cx="${x}" cy="${y}" r="${r * .62}" fill="#ffd97a"/><path d="M${x - r * .6} ${y} H${x + r * .6} M${x} ${y - r * .6} V${y + r * .6}" stroke="#c98f2a" stroke-width="2.6"/></g>`;
const wagon = (x, c, d, i) => `<g class="tr-p" data-x="${x}">${passenger(PASSENGERS[i][0], x)}</g>
  <path d="M${x} 48 H${x + 82} L${x + 77} 80 H${x + 5}Z" fill="${c}"/><rect x="${x - 3}" y="44" width="88" height="10" rx="5" fill="${d}"/>
  <path d="M${x + 16} 66 H${x + 66}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".4"/>${wheel(x + 20, 85, 11)}${wheel(x + 62, 85, 11)}`;
const trainSVG = driver => `<svg viewBox="0 0 322 100" ${NS} overflow="visible"><ellipse cx="162" cy="96" rx="154" ry="3.5" fill="rgba(0,0,0,.18)"/>
  <path d="M86 74 H108 M184 74 H208" stroke="#3a3d45" stroke-width="5" stroke-linecap="round"/>
  ${wagon(8, '#6bcb77', '#4fae5c', 0)}${wagon(106, '#ffd23f', '#e5b21f', 1)}
  <g class="tr-smoke" fill="#c3cbdb"><circle cx="288" cy="2" r="7"/><circle cx="284" cy="0" r="6"/><circle cx="291" cy="1" r="5"/></g>
  <path d="M298 76 L320 91 H296Z" fill="#8a94a6"/><rect x="206" y="62" width="104" height="19" rx="6" fill="#2f4a7a"/>
  <rect x="242" y="35" width="66" height="35" rx="15" fill="#e8483c"/><path d="M256 43 Q276 38 296 43" stroke="#fff" stroke-width="4.5" opacity=".4" fill="none" stroke-linecap="round"/>
  <rect x="266" y="35" width="6" height="35" fill="#ffd23f"/><path d="M281 38 V24 L276 13 H300 L295 24 V38Z" fill="#2f3b57"/><rect x="273" y="8" width="30" height="8" rx="4" fill="#ffd23f"/>
  <rect x="208" y="18" width="46" height="52" rx="7" fill="#4d96ff"/><rect x="199" y="10" width="64" height="12" rx="6" fill="#e8483c"/><rect x="215" y="27" width="32" height="27" rx="6" fill="#dff1ff"/>
  ${driver ? personSVG(driver, { head: true, attrs: 'x="217" y="26" width="28" height="28"' }) : ''}
  <circle cx="307" cy="53" r="5.5" fill="#fff6c0" stroke="#e0a800" stroke-width="1.5"/>
  ${wheel(230, 81, 15)}${wheel(270, 86, 10)}${wheel(295, 86, 10)}</svg>`;

function train(room, fam, api) {
  const kid = [...fam.querySelectorAll('.fig')].map(f => f._person).find(p => p.kid);
  const t = api.el('train', trainSVG(kid), 'button');
  t.setAttribute('aria-label', 'Tåg');
  room.append(api.el('rail'), t);
  let going = false;
  t.addEventListener('tap', () => {
    if (going) return;
    going = true;
    sfx.choo();
    t.classList.add('go');
    const W = room.clientWidth, w = t.offsetWidth, x = t.offsetLeft;
    // ut till höger, nya passagerare hoppar på, och in från vänster igen
    t.animate([{ translate: '0px' }, { translate: `${-W * .015}px`, offset: .15 }, { translate: `${W - x + w * .1}px` }], { duration: 1500, easing: 'cubic-bezier(.5,0,.8,.5)', fill: 'forwards' });
    api.later(() => {
      // två olika passagerare, alltid i samma ordning som i PASSENGERS: rösten är inspelad för varje sådant par
      const i = Math.random() * PASSENGERS.length | 0, j = (i + 1 + (Math.random() * (PASSENGERS.length - 1) | 0)) % PASSENGERS.length;
      const b = PASSENGERS[Math.min(i, j)], a = PASSENGERS[Math.max(i, j)];
      t.querySelectorAll('.tr-p').forEach((el, i) => { el.innerHTML = passenger([a, b][i][0], +el.dataset.x); });
      const back = t.animate([{ translate: `${-x - w * 1.1}px` }, { translate: '0px' }], { duration: 1900, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' });
      say(`Nu åker ${b[1]} och ${a[1]} tåg!`, null, true);
      sfx.putt();
      api.later(() => { back.cancel(); t.getAnimations().forEach(an => an.cancel()); t.classList.remove('go'); going = false; hearts(...mid(t, 0)); sfx.pling(4); }, 1950);
    }, 1550);
  });
}

// ---------- Stjärnlampan (Nova): tryck så släcks det, stjärnor seglar över väggarna och en vaggvisa spelas ----------
const starSVG = () => `<svg viewBox="0 0 80 230" ${NS} overflow="visible"><path d="M40 0 V146" stroke="#c9b7e6" stroke-width="2.5"/>
  <circle class="sl-glow" cx="40" cy="182" r="54" fill="#fff3a0"/>
  <path d="M40 142 L51 166 L77 169 L58 187 L63 213 L40 200 L17 213 L22 187 L3 169 L29 166Z" fill="#ffd93d" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
  <g class="sl-awake" fill="#6b4a1c"><circle cx="32" cy="178" r="3.2"/><circle cx="48" cy="178" r="3.2"/></g>
  <path class="sl-asleep" d="M28 178 Q32 182 36 178 M44 178 Q48 182 52 178" stroke="#6b4a1c" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path d="M35 187 Q40 192 45 187" stroke="#6b4a1c" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="26" cy="185" r="3.4" fill="#ff9f7a" opacity=".6"/><circle cx="54" cy="185" r="3.4" fill="#ff9f7a" opacity=".6"/></svg>`;
function starLamp(room, fam, api) {
  const s = api.el('star-l rt-wall', starSVG(), 'button');
  s.setAttribute('aria-label', 'Stjärna');
  const sky = api.el('starry', Array.from({ length: 22 }, () => `<i style="left:${2 + Math.random() * 94}%;top:${4 + Math.random() * 74}%;font-size:${2 + Math.random() * 3.4}vh;--d:${-Math.random() * 9}s">★</i>`).join(''));
  room.append(sky, s);
  const lamp = room.querySelector('.lamp');
  s.addEventListener('tap', () => {
    const on = !room.classList.contains('starry-on');
    lamp.classList.toggle('on', !on);
    room.classList.toggle('dark', on);
    room.classList.toggle('starry-on', on);
    on ? sfx.click() : sfx.pling(4);
    room._lull.check();
  });
}

// Vaggvisan: Blinka lilla stjärna. Den spelas när stjärnlampan lyser, eller när det är släckt och någon sover i sängen.
const TWINKLE = [0, 0, 4, 4, 5, 5, 4, -1, 3, 3, 2, 2, 1, 1, 0, -1], TW_MID = [4, 4, 3, 3, 2, 2, 1, -1];
const LULLABY = [...TWINKLE, ...TW_MID, ...TW_MID, ...TWINKLE];
export function lullaby(room, api) {
  let run = 0; // 0 = tyst, annars numret på den spelning som pågår
  let n = 0;
  const step = (id, i) => {
    if (run !== id) return;
    if (!api.inRoom()) { run = 0; return; }
    if (i >= LULLABY.length) { run = 0; api.later(() => api.inRoom() && room.classList.contains('dark') && say('God natt!', null, true), 500); return; }
    if (LULLABY[i] >= 0) sfx.lull(LULLABY[i]);
    api.later(() => step(id, i + 1), 520);
  };
  return {
    check() {
      const want = room.classList.contains('dark') && (room.classList.contains('starry-on') || !!room.querySelector('.fig.sleep'));
      if (want && !run) { run = ++n; const id = run; api.later(() => step(id, 0), 700); }
      else if (!want) run = 0;
    }
  };
}

// ---------- Klosstornet (Oscar och Max): varje tryck lägger en kloss till, rösten räknar, och sen rasar tornet ----------
const NUM = ['', 'Ett', 'Två', 'Tre', 'Fyra', 'Fem'];
function blocks(room, fam, api) {
  const COL = ['#ff6b6b', '#ffb02e', '#6bcb77', '#4d96ff', '#b57bff'];
  const box = api.el('blocks', COL.map((c, i) => `<i class="bk" style="--c:${c}"><b>${i + 1}</b></i>`).join(''), 'button');
  box.setAttribute('aria-label', 'Klossar');
  room.append(box);
  const bk = [...box.children];
  // platserna räknas i em (1 em = en kloss), så att de följer med när skärmen vrids
  const loose = i => [1.75 + i * 1.12, 0, [-7, 5, -4, 8, -6][i]], tower = i => [i % 2 * .07, i, i % 2 ? 2 : -2];
  const put = (k, [x, y, r]) => { k._at = [x, y, r]; k.style.translate = `${x}em ${-y}em`; k.style.rotate = r + 'deg'; };
  bk.forEach((k, i) => put(k, loose(i)));
  let n = 0, wait = false;
  box.addEventListener('tap', () => {
    if (wait) return;
    wait = true;
    if (n < bk.length) {
      const k = bk[n], [x0, y0, r0] = k._at, to = tower(n), top = Math.max(y0, to[1]) + 1.3;
      put(k, to);
      k.style.zIndex = n + 1;
      k.animate([{ translate: `${x0}em ${-y0}em`, rotate: r0 + 'deg' }, { translate: `${(x0 + to[0]) / 2}em ${-top}em`, rotate: '-20deg', offset: .55 }, { translate: `${to[0]}em ${-to[1]}em`, rotate: to[2] + 'deg' }], { duration: 420, easing: 'ease-in-out' });
      n++;
      const c = n;
      sfx.boing(c);
      api.later(() => {
        sfx.pling(c - 1);
        say(NUM[c] + (c === bk.length ? '! Vilket högt torn!' : '!'), null, true);
        if (c === bk.length) hearts(...mid(k, 0));
        wait = false;
      }, 400);
      return;
    }
    // sjätte trycket: tornet rasar
    n = 0;
    sfx.crumble();
    bk.forEach((k, i) => {
      const [x0, y0, r0] = k._at, to = loose(i);
      put(k, to);
      k.style.zIndex = '';
      k.animate([{ translate: `${x0}em ${-y0}em`, rotate: r0 + 'deg' }, { translate: `${to[0] * .8}em 0em`, rotate: 200 + i * 40 + 'deg', offset: .6 }, { translate: `${to[0] * .95}em -.5em`, rotate: 300 + 'deg', offset: .8 }, { translate: `${to[0]}em 0em`, rotate: 360 + to[2] + 'deg' }], { duration: 500 + i * 90, easing: 'ease-in' });
    });
    api.later(() => { say('Oj, det rasade!', null, true); sfx.giggle(); fam.querySelectorAll('.fig:not(.sleep)').forEach((f, i) => api.later(() => api.restart(f, 'jump'), i * 120)); }, 650);
    api.later(() => { wait = false; }, 1000);
  });
}

// ---------- Gökuret (Mormor och Morfar): göken kommer ut och ropar lika många gånger som klockan visar ----------
const HOURS = ['', 'ett', 'två', 'tre', 'fyra', 'fem', 'sex'];
const cuckooSVG = () => `<svg viewBox="0 0 120 190" ${NS} overflow="visible">
  <path d="M44 118 V152 M76 118 V164" stroke="#b08a4a" stroke-width="2.4"/><g fill="#7a5230"><ellipse cx="44" cy="160" rx="6.5" ry="11"/><ellipse cx="76" cy="172" rx="6.5" ry="11"/></g>
  <g class="ck-pend"><path d="M60 114 V146" stroke="#c99a4a" stroke-width="3.4"/><circle cx="60" cy="151" r="9" fill="#ffd23f" stroke="#d9a520" stroke-width="2"/></g>
  <path d="M22 50 H98 V118 Q60 130 22 118Z" fill="#a9683c"/><path d="M22 110 Q60 122 98 110 V118 Q60 130 22 118Z" fill="#8a5230"/>
  <path d="M60 14 L100 54 H20Z" fill="#bd8050"/><path d="M60 0 L114 54 Q110 60 104 56 L60 14 L16 56 Q10 60 6 54Z" fill="#7a4526"/>
  <g fill="#5aa844"><path d="M14 60 Q4 70 10 84 Q22 78 22 64Z M106 60 Q116 70 110 84 Q98 78 98 64Z"/><path d="M20 80 Q14 94 24 102 Q32 92 28 80Z M100 80 Q106 94 96 102 Q88 92 92 80Z" fill="#6bbf55"/></g><circle cx="18" cy="62" r="4.4" fill="#e8483c"/><circle cx="102" cy="62" r="4.4" fill="#e8483c"/>
  <rect x="46" y="28" width="28" height="23" rx="4" fill="#3a2214"/>
  <g class="ck-d l"><rect x="46" y="28" width="14" height="23" rx="3" fill="#d9a56e" stroke="#8a5230" stroke-width="1.6"/></g><g class="ck-d r"><rect x="60" y="28" width="14" height="23" rx="3" fill="#d9a56e" stroke="#8a5230" stroke-width="1.6"/></g>
  <circle cx="60" cy="84" r="27" fill="#fff8e6" stroke="#e8b84a" stroke-width="4.5"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${(60 + 20.5 * Math.sin(i * Math.PI / 6)).toFixed(1)}" cy="${(84 - 20.5 * Math.cos(i * Math.PI / 6)).toFixed(1)}" r="${i % 3 ? 1.5 : 2.6}" fill="#7a4526"/>`).join('')}
  <path d="M60 84 V67" stroke="#2b2430" stroke-width="3.4" stroke-linecap="round"/><g class="ck-hour"><path d="M60 84 V72" stroke="#d8473c" stroke-width="5.4" stroke-linecap="round"/></g><circle cx="60" cy="84" r="3.4" fill="#2b2430"/>
  <g class="ck-bird"><path d="M46 44 L36 38 L38 48Z" fill="#2f74d8"/><ellipse cx="57" cy="44" rx="13" ry="9.5" fill="#4d96ff"/><circle cx="68" cy="35" r="8.5" fill="#4d96ff"/><path d="M75 32 L86 35 L75 39Z" fill="#ff9f1c"/><circle cx="70" cy="33" r="2.2" fill="#1d1b1f"/><circle cx="70.8" cy="32.2" r=".8" fill="#fff"/><path d="M48 42 Q57 35 63 44 Q56 52 48 42Z" fill="#2f74d8"/><ellipse cx="60" cy="49" rx="7" ry="3.6" fill="#fff" opacity=".45"/></g></svg>`;
function cuckoo(room, fam, api) {
  const c = api.el('cuckoo rt-wall', cuckooSVG(), 'button');
  c.setAttribute('aria-label', 'Gökur');
  room.append(c);
  const hand = c.querySelector('.ck-hour');
  let h = 0, busy = false;
  c.addEventListener('tap', () => {
    if (busy) return;
    busy = true;
    h = h % 6 + 1;
    hand.style.rotate = h * 30 + 'deg';
    sfx.click();
    c.classList.add('open');
    const N = h;
    for (let i = 0; i < N; i++) api.later(() => { sfx.cuckoo(); api.restart(c, 'nod'); const [x, y] = mid(c, .2); api.flyer('🎵', x + (i % 2 ? 30 : -30), y, { dy: -70, size: 4, dur: 1300 }); }, 350 + i * 720);
    api.later(() => { c.classList.remove('open', 'nod'); say(`Klockan är ${HOURS[N]}!`, null, true); }, 500 + N * 720);
    api.later(() => { busy = false; }, 900 + N * 720);
  });
}

// ---------- Akvariet (Farmor): tryck så får fiskarna mat ----------
const tankFish = (c, d) => `<path d="M-14 0 L-28 -10 Q-23 0 -28 10Z" fill="${d}"/><ellipse rx="18" ry="12" fill="${c}"/><path d="M-6 -10 Q4 -20 10 -9Z" fill="${d}"/><ellipse cx="1" cy="5" rx="12" ry="5" fill="#fff" opacity=".32"/>
  <path d="M-5 -8 Q-9 0 -5 8" stroke="${d}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="9" cy="-2" r="4" fill="#fff"/><circle cx="10.2" cy="-2" r="2.3" fill="#2a2230"/><circle cx="11" cy="-2.8" r=".8" fill="#fff"/><path d="M14 5 Q16 6 14 8" stroke="#2a2230" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
const tankSVG = () => `<svg viewBox="0 0 240 166" ${NS}><defs><linearGradient id="aqw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9f1ff"/><stop offset="1" stop-color="#58b2e6"/></linearGradient><clipPath id="aqc"><rect x="14" y="14" width="212" height="118" rx="9"/></clipPath></defs>
  <rect x="7" y="6" width="226" height="134" rx="14" fill="#31506e"/>
  <g clip-path="url(#aqc)"><rect x="14" y="14" width="212" height="118" fill="url(#aqw)"/><path d="M14 26 Q32 20 50 26 T86 26 T122 26 T158 26 T194 26 T230 26 V14 H14Z" fill="#fff" opacity=".55"/>
    <path d="M14 116 Q60 104 112 114 T226 110 V132 H14Z" fill="#f4dca6"/><g fill="#d9b877"><circle cx="52" cy="120" r="3"/><circle cx="104" cy="124" r="2.4"/><circle cx="142" cy="120" r="3.2"/><circle cx="206" cy="122" r="2.6"/></g>
    <g class="aq-weed"><path d="M34 120 Q22 98 34 80 Q44 66 34 48" stroke="#3fae5c" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M46 120 Q56 104 48 88 Q42 76 50 66" stroke="#62c978" stroke-width="7" fill="none" stroke-linecap="round"/></g>
    <g class="aq-weed b"><path d="M212 118 Q202 100 212 86 Q220 74 210 60" stroke="#3fae5c" stroke-width="8" fill="none" stroke-linecap="round"/></g>
    <path d="M150 118 V88 H157 V81 H164 V88 H171 V81 H178 V88 H185 V118Z" fill="#ffb3c7"/><path d="M161 118 V106 Q167.500 98 174 106 V118Z" fill="#d9738f"/><path d="M167 81 V66 L182 71 L167 76" stroke="#d9738f" stroke-width="2" fill="#ffd23f" stroke-linejoin="round"/>
    <g fill="#fff" opacity=".75"><circle class="aq-bub" cx="100" cy="112" r="3.4"/><circle class="aq-bub b" cx="106" cy="112" r="2.4"/><circle class="aq-bub c" cx="97" cy="112" r="2.8"/></g>
    <g class="aq-food" fill="#c9713a">${[52, 74, 96, 118, 140, 162, 86, 128].map((x, i) => `<circle cx="${x}" cy="16" r="2.8" style="--d:${i * 70}ms"/>`).join('')}</g>
    ${[['f1', 48, '#ff8a3c', '#e8641c'], ['f2', 72, '#ffd23f', '#e5a91c'], ['f3', 95, '#ff7ab0', '#e0508c']].map(([k, y, c, d]) => `<g class="aq-up ${k}"><g transform="translate(0 ${y})"><g class="aq-fish">${tankFish(c, d)}</g></g></g>`).join('')}
    <path d="M22 22 H42 L26 74 Q22 78 22 70Z" fill="#fff" opacity=".28"/></g>
  <rect x="0" y="140" width="240" height="11" rx="5" fill="#b9845a"/><path d="M34 151 V165 L58 151Z M206 151 V165 L182 151Z" fill="#8f6340"/></svg>`;
function aquarium(room, fam, api) {
  const a = api.el('tank rt-wall', tankSVG(), 'button');
  a.setAttribute('aria-label', 'Akvarium');
  room.append(a);
  let busy = false;
  a.addEventListener('tap', () => {
    if (busy) return;
    busy = true;
    [5, 3, 1].forEach((n, i) => api.later(() => sfx.pop(n), i * 90));
    a.classList.add('eat');
    api.later(() => { say('Fiskarna äter!', null, true); sfx.munch(); }, 750);
    api.later(() => { sfx.munch(); hearts(...mid(a, .1)); }, 1300);
    // katten är också sugen på fisk
    const cat = [...fam.querySelectorAll('.fig:not(.sleep)')].find(f => f._person.kind === 'cat');
    if (cat) api.later(() => { api.restart(cat, 'jump'); call(cat._person)(); }, 1900);
    api.later(() => { a.classList.remove('eat'); busy = false; }, 2600);
  });
}

// ---------- Garnnystanet (My, Dennis och djuren): det rullar iväg och en katt springer efter ----------
const yarnSVG = () => `<svg viewBox="0 0 100 100" ${NS} overflow="visible"><circle cx="50" cy="50" r="45" fill="#ff7ab0"/><g fill="none" stroke-linecap="round" stroke-width="4.4"><g stroke="#e0508c"><path d="M12 36 Q46 6 84 24"/><path d="M6 52 Q48 18 93 42"/><path d="M10 68 Q52 32 94 58"/><path d="M22 84 Q58 50 88 74"/></g><g stroke="#ffb9d6"><path d="M28 12 Q18 50 38 92"/><path d="M48 6 Q36 50 58 94"/><path d="M68 10 Q58 48 80 82"/></g></g><circle cx="34" cy="28" r="7" fill="#fff" opacity=".35"/></svg>`;
function yarn(room, fam, api) {
  const y = api.el('yarn', yarnSVG(), 'button'), line = api.el('yarn-line');
  y.setAttribute('aria-label', 'Garnnystan');
  room.append(line, y);
  let right = false, busy = false, turn = 0;
  y.addEventListener('tap', () => {
    if (busy) return;
    busy = true;
    const W = room.clientWidth, w = y.offsetWidth, home = y.offsetLeft;
    // rullar till högra sidan (men inte in under spelknappen) och tillbaka igen
    const toy = room.querySelector('.toy'), far = Math.min(W * .7, (toy ? toy.offsetLeft : W) - w * 1.5) - home;
    const from = right ? far : 0, to = right ? 0 : far;
    right = !right;
    y.style.translate = to + 'px';
    y.animate([{ translate: from + 'px', rotate: '0deg' }, { translate: to + 'px', rotate: (to > from ? 1 : -1) * 720 + 'deg' }], { duration: 900, easing: 'cubic-bezier(.3,.6,.4,1)' });
    line.style.left = home + w / 2 + 'px';
    line.style.width = to + 'px';
    line.animate([{ width: from + 'px' }, { width: to + 'px' }], { duration: 900, easing: 'cubic-bezier(.3,.6,.4,1)' });
    sfx.boing(2);
    const cats = [...fam.querySelectorAll('.fig:not(.sleep)')].filter(f => f._person.kind === 'cat' && !f._drag);
    const cat = cats[turn++ % (cats.length || 1)];
    if (!cat) { api.later(() => { busy = false; }, 950); return; }
    // katten springer till nystanet: ställ den bredvid, närmare betraktaren
    const cr = cat.getBoundingClientRect(), rr = room.getBoundingClientRect(), o = { ...cat._p };
    const goal = home + to + (to > from ? -cr.width * .75 : w + cr.width * .05) + rr.left;
    const p = { x: o.x + goal - cr.left, y: Math.min(room.clientHeight * .1, o.y + (rr.bottom - y.offsetHeight * .3 - cr.bottom) * .55) };
    api.later(() => {
      if (cat._drag || cat.classList.contains('sleep')) return;
      call(cat._person)();
      cat._p = p;
      api.setT(cat, p);
      cat.style.zIndex = 30;
      const H = room.clientHeight * .035, ghost = cat._person.ghost; // spökkatten skuttar inte, han svävar dit i en båge
      const way = ghost ? Array.from({ length: 9 }, (_, i) => [i / 8, Math.sin(Math.PI * i / 8) * H * 2]) : [[0, 0], [.2, H], [.4, 0], [.6, H], [.8, 0], [.9, H], [1, 0]];
      cat.animate(way.map(([k, up]) => ({ translate: `${o.x + (p.x - o.x) * k}px ${o.y + (p.y - o.y) * k - up}px` })), { duration: 800, easing: ghost ? 'ease-in-out' : 'linear' });
    }, 250);
    api.later(() => { api.restart(cat, 'jump'); hearts(...mid(cat, 0)); say(cat._person.name + ' leker med garnet!', null, true); }, 1150);
    api.later(() => { busy = false; }, 1500);
  });
}

// ---------- Godisautomaten (Josefin och Jonatan): vrid fram en godiskula och dra den till någons mun ----------
const GUM = ['#ff5a5a', '#ffd23f', '#5ccf6a', '#4d96ff', '#ff7ab8', '#ff9f1c', '#b57bff'];
// godis är ett neutrumord: "rött godis", "blått godis"
const NEUTER = { Röd: 'Rött', Blå: 'Blått', Gul: 'Gult', Grön: 'Grönt', Turkos: 'Turkost' };
const ballSVG = c => `<svg viewBox="0 0 50 50" ${NS}><circle cx="25" cy="25" r="22" fill="${c}"/><path d="M8 32 Q25 48 42 32 Q40 47 25 47 Q10 47 8 32Z" fill="#000" opacity=".1"/><ellipse cx="18" cy="16" rx="7" ry="5" fill="#fff" opacity=".65" transform="rotate(-30 18 16)"/></svg>`;
const gumSVG = () => `<svg viewBox="0 0 110 152" ${NS} overflow="visible"><defs><clipPath id="gmc"><circle cx="55" cy="50" r="41"/></clipPath></defs><ellipse cx="55" cy="148" rx="40" ry="4" fill="rgba(0,0,0,.18)"/>
  <path d="M27 142 L34 94 H76 L83 142 Q83 147 78 147 H32 Q27 147 27 142Z" fill="#e8483c"/><path d="M34 98 L30 140" stroke="#fff" stroke-width="4" opacity=".3" stroke-linecap="round"/>
  <circle cx="55" cy="50" r="43" fill="#eaf8ff" stroke="#b9dbea" stroke-width="3"/>
  <g clip-path="url(#gmc)">${[[24, 84], [41, 88], [58, 89], [74, 86], [88, 78], [30, 70], [46, 73], [62, 74], [78, 70], [20, 66], [38, 58], [54, 59], [70, 58], [86, 62], [28, 50], [62, 45], [46, 45], [78, 47]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="9" fill="${GUM[(i * 3) % GUM.length]}"/><circle cx="${x - 3}" cy="${y - 3}" r="2.4" fill="#fff" opacity=".6"/>`).join('')}</g>
  <path d="M24 36 Q30 20 46 15" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>
  <path d="M36 12 Q55 -4 74 12Z" fill="#c93529"/><circle cx="55" cy="2" r="5" fill="#ffd23f"/><rect x="25" y="88" width="60" height="13" rx="6" fill="#c93529"/>
  <g class="gm-knob"><circle cx="55" cy="114" r="11" fill="#ffd23f" stroke="#e0a800" stroke-width="2"/><rect x="51.500" y="105" width="7" height="18" rx="3.500" fill="#e0a800"/></g>
  <path d="M42 130 H68 V139 Q68 144 63 144 H47 Q42 144 42 139Z" fill="#6b1d16"/></svg>`;
function gumball(room, fam, api) {
  const g = api.el('gum', gumSVG(), 'button');
  g.setAttribute('aria-label', 'Godisautomat');
  room.append(g);
  let k = 0, last = null;
  g.addEventListener('tap', () => {
    const c = last = pick(GUM.filter(x => x !== last));
    api.restart(g, 'turn');
    sfx.click(); api.later(() => sfx.click(), 120);
    // fyra platser på golvet; ligger det redan en kula där byts den ut
    const slot = k++ % 4;
    room.querySelectorAll(`.candy[data-slot="${slot}"]`).forEach(x => x.remove());
    const b = api.el('candy', ballSVG(c), 'button');
    b.dataset.slot = slot;
    b.setAttribute('aria-label', 'Godis');
    room.append(b);
    const gr = g.getBoundingClientRect(), br = b.getBoundingClientRect();
    const dx = gr.left + gr.width / 2 - br.left - br.width / 2, dy = gr.top + gr.height * .9 - br.top - br.height / 2;
    b.animate([{ translate: `${dx}px ${dy}px`, scale: .3, rotate: '0deg' }, { translate: `${dx * .75}px ${br.height * .1}px`, scale: 1, rotate: `${dx > 0 ? -120 : 120}deg`, offset: .4 }, { translate: '0px 0px', scale: 1, rotate: `${dx > 0 ? -360 : 360}deg` }], { duration: 750, delay: 180, easing: 'ease-out', fill: 'backwards' });
    api.later(() => sfx.pop(slot + 2), 200);
    const name = colorName(c);
    api.later(() => say((NEUTER[name] || name) + ' godis!', null, true), 450);
    b.addEventListener('pointerdown', e => {
      b.style.visibility = 'hidden';
      api.carry(e, ballSVG(c), 'carry-napp', p => { b.remove(); api.eat(p); }, () => { b.style.visibility = ''; });
    });
  });
}

// ---------- Spökhuset: en spindel i en tråd, och tavlan som följer en med blicken ----------
const portraitSVG = () => `<svg viewBox="0 0 90 110" ${NS}><defs><clipPath id="gpc"><ellipse cx="45" cy="55" rx="34" ry="44"/></clipPath></defs><ellipse cx="45" cy="55" rx="44" ry="54" fill="#d6a645"/><ellipse cx="45" cy="55" rx="39" ry="49" fill="#b5852a"/><ellipse cx="45" cy="55" rx="34" ry="44" fill="#54448a"/>
  <g clip-path="url(#gpc)"><path d="M20 104 V58 Q20 34 45 34 Q70 34 70 58 V104Z" fill="#f1ecff"/><path d="M45 88 L33 82 V95Z M45 88 L57 82 V95Z" fill="#ff6f9a"/><circle cx="45" cy="88" r="3" fill="#ffd23f"/></g>
  <rect x="31" y="14" width="28" height="20" rx="3" fill="#2a2038"/><rect x="31" y="26" width="28" height="6" fill="#ff8fab"/><rect x="22" y="31" width="46" height="6" rx="3" fill="#2a2038"/>
  <g fill="#fff" stroke="#cfc3ee" stroke-width="1.5"><ellipse cx="35" cy="54" rx="8" ry="9"/><ellipse cx="55" cy="54" rx="8" ry="9"/></g><g class="g-look" fill="#2a2038"><circle cx="35" cy="55" r="4.2"/><circle cx="55" cy="55" r="4.2"/></g>
  <path d="M45 69 Q36 62 27 70 Q36 79 45 71 Q54 79 63 70 Q54 62 45 69Z" fill="#6b4a33"/><circle cx="26" cy="64" r="4" fill="#ff9db4" opacity=".6"/><circle cx="64" cy="64" r="4" fill="#ff9db4" opacity=".6"/></svg>`;
const spiderSVG = () => `<svg viewBox="0 0 90 260" ${NS} overflow="visible"><path d="M45 -260 V196" stroke="#fff" stroke-width="2.4" opacity=".85"/>
  <g fill="none" stroke="#3a2f58" stroke-width="4.4" stroke-linecap="round"><g class="sp-l"><path d="M34 208 Q18 196 8 206"/><path d="M32 216 Q14 210 4 224"/><path d="M34 224 Q18 226 10 242"/><path d="M38 230 Q28 238 26 252"/></g><g class="sp-r"><path d="M56 208 Q72 196 82 206"/><path d="M58 216 Q76 210 86 224"/><path d="M56 224 Q72 226 80 242"/><path d="M52 230 Q62 238 64 252"/></g></g>
  <circle cx="45" cy="216" r="21" fill="#4d3f78"/><ellipse cx="37" cy="206" rx="7" ry="5" fill="#fff" opacity=".18"/>
  <circle cx="37" cy="213" r="7" fill="#fff"/><circle cx="53" cy="213" r="7" fill="#fff"/><circle cx="38" cy="215" r="3.8" fill="#1d1630"/><circle cx="52" cy="215" r="3.8" fill="#1d1630"/><circle cx="39.300" cy="213.500" r="1.200" fill="#fff"/><circle cx="53.300" cy="213.500" r="1.200" fill="#fff"/>
  <path d="M38 225 Q45 232 52 225" stroke="#fff" stroke-width="2.600" fill="none" stroke-linecap="round"/><circle cx="30" cy="222" r="3" fill="#ff8fab" opacity=".7"/><circle cx="60" cy="222" r="3" fill="#ff8fab" opacity=".7"/></svg>`;
function spider(room, fam, api) {
  const s = api.el('spider rt-wall', spiderSVG(), 'button'), pic = api.el('g-pic rt-wall', portraitSVG(), 'button');
  s.setAttribute('aria-label', 'Spindel');
  pic.setAttribute('aria-label', 'Tavla');
  room.append(pic, s);
  let busy = false;
  s.addEventListener('tap', () => {
    if (busy) return;
    busy = true;
    say('Spindel!', null, true);
    sfx.boing(7);
    // klättrar kvickt upp och hissar sig sakta ner igen
    s.classList.add('climb');
    s.animate([{ translate: '0px 0px' }, { translate: '0px 3%', offset: .06 }, { translate: '0px -62%', offset: .25 }, { translate: '0px -62%', offset: .42 }, { translate: '0px 5%', offset: .92 }, { translate: '0px 0px' }], { duration: 2800, easing: 'ease-in-out' });
    api.later(() => sfx.giggle(), 1500);
    api.later(() => { s.classList.remove('climb'); busy = false; }, 2800);
  });
  pic.addEventListener('tap', () => {
    api.restart(pic, 'boo');
    sfx.boo();
    say('Bu!', null, true);
    const [x, y] = mid(pic, .2);
    burst(x, y, { n: 12, r: 90, colors: ['#fff', '#ffe066', '#c9b6ff', '#ff9ec4'] });
  });
}

const TOYS = { victor: train, nova: starLamp, gbg: blocks, mormor: cuckoo, farmor: aquarium, tyringe: yarn, tyringe2: gumball, ghost: spider };
export function addToy(id, room, fam, api) {
  if (TOYS[id]) TOYS[id](room, fam, api);
}

// ---------- Sakerna i rummet svarar också på tryck (men inte ytor som väggar, golv och mattor) ----------
const PICTURE = { nova: '🌈', victor: '🌙', gbg: '⛵', tyringe: '🐄', tyringe2: '🍭' };
const VISITORS = [[() => birdSVG(), 'tweet'], ['🦋', 'pling'], ['🐝', 'pling'], ['🐿️', 'rustle']], NIGHT_VISITORS = [['🦇', 'yip'], ['🦉', 'cuckoo']];
const CHAIN = [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2]; // vimplarna: upp och ner för skalan
const FEATHER = '<svg viewBox="0 0 40 40"><path d="M9 32 Q6 14 30 5 Q37 20 20 29 Q14 32 9 32Z" fill="#fff" stroke="#cdd6e4" stroke-width="1.6" stroke-linejoin="round"/><path d="M4 37 Q12 24 27 11" stroke="#b9c5d6" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>';
export function react(room, id, api) {
  const on = (sel, fn, cls = 'rt-shake') => room.querySelectorAll(sel).forEach(e => e.addEventListener('tap', ev => { cls && api.restart(e, cls); fn(ev.detail.x, ev.detail.y, e, ev); }));
  const hop = (els, gap = 70) => els.forEach((f, i) => api.later(() => { f.animate([{ transform: 'none' }, { transform: 'translateY(-34%) rotate(-6deg)' }, { transform: 'none' }, { transform: 'translateY(-10%)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' }); sfx.pop(i + 1); }, i * gap));
  on('.frame', (x, y) => { sfx.pling(4); api.flyer(PICTURE[id] || '⭐', x, y, { dy: -80, size: 7, dur: 1700 }); });
  on('.plant', (x, y) => { sfx.rustle(); api.flyer(pick(['🌸', '🌼', '🦋', '🌷']), x, y - 20, { dy: -90, size: 5, dur: 1800 }); });
  on('.vase', (x, y) => { sfx.pling(6); api.flyer(pick(['🌸', '🌼', '🌹', '🐝']), x, y - 20, { dy: -90, size: 5, dur: 1800 }); });
  on('.bookshelf', (x, y) => { sfx.pop(2); api.flyer(pick(['📕', '📗', '📘', '📙']), x, y, { dy: -90, size: 7, dur: 1800 }); say('Bok'); });
  // fönstret: någon tittar förbi (på natten en uggla eller en fladdermus)
  const late = () => room.matches('.t-ghost, .t-lounge, .dark') || document.body.classList.contains('night');
  let seen = -1;
  on('.window', (x, y) => { const v = late() ? NIGHT_VISITORS : VISITORS; seen = (seen + 1) % v.length; sfx[v[seen][1]](5); const who = v[seen][0]; api.flyer(who.call ? who() : who, x, y, { dy: -30, size: 7 }); }, '');
  // sängen gungar till och det yr fjädrar ur kudden
  on('.bed', () => {
    const b = room.querySelector('.blanket');
    b && api.restart(b, 'bounce');
    sfx.boing(1); api.later(() => sfx.boing(4), 170);
    const r = room.querySelector('.bed').getBoundingClientRect();
    for (let i = 0; i < 4; i++) api.later(() => api.flyer(FEATHER, r.left + r.width * (.14 + i * .08), r.top + r.height * .4, { dx: (i - 1.5) * r.width * .3, dy: -26 - i * 5, size: 3.6, dur: 1700 }), i * 90);
  }, 'bounce');
  // varje vimpel har sin egen ton
  on('.bunting .vp', (x, y, e) => sfx.note(CHAIN[e.dataset.i] || 0), 'swing');
  // hyllan: maten hoppar (bara när man träffar själva hyllan, inte luften ovanför)
  on('.shelf > svg', (x, y, e, ev) => { if (ev.target === e) return; sfx.boing(0); hop([...room.querySelectorAll('.shelf > button')]); }, '');
  on('.cobweb', (x, y) => { sfx.pling(7); api.flyer('🕷️', x, y, { dx: -90, dy: 22, size: 4, dur: 1500 }); });
  // Hohos ovanvåning: tavlan, fåtöljen och bordet
  on('.lg-pic', (x, y) => { sfx.yum(); api.flyer('❤️', x, y, { dy: -50, size: 6, dur: 1600 }); });
  on('.lg-chair', () => {
    sfx.boing(0); api.restart(room.querySelector('.lg-chair-front'), 'bounce');
    const f = room.querySelector('.fig'); f && api.later(() => { api.restart(f, 'jump'); sfx.giggle(); }, 120);
  }, 'bounce');
  on('.lg-table > svg', (x, y, e, ev) => { if (ev.target === e) return; sfx.boing(0); hop([...room.querySelectorAll('.lg-snack')], 60); }, '');
  // källaren: raketen lyfter från affischen
  on('.posterc', (x, y) => { sfx.vroom(); api.flyer('🚀', x, y, { dx: 60, dy: -80, size: 7, dur: 1800 }); });
}
