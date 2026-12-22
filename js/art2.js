import { win, pane, door, personSVG, roofSnow, edgeSnow } from './art.js';
import { face, pic } from './pics.js';

// ============================================================
//  Mer grafik: husen efter foton, fordon, häst, tomater, flickan,
//  möbler inomhus (säng, lampa, hylla, korv, napp), vinden hos farmor.
// ============================================================

const T = '#fbfaf6'; // vita knutar/foder
const GLASS = `<linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8f0ff"/><stop offset="1" stop-color="#9fd2f5"/></linearGradient>`;
const WARM = `<radialGradient id="warm" cx=".5" cy=".55" r=".7"><stop offset="0" stop-color="#fff3c4"/><stop offset=".6" stop-color="#ffcf6e"/><stop offset="1" stop-color="#e59a3c"/></radialGradient>`;

// Linjer (takpannor / panel) inuti en form
const clipped = (id, shape, lines) => `<clipPath id="${id}"><path d="${shape}"/></clipPath><g clip-path="url(#${id})">${lines}</g>`;
const hLines = (x0, x1, y0, y1, step, col, op = .25, w = 2) => { let s = ''; for (let y = y0; y <= y1; y += step) s += `<path d="M${x0} ${y} H${x1}" stroke="${col}" stroke-width="${w}" opacity="${op}"/>`; return s; };
const vLines = (x0, x1, y0, y1, step, col, op = .1, w = 1.2) => { let s = ''; for (let x = x0; x <= x1; x += step) s += `<path d="M${x} ${y0} V${y1}" stroke="${col}" stroke-width="${w}" opacity="${op}"/>`; return s; };
// takpannor: rader + små vertikala skåror förskjutna varannan rad
const tileRows = (x0, x1, y0, y1, step, col) => {
  let s = '';
  for (let y = y0, r = 0; y <= y1; y += step, r++) {
    s += `<path d="M${x0} ${y} H${x1}" stroke="${col}" stroke-width="2.4" opacity=".35"/>`;
    for (let x = x0 + (r % 2) * 9; x < x1; x += 18) s += `<path d="M${x} ${y} v${step * .55}" stroke="${col}" stroke-width="1.4" opacity=".22"/>`;
  }
  return s;
};
// fönster med mörk karm (gula huset) och varmt ljus
const darkWin = (x, y, w, h, warm = false) => `<rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" rx="3" fill="${T}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#2d3036"/><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="1.5" fill="${warm ? 'url(#warm)' : 'url(#glass)'}"/><path d="M${x + w / 2} ${y + 4} V${y + h - 4} M${x + 4} ${y + h * .4} H${x + w - 4}" stroke="#2d3036" stroke-width="3"/><path d="M${x + 8} ${y + h - 8} L${x + 14} ${y + 8}" stroke="#fff" stroke-width="2.5" opacity=".45" stroke-linecap="round"/>${pane(x + 4, y + 4, w - 8, h - 8)}`;
// fönster med varmt sken och en lampa innanför
const warmWin = (x, y, w, h, lamps = [], panes = 2) => {
  let mull = ''; for (let i = 1; i < panes; i++) mull += `<path d="M${x + w * i / panes} ${y} V${y + h}" stroke="${T}" stroke-width="4"/>`;
  return `<rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 10}" rx="3" fill="${T}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#warm)"/>
    ${lamps.map(lx => `<circle cx="${lx}" cy="${y + h * .45}" r="${h * .32}" fill="#fff6c8" opacity=".55"/><path d="M${lx - 6} ${y + h * .38} H${lx + 6} L${lx + 9} ${y + h * .55} H${lx - 9}Z" fill="#fff1c9"/><path d="M${lx} ${y + h * .55} V${y + h}" stroke="#8a6a4a" stroke-width="2"/>`).join('')}
    <path d="M${x} ${y + h * .62} H${x + w}" stroke="#a7744a" stroke-width="3" opacity=".35"/>${mull}${pane(x, y, w, h)}`;
};
const bush = (x, y, w, h, c1, c2) => { let s = ''; const n = Math.max(2, Math.round(w / (h * .9))); for (let i = 0; i < n; i++) { const cx = x + (i + .5) * w / n; s += `<ellipse cx="${cx}" cy="${y + h * .55}" rx="${w / n * .62}" ry="${h * .55}" fill="${i % 2 ? c1 : c2}"/>`; } return s; };
const puffs = sx => `<g class="smoke" fill="#fff"><circle cx="${sx}" cy="0" r="7"/><circle cx="${sx + 6}" cy="-14" r="9"/><circle cx="${sx + 14}" cy="-30" r="11"/></g>`;

