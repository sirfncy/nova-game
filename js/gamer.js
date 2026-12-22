// Spelhörnan i källaren hos Josefin och Jonatan: skrivbordet med den stora skärmen, datorn man själv får spela på
// och Jonatan som sitter i gamingstolen och spelar. Han vänder sig om och vinkar ibland (och när man trycker på honom).
// Man kan dra honom ur stolen, ställa honom på golvet och sätta tillbaka honom igen.
// Alla mått i hörnan är i em, och 1em = figurernas höjd / 40 (se .nook i css/toys.css), så att han alltid passar i stolen.
import { sfx } from './audio.js';
import { burst, hearts } from './fx.js';
import { personSVG, rearPerson, darken } from './art.js';

// ---------- Spelen på skärmarna (rör sig av sig själva, animationerna finns i css/toys.css) ----------
// Det viktiga händer till höger: Jonatans huvud är framför skärmens nedre vänstra hörn.
const heart = x => `<path d="M${x} 9 q-3.6 -4.6 -5.6 -1 q-.6 3 5.6 6.6 q6.2 -3.6 5.6 -6.6 q-2 -3.6 -5.6 1z" fill="#ff5d73" stroke="#fff" stroke-width=".9"/>`;
const HUD = [124, 138, 152].map(heart).join('');
const tree = cls => `<g class="gs-tree ${cls}"><path d="M0 0 V9" stroke="#8a5a3b" stroke-width="3"/><circle cy="-5" r="8.5" fill="#3fa65a"/><circle cx="-3" cy="-8" r="3.4" fill="#63c46f"/></g>`;
const race = `<rect width="160" height="90" fill="#86d3ff"/><circle cx="62" cy="16" r="8" fill="#ffe27a"/><g fill="#fff"><ellipse cx="22" cy="17" rx="13" ry="4.4"/><ellipse cx="30" cy="13.6" rx="8" ry="4.6"/></g>
  <path d="M0 42 Q34 22 70 40 Q108 20 160 42 V60 H0Z" fill="#8ed99a"/><rect y="41" width="160" height="49" fill="#63c46f"/>
  <path d="M94 41 H106 L176 90 H24Z" fill="#6b7080"/><path d="M94 41 L24 90 M106 41 L176 90" stroke="#fff" stroke-width="2.4"/>
  <path class="gs-dash" d="M100 42 V94" stroke="#fff" stroke-width="3" stroke-dasharray="8 8" fill="none"/>${tree('')}${tree('b')}
  <g class="gs-car"><ellipse cx="100" cy="84" rx="23" ry="3.4" fill="#000" opacity=".22"/><rect x="80" y="73" width="9" height="11" rx="2.6" fill="#23242e"/><rect x="111" y="73" width="9" height="11" rx="2.6" fill="#23242e"/>
  <path d="M78 78 Q78 67 85 65 L89 56 Q90 53 94 53 H106 Q110 53 111 56 L115 65 Q122 67 122 78Z" fill="#ff4d4d"/><path d="M91 64 L94 56.6 H106 L109 64Z" fill="#cfeeff"/><rect x="82" y="69" width="9" height="4.4" rx="2.2" fill="#ffe27a"/><rect x="109" y="69" width="9" height="4.4" rx="2.2" fill="#ffe27a"/><path d="M95 65 H105 V78 H95Z" fill="#fff" opacity=".85"/></g>`;
const tile = x => `<g transform="translate(${x} 0)"><rect y="70" width="161" height="20" fill="#9a6a43"/><path d="M0 70 H161 V76 q-5 5 -10 0 t-10 0 t-10 0 t-10 0 t-10 0 t-10 0 t-10 0 t-10 0 t-10 0 t-10 0 t-10 0 t-10 0 t-10 0 t-10 0 t-10 0 t-11 0Z" fill="#6fcf5f"/>
  <rect x="138" y="55" width="15" height="15" rx="2.4" fill="#e8a552" stroke="#a9682a" stroke-width="1.6"/><path d="M142 59 l7 7 M149 59 l-7 7" stroke="#a9682a" stroke-width="1.6" stroke-linecap="round"/>
  ${[128, 145, 162].map((c, i) => `<circle cx="${c}" cy="${i === 1 ? 26 : 32}" r="4.4" fill="#ffd23f" stroke="#e6a800" stroke-width="1.4"/>`).join('')}</g>`;
