import { HOUSES } from './data.js';
import * as art from './art.js';
import { unlock, sfx } from './audio.js';
import { confetti, hearts } from './fx.js';
import puzzle from './games/puzzle.js';
import bubbles from './games/bubbles.js';
import xylophone from './games/xylophone.js';
import shapes from './games/shapes.js';

const GAMES = { puzzle, bubbles, xylophone, shapes };
const LEVELS = { puzzle: 4, bubbles: 6, xylophone: 6, shapes: 6 };
const $ = s => document.querySelector(s);
const world = $('#world'), scroller = $('#scroller'), street = $('#street');
const roomEl = $('#room'), gameEl = $('#game'), back = $('#back'), irisEl = $('#iris'), hint = $('#hint');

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

// ---------- Framsteg ----------
const stars = (() => { try { return JSON.parse(localStorage.getItem('nova.stars') || '{}'); } catch (e) { return {}; } })();
const addStar = id => { stars[id] = (stars[id] || 0) + 1; try { localStorage.setItem('nova.stars', JSON.stringify(stars)); } catch (e) {} };

// ---------- Gatan ----------
const decor = [() => art.treeSVG(0), art.bushSVG, art.flowersSVG, art.lampSVG, () => art.treeSVG(1), art.bushSVG, () => art.treeSVG(3), art.flowersSVG];
const decorH = ['34vh', '9vh', '8vh', '24vh', '30vh', '10vh', '30vh', '8vh'];
const decorK = ['tree', 'bush', 'flowers', 'lamp', 'tree', 'bush', 'tree', 'flowers'];

function item(html, h, kind) {
  const d = document.createElement('div');
  d.className = 'item';
  if (!kind) kind = html.includes('viewBox="0 0 120 200"') ? 'tree' : html.includes('0 0 140 60') ? 'flowers' : html.includes('0 0 120 70') ? 'bush' : html.includes('0 0 50 200') ? 'lamp' : '';
  if (kind) d.dataset.kind = kind;
  d.style.height = h;
  d.innerHTML = html;
  return d;
}

function makeCow(flip) {
  const cow = document.createElement('button');
  cow.className = 'cow' + (flip ? ' flip' : '');
  cow.style.height = '15vh';
  cow.setAttribute('aria-label', 'Ko');
  cow.innerHTML = art.cowSVG();
  cow.addEventListener('tap', () => { sfx.moo(); wiggle(cow); });
  return cow;
}
function wiggle(el) { el.classList.remove('munch'); void el.offsetWidth; el.classList.add('munch'); }

function buildWorld() {
  const ground = document.createElement('div');
  ground.className = 'ground';
  ground.innerHTML = '<div class="road"></div>';
  street.append(ground);
  street.append(item(art.treeSVG(2), '38vh'));
  street.append(item(art.flowersSVG(), '8vh'));
  HOUSES.forEach((h, i) => {
    const lot = document.createElement('div');
    lot.className = 'lot';
    lot.dataset.id = h.id;
    const btn = document.createElement('button');
    btn.className = 'house';
    btn.style.setProperty('--d', i * 1.3 + 's');
    if (h.scale) btn.style.height = `calc(var(--hh) * ${h.scale})`;
    btn.setAttribute('aria-label', h.family.map(p => p.name).join(' & '));
    btn.innerHTML = h.image ? `<img src="${h.image}" alt="" draggable="false">` : art.houseSVG(h);
    btn.addEventListener('tap', () => knock(h, lot, btn));
    lot.append(btn);
    const sign = document.createElement('div');
    sign.className = 'sign';
    if (h.signX) sign.style.setProperty('--sx', h.signX * 100 + '%');
    sign.innerHTML = h.family.map(p => `<div class="head">${art.personSVG(p, { head: true })}</div>`).join('');
    lot.append(sign);
    street.append(lot);
    if (h.pet) {
      const pet = document.createElement('button');
      pet.className = 'pet';
      pet.style.height = '15vh';
      pet.setAttribute('aria-label', h.pet.name);
      pet.innerHTML = art.personSVG(h.pet);
      pet.addEventListener('tap', () => {
        sfx.bark();
        pet.classList.remove('bark'); void pet.offsetWidth; pet.classList.add('bark');
      });
      street.append(pet);
    }
    if (h.car) {
      const car = document.createElement('button');
      car.className = 'car';
      car.style.height = h.car.kind === 'suv' ? '16vh' : '13vh';
      car.setAttribute('aria-label', h.car.label || 'Bil');
      car.innerHTML = art.carSVG(h.car.kind, h.car.color);
      car.addEventListener('tap', () => {
        sfx.honk();
        car.classList.remove('honk'); void car.offsetWidth; car.classList.add('honk');
      });
      street.append(car);
    }
    street.append(item(decor[i % decor.length](), decorH[i % decor.length], decorK[i % decor.length]));
    if (i % 2 === 0) street.append(item(art.bushSVG(), '9vh'));
    street.append(item(art.treeSVG(i % 2 ? 4 : 1), '32vh'));
    if (i < 2) street.append(makeCow(i === 1));
  });
  street.append(item(art.treeSVG(0), '36vh'));
  street.append(item(art.flowersSVG(), '8vh'));
  street.append(item(art.treeSVG(2), '30vh'));
}

