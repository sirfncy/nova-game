// ============================================================
//  Gatans ändar: havet längst till vänster, skogen längst till höger.
//  Ritas i gatans egen skala: 10 SVG-enheter = 1vh, så marken och vägen
//  (28vh gräs, väg 3–14vh från botten) möts exakt.
// ============================================================
import { sfx } from './audio.js';
import { birdSVG } from './art.js';
import { burst } from './fx.js';

export const SHORE_VH = 150;   // havets bredd
export const SHORE_LAND = 106; // här börjar vägen (vägslutet vid stranden)
export const SEA_EDGE = 60;    // vattnet når hit (vid gatans marknivå) – här kan figurerna bada
export const WOODS_VH = 170;   // skogens bredd
export const WOODS_ROAD = 40;  // vägen tar slut så här långt in i skogen

const vh = n => innerHeight * n / 100;
const rnd = (a, b) => a + Math.random() * (b - a);
const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
// samma "slump" varje gång, så skogen ser likadan ut
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

// ---------- Vägslut (rundad ände på vägen) ----------
// Samma yta som .road i style.css (10 enheter = 1vh), så att skarven inte syns. Änden täcker 8,5vh av vägen;
// de vita strecken (.road::after) börjar och slutar utanför den.
const roadEnd = (x, top, side) => {
  const s = side === 'left' ? 0 : 1, f = side === 'left' ? -1 : 1, b = top + 140, e = x - f * 85;
  const shape = (y, r) => `M${e} ${y} H${x} A${r} ${r} 0 0 ${s} ${x} ${b} H${e}Z`;
  const vert = (id, y1, y2, a, b2) => `<linearGradient id="${id}-${side}" gradientUnits="userSpaceOnUse" x1="0" y1="${y1}" x2="0" y2="${y2}"><stop offset="0" ${a}/><stop offset="1" ${b2}/></linearGradient>`;
  return `<defs>${vert('road-g', top + 10, b, 'stop-color="#98a4ba"', 'stop-color="#86909f"')}${vert('road-s', top + 10, top + 24, 'stop-color="#000" stop-opacity=".2"', 'stop-color="#000" stop-opacity="0"')}
      <pattern id="road-p-${side}" y="${top + 10}" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="2.1" fill="#fff" opacity=".07"/>${[[0, 0], [16, 0], [0, 16], [16, 16]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="2.1" opacity=".06"/>`).join('')}</pattern></defs>
    <path d="${shape(top, 70)}" fill="#c9d1e0"/>${['road-g', 'road-p', 'road-s'].map(id => `<path d="${shape(top + 10, 65)}" fill="url(#${id}-${side})"/>`).join('')}`;
};

// ============================================================
//  HAVET
// ============================================================
function shoreSVG() {
  const waves = [[90, 262], [470, 250], [250, 318], [560, 330], [70, 398], [400, 392], [190, 478], [460, 470], [60, 566], [330, 572]]
    .map(([x, y], i) => `<path class="wv" style="animation-delay:${-i * .7}s" d="M${x} ${y} q16 -11 32 0 t32 0 t32 0" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".75"/>`).join('');
  const coast = 'M822 212 C800 300 690 380 640 470 C610 530 600 590 590 640';
  const shells = [[700, 560, '#ffb3c7'], [760, 610, '#fff1d6'], [980, 600, '#ffb3c7'], [870, 420, '#fff1d6'], [1010, 470, '#ffd6a5']]
    .map(([x, y, c]) => `<g class="tapit shell"><circle cx="${x}" cy="${y - 5}" r="24" fill="transparent"/><path d="M${x - 10} ${y} Q${x} ${y - 16} ${x + 10} ${y}Z" fill="${c}" stroke="#e8a3a3" stroke-width="2"/></g>`).join('');
  return `<svg viewBox="0 0 1500 640" preserveAspectRatio="xMinYMax meet" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sea-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6e3fb"/><stop offset=".2" stop-color="#5cc4f0"/><stop offset="1" stop-color="#2f97d6"/></linearGradient>
      <linearGradient id="sand-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7ad"/><stop offset="1" stop-color="#f3cc80"/></linearGradient>
    </defs>
    <!-- fyren på en liten ö -->
    <g class="tapit lighthouse">
      <path d="M58 218 Q86 182 136 188 Q190 178 226 218Z" fill="#8c95a6"/><path d="M90 200 Q120 186 150 196" stroke="#a9b1c0" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M124 196 L132 92 H160 L168 196Z" fill="#fff"/>
      <path d="M126 170 L128 146 H164 L166 170Z M129 128 L130 110 H162 L163 128Z" fill="#ff6b6b"/>
      <rect x="126" y="70" width="40" height="24" rx="6" fill="#ffe680"/><path d="M122 70 Q146 40 170 70Z" fill="#ff6b6b"/>
      <circle class="beam" cx="146" cy="82" r="26" fill="#fff6a8"/>
      <rect x="122" y="92" width="48" height="6" rx="3" fill="#5c6475"/>
    </g>
    <!-- sand, våt sand vid vattnet -->
    <path d="M812 214 Q872 194 940 212 C1012 252 1052 322 1072 380 C1084 430 1110 470 1120 520 L1124 640 H590 C600 590 610 530 640 470 C690 380 800 300 812 214Z" fill="url(#sand-g)"/>
    <path d="${coast}" stroke="#e3b866" stroke-width="44" fill="none" opacity=".55"/>
    <path d="M960 236 q10 -24 4 -40 M972 240 q14 -18 22 -26 M952 240 q-8 -18 -20 -24 M1040 312 q8 -22 2 -36 M1052 316 q14 -16 22 -22" stroke="#7cc07a" stroke-width="6" fill="none" stroke-linecap="round"/>
    <!-- vattnet -->
    <path class="water" d="M0 210 H822 C800 300 690 380 640 470 C610 530 600 590 590 640 H0Z" fill="url(#sea-g)"/>
    <rect x="0" y="206" width="826" height="8" rx="4" fill="#d6f4ff" opacity=".9"/>
    <path class="foam" d="${coast}" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="40 26"/>
    <g pointer-events="none">${waves}</g>
    <!-- bryggan -->
    <g><rect x="430" y="432" width="290" height="18" rx="6" fill="#c08a5c"/><path d="M460 441 H700" stroke="#a6714a" stroke-width="3" stroke-dasharray="24 8"/>
      ${[452, 532, 612, 692].map(x => `<rect x="${x - 7}" y="446" width="14" height="${x > 650 ? 40 : 64}" rx="5" fill="#8a6142"/>`).join('')}</g>
    <!-- parasoll, sandslott, hink -->
    <g class="tapit parasol"><rect x="955" y="330" width="9" height="190" rx="4" fill="#fff"/>
      <path d="M870 352 Q960 268 1050 352Z" fill="#ff6b8b"/><path d="M916 352 Q930 296 960 289 Q990 296 1004 352Z" fill="#fff"/><path d="M944 352 Q948 300 960 289 Q972 300 976 352Z" fill="#ff6b8b"/>
      <path d="M870 352 q15 10 30 0 t30 0 t30 0 t30 0 t30 0 t30 0" fill="#ff6b8b"/></g>
    <g class="castle" transform="translate(760 450)"><rect x="-20" y="-40" width="150" height="130" fill="transparent"/>
      <path class="cs-pile" d="M-14 84 Q0 52 30 50 Q46 30 62 44 Q84 40 96 58 Q122 62 124 84Z" fill="#ebbd62"/>
      <g class="cs-up"><rect x="0" y="40" width="110" height="44" rx="8" fill="#f0c46e"/>
      <rect x="6" y="6" width="30" height="50" rx="5" fill="#ebbd62"/><rect x="74" y="6" width="30" height="50" rx="5" fill="#ebbd62"/><rect x="40" y="18" width="30" height="40" rx="5" fill="#f2c977"/>
      <path d="M6 6 h8 v-8 h7 v8 h8 v-8 h7 v8 M74 6 h8 v-8 h7 v8 h8 v-8 h7 v8" fill="none" stroke="#ebbd62" stroke-width="7" stroke-linejoin="round"/>
      <rect x="45" y="58" width="20" height="26" rx="10" fill="#d9a34c"/><path d="M55 18 V-16" stroke="#8a6142" stroke-width="3"/><path d="M55 -16 l22 7 -22 7Z" fill="#4d96ff"/></g></g>
    <g transform="translate(905 540)"><g class="tapit pail"><rect x="-8" y="-34" width="112" height="86" fill="transparent"/><path d="M0 0 H44 L38 46 H6Z" fill="#4d96ff"/><path d="M2 2 Q22 -30 42 2" stroke="#2f6fd0" stroke-width="4" fill="none"/><rect x="-2" y="-2" width="48" height="8" rx="4" fill="#77b0ff"/>
      <path d="M58 46 L80 -6" stroke="#ffd23f" stroke-width="6" stroke-linecap="round"/><path d="M72 -6 Q80 -30 92 -6Z" fill="#ffd23f"/></g></g>
    ${shells}
    <!-- vägen tar slut vid stranden -->
    ${roadEnd(SHORE_LAND * 10 - 5, 500, 'left')}
  </svg>`;
}

const boatSVG = () => `<svg viewBox="0 0 170 170" xmlns="http://www.w3.org/2000/svg" overflow="visible">
  <path d="M84 14 V124" stroke="#8a6142" stroke-width="6" stroke-linecap="round"/>
  <path d="M90 20 Q140 70 150 116 H90Z" fill="#fff" stroke="#e8edf3" stroke-width="3" stroke-linejoin="round"/>
  <path d="M78 34 Q44 80 30 116 H78Z" fill="#ffb3c7" stroke="#ff8fab" stroke-width="3" stroke-linejoin="round"/>
  <path d="M84 14 l26 8 -26 8Z" fill="#ffd23f"/>
  <path d="M10 120 H162 Q154 156 120 158 H44 Q18 156 10 120Z" fill="#ff6b6b"/>
  <path d="M14 132 H158" stroke="#fff" stroke-width="6" opacity=".9"/>
  <circle cx="58" cy="143" r="6" fill="#fff"/><circle cx="84" cy="143" r="6" fill="#fff"/><circle cx="110" cy="143" r="6" fill="#fff"/>
  <path d="M0 160 q14 -9 28 0 t28 0 t28 0 t28 0 t28 0 t28 0" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"/>