export function houseSVG(h) {
  const W = { redhouse: 540, bungalow: 660, gambrel: 620, gbg: 540, brick: 620, haunted: 520 }[h.style] || 520;
  let inner = '', smoke = null;
  const wall = h.wall, roof = h.roof, dc = h.door;
  switch (h.style) {
    // ---------- Mormor & morfar: högt rött trähus med frontgavel, solfjäder, balkong och farstukvist ----------
    case 'redhouse': {
      const mainRoof = 'M150 140 L222 54 H398 L470 140Z';
      inner = `
        <rect x="292" y="22" width="24" height="64" fill="#cfcac4"/><rect x="287" y="16" width="34" height="10" rx="3" fill="#a8a29b"/><rect x="296" y="8" width="16" height="10" rx="2" fill="#bdb7b0"/>
        <!-- flygel till vänster -->
        <rect x="24" y="236" width="150" height="96" fill="${wall}"/>${clipped('rh-a', 'M24 236 H174 V332 H24Z', vLines(30, 174, 236, 332, 10, '#000'))}
        <path d="M10 244 L50 200 H178 V244Z" fill="${roof}"/>${clipped('rh-ar', 'M10 244 L50 200 H178 V244Z', tileRows(0, 180, 206, 244, 9, '#000'))}${edgeSnow('M34 216 L50 200 H172', 9)}
        <path d="M10 244 H178" stroke="${T}" stroke-width="5"/>
        ${win(46, 262, 42, 42, false)}${win(110, 262, 42, 42, false)}
        <rect x="20" y="244" width="8" height="88" fill="${T}"/>
        <!-- huvudbyggnad -->
        <rect x="160" y="136" width="300" height="196" fill="${wall}"/>${clipped('rh-w', 'M160 136 H460 V332 H160Z', vLines(166, 460, 136, 332, 10, '#000'))}
        <path d="${mainRoof}" fill="${roof}"/>${clipped('rh-r', mainRoof, tileRows(140, 480, 62, 140, 9, '#000'))}${roofSnow(150, 222, 398, 470, 54, 140, 26, 5)}
        <path d="M232 94 h14 v10 h-14z" fill="#8f8a84"/>
        <path d="M150 140 H470" stroke="${T}" stroke-width="5" stroke-linecap="round"/>
        <!-- frontgavel -->
        <path d="M262 140 V98 L318 46 L374 98 V140Z" fill="${wall}"/>${clipped('rh-g', 'M262 140 V98 L318 46 L374 98 V140Z', vLines(266, 374, 46, 140, 10, '#000'))}
        <path d="M246 108 L318 38 L390 108" stroke="${roof}" stroke-width="14" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M256 104 L318 46 L380 104" stroke="${T}" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>${edgeSnow('M252 98 L318 34 L384 98', 9)}
        <g stroke="${T}" stroke-width="2.6" stroke-linecap="round">${[-62, -36, -12, 12, 36, 62].map(a => { const r = Math.PI * a / 180; return `<path d="M318 76 L${318 + Math.sin(r) * 22} ${76 - Math.cos(r) * 22}"/>`; }).join('')}</g>
        <path d="M296 76 Q318 66 340 76" stroke="${T}" stroke-width="3" fill="none"/><circle cx="318" cy="76" r="4" fill="${T}"/>
        <rect x="292" y="82" width="52" height="52" rx="3" fill="${T}"/>${win(297, 87, 42, 42, false)}
        <rect x="256" y="134" width="124" height="6" fill="${T}"/>
        <!-- knutar och mellanlist -->
        <rect x="154" y="138" width="11" height="194" rx="2" fill="${T}"/><rect x="455" y="138" width="11" height="194" rx="2" fill="${T}"/>
        <rect x="160" y="226" width="300" height="5" fill="${T}" opacity=".9"/>
        <!-- övervåning -->
        ${win(186, 150, 72, 56, false)}${win(282, 154, 42, 52, false)}${win(364, 150, 72, 56, false)}
        <!-- balkong -->
        <rect x="178" y="184" width="150" height="5" rx="2" fill="${T}"/>
        <g fill="${T}">${Array.from({ length: 15 }, (_, i) => `<rect x="${183 + i * 9.6}" y="188" width="4.4" height="23" rx="1.5"/><ellipse cx="${185.2 + i * 9.6}" cy="199" rx="3.6" ry="4.2"/>`).join('')}</g>
        <rect x="174" y="210" width="158" height="9" rx="2" fill="${T}"/><rect x="174" y="219" width="158" height="4" fill="#000" opacity=".12"/>
        <rect x="182" y="223" width="7" height="109" fill="${T}"/><rect x="317" y="223" width="7" height="109" fill="${T}"/>
        <!-- farstukvist med egen liten gavel -->
        <path d="M216 332 V270 L254 238 L292 270 V332Z" fill="${wall}"/>
        <path d="M206 274 L254 232 L302 274" stroke="${roof}" stroke-width="11" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M214 270 L254 238 L294 270" stroke="${T}" stroke-width="4.5" fill="none" stroke-linejoin="round"/>${edgeSnow('M212 266 L254 229 L296 266')}
        <path d="M244 262 Q254 254 264 262" stroke="${T}" stroke-width="2.5" fill="none"/>
        <rect x="212" y="270" width="6" height="62" fill="${T}"/><rect x="290" y="270" width="6" height="62" fill="${T}"/>
        ${door(237, 278, 34, 54, dc, `<rect x="241" y="288" width="26" height="16" rx="3" fill="#bfe6ff" opacity=".9"/>`)}
        <rect x="226" y="326" width="56" height="8" rx="3" fill="#a3a7ad"/>
        <!-- bottenvåning höger -->
        ${win(346, 252, 44, 48, false)}${win(404, 252, 40, 48, false)}
        <!-- höstbuskar -->
        ${bush(0, 300, 60, 34, '#d9822b', '#e9a03b')}${bush(424, 298, 110, 36, '#c8632a', '#e48b33')}${bush(150, 306, 50, 28, '#7f8f3a', '#9aa847')}`;
      smoke = [304, 8];
      break;
    }
    // ---------- Farmor & farfar: mörkgrått enplanshus med svart tegeltak, hög skorsten, takstege ----------
    case 'bungalow': {
      const rf = 'M18 200 L150 104 H510 L642 200Z';
      inner = `
        <rect x="278" y="44" width="30" height="72" fill="#3c424b"/><rect x="274" y="40" width="38" height="8" rx="2" fill="#2f343b"/><circle cx="293" cy="34" r="12" fill="#1f2126"/><rect x="288" y="40" width="10" height="6" fill="#1f2126"/>
        <path d="${rf}" fill="${roof}"/>${clipped('bg-r', rf, tileRows(10, 650, 112, 198, 10, '#000'))}
        <path d="M150 104 H510" stroke="#1d2025" stroke-width="5" stroke-linecap="round"/>${roofSnow(18, 150, 510, 642, 104, 200, 26, 6)}
        <rect x="276" y="108" width="34" height="14" fill="#3c424b"/>
        <g stroke="#c9ced6" stroke-width="3" stroke-linecap="round"><path d="M322 112 V196 M336 112 V196"/>${Array.from({ length: 8 }, (_, i) => `<path d="M322 ${118 + i * 10} H336"/>`).join('')}</g>
        <!-- takfönster: renoveringen på vinden lyser -->
        <path d="M430 132 H476 L480 168 H426Z" fill="#2a2d33"/><path d="M434 136 H472 L475 164 H431Z" fill="url(#warm)"/><path d="M453 136 V164" stroke="#2a2d33" stroke-width="3"/>
        <path d="M14 200 H646" stroke="#1d2025" stroke-width="7" stroke-linecap="round"/>
        <!-- väggar -->
        <rect x="40" y="203" width="580" height="117" fill="${wall}"/>${clipped('bg-w', 'M40 203 H620 V320 H40Z', hLines(40, 620, 210, 320, 8, '#000', .16, 1.4))}
        <rect x="40" y="203" width="230" height="12" fill="#000" opacity=".14"/>
        <g fill="${T}"><rect x="40" y="203" width="22" height="117"/></g>${clipped('bg-b', 'M40 203 H62 V320 H40Z', hLines(40, 62, 210, 320, 7, '#c9ccd2', 1, 1.2))}
        <path d="M46 203 V318 M614 203 V318" stroke="#2b2e34" stroke-width="3.5"/>
        <!-- vänster fönster med vita fönsterluckor -->
        <rect x="78" y="226" width="20" height="46" fill="${T}"/><rect x="162" y="226" width="20" height="46" fill="${T}"/>${clipped('bg-s', 'M78 226 h20 v46 h-20z M162 226 h20 v46 h-20z', hLines(78, 182, 229, 270, 4, '#9aa0a8', .9, 1.2))}
        ${warmWin(103, 230, 54, 38, [128], 1)}
        <!-- dörr med smala glasrutor -->
        ${door(214, 234, 36, 86, '#fbfbf8', `<rect x="220" y="232" width="5" height="70" rx="2" fill="#c9e4f3"/><rect x="241" y="232" width="5" height="70" rx="2" fill="#c9e4f3"/>`)}
        <path d="M186 320 Q232 312 278 320 L284 332 H180Z" fill="#f4f2ee"/><path d="M194 326 H270" stroke="#d8d4cc" stroke-width="2"/>
        <rect x="266" y="203" width="10" height="117" fill="${T}"/>
        <!-- spaljé -->
        <g stroke="${T}" stroke-width="2.6"><path d="M298 236 L328 288 M310 236 L336 280 M290 248 L314 288 M328 236 L298 288 M316 236 L290 280 M336 248 L312 288"/></g>
        <!-- stora fönstret med lampor -->
        ${warmWin(360, 218, 210, 64, [392, 540], 4)}
        <rect x="352" y="287" width="226" height="33" fill="${T}"/>${clipped('bg-p', 'M352 287 h226 v33 h-226z', hLines(352, 578, 292, 320, 6, '#d5d6d8', 1, 1.2))}
        <rect x="374" y="300" width="36" height="14" fill="#3a3f47"/><rect x="520" y="300" width="36" height="14" fill="#3a3f47"/>
        <rect x="40" y="320" width="580" height="12" fill="#e9e7e2"/>
        <!-- staket och häck -->
        <rect x="622" y="236" width="38" height="96" fill="${wall}"/>${hLines(622, 660, 242, 330, 9, '#000', .25, 2)}
        ${bush(0, 282, 196, 52, '#2f5d3a', '#386b43')}`;
      smoke = [293, 18];
      break;
    }
    // ---------- My & Dennis i Tyringe: gult hus med brutet (mansard) tak och vit balkong ----------
    case 'gambrel': {
      const rf = 'M14 224 L58 128 L138 100 H482 L562 128 L606 224Z';
      inner = `
        <path d="${rf}" fill="${roof}"/>${clipped('gm-r', rf, tileRows(0, 620, 108, 222, 10, '#000'))}
        <path d="M58 128 L138 100 H482 L562 128" stroke="#2b1f1c" stroke-width="4" fill="none" stroke-linejoin="round"/><path class="snowcap" d="M46 156 L58 127 L138 99 H482 L562 127 L574 156 Q558 142 540 152 Q520 136 500 146 Q480 124 458 134 Q436 118 414 126 H206 Q184 114 162 130 Q142 124 122 142 Q100 134 82 150 Q62 142 46 156Z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
        <!-- takfönster -->
        <path d="M512 150 h28 l3 22 h-34z" fill="#2a2d33"/><path d="M515 153 h22 l2 16 h-26z" fill="url(#warm)"/>
        <!-- mittparti (frontkupa) med tre fönster -->
        <rect x="206" y="104" width="208" height="120" fill="${wall}"/>${clipped('gm-c', 'M206 104 h208 v120 h-208z', vLines(210, 414, 104, 224, 9, '#000', .09))}
        <rect x="198" y="98" width="224" height="9" rx="2" fill="#2b1f1c"/>${edgeSnow('M203 97 H417', 8)}
        ${darkWin(232, 118, 36, 40, true)}${darkWin(292, 118, 36, 40)}${darkWin(352, 118, 36, 40, true)}
        <!-- väggar -->
        <rect x="32" y="222" width="556" height="96" fill="${wall}"/>${clipped('gm-w', 'M32 222 h556 v96 h-556z', vLines(36, 588, 222, 318, 9, '#000', .09))}
        <path d="M14 224 H606" stroke="${T}" stroke-width="5" stroke-linecap="round"/>
        <path d="M38 226 V316 M582 226 V316" stroke="#2b2e34" stroke-width="3.5"/>
        <!-- fönster med blomlådor -->
        ${[66, 120, 444, 498].map(x => darkWin(x, 240, 42, 48)).join('')}
        ${[[60, 116], [438, 116]].map(([x, w]) => `<rect x="${x}" y="296" width="${w}" height="12" rx="2" fill="${T}"/>${Array.from({ length: 10 }, (_, i) => `<circle cx="${x + 6 + i * 11.4}" cy="${293 - (i % 2) * 2}" r="4.6" fill="${['#b8433c', '#8f3a3a', '#d36a4a'][i % 3]}"/>`).join('')}<path d="M${x + 4} 294 H${x + w - 4}" stroke="#5a7a3a" stroke-width="3"/>`).join('')}
        <!-- veranda: balkong ovanpå, kolonner nere -->
        <rect x="216" y="226" width="188" height="92" fill="#e3d49a"/>
        ${door(292, 248, 36, 70, '#fbfbf8', `<rect x="298" y="256" width="24" height="12" rx="2" fill="#c9e4f3"/>`)}
        <rect x="200" y="156" width="220" height="7" rx="2" fill="${T}"/>
        <g fill="${T}">${Array.from({ length: 24 }, (_, i) => `<rect x="${204 + i * 8.9}" y="163" width="5.4" height="42"/>`).join('')}</g>
        <rect x="196" y="204" width="228" height="12" rx="2" fill="${T}"/><rect x="196" y="216" width="228" height="5" fill="#000" opacity=".1"/>
        ${[206, 268, 344, 406].map(x => `<rect x="${x}" y="154" width="9" height="${x === 268 || x === 344 ? 52 : 164}" rx="2" fill="${T}"/>`).join('')}
        <rect x="206" y="216" width="9" height="102" fill="${T}"/><rect x="406" y="216" width="9" height="102" fill="${T}"/>
        ${[[215, 268], [352, 406]].map(([a, b]) => `<rect x="${a}" y="262" width="${b - a}" height="5" fill="${T}"/><g fill="${T}">${Array.from({ length: Math.floor((b - a) / 8) }, (_, i) => `<rect x="${a + 3 + i * 8}" y="267" width="5" height="40"/>`).join('')}</g><rect x="${a}" y="304" width="${b - a}" height="5" fill="${T}"/>`).join('')}
        <path d="M280 318 h60 v6 h-60z M272 324 h76 v8 h-76z" fill="#cfcbc3"/>
        <rect x="32" y="318" width="556" height="14" fill="#9a968e"/>
        <!-- låg mur, häck och brevlåda -->
        ${bush(0, 290, 250, 40, '#7a6a3a', '#8b5f3a')}${bush(372, 290, 248, 40, '#8b5f3a', '#6f7a3e')}
        <rect x="0" y="324" width="262" height="10" fill="#b9b5ad"/><rect x="360" y="324" width="260" height="10" fill="#b9b5ad"/>
        <rect x="372" y="282" width="16" height="50" rx="3" fill="#24262b"/><rect x="368" y="278" width="24" height="8" rx="2" fill="#33363c"/>`;
      break;
    }
    // ---------- Göteborg: ljusgrått 1,5-planshus med rött tegeltak, glasveranda och stjärna i fönstret ----------
    case 'gbg': {
      const rf = 'M108 176 L160 74 H400 L452 176Z';
      inner = `
        <rect x="252" y="40" width="34" height="48" fill="#a93c30"/><rect x="247" y="34" width="44" height="10" rx="2" fill="#8a2f26"/><rect x="246" y="44" width="46" height="5" fill="#8a2f26" opacity=".6"/>
        <path d="${rf}" fill="${roof}"/>${clipped('gb-r', rf, tileRows(100, 460, 82, 176, 10, '#000'))}${roofSnow(108, 160, 400, 452, 74, 176, 28, 5)}
        <path d="M108 176 L160 74 M452 176 L400 74" stroke="${T}" stroke-width="5" stroke-linecap="round"/>
        <path d="M312 112 h30 l2 22 h-34z" fill="#2a2d33"/><path d="M315 115 h24 l1 16 h-26z" fill="url(#glass)"/>
        <path d="M104 176 H456" stroke="#3a3d44" stroke-width="5" stroke-linecap="round"/>
        <!-- glasveranda -->
        <rect x="14" y="218" width="112" height="84" fill="url(#warm)" opacity=".9"/>${pane(14, 234, 112, 68)}
        <g stroke="${T}" stroke-width="4">${[14, 42, 70, 98, 126].map(x => `<path d="M${x} 218 V302"/>`).join('')}<path d="M14 218 H126 M14 260 H126"/></g>
        <rect x="8" y="210" width="122" height="10" rx="2" fill="${T}"/>${edgeSnow('M13 209 H125', 8)}
        <g fill="#fff6a0">${Array.from({ length: 12 }, (_, i) => `<circle cx="${20 + i * 9.5}" cy="${226 + (i % 2) * 3}" r="2.4"/>`).join('')}</g>
        <rect x="14" y="302" width="112" height="30" fill="#b9bec4"/>${vLines(18, 126, 302, 332, 8, '#000', .12)}
        <!-- huvudvägg -->
        <rect x="118" y="178" width="326" height="128" fill="${wall}"/>${clipped('gb-w', 'M118 178 h326 v128 h-326z', vLines(122, 444, 178, 306, 9, '#000', .12))}
        <rect x="112" y="178" width="8" height="128" fill="${T}"/><rect x="442" y="178" width="8" height="128" fill="${T}"/>
        <rect x="118" y="306" width="326" height="26" fill="#8f8c86"/>
        <!-- stora fönstret med adventsstjärna -->
        <rect x="174" y="200" width="104" height="66" fill="${T}"/><rect x="180" y="206" width="92" height="54" fill="url(#warm)"/>
        <path d="M180 262 H272" stroke="#a7744a" stroke-width="3" opacity=".3"/>
        <path d="M226 206 V214" stroke="#fff" stroke-width="1.5"/>
        <g transform="translate(226 228)"><circle r="14" fill="#fff8d6" opacity=".7"/><path d="${Array.from({ length: 14 }, (_, i) => { const r = i % 2 ? 4.5 : 11, a = -Math.PI / 2 + i * Math.PI / 7; return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join(' ')}Z" fill="#fffdf3" stroke="#f1e3b0" stroke-width="1"/></g>
        <path d="M198 260 v-10 h10 v10 M246 260 v-8 h12 v8" fill="#5f8a5a"/>${pane(180, 206, 92, 54)}
        <rect x="170" y="196" width="112" height="6" fill="#33363c"/>
        <!-- stuprör -->
        <path d="M318 180 V306" stroke="#26292e" stroke-width="5" stroke-linecap="round"/>
        <!-- entré med litet tak, krans, lampa och trappa -->
        <path d="M334 210 L370 186 L406 210Z" fill="${wall}"/>
        <path d="M326 212 L370 182 L414 212" stroke="#8e939a" stroke-width="9" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M334 210 L370 188 L406 210" stroke="${T}" stroke-width="3.5" fill="none" stroke-linejoin="round"/>${edgeSnow('M330 206 L370 178 L410 206')}
        <rect x="336" y="210" width="5" height="76" fill="${T}"/><rect x="399" y="210" width="5" height="76" fill="${T}"/>
        ${door(354, 222, 32, 62, '#f7f2e4', `<circle cx="370" cy="240" r="8" fill="none" stroke="#3f6b45" stroke-width="4"/><circle cx="370" cy="248" r="2" fill="#c0392b"/>`)}
        <circle cx="344" cy="232" r="10" fill="#fff3b0" opacity=".6"/><rect x="341" y="226" width="7" height="10" rx="2" fill="#2a2d33"/><rect x="342" y="228" width="5" height="6" fill="#ffe08a"/>
        ${[0, 1, 2, 3, 4].map(i => `<rect x="${346 - i * 5}" y="${286 + i * 9.4}" width="${48 + i * 10}" height="9.4" fill="${i % 2 ? '#7f7b75' : '#8c8882'}"/>`).join('')}
        ${[[334, -1], [406, 1]].map(([x, d]) => `<path d="M${x} 270 L${x + d * 26} 326" stroke="${T}" stroke-width="4.5" stroke-linecap="round"/><path d="M${x} 284 L${x + d * 26} 332" stroke="${T}" stroke-width="2.5"/>${[0, 1, 2, 3].map(i => `<path d="M${x + d * (4 + i * 6.5)} ${276 + i * 14} V${288 + i * 13}" stroke="${T}" stroke-width="2.4"/>`).join('')}`).join('')}
        <!-- buskar -->
        ${bush(420, 276, 120, 56, '#4f7f46', '#5e8d4f')}${bush(120, 304, 52, 28, '#6b7f4a', '#7f9152')}`;
      smoke = [269, 30];
      break;
    }
    // ---------- Josefin & Jonatan: vitt tegelhus med mörkt tak, inglasad farstukvist med repräcke, grön dörr, nr 7 (efter foto) ----------
    case 'brick': {
      const rf = 'M8 184 L92 84 H528 L612 184Z', gr = '#2f4b34';
      const yew = (cx, w, hgt, id) => {
        const top = 324 - hgt;
        const dots = [[-.22, .25], [.18, .4], [-.12, .62], [.2, .8], [-.2, .88], [.02, .12]].map(([dx, dy]) => `<circle cx="${cx + dx * w}" cy="${top + dy * hgt}" r="${w * .09}" fill="#46684a" opacity=".75"/>`).join('');
        return `<path d="M${cx - w / 2} 326 Q${cx - w / 2 - 5} ${top + hgt * .4} ${cx - w / 2 + 10} ${top + 24} Q${cx} ${top - 10} ${cx + w / 2 - 10} ${top + 24} Q${cx + w / 2 + 5} ${top + hgt * .4} ${cx + w / 2} 326Z" fill="${gr}"/>
          <path d="M${cx - w * .28} 320 Q${cx - w * .4} ${top + hgt * .5} ${cx - w * .16} ${top + 20}" stroke="#5a7d58" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".55"/>${dots}`;
      };
      const rope = `<path d="M38 286 Q69 298 100 286 Q134 298 168 286 Q203 298 238 286 Q269 298 300 286" stroke="#dcc9a0" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
      const posts = [34, 100, 168, 238, 300].map(x => `<rect x="${x - 4}" y="272" width="8" height="52" rx="3" fill="#8b7765"/><rect x="${x - 4}" y="272" width="8" height="5" rx="2" fill="#a8927d"/>`).join('');
      const twig = [[250, 240], [266, 220], [300, 224], [318, 246], [246, 264], [320, 268], [282, 214]];
      const tree = twig.map(([x, y]) => `<path d="M282 290 Q${(282 + x) / 2 + (y % 3) * 3} ${(290 + y) / 2} ${x} ${y}" stroke="#6b4a3a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${x} ${y} l-6 -6 M${x} ${y} l6 -5" stroke="#6b4a3a" stroke-width="1.6" stroke-linecap="round"/>`).join('')
        + twig.map(([x, y], i) => `<circle cx="${x + (i % 2 ? 5 : -5)}" cy="${y - 5}" r="3.6" fill="${i % 2 ? '#a65a3a' : '#c27a4a'}" opacity=".8"/>`).join('');
      inner = `
        <path d="${rf}" fill="${roof}"/>${clipped('br-r', rf, tileRows(0, 620, 90, 184, 9, '#fff'))}
        <path d="M92 84 H528" stroke="#2a2d33" stroke-width="6" stroke-linecap="round"/>
        <path d="M30 168 L104 98" stroke="#fff" stroke-width="3" opacity=".12" stroke-linecap="round"/>${roofSnow(8, 92, 528, 612, 84, 184, 26, 6)}
        <path d="M4 187 H616" stroke="${T}" stroke-width="8" stroke-linecap="round"/>
        <!-- väggar: vit tegel -->
        <rect x="36" y="190" width="548" height="132" fill="${wall}"/>${clipped('br-w', 'M36 190 H584 V322 H36Z', hLines(36, 584, 198, 322, 9, '#a9a59c', .5, 1.2) + vLines(40, 584, 198, 322, 22, '#a9a59c', .22, 1))}
        <rect x="36" y="312" width="548" height="12" fill="#d9d8d2"/>
        <rect x="24" y="186" width="14" height="138" rx="3" fill="#3a4350"/><rect x="582" y="186" width="14" height="138" rx="3" fill="#3a4350"/>
        <rect x="40" y="186" width="6" height="40" fill="${T}"/><path d="M48 190 V228" stroke="#c9ccd2" stroke-width="3" stroke-linecap="round"/>
        <!-- farstukvisten: mörk nisch -->
        <rect x="100" y="200" width="198" height="112" fill="#39424f"/><rect x="100" y="200" width="198" height="10" fill="#2a313b"/>
        <path d="M110 214 H290 M110 224 H290" stroke="#454f5d" stroke-width="2" opacity=".8"/>
        <!-- vit adirondackstol -->
        <path d="M110 306 L118 262 Q130 254 142 258 L148 292 L136 294 L138 306Z" fill="#fff" stroke="#d3d8df" stroke-width="2" stroke-linejoin="round"/>
        <path d="M120 266 L126 300 M128 262 L134 298 M136 260 L141 296" stroke="#d3d8df" stroke-width="1.6"/><rect x="108" y="288" width="40" height="7" rx="3" fill="#fff" stroke="#d3d8df" stroke-width="1.6"/>
        <!-- utesoffa -->
        <rect x="166" y="250" width="116" height="26" rx="8" fill="#3e444d"/><rect x="162" y="268" width="124" height="30" rx="8" fill="#4d535d"/><rect x="170" y="296" width="8" height="10" fill="#2a2d33"/><rect x="270" y="296" width="8" height="10" fill="#2a2d33"/>
        <path d="M204 252 V296 M244 252 V296" stroke="#3a3f47" stroke-width="2.4"/>
        <rect x="222" y="258" width="24" height="20" rx="5" fill="#f3d27a"/>
        <!-- trädäck -->
        <rect x="24" y="306" width="282" height="18" rx="3" fill="#b98a5e"/><path d="M24 312 H306 M24 318 H306" stroke="#8f663f" stroke-width="1.6" opacity=".6"/>
        ${posts}${rope}
        <!-- dörrnischen -->
        <rect x="306" y="196" width="102" height="126" fill="${T}"/>${clipped('br-n', 'M306 196 H408 V322 H306Z', hLines(306, 408, 204, 322, 9, '#a9a59c', .4, 1.2))}
        <rect x="306" y="196" width="102" height="9" fill="#e7e5df"/>
        ${door(322, 236, 44, 86, '#4d6a3c', `<path d="M330 242 V312 M338 242 V312 M346 242 V312 M354 242 V312" stroke="#2f4224" stroke-width="2" opacity=".5"/><circle cx="344" cy="262" r="10" fill="none" stroke="#5f8a52" stroke-width="5"/><circle cx="337" cy="256" r="2.6" fill="#c0392b"/><circle cx="351" cy="268" r="2.6" fill="#c0392b"/><circle cx="344" cy="252" r="2.4" fill="#f4f0e4"/>`)}
        <rect x="384" y="238" width="14" height="74" rx="2" fill="#2a2d33"/><rect x="386" y="240" width="10" height="70" fill="#cdd9dc"/><path d="M386 300 L396 244" stroke="#fff" stroke-width="2" opacity=".6"/>
        <rect x="398" y="246" width="14" height="4" rx="1" fill="#2a2d33"/><path d="M400 250 H410 V262 Q405 266 400 262Z" fill="#2a2d33"/><path d="M402 252 H408 V260 Q405 262 402 260Z" fill="#ffe08a"/><circle cx="405" cy="258" r="12" fill="#fff3b0" opacity=".25"/>
        <text x="426" y="274" font-family="ui-rounded,system-ui,sans-serif" font-size="26" font-weight="700" fill="#77767a">7</text>
        <rect x="314" y="322" width="70" height="5" rx="2" fill="#aeb3ba"/><rect x="310" y="327" width="78" height="6" rx="2" fill="#9ca1a9"/>
        <rect x="326" y="316" width="36" height="6" rx="2" fill="#a47a4e"/>
        <!-- liten snögubbe vid dörren -->
        <circle cx="404" cy="324" r="7" fill="#fff" stroke="#e1e5ea" stroke-width="1.4"/><circle cx="404" cy="312" r="5" fill="#fff" stroke="#e1e5ea" stroke-width="1.4"/><circle cx="402.4" cy="311" r=".9" fill="#222"/><circle cx="405.6" cy="311" r=".9" fill="#222"/><path d="M404 312.6 L408 313.6" stroke="#ff8a1e" stroke-width="1.6" stroke-linecap="round"/><path d="M399 316 H409" stroke="#c43b3b" stroke-width="2" stroke-linecap="round"/>
        <!-- fönstret -->
        <rect x="440" y="228" width="84" height="66" rx="3" fill="${T}" opacity=".0"/>
        <rect x="446" y="232" width="74" height="58" rx="3" fill="#3f454e"/><rect x="451" y="237" width="64" height="48" rx="2" fill="url(#glass)"/>${pane(451, 237, 64, 48)}
        <path d="M451 237 Q472 268 462 285 H451Z" fill="#e6d2ad" opacity=".9"/><path d="M515 237 Q500 262 506 285 H515Z" fill="#e6d2ad" opacity=".9"/>
        <path d="M458 280 L466 241" stroke="#fff" stroke-width="2.6" opacity=".4" stroke-linecap="round"/>
        <rect x="442" y="290" width="82" height="6" rx="2" fill="${T}"/>
        <!-- buskar och träd -->
        <path d="M282 324 Q281 304 283 288" stroke="#6b4a3a" stroke-width="6" stroke-linecap="round" fill="none"/>${tree}
        ${yew(226, 68, 136)}${yew(546, 58, 158)}
        <ellipse cx="404" cy="332" rx="0" ry="0" fill="none"/>`;
      break;
    }
    // ---------- Spökhuset: sneda väggar, torn, glödande fönster med spöken i ----------
    case 'haunted': {
      const ghostIn = (cx, cy, k = 1, tint = '#fff') => `<g transform="translate(${cx} ${cy}) scale(${k})"><path d="M-11 12 V-4 Q-11 -17 0 -17 Q11 -17 11 -4 V12 Q8 7 5.5 12 Q2.7 7 0 12 Q-2.7 7 -5.5 12 Q-8 7 -11 12Z" fill="${tint}"/><ellipse cx="-4.2" cy="-6" rx="2.2" ry="3" fill="#2a2038"/><ellipse cx="4.2" cy="-6" rx="2.2" ry="3" fill="#2a2038"/><ellipse cx="0" cy="1" rx="2" ry="2.6" fill="#7a2f4a"/><ellipse cx="-7" cy="-1.5" rx="2.2" ry="1.4" fill="#ff9db4" opacity=".7"/><ellipse cx="7" cy="-1.5" rx="2.2" ry="1.4" fill="#ff9db4" opacity=".7"/></g>`;
      const archWin = (x, y, w, h, ghosts, id) => {
        const r = w / 2, shape = `M${x} ${y + h} V${y + r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h}Z`;
        return `<path d="M${x - 6} ${y + h + 4} V${y + r} A${r + 6} ${r + 6} 0 0 1 ${x + w + 6} ${y + r} V${y + h + 4}Z" fill="#2a2038"/>
          <path d="${shape}" fill="url(#warm)"/><clipPath id="${id}"><path d="${shape}"/></clipPath><g clip-path="url(#${id})">${pane(x, y, w, h, ghosts)}</g>
          <path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h * .5} H${x + w}" stroke="#2a2038" stroke-width="4"/>
          <rect x="${x - 9}" y="${y + h + 2}" width="${w + 18}" height="7" rx="3" fill="#2a2038"/>`;
      };
      const bat = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 0 Q6 -9 12 -2 Q16 -6 20 -2 Q24 -6 28 -2 Q34 -9 40 0 Q33 -1 30 4 Q26 1 20 5 Q14 1 10 4 Q7 -1 0 0Z" fill="#1d1630"/>`;
      const hy = 'M64 332 L68 154 L388 142 L394 332Z', rf = 'M40 166 L222 38 L412 150Z';
      inner = `
        <!-- moln -->
        <g fill="#7c6a9e" opacity=".85"><ellipse cx="440" cy="46" rx="34" ry="12"/><ellipse cx="462" cy="38" rx="22" ry="12"/><ellipse cx="420" cy="42" rx="18" ry="9"/></g>
        <path d="M444 50 L436 64 H444 L438 80" stroke="#ffe066" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        ${bat(40, 52)}${bat(486, 112, .8)}${bat(120, 28, .7)}
        <!-- torn -->
        <rect x="384" y="106" width="96" height="226" fill="#3e3260"/>${clipped('hh-t', 'M384 106 H480 V332 H384Z', vLines(390, 480, 106, 332, 10, '#000', .16))}
        <path d="M372 110 L432 22 L492 110Z" fill="${roof}" stroke="${roof}" stroke-width="10" stroke-linejoin="round"/>${clipped('hh-tr', 'M372 110 L432 22 L492 110Z', tileRows(360, 500, 34, 110, 9, '#fff'))}${roofSnow(372, 432, 432, 492, 22, 110, 34, 10)}
        <path d="M432 24 V4" stroke="#2a2038" stroke-width="3"/><path d="M432 4 L452 10 L432 16Z" fill="#ff7aa2"/>
        ${archWin(412, 140, 40, 56, ghostIn(432, 190, 1.7, '#d8ecff'), 'hh-w3')}
        <circle cx="432" cy="244" r="15" fill="#2a2038"/><circle cx="432" cy="244" r="11" fill="url(#warm)"/>${ghostIn(432, 249, .75)}<path d="M432 233 V255 M421 244 H443" stroke="#2a2038" stroke-width="2.4"/>
        <!-- huset -->
        <path d="${hy}" fill="${wall}"/>${clipped('hh-b', hy, vLines(72, 392, 142, 332, 12, '#000', .16, 1.4))}
        <path d="M64 306 L392 306" stroke="#000" stroke-width="10" opacity=".08"/>
        <path d="${rf}" fill="${roof}" stroke="${roof}" stroke-width="12" stroke-linejoin="round"/>${clipped('hh-r', rf, tileRows(30, 420, 46, 160, 9, '#fff'))}
        <path d="M222 42 L412 148" stroke="#6b5b8a" stroke-width="3" opacity=".6" stroke-linecap="round"/>${roofSnow(40, 222, 222, 412, 38, 158, 36, 12)}
        <circle cx="228" cy="104" r="23" fill="#2a2038"/><circle cx="228" cy="104" r="18" fill="url(#warm)"/>${ghostIn(228, 110, 1.05, '#ffd9ec')}<path d="M228 86 V122 M210 104 H246" stroke="#2a2038" stroke-width="3.4"/>
        <rect x="40" y="154" width="372" height="10" rx="4" fill="#2a2038" transform="rotate(-1.6 226 159)"/>
        ${archWin(92, 190, 58, 76, ghostIn(121, 258, 2.4), 'hh-w1')}
        ${archWin(296, 190, 58, 76, ghostIn(325, 258, 2.1, '#cfe8ff') + ghostIn(350, 262, 1.2, '#ffd9ec'), 'hh-w2')}
        <!-- sneda fönsterluckor -->
        <g fill="#2a2038"><path d="M70 190 L88 196 V262 L68 268Z"/><path d="M376 196 L360 192 V264 L378 268Z"/></g>
        ${door(200, 246, 44, 86, '#2b2040', `<path d="M210 250 V318 M222 250 V318 M234 250 V318" stroke="#150f22" stroke-width="2" opacity=".5"/><circle cx="222" cy="268" r="9" fill="url(#warm)"/><circle cx="222" cy="268" r="9" fill="none" stroke="#6b5b8a" stroke-width="3"/>`)}
        <rect x="180" y="326" width="84" height="8" rx="3" fill="#6b5b8a"/>
        <!-- spindelväv -->
        <g stroke="#fff" stroke-width="1.4" fill="none" opacity=".75"><path d="M70 160 L112 160 M70 160 L70 204 M70 160 L100 190"/><path d="M82 160 Q82 176 70 180 M98 160 Q96 186 70 194 M112 160 Q108 196 70 206" /></g>
        <!-- pumpa -->
        <ellipse cx="294" cy="322" rx="19" ry="14" fill="#ff8a1e"/><path d="M286 311 Q280 322 286 334 M294 308 Q290 322 294 336 M302 311 Q308 322 302 334" stroke="#d96a0a" stroke-width="2" fill="none"/><path d="M294 308 Q294 300 300 298" stroke="#4f8a3a" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        <path d="M285 318 L290 322 L283 322Z M303 318 L298 322 L305 322Z M286 328 Q294 334 302 328 L299 326 L296 329 L294 326 L292 329 L289 326Z" fill="#ffe066"/>
        <!-- gravstenar och spökträd -->
        <path d="M418 332 V300 Q418 288 430 288 Q442 288 442 300 V332Z" fill="#aeb3c0"/><path d="M430 296 V312 M424 302 H436" stroke="#7d8394" stroke-width="3" stroke-linecap="round"/>
        <path d="M28 332 V306 Q28 296 38 296 Q48 296 48 306 V332Z" fill="#9ea4b4"/><path d="M34 308 H42" stroke="#7d8394" stroke-width="3" stroke-linecap="round"/>
        <path d="M488 332 Q484 290 496 260 M487.5 296 Q506 284 514 270 M486.5 312 Q474 300 470 286" stroke="#3a2a4a" stroke-width="6" fill="none" stroke-linecap="round"/>`;
      break;
    }
  }
  const sh = `<ellipse cx="${W / 2}" cy="334" rx="${W / 2 - 8}" ry="9" fill="rgba(0,0,0,.14)"/>`;
  const sm = smoke ? `<g transform="translate(0 ${smoke[1]})">${puffs(smoke[0])}</g>` : '';
  return `<svg class="house-svg" viewBox="0 0 ${W} 340" xmlns="http://www.w3.org/2000/svg"><defs>${GLASS}${WARM}</defs>${sh}${inner}${sm}</svg>`;
}

