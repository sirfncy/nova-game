import { CHARACTERS } from './data.js';

// All grafik ritas som SVG här. Byts senare mot riktiga bilder via data.js.

// ============================================================
//  Figurer i stilen "mjuk & rund" (mallen är Emil/Pappa).
//  Alla personer och hundar ritas här, viewBox 0 0 100 168.
// ============================================================
export function darken(hex, f = 0.86) {
  const n = parseInt(hex.slice(1), 16);
  const c = s => Math.min(255, Math.round(((n >> s) & 255) * f)).toString(16).padStart(2, '0');
  return `#${c(16)}${c(8)}${c(0)}`;
}

// ---------- Hundar (sittande, framifrån) ----------
// coat, merle (fläckar), blaze (bläs), chest, cheek (kopparfärg), brow, ear, ear2, nose, eyeColor, freckles, patchEye, tongue
function dogSVG(p, head, attrs = '') {
  const c = p.coat || '#2b2730', m = p.merle || '', bl = p.blaze || '#fff', ch = p.chest || '#fff';
  const ck = p.cheek || '#b8672f', br = p.brow === null ? null : (p.brow || ck), nose = p.nose || '#1d1b1f';
  const e1 = p.ear || c, e2 = p.ear2 || e1, iris = p.eyeColor || '#6a3b1f';
  const vb = head ? '10 38 80 74' : '0 0 100 168';
  const spots = (list) => m ? list.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry || rx * 0.75}" fill="${m}" opacity=".85"/>`).join('') : '';
  const freck = p.freckles ? [[41, 90], [44, 94], [40, 95], [59, 90], [56, 94], [60, 95]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="${p.freckles}"/>`).join('') : '';
  const mouth = p.tongue === false
    ? `<path d="M50 89.5 V92.5 M50 92.5 Q45.5 96.5 41.5 93.5 M50 92.5 Q54.5 96.5 58.5 93.5" stroke="#3b2f2f" stroke-width="2" fill="none" stroke-linecap="round"/>`
    : `<path d="M43.5 93 Q50 98 56.5 93 Q57 104 50 108 Q43 104 43.5 93Z" fill="#ff8aa1"/><path d="M50 95 V103" stroke="#e5627f" stroke-width="1.4" stroke-linecap="round"/>
       <path d="M50 89.5 V92.5 M50 92.5 Q45 97 40.5 93.5 M50 92.5 Q55 97 59.5 93.5" stroke="#3b2f2f" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const patch = p.patchEye ? `<path d="M30 66 Q34 56 44 60 Q48 68 44 76 Q36 80 30 74Z" fill="${e1}" opacity=".92"/>` : '';
  const ruff = [[32, 104], [40, 108], [50, 110], [60, 108], [68, 104], [36, 114], [50, 117], [64, 114]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8.5" fill="${ch}"/>`).join('');
  return `<svg class="fig-svg" ${attrs} viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">
    <g class="tail"><path d="M80 142 Q102 132 96 104" stroke="${c}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M96 104 Q95.5 98 93 95" stroke="${ch}" stroke-width="9" fill="none" stroke-linecap="round"/></g>
    <ellipse cx="50" cy="134" rx="34" ry="28" fill="${c}"/>${spots([[24, 128, 6], [76, 124, 7], [70, 146, 5], [28, 148, 4]])}
    <path d="M27 122 Q24 140 30 152 L36 150 Q33 136 35 124Z M73 122 Q76 140 70 152 L64 150 Q67 136 65 124Z" fill="${ck}" opacity=".9"/>
    <ellipse cx="50" cy="132" rx="20" ry="24" fill="${ch}"/>
    <rect x="33" y="134" width="13" height="26" rx="6.5" fill="${ch}"/><rect x="54" y="134" width="13" height="26" rx="6.5" fill="${ch}"/>
    <ellipse cx="39.5" cy="160" rx="9.5" ry="5.5" fill="${ch}"/><ellipse cx="60.5" cy="160" rx="9.5" ry="5.5" fill="${ch}"/>
    <path d="M36.5 158 V162 M42.5 158 V162 M57.5 158 V162 M63.5 158 V162" stroke="#d9d4cc" stroke-width="1.2" stroke-linecap="round"/>
    ${ruff}
    <path d="M27 58 Q15 50 18 70 Q20 80 28 82 Q33 70 33 62Z" fill="${e1}"/>
    <path d="M73 58 Q85 50 82 70 Q80 80 72 82 Q67 70 67 62Z" fill="${e2}"/>
    <path d="M22 76 Q50 50 78 76 Q80 100 50 102 Q20 100 22 76Z" fill="${c}"/>
    <path d="M24 74 Q24 46 50 46 Q76 46 76 74 Q76 100 50 102 Q24 100 24 74Z" fill="${c}"/>
    ${spots([[34, 54, 4], [66, 58, 3.5], [70, 74, 3], [29, 80, 3]])}${patch}
    <ellipse cx="31" cy="84" rx="8.5" ry="8" fill="${ck}"/><ellipse cx="69" cy="84" rx="8.5" ry="8" fill="${ck}"/>
    <path d="M46.5 46.5 Q50 45 53.5 46.5 L55 63 Q65 72 64 86 Q62 101 50 102 Q38 101 36 86 Q35 72 45 63Z" fill="${bl}"/>
    ${freck}
    ${br ? `<ellipse cx="39" cy="63" rx="4.6" ry="3" fill="${br}"/><ellipse cx="61" cy="63" rx="4.6" ry="3" fill="${br}"/>` : ''}
    <g class="eyes"><circle cx="39.5" cy="71" r="4.2" fill="${iris}"/><circle cx="60.5" cy="71" r="4.2" fill="${iris}"/>
    <circle cx="39.5" cy="71.4" r="2.4" fill="#1a1514"/><circle cx="60.5" cy="71.4" r="2.4" fill="#1a1514"/>
    <circle cx="40.9" cy="69.6" r="1.3" fill="#fff"/><circle cx="61.9" cy="69.6" r="1.3" fill="#fff"/></g>
    <path d="M44 83 Q50 80.5 56 83 Q56 88.5 50 90 Q44 88.5 44 83Z" fill="${nose}"/><ellipse cx="48" cy="83.2" rx="2" ry="1" fill="#fff" opacity=".45"/>
    ${mouth}
  </svg>`;
}

// ---------- Katt (sittande, framifrån) ----------
// coat, stripe (ränder), chest, ear (insida), eyeColor, nose
function catSVG(p, head, attrs = '') {
  const c = p.coat || '#8e949d', st = p.stripe || darken(c, 0.78), ch = p.chest || '#dde0e5';
  const inner = p.ear || '#f2a9b6', iris = p.eyeColor || '#d9c24a', nose = p.nose || '#e98c9d';
  const vb = head ? '12 54 76 66' : '0 0 100 168';
  const eye = x => `<ellipse cx="${x}" cy="95" rx="5.6" ry="6" fill="${iris}"/><ellipse cx="${x}" cy="95.2" rx="2" ry="4.6" fill="#1b1a1d"/><circle cx="${x + 1.7}" cy="92.6" r="1.5" fill="#fff"/>`;
  return `<svg class="fig-svg" ${attrs} viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">
    <g class="tail"><path d="M78 150 Q95 150 92 122 Q90 108 82 108" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M93 128 Q92 118 87 112 M92 142 Q94 138 93 134" stroke="${st}" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".7"/><circle cx="82" cy="108" r="5" fill="${st}"/></g>
    <ellipse cx="50" cy="139" rx="30" ry="26" fill="${c}"/>
    <ellipse cx="27" cy="148" rx="12" ry="14" fill="${darken(c, 0.93)}"/><ellipse cx="73" cy="148" rx="12" ry="14" fill="${darken(c, 0.93)}"/>
    <path d="M22 134 Q27 137 29 143 M20 143 Q25 146 27 152 M78 134 Q73 137 71 143 M80 143 Q75 146 73 152" stroke="${st}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/>
    <ellipse cx="50" cy="136" rx="15" ry="22" fill="${ch}"/>
    <rect x="35" y="138" width="12" height="24" rx="6" fill="${c}"/><rect x="53" y="138" width="12" height="24" rx="6" fill="${c}"/>
    <path d="M36 146 H44 M36 151 H44 M56 146 H64 M56 151 H64" stroke="${st}" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>
    <ellipse cx="41" cy="161" rx="8" ry="5" fill="${ch}"/><ellipse cx="59" cy="161" rx="8" ry="5" fill="${ch}"/>
    <path d="M38 159.5 V163 M43.5 159.5 V163 M56.5 159.5 V163 M62 159.5 V163" stroke="#b9bdc4" stroke-width="1" stroke-linecap="round"/>
    <path d="M27 88 L23 59 Q37 60 45 75Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><path d="M73 88 L77 59 Q63 60 55 75Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M29.5 80 L27.5 66.5 Q35.5 68 40.5 76Z" fill="${inner}"/><path d="M70.5 80 L72.5 66.5 Q64.5 68 59.5 76Z" fill="${inner}"/>
    <ellipse cx="50" cy="96" rx="28" ry="22.5" fill="${c}"/>
    <path d="M50 75 V84 M43.5 76.5 L44.8 84 M56.5 76.5 L55.2 84 M24 92 Q29 93 31 97 M76 92 Q71 93 69 97" stroke="${st}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".75"/>
    <ellipse cx="50" cy="106" rx="12" ry="8.5" fill="${ch}"/>
    <ellipse cx="32.5" cy="104" rx="4.4" ry="2.8" fill="#ff9aa8" opacity=".35"/><ellipse cx="67.5" cy="104" rx="4.4" ry="2.8" fill="#ff9aa8" opacity=".35"/>
    <g class="eyes">${eye(38.5)}${eye(61.5)}</g>
    <path d="M46.2 100 Q50 98.4 53.8 100 Q52.4 104 50 105 Q47.6 104 46.2 100Z" fill="${nose}"/>
    <path d="M50 105 V107.4 M50 107.4 Q46.4 111 42.8 108 M50 107.4 Q53.6 111 57.2 108" stroke="#5a4048" stroke-width="1.7" fill="none" stroke-linecap="round"/>
    <path d="M30 104 L14 100.5 M30 107 L14 108.5 M70 104 L86 100.5 M70 107 L86 108.5" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".85"/>
  </svg>`;
}

// ---------- Personer ----------
// Egenskaper (alla valfria):
//  skin, hair, eyes, hairStyle: short | long | bob | bun | bald | curly | pigtails | pixie, wavy, hat: 'cap-back', hatColor
//  outfit: tee | ruffle | dress | tank, shirt, sleeves: 'long', print: 'flowers' | 'stripes' | 'breton' (tvärrandig, stripeColor) | 'leopard', inner (skjortfärg under kavaj), pleats, collar
//  legs: pants | shorts | skirt | bare (standard: bare till klänning, annars pants), pants, shoes, bow
//  stubble, beard, sideburns, brows, lashes, freckles, glasses, glassesStyle: 'square', glassesColor, glassesWidth, shades (bågfärg, solglasögon på huvudet)
//  necklace (true | färg), pendant: 'ring', tattoo: 'right' | 'left', watch: färg, watchSide: 'left', smile: grin | tongue | smile
//  kid: barnproportioner (stort huvud, kort kropp), cheeksStrong
//  hat: 'beanie' (hatColor, hatBand) | 'headband' (hatColor, pannband över håret) · hairStyle 'shoulder' (vågigt axellångt)
//  wreath (midsommarkrans, true eller lista med färger)
//  fleece (lurvig jacka, zip = dragkedjefärg) · puffy (dunparkas med huva) · scarf (halsduk) · gloves (handskfärg) · cargo (benfickor) · broad (bredare kropp, t.ex. 1.1)
function softPersonSVG(p, head, attrs, only) {
  // only = 'top' | 'legs': rita bara plagget, fristående (utan hud, huvud och andra kläder) – för garderoben
  const upper = head === 'upper'; if (upper) head = false; // 'upper' = huvud + överkropp (förarna i maskinerna)
  const SK = p.skin || '#f1c7a3', SKS = darken(SK, 0.9), HR = p.hair || '#6b4a2f';
  const HRL = darken(HR, HR > '#a' ? 1.12 : 1.45), BRW = p.brows || darken(HR, 0.72);
  const CAP = p.hatColor || '#1c1c21', CAPH = '#3a3a44';
  const eye = p.eyes || '#2a221e', top = p.shirt || '#f7f4ed', topS = darken(top, 0.9);
  const bottom = p.pants || '#3d4a78', shoe = p.shoes || '#ffffff';
  const outfit = p.outfit || 'tee', legs = p.legs || (outfit === 'dress' ? 'bare' : 'pants');
  const kid = !!p.kid, cap = p.hat === 'cap-back', beanie = p.hat === 'beanie', band = p.hat === 'headband';
  const style = p.hairStyle || (cap || beanie ? 'none' : 'short');
  const armC = p.sleeves === 'long' ? top : SK;
  const HAND = p.gloves || SK, aw = p.puffy ? 13 : 10;

  // ---- kropp ----
  const SKL = only ? 'none' : SK;
  let bottoms = '';
  if (legs === 'pants') bottoms = `<path d="M30 108 H70 L68.5 152 Q61 154 53.5 152 L50 121 L46.5 152 Q39 154 31.5 152Z" fill="${bottom}"/><path d="M50 110 V121" stroke="${darken(bottom, 0.8)}" stroke-width="1.4"/>`;
  else if (legs === 'shorts') bottoms = `<rect x="36.5" y="126" width="11" height="28" rx="5" fill="${SKL}"/><rect x="52.5" y="126" width="11" height="28" rx="5" fill="${SKL}"/>
    <path d="M29 109 H71 L74 133 Q64 137 53 134 L50 122 L47 134 Q36 137 26 133Z" fill="${bottom}"/><path d="M50 111 V122" stroke="${darken(bottom, 1.6)}" stroke-width="1.4"/>`;
  else if (legs === 'skirt') bottoms = `<rect x="37" y="116" width="10.5" height="38" rx="5" fill="${SKL}"/><rect x="52.5" y="116" width="10.5" height="38" rx="5" fill="${SKL}"/>
    <path d="M29.5 106 H70.5 L74.5 140 Q50 144.5 25.5 140Z" fill="${bottom}"/><path d="M66 112 V126 H71" stroke="${darken(bottom, 0.75)}" stroke-width="1.1" fill="none"/>`;
  else bottoms = `<rect x="37" y="116" width="10.5" height="38" rx="5" fill="${SKL}"/><rect x="52.5" y="116" width="10.5" height="38" rx="5" fill="${SKL}"/>`;
  if (p.cargo && legs === 'pants') bottoms += [30.5, 61.5].map(x => `<rect x="${x}" y="126" width="8.5" height="11" rx="2" fill="${darken(bottom, 0.82)}"/><path d="M${x} 129.5 H${x + 8.5}" stroke="${darken(bottom, 0.68)}" stroke-width="1"/>`).join('');
  const bows = p.bow ? [38, 62].map(x => `<path d="M${x} 152 l-4 -2.6 v5.2z M${x} 152 l4 -2.6 v5.2z" fill="${p.bow}"/><circle cx="${x}" cy="152" r="1.4" fill="${darken(p.bow, 0.85)}"/>`).join('') : '';
  const shoes = `<path d="M27 157 Q27 150 37 150 Q47 150 48 157 Q48 162 40 162 H30 Q27 162 27 157Z" fill="${shoe}"/>
    <path d="M52 157 Q53 150 63 150 Q73 150 73 157 Q73 162 70 162 H60 Q52 162 52 157Z" fill="${shoe}"/>
    <path d="M28 158.5 H47 M53 158.5 H72" stroke="${darken(shoe, 0.84)}" stroke-width="2"/>${bows}`;

  const tatR = `<g stroke="#4f5964" stroke-width="1" fill="none" opacity=".7" stroke-linecap="round"><circle cx="78.4" cy="106" r="2.8"/><circle cx="78.4" cy="106" r="1.1"/><path d="M74.5 91 Q78 88 80.5 93 M75 96 Q79 94 81 98.5 M77 99.5 L80 101"/></g>`;
  const tatL = `<g stroke="#4f5964" stroke-width=".9" fill="none" opacity=".7" stroke-linecap="round"><path d="M20.2 98 L23 111 M18.6 104.6 H24.6"/><circle cx="21.6" cy="104.6" r="2.3"/><circle cx="19.6" cy="110" r=".6"/></g>`;
  const tatCompassR = `<g stroke="#4f5964" stroke-width=".9" fill="none" opacity=".7" stroke-linecap="round"><path d="M79.8 98 L77 111 M75.4 104.6 H81.4"/><circle cx="78.4" cy="104.6" r="2.3"/><circle cx="80.4" cy="110" r=".6"/></g>`;
  const watchC = p.watch === true ? '#24242a' : p.watch;
  const watchR = watchC && p.watchSide !== 'left' ? `<rect x="74.6" y="110.5" width="8" height="3.4" rx="1.6" fill="${watchC}"/>` : '';
  const watchL = watchC && p.watchSide === 'left' ? `<rect x="17.4" y="110.5" width="8" height="3.4" rx="1.6" fill="${watchC}"/>` : '';

  // belly: rund kulmage som buktar ut nedtill (Hoho)
  const tee = p.belly ? `M31 75 Q50 70 69 75 Q77 78 80 90 L73 92 Q85 106 75 119 Q50 130 25 119 Q15 106 27 92 L20 90 Q23 78 31 75Z`
    : `M31 75 Q50 70 69 75 Q77 78 80 90 L72 93 L71 111 Q50 114 29 111 L28 93 L20 90 Q23 78 31 75Z`;
  const tank = `M33 75 Q50 71 67 75 Q70 80 70.5 92 L71 111 Q50 114 29 111 L29.5 92 Q30 80 33 75Z`;
  const dress = `M33 75 Q50 71 67 75 Q70 82 70 96 L80 142 Q50 148 20 142 L30 96 Q30 82 33 75Z`;
  let topSVG = '';
  if (outfit === 'dress') {
    topSVG = `<path d="${dress}" fill="${top}"/>`;
    if (p.pleats) topSVG += `<path d="M44 98 L40 144 M50 98 V146 M56 98 L60 144 M38 98 L30 143 M62 98 L70 143" stroke="${topS}" stroke-width="1.3" fill="none"/>`;
    topSVG += `<path d="M30.5 96 Q50 100 69.5 96" stroke="${topS}" stroke-width="1.6" fill="none"/>`;
  } else if (outfit === 'tank' || outfit === 'ruffle') {
    topSVG = `<path d="${tank}" fill="${top}"/>`;
    if (outfit === 'ruffle') topSVG += [[30, 77], [26.5, 82], [24.5, 88], [70, 77], [73.5, 82], [75.5, 88]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${top}"/><path d="M${x - 3} ${y + 2.6} Q${x} ${y + 4.6} ${x + 3} ${y + 2.6}" stroke="${topS}" stroke-width=".9" fill="none"/>`).join('');
  } else {
    topSVG = `<path d="${tee}" fill="${top}"/><path d="M28 93 L27 89 M72 93 L73 89" stroke="${topS}" stroke-width="1.4"/>`;
  }
  if (p.print === 'flowers') topSVG += [[38, 84], [55, 82], [46, 94], [62, 96], [36, 103], [53, 106], [66, 87], [43, 108]]
    .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2" fill="${i % 2 ? '#f2a7c3' : '#f6c1a0'}"/><circle cx="${x + 2.4}" cy="${y + 1.6}" r="1" fill="#7cbf8e"/>`).join('');
  if (p.print === 'stripes') topSVG += [36, 42, 48, 54, 60, 66].map(x => `<path d="M${x} 76 V112" stroke="${topS}" stroke-width="1.6"/>`).join('');
  if (p.print === 'leopard') topSVG += `<clipPath id="lpc-${outfit}${p.belly ? 'b' : ''}"><path d="${tee}"/></clipPath><g clip-path="url(#lpc-${outfit}${p.belly ? 'b' : ''})">` + Array.from({ length: 34 }, (_, i) => {
      const x = 21 + ((i * 0.618034) % 1) * 58, y = 77 + ((i + 0.5) / 34) * (p.belly ? 48 : 36), r = 1.2 + (i % 3) * 0.4;
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="#d9952f"/><path d="M${x - r - .6} ${y + .4} A${r + .6} ${r + .6} 0 0 1 ${x + r} ${y - r}" stroke="#2a1d14" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M${x + r + .5} ${y + .6} A${r + .6} ${r + .6} 0 0 1 ${x - .4} ${y + r + .6}" stroke="#2a1d14" stroke-width="1" fill="none" stroke-linecap="round"/>`;
    }).join('') + '</g>';
  // inner: skjorta under öppen kavaj (V i halsen)
  if (p.inner) topSVG += `<path d="M42 72 L50 92 L58 72 Q50 78 42 72Z" fill="${p.inner}"/><path d="M42 72 L46.5 79 L50 75Z M58 72 L53.5 79 L50 75Z" fill="${darken(p.inner, 0.85)}"/><path d="M41 72 L50 94 M59 72 L50 94" stroke="${darken(top, 0.7)}" stroke-width="1.3"/>`;
  const SC = p.stripeColor || '#1f2a44';
  if (p.print === 'breton') topSVG += [79, 85, 91, 97, 103, 109].map(y => `<path d="M${y < 92 ? 22 : 29} ${y} H${y < 92 ? 78 : 71}" stroke="${SC}" stroke-width="2.6"/>`).join('')
    .replace(/^/, `<clipPath id="brc-${outfit}${p.belly ? 'b' : ''}"><path d="${outfit === 'dress' ? dress : tee}"/></clipPath><g clip-path="url(#brc-${outfit}${p.belly ? 'b' : ''})">`) + '</g>';
  const collar = p.collar ? `<path d="M42 72 L50 80 L44.5 83 Q41 77 42 72Z M58 72 L50 80 L55.5 83 Q59 77 58 72Z" fill="${top}" stroke="${topS}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M50 80 V110" stroke="${topS}" stroke-width="1.1"/>${[88, 97, 106].map(y => `<circle cx="52.2" cy="${y}" r="1.1" fill="#e9e6df"/>`).join('')}
    <path d="M34 86 H45 V94 Q39.5 96 34 94Z M55 86 H66 V94 Q60.5 96 55 94Z" fill="none" stroke="${topS}" stroke-width="1.1"/><circle cx="39.5" cy="90" r="1" fill="#e9e6df"/><circle cx="60.5" cy="90" r="1" fill="#e9e6df"/>` : '';
  // Jackor: fleece (dragkedja, fickor, lurvig yta, stå-krage) och dun-parkas (quiltning, knappar, huva)
  let jacket = '', hood = '';
  if (p.fleece) {
    const tufts = Array.from({ length: 44 }, (_, i) => `<circle cx="${(30 + (i * 37) % 41).toFixed(1)}" cy="${(80 + (i * 23) % 30).toFixed(1)}" r="1.1" fill="${darken(top, i % 3 ? 0.76 : 1.3)}" opacity=".5"/>`).join('');
    const zc = p.zip || '#f28a1e';
    jacket = tufts + `<path d="M50 79 V111" stroke="${zc}" stroke-width="2.2" stroke-linecap="round"/><path d="M62 91 H73" stroke="${zc}" stroke-width="1.9" stroke-linecap="round"/><path d="M29.5 109 Q33 104 34 98" stroke="${zc}" stroke-width="1.7" fill="none" stroke-linecap="round"/>
      <path d="M37.5 69.5 Q50 79 62.5 69.5 L65.5 77.5 Q50 88.5 34.5 77.5Z" fill="${top}" stroke="${darken(top, 0.8)}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M50 79 V88" stroke="${zc}" stroke-width="2.2" stroke-linecap="round"/>`;
  }
  if (p.puffy) {
    hood = `<path d="M26 79 Q16 58 34 51 Q50 47 66 51 Q84 58 74 79 Q50 70 26 79Z" fill="${topS}"/><path d="M31 76 Q27 60 38 55 Q50 52 62 55 Q73 60 69 76 Q50 68 31 76Z" fill="${darken(top, 0.7)}"/>`;
    jacket = `<path d="M27.5 90.5 Q50 95 72.5 90.5 M26.5 102 Q50 106.5 73.5 102" stroke="${darken(top, 0.72)}" stroke-width="1.6" fill="none"/>
      <path d="M50 78 V112" stroke="${darken(top, 0.6)}" stroke-width="1.4"/>${[84, 93, 102, 110].map(y => `<circle cx="50" cy="${y}" r="1.5" fill="${darken(top, 0.55)}"/>`).join('')}
      <path d="M63 88.5 L64.5 102" stroke="#10151f" stroke-width="1.8" stroke-linecap="round"/><path d="M60 106 H70 V112 H60Z" fill="none" stroke="${darken(top, 0.7)}" stroke-width="1.2"/>`;
  }
  const scarf = !p.scarf ? '' : `<clipPath id="scf"><path d="M33 71 Q50 80 67 71 Q73 80 66 87 Q50 93 34 87 Q27 80 33 71Z"/></clipPath>
    <path d="M33 71 Q50 80 67 71 Q73 80 66 87 Q50 93 34 87 Q27 80 33 71Z" fill="${p.scarf}"/>
    <g clip-path="url(#scf)" stroke="${darken(p.scarf, 0.82)}" stroke-width="1" opacity=".6">${[36, 40, 44, 48, 52, 56, 60, 64].map(x => `<path d="M${x} 70 V94"/>`).join('')}</g>
    <path d="M33 71 Q50 80 67 71 Q73 80 66 87 Q50 93 34 87 Q27 80 33 71Z" fill="none" stroke="${darken(p.scarf, 0.75)}" stroke-width="1.2"/>`;
  const neckline = outfit === 'tee' && !p.collar && !p.puffy && !p.fleece ?`<path d="M42.5 72.5 Q50 80 57.5 72.5" stroke="${topS}" stroke-width="2.2" fill="none"/>` : '';
  const NC = p.necklace === true ? '#d6a640' : p.necklace;
  const necklace = !p.necklace ? '' : p.pendant === 'ring'
    ? `<path d="M43 72 Q50 96 57 72" stroke="${NC}" stroke-width="1" fill="none"/><circle cx="50" cy="87.5" r="2.6" fill="none" stroke="${NC}" stroke-width="1.4"/>`
    : `<path d="M44 72 Q50 79.5 56 72" stroke="${NC}" stroke-width="1.2" fill="none"/>`;

  const sleeveStripe = (d) => p.print === 'breton' && p.sleeves === 'long' ? `<path d="${d}" stroke="${SC}" stroke-width="10" stroke-dasharray="2.6 3.4" stroke-dashoffset="-1" fill="none"/>` : '';
  // leopardfläckar längs ärmen (M x y Q cx cy x y eller M x y L x y)
  const sleeveSpots = (d) => {
    if (p.print !== 'leopard' || p.sleeves !== 'long') return '';
    const n = d.match(/-?[\d.]+/g).map(Number), q = n.length === 6;
    const pt = t => q ? [0, 1].map(k => (1 - t) ** 2 * n[k] + 2 * (1 - t) * t * n[2 + k] + t * t * n[4 + k]) : [0, 1].map(k => n[k] + (n[2 + k] - n[k]) * t);
    return [0.12, 0.38, 0.62, 0.88].map((t, i) => { const [x, y] = pt(t), ox = i % 2 ? 1.6 : -1.6, r = 1.2 + (i % 2) * 0.3;
      return `<circle cx="${x + ox}" cy="${y}" r="${r}" fill="#d9952f"/><path d="M${x + ox - r - .5} ${y + .3} A${r + .5} ${r + .5} 0 0 1 ${x + ox + r} ${y - r}" stroke="#2a1d14" stroke-width="1" fill="none" stroke-linecap="round"/>`; }).join('');
  };
  const bs = kid ? 0.78 : 1, hs = kid ? 1.22 : 1;
  const bodyT = kid ? `transform="translate(50 162) scale(.9 ${bs}) translate(-50 -162)"` : '';
  const neckY = 162 - 96 * bs;
  const headT = kid && !head ? `transform="translate(0 ${neckY - 66}) translate(50 66) scale(${hs}) translate(-50 -66)"` : '';

  const bodyB = p.broad ? `transform="translate(50 0) scale(${p.broad} 1) translate(-50 0)"` : '';
  if (only) {
    const W = p.wear || {}, sleeve = d => p.sleeves === 'long' ? `<path d="${d}" stroke="${armC}" stroke-width="${aw}" fill="none" stroke-linecap="round"/>${sleeveStripe(d)}${sleeveSpots(d)}` : '';
    const glove = x => p.gloves ? `<circle cx="${x}" cy="117" r="6.4" fill="${HAND}"/>` : '';
    const g = only === 'legs' ? `${W.behind || ''}${bottoms}${shoes}${W.body || ''}`
      : `${W.behind || ''}${sleeve('M29 82 Q19 98 21 115')}${glove(21.5)}${sleeve('M71 82 Q81 98 79 115')}${glove(78.6)}${hood}${topSVG}${jacket}${collar}${necklace}${scarf}${W.body || ''}`;
    return `<svg class="fig-svg" ${attrs} viewBox="0 0 100 168" xmlns="http://www.w3.org/2000/svg"><g class="garment">${g}</g></svg>`;
  }
  // pose 'game': sitter och spelar med handkontroll och hörlurar (js/gamer.js)
  const game = p.pose === 'game', gl = 'M23.5 91 Q13 104 35 101', gr = 'M76.5 91 Q87 104 65 101';
  const thumb = x => `<circle cx="${x}" cy="101.5" r="${p.gloves ? 6.4 : 5.6}" fill="${HAND}"/><ellipse cx="${x < 50 ? x + 3.4 : x - 3.4}" cy="97.4" rx="3.6" ry="2.2" fill="${HAND}" stroke="${darken(HAND, 0.88)}" stroke-width=".8"/>`;
  const pad = `<path d="M43 91 H57 Q63 91 64.5 97 L67.5 106 Q67.5 110.5 63 109.5 L57.5 104 H42.5 L37 109.5 Q32.5 110.5 32.5 106 L35.5 97 Q37 91 43 91Z" fill="#3b3f55" stroke="#23263a" stroke-width="1.2" stroke-linejoin="round"/><path d="M43 94.4 v5 M40.5 96.9 h5" stroke="#e8ebf5" stroke-width="1.8" stroke-linecap="round"/><circle cx="57" cy="94.6" r="1.4" fill="#7ddf74"/><circle cx="59.6" cy="97" r="1.4" fill="#ff5d73"/><circle cx="54.4" cy="97" r="1.4" fill="#4da3ff"/><circle cx="57" cy="99.4" r="1.4" fill="#ffd23f"/>`;
  const playing = !game ? '' : `<path d="${gl}" stroke="${armC}" stroke-width="${aw}" fill="none" stroke-linecap="round"/>${sleeveStripe(gl)}${sleeveSpots(gl)}${watchL ? `<rect x="26.5" y="96.5" width="3.4" height="9.6" rx="1.6" fill="${watchC}" transform="rotate(-8 28 101)"/>` : ''}
    <g class="arm-r"><path d="${gr}" stroke="${armC}" stroke-width="${aw}" fill="none" stroke-linecap="round"/>${sleeveStripe(gr)}${sleeveSpots(gr)}</g>${pad}${thumb(35.5)}<g class="arm-r">${thumb(64.5)}</g>`;
  const headset = !game ? '' : `<path d="M23.5 42 Q21 5.5 50 5.5 Q79 5.5 76.5 42" stroke="#2f3242" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M29 20 Q35 8.5 50 8 Q65 8.5 71 20" stroke="#ff5168" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    ${[17, 73.5].map(x => `<rect x="${x}" y="37" width="9.5" height="18" rx="4.7" fill="#ff5168"/><rect x="${x < 50 ? x + 6 : x - 1.5}" y="38.5" width="5" height="15" rx="2.5" fill="#2f3242"/>`).join('')}<path d="M21.5 54 Q24 67 39 66.5" stroke="#2f3242" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="37" y="64.3" width="6.6" height="4.4" rx="2.2" fill="#2f3242"/>`;
  const body = head ? '' : `<g ${bodyT || bodyB}>
    ${bottoms}${shoes}
    ${game ? '' : `<path d="M29 82 Q19 98 21 115" stroke="${armC}" stroke-width="${aw}" fill="none" stroke-linecap="round"/>
    ${sleeveStripe('M29 82 Q19 98 21 115')}${sleeveSpots('M29 82 Q19 98 21 115')}${p.tattoo === 'left' ? tatL : ''}${watchL}
    <circle cx="21.5" cy="117" r="${p.gloves ? 6.4 : 5.6}" fill="${HAND}"/>
    <g class="arm-r"><path d="M71 82 Q81 98 79 115" stroke="${armC}" stroke-width="${aw}" fill="none" stroke-linecap="round"/>${sleeveStripe('M71 82 Q81 98 79 115')}${sleeveSpots('M71 82 Q81 98 79 115')}
      ${p.tattoo === 'right' || p.tattoo === true ? (p.tattooDesign === 'compass' ? tatCompassR : tatR) : ''}${watchR}<circle cx="78.6" cy="117" r="${p.gloves ? 6.4 : 5.6}" fill="${HAND}"/></g>`}
    <g class="arm-wave"><path d="M71 83 Q83 86 88 77" stroke="${armC}" stroke-width="${aw}" fill="none" stroke-linecap="round"/>${sleeveSpots('M71 83 Q83 86 88 77')}
      <g class="fore"><path d="M88 77 L90 53" stroke="${armC}" stroke-width="${aw}" fill="none" stroke-linecap="round"/>${sleeveSpots('M88 77 L90 53')}<circle cx="90" cy="48.5" r="${p.gloves ? 6.4 : 5.8}" fill="${HAND}"/></g></g>
    ${hood}${topSVG}
    <path d="M44 63 H56 V74 Q50 78 44 74Z" fill="${SKS}"/>${neckline}${jacket}${collar}${necklace}${scarf}${(p.wear && p.wear.body) || ''}${playing}
  </g>`;

  // ---- hår bakom ----
  let back = '';
  if (style === 'long') back = p.wavy
    ? `<path d="M25 36 Q22 13 50 12 Q78 13 75 36 Q79 50 77 62 Q83 72 78 82 Q84 92 76 100 Q68 104 64 96 L63 70 H37 L36 96 Q32 104 24 100 Q16 92 22 82 Q17 72 23 62 Q21 50 25 36Z" fill="${HR}"/>`
    : `<path d="M25 36 Q22 13 50 12 Q78 13 75 36 Q77 64 79 92 Q76 101 66 99 L63 70 H37 L34 99 Q24 101 21 92 Q23 64 25 36Z" fill="${HR}"/>`;
  else if (style === 'bob') back = `<path d="M24.5 40 Q21 14 50 13 Q79 14 75.5 40 Q78 56 76 66 Q70 71 66 64 L64 54 H36 L34 64 Q30 71 24 66 Q22 56 24.5 40Z" fill="${HR}"/>`;
  else if (style === 'bun') back = `<circle cx="50" cy="10" r="9" fill="${HR}"/>`;
  else if (style === 'curly') back = `<g fill="${HR}">${[[27, 30, 12], [37, 18, 13], [50, 13, 14], [63, 18, 13], [73, 30, 12], [23, 46, 9], [77, 46, 9], [25, 59, 7.5], [75, 59, 7.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
  else if (style === 'pixie') back = `<path d="M24 42 Q19 10 50 9 Q82 10 77 42 Q77 50 74 54 L70 44 H30 L26 54 Q23 50 24 42Z" fill="${HR}"/>`;
  else if (style === 'shoulder') back = `<path d="M24.5 40 Q21 13 50 12 Q79 13 75.5 40 Q80 56 79 70 Q82 80 74 85 Q66 86 64 76 L63 58 H37 L36 76 Q34 86 26 85 Q18 80 21 70 Q20 56 24.5 40Z" fill="${HR}"/>`;
  else if (style === 'pigtails') back =`<circle cx="18" cy="52" r="9" fill="${HR}"/><circle cx="82" cy="52" r="9" fill="${HR}"/><circle cx="24" cy="48" r="2.6" fill="#ff8fab"/><circle cx="76" cy="48" r="2.6" fill="#ff8fab"/>`;
  const brim = cap ? `<path d="M66 23 Q79 20 86 26 Q85 31 78 31 Q71 30 67 29Z" fill="${CAP}"/>` : '';
  const showEars = !['long', 'bob', 'curly', 'shoulder'].includes(style) && !beanie;
  const ears = showEars ? `<ellipse cx="27" cy="46" rx="4.4" ry="6" fill="${SK}"/><ellipse cx="73" cy="46" rx="4.4" ry="6" fill="${SK}"/>
    <path d="M27.5 43 Q25.5 46 27.5 49 M72.5 43 Q74.5 46 72.5 49" stroke="${SKS}" stroke-width="1.4" fill="none" stroke-linecap="round"/>` : '';

  // ---- ansikte ----
  const face = kid ? 'M27 40 Q27 15 50 15 Q73 15 73 40 Q73 70 50 70 Q27 70 27 40Z' : 'M27 36 Q27 14 50 14 Q73 14 73 36 V47 Q72 70 50 71 Q28 70 27 47Z';
  const stubble = p.stubble ? `<path d="M28 49 Q30 69 50 71 Q70 69 72 49 Q69 58 61 59.5 Q50 57 39 59.5 Q31 58 28 49Z" fill="${HR}" opacity=".2"/>` : '';
  const beard = p.beard ? `<path d="M27 46 Q27 80 50 82 Q73 80 73 46 Q69 58 61 60 Q50 57 39 60 Q31 58 27 46Z" fill="${HR}"/>` : '';
  const sideburns = (cap || p.stubble || p.sideburns) && showEars ? `<path d="M27 33 V46 Q28.5 45 30 43.5 V33Z M73 33 V46 Q71.5 45 70 43.5 V33Z" fill="${HR}"/>` : '';
  const moustache = p.stubble || p.beard ? `<path d="M40.5 58.4 Q45 55.6 50 57.3 Q55 55.6 59.5 58.4 Q55 59.6 50 59 Q45 59.6 40.5 58.4Z" fill="${p.beard ? darken(HR, 0.8) : HR}" opacity="${p.beard ? 1 : 0.62}"/>` : '';
  const goatee = p.stubble ? `<path d="M46.8 69.2 Q50 71 53.2 69.2" stroke="${HR}" stroke-width="2" opacity=".3" fill="none" stroke-linecap="round"/>` : '';

  // ---- hår/hatt framtill ----
  let front = '';
  const shine = (d) => `<path d="${d}" stroke="${HRL}" stroke-width="2" fill="none" opacity=".75" stroke-linecap="round"/>`;
  if (style === 'short') front = `<path d="M25.5 40 Q22 12 50 11 Q78 12 74.5 40 Q72 27 62 23 Q52 21 44 23 Q34 26 29 33 Q27 36 25.5 40Z" fill="${HR}"/>`;
  else if (style === 'long') front = `<path d="M26.5 46 Q23 14 50 13 Q77 14 73.5 46 Q71 30 60 22 Q54 19 50 22 Q46 19 40 22 Q29 30 26.5 46Z" fill="${HR}"/>` + shine('M33 24 Q39 18 46 17.5 M57 18 Q64 20 68 26');
  else if (style === 'shoulder') front = `<path d="M26.5 46 Q23 14 50 13 Q77 14 73.5 46 Q71 30 60 22 Q54 19 50 22 Q46 19 40 22 Q29 30 26.5 46Z" fill="${HR}"/>` + shine('M33 24 Q39 18 46 17.5 M57 18 Q64 20 68 26')
    + `<path d="M26 46 Q19 62 21 78 Q26 84 32 79 Q30 66 29.5 58 L29 46Z M74 46 Q81 62 79 78 Q74 84 68 79 Q70 66 70.5 58 L71 46Z" fill="${HR}"/>` + shine('M24.5 62 Q24 70 26 77 M75.5 62 Q76 70 74 77');
  else if (style === 'bob') front =`<path d="M26 46 Q22 13 50 13 Q78 13 74 46 Q73 34 67 28 Q60 34 48 33 Q38 32 33 27 Q28 34 26 46Z" fill="${HR}"/>` + shine('M36 22 Q44 17 54 18') +
    `<path d="M33 27 Q35 34 33 38 M67 28 Q66 34 69 37" stroke="${HR}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  else if (style === 'bun') front = `<path d="M26 40 Q24 13 50 13 Q76 13 74 40 Q70 25 50 23 Q30 25 26 40Z" fill="${HR}"/>` + shine('M36 18 Q44 15 52 15.5');
  else if (style === 'pixie') front = `<path d="M24.5 42 Q21 11 50 10 Q80 11 76 42 Q74 31 69 27 Q62 33 50 31 Q40 30 34 24 Q28 30 24.5 42Z" fill="${HR}"/>`
    + `<path d="M34 24 Q44 32 58 28 Q66 25 70 27" stroke="${darken(HR, 0.82)}" stroke-width="1.3" fill="none" stroke-linecap="round"/>` + shine('M33 18 Q42 13 52 13.5 M60 15 Q67 17 71 22');
  else if (style === 'bald') front = `<path d="M26 32 Q24 42 27 50 L30.5 46 Q29.5 38 31 31Z M74 32 Q76 42 73 50 L69.5 46 Q70.5 38 69 31Z" fill="${HR}"/>`;
  else if (style === 'curly') front = `<g fill="${HR}">${[[35, 23, 8], [44, 19, 8], [56, 19, 8], [65, 23, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
  else if (style === 'pigtails') front = `<path d="M26 44 Q23 14 50 13 Q77 14 74 44 Q70 28 50 24 Q30 28 26 44Z" fill="${HR}"/><path d="M50 14 V23" stroke="${darken(HR, 0.8)}" stroke-width="1.4"/>`;
  if (cap) front += `<path d="M24.5 37 Q23 9 50 8 Q77 9 75.5 37 Q63 31 50 31 Q37 31 24.5 37Z" fill="${CAP}"/>
      <path d="M50 8.5 Q45 19 46 30.5 M50 8.5 Q55 19 54 30.5 M32 16 Q36 24 37 32" stroke="${CAPH}" stroke-width="1" fill="none"/>
      <path d="M41.5 34 Q42 23 50 22.5 Q58 23 58.5 34 Q50 31 41.5 34Z" fill="${HR}"/>
      <path d="M44.5 29 Q48 24.5 53 27.5 M47.5 31.5 Q52 27.5 55.5 30" stroke="${HRL}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <path d="M40.5 33.6 Q50 29.6 59.5 33.6" stroke="${CAPH}" stroke-width="2.6" fill="none"/>
      <circle cx="50" cy="8.6" r="2" fill="${CAPH}"/>`;
  if (beanie) front += `<path d="M23.5 36 Q21 4 50 3.5 Q79 4 76.5 36 Q50 29 23.5 36Z" fill="${CAP}"/>
      <path d="M23.2 29.5 Q50 22 76.8 29.5 L76.6 38 Q50 31.5 23.4 38Z" fill="${p.hatBand || '#9a9b94'}"/>
      <path d="M24 33.6 Q50 27 76 33.6" stroke="${darken(p.hatBand || '#9a9b94', 0.8)}" stroke-width="1" stroke-dasharray="1.4 1.6" fill="none" opacity=".7"/>
      <path d="M42.5 32 L47 26.8 L49.4 29.4 L52.4 25.8 L57.5 32Z" fill="#eef3f2" opacity=".92"/><path d="M42 33.6 H58" stroke="#eef3f2" stroke-width="1.2" opacity=".8" stroke-linecap="round"/>`;
  if (band) front += `<path d="M25 50 Q22 28 50 27 Q78 28 75 50" stroke="${CAP}" stroke-width="9.5" fill="none" stroke-linecap="round"/>
      <path d="M25 50 Q22 28 50 27 Q78 28 75 50" stroke="${darken(CAP, 0.7)}" stroke-width="9.5" fill="none" stroke-dasharray="1 2.6" opacity=".35"/>`;
  // Midsommarkrans: blåklint, prästkragar och rosa blommor runt huvudet
  if (p.wreath) {
    const cols = Array.isArray(p.wreath) ? p.wreath : ['#4a5fd6', '#c56be0', '#4a5fd6', '#ffffff', '#ff9ec4', '#4a5fd6', '#7a8cf0', '#4a5fd6', '#c56be0'];
    front += `<path d="M24 32 Q24 15 50 14 Q76 15 76 32" stroke="#4f8a3c" stroke-width="3" fill="none"/>` + cols.map((c, i) => {
      const a = Math.PI * (0.95 + 1.1 * i / (cols.length - 1)), x = 50 + 26.5 * Math.cos(a), y = 31 + 17 * Math.sin(a);
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i % 2 ? 4.6 : 5.2}" fill="${c}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.6" fill="${c === '#ffffff' ? '#ffd23f' : darken(c, 0.7)}"/>`;
    }).join('');
  }
  const shades = p.shades ? `<g stroke="${p.shades}" stroke-width="1.6" stroke-linejoin="round">
      <path d="M31.5 17 Q38.5 13.6 45.5 16.6 L44.6 23 Q38.6 26 32.6 23Z" fill="#26232a"/><path d="M68.5 17 Q61.5 13.6 54.5 16.6 L55.4 23 Q61.4 26 67.4 23Z" fill="#26232a"/>
      <path d="M45.5 17.5 Q50 15.5 54.5 17.5" fill="none"/></g>
      <path d="M34.5 17.6 Q37.5 16.4 40.5 16.8" stroke="#fff" stroke-width="1.1" opacity=".45" fill="none" stroke-linecap="round"/>` : '';

  // ---- ögon, näsa, mun ----
  const es = p.eyeSize || 1, er = (kid ? [3.6, 4] : [3.1, 3.5]).map(v => v * es), ey = kid ? 45 : 46;
  const eyes = [39, 61].map(x => `<ellipse cx="${x}" cy="${ey}" rx="${er[0]}" ry="${er[1]}" fill="${eye}"/><circle cx="${x}" cy="${ey + 0.3}" r="${er[0] * 0.55}" fill="#1c1818"/><circle cx="${x + 1.2}" cy="${ey - 1.4}" r="${kid ? 1.4 : 1.1}" fill="#fff"/>`).join('');
  const lx = 39 - er[0] + 0.6, lashes = p.lashes ? `<path d="M${lx} ${ey - 1.8} L${lx - 2.4} ${ey - 3.6} M${100 - lx} ${ey - 1.8} L${102.4 - lx} ${ey - 3.6}" stroke="#2a221e" stroke-width="1.3" stroke-linecap="round"/>` : '';
  const crinkles = kid ? '' : `<path d="M31.5 46 L29.5 47.5 M31.8 48.7 L29.8 50.3 M68.5 46 L70.5 47.5 M68.2 48.7 L70.2 50.3" stroke="${SKS}" stroke-width="1.1" stroke-linecap="round"/>`;
  const brows = `<path d="M33 ${ey - 5.5} Q38 ${ey - 9} 44 ${ey - 6.7} M56 ${ey - 6.7} Q62 ${ey - 9} 67 ${ey - 5.5}" stroke="${BRW}" stroke-width="${kid ? 2.2 : 2.6}" stroke-linecap="round" fill="none"/>`;
  const nose = kid ? `<path d="M47.6 52 Q50 54.2 52.4 52" stroke="${SKS}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`
    : `<path d="M50.5 45 Q48.5 51.5 47.3 53.5 Q50 55.3 53 53.7" stroke="${SKS}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const cheekO = p.cheeksStrong ? 0.5 : 0.32;
  const cheeks = `<ellipse cx="33" cy="54" rx="4.4" ry="2.8" fill="#ff8f96" opacity="${cheekO}"/><ellipse cx="67" cy="54" rx="4.4" ry="2.8" fill="#ff8f96" opacity="${cheekO}"/>`;
  const freck = p.freckles ? [[35, 51], [38, 53], [62, 53], [65, 51], [37, 49.5], [63, 49.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="#c98157" opacity=".6"/>`).join('') : '';
  // Liten, mjuk mun: smalt leende med en strimma tänder och en antydan till tunga.
  const smileBase = `<path d="M43.6 59.8 Q50 61.4 56.4 59.8 Q55.6 66.2 50 66.4 Q44.4 66.2 43.6 59.8Z" fill="#94404a"/>
      <path d="M44.7 60.3 Q50 61.7 55.3 60.3 L54.9 61.8 Q50 62.9 45.1 61.8Z" fill="#fff"/>
      <path d="M42.6 59.3 Q43.1 60.1 43.8 60.1 M57.4 59.3 Q56.9 60.1 56.2 60.1" stroke="${SKS}" stroke-width="1" fill="none" stroke-linecap="round"/>`;
  let mouth;
  if (p.smile === 'tongue') mouth = smileBase + `<path d="M46.4 64.4 Q50 62.8 53.6 64.4 Q53.8 69 50 69.4 Q46.2 69 46.4 64.4Z" fill="#ef8394"/>`;
  else if (p.smile === 'smile') mouth = `<path d="M44.5 60.5 Q50 65 55.5 60.5" stroke="#6e3238" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  else mouth = smileBase + `<path d="M46.6 65.3 Q50 63.9 53.4 65.3 Q52 66.3 50 66.3 Q48 66.3 46.6 65.3Z" fill="#e47a8a"/>`;
  const GC = p.glassesColor || '#3b2f2f', GW = p.glassesWidth || 1.6;
  const glasses = !p.glasses ? '' : p.glassesStyle === 'square'
    ? `<g fill="none" stroke="${GC}" stroke-width="${GW}" stroke-linejoin="round"><rect x="31.5" y="${ey - 6}" width="15" height="11.5" rx="3.6"/><rect x="53.5" y="${ey - 6}" width="15" height="11.5" rx="3.6"/><path d="M46.5 ${ey - 1.5} Q50 ${ey - 3.5} 53.5 ${ey - 1.5} M31.5 ${ey - 3} L27.5 ${ey - 4} M68.5 ${ey - 3} L72.5 ${ey - 4}"/></g>`
    : `<g fill="none" stroke="${GC}" stroke-width="${GW}"><circle cx="39" cy="${ey}" r="6.4"/><circle cx="61" cy="${ey}" r="6.4"/><path d="M45.4 ${ey} Q50 ${ey - 2} 54.6 ${ey}"/></g>`;

  const vb = head ? '12 0 76 76' : upper ? '4 0 92 112' : '0 0 100 168';
  const W = p.wear || {}, behindW = !head && W.behind ? `<g ${bodyT || bodyB}>${W.behind}</g>` : '';
  return `<svg class="fig-svg" ${attrs} viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">
  ${behindW}
  <g ${headT}>${brim}${back}</g>
  ${body}
  <g ${headT}>
    ${ears}
    <path d="${face}" fill="${SK}"/>${stubble}${beard}${sideburns}
    ${front}${shades}
    ${brows}<g class="eyes">${eyes}${lashes}</g>${crinkles}${nose}${cheeks}${freck}
    ${moustache}${mouth}${goatee}${glasses}${headset}${W.head || ''}
  </g>