// ---------- Äpplen ----------
const APPLE = '<svg viewBox="0 0 24 24"><circle cx="12" cy="14" r="9" fill="#ff5e5e"/><circle cx="9" cy="11" r="2.4" fill="#fff" opacity=".55"/><path d="M12 6 q1 -4 5 -5" stroke="#6b4a2e" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
const vhPx = n => innerHeight * n / 100;
function restTop(size) { return street.clientHeight - vhPx(17 + Math.random() * 4) - size; }
function dropApple(el) {
  const size = el.offsetHeight, from = parseFloat(el.style.top), rest = restTop(size);
  if (from >= rest - 2) return;
  el.style.top = rest + 'px';
  const bounce = vhPx(3);
  el.animate([{ transform: `translateY(${from - rest}px)`, easing: 'cubic-bezier(.5,0,1,.6)' }, { transform: 'translateY(0)', offset: .62 },
    { transform: `translateY(${-bounce}px)`, easing: 'ease-out', offset: .78 }, { transform: 'translateY(0)', easing: 'ease-in' }],
    { duration: 700 }).onfinish = () => sfx.pling(2);
}
function makeApple(x, y) {
  const el = document.createElement('div');
  el.className = 'apple';
  el.innerHTML = APPLE;
  street.append(el);
  const size = el.offsetHeight;
  el.style.left = x - size / 2 + 'px';
  el.style.top = y - size / 2 + 'px';
  el.addEventListener('pointerdown', e => dragApple(el, e));
  return el;
}
function dragApple(el, e) {
  {
    const size = el.offsetHeight, pid = e.pointerId;
    e.preventDefault(); e.stopPropagation();
    el.setPointerCapture(e.pointerId);
    el.getAnimations().forEach(a => a.cancel());
    el.classList.add('drag');
    sfx.boing(3);
    const mv = ev => {
      if (ev.pointerId !== pid) return;
      const sr = street.getBoundingClientRect();
      const cx = Math.max(4, Math.min(innerWidth - 4, ev.clientX)), cy = Math.max(vhPx(8), Math.min(innerHeight - 4, ev.clientY));
      el.style.left = cx - sr.left - size / 2 + 'px';
      el.style.top = cy - sr.top - size / 2 + 'px';
    };
    const up = ev => {
      if (ev.pointerId !== pid) return;
      el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
      el.classList.remove('drag');
      const ar = el.getBoundingClientRect(), ax = ar.left + ar.width / 2, ay = ar.top + ar.height / 2;
      // Närmaste djur inom en generös radie äter äpplet
      const near = c => { const r = c.getBoundingClientRect(); return Math.hypot(Math.max(r.left - ax, 0, ax - r.right), Math.max(r.top - ay, 0, ay - r.bottom)); };
      const cow = [...street.querySelectorAll('.cow, .pet')].map(c => [c, near(c)]).filter(([, d]) => d < vhPx(14)).sort((a, b) => a[1] - b[1])[0]?.[0];
      if (cow) {
        const r = cow.getBoundingClientRect();
        el.remove();
        sfx.munch();
        if (cow.classList.contains('pet')) { setTimeout(sfx.bark, 450); cow.classList.remove('bark'); void cow.offsetWidth; cow.classList.add('bark'); }
        else { setTimeout(sfx.moo, 450); wiggle(cow); } hearts(r.left + r.width / 2, r.top + r.height * 0.2);
        return;
      }
      dropApple(el);
    };
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
}
street.addEventListener('pointerdown', e => {
  const g = e.target.closest && e.target.closest('.tapple');
  if (!g || g.dataset.gone) return;
  g.dataset.gone = 1;
  const r = g.querySelector('.ap').getBoundingClientRect(), sr = street.getBoundingClientRect();
  g.style.display = 'none';
  sfx.pop();
  const el = makeApple(r.left + r.width / 2 - sr.left, r.top + r.height / 2 - sr.top);
  dragApple(el, e); // dra direkt från trädet – släpps den utan att flyttas trillar den ner
  setTimeout(() => { g.style.display = ''; delete g.dataset.gone; }, 30000);
});

// ---------- Dra och flytta djuren ----------
// Använder CSS 'translate' så att djurens egna animationer (transform) fortsätter fungera.
street.addEventListener('pointerdown', e => {
  const a = e.target.closest && e.target.closest('.cow, .pet');
  if (!a || a.dataset.dragging) return;
  const pid = e.pointerId, sx = e.clientX, sy = e.clientY;
  const [ox, oy] = (a.style.translate || '0px 0px').split(' ').map(v => parseFloat(v) || 0);
  let moved = false;
  a.dataset.dragging = 1;
  a.setPointerCapture(pid);
  const mv = ev => {
    if (ev.pointerId !== pid) return;
    const dx = ev.clientX - sx, dy = ev.clientY - sy;
    if (!moved && Math.hypot(dx, dy) < 12) return;
    if (!moved) { moved = true; a.classList.add('lifted'); sfx.boing(1); }
    const sr = street.getBoundingClientRect(), r0 = a.getBoundingClientRect();
    let nx = ox + dx, ny = Math.min(0, oy + dy);
    const left = r0.left - (parseFloat(a.style.translate) || 0) + nx; // håll djuret på gatan
    if (left < sr.left) nx += sr.left - left;
    if (left + r0.width > sr.right) nx -= left + r0.width - sr.right;
    a.style.translate = `${nx}px ${ny}px`;
  };
  const up = ev => {
    if (ev.pointerId !== pid) return;
    a.removeEventListener('pointermove', mv); a.removeEventListener('pointerup', up); a.removeEventListener('pointercancel', up);
    delete a.dataset.dragging;
    if (!moved) return;
    a.classList.remove('lifted');
    const x = parseFloat(a.style.translate) || 0, y = parseFloat((a.style.translate || '').split(' ')[1]) || 0;
    a.style.translate = `${x}px 0px`;
    if (y < -5) a.animate([{ translate: `${x}px ${y}px` }, { translate: `${x}px 0px`, offset: .7 }, { translate: `${x}px -1.5vh`, offset: .85 }, { translate: `${x}px 0px` }],
      { duration: 500, easing: 'ease-in' }).onfinish = () => sfx.bonk();
    else sfx.bonk();
  };
  a.addEventListener('pointermove', mv); a.addEventListener('pointerup', up); a.addEventListener('pointercancel', up);
});

// ---------- Fler saker att trycka på utomhus ----------
function shake(el, cls = 'shake') { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function flyer(emoji, x, y, { dx = 0, dy = -60, dur = 2600, size = 5 } = {}) {
  const d = document.createElement('div');
  d.className = 'flyer';
  d.textContent = emoji;
  d.style.cssText = `left:${x}px;top:${y}px;font-size:${size}vh`;
  document.getElementById('fx').append(d);
  const W = (dx || (Math.random() < .5 ? -1 : 1) * innerWidth * .4), H = vhPx(dy);
  const flip = W > 0 ? -1 : 1;
  const frames = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    frames.push({ transform: `translate(calc(-50% + ${W * t}px), calc(-50% + ${H * t + Math.sin(t * 12) * vhPx(3)}px)) scaleX(${flip}) scale(${.6 + t * .6})`, opacity: t > .85 ? (1 - t) / .15 : 1 });
  }
  d.animate(frames, { duration: dur, easing: 'ease-in' }).onfinish = () => d.remove();
}
street.addEventListener('tap', e => {
  if (e.target.closest('.tapple')) return;
  const it = e.target.closest('.item[data-kind]');
  if (!it) return;
  const r = it.getBoundingClientRect(), cx = r.left + r.width / 2;
  switch (it.dataset.kind) {
    case 'bush':
      shake(it); sfx.tweet();
      flyer('🐦', cx, r.top + r.height * .4, { dy: -55, size: 6 });
      break;
    case 'flowers':
      shake(it, 'boing'); sfx.pling((Math.random() * 8) | 0);
      flyer(['🦋', '🐝', '🐞'][(Math.random() * 3) | 0], cx, r.top, { dy: -45, dur: 3200 });
      break;
    case 'lamp':
      it.classList.toggle('on'); sfx.pling(it.classList.contains('on') ? 4 : 0);
      break;
    case 'tree':
      shake(it); sfx.rustle();
      for (let i = 0; i < 6; i++) setTimeout(() => {
        const l = document.createElement('div');
        l.className = 'flyer'; l.textContent = ['🍃', '🍂'][i % 2];
        l.style.cssText = `left:${r.left + r.width * (.2 + Math.random() * .6)}px;top:${r.top + r.height * .3}px;font-size:4vh`;
        document.getElementById('fx').append(l);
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
  for (let i = 0; i < 9; i++) {
    const d = document.createElement('div');
    d.className = 'cloud';
    d.style.cssText = `left:${i * 12 + (i % 3) * 3}%;top:${(i * 37) % 60}%;width:${18 + (i % 4) * 5}vh;animation-delay:${-i * 1.3}s`;
    d.innerHTML = art.cloudSVG();
    c.append(d);
  }
}
function sizeLayers() {
  const extra = scroller.scrollWidth - innerWidth;
  layers.forEach(l => { l.style.width = innerWidth + extra * parseFloat(l.dataset.f) + 'px'; });
  onScroll();
}
function onScroll() {
  const sl = scroller.scrollLeft;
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
async function iris(x, y, mid) {
  irisEl.getAnimations().forEach(a => a.cancel());
  irisEl.style.pointerEvents = 'auto';
  const none = `circle(0px at ${x}px ${y}px)`, full = `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)`;
  await irisEl.animate({ clipPath: [none, full] }, { duration: 420, easing: 'ease-in', fill: 'forwards' }).finished;
  mid();
  await irisEl.animate({ clipPath: [full, none] }, { duration: 420, easing: 'ease-out', fill: 'forwards' }).finished;
  irisEl.style.pointerEvents = 'none';
}

// ---------- Knacka och gå in ----------
let busy = false, state = 'world', current = null;
let lastKnocks = 0;
const wait = ms => new Promise(r => setTimeout(r, ms));

// Slumpar 1–5 knack, aldrig samma antal två gånger i rad
function pickKnocks() {
  let n;
  do { n = 1 + Math.floor(Math.random() * 5); } while (n === lastKnocks);
  return (lastKnocks = n);
}

async function knock(h, lot, btn) {
  if (busy) return;
  busy = true;
  hint.classList.add('gone');
  const n = 1; // ett knack räcker
  const hasDoor = !!lot.querySelector('.door-leaf');
  lot.classList.add('knocking'); // stoppar husets vickning – bara dörren rör sig
  for (let i = 0; i < n; i++) {
    sfx.knock();
    const target = hasDoor ? lot.querySelector('.door-leaf') : btn; // husbilder utan dörr: liten knuff på huset
    target.classList.remove('rap'); void target.getBoundingClientRect(); target.classList.add('rap');
    await wait(560);
  }
  await wait(250);
  lot.classList.add('open');
  sfx.open();
  await wait(700);
  const r = btn.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height * 0.8;
  await iris(x, y, () => {
    lot.classList.remove('open', 'knocking');
    openRoom(h);
  });
  busy = false;
  greet();
}

function setState(s) {
  state = s;
  world.hidden = s !== 'world';
  roomEl.hidden = s !== 'room';
  gameEl.hidden = s !== 'game';
  back.hidden = s === 'world';
}

function openRoom(h) {
  current = h;
  roomEl.innerHTML = '';
  const room = document.createElement('div');
  room.className = 'room';
  room.style.setProperty('--wall', h.room.wall);
  room.style.setProperty('--floor', h.room.floor);
  if (h.family.length > 3) room.classList.add('many');
  room.classList.add('t-' + (h.room.theme || h.id));
  room.innerHTML = `<div class="floor"></div><div class="rug"></div>${art.roomHTML(h.room.theme || h.id)}`;
  const fam = document.createElement('div');
  fam.className = 'fam has-toy';
  h.family.forEach((p, i) => {
    const f = document.createElement('div');
    f.className = 'fig';
    f.style.setProperty('--s', p.size || 1);
    f.style.setProperty('--d', i * 0.4 + 's');
    f.innerHTML = art.personSVG(p);
    f.addEventListener('tap', e => {
      if (p.kind !== 'dog') { f.classList.remove('jump'); void f.offsetWidth; f.classList.add('jump'); }
      if (p.kind === 'dog') { sfx.bark(); f.classList.remove('bark'); void f.offsetWidth; f.classList.add('bark'); }
      else if (p.kind === 'cat') sfx.meow();
      else sfx.boing(i * 2);
      const r = f.getBoundingClientRect();
      hearts(r.left + r.width / 2, r.top + r.height * 0.2);
    });
    fam.append(f);
  });
  room.append(fam);
  const toy = document.createElement('button');
  toy.className = 'toy';
  toy.setAttribute('aria-label', 'Lek');
  toy.innerHTML = art.gameIcon(h.game);
  toy.addEventListener('tap', () => { sfx.hello(); startGame(0); });
  room.append(toy);
  roomEl.append(room);
  setState('room');
  // Lämna plats åt leksaken (liggande): mät dess verkliga bredd
  requestAnimationFrame(() => {
    if (innerWidth > innerHeight) fam.style.paddingRight = toy.offsetWidth + innerWidth * 0.09 + 'px';
  });
}

function greet() {
  roomEl.querySelectorAll('.fig').forEach(f => f.classList.add('wave'));
  sfx.hello();
  setTimeout(() => roomEl.querySelectorAll('.fig').forEach(f => f.classList.remove('wave')), 2200);
}

// ---------- Spel ----------
let cleanup = null, exitTimer = null, curLevel = 0;
function startGame(level = 0) {
  stopGame();
  gameEl.innerHTML = '';
  const total = LEVELS[current.game] || 1;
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
      if (level + 1 < total) exitTimer = setTimeout(() => startGame(level + 1), 2200);
      else { addStar(current.id); exitTimer = setTimeout(() => leaveGame(true), 2600); }
    }
  };
  const badge = document.createElement('div');
  badge.className = 'lvl';
  badge.innerHTML = Array.from({ length: total }, (_, i) => `<i class="${i <= level ? 'on' : ''}">⭐</i>`).join('');
  gameEl.append(badge);
  cleanup = GAMES[current.game](root, ctx) || null;
}
function stopGame() {
  clearTimeout(exitTimer);
  if (typeof cleanup === 'function') cleanup();
  cleanup = null;
}
function leaveGame(celebrate) {
  stopGame();
  gameEl.innerHTML = '';
  setState('room');
  if (celebrate) {
    roomEl.querySelectorAll('.fig').forEach((f, i) => setTimeout(() => { f.classList.add('jump'); sfx.boing(i * 2); }, i * 150));
  }
}

back.addEventListener('tap', () => {
  if (busy) return;
  const r = back.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  if (state === 'game') { leaveGame(false); return; }
  if (state === 'room') {
    busy = true;
    iris(x, y, () => {
      setState('world');
      roomEl.innerHTML = '';
    }).then(() => { busy = false; });
  }
});

// Starta om pågående spel om skärmen vrids
let rt;
addEventListener('resize', () => {
  clearTimeout(rt);
  rt = setTimeout(() => { sizeLayers(); if (state === 'game') startGame(curLevel); }, 250);
});

buildWorld();
buildBackdrop();
requestAnimationFrame(sizeLayers);
addEventListener('load', sizeLayers);

// ---------- Uppstart & automatisk uppdatering ----------
const splash = $('#splash');
const hideSplash = () => { if (!splash.isConnected) return; splash.classList.add('out'); setTimeout(() => splash.remove(), 450); };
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
  navigator.serviceWorker.register('sw.js').then(reg => {
    if (!had) return done();
    const failsafe = setTimeout(done, 8000);
    return reg.update().then(() => {
      if (reg.installing || reg.waiting) { $('.sp-txt').textContent = 'Uppdaterar…'; } // sidan laddas om när nya versionen tagit över
      else { clearTimeout(failsafe); done(); }
    });
  }).catch(done);
} else setTimeout(hideSplash, 600);

