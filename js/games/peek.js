// Tittut i skogen: djur och några ur familjen gömmer sig bakom buskarna. Tryck på en buske – tittut! Rösten säger vem det är.
// Högre nivåer: fler buskar, och bakom några finns bara en fjäril.
import { sfx } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say } from '../extras.js';
import { personSVG } from '../art.js';
import { scene, at, toned, hill, tree, cloud, sun, meadow } from '../scenes.js';
import { who } from '../crew.js';
import { face, pic } from '../pics.js';

const ANIMALS = [
  { k: 'fox', a: 'En räv', snd: () => sfx.yip() }, { k: 'rabbit', a: 'En kanin', snd: () => sfx.boing(3) },
  { k: 'hedgehog', a: 'En igelkott', snd: () => sfx.rustle() }, { k: 'owl', a: 'En uggla', snd: () => sfx.tweet() },
  { k: 'squirrel', a: 'En ekorre', snd: () => sfx.giggle() }, { k: 'bear', a: 'En björn', snd: () => sfx.roar() },
  { k: 'frog', a: 'En groda', snd: () => sfx.boing(1) }, { k: 'deer', a: 'Ett rådjur', snd: () => sfx.neigh() }
];
// de i familjen som gömmer sig ibland (hundarna och katterna också)
const FAMILY = ['Pappa', 'Mamma', 'Nova', 'Mormor', 'Morfar', 'Farmor', 'Farfar', 'Kåda', 'Echo', 'Evelin', 'Hoho', 'Bamse'];
const person = name => ({ who: name, a: name, snd: () => ['Kåda', 'Echo'].includes(name) ? sfx.bark() : name === 'Bamse' ? sfx.meow() : sfx.giggle() });
const bushSVG = ([d, m, l], k) => `<svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg" overflow="visible">
  <ellipse cx="100" cy="146" rx="96" ry="7" fill="#143a1c" opacity=".25"/>
  <g class="pk-leaves"><circle cx="46" cy="98" r="46" fill="${d}"/><circle cx="154" cy="98" r="46" fill="${d}"/><circle cx="100" cy="74" r="58" fill="${d}"/><path d="M40 110 H160 V146 H40Z" fill="${d}"/>
  <circle cx="50" cy="104" r="40" fill="${m}"/><circle cx="150" cy="104" r="40" fill="${m}"/><circle cx="100" cy="82" r="53" fill="${m}"/><path d="M50 106 H150 V145 Q100 150 50 145Z" fill="${m}"/>
  <circle cx="76" cy="60" r="21" fill="${l}" opacity=".55"/><circle cx="38" cy="90" r="16" fill="${l}" opacity=".5"/><circle cx="142" cy="88" r="17" fill="${l}" opacity=".45"/>
  ${[[96, 48, 20], [124, 66, -30], [62, 92, 40], [92, 100, -15], [126, 112, 25], [44, 124, -35], [160, 122, 12], [80, 130, 30], [108, 84, 60]].map(([x, y, a]) => `<path d="M-9 0 Q0 -8 9 0 Q0 8 -9 0Z" transform="translate(${x} ${y}) rotate(${a})" fill="${l}" opacity=".75"/>`).join('')}
  ${[[56, 74], [118, 46], [150, 78], [84, 116], [134, 132], [30, 112]].map(([x, y], i) => (i + k) % 2 ? `<g fill="#fff">${[0, 72, 144, 216, 288].map(a => `<circle cx="${(x + 4.4 * Math.cos(a * .01745)).toFixed(1)}" cy="${(y + 4.4 * Math.sin(a * .01745)).toFixed(1)}" r="3.6"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="2.8" fill="#ffc93c"/>` : `<circle cx="${x}" cy="${y}" r="5" fill="#ff5d7d"/><circle cx="${x - 1.6}" cy="${y - 1.8}" r="1.5" fill="#fff" opacity=".8"/>`).join('')}</g></svg>`;
const SHADES = [['#36803a', '#4c9f45', '#8fd46c'], ['#3c8a46', '#56ab4f', '#a3dd80'], ['#2f7a45', '#459a55', '#83d08a']];

// Skogen: granar långt bort i diset, större träd närmare och en glänta med stig, svampar och blommor
function forest(W, H) {
  const u = H / 100, land = W > H, hz = H * .56, far = hill(W, H, hz - 5 * u, 2.4 * u, 1.4, .8, ['#bfe5c0', '#a2d6a4']), near = hill(W, H, hz, 1.2 * u, 1.8, 2.6, ['#93d58a', '#6fbf6a']);
  const back = Array.from({ length: Math.round(W / (9 * u)) + 1 }, (_, i) => { const x = i * 9 * u + (i % 3) * 2 * u; return `<g opacity=".5">${tree(x, far.at(x) + 1.5 * u, (24 + i * 7 % 9) * u, 3)}</g>`; }).join('');
  const T = land ? [[.02, 46, 1], [.13, 34, 3], [.25, 40, 0], [.4, 31, 3], [.53, 37, 1], [.645, 33, 3], [.76, 38, 0], [.88, 34, 3], [.985, 47, 1]] : [[.02, 40, 1], [.23, 30, 3], [.45, 34, 0], [.66, 30, 3], [.84, 34, 1], [1, 42, 0]];
  const shroom = (x, y, k) => at(pic('mushroom'), Math.max(u, Math.min(W - (k + 1) * u, W * x - k * u / 2)), y - k * u, k * u, k * u);
  return toned(0, 0, W, hz + 4 * u, ['#a9dcff', '#f0fae6']) + sun(W * (land ? .6 : .36), H * (land ? .13 : .13), 5.6 * u) + cloud(W * (land ? .31 : .72), H * .16, 20 * u, .9) + cloud(W * .84, H * .22, 16 * u, .8)
    + far.svg + back + near.svg + T.map(([x, h, v]) => tree(W * x, near.at(W * x) + 2 * u, h * u, v)).join('')
    + `<path d="M${W * .46} ${hz + 1.5 * u} Q${W * .56} ${H * .68} ${W * .4} ${H * .8} Q${W * .28} ${H * .9} ${W * .34} ${H} H${W * .74} Q${W * .58} ${H * .88} ${W * .62} ${H * .78} Q${W * .66} ${H * .66} ${W * .5} ${hz + 1.5 * u}Z" fill="#eed9a8" opacity=".85"/>`
    + meadow(W * .01, W * .99, H * .63, H * .995, land ? 46 : 64, u) + shroom(.045, H * .97, 9) + shroom(land ? .085 : .15, H * .985, 6) + (land ? shroom(.955, H * .72, 6.5) : '');
}
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const BUSHES = [2, 3, 3, 4, 4, 5][lv], EMPTY = [0, 0, 1, 1, 2, 2][lv];
  // en eller två ur familjen, resten djur
  const n = BUSHES - EMPTY, kin = shuffle(FAMILY.slice()).slice(0, lv < 2 ? 1 : 2).slice(0, n - 1).map(person);
  const hidden = [...kin, ...shuffle(ANIMALS.slice()).slice(0, n - kin.length)];
  const slots = shuffle([...hidden, ...Array(EMPTY).fill(null)]);
  root.classList.add('peek-game');
  root.innerHTML = '<div class="pk-row"></div>';
  scene(root, forest);
  const row = root.querySelector('.pk-row');
  const two = BUSHES > 3 && innerHeight > innerWidth; // stående skärm: två rader med större buskar
  if (two) row.classList.add('two');
  row.style.setProperty('--n', two ? Math.ceil(BUSHES / 2) : BUSHES);
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  let found = 0, done = false;

  slots.forEach((an, i) => {
    const b = document.createElement('button');
    b.className = 'pk-bush';
    b.setAttribute('aria-label', 'Buske');
    b.style.animationDelay = i * .09 + 's';
    b.innerHTML = `<span class="pk-who${an ? '' : ' fly'}">${!an ? pic('butterfly') : an.who ? personSVG(who(an.who), { head: true }) : face(an.k)}</span>${bushSVG(SHADES[i % SHADES.length], i)}`;
    b.addEventListener('tap', () => open(b, an));
    row.append(b);
  });

  function open(b, an) {
    if (done || b.classList.contains('open')) return;
    b.classList.add('open');
    sfx.rustle();
    const r = b.getBoundingClientRect();
    if (!an) {
      later(() => { say('Ingen här! En fjäril.', null, true); sfx.tweet(); }, 300);
      return;
    }
    later(() => {
      an.snd();
      burst(r.left + r.width / 2, r.top + r.height * .2, { n: 14, r: r.width * .5 });
      say('Tittut! ' + an.a + '!', null, true);
      sfx.pling(found + 2);
    }, 250);
    found++;
    if (found >= hidden.length) {
      done = true;
      later(() => { hearts(innerWidth / 2, innerHeight * .4); say('Du hittade alla!', null, true); }, 1300);
      later(() => ctx.win({ exit: true }), 1900);
    }
  }

  later(() => say(BUSHES - EMPTY === 1 ? 'Vem gömmer sig?' : 'Vilka gömmer sig i buskarna?', null, true), 500);
  return () => timers.forEach(clearTimeout);
}
