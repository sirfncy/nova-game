// Mata djuren: dra rätt mat till djuret som tänker på den.
import { makeDrag } from '../drag.js';
import { sfx, tone } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say, sayNext } from '../extras.js';
import { ANIMALS as FARM, eyes, happy, cheeks } from '../pics.js';
import { scene, toned, hill, tree, bush, meadow } from '../scenes.js';
import { stand, cheer } from '../crew.js';

// Hunden är Edie och katten är spökkatten Bamse, så de ser ut som i huset
const swap = (a, map) => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, typeof v === 'string' ? v.replace(/#[0-9a-f]{6}/g, c => map[c] || c) : v]));
// Bamse i det här spelets stil: ett vitt, genomskinligt kattspöke med orange ränder och vågig kant i stället för fötter (jfr ghostCatSVG i art.js)
function spook() {
  const L = '#7893dc', O = '#e8913a', line = `stroke="${L}" stroke-width="1.8" stroke-linejoin="round"`, tail = 'M90.6 99 Q110 98 105 72', ears = 'M33 40 L34 12 L56 28Z M87 40 L86 12 L64 28Z';
  const str = (d, c, w, cap = 'round') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="${cap}" stroke-linejoin="round"/>`;
  const end = (c, w) => str(tail, c, w, 'butt') + str('M105.2 73 L105 72', c, w); // rakt avskuren vid kroppen (den skulle synas igenom), rund i toppen
  return {
    ghost: true,
    tail: end(L, 11) + end('#eef4ff', 8.2) + `<g opacity=".85">${str('M98.9 92.5 L104.2 98 M101.7 87.3 L109.1 89', O, 3) + str('M105.6 75 L105 72', O, 8.2)}</g>`,
    body: `<defs><linearGradient id="fd-fur" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="#eef4ff"/><stop offset="1" stop-color="#d3dfff" stop-opacity=".55"/></linearGradient><radialGradient id="fd-glow"><stop offset=".25" stop-color="#82a6ff" stop-opacity=".5"/><stop offset="1" stop-color="#82a6ff" stop-opacity="0"/></radialGradient></defs>
      <path d="M43 76 Q27 92 28 111 Q36 100 44 111 Q52 100 60 111 Q68 100 76 111 Q84 100 92 111 Q93 92 77 76Z" fill="url(#fd-fur)" ${line}/>
      <g opacity=".8">${str('M33.4 90.5 Q38 91 40.8 95.5 M86.6 90.5 Q82 91 79.2 95.5', O, 3)}</g>
      <path d="M46 82 Q41 93 46.5 98 Q52.5 99.5 54.5 94 Q55.5 87 54 82Z M74 82 Q79 93 73.5 98 Q67.5 99.5 65.5 94 Q64.5 87 66 82Z" fill="#fff" ${line}/>`,
    back: `<path d="${ears}" fill="#fff" stroke="${L}" stroke-width="5.6" stroke-linejoin="round"/><path d="${ears}" fill="#fff" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M34 12.5 L45.5 20.8 L33.5 27Z M86 12.5 L74.5 20.8 L86.5 27Z" fill="${O}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round" opacity=".85"/><path d="M38 35 L38.5 24.5 L49 29Z M82 35 L81.5 24.5 L71 29Z" fill="#ffb7c5"/>`,
    head: `<circle cx="60" cy="54" r="29" fill="#fbfdff" ${line}/><g opacity=".85">${str('M51.5 28.5 L54 37.5 M60 26.5 V37 M68.5 28.5 L66 37.5 M32.5 49 Q37.5 50 40 54.5 M87.5 49 Q82.5 50 80 54.5', O, 3.4)}</g>`,
    front: `<path d="M56 59 H64 L60 63Z" fill="#ff8fa6" stroke="#ff8fa6" stroke-width="1" stroke-linejoin="round"/>${str('M43 62 H27 M43 66 L28 70 M77 62 H93 M77 66 L92 70', '#fff', 1.8)}`
  };
}
const ANIMALS = {
  ...FARM,
  dog: (d => ({ ...d, head: `<circle cx="60" cy="52" r="30" fill="#9a4f2c"/><path d="M53 23 Q60 20 67 23 Q65 42 72 58 H48 Q55 42 53 23Z" fill="#fff"/>` }))(swap(FARM.dog, { '#d9a066': '#9a4f2c', '#8a5a3b': '#7a3a1e', '#f5dcc0': '#ffffff', '#c48a52': '#ffffff', '#3a2a22': '#5a3424' })),
  cat: { ...FARM.cat, ...spook() }
};