// ---------- Pool (egen sak vid farmors hus, djuren kan bada) ----------
export function poolSVG() {
  return `<svg viewBox="352 268 242 72" xmlns="http://www.w3.org/2000/svg">
    <path d="M398 292 H548 L586 334 H360Z" fill="#efe9dd" stroke="#efe9dd" stroke-width="8" stroke-linejoin="round"/>
    <path d="M398 292 H548 L586 334 H360Z" fill="none" stroke="#d6cfbf" stroke-width="2" stroke-linejoin="round" transform="translate(0 4)" opacity=".7"/>
    <path d="M406 300 H540 L568 327 H380Z" fill="#46bfe8"/><path d="M406 300 H540 L546 306 H400Z" fill="#7fd9f3"/>
    <path d="M406 300 H540 L568 327 H380Z" fill="none" stroke="#2fa7d2" stroke-width="2.5" stroke-linejoin="round"/>
    <g class="ripples"><path d="M412 308 q8 -4 16 0 t16 0 t16 0 M470 322 q10 -4 20 0 t20 0 t20 0 M404 322 q8 -3 16 0 t16 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/></g>
    <g class="ring"><ellipse cx="478" cy="314" rx="15" ry="6" fill="none" stroke="#ff6b8b" stroke-width="7"/><ellipse cx="478" cy="314" rx="15" ry="6" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="7 8.7"/></g>
    <path d="M557 300 Q551 288 559 288 Q564 290 562 300 M567 303 Q561 291 569 291 Q574 293 572 303 M555 297 H575" stroke="#c9ced6" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  </svg>`;
}

// ---------- Rund pool (Hannahs hus) ----------
export function poolRoundSVG() {
  return `<svg viewBox="0 0 220 80" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="110" cy="46" rx="104" ry="32" fill="#efe9dd"/><ellipse cx="110" cy="50" rx="104" ry="30" fill="#d6cfbf" opacity=".55"/>
    <ellipse cx="110" cy="44" rx="92" ry="26" fill="#46bfe8"/><ellipse cx="110" cy="40" rx="92" ry="20" fill="#7fd9f3" opacity=".8"/>
    <ellipse cx="110" cy="44" rx="92" ry="26" fill="none" stroke="#2fa7d2" stroke-width="3"/>
    <g class="ripples"><path d="M54 48 q8 -4 16 0 t16 0 M120 56 q10 -4 20 0 t20 0 M80 36 q8 -3 16 0 t16 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".6"/></g>
    <g class="ring"><ellipse cx="150" cy="44" rx="15" ry="6" fill="none" stroke="#ffd23f" stroke-width="7"/><ellipse cx="150" cy="44" rx="15" ry="6" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="7 8.7"/></g>
    <path d="M186 40 Q180 24 190 24 Q196 26 194 40 M198 44 Q192 28 202 28 Q207 30 205 44 M184 36 H206" stroke="#c9ced6" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  </svg>`;
}

// ---------- Ortsskylt ----------
export function placeSignSVG(name) {
  const w = Math.max(120, name.length * 15 + 30);
  return `<svg viewBox="0 0 ${w} 150" xmlns="http://www.w3.org/2000/svg"><rect x="${w / 2 - 4}" y="40" width="8" height="110" rx="3" fill="#8a8f98"/>
    <rect x="4" y="6" width="${w - 8}" height="46" rx="8" fill="#2f6fb8" stroke="#fff" stroke-width="4"/>
    <text x="${w / 2}" y="38" text-anchor="middle" font-family="ui-rounded, system-ui, sans-serif" font-weight="800" font-size="24" fill="#fff">${name}</text></svg>`;
}

// ---------- Häst (från sidan, vänd åt höger) ----------
export function horseSVG() {
  return `<svg viewBox="0 0 180 150" xmlns="http://www.w3.org/2000/svg"><ellipse cx="86" cy="146" rx="64" ry="4" fill="rgba(0,0,0,.14)"/>
    <path d="M34 70 Q14 74 12 108 Q18 96 24 92 Q22 104 26 112 Q30 92 38 82Z" fill="#4a2e1e"/>
    <g fill="#8a5232"><rect x="40" y="92" width="14" height="48" rx="6"/><rect x="60" y="94" width="14" height="46" rx="6"/><rect x="104" y="94" width="14" height="46" rx="6"/><rect x="122" y="92" width="14" height="48" rx="6"/></g>
    <g fill="#3a2a22"><rect x="40" y="134" width="14" height="8" rx="3"/><rect x="60" y="134" width="14" height="8" rx="3"/><rect x="104" y="134" width="14" height="8" rx="3"/><rect x="122" y="134" width="14" height="8" rx="3"/></g>
    <g fill="#fff"><rect x="60" y="126" width="14" height="8"/><rect x="122" y="126" width="14" height="8"/></g>
    <rect x="30" y="58" width="116" height="50" rx="25" fill="#a8683f"/>
    <path d="M118 74 Q128 38 146 22 L162 32 Q150 56 142 84Z" fill="#a8683f"/>
    <path d="M140 22 Q158 12 172 30 Q178 44 172 52 Q164 58 156 50 Q150 38 140 30Z" fill="#a8683f"/>
    <ellipse cx="168" cy="48" rx="9" ry="7.5" fill="#c99a78"/><circle cx="170" cy="46" r="1.7" fill="#4a2e1e"/>
    <path d="M148 18 L146 6 L156 16Z" fill="#a8683f"/><path d="M149 15 L148 9 L153 14Z" fill="#e0b090"/>
    <path d="M142 18 Q130 26 126 44 Q122 60 116 70 Q130 60 136 46 Q140 34 150 24Z" fill="#4a2e1e"/>
    <path d="M150 26 Q154 20 160 22" stroke="#4a2e1e" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="156" cy="32" r="3" fill="#1d1b1f"/><circle cx="157" cy="31" r="1" fill="#fff"/>
    <path d="M162 26 l6 4 -7 2z" fill="#fff"/>
    <ellipse cx="70" cy="74" rx="16" ry="8" fill="#fff" opacity=".12"/></svg>`;
}