</svg>`;
}

// ---------- Spöken (snälla, runda) ----------
//  tint (kroppsfärg), cheek, mouth: 'o' | 'smile', acc: 'bow' | 'hat' | 'crown'
function ghostSVG(p, head, attrs = '') {
  const c = p.tint || '#ffffff', sh = darken(c, 0.88), ch = p.cheek || '#ff9db4', acc = p.acc;
  const vb = head ? '6 34 88 90' : '0 0 100 168';
  const mouth = p.mouth === 'o' ? '<ellipse cx="50" cy="97" rx="4.6" ry="5.6" fill="#7a2f4a"/><ellipse cx="50" cy="100" rx="2.6" ry="2" fill="#ff8fab"/>'
    : '<path d="M42 94 Q50 104 58 94 Q50 97 42 94Z" fill="#7a2f4a" stroke="#7a2f4a" stroke-width="2.4" stroke-linejoin="round"/>';
  const eye = x => `<ellipse cx="${x}" cy="82" rx="6.6" ry="8.4" fill="#2a2038"/><circle cx="${x + 2.2}" cy="78.6" r="2.6" fill="#fff"/><circle cx="${x - 1.6}" cy="85" r="1.2" fill="#fff" opacity=".8"/>`;
  const extra = acc === 'bow' ? `<g transform="translate(66 52) rotate(14)"><path d="M0 0 L-13 -8 V8Z M0 0 L13 -8 V8Z" fill="#ff6fa0" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><circle r="4" fill="#ffd23f"/></g>`
    : acc === 'hat' ? `<g transform="translate(50 46)"><path d="M-13 2 L0 -26 L13 2Z" fill="#7a4fe0" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/><circle cy="-27" r="4.4" fill="#ffd23f"/><path d="M-9 -5 H9 M-6 -13 H6" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/></g>`
    : acc === 'crown' ? `<g transform="translate(50 46)"><path d="M-14 4 L-14 -12 L-7 -4 L0 -16 L7 -4 L14 -12 L14 4Z" fill="#ffd23f" stroke="#e0a800" stroke-width="2" stroke-linejoin="round"/><circle cx="0" cy="-1" r="2.4" fill="#ff6b8b"/></g>` : '';
  return `<svg class="fig-svg" ${attrs} viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="50" cy="161" rx="22" ry="4" fill="rgba(0,0,0,.14)"/>
    <g class="gbody">
      <path d="M14 104 Q2 100 6 116 Q10 124 20 114Z M86 104 Q98 100 94 116 Q90 124 80 114Z" fill="${c}"/>
      <path d="M17 150 V84 Q17 42 50 42 Q83 42 83 84 V150 Q75 138 67 150 Q59 138 50 150 Q41 138 33 150 Q25 138 17 150Z" fill="${c}"/>
      <path d="M70 52 Q83 62 83 88 V150 Q77 142 72 146 Q78 120 76 90 Q76 68 70 52Z" fill="${sh}" opacity=".55"/>
      <path d="M26 66 Q30 52 42 48" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".8"/>
      <ellipse cx="31" cy="92" rx="6" ry="4" fill="${ch}" opacity=".7"/><ellipse cx="69" cy="92" rx="6" ry="4" fill="${ch}" opacity=".7"/>
      <g class="eyes">${eye(39)}${eye(61)}</g>${mouth}${extra}
    </g></svg>`;
}

// ---------- Spökkatt (en katt med ghost: true): genomskinlig, lysande och svävande, med kattens egna färger i ränderna ----------
// Huvudet sitter på samma ställe som på en vanlig katt, så att mat, hattar och fönster passar. Rör sig i style.css (.gcat).
// Bara kroppen är genomskinlig, och inget ligger bakom den: svansen börjar vid kanten. (Ingen mask: Safari lägger den på varje del för sig, så att det som ligger bakom lyser igenom.)
let spooks = 0;
function ghostCatSVG(p, head, attrs = '') {
  const id = 'gcat' + spooks++, st = p.coat || '#8e949d', iris = darken(p.eyeColor || '#d9c24a', 1.25), nose = p.nose || '#ff8fa6', L = '#7893dc';
  const line = `stroke="${L}" stroke-width="1.7" stroke-linejoin="round"`, fur = `url(#${id})`, tail = 'M82 141 Q94.5 141 92 122 Q88.5 107 97 96', ears = 'M27 88 L23 59 Q37 60 45 75Z M73 88 L77 59 Q63 60 55 75Z';
  const fade = (k, a, b, o) => `<linearGradient id="${id}${k}" gradientUnits="userSpaceOnUse" x1="0" y1="106" x2="0" y2="152"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}" stop-opacity="${o}"/></linearGradient>`;
  const eye = x => `<ellipse cx="${x}" cy="95" rx="6.6" ry="7.2" fill="${iris}"/><ellipse cx="${x}" cy="95.4" rx="4" ry="5.8" fill="#2a2038"/><circle cx="${x + 1.8}" cy="92.3" r="2" fill="#fff"/><circle cx="${x - 1.5}" cy="98" r="1" fill="#fff" opacity=".85"/>`;
  return `<svg class="fig-svg gcat${head ? ' bust' : ''}" ${attrs} viewBox="${head ? '12 54 76 66' : '0 0 100 168'}" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="70" x2="0" y2="120"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#eaf1ff"/></linearGradient>
      ${fade('f', '#eaf1ff', '#cfdcff', .5)}${fade('l', L, L, .55)}
      <radialGradient id="${id}g"><stop offset=".25" stop-color="#82a6ff" stop-opacity=".5"/><stop offset="1" stop-color="#82a6ff" stop-opacity="0"/></radialGradient></defs>
    <g class="gbody">${head ? '' : `<ellipse class="gglow" cx="50" cy="110" rx="58" ry="62" fill="url(#${id}g)"/>`}
      <g class="tail" opacity=".9"><path d="${tail}" stroke="${L}" stroke-width="12.8" fill="none"/><circle cx="97" cy="96" r="6.4" fill="${L}"/><path d="${tail}" stroke="#eef4ff" stroke-width="9.6" fill="none"/><circle cx="97" cy="96" r="4.8" fill="#eef4ff"/><path d="M88 127 L95.8 126.5 M87.6 119 L95.2 117 M87.8 110.5 L94.6 107.5" stroke="${st}" stroke-width="3.2" stroke-linecap="round" opacity=".8"/><path d="M94.8 99.6 L97 96" stroke="${st}" stroke-width="9.6" stroke-linecap="round" opacity=".85"/></g>
      <path d="M29 103 Q16 124 18 152 Q26 139 34 152 Q42 139 50 152 Q58 139 66 152 Q74 139 82 152 Q84 124 71 103Z" class="gfade" fill="url(#${id}f)" stroke="url(#${id}l)" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M22 122 Q27.5 123 31 128.5 M20 132 Q26 133 30 139 M78 122 Q72.5 123 69 128.5 M80 132 Q74 133 70 139" stroke="${st}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
      <path d="M35.5 116 Q30.5 129 36 134.5 Q42 136.5 44.8 130 Q45.8 122 44 116Z M64.5 116 Q69.5 129 64 134.5 Q58 136.5 55.2 130 Q54.2 122 56 116Z" fill="#fff" ${line}/><path d="M37.4 130.8 V134 M41 131.2 V134.3 M59 131.2 V134.3 M62.6 130.8 V134" stroke="${L}" stroke-width="1.2" stroke-linecap="round"/>
      <path d="${ears}" fill="#fff" stroke="${L}" stroke-width="6.2" stroke-linejoin="round"/><path d="${ears}" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>
      <path d="M23.2 60.5 Q31 61 36.5 65.5 L25.3 74Z M76.8 60.5 Q69 61 63.5 65.5 L74.7 74Z" fill="${st}" stroke="${st}" stroke-width="2.6" stroke-linejoin="round" opacity=".8"/><path d="M29.5 80 L28 68.5 Q35.5 69.5 40.5 76Z M70.5 80 L72 68.5 Q64.5 69.5 59.5 76Z" fill="#ffb7c5"/>
      <ellipse cx="50" cy="96" rx="28" ry="22.5" fill="${fur}" ${line}/>
      <path d="M50 75.5 V85 M42.6 76.8 L44.4 85 M57.4 76.8 L55.6 85 M23.8 91 Q29 92 31.8 97 M76.2 91 Q71 92 68.2 97" stroke="${st}" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".85"/>
      <ellipse cx="50" cy="106" rx="12" ry="8.5" fill="#fff"/><ellipse cx="31.5" cy="105" rx="5" ry="3.2" fill="#ff9db4" opacity=".7"/><ellipse cx="68.5" cy="105" rx="5" ry="3.2" fill="#ff9db4" opacity=".7"/>
      <g class="eyes">${eye(38.5)}${eye(61.5)}</g>
      <path d="M46.2 100 Q50 98.4 53.8 100 Q52.4 104 50 105 Q47.6 104 46.2 100Z" fill="${nose}"/>
      <path d="M50 105 V107 M50 107 Q46.4 111 42.8 107.6 M50 107 Q53.6 111 57.2 107.6" stroke="#5a4a6a" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M29 103.5 L12 100 M29 107 L12 108.5 M71 103.5 L88 100 M71 107 L88 108.5" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
    </g></svg>`;
}

