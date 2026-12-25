import './rest.js'; // först: spelets klockor går genom den
import { HOUSES } from './data.js';

import * as art from './art.js';
import * as art2 from './art2.js';
import { unlock, sfx, call } from './audio.js';
import { confetti, hearts, burst } from './fx.js';
import puzzle from './games/puzzle.js';
import bubbles from './games/bubbles.js';
import xylophone from './games/xylophone.js';
import shapes from './games/shapes.js';
import digger from './games/digger.js';
import feed from './games/feed.js';
import count from './games/count.js';
import trucks from './games/trucks.js';
import ghosts from './games/ghosts.js';
import sizes from './games/sizes.js';
import fish from './games/fish.js';
import apples from './games/apples.js';
import peek from './games/peek.js';
import wash from './games/wash.js';
import wood from './games/wood.js';
import memory from './games/memory.js';
import paint from './games/paint.js';
import shadows from './games/shadows.js';
import { choicesFor, partsFor, wear, garmentFor, wardrobeSVG, wardrobeVars, PARTS } from './wardrobe.js';
import * as edges from './edges.js';
import { nookHTML, gamerCorner, gamerSVG, PAD } from './gamer.js';
import { startHelp } from './help.js';
import { initExtras, isRaining, dropGift, colorName, say } from './extras.js';
import { addToy, lullaby, react } from './toys.js';
import { tapHouse } from './street.js';
import { setDress, BUST } from './crew.js';
import { face, pic } from './pics.js';
import { TOP, veil, setTop } from './top.js';

const GAMES = { puzzle, bubbles, xylophone, shapes, digger, feed, count, trucks, ghosts, sizes, fish, apples, peek, wash, wood, memory, paint, shadows };
const LEVELS = { puzzle: 4, bubbles: 6, xylophone: 6, shapes: 6, digger: 6, feed: 6, count: 6, trucks: 6, ghosts: 6, sizes: 6, fish: 6, apples: 6, peek: 6, wash: 6, wood: 6, memory: 6, paint: 6, shadows: 6 };
const NEW_STYLES = new Set(['redhouse', 'bungalow', 'gambrel', 'gbg', 'brick', 'haunted']);
const $ = s => document.querySelector(s);
const world = $('#world'), scroller = $('#scroller'), street = $('#street');
const roomEl = $('#room'), gameEl = $('#game'), back = $('#back'), irisEl = $('#iris'), hint = $('#hint');
const fxLayer = $('#fx');
let streetPos = null; // var på gatan man är (0–1), se onScroll
const vhPx = n => innerHeight * n / 100;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const wait = ms => new Promise(r => setTimeout(r, ms));
const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

// Lås zoom/gester och lås upp ljud vid första tryck
['gesturestart', 'gesturechange', 'contextmenu'].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));
document.addEventListener('pointerdown', unlock, { capture: true });
document.addEventListener('touchend', unlock, { capture: true });

// ---------- Tryck med flera fingrar ----------
// Webbläsarens 'click' tappas bort när flera fingrar är på skärmen, så vi bygger
// egna 'tap'-händelser per finger (pointerId) och sväljer de vanliga klicken.
{
  const downs = new Map();
  document.addEventListener('pointerdown', e => downs.set(e.pointerId, { x: e.clientX, y: e.clientY, t: Date.now(), el: e.target }), true);
  document.addEventListener('pointerup', e => {
    const d = downs.get(e.pointerId); downs.delete(e.pointerId);
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12 || Date.now() - d.t > 800) return;
    const el = d.el.isConnected ? d.el : document.elementFromPoint(e.clientX, e.clientY);
    el && el.dispatchEvent(new CustomEvent('tap', { bubbles: true, detail: { x: e.clientX, y: e.clientY } }));
  }, true);
  document.addEventListener('pointercancel', e => downs.delete(e.pointerId), true);
  document.addEventListener('click', e => { if (e.isTrusted && e.detail > 0) { e.stopPropagation(); e.preventDefault(); } }, true);
}

// Försök låsa till liggande (fungerar i installerad app/helskärm där det stöds)
document.addEventListener('pointerdown', () => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} }, { once: true });

