// Extra liv i byn: dag och natt, regn med pölar, åska och regnbåge, djur som vandrar förbi,
// en röst som säger namnen och tomtens paket.
import { sfx } from './audio.js';
import { play, hush, recorded } from './voice.js';
import { burst, confetti, hearts } from './fx.js';
import { pic } from './pics.js';
import { SEA_EDGE, SHORE_LAND, WOODS_VH, WOODS_ROAD } from './edges.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const vhPx = n => innerHeight * n / 100;
const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
const $ = s => document.querySelector(s);
let C; // { state(), world, street, scroller, floatUp }

export function initExtras(ctx) {
  C = ctx;
  buildSky();
  voice();
  setTimeout(scheduleNight, rnd(120000, 200000));
  setTimeout(() => { rain(); scheduleRain(); }, rnd(90000, 130000));
  setTimeout(() => { walkBy(); scheduleWalk(); }, rnd(12000, 20000));
  setTimeout(() => { balloon(); scheduleBalloon(); }, rnd(15000, 25000));
}
const outside = () => C.state() === 'world' && !document.hidden;

// ---------- Himlen: natt, stjärnor, regnmoln, regnbåge ----------
let veil, lit, skyBtn;
function buildSky() {
  const sky = $('#sky');
  const stars = Array.from({ length: 46 }, (_, i) => {
    const s = rnd(.25, .6).toFixed(2);
    return `<i style="left:${rnd(1, 99).toFixed(1)}%;top:${rnd(1, 48).toFixed(1)}%;width:${s}vh;height:${s}vh;animation-delay:-${rnd(0, 3).toFixed(1)}s"></i>`;
  }).join('');
  sky.insertAdjacentHTML('beforeend', `<div class="sk-night"></div><div class="sk-stars">${stars}</div><div class="sk-rain"></div>`);
  $('#sun').insertAdjacentHTML('afterend', `<div id="rainbow" aria-hidden="true"><svg viewBox="0 0 200 220">${
    // bågen går ända ner bakom kullarna, så den inte hänger i luften
    ['#ff5a5a', '#ff9f3f', '#ffe14d', '#6fd36f', '#4fb3ff', '#8a6bff'].map((c, i) => `<path d="M${8 + i * 7} 220 V100 A${92 - i * 7} ${92 - i * 7} 0 0 1 ${192 - i * 7} 100 V220" stroke="${c}" stroke-width="7.4" fill="none"/>`).join('')}</svg></div>`);
  veil = document.createElement('div'); veil.id = 'nightveil'; C.world.append(veil);
  lit = document.createElement('div'); lit.id = 'litlayer'; C.scroller.append(lit);
  // Solen/månen ligger bakom gatan – en osynlig knapp ovanpå gör att man kan trycka på den
  skyBtn = document.createElement('button'); skyBtn.id = 'skybtn'; skyBtn.setAttribute('aria-label', 'Sol och måne');
  C.world.append(skyBtn);
  skyBtn.addEventListener('tap', () => { toggleNight(!night); clearTimeout(nightTimer); nightTimer = setTimeout(scheduleNight, rnd(150000, 240000)); });
  const place = () => {
    const r = $('#sun').getBoundingClientRect();
    if (!r.width) return;
    const pad = r.width * .25;
    Object.assign(skyBtn.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + 2 * pad + 'px', height: r.height + 2 * pad + 'px' });
    if (night) buildLit();
  };
  addEventListener('resize', () => setTimeout(place, 300));
  setTimeout(place, 600);
}