// Hattar från garderoben på djur och spöken: huvudet hos en människa (topp y 14, bredd 46)
// flyttas och skalas till djurets huvud.
const PET_HEAD = { dog: [46, 1.15], cat: [72, 1.2], ghost: [44, 1.3] };
const petHat = (p, svg) => {
  const [top, k] = PET_HEAD[p.kind] || [14, 1];
  const g = `<g class="pet-hat" transform="translate(50 ${top}) scale(${k}) translate(-50 -14)">${p.wear.hat}</g>`;
  if (p.kind === 'ghost' || p.ghost) return svg.replace(/<\/g>\s*<\/svg>\s*$/, g + '</g></svg>'); // följer med när spöket svävar
  return svg.replace(/<\/svg>\s*$/, g + '</svg>');
};
// Ett plagg för sig (garderoben): part = 'top' | 'legs' för människor
// En vuxen bakifrån: huvudet, axlarna och armarna (resten döljs av gamingstolen, se js/gamer.js)
export function rearPerson(p) {
  const SK = p.skin || '#f1c7a3', HR = p.hair || '#6b4a2f', HRD = darken(HR, 0.84), top = p.shirt || '#f7f4ed', armC = p.sleeves === 'long' ? top : SK, aw = p.puffy ? 13 : 10;
  const bald = p.hairStyle === 'bald';
  return `<g ${p.broad ? `transform="translate(50 0) scale(${p.broad} 1) translate(-50 0)"` : ''}><path d="M24 90 Q4 98 9 108 M76 90 Q96 98 91 108" stroke="${armC}" stroke-width="${aw}" fill="none" stroke-linecap="round"/>
    <path d="M31 75 Q50 70 69 75 Q77 78 80 90 L72 93 L71 111 Q50 114 29 111 L28 93 L20 90 Q23 78 31 75Z" fill="${top}"/><path d="M44 60 H56 V75 Q50 78 44 75Z" fill="${darken(SK, 0.9)}"/></g>
    <ellipse cx="27" cy="46" rx="4.4" ry="6" fill="${SK}"/><ellipse cx="73" cy="46" rx="4.4" ry="6" fill="${SK}"/><path d="M27 38 Q27 14 50 14 Q73 14 73 38 V48 Q72 69 50 69.5 Q28 69 27 48Z" fill="${SK}"/>
    <path d="${bald ? 'M27 40 Q26 50 28.5 58 Q36 63 50 62 Q64 63 71.5 58 Q74 50 73 40 Q70 49 50 50 Q30 49 27 40Z' : 'M25 44 Q20.5 11 50 10.5 Q79.5 11 75 44 Q75 58 68 63 Q62 60 57 64 Q50 60.5 43 64 Q38 60 32 63 Q25 58 25 44Z'}" fill="${HR}"/>
    ${bald ? '' : `<path d="M50 24 Q43 25 42 32 M50 24 Q58 25 59 33 M50 24 Q48 34 49.5 44 M36 30 Q33 42 37 53 M64 30 Q67 42 63 53" stroke="${HRD}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`}
    <path d="M23.5 42 Q21 5.5 50 5.5 Q79 5.5 76.5 42" stroke="#2f3242" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M29 20 Q35 8.5 50 8 Q65 8.5 71 20" stroke="#ff5168" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <rect x="17" y="37" width="9.5" height="18" rx="4.7" fill="#ff5168"/><rect x="73.5" y="37" width="9.5" height="18" rx="4.7" fill="#ff5168"/>${(p.wear && p.wear.rear) || ''}`;
}
export const garmentSVG = (p, part, attrs = '') => softPersonSVG(p, false, attrs, part);
export function personSVG(p, { head = false, attrs = '' } = {}) {
  if (p.image) return `<img class="fig-img" src="${p.image}" alt="" draggable="false">`;
  const hat = p.wear && p.wear.hat;
  if (p.kind === 'ghost') return hat ? petHat(p, ghostSVG(p, head, attrs)) : ghostSVG(p, head, attrs);
  if (p.kind === 'dog') return hat ? petHat(p, dogSVG(p, head, attrs)) : dogSVG(p, head, attrs);
  const cat = p.ghost ? ghostCatSVG : catSVG;
  if (p.kind === 'cat') return hat ? petHat(p, cat(p, head, attrs)) : cat(p, head, attrs);
  return softPersonSVG(p, head, attrs);
}