// Följ ett finger (pointerId) via window – tål att elementet flyttas eller byts ut
// Håller man fingret nära skärmkanten panorerar gatan så man kan flytta saker längre
function follow(e, move, end) {
  const pid = e.pointerId;
  let last = e, raf = 0;
  const tick = () => {
    const zone = Math.max(vhPx(14), innerWidth * .08), x = last.clientX;
    const v = x < zone ? -(zone - x) / zone : x > innerWidth - zone ? (x - (innerWidth - zone)) / zone : 0;
    const sc = state === 'world' ? scroller : state === 'room' && roomEl.classList.contains('wide') ? roomEl : null;
    if (v && sc) {
      const before = sc.scrollLeft;
      sc.scrollLeft += v * vhPx(1.4);
      if (sc.scrollLeft !== before) move(last);
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  const mv = ev => { if (ev.pointerId === pid) { last = ev; move(ev); } };
  const up = ev => {
    if (ev.pointerId !== pid) return;
    cancelAnimationFrame(raf);
    removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    end(ev);
  };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
}

// ---------- Framsteg ----------

// ---------- Gatan ----------
const decor = [[() => art.treeSVG(0), '34vh', 'tree'], [art.bushSVG, '9vh', 'bush'], [art.flowersSVG, '8vh', 'flowers'], [art.lampSVG, '24vh', 'lamp'],
  [() => art.treeSVG(1), '30vh', 'tree'], [art.bushSVG, '10vh', 'bush'], [() => art.treeSVG(3), '30vh', 'tree'], [art.flowersSVG, '8vh', 'flowers']];

function item(html, h, kind) {
  const d = document.createElement('div');
  d.className = 'item';
  if (kind) d.dataset.kind = kind;
  d.style.height = h;
  d.innerHTML = html;
  street.append(d);
  return d;
}
function critter(cls, html, h, label) {
  const c = document.createElement('button');
  c.className = 'critter ' + cls;
  c.style.height = h;
  c.setAttribute('aria-label', label);
  c.innerHTML = html;
  c._p = { x: 0, y: 0 };
  street.append(c);
  return layer(c);
}
// Alla figurer står framför hus, spel och parkerade bilar, och små framför stora, så att man alltid kan ta upp dem (se #street i CSS)
const layer = a => { a.style.setProperty('--z', clamp(Math.round(26 - Math.sqrt(a.offsetWidth * a.offsetHeight) / vhPx(1)), 5, 24)); return a; };
// Spökkatten tonar bort och kommer tillbaka när man trycker på honom
const vanish = f => { restart(f, 'vanish'); clearTimeout(f._van); f._van = setTimeout(() => f.classList.remove('vanish'), 1200); };
function critterSound(c) {
  if (c._snd) { c._snd(); restart(c, 'bark'); if (c._ghost) vanish(c); return; }
  if (c.classList.contains('dragon')) dragonRoar();
  else if (c.classList.contains('runner')) { sfx.giggle(); restart(c.firstChild, 'flipjump'); }
  else if (c.classList.contains('pet')) { sfx.bark(); restart(c, 'bark'); }
  else if (c.classList.contains('horse')) { sfx.neigh(); restart(c, 'munch'); }
  else { sfx.moo(); restart(c, 'munch'); }
}

const FAMILY = Object.fromEntries(HOUSES.flatMap(h => [...h.family, ...(h.upstairs || []), ...(h.basement || [])]).map(p => [p.name, p]));

// Lekplatser ute i byn: tryck så börjar ett spel (en liten stjärna visar att man kan leka där)
function spot(game, svg, h, label) {
  const b = document.createElement('button');
  b.className = 'spot';
  b.dataset.game = game;
  b.style.height = h;
  b.setAttribute('aria-label', label);
  b.innerHTML = svg;
  b.addEventListener('tap', () => worldGame(game, b, label));
  street.append(b);
  return b;
}

function areaSign(name, dir) {
  const d = item(art2.dirSignSVG(name, dir), '19vh', 'sign');
  d.setAttribute('aria-label', name);
}

// En gata: Göteborgshusen till vänster om Novas hus, Tyringehusen till höger
function buildWorld() {
  street.innerHTML = '';
  const ground = document.createElement('div');
  ground.className = 'ground';
  ground.innerHTML = '<div class="road"></div>';
  street.append(ground);
  edges.buildShore(street); // havet längst till vänster
  spot('fish', art2.spotFishSVG(), '17vh', 'Fiska');
  item(art.treeSVG(2), '38vh', 'tree');
  item(art.flowersSVG(), '8vh', 'flowers');
  const houses = ['west', 'gbg', 'home', 'tyringe'].flatMap(g => HOUSES.filter(h => h.street === g));
  houses.forEach((h, i) => {
    if (h.id === 'nova') areaSign('Göteborg', -1);
    if (h.id === 'mormor') { item(art.treeSVG(5), '36vh', 'tree'); spot('apples', art2.spotApplesSVG(), '11vh', 'Plocka äpplen'); }
    if (h.id === 'ghost') areaSign('Fågelsudd', 1); // skylt som pekar mot spökhuset
    const lot = document.createElement('div');
    lot.className = 'lot';
    lot.dataset.id = h.id;
    const btn = document.createElement('button');
    btn.className = 'house';
    btn.style.setProperty('--d', i * 1.3 + 's');
    if (h.scale) btn.style.height = `calc(var(--hh) * ${h.scale})`;
    btn.setAttribute('aria-label', h.family.map(p => p.name).join(' & ') || 'Hus');
    btn.innerHTML = h.image ? `<img src="${h.image}" alt="" draggable="false">` : NEW_STYLES.has(h.style) ? art2.houseSVG(h) : art.houseSVG(h);
    btn.addEventListener('tap', e => {
      // Bara dörren öppnar huset (lite generös träffyta runt dörren)
      const dl = lot.querySelector('.door-leaf');
      if (dl) {
        const r = dl.getBoundingClientRect(), m = Math.max(vhPx(2.5), 16), { x, y } = e.detail || {}; // minst 16px marginal på små skärmar
        if (!(x >= r.left - m && x <= r.right + m && y >= r.top - m && y <= r.bottom + m)) return tapHouse(h, btn, x, y, { restart, floatUp, isOut: n => !!spawned[n] });
      }
      knock(h, lot, btn);
    });
    lot.append(btn);
    if (h.poop) [18, 52, 86].forEach(x => makePoop(lot, x));
    street.append(lot);
    if (h.id === 'nova') areaSign('Tyringe', 1);
    if (h.id === 'tyringe') spot('wash', art2.spotWashSVG(), '20vh', 'Biltvätt');
    if (h.roundPool) item(art2.poolRoundSVG(), '14vh', 'pool').classList.add('pool');
    if (h.pool) item(art2.poolSVG(), '13vh', 'pool').classList.add('pool');
    if (h.pet) {
      const pet = critter('pet', art.personSVG(h.pet), h.pet.kind === 'cat' ? '9vh' : '15vh', h.pet.name);
      pet._adopt = true; pet._cat = h.pet.kind === 'cat'; spawned[h.pet.name] = pet;
      pet.addEventListener('tap', () => h.pet.kind === 'cat' ? (sfx.meow(), restart(pet, 'bark')) : critterSound(pet));
      // Husdjuret står utanför dörren (precis till höger om den så dörren går att trycka på)
      const dl = lot.querySelector('.door-leaf');
      if (dl) {
        const lr = lot.getBoundingClientRect(), dr = dl.getBoundingClientRect();
        pet.style.cssText += `;position:absolute;margin:0;bottom:-1vh;left:${dr.right - lr.left + vhPx(.5)}px`;
        lot.append(pet);
      }
    }
    if (h.car) {
      const car = document.createElement('button');
      car.className = 'car';
      car.style.height = h.car.kind === 'suv' ? '16vh' : '13vh';
      car.setAttribute('aria-label', h.car.label || 'Bil');
      car.dataset.say = colorName(h.car.color) + ' bil';
      car.innerHTML = art.carSVG(h.car.kind, h.car.color);
      car.addEventListener('tap', () => driveCar(car));
      street.append(car);
    }
    const [svg, hh, kind] = decor[i % decor.length];
    item(svg(), hh, kind);
    if (h.id === 'gbg' || h.id === 'mormor' || h.id === 'farmor') item(art2.tomatoSVG(), '16vh', 'tomato');
    item(art.treeSVG(i % 2 ? 4 : 1), '32vh', 'tree');
    if (h.id === 'nova') {
      const cow = critter('cow', art.cowSVG(), '15vh', 'Ko');
      cow.addEventListener('tap', () => critterSound(cow));
    }
    if (h.id === 'mormor') {
      item(art2.swingSVG(), '19vh', 'swing');
      const horse = critter('horse', art2.horseSVG(), '19vh', 'Häst');
      horse.addEventListener('tap', () => critterSound(horse));
    }
  });
  item(art.treeSVG(0), '36vh', 'tree');
  item(art.flowersSVG(), '8vh', 'flowers');
  item(art.treeSVG(2), '30vh', 'tree');
  spot('peek', art2.spotPeekSVG(), '12vh', 'Tittut');
  edges.buildWoods(street); // skogen längst till höger
  // vedboden står inne i skogen
  const wd = spot('wood', art2.spotWoodSVG(), '13vh', 'Lägg ved');
  street.querySelector('.woods').append(wd);
  wd.classList.add('in-woods');
}
// Vägens ändar i px (vid stranden och in i skogen) – fordon och figurer håller sig där emellan
const roadL = () => vhPx(edges.SHORE_LAND);
const roadR = () => street.offsetWidth - vhPx(edges.WOODS_VH - edges.WOODS_ROAD);

function centerNova() {
  const l = street.querySelector('.lot[data-id=nova]');
  if (l) { scroller.scrollLeft = Math.max(0, l.offsetLeft + l.offsetWidth / 2 - innerWidth / 2); sizeLayers(); }
}

// ---------- Hundbajs (tryck så försvinner det) ----------
function makePoop(lot, xPct) {
  const p = document.createElement('button');
  p.className = 'poop';
  p.setAttribute('aria-label', 'Bajs');
  p.style.left = xPct + '%';
  p.innerHTML = art2.poopSVG();
  p.addEventListener('tap', e => {
    e.stopPropagation();
    if (p.classList.contains('gone')) return;
    const r = p.getBoundingClientRect();
    sfx.poof();
    burst(r.left + r.width / 2, r.top + r.height / 2, { n: 12, r: r.width, colors: ['#fff', '#ffd93d', '#9ad8ff'] });
    p.classList.add('gone');
    setTimeout(() => p.classList.remove('gone'), rnd(25000, 50000)); // Edie gör en ny …
  });
  lot.append(p);
}

// ---------- Äpplen och tomater ----------
const APPLE = '<svg viewBox="0 0 24 24"><circle cx="12" cy="14" r="9" fill="#ff5e5e"/><circle cx="9" cy="11" r="2.4" fill="#fff" opacity=".55"/><path d="M12 6 q1 -4 5 -5" stroke="#6b4a2e" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
const FRUIT = { apple: APPLE, tomato: art2.TOMATO };
function restTop(size) { return street.clientHeight - vhPx(17 + Math.random() * 4) - size; }
function dropFruit(el) {
  const size = el.offsetHeight, from = parseFloat(el.style.top), rest = restTop(size);
  if (from >= rest - 2) return;
  el.style.top = rest + 'px';
  const bounce = vhPx(3);
  el.animate([{ transform: `translateY(${from - rest}px)`, easing: 'cubic-bezier(.5,0,1,.6)' }, { transform: 'translateY(0)', offset: .62 },
    { transform: `translateY(${-bounce}px)`, easing: 'ease-out', offset: .78 }, { transform: 'translateY(0)', easing: 'ease-in' }],
    { duration: 700 }).onfinish = () => sfx.pling(2);
}
function makeFruit(x, y, kind) {
  const el = document.createElement('div');
  el.className = 'apple';
  el.innerHTML = FRUIT[kind] || APPLE;
  street.append(el);
  const size = el.offsetHeight;
  el.style.left = x - size / 2 + 'px';
  el.style.top = y - size / 2 + 'px';
  el.addEventListener('pointerdown', e => dragFruit(el, e));
  return el;
}
const EATERS = '.cow, .pet, .horse, .runner, .dragon, .spawn';
function dragFruit(el, e) {
  const size = el.offsetHeight;
  e.preventDefault(); e.stopPropagation();
  el.getAnimations().forEach(a => a.cancel());
  el.classList.add('drag');
  sfx.boing(3);
  follow(e, ev => {
    const sr = street.getBoundingClientRect();
    const cx = clamp(ev.clientX, 4, innerWidth - 4), cy = clamp(ev.clientY, vhPx(8), innerHeight - 4);
    el.style.left = cx - sr.left - size / 2 + 'px';
    el.style.top = cy - sr.top - size / 2 + 'px';
  }, () => {
    el.classList.remove('drag');
    const ar = el.getBoundingClientRect(), ax = ar.left + ar.width / 2, ay = ar.top + ar.height / 2;
    // Närmaste djur (eller flickan) inom en generös radie äter
    const near = c => { const r = c.getBoundingClientRect(); return Math.hypot(Math.max(r.left - ax, 0, ax - r.right), Math.max(r.top - ay, 0, ay - r.bottom)); };
    const eater = [...street.querySelectorAll(EATERS)].map(c => [c, near(c)]).filter(([, d]) => d < vhPx(14)).sort((a, b) => a[1] - b[1])[0]?.[0];
    if (!eater) return dropFruit(el);
    const r = eater.getBoundingClientRect();
    el.remove();
    sfx.munch();
    if (eater.classList.contains('runner')) { setTimeout(sfx.giggle, 400); runnerJump(); }
    else setTimeout(() => critterSound(eater), 450);
    hearts(r.left + r.width / 2, r.top + r.height * 0.2);
  });
}
street.addEventListener('pointerdown', e => {
  const g = e.target.closest && e.target.closest('.tapple');
  if (!g || g.dataset.gone) return;
  g.dataset.gone = 1;
  const r = g.querySelector('.ap').getBoundingClientRect(), sr = street.getBoundingClientRect();
  g.style.display = 'none';
  sfx.pop();
  const el = makeFruit(r.left + r.width / 2 - sr.left, r.top + r.height / 2 - sr.top, g.dataset.fruit || 'apple');
  dragFruit(el, e); // dra direkt från trädet – släpps den utan att flyttas trillar den ner
  setTimeout(() => { g.style.display = ''; delete g.dataset.gone; }, 30000);
});

// ---------- Dra och flytta djuren (och bada i poolen) ----------
// Positionen sparas i c._p och sätts med CSS 'translate' så djurens egna animationer (transform) fortsätter fungera.
const setT = (el, p) => { el.style.translate = `${p.x}px ${p.y}px`; };
street.addEventListener('pointerdown', e => {
  const a = e.target.closest && e.target.closest('.critter');
  if (!a || a._drag) return;
  e.stopPropagation(); // inte scrolla gatan med musen samtidigt
  a._drag = true;
  if (a._w) { // Pippi och draken: fånga var de är just nu och pausa springandet
    const cur = a.getBoundingClientRect(), sr0 = street.getBoundingClientRect();
    a._w.anim && a._w.anim.cancel(); clearTimeout(a._w.timer);
    a.classList.remove('running');
    a._p = { x: cur.left - sr0.left, y: a._p.y }; setT(a, a._p); a._w.x = a._p.x;
  }
  if (a._swing) leaveSwing(a);
  const sx = e.clientX, sy = e.clientY, sl0 = scroller.scrollLeft;
  let moved = false, o = { ...a._p };
  follow(e, ev => {
    const dx = ev.clientX - sx + (scroller.scrollLeft - sl0), dy = ev.clientY - sy;
    if (!moved && Math.hypot(dx, dy) < 12) return;
    if (!moved) {
      moved = true; a.classList.add('lifted'); sfx.boing(1);
      if (a._adopt) o = moveOut(a); // husdjuret följer med ut på gatan, annars hamnar det bakom grannhuset och går inte att ta upp igen
      if (a.classList.contains('swim')) { a.classList.remove('swim', 'sea'); a.style.clipPath = ''; }
    }
    const sr = street.getBoundingClientRect(), r0 = a.getBoundingClientRect();
    const p = { x: o.x + dx, y: Math.min(vhPx(2), o.y + dy) };
    const left = r0.left - a._p.x + p.x; // håll djuret på gatan
    if (left < sr.left) p.x += sr.left - left;
    if (left + r0.width > sr.right) p.x -= left + r0.width - sr.right;
    a._p = p; setT(a, p);
    if (a.classList.contains('spawn') || a._adopt) figBtn.classList.toggle('hot', overMenu(ev));
  }, ev => {
    a._drag = false; figBtn.classList.remove('hot');
    if (moved && (a.classList.contains('spawn') || a._adopt) && overMenu(ev)) { putBack(a); return; }
    if (a._w) { a._w.x = a._p.x; clearTimeout(a._w.timer); a._w.timer = setTimeout(a._w.loop, rnd(6000, 10000)); }
    if (!moved) return;
    a.classList.remove('lifted');
    if (tryBathe(a)) { if (a._w) a._w.x = a._p.x; return; }
    if (trySwing(a)) return;
    const { x: x0, y } = a._p;
    a._p = { x: x0 + pastButtons(a), y: 0 }; setT(a, a._p);
    if (a._w) a._w.x = a._p.x;
    if (y < -5 || a._p.x !== x0) a.animate([{ translate: `${x0}px ${y}px` }, { translate: `${a._p.x}px 0px`, offset: .7 }, { translate: `${a._p.x}px ${-vhPx(1.5)}px`, offset: .85 }, { translate: `${a._p.x}px 0px` }],
      { duration: 500, easing: 'ease-in' }).onfinish = () => sfx.bonk();
    else sfx.bonk();
  });
});
// Längst ut på gatan går det inte att scrolla vidare, så där får ingen hamna bakom de runda knapparna.
// Ger hur många px figuren ska flyttas för att stå fritt.
const freeL = () => figBtn.getBoundingClientRect().right + vhPx(1), freeR = () => street.offsetWidth - innerWidth + gamesBtn.getBoundingClientRect().left - vhPx(1);
function pastButtons(a) {
  const r = a.getBoundingClientRect(), l = r.left - street.getBoundingClientRect().left;
  return clamp(l, freeL(), freeR() - r.width) - l;
}
// Husdjuret utanför dörren hör till sin tomt. När man lyfter det blir det en vanlig figur på gatan, på samma ställe.
function moveOut(a) {
  const r = a.getBoundingClientRect();
  a._adopt = false; a.classList.add('spawn');
  a.style.position = ''; a.style.margin = '0'; a.style.bottom = ''; a.style.left = '';
  street.append(a);
  a._p = { x: 0, y: 0 }; setT(a, a._p);
  const n = a.getBoundingClientRect();
  a._p = { x: r.left - n.left, y: r.top - n.top }; setT(a, a._p);
  return { ...a._p };
}
// ---------- Gungan: släpp ett djur på sitsen så gungar det ----------
const SWINGERS = '.cow, .pet, .horse, .dragon, .runner, .spawn';
function swingGeom(it) {
  const r = it.getBoundingClientRect(), k = r.height / 190;
  return { px: r.left + 80 * k, py: r.top + 22 * k, L: 104 * k, k };
}
function trySwing(a) {
  if (!a.matches(SWINGERS)) return false;
  const r = a.getBoundingClientRect(), bx = r.left + r.width / 2, by = r.bottom;
  const it = [...street.querySelectorAll('.item[data-kind=swing]')].find(s => {
    const g = swingGeom(s), sx = g.px, sy = g.py + g.L;
    return Math.abs(bx - sx) < vhPx(11) && Math.abs(by - sy) < vhPx(9);
  });
  if (!it) return false;
  const sr = street.getBoundingClientRect();
  a._swing = it; a._swingBase = { x: bx - sr.left - a._p.x, y: by - sr.top - a._p.y };
  if (a._w) { a._w.anim && a._w.anim.cancel(); clearTimeout(a._w.timer); a.classList.remove('running'); }
  (it._riders = it._riders || new Set()).add(a);
  sfx.pop(3);
  swingLoop(it);
  return true;
}
function leaveSwing(a) {
  const it = a._swing; a._swing = null; a.style.rotate = '';
  it && it._riders && it._riders.delete(a);
  if (a._w) { clearTimeout(a._w.timer); a._w.timer = setTimeout(a._w.loop, rnd(6000, 10000)); }
}
function swingLoop(it) {
  if (it._raf) return;
  const seat = it.querySelector('.sw-seat');
  let phase = 0, last = performance.now(), amp = 0, side = 0;
  it._amp0 = true;
  const tick = now => {
    const dt = Math.min(50, now - last); last = now;
    const active = (it._riders && it._riders.size) || now < (it._until || 0);
    amp += ((active ? 26 : 0) - amp) * Math.min(1, dt / 400);
    phase += dt / 1600 * 2 * Math.PI;
    const th = amp * Math.sin(phase);
    seat.style.transform = `rotate(${th}deg)`;
    const s = Math.sign(Math.cos(phase));
    if (it._riders && it._riders.size && s !== side) { side = s; sfx.pop(side > 0 ? 2 : 5); }
    if (it._riders) {
      const g = swingGeom(it), a1 = th * Math.PI / 180, sr = street.getBoundingClientRect();
      const sx = g.px - g.L * Math.sin(a1), sy = g.py + g.L * Math.cos(a1);
      it._riders.forEach(a => {
        const p = { x: sx - (sr.left + a._swingBase.x), y: sy - (sr.top + a._swingBase.y) };
        a._p = p; setT(a, p); a.style.rotate = th * .8 + 'deg';
      });
    }
    if (!active && amp < .4) { seat.style.transform = ''; it._raf = 0; return; }
    it._raf = requestAnimationFrame(tick);
  };
  it._raf = requestAnimationFrame(tick);
}
function tryBathe(a) {
  const pool = [...street.querySelectorAll('.pool')].find(pl => {
    const pr = pl.getBoundingClientRect(), r = a.getBoundingClientRect(), cx = r.left + r.width / 2;
    return cx > pr.left + pr.width * .14 && cx < pr.right - pr.width * .12 && r.bottom > pr.top - vhPx(22) && r.bottom < pr.bottom + vhPx(2);
  });
  if (!pool) return trySea(a);
  const pr = pool.getBoundingClientRect(), r = a.getBoundingClientRect();
  if (a._cat) return catLeap(a, pr.top + pr.height * .62, pr.right + vhPx(3));
  const water = pr.top + pr.height * .62, bottom = a._ghost ? water : pr.top + pr.height * .95;
  const cx = clamp(r.left + r.width / 2, pr.left + pr.width * .22, pr.right - pr.width * .2);
  const p = { x: a._p.x + cx - (r.left + r.width / 2), y: a._p.y + bottom - r.bottom };
  const from = { ...a._p };
  a._p = p; setT(a, p);
  if (!a._ghost) a.style.clipPath = `inset(0 0 ${Math.max(0, bottom - water)}px 0)`;
  a.classList.add('swim');
  a.animate([{ translate: `${from.x}px ${from.y}px` }, { translate: `${p.x}px ${p.y}px` }], { duration: 300, easing: 'ease-in' }).onfinish = () => plask(a, cx, water, r.width);
  return true;
}
// I vattnet: plask! Spökkatten blir inte blöt, han svävar strax ovanför ytan.
function plask(a, x, water, w) {
  if (a._ghost) sfx.poof();
  else { sfx.splash(); burst(x, water, { n: 16, r: w * .8, colors: ['#7fd9f3', '#fff', '#46bfe8'] }); }
  setTimeout(() => critterSound(a), 500);
}
// Katter vill inte bada: plask, skrik, ett högt skutt upp ur vattnet och landning på marken.
// water = vattenytans y (skärmen), landX = där katten landar (skärmen, vänsterkant)
function catLeap(a, water, landX) {
  const r = a.getBoundingClientRect(), from = { ...a._p };
  const dip = { x: from.x, y: from.y + Math.max(0, water - r.bottom) + r.height * .3 };
  const to = { x: from.x + landX - r.left, y: 0 }, top = Math.min(dip.y, to.y) - vhPx(32);
  a._p = to; setT(a, to);
  a.classList.add('cat-leap');
  const cx = r.left + r.width / 2;
  a.animate([
    { translate: `${from.x}px ${from.y}px`, rotate: '0deg' },
    { translate: `${dip.x}px ${dip.y}px`, rotate: '0deg', offset: .18 },
    { translate: `${dip.x}px ${dip.y}px`, rotate: '-8deg', offset: .3 },
    { translate: `${(dip.x + to.x) / 2}px ${top}px`, rotate: '200deg', offset: .65 },
    { translate: `${to.x}px ${to.y}px`, rotate: '360deg' }
  ], { duration: 1500, easing: 'ease-in-out' }).onfinish = () => { a.classList.remove('cat-leap'); sfx.bonk(); restart(a, 'bark'); };
  setTimeout(() => { sfx.splash(); burst(cx, water, { n: 18, r: r.width, colors: ['#7fd9f3', '#fff', '#46bfe8'] }); }, 270);
  setTimeout(() => { sfx.screech(); const q = a.getBoundingClientRect(); flyer('🙀', q.left + q.width / 2, q.top, { dy: -50, size: 6, dur: 1400 }); }, 430);
  return true;
}
// Bada i havet: släpp en figur över vattnet längst till vänster. Ju högre upp man släpper,
// desto längre ut i havet simmar den.
function trySea(a) {
  const shore = street.querySelector('.shore');
  if (!shore) return false;
  const sh = shore.getBoundingClientRect(), r = a.getBoundingClientRect(), cx = r.left + r.width / 2;
  if (cx > sh.left + vhPx(edges.SEA_EDGE) || r.bottom < sh.bottom - vhPx(46)) return false;
  if (a._cat) return catLeap(a, r.bottom, sh.left + vhPx(edges.SEA_EDGE) + vhPx(5));
  const sink = a._ghost ? 0 : r.height * .42, y0 = clamp(a._p.y, -vhPx(18), 0);
  const tx = clamp(cx, sh.left + freeL() + r.width / 2, sh.left + vhPx(edges.SEA_EDGE) - r.width / 2);
  const p = { x: a._p.x + tx - cx, y: y0 + sink };
  const from = { ...a._p };
  a._p = p; setT(a, p);
  if (sink) a.style.clipPath = `inset(0 0 ${sink}px 0)`;
  a.classList.add('swim', 'sea');
  const water = r.bottom - (from.y - y0);
  a.animate([{ translate: `${from.x}px ${from.y}px` }, { translate: `${p.x}px ${p.y}px` }], { duration: 300, easing: 'ease-in' }).onfinish = () => plask(a, tx, water, r.width);
  return true;
}

// ---------- Figurmeny: dra fram alla personer och djur till gatan (en av varje) ----------
const spawned = {};
const inRect = (r, ev) => ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
function overMenu(ev) { return inRect(figBtn.getBoundingClientRect(), ev) || (!figMenu.hidden && inRect(figMenu.getBoundingClientRect(), ev)); }
function putBack(a) {
  figBtn.classList.remove('hot');
  const name = a.getAttribute('aria-label'); delete spawned[name];
  sfx.boing && sfx.boing(0);
  const r = figBtn.getBoundingClientRect(), ar = a.getBoundingClientRect();
  a.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: `translate(${r.left + r.width / 2 - ar.left - ar.width / 2}px, ${r.top + r.height / 2 - ar.top - ar.height / 2}px) scale(.1)`, opacity: .2 }], { duration: 350, easing: 'ease-in' }).onfinish = () => a.remove();
  refreshMenu();
}
function spawnFigure(p, cx) {
  let a = spawned[p.name];
  const pet = p.kind === 'dog' || p.kind === 'cat';
  if (!a) {
    a = document.createElement('button');
    a.className = 'spawn critter';
    a.setAttribute('aria-label', p.name);
    a.style.height = (pet ? (p.kind === 'dog' ? 14 : p.ghost ? 11 : 9) : 17 * (p.size || 1)) + 'vh';
    a.innerHTML = art.personSVG(dressed(p));
    street.append(a);
    layer(a);
    a._cat = p.kind === 'cat' && !p.ghost; a._ghost = p.ghost;
    a._snd = call(p) || sfx.giggle;
    a.addEventListener('tap', () => critterSound(a));
    spawned[p.name] = a;
  }
  if (a._adopt) moveOut(a); // husdjuret som stod utanför huset flyttas ut på gatan
  const sr = street.getBoundingClientRect(), w = a.offsetWidth || vhPx(8);
  const min = freeL(), max = freeR() - w, m = .22; // figurernas bilder har luft på sidorna: räkna bara med kroppen
  const others = Object.values(spawned).filter(o => o !== a && o.isConnected).map(o => { const r = o.getBoundingClientRect(); return [r.left - sr.left + r.width * m, r.right - sr.left - r.width * m]; });
  const free = x => others.every(([l, r]) => x + w * (1 - m) <= l || x + w * m >= r);
  const x0 = clamp(cx - sr.left - w / 2, min, max);
  // Lägg bredvid de som redan står där: prova åt höger/vänster i växande steg
  let x = x0;
  for (let i = 1; !free(x) && i < 160; i++) {
    const step = w * .3 * Math.ceil(i / 2) * (i % 2 ? 1 : -1);
    const t = x0 + step;
    if (t >= min && t <= max && free(t)) { x = t; break; }
  }
  a._p = { x, y: 0 }; a.style.translate = `${x}px 0px`; a.style.clipPath = ''; a.classList.remove('swim', 'sea');
  refreshMenu();
  if (tryBathe(a)) return; // hamnade den i vattnet (havet eller poolen) så badar den direkt
  sfx.boing && sfx.boing(1); restart(a, 'bark');
}
const figBtn = el('button', '<svg viewBox="0 0 100 100"><circle cx="35" cy="34" r="14" fill="#ff8fab"/><path d="M12 80 Q12 52 35 52 Q58 52 58 80Z" fill="#ff8fab"/><circle cx="68" cy="40" r="12" fill="#6fb8ff"/><path d="M46 82 Q46 58 68 58 Q90 58 90 82Z" fill="#6fb8ff"/></svg>'); figBtn.id = 'figbtn'; figBtn.setAttribute('aria-label', 'Figurer');
const figMenu = el('div'); figMenu.id = 'figmenu'; figMenu.hidden = true;
// Nya kläder från garderoben syns ute på gatan och i figurmenyn också
const worn = new Map(); // namn -> kläderna figuren är ritad med
function redress() {
  for (const n in FAMILY) {
    const p = FAMILY[n], now = outfits.get(p);
    if (worn.get(n) === now) continue;
    worn.set(n, now);
    if (spawned[n]) spawned[n].innerHTML = art.personSVG(dressed(p));
    figMenu.querySelector(`[data-n="${n}"] .fig-head`).innerHTML = art.personSVG(dressed(p), { head: true });
  }
}
function refreshMenu() { figMenu.querySelectorAll('.mfig').forEach(b => b.classList.toggle('placed', !!spawned[b.dataset.n])); }
Object.values(FAMILY).forEach(p => {
  const b = el('button', `<div class="fig-head">${art.personSVG(p, { head: true })}</div><span>${p.name}</span>`, 'button');
  b.className = 'mfig' + (p.kind ? ' animal' : ''); b.dataset.n = p.name;
  b.addEventListener('pointerdown', e => {
    e.preventDefault(); b.setPointerCapture(e.pointerId);
    const ghost = el('div', `<div class="fig-svg">${art.personSVG(dressed(p))}</div>`); ghost.className = 'fig-ghost'; ghost.hidden = true; document.body.append(ghost);
    // Sidleds eller håll inne = dra figuren ut · uppåt/nedåt direkt = rulla menyn
    let mode = e.pointerType === 'mouse' ? 'drag' : '', lastY = e.clientY;
    const hold = setTimeout(() => { if (!mode) mode = 'drag'; }, 220);
    const mv = ev => {
      if (!mode) {
        const dx = ev.clientX - e.clientX, dy = ev.clientY - e.clientY;
        if (Math.hypot(dx, dy) < 10) return;
        mode = Math.abs(dx) > Math.abs(dy) * .8 || figMenu.scrollHeight <= figMenu.clientHeight ? 'drag' : 'scroll';
        clearTimeout(hold);
      }
      if (mode === 'scroll') { figMenu.scrollTop -= ev.clientY - lastY; lastY = ev.clientY; return; }
      if (mode !== 'dragging' && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 12) return;
      mode = 'dragging'; ghost.hidden = false; figMenu.classList.add('dim'); ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
    };
    const up = ev => { clearTimeout(hold); b.removeEventListener('pointermove', mv); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up); ghost.remove(); figMenu.classList.remove('dim');
      if (mode === 'scroll' || ev.type === 'pointercancel') return;
      spawnFigure(p, mode === 'dragging' ? ev.clientX : innerWidth / 2); say(p.name); figMenu.hidden = true; };
    b.addEventListener('pointermove', mv); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
  });
  figMenu.append(b);
});
document.body.append(figBtn, figMenu);
figBtn.addEventListener('tap', () => { sfx.boing && sfx.boing(1); closeGameMenu(); figMenu.hidden = !figMenu.hidden; });
function syncFigUI() { const w = state === 'world'; figBtn.hidden = !w; gamesBtn.hidden = !w; if (!w) { figMenu.hidden = true; closeGameMenu(); } }