// ---------- Dag och natt ----------
let night = false, nightTimer = 0, yawnTimer = 0;
function scheduleNight() {
  clearTimeout(nightTimer);
  if (!night && outside()) { toggleNight(true); nightTimer = setTimeout(() => { toggleNight(false); nightTimer = setTimeout(scheduleNight, rnd(150000, 260000)); }, rnd(50000, 80000)); }
  else nightTimer = setTimeout(scheduleNight, 20000);
}
function toggleNight(on) {
  if (on === night) return;
  night = on;
  const sun = $('#sun');
  on ? sfx.snore() : sfx.tweet();
  sun.getAnimations().filter(a => a.id === 'set').forEach(a => a.cancel());
  const down = sun.animate([{ translate: '0 0' }, { translate: '0 45vh' }], { duration: 650, easing: 'ease-in', fill: 'forwards' });
  down.id = 'set';
  down.onfinish = () => {
    document.body.classList.toggle('night', on);
    if (on) buildLit(); else lit.innerHTML = '';
    const up = sun.animate([{ translate: '0 45vh' }, { translate: '0 0' }], { duration: 900, easing: 'cubic-bezier(.2,1.3,.5,1)', fill: 'forwards' });
    up.id = 'set';
  };
  clearInterval(yawnTimer);
  if (on) { setTimeout(yawn, 1800); yawnTimer = setInterval(yawn, 7000); }
}
// Tända fönster: en kopia av husbilden där bara rutorna syns och lyser, ovanpå nattslöjan
function buildLit() {
  lit.innerHTML = '';
  lit.style.width = C.street.scrollWidth + 'px';
  const lr = lit.getBoundingClientRect();
  C.street.querySelectorAll('.lot .house > svg').forEach(svg => {
    const r = svg.getBoundingClientRect();
    if (!r.width) return;
    const d = document.createElement('div');
    d.className = 'lit';
    d.style.cssText = `left:${r.left - lr.left}px;top:${r.top - lr.top}px;width:${r.width}px;height:${r.height}px`;
    d.innerHTML = svg.outerHTML.replace(/ id="[^"]*"/g, '');
    d._of = svg;
    lit.append(d);
  });
}
// samma plats i den lysande kopian (finns bara på natten)
export function litTwin(svg, el) {
  const d = [...lit.children].find(x => x._of === svg);
  return d ? d.querySelectorAll('.hw')[[...svg.querySelectorAll('.hw')].indexOf(el)] : null;
}
function visible(sel) {
  return [...C.street.querySelectorAll(sel)].filter(el => { const r = el.getBoundingClientRect(); return r.width && r.right > 0 && r.left < innerWidth; });
}
function yawn() {
  if (!night || !outside()) return;
  const who = visible('.critter, .cow, .horse, .pet');
  if (!who.length) return;
  const f = pick(who), r = f.getBoundingClientRect();
  C.floatUp(pick(['🥱', '😴', '💤']), r.left + r.width / 2, r.top, 5, 2000);
  restart(f, 'yawn');
}

