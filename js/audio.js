// Alla ljudeffekter syntas med WebAudio – inga ljudfiler behövs. (Rösten är inspelad, se voice.js, och spelas genom samma ljudmotor.)
let ac, bus;
export function unlock() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      bus = ac.createGain();
      bus.connect(ac.destination);
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  } catch (e) {}
}
export const audio = () => ac;
// ljudmotorn är i gång även när det är tyst, så i viloläget (rest.js) stängs den av. unlock startar den igen
export function halt() { try { ac && ac.suspend().catch(() => {}); } catch (e) {} }
// ljudeffekterna dämpas så länge rösten pratar, så att orden hörs
export function duck(on) { if (bus) bus.gain.setTargetAtTime(on ? .45 : 1, ac.currentTime, on ? .02 : .15); }
export function tone(freq, { at = 0, dur = 0.25, type = 'sine', vol = 0.22, to = null } = {}) {
  if (!ac) return;
  const t = ac.currentTime + at;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(bus);
  o.start(t);
  o.stop(t + dur + 0.05);
}
const MAJ = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
const PENT = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];

export const sfx = {
  // katten skriker (MJAAAOO!) när den hamnar i vattnet
  screech() { tone(900, { dur: 0.32, type: 'sawtooth', vol: 0.07, to: 1900 }); tone(1900, { at: 0.3, dur: 0.45, type: 'sawtooth', vol: 0.06, to: 700 }); tone(1300, { at: 0.02, dur: 0.6, type: 'triangle', vol: 0.12, to: 600 }); },
  // fågelbajs som landar
  splat() { tone(220, { dur: 0.12, type: 'square', vol: 0.12, to: 70 }); tone(500, { at: 0.02, dur: 0.1, type: 'triangle', vol: 0.08, to: 150 }); },
  squawk() { tone(700, { dur: 0.18, type: 'sawtooth', vol: 0.06, to: 1100 }); tone(1000, { at: 0.2, dur: 0.22, type: 'sawtooth', vol: 0.05, to: 600 }); },
  pop(i = (Math.random() * 8) | 0) { tone(PENT[i % 8] * 1.4, { dur: 0.14, vol: 0.25, to: PENT[i % 8] * 0.6 }); },
  note(i) { const f = MAJ[i % 8]; tone(f, { dur: 0.9, vol: 0.28 }); tone(f * 2, { dur: 0.5, type: 'triangle', vol: 0.08 }); },
  boing(i = 0) { tone(300 + i * 40, { dur: 0.35, vol: 0.28, to: 700 + i * 60 }); },
  knock() { tone(150, { dur: 0.1, type: 'square', vol: 0.2, to: 90 }); tone(300, { dur: 0.05, type: 'triangle', vol: 0.1, to: 180 }); },
  open() { [392, 523.25, 659.25].forEach((f, i) => tone(f, { at: i * 0.12, dur: 0.3, vol: 0.2 })); },
  hello() { tone(659.25, { dur: 0.15 }); tone(880, { at: 0.14, dur: 0.3 }); },
  pling(i = 0) { tone(MAJ[i % 8], { dur: 0.4, vol: 0.25 }); tone(MAJ[i % 8] * 2, { at: 0.05, dur: 0.3, vol: 0.1 }); },
  honk() { [0, 0.22].forEach(t => { tone(392, { at: t, dur: 0.18, type: 'square', vol: 0.12 }); tone(494, { at: t, dur: 0.18, type: 'square', vol: 0.1 }); }); },
  bark() { [0, 0.17].forEach(t => { tone(560, { at: t, dur: 0.11, type: 'sawtooth', vol: 0.2, to: 260 }); tone(280, { at: t, dur: 0.11, type: 'square', vol: 0.08, to: 150 }); }); },
  meow() { tone(620, { dur: 0.5, type: 'triangle', vol: 0.18, to: 880 }); tone(880, { at: 0.35, dur: 0.4, type: 'triangle', vol: 0.15, to: 520 }); },
  moo() { tone(150, { dur: 0.9, type: 'sawtooth', vol: 0.1, to: 105 }); tone(300, { dur: 0.9, type: 'triangle', vol: 0.08, to: 210 }); },
  tweet() { [0, 0.16, 0.32].forEach((t, i) => tone(2200 + i * 250, { at: t, dur: 0.1, vol: 0.12, to: 3200 })); },
  rustle() { [0, 0.08, 0.16, 0.24].forEach(t => tone(900 + Math.random() * 600, { at: t, dur: 0.07, type: 'triangle', vol: 0.05, to: 400 })); },
  munch() { [0, 0.14, 0.28].forEach(t => tone(180, { at: t, dur: 0.08, type: 'square', vol: 0.12, to: 90 })); },
  bonk() { tone(220, { dur: 0.18, type: 'triangle', vol: 0.2, to: 160 }); },
  vroom() { tone(70, { dur: 0.9, type: 'sawtooth', vol: 0.09, to: 160 }); tone(140, { dur: 0.9, type: 'square', vol: 0.04, to: 300 }); },
  putt() { [0, 0.16, 0.32, 0.48].forEach(t => tone(90, { at: t, dur: 0.09, type: 'square', vol: 0.08, to: 60 })); },
  splash() { [0, 0.05, 0.1, 0.16].forEach((t, i) => tone(1400 - i * 220 + Math.random() * 200, { at: t, dur: 0.12, type: 'triangle', vol: 0.09, to: 300 })); },
  snore() { tone(110, { dur: 0.8, type: 'sawtooth', vol: 0.05, to: 150 }); tone(220, { at: 0.9, dur: 0.6, type: 'triangle', vol: 0.05, to: 140 }); },
  neigh() { tone(900, { dur: 0.25, type: 'sawtooth', vol: 0.08, to: 1300 }); [0.22, 0.32, 0.42, 0.52].forEach((t, i) => tone(1100 - i * 120, { at: t, dur: 0.1, type: 'sawtooth', vol: 0.07, to: 700 - i * 60 })); },
  giggle() { [0, 0.11, 0.22, 0.33].forEach((t, i) => tone(880 + i * 90, { at: t, dur: 0.09, type: 'triangle', vol: 0.14, to: 1100 + i * 90 })); },
  // spökkatten: ett långt, svajigt mjau som ekar bort
  boomeow() { [[0, 1], [.45, .4], [.9, .16]].forEach(([t, k]) => [0, 7].forEach(d => { tone(430 + d, { at: t, dur: .5, type: 'triangle', vol: .12 * k, to: 700 + d }); tone(700 + d, { at: t + .28, dur: .85, type: 'triangle', vol: .13 * k, to: 290 + d }); })); },
  boo() { tone(330, { dur: 0.55, type: 'triangle', vol: 0.2, to: 200 }); tone(165, { dur: 0.55, vol: 0.14, to: 100 }); tone(900, { at: 0.38, dur: 0.25, type: 'triangle', vol: 0.1, to: 1500 }); },
  click() { tone(1800, { dur: 0.03, type: 'square', vol: 0.08 }); tone(900, { at: 0.04, dur: 0.03, type: 'square', vol: 0.06 }); },
  plane() { tone(220, { dur: 2.2, type: 'sawtooth', vol: 0.025, to: 180 }); tone(330, { dur: 2.2, type: 'triangle', vol: 0.03, to: 270 }); },
  poof() { tone(600, { dur: 0.18, type: 'triangle', vol: 0.15, to: 1500 }); tone(1200, { at: 0.08, dur: 0.2, vol: 0.1, to: 2400 }); },
  yum() { tone(523, { dur: 0.18, vol: 0.18 }); tone(784, { at: 0.16, dur: 0.3, vol: 0.18 }); },
  hammer() { tone(260, { dur: 0.06, type: 'square', vol: 0.18, to: 120 }); tone(1600, { dur: 0.04, type: 'triangle', vol: 0.08, to: 900 }); },
  crash() { tone(160, { dur: 0.6, type: 'sawtooth', vol: 0.25, to: 40 }); tone(90, { dur: 0.7, type: 'square', vol: 0.15, to: 30 }); [0, 0.05, 0.1, 0.18].forEach(t => tone(900 - t * 2000, { at: t, dur: 0.12, type: 'triangle', vol: 0.1, to: 200 })); },
  roar() { tone(130, { dur: 0.8, type: 'sawtooth', vol: 0.16, to: 70 }); tone(190, { at: 0.05, dur: 0.7, type: 'square', vol: 0.06, to: 100 }); tone(520, { at: 0.5, dur: 0.3, type: 'triangle', vol: 0.1, to: 880 }); },
  toot() { tone(196, { dur: 0.55, type: 'sawtooth', vol: 0.09, to: 185 }); tone(247, { dur: 0.55, type: 'triangle', vol: 0.12, to: 233 }); tone(196, { at: 0.65, dur: 0.8, type: 'sawtooth', vol: 0.09, to: 180 }); tone(247, { at: 0.65, dur: 0.8, type: 'triangle', vol: 0.12, to: 228 }); },
  bleat() { tone(700, { dur: 0.16, type: 'triangle', vol: 0.14, to: 980 }); tone(880, { at: 0.18, dur: 0.22, type: 'triangle', vol: 0.12, to: 640 }); },
  jingle() { [0, 0.09, 0.18, 0.27, 0.36, 0.45, 0.6, 0.69, 0.78].forEach((t, i) => { tone(2600 + (i % 3) * 300, { at: t, dur: 0.12, type: 'triangle', vol: 0.07, to: 2300 }); tone(5200, { at: t, dur: 0.05, vol: 0.02 }); }); },
  hoho() { [0, 0.32, 0.64].forEach(t => { tone(150, { at: t, dur: 0.24, type: 'sawtooth', vol: 0.1, to: 115 }); tone(300, { at: t, dur: 0.22, type: 'triangle', vol: 0.12, to: 230 }); }); },
  thunder() { tone(55, { dur: 1.6, type: 'sawtooth', vol: 0.09, to: 35 }); tone(80, { at: 0.1, dur: 1.2, type: 'triangle', vol: 0.12, to: 40 }); tone(110, { at: 0.35, dur: 0.9, type: 'square', vol: 0.03, to: 50 }); },
  yip() { [0, 0.16].forEach(t => tone(1100, { at: t, dur: 0.12, type: 'triangle', vol: 0.16, to: 1600 })); },
  quack() { tone(420, { dur: 0.16, type: 'sawtooth', vol: 0.1, to: 300 }); tone(260, { dur: 0.16, type: 'square', vol: 0.05, to: 200 }); },
  // tåget: tut-tut och sen dunkar hjulen igång
  choo() { [0, 0.3].forEach(t => [587, 740, 880].forEach(f => tone(f, { at: t, dur: 0.22, type: 'triangle', vol: 0.09, to: f * 0.96 }))); [0.62, 0.86, 1.06, 1.22, 1.35, 1.46].forEach(t => tone(130, { at: t, dur: 0.08, type: 'square', vol: 0.07, to: 60 })); },
  // speldosa (vaggvisan)
  lull(i) { const f = MAJ[i % 8]; tone(f, { dur: 1.2, vol: 0.13 }); tone(f * 2, { dur: 0.9, vol: 0.05 }); tone(f / 2, { dur: 1.1, vol: 0.05 }); },
  // klossarna rasar
  crumble() { [0, 0.07, 0.15, 0.24, 0.34, 0.47].forEach((t, i) => tone(430 - i * 40 + Math.random() * 120, { at: t, dur: 0.09, type: 'square', vol: 0.09, to: 140 })); },
  cuckoo() { tone(784, { dur: 0.22, vol: 0.2 }); tone(784, { dur: 0.2, type: 'triangle', vol: 0.06 }); tone(622, { at: 0.26, dur: 0.34, vol: 0.2 }); tone(622, { at: 0.26, dur: 0.3, type: 'triangle', vol: 0.06 }); },
  win() { [0, 2, 4, 7, 4, 7].forEach((n, i) => tone(MAJ[n], { at: i * 0.13, dur: 0.45, vol: 0.25 })); tone(1318.5, { at: 0.85, dur: 0.8, vol: 0.2 }); }
};
// Djurens och spökenas egna läten (människor har inget: då väljer varje ställe själv, t.ex. (call(p) || sfx.giggle)())
export const call = p => p.ghost ? sfx.boomeow : { dog: sfx.bark, cat: sfx.meow, ghost: sfx.boo }[p.kind];