// ---------- Spelknappen: alla spel på ett ställe (bara bilder, ingen text) ----------
const MENU_GAMES = ['puzzle', 'bubbles', 'xylophone', 'shapes', 'digger', 'feed', 'trucks', 'ghosts', 'count', 'sizes', 'fish', 'apples', 'peek', 'wash', 'wood', 'memory', 'paint', 'shadows'];
const gameArt = g => art2.menuIcon(g) || art2.gameIcon2(g) || art.gameIcon(g);
const gamesBtn = el('', '<svg viewBox="0 0 100 100"><rect x="8" y="8" width="38" height="38" rx="10" fill="#ff8fab"/><rect x="54" y="8" width="38" height="38" rx="10" fill="#ffd23f"/><rect x="8" y="54" width="38" height="38" rx="10" fill="#6fb8ff"/><rect x="54" y="54" width="38" height="38" rx="10" fill="#6bcb77"/></svg>', 'button');
gamesBtn.id = 'gamesbtn'; gamesBtn.setAttribute('aria-label', 'Alla spel');
const gameMenu = el(''); gameMenu.id = 'gamemenu'; gameMenu.hidden = true;
gameMenu.innerHTML = '<div class="gm-grid"></div>';
MENU_GAMES.forEach((g, i) => {
  const b = el('gm-item', gameArt(g), 'button');
  b.setAttribute('aria-label', 'Spel'); b.style.animationDelay = i * 30 + 'ms';
  b.addEventListener('tap', e => { e.stopPropagation(); menuGame(g, b); });
  gameMenu.firstChild.append(b);
});
gameMenu.addEventListener('tap', e => { if (e.target === gameMenu || e.target.classList.contains('gm-grid')) closeGameMenu(); });
document.body.append(gamesBtn, gameMenu);
function closeGameMenu() { gameMenu.hidden = true; gamesBtn.classList.remove('on'); if (state === 'world') paintTop(0); }
gamesBtn.addEventListener('tap', () => {
  if (busy || state !== 'world') return;
  sfx.pop(2);
  if (!gameMenu.hidden) { closeGameMenu(); return; }
  figMenu.hidden = true;
  gameMenu.hidden = false; gamesBtn.classList.add('on');
  paintTop(200);
});
function menuGame(g, b) {
  if (busy) return;
  const r = b.getBoundingClientRect();
  sfx.hello();
  busy = true;
  iris(r.left + r.width / 2, r.top + r.height / 2, () => {
    closeGameMenu();
    gameFromWorld = true;
    // spelet hör till ett hus (pusslet får t.ex. Novas bilder), annars ett eget
    const h = HOUSES.find(x => x.game === g);
    current = h || { id: 'spot-' + g, game: g, family: [] };
    startGame(0, g);
  }).then(() => { busy = false; });
}

// ---------- Bilarna kör iväg och kommer tillbaka ----------
function driveCar(car) {
  if (car.dataset.away) { sfx.honk(); return; }
  car.dataset.away = 1;
  sfx.honk();
  restart(car, 'honk');
  // Kör till skogen (gatans högra ände, bakom träden) och kommer tillbaka därifrån
  const r = car.getBoundingClientRect(), sr = street.getBoundingClientRect();
  const baseX = r.left - sr.left, out = roadR() + vhPx(24) - baseX;
  const ms = d => Math.min(10000, Math.max(1800, Math.abs(d) / vhPx(45) * 1000));
  setTimeout(() => { sfx.vroom(); car.classList.add('driving', 'rev'); }, 350);
  const go = car.animate([{ translate: '0px 0px', opacity: 1 }, { opacity: 1, offset: .85 }, { translate: `${out}px 0px`, opacity: 0 }], { duration: ms(out), delay: 350, easing: 'cubic-bezier(.55,0,.9,.7)', fill: 'forwards' });
  go.onfinish = () => setTimeout(() => {
    const from = out;
    go.cancel(); car.classList.remove('rev');
    sfx.vroom();
    car.animate([{ translate: `${from}px 0px`, opacity: 0 }, { opacity: 1, offset: .12 }, { translate: '0px 0px', opacity: 1 }], { duration: ms(from) * 1.3, easing: 'cubic-bezier(.15,.6,.35,1)' }).onfinish = () => {
      car.classList.remove('driving'); delete car.dataset.away; sfx.honk();
    };
  }, rnd(2500, 4500));
}

