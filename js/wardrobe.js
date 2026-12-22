// ============================================================
//  Garderoben: roliga kläder som familjen kan klä ut sig i.
//  Man väljer tre delar var för sig: huvud (hatt/mask), tröja och byxor (med skor).
//  Varje dräkt i COSTUMES kan ha delarna:
//    head: { hat, face }          hat = SVG på huvudet, face = SVG i ansiktet (mask, näsa, skägg)
//    top:  { props, behind, body } tröja: klädegenskaper + SVG bakom kroppen (mantel, vingar, saker i handen)
//                                  och ovanpå kläderna (bälte, stjärna …)
//    legs: { props, behind, body } byxor + skor: pants, legs, shoes + t.ex. svans, tutu, fiskstjärt
//  Djur och spöken kan bara bära huvuddelar som har hat och pet: true.
//  Koordinater: samma som personerna i art.js (viewBox 0 0 100 168, huvudets topp y≈14,
//  ögon y≈46, axlar y≈75, midja y≈108, vänster hand (21,117), skor y 150–162).
// ============================================================

import { personSVG, garmentSVG } from './art.js';

const star = (cx, cy, r, fill, extra = '') => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1);
  }
  return `<path d="${d}Z" fill="${fill}" stroke-linejoin="round" ${extra}/>`;
};
const dots = (list, fill, r = 2.4) => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('');
const cape = (c, edge) => `<path d="M31 74 Q50 70 69 74 L86 154 Q68 160 50 158 Q32 160 14 154Z" fill="${c}"/>
  <path d="M31 76 L20 152 M69 76 L80 152 M50 74 V156" stroke="${edge}" stroke-width="1.6" opacity=".45" fill="none"/>`;
const wand = `<path d="M21 117 L9 92" stroke="#8a5a32" stroke-width="2.6" stroke-linecap="round"/>${star(8, 89, 7, '#ffd23f', 'stroke="#fff" stroke-width="1.2"')}`;
const eyeHoles = 'M33.5 46 a5.5 5.8 0 1 0 11 0 a5.5 5.8 0 1 0 -11 0Z M55.5 46 a5.5 5.8 0 1 0 11 0 a5.5 5.8 0 1 0 -11 0Z';
const whiskers = `<g stroke="#2a221e" stroke-width="1.1" stroke-linecap="round" opacity=".75"><path d="M36 55 L24 52 M36 58 L24 59 M64 55 L76 52 M64 58 L76 59"/></g>`;
const ears = (c, inner, rx = 8) => `<circle cx="30" cy="17" r="${rx}" fill="${c}"/><circle cx="70" cy="17" r="${rx}" fill="${c}"/>
  <circle cx="30" cy="17" r="${rx * 0.5}" fill="${inner}"/><circle cx="70" cy="17" r="${rx * 0.5}" fill="${inner}"/>`;
const belly = (c, rx = 12, ry = 14) => `<ellipse cx="50" cy="96" rx="${rx}" ry="${ry}" fill="${c}"/>`;
const belt = (c, buckle) => `<rect x="29" y="103" width="42" height="6.5" fill="${c}"/><rect x="45.5" y="102" width="9" height="8.5" rx="1.5" fill="none" stroke="${buckle}" stroke-width="2"/>`;
const rainbow = ['#ff5a5a', '#ffa83a', '#ffd23f', '#5fd068', '#4aa8ff', '#9a6bff'];
// Stövlar ovanpå skorna (skaft upp till y)
const boots = (c, y = 138) => `<path d="M31 ${y} H46 V152 H31Z M54 ${y} H69 V152 H54Z" fill="${c}"/><path d="M30 ${y + 1} H47 M53 ${y + 1} H70" stroke="rgba(255,255,255,.35)" stroke-width="2"/>`;