// Vad rösten säger: maten när man tar den, och djuret när det är mätt
const FOOD_SV = { bone: 'Ett ben', fish: 'En fisk', carrot: 'En morot', apple: 'Ett äpple', grass: 'Gräs', corn: 'Majs', wheat: 'Vete', flower: 'En blomma' };
const FULL_SV = { dog: 'Edie är mätt!', cat: 'Bamse är mätt!', cow: 'Kon är mätt!', rabbit: 'Kaninen är mätt!', horse: 'Hästen är mätt!', hen: 'Hönan är mätt!', pig: 'Grisen är mätt!', sheep: 'Fåret är mätt!' };

// Ladda spelets egen CSS en gång (index.html länkar bara style.css)
function ensureCSS() {
  if (document.querySelector('link[data-feed-css]')) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = new URL('../../css/feed.css', import.meta.url).href;
  l.dataset.feedCss = '1';
  document.head.append(l);
}

// ---------- Ljud per djur ----------
const SOUNDS = {
  dog: () => sfx.bark(),
  cat: () => sfx.boomeow(),
  cow: () => sfx.moo(),
  rabbit: () => { [0, 0.12, 0.24].forEach((t, i) => tone(1300 + i * 150, { at: t, dur: 0.07, vol: 0.14, to: 1900 })); },
  horse: () => {
    for (let i = 0; i < 7; i++) tone(i % 2 ? 760 - i * 40 : 900 - i * 40, { at: i * 0.07, dur: 0.09, type: 'sawtooth', vol: 0.07 });
    tone(140, { at: 0.55, dur: 0.25, type: 'triangle', vol: 0.15, to: 90 });
  },
  hen: () => {
    [0, 0.11, 0.22].forEach(t => tone(620, { at: t, dur: 0.07, type: 'square', vol: 0.07, to: 480 }));
    tone(820, { at: 0.36, dur: 0.28, type: 'triangle', vol: 0.15, to: 560 });
  },
  pig: () => { [0, 0.24].forEach(t => { tone(250, { at: t, dur: 0.17, type: 'sawtooth', vol: 0.12, to: 170 }); tone(500, { at: t, dur: 0.12, type: 'square', vol: 0.04, to: 320 }); }); },
  sheep: () => { for (let i = 0; i < 9; i++) tone(i % 2 ? 410 : 370, { at: i * 0.06, dur: 0.08, type: 'sawtooth', vol: 0.08 }); }
};