// ---------- Morfar i lastbilen, farfar i traktorn/grävmaskinen, farmor i bussen och flygplanet ----------
let lastDriver = '';
function driveBy() {
  if (state !== 'world' || document.hidden) return;
  const kinds = ['tractor', 'truck', 'digger', 'bus'].filter(k => k !== lastDriver);
  const who = kinds[(Math.random() * kinds.length) | 0];
  lastDriver = who;
  const p = who === 'truck' ? FAMILY.Morfar : who === 'bus' ? FAMILY.Farmor : FAMILY.Farfar; // Farfar kör traktor och grävmaskin, Morfar lastbil, Farmor bussen
  const v = document.createElement('button');
  v.className = 'driveby ' + who;
  v.setAttribute('aria-label', { truck: 'Morfar i lastbilen', tractor: 'Farfar i traktorn', digger: 'Farfar i grävmaskinen', bus: 'Farmor i bussen' }[who]);
  v.dataset.say = { truck: 'Morfar i blåa lastbilen', tractor: 'Farfar i gröna traktorn', digger: 'Farfar i gula grävmaskinen', bus: 'Farmor i gula bussen' }[who];
  v.innerHTML = `<div class="dv-in">${{ tractor: art2.tractorSVG, truck: art2.truckSVG, digger: art2.excavatorSVG, bus: art2.busSVG }[who](p)}</div>`;
  const ltr = Math.random() < .5;
  if (!ltr) v.classList.add('flip');
  street.append(v); // på gatan, så den följer med när man drar skärmen
  // Kör över ca 2,5 skärmbredder med start vid skärmkanten, i samma fart som förut
  const w = v.offsetWidth, sl = scroller.scrollLeft, L = roadL() - w * .3, R = roadR() - w * .7;
  const a = clamp(ltr ? sl - w : sl + innerWidth, L, R), b = clamp(ltr ? a + innerWidth * 2.5 + w : a - innerWidth * 2.5 - w, L, R);
  const dist = Math.abs(b - a);
  if (dist < vhPx(30)) { v.remove(); return; }
  sfx.putt();
  // tonar in/ut vid vägens ändar (stranden och skogen)
  const anim = v.animate([{ translate: `${a}px 0px`, opacity: 0 }, { opacity: 1, offset: .04 }, { opacity: 1, offset: .96 }, { translate: `${b}px 0px`, opacity: 0 }], { duration: dist / innerWidth * 13000, easing: 'linear' });
  const putt = setInterval(() => state === 'world' && sfx.putt(), 3200);
  anim.onfinish = () => { clearInterval(putt); v.remove(); };
  v.addEventListener('tap', () => {
    sfx.honk(); restart(v, 'hop');
    const r = v.getBoundingClientRect();
    hearts(r.left + r.width * .3, r.top);
  });
}
function planeBy() {
  if (state !== 'world' || document.hidden) return;
  const pl = document.createElement('button');
  pl.className = 'plane';
  pl.setAttribute('aria-label', 'Flygplan');
  pl.innerHTML = `<div class="pl-in">${art2.planeSVG()}</div>`;
  pl.style.top = rnd(16, 26) + 'vh';
  world.append(pl);
  const w = pl.offsetWidth;
  sfx.plane();
  const fly = pl.animate([{ translate: `${-w}px 0px` }, { translate: `${innerWidth * .5}px -2vh` }, { translate: `${innerWidth}px 0px` }], { duration: 16000, easing: 'linear' });
  fly.onfinish = () => pl.remove();
  let crashed = false;
  pl.addEventListener('tap', () => {
    if (crashed) return;
    crashed = true;
    // Störtar: från där den är nu, nosen först ner i marken
    const r = pl.getBoundingClientRect(), wr = world.getBoundingClientRect();
    const x0 = r.left - wr.left, y0 = r.top - wr.top, gy = wr.height - vhPx(15) - r.height;
    const x1 = x0 + vhPx(18), dur = 1500;
    fly.cancel();
    pl.style.top = '0px';
    sfx.boing(0); sfx.plane();
    pl.firstChild.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(75deg)' }], { duration: dur, easing: 'ease-in', fill: 'forwards' });
    const fall = pl.animate([{ translate: `${x0}px ${y0}px` }, { translate: `${x1}px ${gy}px` }], { duration: dur, easing: 'cubic-bezier(.4,0,.9,.7)', fill: 'forwards' });
    const smoke = setInterval(() => { const q = pl.getBoundingClientRect(); burst(q.left + q.width * .3, q.top + q.height * .5, { n: 3, r: 30, colors: ['#555', '#888', '#bbb'] }); }, 140);
    fall.onfinish = () => {
      clearInterval(smoke);
      const q = pl.getBoundingClientRect(), cx = q.left + q.width * .7, cy = q.top + q.height * .6;
      sfx.crash();
      burst(cx, cy, { n: 24, r: 120, colors: ['#ffd23f', '#ff8a1e', '#ff5d3f', '#666'] });
      flyer('💥', cx, cy, { dx: 1, dy: -8, size: 12, dur: 1200 });
      pl.firstChild.style.visibility = 'hidden';
      setTimeout(() => pl.remove(), 300);
    };
  });
}
// ---------- Den stora måsen flyger förbi och bajsar ibland ----------
function birdBy() {
  if (state !== 'world' || document.hidden) return;
  const b = document.createElement('button');
  b.className = 'bigbird';
  b.setAttribute('aria-label', 'Fågel');
  b.innerHTML = `<div class="gl-in">${art2.gullSVG()}</div>`;
  b.style.top = rnd(10, 22) + 'vh';
  world.append(b);
  const w = b.offsetWidth, ltr = Math.random() < .5;
  if (!ltr) b.classList.add('flip');
  sfx.squawk();
  const from = ltr ? -w : innerWidth, to = ltr ? innerWidth : -w;
  const fly = b.animate([{ translate: `${from}px 0px` }, { translate: `${(from + to) / 2}px 3vh` }, { translate: `${to}px -1vh` }], { duration: 17000, easing: 'linear' });
  fly.onfinish = () => b.remove();
  const drops = [];
  // bajsar 1–2 gånger på vägen över skärmen
  for (let i = 0, n = Math.random() < .5 ? 1 : 2; i < n; i++) drops.push(setTimeout(() => poop(b), rnd(3500, 13000)));
  // bajsar varje gång man trycker på den
  b.addEventListener('tap', () => { sfx.squawk(); poop(b); });
  fly.addEventListener('finish', () => drops.forEach(clearTimeout));
}
function poop(b) {
  if (!b.isConnected || state !== 'world') return;
  // bajset hamnar på gatan (inte på skärmen), så det följer med när man drar gatan i sidled
  const r = b.getBoundingClientRect(), wr = street.getBoundingClientRect(), flip = b.classList.contains('flip');
  const x = r.left + r.width * (flip ? .9 : .1) - wr.left, y = r.top + r.height * .6 - wr.top;
  const gy = wr.height - vhPx(rnd(7, 13));
  const d = document.createElement('div');
  d.className = 'birdpoop';
  street.append(d);
  d.style.translate = `${x}px ${y}px`;
  sfx.pop(7);
  d.animate([{ translate: `${x}px ${y}px` }, { translate: `${x + (flip ? -1 : 1) * vhPx(4)}px ${gy}px` }], { duration: 900, easing: 'cubic-bezier(.5,0,1,1)', fill: 'forwards' }).onfinish = () => {
    sfx.splat();
    d.classList.add('splat');
    const sr = street.getBoundingClientRect(), sx = sr.left + x + (flip ? -1 : 1) * vhPx(4), sy = sr.top + gy;
    burst(sx, sy, { n: 6, r: 24, colors: ['#fff', '#f2f2ea', '#c9c9bd'] });
    // träffade bajset någon? då säger de till
    const hit = document.elementFromPoint(sx, sy - vhPx(3));
    const c = hit && hit.closest && hit.closest('.critter, .pet, .cow, .horse');
    if (c) { critterSound(c); flyer('💩', sx, sy - vhPx(8), { dy: -40, size: 5, dur: 1200 }); }
    setTimeout(() => d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 800, fill: 'forwards' }).onfinish = () => d.remove(), 6000);
  };
}
(function scheduleBird() {
  setTimeout(() => { birdBy(); scheduleBird(); }, rnd(30000, 60000));
})();
setTimeout(birdBy, 24000);
// ---------- Ibland snöar det (och snön lägger sig på marken) – då kommer jultomten och landar på Novas hus ----------
let snowing = false, santa = null, melt = 0;
function snowfall() {
  if (snowing || isRaining() || state !== 'world' || document.hidden) return;
  snowing = true;
  const sn = document.createElement('div');
  sn.className = 'snow';
  sn.innerHTML = Array.from({ length: 70 }, () => {
    const s = rnd(.6, 1.7).toFixed(2);
    return `<i style="left:${rnd(0, 100).toFixed(1)}%;width:${s}vh;height:${s}vh;opacity:${rnd(.6, 1).toFixed(2)};animation-duration:${rnd(7, 13).toFixed(1)}s,${rnd(1.8, 3.5).toFixed(1)}s;animation-delay:-${rnd(0, 13).toFixed(1)}s,-${rnd(0, 3.5).toFixed(1)}s"></i>`;
  }).join('');
  world.append(sn);
  requestAnimationFrame(() => sn.classList.add('on'));
  clearTimeout(melt);
  document.body.classList.add('snowy');
  setTimeout(santaComes, 2500);
  setTimeout(() => {
    sn.classList.remove('on'); snowing = false;
    setTimeout(() => sn.remove(), 3500);
    melt = setTimeout(() => document.body.classList.remove('snowy'), 45000); // snön på marken smälter efter ett tag
  }, rnd(40000, 60000));
}
function santaComes() {
  if (santa || state !== 'world') return;
  const lot = street.querySelector('.lot[data-id="nova"]'), house = lot && lot.querySelector('.house');
  if (!house) return;
  const s = document.createElement('button');
  s.className = 'xmas flying';
  s.setAttribute('aria-label', 'Jultomten');
  s.innerHTML = art2.sleighSVG();
  lot.append(s);
  santa = s;
  // landa på nocken (y≈84 av 340 i husbilden), medarna ligger vid y=128 av 140 i slädbilden
  const lr = lot.getBoundingClientRect(), hr = house.getBoundingClientRect(), sh = s.offsetHeight, sw = s.offsetWidth;
  const x = hr.left + hr.width * .3, ridge = hr.top + hr.height * 84 / 340;
  s.style.left = (x - lr.left) + 'px';
  s.style.top = (ridge - lr.top - sh * 128 / 140) + 'px';
  const dx = -(x + sw + 40), dy = -(ridge + 60);
  sfx.jingle();
  const land = s.animate([
    { translate: `${dx}px ${dy}px` },
    { translate: `${dx * .45}px ${dy * .5}px`, offset: .5 },
    { translate: `0px ${-vhPx(4)}px`, offset: .85 },
    { translate: '0px 0px' }
  ], { duration: 6500, easing: 'ease-out' });
  const jingles = setInterval(() => sfx.jingle(), 1600);
  land.onfinish = () => {
    clearInterval(jingles);
    s.classList.remove('flying');
    sfx.hoho();
    const r = s.getBoundingClientRect();
    burst(r.left + r.width * .3, r.bottom, { n: 14, r: 70, colors: ['#fff', '#eef6ff', '#dbe9f7'] });
    floatUp('🎅', r.left + r.width * .25, r.top, 6, 1600);
    setTimeout(() => s.isConnected && dropGift(lot, s), 900); // tomten lämnar ett paket vid dörren
  };
  s.addEventListener('tap', () => {
    if (s._gone) return;
    s._gone = true;
    land.cancel(); clearInterval(jingles);
    s.classList.add('flying');
    sfx.hoho(); sfx.jingle();
    const r = s.getBoundingClientRect();
    hearts(r.left + r.width / 2, r.top);
    const fx = innerWidth - r.left + 60, fy = -(r.bottom + 60);
    s.animate([
      { translate: '0px 0px' },
      { translate: `${vhPx(6)}px ${-vhPx(10)}px`, offset: .2 },
      { translate: `${fx}px ${fy}px` }
    ], { duration: 3800, easing: 'ease-in', fill: 'forwards' }).onfinish = () => { s.remove(); santa = null; };
    const more = setInterval(() => sfx.jingle(), 1400);
    setTimeout(() => clearInterval(more), 3600);
  });
}
(function scheduleSnow() {
  setTimeout(() => { snowfall(); scheduleSnow(); }, rnd(90000, 180000));
})();
setTimeout(snowfall, 35000);
(function schedule() {
  setTimeout(() => { driveBy(); schedule(); }, rnd(20000, 38000));
})();
(function schedulePlane() {
  setTimeout(() => { planeBy(); schedulePlane(); }, rnd(28000, 55000));
})();
setTimeout(driveBy, 9000);
setTimeout(planeBy, 17000);

// ---------- Flickan med röda flätor springer runt ----------
let runner, dragon;
// En figur som springer runt på gatan av sig själv (och går att dra, mata och bada)
function makeWalker(cls, label, svg, x0, { speed, wait, first, onTap }) {
  const a = document.createElement('button');
  a.className = cls + ' critter';
  a.setAttribute('aria-label', label);
  a.innerHTML = `<div class="rn-in">${svg}</div>`;
  street.append(a);
  layer(a);
  const w = a._w = { x: x0, anim: null, timer: 0 };
  a._p = { x: x0, y: 0 };
  a.style.translate = `${x0}px 0px`;
  a.addEventListener('tap', onTap);
  // Stannar bara där det är fritt: inte framför ett spel, en dörr eller en bil och inte på någon annan
  const freeSpot = pick => {
    const sr = street.getBoundingClientRect(), wd = a.offsetWidth, air = wd * .12, min = roadL(), max = roadR() - wd;
    const taken = [...street.querySelectorAll('.spot, .door-leaf, .car, .critter')].filter(o => o !== a).map(o => o.getBoundingClientRect()).map(r => [r.left - sr.left, r.right - sr.left]);
    let x = 0, far = 1;
    for (let i = 0; i < 40; i++, far += .06) { x = clamp(pick(far), min, max); if (taken.every(([l, r]) => x + wd - air < l || x + air > r)) break; }
    return x;
  };
  w.x = a._p.x = freeSpot(far => x0 + (far - 1) * vhPx(60)); setT(a, a._p);
  w.loop = () => {
    clearTimeout(w.timer);
    if (state !== 'world' || a._drag || a._swing || a.classList.contains('swim')) { w.timer = setTimeout(w.loop, 3000); return; }
    const from = w.x, to = freeSpot(far => from + (Math.random() < .5 ? -1 : 1) * vhPx(rnd(15, 40)) * far);
    a.classList.toggle('left', to < from);
    a.classList.add('running');
    w.anim = a.animate([{ translate: `${from}px 0px` }, { translate: `${to}px 0px` }], { duration: Math.abs(to - from) / vhPx(speed) * 1000 + 300, easing: 'ease-in-out' });
    w.x = to; a.style.translate = `${to}px 0px`;
    w.anim.onfinish = () => { a.classList.remove('running'); w.timer = setTimeout(w.loop, rnd(...wait)); };
  };
  w.timer = setTimeout(w.loop, first);
  return a;
}
function makeRunner() {
  runner = makeWalker('runner', 'Flickan med flätorna', art2.runnerSVG(), vhPx(110 + edges.SHORE_LAND), { speed: 38, wait: [9000, 18000], first: 6000, onTap: () => { sfx.giggle(); runnerJump(); } });
  dragon = makeWalker('dragon', 'Draken', art2.dragonSVG(), vhPx(260 + edges.SHORE_LAND), { speed: 26, wait: [8000, 15000], first: 4000, onTap: () => dragonRoar() });
}
function dragonRoar() {
  sfx.roar();
  restart(dragon.firstChild, 'roar');
  const r = dragon.getBoundingClientRect(), left = dragon.classList.contains('left');
  const x = left ? r.left + r.width * .12 : r.left + r.width * .92, y = r.top + r.height * .36;
  flyer('🔥', x, y, { dx: (left ? -1 : 1) * vhPx(14), dy: -6, size: 7, dur: 1100 });
  setTimeout(() => burst(x, y, { n: 10, r: 60, colors: ['#ffd23f', '#ff8a1e', '#ff5d3f'] }), 150);
}
function runnerJump() {
  restart(runner.firstChild, 'flipjump');
  const r = runner.getBoundingClientRect();
  setTimeout(() => burst(r.left + r.width / 2, r.top, { n: 10, r: 80 }), 300);
}

