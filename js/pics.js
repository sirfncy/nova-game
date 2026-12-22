// Egna ritade djur och saker till spelen, så att allt hör ihop och ser likadant ut på alla plattor (i stället för emojier).
//   face(k)  djur framifrån, i samma stil som i "mata djuren"
//   pic(k)   hela djur från sidan och saker, i en ruta 100 x 100
// Lägg till en ny bild i FARM/WILD (framifrån) eller PICS.

// ============================================================
//  Djur framifrån (viewBox 0 0 120 120)
// ============================================================
export const eyes = (y, dx = 11, white = false, r = 4.6) => [60 - dx, 60 + dx].map(x =>
  (white ? `<circle cx="${x}" cy="${y}" r="7" fill="#fff"/>` : '') +
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#1d1b1f"/><circle cx="${x + r / 3}" cy="${y - r / 3}" r="${r * .35}" fill="#fff"/>`).join('');
export const happy = (y, dx = 11, c = '#1d1b1f') => [60 - dx, 60 + dx].map(x => `<path d="M${x - 5} ${y + 1} Q${x} ${y - 5} ${x + 5} ${y + 1}" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('');
export const cheeks = (y, dx = 20) => `<ellipse cx="${60 - dx}" cy="${y}" rx="5.5" ry="3.5" fill="#ff8fa8" opacity=".55"/><ellipse cx="${60 + dx}" cy="${y}" rx="5.5" ry="3.5" fill="#ff8fa8" opacity=".55"/>`;
const feet = (c, s = '') => `<ellipse cx="45" cy="112" rx="10" ry="6" fill="${c}" ${s}/><ellipse cx="75" cy="112" rx="10" ry="6" fill="${c}" ${s}/>`;

export const ANIMALS = {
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


// Djuren i skogen och vid vattnet (är inte med i "mata djuren")
const WILD = {
  bear: {
    eyeY: 50, mouth: [60, 70], cheekY: 63,
    body: `<ellipse cx="60" cy="95" rx="31" ry="21" fill="#9b6a42"/><ellipse cx="60" cy="99" rx="17" ry="14" fill="#d9b48c"/>${feet('#7f5433')}`,
    back: `<circle cx="36" cy="31" r="11.5" fill="#9b6a42"/><circle cx="84" cy="31" r="11.5" fill="#9b6a42"/><circle cx="36" cy="31" r="6" fill="#d9b48c"/><circle cx="84" cy="31" r="6" fill="#d9b48c"/>`,
    head: `<circle cx="60" cy="54" r="30" fill="#9b6a42"/>`,
    front: `<ellipse cx="60" cy="66" rx="14.5" ry="11" fill="#e8cba8"/><ellipse cx="60" cy="60.5" rx="6" ry="4.4" fill="#3a2a22"/>`
  },
  frog: {
    eyeY: 31, dx: 17, mouth: null, cheekY: 57, cheekX: 26,
    body: `<ellipse cx="60" cy="95" rx="32" ry="20" fill="#6cc04a"/><ellipse cx="60" cy="98" rx="19" ry="14" fill="#dcf3b8"/><path d="M30 114 Q18 112 22 104 Q28 98 40 106 Q46 112 40 115Z M90 114 Q102 112 98 104 Q92 98 80 106 Q74 112 80 115Z" fill="#57a838"/>`,
    back: `<circle cx="43" cy="32" r="14" fill="#6cc04a"/><circle cx="77" cy="32" r="14" fill="#6cc04a"/>`,
    head: `<ellipse cx="60" cy="55" rx="34" ry="25" fill="#6cc04a"/><circle cx="43" cy="31" r="9.5" fill="#fff"/><circle cx="77" cy="31" r="9.5" fill="#fff"/>`,
    front: `<path d="M38 58 Q60 78 82 58" stroke="#3c7d26" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="55" cy="51" r="1.7" fill="#3c7d26"/><circle cx="65" cy="51" r="1.7" fill="#3c7d26"/>`
  },
  duck: {
    eyeY: 47, dx: 12, mouth: null, cheekY: 57, cheekX: 21,
    body: `<ellipse cx="60" cy="94" rx="31" ry="21" fill="#ffd84a"/><path d="M31 82 Q18 98 32 108 Q42 98 42 86Z M89 82 Q102 98 88 108 Q78 98 78 86Z" fill="#f3bb28"/><path d="M36 115 L46 108 L54 115Z M66 115 L74 108 L84 115Z" fill="#ff9f1c" stroke="#ff9f1c" stroke-width="3" stroke-linejoin="round"/>`,
    back: `<path d="M58 28 Q48 14 42 20 Q48 22 53 30Z M61 27 Q62 10 71 13 Q66 19 66 28Z" fill="#ffd84a"/>`,
    head: `<circle cx="60" cy="51" r="27.5" fill="#ffd84a"/>`,
    front: `<path d="M41 62 Q60 49 79 62 Q75 74 60 74 Q45 74 41 62Z" fill="#ff9f1c"/><path d="M44 63.5 Q60 70 76 63.5" stroke="#d87a00" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="55" cy="59" r="1.5" fill="#b86400"/><circle cx="65" cy="59" r="1.5" fill="#b86400"/>`
  },
  fox: {
    eyeY: 50, dx: 12, mouth: [60, 77], cheekY: 63, cheekX: 24,
    tail: `<path d="M80 104 Q116 108 112 74 Q108 58 98 64 Q100 88 78 92Z" fill="#f08a3c"/><path d="M112 74 Q108 58 98 64 Q99 74 102 81 Q110 82 112 74Z" fill="#fff4e6"/>`,
    body: `<ellipse cx="60" cy="96" rx="27" ry="20" fill="#f08a3c"/><path d="M48 80 Q60 76 72 80 Q74 104 60 112 Q46 104 48 80Z" fill="#fff4e6"/>${feet('#5a3620')}`,
    back: `<path d="M33 44 L30 11 L56 28Z M87 44 L90 11 L64 28Z" fill="#f08a3c" stroke="#f08a3c" stroke-width="3" stroke-linejoin="round"/><path d="M37 35 L35.5 20 L48 29Z M83 35 L84.5 20 L72 29Z" fill="#5a3620"/>`,
    head: `<path d="M60 86 Q29 72 30 49 Q33 25 60 25 Q87 25 90 49 Q91 72 60 86Z" fill="#f08a3c"/>`,
    front: `<path d="M60 86 Q31 74 31 55 Q47 53 60 68 Q73 53 89 55 Q89 74 60 86Z" fill="#fff4e6"/><ellipse cx="60" cy="70" rx="5.4" ry="4.2" fill="#3a2a22"/>`
  },
  owl: {
    eyeY: 47, dx: 14, eyeR: 7, mouth: null, cheekY: 66, cheekX: 22,
    body: `<path d="M52 112 V117 M58 112 V117 M64 112 V117 M70 112 V117" stroke="#f0a02e" stroke-width="4" stroke-linecap="round"/><ellipse cx="60" cy="88" rx="33" ry="27" fill="#9b7653"/><ellipse cx="60" cy="94" rx="20" ry="20" fill="#ecd7b8"/><path d="M50 86 q4 5 8 0 M62 86 q4 5 8 0 M56 97 q4 5 8 0 M46 97 q3 4 6 0 M68 97 q3 4 6 0" stroke="#b89468" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M29 74 Q18 98 34 110 Q42 94 38 74Z M91 74 Q102 98 86 110 Q78 94 82 74Z" fill="#7d5c3f"/>`,
    back: `<path d="M31 38 L27 12 L52 26Z M89 38 L93 12 L68 26Z" fill="#7d5c3f" stroke="#7d5c3f" stroke-width="3" stroke-linejoin="round"/>`,
    head: `<path d="M60 20 Q94 20 92 50 Q90 77 60 77 Q30 77 28 50 Q26 20 60 20Z" fill="#9b7653"/><circle cx="46" cy="47" r="16.5" fill="#fff3dc"/><circle cx="74" cy="47" r="16.5" fill="#fff3dc"/>`,
    front: `<path d="M54 55 H66 L60 68Z" fill="#ffb02e" stroke="#ffb02e" stroke-width="2" stroke-linejoin="round"/>`
  },
  deer: {
    eyeY: 50, dx: 13, mouth: [60, 77], cheekY: 63, cheekX: 20,
    body: `<ellipse cx="60" cy="96" rx="27" ry="20" fill="#c98a52"/><path d="M49 82 Q60 76 71 82 Q73 102 60 110 Q47 102 49 82Z" fill="#f6e2c8"/><g fill="#f6e2c8"><circle cx="38" cy="92" r="2.6"/><circle cx="41" cy="101" r="2.2"/><circle cx="82" cy="92" r="2.6"/><circle cx="79" cy="101" r="2.2"/></g>${feet('#5a3620')}`,
    back: `<path d="M47 28 Q35 22 36 5 M39 17 Q31 17 27 9 M73 28 Q85 22 84 5 M81 17 Q89 17 93 9" stroke="#8a5f3c" stroke-width="4.6" fill="none" stroke-linecap="round"/><g fill="#c98a52"><ellipse cx="29" cy="42" rx="14" ry="7.5" transform="rotate(22 29 42)"/><ellipse cx="91" cy="42" rx="14" ry="7.5" transform="rotate(-22 91 42)"/></g><g fill="#f5b8c0"><ellipse cx="29" cy="42" rx="8" ry="3.8" transform="rotate(22 29 42)"/><ellipse cx="91" cy="42" rx="8" ry="3.8" transform="rotate(-22 91 42)"/></g>`,
    head: `<path d="M60 86 Q39 82 36 54 Q35 26 60 26 Q85 26 84 54 Q81 82 60 86Z" fill="#c98a52"/><g fill="#f6e2c8"><circle cx="52" cy="35" r="2.6"/><circle cx="60" cy="32" r="2.6"/><circle cx="68" cy="35" r="2.6"/></g>`,
    front: `<ellipse cx="60" cy="73" rx="15" ry="12" fill="#f6e2c8"/><ellipse cx="60" cy="66.5" rx="6.2" ry="4.5" fill="#3a2a22"/>`
  },
  hedgehog: {
    eyeY: 64, mouth: [60, 81], cheekY: 75, cheekX: 19,
    body: `<path d="M60 8 L68 19 L79 12 L83 25 L96 22 L95 36 L108 38 L103 51 L115 58 L106 68 L114 80 L102 86 L105 99 L92 101 L88 112 H32 L28 101 L15 99 L18 86 L6 80 L14 68 L5 58 L17 51 L12 38 L25 36 L24 22 L37 25 L41 12 L52 19Z" fill="#7d5a40" stroke="#7d5a40" stroke-width="4" stroke-linejoin="round"/><path d="M60 24 L66 33 L75 29 L77 40 L88 39 L86 50 L97 54 L90 62 H30 L23 54 L34 50 L32 39 L43 40 L45 29 L54 33Z" fill="#9a7352"/>${feet('#d9ab7c')}`,
    head: `<circle cx="37" cy="52" r="8" fill="#e3b98c"/><circle cx="83" cy="52" r="8" fill="#e3b98c"/><ellipse cx="60" cy="76" rx="31" ry="30" fill="#f6dcb8"/>`,
    front: `<ellipse cx="60" cy="72" rx="6.4" ry="5" fill="#3a2a22"/><circle cx="58" cy="70.4" r="1.5" fill="#fff" opacity=".6"/>`
  },
  squirrel: {
    eyeY: 51, mouth: [60, 69], cheekY: 62, cheekX: 20,
    tail: `<path d="M78 110 Q120 108 114 62 Q110 30 88 34 Q100 52 92 72 Q86 86 74 92Z" fill="#b85c2b"/><path d="M86 100 Q108 94 105 64 Q102 48 96 43" stroke="#de8f5c" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    body: `<ellipse cx="58" cy="95" rx="25" ry="20" fill="#cf7038"/><ellipse cx="58" cy="98" rx="14" ry="14" fill="#ffe6cc"/>${feet('#b85c2b')}`,
    back: `<path d="M37 42 L32 10 L54 28Z M83 42 L88 10 L66 28Z" fill="#cf7038" stroke="#cf7038" stroke-width="3" stroke-linejoin="round"/><path d="M39 34 L37 20 L48 29Z M81 34 L83 20 L72 29Z" fill="#8f4520"/>`,
    head: `<circle cx="60" cy="54" r="27" fill="#cf7038"/>`,
    front: `<ellipse cx="60" cy="66" rx="14" ry="10.5" fill="#ffe6cc"/><ellipse cx="60" cy="61" rx="4.2" ry="3.2" fill="#3a2a22"/><rect x="57" y="69" width="6" height="5" rx="1.4" fill="#fff"/><g transform="translate(58 94)"><ellipse cx="0" cy="0" rx="8" ry="8.5" fill="#b98148"/><path d="M-9 -2 Q0 -14 9 -2Z" fill="#7d5430"/><path d="M0 -10 V-13" stroke="#7d5430" stroke-width="2.4" stroke-linecap="round"/></g><path d="M44 92 Q48 98 52 95 M72 92 Q68 98 64 95" stroke="#cf7038" stroke-width="7" stroke-linecap="round" fill="none"/>`
  }
};
export function face(k) {
  const A = ANIMALS[k] || WILD[k], m = A.mouth;
  const mouth = !m || A.smile === false ? '' : `<path d="M${m[0] - 6} ${m[1]} Q${m[0]} ${m[1] + 5} ${m[0] + 6} ${m[1]}" stroke="${A.mouthC || '#5a3a2a'}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><ellipse cx="60" cy="117" rx="38" ry="3.5" fill="rgba(0,0,0,.13)"/>${A.tail || ''}${A.body}${A.back || ''}${A.head}${A.front || ''}${cheeks(A.cheekY, A.cheekX || 20)}<g class="eyes">${eyes(A.eyeY, A.dx || 11, A.white, A.eyeR)}</g>${mouth}</svg>`;
}

// ============================================================
//  Hela djur från sidan (vända åt höger) och saker, viewBox 0 0 100 100
// ============================================================
const eye = (x, y, r = 3.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2a221e"/><circle cx="${x + r * .35}" cy="${y - r * .35}" r="${r * .4}" fill="#fff"/>`;
const blush = (x, y, r = 4) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .65}" fill="#ff8fa8" opacity=".5"/>`;
const smile = (x, y, w = 5, c = '#2a221e') => `<path d="M${x - w} ${y} Q${x} ${y + w * .9} ${x + w} ${y}" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
const shine = (x, y, rx, ry, a = -25, o = .45) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" transform="rotate(${a} ${x} ${y})"/>`;
const line = (d, c, w = 3) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const dots = (a, c) => `<g fill="${c}">${a.map(([x, y, r = 3]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
const ball = () => {
  const P = [43, 40], pt = i => [50 + 41 * Math.cos(i * Math.PI / 3), 53 + 41 * Math.sin(i * Math.PI / 3)].map(v => v.toFixed(1)).join(' ');
  return `<circle cx="50" cy="53" r="41" fill="#fff"/>${['#ff5d5d', '#ffd23f', '#4d96ff'].map((c, i) => `<path d="M${P.join(' ')} L${pt(i * 2)} A41 41 0 0 1 ${pt(i * 2 + 1)}Z" fill="${c}"/>`).join('')}<circle cx="43" cy="40" r="6.5" fill="#fff"/><path d="M50 94 A41 41 0 0 0 91 53 Q84 82 50 94Z" fill="#000" opacity=".1"/>${shine(30, 30, 9, 5, -38, .7)}`;
};

const PICS = {
  // ---- djur ----
  elephant: `${line('M12 45 Q4 52 7 62', '#8397b5', 3.5)}<g fill="#8fa3bf"><rect x="22" y="62" width="14" height="31" rx="6"/><rect x="53" y="62" width="14" height="31" rx="6"/></g>
    <g fill="#a6b8d2"><ellipse cx="40" cy="53" rx="31" ry="25"/><rect x="11" y="60" width="15" height="34" rx="6.5"/><rect x="42" y="60" width="15" height="34" rx="6.5"/><circle cx="71" cy="38" r="21"/><path d="M82 38 Q98 50 94 70 Q92 81 83 80 Q77 79 79 74 Q81 71 84 72 Q88 62 78 55 Q71 48 72 42Z"/></g>
    <g fill="#e9eff8"><circle cx="15" cy="91" r="2"/><circle cx="19" cy="92" r="2"/><circle cx="46" cy="91" r="2"/><circle cx="50" cy="92" r="2"/></g>
    <path d="M58 21 Q40 20 41 39 Q42 57 57 59 Q69 52 67 38 Q67 25 58 21Z" fill="#8fa3bf"/><path d="M57 28 Q46 28 47 40 Q49 51 57 53 Q63 47 62 38 Q62 30 57 28Z" fill="#f3b9c9" opacity=".85"/>${line('M79 57 Q86 58 90 53', '#fff', 4)}${eye(80, 33)}${blush(75, 45)}`,
  giraffe: `${line('M19 52 Q9 58 11 68', '#e3ab3c', 3)}<circle cx="11" cy="71" r="3.6" fill="#8a5426"/><g fill="#eeb540"><rect x="29" y="60" width="7.5" height="34" rx="3.5"/><rect x="44" y="60" width="7.5" height="34" rx="3.5"/></g>
    ${line('M66 14 L64 6 M73 13 L73 5', '#b9772a', 3)}<circle cx="64" cy="5.5" r="2.8" fill="#8a5426"/><circle cx="73" cy="4.5" r="2.8" fill="#8a5426"/>
    <g fill="#ffd05c"><ellipse cx="38" cy="57" rx="21" ry="13.5"/><path d="M43 54 L61 18 L74 24 L59 64Z"/><rect x="20" y="58" width="8.5" height="37" rx="4"/><rect x="51" y="58" width="8.5" height="37" rx="4"/><ellipse cx="76" cy="21" rx="14.5" ry="9" transform="rotate(12 76 21)"/></g>
    <g fill="#8a5426"><rect x="20" y="90" width="8.5" height="5" rx="2.5"/><rect x="51" y="90" width="8.5" height="5" rx="2.5"/></g>${line('M60 19 L43 50', '#b9772a', 3)}<path d="M63 19 Q53 14 51 20 Q56 25 64 23Z" fill="#eeb540"/>
    <g fill="#cb8a3a"><ellipse cx="28" cy="53" rx="5" ry="4"/><ellipse cx="40" cy="50" rx="4.5" ry="3.6"/><ellipse cx="34" cy="62" rx="4.6" ry="3.6"/><ellipse cx="47" cy="60" rx="4.5" ry="3.8"/><ellipse cx="54" cy="47" rx="3.6" ry="4"/><ellipse cx="60" cy="36" rx="3.2" ry="3.8"/><ellipse cx="65" cy="27" rx="2.6" ry="2.8"/></g>${eye(74, 18, 2.9)}<circle cx="87" cy="22" r="1.3" fill="#8a5426"/>${line('M80 28 Q85 28 88 26', '#8a5426', 1.8)}`,
  turtle: `<path d="M12 72 L1 77 L13 80Z" fill="#8fc95f"/><g fill="#7db64f"><rect x="18" y="70" width="16" height="22" rx="7"/><rect x="55" y="70" width="16" height="22" rx="7"/></g><path d="M68 78 Q74 52 86 47 Q99 48 99 60 Q98 71 88 73 Q82 76 80 82Z" fill="#8fc95f"/>
    <path d="M8 74 Q10 30 45 30 Q80 30 82 74Z" fill="#4f9d57"/>${line('M27 40 L35 53 H55 L63 40 M35 53 L25 71 M55 53 L65 71', '#3b7f45', 3.4)}<rect x="4" y="69" width="82" height="10" rx="5" fill="#e0bb66"/>${shine(30, 42, 7, 3.5, -30, .3)}${eye(89, 57, 3.3)}${smile(92, 65, 4)}`,
  rabbit: `<circle cx="12" cy="66" r="8.5" fill="#fff"/><ellipse cx="58" cy="20" rx="6.5" ry="18" fill="#c79769" transform="rotate(-20 58 20)"/><ellipse cx="42" cy="68" rx="29" ry="22" fill="#dcb18a"/><ellipse cx="29" cy="75" rx="17" ry="16" fill="#cfa074"/><ellipse cx="34" cy="90" rx="17" ry="5.5" fill="#dcb18a"/><ellipse cx="63" cy="90" rx="10" ry="5" fill="#dcb18a"/>
    <circle cx="70" cy="49" r="18.5" fill="#dcb18a"/><g transform="rotate(5 71 20)"><ellipse cx="71" cy="19" rx="7.4" ry="18.5" fill="#dcb18a"/><ellipse cx="71" cy="21" rx="3.6" ry="13" fill="#f7bcc6"/></g><ellipse cx="82" cy="55" rx="7.5" ry="6.5" fill="#f6e0ca"/><circle cx="87" cy="51" r="2.8" fill="#e8708a"/>${eye(75, 45)}${blush(70, 56)}${smile(83, 57, 3)}`,
  duck: `<path d="M6 54 Q13 65 24 60 Q36 53 50 55 Q60 56 62 48 L80 50 Q91 62 82 77 Q74 92 47 92 Q19 92 11 75 Q6 66 6 54Z" fill="#ffd84a"/><path d="M30 67 Q49 58 63 69 Q58 84 43 83 Q32 80 30 67Z" fill="#f3bb28"/><path d="M62 19 Q56 8 50 12 Q54 15 57 22Z M67 17 Q68 5 76 8 Q71 12 72 19Z" fill="#ffd84a"/><circle cx="68" cy="36" r="20" fill="#ffd84a"/><path d="M85 33 Q100 32 100 40 Q93 48 83 45Z" fill="#ff9f1c"/>${line('M86 40 Q93 41 97 39', '#d87a00', 1.8)}${eye(75, 31, 3.8)}${blush(66, 44)}`,
  snail: `<path d="M3 91 Q8 78 24 79 L64 79 Q75 75 75 60 Q75 43 86 43 Q98 43 97 58 Q95 87 72 91Z" fill="#f2c791"/>${line('M81 46 L76 30 M90 46 L95 29', '#e0ab72', 3.6)}<circle cx="76" cy="28" r="5" fill="#fff"/><circle cx="95" cy="27" r="5" fill="#fff"/><circle cx="77" cy="28" r="2.5" fill="#2a221e"/><circle cx="96" cy="27" r="2.5" fill="#2a221e"/>
    <circle cx="42" cy="52" r="30" fill="#ee8f70"/>${line('M45 54 Q45 47 38 48 Q30 50 32 59 Q37 69 49 64 Q61 57 56 42 Q48 28 32 33 Q16 42 20 62', '#c9603f', 5)}${shine(28, 31, 7, 3.5, -40, .4)}${blush(84, 62)}${smile(89, 59, 4)}`,
  squirrel: `<path d="M36 92 Q3 90 5 52 Q7 18 34 18 Q52 20 46 38 Q32 35 31 50 Q31 66 48 78Z" fill="#b85c2b"/>${line('M28 82 Q14 73 16 50 Q18 31 32 28', '#de8f5c', 5)}<ellipse cx="57" cy="70" rx="19" ry="22" fill="#cf7038"/><ellipse cx="63" cy="73" rx="10.5" ry="15" fill="#ffe6cc"/><ellipse cx="49" cy="81" rx="12" ry="11" fill="#b85c2b"/><ellipse cx="58" cy="92" rx="15" ry="4.6" fill="#b85c2b"/>
    <path d="M58 32 L56 12 L71 26Z" fill="#cf7038" stroke="#cf7038" stroke-width="3" stroke-linejoin="round"/><circle cx="67" cy="41" r="17" fill="#cf7038"/><ellipse cx="78" cy="47" rx="8.5" ry="7" fill="#ffe6cc"/><circle cx="85.5" cy="43.5" r="2.9" fill="#3a2a22"/><ellipse cx="80" cy="68" rx="7" ry="8" fill="#b98148"/><path d="M71 66 Q80 55 89 66Z" fill="#7d5430"/>${line('M62 63 L75 71', '#cf7038', 6.5)}${eye(71, 38)}${blush(70, 48)}`,
  hedgehog: `<path d="M8 82 L2 72 L11 67 L4 56 L15 54 L11 42 L23 43 L22 31 L34 35 L37 23 L47 31 L54 21 L61 31 L72 26 L73 38 L82 42 L74 56 L62 84Z" fill="#7d5a40" stroke="#7d5a40" stroke-width="4" stroke-linejoin="round"/><path d="M20 78 L15 69 L24 65 L20 55 L31 54 L30 44 L41 47 L46 38 L54 45 L62 40 L64 50 L56 80Z" fill="#9a7352"/>
    <path d="M55 58 Q78 50 97 71 Q99 82 87 84 H48Z" fill="#f6dcb8"/><circle cx="62" cy="58" r="6" fill="#e3b98c"/><ellipse cx="28" cy="87" rx="10" ry="5" fill="#d9ab7c"/><ellipse cx="66" cy="87" rx="10" ry="5" fill="#d9ab7c"/><circle cx="96" cy="71" r="4.6" fill="#3a2a22"/>${eye(77, 65, 3.5)}${blush(72, 74)}${smile(86, 77, 4)}`,
  rooster: `<path d="M30 64 Q2 60 5 24 Q19 26 25 43 Q22 20 37 11 Q47 27 45 52Z" fill="#2f9a83"/>${line('M27 58 Q15 48 13 34 M37 48 Q33 34 37 22', '#6fd0b6', 3)}${line('M46 80 V94 M60 80 V94 M40 95 H52 M54 95 H66', '#f0a02e', 3.6)}<path d="M23 56 Q40 62 51 44 L55 27 H77 Q82 46 79 60 Q74 83 51 83 Q27 83 23 56Z" fill="#fff3df"/><path d="M35 59 Q50 52 63 63 Q57 76 46 75 Q37 71 35 59Z" fill="#eba850"/>
    <path d="M56 19 Q54 8 61 11 Q63 2 70 8 Q78 4 78 15 Q77 21 70 20Z" fill="#ef4a4a"/><circle cx="67" cy="28" r="13" fill="#fff3df"/><path d="M79 25 L93 30 L79 35Z" fill="#ffb02e" stroke="#ffb02e" stroke-width="1.5" stroke-linejoin="round"/><path d="M74 37 Q73 48 79 47 Q84 43 80 36Z" fill="#ef4a4a"/>${eye(71, 26, 3)}${blush(64, 34, 3.4)}`,
  butterfly: `<path d="M47 50 Q22 6 7 22 Q-3 48 45 58Z M53 50 Q78 6 93 22 Q103 48 55 58Z" fill="#ff8fc0"/><path d="M46 56 Q14 56 16 78 Q26 96 48 66Z M54 56 Q86 56 84 78 Q74 96 52 66Z" fill="#ffc24d"/>${dots([[21, 31, 6], [79, 31, 6]], '#fff')}${dots([[27, 74, 4.5], [73, 74, 4.5]], '#fff')}${line('M48 34 Q43 20 35 16 M52 34 Q57 20 65 16', '#6a4a7a', 2.6)}<circle cx="34.5" cy="15.5" r="3" fill="#6a4a7a"/><circle cx="65.5" cy="15.5" r="3" fill="#6a4a7a"/><rect x="45" y="36" width="10" height="42" rx="5" fill="#6a4a7a"/><circle cx="50" cy="36" r="7.5" fill="#6a4a7a"/><circle cx="47.3" cy="35" r="1.5" fill="#fff"/><circle cx="52.7" cy="35" r="1.5" fill="#fff"/>`,
  fish: `<path d="M22 52 L3 34 Q8 52 3 71Z" fill="#ff7a45" stroke="#ff7a45" stroke-width="4" stroke-linejoin="round"/><path d="M42 30 Q56 14 70 29Z M46 76 Q56 88 66 76Z" fill="#ff7a45"/><ellipse cx="57" cy="52" rx="39" ry="27" fill="#ff9f5f"/><path d="M24 62 Q55 86 90 64 Q76 80 56 79 Q34 78 24 62Z" fill="#fff" opacity=".35"/>${line('M44 34 Q36 52 44 71 M56 31 Q49 52 56 74', '#ffd0ae', 4.5)}<circle cx="78" cy="45" r="7" fill="#fff"/>${eye(79.5, 45, 4)}${smile(87, 58, 4)}${blush(73, 59)}`,
  // ---- saker ----
  teddy: `<g fill="#b9814e"><circle cx="28" cy="16" r="10.5"/><circle cx="72" cy="16" r="10.5"/><ellipse cx="23" cy="64" rx="9" ry="13.5" transform="rotate(32 23 64)"/><ellipse cx="77" cy="64" rx="9" ry="13.5" transform="rotate(-32 77 64)"/></g>${dots([[28, 16, 5.5], [72, 16, 5.5]], '#e9c79c')}<ellipse cx="50" cy="71" rx="24" ry="23" fill="#c98f5a"/><ellipse cx="50" cy="73" rx="14" ry="14.5" fill="#e9c79c"/><ellipse cx="32" cy="88" rx="12" ry="9" fill="#b9814e"/><ellipse cx="68" cy="88" rx="12" ry="9" fill="#b9814e"/>${dots([[32, 88, 5], [68, 88, 5]], '#e9c79c')}
    <circle cx="50" cy="33" r="25" fill="#c98f5a"/><ellipse cx="50" cy="42" rx="11.5" ry="9" fill="#f0d5b0"/><ellipse cx="50" cy="37.5" rx="4.6" ry="3.4" fill="#3a2a22"/>${eye(40, 30)}${eye(60, 30)}${smile(50, 44, 4.5)}${blush(34, 40)}${blush(66, 40)}<path d="M50 59 L38 53 V66Z M50 59 L62 53 V66Z" fill="#ff5d7d" stroke="#ff5d7d" stroke-width="2" stroke-linejoin="round"/><circle cx="50" cy="59.5" r="3.4" fill="#d63a5e"/>`,
  apple: `${line('M50 32 Q49 18 57 9', '#7a4b2a', 5)}<path d="M55 19 Q68 5 81 13 Q72 27 55 19Z" fill="#5cb85c"/><path d="M50 31 Q30 17 16 35 Q6 55 20 77 Q32 95 50 87 Q68 95 80 77 Q94 55 84 35 Q70 17 50 31Z" fill="#f04848"/><path d="M84 35 Q94 55 80 77 Q68 95 52 88 Q80 78 78 30Q81 31 84 35Z" fill="#c92f3a" opacity=".5"/>${shine(30, 47, 6.5, 11, 25)}`,
  ball: ball(),
  car: `<path d="M5 74 Q3 58 18 55 L26 38 Q30 30 40 30 H60 Q68 30 73 37 L83 54 Q97 56 96 70 Q96 79 88 79 H12 Q6 79 5 74Z" fill="#f04848"/><path d="M31 41 Q33 37 38 37 H46 V54 H25Z M51 37 H60 Q65 37 68 41 L76 54 H51Z" fill="#cdeafa"/><path d="M33 41 L38 37 H42 L30 52Z" fill="#fff" opacity=".6"/><path d="M4 66 H96 V70 Q96 79 88 79 H12 Q6 79 5 74Z" fill="#c92f3a" opacity=".45"/><rect x="89" y="59" width="7" height="8" rx="3.5" fill="#ffe88a"/><rect x="4" y="60" width="6" height="7" rx="3" fill="#ffd0d0"/><g><circle cx="26" cy="79" r="13" fill="#33363f"/><circle cx="74" cy="79" r="13" fill="#33363f"/><circle cx="26" cy="79" r="6" fill="#dfe3ea"/><circle cx="74" cy="79" r="6" fill="#dfe3ea"/></g>`,
  strawberry: `<path d="M50 95 Q10 68 15 39 Q20 23 50 25 Q80 23 85 39 Q90 68 50 95Z" fill="#f0414f"/><path d="M85 39 Q90 68 50 95 Q78 64 74 28 Q82 31 85 39Z" fill="#c92f45" opacity=".45"/><g fill="#ffe08a">${[[33, 46], [50, 44], [67, 46], [40, 58], [60, 58], [50, 70], [33, 66], [67, 66], [50, 83]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="3"/>`).join('')}</g><path d="M50 30 Q36 38 26 29 Q36 28 38 21 Q28 20 26 14 Q38 12 46 19 L47 8 H53 L54 19 Q62 12 74 14 Q72 20 62 21 Q64 28 74 29 Q64 38 50 30Z" fill="#4fae4f"/>${shine(27, 44, 4, 8, 15)}`,
  balloon: `${line('M50 74 Q44 82 51 87 Q56 91 50 95', '#8a8aa0', 2.4)}<ellipse cx="50" cy="38" rx="30" ry="35" fill="#4d96ff"/><path d="M50 73 A30 35 0 0 0 80 38 Q74 62 50 73Z" fill="#2f6fd6" opacity=".45"/><path d="M43 77 L50 71 L57 77Z" fill="#3a7fe8" stroke="#3a7fe8" stroke-width="2" stroke-linejoin="round"/>${shine(37, 23, 6.5, 11, 25, .55)}`,
  flower: `${line('M50 66 V40', '#4fa83a', 4.5)}<path d="M50 58 Q36 48 32 56 Q40 64 50 62Z M50 54 Q64 44 68 52 Q60 60 50 58Z" fill="#6cc04a"/><g fill="#ffd23f">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<ellipse cx="50" cy="11" rx="7.5" ry="12" transform="rotate(${i * 45} 50 27)"/>`).join('')}</g><circle cx="50" cy="27" r="9.5" fill="#b9702a"/>${dots([[47, 25, 1.6], [53, 25, 1.6]], '#4a2a12')}${line('M46.5 30 Q50 33 53.5 30', '#4a2a12', 1.8)}<path d="M28 70 H72 L67 92 Q66 96 62 96 H38 Q34 96 33 92Z" fill="#e0794a"/><path d="M60 70 H72 L67 92 Q66 96 62 96 H54Z" fill="#b9562e" opacity=".5"/><rect x="24" y="63" width="52" height="10" rx="4.5" fill="#f0925f"/>`,
  box: `<path d="M8 38 L50 54 V95 L8 78Z" fill="#dba868"/><path d="M92 38 L50 54 V95 L92 78Z" fill="#bd8547"/><path d="M8 38 L50 22 L92 38 L50 54Z" fill="#f0ca92"/><path d="M26 31 L68 47.2 V60 L74 57.5 V45 L32 28.8Z" fill="#fff0cf" opacity=".9"/>${line('M18 66 L30 71', '#b07a3c', 3)}`,
  carrot: `<g transform="rotate(32 50 50)"><path d="M48 24 Q36 8 26 10 Q38 18 44 27Z M50 24 Q48 4 56 -2 Q60 13 55 26Z M53 26 Q66 9 77 12 Q66 23 57 29Z" fill="#5cb85c"/><path d="M35 29 Q50 19 65 29 Q61 62 50 98 Q39 62 35 29Z" fill="#ff8c2a"/><path d="M65 29 Q61 62 50 98 Q55 60 55 24 Q61 25 65 29Z" fill="#e06a10" opacity=".45"/>${line('M40 42 H48 M53 54 H60 M43 66 H50', '#e06a10', 3)}</g>`,
  banana: `<path d="M12 30 Q13 78 60 88 Q84 91 93 79 Q95 73 86 73 Q45 71 27 25 Q20 16 14 22Z" fill="#ffdc4d"/><path d="M12 30 Q13 78 60 88 Q84 91 93 79 Q66 82 44 70 Q22 56 12 30Z" fill="#f0b92e" opacity=".7"/><path d="M14 22 L12 13 Q18 9 22 13 L27 25 Q20 24 14 22Z" fill="#8a6a2e"/><path d="M93 79 Q97 74 90 73 Q86 76 88 81Z" fill="#8a6a2e"/>`,
  gift: `<rect x="15" y="44" width="70" height="50" rx="6" fill="#ff6b9a"/><path d="M85 44 V88 Q85 94 79 94 H62 V44Z" fill="#d6437a" opacity=".4"/><rect x="9" y="32" width="82" height="17" rx="6" fill="#ff8fb5"/><rect x="42" y="32" width="16" height="62" fill="#ffe066"/><path d="M50 33 Q24 34 18 22 Q18 8 32 12 Q46 18 50 33 Q54 18 68 12 Q82 8 82 22 Q76 34 50 33Z" fill="#ffe066" stroke="#f0c23a" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="31" r="6" fill="#f0c23a"/>`,
  log: `<g><rect x="6" y="56" width="78" height="32" rx="15" fill="#7a4e2d"/><ellipse cx="80" cy="72" rx="12.5" ry="16" fill="#f0cf98"/><ellipse cx="80" cy="72" rx="7.5" ry="10" fill="none" stroke="#d2a466" stroke-width="2.6"/><ellipse cx="80" cy="72" rx="2.5" ry="3.5" fill="#c58f50"/>${line('M18 66 H40 M28 78 H54', '#5a3a20', 3)}</g><g transform="translate(10 -30) rotate(-5 40 72)"><rect x="6" y="56" width="70" height="30" rx="14" fill="#8a5a34"/><ellipse cx="72" cy="71" rx="11.5" ry="15" fill="#f5d9a6"/><ellipse cx="72" cy="71" rx="6.8" ry="9" fill="none" stroke="#d2a466" stroke-width="2.6"/><ellipse cx="72" cy="71" rx="2.3" ry="3.2" fill="#c58f50"/>${line('M20 65 H38 M26 77 H48', '#6a4426', 3)}</g>`,
  juice: `${line('M58 26 L64 10 L76 6', '#ff6b9a', 5)}<path d="M22 32 H70 V95 H26 Q22 95 22 91Z" fill="#ffb03a"/><path d="M70 32 L82 26 V88 L70 95Z" fill="#e08a1e"/><path d="M22 32 L34 26 H82 L70 32Z" fill="#ffd08a"/><rect x="28" y="42" width="36" height="42" rx="6" fill="#fff"/><circle cx="46" cy="65" r="11.5" fill="#f04848"/><path d="M46 54 Q48 47 54 47 Q53 54 46 54Z" fill="#5cb85c"/>${shine(42, 61, 2.6, 4, 20)}`,
  potato: `<path d="M13 64 Q6 36 34 27 Q66 16 86 42 Q97 68 74 84 Q34 100 13 64Z" fill="#d3a467"/><path d="M86 42 Q97 68 74 84 Q34 100 13 64 Q36 86 66 76 Q88 66 86 42Z" fill="#a87a42" opacity=".4"/><g fill="#a87a42"><ellipse cx="34" cy="44" rx="3.4" ry="2.2"/><ellipse cx="66" cy="38" rx="3" ry="2"/><ellipse cx="72" cy="60" rx="3.4" ry="2.2"/><ellipse cx="28" cy="62" rx="2.6" ry="1.8"/></g>${eye(44, 54)}${eye(60, 53)}${smile(52, 61, 5)}${blush(38, 61)}${blush(66, 60)}`,
  bone: `<g fill="#fff6e6" stroke="#dcc8a6" stroke-width="3"><circle cx="21" cy="38" r="13"/><circle cx="21" cy="62" r="13"/><circle cx="79" cy="38" r="13"/><circle cx="79" cy="62" r="13"/></g><rect x="19" y="39" width="62" height="22" rx="6" fill="#fff6e6"/>${line('M31 39 H69 M31 61 H69', '#dcc8a6', 3)}`,
  diamond: `<path d="M27 20 H73 L95 44 L50 93 L5 44Z" fill="#6cd0f7" stroke="#6cd0f7" stroke-width="4" stroke-linejoin="round"/><path d="M27 20 L36 44 L50 20 L64 44 L73 20 L95 44 H5Z" fill="#a9e6ff"/><path d="M36 44 L50 20 L64 44Z" fill="#dff6ff"/><path d="M36 44 H64 L50 93Z" fill="#8fdcfb"/><path d="M64 44 H95 L50 93Z" fill="#3fb0e6"/>${line('M18 14 V24 M13 19 H23', '#fff', 3)}`,
  star: `<path d="M50 6 L62 35 L94 38 L69 59 L77 91 L50 73 L23 91 L31 59 L6 38 L38 35Z" fill="#ffd23f" stroke="#ffd23f" stroke-width="7" stroke-linejoin="round"/><path d="M94 38 L69 59 L77 91 L50 73 Q72 62 62 35Z" fill="#f0a81e" opacity=".45"/>${eye(41, 48, 4)}${eye(59, 48, 4)}${smile(50, 57, 6)}${blush(33, 57)}${blush(67, 57)}`,
  worm: `<g fill="#6cc04a"><circle cx="14" cy="74" r="12"/><circle cx="48" cy="72" r="14"/></g><g fill="#8ad45f"><circle cx="31" cy="66" r="14"/><circle cx="65" cy="64" r="15"/></g>${dots([[31, 66, 4], [48, 72, 4], [14, 74, 3.4]], '#fff3a0')}${line('M74 28 L69 14 M86 30 L93 17', '#4f9d3a', 3.2)}<circle cx="69" cy="13" r="3.6" fill="#ff8fc0"/><circle cx="93.5" cy="16" r="3.6" fill="#ff8fc0"/><circle cx="79" cy="46" r="19" fill="#8ad45f"/>${eye(73, 43, 4)}${eye(87, 43, 4)}${smile(80, 53, 5)}${blush(67, 52)}${blush(93, 52, 3)}`,
  coin: `<circle cx="50" cy="51" r="42" fill="#e6a51c"/><circle cx="50" cy="48" r="42" fill="#ffc93c"/><circle cx="50" cy="48" r="32" fill="#ffdc6b" stroke="#e6a51c" stroke-width="4"/><path d="M50 27 L56 41 L71 42 L59 52 L63 67 L50 59 L37 67 L41 52 L29 42 L44 41Z" fill="#e6a51c"/>${shine(28, 26, 9, 4, -42, .7)}`,
  shell: `<path d="M50 92 Q38 92 34 82 Q4 62 8 38 Q14 34 20 38 Q20 20 32 18 Q38 20 40 24 Q44 10 50 9 Q56 10 60 24 Q62 20 68 18 Q80 20 80 38 Q86 34 92 38 Q96 62 66 82 Q62 92 50 92Z" fill="#ffa3b8"/>${line('M50 82 V18 M46 82 L33 28 M54 82 L67 28 M42 80 L17 46 M58 80 L83 46', '#f27a97', 3.6)}<path d="M34 82 Q50 76 66 82 Q62 92 50 92 Q38 92 34 82Z" fill="#ffd0da"/>`,
  crown: `<path d="M10 84 L6 32 L30 52 L50 18 L70 52 L94 32 L90 84Z" fill="#ffd23f" stroke="#ffd23f" stroke-width="6" stroke-linejoin="round"/><path d="M94 32 L90 84 H58 Q84 70 82 42Z" fill="#f0a81e" opacity=".45"/><rect x="9" y="72" width="82" height="14" rx="5" fill="#f0a81e"/>${dots([[6, 28, 6], [94, 28, 6], [50, 14, 6.5]], '#ff6b9a')}${dots([[28, 79, 4.5], [72, 79, 4.5]], '#4d96ff')}<circle cx="50" cy="79" r="5" fill="#f04848"/>`,
  mushroom: `<path d="M36 52 H64 L70 88 Q70 95 50 95 Q30 95 30 88Z" fill="#fff0d9"/><path d="M58 52 H64 L70 88 Q70 95 54 95 Q62 74 58 52Z" fill="#e6cda6" opacity=".7"/><path d="M6 58 Q8 12 50 12 Q92 12 94 58 Q92 66 50 66 Q8 66 6 58Z" fill="#f04848"/><path d="M94 58 Q92 66 50 66 Q8 66 6 58 Q30 60 50 60 Q74 60 94 58Z" fill="#c92f3a" opacity=".5"/>${dots([[30, 38, 8], [54, 28, 7], [74, 44, 8], [50, 50, 5.5], [16, 53, 4.5]], '#fff')}${eye(43, 77, 3)}${eye(57, 77, 3)}${smile(50, 83, 3.6)}`,
  ladybird: `${line('M42 14 Q36 4 29 7 M58 14 Q64 4 71 7', '#3a3a4a', 3)}<circle cx="50" cy="27" r="17" fill="#3a3a4a"/><circle cx="50" cy="59" r="35" fill="#f04848"/><path d="M50 94 A35 35 0 0 0 85 59 Q78 82 50 94Z" fill="#a8242e" opacity=".4"/>${line('M50 26 V94', '#3a3a4a', 3.4)}${dots([[33, 50, 6.5], [67, 50, 6.5], [35, 73, 5.5], [65, 73, 5.5]], '#3a3a4a')}${dots([[42, 22, 5], [58, 22, 5]], '#fff')}${dots([[43, 23, 2.5], [57, 23, 2.5]], '#2a221e')}${shine(36, 38, 8, 4, -30, .4)}`,
  crab: `${line('M26 70 Q12 70 8 80 M28 77 Q16 80 14 90 M74 70 Q88 70 92 80 M72 77 Q84 80 86 90', '#e04f33', 5)}${line('M30 60 Q16 56 15 44 M70 60 Q84 56 85 44', '#f26a4a', 7)}<path d="M15 47 Q0 40 5 22 Q10 12 18 14 L17 28 L27 19 Q33 32 27 42 Q22 49 15 47Z M85 47 Q100 40 95 22 Q90 12 82 14 L83 28 L73 19 Q67 32 73 42 Q78 49 85 47Z" fill="#ff7a55"/>
    ${line('M42 50 V34 M58 50 V34', '#f26a4a', 4.5)}<ellipse cx="50" cy="68" rx="29" ry="21" fill="#ff7a55"/><path d="M79 68 A29 21 0 0 1 24 76 Q52 84 79 68Z" fill="#e04f33" opacity=".5"/>${eye(42, 32, 6.4)}${eye(58, 32, 6.4)}${blush(33, 69, 5)}${blush(67, 69, 5)}${smile(50, 69, 8, '#8a2a18')}${shine(38, 57, 8, 3, -14)}`,
  boat: `${line('M50 6 V72', '#8a5a3b', 4)}<path d="M50 4 L70 11 L50 18Z" fill="#ffd23f"/><path d="M46 16 V66 H10Z" fill="#fff"/><path d="M46 16 V66 H34 Q42 46 46 16Z" fill="#d9e6f2"/><path d="M55 24 V66 H88Z" fill="#fff4e0"/><path d="M55 48 H75 L82 57 H55Z" fill="#ff8fab"/>
    <path d="M4 72 H96 L84 91 Q82 94 77 94 H22 Q17 94 15 91Z" fill="#e8483f"/><path d="M4 72 H96 L91 80 H9Z" fill="#fff"/><path d="M96 72 L84 91 Q82 94 77 94 H52 Q80 90 88 72Z" fill="#a82a26" opacity=".4"/><circle cx="32" cy="86" r="3.4" fill="#ffe08a"/><circle cx="50" cy="86" r="3.4" fill="#ffe08a"/><circle cx="68" cy="86" r="3.4" fill="#ffe08a"/>`,
  sponge: `<path d="M9 38 Q8 24 22 23 H78 Q92 24 91 38 L88 70 Q87 82 74 82 H26 Q13 82 12 70Z" fill="#ffd54a"/><path d="M91 38 L88 70 Q87 82 74 82 H26 Q13 82 12 70 L11.6 66 Q60 78 78 24 Q92 25 91 38Z" fill="#eaa81f" opacity=".42"/><path d="M9 38 Q8 22 22 21 H78 Q92 22 91 38 Q50 46 9 38Z" fill="#6cc04a"/><path d="M12 31 Q50 40 88 31" stroke="#8fdc6c" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
    <g fill="#d9951a" opacity=".6"><ellipse cx="26" cy="54" rx="5" ry="4"/><ellipse cx="44" cy="62" rx="3.6" ry="3"/><ellipse cx="58" cy="52" rx="5.4" ry="4.2"/><ellipse cx="74" cy="60" rx="4" ry="3.4"/><ellipse cx="34" cy="70" rx="3" ry="2.4"/><ellipse cx="66" cy="72" rx="3.4" ry="2.6"/></g>
    <g fill="#fff"><circle cx="14" cy="80" r="9"/><circle cx="28" cy="87" r="11"/><circle cx="46" cy="85" r="10"/><circle cx="62" cy="88" r="11"/><circle cx="78" cy="84" r="10"/><circle cx="90" cy="78" r="7"/></g><g fill="#d6eefc"><circle cx="30" cy="90" r="6"/><circle cx="64" cy="91" r="6"/><circle cx="80" cy="87" r="5"/><circle cx="48" cy="88" r="5"/></g>`,
  dino: `<path d="M4 74 Q20 78 26 58 Q34 42 52 46 Q62 48 64 34 L66 22 Q68 9 82 9 Q97 10 97 22 Q96 31 84 31 L80 31 Q80 60 72 72 Q64 82 48 82 Q24 84 4 74Z" fill="#6cc49a"/><g fill="#53ad82"><rect x="27" y="72" width="13" height="22" rx="6"/><rect x="58" y="70" width="13" height="24" rx="6"/></g><path d="M34 74 Q50 84 68 72 Q62 80 48 81 Q38 81 34 74Z" fill="#d8f5e4" opacity=".7"/><g fill="#f7b94d"><path d="M26 58 L22 47 L34 49Z M38 48 L38 36 L49 45Z M55 46 L58 34 L65 40Z M64 30 L56 22 L67 19Z"/></g>${eye(84, 18, 3.3)}${smile(90, 24, 4)}${blush(80, 25, 3.4)}${dots([[40, 60, 3], [50, 66, 2.4], [58, 57, 2.6]], '#53ad82')}`
};
export const pic = k => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" overflow="visible">${PICS[k]}</svg>`;
