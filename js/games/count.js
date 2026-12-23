// Räkna – ett allra första mattespel. Inga ord: antal visas som prickar (som en tärning) och siffran är bara dekoration.
// Två sorters omgångar:
//  * "Hur många?" – en grupp söta saker överst. Peka på dem så räknas de (studs + siffra + stigande pling).
//    Tryck sedan på kortet med rätt antal prickar.
//    Sakerna står på hyllan, korten ligger på bordet och bakom bordet står mamma, Nova och hunden Echo.
//  * "Mata" – monstret visar N prickar. Dra äpplen till munnen tills prickarna är fyllda. "Mums!"
import { makeDrag } from '../drag.js';
import { sfx, tone } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say } from '../extras.js';
import { scene, box, toned, shelf, ceiling } from '../scenes.js';
import { behind, fits, cheer } from '../crew.js';
import { pic, face } from '../pics.js';
// Rösten räknar högt
const NUM = ['', 'En', 'Två', 'Tre', 'Fyra', 'Fem', 'Sex', 'Sju', 'Åtta', 'Nio', 'Tio'];
const BEAT = 600; // takten när rösten räknar upp sakerna (de snabba siffrorna är högst .56 s)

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

// Söta saker att räkna: [teckning, ljud, var den står (andel av höjden)]
const BALLOON_COLORS = ['#ff6b8b', '#4d96ff', '#6bcb77', '#ffc21f', '#c77dff'];
const blub = () => { tone(500, { dur: 0.12, vol: 0.15, to: 900 }); tone(700, { at: 0.1, dur: 0.12, vol: 0.12, to: 1200 }); };
const THINGS = [
  { svg: () => pic('duck'), sound: () => sfx.quack(), b: .93 }, { svg: () => pic('ladybird'), sound: () => sfx.tweet(), b: .94 },
  { svg: () => pic('star'), sound: () => sfx.pling(7), b: .93 }, { svg: () => face('cat'), sound: () => sfx.meow(), b: .98 },
  { svg: i => pic('balloon').replaceAll('#4d96ff', BALLOON_COLORS[i % 5]).replaceAll('#2f6fd6', '#00000055'), sound: () => sfx.boing(2), b: .96 }, { svg: () => pic('fish'), sound: blub, b: .84 },
  { svg: () => face('rabbit'), sound: () => sfx.boing(4), b: .98 }, { svg: () => pic('teddy'), sound: () => sfx.giggle(), b: .96 },
  { svg: () => pic('car'), sound: () => sfx.honk(), b: .9 }, { svg: () => face('frog'), sound: () => sfx.boing(1), b: .98 }
];

const monsterSVG = () => `<svg viewBox="0 0 200 200"><path d="M50 52 L40 14 L76 40z M150 52 L160 14 L124 40z" fill="#9b6bff"/><ellipse cx="100" cy="112" rx="88" ry="82" fill="#b48cff"/><ellipse cx="100" cy="150" rx="56" ry="36" fill="#d4bfff"/><g class="cnt-eyes"><circle cx="70" cy="78" r="20" fill="#fff"/><circle cx="130" cy="78" r="20" fill="#fff"/><circle cx="74" cy="82" r="10" fill="#2b2b3a"/><circle cx="126" cy="82" r="10" fill="#2b2b3a"/><circle cx="70" cy="77" r="4" fill="#fff"/><circle cx="122" cy="77" r="4" fill="#fff"/></g><g class="cnt-mouth"><ellipse cx="100" cy="128" rx="34" ry="24" fill="#5a2a5a"/><ellipse cx="100" cy="140" rx="18" ry="9" fill="#ff7a9c"/><path d="M80 108 l6 10 l6 -10z M108 108 l6 10 l6 -10z" fill="#fff"/></g><circle cx="40" cy="112" r="10" fill="#ff8fa8" opacity=".5"/><circle cx="160" cy="112" r="10" fill="#ff8fa8" opacity=".5"/></svg>`;

