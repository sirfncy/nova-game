// Familjen i spelen: de som bor i huset är med, hejar när det går bra och svarar när man trycker på dem.
// Kläderna från garderoben följer med (setDress anropas i main.js).
import { HOUSES } from './data.js';
import { personSVG } from './art.js';
import { sfx } from './audio.js';
import { say } from './extras.js';

const ALL = new Map(HOUSES.flatMap(h => [...h.family, ...(h.upstairs || []), ...(h.basement || [])]).map(p => [p.name, p]));
let dress = p => p;
export const setDress = fn => { dress = fn; };
export const who = name => dress(ALL.get(name));

// spela en CSS-animation från början och ta bort klassen efteråt
const again = (el, cls, ms) => {
  el.classList.remove(cls); el.getBoundingClientRect(); el.classList.add(cls);
  clearTimeout(el['_' + cls]);
  el['_' + cls] = setTimeout(() => el.classList.remove(cls), ms);
};
const voice = p => p.kind === 'dog' ? sfx.bark() : p.kind === 'cat' ? sfx.meow() : p.kind === 'ghost' ? sfx.boo() : sfx.giggle();
export function hello(name) { voice(ALL.get(name)); say(name, null, true); }

function make(root, name, cls, css, svg) {
  const el = document.createElement('button');
  el.className = 'crew ' + cls;
  el.dataset.who = name;
  el.setAttribute('aria-label', name);
  el.style.cssText = css + `;--d:${-(Math.random() * 3).toFixed(2)}s`;
  el.innerHTML = svg;
  // bara om fingret sattes ner på personen (inte på en bubbla som just försvann framför)
  let t = 0;
  el.addEventListener('pointerdown', () => { t = Date.now(); });
  el.addEventListener('tap', () => { if (Date.now() - t > 900) return; hello(name); again(el, 'jump', 620); again(el, 'wave', 1900); });
  root.append(el);
  return el;
}

// Hela personen. x = mitten, foot = var fötterna står, h = hur hög en vuxen är (barn och djur blir mindre själva).
// more: kläder som byts bara här, t.ex. badkläder. prop: något i den lyfta handen (svg, handen är vid 90,48). flip: spegelvänd.
export function stand(root, name, { x, foot, h, z = 1, more = null, prop = '', flip = false }) {
  const p = who(name), H = h * (p.size || 1), W = H * 100 / 168;
  const el = make(root, name, 'crew-stand' + (flip ? ' flip' : ''), `left:${x - W / 2}px;top:${foot - H * .97}px;width:${W}px;height:${H}px;z-index:${z}`, personSVG(more ? { ...p, ...more } : p));
  const hand = prop && el.querySelector('.fore');
  if (hand) { hand.insertAdjacentHTML('afterbegin', prop); el.classList.add('hold'); }
  return el;
}

// Var huvudet börjar och var axlarna tar slut i figuren (andel av höjden)
const BUST = p => p.kind === 'cat' ? [.33, .72] : p.kind === 'dog' ? [.22, .7] : p.kind === 'ghost' ? [.2, .72] : p.kid ? [.12, .57] : [.04, .47];
// Hur hög "en vuxen" får vara för att huvud och axlar ska rymmas på v pixlar ovanför kanten och resten av kroppen på below pixlar under den
export const fits = (name, v, below = 1e4) => { const p = ALL.get(name), [a, b] = BUST(p); return Math.min(v / (b - a), below / (.97 - b)) / (p.size || 1); };
// Någon som står bakom något: huvudet och axlarna syns ovanför kanten. x = mitten, edge = kantens höjd, h = vuxenhöjd
export function behind(root, name, { x, edge, h, ...more }) {
  const p = ALL.get(name), H = h * (p.size || 1);
  const el = stand(root, name, { x, foot: edge + H * (.97 - BUST(p)[1]), h, ...more });
  if (p.kind === 'dog') el.classList.add('no-tail'); // bara svanstippen skulle sticka upp, lös bredvid hunden
  return el;
}

// Någon som kikar upp bakom en kant: ögon och näsa syns, och händerna (eller tassarna) håller i kanten.
// x = mitten, edge = kantens höjd, h = hur mycket som syns över kanten.
export function peep(root, name, { x, edge, h, z = 1 }) {
  const p = who(name), W = h / .74;
  const el = make(root, name, 'crew-peep', `left:${x - W / 2}px;top:${edge - h}px;width:${W}px;height:${h}px;z-index:${z}`,
    `<span>${personSVG(p, { head: true })}</span><i style="background:${p.kind ? p.chest || p.tint || '#fff' : p.gloves || p.skin}"></i><i style="background:${p.kind ? p.chest || p.tint || '#fff' : p.gloves || p.skin}"></i>`);
  return el;
}

// Någon som sitter i en maskin: huvudet som svg inne i maskinens teckning (s = bredd). Ropa på ride(root) när teckningen är på plats.
export const seat = (name, x, y, s) => { const p = who(name); return `<g class="crew-ride" data-who="${name}">${personSVG(p, { head: true, attrs: `x="${x}" y="${y}" width="${s}" height="${s}"${p.kind && !(p.wear && p.wear.hat) ? ' style="overflow:hidden"' : ''}` })}</g>`; };
export function ride(root, extra) {
  root.querySelectorAll('.crew-ride').forEach(el => el.addEventListener('tap', () => { hello(el.dataset.who); again(el, 'jump', 620); extra && extra(el); }));
}

// En sak i spelet som svarar på tryck: skuttar till, låter och säger vad den är (ankan, krabban, båten ...). x = mitten, foot = var den står
export function thing(root, svg, { x, foot, w, h = w, z = 1, word, snd, cls = '' }) {
  const el = document.createElement('button');
  el.className = 'sc-thing ' + cls;
  el.setAttribute('aria-label', word);
  el.style.cssText = `left:${x - w / 2}px;top:${foot - h}px;width:${w}px;height:${h}px;z-index:${z}`;
  el.innerHTML = svg;
  el.addEventListener('tap', () => { snd && snd(); say(word, null, true); again(el, 'jump', 620); });
  root.append(el);
  return el;
}

// Någon gör ett glatt skutt. Turas om; all = alla på en gång.
export function cheer(root, all) {
  const c = [...root.querySelectorAll('.crew, .crew-ride')];
  if (!c.length) return;
  root._turn = ((root._turn ?? -1) + 1) % c.length;
  (all ? c : [c[root._turn]]).forEach((el, i) => setTimeout(() => { again(el, 'jump', 620); if (all) again(el, 'wave', 1700); }, i * 110));
}
// Alla gungar till, t.ex. när en ton spelas
export function bop(root) { root.querySelectorAll('.crew').forEach((el, i) => { el.style.setProperty('--r', (i + (root._bop | 0)) % 2 ? '4deg' : '-4deg'); again(el, 'bop', 320); }); root._bop = (root._bop | 0) + 1; }