// ---------- Hus ----------
// snö på taket (syns bara när det snöat, .snowcap i style.css): taknocken x0–x1 på höjden y, takfötterna xl och xr på höjden ye, h = hur långt ner snön når
export function roofSnow(xl, x0, x1, xr, y, ye, h = 30, sw = 8) {
  const k = h / (ye - y), L = x0 - (x0 - xl) * k, R = x1 + (xr - x1) * k, n = Math.max(3, Math.round((R - L) / 36));
  let d = `M${L.toFixed(1)} ${y + h} L${x0} ${y} H${x1} L${R.toFixed(1)} ${y + h}`;
  for (let i = 0; i < n; i++) { const a = R - (R - L) * i / n, b = R - (R - L) * (i + 1) / n; d += ` Q${((a + b) / 2).toFixed(1)} ${y + h + (i % 2 ? -13 : 11)} ${b.toFixed(1)} ${y + h}`; }
  return `<path class="snowcap" d="${d}Z" fill="#fff" stroke="#fff" stroke-width="${sw}" stroke-linejoin="round"/>`;
}
// snö längs en smal kant, t.ex. ett litet tak över en dörr
export const edgeSnow = (d, w = 7) => `<path class="snowcap" d="${d}" stroke="#fff" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
// plats i ett fönster där någon kan titta ut när man trycker på det (se js/street.js): x y bredd höjd
export const pane = (x, y, w, h, inside = '') => `<g class="hw" data-w="${x} ${y} ${w} ${h}">${inside}</g>`;
export const win = (x, y, w, h, dots = true) => `<g><rect x="${x}" y="${y + 2}" width="${w}" height="${h}" rx="8" fill="rgba(0,0,0,.12)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#fff"/><rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="5" fill="url(#glass)"/><path d="M${x + 9} ${y + h - 8} L${x + 9 + Math.min(14, w / 3)} ${y + 8}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/><path d="M${x + 5} ${y + 5} Q${x + 13} ${y + h * 0.42} ${x + 8} ${y + h * 0.62} L${x + 5} ${y + h * 0.62}Z M${x + w - 5} ${y + 5} Q${x + w - 13} ${y + h * 0.42} ${x + w - 8} ${y + h * 0.62} L${x + w - 5} ${y + h * 0.62}Z" fill="#fff" opacity=".55"/><path d="M${x + w / 2} ${y + 5}V${y + h - 5}M${x + 5} ${y + h / 2}H${x + w - 5}" stroke="#fff" stroke-width="4"/>${pane(x + 5, y + 5, w - 10, h - 10)}<rect x="${x - 4}" y="${y + h}" width="${w + 8}" height="9" rx="4" fill="#fff"/>${dots ? `<circle cx="${x + 12}" cy="${y + h + 1}" r="5" fill="#ff6b8b"/><circle cx="${x + w / 2}" cy="${y + h - 1}" r="5" fill="#ffd23f"/><circle cx="${x + w - 12}" cy="${y + h + 1}" r="5" fill="#ff6b8b"/>` : ''}</g>`;

