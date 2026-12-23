// Bakgrunder till spelen. Varje spel ritar sin egen scen av bitarna här: en enda svg i skärmens storlek, längst bak.
// Bakgrunden svarar aldrig på tryck – väggar, golv och gräs är inte saker. Personer och saker läggs ovanpå (crew.js, pics.js).
import { treeSVG, bushSVG, cloudSVG, houseSVG } from './art.js';
import * as art2 from './art2.js';
import { HOUSES } from './data.js';
import { upp } from './drag.js';

let n = 0;
// iPad: iPadOS lägger en egen hinna över skärmens överkant (js/top.js). Där ska bakgrunden vara slät, annars syns en kant tvärs över
// det som är ritat. top är hur långt ner den går: sol, moln och träd håller sig nedanför, och väggar får en taklist (ceiling). 0 på andra skärmar.
export let top = 0;
export function scene(root, draw) {
  top = upp();
  const W = innerWidth, H = innerHeight, el = document.createElement('div');
  el.className = 'scene';
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${draw(W, H)}</svg>`;
  root.prepend(el);
  return el;
}

// En färdig teckning på en viss plats (id:n görs unika så att toningar inte krockar med dem på gatan)
export const at = (svg, x, y, w, h, extra = '') => { const k = n++; return svg.replace(/(\bid="|url\(#)([\w-]+)/g, `$1$2-${k}`).replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" ${extra} `); };
export const box = (x, y, w, h, fill, rx = 0, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
export const oval = (x, y, rx, ry, fill, o = 1) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${o}"/>`;
// Toning uppifrån och ner
export const tone = (colors, side) => { const id = 'sc' + n++; return [`url(#${id})`, `<linearGradient id="${id}" x1="0" y1="0" x2="${side ? 1 : 0}" y2="${side ? 0 : 1}">${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`]; };
export const toned = (x, y, w, h, colors, rx = 0, side = false) => { const [f, d] = tone(colors, side); return d + box(x, y, w, h, f, rx); };

// En kulle: k.at(x) är krönets höjd, så att träd och hus kan ställas på den
export function hill(W, H, y, amp, waves, phase, colors) {
  const f = x => y + amp * Math.sin(x / W * Math.PI * 2 * waves + phase);
  let d = `M0 ${H} L0 ${f(0)}`;
  for (let x = 0; x <= W + 20; x += 20) d += ` L${x} ${f(x).toFixed(1)}`;
  const [fill, def] = tone(colors);
  return { at: f, svg: `${def}<path d="${d} L${W + 20} ${H}Z" fill="${fill}"/>` };
}
export const tree = (x, foot, h, v = 0) => (h = top ? Math.min(h, (foot - top) / .98) : h, oval(x, foot - h * .015, h * .16, h * .025, '#1d4a24', .22) + at(treeSVG(v), x - h * .3, foot - h * .98, h * .6, h));
// Huset där spelet finns (samma teckning som på gatan). x = mitten, foot = marken, h = höjden
export function house(id, x, foot, h) {
  const d = HOUSES.find(k => k.id === id), svg = (['redhouse', 'bungalow', 'gambrel', 'gbg', 'brick', 'haunted'].includes(d.style) ? art2.houseSVG(d) : houseSVG(d)).replace('class="house-svg" ', '');
  const w = h * svg.match(/viewBox="0 0 ([\d.]+)/)[1] / 340;
  return at(svg, x - w / 2, foot - h * .975, w, h);
}
export const bush = (x, foot, w) => at(bushSVG(), x - w / 2, foot - w * .56, w, w * 7 / 12);
const below = (y, r) => top ? Math.max(y, top + r) : y; // r = från mitten och upp
export const cloud = (x, y, w, o = .95) => at(cloudSVG(), x - w / 2, below(y, w / 4) - w / 4, w, w / 2, `opacity="${o}"`);
// Taklist för spelen inomhus: en slät kant i färgen c (samma som spelets färg i TOP, js/top.js) med en list under
export const ceiling = (W, u, c, list = '#fff') => !top ? '' : box(0, 0, W, top + u, c) + toned(0, top + 1.4 * u, W, 1.6 * u, ['rgba(60,30,50,.16)', 'rgba(60,30,50,0)']) + box(0, top + .3 * u, W, 1.3 * u, list) + box(0, top + 1.25 * u, W, .35 * u, '#5a3a20', 0, 'opacity=".14"');
export const sun = (x, y, r) => (y = below(y, r * 1.5), oval(x, y, r * 1.5, r * 1.5, '#ffe98a', .3) + oval(x, y, r * 1.22, r * 1.22, '#ffe98a', .4) + oval(x, y, r, r, '#ffe066'));
// Vitt staket från x0 till x1. foot = marken, h = höjden
export function fence(x0, x1, foot, h, c = '#fffaf0', d = '#dccfb8') {
  const w = h * .24, step = h * .46, n = Math.round((x1 - x0) / step);
  let s = box(x0, foot - h * .72, x1 - x0, h * .13, c) + box(x0, foot - h * .61, x1 - x0, h * .03, d) + box(x0, foot - h * .36, x1 - x0, h * .13, c) + box(x0, foot - h * .25, x1 - x0, h * .03, d);
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; s += `<path d="M${x - w / 2} ${foot} V${foot - h * .84} L${x} ${foot - h} L${x + w / 2} ${foot - h * .84} V${foot}Z" fill="${c}"/><path d="M${x + w * .22} ${foot} V${foot - h * .9} L${x + w / 2} ${foot - h * .84} V${foot}Z" fill="${d}"/>`; }
  return s;
}
// Hylla på väggen: ovansidan är på höjden y
export const shelf = (x0, x1, y, u, c = '#d39b62', d = '#a8723f') => `<path d="M${x0 + 1.5 * u} ${y + 2.6 * u} H${x1 - 1.5 * u} L${x1 - 4 * u} ${y + 7 * u} H${x0 + 4 * u}Z" fill="#5a3a20" opacity=".12"/>` + [x0 + 6 * u, x1 - 6 * u].map(x => `<path d="M${x - .9 * u} ${y + 2 * u} h${1.8 * u} v${5 * u} q${-.9 * u} ${1.2 * u} ${-1.8 * u} 0Z" fill="${d}"/>`).join('') + box(x0, y, x1 - x0, 2.6 * u, c, .7 * u) + box(x0, y, x1 - x0, .8 * u, '#fff', .4 * u, 'opacity=".32"') + box(x0, y + 1.9 * u, x1 - x0, .7 * u, d, .35 * u);
// Vimplar i ett snöre från (x0, y) till (x1, y)
export function bunting(x0, x1, y, sag, u, colors = ['#ff8fab', '#ffd23f', '#6bcb77', '#4d96ff', '#c77dff']) {
  const f = t => y + sag * 4 * t * (1 - t), n = Math.round((x1 - x0) / (6.4 * u));
  let s = `<path d="M${x0} ${y} Q${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}" stroke="#fff" stroke-width="${.5 * u}" fill="none"/>`;
  for (let i = 0; i < n; i++) { const a = (i + .12) / n, b = (i + .88) / n, m = (a + b) / 2, X = t => x0 + (x1 - x0) * t; s += `<path d="M${X(a)} ${f(a)} L${X(b)} ${f(b)} L${X(m)} ${f(m) + 6 * u}Z" fill="${colors[i % colors.length]}"/>`; }
  return s;
}
// Tuvor och små blommor utspridda i gräset (samma varje gång, så att inget hoppar när nivån byts)
export function meadow(x0, x1, y0, y1, count, u, flowers = true) {
  let s = '';
  for (let i = 0; i < count; i++) {
    const x = x0 + (x1 - x0) * ((i * .618 + .13) % 1), y = y0 + (y1 - y0) * ((i * .377 + .2) % 1);
    s += i % 3 === 2 && flowers
      ? `<path d="M${x} ${y} v${-1.7 * u}" stroke="#4f9d4a" stroke-width="${.35 * u}"/>` + [0, 1, 2, 3, 4].map(k => oval(x + Math.cos(k * 1.257) * .6 * u, y - 2.1 * u + Math.sin(k * 1.257) * .6 * u, .5 * u, .5 * u, ['#fff', '#ffd3e2', '#fff2b0'][i % 9 / 3 | 0])).join('') + oval(x, y - 2.1 * u, .42 * u, .42 * u, '#ffc93c')
      : `<path d="M${x - .9 * u} ${y - 1.3 * u} Q${x - .5 * u} ${y - .4 * u} ${x} ${y} Q${x - .1 * u} ${y - 1.2 * u} ${x + .1 * u} ${y - 1.9 * u} M${x} ${y} Q${x + .5 * u} ${y - .5 * u} ${x + 1 * u} ${y - 1.2 * u}" stroke="#3f8f45" stroke-width="${.38 * u}" fill="none" stroke-linecap="round" opacity=".55"/>`;
  }
  return s;
}
// Plankor som ligger ner (golv och bord). far: plankorna blir bredare närmare oss
export function planks(W, y0, y1, rows, a, b, u, far = false) {
  let s = toned(0, y0, W, y1 - y0, [a, b]), y = y0;
  for (let r = 0; r < rows; r++) {
    const h = (y1 - y0) * (far ? (r + 1.5) / (rows * (rows + 1) / 2 + rows / 2) : 1 / rows), L = W / 2.6;
    if (r) s += `<path d="M0 ${y} H${W}" stroke="#7a4a24" stroke-opacity=".28" stroke-width="${.35 * u}"/><path d="M0 ${y + .4 * u} H${W}" stroke="#fff" stroke-opacity=".16" stroke-width="${.3 * u}"/>`;
    for (let x = L * ((r * .43) % 1); x < W; x += L) s += `<path d="M${x} ${y} V${y + h}" stroke="#7a4a24" stroke-opacity=".22" stroke-width="${.3 * u}"/>`;
    s += `<path d="M${W * ((r * .37 + .1) % .8)} ${y + h * .5} q${W * .06} ${-h * .16} ${W * .13} 0" stroke="#7a4a24" stroke-opacity=".12" stroke-width="${.35 * u}" fill="none" stroke-linecap="round"/>`;
    y += h;
  }
  return s;
}
