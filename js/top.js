// ============================================================
//  Skärmens överkant på iPad
//  Under statusraden lägger iPadOS en egen hinna över spelet: 60 % av sidans bakgrundsfärg, lite suddigt,
//  en fjärdedel mättare och en aning ljusare. Med fel färg blir det en list med tydlig kant högst upp.
//  Därför får sidan alltid den bakgrund som gör att hinnan inte syns mot det som är överst just då.
//  (Bakgrunden själv syns aldrig, för spelet täcker hela skärmen.)
// ============================================================

// Färgen överst på skärmen: snittet av de översta 40 bildpunkterna, mätt i varje rum och spel.
// Rummen heter som sina teman (openRoom i main.js), med '-dark' när lampan är släckt. Spelen heter som i menyn.
// I rummen och i spelen inomhus är det färgen på taklisten (.tak i css/style.css, ceiling i scenes.js).
export const TOP = {
  start: '#90d3ff', iris: '#fff4d6',
  day: '#66bffb', night: '#0e1843', rain: '#8190a5',
  // rummen
  victor: '#e7e3ed', 'victor-dark': '#898aa5', nova: '#f1e4df', 'nova-dark': '#8f899c', gbg: '#e9ebef', 'gbg-dark': '#8588a0',
  mormor: '#f9eee8', 'mormor-dark': '#918d9f', farmor: '#f2dedb', 'farmor-dark': '#92899b', tyringe: '#f1e8d1', 'tyringe-dark': '#908d94',
  tyringe2: '#e5eaef', 'tyringe2-dark': '#898ea6', ghost: '#b3a5d1', 'ghost-dark': '#6d6795',
  attic: '#c29f79', 'attic-dark': '#63555d', lounge: '#c3bece', 'lounge-dark': '#747592', cellar: '#bfb9ca', 'cellar-dark': '#616082',
  // spelen
  puzzle: '#ffeaee', bubbles: '#ecf9fd', xylophone: '#ee7369', shapes: '#e6f4ff', digger: '#a3d9fd', feed: '#acdeff',
  trucks: '#a3dafe', ghosts: '#221a44', count: '#def3ed', sizes: '#fff4de', fish: '#92d4ff', apples: '#9dd7ff',
  peek: '#acddfe', wash: '#e4f5fc', wood: '#a8dcfd', memory: '#abdcfc', paint: '#fff4e5', shadows: '#b93049'
};

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// färgen under ett halvgenomskinligt lager (menyn, garderoben)
export const veil = (t, h, k) => { const a = rgb(t), b = rgb(h); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join(''); };

// Hinnan räknad baklänges: vilken bakgrund ger precis färgen t när hinnan ligger över?
export function under(t) {
  const c = rgb(t).map(v => v / 255), d = c.map(v => v - .03), y = .2126 * d[0] + .7152 * d[1] + .0722 * d[2];
  return c.map((v, i) => Math.round(Math.min(1, Math.max(0, (y + (d[i] - y) / 1.25 - .4 * v) / .6)) * 255));
}

let shown = TOP.day, dark = false;
export function setTop(t, ms = 420, wait = 0) {
  shown = t;
  if (!dark) paint(t, ms, 'ease', wait);
}
// Viloläget (rest.js): svart överkant så länge skärmen är mörk, sedan tillbaka till den färg som gäller.
// ms och ease ska vara samma som för #rest i style.css, annars syns överkanten medan det mörknar.
export function darkTop(on, ms, ease) { dark = on; paint(on ? '#000000' : shown, ms, ease, 0); }
function paint(t, ms, ease, wait) {
  const s = document.documentElement.style;
  s.transition = `background-color ${ms}ms ${ease} ${wait}ms`;
  s.backgroundColor = `rgb(${under(t)})`;
}