// ---------- Regn, pölar, åska och regnbåge ----------
let raining = false, rainTimer = 0;
export const isRaining = () => raining;
function scheduleRain() { clearTimeout(rainTimer); rainTimer = setTimeout(() => { rain(); scheduleRain(); }, rnd(150000, 260000)); }
function rain() {
  if (raining || !outside() || document.querySelector('.snow')) return;
  raining = true;
  document.body.classList.remove('rainbow');
  document.body.classList.add('rainy');
  const rn = document.createElement('div');
  rn.className = 'rain';
  rn.innerHTML = Array.from({ length: 90 }, () => `<i style="left:${rnd(-5, 105).toFixed(1)}%;height:${rnd(2.5, 4.5).toFixed(1)}vh;animation-duration:${rnd(.55, .85).toFixed(2)}s;animation-delay:-${rnd(0, 1).toFixed(2)}s;opacity:${rnd(.45, .85).toFixed(2)}"></i>`).join('');
  C.world.append(rn);
  requestAnimationFrame(() => rn.classList.add('on'));
  const puddles = [];
  setTimeout(() => { if (raining) puddles.push(...makePuddles()); }, 4000);
  const dur = rnd(30000, 42000);
  [rnd(6000, 12000), rnd(18000, 26000)].forEach(t => setTimeout(() => raining && thunder(), t));
  setTimeout(() => {
    raining = false;
    rn.classList.remove('on');
    setTimeout(() => rn.remove(), 2500);
    document.body.classList.remove('rainy');
    if (outside()) { document.body.classList.add('rainbow'); sfx.win(); }
    setTimeout(() => document.body.classList.remove('rainbow'), 30000);
    // pölarna torkar upp efter ett tag
    setTimeout(() => puddles.forEach(p => { p.classList.add('dry'); setTimeout(() => p.remove(), 3000); }), 45000);
  }, dur);
}
function thunder() {
  if (!outside()) return;
  const f = document.createElement('div');
  f.className = 'flash';
  document.body.append(f);
  f.animate([{ opacity: 0 }, { opacity: .7 }, { opacity: .1 }, { opacity: .5 }, { opacity: 0 }], { duration: 700 }).onfinish = () => f.remove();
  setTimeout(() => sfx.thunder(), 350);
}
function makePuddles() {
  // bara på vägen: inte på havet eller inne bland träden
  const end = C.street.scrollWidth - vhPx(WOODS_VH - WOODS_ROAD + 17), out = [];
  for (let x = vhPx(SHORE_LAND) + rnd(0, 300); x < end; x += rnd(innerWidth * .35, innerWidth * .6)) {
    const p = document.createElement('button');
    p.className = 'puddle';
    p.setAttribute('aria-label', 'Vattenpöl');
    p.style.left = x + 'px';
    p.innerHTML = `<svg viewBox="0 0 120 30"><ellipse cx="60" cy="16" rx="58" ry="13" fill="#5aa9e6" opacity=".85"/><ellipse cx="60" cy="14" rx="50" ry="9" fill="#8fd0ff" opacity=".8"/><path d="M30 11 q14 -4 26 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/></svg>`;
    p.addEventListener('tap', e => {
      restart(p, 'plask');
      sfx.splash();
      const r = p.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height * .3, { n: 16, r: r.width * .8, colors: ['#8fd0ff', '#fff', '#5aa9e6'] });
    });
    C.street.append(p);
    out.push(p);
  }
  return out;
}