// ---------- Fler saker att trycka på utomhus ----------
function flyer(emoji, x, y, { dx = 0, dy = -60, dur = 2600, size = 5 } = {}) {
  const d = document.createElement('div');
  d.className = 'flyer';
  if (emoji[0] === '<') d.innerHTML = emoji; else d.textContent = emoji; // emoji eller en egen liten svg-bild
  d.style.cssText = `left:${x}px;top:${y}px;font-size:${size}vh`;
  fxLayer.append(d);
  const W = (dx || (Math.random() < .5 ? -1 : 1) * innerWidth * .4), H = vhPx(dy);
  const flip = W > 0 ? -1 : 1;
  const frames = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    frames.push({ transform: `translate(calc(-50% + ${W * t}px), calc(-50% + ${H * t + Math.sin(t * 12) * vhPx(3)}px)) scaleX(${flip}) scale(${.6 + t * .6})`, opacity: t > .85 ? (1 - t) / .15 : 1 });
  }
  d.animate(frames, { duration: dur, easing: 'ease-in' }).onfinish = () => d.remove();
}
function floatUp(txt, x, y, size = 5, dur = 1800) {
  const d = document.createElement('div');
  d.className = 'flyer';
  if (txt[0] === '<') d.innerHTML = txt; else d.textContent = txt;
  d.style.cssText = `left:${x}px;top:${y}px;font-size:${size}vh`;
  fxLayer.append(d);
  d.animate([{ transform: 'translate(-50%,-50%) scale(.5)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: `translate(calc(-50% + ${vhPx(4)}px), calc(-50% - ${vhPx(12)}px)) scale(1.1)`, opacity: 0 }],
    { duration: dur, easing: 'ease-out' }).onfinish = () => d.remove();
}
street.addEventListener('tap', e => {
  if (e.target.closest('.tapple')) return;
  const it = e.target.closest('.item[data-kind]');
  if (!it) return;
  const r = it.getBoundingClientRect(), cx = r.left + r.width / 2;
  switch (it.dataset.kind) {
    case 'bush':
      restart(it, 'shake'); sfx.tweet();
      flyer(art.birdSVG(), cx, r.top + r.height * .4, { dy: -55, size: 7 });
      break;
    case 'flowers':
      restart(it, 'boing'); sfx.pling((Math.random() * 8) | 0);
      flyer(['🦋', '🐝', '🐞'][(Math.random() * 3) | 0], cx, r.top, { dy: -45, dur: 3200 });
      break;
    case 'lamp':
      it.classList.toggle('on'); sfx.pling(it.classList.contains('on') ? 4 : 0);
      break;
    case 'swing':
      sfx.boing(2); setTimeout(() => sfx.pling(4), 250);
      it._until = performance.now() + 7000; swingLoop(it);
      break;
    case 'pool':
      sfx.splash(); burst(e.detail.x, e.detail.y, { n: 12, r: 60, colors: ['#7fd9f3', '#fff', '#46bfe8'] });
      break;
    case 'sign':
      restart(it, 'boing'); sfx.pling(6); say(it.getAttribute('aria-label'));
      break;
    case 'tree':
      restart(it, 'shake'); sfx.rustle();
      for (let i = 0; i < 6; i++) setTimeout(() => {
        const l = document.createElement('div');
        l.className = 'flyer'; l.textContent = ['🍃', '🍂'][i % 2];
        l.style.cssText = `left:${r.left + r.width * (.2 + Math.random() * .6)}px;top:${r.top + r.height * .3}px;font-size:4vh`;
        fxLayer.append(l);
        l.animate([{ transform: 'translate(-50%,0) rotate(0)', opacity: 1 }, { transform: `translate(calc(-50% + ${(Math.random() - .5) * 120}px), ${r.height * .6}px) rotate(${Math.random() * 360}deg)`, opacity: 0 }],
          { duration: 1800, easing: 'ease-in' }).onfinish = () => l.remove();
      }, i * 120);
      break;
  }
});

// ---------- Bakgrund med parallax ----------
const layers = [...document.querySelectorAll('.par')];
function buildBackdrop() {
  $('#hills-far').innerHTML = art.hillsSVG('#a9dfb0', 70, 5, 0.5);
  $('#hills-near').innerHTML = art.hillsSVG('#86d395', 55, 7, 2);
  const c = $('#clouds');
  c.innerHTML = '';
  for (let i = 0; i < 12; i++) {
    const d = document.createElement('div');
    d.className = 'cloud';
    d.style.cssText = `left:${i * 9 + (i % 3) * 3}%;top:${(i * 37) % 60}%;width:${18 + (i % 4) * 5}vh;animation-delay:${-i * 1.3}s`;
    d.innerHTML = art.cloudSVG();
    c.append(d);
  }
  edges.decorateBackdrop();
}
function sizeLayers() {
  const extra = scroller.scrollWidth - innerWidth;
  layers.forEach(l => { l.style.width = innerWidth + extra * parseFloat(l.dataset.f) + 'px'; });
  edges.maskBackdrop();
  onScroll();
}
// Var på gatan man är (mitten av skärmen, 0–1) så att samma ställe syns efter vridning/storleksändring
function onScroll() {
  const sl = scroller.scrollLeft;
  if (street.offsetWidth) streetPos = (sl + innerWidth / 2) / street.offsetWidth;
  layers.forEach(l => { l.style.transform = `translate3d(${-sl * parseFloat(l.dataset.f)}px,0,0)`; });
  if (sl > 20) hint.classList.add('gone');
}
scroller.addEventListener('scroll', onScroll, { passive: true });

// Dra gatan med mus (touch/penna scrollar redan nativt)
{
  let down = null, dragged = false;
  scroller.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = { x: e.clientX, sl: scroller.scrollLeft }; dragged = false;
  });
  window.addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - down.x;
    if (!dragged && Math.abs(dx) > 6) { dragged = true; scroller.classList.add('grabbing'); }
    if (dragged) scroller.scrollLeft = down.sl - dx;
  });
  const stop = () => { down = null; scroller.classList.remove('grabbing'); };
  window.addEventListener('pointerup', stop);
  window.addEventListener('pointercancel', stop);
  // Svälj klicket efter en drag så man inte råkar öppna ett hus
  scroller.addEventListener('tap', e => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);
}

// ---------- Övergång (iris) ----------
// Väntar på att animationen blir klar, men aldrig mycket längre än den ska ta (hackar skärmen startar spelet ändå)
const ended = (anim, ms) => Promise.race([anim.finished.catch(() => {}), new Promise(r => setTimeout(r, ms + 300))]);
let irisOn = false;
async function iris(x, y, mid) {
  irisEl.getAnimations().forEach(a => a.cancel());
  irisEl.style.pointerEvents = 'auto';
  const R = Math.hypot(innerWidth, innerHeight), none = `circle(0px at ${x}px ${y}px)`, full = `circle(${R}px at ${x}px ${y}px)`;
  // iPad: färgen under hinnan (js/top.js) byts precis när rundan går förbi skärmens överkant. half = när den täcker halva kanten
  const half = 420 * (Math.hypot(innerWidth / 4 + Math.abs(x - innerWidth / 2) / 2, y) / R) ** .57;
  irisOn = true;
  setTop(TOP.iris, 120, Math.max(0, half - 60));
  const close = irisEl.animate({ clipPath: [none, full] }, { duration: 420, easing: 'ease-in', fill: 'forwards' });
  await ended(close, 420);
  mid();
  paintTop(120, Math.max(1, 360 - half));
  const open = irisEl.animate({ clipPath: [full, none] }, { duration: 420, easing: 'ease-out', fill: 'forwards' });
  await ended(open, 420);
  close.cancel(); open.cancel(); // stod skärmen still en stund ska inget ligga kvar över spelet
  irisOn = false; paintTop(120);
  irisEl.style.pointerEvents = 'none';
}

// ---------- Knacka och gå in ----------
let busy = false, state = 'world', current = null, upstairs = false;
// Skydd: om något skulle hänga sig och 'busy' aldrig släpps, släpp den efter en stund så man aldrig fastnar
{ let since = 0; setInterval(() => { if (!busy) { since = 0; return; } since = since || Date.now(); if (Date.now() - since > 6000) { busy = false; since = 0; irisEl.style.pointerEvents = 'none'; } }, 1000); }

async function knock(h, lot, btn) {
  if (busy) return;
  busy = true;
  hint.classList.add('gone');
  const hasDoor = !!lot.querySelector('.door-leaf');
  lot.classList.add('knocking'); // stoppar husets vickning – bara dörren rör sig
  sfx.knock();
  const target = hasDoor ? lot.querySelector('.door-leaf') : btn;
  restart(target, 'rap');
  await wait(810);
  lot.classList.add('open');
  sfx.open();
  await wait(700);
  const r = btn.getBoundingClientRect();
  await iris(r.left + r.width / 2, r.top + r.height * 0.8, () => {
    lot.classList.remove('open', 'knocking');
    openRoom(h, false);
  });
  busy = false;
  greet();
}

// Färgen under iPadens statusrad följer det som är överst på skärmen (js/top.js)
function paintTop(ms, wait) {
  if (irisOn && !wait) return; // rundan sköter färgen själv
  const day = document.body.classList;
  if (state === 'game') return setTop(TOP[curGame || current.game] || TOP.day, ms, wait);
  if (state === 'world') { const t = TOP[day.contains('rainy') ? 'rain' : day.contains('night') ? 'night' : 'day']; return setTop(gameMenu.hidden ? t : veil(t, '#28466e', .35), ms, wait); }
  const room = roomEl.querySelector('.room');
  if (!room) return;
  const t = TOP[room.dataset.top + (room.classList.contains('dark') ? '-dark' : '')] || TOP.day;
  setTop(wardrobe ? veil(t, '#3c2214', .45) : t, ms, wait);
}
new MutationObserver(() => state === 'world' && paintTop(2500)).observe(document.body, { attributes: true, attributeFilter: ['class'] }); // natt och regn

function setState(s) {
  state = s;
  world.hidden = s !== 'world';
  if (s === 'world') redress();
  if (s === 'world' && streetPos != null) { const p = streetPos; scroller.scrollLeft = p * street.offsetWidth - innerWidth / 2; streetPos = p; }
  roomEl.hidden = s !== 'room';
  gameEl.hidden = s !== 'game';
  back.hidden = s === 'world';
  syncFigUI();
  paintTop(0);
}

// ---------- Rummet: flytta människorna, säng, lampa, korv och napp ----------
const MOUTH = p => p.kind === 'dog' ? [.5, .57] : p.kind === 'cat' ? [.5, .64] : p.kind === 'ghost' ? [.5, .56] : p.kid ? [.5, .5] : [.5, .375];
// Mun i skärmkoordinater; den som sover ligger roterad -90° och skalad runt mittpunkten
function mouthPos(f) {
  const r = f.getBoundingClientRect(), [mx, my] = f._sit ? [.5, .5] : MOUTH(f._person);
  if (!f.classList.contains('sleep')) return [r.left + r.width * mx, r.top + r.height * my];
  const s = parseFloat(f.style.scale) || 1, dx = (mx - .5) * f.offsetWidth * s, dy = (my - .5) * f.offsetHeight * s;
  return [r.left + r.width / 2 + dy, r.top + r.height / 2 - dx];
}
let roomTimers = [], napp = null;
const later = (fn, ms) => roomTimers.push(setTimeout(fn, ms));
function clearRoom() { roomTimers.forEach(t => { clearTimeout(t); clearInterval(t); }); roomTimers = []; napp = null; if (wardrobe) { removeEventListener('resize', wardrobe.onResize); wardrobe.box.remove(); wardrobe = null; } }

function el(cls, html = '', tag = 'div') { const d = document.createElement(tag); d.className = cls; d.innerHTML = html; return d; }

function openRoom(h, up) {
  clearRoom();
  current = h; upstairs = up;
  roomEl.innerHTML = '';
  // up: false (nedervåningen) | 'up' (vinden/övervåningen) | 'down' (källaren)
  const cellar = up === 'down';
  const upTheme = h.upTheme || 'attic', lounge = up && !cellar && upTheme === 'lounge';
  const theme = cellar ? 'cellar' : up ? upTheme : (h.room.theme || h.id);
  const wide = false; // inget sidled i rummen längre
  roomEl.classList.toggle('wide', wide);
  roomEl.scrollLeft = 0;
  const room = el('room t-' + theme + (wide ? ' wide' : ''));
  room.dataset.top = theme;
  new MutationObserver(() => state === 'room' && paintTop(400)).observe(room, { attributes: true, attributeFilter: ['class'] }); // lampan tänds och släcks
  room.style.setProperty('--wall', cellar ? '#d9d3e6' : lounge ? '#b9b3c9' : up ? '#efe2c9' : h.room.wall);
  room.style.setProperty('--floor', cellar ? '#9d97ab' : lounge ? '#8f6a4c' : up ? '#c9a27a' : h.room.floor);
  room.innerHTML = `<div class="floor"></div><div class="rug"></div>${up || theme === 'ghost' ? '' : '<div class="sunray"></div>'}${cellar ? art2.cellarHTML() + nookHTML() : lounge ? art2.loungeHTML() : up ? art2.atticHTML() : art.roomHTML(theme)}`;
  const people = (cellar ? h.basement : up ? h.upstairs : h.family) || [];

  // Lampa i taket (tänd/släck)
  const lamp = el('lamp on', art2.lampSVG(), 'button');
  lamp.setAttribute('aria-label', 'Lampa');
  room.append(lamp);
  const night = el('night');
  room.append(night);
  const tak = el('tak'); // taklisten under iPadens statusrad, i samma färg som hinnan räknas fram för (js/top.js)
  tak.style.setProperty('--tak', TOP[theme]); tak.style.setProperty('--mork', TOP[theme + '-dark']);
  room.append(tak);
  const toggleLight = () => {
    const dark = !lamp.classList.toggle('on');
    room.classList.toggle('dark', dark);
    if (!dark) room.classList.remove('starry-on'); // Novas stjärnlampa
    sfx.click(); setTimeout(() => sfx.pling(dark ? 0 : 4), 60);
    room._lull.check();
  };
  lamp.addEventListener('tap', toggleLight);
  room._light = toggleLight; // golvlampan och arbetslampan på övervåningarna tänder och släcker samtidigt
  // det som husets egna leksaker (js/toys.js) behöver härifrån
  const api = { el, restart, later, flyer, setT, carry, eat, inRoom: () => state === 'room' && room.isConnected };
  room._lull = lullaby(room, api);

  // Säng
  let bed = null, blanket = null;
  if (!up) {
    bed = el('bed', art2.bedSVG());
    blanket = el('blanket', art2.blanketSVG(h.id === 'nova' ? '#c9b7e6' : h.id === 'mormor' ? '#d9534a' : h.id === 'farmor' ? '#6fa4d6' : '#ffb347'));
    room.append(bed, blanket);
  }

  // Hylla med korv med bröd (och Novas napp)
  const shelf = el('shelf', art2.shelfSVG(theme === 'attic'));
  [10, 30, 50].forEach((x, i) => {
    const [fname, fsvg] = art2.foodFor(cellar ? 'cellar' : up ? upTheme : h.id)[i];
    const f = el('food', fsvg, 'button');
    f.style.left = x + '%'; f.style.bottom = 30 + i % 2 * 6 + '%';
    f.setAttribute('aria-label', fname);
    f.addEventListener('pointerdown', e => carry(e, fsvg, 'carry-food', p => eat(p)));
    shelf.append(f);
  });
  if (h.id === 'nova' && !up) {
    napp = el('napp', art2.NAPP, 'button');
    napp.setAttribute('aria-label', 'Napp');
    napp.addEventListener('pointerdown', e => {
      e.stopPropagation();
      const fromFig = napp.parentElement.classList.contains('fig');
      napp.style.visibility = 'hidden';
      carry(e, art2.NAPP, 'carry-napp', p => putNapp(p), () => homeNapp(fromFig));
    });
    napp.style.left = '74%'; napp.style.bottom = '32%';
    shelf.append(napp);
  }
  room.append(shelf);
  if (h.id === 'nova' && !up) addLivingCorner(room);

  // Familjen
  const fam = el('fam has-toy');
  people.forEach((p, i) => {
    const f = el('fig');
    f.style.setProperty('--s', p.size || 1);
    f.style.setProperty('--d', i * 0.4 + 's');
    f._p = { x: 0, y: 0 }; f._person = p;
    if (p.ghost) f.classList.add('glows');
    if (up && p.name === 'Farfar') f.classList.add('hammering');
    else makeFigDrag(f, room, () => bed);
    renderFig(f);
    f.addEventListener('tap', () => {
      if (f._sit) return f._spin(); // Jonatan snurrar runt i gamingstolen
      const r = f.getBoundingClientRect();
      if (f.classList.contains('sleep')) { sfx.snore(); floatUp('💤', r.left + r.width * .3, r.top); return; }
      p.ghost ? vanish(f) : restart(f, p.kind === 'dog' ? 'bark' : 'jump');
      (call(p) || (() => sfx.boing(i * 2)))();
      if (f.classList.contains('hammering')) hammer(f, 4);
      hearts(r.left + r.width / 2, r.top + r.height * 0.2);
    });
    fam.append(f);
  });
  room.append(fam);
  if (!up) addToy(h.id, room, fam, api); // husets egen leksak

  // Garderoben: byt kläder på familjen
  if (people.length) {
    const wd = el('wardrobe' + (up ? ' solo' : ''), wardrobeSVG(theme), 'button');
    wd.setAttribute('aria-label', 'Garderob');
    wd.addEventListener('tap', () => openWardrobe(wd, people, theme));
    room.append(wd);
  }

  // Leksaken (spelet) finns på nedervåningen
  if (!up) {
    const toy = el('toy', '', 'button');
    toy.setAttribute('aria-label', 'Lek');
    toy.innerHTML = gameArt(h.game);
    toy.addEventListener('tap', () => { sfx.hello(); startGame(0, h.game); });
    room.append(toy);
  }
  // Trappa upp (farmor) / lucka ner (vinden)
  if (h.upstairs && !up) {
    const st = el('stairs', art2.stairsSVG(), 'button');
    st.setAttribute('aria-label', 'Gå upp');
    st.addEventListener('tap', () => goFloor(st, 'up'));
    room.append(st);
  }
  // Källarluckan i golvet
  if (h.basement && !up) {
    const hatch = el('down hatch', art2.ladderDownSVG(), 'button');
    hatch.setAttribute('aria-label', 'Gå ner i källaren');
    hatch.addEventListener('tap', () => goFloor(hatch, 'down'));
    room.append(hatch);
    // någon spelar där nere: en handkontroll bubblar upp ur luckan då och då
    if (h.basement.length) roomTimers.push(setInterval(() => { if (state !== 'room' || wardrobe) return; const r = hatch.getBoundingClientRect(); floatUp(PAD, r.left + r.width * .5, r.top + r.height * .2, 6, 2200); }, 7000));
  }
  if (cellar) {
    const st = el('stairs', art2.stairsSVG(), 'button');
    st.setAttribute('aria-label', 'Gå upp');
    st.addEventListener('tap', () => goFloor(st, false));
    room.append(st);
    cellarFun(room);
    gamerCorner(room, fam, { restart, setT, render: renderFig });
  }
  if (up && !cellar) {
    const dn = el('down', art2.ladderDownSVG(), 'button');
    dn.setAttribute('aria-label', 'Gå ner');
    dn.addEventListener('tap', () => goFloor(dn, false));
    room.append(dn);
    lounge ? loungeFun(room, fam) : atticFun(room, fam);
  }
  react(room, h.id, api); // fönstret, sängen, tavlorna och de andra sakerna svarar på tryck

  roomEl.append(room);
  setState('room');
  layoutFamily(room, fam, people);

  // Zzz över de som sover
  roomTimers.push(setInterval(() => {
    const sleepers = [...room.querySelectorAll('.fig.sleep')];
    sleepers.forEach(f => { const r = f.getBoundingClientRect(); floatUp('💤', r.left + r.width * .25, r.top + r.height * .2, 4, 2200); });
    if (sleepers.length && Math.random() < .3) sfx.snore();
  }, 1700));
}

