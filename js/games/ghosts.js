import { sfx } from '../audio.js';
import { burst } from '../fx.js';
import { say } from '../extras.js';
import { personSVG } from '../art.js';

// Spökspelet: spöken gömmer sig under lakan. Tryck på ett lakan så åker det av och spöket säger "Bu!"
const TINTS = ['#ffffff', '#cfe8ff', '#ffd6e8', '#d8f5d6', '#fff0b8'];
const ACCS = [null, 'bow', 'hat', null, 'crown'];
const SHEET = '<svg viewBox="0 0 100 124" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="116" rx="40" ry="6" fill="rgba(0,0,0,.25)"/><path d="M8 112 Q4 44 50 12 Q96 44 92 112 Q84 102 76 112 Q68 102 60 112 Q52 102 44 112 Q36 102 28 112 Q18 102 8 112Z" fill="#f4f1fb" stroke="#d7d0ea" stroke-width="3" stroke-linejoin="round"/><path d="M24 70 Q28 40 48 26" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/><path d="M62 52 Q80 66 80 100" stroke="#cfc7e6" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/></svg>';

export default function start(root, ctx) {
  root.style.background = 'linear-gradient(#241a46, #5b3f86 70%, #3a2a5a)';
  const vw = innerWidth, vh = innerHeight, lv = Math.min(ctx.level || 0, 5);
  const n = [3, 4, 5, 6, 7, 8][lv];
  for (let i = 0; i < 24; i++) {
    const st = document.createElement('i');
    st.className = 'gh-star';
    st.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 60}%;--t:${1.5 + Math.random() * 2}s;font-size:${1 + Math.random() * 1.6}vh`;
    st.textContent = '✦';
    root.append(st);
  }
  const rows = n > 4 ? 2 : 1, per = Math.ceil(n / rows);
  const w = Math.min(vw / (per * 1.2 + 0.3), vh * (rows > 1 ? 0.3 : 0.42)), h = w * 1.24;
  const baseY = rows > 1 ? vh * 0.1 : vh * 0.3;
  let found = 0;
  const order = [...TINTS].sort(() => Math.random() - 0.5);
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / per), c = i % per, cnt = Math.min(per, n - r * per);
    const x = vw / 2 + (c - (cnt - 1) / 2) * w * 1.2 - w / 2, y = baseY + r * h * 1.12 + (c % 2) * h * 0.06;
    const cell = document.createElement('div');
    cell.className = 'gh-cell';
    cell.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;`;
    const ghost = document.createElement('div');
    ghost.className = 'gh-ghost';
    ghost.innerHTML = personSVG({ kind: 'ghost', tint: order[i % 5], acc: ACCS[(i + lv) % 5], mouth: i % 2 ? 'o' : 'smile' });
    const sheet = document.createElement('button');
    sheet.className = 'gh-sheet';
    sheet.style.setProperty('--d', (i * 0.37) + 's');
    sheet.setAttribute('aria-label', 'Lakan');
    sheet.innerHTML = SHEET;
    cell.append(ghost, sheet);
    root.append(cell);
    sheet.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (sheet.dataset.up) return;
      sheet.dataset.up = 1;
      const r0 = cell.getBoundingClientRect();
      sfx.boo();
      burst(r0.left + r0.width / 2, r0.top + r0.height * 0.4, { n: 14, r: r0.width * 0.8, colors: ['#fff', '#ffe066', '#c9b6ff', '#ff9ec4'] });
      sheet.style.animation = 'none';
      sheet.animate([{ transform: 'translateY(0) rotate(0)', opacity: 1 }, { transform: `translateY(-70%) rotate(${i % 2 ? 24 : -24}deg) scale(.8)`, opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' });
      ghost.classList.add('on');
      const bu = document.createElement('div');
      bu.className = 'gh-bu';
      bu.textContent = 'Bu!';
      cell.append(bu);
      setTimeout(() => bu.remove(), 1100);
      found++;
      say('Bu!', null, true);
      if (found === n) setTimeout(() => { say('Du hittade alla spöken!', null, true); sfx.giggle(); ctx.win({ exit: true }); }, 700);
    });
  }
}