// ---------- Djur som vandrar förbi ----------
const ANIMALS = {
  igelkott: { h: 6, speed: 7, svg: `<svg viewBox="0 0 120 70"><g class="w-body">
      <path d="M14 52 Q10 20 46 12 Q80 4 96 30 L102 52Z" fill="#7a5a3c"/>
      ${Array.from({ length: 11 }, (_, i) => `<path d="M${22 + i * 7} ${40 - Math.sin(i / 3) * 6} l-6 -18 l10 12z" fill="#5c4128"/>`).join('')}
      <path d="M92 34 Q114 40 118 48 Q108 56 92 54Z" fill="#e8c9a0"/><circle cx="117" cy="47" r="3.4" fill="#2b2020"/><circle cx="102" cy="42" r="2.6" fill="#222"/><circle cx="103" cy="41" r=".9" fill="#fff"/>
      <ellipse cx="96" cy="48" rx="4" ry="2.4" fill="#ff9aa8" opacity=".6"/></g>
      <g class="w-legs"><rect x="30" y="50" width="8" height="12" rx="4" fill="#4a3320"/><rect x="80" y="50" width="8" height="12" rx="4" fill="#4a3320"/></g></svg>` },
  räv: { h: 10, speed: 12, svg: `<svg viewBox="0 0 160 100"><path class="w-tail" d="M30 52 Q-4 40 6 70 Q20 84 40 64Z" fill="#e8742a"/><path d="M6 70 Q10 78 18 76 Q12 70 10 64Z" fill="#fff"/>
      <g class="w-legs"><rect x="44" y="64" width="9" height="30" rx="4" fill="#3b2a22"/><rect x="100" y="64" width="9" height="30" rx="4" fill="#3b2a22"/></g>
      <ellipse cx="76" cy="60" rx="44" ry="18" fill="#f08a3a"/><ellipse cx="80" cy="68" rx="28" ry="9" fill="#fff3e6"/>
      <g class="w-legs2"><rect x="56" y="64" width="9" height="30" rx="4" fill="#2b1e18"/><rect x="112" y="64" width="9" height="30" rx="4" fill="#2b1e18"/></g>
      <path d="M108 52 L126 22 L136 44 L148 26 L152 56 Q156 70 140 74 Q122 76 110 64Z" fill="#f08a3a"/>
      <path d="M126 22 L131 40 L120 40Z M148 26 L146 42 L140 38Z" fill="#3b2a22"/>
      <path d="M134 62 Q150 60 158 66 Q150 76 136 72Z" fill="#fff3e6"/><circle cx="158" cy="66" r="3.6" fill="#222"/><circle cx="138" cy="54" r="3" fill="#222"/><circle cx="139" cy="53" r="1" fill="#fff"/></svg>` },
  hare: { h: 10, speed: 14, svg: `<svg viewBox="0 0 130 110"><g class="w-body">
      <circle cx="22" cy="72" r="9" fill="#fff"/><ellipse cx="56" cy="76" rx="36" ry="22" fill="#b89a7a"/><ellipse cx="44" cy="94" rx="20" ry="7" fill="#9c7f62"/>
      <ellipse cx="94" cy="58" rx="20" ry="17" fill="#b89a7a"/>
      <path d="M86 46 Q78 6 90 4 Q98 8 96 44Z" fill="#b89a7a"/><path d="M89 40 Q84 14 90 10 Q94 14 93 40Z" fill="#f2b8c0"/>
      <path d="M98 46 Q104 8 116 12 Q120 18 106 48Z" fill="#a88a6a"/>
      <circle cx="102" cy="54" r="3" fill="#222"/><circle cx="103" cy="53" r="1" fill="#fff"/><circle cx="113" cy="62" r="2.6" fill="#e88aa0"/>
      <path d="M113 64 l10 -2 M113 64 l10 3" stroke="#7a6550" stroke-width="1.2"/></g>
      <g class="w-legs"><rect x="76" y="84" width="8" height="18" rx="4" fill="#9c7f62"/></g></svg>` },
  anka: { h: 7, speed: 6, svg: `<svg viewBox="0 0 220 80">${[[150, 1], [86, .62], [40, .62]].map(([x, s]) => `<g transform="translate(${x} ${80 - 80 * s}) scale(${s})"><g class="dk"><g class="w-body">
      <ellipse cx="34" cy="50" rx="30" ry="20" fill="${s === 1 ? '#fff' : '#ffe066'}"/><path d="M8 46 Q0 36 10 34 Q14 42 18 44Z" fill="${s === 1 ? '#fff' : '#ffe066'}"/>
      <path d="M22 46 Q36 36 48 50 Q36 58 22 46Z" fill="${s === 1 ? '#eef0f4' : '#ffd23f'}"/>
      <circle cx="56" cy="26" r="15" fill="${s === 1 ? '#fff' : '#ffe066'}"/><path d="M68 24 Q84 26 82 32 Q74 36 66 32Z" fill="#ff9f1c"/><circle cx="60" cy="22" r="2.6" fill="#222"/></g>
      <g class="w-legs"><path d="M28 68 v8 h8 M40 68 v8 h8" stroke="#ff9f1c" stroke-width="4" fill="none" stroke-linecap="round"/></g></g></g>`).join('')}</svg>` }
};
let walkTimer = 0;
function scheduleWalk() { clearTimeout(walkTimer); walkTimer = setTimeout(() => { walkBy(); scheduleWalk(); }, rnd(35000, 70000)); }
function walkBy() {
  if (!outside() || C.street.querySelector('.walker')) return;
  const kind = pick(Object.keys(ANIMALS)), A = ANIMALS[kind];
  const a = document.createElement('button');
  a.className = 'walker w-' + kind;
  a.setAttribute('aria-label', kind[0].toUpperCase() + kind.slice(1));
  a.style.height = A.h + 'vh';
  a.innerHTML = `<div class="w-in">${A.svg}</div>`;
  C.street.append(a);
  // Går från den ena skärmkanten till den andra. Syns havet till vänster kommer djuret från land, vänder vid strandkanten och går tillbaka.
  const w = a.offsetWidth, sl = C.scroller.scrollLeft, L = sl - w - 20, R = sl + innerWidth + 20, sand = vhPx(SEA_EDGE + 14);
  const beach = L < sand;
  if (beach && R - sand < vhPx(50)) { a.remove(); return; } // nästan bara hav på skärmen
  const stops = beach ? [R, sand, R] : Math.random() < .5 ? [L, R] : [R, L];
  let walk;
  const go = k => {
    const from = stops[k], to = stops[k + 1];
    a.classList.toggle('flip', to < from);
    walk = a.animate([{ translate: `${from}px 0` }, { translate: `${to}px 0` }], { duration: Math.abs(to - from) / vhPx(A.speed) * 1000, easing: 'linear', fill: 'forwards' });
    walk.onfinish = () => { if (stops[k + 2] == null) a.remove(); else go(k + 1); };
  };
  go(0);
  a.addEventListener('tap', e => {
    const r = a.getBoundingClientRect();
    hearts(r.left + r.width / 2, r.top);
    if (kind === 'igelkott') {
      if (a.classList.contains('curl')) return;
      sfx.rustle(); walk.pause(); a.classList.add('curl');
      setTimeout(() => { a.classList.remove('curl'); walk.play(); }, 2200);
    } else if (kind === 'räv') { sfx.yip(); restart(a, 'hop'); }
    else if (kind === 'hare') { sfx.boing(4); restart(a, 'hop'); walk.playbackRate = Math.min(4, walk.playbackRate * 2); }
    else { // räkna ankorna: en, två, tre!
      if (a._counting) return;
      a._counting = true;
      const ducks = [...a.querySelectorAll('.dk')];
      if (!a.classList.contains('flip')) ducks.reverse(); // räkna bakifrån och fram
      walk.pause();
      ['En', 'Två', 'Tre'].forEach((w, i) => setTimeout(() => {
        restart(ducks[i], 'dkhop'); sfx.pling(i * 2); say(w, null, true);
        const r = ducks[i].getBoundingClientRect();
        C.floatUp(String(i + 1), r.left + r.width / 2, r.top, 6, 1200);
      }, i * 900));
      setTimeout(() => { say('Tre ankor!', null, true); sfx.quack(); setTimeout(() => sfx.quack(), 220); walk.play(); a._counting = false; }, 2900);
    }
  });
}