// TV-hörnan på Novas andra skärm: TV med kanaler, soffa och en studsboll
const CHANNELS = [['#bfe9ff', pic('boat'), pic('crab')], ['#0b4a86', pic('fish'), pic('shell')], ['#1b1440', pic('dino'), pic('star')], ['#c9f0c0', face('sheep'), pic('flower')], ['#ffe0f0', pic('teddy'), pic('balloon')], ['#ffe9b8', pic('car'), pic('butterfly')]];
function addLivingCorner(room) {
  room.insertAdjacentHTML('beforeend', `<div class="sofa"><svg viewBox="0 0 240 110"><rect x="10" y="30" width="220" height="64" rx="22" fill="#8fb4d9"/><rect x="0" y="48" width="46" height="56" rx="18" fill="#7aa3cc"/><rect x="194" y="48" width="46" height="56" rx="18" fill="#7aa3cc"/><rect x="40" y="50" width="160" height="44" rx="14" fill="#a9c8e6"/><rect x="26" y="102" width="14" height="8" rx="3" fill="#5a4a3a"/><rect x="200" y="102" width="14" height="8" rx="3" fill="#5a4a3a"/><circle cx="64" cy="48" r="16" fill="#ffd93d"/><circle cx="176" cy="48" r="16" fill="#ff8fab"/></svg></div>`);
  const tv = el('tvset', '<div class="tv-body"><div class="tv-screen"></div><i class="tv-led"></i></div><div class="tv-stand"></div><div class="tv-table"></div>', 'button');
  tv.setAttribute('aria-label', 'TV');
  const screen = tv.querySelector('.tv-screen');
  let ch = -1;
  tv.addEventListener('tap', e => {
    ch = (ch + 1) % (CHANNELS.length + 1);
    if (ch === CHANNELS.length) { ch = -1; tv.classList.remove('on'); screen.style.background = ''; screen.innerHTML = ''; sfx.click(); return; }
    const [bg, a, b] = CHANNELS[ch];
    tv.classList.add('on'); screen.style.background = bg;
    screen.innerHTML = `<span class="e1">${a}</span><span class="e2">${b}</span>`;
    sfx.pling(ch * 2); setTimeout(() => sfx.pling(ch * 2 + 3), 140);
    hearts(e.detail.x, e.detail.y);
  });
  const ball = el('ballx', pic('ball'), 'button');
  ball.setAttribute('aria-label', 'Boll');
  ball.addEventListener('tap', () => { restart(ball, 'bounce'); sfx.boing(3); setTimeout(() => sfx.bonk(), 230); setTimeout(() => sfx.bonk(), 520); });
  room.append(tv, ball);
}
roomEl.addEventListener('wheel', e => { if (roomEl.classList.contains('wide') && Math.abs(e.deltaY) > Math.abs(e.deltaX)) roomEl.scrollLeft += e.deltaY; }, { passive: true });

// Storlek så att alla får plats mellan säng och leksak
function layoutFamily(room, fam, people) {
  const W = room.classList.contains('wide') ? roomEl.clientWidth : room.clientWidth, H = room.clientHeight;
  const bed = room.querySelector('.bed'), toy = room.querySelector('.toy'), st = room.querySelector('.stairs');
  const padL = Math.max(bed ? bed.offsetLeft + bed.offsetWidth * 1.02 : 0, st ? st.offsetLeft + st.offsetWidth * .8 : 0, W * .03);
  // stående: familjen står ovanför spelknappen (se CSS), så den behöver ingen plats bredvid
  const wd = room.querySelector('.wardrobe');
  const sum = people.reduce((a, p) => a + (p.size || 1), 0) || 1, gap = H * .02;
  const fitFor = pr => (W - padL - pr - gap * people.length) / (sum * 100 / 168) * 1.08;
  let padR = toy && W > H ? W - toy.offsetLeft + W * .02 : W * .03;
  // garderoben får en egen plats bredvid familjen – om inte familjen då blir för liten,
  // då står de framför den (garderoben flyttas bakåt mot väggen, se .wardrobe.back i CSS)
  if (wd) wd.classList.remove('back'); // mät i vanligt läge
  const padW = wd && W > H ? Math.max(padR, W - wd.offsetLeft + W * .01) : padR;
  const roomy = fitFor(padW) >= H * .34;
  if (roomy) padR = padW;
  if (wd) wd.classList.toggle('back', !roomy && W > H);
  fam.style.paddingLeft = padL + 'px'; fam.style.paddingRight = padR + 'px';
  const fit = Math.min(fitFor(padR), room._maxFig ? room._maxFig(W) : Infinity); // källaren: skrivbordet ska få plats
  const fh = Math.min(H * (people.length > 2 ? .46 : .4), fit);
  // minst 26 % av höjden – men aldrig bredare än rummet (stående skärm)
  const big = Math.min(Math.max(H * .26, fh), fit), shelf = room.querySelector('.shelf');
  const size = v => { room.style.setProperty('--fh', v + 'px'); room._seat && room._seat(); placeShelf(room, fam); return !shelf || !shelf.classList.contains('behind'); };
  // stående skärm: hellre lite mindre figurer än att maten på hyllan göms bakom någons huvud
  let v = big;
  if (!size(v) && W < H) { while ((v *= .96) > H * .27 && !size(v)); if (v <= H * .27) size(big); }
  if (wd) liftWardrobe(wd, fam);
  // när lampan är släckt lyser månen in genom fönstret; i källaren lyser datorn och på vinden kommer ljuset upp genom luckan
  const lit = room.querySelector('.pc1') || room.querySelector('.window') || room.querySelector('.down');
  if (lit) {
    const a = lit.getBoundingClientRect(), b = room.getBoundingClientRect();
    room.style.setProperty('--mx', (a.left + a.width / 2 - b.left) / b.width * 100 + '%');
    room.style.setProperty('--my', (a.top + a.height / 2 - b.top) / b.height * 100 + '%');
  }
}
// Hyllan får inte hamna framför någons ansikte (händer i stående läge): flytta upp den ovanför huvudena,
// eller lägg den bakom figurerna om väggen ovanför är upptagen.
function placeShelf(room, fam) {
  const shelf = room.querySelector('.shelf');
  if (!shelf) return;
  shelf.style.top = ''; shelf.classList.remove('behind');
  const pr = room.getBoundingClientRect();
  const box = e => { const r = e.getBoundingClientRect(); return { l: r.left - pr.left, t: r.top - pr.top, r: r.right - pr.left, b: r.bottom - pr.top, h: r.height }; };
  const sh = box(shelf), shH = sh.b - sh.t, H = room.clientHeight;
  const heads = [...fam.querySelectorAll('.fig')].map(f => box(f.querySelector('.fig-svg, .fig-img') || f))
    .filter(f => Math.min(f.r, sh.r) - Math.max(f.l, sh.l) > (sh.r - sh.l) * .12 && sh.b > f.t + f.h * .04 && sh.t < f.t + f.h * .45);
  if (!heads.length) return;
  const top = Math.min(...heads.map(f => f.t)) - shH - H * .015;
  const n = { l: sh.l, r: sh.r, t: top, b: top + shH };
  const others = [...room.querySelectorAll('.window, .tvset, .frame, .bookshelf, .lamp, .rt-wall')].filter(e => e.getClientRects().length).map(box);
  const free = top >= H * .04 && !others.some(o => Math.min(o.r, n.r) - Math.max(o.l, n.l) > 2 && Math.min(o.b, n.b) - Math.max(o.t, n.t) > 2);
  if (free) shelf.style.top = top + 'px';
  else shelf.classList.add('behind');
}

// Skåpet står helst på golvet. Är det fullt där hängs klädhyllan upp på väggen i stället: så stor som möjligt,
// ovanför allas huvuden och fri från fönster, tavlor, hyllan, lampan och knapparna.
function liftWardrobe(wd, fam) {
  ['left', 'right', 'top', 'bottom', 'height'].forEach(k => { wd.style[k] = ''; });
  wd.classList.remove('lifted');
  const par = wd.offsetParent, shelf = par && par.querySelector('.shelf');
  if (!par) return;
  const pr = par.getBoundingClientRect(), H = par.clientHeight, W = par.clientWidth, gap = H * .012;
  const box = e => { const r = e.getBoundingClientRect(); return { l: r.left - pr.left, t: r.top - pr.top, r: r.right - pr.left, b: r.bottom - pr.top, h: r.height }; };
  const hit = (a, b, m = 0) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > -m && Math.min(a.b, b.b) - Math.max(a.t, b.t) > -m;
  const seen = e => e.getClientRects().length;
  const figs = [...fam.querySelectorAll('.fig')].map(f => box(f.querySelector('.fig-svg, .fig-img') || f));
  const things = [...par.querySelectorAll('.window, .tvset, .frame, .bookshelf, .stairs, .bed, .lamp, .plant, .rt-wall, .hatch, .pc, .nk-top, .gchair, .lg-window, .lg-pic, .lg-shoes, .lg-clock, .lg-floorlamp, .lg-chair, .lg-table')]
    .concat([...document.querySelectorAll('#room .toy, #back')]).filter(seen).map(box);
  if (shelf) things.push(box(shelf), ...[...shelf.querySelectorAll('.food, .napp')].filter(seen).map(box));

  const w = box(wd), ww = w.r - w.l, wh = w.b - w.t;
  for (const k of [1, .9, .8]) {
    const kw = ww * k, kh = wh * k;
    for (let d = 0; d < W * .6; d += W * .02) for (const x of d ? [w.r - kw - d, w.r - kw + d] : [w.r - kw]) {
      const n = { l: x, r: x + kw, t: w.b - kh, b: w.b };
      if (x < W * .02 || n.r > W * .985 || things.some(o => hit(o, n, -2)) || figs.some(f => hit({ l: f.l + (f.r - f.l) * .12, r: f.r - (f.r - f.l) * .12, t: f.t, b: f.b }, n))) continue;
      if (k < 1) wd.style.height = kh + 'px';
      if (d || k < 1) { wd.style.left = x + 'px'; wd.style.right = 'auto'; }
      return;
    }
  }
  // klädhyllan (190 x 140)
  const rh = Math.min(H * .25, W * .26), heads = figs.map(f => ({ l: f.l, r: f.r, t: f.t + f.h * .02, b: f.b }));
  let best = null;
  for (const k of [1, .92, .85, .78, .7, .62, .55, .48]) {
    const kh = rh * k, kw = kh * 190 / 140;
    for (let x = W * .02; x + kw < W * .985; x += W * .0125) for (let t = H * .03; t + kh < H * .66; t += H * .0125) {
      const n = { l: x, r: x + kw, t, b: t + kh };
      if (things.some(o => hit(o, n, gap)) || heads.some(o => hit(o, n, gap))) continue;
      // helst nära sin gamla plats och lågt ner, men med luft runt om
      const air = things.concat(heads).some(o => hit(o, n, gap * 2.5)) ? H * .05 : 0;
      const cost = Math.abs(x + kw / 2 - (w.l + w.r) / 2) * .5 + (H * .66 - t - kh) * .6 + air;
      if (!best || cost < best.cost) best = { x, t, kh, cost };
    }
    if (best) break;
  }
  if (!best) { // helt fullt: ovanför huvudena på den vanliga platsen
    const kh = rh * .7, kw = kh * 190 / 140, x = clamp(w.r - kw, W * .02, W * .98 - kw);
    const top = Math.min(H * .6, ...heads.filter(f => f.r > x && f.l < x + kw).map(f => f.t));
    best = { x, t: Math.max(H * .03, top - kh - gap), kh };
  }
  wd.classList.add('lifted');
  wd.style.left = best.x + 'px'; wd.style.right = 'auto';
  wd.style.top = best.t + 'px'; wd.style.bottom = 'auto'; wd.style.height = best.kh + 'px';
}

