// Stora och små – dra de stora sakerna till den stora lådan och de små till den lilla.
// Rösten säger "Stor!" och "Liten!" så man lär sig orden.
import { makeDrag } from '../drag.js';
import { sfx } from '../audio.js';
import { burst } from '../fx.js';
import { say } from '../extras.js';

const THINGS = ['🧸', '🍎', '🐘', '⚽', '🚗', '🦆', '🍓', '🐻', '🎈', '🐟', '🌼', '🐢'];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

const boxSVG = (c1, c2, c3) => `<svg viewBox="0 0 200 140" preserveAspectRatio="none">
  <path d="M10 40 L190 40 L176 134 Q175 138 170 138 L30 138 Q25 138 24 134Z" fill="${c1}"/>
  <path d="M10 40 L190 40 L186 62 L14 62Z" fill="${c2}"/>
  <path d="M40 76 V124 M70 76 V124 M100 76 V124 M130 76 V124 M160 76 V124" stroke="rgba(0,0,0,.08)" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="100" cy="40" rx="92" ry="10" fill="${c3}"/><ellipse cx="100" cy="38" rx="86" ry="6" fill="rgba(0,0,0,.12)"/></svg>`;

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const PAIRS = [1, 1, 2, 2, 3, 3][lv];
  root.style.background = 'linear-gradient(#fff6e0, #e6f6ff)';
  root.classList.add('sz-game');
  const vw = innerWidth, vh = innerHeight, land = vw > vh;
  const BIG = Math.min(vh * (PAIRS > 2 ? .2 : .25), vw * .2), SMALL = BIG * .46;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  // Lådorna: en stor och en liten, med en stor och en liten nalle som visar vilken som är vilken
  const bigW = Math.min(vw * .44, vh * .62), bigH = vh * .32, smW = bigW * .5, smH = bigH * .58;
  const boxY = vh - bigH - vh * .04;
  const mk = (cls, x, w, h, c1, c2, c3, hint, hs) => {
    const b = document.createElement('div');
    b.className = 'sz-box ' + cls;
    b.style.cssText = `left:${x}px;top:${vh - h - vh * .04}px;width:${w}px;height:${h}px`;
    b.innerHTML = `${boxSVG(c1, c2, c3)}<span class="sz-hint" style="font-size:${hs}px">${hint}</span>`;
    root.append(b);
    return b;
  };
  const gap = vw * .06;
  const total = bigW + smW + gap, x0 = (vw - total) / 2;
  const bigBox = mk('big', x0, bigW, bigH, '#ff9f5a', '#ffb877', '#c9642a', '🧸', bigH * .36);
  const smallBox = mk('small', x0 + bigW + gap, smW, smH, '#5aa9ff', '#86c2ff', '#2f73c4', '🧸', smH * .3);
  bigBox.addEventListener('tap', () => { say('Stor', null, true); sfx.boing(0); });
  smallBox.addEventListener('tap', () => { say('Liten', null, true); sfx.boing(6); });

  // Sakerna: samma sak i stor och liten storlek
  const kinds = shuffle([...THINGS]).slice(0, PAIRS);
  const items = shuffle(kinds.flatMap(k => [{ k, big: true }, { k, big: false }]));
  const areaTop = vh * (land ? .1 : .14), areaH = boxY - areaTop - BIG - vh * .04;
  const slotW = vw / items.length;
  let left = items.length;
  items.forEach((it, i) => {
    const s = it.big ? BIG : SMALL;
    const d = document.createElement('div');
    d.className = 'sz-item' + (it.big ? ' big' : ' small');
    const x = slotW * i + (slotW - s) / 2, y = areaTop + (BIG - s) + Math.random() * Math.max(0, areaH) * .6;
    d.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;font-size:${s * .82}px;animation-delay:${i * .1}s`;
    d.innerHTML = `<span>${it.k}</span>`;
    root.append(d);
    const home = { x, y };
    makeDrag(d, {
      start() { say(it.big ? 'Stor' : 'Liten', null, true); },
      end(el, ex, ey) {
        const cx = ex + s / 2, cy = ey + s / 2;
        const inBox = b => { const r = b.getBoundingClientRect(); return cx > r.left - s * .2 && cx < r.right + s * .2 && cy > r.top - s * .5 && cy < r.bottom; };
        const right = it.big ? bigBox : smallBox, wrong = it.big ? smallBox : bigBox;
        if (inBox(right)) {
          const r = right.getBoundingClientRect();
          el.dataset.locked = '1';
          el.classList.add('snap', 'in');
          el.style.left = r.left + r.width / 2 - s / 2 + (Math.random() - .5) * r.width * .4 + 'px';
          el.style.top = r.top + r.height * .18 - s / 2 + 'px';
          sfx.pling(items.length - left + 1);
          burst(r.left + r.width / 2, r.top + r.height * .2, { n: 12, r: r.width * .5 });
          say(it.big ? 'Stor!' : 'Liten!', null, true);
          restart(right, 'gulp');
          if (--left === 0) later(() => { say('Bra sorterat!', null, true); ctx.win({ exit: true }); }, 600);
        } else {
          if (inBox(wrong)) { sfx.bonk(); say(it.big ? 'Den är stor' : 'Den är liten', null, true); restart(wrong, 'nope'); }
          el.classList.add('snap');
          el.style.left = home.x + 'px'; el.style.top = home.y + 'px';
        }
      }
    });
  });
  later(() => say('Stor och liten', null, true), 500);
  return () => { timers.forEach(clearTimeout); timers.clear(); if ('speechSynthesis' in window) speechSynthesis.cancel(); };
}
function restart(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