export const door = (x, y, w, h, c, extra = "") => {
  { const nw = w * 1.3, nh = h * 1.12; x -= (nw - w) / 2; y -= nh - h; w = nw; h = nh; } // större dörrar
  const r = Math.min(w / 2, 28);
  const d = `M${x} ${y + h}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h}Z`;
  const e = 5, rf = Math.min(r, w / 2) + e;
  const frame = `M${x - e} ${y + h}V${y + r}Q${x - e} ${y - e} ${x + r} ${y - e}H${x + w - r}Q${x + w + e} ${y - e} ${x + w + e} ${y + r}V${y + h}Z`;
  return `<path d="M${x + w * 0.05} ${y + h} H${x + w * 0.95} L${x + w * 1.3} 340 H${x - w * 0.3}Z" fill="#e9dcc3"/>
    <path d="${frame}" fill="#fbf8f0"/><rect x="${x - e - 3}" y="${y + h - 1}" width="${w + 2 * e + 6}" height="6" rx="3" fill="#c3c7ce"/>
    <g class="door"><path d="${d}" fill="#ffd98a"/><path d="${d}" fill="#5a3a2e" opacity=".35"/>
    <g class="door-leaf"><path d="${d}" fill="${c}"/><path d="${d}" fill="none" stroke="rgba(0,0,0,.14)" stroke-width="2.5"/>${extra}
      <rect x="${x + w * 0.16}" y="${y + h * 0.66}" width="${w * 0.68}" height="${h * 0.26}" rx="4" fill="none" stroke="rgba(0,0,0,.14)" stroke-width="2"/>
      <circle cx="${x + w - 12}" cy="${y + h * 0.55}" r="5" fill="#ffd23f"/><circle cx="${x + w - 13.5}" cy="${y + h * 0.55 - 1.5}" r="1.7" fill="#fff" opacity=".8"/></g></g>`;
};