const hop = `<rect width="160" height="90" fill="#a7e3ff"/><g fill="#fff"><ellipse cx="60" cy="18" rx="14" ry="4.6"/><ellipse cx="68" cy="14" rx="9" ry="5"/><ellipse cx="104" cy="27" rx="11" ry="3.6"/></g><path d="M0 70 Q28 38 60 60 Q92 34 124 58 Q144 46 160 58 V72 H0Z" fill="#9fe0a8"/>
  <g class="gs-run">${tile(0)}${tile(160)}</g>
  <g class="gs-jump"><path d="M87 62 Q77 58 80 48" stroke="#ec9a45" stroke-width="3.8" fill="none" stroke-linecap="round"/><path d="M90 66 v5 M95 67 v4 M100 67 v4 M104 66 v5" stroke="#d98633" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="97" cy="61" rx="11" ry="7.4" fill="#ec9a45"/>
  <path d="M99.6 49 L98.6 39.6 L106 44Z M108.4 44 L115 39 L115.6 48.6Z" fill="#ec9a45"/><circle cx="107.6" cy="52" r="9" fill="#ec9a45"/><path d="M104 44.4 v3.4 M107.6 43.8 v4 M111.2 44.4 v3.4" stroke="#c8681f" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="108" cy="56" rx="5" ry="3.6" fill="#fdebd3"/><circle cx="104.6" cy="51.4" r="1.5" fill="#2a221e"/><circle cx="111.4" cy="51.4" r="1.5" fill="#2a221e"/><path d="M106.2 56 q1.8 1.7 3.6 0" stroke="#7a3a1a" stroke-width="1" fill="none" stroke-linecap="round"/></g>`;
const dots = x => [[8, 12], [30, 40], [52, 70], [70, 22], [92, 82], [104, 10], [124, 60], [146, 30], [20, 80], [62, 50], [136, 78], [84, 34]].map(([a, b], i) => `<circle cx="${x + a}" cy="${b}" r="${i % 3 ? .9 : 1.5}" fill="#fff" opacity="${i % 2 ? .9 : .6}"/>`).join('');
const space = `<rect width="160" height="90" fill="#171c44"/><g class="gs-stars">${dots(0)}${dots(160)}</g><circle cx="36" cy="22" r="11" fill="#ffb36b"/><path d="M29 16 q6 4 13 1 M27 25 q8 4 17 0" stroke="#ff9b50" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M19 28 Q36 35 54 15" stroke="#ffe0b0" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <g class="gs-ship"><rect class="gs-shot" x="110" y="47" width="10" height="3.4" rx="1.7" fill="#ffe27a"/><path class="gs-fire" d="M71 48.6 Q60 41 53 48.6 Q60 56 71 48.6Z" fill="#ff9b2f"/><path d="M72 41 L63 32 H77 L88 40Z M72 56 L63 65 H77 L88 57Z" fill="#ff5d73"/><path d="M70 41 Q98 34 111 48.6 Q98 63 70 56Z" fill="#f4f6fb"/><path d="M70 41 Q74 48.6 70 56 L64 54 Q67 48.6 64 43Z" fill="#cdd3e4"/><circle cx="92" cy="48.4" r="5.4" fill="#7fe0ff" stroke="#9aa3bd" stroke-width="1.8"/></g>
  <g class="gs-ufo"><path d="M133 41 Q141.5 27 150 41Z" fill="#c9f6ff"/><ellipse cx="141.5" cy="43" rx="16" ry="5.6" fill="#7ddf74"/><circle cx="133" cy="43.6" r="1.6" fill="#fff"/><circle cx="141.5" cy="45" r="1.6" fill="#fff"/><circle cx="150" cy="43.6" r="1.6" fill="#fff"/></g>`;
const GAMES = [hop, race, space];
const screenSVG = k => `<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${GAMES[k]}${HUD}</svg>`;

