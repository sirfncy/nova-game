// Rösten: allt som spelet säger är inspelat i förväg (verktyg/rost.py) och ligger i en enda fil, assets/rost.bin:
// [listans längd, 4 byte][listan: {"text": [var klippet börjar, hur långt det är]}][alla ljudklipp efter varandra]
// Klippen spelas genom samma ljudmotor som ljudeffekterna. Då låter det likadant på alla apparater, och det funkar utan nät.
import { audio, duck } from './audio.js';

const key = t => String(t).replace(/\s+/g, ' ').trim().replace(/[.!]+$/, ''); // samma som i rost.py
const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const ready = new Map(); // de senaste klippen, färdiga att spela
let pack = null, list = {}, base = 0, now = null, turn = 0, next = null;
let until = 0; // så länge räknas rösten som upptagen (en tid, så att den aldrig fastnar om iPaden låses mitt i en fras)

fetch('assets/rost.bin').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => {
  const n = new DataView(b).getUint32(0, true);
  list = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
  base = 4 + n;
  pack = b;
}).catch(() => {}); // ingen fil: då pratar webbläsarens egen röst i stället (se say i extras.js)

export const recorded = () => !!pack;

// Spela upp en fras. Svarar false om den inte går att spela; fail anropas om det visar sig först när klippet packas upp.
// En ny fras avbryter den förra, men med wait får den förra tala till punkt.
export function play(text, onend, fail, wait) {
  const ac = audio(), k = key(text), at = list[k];
  if (pack && !at && local) console.warn('Rösten saknar inspelning av:', text);
  if (!ac || !at) return false;
  if (wait && performance.now() < until) { next = () => play(text, onend, fail); return true; }
  next = null;
  until = performance.now() + 3000; // tills klippet är uppackat, sedan gäller dess längd
  const me = ++turn, go = c => { if (me === turn) start(ac, c, onend); }; // har något nytt sagts under tiden är det här för sent
  const c = ready.get(k);
  if (c) { go(c); return true; }
  const bad = () => { if (me === turn) { until = 0; fail && fail(); } };
  try {
    // decodeAudioData tömmer det den får, därför en kopia av just det klippet
    const p = ac.decodeAudioData(pack.slice(base + at[0], base + at[0] + at[1]), buf => {
      const clip = { buf, from: silence(buf) };
      ready.set(k, clip);
      if (ready.size > 24) ready.delete(ready.keys().next().value);
      go(clip);
    }, bad);
    p && p.catch && p.catch(() => {});
  } catch (e) { bad(); }
  return true;
}

// Tysta det som spelas (och det som är på väg). I viloläget utan uttoning, annars hörs slutet av den när ljudmotorn startar igen
export function hush(fade = .04) {
  turn++;
  next = null;
  until = 0;
  stop(fade);
  duck(false);
}

function start(ac, { buf, from }, onend) {
  const cut = !!now;
  stop();
  if ('speechSynthesis' in window && speechSynthesis.speaking) speechSynthesis.cancel();
  const src = ac.createBufferSource(), g = ac.createGain(), me = { src, g, ac };
  src.buffer = buf;
  src.connect(g);
  g.connect(ac.destination);
  src.onended = () => {
    if (now === me) {
      now = null;
      until = 0;
      if (next) next(); else duck(false);
    }
    onend && onend();
  };
  now = me;
  duck(true);
  src.start(ac.currentTime + (cut ? .05 : 0), from);
  until = performance.now() + (buf.duration - from) * 1000 + 500;
}
function stop(fade = .04) {
  if (!now) return;
  const { src, g, ac } = now, t = ac.currentTime;
  now = null;
  g.gain.setValueAtTime(fade ? 1 : 0, t);
  if (fade) g.gain.linearRampToValueAtTime(0, t + fade);
  src.stop(t + .05);
}
// var ljudet börjar: komprimeringen lägger en tiondels tystnad först i klippet
function silence(buf) {
  const d = buf.getChannelData(0);
  let i = 0;
  while (i < d.length && Math.abs(d[i]) < .006) i++;
  return i < d.length ? Math.max(0, i / buf.sampleRate - .015) : 0;
}
