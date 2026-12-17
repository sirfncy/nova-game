// Vilket djur låter så? Ett djurljud spelas – tryck på rätt djur. Rösten säger vad djuret heter.
// Fel djur gör sitt eget ljud och säger sitt namn (man lär sig ändå), sen spelas rätt ljud igen.
import { sfx, tone } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say } from '../extras.js';

const oink = () => { [0, 0.22].forEach(t => { tone(240, { at: t, dur: 0.14, type: 'square', vol: 0.09, to: 170 }); tone(480, { at: t, dur: 0.12, type: 'sawtooth', vol: 0.04, to: 300 }); }); };
const ANIMALS = [
  { id: 'ko', name: 'Ko', emoji: '🐮', snd: () => sfx.moo(), bg: '#e9f6ff' },
  { id: 'hund', name: 'Hund', emoji: '🐶', snd: () => sfx.bark(), bg: '#fff1dc' },
  { id: 'katt', name: 'Katt', emoji: '🐱', snd: () => sfx.meow(), bg: '#ffeef3' },
  { id: 'hast', name: 'Häst', emoji: '🐴', snd: () => sfx.neigh(), bg: '#f3ead9' },
  { id: 'fagel', name: 'Fågel', emoji: '🐦', snd: () => sfx.tweet(), bg: '#e4f4ff' },
  { id: 'anka', name: 'Anka', emoji: '🦆', snd: () => { sfx.quack(); setTimeout(() => sfx.quack(), 230); }, bg: '#fff9d6' },
  { id: 'far', name: 'Får', emoji: '🐑', snd: () => sfx.bleat(), bg: '#f2f2f2' },
  { id: 'lejon', name: 'Lejon', emoji: '🦁', snd: () => sfx.roar(), bg: '#fff0d4' },
  { id: 'gris', name: 'Gris', emoji: '🐷', snd: oink, bg: '#ffe6ee' },
  { id: 'spoke', name: 'Spöke', emoji: '👻', snd: () => sfx.boo(), bg: '#eee9ff' }
];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const CHOICES = [2, 2, 3, 3, 4, 4][lv], ROUNDS = [3, 4, 4, 5, 5, 5][lv];
  root.style.background = 'radial-gradient(circle at 50% 0%, #fffbe8, #d9f1ff 70%)';
  root.classList.add('snd-game');
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  let round = 0, target = null, busy = false, lastId = '';

  const ear = document.createElement('button');
  ear.className = 'snd-ear';
  ear.setAttribute('aria-label', 'Lyssna igen');
  ear.innerHTML = '<span>🔊</span>';
  root.append(ear);
  const row = document.createElement('div');
  row.className = 'snd-row';
  root.append(row);
  const dots = document.createElement('div');
  dots.className = 'snd-dots';
  root.append(dots);

  const play = () => { if (!target) return; ear.classList.remove('ring'); void ear.offsetWidth; ear.classList.add('ring'); target.snd(); };
  ear.addEventListener('tap', () => { if (!busy) play(); });

  function next() {
    if (round >= ROUNDS) { say('Bra lyssnat!', null, true); ctx.win({ exit: true }); return; }
    busy = false;
    dots.innerHTML = Array.from({ length: ROUNDS }, (_, i) => `<i class="${i < round ? 'on' : ''}"></i>`).join('');
    const pool = shuffle(ANIMALS.filter(a => a.id !== lastId));
    target = pool[0]; lastId = target.id;
    const choices = shuffle([target, ...pool.slice(1, CHOICES)]);
    row.innerHTML = '';
    row.style.setProperty('--n', CHOICES);
    choices.forEach((a, i) => {
      const c = document.createElement('button');
      c.className = 'snd-card';
      c.style.setProperty('--bg', a.bg);
      c.style.animationDelay = i * 0.08 + 's';
      c.setAttribute('aria-label', a.name);
      c.innerHTML = `<span>${a.emoji}</span>`;
      c.addEventListener('tap', e => pickCard(c, a, e));
      row.append(c);
    });
    later(() => say(round === 0 ? 'Vem låter så här?' : 'Lyssna!', () => later(play, 150), true), 500);
  }
  function pickCard(c, a, e) {
    if (busy) return;
    if (a === target) {
      busy = true;
      c.classList.add('right');
      row.querySelectorAll('.snd-card').forEach(o => o !== c && o.classList.add('fade'));
      a.snd();
      later(() => say(a.name + '!', null, true), 500);
      const r = c.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, { n: 18, r: r.width });
      hearts(r.left + r.width / 2, r.top);
      sfx.pling(round + 2);
      round++;
      later(next, 2300);
    } else {
      busy = true;
      c.classList.remove('wrong'); void c.offsetWidth; c.classList.add('wrong');
      a.snd();
      later(() => say(a.name, null, true), 450);
      later(() => { busy = false; play(); }, 1900);
    }
  }
  next();
  return () => { timers.forEach(clearTimeout); timers.clear(); if ('speechSynthesis' in window) speechSynthesis.cancel(); };
}