// ---------- Garderoben ----------
// Kläderna sitter kvar tills spelet startar om: person -> { head, top, legs } (dräkt-id per del)
const outfits = new Map();
// Hoho blir lite rundare för varje onyttighet han äter (tills man går ut ur huset)
const fatness = new Map();
const dressed = p => { const d = wear(p, outfits.get(p)), x = fatness.get(p); return x ? { ...d, broad: (d.broad || 1) + x, belly: true } : d; };
setDress(dressed); // familjen i spelen har samma kläder på sig
function renderFig(f) {
  const p = dressed(f._person);
  f.innerHTML = f._sit ? gamerSVG(p, f._face) : art.personSVG(p);
  if (f.classList.contains('hammering')) f.querySelector('svg').insertAdjacentHTML('beforeend', art2.hammerArm(p.shirt || '#f7f4ed', p.skin));
}
let wardrobe = null;
// Zooma in på plagget: viewBox runt det som ritats i <g class="garment">
function fitGarment(holder) {
  const svg = holder.querySelector('svg'), g = svg && svg.querySelector('.garment');
  if (!g) return;
  const b = g.getBBox();
  if (!b.width || !b.height) return;
  const s = Math.max(b.width, b.height) * 1.12, cx = b.x + b.width / 2, cy = b.y + b.height / 2;
  svg.setAttribute('viewBox', `${(cx - s / 2).toFixed(1)} ${(cy - s / 2).toFixed(1)} ${s.toFixed(1)} ${s.toFixed(1)}`);
}
// lamporna runt spegeln (två slingor som blinkar om vartannat) och ett hjärta högst upp
const BULBS = `<svg class="wr-bulbs" viewBox="0 0 62 100">${[0, 1].map(i => `<rect class="b${i}" width="62" height="100" rx="31" ry="40" pathLength="288" stroke-dasharray="0 16" stroke-dashoffset="${i * 8}"/>`).join('')}<path d="M31 4.6 Q23.5 -1 24.6 -4.6 Q26.8 -7.8 31 -4 Q35.2 -7.8 37.4 -4.6 Q38.5 -1 31 4.6Z"/></svg>`;
function openWardrobe(wd, people, theme) {
  if (wardrobe || busy) return;
  wd.classList.add('open');
  sfx.open();
  let who = people[0];
  const box = el('wr', `<div class="wr-box">
      <div class="wr-stage"><div class="wr-who"></div><div class="wr-glass"><div class="wr-fig"></div>${BULBS}</div><div class="wr-slots"></div></div>
    </div><button class="wr-done" aria-label="Klar"><svg viewBox="0 0 40 40"><path d="M10 21 L17.5 28.5 L31 12.5" stroke="#fff" stroke-width="6.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`);
  box.style.cssText = wardrobeVars(theme); // samma färger som skåpet i rummet
  const $w = s => box.querySelector(s);
  const whoEl = $w('.wr-who'), slots = $w('.wr-slots'), fig = $w('.wr-fig'), glass = $w('.wr-glass');
  const sel = () => outfits.get(who) || {};
  const updateRoom = () => roomEl.querySelectorAll('.room .fig').forEach(f => f._person === who && renderFig(f));
  const drawFig = (jump) => { fig.innerHTML = art.personSVG(dressed(who)); if (jump) restart(fig, 'jump'); };
  const drawWho = () => {
    whoEl.innerHTML = '';
    people.forEach((p, i) => {
      const b = el('wr-person' + (p === who ? ' on' : ''), art.personSVG(dressed(p), { head: true }), 'button');
      b.setAttribute('aria-label', p.name);
      b.addEventListener('tap', () => {
        if (p === who) return;
        who = p; for (const k in offers) delete offers[k];
        (call(p) || (() => sfx.boing(i * 2)))();
        drawAll(true);
      });
      whoEl.append(b);
    });
  };
  // Ett plagg i taget per del. Man drar plagget till personen i spegeln – då tar personen på sig det
  // och nästa plagg dyker upp i facket.
  const offers = {}; // del -> id för plagget som visas i facket
  const nextOffer = (part, from) => {
    // Slumpa – men aldrig det personen redan har på sig eller samma plagg som nyss visades.
    const l = choicesFor(who, part), worn = sel()[part] || 'vanlig';
    let pool = l.filter(c => c.id !== worn && c.id !== from);
    if (!pool.length) pool = l.filter(c => c.id !== worn);
    if (!pool.length) return l[0].id;
    return pool[Math.floor(Math.random() * pool.length)].id;
  };
  const makeSlot = (part, k) => {
    const slot = el('wr-slot p-' + part), g = el('wr-g on');
    slot.setAttribute('aria-label', { head: 'Huvud', top: 'Tröja', legs: 'Byxor och skor' }[part]);
    slot.append(g);
    const render = (pop) => {
      if (!offers[part] || offers[part] === (sel()[part] || 'vanlig')) offers[part] = nextOffer(part, sel()[part] || 'vanlig');
      g.innerHTML = garmentFor(who, part, offers[part]);
      fitGarment(g);
      g.style.visibility = '';
      if (pop) restart(g, 'pop-in');
    };
    let drag = null;
    slot.addEventListener('pointerdown', e => {
      if (drag) return;
      try { slot.setPointerCapture(e.pointerId); } catch (_) {}
      const r = g.getBoundingClientRect();
      drag = { x0: e.clientX, y0: e.clientY, r, moved: false, ghost: null };
    });
    slot.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (!drag.moved) {
        if (Math.hypot(dx, dy) < 10) return;
        drag.moved = true;
        const gh = drag.ghost = el('wr-drag', g.innerHTML);
        gh.style.cssText = `left:${drag.r.left}px;top:${drag.r.top}px;width:${drag.r.width}px;height:${drag.r.height}px`;
        box.append(gh);
        g.style.visibility = 'hidden';
        sfx.boing(2);
      }
      drag.ghost.style.translate = `${dx}px ${dy}px`;
      glass.classList.toggle('hot', inRect(glass.getBoundingClientRect(), e));
    });
    const up = e => {
      if (!drag) return;
      const d = drag; drag = null;
      glass.classList.remove('hot');
      if (!d.moved) { restart(slot, 'nudge'); sfx.click(); return; }
      const gr = glass.getBoundingClientRect();
      if (e.type === 'pointerup' && inRect(gr, e)) {
        // på med plagget!
        d.ghost.animate([{ scale: 1, opacity: 1 }, { scale: .3, opacity: 0 }], { duration: 220, easing: 'ease-in' }).onfinish = () => d.ghost.remove();
        const next = { ...sel(), [part]: offers[part] };
        if (PARTS.every(pt => !next[pt] || next[pt] === 'vanlig')) outfits.delete(who); else outfits.set(who, next);
        sfx.pling(k * 3 + 1); setTimeout(() => sfx.boing(4), 90);
        burst(e.clientX, e.clientY, { n: 10, r: 60 });
        drawFig(true); drawWho(); updateRoom();
        offers[part] = nextOffer(part, offers[part]);
        setTimeout(() => render(true), 200);
      } else {
        // fel ställe: plagget flyger tillbaka till facket
        const tx = d.ghost.style.translate;
        d.ghost.animate([{ translate: tx }, { translate: '0px 0px' }], { duration: 260, easing: 'ease-out' }).onfinish = () => { d.ghost.remove(); g.style.visibility = ''; };
        sfx.bonk();
      }
    };
    slot.addEventListener('pointerup', up);
    slot.addEventListener('pointercancel', up);
    return { slot, render };
  };
  const drawSlots = () => {
    slots.innerHTML = '';
    slots.className = 'wr-slots' + (partsFor(who).length === 1 ? ' one' : '');
    partsFor(who).forEach((part, k) => { const s = makeSlot(part, k); slots.append(s.slot); s.render(); });
  };
  const drawAll = (jump) => { drawFig(jump); drawWho(); drawSlots(); };
  $w('.wr-fig').addEventListener('tap', e => { restart(fig, 'jump'); sfx.boing(3); hearts(e.detail.x, e.detail.y); });
  box.querySelector('.wr-done').addEventListener('tap', closeWardrobe);
  box.addEventListener('tap', e => { if (e.target === box) closeWardrobe(); });
  const onResize = () => drawSlots(); // skärmen vreds: plaggen ritas om i rätt läge
  addEventListener('resize', onResize);
  wardrobe = { box, wd, onResize };
  back.hidden = true; // ✔ stänger garderoben
  roomEl.append(box);
  drawAll(false);
  paintTop(300);
}
function closeWardrobe() {
  if (!wardrobe) return false;
  const { box, wd, onResize } = wardrobe;
  removeEventListener('resize', onResize);
  wardrobe = null;
  back.hidden = state === 'world';
  paintTop(250);
  box.classList.add('out');
  setTimeout(() => box.remove(), 250);
  wd.classList.remove('open');
  sfx.click();
  roomEl.querySelectorAll('.room .fig').forEach((f, i) => { if (outfits.has(f._person)) setTimeout(() => { f._sit && f._look(); restart(f, 'jump'); sfx.boing(i * 2); }, 300 + i * 150); });
  return true;
}

function goFloor(btn, up) {
  if (busy) return;
  busy = true;
  sfx.boing(up ? 6 : 1);
  const r = btn.getBoundingClientRect();
  iris(r.left + r.width / 2, r.top + r.height / 2, () => openRoom(current, up)).then(() => { busy = false; greet(); });
}

// Flytta en person i rummet; släpp i sängen så sover de
function makeFigDrag(f, room, getBed) {
  f.addEventListener('pointerdown', e => {
    if (f._drag || e.target.closest('.napp') || f.closest('.t-lounge')) return; // Hoho sitter kvar i fåtöljen
    f._drag = true;
    const sx = e.clientX, sy = e.clientY, sl0 = roomEl.scrollLeft;
    let moved = false, o;
    follow(e, ev => {
      const dx = ev.clientX - sx + (roomEl.scrollLeft - sl0), dy = ev.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 12) return;
      if (!moved) {
        moved = true;
        if (f.classList.contains('sleep')) wake(f);
        if (f._sit) f._stand();
        o = { ...f._p };
        f.classList.add('lifted'); sfx.boing(2);
      }
      const rr = room.getBoundingClientRect(), r = f.getBoundingClientRect();
      const p = { x: o.x + dx, y: o.y + dy };
      // håll figuren inne i rummet
      const l = r.left - f._p.x + p.x, t = r.top - f._p.y + p.y;
      if (l < rr.left) p.x += rr.left - l; if (l + r.width > rr.right) p.x -= l + r.width - rr.right;
      if (t < rr.top) p.y += rr.top - t; if (t + r.height > rr.bottom) p.y -= t + r.height - rr.bottom;
      f._p = p; setT(f, p);
    }, () => {
      f._drag = false;
      if (!moved) return;
      f.classList.remove('lifted');
      if (f._dropSit && f._dropSit()) return;
      const bed = getBed();
      if (bed) {
        const br = bed.getBoundingClientRect(), r = f.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        if (cx > br.left && cx < br.right && cy > br.top - br.height * .6 && cy < br.bottom + br.height * .3) return sleep(f, bed);
      }
      // ställ ner på golvet (lite djup är tillåtet)
      const H = room.clientHeight, y0 = f._p.y, y = clamp(y0, -H * .09, H * .15);
      f._p = { x: f._p.x, y }; setT(f, f._p);
      f.style.zIndex = 10 + Math.round((y + H * .1) / H * 40);
      if (y0 < y - 4) f.animate([{ translate: `${f._p.x}px ${y0}px` }, { translate: `${f._p.x}px ${y}px`, offset: .7 }, { translate: `${f._p.x}px ${y - vhPx(2)}px`, offset: .85 }, { translate: `${f._p.x}px ${y}px` }],
        { duration: 480, easing: 'ease-in' }).onfinish = () => sfx.bonk();
      else sfx.bonk();
    });
  });
}
function sleep(f, bed) {
  const bedW = bed.offsetWidth, br = bed.getBoundingClientRect();
  const n = bed.parentElement.querySelectorAll('.fig.sleep').length;
  const r = f.getBoundingClientRect();
  const base = { x: r.left + r.width / 2 - f._p.x, y: r.top + r.height / 2 - f._p.y }; // mittpunkt utan förflyttning
  const s = (bedW * .62) / f.offsetHeight;
  const len = f.offsetHeight * s;
  const head = (BUST(f._person)[0] - .04) * len; // på djur och små barn sitter huvudet längre ner i bilden: det ska också ligga på kudden
  const target = { x: br.left + bedW * .1 + len / 2 - head + n * bedW * .04, y: br.top + br.height * .5 - n * br.height * .07 };
  f.classList.add('sleep');
  f.style.transformOrigin = '50% 50%';
  f.style.rotate = '-90deg'; f.style.scale = s;
  f._p = { x: target.x - base.x, y: target.y - base.y }; setT(f, f._p);
  f.style.zIndex = 3 - n * .1 | 0;
  sfx.snore();
  if (f._person.kind === 'dog') setTimeout(sfx.bark, 900);
  sleepers();
}
function wake(f) {
  const r = f.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  f.classList.remove('sleep');
  f.style.rotate = ''; f.style.scale = ''; f.style.transformOrigin = '';
  // behåll mittpunkten under fingret
  const r2 = f.getBoundingClientRect();
  f._p = { x: f._p.x + cx - (r2.left + r2.width / 2), y: f._p.y + cy - (r2.top + r2.height / 2) }; setT(f, f._p);
  f.style.zIndex = 50;
  sfx.hello();
  sleepers();
}
// täcket blir tjockare när flera ligger i sängen, och är det släckt när någon sover spelas vaggvisan
function sleepers() {
  const room = roomEl.querySelector('.room');
  room.style.setProperty('--sl', room.querySelectorAll('.fig.sleep').length);
  room._lull.check();
}