// ---------- Mat (viewBox 0 0 100 100) ----------
const FOOD = {
  bone: `<g fill="#fff6e6" stroke="#d8c3a0" stroke-width="3"><circle cx="22" cy="38" r="13"/><circle cx="22" cy="62" r="13"/><circle cx="78" cy="38" r="13"/><circle cx="78" cy="62" r="13"/></g>
    <rect x="20" y="39" width="60" height="22" rx="6" fill="#fff6e6"/><path d="M28 39 H72 M28 61 H72" stroke="#d8c3a0" stroke-width="3"/>`,
  fish: `<path d="M70 50 L95 30 Q90 50 95 70Z" fill="#3f8fd8"/><ellipse cx="44" cy="50" rx="32" ry="20" fill="#5fa8e8"/>
    <path d="M40 34 Q50 22 60 32Z" fill="#3f8fd8"/><path d="M50 42 Q56 50 50 58 M58 42 Q64 50 58 58" stroke="#3f8fd8" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="26" cy="46" r="5" fill="#fff"/><circle cx="25" cy="46" r="2.6" fill="#223"/><path d="M14 56 Q18 59 22 57" stroke="#223" stroke-width="2" fill="none"/>`,
  carrot: `<g transform="rotate(30 50 50)"><path d="M50 24 Q40 8 30 10 Q40 18 46 26Z M50 24 Q50 4 56 0 Q58 14 54 26Z M52 26 Q64 10 74 12 Q64 22 56 28Z" fill="#5cb85c"/>
    <path d="M36 28 Q50 20 64 28 Q60 60 50 96 Q40 60 36 28Z" fill="#ff8c2a"/><path d="M41 42 H49 M52 54 H60 M44 66 H51" stroke="#e06a10" stroke-width="3" stroke-linecap="round"/></g>`,
  apple: `<path d="M50 30 Q30 18 18 34 Q8 52 20 74 Q32 94 50 86 Q68 94 80 74 Q92 52 82 34 Q70 18 50 30Z" fill="#ee3b3b"/>
    <ellipse cx="32" cy="44" rx="6" ry="10" fill="#ff8f8f" transform="rotate(25 32 44)"/>
    <path d="M50 32 Q50 18 56 10" stroke="#7a4b2a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M56 18 Q70 6 80 14 Q70 26 56 18Z" fill="#5cb85c"/>`,
  grass: `<g fill="#56b84a"><path d="M20 90 Q14 50 6 30 Q26 52 32 90Z"/><path d="M32 90 Q30 40 36 12 Q44 50 44 90Z"/><path d="M44 90 Q50 30 66 8 Q58 50 58 90Z"/><path d="M58 90 Q72 44 94 34 Q76 60 72 90Z"/></g>
    <g fill="#3f9a35"><path d="M26 90 Q24 60 18 46 Q32 62 36 90Z"/><path d="M50 90 Q54 56 62 40 Q60 66 62 90Z"/></g>
    <circle cx="78" cy="56" r="6" fill="#ffd93d"/><circle cx="78" cy="56" r="2.5" fill="#ff9f1c"/><rect x="12" y="86" width="76" height="8" rx="4" fill="#8a5a3b"/>`,
  corn: `<g transform="rotate(-30 50 50)"><path d="M50 96 Q24 80 30 40 Q40 64 50 96Z M50 96 Q76 80 70 40 Q60 64 50 96Z" fill="#6cc04a"/>
    <ellipse cx="50" cy="44" rx="16" ry="36" fill="#ffd23f"/>
    <g fill="#f5b800">${[0, 1, 2, 3, 4, 5].map(r => [-1, 0, 1].map(c => `<circle cx="${50 + c * 8}" cy="${18 + r * 10}" r="3.2"/>`).join('')).join('')}</g>
    <path d="M50 96 Q30 84 36 56 Q42 76 50 96Z" fill="#4fa83a"/></g>`,
  wheat: `<path d="M50 96 Q52 60 50 14" stroke="#c9962f" stroke-width="4" fill="none" stroke-linecap="round"/>
    <g fill="#f2c14e" stroke="#c9962f" stroke-width="2">${[0, 1, 2, 3, 4].map(i => `<ellipse cx="40" cy="${26 + i * 12}" rx="7" ry="11" transform="rotate(-30 40 ${26 + i * 12})"/><ellipse cx="60" cy="${26 + i * 12}" rx="7" ry="11" transform="rotate(30 60 ${26 + i * 12})"/>`).join('')}<ellipse cx="50" cy="12" rx="6" ry="10"/></g>
    <g fill="#f5b800">${[[18, 88], [28, 92], [72, 90], [82, 86], [24, 80]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="3"/>`).join('')}</g>`,
  flower: `<path d="M50 96 Q48 70 50 50" stroke="#4fa83a" stroke-width="5" fill="none"/><path d="M50 78 Q30 66 28 76 Q38 86 50 80Z M50 70 Q70 58 72 68 Q62 78 50 72Z" fill="#6cc04a"/>
    <g fill="#fff" stroke="#f0e6ee" stroke-width="2">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<ellipse cx="50" cy="20" rx="8" ry="14" transform="rotate(${i * 45} 50 38)"/>`).join('')}</g>
    <circle cx="50" cy="38" r="10" fill="#ffd23f"/><circle cx="47" cy="35" r="3" fill="#fff3a0"/>`
};
const foodSVG = k => `<svg viewBox="0 0 100 100">${FOOD[k]}</svg>`;