// ---------- Tomatplanta i odlingslåda (tomaterna plockas som äpplen) ----------
export function tomatoSVG() {
  const t = [[30, 58], [52, 40], [74, 62], [90, 44], [44, 82], [82, 86]];
  return `<svg viewBox="0 0 120 150" xmlns="http://www.w3.org/2000/svg">
    <path d="M26 128 V20 M60 128 V12 M94 128 V22" stroke="#b08458" stroke-width="4" stroke-linecap="round"/>
    <path d="M26 120 Q14 90 30 70 Q46 50 34 28 M60 120 Q76 96 58 72 Q42 50 62 22 M94 120 Q108 92 90 70 Q76 52 92 30" stroke="#3f8f4a" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <g fill="#4aa85a">${[[18, 96], [38, 64], [22, 40], [70, 92], [48, 58], [70, 30], [104, 96], [80, 60], [100, 38], [56, 108]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="6.5" transform="rotate(${i % 2 ? 30 : -30} ${x} ${y})"/>`).join('')}</g>
    ${t.map(([x, y]) => `<g class="tapple" data-fruit="tomato"><circle cx="${x}" cy="${y}" r="13" fill="transparent"/><circle class="ap" cx="${x}" cy="${y}" r="8.5" fill="#e8402f"/><circle cx="${x - 3}" cy="${y - 3}" r="2.2" fill="#fff" opacity=".5"/><path d="M${x - 5} ${y - 8} l5 3 l5 -3 l-3 4 l3 3 l-5 -2 l-5 2 l3 -3z" fill="#2f7d3a"/></g>`).join('')}
    <rect x="6" y="122" width="108" height="26" rx="5" fill="#9b6b4a"/><path d="M6 134 H114" stroke="#7a5236" stroke-width="2"/><rect x="2" y="118" width="116" height="8" rx="3" fill="#b4825a"/>
  </svg>`;
}
export const TOMATO = '<svg viewBox="0 0 24 24"><circle cx="12" cy="13.5" r="9.5" fill="#e8402f"/><circle cx="8.5" cy="10.5" r="2.4" fill="#fff" opacity=".5"/><path d="M6.5 5.5 l5.5 3 l5.5 -3 l-3 4 l3 2.5 l-5.5 -1.5 l-5.5 1.5 l3 -2.5z" fill="#2f7d3a"/></svg>';

// ---------- Bajs (försvinner när man trycker) ----------
export const poopSVG = () => `<svg viewBox="0 0 60 50" xmlns="http://www.w3.org/2000/svg"><ellipse cx="30" cy="47" rx="24" ry="3" fill="rgba(0,0,0,.15)"/>
  <path d="M8 44 Q4 34 16 32 Q12 22 24 20 Q22 8 32 6 Q36 14 40 18 Q50 20 46 30 Q58 32 52 44Z" fill="#7a4a2a"/>
  <path d="M14 36 Q30 40 46 34 M20 26 Q30 29 40 25" stroke="#5c3520" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <circle cx="24" cy="30" r="3.4" fill="#fff"/><circle cx="36" cy="30" r="3.4" fill="#fff"/><circle cx="24.6" cy="30.6" r="1.6" fill="#222"/><circle cx="36.6" cy="30.6" r="1.6" fill="#222"/>
  <path d="M25 37 Q30 40 35 37" stroke="#3a2214" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;

// ---------- Fordon som kör förbi (sedda från sidan, vända åt höger) ----------
const wheel = (cx, cy, r, hub) => `<g class="wh" style="transform-origin:${cx}px ${cy}px"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#23252b"/>${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return `<path d="M${cx + Math.cos(a) * r * .82} ${cy + Math.sin(a) * r * .82} L${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}" stroke="#3a3d45" stroke-width="${r * .18}"/>`; }).join('')}<circle cx="${cx}" cy="${cy}" r="${r * .55}" fill="${hub}"/><path d="M${cx - r * .5} ${cy} H${cx + r * .5} M${cx} ${cy - r * .5} V${cy + r * .5}" stroke="${hub === '#ffd23f' ? '#e0a800' : '#9aa0aa'}" stroke-width="${r * .12}"/><circle cx="${cx}" cy="${cy}" r="${r * .16}" fill="#6b6f78"/></g>`;
const driver = (p, x, y, s, skin) => `${personSVG(p, { head: 'upper', attrs: `x="${x}" y="${y}" width="${s * 1.3}" height="${s * 1.3 * 112 / 92}"` })}
  <g class="drv-arm" style="transform-origin:${x + s * 1.0}px ${y + s * 1.15}px"><path d="M${x + s * 1.0} ${y + s * 1.15} Q${x + s * 1.3} ${y + s * 1.0} ${x + s * 1.34} ${y + s * .62}" stroke="${p.shirt || '#4d6a80'}" stroke-width="${s * .17}" fill="none" stroke-linecap="round"/><circle cx="${x + s * 1.35}" cy="${y + s * .55}" r="${s * .11}" fill="${skin}"/></g>`;