// Bär något (korv/napp) med fingret och släpp på en mun
function carry(e, html, cls, onHit, onMiss) {
  e.preventDefault(); e.stopPropagation();
  const c = el('carry ' + cls, html);
  roomEl.append(c);
  roomEl.querySelectorAll('.fig.sit').forEach(f => f._look()); // mat! då vänder sig Jonatan om från skärmen
  const place = ev => { c.style.left = ev.clientX + 'px'; c.style.top = ev.clientY + 'px'; };
  place(e);
  sfx.boing(4);
  follow(e, place, ev => {
    const hit = mouthAt(ev.clientX, ev.clientY);
    if (hit) {
      const [mxp, myp] = mouthPos(hit);
      c.animate([{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-50%) scale(.4)', left: mxp + 'px', top: myp + 'px' }], { duration: 160, fill: 'forwards' })
        .onfinish = () => { c.remove(); onHit(hit); };
    } else {
      sfx.bonk();
      c.animate([{ opacity: 1 }, { opacity: 0, transform: 'translate(-50%,-50%) scale(.3)' }], { duration: 250, fill: 'forwards' }).onfinish = () => c.remove();
      onMiss && onMiss();
    }
  });
}
function mouthAt(x, y) {
  let best = null, bd = 1e9;
  roomEl.querySelectorAll('.fig').forEach(f => {
    const r = f.getBoundingClientRect(), [px, py] = mouthPos(f);
    const d = Math.hypot(x - px, y - py);
    if (d < Math.max(Math.min(r.width, r.height) * .75, vhPx(9)) && d < bd) { bd = d; best = f; }
  });
  return best;
}
function eat(f) {
  if (napp && napp.parentElement === f) homeNapp(true);
  sfx.munch();
  const r = f.getBoundingClientRect();
  if (f.classList.contains('sleep')) { setTimeout(sfx.yum, 420); hearts(r.left + r.width / 2, r.top + r.height * .1); return; }
  setTimeout(() => { (call(f._person) || sfx.yum)(); restart(f, f._person.kind === 'dog' ? 'bark' : 'jump'); }, 420);
  hearts(r.left + r.width / 2, r.top + r.height * .15);
}
function putNapp(f) {
  const [mx, my] = MOUTH(f._person);
  napp.style.left = mx * 100 + '%'; napp.style.top = my * 100 + '%'; napp.style.bottom = '';
  napp.style.visibility = '';
  napp.classList.add('on-face');
  f.append(napp);
  sfx.pop(5);
  const r = f.getBoundingClientRect();
  hearts(r.left + r.width / 2, r.top + r.height * .2);
}
function homeNapp() {
  if (!napp) return;
  const shelf = roomEl.querySelector('.shelf');
  napp.classList.remove('on-face');
  napp.style.left = '74%'; napp.style.top = ''; napp.style.bottom = '32%';
  napp.style.visibility = '';
  shelf.append(napp);
}

// ---------- Vinden: farfar hamrar, plankor, färg ----------
function hammer(f, n = 3) {
  const arm = f.querySelector('.hammer-arm');
  if (!arm || f._hammering) return;
  f._hammering = true;
  let i = 0;
  const hit = () => {
    arm.animate([{ rotate: '-35deg' }, { rotate: '18deg', offset: .7 }, { rotate: '10deg' }], { duration: 300, easing: 'ease-in' });
    setTimeout(() => {
      sfx.hammer();
      const r = arm.getBoundingClientRect();
      burst(r.right, r.top + r.height * .3, { n: 4, r: 30, colors: ['#e9dcc6', '#c9a27a'] });
    }, 210);
    if (++i < n) setTimeout(hit, 330); else setTimeout(() => { f._hammering = false; }, 340);
  };
  hit();
}
// Hohos ovanvåning: han sitter i fåtöljen, dricker gin och äter smörgåstårta – helt ensam
function loungeFun(room, fam) {
  const hoho = fam.querySelector('.fig');
  const nom = (emoji, snd) => {
    if (!hoho) return;
    const r = hoho.getBoundingClientRect();
    snd(); restart(hoho, 'jump');
    flyer(emoji, r.left + r.width * .5, r.top + r.height * .25, { dy: -50, size: 6, dur: 1600 });
  };
  // Allt på bordet kan man trycka på, eller dra till Hoho så äter/dricker han det
  const EAT = { bottle: ['🍸', 'drink'], glass: ['🍸', 'drink'], cola: ['🥤', 'drink'], cake: ['🥪', 'eat'], chips: ['🍟', 'eat'], donut: ['🍩', 'eat'], choco: ['🍫', 'eat'] };
  const feedHoho = (item, ghost) => {
    const [emoji, how] = EAT[item.dataset.snack];
    const hr = hoho.getBoundingClientRect(), mx = hr.left + hr.width * .5, my = hr.top + hr.height * .3;
    const gr = ghost.getBoundingClientRect();
    ghost.animate([{ translate: ghost.style.translate, scale: 1.2, opacity: 1 }, { translate: `${mx - gr.left - gr.width / 2 + parseFloat(ghost.style.translate)}px ${my - gr.top - gr.height / 2 + parseFloat(ghost.style.translate.split(' ')[1])}px`, scale: .15, opacity: .6 }],
      { duration: 320, easing: 'ease-in', fill: 'forwards' }).onfinish = () => ghost.remove();
    setTimeout(() => {
      const p = hoho._person;
      const fat = (fatness.get(p) || 0) + .08; // ingen gräns!
      fatness.set(p, fat);
      renderFig(hoho);
      hoho.style.scale = 1 + fat * .35; // växer i fåtöljen så att det syns bakom armstöden
      restart(hoho, 'jump');
      if (how === 'drink') { sfx.splash(); setTimeout(() => sfx.yum(), 250); } else { sfx.munch(); setTimeout(() => sfx.munch(), 260); setTimeout(() => sfx.yum(), 600); }
      flyer(emoji, mx, my, { dy: -60, size: 6, dur: 1600 });
      setTimeout(() => hearts(mx, my), 500);
    }, 300);
    setTimeout(() => { item.classList.remove('gone'); restart(item, 'back'); sfx.pop(4); }, 3000);
  };
  const tapSnack = item => {
    const id = item.dataset.snack, [emoji] = EAT[id];
    if (id === 'bottle') { restart(item, 'pour'); sfx.splash(); setTimeout(() => nom('🍸', sfx.yum), 500); return; }
    restart(item, 'shake2');
    if (id === 'glass' || id === 'cola') [0, 120, 240].forEach(d => setTimeout(() => sfx.pop(6), d));
    nom(emoji, id === 'glass' || id === 'cola' ? sfx.yum : sfx.munch);
  };
  room.querySelectorAll('.lg-snack').forEach(item => {
    let d = null;
    item.addEventListener('pointerdown', e => {
      if (d || item.classList.contains('gone')) return;
      e.stopPropagation();
      try { item.setPointerCapture(e.pointerId); } catch (_) {}
      d = { x0: e.clientX, y0: e.clientY, r: item.getBoundingClientRect(), ghost: null };
    });
    item.addEventListener('pointermove', e => {
      if (!d) return;
      const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
      if (!d.ghost) {
        if (Math.hypot(dx, dy) < 10) return;
        const g = d.ghost = el('lg-drag', item.innerHTML);
        g.style.cssText = `left:${d.r.left}px;top:${d.r.top}px;width:${d.r.width}px;height:${d.r.height}px`;
        document.body.append(g);
        item.classList.add('gone');
        sfx.boing(2);
      }
      d.ghost.style.translate = `${dx}px ${dy}px`;
    });
    const up = e => {
      if (!d) return;
      const g = d.ghost; d = null;
      if (!g) { if (e.type === 'pointerup') tapSnack(item); return; }
      const hr = hoho && hoho.getBoundingClientRect();
      if (e.type === 'pointerup' && hr && inRect({ left: hr.left - hr.width * .15, right: hr.right + hr.width * .15, top: hr.top, bottom: hr.bottom }, e)) feedHoho(item, g);
      else g.animate([{ translate: g.style.translate }, { translate: '0px 0px' }], { duration: 260, easing: 'ease-out' }).onfinish = () => { g.remove(); item.classList.remove('gone'); };
    };
    item.addEventListener('pointerup', up);
    item.addEventListener('pointercancel', up);
  });
  room.querySelector('.lg-shoes').addEventListener('tap', e => { restart(e.currentTarget, 'swing'); sfx.boing(3); setTimeout(() => sfx.bonk(), 250); });
  room.querySelector('.lg-clock').addEventListener('tap', () => { [0, 500, 1000, 1500].forEach((d, i) => setTimeout(() => sfx.click(), d)); });
  room.querySelector('.lg-floorlamp').addEventListener('tap', () => room._light());
  // ibland suckar han lite för sig själv
  roomTimers.push(setInterval(() => {
    if (state !== 'room' || !hoho || hoho._drag) return;
    const r = hoho.getBoundingClientRect();
    sfx.snore(); floatUp(Math.random() < .5 ? '💭' : '🍸', r.left + r.width * .62, r.top + r.height * .1);
  }, 11000));
}
function atticFun(room, fam) {
  const farfar = fam.querySelector('.hammering');
  if (farfar) roomTimers.push(setInterval(() => state === 'room' && hammer(farfar, 3), 3600));
  const boards = room.querySelector('.boards');
  let count = 0, done = false;
  room.querySelector('.planks').addEventListener('tap', e => {
    if (done) return;
    if (count >= 8) return;
    const b = el('board');
    b.style.bottom = count * 12.5 + '%';
    boards.append(b);
    const pr = room.querySelector('.planks').getBoundingClientRect(), br = b.getBoundingClientRect();
    b.animate([{ transform: `translate(${pr.left - br.left}px, ${pr.top - br.top}px) scale(.5) rotate(-20deg)` }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.3,.7,.4,1.2)' });
    sfx.boing(count);
    count++;
    if (farfar) setTimeout(() => { farfar._hammering = false; hammer(farfar, 3); }, 450);
    if (count === 8) {
      done = true;
      setTimeout(() => { confetti(); sfx.win(); hearts(innerWidth * .65, innerHeight * .4); }, 1300);
      setTimeout(() => {
        [...boards.children].forEach((b, i) => b.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${innerHeight}px) rotate(${(i % 2 ? 1 : -1) * 30}deg)`, opacity: 1 }],
          { duration: 900, delay: i * 80, easing: 'ease-in', fill: 'forwards' }));
        setTimeout(() => { boards.innerHTML = ''; count = 0; done = false; }, 1700);
      }, 5200);
    }
  });
  const colors = ['#ff8fab', '#6fa4d6', '#ffd23f', '#6bcb77', '#c77dff'];
  room.querySelector('.bucket').addEventListener('tap', e => {
    const s = el('splat');
    const c = colors[(Math.random() * colors.length) | 0];
    s.style.cssText = `left:${rnd(4, 40)}%;top:${rnd(14, 52)}%;--c:${c}`;
    room.insertBefore(s, room.querySelector('.studs'));
    s.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.15)', offset: .6 }, { transform: 'scale(1)' }], { duration: 350 });
    sfx.splash();
    const splats = room.querySelectorAll('.splat');
    if (splats.length > 10) splats[0].remove();
  });
  room.querySelector('.toolbox').addEventListener('tap', e => {
    const t = e.currentTarget; restart(t, 'shake2');
    [0, 90, 180].forEach(d => setTimeout(sfx.click, d));
    flyer(['🔨', '🔧', '🪛', '📏'][(Math.random() * 4) | 0], e.detail.x, e.detail.y, { dy: -40, size: 6, dur: 1800 });
  });
  room.querySelector('.worklamp').addEventListener('tap', () => room._light());
}

// ---------- Källaren: spelbräde, tärning, spellådor (datorerna finns i js/gamer.js) ----------
function cellarFun(room) {
  const board = room.querySelector('.board');
  board.addEventListener('tap', () => {
    sfx.boing(2);
    board.querySelectorAll('.pi').forEach((pi, i) => setTimeout(() => {
      pi.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-14px)' }, { transform: 'translateY(0)' }], { duration: 380, easing: 'ease-out' });
      sfx.pling(i * 2);
    }, i * 120));
  });
  const dice = room.querySelector('.dice');
  dice.addEventListener('tap', () => {
    if (dice._rolling) return;
    dice._rolling = true;
    restart(dice, 'roll');
    [0, 130, 260, 390].forEach(d => setTimeout(() => { dice.innerHTML = art2.diceSVG(1 + ((Math.random() * 6) | 0)); sfx.click(); }, d));
    setTimeout(() => { const n = 1 + ((Math.random() * 6) | 0); dice.innerHTML = art2.diceSVG(n); sfx.pling(n); sfx.bonk(); dice._rolling = false; }, 560);
  });
  const boxes = room.querySelector('.gboxes');
  boxes.addEventListener('tap', e => {
    restart(boxes, 'shake2'); sfx.boing(1);
    flyer(['🎲', '♟️', '🃏', '🧩', '🎯'][(Math.random() * 5) | 0], e.detail.x, e.detail.y, { dy: -40, size: 6, dur: 1800 });
  });
}

function greet() {
  roomEl.querySelectorAll('.fig:not(.hammering)').forEach(f => f.classList.add('wave'));
  sfx.hello();
  setTimeout(() => roomEl.querySelectorAll('.fig').forEach(f => f.classList.remove('wave')), 2200);
}

// ---------- Spel ----------
let cleanup = null, exitTimer = null, curLevel = 0, curGame = null;
function startGame(level = 0, game) {
  if (game) curGame = game;
  const gid = curGame || current.game;
  stopGame();
  gameEl.innerHTML = '';
  const total = LEVELS[gid] || 1;
  curLevel = level;
  const root = document.createElement('div');
  root.className = 'gameroot';
  gameEl.append(root);
  setState('game');
  const ctx = {
    house: current, level, levels: total,
    win({ exit }) {
      confetti(); sfx.win();
      if (!exit) return;
      stopHelp();
      if (level + 1 < total) exitTimer = setTimeout(() => startGame(level + 1), 1000);
      else exitTimer = setTimeout(() => leaveGame(true), 1800);
    }
  };
  const badge = document.createElement('div');
  badge.className = 'lvl';
  badge.innerHTML = Array.from({ length: total }, (_, i) => `<i class="${i <= level ? 'on' : ''}">⭐</i>`).join('');
  gameEl.append(badge);
  cleanup = GAMES[gid](root, ctx) || null;
  stopHelp = startHelp(gid, root, level);
}
let stopHelp = () => {};
function stopGame() {
  stopHelp(); stopHelp = () => {};
  clearTimeout(exitTimer);
  if (typeof cleanup === 'function') cleanup();
  cleanup = null;
}
// Spel som startats ute på gatan går tillbaka till gatan
let gameFromWorld = false;
function worldGame(game, el, label) {
  if (busy || state !== 'world') return;
  el.classList.remove('pressed'); void el.offsetWidth; el.classList.add('pressed');
  sfx.hello();
  say(label);
  const r = el.getBoundingClientRect();
  busy = true;
  iris(r.left + r.width / 2, r.top + r.height / 2, () => {
    gameFromWorld = true;
    current = { id: 'spot-' + game, game, family: [] };
    startGame(0, game);
  }).then(() => { busy = false; });
}
function leaveGame(celebrate) {
  stopGame();
  gameEl.innerHTML = '';
  if (gameFromWorld) {
    gameFromWorld = false; current = null; curGame = null;
    setState('world');
    if (celebrate) { confetti(); sfx.win(); }
    return;
  }
  setState('room');
  if (celebrate) {
    roomEl.querySelectorAll('.fig').forEach((f, i) => setTimeout(() => { restart(f, 'jump'); sfx.boing(i * 2); }, i * 150));
  }
}

back.addEventListener('tap', () => {
  if (busy) return;
  const r = back.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  if (state === 'game') { leaveGame(false); return; }
  if (state === 'room' && closeWardrobe()) return;
  // från vilken våning som helst går huset-knappen direkt ut på vägen
  if (state === 'room') {
    busy = true;
    iris(x, y, () => {
      clearRoom();
      upstairs = false;
      fatness.clear(); // Hohos mage stannar i huset – kläderna sitter kvar tills spelet startar om
      setState('world');
      roomEl.innerHTML = '';
    }).then(() => { busy = false; });
  }
});

// Starta om pågående spel om skärmen vrids
const size = () => innerWidth + 'x' + innerHeight;
let rt, laid = size();
addEventListener('resize', () => {
  clearTimeout(rt);
  rt = setTimeout(() => {
    if (size() === laid) return; // samma mått som förut (t.ex. när iPaden låsts upp): då ska spelet inte börja om
    laid = size();
    if (streetPos != null && !world.hidden) { const p = streetPos; scroller.scrollLeft = p * street.offsetWidth - innerWidth / 2; streetPos = p; }
    sizeLayers();
    if (state === 'game') startGame(curLevel);
    else if (state === 'room') { const room = roomEl.querySelector('.room'); room && layoutFamily(room, room.querySelector('.fam'), [...room.querySelectorAll('.fig')].map(f => f._person)); }
  }, 250);
});

buildWorld();
refreshMenu();
makeRunner();
centerNova();
addEventListener('load', centerNova, { once: true });
buildBackdrop();
requestAnimationFrame(sizeLayers);
addEventListener('load', sizeLayers);

// ---------- Uppstart & automatisk uppdatering ----------
const splash = $('#splash');
const hideSplash = () => { if (!splash.isConnected) return; splash.classList.add('out'); paintTop(400); setTimeout(() => splash.remove(), 450); };
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const had = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!had || reloading) return;
    const last = +sessionStorage.getItem('nova.reload') || 0; // skydd mot omladdningsloop
    if (Date.now() - last < 15000) return;
    reloading = true;
    sessionStorage.setItem('nova.reload', Date.now());
    location.reload();
  });
  const t0 = performance.now();
  const done = () => setTimeout(hideSplash, Math.max(0, 700 - (performance.now() - t0)));
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    if (!had) return done();
    const failsafe = setTimeout(done, 2500); // vänta inte länge på uppdateringskollen
    return reg.update().then(() => {
      if (reg.installing || reg.waiting) { $('.sp-txt').textContent = 'Uppdaterar…'; } // sidan laddas om när nya versionen tagit över
      else { clearTimeout(failsafe); done(); }
    });
  }).catch(done);
  // Kolla efter ny version när appen kommer tillbaka från bakgrunden
  document.addEventListener('visibilitychange', () => { if (!document.hidden) navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {}); });
} else setTimeout(hideSplash, 600);

// Dag/natt, regn, djur som går förbi, rösten som säger namnen
initExtras({ state: () => state, world, street, scroller, floatUp });
if (location.hostname === "localhost") window.__main = { snowfall, santaComes, birdBy };
