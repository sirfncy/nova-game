// Räkna – ett allra första mattespel. Inga ord: antal visas som prickar (som en tärning) och siffran är bara dekoration.
// Två sorters omgångar:
//  * "Hur många?" – en grupp söta saker överst. Peka på dem så räknas de (studs + siffra + stigande pling).
//    Tryck sedan på kortet med rätt antal prickar.
//  * "Mata" – monstret visar N prickar. Dra äpplen till munnen tills prickarna är fyllda. "Mums!"
import { makeDrag } from '../drag.js';
import { sfx, tone } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say } from '../extras.js';
// Rösten räknar högt
const NUM = ['', 'En', 'Två', 'Tre', 'Fyra', 'Fem', 'Sex', 'Sju', 'Åtta', 'Nio', 'Tio'];

// Ladda spelets egen CSS om index.html inte redan länkar den.
function ensureCSS() {
  if (document.querySelector('link[data-cnt-css], link[href$="css/count.css"]')) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'css/count.css';
  l.dataset.cntCss = '1';
  document.head.append(l);
}

// Tärningsmönster i en 100x100-ruta
const DICE = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[25, 25], [50, 50], [75, 75]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]]
};
const DOT_COLORS = ['#ff6b8b', '#4d96ff', '#6bcb77', '#ff9f1c', '#c77dff'];

function diceSVG(n, color) {
  return `<svg viewBox="0 0 100 100">${DICE[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11.5" fill="${color}"/><circle cx="${x - 3.5}" cy="${y - 4}" r="3.5" fill="#fff" opacity=".55"/>`).join('')}</svg>`;
}

// Söta saker att räkna – mjuka runda former, ögon med glans
const eye = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2b2b3a"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.38}" fill="#fff"/>`;
const cheek = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="#ff8fa8" opacity=".55"/>`;
const THINGS = [
  { // anka
    sound: () => sfx.honk(),
    svg: () => `<svg viewBox="0 0 100 100"><ellipse cx="52" cy="68" rx="36" ry="24" fill="#ffd93d"/><path d="M20 62 q-10 -14 2 -18 q6 8 6 18z" fill="#ffd93d"/><circle cx="66" cy="38" r="20" fill="#ffd93d"/><path d="M82 38 q14 2 14 7 q-6 5 -15 3z" fill="#ff9f1c"/>${eye(70, 33)}${cheek(62, 44)}<path d="M38 66 q12 10 26 0" stroke="#f2b705" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`
  },
  { // fisk
    sound: () => { tone(500, { dur: 0.12, vol: 0.15, to: 900 }); tone(700, { at: 0.1, dur: 0.12, vol: 0.12, to: 1200 }); },
    svg: () => `<svg viewBox="0 0 100 100"><path d="M18 50 l-14 -18 v36z" fill="#ff7a59"/><ellipse cx="54" cy="50" rx="38" ry="28" fill="#ff9f6b"/><path d="M44 24 q10 -10 22 0z" fill="#ff7a59"/><path d="M40 34 q-6 16 0 32" stroke="#ffc6a8" stroke-width="4" fill="none" stroke-linecap="round"/>${eye(72, 44, 6)}<path d="M84 58 q-4 4 -9 2" stroke="#2b2b3a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="96" cy="30" r="4" fill="#bfe6ff"/><circle cx="92" cy="18" r="2.5" fill="#bfe6ff"/></svg>`
  },
  { // nyckelpiga
    sound: () => sfx.tweet(),
    svg: () => `<svg viewBox="0 0 100 100"><circle cx="50" cy="26" r="16" fill="#3a3a4a"/><path d="M42 12 q-6 -10 -12 -8 M58 12 q6 -10 12 -8" stroke="#3a3a4a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="50" cy="58" r="34" fill="#ff5e5e"/><path d="M50 26 v66" stroke="#3a3a4a" stroke-width="3"/><circle cx="34" cy="50" r="6" fill="#3a3a4a"/><circle cx="66" cy="50" r="6" fill="#3a3a4a"/><circle cx="36" cy="72" r="5" fill="#3a3a4a"/><circle cx="64" cy="72" r="5" fill="#3a3a4a"/><circle cx="42" cy="22" r="4.5" fill="#fff"/><circle cx="58" cy="22" r="4.5" fill="#fff"/><circle cx="43" cy="23" r="2.2" fill="#2b2b3a"/><circle cx="57" cy="23" r="2.2" fill="#2b2b3a"/><ellipse cx="38" cy="38" rx="8" ry="4" fill="#fff" opacity=".35" transform="rotate(-30 38 38)"/></svg>`
  },
  { // stjärna med ansikte
    sound: () => sfx.pling(7),
    svg: () => `<svg viewBox="0 0 100 100"><path d="M50 6 L61 36 L94 37 L68 57 L78 90 L50 71 L22 90 L32 57 L6 37 L39 36 Z" fill="#ffd23f" stroke="#ffb000" stroke-width="5" stroke-linejoin="round"/>${eye(41, 50, 4.5)}${eye(59, 50, 4.5)}<path d="M43 60 q7 7 14 0" stroke="#2b2b3a" stroke-width="3" fill="none" stroke-linecap="round"/>${cheek(34, 60)}${cheek(66, 60)}</svg>`
  },
  { // kattunge
    sound: () => sfx.meow(),
    svg: () => `<svg viewBox="0 0 100 100"><path d="M18 40 L22 8 L42 26z M82 40 L78 8 L58 26z" fill="#ffb36b"/><path d="M24 30 L25 16 L35 26z M76 30 L75 16 L65 26z" fill="#ffd1dc"/><ellipse cx="50" cy="54" rx="38" ry="34" fill="#ffb36b"/>${eye(36, 50, 6)}${eye(64, 50, 6)}<path d="M46 62 h8 l-4 4z" fill="#ff7a9c"/><path d="M50 66 q-6 6 -10 2 M50 66 q6 6 10 2" stroke="#2b2b3a" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M14 60 h14 M14 68 l14 -3 M86 60 h-14 M86 68 l-14 -3" stroke="#c97a3a" stroke-width="2" stroke-linecap="round"/>${cheek(28, 64)}${cheek(72, 64)}</svg>`
  },
  { // ballong
    sound: () => sfx.boing(2),
    svg: (c = '#4d96ff') => `<svg viewBox="0 0 100 100"><path d="M50 78 q-6 8 2 12 q-8 4 -2 10" stroke="#8a8aa0" stroke-width="2.5" fill="none"/><ellipse cx="50" cy="40" rx="30" ry="36" fill="${c}"/><path d="M45 75 h10 l-5 6z" fill="${c}"/><ellipse cx="38" cy="26" rx="7" ry="11" fill="#fff" opacity=".45" transform="rotate(-20 38 26)"/></svg>`
  }
];
const BALLOON_COLORS = ['#ff6b8b', '#4d96ff', '#6bcb77', '#ffd93d', '#c77dff'];