// ---------- Stolen (samma ruta som en figur: 0 0 100 168, golvet vid y≈164) ----------
const SHELL = '#2f3242', DARK = '#212330', RED = '#ff5168';
const BASE = `<ellipse cx="50" cy="162" rx="40" ry="5" fill="#000" opacity=".16"/><path d="M50 150 L18 160 M50 150 L82 160 M50 150 L36 163 M50 150 L64 163" stroke="#565b70" stroke-width="5" stroke-linecap="round"/><rect x="45.5" y="136" width="9" height="16" rx="3" fill="#7b8198"/>${[[17, 161], [83, 161], [35, 164], [65, 164]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${DARK}"/>`).join('')}`;
const FRONT = `<path d="M27 38 Q29 25 50 25 Q71 25 73 38 L77 62 Q95 68 95 86 L88 140 H12 L5 86 Q5 68 23 62Z" fill="${SHELL}"/><path d="M23 62 Q9 67 8.5 86 L15 134 M77 62 Q91 67 91.5 86 L85 134" stroke="${RED}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M34 40 Q50 34 66 40 L72 132 H28Z" fill="#434759"/><rect x="33" y="42" width="34" height="13" rx="6.5" fill="${RED}"/><path d="M13 137 Q50 128 87 137 L85 149 Q50 156 15 149Z" fill="${SHELL}"/><path d="M15 147 Q50 154 85 147" stroke="${RED}" stroke-width="2.4" fill="none"/>`;
const ARMS = [2, 82].map(x => `<rect x="${x + 5}" y="129" width="6" height="16" rx="3" fill="${DARK}"/><rect x="${x}" y="125" width="16" height="6.5" rx="3.2" fill="${DARK}"/>`).join('');
const REAR = `<path d="M29 76 Q30 65 50 65 Q70 65 71 76 L75 90 Q95 95 94 112 L86 142 Q50 150 14 142 L6 112 Q5 95 25 90Z" fill="${SHELL}"/><path d="M25 90 Q9 95 10 112 L17.5 138 M75 90 Q91 95 90 112 L82.5 138" stroke="${RED}" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="36" y="70" width="28" height="9" rx="4.5" fill="${RED}"/>
  <path d="M50 96 l4.8 9.8 10.8 1.5 -7.8 7.6 1.9 10.7 -9.7 -5.1 -9.7 5.1 1.9 -10.7 -7.8 -7.6 10.8 -1.5z" fill="#ffd23f"/>`;
const wrap = (cls, inner) => `<svg class="${cls}" viewBox="0 0 100 168" xmlns="http://www.w3.org/2000/svg">${BASE}<g class="gm-turn">${inner}</g></svg>`;

// Sittande: överkroppen sänkt, låren bortklippta och knäna framför. Fungerar med alla kläder i garderoben.
const DROP = 22;
export function gamerSVG(p, face) {
  if (!face) return wrap('fig-svg', `${ARMS}<g transform="translate(0 ${DROP})">${rearPerson(p)}</g>${REAR}`);
  const body = personSVG({ ...p, pose: 'game' }).replace(/^\s*<svg[^>]*>|<\/svg>\s*$/g, '');
  const legs = p.legs || (p.outfit === 'dress' ? 'bare' : 'pants');
  const lap = p.outfit === 'dress' ? p.shirt : legs === 'bare' ? p.skin : p.pants || '#3d4a78', edge = darken(lap, .82);
  const knees = p.outfit === 'dress' || legs === 'skirt' ? `<path d="M28 131 Q50 126 72 131 L76 145 Q50 151 24 145Z" fill="${lap}"/><path d="M25 144 Q50 150 75 144" stroke="${edge}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`
    : [27.5, 51.5].map(x => `<rect x="${x}" y="129" width="21" height="18" rx="8.5" fill="${lap}"/><path d="M${x + 4} 145 Q${x + 10.5} 148 ${x + 17} 145" stroke="${edge}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`).join('');
  return wrap('fig-svg', `<clipPath id="gm-u"><rect x="-60" y="-90" width="220" height="203"/></clipPath><clipPath id="gm-l"><rect x="-60" y="140" width="220" height="40"/></clipPath>
    ${FRONT}${ARMS}<g clip-path="url(#gm-l)">${body}</g>${knees}<g transform="translate(0 ${DROP})"><g clip-path="url(#gm-u)">${body}</g></g>`);
}

// Handkontrollen (bubblar upp ur källarluckan så att man förstår att någon spelar där nere)
export const PAD = `<svg viewBox="0 0 60 40" xmlns="http://www.w3.org/2000/svg"><path d="M16 5 H44 Q54 5 56 16 L59 30 Q59 37 52 36 L42 27 H18 L8 36 Q1 37 1 30 L4 16 Q6 5 16 5Z" fill="#3b3f55" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><path d="M17 11 V20 M12.5 15.5 H21.5" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle cx="43" cy="11.5" r="2.3" fill="#7ddf74"/><circle cx="48" cy="16" r="2.3" fill="#ff5d73"/><circle cx="38.5" cy="16" r="2.3" fill="#4da3ff"/><circle cx="43" cy="20.5" r="2.3" fill="#ffd23f"/></svg>`;

const pc = (cls, k) => `<button class="pc ${cls}" data-k="${k}" aria-label="Datorspel"><span class="pc-body"><span class="pc-screen">${k < 0 ? '' : screenSVG(k)}</span></span><i class="pc-neck"></i><i class="pc-foot"></i></button>`;
export const nookHTML = () => `<div class="nook"><i class="nk-leg"></i><i class="nk-leg r"></i>${pc('pc1 on', 0)}${pc('pc2', -1)}<div class="nk-top"></div><i class="nk-kb"></i><i class="nk-kb k2"></i>
  <button class="gchair" aria-label="Stol">${wrap('', FRONT + ARMS)}</button></div>`;

