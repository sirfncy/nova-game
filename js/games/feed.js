// Mata djuren: dra rätt mat till djuret som tänker på den.
import { makeDrag } from '../drag.js';
import { sfx, tone } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say } from '../extras.js';

// Vad rösten säger: maten när man tar den, och djuret när det är mätt
const FOOD_SV = { bone: 'Ett ben', fish: 'En fisk', carrot: 'En morot', apple: 'Ett äpple', grass: 'Gräs', corn: 'Majs', wheat: 'Vete', flower: 'En blomma' };
const FULL_SV = { dog: 'Hunden är mätt!', cat: 'Katten är mätt!', cow: 'Kon är mätt!', rabbit: 'Kaninen är mätt!', horse: 'Hästen är mätt!', hen: 'Hönan är mätt!', pig: 'Grisen är mätt!', sheep: 'Fåret är mätt!' };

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
  cat: () => sfx.meow(),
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

// ---------- Djur (framifrån, viewBox 0 0 120 120) ----------
const eyes = (y, dx = 11, white = false) => [60 - dx, 60 + dx].map(x =>
  (white ? `<circle cx="${x}" cy="${y}" r="7" fill="#fff"/>` : '') +
  `<circle cx="${x}" cy="${y}" r="4.6" fill="#1d1b1f"/><circle cx="${x + 1.5}" cy="${y - 1.5}" r="1.6" fill="#fff"/>`).join('');