const appleSVG = () => `<svg viewBox="0 0 100 100"><path d="M52 24 q4 -14 16 -16" stroke="#6b4a2e" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M56 22 q14 -12 26 -4 q-10 12 -26 4z" fill="#5fbf6a"/><path d="M50 30 C30 18 8 30 10 56 C12 82 32 96 50 88 C68 96 88 82 90 56 C92 30 70 18 50 30Z" fill="#ff5e5e"/><ellipse cx="30" cy="46" rx="7" ry="12" fill="#fff" opacity=".4" transform="rotate(20 30 46)"/></svg>`;

const monsterSVG = () => `<svg viewBox="0 0 200 200"><path d="M50 52 L40 14 L76 40z M150 52 L160 14 L124 40z" fill="#9b6bff"/><ellipse cx="100" cy="112" rx="88" ry="82" fill="#b48cff"/><ellipse cx="100" cy="150" rx="56" ry="36" fill="#d4bfff"/><g class="cnt-eyes"><circle cx="70" cy="78" r="20" fill="#fff"/><circle cx="130" cy="78" r="20" fill="#fff"/><circle cx="74" cy="82" r="10" fill="#2b2b3a"/><circle cx="126" cy="82" r="10" fill="#2b2b3a"/><circle cx="70" cy="77" r="4" fill="#fff"/><circle cx="122" cy="77" r="4" fill="#fff"/></g><g class="cnt-mouth"><ellipse cx="100" cy="128" rx="34" ry="24" fill="#5a2a5a"/><ellipse cx="100" cy="140" rx="18" ry="9" fill="#ff7a9c"/><path d="M80 108 l6 10 l6 -10z M108 108 l6 10 l6 -10z" fill="#fff"/></g><circle cx="40" cy="112" r="10" fill="#ff8fa8" opacity=".5"/><circle cx="160" cy="112" r="10" fill="#ff8fa8" opacity=".5"/></svg>`;

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + ((Math.random() * (b - a + 1)) | 0);