</svg>`;

const fishSVG = (c = '#ff9f1c') => `<svg viewBox="0 0 80 46" xmlns="http://www.w3.org/2000/svg"><path d="M58 23 L78 6 Q74 23 78 40Z" fill="${c}"/><ellipse cx="34" cy="23" rx="30" ry="18" fill="${c}"/>
  <path d="M30 8 Q40 23 30 38" stroke="#fff" stroke-width="4" fill="none" opacity=".6"/><circle cx="16" cy="18" r="5" fill="#fff"/><circle cx="15" cy="18" r="2.6" fill="#2b2430"/>
  <path d="M6 28 q5 3 9 0" stroke="#2b2430" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;

const crabSVG = () => `<svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg" overflow="visible"><ellipse cx="60" cy="76" rx="42" ry="4" fill="rgba(0,0,0,.12)"/>
  <g stroke="#e8573f" stroke-width="7" stroke-linecap="round" fill="none"><path d="M34 52 L16 66 M38 58 L26 74 M86 52 L104 66 M82 58 L94 74"/><path d="M36 40 Q18 36 14 22 M84 40 Q102 36 106 22"/></g>
  <path d="M4 20 Q6 4 20 6 Q14 14 22 20 Q12 28 4 20Z M116 20 Q114 4 100 6 Q106 14 98 20 Q108 28 116 20Z" fill="#ff6b52"/>
  <ellipse cx="60" cy="48" rx="34" ry="22" fill="#ff6b52"/><path d="M48 30 V16 M72 30 V16" stroke="#e8573f" stroke-width="5" stroke-linecap="round"/>
  <circle cx="48" cy="14" r="8" fill="#fff"/><circle cx="72" cy="14" r="8" fill="#fff"/><circle cx="49" cy="15" r="4" fill="#2b2430"/><circle cx="71" cy="15" r="4" fill="#2b2430"/>
  <path d="M50 54 Q60 62 70 54" stroke="#b53a2a" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="40" cy="48" r="5" fill="#ffa3a3" opacity=".7"/><circle cx="80" cy="48" r="5" fill="#ffa3a3" opacity=".7"/></svg>`;