// ---------- En röst säger vad man trycker på ----------
// Allt är inspelat (voice.js). Webbläsarens egen röst är bara reserv: innan inspelningarna har laddats, eller om en ny text saknar inspelning.
let svVoice = null, lastSaid = '', lastAt = 0, live = null, unlocked = false;
// Välj den bästa svenska rösten: förbättrade/premium/naturliga röster först, aldrig de små "compact"-rösterna
function voiceScore(v) {
  if (!/^sv/i.test(v.lang)) return -1;
  const n = v.name;
  let s = 1;
  if (/premium/i.test(n)) s += 60;
  if (/enhanced|förbättrad|natural|neural|online/i.test(n)) s += 40;
  if (/alva|klara|sofie|hillevi|google/i.test(n)) s += 15;
  if (/compact|eloquence|grandma|grandpa|rocko|shelley|flo|reed|sandy/i.test(n)) s -= 30;
  if (/sv[-_]SE/i.test(v.lang)) s += 3;
  return s;
}
function findVoice() {
  if (!('speechSynthesis' in window)) return;
  let best = null, bs = -1;
  for (const v of speechSynthesis.getVoices()) { const s = voiceScore(v); if (s > bs) { bs = s; best = v; } }
  svVoice = best;
}
// Städa texten (inga dubbla mellanslag)
const fixText = t => String(t).replace(/\s+/g, ' ').trim();
export function say(text, onend, force, wait) {
  if (!text) { onend && setTimeout(onend, 300); return; }
  const now = Date.now();
  if (!force && text === lastSaid && now - lastAt < 1500) return; // inte samma namn om och om igen
  lastSaid = text; lastAt = now;
  if (!play(text, onend, () => speak(text, onend), wait)) speak(text, onend);
}
// För det som spelet säger av sig självt: vänta tills rösten har talat till punkt, så att inte "Bu! Einar!" klipps av "Du hittade alla spöken!"
export const sayNext = text => say(text, null, true, true);
function speak(text, onend) {
  if (!('speechSynthesis' in window)) { onend && setTimeout(onend, 300); return; }
  hush();
  if (!svVoice) findVoice();
  const u = new SpeechSynthesisUtterance(fixText(text));
  u.lang = svVoice ? svVoice.lang : 'sv-SE'; if (svVoice) u.voice = svVoice;
  // lugnt och tydligt för en liten, med lite glad ton (för hög ton låter robot)
  u.rate = .88; u.pitch = 1.08; u.volume = 1;
  live = u; // Safari tappar annars uttalet (och onend) när det städas bort
  let done = false;
  const fin = () => { if (!done) { done = true; if (live === u) live = null; onend && onend(); } };
  u.onend = fin; u.onerror = fin;
  if (onend) setTimeout(fin, 1200 + text.length * 110);
  // att avbryta och direkt tala igen sväljer ibland nästa ord på iPad – vänta en liten stund
  if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); setTimeout(() => speechSynthesis.speak(u), 60); }
  else speechSynthesis.speak(u);
}
// iPad: webbläsarens röst måste "väckas" av ett första tryck, annars hörs inte första ordet
function unlockVoice() {
  if (unlocked || recorded()) return;
  unlocked = true;
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'sv-SE'; speechSynthesis.speak(u); } catch (e) {}
  findVoice();
}
// Svenskt färgnamn för en färg (hex eller nyans 0–360)
export function colorName(c) {
  let h, sat, l;
  if (typeof c === 'number') { h = c; sat = 1; l = .5; }
  else {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(c).trim());
    if (!m) return '';
    const n = parseInt(m[1], 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    l = (mx + mn) / 2; const d = mx - mn;
    sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    h = d === 0 ? 0 : mx === r ? 60 * (((g - b) / d) % 6) : mx === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  }
  h = (h + 360) % 360;
  if (l > .86 && sat < .5) return 'Vit';
  if (l < .16) return 'Svart';
  if (sat < .14) return 'Grå';
  if (h < 14 || h >= 340) return 'Röd';
  if (h < 40) return l < .4 ? 'Brun' : 'Orange';
  if (h < 68) return 'Gul';
  if (h < 165) return 'Grön';
  if (h < 200) return 'Turkos';
  if (h < 252) return 'Blå';
  if (h < 290) return 'Lila';
  return 'Rosa';
}
function voice() {
  if ('speechSynthesis' in window) {
    findVoice();
    speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', findVoice);
    addEventListener('pointerdown', unlockVoice, { once: true, capture: true });
  }
  document.addEventListener('tap', e => {
    const t = e.target.closest && e.target.closest('.fig, .critter, .wr-person, .cow, .horse, .pet, .walker:not(.w-anka), .xmas, .car, .driveby, .balloon');
    if (!t) return;
    say(t.dataset.say || (t._person && t._person.name) || t.getAttribute('aria-label'));
  });
}