export default function start(root, ctx) {
  ensureCSS();
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const CHOICES = [2, 2, 3, 3, 3, 3][lv];
  const MAX = [2, 3, 3, 4, 5, 5][lv];
  const ROUNDS = [4, 4, 5, 5, 5, 5][lv];
  root.style.background = 'linear-gradient(#e3f4ff, #fff6dd)';

  // Omgångstyper: från nivå 2 är omgång 3 en "mata"-omgång, på högsta nivåerna även den sista.
  const kinds = Array.from({ length: ROUNDS }, (_, i) => (lv >= 1 && i === 2) || (lv >= 4 && i === ROUNDS - 1) ? 'feed' : 'count');

  const timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  let round = 0, done = 0, won = false, last = 0, lastThing = -1, stage = null;

  const count = document.createElement('div');
  count.className = 'count';
  count.textContent = `0/${ROUNDS}`;
  root.append(count);

  const vw = innerWidth, vh = innerHeight;

  // Välj antal: 1..MAX, helst inte samma som förra gången
  function pickN() {
    let n;
    do { n = rnd(1, MAX); } while (n === last && MAX > 1);
    return (last = n);
  }

  function nextRound() {
    if (stage) {
      const old = stage;
      old.classList.add('cnt-out');
      later(() => old.remove(), 400);
    }
    if (round >= ROUNDS) {
      if (!won) { won = true; ctx.win({ exit: true }); }
      return;
    }
    stage = document.createElement('div');
    stage.className = 'cnt-stage';
    root.append(stage);
    (kinds[round] === 'feed' ? feedRound : countRound)(stage, pickN());
    round++;
  }

  function roundDone() {
    done++;
    count.textContent = `${done}/${ROUNDS}`;
    count.classList.remove('bump'); void count.offsetWidth; count.classList.add('bump');
    later(nextRound, done >= ROUNDS ? 800 : 1500);
  }

  // ---------- "Hur många?" ----------
  function countRound(st, n) {
    let ti;
    do { ti = (Math.random() * THINGS.length) | 0; } while (ti === lastThing);
    lastThing = ti;
    const thing = THINGS[ti];
    const s = Math.min(vh * 0.24, vw / (n * 1.35 + 0.4));
    const gap = s * 1.3;
    const y0 = vh * 0.25;
    let counted = 0, solved = false, wrong = 0;
    const items = [];

    for (let i = 0; i < n; i++) {
      const d = document.createElement('div');
      d.className = 'cnt-thing';
      const x = vw / 2 + (i - (n - 1) / 2) * gap - s / 2;
      const y = y0 + (i % 2 ? s * 0.12 : 0) + (Math.random() - 0.5) * s * 0.08;
      d.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;animation-delay:${i * 90}ms;`;
      d.innerHTML = `<div class="cnt-body">${thing.svg(BALLOON_COLORS[i % BALLOON_COLORS.length])}</div><div class="cnt-num"></div>`;
      st.append(d);
      items.push(d);
      d.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (solved) return;
        const body = d.firstElementChild;
        body.classList.remove('cnt-hop'); void body.offsetWidth; body.classList.add('cnt-hop');
        if (!d.dataset.n) {
          d.dataset.n = ++counted;
          d.classList.add('cnt-on');
          d.lastElementChild.textContent = counted;
          sfx.pling(counted - 1);
          say(NUM[counted], null, true);
          burst(x + s / 2, y + s / 2, { n: 6, r: s * 0.6 });
        } else {
          // Redan räknad – säg sin siffra igen (med djurets eget ljud då och då)
          if (Math.random() < 0.4) thing.sound(); else sfx.pling(+d.dataset.n - 1);
          say(NUM[+d.dataset.n], null, true);
        }
      });
    }

    // Svarskort
    const opts = new Set([n]);
    const pool = shuffle(Array.from({ length: Math.max(MAX, CHOICES) }, (_, i) => i + 1).filter(v => v !== n && v <= 5));
    while (opts.size < CHOICES && pool.length) opts.add(pool.pop());
    const vals = shuffle([...opts]);
    const cs = Math.min(vh * 0.3, vw / (vals.length * 1.45));
    const cg = cs * 1.4;
    const cy = vh * 0.6;
    let correctCard = null;

    vals.forEach((v, i) => {
      const c = document.createElement('div');
      c.className = 'cnt-card';
      c.style.cssText = `left:${vw / 2 + (i - (vals.length - 1) / 2) * cg - cs / 2}px;top:${cy}px;width:${cs}px;height:${cs * 1.12}px;animation-delay:${300 + i * 110}ms;`;
      c.innerHTML = `<div class="cnt-dice">${diceSVG(v, DOT_COLORS[(v - 1) % DOT_COLORS.length])}</div><div class="cnt-digit">${v}</div>`;
      st.append(c);
      if (v === n) { correctCard = c; c.dataset.right = 1; }
      c.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (solved) return;
        if (v === n) {
          solved = true;
          c.classList.remove('cnt-hint');
          c.classList.add('cnt-right');
          const r = c.getBoundingClientRect();
          burst(r.left + r.width / 2, r.top + r.height / 2, { n: 16, r: cs * 0.9 });
          // Alla saker hoppar och visar sin siffra, med stigande toner
          items.forEach((it, k) => {
            it.lastElementChild.textContent = k + 1;
            it.classList.add('cnt-on');
            later(() => {
              const b = it.firstElementChild;
              b.classList.remove('cnt-hop'); void b.offsetWidth; b.classList.add('cnt-jump');
              sfx.pling(k);
              say(NUM[k + 1], null, true);
            }, 150 + k * 420);
          });
          later(() => { thing.sound(); hearts(vw / 2, y0 + s * 0.4); }, 250 + n * 420);
          later(roundDone, Math.max(0, n * 420 - 900)); // låt rösten räkna klart först
        } else {
          sfx.bonk();
          c.classList.remove('cnt-wobble'); void c.offsetWidth; c.classList.add('cnt-wobble');
          if (++wrong >= 2) correctCard.classList.add('cnt-hint');
        }
      });
    });
  }

  // ---------- "Mata monstret" ----------
  function feedRound(st, n) {
    const ms = Math.min(vh * 0.5, vw * 0.36);
    const mx = vw * 0.68 - ms / 2, my = vh * 0.38;
    let fed = 0, full = false;

    // Prickbräda ovanför monstret: N tomma ringar som fylls
    const board = document.createElement('div');
    board.className = 'cnt-board';
    const ds = Math.min(vh * 0.09, (vw * 0.4) / (n * 1.3));
    board.style.cssText = `left:${mx + ms / 2}px;top:${vh * 0.15}px;--ds:${ds}px;`;
    board.innerHTML = Array.from({ length: n }, () => '<i></i>').join('') + `<b>${n}</b>`;
    st.append(board);
    const holes = [...board.querySelectorAll('i')];

    const mon = document.createElement('div');
    mon.className = 'cnt-monster';
    mon.style.cssText = `left:${mx}px;top:${my}px;width:${ms}px;height:${ms}px;`;
    mon.innerHTML = monsterSVG() + '<div class="cnt-say">mums!</div>';
    st.append(mon);
    mon.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (full) return;
      mon.classList.remove('cnt-giggle'); void mon.offsetWidth; mon.classList.add('cnt-giggle');
      tone(330, { dur: 0.18, type: 'triangle', vol: 0.15, to: 440 });
    });

    // Äpplen i en lös hög till vänster – alltid några fler än det behövs
    const total = Math.min(n + 2, 7);
    const as = Math.min(vh * 0.15, vw * 0.1);
    const cols = 3, area = { x: vw * 0.06, y: vh * 0.3, w: vw * 0.36, h: vh * 0.6 };
    const spots = shuffle(Array.from({ length: 9 }, (_, i) => i)).slice(0, total);
    spots.forEach((sp, i) => {
      const c = sp % cols, r = (sp / cols) | 0;
      const x0 = area.x + (c + 0.5) * (area.w / cols) - as / 2 + (Math.random() - 0.5) * as * 0.3;
      const y0 = area.y + (r + 0.5) * (area.h / 3) - as / 2 + (Math.random() - 0.5) * as * 0.3;
      const a = document.createElement('div');
      a.className = 'cnt-apple';
      a.style.cssText = `left:${x0}px;top:${y0}px;width:${as}px;height:${as}px;animation-delay:${i * 70}ms;`;
      a.innerHTML = appleSVG();
      st.append(a);
      makeDrag(a, {
        start(el) { el.classList.remove('cnt-back'); if (!full) sfx.pop(2); },
        end(el, x, y) {
          const cx = x + as / 2, cy = y + as / 2;
          const inMon = cx > mx && cx < mx + ms && cy > my && cy < my + ms;
          if (inMon && !full) {
            // Ätet! Äpplet flyger in i munnen
            el.dataset.locked = '1';
            el.classList.add('cnt-eaten');
            el.style.left = mx + ms / 2 - as / 2 + 'px';
            el.style.top = my + ms * 0.62 - as / 2 + 'px';
            later(() => el.remove(), 380);
            mon.classList.remove('cnt-chomp'); void mon.offsetWidth; mon.classList.add('cnt-chomp');
            holes[fed].classList.add('cnt-full');
            sfx.pling(fed);
            fed++;
            say(NUM[fed], null, true);
            if (fed === n) {
              full = true;
              st.querySelectorAll('.cnt-apple').forEach(o => { o.dataset.locked = '1'; o.classList.add('cnt-rest'); });
              later(() => {
                sfx.munch();
                mon.classList.add('cnt-happy');
                board.classList.add('cnt-right');
                hearts(mx + ms / 2, my + ms * 0.2);
                burst(mx + ms / 2, my + ms / 2, { n: 16, r: ms * 0.6 });
              }, 350);
              roundDone();
            }
          } else {
            // Tillbaka till högen, mjukt
            el.classList.add('cnt-back');
            el.style.left = x0 + 'px'; el.style.top = y0 + 'px';
            later(() => el.classList.remove('cnt-back'), 260);
          }
        }
      });
    });
  }

  nextRound();
  return () => timers.forEach(clearTimeout);
}