export function houseSVG(h) {
  const { wall, roof, door: dc } = h;
  const W = h.style === 'pool' ? 880 : h.style === 'villa' ? 600 : h.style === 'tower' ? 520 : 360;
  const shadow = `<ellipse cx="${W / 2}" cy="334" rx="${W / 2 - 8}" ry="10" fill="rgba(0,0,0,.14)"/>`;
  let inner = '';
  switch (h.style) {
    case 'tall':
      inner = `<rect x="84" y="70" width="192" height="262" rx="12" fill="${wall}"/>
        <path d="M60 90 L180 14 L300 90Z" fill="${roof}" stroke="${roof}" stroke-width="16" stroke-linejoin="round"/>${roofSnow(60, 180, 180, 300, 14, 90, 34, 16)}
        ${win(108, 100, 52, 52)}${win(200, 100, 52, 52)}${win(108, 178, 52, 52)}${win(200, 178, 52, 52)}
        ${door(150, 252, 60, 80, dc)}`; break;
    case 'flat':
      inner = `<rect x="24" y="124" width="312" height="208" rx="18" fill="${wall}"/>
        <rect x="12" y="104" width="336" height="32" rx="16" fill="${roof}"/>
        ${win(48, 164, 130, 96)}${win(206, 170, 64, 56)}
        ${door(278, 224, 54, 108, dc)}`; break;
    case 'barn':
      inner = `<rect x="46" y="118" width="268" height="214" rx="8" fill="${wall}"/>
        <path d="M26 136 L72 54 H288 L334 136Z" fill="${roof}" stroke="${roof}" stroke-width="14" stroke-linejoin="round"/>
        <rect x="150" y="76" width="60" height="44" rx="6" fill="#fff"/><path d="M150 76L210 120M210 76L150 120" stroke="${roof}" stroke-width="5"/>
        ${win(62, 190, 44, 44)}${win(254, 190, 44, 44)}
        ${door(120, 222, 120, 110, dc, `<path d="M120 222L240 332M240 222L120 332" stroke="${roof}" stroke-width="6" opacity=".7"/>`)}`; break;
    case 'tower': { // stort trevåningshus i rött trä med vita knutar (mormor & morfar), bredare version
      const dx = 120, cx = 200 + dx / 2, R = 356 + dx;
      const boards = Array.from({ length: 39 }, (_, i) => `<path d="M${50 + i * 11} 96 V330" stroke="#000" stroke-width="1.2" opacity=".1"/>`).join('');
      const tw = (x, y, w, h) => `<rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" rx="4" fill="#fbfaf6"/>${win(x, y, w, h, false)}`;
      const cols = [98, 228, 358];
      inner = `<rect x="${cx + 62}" y="22" width="28" height="58" fill="#8f3a2f"/><rect x="${cx + 56}" y="16" width="40" height="11" rx="4" fill="#6f2b23"/>
        <rect x="44" y="92" width="${R - 44}" height="240" rx="4" fill="${wall}"/>${boards}
        <path d="M44 92 L${cx} 30 L${R} 92Z" fill="${wall}"/>
        <path d="M28 100 L${cx} 24 L${R + 16} 100" stroke="${roof}" stroke-width="18" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M36 106 L${cx} 34 L${R + 8} 106" stroke="#fbfaf6" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
        <rect x="38" y="98" width="12" height="234" rx="3" fill="#fbfaf6"/><rect x="${R - 6}" y="98" width="12" height="234" rx="3" fill="#fbfaf6"/>
        <rect x="44" y="168" width="${R - 44}" height="6" fill="#fbfaf6"/><rect x="44" y="244" width="${R - 44}" height="6" fill="#fbfaf6"/>
        <circle cx="${cx}" cy="70" r="15" fill="#fbfaf6"/><circle cx="${cx}" cy="70" r="10" fill="#bfe6ff"/><path d="M${cx} 60 V80 M${cx - 10} 70 H${cx + 10}" stroke="#fbfaf6" stroke-width="3"/>
        ${cols.map(x => tw(x, 110, 64, 44)).join('')}
        ${cols.map(x => tw(x, 186, 64, 44)).join('')}
        ${[88].map(x => tw(x, 262, 64, 40) + tw(2 * cx - x - 64, 262, 64, 40)).join('')}
        ${door(cx - 26, 256, 52, 76, dc, `<rect x="${cx - 14}" y="268" width="28" height="30" rx="14" fill="#bfe6ff" opacity=".9"/><path d="M${cx} 268 V298 M${cx - 14} 283 H${cx + 14}" stroke="#fbfaf6" stroke-width="2.5"/>`)}
        <rect x="${cx - 40}" y="326" width="80" height="8" rx="3" fill="#9a9ea6"/>`; break;
    }
    case 'villa': { // långt enplanshus med solceller (familjen Seres)
      const panels = [0, 1].map(r => Array.from({ length: 14 }, (_, i) => {
        const y = 102 + r * 34, x = 100 + i * 29 - r * 8;
        return `<rect x="${x}" y="${y}" width="27" height="31" rx="1.5" fill="#1b2335"/><path d="M${x + 3} ${y + 4} L${x + 9} ${y + 4}" stroke="#5f7aa8" stroke-width="2" opacity=".6" stroke-linecap="round"/>`;
      }).join('')).join('');
      const stones = Array.from({ length: 58 }, (_, i) => `<ellipse cx="${18 + i * 10 + (i % 2) * 3}" cy="${322 + (i % 3) * 3}" rx="6" ry="4.5" fill="${['#9aa0a8', '#b5bac1', '#868c95'][i % 3]}"/>`).join('');
      inner = `<path d="M14 186 L76 86 H524 L586 186Z" fill="${roof}" stroke="${roof}" stroke-width="10" stroke-linejoin="round"/>
        <path d="M76 86 H524" stroke="#3d4048" stroke-width="5" stroke-linecap="round"/>
        ${panels}${roofSnow(14, 76, 524, 586, 86, 186, 26, 10)}
        <rect x="40" y="182" width="520" height="150" rx="6" fill="${wall}"/>
        <rect x="40" y="182" width="520" height="10" fill="#000" opacity=".06"/>
        <path d="M48 188 V318 M552 188 V318" stroke="#3a3d45" stroke-width="3"/>
        ${win(62, 208, 60, 54, false)}${win(140, 208, 28, 54, false)}${win(390, 208, 46, 44, false)}${win(448, 208, 46, 44, false)}${win(508, 208, 38, 44, false)}
        <g transform="translate(60 0)">${door(196, 222, 58, 110, dc, `<g fill="#bfe6ff" stroke="#e4e4de" stroke-width="2"><rect x="203" y="232" width="18" height="38" rx="3"/><rect x="229" y="232" width="18" height="38" rx="3"/></g>
          <path d="M203 232 L221 251 L203 270 M221 232 L203 251 L221 270 M229 232 L247 251 L229 270 M247 232 L229 251 L247 270" stroke="#fff" stroke-width="2" fill="none"/>
          <rect x="203" y="278" width="18" height="42" rx="3" fill="none" stroke="#e4e4de" stroke-width="2"/><rect x="229" y="278" width="18" height="42" rx="3" fill="none" stroke="#e4e4de" stroke-width="2"/>`)}
        <rect x="180" y="234" width="8" height="12" rx="2" fill="#2b2d33"/><rect x="262" y="234" width="8" height="12" rx="2" fill="#2b2d33"/>
        <rect x="118" y="294" width="66" height="22" rx="7" fill="#9fb0a6"/><rect x="118" y="284" width="66" height="14" rx="6" fill="#b4c4ba"/>
        <path d="M172 314 Q166 290 178 280 Q186 292 180 314Z M276 314 Q272 292 284 284 Q292 296 284 314Z" fill="#6fae7a"/>
        <rect x="170" y="306" width="16" height="14" rx="3" fill="#8a8f98"/><rect x="274" y="306" width="16" height="14" rx="3" fill="#8a8f98"/>
        <circle cx="178" cy="304" r="5" fill="#d96c9a"/><circle cx="283" cy="304" r="5" fill="#e48aa8"/></g>
        <g fill="#fff">${[564, 574, 584, 594].map(x => `<path d="M${x} 330 V300 l3 -4 l3 4 V330Z"/>`).join('')}<rect x="560" y="306" width="40" height="4"/><rect x="560" y="320" width="40" height="4"/></g>
        ${stones}`; break;
    }
    case 'pool': { // lågt, brett tvåvånings hus i grått med balkong, och en pool bredvid (farmor & farfar)
      const trim = '#fbfaf6', wood = '#e6b878', woodD = '#c98f52', cx = 330;
      const boards = Array.from({ length: 53 }, (_, i) => `<path d="M${36 + i * 11.4} 152 V332" stroke="#000" stroke-width="1.1" opacity=".07"/>`).join('');
      const tw = (x, y, w, h) => `<rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" rx="4" fill="${trim}"/>${win(x, y, w, h, false)}`;
      const row = (y, h) => [50, 126, 202].map(x => tw(x, y, 54, h) + tw(2 * cx - x - 54, y, 54, h)).join('');
      const balusters = Array.from({ length: 9 }, (_, i) => `<path d="M${285 + i * 11.4} 219 V236" stroke="${wood}" stroke-width="3.4" stroke-linecap="round"/>`).join('');
      const ripples = `<path d="M412 308 q8 -4 16 0 t16 0 t16 0 M470 322 q10 -4 20 0 t20 0 t20 0 M404 322 q8 -3 16 0 t16 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/>`;
      inner = `<rect x="500" y="84" width="26" height="60" fill="#b8644c"/><rect x="494" y="78" width="38" height="12" rx="4" fill="#8f4a38"/>
        <rect x="30" y="152" width="600" height="180" rx="4" fill="${wall}"/>${boards}
        <path d="M30 152 L${cx} 108 L630 152Z" fill="${wall}"/>
        <path d="M14 158 L${cx} 100 L646 158" stroke="${roof}" stroke-width="18" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M24 165 L${cx} 110 L636 165" stroke="${trim}" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
        <rect x="24" y="158" width="12" height="174" rx="3" fill="${trim}"/><rect x="624" y="158" width="12" height="174" rx="3" fill="${trim}"/>
        <rect x="30" y="242" width="600" height="7" fill="${trim}"/>
        <circle cx="${cx}" cy="136" r="13" fill="${trim}"/><circle cx="${cx}" cy="136" r="9" fill="#bfe6ff"/><path d="M${cx} 127 V145 M${cx - 9} 136 H${cx + 9}" stroke="${trim}" stroke-width="2.6"/>
        ${row(170, 46)}${row(262, 40)}${tw(cx - 27, 172, 54, 46)}
        ${door(304, 252, 52, 80, dc, `<rect x="312" y="262" width="36" height="20" rx="4" fill="#bfe6ff" opacity=".9"/>`)}
        <rect x="290" y="326" width="80" height="8" rx="3" fill="#9a9ea6"/>
        <rect x="282" y="310" width="20" height="18" rx="4" fill="#b9714a"/><circle cx="292" cy="304" r="8" fill="#ff7aa2"/><circle cx="286" cy="300" r="5.5" fill="#ffd23f"/><circle cx="298" cy="300" r="5.5" fill="#fff"/>
        <rect x="358" y="310" width="20" height="18" rx="4" fill="#b9714a"/><circle cx="368" cy="304" r="8" fill="#ffd23f"/><circle cx="362" cy="300" r="5.5" fill="#ff7aa2"/><circle cx="374" cy="300" r="5.5" fill="#fff"/>
        <g transform="translate(280 0)">
        <path d="M398 292 H548 L586 334 H360Z" fill="#efe9dd" stroke="#efe9dd" stroke-width="8" stroke-linejoin="round"/>
        <path d="M398 292 H548 L586 334 H360Z" fill="none" stroke="#d6cfbf" stroke-width="2" stroke-linejoin="round" transform="translate(0 4)" opacity=".7"/>
        <path d="M406 300 H540 L568 327 H380Z" fill="#46bfe8"/><path d="M406 300 H540 L546 306 H400Z" fill="#7fd9f3"/>
        <path d="M406 300 H540 L568 327 H380Z" fill="none" stroke="#2fa7d2" stroke-width="2.5" stroke-linejoin="round"/>
        ${ripples}
        <ellipse cx="478" cy="314" rx="15" ry="6" fill="none" stroke="#ff6b8b" stroke-width="7"/><ellipse cx="478" cy="314" rx="15" ry="6" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="7 8.7"/>
        <path d="M557 300 Q551 288 559 288 Q564 290 562 300 M567 303 Q561 291 569 291 Q574 293 572 303 M555 297 H575" stroke="#c9ced6" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        </g>`; break;
    }
    default: // cottage
      inner = `<rect x="252" y="52" width="34" height="76" fill="#c9735c"/><rect x="246" y="46" width="46" height="14" rx="5" fill="#a8553f"/>
        <rect x="38" y="150" width="284" height="182" rx="12" fill="${wall}"/>
        <path d="M16 170 L180 40 L344 170Z" fill="${roof}" stroke="${roof}" stroke-width="16" stroke-linejoin="round"/>
        <circle cx="180" cy="118" r="20" fill="#fff"/><circle cx="180" cy="118" r="14" fill="#bfe6ff"/>
        ${win(62, 204, 60, 58)}${win(238, 204, 60, 58)}
        ${door(150, 232, 60, 100, dc)}`;
  }
  const defs = `<defs><linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8f0ff"/><stop offset="1" stop-color="#9fd2f5"/></linearGradient></defs>`;
  const puffs = sx => `<g class="smoke" fill="#fff"><circle cx="${sx}" cy="0" r="7"/><circle cx="${sx + 6}" cy="-14" r="9"/><circle cx="${sx + 14}" cy="-30" r="11"/></g>`;
  const smoke = { cottage: [269, 40], tower: [200 + 60 + 76, 14], pool: [513, 72] }[h.style];
  const sm = smoke ? `<g transform="translate(${smoke[0] - (smoke[0])} ${smoke[1]})">${puffs(smoke[0])}</g>` : '';
  return `<svg class="house-svg" viewBox="0 0 ${W} 340" xmlns="http://www.w3.org/2000/svg">${defs}${shadow}${inner}${sm}</svg>`;
}

// ---------- Natur ----------
export function treeSVG(v = 0) {
  const cols = v === 5 ? ['#f0a040', '#e0782a'] : [['#5fbf6a', '#4aa85a'], ['#7ccf8a', '#5fbf6a'], ['#ff9fb8', '#f27a9b']][v % 3];
  if (v % 4 === 3) return `<svg viewBox="0 0 120 200"><rect x="52" y="112" width="16" height="84" rx="5" fill="#9b6b4a"/><path d="M60 8 L100 80 H20Z M60 50 L108 126 H12Z" fill="#3f9d6a"/><path d="M60 8 L100 80 H60Z M60 50 L108 126 H60Z" fill="#000" opacity=".12"/><path d="M60 14 L36 74 M60 56 L28 120" stroke="#fff" stroke-width="3" opacity=".18" stroke-linecap="round"/><path class="snowcap" d="M60 8 L77 39 Q69 34 63 38 Q55 33 43 39Z M60 50 L83 87 Q73 81 65 86 Q55 80 37 87Z" fill="#fff"/></svg>`;
  return `<svg viewBox="0 0 120 200"><rect x="52" y="100" width="16" height="96" rx="6" fill="#9b6b4a"/><circle cx="60" cy="72" r="52" fill="${cols[0]}"/><circle cx="36" cy="92" r="30" fill="${cols[1]}"/><circle cx="86" cy="86" r="32" fill="${cols[1]}"/><defs><radialGradient id="treeShade" cx=".38" cy=".3" r=".75"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0b2a14" stop-opacity=".2"/></radialGradient></defs><circle cx="60" cy="72" r="52" fill="url(#treeShade)"/><circle cx="44" cy="50" r="22" fill="#fff" opacity=".13"/><circle cx="38" cy="44" r="9" fill="#fff" opacity=".12"/><rect x="60" y="104" width="8" height="92" rx="4" fill="#000" opacity=".12"/><path class="snowcap" d="M16 50 Q30 18 60 19 Q90 18 104 50 Q94 42 84 46 Q74 36 62 40 Q48 34 38 42 Q28 38 16 50Z M8 84 Q20 60 44 64 Q52 68 56 74 Q46 68 36 72 Q22 70 8 84Z M62 66 Q80 50 106 64 Q114 70 117 78 Q106 68 94 70 Q78 62 62 66Z" fill="#fff"/>${v !== 5 && v % 3 === 2 ? '' : [[48, 60], [78, 78], [64, 44], [30, 86], [92, 98]].map(([x, y]) => `<g class="tapple"><circle cx="${x}" cy="${y}" r="13" fill="transparent"/><circle class="ap" cx="${x}" cy="${y}" r="7.5" fill="#ff5e5e"/><circle cx="${x - 2.4}" cy="${y - 2.6}" r="2" fill="#fff" opacity=".55"/><path d="M${x} ${y - 7} q1 -4 4 -5" stroke="#6b4a2e" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`).join('')}</svg>`;
}
// Liten fågel som flaxar iväg ur buskar, träd och fönster (tittar åt vänster, som emojierna som flyer() i main.js vänder)
const BIRDS = [['#5aa9e6', '#3f86c4'], ['#ff8f86', '#de6a62'], ['#ffc94d', '#e0a32c'], ['#7fcf8f', '#58ab6b'], ['#b892e8', '#946bc9']];
export function birdSVG([c, w] = BIRDS[(Math.random() * BIRDS.length) | 0]) {
  return `<svg viewBox="0 0 100 84" xmlns="http://www.w3.org/2000/svg"><path d="M70 44 L98 32 L92 46 L99 58Z" fill="${w}" stroke="${w}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="50" cy="48" rx="30" ry="21" fill="${c}"/><circle cx="27" cy="36" r="18" fill="${c}"/><path d="M14 47 Q24 68 52 68 Q36 62 32 50 Q24 54 14 47Z" fill="#fff" opacity=".55"/>
    <path d="M10 33 L-2 39 L11 43Z" fill="#ff9f1c" stroke="#ff9f1c" stroke-width="2" stroke-linejoin="round"/><circle cx="22" cy="32" r="4.4" fill="#2a221e"/><circle cx="20.6" cy="30.4" r="1.5" fill="#fff"/><circle cx="29" cy="42" r="3.6" fill="#ff6b8a" opacity=".45"/>
    <path class="bd-w" d="M42 50 Q46 14 80 6 Q82 38 58 54 Q48 58 42 50Z" fill="${w}"/></svg>`;
}
export const bushSVG = () => `<svg viewBox="0 0 120 70"><circle cx="30" cy="42" r="26" fill="#4aa85a"/><circle cx="62" cy="34" r="30" fill="#5fbf6a"/><circle cx="92" cy="44" r="24" fill="#4aa85a"/><path class="snowcap" d="M8 32 Q28 10 50 18 Q62 2 82 12 Q90 16 92 22 Q104 20 114 34 Q104 28 94 30 Q86 22 76 24 Q64 14 52 24 Q40 18 30 24 Q18 24 8 32Z" fill="#fff"/></svg>`;
export const flowersSVG = () => `<svg viewBox="0 0 140 60">${[[20, '#ff6b8b'], [55, '#ffd23f'], [90, '#c77dff'], [120, '#ff9f1c']].map(([x, c], i) => `<path d="M${x} 58V${28 + (i % 2) * 8}" stroke="#3f9d6a" stroke-width="4"/><circle cx="${x}" cy="${24 + (i % 2) * 8}" r="11" fill="${c}"/><circle cx="${x}" cy="${24 + (i % 2) * 8}" r="4.5" fill="#fff6c9"/>`).join('')}</svg>`;
export const lampSVG = () => `<svg viewBox="0 0 50 200"><rect x="22" y="40" width="6" height="156" rx="3" fill="#6b6f85"/><circle cx="25" cy="30" r="20" fill="#ffe99a" stroke="#6b6f85" stroke-width="5"/></svg>`;
export const cloudSVG = () => `<svg viewBox="0 0 200 100"><g fill="#dfeaf6"><circle cx="55" cy="66" r="32"/><circle cx="100" cy="52" r="40"/><circle cx="148" cy="66" r="30"/><rect x="40" y="64" width="120" height="32" rx="16"/></g><g fill="#fff"><circle cx="55" cy="60" r="29"/><circle cx="100" cy="46" r="37"/><circle cx="148" cy="60" r="27"/><rect x="42" y="58" width="116" height="28" rx="14"/></g><g fill="#fff" opacity=".9"><circle cx="86" cy="34" r="14"/><circle cx="46" cy="52" r="10"/></g></svg>`;