// ---------- Tomtens paket ----------
const TOYS = ['teddy', 'ball', 'car', 'dino', 'balloon', 'boat', 'crown', 'duck', 'elephant', 'turtle'];
export function dropGift(lot, from) {
  if (!lot || lot.querySelector('.gift')) return;
  const door = lot.querySelector('.door-leaf'), lr = lot.getBoundingClientRect();
  const dr = door ? door.getBoundingClientRect() : lr;
  const g = document.createElement('button');
  g.className = 'gift';
  g.setAttribute('aria-label', 'Paket');
  g.innerHTML = `<svg viewBox="0 0 80 84"><g class="g-lid"><rect x="4" y="22" width="72" height="16" rx="3" fill="#e0242d"/><rect x="34" y="22" width="12" height="16" fill="#ffd23f"/>
      <path d="M40 22 Q22 2 16 14 Q14 24 40 22 Q58 24 64 14 Q58 2 40 22Z" fill="#ffd23f" stroke="#e0a800" stroke-width="2"/></g>
    <rect x="8" y="38" width="64" height="44" rx="3" fill="#ff4b55"/><rect x="34" y="38" width="12" height="44" fill="#ffd23f"/>
    <circle cx="20" cy="52" r="3" fill="#fff" opacity=".6"/><circle cx="58" cy="70" r="3" fill="#fff" opacity=".6"/></svg>`;
  lot.append(g);
  const gw = g.offsetWidth, gh = g.offsetHeight;
  const x = dr.left - lr.left - gw - vhPx(.5), y = dr.bottom - lr.top - gh + vhPx(.5); // till vänster om dörren (hunden sitter till höger)
  g.style.left = x + 'px'; g.style.top = y + 'px';
  if (from) {
    const fr = from.getBoundingClientRect();
    g.animate([{ translate: `${fr.left + fr.width * .2 - (lr.left + x)}px ${fr.top - (lr.top + y)}px`, rotate: '-30deg' }, { translate: '0 0', rotate: '0deg' }],
      { duration: 900, easing: 'cubic-bezier(.5,0,.8,1.4)' }).onfinish = () => sfx.bonk();
  }
  g.addEventListener('tap', () => {
    if (g.classList.contains('open')) return;
    g.classList.add('open');
    const r = g.getBoundingClientRect();
    sfx.win();
    confetti();
    C.floatUp(pic(pick(TOYS)), r.left + r.width / 2, r.top, 12, 2600);
    setTimeout(() => g.animate([{ opacity: 1 }, { opacity: 0, scale: '.6' }], { duration: 600, fill: 'forwards' }).onfinish = () => g.remove(), 1400);
  });
  void gw;
}