// Hyllans och bordets höjd, och vad som ryms emellan
const SHELF = .4, TABLE = .645;
function kitchen(W, H) {
  const u = H / 100, y = H * SHELF;
  const strip = Array.from({ length: Math.ceil(W / (7 * u)) }, (_, i) => box(i * 7 * u, 0, 3.5 * u, H * TABLE, '#fff', 0, 'opacity=".34"')).join('');
  return toned(0, 0, W, H * TABLE + 2 * u, ['#d8f1ea', '#bfe5dc']) + strip + ceiling(W, u, '#def3ed') + shelf(W * .03, W * .97, y, u);
}
// Bordet med rutig duk (ligger framför personerna och monstret)
function table(W, H) {
  const u = H / 100, y = H * TABLE, t = 7 * u; let c = '';
  for (let i = 0; i * t < W; i += 2) c += box(i * t, y + 1.4 * u, t, H - y, '#ff8fab', 0, 'opacity=".28"');
  for (let k = 0; y + 1.4 * u + k * t < H; k += 2) c += box(0, y + 1.4 * u + k * t, W, t, '#ff8fab', 0, 'opacity=".28"');
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${toned(0, y - 2.4 * u, W, 2.8 * u, ['rgba(20,60,50,0)', 'rgba(20,60,50,.16)'])}${toned(0, y, W, H - y, ['#fffdf8', '#ffeef2'])}${c}${box(0, y, W, 1.7 * u, '#fff')}${box(0, y + 1.5 * u, W, .5 * u, '#e9b9c6', 0, 'opacity=".7"')}</svg>`;
}

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + ((Math.random() * (b - a + 1)) | 0);

export default function start(root, ctx) {
  ensureCSS();
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const CHOICES = [2, 2, 3, 3, 3, 3][lv];
  const MAX = [2, 3, 3, 4, 5, 5][lv];
  const ROUNDS = [4, 4, 5, 5, 5, 5][lv];
  const vw = innerWidth, vh = innerHeight;
  scene(root, kitchen);
  // de som räknar med står bakom bordet, under hyllan
  const seen = vh * (TABLE - SHELF - .044), sit = (name, x) => behind(root, name, { x: vw * x, edge: vh * TABLE, h: Math.min(fits(name, seen), vw * (name === 'Mamma' ? .5 : .7)) });
  const land = vw > vh, crew = [['Mamma', .19, land ? .13 : .1], ['Nova', .5, land ? .37 : .32], ['Echo', .81, .935]].map(([name, x, aside]) => { const el = sit(name, x); el.style.transition = 'translate .7s cubic-bezier(.35,1.25,.5,1)'; return [el, (aside - x) * vw]; });
  // när monstret kommer flyttar de på sig (på stående skärm duckar Echo bakom bordet)
  const makeRoom = on => crew.forEach(([el, dx], i) => { el.style.translate = !on ? '0 0' : i === 2 && !land ? `0 ${seen}px` : `${dx}px 0`; });
  const desk = document.createElement('div');
  desk.className = 'cnt-table';
  desk.innerHTML = table(vw, vh);
  root.append(desk);

  // Omgångstyper: från nivå 2 är omgång 3 en "mata"-omgång, på högsta nivåerna även den sista.
  const kinds = Array.from({ length: ROUNDS }, (_, i) => (lv >= 1 && i === 2) || (lv >= 4 && i === ROUNDS - 1) ? 'feed' : 'count');

  const timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  let round = 0, done = 0, won = false, last = 0, lastThing = -1, stage = null;

  const count = document.createElement('div');
  count.className = 'count';
  count.textContent = `0/${ROUNDS}`;
  root.append(count);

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
    makeRoom(kinds[round] === 'feed');
    (kinds[round] === 'feed' ? feedRound : countRound)(stage, pickN());
    round++;
  }

  function roundDone() {
    done++;
    count.textContent = `${done}/${ROUNDS}`;
    count.classList.remove('bump'); void count.offsetWidth; count.classList.add('bump');
    cheer(root, done >= ROUNDS);
    later(nextRound, done >= ROUNDS ? 800 : 1500);
  }

  // ---------- "Hur många?" ----------
  function countRound(st, n) {
    let ti;
    do { ti = (Math.random() * THINGS.length) | 0; } while (ti === lastThing);
    lastThing = ti;
    const thing = THINGS[ti];
    const s = Math.min(vh * 0.2, vw * .94 / (n * 1.3 + 0.1));
    const gap = s * 1.3;
    const y0 = vh * SHELF - s * thing.b;
    let counted = 0, solved = false, wrong = 0;
    const items = [];

    for (let i = 0; i < n; i++) {
      const d = document.createElement('div');
      d.className = 'cnt-thing';
      const x = vw / 2 + (i - (n - 1) / 2) * gap - s / 2;
      const y = y0;
      d.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;animation-delay:${i * 90}ms;`;
      d.innerHTML = `<div class="cnt-body">${thing.svg(i)}</div><div class="cnt-num"></div>`;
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
    const cs = Math.min(vh * 0.255, vw / (vals.length * 1.3 + .1));
    const cg = cs * 1.25;
    const cy = vh * (TABLE + .985) / 2 - cs * .56 + vh * .008;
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
              say(NUM[k + 1] + ',', null, true); // med komma: de snabba siffrorna
            }, 150 + k * BEAT);
          });
          later(() => { thing.sound(); hearts(vw / 2, y0 + s * 0.4); }, 250 + n * BEAT);
          later(roundDone, Math.max(0, n * BEAT - 900)); // låt rösten räkna klart först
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
    // monstret sitter bakom bordet till höger, äpplena ligger på bordet
    const ms = Math.min(vh * 0.46, vw * (land ? .36 : .5));
    const mx = vw * 0.71 - ms / 2, my = vh * (TABLE + .055) - ms;
    let fed = 0, full = false;

    // Prickbräda på hyllan: N tomma ringar som fylls
    const board = document.createElement('div');
    board.className = 'cnt-board';
    const ds = Math.min(vh * 0.1, (mx - vw * .05 - vh * .09) / (n * 1.3));
    board.style.cssText = `left:${(vw * .035 + mx) / 2}px;top:${vh * (SHELF - .03) - ds}px;--ds:${ds}px;`;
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

    // Äpplen på bordet – alltid några fler än det behövs
    const total = Math.min(n + 2, 7);
    const as = Math.min(vh * 0.145, vw * (land ? .1 : .16));
    const cols = 4, area = { x: vw * 0.03, y: vh * (TABLE + .025), w: vw * (land ? .58 : .94), h: vh * (.975 - TABLE - .025) };
    const spots = shuffle(Array.from({ length: 8 }, (_, i) => i)).slice(0, total);
    spots.forEach((sp, i) => {
      const c = sp % cols, r = (sp / cols) | 0;
      const x0 = area.x + (c + 0.5) * (area.w / cols) - as / 2 + (Math.random() - 0.5) * as * 0.2;
      const y0 = area.y + (r + 0.5) * (area.h / 2) - as / 2 + (Math.random() - 0.5) * as * 0.05;
      const a = document.createElement('div');
      a.className = 'cnt-apple';
      a.style.cssText = `left:${x0}px;top:${y0}px;width:${as}px;height:${as}px;animation-delay:${i * 70}ms;`;
      a.innerHTML = pic('apple');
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