// ============================================================
//  SKOGEN
// ============================================================
function fir(x, by, h, c, light) {
  const tr = `<rect x="${x - h * .045}" y="${by - h * .2}" width="${h * .09}" height="${h * .2}" rx="${h * .03}" fill="#8a5a3c"/>`;
  let tiers = '';
  for (let i = 0; i < 3; i++) {
    const w = h * (.62 - i * .14), yb = by - h * (.14 + i * .24), yt = yb - h * (.42 - i * .06);
    tiers += `<path d="M${x - w / 2} ${yb} Q${x} ${yb + h * .05} ${x + w / 2} ${yb} L${x} ${yt}Z" fill="${c}" stroke="${c}" stroke-width="${h * .04}" stroke-linejoin="round"/>`;
    tiers += `<path d="M${x - w / 2 + h * .03} ${yb - h * .01} L${x} ${yt + h * .03} L${x - w * .08} ${yb}Z" fill="${light}" opacity=".55"/>`;
    const k = i === 2 ? .5 : .62, hw = w / 2 * k, y = yt + (yb - yt) * k, u = h * .022; // snön ligger på övre delen av varje våning
    tiers += `<path class="snowcap" d="M${x} ${yt} L${x + hw} ${y} Q${x + hw * .72} ${y - u * 1.6} ${x + hw * .45} ${y + u} Q${x + hw * .12} ${y - u * 2} ${x - hw * .2} ${y + u} Q${x - hw * .6} ${y - u * 2} ${x - hw} ${y}Z" fill="#fff" stroke="#fff" stroke-width="${h * .04}" stroke-linejoin="round"/>`;
  }
  return tr + tiers;
}
function leafy(x, by, h, c1, c2) {
  const r = h * .3;
  return `<rect x="${x - h * .05}" y="${by - h * .5}" width="${h * .1}" height="${h * .5}" rx="${h * .04}" fill="#9b6b4a"/>
    <circle cx="${x}" cy="${by - h * .66}" r="${r}" fill="${c1}"/><circle cx="${x - r * .62}" cy="${by - h * .52}" r="${r * .62}" fill="${c2}"/><circle cx="${x + r * .66}" cy="${by - h * .55}" r="${r * .64}" fill="${c2}"/>
    <circle cx="${x - r * .3}" cy="${by - h * .78}" r="${r * .32}" fill="#fff" opacity=".12"/>
    <path class="snowcap" transform="translate(${x} ${by - h * .66}) scale(${r})" d="M-.9 -.436 A1 1 0 0 1 .9 -.436 Q.62 -.62 .4 -.36 Q.12 -.72 -.16 -.4 Q-.5 -.74 -.9 -.436Z" fill="#fff"/>`;
}
const shroom = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="tapit shroom"><circle cx="0" cy="-28" r="42" fill="transparent"/><rect x="-7" y="-30" width="14" height="30" rx="6" fill="#fff6e6"/><path d="M-26 -26 Q0 -60 26 -26Z" fill="#ff5e5e"/>
  <circle cx="-11" cy="-36" r="4" fill="#fff"/><circle cx="6" cy="-42" r="4.6" fill="#fff"/><circle cx="15" cy="-31" r="3.4" fill="#fff"/></g></g>`;

function woodsSVG() {
  const R = seeded(7);
  const F = WOODS_ROAD * 10; // vägens slut (x)
  let far = '', mid = '', front = '';
  // längst bak: blågröna granar tätt
  for (let x = F - 160; x < 1720; x += 46 + R() * 22) {
    const h = 150 + R() * 80, by = 446 + R() * 10;
    far += R() < .8 ? fir(x, by, h, '#5aa37e', '#7cc39a') : leafy(x, by, h * .9, '#77b98a', '#68ad7e');
  }
  // mitten: blandskog
  for (let x = F - 60 + R() * 30; x < 1720; x += 82 + R() * 40) {
    const h = 250 + R() * 120, by = 486 + R() * 40;
    mid += R() < .62 ? fir(x, by, h, R() < .5 ? '#3f9d6a' : '#2f8a5a', '#6cc08a') : leafy(x, by, h * .9, '#5fbf6a', '#4aa85a');
  }
  // framför: några stora träd
  front += fir(1290, 716, 600, '#2f7d55', '#5fae7c') + leafy(860, 712, 470, '#4aa85a', '#3f9a52') + fir(1600, 724, 660, '#2a7650', '#5fae7c');
  // skogskanten börjar glest
  const edge = fir(F - 230, 444, 120, '#5aa37e', '#7cc39a') + fir(F - 150, 448, 170, '#3f9d6a', '#6cc08a') + leafy(F - 70, 450, 200, '#6cc580', '#5fbf6a');
  return `<svg viewBox="0 0 1700 720" preserveAspectRatio="xMaxYMax meet" xmlns="http://www.w3.org/2000/svg">
    <g class="trees">${edge}${far}</g>
    <!-- skogsmarken täcker vägen -->
    <path d="M${F - 120} 440 C${F - 70} 470 ${F - 20} 520 ${F + 10} 580 L${F + 12} 700 C${F + 8} 710 ${F + 4} 716 ${F} 720 H1700 V440Z" fill="#5fc16f"/>
    <path d="M${F - 120} 440 C${F - 80} 444 ${F} 442 1700 440 V452 H${F - 100}Z" fill="#7ccf8a"/>
    <g fill="#52b062">${[[F + 200, 600, 110, 18], [F + 520, 690, 140, 16], [F + 820, 560, 120, 14], [F + 1100, 650, 150, 18]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`).join('')}</g>
    <path class="snowcap" d="M${F - 120} 440 C${F - 70} 470 ${F - 20} 520 ${F + 10} 580 L${F + 12} 700 C${F + 8} 710 ${F + 4} 716 ${F} 720 H1700 V440Z" fill="#f4f8fd"/>
    <g class="trees">${mid}</g>
    <!-- stigen in i skogen -->
    <path d="M${F + 30} 596 C${F + 130} 560 ${F + 170} 530 ${F + 250} 510 C${F + 320} 494 ${F + 380} 486 ${F + 440} 478 L${F + 448} 488 C${F + 390} 500 ${F + 330} 512 ${F + 280} 528 C${F + 200} 556 ${F + 150} 620 ${F + 50} 676Z" fill="#dcb987"/>
    ${roadEnd(F, 580, 'right')}
    <g class="trees">${front}</g>
    <g class="tapit stump"><path d="M1150 700 v-46 q30 -10 60 0 v46Z" fill="#a8744c"/><ellipse cx="1180" cy="654" rx="30" ry="9" fill="#e6c08f"/><ellipse cx="1180" cy="654" rx="18" ry="5" fill="none" stroke="#c99467" stroke-width="3"/></g>
    ${shroom(F + 170, 704, 1.1)}${shroom(F + 215, 712, .8)}${shroom(1062, 640)}${shroom(1430, 706, 1.2)}${shroom(980, 560, .7)}
    <g fill="#4aa85a">${[[F + 330, 700], [1110, 712], [1500, 690]].map(([x, y]) => `<path d="M${x} ${y} q-30 -40 -48 -36 q26 6 40 36Z M${x} ${y} q30 -44 50 -40 q-28 8 -42 40Z M${x} ${y} q-4 -50 6 -60 q2 30 0 60Z"/>`).join('')}</g>
  </svg>`;
}

const deerSVG = () => `<svg viewBox="0 0 150 160" xmlns="http://www.w3.org/2000/svg" overflow="visible"><ellipse cx="72" cy="156" rx="46" ry="4" fill="rgba(0,0,0,.14)"/>
  <g fill="#b9774a"><rect x="40" y="96" width="11" height="56" rx="5"/><rect x="56" y="98" width="11" height="54" rx="5"/><rect x="92" y="98" width="11" height="54" rx="5"/><rect x="106" y="96" width="11" height="56" rx="5"/></g>
  <g fill="#5a3a26"><rect x="40" y="146" width="11" height="7" rx="3"/><rect x="56" y="146" width="11" height="7" rx="3"/><rect x="92" y="146" width="11" height="7" rx="3"/><rect x="106" y="146" width="11" height="7" rx="3"/></g>
  <ellipse cx="34" cy="74" rx="9" ry="7" fill="#fff"/>
  <rect x="32" y="66" width="92" height="44" rx="22" fill="#c98653"/>
  <g fill="#fff" opacity=".7"><circle cx="58" cy="76" r="4"/><circle cx="74" cy="72" r="3.4"/><circle cx="90" cy="78" r="4"/><circle cx="68" cy="86" r="3"/></g>
  <path class="neck" d="M104 84 Q108 50 118 34 L134 40 Q126 62 122 88Z" fill="#c98653"/>
  <g class="dhead"><ellipse cx="128" cy="34" rx="17" ry="15" fill="#c98653"/><ellipse cx="141" cy="40" rx="9" ry="7" fill="#e3b48a"/><circle cx="148" cy="38" r="3.4" fill="#2b2430"/>
  <circle cx="129" cy="30" r="3.4" fill="#2b2430"/><circle cx="130" cy="29" r="1.2" fill="#fff"/>
  <path class="ear" d="M118 22 Q104 4 112 0 Q122 6 122 20Z" fill="#b9774a"/><path class="ear" d="M128 20 Q130 2 138 2 Q140 14 132 22Z" fill="#b9774a"/></g></svg>`;

const hedgehogSVG = () => `<svg viewBox="0 0 110 70" xmlns="http://www.w3.org/2000/svg" overflow="visible"><ellipse cx="54" cy="66" rx="40" ry="4" fill="rgba(0,0,0,.14)"/>
  <g class="hh-body"><g fill="#6b4a33"><rect x="26" y="50" width="10" height="14" rx="4"/><rect x="64" y="50" width="10" height="14" rx="4"/></g>
  <path d="M10 48 Q8 26 26 14 L30 4 L38 12 L44 0 L52 10 L60 0 L66 12 L74 4 L78 16 Q92 26 90 46 Q70 58 40 56 Q18 56 10 48Z" fill="#7a5a40"/>
  <path d="M80 30 Q100 34 104 46 Q96 56 80 52Z" fill="#e8c9a0"/><circle cx="104" cy="45" r="4" fill="#2b2430"/><circle cx="90" cy="38" r="3" fill="#2b2430"/></g>
  <g class="hh-ball"><circle cx="54" cy="40" r="26" fill="#7a5a40"/>${Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return `<path d="M${54 + Math.cos(a) * 22} ${40 + Math.sin(a) * 22} L${54 + Math.cos(a + .2) * 34} ${40 + Math.sin(a + .2) * 34} L${54 + Math.cos(a + .4) * 22} ${40 + Math.sin(a + .4) * 22}Z" fill="#6b4a33"/>`; }).join('')}</g></svg>`;

// ---------- Bakgrunden (parallax) ----------
// Granar som tittar upp bakom kullarna i skogsänden
export function farFirsSVG(color, light, big) {
  const R = seeded(big ? 11 : 5);
  let s = '';
  for (let x = 1320; x > 120; x -= (big ? 70 : 52) * (1 + (1320 - x) / 900) + R() * 20) {
    const k = 1 - Math.max(0, 900 - x) / 1100, h = (big ? 210 : 160) * (.7 + R() * .35) * k;
    s += `<path d="M${x - h * .28} 340 L${x} ${340 - h} L${x + h * .28} 340Z" fill="${color}" stroke="${color}" stroke-width="10" stroke-linejoin="round"/><path d="M${x - h * .22} 330 L${x} ${348 - h} L${x - h * .02} 330Z" fill="${light}" opacity=".35"/>`;
  }
  return `<svg class="edge-firs" viewBox="0 0 1300 340" preserveAspectRatio="xMaxYMax meet" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
const gullSVG = () => `<svg viewBox="0 0 60 24" xmlns="http://www.w3.org/2000/svg"><path d="M4 16 Q16 2 30 14 Q44 2 56 16" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// Långt borta på kullarna: skogsdungar, röda stugor, får, en kyrka och en väderkvarn. Bara bakgrund, svarar inte på tryck.
const mini = {
  fir: (x, h, c, l) => `<path d="M${x} ${58 - h} L${x + h * .27} 58 H${x - h * .27}Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><path d="M${x - h * .02} ${64 - h} L${x - h * .2} 56 H${x - h * .04}Z" fill="${l}" opacity=".45"/><path class="snowcap" d="M${x} ${57 - h} L${x + h * .13} ${59 - h * .5} Q${x} ${54 - h * .4} ${x - h * .13} ${59 - h * .5}Z" fill="#fff"/>`,
  leaf: (x, h, c, l) => `<path d="M${x} 58 V${58 - h * .5}" stroke="#8a7a5a" stroke-width="3"/><circle cx="${x}" cy="${58 - h * .62}" r="${h * .36}" fill="${c}"/><circle cx="${x - h * .1}" cy="${58 - h * .72}" r="${h * .17}" fill="${l}" opacity=".5"/><path class="snowcap" d="M${x - h * .32} ${58 - h * .7} Q${x - h * .22} ${56 - h} ${x} ${56 - h} Q${x + h * .22} ${56 - h} ${x + h * .32} ${58 - h * .7} Q${x} ${58 - h * .82} ${x - h * .32} ${58 - h * .7}Z" fill="#fff"/>`
};
const grove = (list, c) => `<svg viewBox="0 0 ${list[list.length - 1][1] + 22} 60" xmlns="http://www.w3.org/2000/svg">${list.map(([k, x, h]) => mini[k](x, h, ...c[k])).join('')}</svg>`;
const cottage = `<svg viewBox="0 0 60 44" xmlns="http://www.w3.org/2000/svg"><rect x="8" y="20" width="44" height="23" fill="#c4574a"/><path d="M8 43 V20 M52 43 V20" stroke="#fff" stroke-width="2.6"/><path d="M4 22 L16 6 H44 L56 22Z" fill="#6b4a42"/><rect x="38" y="2" width="6" height="9" fill="#8d6a60"/><path class="snowcap" d="M4 22 L16 6 H44 L56 22 Q48 18 40 21 Q30 17 22 21 Q12 18 4 22Z" fill="#fff"/><g class="far-win" fill="#e8f6ff"><rect x="14" y="27" width="8" height="8"/><rect x="39" y="27" width="8" height="8"/></g><rect x="26" y="28" width="8" height="15" fill="#fff"/></svg>`;
const church = `<svg viewBox="0 0 110 120" xmlns="http://www.w3.org/2000/svg"><rect x="34" y="70" width="70" height="48" fill="#fbf7ef"/><path d="M34 118 V70 H46 V118Z" fill="#e2dccf"/><path d="M30 73 L42 48 H98 L108 73Z" fill="#b5604c"/><rect x="10" y="46" width="30" height="72" fill="#fffdf7"/><path d="M32 46 H40 V118 H32Z" fill="#e2dccf"/><path d="M6 48 L25 8 L44 48Z" fill="#6f8f86"/><path d="M25 10 V0 M21 4 H29" stroke="#d9a93a" stroke-width="2.6"/><path class="snowcap" d="M30 73 L42 48 H98 L108 73 Q96 67 84 72 Q70 66 58 72 Q44 67 30 73Z M12 36 L25 8 L38 36 Q25 30 12 36Z" fill="#fff"/><g class="far-win" fill="#bfe0f2"><path d="M54 104 V90 Q54 83 59 83 Q64 83 64 90 V104Z M74 104 V90 Q74 83 79 83 Q84 83 84 90 V104Z M20 68 V60 Q20 55 25 55 Q30 55 30 60 V68Z"/></g><path d="M19 118 V104 Q19 96 25 96 Q31 96 31 104 V118Z" fill="#a9785a"/></svg>`;
const windmill = `<svg viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg"><path d="M36 118 L42 52 H60 L66 118Z" fill="#fbf4e6"/><path d="M54 52 H60 L66 118 H55Z" fill="#e0d5c0"/><path d="M38 54 Q38 38 51 38 Q64 38 64 54Z" fill="#b5604c"/><path class="snowcap" d="M39 48 Q41 37 51 37 Q61 37 63 48 Q51 43 39 48Z" fill="#fff"/><g transform="translate(51 50) rotate(24)"><g stroke="#8a6a4c" stroke-width="2.6"><path d="M0 0 V-46 M0 0 V46 M0 0 H-46 M0 0 H46"/></g><g fill="#fffdf6" stroke="#cbb99a" stroke-width="1.4"><path d="M1 -12 H11 V-45 H1Z M-1 12 H-11 V45 H-1Z M-12 -1 V-11 H-45 V-1Z M12 1 V11 H45 V1Z"/></g></g><circle cx="51" cy="50" r="3.6" fill="#8a6a4c"/><g class="far-win" fill="#bfe0f2"><rect x="46" y="70" width="8" height="9" rx="3"/></g><path d="M45 118 V104 Q45 99 50.500 99 Q56 99 56 104 V118Z" fill="#a9785a"/></svg>`;
const flock = `<svg viewBox="0 0 90 30" xmlns="http://www.w3.org/2000/svg">${[[14, 18], [44, 22], [72, 16]].map(([x, y]) => `<path d="M${x - 5} ${y} V${y + 7} M${x + 4} ${y} V${y + 7}" stroke="#6d6470" stroke-width="2"/><ellipse cx="${x}" cy="${y - 2}" rx="10" ry="6.5" fill="#fff"/><circle cx="${x + 10}" cy="${y - 5}" r="3.6" fill="#6d6470"/>`).join('')}</svg>`;
const G1 = [['fir', 14, 34], ['fir', 30, 48], ['leaf', 50, 32], ['fir', 68, 40]], G2 = [['leaf', 18, 34], ['leaf', 40, 42], ['fir', 60, 36]], G3 = [['fir', 12, 30], ['fir', 26, 42], ['fir', 42, 52], ['fir', 58, 38], ['leaf', 80, 30]], G4 = [['leaf', 20, 38], ['fir', 40, 46]];
// [procent av bredden, vad, höjd i vh]. Toppen av kullen där räknas ut med samma formel som i hillsSVG.
function hillBits(layer, amp, freq, phase, sink, items) {
  layer.insertAdjacentHTML('beforeend', `<div class="hill-bits">${items.map(([x, svg, h, dx = 0]) => `<i style="left:${x}%;bottom:calc(${(100 + amp * (.5 + .5 * Math.sin(x / 100 * Math.PI * 2 * freq + phase))) / 2}% - ${sink + dx}vh);height:${h}vh">${svg}</i>`).join('')}</div>`);
}

export function decorateBackdrop() {
  const far = document.getElementById('hills-far'), near = document.getElementById('hills-near'), clouds = document.getElementById('clouds');
  far.insertAdjacentHTML('afterbegin', farFirsSVG('#86c79c', '#b6e3c2', false));
  near.insertAdjacentHTML('afterbegin', farFirsSVG('#5fae7c', '#9fd6ad', true));
  const F = { fir: ['#7fc394', '#c9efcf'], leaf: ['#93d19c', '#d6f3cf'] }, N = { fir: ['#5bb077', '#a5dcae'], leaf: ['#72c47f', '#b9e8b4'] };
  hillBits(far, 70, 5, .5, .7, [[14.5, grove(G2, F), 4.6], [17, grove(G1, F), 5.6], [20.5, cottage, 3], [22.5, grove(G4, F), 4.6], [27, grove(G3, F), 6], [30.5, church, 10.5], [33, grove(G2, F), 4.8], [38, grove(G1, F), 5.8], [41.5, cottage, 3.2], [43.4, cottage, 2.8], [45.5, grove(G4, F), 5], [51, grove(G3, F), 6], [53.8, windmill, 10], [57.2, grove(G2, F), 4.8], [62, grove(G1, F), 5.8], [64.6, cottage, 3.2], [67, grove(G4, F), 5], [72, grove(G3, F), 6], [75.5, church.replace(/#b5604c/g, '#5f6f88'), 9.5], [79, grove(G2, F), 5], [83, grove(G1, F), 5.8]]);
  hillBits(near, 55, 7, 2, .8, [[13, grove(G4, N), 6], [17.6, grove(G2, N), 5.6], [22.8, grove(G1, N), 6.8], [27.8, flock, 2.6, 1.6], [30, grove(G2, N), 6], [36.5, grove(G3, N), 7.4], [41.5, cottage, 4.2], [44, grove(G4, N), 6], [51.5, grove(G2, N), 6], [54.6, flock, 2.6, 1.6], [57, grove(G1, N), 7], [64.5, grove(G4, N), 6.2], [67.5, cottage, 4.2], [70, grove(G3, N), 7.4], [76.5, flock, 2.6, 1.6], [79, grove(G2, N), 6], [85, grove(G1, N), 7]]);
  [[3, 62, 0], [7, 50, -.4], [12, 70, -.8]].forEach(([l, t, d]) => {
    const g = document.createElement('div');
    g.className = 'gull';
    g.style.cssText = `left:${l}vw;top:${t}%;animation-delay:${d}s`;
    g.innerHTML = gullSVG();
    clouds.append(g);
  });
}
// Kullarna planar ut mot havet: maska bort dem där havets horisont syns
export function maskBackdrop() {
  ['hills-far', 'hills-near'].forEach(id => {
    const m = `linear-gradient(90deg, transparent ${vh(88)}px, #000 ${vh(SHORE_VH + 20)}px)`;
    const l = document.getElementById(id);
    l.style.webkitMaskImage = l.style.maskImage = m;
  });
}

// ============================================================
//  Bygg ändarna på gatan
// ============================================================
function jumpFish(shore, x, y, big) {
  // x, y i px relativt havet (y = vattenytan där fisken hoppar)
  const f = document.createElement('button');
  f.className = 'fish';
  f.setAttribute('aria-label', 'Fisk');
  const c = ['#ff9f1c', '#ffd23f', '#ff6b8b', '#c77dff'][(Math.random() * 4) | 0];
  f.innerHTML = fishSVG(c);
  f.style.left = x + 'px'; f.style.top = y + 'px';
  shore.append(f);
  const dir = Math.random() < .5 ? -1 : 1, dx = vh(big ? 14 : 9) * dir, hgt = vh(big ? 22 : 13);
  if (dir > 0) f.firstChild.style.transform = 'scaleX(-1)';
  const splash = (px) => { const r = shore.getBoundingClientRect(); burst(r.left + px, r.top + y + vh(2), { n: 8, r: 50, colors: ['#fff', '#bfeaff', '#7fd4f5'] }); };
  splash(x); sfx.splash();
  f.addEventListener('tap', () => { sfx.pling((Math.random() * 8) | 0); restart(f, 'wow'); });
  const a = f.animate([
    { transform: `translate(-50%,0) rotate(${-50 * dir}deg)`, opacity: 0 },
    { opacity: 1, offset: .12 },
    { transform: `translate(calc(-50% + ${dx / 2}px), ${-hgt}px) rotate(0deg)`, offset: .5 },
    { opacity: 1, offset: .88 },
    { transform: `translate(calc(-50% + ${dx}px), 0) rotate(${50 * dir}deg)`, opacity: 0 }
  ], { duration: big ? 1500 : 1100, easing: 'ease-in-out' });
  a.onfinish = () => { splash(x + dx); sfx.splash(); f.remove(); };
}

// Sakerna på stranden och i skogen svarar på tryck
let shroomNote = 0;
const REACT = {
  lighthouse(g) { sfx.toot(); restart(g, 'blink'); },
  parasol(g) { sfx.boing(4); restart(g, 'spin'); },
  pail(g, x, y) { sfx.rustle(); sfx.pop(2); restart(g, 'hop'); burst(x, y, { n: 12, r: 60, colors: ['#ffe7ad', '#f3cc80', '#ebbd62'] }); },
  shell(g) { sfx.pling((Math.random() * 8) | 0); restart(g, 'hop'); },
  shroom(g) { sfx.boing(shroomNote++ % 6); restart(g, 'squash'); },
  stump(g, x, y, emoji) { sfx.knock(); restart(g, 'squash'); emoji('🐿️', x, y - vh(6)); }
};
function reactTo(edge, emoji) {
  edge.addEventListener('tap', e => {
    const g = e.target.closest('.tapit'), { x, y } = e.detail || {};
    if (g && x != null) REACT[g.classList[1]](g, x, y, emoji);
  });
}
// en emoji som hoppar upp och ner igen bakom saken
function popUp(emoji, x, y) {
  const d = document.createElement('div');
  d.className = 'flyer'; d.textContent = emoji;
  d.style.cssText = `left:${x}px;top:${y}px;font-size:6vh`;
  document.getElementById('fx').append(d);
  d.animate([{ transform: 'translate(-50%, 40%) scale(.4)', opacity: 0 }, { transform: 'translate(-50%, -70%) scale(1.1)', opacity: 1, offset: .25 }, { transform: 'translate(-50%, -50%) scale(1)', opacity: 1, offset: .75 }, { transform: 'translate(-50%, 40%) scale(.4)', opacity: 0 }], { duration: 1500, easing: 'ease-in-out' }).onfinish = () => d.remove();
}

export function buildShore(street) {
  const shore = document.createElement('div');
  shore.className = 'shore edge';
  shore.style.width = SHORE_VH + 'vh';
  shore.innerHTML = shoreSVG();
  const boat = document.createElement('button');
  boat.className = 'boat';
  boat.setAttribute('aria-label', 'Båt');
  boat.innerHTML = `<div class="b-in">${boatSVG()}</div>`;
  const crab = document.createElement('button');
  crab.className = 'crab';
  crab.setAttribute('aria-label', 'Krabba');
  crab.innerHTML = `<div class="c-in">${crabSVG()}</div>`;
  shore.append(boat, crab);
  street.append(shore);
  // platshållare så att första trädet hamnar på land
  const sp = document.createElement('div');
  sp.className = 'edge-space';
  sp.style.width = `calc(${SHORE_LAND + 2}vh - 12vh)`;
  street.append(sp);

  reactTo(shore, popUp);
  boat.addEventListener('tap', () => {
    if (boat._busy) { sfx.toot(); return; }
    boat._busy = true;
    sfx.toot();
    const d = vh(rnd(16, 26)) * (boat._out ? -1 : 1);
    boat._out = !boat._out;
    const from = boat._x || 0, to = from + d;
    boat.animate([{ translate: `${from}px 0` }, { translate: `${to}px 0` }], { duration: 2200, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => { boat._x = to; boat.style.translate = `${to}px 0`; boat._busy = false; };
    restart(boat.firstChild, 'rock');
  });
  crab.addEventListener('tap', () => { sfx.boing(2); restart(crab.firstChild, 'pinch'); });
  // Sandslottet rasar när man trycker på det – och byggs upp igen efter en stund
  const castle = shore.querySelector('.castle');
  castle.addEventListener('tap', e => {
    if (castle.classList.contains('down')) { sfx.boing(1); return; }
    castle.classList.add('down');
    sfx.poof(); setTimeout(() => sfx.bonk(), 250);
    const r = castle.querySelector('.cs-pile').getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height * .3, { n: 22, r: r.width * .9, colors: ['#f0c46e', '#ebbd62', '#d9a34c', '#ffe7ad'] });
    setTimeout(() => { castle.classList.remove('down'); castle.classList.add('rebuild'); sfx.pop(4); setTimeout(() => castle.classList.remove('rebuild'), 900); }, 9000);
  });
  shore.addEventListener('tap', e => {
    if (!e.target.closest('.water')) return;
    const r = shore.getBoundingClientRect(), { x, y } = e.detail || {};
    if (x == null) return;
    jumpFish(shore, x - r.left, y - r.top, true);
  });
  // en fisk hoppar då och då när havet syns
  (function loop() {
    setTimeout(() => {
      const r = shore.getBoundingClientRect(), world = document.getElementById('world');
      if (!document.hidden && !world.hidden && r.right > vh(40)) {
        const x = vh(rnd(6, 52)), y = vh(rnd(28, 44));
        jumpFish(shore, x, y, false);
      }
      loop();
    }, rnd(3500, 7000));
  })();
  return shore;
}

export function buildWoods(street) {
  const sp = document.createElement('div');
  sp.className = 'edge-space';
  sp.style.width = `calc(${WOODS_VH - WOODS_ROAD + 18}vh - 12vh)`;
  street.append(sp);
  const woods = document.createElement('div');
  woods.className = 'woods edge';
  woods.style.width = WOODS_VH + 'vh';
  woods.innerHTML = woodsSVG();
  const deer = document.createElement('button');
  deer.className = 'deer';
  deer.setAttribute('aria-label', 'Rådjur');
  deer.innerHTML = `<div class="d-in">${deerSVG()}</div>`;
  const hog = document.createElement('button');
  hog.className = 'hedgehog';
  hog.setAttribute('aria-label', 'Igelkott');
  hog.innerHTML = `<div class="h-walk"><div class="h-in">${hedgehogSVG()}</div></div>`;
  woods.append(deer, hog);
  street.append(woods);

  reactTo(woods, popUp);
  deer.addEventListener('tap', () => { sfx.bleat(); restart(deer.firstChild, 'leap'); });
  hog.addEventListener('tap', () => {
    if (hog.classList.contains('curl')) return;
    sfx.rustle(); hog.classList.add('curl');
    setTimeout(() => { hog.classList.remove('curl'); sfx.pop(5); }, 1800);
  });
  // tryck på träden: en fågel flyger iväg
  woods.addEventListener('tap', e => {
    if (!e.target.closest('.trees')) return;
    const { x, y } = e.detail || {};
    if (x == null) return;
    sfx.rustle(); setTimeout(() => sfx.tweet(), 200);
    const b = document.createElement('div');
    b.className = 'flyer bird';
    b.innerHTML = birdSVG();
    b.style.cssText = `left:${x}px;top:${y}px`;
    document.getElementById('fx').append(b);
    const dx = (Math.random() < .5 ? -1 : 1) * vh(rnd(25, 45));
    b.animate([{ transform: `translate(-50%,-50%) scaleX(${dx > 0 ? -1 : 1}) scale(.6)`, opacity: 0 }, { opacity: 1, offset: .15 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% - ${vh(40)}px)) scaleX(${dx > 0 ? -1 : 1}) scale(1.1)`, opacity: 0 }], { duration: 2000, easing: 'ease-in' }).onfinish = () => b.remove();
  });
  return woods;
}
