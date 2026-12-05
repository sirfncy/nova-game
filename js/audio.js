// Alla ljud syntas med WebAudio – inga ljudfiler behövs.
let ac;
export function unlock() {
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume();
  } catch (e) {}
}
function tone(freq, { at = 0, dur = 0.25, type = 'sine', vol = 0.22, to = null } = {}) {
  if (!ac) return;
  const t = ac.currentTime + at;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}
const MAJ = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
const PENT = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];

export const sfx = {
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
  win() { [0, 2, 4, 7, 4, 7].forEach((n, i) => tone(MAJ[n], { at: i * 0.13, dur: 0.45, vol: 0.25 })); tone(1318.5, { at: 0.85, dur: 0.8, vol: 0.2 }); }
};