// ---------- Ballonger som stiger – rösten säger färgen ----------
const BALLOONS = ['#ff4b55', '#4d96ff', '#ffd23f', '#5cc96b', '#b07cff', '#ff8fc8', '#ff9f1c'];
let balloonTimer = 0;
function scheduleBalloon() { clearTimeout(balloonTimer); balloonTimer = setTimeout(() => { balloon(); scheduleBalloon(); }, rnd(25000, 50000)); }
export function balloon(color) {
  if (!outside()) return;
  const c = color || pick(BALLOONS), name = colorName(c);
  const b = document.createElement('button');
  b.className = 'balloon';
  b.dataset.say = name + ' ballong';
  b.setAttribute('aria-label', name + ' ballong');
  b.style.left = rnd(15, 80) + 'vw';
  b.innerHTML = `<svg viewBox="0 0 60 110"><path d="M30 74 q-6 10 2 18 q-8 8 0 18" stroke="#8a8aa0" stroke-width="1.6" fill="none"/>
    <ellipse cx="30" cy="34" rx="25" ry="31" fill="${c}"/><path d="M26 64 h8 l-4 6z" fill="${c}"/>
    <ellipse cx="30" cy="34" rx="25" ry="31" fill="url(#bl-shade)"/><ellipse cx="21" cy="20" rx="6" ry="10" fill="#fff" opacity=".5" transform="rotate(-20 21 20)"/>
    <defs><radialGradient id="bl-shade" cx=".35" cy=".3" r=".8"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient></defs></svg>`;
  C.world.append(b);
  const up = b.animate([{ translate: `0 ${innerHeight + vhPx(5)}px` }, { translate: `${vhPx(6)}px ${innerHeight * .5}px`, offset: .5 }, { translate: `${-vhPx(4)}px ${-vhPx(30)}px` }],
    { duration: rnd(14000, 19000), easing: 'linear', fill: 'forwards' });
  up.onfinish = () => b.remove();
  b.addEventListener('tap', () => {
    if (b._pop) return;
    b._pop = true;
    const r = b.getBoundingClientRect();
    setTimeout(() => {
      up.cancel(); b.remove();
      sfx.pop(); burst(r.left + r.width / 2, r.top + r.height * .3, { n: 16, r: 80, colors: [c, '#fff', c] });
    }, 450);
  });
}

// Bara för test lokalt
if (location.hostname === 'localhost') window.__extras = { rain, walkBy, toggleNight, thunder, balloon, say, colorName };