export const COSTUMES = [
  { id: 'prinsessa', name: 'Prinsessa',
    head: { pet: true, hat: `<path d="M64 -30 Q76 -20 78 2 Q80 22 88 34 Q76 30 72 14 Q70 -4 62 -24Z" fill="#fff" fill-opacity=".85" stroke="#ffd6ea" stroke-width="1.2"/>
      <path d="M35 24 L62 -30 L67 24 Q50 19 35 24Z" fill="#ff8fc4"/><path d="M49 -2 L56 -16 M43 10 L59 -8 M41 18 L63 4" stroke="#ffc2e0" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M34 25 Q50 19 68 25" stroke="#ffd23f" stroke-width="3.4" fill="none" stroke-linecap="round"/>${star(62, -31, 5, '#ffd23f')}
      <circle cx="44" cy="22.5" r="1.8" fill="#fff"/><circle cx="51" cy="21.6" r="1.8" fill="#fff"/><circle cx="58" cy="22" r="1.8" fill="#fff"/>` },
    top: { props: { outfit: 'dress', shirt: '#ff9ed2', pleats: true },
      body: dots([[40, 110], [56, 118], [46, 128], [62, 132], [34, 134], [52, 138]], '#fff3a8', 1.6) + `<path d="M30.5 96 Q50 101 69.5 96" stroke="#ffd23f" stroke-width="2.4" fill="none"/>` },
    legs: { props: { legs: 'skirt', pants: '#ff9ed2', shoes: '#ff6fa8', bow: '#ffd23f' },
      body: dots([[34, 120], [46, 126], [58, 122], [66, 132], [40, 136], [54, 136]], '#fff3a8', 1.5) }
  },
  { id: 'kung', name: 'Kung & drottning',
    head: { pet: true, hat: `<path d="M31 25 L31 5 L40.5 15 L50 0 L59.5 15 L69 5 L69 25Z" fill="#ffd23f" stroke="#e0a800" stroke-width="2" stroke-linejoin="round"/>
      <rect x="31" y="20" width="38" height="6" rx="2" fill="#f4b400"/><circle cx="50" cy="23" r="2.4" fill="#e23a5a"/><circle cx="40" cy="23" r="1.8" fill="#3a8aff"/><circle cx="60" cy="23" r="1.8" fill="#3fbf6a"/>
      <circle cx="31" cy="5" r="2.2" fill="#fff"/><circle cx="50" cy="0" r="2.4" fill="#fff"/><circle cx="69" cy="5" r="2.2" fill="#fff"/>` },
    top: { props: { shirt: '#c43a8a', sleeves: 'long' }, behind: cape('#c22b3c', '#7a1420'),
      body: `<path d="M30 73 Q50 85 70 73 L73 81 Q50 95 27 81Z" fill="#fff"/>${dots([[33, 80], [42, 85], [50, 87], [58, 85], [67, 80]], '#1d1b22', 1)}<rect x="29" y="104" width="42" height="5" fill="#ffd23f"/>` },
    legs: { props: { pants: '#2b3a8c', legs: 'pants', shoes: '#ffd23f' }, body: `<path d="M31 128 H46 M54 128 H69" stroke="#ffd23f" stroke-width="2"/>` }
  },
  { id: 'hjalte', name: 'Superhjälte',
    head: { face: `<path fill-rule="evenodd" d="M26 42 Q38 34 50 40 Q62 34 74 42 Q75 54 62 54 Q55 54 50 50 Q45 54 38 54 Q25 54 26 42Z ${eyeHoles}" fill="#e23a3a"/>` },
    top: { props: { shirt: '#2f6fe0', sleeves: 'long', gloves: '#e23a3a' }, behind: cape('#e23a3a', '#9a1c1c'),
      body: `<circle cx="50" cy="92" r="10" fill="#ffd23f"/>${star(50, 92.5, 8, '#e23a3a')}<rect x="29" y="105" width="42" height="5" fill="#ffd23f"/>` },
    legs: { props: { pants: '#2f6fe0', legs: 'pants', shoes: '#e23a3a' }, body: boots('#e23a3a') }
  },
  { id: 'pirat', name: 'Pirat',
    head: { pet: true, hat: `<path d="M16 27 Q22 9 34 15 Q41 3 50 5 Q59 3 66 15 Q78 9 84 27 Q50 18 16 27Z" fill="#1d1b22"/><path d="M20 25 Q50 17 80 25" stroke="#ffd23f" stroke-width="1.8" fill="none"/>
      <circle cx="50" cy="13" r="3.8" fill="#fff"/><path d="M45.5 18.5 L54.5 21 M54.5 18.5 L45.5 21" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="48.6" cy="12.6" r="1" fill="#1d1b22"/><circle cx="51.4" cy="12.6" r="1" fill="#1d1b22"/>`,
      face: `<path d="M27 33 L73 53" stroke="#1d1b22" stroke-width="1.6"/><ellipse cx="61" cy="46.5" rx="7" ry="6.4" fill="#1d1b22"/>` },
    top: { props: { shirt: '#fbfaf6', print: 'breton', stripeColor: '#d23a3a', sleeves: 'long' },
      behind: `<path d="M21 117 L6 96" stroke="#c9ccd2" stroke-width="3.2" stroke-linecap="round"/><path d="M17 113 L25 108" stroke="#ffd23f" stroke-width="3" stroke-linecap="round"/>`,
      body: belt('#5a3a22', '#ffd23f') },
    legs: { props: { pants: '#3a2a20', legs: 'pants', shoes: '#2a1d14' }, body: boots('#2a1d14', 134) + `<path d="M30 136 H47 M53 136 H70" stroke="#5a3a22" stroke-width="3"/>` }
  },
  { id: 'trollkarl', name: 'Trollkarl',
    head: { pet: true, hat: `<path d="M33 25 Q38 6 46 -6 Q54 -16 64 -12 Q57 -6 58 6 L67 25Z" fill="#5b3fb8"/><ellipse cx="50" cy="25" rx="25" ry="4.6" fill="#4a30a0"/>
      ${star(48, 9, 4, '#ffd23f')}${star(57, 18, 2.6, '#ffd23f')}<circle cx="42" cy="18" r="1.4" fill="#fff"/><circle cx="64" cy="-12" r="3" fill="#ffd23f"/>` },
    top: { props: { outfit: 'dress', shirt: '#5b3fb8', sleeves: 'long' }, behind: wand,
      body: star(42, 100, 3.4, '#ffd23f') + star(60, 112, 4, '#ffd23f') + star(38, 128, 3.2, '#ffd23f') + star(58, 136, 3.4, '#ffd23f') + `<circle cx="48" cy="118" r="1.6" fill="#fff"/><circle cx="64" cy="94" r="1.4" fill="#fff"/>` }
  },
  { id: 'haxa', name: 'Häxa',
    head: { pet: true, hat: `<ellipse cx="50" cy="25" rx="30" ry="5.4" fill="#1d1b22"/><path d="M34 25 Q40 8 48 -4 Q56 -14 70 -8 Q60 -4 60 6 L66 25Z" fill="#26212d"/>
      <path d="M35 21 Q50 17 65 21 L66 25 Q50 21 34 25Z" fill="#9a6bff"/><rect x="47" y="19" width="6" height="5.4" rx="1" fill="none" stroke="#ffd23f" stroke-width="1.4"/>` },
    top: { props: { outfit: 'dress', shirt: '#2b2433' },
      behind: `<path d="M21 117 L4 156" stroke="#8a5a32" stroke-width="2.8" stroke-linecap="round"/><path d="M4 152 L-4 168 L14 164Z" fill="#e0b050"/><path d="M1 157 L-1 165 M6 158 L5 166" stroke="#b88a30" stroke-width="1"/>`,
      body: `<path d="M24 141 L29 132 L35 140 L42 132 L50 141 L58 132 L65 140 L71 132 L76 141" stroke="#9a6bff" stroke-width="2" fill="none" stroke-linejoin="round"/>` },
    legs: { props: { legs: 'shorts', pants: '#26212d', shoes: '#6a3fa0' },
      body: `<clipPath id="wr-legs"><rect x="36.5" y="133" width="11" height="21"/><rect x="52.5" y="133" width="11" height="21"/></clipPath>
      <g clip-path="url(#wr-legs)"><rect x="36" y="133" width="28" height="21" fill="#1d1b22"/><g stroke="#9a6bff" stroke-width="2.6">${[136, 141, 146, 151].map(y => `<path d="M36 ${y} H64"/>`).join('')}</g></g>` }
  },
  { id: 'astronaut', name: 'Astronaut',
    head: { pet: true, hat: `<circle cx="50" cy="41" r="31" fill="#bfe6ff" fill-opacity=".22" stroke="#e8eef4" stroke-width="4.5"/><path d="M28 28 Q33 17 45 13" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".85"/>
      <circle cx="74" cy="22" r="3" fill="#ff5a5a"/>` },
    top: { props: { shirt: '#f4f6f8', sleeves: 'long', gloves: '#dfe4ea' }, behind: `<rect x="30" y="76" width="40" height="34" rx="6" fill="#c3cad3"/>`,
      body: `<ellipse cx="50" cy="74" rx="18" ry="5.5" fill="#c3cad3"/><rect x="40" y="88" width="20" height="13" rx="2.4" fill="#5b6b7d"/>
      <circle cx="45" cy="94.5" r="2" fill="#ff5a5a"/><circle cx="50.5" cy="94.5" r="2" fill="#5fd068"/><circle cx="56" cy="94.5" r="2" fill="#4aa8ff"/>
      <rect x="61" y="82" width="7" height="5" fill="#3a6fd8"/><path d="M29 104 H71" stroke="#ff8a3a" stroke-width="3"/>` },
    legs: { props: { pants: '#f4f6f8', legs: 'pants', shoes: '#8f98a3' }, body: boots('#c3cad3', 140) + `<path d="M31 126 H46 M54 126 H69" stroke="#ff8a3a" stroke-width="2.4"/>` }
  },
  { id: 'clown', name: 'Clown',
    head: { pet: true, hat: rainbow.map((c, i) => `<circle cx="${i < 3 ? 23 - i * 2 : 77 + (i - 3) * 2}" cy="${28 + (i % 3) * 11}" r="7.5" fill="${c}"/>`).join('')
      + `<path d="M41 17 L52 -6 L60 17Z" fill="#5fd068"/>${dots([[50, 8], [54, 2], [47, 13]], '#fff', 1.4)}<circle cx="52" cy="-7" r="3.6" fill="#ff5a5a"/>`,
      face: `<circle cx="50" cy="52" r="5.4" fill="#ff3b3b"/><circle cx="48.3" cy="50.3" r="1.6" fill="#fff" opacity=".75"/>
      <path d="M39 38 V42 M61 38 V42" stroke="#4aa8ff" stroke-width="1.6" stroke-linecap="round"/>` },
    top: { props: { shirt: '#ffd23f', sleeves: 'long' },
      body: dots([[38, 84], [62, 86], [44, 100], [58, 104], [34, 106], [66, 98]], '#ff5a8a', 3)
        + `<path d="M50 76 L38 70 V84Z M50 76 L62 70 V84Z" fill="#9a6bff"/><circle cx="50" cy="76" r="3.4" fill="#ff5a5a"/><circle cx="50" cy="92" r="2.6" fill="#fff"/><circle cx="50" cy="102" r="2.6" fill="#fff"/>` },
    legs: { props: { pants: '#3fa0ff', legs: 'pants', shoes: '#e23a3a' },
      body: dots([[36, 120], [62, 126], [44, 142], [58, 140], [36, 136], [64, 114]], '#ffd23f', 2.6) + `<ellipse cx="37" cy="157" rx="12" ry="6" fill="#e23a3a"/><ellipse cx="63" cy="157" rx="12" ry="6" fill="#e23a3a"/>` }
  },
  { id: 'dino', name: 'Dinosaurie',
    head: { pet: true, hat: `<path fill-rule="evenodd" d="M19 46 Q17 4 50 3 Q83 4 81 46 Q83 74 64 77 H36 Q17 74 19 46Z M29 41 Q29 19 50 19 Q71 19 71 41 Q71 68 50 70 Q29 68 29 41Z" fill="#6cc24a"/>
      <path d="M33 22 L36 28 L39 21 L42 27 L45 20 L48 26 L51 20 L54 26 L57 20 L60 27 L63 21 L66 28 L68 23 Q50 15 33 22Z" fill="#fff"/>
      <path d="M43 4 L46 -5 L50 3Z M50 3 L54 -6 L57 4Z" fill="#ff9a3a"/>
      <circle cx="36" cy="10" r="5.4" fill="#fff"/><circle cx="64" cy="10" r="5.4" fill="#fff"/><circle cx="37" cy="10.5" r="2.6" fill="#1d1b22"/><circle cx="63" cy="10.5" r="2.6" fill="#1d1b22"/>` },
    top: { props: { shirt: '#6cc24a', sleeves: 'long', gloves: '#6cc24a' }, body: belly('#b6e67a') + `<path d="M40 92 H60 M39 99 H61 M41 106 H59" stroke="#8fcf5a" stroke-width="1.4"/>` },
    legs: { props: { pants: '#6cc24a', legs: 'pants', shoes: '#4a9a32' },
      behind: `<path d="M58 112 Q84 112 98 150 Q90 152 84 144 Q74 128 58 126Z" fill="#6cc24a"/><path d="M68 110 L72 103 L76 112Z M80 116 L86 110 L87 120Z M89 126 L96 122 L94 132Z" fill="#ff9a3a"/>`,
      body: `<path d="M28 158 l3 -4 l3 4 M36 158 l3 -4 l3 4 M58 158 l3 -4 l3 4 M66 158 l3 -4 l3 4" stroke="#fff" stroke-width="1.6" fill="none"/>` }
  },
  { id: 'kanin', name: 'Kanin',
    head: { pet: true, hat: `<g transform="rotate(-14 38 20)"><ellipse cx="38" cy="0" rx="7" ry="20" fill="#fff" stroke="#f0dbe4" stroke-width="1.2"/><ellipse cx="38" cy="2" rx="3.6" ry="14" fill="#ffb8cf"/></g>
      <g transform="rotate(16 62 20)"><ellipse cx="62" cy="0" rx="7" ry="20" fill="#fff" stroke="#f0dbe4" stroke-width="1.2"/><ellipse cx="62" cy="2" rx="3.6" ry="14" fill="#ffb8cf"/></g>
      <path d="M27 26 Q50 12 73 26" stroke="#ffb8cf" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
      face: `<path d="M47.5 51.5 Q50 50 52.5 51.5 L50 54Z" fill="#ff8fb0"/>${whiskers}` },
    top: { props: { shirt: '#fbeff4', sleeves: 'long' }, body: belly('#fff', 11, 13) + `<circle cx="50" cy="85" r="2" fill="#ffb8cf"/>` },
    legs: { props: { pants: '#fbeff4', legs: 'pants', shoes: '#ffb8cf' }, behind: `<circle cx="72" cy="114" r="7" fill="#fff"/>` }
  },
  { id: 'bjorn', name: 'Nalle',
    head: { pet: true, hat: ears('#9a6438', '#e0b88a', 8.5) + `<path d="M26 26 Q50 12 74 26" stroke="#9a6438" stroke-width="5" fill="none" stroke-linecap="round"/>`,
      face: `<ellipse cx="50" cy="51.5" rx="3.6" ry="2.6" fill="#3a2418"/>` },
    top: { props: { shirt: '#9a6438', sleeves: 'long', gloves: '#9a6438' }, body: belly('#e0b88a', 13, 15) },
    legs: { props: { pants: '#9a6438', legs: 'pants', shoes: '#6e4426' }, body: `<ellipse cx="37" cy="157" rx="7" ry="3.4" fill="#e0b88a"/><ellipse cx="63" cy="157" rx="7" ry="3.4" fill="#e0b88a"/>` }
  },
  { id: 'tiger', name: 'Tiger',
    head: { pet: true, hat: ears('#f29a2e', '#fff2de', 7.5) + `<path d="M44 16 L46 22 M50 14 V21 M56 16 L54 22" stroke="#2a1d14" stroke-width="2" stroke-linecap="round"/>`,
      face: `<ellipse cx="50" cy="51.5" rx="3.4" ry="2.4" fill="#2a1d14"/>${whiskers}` },
    top: { props: { shirt: '#f29a2e', sleeves: 'long', gloves: '#fff2de' },
      body: belly('#fff2de', 10, 13) + `<path d="M30 84 L37 88 M30 94 L38 97 M70 84 L63 88 M70 94 L62 97 M30 104 L37 106 M70 104 L63 106" stroke="#2a1d14" stroke-width="2.2" fill="none" stroke-linecap="round"/>` },
    legs: { props: { pants: '#f29a2e', legs: 'pants', shoes: '#f29a2e' },
      behind: `<path d="M62 122 Q92 126 92 102 Q92 94 86 93" stroke="#f29a2e" stroke-width="6.5" fill="none" stroke-linecap="round"/>
      <path d="M62 122 Q92 126 92 102 Q92 94 86 93" stroke="#2a1d14" stroke-width="6.5" fill="none" stroke-dasharray="2.6 6"/>`,
      body: `<path d="M32 120 L39 122 M32 132 L40 134 M68 120 L61 122 M68 132 L60 134 M32 144 L39 145 M68 144 L61 145" stroke="#2a1d14" stroke-width="2.2" fill="none" stroke-linecap="round"/>` }
  },
  { id: 'enhorning', name: 'Enhörning',
    head: { pet: true, hat: `<path d="M31 22 L27 10 L37 16Z M69 22 L73 10 L63 16Z" fill="#fff" stroke="#f0dbe4" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M44.5 21 L50 -8 L55.5 21Z" fill="#ffd23f" stroke="#f0b400" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M45.6 15 L54 11 M46.8 8 L53 5 M48 1 L52 -1" stroke="#f0b400" stroke-width="1.3" stroke-linecap="round"/>
      ${rainbow.map((c, i) => `<circle cx="${70 + Math.sin(i * 0.9) * 4}" cy="${20 + i * 7}" r="5" fill="${c}"/>`).join('')}` },
    top: { props: { outfit: 'dress', shirt: '#fff4fb', pleats: true },
      body: rainbow.map((c, i) => `<path d="M${21 + i * 0.6} ${136 - i * 2.4} Q50 ${141 - i * 2.4} ${79 - i * 0.6} ${136 - i * 2.4}" stroke="${c}" stroke-width="2.4" fill="none"/>`).join('') },
    legs: { props: { legs: 'pants', pants: '#fff4fb', shoes: '#c9a0ff' },
      body: rainbow.map((c, i) => `<path d="M31 ${124 + i * 4} H46 M54 ${124 + i * 4} H69" stroke="${c}" stroke-width="2.2"/>`).join('') }
  },
  { id: 'kock', name: 'Kock',
    head: { pet: true, hat: `<path d="M32 25 V14 Q23 10 27 2 Q31 -6 40 -2 Q44 -10 50 -9 Q58 -10 61 -2 Q70 -6 73 2 Q77 10 68 14 V25Z" fill="#fff" stroke="#dfe3e8" stroke-width="1.4"/>
      <path d="M32 19 H68" stroke="#dfe3e8" stroke-width="1.4"/><path d="M42 4 Q44 10 42 15 M58 4 Q56 10 58 15" stroke="#e9edf1" stroke-width="1.2" fill="none"/>` },
    top: { props: { shirt: '#ffffff', sleeves: 'long' },
      behind: `<path d="M21 117 L13 92" stroke="#c48a58" stroke-width="3" stroke-linecap="round"/><ellipse cx="12" cy="88" rx="4.6" ry="6.4" fill="#c48a58"/>`,
      body: `<path d="M42 72 L50 80 L58 72 L58 78 L50 86 L42 78Z" fill="#e23a3a"/>${dots([[45, 92], [55, 92], [45, 100], [55, 100], [45, 108], [55, 108]], '#c9ccd2', 1.4)}` },
    legs: { props: { pants: '#ffffff', legs: 'pants', shoes: '#2a2a2f' },
      body: `<clipPath id="wr-chk"><path d="M30 108 H70 L68.5 152 Q61 154 53.5 152 L50 121 L46.5 152 Q39 154 31.5 152Z"/></clipPath>
      <g clip-path="url(#wr-chk)" fill="#2b2b30">${Array.from({ length: 40 }, (_, i) => { const c = i % 5, r = (i / 5) | 0; return (c + r) % 2 ? `<rect x="${30 + c * 8}" y="${108 + r * 6}" width="8" height="6"/>` : ''; }).join('')}</g>` }
  },
  { id: 'brandman', name: 'Brandman',
    head: { pet: true, hat: `<path d="M24 31 Q24 6 50 5 Q76 6 76 31Z" fill="#d8232a"/><path d="M15 31 Q50 23 85 31 Q85 36 76 35 Q50 29 24 35 Q15 36 15 31Z" fill="#b51b22"/>
      <path d="M50 5 V27" stroke="#b51b22" stroke-width="3"/><path d="M43 12 h14 v11 q-7 4 -14 0Z" fill="#ffd23f"/>${star(50, 17, 3.6, '#d8232a')}` },
    top: { props: { shirt: '#2a3442', sleeves: 'long', gloves: '#1c1c21' },
      behind: `<path d="M21 117 Q10 132 14 150" stroke="#e23a3a" stroke-width="3.4" fill="none" stroke-linecap="round"/><rect x="10" y="148" width="8" height="6" rx="1.4" fill="#c9ccd2"/>`,
      body: `<path d="M29 98 H71 M30 104 H70" stroke="#f2d23e" stroke-width="3"/><path d="M29 98 H71 M30 104 H70" stroke="#c9ccd2" stroke-width="1"/>` },
    legs: { props: { pants: '#2a3442', legs: 'pants', shoes: '#1c1c21' },
      body: `<path d="M31 132 H46 M54 132 H69" stroke="#f2d23e" stroke-width="3"/><path d="M31 132 H46 M54 132 H69" stroke="#c9ccd2" stroke-width="1"/>${boots('#1c1c21', 142)}` }
  },
  { id: 'polis', name: 'Polis',
    head: { pet: true, hat: `<path d="M25 24 Q24 6 50 6 Q76 6 75 24Z" fill="#1d2c52"/><path d="M25 22 H75 V28 H25Z" fill="#111827"/>
      <path d="M28 28 Q50 25 72 28 Q66 36 50 35 Q34 36 28 28Z" fill="#111827"/>${star(50, 14, 4.6, '#ffd23f')}` },
    top: { props: { shirt: '#2c4a86', sleeves: 'long', collar: true },
      body: `${star(39, 88, 4.6, '#ffd23f', 'stroke="#e0a800" stroke-width=".8"')}<rect x="29" y="104" width="42" height="6" fill="#1c1c21"/><rect x="46" y="103.5" width="8" height="7" rx="1" fill="#c9ccd2"/>` },
    legs: { props: { pants: '#1d2c52', legs: 'pants', shoes: '#1c1c21' }, body: `<path d="M33 112 L33 150 M67 112 L67 150" stroke="#ffd23f" stroke-width="1.6"/>` }
  },
  { id: 'cowboy', name: 'Cowboy',
    head: { pet: true, hat: `<path d="M12 27 Q16 34 30 31 Q50 35 70 31 Q84 34 88 27 Q82 22 75 26 Q73 6 62 8 Q56 13 50 11 Q44 13 38 8 Q27 6 25 26 Q18 22 12 27Z" fill="#a86a3a"/>
      <path d="M25.5 23 Q50 28 74.5 23 L74.8 27 Q50 31 25.2 27Z" fill="#5a3a22"/>` },
    top: { props: { shirt: '#d9534a', collar: true, sleeves: 'long' },
      body: `<path d="M31 75 L42 74 L44 110 L29 110Z M69 75 L58 74 L56 110 L71 110Z" fill="#8a5a32"/>${star(37, 92, 4.4, '#ffd23f', 'stroke="#e0a800" stroke-width=".8"')}
      <path d="M41 71 L59 71 L50 84Z" fill="#ffd23f"/>` },
    legs: { props: { pants: '#3d5a8c', legs: 'pants', shoes: '#7a4a2a' },
      body: belt('#5a3a22', '#d9d4cc') + boots('#8a5a32', 136) + `<path d="M34 144 l4 -3 l4 3 M57 144 l4 -3 l4 3" stroke="#ffd23f" stroke-width="1.4" fill="none"/>` }
  },
  { id: 'fe', name: 'Fé',
    head: { pet: true, hat: ['#ff8fb8', '#ffd23f', '#c56be0', '#ff8fb8', '#ffd23f', '#c56be0', '#ff8fb8'].map((c, i) => {
      const a = Math.PI * (1.05 + 0.9 * i / 6), x = 50 + 25 * Math.cos(a), y = 30 + 15 * Math.sin(a);
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.6" fill="${c}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.6" fill="#fff"/>`;
    }).join('') },
    top: { props: { outfit: 'dress', shirt: '#9fe3d0' },
      behind: `<g opacity=".92"><path d="M50 84 Q24 48 5 58 Q-4 78 18 94 Q3 108 13 122 Q30 128 50 100Z" fill="#ffc2e6" stroke="#fff" stroke-width="2"/>
      <path d="M50 84 Q76 48 95 58 Q104 78 82 94 Q97 108 87 122 Q70 128 50 100Z" fill="#c9b7ff" stroke="#fff" stroke-width="2"/></g>
      ${dots([[16, 72], [24, 80], [12, 110], [84, 72], [76, 80], [88, 110]], '#fff', 2)}${wand}`,
      body: dots([[40, 112], [58, 120], [46, 134], [64, 136], [34, 130]], '#fff', 1.6) },
    legs: { props: { legs: 'skirt', pants: '#c9b7ff', shoes: '#ffd2e6', bow: '#9fe3d0' }, body: dots([[34, 124], [48, 130], [62, 124], [56, 136], [40, 136]], '#fff', 1.4) }
  },
  { id: 'bi', name: 'Bi',
    head: { pet: true, hat: `<path d="M40 17 Q35 4 28 -1 M60 17 Q65 4 72 -1" stroke="#1d1b22" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <circle cx="28" cy="-1" r="3.8" fill="#1d1b22"/><circle cx="72" cy="-1" r="3.8" fill="#1d1b22"/><path d="M27 25 Q50 11 73 25" stroke="#1d1b22" stroke-width="3" fill="none" stroke-linecap="round"/>` },
    top: { props: { shirt: '#ffd23f', print: 'breton', stripeColor: '#1d1b22' },
      behind: `<g opacity=".85"><ellipse cx="30" cy="70" rx="12" ry="18" transform="rotate(-30 30 70)" fill="#dff3ff" stroke="#fff" stroke-width="2"/>
      <ellipse cx="70" cy="70" rx="12" ry="18" transform="rotate(30 70 70)" fill="#dff3ff" stroke="#fff" stroke-width="2"/></g>` },
    legs: { props: { pants: '#1d1b22', legs: 'pants', shoes: '#ffd23f' }, behind: `<path d="M44 110 L50 128 L56 110Z" fill="#1d1b22"/>` }
  },
  { id: 'ballerina', name: 'Ballerina',
    head: { pet: true, hat: `<path d="M44 12 L36 6 V18Z M56 12 L64 6 V18Z" fill="#ff6fa8"/><circle cx="50" cy="12" r="3" fill="#ff4f9a"/>` },
    top: { props: { outfit: 'tank', shirt: '#ffb8d6' }, body: dots([[42, 82], [50, 84], [58, 82]], '#fff', 1.4) },
    legs: { props: { legs: 'bare', shoes: '#ffb8d6', bow: '#ff6fa8' },
      body: `<path d="M18 113 Q50 102 82 113 Q90 122 78 126 Q66 130 50 128 Q34 130 22 126 Q10 122 18 113Z" fill="#ffd6e8"/>
      <path d="M22 112 Q50 105 78 112 Q84 118 74 121 Q62 124 50 122 Q38 124 26 121 Q16 118 22 112Z" fill="#ffc4dd"/>
      <path d="M26 119 Q30 123 34 120 Q40 124 46 121 Q52 124 58 121 Q64 124 70 120 Q72 122 74 120" stroke="#ff9cc6" stroke-width="1" fill="none"/>${dots([[36, 112], [50, 109], [64, 112]], '#fff', 1.4)}` }
  },
  { id: 'tomte', name: 'Tomte',
    head: { pet: true, hat: `<path d="M27 26 Q29 2 52 1 Q70 3 81 20 L87 40 L76 25 Q75 24 73 26Z" fill="#d8232a"/>
      <path d="M23 27 Q50 17 77 27 L77 35 Q50 25 23 35Z" fill="#fff"/><circle cx="87" cy="41" r="5.4" fill="#fff"/>`,
      face: `<path d="M28 52 Q30 94 50 100 Q70 94 72 52 Q68 66 58 66 Q54 69 50 68.5 Q46 69 42 66 Q32 66 28 52Z" fill="#f7f7f8"/>
      <path d="M39 59.5 Q44.5 55.5 50 58 Q55.5 55.5 61 59.5 Q56 62 50 60.5 Q44 62 39 59.5Z" fill="#fff" stroke="#e6e8ec" stroke-width=".8"/>
      <path d="M33 39 Q38 36 44 38.5 M56 38.5 Q62 36 67 39" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none"/>` },
    top: { props: { shirt: '#d8232a', sleeves: 'long', gloves: '#2a2a2f' },
      behind: `<path d="M21 117 Q12 120 10 108 Q10 96 22 96 Q34 98 30 110Z" fill="#a8743f"/><path d="M14 100 Q20 90 26 100" stroke="#e23a3a" stroke-width="2" fill="none"/>`,
      body: `<path d="M50 76 V102" stroke="#fff" stroke-width="5"/>${belt('#1d1b22', '#ffd23f')}` },
    legs: { props: { pants: '#d8232a', legs: 'pants', shoes: '#2a1d14' }, body: boots('#2a1d14', 140) + `<path d="M30 140 H47 M53 140 H70" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` }
  },
  { id: 'lucia', name: 'Lucia',
    head: { pet: true, hat: `<path d="M24 28 Q50 18 76 28" stroke="#2f7a3a" stroke-width="5.5" fill="none" stroke-linecap="round"/>
      ${dots([[28, 26], [36, 22.5], [45, 21], [55, 21], [64, 22.5], [72, 26]], '#e23a3a', 1.8)}
      ${[30, 40, 50, 60, 70].map((x, i) => { const y = [22, 18.5, 17.5, 18.5, 22][i]; return `<rect x="${x - 2.2}" y="${y - 12}" width="4.4" height="12" rx="1" fill="#fff8e0" stroke="#efe6c8" stroke-width=".8"/><circle cx="${x}" cy="${y - 15}" r="5" fill="#ffd23f" opacity=".3"/><path d="M${x} ${y - 19} Q${x - 2.6} ${y - 15} ${x} ${y - 12.5} Q${x + 2.6} ${y - 15} ${x} ${y - 19}Z" fill="#ffb02e"/>`; }).join('')}` },
    top: { props: { outfit: 'dress', shirt: '#ffffff', sleeves: 'long' },
      behind: `<rect x="17" y="98" width="7" height="18" rx="1.6" fill="#fff8e0" stroke="#efe6c8" stroke-width="1"/><path d="M20.5 90 Q17 96 20.5 98 Q24 96 20.5 90Z" fill="#ffb02e"/><circle cx="20.5" cy="95" r="7" fill="#ffd23f" opacity=".3"/>`,
      body: `<path d="M30.5 94 Q50 100 69.5 94 L70 101 Q50 107 30 101Z" fill="#d8232a"/><path d="M60 102 L64 120 L58 118Z" fill="#d8232a"/>` }
  },
  { id: 'robot', name: 'Robot',
    head: { pet: true, hat: `<path d="M50 13 V0" stroke="#6d7a8a" stroke-width="2.4"/><circle cx="50" cy="-2" r="4" fill="#ff5a5a"/>
      <rect x="20" y="39" width="8" height="13" rx="2" fill="#8b95a3"/><rect x="72" y="39" width="8" height="13" rx="2" fill="#8b95a3"/>
      <path d="M36 15 H64" stroke="#8b95a3" stroke-width="4" stroke-linecap="round"/>` },
    top: { props: { shirt: '#a9b4c2', sleeves: 'long', gloves: '#cfd6de' },
      body: `<rect x="35" y="82" width="30" height="22" rx="3" fill="#6d7a8a"/><circle cx="42" cy="89" r="2.6" fill="#ff5a5a"/><circle cx="50" cy="89" r="2.6" fill="#ffd23f"/><circle cx="58" cy="89" r="2.6" fill="#5fd068"/>
      <path d="M39 98 H61" stroke="#9fe3ff" stroke-width="2.6" stroke-dasharray="3 2"/>${dots([[31, 78], [69, 78], [31, 108], [69, 108]], '#6d7a8a', 1.4)}` },
    legs: { props: { pants: '#8b95a3', legs: 'pants', shoes: '#5a6472' },
      body: `<path d="M31 122 H46 M54 122 H69 M31 136 H46 M54 136 H69" stroke="#6d7a8a" stroke-width="2"/>${dots([[38, 129], [62, 129]], '#ffd23f', 2)}` }
  },
  { id: 'riddare', name: 'Riddare',
    head: { pet: true, hat: `<path fill-rule="evenodd" d="M24 46 Q22 7 50 6 Q78 7 76 46 L76 62 H70 L70 42 Q70 22 50 22 Q30 22 30 42 L30 62 H24Z" fill="#c2c8d0"/>
      <path d="M30 24 Q50 14 70 24" stroke="#9aa2ad" stroke-width="2.4" fill="none"/><path d="M50 6 Q46 -6 56 -10 Q54 -2 62 -2 Q56 4 50 6Z" fill="#e23a3a"/>` },
    top: { props: { shirt: '#c2c8d0', sleeves: 'long', gloves: '#9aa2ad' },
      body: `<path d="M38 76 H62 L60 112 H40Z" fill="#2f6fe0"/><path d="M50 82 V106 M43 92 H57" stroke="#ffd23f" stroke-width="3"/>
      <path d="M6 98 H32 V112 Q32 126 19 132 Q6 126 6 112Z" fill="#e23a3a" stroke="#c9ccd2" stroke-width="2.4"/>${star(19, 112, 6, '#ffd23f')}` },
    legs: { props: { pants: '#9aa2ad', legs: 'pants', shoes: '#6d747e' }, body: `<circle cx="39" cy="130" r="4" fill="#c2c8d0"/><circle cx="61" cy="130" r="4" fill="#c2c8d0"/>${boots('#c2c8d0', 142)}` }
  },
  { id: 'sjojungfru', name: 'Sjöjungfru',
    head: { pet: true, hat: `${star(66, 22, 7, '#ff8a5a')}<path d="M30 18 Q36 10 42 18 Q36 22 30 18Z" fill="#ffd6e8" stroke="#ff9cc6" stroke-width="1"/>` },
    top: { props: { outfit: 'tank', shirt: '#b06ad9' }, body: `<path d="M38 80 Q44 74 50 80 Q56 74 62 80" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7"/>` },
    legs: { props: { legs: 'bare', shoes: '#2fb8a8' },
      body: `<path d="M29 106 H71 L65 146 Q50 151 35 146Z" fill="#2fb8a8"/>
      <g fill="none" stroke="#7fe0d0" stroke-width="1.2">${[[38, 114], [46, 114], [54, 114], [62, 114], [42, 122], [50, 122], [58, 122], [40, 130], [48, 130], [56, 130], [44, 138], [52, 138]].map(([x, y]) => `<path d="M${x - 3.6} ${y} Q${x} ${y + 4} ${x + 3.6} ${y}"/>`).join('')}</g>
      <path d="M36 145 Q20 156 24 168 Q38 166 50 152 Q62 166 76 168 Q80 156 64 145Z" fill="#7fe0d0"/><path d="M50 154 L36 164 M50 154 L64 164" stroke="#2fb8a8" stroke-width="1.2"/>` }
  },
  { id: 'pyjamas', name: 'Pyjamas',
    head: { pet: true, hat: `<path d="M26 28 Q26 6 50 4 Q68 4 78 16 Q86 26 84 42 Q78 30 72 26Z" fill="#7aa8e8"/>${dots([[40, 14], [58, 10], [72, 22]], '#fff', 1.8)}
      <path d="M24 28 Q50 20 76 28 L76 33 Q50 25 24 33Z" fill="#fff"/><circle cx="84" cy="44" r="5" fill="#fff"/>` },
    top: { props: { shirt: '#a8d8ff', sleeves: 'long', collar: true },
      behind: `<circle cx="17" cy="112" r="8" fill="#b07a4c"/><circle cx="12" cy="105" r="3.2" fill="#b07a4c"/><circle cx="22" cy="105" r="3.2" fill="#b07a4c"/>
      <circle cx="15" cy="111" r="1" fill="#2a1d14"/><circle cx="19.5" cy="111" r="1" fill="#2a1d14"/><ellipse cx="17" cy="114.5" rx="2.6" ry="1.8" fill="#e0b88a"/>`,
      body: star(38, 98, 3, '#fff6b0') + star(62, 106, 3, '#fff6b0') + `<path d="M62 84 a4 4 0 1 0 4 5 a3 3 0 1 1 -4 -5Z" fill="#fff6b0"/>` },
    legs: { props: { pants: '#a8d8ff', legs: 'pants', shoes: '#ffd0e0' },
      body: star(40, 130, 3, '#fff6b0') + star(60, 142, 3, '#fff6b0') + `<path d="M36 118 a3.4 3.4 0 1 0 3.4 4.2 a2.6 2.6 0 1 1 -3.4 -4.2Z" fill="#fff6b0"/><circle cx="34" cy="153" r="3" fill="#fff"/><circle cx="66" cy="153" r="3" fill="#fff"/>` }
  },
  { id: 'hawaii', name: 'Strandkläder',
    head: { pet: true, hat: `<g transform="translate(68 22)">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="4.6" ry="7.4" cy="-6" transform="rotate(${a})" fill="#ff5a8a"/>`).join('')}<circle r="3" fill="#ffd23f"/></g>`,
      face: `<path d="M28 41 H72 V44 Q72 53 62 53 Q54 53 52.5 44 H47.5 Q46 53 38 53 Q28 53 28 44Z" fill="#1d1b22"/>
      <path d="M31 44 L36 49 M55 44 L60 49" stroke="#fff" stroke-width="1.4" opacity=".5" stroke-linecap="round"/>` },
    top: { props: { shirt: '#2fb8d8', print: 'flowers', collar: true },
      body: ['#ff5a8a', '#ffd23f', '#ff9a3a', '#c56be0', '#ff5a8a', '#ffd23f', '#ff9a3a'].map((c, i) => {
        const a = Math.PI * (0.1 + 0.8 * i / 6), x = 50 - 14 * Math.cos(a), y = 74 + 12 * Math.sin(a);
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="${c}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.2" fill="#fff"/>`;
      }).join('') },
    legs: { props: { legs: 'shorts', pants: '#f2c66d', shoes: '#ff6fa8' }, body: dots([[34, 118], [44, 126], [58, 116], [66, 126]], '#ff5a8a', 2) }
  },
  { id: 'regn', name: 'Regnkläder',
    head: { pet: true, hat: `<path d="M27 26 Q27 6 50 5 Q73 6 73 26Z" fill="#ffd23f"/><path d="M16 27 Q50 19 84 27 Q88 36 80 40 Q50 28 20 40 Q12 36 16 27Z" fill="#f4c21e"/>
      <path d="M50 5 V24" stroke="#e0aa10" stroke-width="1.4"/>` },
    top: { props: { shirt: '#ffd23f', sleeves: 'long', collar: true },
      behind: `<path d="M20 118 L13 40" stroke="#5a3a22" stroke-width="2.2"/><path d="M20 118 Q20 124 24 123" stroke="#5a3a22" stroke-width="2.2" fill="none"/>
      <path d="M-16 44 Q12 4 40 44 Q33 39 26 44 Q19 39 12 44 Q5 39 -2 44 Q-9 39 -16 44Z" fill="#e23a3a"/>${dots([[0, 34], [14, 26], [26, 34]], '#fff', 2.4)}` },
    legs: { props: { pants: '#ffd23f', legs: 'pants', shoes: '#2f8a3c' }, body: boots('#2f8a3c', 134) }
  }
];