const happy = (y, dx = 11, c = '#1d1b1f') => [60 - dx, 60 + dx].map(x => `<path d="M${x - 5} ${y + 1} Q${x} ${y - 5} ${x + 5} ${y + 1}" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('');
const cheeks = (y, dx = 20) => `<ellipse cx="${60 - dx}" cy="${y}" rx="5.5" ry="3.5" fill="#ff8fa8" opacity=".55"/><ellipse cx="${60 + dx}" cy="${y}" rx="5.5" ry="3.5" fill="#ff8fa8" opacity=".55"/>`;
const feet = (c, s = '') => `<ellipse cx="45" cy="112" rx="10" ry="6" fill="${c}" ${s}/><ellipse cx="75" cy="112" rx="10" ry="6" fill="${c}" ${s}/>`;

const ANIMALS = {
  dog: {
    food: 'bone', tailO: '84px 96px', eyeY: 48, mouth: [60, 70], cheekY: 62,
    tail: `<path d="M84 96 Q106 88 102 66" stroke="#d9a066" stroke-width="9" fill="none" stroke-linecap="round"/>`,
    body: `<ellipse cx="60" cy="94" rx="30" ry="21" fill="#d9a066"/><ellipse cx="60" cy="98" rx="16" ry="14" fill="#f5dcc0"/>${feet('#c48a52')}`,
    head: `<circle cx="60" cy="52" r="30" fill="#d9a066"/><ellipse cx="72" cy="44" rx="10" ry="9" fill="#b97a45"/>`,
    front: `<ellipse cx="32" cy="54" rx="10" ry="20" fill="#8a5a3b" transform="rotate(18 32 54)"/><ellipse cx="88" cy="54" rx="10" ry="20" fill="#8a5a3b" transform="rotate(-18 88 54)"/>
      <ellipse cx="60" cy="65" rx="14" ry="10" fill="#f5dcc0"/><ellipse cx="60" cy="59" rx="5.5" ry="4" fill="#3a2a22"/>`
  },
  cat: {
    food: 'fish', tailO: '86px 102px', eyeY: 50, mouth: [60, 67], cheekY: 62,
    tail: `<path d="M86 102 Q112 98 106 70" stroke="#f4a259" stroke-width="8" fill="none" stroke-linecap="round"/>`,
    body: `<ellipse cx="60" cy="94" rx="28" ry="21" fill="#f4a259"/><ellipse cx="60" cy="98" rx="14" ry="13" fill="#fff1e0"/>${feet('#fff1e0')}`,
    back: `<path d="M33 40 L34 12 L56 28Z M87 40 L86 12 L64 28Z" fill="#f4a259"/><path d="M38 34 L38 20 L50 28Z M82 34 L82 20 L70 28Z" fill="#ffb3c2"/>`,
    head: `<circle cx="60" cy="54" r="29" fill="#f4a259"/><path d="M52 27 L54 36 M60 25 V35 M68 27 L66 36" stroke="#d9772f" stroke-width="3.5" stroke-linecap="round"/>`,
    front: `<ellipse cx="60" cy="64" rx="12" ry="8" fill="#fff1e0"/><path d="M56 59 H64 L60 63Z" fill="#ff7a95"/>
      <path d="M44 62 H28 M44 66 L29 70 M76 62 H92 M76 66 L91 70" stroke="#a5632a" stroke-width="1.6" stroke-linecap="round"/>`
  },
  rabbit: {
    food: 'carrot', tailO: '60px 100px', eyeY: 54, mouth: [60, 70], cheekY: 66,
    tail: '',
    body: `<ellipse cx="60" cy="95" rx="28" ry="20" fill="#ece8f2"/><circle cx="60" cy="99" r="11" fill="#fff"/>${feet('#fff', 'stroke="#ddd8e4" stroke-width="1.5"')}`,
    back: `<g class="feed-ear"><ellipse cx="47" cy="22" rx="9" ry="24" fill="#ece8f2"/><ellipse cx="47" cy="24" rx="4.5" ry="17" fill="#ffb3c2"/></g>
      <g class="feed-ear" style="animation-delay:.4s"><ellipse cx="73" cy="22" rx="9" ry="24" fill="#ece8f2"/><ellipse cx="73" cy="24" rx="4.5" ry="17" fill="#ffb3c2"/></g>`,
    head: `<circle cx="60" cy="58" r="27" fill="#ece8f2"/>`,
    front: `<ellipse cx="60" cy="67" rx="11" ry="8" fill="#fff"/><ellipse cx="60" cy="63" rx="4" ry="3" fill="#ff7a95"/><rect x="56.5" y="70" width="7" height="6" rx="1.5" fill="#fff" stroke="#ddd8e4" stroke-width="1"/>`
  },
  horse: {
    food: 'apple', tailO: '86px 92px', eyeY: 44, mouth: [60, 80], cheekY: 58,
    tail: `<path d="M86 92 Q112 86 108 112 Q100 96 92 104Z" fill="#5a3620"/>`,
    body: `<ellipse cx="60" cy="96" rx="30" ry="19" fill="#a86b3c"/>${feet('#5a3620')}`,
    back: `<path d="M38 26 L36 6 L50 18Z M82 26 L84 6 L70 18Z" fill="#a86b3c"/><path d="M40 22 L39 11 L47 18Z M80 22 L81 11 L73 18Z" fill="#7d4b27"/>`,
    head: `<ellipse cx="60" cy="50" rx="25" ry="32" fill="#a86b3c"/><path d="M60 40 L56 48 L60 56 L64 48Z" fill="#fff" opacity=".9"/>`,
    front: `<path d="M44 22 Q50 8 60 16 Q70 6 76 22 Q66 18 60 26 Q52 18 44 22Z" fill="#5a3620"/>
      <ellipse cx="60" cy="74" rx="18" ry="13" fill="#d9a77a"/><ellipse cx="53" cy="72" rx="2.6" ry="3.4" fill="#5a3620"/><ellipse cx="67" cy="72" rx="2.6" ry="3.4" fill="#5a3620"/>`
  },
  cow: {
    food: 'grass', tailO: '86px 90px', eyeY: 48, mouth: [60, 76], cheekY: 60,
    tail: `<path d="M86 90 Q104 92 104 70" stroke="#2b2b30" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="104" cy="68" r="5" fill="#2b2b30"/>`,
    body: `<ellipse cx="60" cy="95" rx="31" ry="20" fill="#fff" stroke="#e1e3e8" stroke-width="2"/><path d="M36 86 Q46 80 52 90 Q46 100 38 96Z M72 92 Q82 84 88 94 Q82 104 74 102Z" fill="#3a3a40"/>${feet('#3a3a40')}`,
    back: `<path d="M38 30 Q28 22 30 10 Q38 22 46 26Z M82 30 Q92 22 90 10 Q82 22 74 26Z" fill="#e8d3a8"/>
      <ellipse cx="28" cy="44" rx="11" ry="6" fill="#fff" stroke="#e1e3e8" stroke-width="2" transform="rotate(20 28 44)"/><ellipse cx="92" cy="44" rx="11" ry="6" fill="#fff" stroke="#e1e3e8" stroke-width="2" transform="rotate(-20 92 44)"/>`,
    head: `<ellipse cx="60" cy="52" rx="28" ry="29" fill="#fff" stroke="#e1e3e8" stroke-width="2"/><path d="M64 26 Q80 24 84 38 Q78 50 68 44 Q60 36 64 26Z" fill="#3a3a40"/>`,
    front: `<ellipse cx="60" cy="70" rx="20" ry="13" fill="#ffb3c2"/><ellipse cx="52" cy="68" rx="2.8" ry="3.6" fill="#c76a82"/><ellipse cx="68" cy="68" rx="2.8" ry="3.6" fill="#c76a82"/>`
  },
  hen: {
    food: 'wheat', tailO: '84px 86px', eyeY: 50, mouth: [60, 64], cheekY: 58, smile: false,
    tail: `<g fill="#fff8ee" stroke="#eadfcc" stroke-width="2"><ellipse cx="94" cy="76" rx="8" ry="16" transform="rotate(30 94 76)"/><ellipse cx="100" cy="86" rx="7" ry="14" transform="rotate(55 100 86)"/></g>`,
    body: `<ellipse cx="60" cy="92" rx="32" ry="24" fill="#fff8ee" stroke="#eadfcc" stroke-width="2"/><path d="M30 86 Q24 100 40 104 Q36 94 38 86Z M90 86 Q96 100 80 104 Q84 94 82 86Z" fill="#f1e4cf"/>
      <path d="M48 114 V106 M44 116 H52 M72 114 V106 M68 116 H76" stroke="#ffa733" stroke-width="3.5" stroke-linecap="round"/>`,
    head: `<circle cx="60" cy="54" r="25" fill="#fff8ee" stroke="#eadfcc" stroke-width="2"/>`,
    back: `<circle cx="52" cy="30" r="7" fill="#ef3e4a"/><circle cx="60" cy="26" r="8" fill="#ef3e4a"/><circle cx="68" cy="30" r="7" fill="#ef3e4a"/>`,
    front: `<path d="M57 68 Q60 78 63 68Z" fill="#ef3e4a"/><path d="M52 60 L68 60 L60 68Z" fill="#ffb627" stroke="#e89400" stroke-width="1.5" stroke-linejoin="round"/>`
  },
  pig: {
    food: 'corn', tailO: '86px 96px', eyeY: 48, mouth: [60, 76], cheekY: 62,
    tail: `<path d="M86 96 Q98 96 98 88 Q98 80 92 82 Q88 86 94 90 Q102 92 106 84" stroke="#f58ea8" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    body: `<ellipse cx="60" cy="94" rx="32" ry="21" fill="#ffb6c8"/>${feet('#f58ea8')}`,
    back: `<path d="M34 36 L30 14 L52 28Z M86 36 L90 14 L68 28Z" fill="#f58ea8"/>`,
    head: `<circle cx="60" cy="54" r="29" fill="#ffb6c8"/>`,
    front: `<ellipse cx="60" cy="64" rx="13" ry="9.5" fill="#f58ea8"/><ellipse cx="55" cy="64" rx="2.6" ry="3.6" fill="#b8506c"/><ellipse cx="65" cy="64" rx="2.6" ry="3.6" fill="#b8506c"/>`
  },
  sheep: {
    food: 'flower', tailO: '86px 92px', eyeY: 54, mouth: [60, 72], cheekY: 66, white: true, mouthC: '#fff', happyC: '#fff',
    tail: `<circle cx="92" cy="90" r="9" fill="#fafafa" stroke="#e4e4e4" stroke-width="2"/>`,
    body: `<g fill="#fafafa" stroke="#e4e4e4" stroke-width="2">${[[38, 90], [52, 84], [68, 84], [82, 90], [44, 102], [60, 104], [76, 102], [60, 92]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13"/>`).join('')}</g>${feet('#4a4148')}`,
    back: `<ellipse cx="30" cy="54" rx="12" ry="6" fill="#4a4148" transform="rotate(15 30 54)"/><ellipse cx="90" cy="54" rx="12" ry="6" fill="#4a4148" transform="rotate(-15 90 54)"/>`,
    head: `<ellipse cx="60" cy="58" rx="23" ry="26" fill="#4a4148"/>`,
    front: `<g fill="#fafafa" stroke="#e4e4e4" stroke-width="2"><circle cx="46" cy="36" r="10"/><circle cx="60" cy="31" r="11"/><circle cx="74" cy="36" r="10"/></g>
      <ellipse cx="55" cy="66" rx="2" ry="2.6" fill="#2a2428"/><ellipse cx="65" cy="66" rx="2" ry="2.6" fill="#2a2428"/>`
  }
};

function animalSVG(k) {
  const A = ANIMALS[k], [mx, my] = A.mouth;
  const closed = A.smile === false ? '' : `<path d="M${mx - 6} ${my} Q${mx} ${my + 5} ${mx + 6} ${my}" stroke="${A.mouthC || '#5a3a2a'}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="117" rx="40" ry="4" fill="rgba(0,0,0,.15)"/>
    <g class="feed-tail" style="transform-origin:${A.tailO}">${A.tail}</g>
    <g class="feed-body">${A.body}</g>
    ${A.back || ''}${A.head}${A.front || ''}
    ${cheeks(A.cheekY)}
    <g class="feed-eyes">${eyes(A.eyeY, 11, A.white)}</g>
    <g class="feed-happy">${happy(A.eyeY, 11, A.happyC)}</g>
    <g class="feed-mc">${closed}</g>
    <ellipse class="feed-mo" cx="${mx}" cy="${my + 1}" rx="6" ry="5" fill="#c2405a"/></svg>`;
}

// ---------- Bakgrund ----------
const BG = `
  <svg class="feed-sun" viewBox="0 0 100 100"><g stroke="#ffd23f" stroke-width="6" stroke-linecap="round">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M50 6 V16" transform="rotate(${i * 45} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="26" fill="#ffe066"/></svg>
  <svg class="feed-cloud" viewBox="0 0 120 60" style="left:0"><g fill="#fff"><circle cx="35" cy="38" r="18"/><circle cx="60" cy="28" r="24"/><circle cx="86" cy="38" r="18"/><rect x="30" y="38" width="60" height="18" rx="9"/></g></svg>
  <svg class="feed-cloud" viewBox="0 0 120 60" style="left:0;top:14%;height:6vh;animation-duration:85s;animation-delay:-40s"><g fill="#fff"><circle cx="35" cy="38" r="18"/><circle cx="60" cy="28" r="24"/><circle cx="86" cy="38" r="18"/><rect x="30" y="38" width="60" height="18" rx="9"/></g></svg>
  <svg class="feed-hills" viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M0 20 V10 Q15 0 32 8 Q50 16 66 6 Q84 -2 100 9 V20Z" fill="#b7e39c"/></svg>
  <svg class="feed-barn" viewBox="0 0 100 100"><path d="M8 44 L50 12 L92 44 V98 H8Z" fill="#c9473d"/><path d="M2 46 L50 8 L98 46" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round"/>
    <rect x="32" y="58" width="36" height="40" fill="#a8362e" stroke="#fff" stroke-width="3"/><path d="M32 58 L68 98 M68 58 L32 98" stroke="#fff" stroke-width="3"/><circle cx="50" cy="36" r="7" fill="#fff6d6" stroke="#fff" stroke-width="2"/></svg>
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

  const count = document.createElement('div');
  count.className = 'count';
  count.textContent = `0/${goal}`;
  root.append(count);

  // Välj djur och fördela hur många gånger varje djur vill äta
  const kinds = Object.keys(ANIMALS).sort(() => Math.random() - 0.5).slice(0, n);
  const cellW = vw / n;
  const S = Math.min(vh * 0.36, cellW * 0.82);
  const animalTop = vh * 0.72 - S;
  const animals = kinds.map((k, i) => {
    const cx = cellW * (i + 0.5);
    const el = document.createElement('div');
    el.className = 'feed-animal';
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
    later(() => say(FULL_SV[a.k], null, true), 350); // efter djurets eget läte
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