let hillN = 0;
export function hillsSVG(color, amp, freq, phase) {
  let d = 'M0 200 L0 100', ridge = '';
  const top = [], low = [];
  for (let x = 0; x <= 1000; x += 20) {
    const f = 0.5 + 0.5 * Math.sin(x / 1000 * Math.PI * 2 * freq + phase), y = 100 - amp * f;
    d += ` L${x} ${y}`; ridge += `${x ? ' L' : 'M'}${x} ${y + 1.5}`;
    // snön ligger tjockast på topparna och tunnar ut nedåt
    const t = Math.max(0, f - 0.3) / 0.7 * 16;
    top.push(`${x} ${(y - 0.6).toFixed(1)}`); low.unshift(`${x} ${(y + t * (0.75 + 0.25 * Math.sin(x / 9))).toFixed(1)}`);
  }
  const cap = `<path class="snowcap" d="M${top.join(' L')} L${low.join(' L')}Z" fill="#fff"/>`;
  d += ' L1000 200Z';
  const id = 'hill' + hillN++;
  // mjuk ljusare topp och mörkare fot, och en ljus kant längs krönet
  return `<svg viewBox="0 0 1000 200" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0b3d1a" stop-opacity=".16"/></linearGradient></defs><path d="${d}" fill="${color}"/><path d="${d}" fill="url(#${id})"/><path d="${ridge}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" vector-effect="non-scaling-stroke"/>${cap}</svg>`;
}

// ---------- Spel-ikoner (på leksaken i rummet) ----------
export function gameIcon(g) {
  const i = {
    puzzle: '<rect x="14" y="14" width="40" height="40" rx="8" fill="#ff8fab"/><rect x="46" y="14" width="40" height="40" rx="8" fill="#4d96ff"/><rect x="14" y="46" width="40" height="40" rx="8" fill="#ffd23f"/><rect x="46" y="46" width="40" height="40" rx="8" fill="#6bcb77"/>',
    bubbles: '<circle cx="36" cy="60" r="26" fill="#9ad8ff" stroke="#fff" stroke-width="4"/><circle cx="68" cy="34" r="18" fill="#ffb3d1" stroke="#fff" stroke-width="4"/><circle cx="72" cy="72" r="12" fill="#c8f0a0" stroke="#fff" stroke-width="4"/>',
    xylophone: ['#ff6b6b', '#ff9f1c', '#ffd93d', '#6bcb77', '#4d96ff'].map((c, k) => `<rect x="${12 + k * 16}" y="${16 + k * 5}" width="12" height="${68 - k * 10}" rx="5" fill="${c}"/>`).join(''),
    shapes: '<circle cx="30" cy="32" r="18" fill="#ff6b6b"/><rect x="52" y="14" width="34" height="34" rx="6" fill="#4d96ff"/><path d="M50 88 L72 54 L94 88Z" fill="#ffd93d" transform="translate(-20 -4)"/>'
  }[g];
  return `<svg viewBox="0 0 100 100">${i}</svg>`;
}

// ---------- Former till formspelet ----------
export function shapePath(k) {
  switch (k) {
    case 'circle': return '<circle cx="50" cy="50" r="42"/>';
    case 'square': return '<rect x="10" y="10" width="80" height="80" rx="14"/>';
    case 'triangle': return '<path d="M50 10 L92 88 L8 88Z" stroke-linejoin="round" stroke-width="8"/>';
    case 'diamond': return '<path d="M50 6 L92 50 L50 94 L8 50Z" stroke-linejoin="round" stroke-width="8"/>';
    case 'moon': return '<path d="M62 8 A42 42 0 1 0 92 66 A34 34 0 0 1 62 8Z" stroke-linejoin="round"/>';
    case 'drop': return '<path d="M50 6 C50 6 14 46 14 64 A36 36 0 0 0 86 64 C86 46 50 6 50 6Z"/>';
    case 'heart': return '<path d="M50 90 C8 60 6 28 28 18 C40 13 50 22 50 32 C50 22 60 13 72 18 C94 28 92 60 50 90Z"/>';
    default: { // star
      let pts = '';
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 20 : 44, a = -Math.PI / 2 + i * Math.PI / 5; pts += `${50 + r * Math.cos(a)},${52 + r * Math.sin(a)} `; }
      return `<polygon points="${pts}" stroke-linejoin="round" stroke-width="6"/>`;
    }
  }
}