// ---------- Kopplar ihop allt. api = { restart, setT, render(f), inRoom() } ----------
export function gamerCorner(room, fam, api) {
  const nook = room.querySelector('.nook'), chair = nook.querySelector('.gchair'), f = fam.querySelector('.fig');
  const big = nook.querySelector('.pc1');
  const show = (pc, k) => { pc.dataset.k = k; pc.classList.toggle('on', k >= 0); pc.querySelector('.pc-screen').innerHTML = k < 0 ? '' : screenSVG(k); };
  nook.querySelectorAll('.pc').forEach(pc => pc.addEventListener('tap', e => {
    let k = +pc.dataset.k + 1;
    if (k === GAMES.length) k = pc === big && f && f._sit ? 0 : -1; // Jonatans skärm är på så länge han spelar
    show(pc, k);
    if (k < 0) return sfx.click();
    sfx.pling(k * 2); setTimeout(() => sfx.pling(k * 2 + 4), 130);
    hearts(e.detail.x, e.detail.y);
  }));
  const wind = (svg, n, each, done) => { // stolen snurrar n halva varv, each() körs när den står på högkant
    const g = () => svg().querySelector('.gm-turn');
    g().animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: 95, easing: 'ease-in' }).onfinish = () => {
      if (!g()) return;
      each && each();
      g().animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 95, easing: 'ease-out' }).onfinish = () => { if (g()) n > 1 ? wind(svg, n - 1, each, done) : done && done(); };
    };
  };
  let spinning = false;
  chair.addEventListener('tap', () => { if (spinning) return; spinning = true; sfx.boing(3); wind(() => chair, 6, null, () => { spinning = false; }); });
  if (!f) return;

  let timer = 0, turning = false;
  const plan = (fn, ms) => { clearTimeout(timer); timer = setTimeout(() => { if (!f.isConnected || !f._sit) return; f._drag ? plan(fn, 1500) : fn(); }, ms); };
  const wave = () => { f.classList.add('wave'); setTimeout(() => f.classList.remove('wave'), 1700); };
  // vänd stolen mot oss (face) eller mot skärmen, gärna med några extra varv
  const turn = (face, laps, done) => {
    if (turning || !f._sit) return;
    const n = (face === f._face ? 0 : 1) + laps * 2;
    if (!n) return done && done();
    turning = true;
    wind(() => f, n, () => { if (f._sit) { f._face = !f._face; api.render(f); } }, () => { turning = false; done && done(); });
  };
  const play = () => turn(false, 0, () => plan(glance, 9000 + Math.random() * 6000));
  const glance = () => turn(true, 0, () => { wave(); plan(play, 2600); });
  const place = () => {
    f._p = { x: nook.offsetLeft + chair.offsetLeft + chair.offsetWidth / 2 - fam.offsetLeft - f.offsetLeft - f.offsetWidth / 2, y: nook.offsetTop + chair.offsetTop + chair.offsetHeight - fam.offsetTop - f.offsetTop - f.offsetHeight };
    api.setT(f, f._p);
  };
  const sit = () => {
    f._sit = f._face = true; turning = false;
    f.classList.add('sit'); chair.classList.add('taken'); f.style.zIndex = 6;
    if (!big.classList.contains('on')) show(big, 0);
    api.render(f); place(); plan(play, 4200);
  };
  f._stand = () => { clearTimeout(timer); f._sit = turning = false; f.classList.remove('sit', 'wave'); chair.classList.remove('taken'); api.render(f); };
  f._look = () => { turn(true, 0); plan(play, 4500); };
  f._spin = () => { // tryck: stolen snurrar runt så att man ser honom, han skrattar, vinkar och får poäng på skärmen
    if (turning) return;
    clearTimeout(timer);
    sfx.boing(4);
    turn(true, 2, () => {
      sfx.giggle(); wave(); plan(play, 5500);
      const r = f.getBoundingClientRect(), s = big.getBoundingClientRect();
      hearts(r.left + r.width / 2, r.top + r.height * .2);
      burst(s.left + s.width * .66, s.top + s.height * .4, { n: 14, r: s.width * .35, colors: ['#ffd23f', '#fff', '#7ddf74', '#ff5d73'] });
      [0, 90, 180].forEach((d, i) => setTimeout(() => sfx.pling(3 + i * 2), d));
    });
  };
  f._dropSit = () => { // släppt på stolen? då sätter han sig och spelar igen
    const c = chair.getBoundingClientRect(), r = f.getBoundingClientRect(), dx = Math.abs(r.left + r.width / 2 - c.left - c.width / 2), dy = Math.abs(r.bottom - c.bottom);
    if (dx > c.width * .55 || dy > c.height * .5) return false;
    sit(); sfx.boing(1); api.restart(f, 'jump');
    return true;
  };
  room._seat = () => { if (f._sit) place(); };
  // så stora figurer att skrivbordet får plats mellan trappan och väggen (74em brett, 1em = höjden / 40)
  room._maxFig = W => { const st = room.querySelector('.stairs'), l = (st ? st.offsetLeft + st.offsetWidth : 0) + W * .012; nook.style.left = l + 'px'; return (W * .985 - l) / 74 * 40; };
  sit();
}