// De tre delarna man väljer bland (först alltid "vanlig" = det personen hade på sig)
export const PARTS = ['head', 'top', 'legs'];
const byId = Object.fromEntries(COSTUMES.map(c => [c.id, c]));

export const isHuman = p => !p.kind;
// Vilka dräkter finns för en viss del och person? Djur och spöken kan bara ha hattar.
export function choicesFor(p, part) {
  const list = COSTUMES.filter(c => c[part] && (isHuman(p) || (part === 'head' && c.head.pet && c.head.hat)));
  return [{ id: 'vanlig', name: 'Vanlig' }, ...list];
}
export const partsFor = p => isHuman(p) ? PARTS : ['head'];

// Nollställ det personen hade på sig innan en del byts (hår, glasögon och skägg behålls)
const RESET = {
  head: { hat: null, shades: null, wreath: null },
  top: { outfit: 'tee', print: null, stripeColor: null, inner: null, collar: false, fleece: false, puffy: false, zip: null,
    scarf: null, gloves: null, pleats: false, necklace: null, sleeves: null },
  legs: { legs: undefined, pants: null, shoes: null, cargo: false, bow: null }
};

// Ge tillbaka en klädd kopia av personen. sel = { head, top, legs } med dräkt-id (eller tomt)
export function wear(p, sel) {
  if (!sel) return p;
  const pick = part => sel[part] && sel[part] !== 'vanlig' ? byId[sel[part]]?.[part] : null;
  const head = pick('head'), top = pick('top'), legs = pick('legs');
  if (!head && !top && !legs) return p;
  if (!isHuman(p)) return head && head.hat ? { ...p, wear: { hat: head.hat } } : p;
  const q = { ...p };
  if (top) Object.assign(q, RESET.top, top.props);
  if (legs) {
    Object.assign(q, RESET.legs, legs.props);
  } else if (top && top.props.outfit !== 'dress' && p.outfit === 'dress') {
    q.legs = 'pants'; q.pants = q.pants || '#3d4a78'; // klänning av, byxor på
  }
  if (head) Object.assign(q, RESET.head);
  q.wear = {
    behind: (legs?.behind || '') + (top?.behind || ''),
    body: (top?.body || '') + (legs?.body || ''),
    head: head ? (head.hat || '') + (head.face || '') : ''
  };
  return q;
}