export function tractorSVG(p) {
  return `<svg viewBox="0 0 210 150" xmlns="http://www.w3.org/2000/svg" overflow="visible"><ellipse cx="105" cy="146" rx="96" ry="4" fill="rgba(0,0,0,.15)"/>
    <rect x="150" y="36" width="7" height="40" rx="3" fill="#3a3d45"/><rect x="147" y="32" width="13" height="6" rx="2" fill="#2b2d33"/>
    <rect x="24" y="12" width="84" height="10" rx="4" fill="#2f8f3f"/>
    <rect x="30" y="20" width="72" height="80" rx="4" fill="#cfeaf7" opacity=".6"/>
    ${driver(p, 44, 22, 40, p.skin)}
    <path d="M30 20 V100 M102 20 V100" stroke="#2f8f3f" stroke-width="7"/>
    <rect x="96" y="70" width="98" height="38" rx="10" fill="#3fa34d"/><rect x="186" y="74" width="10" height="30" rx="3" fill="#2b2d33"/>
    <path d="M100 78 H182" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/>
    <rect x="26" y="88" width="80" height="24" rx="6" fill="#3fa34d"/>
    <path d="M22 110 Q22 74 64 74 Q106 74 106 110" fill="none" stroke="#2f8f3f" stroke-width="10"/>
    ${wheel(64, 111, 33, '#ffd23f')}${wheel(170, 124, 20, '#ffd23f')}
    <path d="M150 104 Q170 94 190 104" fill="none" stroke="#2f8f3f" stroke-width="7"/></svg>`;
}
export function truckSVG(p) {
  return `<svg viewBox="0 0 260 150" xmlns="http://www.w3.org/2000/svg" overflow="visible"><ellipse cx="130" cy="146" rx="118" ry="4" fill="rgba(0,0,0,.15)"/>
    <rect x="6" y="28" width="144" height="84" rx="7" fill="#e8503a"/><rect x="6" y="56" width="144" height="10" fill="#fff" opacity=".85"/>
    <path d="M20 28 V112 M50 28 V112 M80 28 V112 M110 28 V112 M140 28 V112" stroke="#c43e2b" stroke-width="3" opacity=".6"/>
    <rect x="6" y="108" width="236" height="12" rx="4" fill="#3a3d45"/>
    <rect x="212" y="-6" width="7" height="34" rx="3" fill="#8b909a"/>
    <path d="M152 112 V32 Q152 14 168 14 H206 Q220 14 226 28 L244 86 V112Z" fill="#3f7fd0"/>
    <path d="M160 24 H206 L228 82 H160Z" fill="#cfeaf7" opacity=".7"/>
    ${driver(p, 166, 24, 40, p.skin)}
    <path d="M152 82 H244 V112 H152Z" fill="#3f7fd0"/><path d="M160 88 H200" stroke="#fff" stroke-width="3" opacity=".4" stroke-linecap="round"/>
    <rect x="236" y="92" width="14" height="10" rx="3" fill="#fff3a0"/><rect x="238" y="106" width="16" height="9" rx="3" fill="#2b2d33"/>
    ${wheel(48, 116, 22, '#d9dde3')}${wheel(92, 116, 22, '#d9dde3')}${wheel(200, 116, 22, '#d9dde3')}</svg>`;
}
// Farmors gula buss: förare framtill till höger, passagerarfönster med glada ansikten
export function busSVG(p) {
  const pax = [['#f1c7a3', '#6b4a2f'], ['#c98b62', '#2a1d14'], ['#f6d2b8', '#e0b050'], ['#e8b48f', '#9a4a2a']];
  return `<svg viewBox="0 0 290 150" xmlns="http://www.w3.org/2000/svg" overflow="visible"><ellipse cx="145" cy="146" rx="134" ry="4" fill="rgba(0,0,0,.15)"/>
    <path d="M8 118 V30 Q8 12 26 12 H246 Q268 12 274 32 L282 84 V118Z" fill="#ffc21a"/>
    <path d="M8 92 H282 V104 H8Z" fill="#e0a800"/><path d="M8 50 H226" stroke="#fff" stroke-width="2" opacity=".5"/>
    <rect x="14" y="20" width="22" height="30" rx="5" fill="#e0a800"/><text x="25" y="41" text-anchor="middle" font-family="ui-rounded,system-ui,sans-serif" font-weight="800" font-size="16" fill="#fff">7</text>
    ${pax.map(([sk, hr], i) => { const x = 46 + i * 44; return `<rect x="${x}" y="22" width="36" height="40" rx="6" fill="#cfeaf7"/>
      <circle cx="${x + 18}" cy="46" r="10" fill="${sk}"/><path d="M${x + 8} 44 Q${x + 8} 33 ${x + 18} 33 Q${x + 28} 33 ${x + 28} 44 Q${x + 22} 38 ${x + 8} 44Z" fill="${hr}"/>
      <circle cx="${x + 14.5}" cy="46" r="1.4" fill="#2a221e"/><circle cx="${x + 21.5}" cy="46" r="1.4" fill="#2a221e"/><path d="M${x + 14} 50.5 Q${x + 18} 54 ${x + 22} 50.5" stroke="#94404a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <rect x="${x}" y="54" width="36" height="8" fill="#ffc21a" opacity=".55"/>`; }).join('')}
    <path d="M226 20 H252 Q264 20 268 34 L276 80 H226Z" fill="#cfeaf7" opacity=".8"/>
    ${driver(p, 226, 22, 36, p.skin)}
    <path d="M222 62 H277 L282 84 V118 H222Z" fill="#ffc21a"/><path d="M222 92 H282 V104 H222Z" fill="#e0a800"/><path d="M226 62 V112" stroke="#e0a800" stroke-width="2"/>
    <rect x="272" y="92" width="12" height="10" rx="3" fill="#fff3a0"/><rect x="4" y="94" width="8" height="8" rx="2" fill="#e23a3a"/>
    <rect x="6" y="114" width="278" height="8" rx="4" fill="#3a3d45"/>
    ${wheel(62, 120, 20, '#d9dde3')}${wheel(226, 120, 20, '#d9dde3')}</svg>`;
}
export function excavatorSVG(p) {
  return `<svg viewBox="0 0 250 160" xmlns="http://www.w3.org/2000/svg" overflow="visible"><ellipse cx="110" cy="156" rx="100" ry="4" fill="rgba(0,0,0,.15)"/>
    <rect x="18" y="118" width="170" height="34" rx="17" fill="#3a3d45"/>
    ${[38, 70, 102, 134, 166].map(x => wheel(x, 135, 12, '#8b909a')).join('')}
    <rect x="20" y="104" width="160" height="16" rx="5" fill="#2b2d33"/>
    <rect x="96" y="58" width="90" height="48" rx="8" fill="#ffc21a"/><rect x="150" y="40" width="7" height="22" rx="3" fill="#3a3d45"/>
    <rect x="16" y="70" width="32" height="36" rx="8" fill="#e0a800"/>
    <rect x="36" y="16" width="66" height="10" rx="4" fill="#e0a800"/>
    <rect x="40" y="22" width="58" height="70" rx="4" fill="#cfeaf7" opacity=".6"/>
    ${driver(p, 48, 34, 42, p.skin)}
    <path d="M40 22 V104 M98 22 V104" stroke="#ffc21a" stroke-width="7"/><rect x="36" y="88" width="66" height="18" rx="4" fill="#ffc21a"/>
    <g class="boom" style="transform-origin:150px 70px"><path d="M150 70 L206 22" stroke="#ffc21a" stroke-width="16" stroke-linecap="round"/><path d="M206 22 L228 84" stroke="#e0a800" stroke-width="12" stroke-linecap="round"/>
      <path d="M216 84 Q232 76 244 86 L240 104 Q226 108 214 98Z" fill="#555a63"/><path d="M216 100 l3 7 M224 102 l3 7 M232 101 l3 7" stroke="#555a63" stroke-width="3" stroke-linecap="round"/>
      <circle cx="206" cy="22" r="5" fill="#3a3d45"/></g></svg>`;
}
// Stor mås (vänd åt höger) med vingar som flaxar
export function gullSVG() {
  return `<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg" overflow="visible">
    <g class="wing-b" style="transform-origin:96px 56px"><path d="M96 56 Q70 10 20 4 Q46 30 58 58Z" fill="#b9c3cc"/><path d="M20 4 Q30 12 36 20 L44 16Z" fill="#3a3d45"/></g>
    <path d="M20 66 L2 56 L6 76Z" fill="#e8edf2"/>
    <ellipse cx="88" cy="66" rx="62" ry="26" fill="#fff"/><path d="M40 74 Q88 98 140 72" stroke="#e1e6ec" stroke-width="5" fill="none"/>
    <circle cx="150" cy="50" r="22" fill="#fff"/>
    <path d="M168 50 L196 56 L168 62Z" fill="#ffc21a"/><path d="M168 58 L188 58" stroke="#e08a00" stroke-width="2"/><circle cx="188" cy="59" r="2.6" fill="#e8483c"/>
    <circle cx="156" cy="44" r="5" fill="#2a221e"/><circle cx="157.6" cy="42.4" r="1.6" fill="#fff"/>
    <path d="M78 90 V102 M98 90 V102" stroke="#ffb02e" stroke-width="4" stroke-linecap="round"/>
    <g class="wing-f" style="transform-origin:100px 58px"><path d="M100 58 Q84 0 30 -14 Q60 20 66 62Z" fill="#d3dbe2"/><path d="M30 -14 Q40 -4 46 4 L56 -2Z" fill="#3a3d45"/></g>
  </svg>`;
}
export function planeSVG() {
  return `<svg viewBox="0 0 300 90" xmlns="http://www.w3.org/2000/svg" overflow="visible">
    <path d="M6 44 H96" stroke="#d6dde6" stroke-width="2"/><rect x="0" y="30" width="96" height="28" rx="6" fill="#ff8fab"/><text x="48" y="50" text-anchor="middle" font-family="ui-rounded,system-ui,sans-serif" font-weight="800" font-size="17" fill="#fff">♥ NOVA ♥</text>
    <path d="M96 44 H124" stroke="#9aa0aa" stroke-width="1.5"/>
    <path d="M130 46 Q130 30 160 30 H250 Q284 32 292 48 Q284 60 250 60 H160 Q130 60 130 46Z" fill="#fff" stroke="#d6dde6" stroke-width="2"/>
    <path d="M132 46 L124 18 H142 L162 36Z" fill="#4d96ff"/><path d="M190 46 L214 80 H232 L222 46Z" fill="#4d96ff"/><path d="M196 44 L218 14 H234 L224 44Z" fill="#3b82e6" opacity=".7"/>
    ${[180, 200, 220, 240, 258].map(x => `<circle cx="${x}" cy="42" r="5" fill="#9fd2f5"/>`).join('')}<path d="M268 36 Q284 38 288 46 H268Z" fill="#9fd2f5"/>
    <path d="M150 56 H262" stroke="#ff6b8b" stroke-width="4" stroke-linecap="round"/>
    <g class="prop" style="transform-origin:293px 48px"><ellipse cx="293" cy="48" rx="3" ry="16" fill="#555a63"/></g></svg>`;
}

// ---------- Flicka med röda flätor som springer runt (vänd åt höger) ----------
export function runnerSVG() {
  return `<svg viewBox="0 0 120 170" xmlns="http://www.w3.org/2000/svg" overflow="visible">
    <g class="rleg rl-a" style="transform-origin:54px 106px"><rect x="48" y="104" width="12" height="46" rx="6" fill="#3a2a22"/><path d="M44 150 Q44 142 56 142 H66 Q76 144 76 152 Q76 158 66 158 H48 Q44 158 44 150Z" fill="#1f1f24"/></g>
    <g class="rleg rl-b" style="transform-origin:66px 106px"><rect x="60" y="104" width="12" height="46" rx="6" fill="#fff"/>${[110, 120, 130, 140].map(y => `<rect x="60" y="${y}" width="12" height="5" fill="#2b2b30"/>`).join('')}<path d="M56 150 Q56 142 68 142 H80 Q92 144 92 152 Q92 158 82 158 H60 Q56 158 56 150Z" fill="#1f1f24"/></g>
    <g class="rarm ra-a" style="transform-origin:46px 76px"><path d="M46 76 L30 98" stroke="#f6d3b8" stroke-width="8" stroke-linecap="round"/></g>
    <path d="M44 68 H76 L86 112 Q60 118 34 112Z" fill="#e7b62c"/><path d="M44 68 H76 L78 80 H42Z" fill="#3f8fc9"/>
    <rect x="62" y="90" width="12" height="12" rx="2" fill="#d9483b"/><rect x="40" y="96" width="10" height="10" rx="2" fill="#3f8fc9"/>
    <path d="M63 91 h10 M64 95 h8" stroke="#fff" stroke-width="1" stroke-dasharray="2 2" opacity=".7"/>
    <g class="rarm ra-b" style="transform-origin:74px 76px"><path d="M74 76 L92 92" stroke="#f6d3b8" stroke-width="8" stroke-linecap="round"/></g>
    <!-- flätor som står rakt ut -->
    <path d="M38 34 L6 18" stroke="#e0632a" stroke-width="9" stroke-linecap="round"/><path d="M82 34 L114 18" stroke="#e0632a" stroke-width="9" stroke-linecap="round"/>
    <path d="M30 26 l4 6 M22 22 l4 6 M90 26 l-4 6 M98 22 l-4 6" stroke="#b84a1c" stroke-width="2"/>
    <circle cx="8" cy="19" r="4" fill="#4aa85a"/><circle cx="112" cy="19" r="4" fill="#4aa85a"/>
    <circle cx="60" cy="42" r="25" fill="#f6d3b8"/>
    <path d="M35 40 Q34 14 60 14 Q86 14 85 40 Q78 26 60 24 Q44 26 35 40Z" fill="#e0632a"/>
    <circle cx="51" cy="43" r="3.6" fill="#2a221e"/><circle cx="71" cy="43" r="3.6" fill="#2a221e"/><circle cx="52.2" cy="41.8" r="1.2" fill="#fff"/><circle cx="72.2" cy="41.8" r="1.2" fill="#fff"/>
    <g fill="#c9784f">${[[45, 52], [49, 55], [42, 55], [75, 52], [71, 55], [78, 55]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1"/>`).join('')}</g>
    <path d="M50 56 Q60 66 70 56 Q60 60 50 56Z" fill="#c94b5c"/><path d="M50 56 Q60 66 70 56" stroke="#7a2f3a" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="60" cy="50" r="2.4" fill="#e9a88a"/></svg>`;
}

// ---------- Inomhus ----------
export const bedSVG = (c = '#ff8fab') => `<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg" overflow="visible">
  <ellipse cx="104" cy="114" rx="96" ry="5" fill="rgba(0,0,0,.12)"/>
  <rect x="2" y="4" width="22" height="110" rx="10" fill="#b9845a"/><circle cx="13" cy="4" r="9" fill="#c99467"/>
  <rect x="182" y="46" width="16" height="68" rx="7" fill="#b9845a"/>
  <rect x="16" y="70" width="174" height="30" rx="8" fill="#c99467"/>
  <rect x="18" y="58" width="172" height="22" rx="10" fill="#fff"/>
  <ellipse cx="46" cy="58" rx="26" ry="12" fill="#fff" stroke="#e8e2ea" stroke-width="2"/></svg>`;
export const blanketSVG = (c = '#ff8fab') => `<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <path d="M74 52 Q132 44 190 54 V96 Q132 102 70 96 Q64 74 74 52Z" fill="${c}"/>
  <path d="M74 52 Q132 44 190 54 V62 Q132 54 74 62Z" fill="#fff" opacity=".5"/>
  <g fill="#fff" opacity=".55">${[[100, 76], [130, 70], [160, 80], [118, 88], [176, 66], [146, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4"/>`).join('')}</g></svg>`;
export const lampSVG = () => `<svg viewBox="0 0 80 150" xmlns="http://www.w3.org/2000/svg" overflow="visible">
  <path d="M40 0 V70" stroke="#6b6f85" stroke-width="3"/>
  <circle class="glow" cx="40" cy="96" r="44" fill="#fff3a0" opacity=".45"/>
  <path d="M14 98 Q14 66 40 66 Q66 66 66 98Z" fill="#ffd23f" stroke="#e0a800" stroke-width="3"/>
  <ellipse class="bulb" cx="40" cy="100" rx="11" ry="8" fill="#fff7c8"/></svg>`;
// bänk: samma hylla med ben, för vinden där den står på golvet
export const shelfSVG = bench => `<svg viewBox="0 0 200 70" xmlns="http://www.w3.org/2000/svg" overflow="visible">${bench ? '<path d="M26 60 L20 96 M174 60 L180 96" stroke="#8f6340" stroke-width="9" stroke-linecap="round"/>' : '<path d="M24 64 L36 70 M176 64 L164 70" stroke="#8f6340" stroke-width="5" stroke-linecap="round"/>'}<rect x="0" y="52" width="200" height="12" rx="4" fill="#b9845a"/>
  <ellipse cx="70" cy="50" rx="52" ry="8" fill="#fff" stroke="#e3e0da" stroke-width="2"/></svg>`;
export const HOTDOG = `<svg viewBox="0 0 80 40" xmlns="http://www.w3.org/2000/svg"><path d="M8 22 Q8 34 40 34 Q72 34 72 22Z" fill="#e8b46a"/><rect x="4" y="13" width="72" height="13" rx="6.5" fill="#c9573a"/><path d="M12 15 q6 4 12 0 t12 0 t12 0 t12 0 t10 0" stroke="#ffd23f" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M8 20 Q8 10 40 10 Q72 10 72 20 Q60 16 40 16 Q20 16 8 20Z" fill="#f2c47e"/></svg>`;
export const NAPP = `<svg viewBox="0 0 60 50" xmlns="http://www.w3.org/2000/svg"><ellipse cx="30" cy="40" rx="12" ry="7" fill="#f6e3b0" opacity=".9"/><path d="M4 22 Q4 8 30 8 Q56 8 56 22 Q56 34 30 34 Q4 34 4 22Z" fill="#ff8fab"/><path d="M4 22 Q4 8 30 8 Q56 8 56 22" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/><circle cx="30" cy="21" r="8" fill="#fff"/><circle cx="30" cy="21" r="4" fill="#ffd23f"/><path d="M22 4 Q30 -4 38 4" stroke="#7fc8f8" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
export const stairsSVG = () => `<svg viewBox="0 0 160 300" xmlns="http://www.w3.org/2000/svg" overflow="visible">
  <path d="M0 300 V250 H30 V200 H60 V150 H90 V100 H120 V50 H150 V0 H160 V300Z" fill="#c99467"/>
  ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${i * 30}" y="${250 - i * 50}" width="${i < 5 ? 34 : 10}" height="8" rx="3" fill="#a9754a"/>`).join('')}
  <path d="M10 220 L140 -30" stroke="#fff" stroke-width="6" stroke-linecap="round"/>${[0, 1, 2, 3, 4].map(i => { const x = 15 + i * 30; return `<path d="M${x} ${250 - i * 50} V${(220 - (x - 10) * 250 / 130).toFixed(1)}" stroke="#fff" stroke-width="4"/>`; }).join('')}
  <g class="up-arrow"><circle cx="110" cy="190" r="24" fill="#fff" opacity=".9"/><path d="M110 176 L122 192 H114 V204 H106 V192 H98Z" fill="#ff8fab"/></g></svg>`;
export const ladderDownSVG = () => `<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg" overflow="visible"><rect x="4" y="100" width="112" height="56" rx="8" fill="#5a3f2c"/><path d="M14 104 H106 V150 H14Z" fill="#2b2018"/>
  ${[0, 1, 2].map(i => `<rect x="30" y="${112 + i * 13}" width="60" height="5" rx="2" fill="#b9845a"/>`).join('')}
  <g class="up-arrow"><circle cx="60" cy="60" r="26" fill="#fff" opacity=".9"/><path d="M60 76 L73 59 H64 V46 H56 V59 H47Z" fill="#ff8fab"/></g></svg>`;

// Vinden hos farmor: snedtak, reglar, plankor, färgburk, verktygslåda
export function atticHTML() {
  return `<div class="attic-roof l"></div><div class="attic-roof r"></div>
    <div class="studs">${Array.from({ length: 9 }, (_, i) => `<i style="left:${i * 12.5}%"></i>`).join('')}<div class="boards"></div></div>
    <svg class="planks" viewBox="0 0 160 70" xmlns="http://www.w3.org/2000/svg">${[0, 1, 2, 3].map(i => `<rect x="${4 + i * 3}" y="${50 - i * 13}" width="${150 - i * 6}" height="14" rx="3" fill="${i % 2 ? '#e0b47a' : '#d3a46a'}" stroke="#b7864f" stroke-width="1.5"/>`).join('')}</svg>
    <svg class="bucket" viewBox="0 0 80 90" xmlns="http://www.w3.org/2000/svg"><path d="M10 26 H70 L64 86 H16Z" fill="#cfd5dd"/><ellipse cx="40" cy="26" rx="30" ry="8" fill="#6fa4d6"/><path d="M10 26 Q40 -6 70 26" stroke="#8b909a" stroke-width="3" fill="none"/><path d="M30 26 Q32 44 28 52 Q26 56 30 56 Q34 56 32 50 Q30 40 34 26" fill="#6fa4d6"/></svg>
    <svg class="toolbox" viewBox="0 0 110 70" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="24" width="102" height="44" rx="6" fill="#e2483c"/><path d="M36 24 V12 H74 V24" stroke="#555a63" stroke-width="6" fill="none"/><rect x="4" y="38" width="102" height="5" fill="#b8352b"/><path d="M80 24 L96 2" stroke="#8b909a" stroke-width="5" stroke-linecap="round"/></svg>
    <svg class="worklamp" viewBox="0 0 60 120" xmlns="http://www.w3.org/2000/svg"><path d="M30 50 L10 118 M30 50 L50 118 M30 50 L30 118" stroke="#3a3d45" stroke-width="4"/><circle cx="30" cy="30" r="30" fill="#fff3a0" opacity=".35"/><rect x="14" y="16" width="32" height="30" rx="6" fill="#ffc21a"/><rect x="19" y="21" width="22" height="20" rx="3" fill="#fff7c8"/></svg>`;
}
// Hohos ovanvåning: ensam i fåtöljen med gin och smörgåstårta. Regn och måne i fönstret, en klocka som tickar.
const smorgastartaSVG = () => `<svg viewBox="0 0 120 70" xmlns="http://www.w3.org/2000/svg" overflow="visible">
  <ellipse cx="60" cy="64" rx="56" ry="6" fill="#e9eef2"/><rect x="10" y="22" width="100" height="40" rx="8" fill="#f8ecd0"/>
  <path d="M10 36 H110 M10 48 H110" stroke="#f2c6cf" stroke-width="4"/><path d="M10 22 H110" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
  ${[16, 28, 40, 52, 64, 76, 88, 100].map((x, i) => `<path d="M${x} 21 q6 -8 12 0" stroke="#fff" stroke-width="4" fill="none"/>`).join('')}
  <path d="M22 14 q8 -10 16 0 M54 12 q8 -10 16 0 M84 14 q8 -10 16 0" stroke="#4caf50" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${[[30, 15, '#ff6b8b'], [62, 13, '#ff8a3a'], [92, 15, '#ff6b8b'], [46, 17, '#ffd23f'], [78, 17, '#ffd23f']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="4.4" fill="${c}"/>`).join('')}
  <path d="M42 14 l8 -4 M70 12 l6 -6" stroke="#f08a5d" stroke-width="5" stroke-linecap="round"/>
</svg>`;
// Onyttigheter på Hohos bord: [id, namn, left %, bottom %, höjd %, svg]
const BOTTLE = () => `<svg viewBox="0 0 50 110" xmlns="http://www.w3.org/2000/svg"><rect x="18" y="0" width="14" height="14" rx="3" fill="#c9ccd2"/><path d="M19 14 H31 V30 Q44 36 44 52 V102 Q44 108 38 108 H12 Q6 108 6 102 V52 Q6 36 19 30Z" fill="#cfeef7" fill-opacity=".85" stroke="#8fc4d6" stroke-width="2"/>
        <rect x="9" y="58" width="32" height="30" rx="4" fill="#fff"/><text x="25" y="77" text-anchor="middle" font-family="ui-rounded,system-ui,sans-serif" font-weight="800" font-size="11" fill="#2f6fb8">GIN</text><path d="M12 40 Q14 34 20 32" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
const sv = (vb, body) => () => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" overflow="visible">${body}</svg>`;
const LOUNGE_SNACKS = [
  ['bottle', 'Ginflaska', 1, 58, 56, BOTTLE],
  ['glass', 'Gin och tonic', 11, 58, 28, () => FOOD.gin[1]],
  ['cola', 'Läsk', 22, 58, 38, sv('0 0 40 70', '<rect x="5" y="6" width="30" height="62" rx="7" fill="#d8232a"/><rect x="5" y="6" width="30" height="62" rx="7" fill="none" stroke="#9e1218" stroke-width="2"/><ellipse cx="20" cy="7" rx="14" ry="4" fill="#c9ccd2"/><path d="M8 30 Q20 22 32 34 Q20 42 8 36Z" fill="#fff"/><path d="M27 0 L22 7" stroke="#ff9ed2" stroke-width="3" stroke-linecap="round"/><path d="M10 14 V58" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/>')],
  ['cake', 'Smörgåstårta', 31, 56, 30, smorgastartaSVG],
  ['chips', 'Chips', 52, 57, 26, sv('0 0 100 50', '<path d="M18 10 Q26 0 34 9 Q40 -2 50 7 Q58 -3 66 8 Q74 0 82 11Z" fill="#ffc83d" stroke="#e8a21c" stroke-width="1.5"/><path d="M6 14 H94 Q90 46 50 48 Q10 46 6 14Z" fill="#4aa8ff"/><path d="M6 14 H94" stroke="#2f80d6" stroke-width="5" stroke-linecap="round"/><path d="M18 26 Q50 40 82 26" stroke="#fff" stroke-width="3" fill="none" opacity=".5"/>')],
  ['donut', 'Munk', 72, 57, 26, sv('0 0 60 44', '<ellipse cx="30" cy="24" rx="28" ry="18" fill="#d99a52"/><path d="M4 20 Q4 4 30 4 Q56 4 56 20 Q50 30 42 24 Q36 32 30 26 Q22 32 18 24 Q10 30 4 20Z" fill="#ff8fc4"/><ellipse cx="30" cy="18" rx="8" ry="4.5" fill="#8a5a3c"/>' + [[14,12,'#fff'],[22,8,'#ffd23f'],[40,8,'#7ad3ff'],[46,14,'#fff'],[36,24,'#5fd068'],[18,20,'#7ad3ff']].map(([x,y,c])=>`<rect x="${x}" y="${y}" width="5" height="2" rx="1" fill="${c}" transform="rotate(${x*7} ${x} ${y})"/>`).join(''))],
  ['choco', 'Chokladkaka', 86, 57, 20, sv('0 0 70 40', '<rect x="2" y="4" width="66" height="32" rx="4" fill="#6b3b22"/><path d="M24 4 V36 M46 4 V36 M2 20 H68" stroke="#4a2414" stroke-width="2"/><path d="M40 4 H68 V36 H34Z" fill="#3a6fd8"/><text x="52.5" y="22.8" text-anchor="middle" font-family="ui-rounded,system-ui,sans-serif" font-weight="800" font-size="7.6" fill="#fff">MJÖLK</text>')]
];
export function loungeHTML() {
  return `<svg class="lg-window window" viewBox="0 0 120 130" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="4" width="112" height="122" rx="6" fill="#3a3f6a"/>
      <rect x="10" y="10" width="100" height="110" rx="3" fill="#252a52"/><circle cx="82" cy="34" r="13" fill="#fff6c8"/><circle cx="88" cy="30" r="11" fill="#252a52"/>
      <g class="lg-rain" stroke="#9fc4ff" stroke-width="2" stroke-linecap="round" opacity=".8">${Array.from({ length: 14 }, (_, i) => `<path d="M${16 + (i * 37) % 90} ${14 + (i * 23) % 90} l-3 9"/>`).join('')}</g>
      <path d="M60 10 V120 M10 65 H110" stroke="#3a3f6a" stroke-width="5"/></svg>
    <svg class="lg-pic" viewBox="0 0 80 70" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="76" height="66" rx="4" fill="#c9973f"/><rect x="9" y="9" width="62" height="52" fill="#f4ead2"/>
      <circle cx="40" cy="30" r="11" fill="#f2c3a2"/><path d="M29 28 Q29 16 40 16 Q51 16 51 28 Q46 22 29 28Z" fill="#7a5a3c"/><path d="M22 61 Q22 42 40 42 Q58 42 58 61Z" fill="#f6efe2"/><path d="M36 34 Q40 37 44 34" stroke="#94404a" stroke-width="1.6" fill="none"/></svg>
    <svg class="lg-clock" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"><circle cx="30" cy="30" r="27" fill="#fff" stroke="#6b4a33" stroke-width="5"/>
      ${Array.from({ length: 12 }, (_, i) => `<circle cx="${30 + 20 * Math.cos(i * Math.PI / 6)}" cy="${30 + 20 * Math.sin(i * Math.PI / 6)}" r="1.6" fill="#6b4a33"/>`).join('')}
      <path d="M30 30 V16" stroke="#2a221e" stroke-width="3" stroke-linecap="round"/><path class="lg-hand" d="M30 30 L42 30" stroke="#e8483c" stroke-width="2" stroke-linecap="round" style="transform-origin:30px 30px"/><circle cx="30" cy="30" r="2.6" fill="#2a221e"/></svg>
    <svg class="lg-shoes" viewBox="0 0 120 170" xmlns="http://www.w3.org/2000/svg" overflow="visible">
      <path d="M60 8 L38 92 M60 8 L80 106" stroke="#fff4e0" stroke-width="2.2" fill="none"/>
      <g class="lg-shoe1"><g transform="translate(38 92) rotate(75) translate(-22 -8)"><path d="M4 22 L6 8 Q8 2 16 4 L24 10 Q34 12 46 14 Q58 16 58 22Z" fill="#ff6a3d"/><path d="M2 21 Q2 29 9 29 H53 Q60 29 60 21Z" fill="#fff" stroke="#e3e3e8" stroke-width="1.2"/>
        <path d="M3 25 H59" stroke="#c9ccd6" stroke-width="1.4"/><path d="M14 18 Q30 10 50 19 Q32 15 18 20Z" fill="#2fc4c0"/><path d="M18 8 L28 12 M21 6 L31 11 M25 6 L34 11" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M6 9 Q10 4 16 5" stroke="#d94e26" stroke-width="2" fill="none"/></g></g>
      <g class="lg-shoe2"><g transform="translate(80 106) rotate(100) translate(-22 -8)"><path d="M4 22 L6 8 Q8 2 16 4 L24 10 Q34 12 46 14 Q58 16 58 22Z" fill="#ff6a3d"/><path d="M2 21 Q2 29 9 29 H53 Q60 29 60 21Z" fill="#fff" stroke="#e3e3e8" stroke-width="1.2"/>
        <path d="M3 25 H59" stroke="#c9ccd6" stroke-width="1.4"/><path d="M14 18 Q30 10 50 19 Q32 15 18 20Z" fill="#2fc4c0"/><path d="M18 8 L28 12 M21 6 L31 11 M25 6 L34 11" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M6 9 Q10 4 16 5" stroke="#d94e26" stroke-width="2" fill="none"/></g></g>
      <circle cx="60" cy="8" r="4.5" fill="#8b8f98"/><circle cx="59" cy="7" r="1.8" fill="#c9ccd2"/></svg>
    <svg class="lg-floorlamp" viewBox="0 0 60 200" xmlns="http://www.w3.org/2000/svg" overflow="visible"><circle cx="30" cy="40" r="34" fill="#fff3a0" opacity=".3" class="glow"/><path d="M12 14 H48 L56 50 H4Z" fill="#e8c37a"/><path d="M30 50 V192" stroke="#3a3d45" stroke-width="4"/><ellipse cx="30" cy="194" rx="18" ry="5" fill="#3a3d45"/></svg>
    <svg class="lg-chair" viewBox="0 0 220 200" xmlns="http://www.w3.org/2000/svg">
      <path d="M36 130 Q30 20 110 16 Q190 20 184 130Z" fill="#2f7a63"/><path d="M60 124 Q58 40 110 36 Q162 40 160 124Z" fill="#3a9478"/>
      ${[[80, 60], [110, 52], [140, 60], [95, 86], [125, 86]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#26614f"/>`).join('')}</svg>
    <svg class="lg-chair-front" viewBox="0 0 220 200" xmlns="http://www.w3.org/2000/svg"><ellipse cx="110" cy="196" rx="100" ry="6" fill="rgba(0,0,0,.15)"/>
      <rect x="28" y="116" width="164" height="58" rx="16" fill="#2f7a63"/><path d="M40 122 Q110 112 180 122" stroke="#3a9478" stroke-width="6" fill="none" stroke-linecap="round"/>
      <rect x="6" y="90" width="48" height="88" rx="22" fill="#3a9478"/><rect x="166" y="90" width="48" height="88" rx="22" fill="#3a9478"/>
      <path d="M14 100 Q30 92 46 100 M174 100 Q190 92 206 100" stroke="#4aa88a" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M40 176 V194 M180 176 V194" stroke="#5a3a22" stroke-width="8" stroke-linecap="round"/></svg>
    <div class="lg-table"><svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg" overflow="visible" preserveAspectRatio="none">
      <path d="M40 70 L30 148 M320 70 L330 148 M110 70 L106 140 M250 70 L254 140" stroke="#6b4a33" stroke-width="9" stroke-linecap="round"/>
      <rect x="10" y="56" width="340" height="20" rx="8" fill="#8a5a3c"/><rect x="10" y="56" width="340" height="7" rx="4" fill="#a8744e"/>
      </svg>
      ${LOUNGE_SNACKS.map(([id, name, l, b, h, svg]) => { const v = svg(), [, , w, hh] = v.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
        return `<button class="lg-snack lg-${id}" data-snack="${id}" aria-label="${name}" style="left:${l}%;bottom:${b}%;height:${h}%;aspect-ratio:${w}/${hh}">${v}</button>`; }).join('')}
    </div>`;
}
// Farfars hammararm (läggs ovanpå figuren, viewBox 100x168)
export const hammerArm = (shirt, skin) => `<g class="hammer-arm" style="transform-origin:76px 84px"><path d="M76 84 Q92 96 96 82" stroke="${shirt}" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="97" cy="78" r="6.2" fill="${skin}"/>
  <path d="M97 80 L101 52" stroke="#9b6b4a" stroke-width="5" stroke-linecap="round"/><rect x="91" y="44" width="22" height="10" rx="3" fill="#6b6f78" transform="rotate(8 102 49)"/></g>`;

// ---------- Spelikoner för de nya spelen ----------
export function gameIcon2(g) {
  const i = {
    digger: '<rect x="8" y="64" width="64" height="18" rx="9" fill="#3a3d45"/><rect x="14" y="40" width="44" height="26" rx="6" fill="#ffc21a"/><rect x="18" y="20" width="24" height="24" rx="4" fill="#ffc21a"/><rect x="22" y="24" width="16" height="14" rx="3" fill="#cfeaf7"/><path d="M52 46 L74 22 L88 52" stroke="#e0a800" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M80 52 Q92 48 96 58 L90 70 Q82 70 78 62Z" fill="#555a63"/><ellipse cx="80" cy="88" rx="16" ry="6" fill="#9b6b4a"/>',
    feed: '<path d="M14 40 L22 14 L38 32Z M86 40 L78 14 L62 32Z" fill="#c9915e"/><ellipse cx="50" cy="52" rx="34" ry="30" fill="#e0b07a"/><circle cx="38" cy="48" r="5" fill="#2a221e"/><circle cx="62" cy="48" r="5" fill="#2a221e"/><ellipse cx="50" cy="62" rx="8" ry="6" fill="#3a2a22"/><path d="M60 80 L88 80" stroke="#fff" stroke-width="10" stroke-linecap="round"/><circle cx="58" cy="76" r="6" fill="#fff"/><circle cx="58" cy="85" r="6" fill="#fff"/><circle cx="90" cy="76" r="6" fill="#fff"/><circle cx="90" cy="85" r="6" fill="#fff"/>',
    trucks: '<rect x="6" y="30" width="54" height="42" rx="6" fill="#4d8fd6"/><path d="M60 42 H80 L94 56 V72 H60Z" fill="#e8483c"/><path d="M66 46 H78 L88 56 H66Z" fill="#cfeaf7"/><rect x="14" y="38" width="38" height="26" rx="4" fill="#ffc21a"/><rect x="22" y="44" width="10" height="14" rx="2" fill="#c9791a"/><rect x="36" y="44" width="10" height="14" rx="2" fill="#c9791a"/><circle cx="26" cy="76" r="10" fill="#33363d"/><circle cx="26" cy="76" r="4" fill="#bfc3ca"/><circle cx="76" cy="76" r="10" fill="#33363d"/><circle cx="76" cy="76" r="4" fill="#bfc3ca"/>',
    ghosts: '<circle cx="50" cy="50" r="44" fill="#4a3a78"/><path d="M24 80 V46 Q24 18 50 18 Q76 18 76 46 V80 Q70 72 63 80 Q57 72 50 80 Q43 72 37 80 Q30 72 24 80Z" fill="#fff"/><ellipse cx="41" cy="44" rx="5" ry="6.5" fill="#2a2038"/><ellipse cx="59" cy="44" rx="5" ry="6.5" fill="#2a2038"/><ellipse cx="50" cy="58" rx="4" ry="5" fill="#7a2f4a"/><ellipse cx="34" cy="54" rx="4.5" ry="3" fill="#ff9db4" opacity=".7"/><ellipse cx="66" cy="54" rx="4.5" ry="3" fill="#ff9db4" opacity=".7"/>',
    fish: '<circle cx="50" cy="50" r="44" fill="#bfe6ff"/><path d="M6 62 Q28 54 50 62 T94 62 V80 Q72 96 50 94 Q24 94 8 78Z" fill="#4da3e8"/><ellipse cx="48" cy="46" rx="24" ry="15" fill="#ff8a5c"/><path d="M70 46 L88 32 V60Z" fill="#ff6b3d"/><circle cx="36" cy="42" r="4.5" fill="#2a221e"/><path d="M44 54 Q50 58 56 54" stroke="#e0603a" stroke-width="3" fill="none" stroke-linecap="round"/>',
    apples: '<circle cx="50" cy="50" r="44" fill="#d9f2c4"/><path d="M50 24 Q48 14 54 10" stroke="#6b4a33" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M53 18 Q64 10 72 16 Q64 24 53 18Z" fill="#5aa844"/><path d="M50 26 Q34 16 24 30 Q14 48 26 64 Q36 76 50 70 Q64 76 74 64 Q86 48 76 30 Q66 16 50 26Z" fill="#e8483c" stroke="#fff" stroke-width="3"/><ellipse cx="36" cy="40" rx="6" ry="9" fill="#ff8a7a" opacity=".7" transform="rotate(-20 36 40)"/><path d="M18 72 H82 L76 92 H24Z" fill="#d79b55"/><rect x="14" y="68" width="72" height="8" rx="4" fill="#c48745"/>',
    peek: '<circle cx="50" cy="50" r="44" fill="#d9f2c4"/><circle cx="30" cy="62" r="22" fill="#4f9d3a"/><circle cx="70" cy="62" r="22" fill="#4f9d3a"/><circle cx="50" cy="48" r="26" fill="#66b84f"/><circle cx="40" cy="48" r="8" fill="#fff"/><circle cx="60" cy="48" r="8" fill="#fff"/><circle cx="42" cy="50" r="4" fill="#2a221e"/><circle cx="62" cy="50" r="4" fill="#2a221e"/><circle cx="38" cy="30" r="3" fill="#ff8fab"/><circle cx="72" cy="66" r="3" fill="#ffd23f"/>',
    wash: '<circle cx="50" cy="50" r="44" fill="#dff1ff"/><path d="M12 66 V52 Q12 46 20 44 L32 30 Q36 26 44 26 H62 Q70 26 74 32 L82 44 Q90 46 90 54 V66Z" fill="#ff6b6b"/><path d="M36 32 H48 V44 H28Z M54 32 H64 L72 44 H54Z" fill="#cfeaf7"/><circle cx="30" cy="68" r="9" fill="#3a3d45"/><circle cx="72" cy="68" r="9" fill="#3a3d45"/><circle cx="30" cy="68" r="3.5" fill="#ccc"/><circle cx="72" cy="68" r="3.5" fill="#ccc"/><circle cx="26" cy="20" r="7" fill="#fff" stroke="#9ad8ff" stroke-width="2.5"/><circle cx="44" cy="14" r="5" fill="#fff" stroke="#9ad8ff" stroke-width="2.5"/><circle cx="78" cy="18" r="8" fill="#fff" stroke="#9ad8ff" stroke-width="2.5"/>',
    sizes: '<circle cx="34" cy="58" r="30" fill="#c98b52"/><circle cx="12" cy="34" r="10" fill="#c98b52"/><circle cx="56" cy="34" r="10" fill="#c98b52"/><ellipse cx="34" cy="68" rx="13" ry="10" fill="#f0c99a"/><circle cx="24" cy="52" r="4" fill="#2a1d14"/><circle cx="44" cy="52" r="4" fill="#2a1d14"/><circle cx="34" cy="64" r="4" fill="#2a1d14"/><g transform="translate(62 50) scale(.45)"><circle cx="34" cy="58" r="30" fill="#c98b52"/><circle cx="12" cy="34" r="10" fill="#c98b52"/><circle cx="56" cy="34" r="10" fill="#c98b52"/><ellipse cx="34" cy="68" rx="13" ry="10" fill="#f0c99a"/><circle cx="24" cy="52" r="4" fill="#2a1d14"/><circle cx="44" cy="52" r="4" fill="#2a1d14"/><circle cx="34" cy="64" r="4" fill="#2a1d14"/></g>',
    count: '<rect x="10" y="10" width="80" height="80" rx="18" fill="#fff" stroke="#4d96ff" stroke-width="6"/><circle cx="30" cy="30" r="9" fill="#ff6b6b"/><circle cx="50" cy="50" r="9" fill="#ffd23f"/><circle cx="70" cy="70" r="9" fill="#6bcb77"/>'
  }[g];
  return i ? `<svg viewBox="0 0 100 100">${i}</svg>` : null;
}


// ---------- Mat på hyllan: olika i olika hus ----------
const fsvg = (vb, body) => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const FOOD = {
  hotdog: ['Korv med bröd', HOTDOG],
  banana: ['Banan', fsvg('0 0 80 40', '<path d="M8 12 Q20 36 52 32 Q68 30 74 14 Q76 10 70 12 Q62 24 48 26 Q26 28 14 8Z" fill="#ffd94a" stroke="#d9a91e" stroke-width="2" stroke-linejoin="round"/><rect x="68" y="8" width="7" height="6" rx="2" fill="#7a5a2a"/>')],
  strawberry: ['Jordgubbe', fsvg('0 0 80 40', '<path d="M40 36 Q16 30 18 18 Q20 8 40 10 Q60 8 62 18 Q64 30 40 36Z" fill="#e5384a"/><path d="M28 6 L36 12 L40 4 L44 12 L52 6 L48 14 H32Z" fill="#4caf50"/>' + [[28,18],[40,24],[52,18],[34,28],[46,28]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.2" fill="#ffe08a"/>`).join(''))],
  pancake: ['Pannkaka', fsvg('0 0 80 40', '<ellipse cx="40" cy="28" rx="34" ry="9" fill="#d9a05a"/><ellipse cx="40" cy="24" rx="34" ry="9" fill="#f2c27a"/><ellipse cx="40" cy="20" rx="30" ry="8" fill="#f7d28f"/><path d="M26 18 Q40 26 54 18 Q50 12 40 14 Q30 12 26 18Z" fill="#c9573a"/><rect x="34" y="8" width="12" height="7" rx="1.5" fill="#fff3a8"/>')],
  cookie: ['Kaka', fsvg('0 0 80 40', '<ellipse cx="40" cy="22" rx="30" ry="15" fill="#d9a05a" stroke="#b07a3a" stroke-width="2"/>' + [[28,18],[44,14],[52,25],[36,28],[24,26]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#5a3424"/>`).join(''))],
  sandwich: ['Smörgås', fsvg('0 0 80 40', '<path d="M8 32 V14 Q8 6 20 6 H60 Q72 6 72 14 V32Z" fill="#f2c47e" stroke="#d9a05a" stroke-width="2"/><rect x="12" y="16" width="56" height="5" rx="2.5" fill="#6fbf5a"/><rect x="12" y="21" width="56" height="5" rx="2.5" fill="#ffd23f"/><rect x="8" y="28" width="64" height="6" rx="3" fill="#f2c47e" stroke="#d9a05a" stroke-width="2"/>')],
  apple: ['Äpple', fsvg('0 0 80 40', '<path d="M40 12 Q22 4 20 22 Q22 38 40 34 Q58 38 60 22 Q58 4 40 12Z" fill="#e5384a"/><path d="M40 12 Q40 6 44 2" stroke="#7a5a2a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M44 8 Q52 2 56 8 Q50 12 44 8Z" fill="#4caf50"/>')],
  cheese: ['Ost', fsvg('0 0 80 40', '<path d="M6 30 L74 30 L74 18 L10 6Z" fill="#ffd23f" stroke="#d9a91e" stroke-width="2" stroke-linejoin="round"/><circle cx="30" cy="22" r="3.5" fill="#f0b81f"/><circle cx="52" cy="24" r="4.5" fill="#f0b81f"/><circle cx="64" cy="22" r="2.5" fill="#f0b81f"/>')],
  beer: ['Ölburk', fsvg('20 0 40 40', '<rect x="26" y="4" width="28" height="34" rx="5" fill="#d9dde3" stroke="#9aa0aa" stroke-width="2"/><rect x="26" y="11" width="28" height="18" fill="#e2a21c"/><path d="M31 20 H49" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/><ellipse cx="40" cy="4" rx="14" ry="2.4" fill="#b8bec7"/><path d="M36 3 H44" stroke="#8b919a" stroke-width="1.6" stroke-linecap="round"/>')],
  carrot: ['Morot', fsvg('0 0 80 40', '<path d="M10 14 Q8 24 14 28 L58 22 Q70 20 70 18 Q70 14 58 12 L18 8Q10 8 10 14Z" fill="#ff8a1e"/><path d="M60 14 L74 6 M60 18 L76 18 M60 22 L74 30" stroke="#4caf50" stroke-width="4" stroke-linecap="round"/>')]
};
// Bara en sort mat per ställe, olika på olika ställen (vinden hos farfar: bara ölburkar)
// Godis hos Josefin och Jonatan (och i källaren): tre sorter
Object.assign(FOOD, {
  lollipop: ['Klubba', fsvg('0 0 80 40', '<path d="M34 20 H74" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="26" cy="20" r="16" fill="#ff5d8f"/><path d="M26 20 m-4 0 a4 4 0 1 1 4 4 a8 8 0 1 1 -8 -8 a12 12 0 1 1 12 12" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>')],
  wrapped: ['Karamell', fsvg('0 0 80 40', '<path d="M4 8 L22 17 V23 L4 32Z M76 8 L58 17 V23 L76 32Z" fill="#7cd4ff"/><rect x="18" y="8" width="44" height="24" rx="10" fill="#4da3ff"/><path d="M28 10 Q24 20 28 30 M40 9 Q36 20 40 31 M52 10 Q48 20 52 30" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7"/>')],
  gummy: ['Nalle', fsvg('0 0 80 40', '<circle cx="28" cy="9" r="6" fill="#ff9b2f"/><circle cx="52" cy="9" r="6" fill="#ff9b2f"/><ellipse cx="40" cy="20" rx="17" ry="14" fill="#ff9b2f"/><ellipse cx="40" cy="22" rx="9" ry="8" fill="#ffc46b"/><circle cx="34" cy="17" r="2" fill="#2a221e"/><circle cx="46" cy="17" r="2" fill="#2a221e"/><path d="M36 22 Q40 26 44 22" stroke="#7a4210" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="25" cy="33" rx="6" ry="5" fill="#ff9b2f"/><ellipse cx="55" cy="33" rx="6" ry="5" fill="#ff9b2f"/><path d="M32 12 Q36 9 40 11" stroke="#fff" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>')]
});
Object.assign(FOOD, {
  gin: ['Gin', fsvg('20 0 40 40', '<path d="M27 4 H53 L48 34 Q40 38 32 34Z" fill="#dff3ff" fill-opacity=".75" stroke="#9fcbe0" stroke-width="2"/><path d="M29 14 H51 L48 33 Q40 36 32 33Z" fill="#e8fbff"/><rect x="33" y="16" width="7" height="7" rx="1.5" fill="#fff" stroke="#cfe8f2"/><rect x="40" y="20" width="6" height="6" rx="1.5" fill="#fff" stroke="#cfe8f2"/><circle cx="50" cy="8" r="6" fill="#8fd14f"/><circle cx="50" cy="8" r="3.6" fill="#c8f08f"/><path d="M44 2 L36 30" stroke="#ff6b8b" stroke-width="2" stroke-linecap="round"/>')],
  smorgastarta: ['Smörgåstårta', fsvg('0 0 80 40', '<path d="M8 30 L40 8 L72 30Z" fill="#f6e2b8"/><path d="M8 30 H72 V36 H8Z" fill="#d9b071"/><path d="M8 24 L72 24" stroke="#ff9fb0" stroke-width="3"/><path d="M14 30 L40 12 L66 30" stroke="#fff" stroke-width="3" fill="none"/><circle cx="30" cy="16" r="3" fill="#ff6b8b"/><circle cx="46" cy="15" r="3" fill="#ffd23f"/><path d="M36 10 q4 -6 8 0" stroke="#4caf50" stroke-width="2.4" fill="none"/><circle cx="56" cy="22" r="2.6" fill="#ff6b8b"/>')]
});
const HOUSE_FOOD = { lounge: ['gin', 'smorgastarta', 'gin'], nova: 'strawberry', mormor: 'pancake', farmor: 'hotdog', attic: 'beer', tyringe: 'sandwich', tyringe2: ['lollipop', 'wrapped', 'gummy'], cellar: ['gummy', 'lollipop', 'wrapped'], gbg: 'banana', ghost: 'cookie' };
export const foodFor = id => { const k = HOUSE_FOOD[id] || 'apple'; return Array.isArray(k) ? k.map(x => FOOD[x]) : Array(3).fill(FOOD[k]); };

// ---------- Vägskylt med pil som man trycker på för att åka till en annan gata ----------
export function dirSignSVG(name, dir) {
  const w = Math.max(150, name.length * 16 + 70), arrow = dir > 0
    ? `<path d="M${w - 34} 18 l18 11 -18 11z" fill="#fff"/>` : `<path d="M34 18 l-18 11 18 11z" fill="#fff"/>`;
  const tx = w / 2 + (dir > 0 ? -10 : 10);
  return `<svg viewBox="0 0 ${w} 170" xmlns="http://www.w3.org/2000/svg"><ellipse cx="${w / 2}" cy="166" rx="26" ry="4" fill="rgba(0,0,0,.14)"/>
    <rect x="${w / 2 - 5}" y="50" width="10" height="116" rx="4" fill="#8a8f98"/>
    <path d="M${dir > 0 ? 6 : 22} 8 H${dir > 0 ? w - 22 : w - 6} ${dir > 0 ? `L${w - 4} 29 L${w - 22} 50 H6` : `V50 H22 L4 29 L22 8`}Z" fill="#2f6fb8" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
    ${arrow}<text x="${tx}" y="38" text-anchor="middle" font-family="ui-rounded, system-ui, sans-serif" font-weight="800" font-size="24" fill="#fff">${name}</text></svg>`;
}


// ---------- Källaren hos Josefin och Jonatan: datorer, sällskapsspel, tärning ----------
const checker = () => { let r = ''; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) r += `<rect x="${8 + x * 14}" y="${8 + y * 14}" width="14" height="14" fill="#6b4a33"/>`; return r; };
export const diceSVG = n => {
  const P = { 1: [[50, 50]], 2: [[30, 30], [70, 70]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[30, 26], [70, 26], [30, 50], [70, 50], [30, 74], [70, 74]] }[n];
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="88" height="88" rx="18" fill="#fff" stroke="#d9d4e0" stroke-width="4"/>${P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#e5384a"/>`).join('')}</svg>`;
};
export function cellarHTML() {
  const pc = (cls, left) => `<button class="pc ${cls}" style="left:${left}%" aria-label="Dator"><div class="pc-body"><div class="pc-screen"></div></div><div class="pc-neck"></div><div class="pc-foot"></div><div class="pc-kb"></div></button>`;
  return `<svg class="window w-cellar" viewBox="0 0 100 60" overflow="visible"><rect x="2" y="2" width="96" height="56" rx="8" fill="#fff"/><rect class="w-sky" x="8" y="8" width="84" height="44" rx="4" fill="#bfe6ff"/><circle class="w-sun" cx="72" cy="26" r="9" fill="#fff7c2"/><g class="w-night"><circle cx="76.5" cy="22.5" r="8" fill="#2b3876"/><g fill="#fff"><circle cx="20" cy="18" r="1.1"/><circle cx="34" cy="28" r="1"/><circle cx="42" cy="15" r="1.1"/><circle cx="58" cy="18" r="1"/></g></g><path class="w-hill" d="M8 52 Q30 36 52 46 Q72 38 92 48 V52Z" fill="#8fd7a0"/><path d="M50 8 V52" stroke="#fff" stroke-width="3"/></svg>
    <div class="cdesk"><div class="cdesk-top"></div><i class="l1"></i><i class="l2"></i>${pc('pc1', 6)}${pc('pc2', 52)}</div>
    <svg class="posterc" viewBox="0 0 70 90" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="64" height="84" rx="5" fill="#fff"/><rect x="9" y="9" width="52" height="72" rx="3" fill="#2b2f5a"/><circle cx="35" cy="34" r="14" fill="#ffd93d"/><path d="M12 80 L26 56 L38 70 L48 58 L60 80Z" fill="#6bcb77"/><circle cx="18" cy="20" r="1.6" fill="#fff"/><circle cx="52" cy="16" r="1.6" fill="#fff"/><circle cx="48" cy="46" r="1.2" fill="#fff"/></svg>
    <button class="board" aria-label="Spelbräde"><svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="116" height="116" rx="8" fill="#a9754a"/><rect x="6" y="6" width="108" height="108" rx="5" fill="#f1dcb4"/>${checker()}
      <g class="pieces"><circle class="pi" cx="29" cy="29" r="5.5" fill="#e5384a"/><circle class="pi" cx="71" cy="43" r="5.5" fill="#e5384a"/><circle class="pi" cx="43" cy="85" r="5.5" fill="#3b82f6"/><circle class="pi" cx="85" cy="71" r="5.5" fill="#3b82f6"/><circle class="pi" cx="57" cy="57" r="5.5" fill="#ffd93d"/></g></svg></button>
    <button class="dice" aria-label="Tärning">${diceSVG(5)}</button>
    <button class="gboxes" aria-label="Spel"><svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg"><g class="gb3"><rect x="14" y="4" width="92" height="22" rx="4" fill="#ffb347"/><text x="60" y="20" text-anchor="middle" font-size="14" font-weight="800" font-family="ui-rounded,system-ui,sans-serif" fill="#fff">PUSSEL</text></g><rect x="6" y="28" width="108" height="26" rx="4" fill="#4da3ff"/><text x="60" y="47" text-anchor="middle" font-size="15" font-weight="800" font-family="ui-rounded,system-ui,sans-serif" fill="#fff">SCHACK</text><rect x="0" y="56" width="120" height="30" rx="4" fill="#e5384a"/><text x="60" y="77" text-anchor="middle" font-size="16" font-weight="800" font-family="ui-rounded,system-ui,sans-serif" fill="#fff">LUDO</text></svg></button>`;
}

// ---------- Bolibompa-draken ----------
export function dragonSVG() {
  const G = '#3fae4a', GD = '#2e8f3b', BELLY = '#f6e27a', PL = '#f58a2c';
  return `<svg viewBox="0 0 240 190" xmlns="http://www.w3.org/2000/svg" overflow="visible">
    <path d="M66 128 Q18 132 12 100 Q10 80 28 78 Q22 92 38 104 Q52 112 72 108Z" fill="${G}"/>
    <path d="M30 80 l-8 -14 l16 6z M16 96 l-14 -6 l14 -8z" fill="${PL}"/>
    <g class="rleg rl-a" style="transform-origin:96px 138px"><rect x="86" y="132" width="26" height="40" rx="12" fill="${GD}"/><ellipse cx="102" cy="172" rx="22" ry="9" fill="${GD}"/><path d="M86 174 v-4 M98 176 v-5 M110 176 v-5" stroke="#fff3c4" stroke-width="4" stroke-linecap="round"/></g>
    <g class="rleg rl-b" style="transform-origin:150px 138px"><rect x="138" y="132" width="26" height="40" rx="12" fill="${G}"/><ellipse cx="156" cy="172" rx="22" ry="9" fill="${G}"/><path d="M140 174 v-4 M152 176 v-5 M164 176 v-5" stroke="#fff3c4" stroke-width="4" stroke-linecap="round"/></g>
    <path d="M62 86 Q58 40 100 36 Q132 34 142 64 L120 62 L106 50 L96 62 L80 52Z" fill="${PL}" opacity="0"/>
    <ellipse cx="116" cy="102" rx="64" ry="50" fill="${G}"/>
    <path d="M70 70 L78 46 L88 66 L100 40 L110 62 L124 38 L130 62 L146 44 L146 70Z" fill="${PL}"/>
    <ellipse cx="122" cy="116" rx="40" ry="34" fill="${BELLY}"/>
    <path d="M88 104 H156 M86 118 H158 M92 132 H152" stroke="#e5c24a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g class="rarm ra-a" style="transform-origin:94px 98px"><path d="M94 98 Q74 116 80 134" stroke="${GD}" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="80" cy="136" r="9" fill="${GD}"/></g>
    <path d="M150 70 Q196 56 192 24 Q186 18 176 24 Q170 44 146 54Z" fill="${G}"/>
    <path d="M176 22 Q168 4 180 -2 Q190 6 184 22Z" fill="${PL}"/>
    <ellipse cx="184" cy="44" rx="40" ry="34" fill="${G}"/>
    <path d="M186 60 Q226 52 232 66 Q232 84 206 86 Q180 86 168 72Z" fill="${G}"/>
    <path d="M190 70 Q218 78 230 68 Q226 84 204 85 Q186 84 190 70Z" fill="${BELLY}"/>
    <path d="M200 74 Q214 80 226 72" stroke="#7a3a1a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="222" cy="62" r="3" fill="${GD}"/>
    <circle cx="176" cy="36" r="13" fill="#fff"/><circle cx="180" cy="37" r="7" fill="#2a221e"/><circle cx="182" cy="34" r="2.6" fill="#fff"/>
    <path d="M166 22 Q176 14 188 20" stroke="${GD}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="170" cy="60" rx="7" ry="4" fill="#ff9aa8" opacity=".5"/>
    <path d="M152 36 Q146 22 156 14 Q162 26 160 38Z" fill="${PL}"/>
    <g class="rarm ra-b" style="transform-origin:150px 98px"><path d="M150 98 Q172 112 168 132" stroke="${G}" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="168" cy="134" r="9" fill="${G}"/></g>
  </svg>`;
}

// ---------- Gunga ----------
export function swingSVG() {
  return `<svg viewBox="0 0 160 190" xmlns="http://www.w3.org/2000/svg" overflow="visible"><ellipse cx="80" cy="184" rx="66" ry="5" fill="rgba(0,0,0,.14)"/>
    <path d="M20 182 L66 12 M140 182 L94 12" stroke="#a9754a" stroke-width="10" stroke-linecap="round"/>
    <rect x="52" y="8" width="56" height="12" rx="6" fill="#8e5f3a"/>
    <path d="M30 150 L44 66 M130 150 L116 66" stroke="#c99467" stroke-width="5" stroke-linecap="round" opacity="0"/>
    <g class="sw-seat"><path d="M66 22 L56 128 M94 22 L104 128" stroke="#555a63" stroke-width="3.5" stroke-linecap="round"/>
      <rect x="48" y="126" width="64" height="12" rx="6" fill="#ff8fab"/><rect x="48" y="126" width="64" height="5" rx="2.5" fill="#ffb3c6"/></g>
    <circle cx="66" cy="20" r="4" fill="#3a3d45"/><circle cx="94" cy="20" r="4" fill="#3a3d45"/></svg>`;
}

// Jultomten i sin släde med två renar (åker åt höger). viewBox 0 0 340 140, medarna ligger vid y≈128.
export function sleighSVG() {
  const deer = (x, y, lead) => `<g class="deer">
    <path d="M${x - 30} ${y + 2} q30 -22 52 -4" stroke="#7a4a22" stroke-width="3" fill="none"/>
    <g class="legs-b"><path d="M${x - 16} ${y + 10} l-8 22 M${x + 14} ${y + 10} l-4 23" stroke="#6b4220" stroke-width="5" stroke-linecap="round"/></g>
    <ellipse cx="${x}" cy="${y}" rx="26" ry="13" fill="#a8703c"/>
    <ellipse cx="${x - 2}" cy="${y + 5}" rx="16" ry="6" fill="#e9d3b0"/>
    <path d="M${x - 26} ${y - 4} q-8 -2 -10 4 q6 2 10 0z" fill="#fff"/>
    <g class="legs-f"><path d="M${x - 12} ${y + 10} l6 23 M${x + 18} ${y + 8} l10 22" stroke="#8a5a2c" stroke-width="5" stroke-linecap="round"/></g>
    <path d="M${x + 18} ${y - 6} q8 -14 16 -22 l8 6 q-6 10 -12 22z" fill="#a8703c"/>
    <ellipse cx="${x + 38}" cy="${y - 26}" rx="13" ry="9" fill="#a8703c"/>
    <ellipse cx="${x + 49}" cy="${y - 23}" rx="6" ry="5" fill="${lead ? '#ff2e2e' : '#3b2414'}"/>
    ${lead ? `<circle cx="${x + 49}" cy="${y - 23}" r="10" fill="#ff5a5a" opacity=".25"/><circle cx="${x + 47}" cy="${y - 25}" r="1.8" fill="#fff"/>` : ''}
    <circle cx="${x + 38}" cy="${y - 29}" r="2.4" fill="#222"/>
    <path d="M${x + 28} ${y - 30} q-6 -4 -9 2 q4 2 9 0z" fill="#8a5a2c"/>
    <path d="M${x + 32} ${y - 34} q-4 -14 -14 -18 M${x + 26} ${y - 46} l-8 -2 M${x + 29} ${y - 40} l-9 2 M${x + 38} ${y - 35} q2 -14 12 -18 M${x + 45} ${y - 47} l7 -4 M${x + 42} ${y - 41} l8 1" stroke="#7a5432" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <path d="M${x + 16} ${y - 8} q6 6 16 -2" stroke="#d1322e" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="${x + 24}" cy="${y - 2}" r="3.5" fill="#ffd23f"/>
  </g>`;
  return `<svg viewBox="0 0 340 140" xmlns="http://www.w3.org/2000/svg" overflow="visible">
    <path d="M100 92 Q170 70 200 70 M100 92 Q230 72 266 62" stroke="#7a4a22" stroke-width="3" fill="none"/>
    ${deer(208, 76, false)}${deer(276, 66, true)}
    <g class="slede">
      <path d="M14 128 H118 q16 0 18 -12" stroke="#c9a227" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M34 116 v12 M96 116 v12" stroke="#c9a227" stroke-width="4"/>
      <path d="M30 30 q-8 4 -6 14" stroke="#6b3e1e" stroke-width="0" fill="none"/>
      <ellipse cx="40" cy="58" rx="24" ry="22" fill="#8b5a2b"/><path d="M32 38 q8 -10 18 0" stroke="#6b3e1e" stroke-width="4" fill="none"/>
      <rect x="28" y="40" width="10" height="12" rx="2" fill="#4fb3ff"/><rect x="42" y="44" width="11" height="10" rx="2" fill="#ffd23f"/><path d="M47.5 44 v10" stroke="#e0412f" stroke-width="2"/>
      <g class="tomte">
        <path d="M60 92 q0 -40 26 -42 q24 2 24 42z" fill="#e0242d"/>
        <path d="M66 70 q20 10 40 0" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>
        <circle cx="86" cy="42" r="15" fill="#f6d3b8"/>
        <path d="M70 44 q16 34 32 0 q-6 6 -16 6 q-10 0 -16 -6z" fill="#fff"/>
        <path d="M80 50 q6 4 12 0" stroke="#e8e8e8" stroke-width="5" stroke-linecap="round" fill="none"/>
        <circle cx="81" cy="39" r="2" fill="#222"/><circle cx="92" cy="39" r="2" fill="#222"/>
        <circle cx="86" cy="44" r="3" fill="#f08a8a"/>
        <path d="M70 34 q14 -30 34 -8 q6 8 14 6" fill="#e0242d"/><path d="M70 34 q14 -30 34 -8 q6 8 14 6 l-2 4 q-10 0 -16 -6 q-14 -6 -30 8z" fill="#e0242d"/>
        <rect x="68" y="30" width="38" height="8" rx="4" fill="#fff"/><circle cx="118" cy="34" r="5" fill="#fff"/>
        <g class="vink"><path d="M104 66 q14 -6 18 -22" stroke="#e0242d" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="122" cy="42" r="6" fill="#2b2d33"/></g>
      </g>
      <path d="M14 70 Q12 112 40 116 H112 Q132 114 134 92 Q136 76 122 76 H58 Q40 76 38 62 Q30 56 14 70Z" fill="#d1222b"/>
      <path d="M22 76 Q22 106 44 108 H110 Q124 106 126 92" stroke="#ffd23f" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M14 70 Q24 60 38 62" stroke="#ffd23f" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="74" cy="94" r="5" fill="#ffd23f"/>
    </g>
  </svg>`;
}

// ---------- Lekplatser ute i byn ----------
export function spotFishSVG() {
  return `<svg viewBox="0 0 120 150" xmlns="http://www.w3.org/2000/svg">
    <path d="M30 140 L104 8" stroke="#8a5a3b" stroke-width="6" stroke-linecap="round"/><circle cx="46" cy="112" r="9" fill="#5a6270"/><circle cx="46" cy="112" r="3.5" fill="#c9ced6"/>
    <path d="M104 8 Q112 40 100 66" stroke="#fff" stroke-width="1.6" fill="none"/>
    <g class="sp-fish"><path d="M100 66 L100 74" stroke="#fff" stroke-width="1.6"/><path d="M88 84 L80 76 Q79 84 80 92Z" fill="#ff7a45"/><ellipse cx="100" cy="84" rx="14" ry="9" fill="#ff7a45"/><circle cx="106" cy="82" r="2.6" fill="#fff"/><circle cx="106.6" cy="82" r="1.4" fill="#2a2230"/></g>
    <path d="M6 104 H62 L56 146 Q55 150 50 150 H18 Q13 150 12 146Z" fill="#4d96ff"/><ellipse cx="34" cy="104" rx="28" ry="6" fill="#2b5fae"/>
    <path d="M14 98 Q34 72 54 98" stroke="#8a95a5" stroke-width="3" fill="none"/><path d="M22 116 Q23 134 28 142" stroke="#fff" stroke-width="3" opacity=".35" fill="none" stroke-linecap="round"/></svg>`;
}
export function spotApplesSVG() {
  const ap = (x, y, c) => `<g transform="translate(${x} ${y})"><circle r="13" fill="${c}"/><ellipse cx="-4" cy="-4" rx="4" ry="6" fill="#fff" opacity=".35" transform="rotate(-20)"/><path d="M0 -12 Q0 -18 4 -20" stroke="#6b4a33" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`;
  return `<svg viewBox="0 0 140 110" xmlns="http://www.w3.org/2000/svg">
    <path d="M22 50 Q70 -16 118 50" stroke="#a8743f" stroke-width="6" fill="none"/>
    ${ap(42, 48, '#e8483c')}${ap(68, 42, '#ffc93c')}${ap(94, 48, '#7cc242')}${ap(56, 58, '#e8483c')}${ap(82, 58, '#e8483c')}
    <path d="M10 56 H130 L118 104 Q116 110 108 110 H32 Q24 110 22 104Z" fill="#d79b55"/><path d="M16 72 H124 M20 88 H120" stroke="#b57a3c" stroke-width="3.5"/>
    <rect x="6" y="50" width="128" height="11" rx="5.5" fill="#c48745"/></svg>`;
}
export function spotWashSVG() {
  return `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 160 V56 Q8 20 44 20 H116 Q152 20 152 56 V160 H128 V70 Q128 50 108 50 H52 Q32 50 32 70 V160Z" fill="#4d96ff"/>
    <path d="M8 160 V56 Q8 20 44 20 H116 Q152 20 152 56 V64 H8Z" fill="#3a7fe0"/>
    <rect x="34" y="2" width="92" height="28" rx="14" fill="#ffd93d" stroke="#fff" stroke-width="4"/>
    <text x="80" y="22" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="17" fill="#2a4f8f">TVÄTT</text>
    <g fill="#ff6b9a" opacity=".85"><rect x="40" y="56" width="8" height="40" rx="4"/><rect x="56" y="56" width="8" height="48" rx="4"/><rect x="96" y="56" width="8" height="48" rx="4"/><rect x="112" y="56" width="8" height="40" rx="4"/></g>
    <g fill="#fff" stroke="#bfe6ff" stroke-width="2"><circle class="sp-bub" cx="62" cy="128" r="11"/><circle class="sp-bub" cx="84" cy="138" r="14"/><circle class="sp-bub" cx="102" cy="124" r="9"/><circle class="sp-bub" cx="76" cy="112" r="7"/></g></svg>`;
}
export function spotPeekSVG() {
  return `<svg viewBox="0 0 160 110" xmlns="http://www.w3.org/2000/svg">
    <circle cx="42" cy="72" r="38" fill="#3f8a37"/><circle cx="118" cy="72" r="38" fill="#3f8a37"/><circle cx="80" cy="52" r="48" fill="#4f9d3a"/>
    <circle cx="50" cy="88" r="26" fill="#4f9d3a"/><circle cx="110" cy="88" r="26" fill="#4f9d3a"/><circle cx="66" cy="38" r="16" fill="#7cc95f" opacity=".7"/>
    <path d="M10 110 H150" stroke="#3a7a30" stroke-width="4"/>
    <g class="sp-eyes"><ellipse cx="68" cy="62" rx="9" ry="11" fill="#fff"/><ellipse cx="92" cy="62" rx="9" ry="11" fill="#fff"/><circle cx="70" cy="64" r="5" fill="#2a2230"/><circle cx="94" cy="64" r="5" fill="#2a2230"/><circle cx="71.5" cy="62" r="1.8" fill="#fff"/><circle cx="95.5" cy="62" r="1.8" fill="#fff"/></g>
    <circle cx="36" cy="60" r="5" fill="#ff6b9a"/><circle cx="124" cy="54" r="5" fill="#ffd93d"/><circle cx="112" cy="92" r="5" fill="#ff6b9a"/></svg>`;
}

// ---------- Ikoner till spelmenyn: stora, tydliga bilder på en egen färgad rund botten ----------
const piece = 'M0 0 H14 C14 -9 26 -9 26 0 H40 V14 C49 14 49 26 40 26 V40 H26 C26 31 14 31 14 40 H0 V26 C9 26 9 14 0 14 Z';
const put = (svg, x, y, s) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${s}" height="${s}" `);
const MENU = {
  puzzle: ['#ffd9e4', `<g transform="translate(5 30) scale(.96)"><path d="${piece}" fill="#ff6b8b" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><g transform="translate(46 -8) rotate(8 20 20)"><path d="${piece}" fill="#4d96ff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></g></g>`],
  bubbles: ['#d3eeff', '<circle cx="58" cy="42" r="24" fill="#a8dcff" stroke="#fff" stroke-width="4"/><path d="M44 34 A15 15 0 0 1 56 26" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="76" cy="72" r="12" fill="#ffc2dc" stroke="#fff" stroke-width="3.5"/><circle cx="36" cy="72" r="9" fill="#c8f0a0" stroke="#fff" stroke-width="3"/><path d="M16 90 L28 76" stroke="#ff6b6b" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="71" r="7" fill="none" stroke="#ff6b6b" stroke-width="4"/>'],
  xylophone: ['#fff0c2', '<path d="M14 38 L86 46 M14 70 L86 62" stroke="#a8743f" stroke-width="6" stroke-linecap="round"/>' + ['#ff6b6b', '#ff9f1c', '#ffd93d', '#6bcb77', '#4d96ff'].map((c, k) => { const h = 50 - k * 7, x = 17 + k * 14; return `<rect x="${x}" y="${54 - h / 2}" width="11" height="${h}" rx="4" fill="${c}" stroke="#fff" stroke-width="2.5"/>`; }).join('') + '<path d="M56 94 L78 72" stroke="#8a5a3b" stroke-width="5" stroke-linecap="round"/><circle cx="81" cy="69" r="8" fill="#ff6b6b" stroke="#fff" stroke-width="3"/>'],
  shapes: ['#e6e0ff', '<circle cx="32" cy="34" r="17" fill="#ff6b6b" stroke="#fff" stroke-width="4"/><rect x="52" y="17" width="32" height="32" rx="6" fill="#4d96ff" stroke="#fff" stroke-width="4"/><path d="M50 56 L72 88 H28Z" fill="#ffd23f" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>'],
  wood: ['#e4f4dc', '<path d="M14 40 L50 18 L86 40Z" fill="#d8463a" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><rect x="20" y="40" width="5" height="44" fill="#8a5a3b"/><rect x="75" y="40" width="5" height="44" fill="#8a5a3b"/>' + [[34, 74], [50, 74], [66, 74], [42, 59], [58, 59], [50, 44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8.5" fill="#7a4e2d"/><circle cx="${x}" cy="${y}" r="6" fill="#f0cf98"/><circle cx="${x}" cy="${y}" r="2.5" fill="none" stroke="#c58f50" stroke-width="1.4"/>`).join('') + '<rect x="16" y="83" width="68" height="5" rx="2.5" fill="#6e4426"/>'],
  memory: ['#ffe9c7', '<g transform="rotate(-8 34 52)"><rect x="12" y="24" width="40" height="54" rx="8" fill="#ff8fab" stroke="#fff" stroke-width="3.5"/><text x="32" y="60" text-anchor="middle" font-size="26" font-weight="900" fill="#fff" font-family="ui-rounded, system-ui, sans-serif">?</text></g><g transform="rotate(8 66 52)"><rect x="46" y="24" width="40" height="54" rx="8" fill="#fff" stroke="#6fb8ff" stroke-width="3.5"/>' + put(face('dog'), 48.5, 34, 35) + '</g>'],
  paint: ['#fde7f1', '<path d="M24 74 Q20 50 40 40 Q62 28 78 40 Q92 52 84 64 Q78 72 68 68 Q58 64 56 74 Q54 86 40 86 Q26 86 24 74Z" fill="#fff4dc" stroke="#c99b5e" stroke-width="3"/><circle cx="40" cy="54" r="7" fill="#ff5a5a"/><circle cx="58" cy="46" r="7" fill="#ffd93d"/><circle cx="72" cy="56" r="6" fill="#4d96ff"/><circle cx="38" cy="72" r="6" fill="#5ccf6a"/><path d="M64 88 L88 26" stroke="#8a5a3b" stroke-width="6" stroke-linecap="round"/><path d="M84 30 L90 14 L94 32Z" fill="#b57bff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>'],
  shadows: ['#e6f0ff', `<g opacity=".6">${put(pic('giraffe').replace(/(fill|stroke)="(?!none)[^"]*"/g, '$1="#4a4060"'), 38, 17, 62)}</g>` + put(pic('giraffe'), 2, 19, 62)],
  count: ['#dff5da', '<text x="36" y="72" text-anchor="middle" font-family="ui-rounded, system-ui, sans-serif" font-weight="900" font-size="58" fill="#4d96ff" stroke="#fff" stroke-width="4" paint-order="stroke">3</text><circle cx="74" cy="28" r="9" fill="#ff6b6b" stroke="#fff" stroke-width="3"/><circle cx="74" cy="51" r="9" fill="#ffd23f" stroke="#fff" stroke-width="3"/><circle cx="74" cy="74" r="9" fill="#6bcb77" stroke="#fff" stroke-width="3"/>'],
  peek: ['#d9f0ff', '<path d="M33 44 L36 20 L49 36Z M67 44 L64 20 L51 36Z" fill="#ff8a3d" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><path d="M36 38 L37 26 L44 34Z M64 38 L63 26 L56 34Z" fill="#ffd2b0"/><ellipse cx="50" cy="48" rx="20" ry="16" fill="#ff8a3d"/><path d="M36 51 Q50 66 64 51 Q50 56 36 51Z" fill="#fff"/><circle cx="43" cy="45" r="3.2" fill="#2a221e"/><circle cx="57" cy="45" r="3.2" fill="#2a221e"/><circle cx="50" cy="54" r="3" fill="#2a221e"/><circle cx="24" cy="76" r="20" fill="#4f9d3a"/><circle cx="76" cy="76" r="20" fill="#4f9d3a"/><circle cx="50" cy="82" r="22" fill="#5aa844"/><circle cx="22" cy="70" r="3" fill="#ff8fab"/><circle cx="74" cy="70" r="3" fill="#ffd23f"/><circle cx="48" cy="74" r="3" fill="#fff"/>']
};
// spel som redan har bra ritade bilder: lägg dem på en rund botten
const MENU_BG = { digger: '#fff0c2', feed: '#ffe4cf', trucks: '#d9ecff', sizes: '#fff0d9' };
export function menuIcon(g) {
  if (MENU[g]) return `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="${MENU[g][0]}"/>${MENU[g][1]}</svg>`;
  const inner = gameIcon2(g);
  if (!inner) return null;
  const body = inner.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  // ikoner med egen rund botten (r=44) förstoras så botten fyller knappen
  if (!MENU_BG[g]) return `<svg viewBox="0 0 100 100"><g transform="translate(50 50) scale(1.06) translate(-50 -50)">${body}</g></svg>`;
  return `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="${MENU_BG[g]}"/><g transform="translate(50 52) scale(.78) translate(-50 -50)">${body}</g></svg>`;
}

export function spotWoodSVG() {
  const log = (x, y) => `<circle cx="${x}" cy="${y}" r="11" fill="#7a4e2d"/><circle cx="${x}" cy="${y}" r="8" fill="#f0cf98"/><circle cx="${x}" cy="${y}" r="4" fill="none" stroke="#d2a466" stroke-width="1.6"/>`;
  return `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 40 L80 14 L146 40 Z" fill="#c0392b"/><path d="M14 40 L80 14 L146 40 L140 46 L80 22 L20 46Z" fill="#a93226"/>
    <rect x="24" y="40" width="8" height="74" rx="2" fill="#8a5a3b"/><rect x="128" y="40" width="8" height="74" rx="2" fill="#8a5a3b"/>
    ${[44, 66, 88, 110].map(x => log(x, 102)).join('')}${[55, 77, 99].map(x => log(x, 83)).join('')}${[66, 88].map(x => log(x, 64)).join('')}
    <rect x="18" y="112" width="124" height="6" rx="3" fill="#6e4426"/></svg>`;
}
