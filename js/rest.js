// Viloläget: rör ingen skärmen på två minuter mörknar den och spelet stannar helt. Inget hörs, inget rör sig och inget räknar.
// En webbsida kan inte släcka iPaden, det gör iPadens egen inställning (Lås automatiskt). Men här finns inget kvar som håller den i gång.
// Ett tryck väcker spelet precis där det var, och just det trycket gör inget annat i spelet.
// Spelet stannar också när iPaden låses eller när man går till hemskärmen. Annars kommer tomten, planet och regnet på en gång när man är tillbaka.
//
// Därför går alla klockor i spelet (setTimeout, setInterval, requestAnimationFrame) genom den här filen, och den måste laddas först i main.js.
import { audio, unlock, halt } from './audio.js';
import { hush } from './voice.js';
import { darkTop } from './top.js';

const LIMIT = 120000, DIM = 6000; // ms utan beröring innan det mörknar, och hur lång tid det tar

// ---------- Klockorna ----------
const real = { set: setTimeout.bind(window), clear: clearTimeout.bind(window), frame: requestAnimationFrame.bind(window), unframe: cancelAnimationFrame.bind(window) };
const clocks = new Map(), frames = new Map();
let nr = 0, stopped = false;

function start(id, c) {
  c.due = performance.now() + c.left;
  c.h = real.set(() => {
    if (c.every == null) clocks.delete(id);
    else { c.left = Math.max(0, c.due + c.every - performance.now()); start(id, c); }
    c.fn(...c.args);
  }, c.left);
}
function add(fn, ms, args, every) {
  const id = ++nr, c = { fn, args, every, left: Math.max(0, +ms || 0) };
  clocks.set(id, c);
  if (!stopped) start(id, c);
  return id;
}
const ask = (id, c) => { c.h = real.frame(t => { frames.delete(id); c.fn(t); }); };

window.setTimeout = (fn, ms, ...args) => add(fn, ms, args);
window.setInterval = (fn, ms, ...args) => add(fn, ms, args, Math.max(4, +ms || 0));
window.clearTimeout = window.clearInterval = id => { const c = clocks.get(id); if (c) { real.clear(c.h); clocks.delete(id); } };
window.requestAnimationFrame = fn => { const id = ++nr, c = { fn }; frames.set(id, c); if (!stopped) ask(id, c); return id; };
window.cancelAnimationFrame = id => { const c = frames.get(id); if (c) { real.unframe(c.h); frames.delete(id); } };

// ---------- Stanna och fortsätta ----------
const held = []; // skriptens egna rörelser som väntar (css-rörelserna stannar av klassen rest)
function stop() {
  if (stopped) return;
  stopped = true;
  const t = performance.now();
  clocks.forEach(c => { real.clear(c.h); c.left = Math.max(0, c.due - t); });
  frames.forEach(c => real.unframe(c.h));
  for (const a of document.getAnimations()) {
    if (a instanceof CSSAnimation || a instanceof CSSTransition || a.playState !== 'running') continue;
    a.pause();
    held.push(a);
  }
  document.documentElement.classList.add('rest');
  hush(0);
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  halt();
}
function go() {
  if (!stopped) return;
  stopped = false;
  document.documentElement.classList.remove('rest');
  held.splice(0).forEach(a => a.play());
  clocks.forEach((c, id) => start(id, c));
  frames.forEach((c, id) => ask(id, c));
  if (audio()) unlock();
}

// ---------- Mörkret ----------
const box = document.createElement('div');
box.id = 'rest';
box.setAttribute('aria-hidden', 'true');
box.innerHTML = `<svg viewBox="0 0 200 200"><g fill="none" stroke="#dfe4ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 74 h15 l-15 17 h15"/><path d="M8 42 h11 l-11 13 h11" opacity=".7"/></g>
  <circle cx="98" cy="122" r="58" fill="#f4dc8e"/><g fill="#e6c973"><circle cx="66" cy="152" r="8"/><circle cx="128" cy="156" r="6"/><circle cx="102" cy="168" r="4.5"/></g>
  <g fill="#efae93"><ellipse cx="68" cy="134" rx="9" ry="5.5"/><ellipse cx="128" cy="134" rx="9" ry="5.5"/></g>
  <path d="M70 118 q9 9 18 0 M108 118 q9 9 18 0 M91 138 q7 7 14 0" fill="none" stroke="#6b5426" stroke-width="4.6" stroke-linecap="round"/>
  <path d="M46 92 C54 44 104 24 142 42 C168 55 180 84 178 112 C168 90 158 82 146 86 C114 66 80 68 46 92Z" fill="#7186dc"/><path d="M142 42 C168 55 180 84 178 112 C168 90 158 82 146 86 C150 68 150 54 142 42Z" fill="#5c70c4"/>
  <path d="M46 94 C76 68 118 68 150 92" fill="none" stroke="#f3f5ff" stroke-width="15" stroke-linecap="round"/><circle cx="178" cy="117" r="11" fill="#f3f5ff"/></svg>`;
document.body.append(box);

let last = performance.now(), dark = 0, timer = 0; // dark: 0 vaken, 1 håller på att mörkna, 2 vilar
function watch(ms) {
  real.clear(timer);
  timer = real.set(() => { const left = last + LIMIT - performance.now(); if (left > 0) watch(left); else dim(); }, ms);
}
function dim() {
  real.clear(timer);
  dark = 1;
  box.className = 'dim';
  darkTop(true, DIM, 'ease-in');
  timer = real.set(() => { dark = 2; box.className = 'dim dark'; stop(); }, DIM);
}
function wake() {
  last = performance.now();
  if (dark) { dark = 0; box.className = ''; darkTop(false, 350, 'ease'); }
  go();
  watch(LIMIT);
}

for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'keydown', 'wheel']) addEventListener(ev, e => {
  last = performance.now();
  if (dark === 2) e.stopPropagation(); // trycket som väcker ska inte träffa något i spelet
  if (dark) wake();
}, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => document.hidden ? stop() : wake());
watch(LIMIT);

if (location.hostname === 'localhost') window.__rest = { dim, wake, real, state: () => ({ dark, stopped, clocks: clocks.size, frames: frames.size, held: held.length }) };
