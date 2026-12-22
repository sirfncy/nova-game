// Tittut i skogen: djur gömmer sig bakom buskarna. Tryck på en buske – tittut! Rösten säger vilket djur det är.
// Högre nivåer: fler buskar, och bakom några finns bara en fjäril.
import { sfx } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say } from '../extras.js';
import { treeSVG, flowersSVG } from '../art.js';

const ANIMALS = [
  { name: 'Räv', a: 'en räv', e: '🦊', snd: () => sfx.yip() }, { name: 'Kanin', a: 'en kanin', e: '🐰', snd: () => sfx.boing(3) },
  { name: 'Igelkott', a: 'en igelkott', e: '🦔', snd: () => sfx.rustle() }, { name: 'Uggla', a: 'en uggla', e: '🦉', snd: () => sfx.tweet() },
  { name: 'Ekorre', a: 'en ekorre', e: '🐿️', snd: () => sfx.giggle() }, { name: 'Björn', a: 'en björn', e: '🐻', snd: () => sfx.roar() },
  { name: 'Groda', a: 'en groda', e: '🐸', snd: () => sfx.boing(1) }, { name: 'Rådjur', a: 'ett rådjur', e: '🦌', snd: () => sfx.neigh() }
];
const bushSVG = (shade) => `<svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg" overflow="visible">
  <ellipse cx="100" cy="146" rx="92" ry="6" fill="rgba(0,0,0,.15)"/>
  <g class="pk-leaves"><circle cx="52" cy="96" r="48" fill="${shade[0]}"/><circle cx="148" cy="96" r="48" fill="${shade[0]}"/>
  <circle cx="100" cy="70" r="60" fill="${shade[1]}"/><circle cx="62" cy="112" r="34" fill="${shade[1]}"/><circle cx="138" cy="112" r="34" fill="${shade[1]}"/><path d="M62 112 H138 V146 H62Z" fill="${shade[1]}"/>
  <circle cx="84" cy="52" r="20" fill="${shade[2]}" opacity=".7"/><circle cx="56" cy="88" r="5" fill="#ff6b9a"/><circle cx="132" cy="58" r="5" fill="#ffd93d"/><circle cx="150" cy="104" r="5" fill="#ff6b9a"/></g></svg>`;
// skogen bakom: [plats i %, höjd i vh, sorts träd]
const WOODS = [[2, 36, 1], [14, 44, 3], [26, 33, 0], [38, 41, 3], [50, 34, 1], [62, 45, 3], [75, 35, 0], [87, 42, 3], [98, 36, 1]];
const SHADES = [['#3f8a37', '#4f9d3a', '#7cc95f'], ['#478f3c', '#5aa844', '#8fd46c'], ['#3b7f3a', '#4c9640', '#79c25e']];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const BUSHES = [2, 3, 3, 4, 4, 5][lv], EMPTY = [0, 0, 1, 1, 2, 2][lv];
  const hidden = shuffle(ANIMALS.slice()).slice(0, BUSHES - EMPTY);
  const slots = shuffle([...hidden, ...Array(EMPTY).fill(null)]);
  root.classList.add('peek-game');
  root.innerHTML = `<div class="pk-back">${WOODS.map(([x, h, v]) => `<i style="left:${x}%;height:${h}vh">${treeSVG(v)}</i>`).join('')}</div><div class="pk-flowers">${flowersSVG()}</div><div class="pk-flowers r">${flowersSVG()}</div><div class="pk-row"></div>`;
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
    b.innerHTML = `<span class="pk-who">${an ? an.e : '🦋'}</span>${bushSVG(SHADES[i % SHADES.length])}`;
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
      say('Tittut! ' + an.a[0].toUpperCase() + an.a.slice(1) + '!', null, true);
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
