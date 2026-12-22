// Husen på gatan svarar på tryck även utanför dörren: i fönstren tittar någon i familjen ut och hejar,
// och skorstenen puffar. (Väggar och tak gör ingenting.) main.js anropar tapHouse när trycket inte träffade dörren.
// api = { restart, floatUp, isOut(namn) }
import { sfx } from './audio.js';
import { say, litTwin } from './extras.js';
import { personSVG } from './art.js';
import { who as dressed } from './crew.js';

const vh = n => innerHeight * n / 100;
const turn = {}; // husets id -> vems tur det är att titta ut
const VOICE = { dog: 'bark', cat: 'meow', ghost: 'boo' };

// fönstrets ruta på skärmen (data-w är mått i husbilden)
function boxOf(g) {
  const [x, y, w, h] = g.dataset.w.split(' ').map(Number), m = g.getScreenCTM();
  return { l: m.a * x + m.e, t: m.d * y + m.f, w: m.a * w, h: m.d * h };
}
const far = (b, x, y) => Math.hypot(Math.max(b.l - x, 0, x - b.l - b.w), Math.max(b.t - y, 0, y - b.t - b.h));

export function tapHouse(h, btn, x, y, api) {
  const [g, d] = [...btn.querySelectorAll('.hw')].map(g => [g, far(boxOf(g), x, y)]).sort((a, b) => a[1] - b[1])[0] || [];
  if (g && d < vh(2.5)) return lookOut(h, g, btn, api);
  const smoke = btn.querySelector('.smoke'), m = smoke && smoke.getScreenCTM();
  if (!m) return;
  const cx = m.a * smoke.firstElementChild.getAttribute('cx') + m.e, cy = m.f;
  if (Math.hypot(x - cx, y - cy - vh(2.5)) < vh(6)) [0, 260, 520].forEach((t, i) => setTimeout(() => { sfx.poof(); api.floatUp('☁️', cx + vh(i), cy - vh(1), 4.5 + i, 1700); }, t));
}

function lookOut(h, g, btn, api) {
  if (g._busy) return;
  g._busy = true;
  const b = boxOf(g), hi = (emoji, dx = .5) => api.floatUp(emoji, b.l + b.w * dx, b.t, 4.5, 1700);
  const twin = litTwin(btn.querySelector('svg'), g);
  if (g.firstElementChild) { // spökena i spökhusets fönster dyker ner och hoppar upp igen
    [g, twin].forEach(e => e && api.restart(e, 'dip'));
    setTimeout(() => { sfx.boo(); say('Bu!', null, true); hi('👻', .8); }, 420);
    setTimeout(() => { g.classList.remove('dip'); g._busy = false; }, 1300);
    return;
  }
  const home = [...h.family, ...(h.upstairs || []), ...(h.basement || [])].filter(p => !api.isOut(p.name));
  if (!home.length) { sfx.knock(); say('Ingen hemma!', null, true); setTimeout(() => { g._busy = false; }, 1200); return; }
  const n = turn[h.id] = (turn[h.id] || 0) + 1, p = home[(n - 1) % home.length];
  const [x, y, w, hh] = g.dataset.w.split(' ').map(Number), s = Math.min(w * .96, hh * 1.04);
  const who = `<svg x="${x}" y="${y}" width="${w}" height="${hh}" viewBox="0 0 ${w} ${hh}"><g class="hw-who">${personSVG(dressed(p.name), { head: true, attrs: `x="${(w - s) / 2}" y="${hh - s * .94}" width="${s}" height="${s}"` })}</g></svg>`;
  [g, twin].forEach(e => { if (e) e.innerHTML = who; });
  sfx.pop(4);
  setTimeout(() => { (sfx[VOICE[p.kind]] || sfx.hello)(); say(`Hej, ${p.name}!`, null, true); hi(p.kind ? '❤️' : '👋', .85); }, 330);
  setTimeout(() => { [g, twin].forEach(e => { if (e) e.innerHTML = ''; }); g._busy = false; }, 2500);
}