function animalSVG(k) {
  const A = ANIMALS[k], [mx, my] = A.mouth;
  const closed = A.smile === false ? '' : `<path d="M${mx - 6} ${my} Q${mx} ${my + 5} ${mx + 6} ${my}" stroke="${A.mouthC || '#5a3a2a'}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="117" rx="${A.ghost ? 26 : 40}" ry="4" fill="rgba(0,0,0,.15)"/><g class="feed-all">${A.ghost ? '<ellipse cx="60" cy="68" rx="62" ry="58" fill="url(#fd-glow)"/>' : ''}
    <g class="feed-tail" style="transform-origin:${A.tailO}">${A.tail}</g>
    <g class="feed-body">${A.body}</g>
    ${A.back || ''}${A.head}${A.front || ''}
    ${cheeks(A.cheekY)}
    <g class="feed-eyes">${eyes(A.eyeY, 11, A.white)}</g>
    <g class="feed-happy">${happy(A.eyeY, 11, A.happyC)}</g>
    <g class="feed-mc">${closed}</g>
    <ellipse class="feed-mo" cx="${mx}" cy="${my + 1}" rx="6" ry="5" fill="#c2405a"/></g></svg>`;
}

// ---------- Bakgrund ----------
const BG = `
  <svg class="feed-sun" viewBox="0 0 100 100"><g stroke="#ffd23f" stroke-width="6" stroke-linecap="round">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M50 6 V16" transform="rotate(${i * 45} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="26" fill="#ffe066"/></svg>
  <svg class="feed-cloud" viewBox="0 0 120 60" style="left:0"><g fill="#fff"><circle cx="35" cy="38" r="18"/><circle cx="60" cy="28" r="24"/><circle cx="86" cy="38" r="18"/><rect x="30" y="38" width="60" height="18" rx="9"/></g></svg>
  <svg class="feed-cloud" viewBox="0 0 120 60" style="left:0;top:14%;height:6vh;animation-duration:85s;animation-delay:-40s"><g fill="#fff"><circle cx="35" cy="38" r="18"/><circle cx="60" cy="28" r="24"/><circle cx="86" cy="38" r="18"/><rect x="30" y="38" width="60" height="18" rx="9"/></g></svg>
  <svg class="feed-barn" viewBox="0 0 100 100"><path d="M8 44 L50 12 L92 44 V98 H8Z" fill="#c9473d"/><path d="M2 46 L50 8 L98 46" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round"/>
    <rect x="32" y="58" width="36" height="40" fill="#a8362e" stroke="#fff" stroke-width="3"/><path d="M32 58 L68 98 M68 58 L32 98" stroke="#fff" stroke-width="3"/><circle cx="50" cy="36" r="7" fill="#fff6d6" stroke="#fff" stroke-width="2"/></svg>`;
// Staketet och matbordet ligger framför My och Dennis
const FRONT = `
  <svg class="feed-fence" viewBox="0 0 400 30" preserveAspectRatio="none"><g fill="#fff3e0" stroke="#d9c3a0" stroke-width="1"><rect x="0" y="8" width="400" height="5"/><rect x="0" y="18" width="400" height="5"/>${Array.from({ length: 21 }, (_, i) => `<path d="M${i * 20 + 3} 30 V5 L${i * 20 + 7} 1 L${i * 20 + 11} 5 V30Z"/>`).join('')}</g></svg>
  <div class="feed-tray"></div>`;