// ---------- Egen-ritade pussel-bilder (används tills du lägger in foton) ----------
export function pictureURI(kind = 'meadow') {
  const scenes = {
    meadow: `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#e6f7ff"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#g)"/><circle cx="320" cy="60" r="34" fill="#ffd93d"/>
      <path d="M0 210 Q100 140 200 200 T400 190 V300 H0Z" fill="#7ccf8a"/><path d="M0 250 Q120 200 240 245 T400 235 V300 H0Z" fill="#5fbf6a"/>
      <rect x="120" y="150" width="90" height="70" fill="#ffe3b3"/><path d="M110 156 L165 108 L220 156Z" fill="#e4684f"/><rect x="153" y="182" width="24" height="38" rx="10" fill="#7b5ea7"/>
      <circle cx="60" cy="230" r="9" fill="#ff6b8b"/><circle cx="300" cy="250" r="9" fill="#c77dff"/><circle cx="340" cy="228" r="9" fill="#ffd23f"/>`,
    cat: `<rect width="400" height="300" fill="#ffe0f0"/><path d="M110 120 L120 40 L180 90Z M290 120 L280 40 L220 90Z" fill="#ffb347"/>
      <ellipse cx="200" cy="170" rx="115" ry="100" fill="#ffb347"/><ellipse cx="200" cy="200" rx="60" ry="42" fill="#fff0d9"/>
      <circle cx="155" cy="150" r="16" fill="#3b2f2f"/><circle cx="245" cy="150" r="16" fill="#3b2f2f"/><circle cx="160" cy="145" r="5" fill="#fff"/><circle cx="250" cy="145" r="5" fill="#fff"/>
      <path d="M185 185 L215 185 L200 202Z" fill="#ff7a9c"/><path d="M200 202 Q185 222 168 212 M200 202 Q215 222 232 212" stroke="#3b2f2f" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M90 180H140M90 200H140M260 180H310M260 200H310" stroke="#3b2f2f" stroke-width="4" stroke-linecap="round"/>`,
    fish: `<rect width="400" height="300" fill="#9ad8ff"/><path d="M0 250 Q100 220 200 250 T400 245 V300 H0Z" fill="#ffe3b3"/>
      <ellipse cx="190" cy="140" rx="100" ry="62" fill="#ff8a65"/><path d="M280 140 L350 88 V192Z" fill="#ff7043"/>
      <circle cx="135" cy="125" r="14" fill="#fff"/><circle cx="131" cy="125" r="7" fill="#3b2f2f"/><path d="M110 165 Q130 178 150 165" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="60" cy="60" r="14" fill="#fff" opacity=".7"/><circle cx="90" cy="30" r="9" fill="#fff" opacity=".7"/><circle cx="330" cy="50" r="12" fill="#fff" opacity=".7"/>
      <path d="M40 300 Q50 250 60 300 M340 300 Q350 240 360 300" stroke="#4aa85a" stroke-width="8" fill="none"/>`
  };
  const C = CHARACTERS;
  const at = (c, x, y, w) => personSVG(C[c], { attrs: `x="${x}" y="${y}" width="${w}" height="${w * 1.68}"` });
  const bgScene = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#e6f7ff"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><circle cx="332" cy="52" r="30" fill="#ffd93d"/><path d="M0 200 Q100 150 200 195 T400 185 V300 H0Z" fill="#7ccf8a"/><path d="M0 245 Q120 215 240 243 T400 235 V300 H0Z" fill="#5fbf6a"/>`;
  scenes.family = bgScene + at('mamma', 30, 118, 88) + at('nova', 128, 176, 60) + at('pappa', 196, 112, 92) + at('kada', 292, 168, 78) + at('echo', 345, 214, 46);
  scenes.echo = `<rect width="400" height="300" fill="#ffe6ef"/><circle cx="60" cy="50" r="22" fill="#fff" opacity=".6"/><circle cx="350" cy="250" r="30" fill="#fff" opacity=".6"/>` + personSVG(C.echo, { head: true, attrs: 'x="70" y="10" width="260" height="280"' });
  scenes.kada = `<rect width="400" height="300" fill="#dff1ff"/><circle cx="340" cy="60" r="26" fill="#fff" opacity=".7"/><circle cx="50" cy="240" r="34" fill="#fff" opacity=".7"/>` + personSVG(C.kada, { head: true, attrs: 'x="70" y="10" width="260" height="280"' });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">${scenes[kind] || scenes.meadow}</svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

// ---------- Bilar (sedda från sidan, vänd åt höger) ----------
// riders: huvuden (svg) som syns i rutorna, t.ex. seat() i crew.js. Rutorna: suv x 58–106 och 114–170, y 16–34; tesla x 70–112 och 116–158, y 17–34
let carN = 0;
export function carSVG(kind, color, riders = '') {
  const glass = (d, c) => { const id = 'carg' + carN++; return `<path d="${d}" fill="${c}"/>` + (riders ? `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${riders}<path d="M84 10 L70 40 H78 L92 10Z M142 10 L128 40 H133 L147 10Z" fill="#fff" opacity=".3" pointer-events="none"/></g>` : ''); };
  const wheel = (cx, cy, r) => `<g class="wh" style="transform-origin:${cx}px ${cy}px"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#23252b"/><circle cx="${cx}" cy="${cy}" r="${r * 0.55}" fill="#d4d8df"/><path d="M${cx - r * 0.5} ${cy} H${cx + r * 0.5} M${cx} ${cy - r * 0.5} V${cy + r * 0.5}" stroke="#a9aeb6" stroke-width="${r * 0.14}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.18}" fill="#8b909a"/></g>`;
  if (kind === 'suv') return `<svg viewBox="0 0 220 90" xmlns="http://www.w3.org/2000/svg"><ellipse cx="110" cy="85" rx="102" ry="4.5" fill="rgba(0,0,0,.15)"/>
    <path d="M12 66 Q4 66 4 56 Q4 44 18 42 L46 38 Q52 36 56 28 Q62 10 80 10 H146 Q160 10 168 22 L182 40 Q214 44 216 60 Q216 72 204 72 H16 Q12 72 12 66Z" fill="${color}" stroke="#c9ced6" stroke-width="2.5" stroke-linejoin="round"/>
    ${glass('M70 18 Q62 20 58 34 H106 V16 H78Q73 16 70 18Z M114 16 H146 Q154 16 158 22 L170 34 H114Z', '#b9dcf0')}<path d="M110 14 V36" stroke="${color}" stroke-width="4"/>
    <path d="M66 7 Q108 3 150 8" stroke="#9aa0aa" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <rect x="5" y="46" width="7" height="14" rx="3.5" fill="#e8483f"/><path d="M200 46 Q212 46 213 52 Q213 56 200 55Z" fill="#fff6c0" stroke="#c9ced6" stroke-width="1.5"/>
    <path d="M110 48 H124" stroke="#b8bcc4" stroke-width="3" stroke-linecap="round"/>
    <path d="M30 72 Q30 42 54 42 Q78 42 78 72Z M142 72 Q142 42 166 42 Q190 42 190 72Z" fill="#2b2d33" opacity=".92"/>${wheel(54, 70, 20)}${wheel(166, 70, 20)}</svg>`;
  return `<svg viewBox="0 0 220 84" xmlns="http://www.w3.org/2000/svg" overflow="visible"><ellipse cx="110" cy="82" rx="102" ry="4.5" fill="rgba(0,0,0,.15)"/>
    <path d="M12 68 Q4 68 5 58 Q6 46 24 43 L58 36 Q78 10 114 10 Q150 10 168 34 L196 40 Q216 44 215 60 Q214 70 204 70 H16 Q12 70 12 68Z" fill="${color}" stroke="rgba(0,0,0,.15)" stroke-width="1.5" stroke-linejoin="round"/>
    ${glass('M70 34 Q86 17 114 17 Q144 17 158 34Z', '#cfe9f7')}<path d="M114 17 V34" stroke="${color}" stroke-width="3.5"/>
    <path d="M26 50 Q110 44 196 50" stroke="rgba(255,255,255,.3)" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M204 46 Q213 47 214 53 L200 52Z" fill="#fff6c0"/><rect x="5" y="49" width="8" height="9" rx="4" fill="#ff8a8a"/>
    <path d="M30 70 Q30 42 54 42 Q78 42 78 70Z M142 70 Q142 42 166 42 Q190 42 190 70Z" fill="#2b2d33" opacity=".92"/>${wheel(54, 67, 19)}${wheel(166, 67, 19)}</svg>`;
}

// ---------- Ko (sedd från sidan, vänd åt höger) ----------
export function cowSVG() {
  return `<svg viewBox="0 0 170 116" xmlns="http://www.w3.org/2000/svg"><ellipse cx="82" cy="112" rx="62" ry="4" fill="rgba(0,0,0,.14)"/>
    <path d="M34 62 Q18 60 16 80" stroke="#2b2b30" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="16" cy="82" r="6" fill="#2b2b30"/>
    <g fill="#fff" stroke="#e1e3e8" stroke-width="2"><rect x="38" y="72" width="16" height="36" rx="7"/><rect x="58" y="74" width="16" height="34" rx="7"/><rect x="100" y="74" width="16" height="34" rx="7"/><rect x="118" y="72" width="16" height="36" rx="7"/></g>
    <g fill="#3a3a40"><rect x="38" y="101" width="16" height="8" rx="4"/><rect x="58" y="101" width="16" height="8" rx="4"/><rect x="100" y="101" width="16" height="8" rx="4"/><rect x="118" y="101" width="16" height="8" rx="4"/></g>
    <rect x="22" y="34" width="120" height="52" rx="26" fill="#fff" stroke="#e1e3e8" stroke-width="2"/>
    <path d="M48 36 Q70 30 78 46 Q70 62 52 58 Q40 50 48 36Z M102 52 Q124 44 136 60 Q130 80 110 82 Q94 70 102 52Z" fill="#3a3a40"/>
    <ellipse cx="96" cy="86" rx="9" ry="6" fill="#ffb3c2"/>
    <path d="M128 52 L152 32" stroke="#fff" stroke-width="26" stroke-linecap="round"/><path d="M128 52 L152 32" stroke="#e1e3e8" stroke-width="2" opacity="0"/>
    <ellipse cx="150" cy="44" rx="19" ry="16" fill="#fff" stroke="#e1e3e8" stroke-width="2"/>
    <path d="M140 33 Q146 20 156 26" fill="none" stroke="#3a3a40" stroke-width="0"/><path d="M136 30 Q140 18 146 22 Q144 28 142 32Z" fill="#e8d3a8"/>
    <ellipse cx="136" cy="44" rx="7" ry="11" fill="#3a3a40" transform="rotate(20 136 44)"/>
    <ellipse cx="158" cy="53" rx="12" ry="9.5" fill="#ffb3c2"/><circle cx="154" cy="53" r="1.8" fill="#c76a82"/><circle cx="162" cy="53" r="1.8" fill="#c76a82"/>
    <circle cx="150" cy="38" r="2.8" fill="#1d1b1f"/><circle cx="151" cy="37" r="1" fill="#fff"/>
    <ellipse cx="146" cy="28" rx="5" ry="3" fill="#ffb3c2" transform="rotate(-30 146 28)"/></svg>`;
}

// ---------- Rum: olika inredning per hus ----------
// en gardin med veck och vågig nederkant, och båda gardinerna på en stång (x = hur långt utanför fönstret de börjar)
const curtain = (c, w, h) => `<path d="M0 0 H${w} Q${w * .7} ${h * .5} ${w * .9} ${h} q${-w * .15} 4 ${-w * .3} 0 q${-w * .15} 4 ${-w * .3} 0 q${-w * .15} 4 ${-w * .3} 0Z" fill="${c}"/>
  <path d="M${w * .3} 0 Q${w * .24} ${h * .5} ${w * .3} ${h} M${w * .64} 0 Q${w * .46} ${h * .5} ${w * .6} ${h}" stroke="#000" stroke-opacity=".12" stroke-width="${w * .07}" fill="none"/><path d="M${w * .14} 0 Q${w * .11} ${h * .5} ${w * .15} ${h} M${w * .47} 0 Q${w * .35} ${h * .5} ${w * .45} ${h}" stroke="#fff" stroke-opacity=".22" stroke-width="${w * .09}" fill="none"/>`;
const drapes = (c, w, h, x = 4, rod = '#b98a5e') => `<path d="M${-x - 7} -5 H${107 + x}" stroke="${rod}" stroke-width="4" stroke-linecap="round"/><g transform="translate(${-x} -6)">${curtain(c, w, h + 4)}</g><g transform="translate(${100 + x} -6) scale(-1 1)">${curtain(c, w, h + 4)}</g><g fill="${rod}"><circle cx="${-x - 8}" cy="-5" r="4.4"/><circle cx="${108 + x}" cy="-5" r="4.4"/></g>`;
// syns när det är släckt i rummet eller natt ute (toys.css): månen får sin skugga och stjärnorna tänds
const NIGHT_PANE = '<g class="w-night"><circle cx="74" cy="29" r="10.5" fill="#2b3876"/><g fill="#fff"><circle cx="24" cy="24" r="1.7"/><circle cx="40" cy="36" r="1.4"/><circle cx="20" cy="42" r="1.3"/><circle cx="38" cy="18" r="1.3"/><circle cx="60" cy="58" r="1.5"/><circle cx="82" cy="60" r="1.4"/><circle cx="30" cy="60" r="1.5"/></g></g>';
const GERANIUM = '<g><path d="M50 80 Q46 70 40 68 M50 80 V64 M50 80 Q54 70 60 68" stroke="#4f9a5f" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M50 78 Q38 80 37 73 Q46 70 50 78Z M50 78 Q62 80 63 73 Q54 70 50 78Z" fill="#5fae6c"/><g fill="#ff5d73"><circle cx="39" cy="66" r="5"/><circle cx="50" cy="61" r="5.6"/><circle cx="61" cy="66" r="5"/></g><g fill="#ffb3c0"><circle cx="38" cy="65" r="1.6"/><circle cx="49" cy="60" r="1.8"/><circle cx="60" cy="65" r="1.6"/></g><path d="M41 79 H59 L56.5 91.5 H43.5Z" fill="#d07a4c"/><path d="M40 77 H60 V81.5 H40Z" fill="#b9633a"/></g>';
export function roomHTML(theme) {
  const winSVG = (cls, curtains, pot) => `<svg class="${cls}" viewBox="0 0 100 100" overflow="visible"><rect x="4" y="4" width="92" height="92" rx="10" fill="#fff"/><rect class="w-sky" x="11" y="11" width="78" height="78" rx="6" fill="#bfe6ff"/><circle class="w-sun" cx="68" cy="34" r="12" fill="#ffe066"/>${NIGHT_PANE}<path class="w-hill" d="M11 89 Q35 62 55 80 T89 74 V89Z" fill="#7ccf8a"/><path d="M50 11V89M11 50H89" stroke="#fff" stroke-width="5"/><rect x="-3" y="96" width="106" height="4.5" rx="2" fill="#000" opacity=".1"/><rect x="-3" y="91" width="106" height="7" rx="3" fill="#fff"/><path d="M0 96.6 H100" stroke="#000" stroke-opacity=".07" stroke-width="2"/>${pot || ''}${curtains || ''}</svg>`;
  if (theme === 'mormor') {
    const books = [['#c0392b', 9], ['#2f6f8f', 7], ['#e8b84a', 8], ['#4a7c59', 7], ['#8e5a9b', 9], ['#d96c4a', 7]];
    const shelfRow = y => { let x = 12; return books.map(([c, w], i) => { const h = 22 + (i * 5) % 9, r = `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="1.5" fill="${c}"/>`; x += w + 1; return r; }).join(''); };
    return `<svg class="bookshelf" viewBox="0 0 100 130"><rect x="4" y="4" width="92" height="122" rx="6" fill="#a9754a"/><rect x="10" y="10" width="80" height="110" rx="3" fill="#c99467"/>
        <rect x="10" y="40" width="80" height="4" fill="#a9754a"/><rect x="10" y="78" width="80" height="4" fill="#a9754a"/>${shelfRow(40)}${shelfRow(78)}${shelfRow(118)}
        <circle cx="78" cy="62" r="6" fill="#f2c94c"/><rect x="14" y="100" width="10" height="18" rx="3" fill="#e8dcc8"/><circle cx="19" cy="97" r="6" fill="#6fae7a"/></svg>
      ${winSVG('window w-mormor', drapes('#c9473d', 36, 94, 6), GERANIUM)}
      <svg class="plant" viewBox="0 0 60 90"><path d="M30 60 Q8 40 14 12 Q28 30 30 60Z M30 60 Q52 38 46 8 Q32 28 30 60Z M30 60 Q30 30 30 4 Q40 30 30 60Z" fill="#5fae6c"/><path d="M12 62 H48 L43 88 H17Z" fill="#c9784f"/></svg>`;
  }
  if (theme === 'farmor') {
    return `${winSVG('window w-farmor', drapes('#6fa4d6', 30, 96), GERANIUM)}
      <svg class="frame f1" viewBox="0 0 100 80"><rect x="3" y="3" width="94" height="74" rx="6" fill="#fff"/><rect x="10" y="10" width="80" height="60" rx="3" fill="#cfe9ff"/><path d="M10 70 L30 40 L48 60 L66 36 L90 70Z" fill="#8fb4d9"/><circle cx="72" cy="24" r="7" fill="#fff"/></svg>
      <svg class="frame f2" viewBox="0 0 70 90"><rect x="3" y="3" width="64" height="84" rx="6" fill="#fff"/><rect x="10" y="10" width="50" height="70" rx="3" fill="#ffe3e0"/><circle cx="35" cy="38" r="12" fill="#f3cdb3"/><path d="M14 80 Q35 50 56 80Z" fill="#6d7558"/></svg>
      <svg class="vase" viewBox="0 0 60 90"><path d="M20 50 Q10 70 20 86 H40 Q50 70 40 50Z" fill="#7fb8e0"/><path d="M30 50 V20 M30 50 Q18 30 12 22 M30 50 Q42 30 50 24" stroke="#4f9a5f" stroke-width="3" fill="none"/><circle cx="30" cy="16" r="8" fill="#ff7aa2"/><circle cx="12" cy="20" r="7" fill="#ffd23f"/><circle cx="50" cy="22" r="7" fill="#fff"/></svg>`;
  }
  if (theme === 'ghost') {
    // spökhuset: välvt fönster med natthimmel, och spindelnät i hörnet
    return `<svg class="window w-ghost" viewBox="0 0 100 100" overflow="visible"><path d="M4 96 V50 Q4 4 50 4 Q96 4 96 50 V96Z" fill="#5d4a94"/><path d="M11 89 V50 Q11 11 50 11 Q89 11 89 50 V89Z" fill="#1f2657"/>
        <circle cx="66" cy="36" r="13" fill="#fff2b0"/><circle cx="72" cy="31" r="11" fill="#1f2657"/><g fill="#fff"><circle cx="26" cy="36" r="1.6"/><circle cx="38" cy="22" r="1.4"/><circle cx="32" cy="58" r="1.3"/><circle cx="80" cy="60" r="1.6"/><circle cx="60" cy="62" r="1.2"/></g>
        <path d="M11 89 V80 Q28 66 46 78 Q66 68 89 80 V89Z" fill="#3a4488"/><path class="g-bat" d="M20 60 Q24 54 30 58 Q32 54 34 58 Q40 54 44 60 Q39 59 37 63 Q34 61 32 65 Q30 61 27 63 Q25 59 20 60Z" fill="#0d1130"/>
        <path d="M50 11 V89 M11 52 H89" stroke="#5d4a94" stroke-width="5"/>${drapes('#7a4fb0', 26, 96, 4, '#3d2f66')}</svg>
      <svg class="cobweb" viewBox="0 0 100 100"><g fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"><path d="M100 0 L2 6 M100 0 L20 42 M100 0 L52 74 M100 0 L92 98"/><path d="M70 2 Q74 12 77 13 Q80 22 86 24 Q90 30 97 30 M46 3 Q52 20 58 22 Q64 38 73 41 Q82 52 95 52 M22 5 Q30 28 38 32 Q46 54 61 59 Q74 74 94 76"/></g></svg>
      <svg class="plant p-r" viewBox="0 0 60 90"><path d="M30 60 Q24 42 14 44 M30 60 Q30 34 34 22 M30 60 Q40 48 48 50" stroke="#5a7a5c" stroke-width="3.4" fill="none" stroke-linecap="round"/><g fill="#b06fd8"><circle cx="13" cy="42" r="7"/><circle cx="35" cy="18" r="8.5"/><circle cx="50" cy="49" r="6.5"/></g><g fill="#ffe066"><circle cx="13" cy="42" r="2.6"/><circle cx="35" cy="18" r="3.2"/><circle cx="50" cy="49" r="2.4"/></g><path d="M12 62 H48 L43 88 H17Z" fill="#4d3f78"/><path d="M12 62 H48 L47 68 H13Z" fill="#5d4a94"/></svg>`;
  }
  if (theme !== 'nova') {
    const pic = { tyringe: ['#fff1c9', '#e8b84a'], gbg: ['#e3f0ff', '#b4483a'], tyringe2: ['#e8ffe6', '#6bcb77'] }[theme] || ['#ffe0f0', '#8fd7a0'];
    return `${winSVG('window', drapes(pic[1], 26, 96))}
      <svg class="frame" viewBox="0 0 100 80"><rect x="3" y="3" width="94" height="74" rx="6" fill="#fff"/><rect x="10" y="10" width="80" height="60" rx="3" fill="${pic[0]}"/><path d="M10 70 L38 38 L58 58 L72 44 L90 70Z" fill="${pic[1]}" opacity=".7"/><circle cx="70" cy="26" r="7" fill="#ffd93d"/></svg>
      <svg class="plant p-r" viewBox="0 0 60 90"><path d="M30 60 Q8 40 14 12 Q28 30 30 60Z M30 60 Q52 38 46 8 Q32 28 30 60Z M30 60 Q30 30 30 4 Q40 30 30 60Z" fill="#5fae6c"/><path d="M12 62 H48 L43 88 H17Z" fill="#c9784f"/></svg>`;
  }
  // nova: vimplar (hela linan syns, inga klippta flaggor), fönster, tavla
  return `<svg class="bunting" viewBox="0 0 400 64" preserveAspectRatio="none" overflow="visible"><path d="M0 4 Q200 60 400 4" stroke="#fff" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>${Array.from({ length: 13 }, (_, i) => { const x = 14 + i * 31, t = x / 400, y = (1 - t) * (1 - t) * 4 + 2 * (1 - t) * t * 60 + t * t * 4; return `<path class="vp" data-i="${i}" d="M${x - 10} ${y - 1} L${x + 10} ${y - 1} L${x} ${y + 22}Z" fill="${['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#c77dff'][i % 5]}"/>`; }).join('')}</svg>
    ${winSVG('window', drapes('#cdb9ee', 22, 96))}
    <svg class="frame" viewBox="0 0 100 80"><rect x="3" y="3" width="94" height="74" rx="6" fill="#fff"/><rect x="10" y="10" width="80" height="60" rx="3" fill="#ffe0f0"/><path d="M10 70 L38 38 L58 58 L72 44 L90 70Z" fill="#8fd7a0"/><circle cx="70" cy="26" r="7" fill="#ffd93d"/></svg>`;
}