// Ett plagg fristående (utan personen), som SVG. "vanlig" = det personen brukar ha på sig;
// för huvudet visas då personens eget huvud. Plagget ligger i <g class="garment"> så att
// main.js kan zooma in på det.
export function garmentFor(p, part, id) {
  if (part === 'head') {
    const h = id !== 'vanlig' && byId[id]?.head;
    if (!h) return personSVG(p, { head: true });
    return `<svg viewBox="0 0 100 168" xmlns="http://www.w3.org/2000/svg"><g class="garment">${h.hat || ''}${isHuman(p) ? h.face || '' : ''}</g></svg>`;
  }
  return garmentSVG(wear({ ...p, kid: false, broad: null }, { [part]: id }), part);
}

export const wardrobeSVG = () => `<svg viewBox="0 0 120 186" xmlns="http://www.w3.org/2000/svg">
  <g class="wd-legs"><rect x="8" y="176" width="12" height="10" rx="2" fill="#7a4e2e"/><rect x="100" y="176" width="12" height="10" rx="2" fill="#7a4e2e"/></g>
  <g class="wd-ledge"><path d="M16 184 V195 L34 184Z M104 184 V195 L86 184Z" fill="#8f6340"/><rect x="-3" y="177" width="126" height="9" rx="4" fill="#b9845a"/></g>
  <path d="M26 14 Q60 -6 94 14Z" fill="#c48a58"/><path d="M60 0 a4 4 0 0 1 7 4 Q66 9 60 12 Q54 9 53 4 a4 4 0 0 1 7 -4Z" fill="#ff6f9a"/>
  <path d="M2 26 Q2 12 16 12 H104 Q118 12 118 26 V178 H2Z" fill="#b07a4c"/>
  <rect x="9" y="22" width="102" height="150" rx="6" fill="#5a3a2a"/>
  <path d="M14 34 H106" stroke="#c9ccd2" stroke-width="3" stroke-linecap="round"/>
  <g class="wd-in">
    <path d="M22 34 L16 46 H30 L24 34Z M18 46 L14 104 Q23 108 32 104 L28 46Z" fill="#ff9ed2"/>
    <path d="M44 34 L38 44 H52 L46 34Z M36 44 Q32 70 34 96 H54 Q56 70 52 44Z" fill="#2f6fe0"/><path d="M38 70 L44 66 L50 70" stroke="#ffd23f" stroke-width="3" fill="none"/>
    <path d="M66 34 L60 46 H74 L68 34Z M58 46 L56 120 Q67 126 78 120 L76 46Z" fill="#6cc24a"/>
    <path d="M90 34 L84 44 H98 L92 34Z M82 44 L80 92 Q91 96 102 92 L100 44Z" fill="#ffd23f"/><path d="M82 56 H100 M81 68 H101 M81 80 H101" stroke="#1d1b22" stroke-width="3"/>
    <path d="M16 150 Q24 140 34 150Z M40 154 Q52 136 66 150 Q56 158 40 154Z" fill="#d8232a"/><circle cx="84" cy="152" r="10" fill="#ffd23f"/><path d="M76 150 L74 140 L80 146 L84 136 L88 146 L94 140 L92 150Z" fill="#f4b400"/>
  </g>
  <g class="wd-l"><rect x="9" y="22" width="51" height="150" rx="5" fill="#d29a64"/><rect x="16" y="30" width="37" height="62" rx="5" fill="none" stroke="#b07a4c" stroke-width="3"/>
    <rect x="16" y="102" width="37" height="62" rx="5" fill="none" stroke="#b07a4c" stroke-width="3"/><circle cx="53" cy="96" r="4" fill="#ffd23f"/>
    <ellipse cx="34.5" cy="61" rx="12" ry="22" fill="#cfeeff" stroke="#fff" stroke-width="2"/><path d="M28 50 Q31 44 36 42" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
  <g class="wd-r"><rect x="60" y="22" width="51" height="150" rx="5" fill="#d29a64"/><rect x="67" y="30" width="37" height="62" rx="5" fill="none" stroke="#b07a4c" stroke-width="3"/>
    <rect x="67" y="102" width="37" height="62" rx="5" fill="none" stroke="#b07a4c" stroke-width="3"/><circle cx="67" cy="96" r="4" fill="#ffd23f"/>
    <path d="M85.5 50 L78 60 H93Z" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/><circle cx="85.5" cy="47" r="2.6" fill="none" stroke="#fff" stroke-width="2"/></g>
  <path d="M58 140 Q50 150 56 160 Q64 156 60 146Z" fill="#ff5a8a" class="wd-sock"/>
</svg>`;