export default function start(root, ctx) {
  ensureCSS();
  root.classList.add('feed-root');
  const lv = Math.min(Math.max(ctx.level || 0, 0), 5);
  const n = [2, 3, 3, 4, 4, 5][lv], goal = [3, 4, 5, 6, 7, 8][lv];
  const vw = innerWidth, vh = innerHeight;
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  let fed = 0, done = false;

  const bg = document.createElement('div');
  bg.className = 'feed-bg';
  bg.innerHTML = BG;
  root.append(bg);
  scene(root, (W, H) => {
    const u = H / 100, near = hill(W, H, H * .4, 1.5 * u, 1.7, 1, ['#a6dd97', '#86cb7c']), far = hill(W, H, H * .35, 3.4 * u, 1.3, 2.6, ['#c3e8b0', '#a2d797']), T = (x, k, v) => tree(x, near.at(x) + 1.5 * u, k * u, v);
    return toned(0, 0, W, H * .45, ['#a9ddff', '#e8f7ff']) + far.svg + near.svg + T(W * .3, 20, 0) + T(W * .56, 15, 3) + T(W * .62, 19, 1) + T(W * .95, 24, 0) + bush(W * .84, near.at(W * .84) + 3 * u, 13 * u)
      + toned(0, H * .42, W, H * .58, ['#9adc8a', '#6fc065']) + meadow(W * .02, W * .98, H * .47, H * .76, W > H ? 26 : 40, u);
  });

  const count = document.createElement('div');
  count.className = 'count';
  count.textContent = `0/${goal}`;
  root.append(count);

  // Välj djur och fördela hur många gånger varje djur vill äta
  const kinds = Object.keys(ANIMALS).sort(() => Math.random() - 0.5).slice(0, n);
  const cellW = vw / n;
  const S = Math.min(vh * 0.36, cellW * 0.82);
  const animalTop = vh * 0.72 - S;
  // My och Dennis bakom staketet, i luckorna mellan djurens tankebubblor
  {
    const h = Math.min(vh * .28, vw * .3, cellW * .95), gap = i => cellW * (i + 1) + S * .33, off = n === 2 ? (cellW - S * .5) * .22 : 0;
    stand(root, 'My', { x: gap(0) - off, foot: vh * .45, h });
    stand(root, 'Dennis', { x: gap(n - 2) + off, foot: vh * .45, h });
    const front = document.createElement('div');
    front.className = 'feed-bg feed-front';
    front.innerHTML = FRONT;
    root.append(front);
  }
  const animals = kinds.map((k, i) => {
    const cx = cellW * (i + 0.5);
    const el = document.createElement('div');
    el.className = 'feed-animal' + (ANIMALS[k].ghost ? ' ghost' : '');
    el.dataset.k = k;
    el.style.cssText = `left:${cx - S / 2}px;top:${animalTop}px;width:${S}px;height:${S}px;--d:${-Math.random() * 3}s`;
    el.innerHTML = animalSVG(k);
    root.append(el);

    const B = S * 0.5;
    const bubble = document.createElement('div');
    bubble.className = 'feed-bubble';
    bubble.style.cssText = `left:${cx + S * 0.08}px;top:${animalTop - B * 0.75}px;width:${B}px;height:${B}px;animation-delay:${-Math.random() * 2}s`;
    bubble.innerHTML = foodSVG(ANIMALS[k].food);
    root.append(bubble);

    const a = { k, el, bubble, cx, quota: Math.floor(goal / n) + (i < goal % n ? 1 : 0), eaten: 0, busy: false };
    // Peka på djuret: det låter och hoppar
    el.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (a.busy) return;
      SOUNDS[k]();
      anim(a, 'feed-jump', 600);
    });
    return a;
  });

  // Spela en CSS-animation på djuret och ta bort klassen efteråt
  function anim(a, cls, ms) {
    a.el.classList.remove('feed-jump', 'feed-no');
    void a.el.offsetWidth;
    a.el.classList.add(cls);
    later(() => a.el.classList.remove(cls), ms);
  }

  // Munnens position på skärmen
  const mouthXY = a => {
    const [mx, my] = ANIMALS[a.k].mouth, r = a.el.getBoundingClientRect();
    return [r.left + r.width * mx / 120, r.top + r.height * my / 120];
  };

  // Mat i en rad längst ner, i blandad ordning
  // minst 70px (små telefoner), men aldrig bredare än platsen
  const F = Math.min(Math.max(vh * 0.16, 70), (vw * 0.9) / n * 0.6, vh * 0.24);
  const slotOrder = animals.map((_, i) => i).sort(() => Math.random() - 0.5);
  const homeOf = s => [vw * 0.03 + (vw * 0.94) / n * (s + 0.5) - F / 2, vh * 0.87 - F / 2];

  function spawnFood(a, slot, pop) {
    const [hx, hy] = homeOf(slot);
    const d = document.createElement('div');
    d.className = 'feed-food' + (pop ? ' feed-in' : '');
    d.dataset.k = a.k;
    d.style.cssText = `left:${hx}px;top:${hy}px;width:${F}px;height:${F}px;`;
    d.innerHTML = foodSVG(ANIMALS[a.k].food);
    root.append(d);
    makeDrag(d, {
      start(el) { el.classList.remove('feed-in'); say(FOOD_SV[ANIMALS[a.k].food], null, true); },
      end(el, x, y) {
        const fx = x + F / 2, fy = y + F / 2;
        // Generös träffyta: hela djurets kolumn ovanför matraden
        const target = fy < animalTop + S * 1.1 ? animals[Math.max(0, Math.min(n - 1, Math.floor(fx / cellW)))] : null;
        if (target && target === a && !a.busy && a.eaten < a.quota) eat(a, el, slot);
        else {
          sfx.bonk();
          if (target && !target.busy) anim(target, 'feed-no', 550);
          el.classList.add('snap');
          el.style.left = hx + 'px'; el.style.top = hy + 'px';
        }
      }
    });
  }

  function eat(a, el, slot) {
    a.busy = true;
    el.dataset.locked = '1';
    const [mx, my] = mouthXY(a);
    el.classList.add('feed-eat');
    el.style.left = mx - F / 2 + 'px';
    el.style.top = my - F / 2 + 'px';
    a.bubble.classList.add('feed-hide');
    later(() => {
      el.remove();
      a.el.classList.add('feed-chew');
      sfx.munch();
    }, 300);
    later(() => {
      a.el.classList.remove('feed-chew');
      SOUNDS[a.k]();
      anim(a, 'feed-jump', 600);
      const r = a.el.getBoundingClientRect();
      hearts(r.left + r.width / 2, r.top + r.height * 0.2);
      cheer(root, fed + 1 >= goal);
      burst(mx, my, { n: 8, r: S * 0.4 });
      a.eaten++;
      fed++;
      count.textContent = `${fed}/${goal}`;
      count.classList.remove('bump'); void count.offsetWidth; count.classList.add('bump');
      if (a.eaten >= a.quota) full(a);
      else {
        // Nytt önskemål: bubblan poppar fram igen och ny mat dyker upp
        later(() => {
          a.bubble.classList.remove('feed-hide');
          a.bubble.classList.add('feed-pop');
          later(() => a.bubble.classList.remove('feed-pop'), 400);
          spawnFood(a, slot, true);
          a.busy = false;
        }, 700);
      }
      if (fed >= goal && !done) {
        done = true;
        later(() => ctx.win({ exit: true }), 800);
      }
    }, 900);
  }

  function full(a) {
    a.el.classList.add('feed-full');
    later(() => sayNext(FULL_SV[a.k]), 350); // efter djurets eget läte
    later(() => a.el.classList.add('feed-sleep'), 650);
    const z = document.createElement('div');
    z.className = 'feed-zzz';
    const zs = S * 0.16;
    z.style.cssText = `left:${a.cx + S * 0.15}px;top:${animalTop - zs * 0.2}px;font-size:${zs}px;`;
    z.innerHTML = '<span>z</span><span>z</span><span>Z</span>';
    root.append(z);
    a.busy = false;
  }

  animals.forEach((a, i) => spawnFood(a, slotOrder[i], false));
  later(() => sfx.hello(), 200);

  return () => timers.forEach(clearTimeout);
}
