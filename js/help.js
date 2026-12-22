// Hjälp när man fastnar: rör man inget på en stund kommer en hand och visar nästa steg (tryck, dra eller gnugga).
// Varje spel har en rad i HELP: vad rösten säger och vad handen ska visa, läst direkt ur spelets element.
// Lägger man till ett nytt spel, eller byter klassnamn i ett spel, ska raden här följa med.
import { say } from './extras.js';

const WAIT = 6000, AGAIN = 5000; // ms utan tryck innan handen kommer, och mellan visningarna
const vis = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.right > 40 && r.left < innerWidth - 40 && r.bottom > 40 && r.top < innerHeight - 20; };
const mid = (el, fx = .5, fy = .5) => { const r = el.getBoundingClientRect(); return [r.left + r.width * fx, r.top + r.height * fy]; };
const tap = el => el && { tap: () => el.isConnected ? mid(el) : null };
const drag = (el, to, fx, fy) => el && to && { from: mid(el), to: mid(to, fx, fy) };
const scrub = el => el && { scrub: mid(el) };

// say: säger rösten när handen kommer. intro: rösten säger det också när spelet börjar (spel utan egen instruktion).
const HELP = {
  puzzle: { say: 'Lägg pusslet!', intro: true, show($, $$) { const p = $('.jp:not(.placed)'); return p && drag(p, $$('.js')[+p.dataset.i]); } },
  xylophone: { say: 'Tryck där det lyser!', intro: true, show: $ => tap($('.bar.target')) },
  digger: { say: 'Gräv i jorden!', intro: true, show: $ => scrub($('.dig-treasure:not(.dig-loaded)')) },
  feed: { say: 'Djuren är hungriga! Ge dem mat!', intro: true, show($) { const f = $('.feed-food:not([data-locked])'); return f && drag(f, $(`.feed-animal[data-k="${f.dataset.k}"]`), .5, .6); } },
  trucks: { say: 'Lasta lastbilen!', intro: true, show($) { const d = $('.trk-dots'); return d && drag($('.shape:not([data-locked])'), d.parentElement, .3, .45); } },
  ghosts: { say: 'Vem gömmer sig under lakanet?', intro: true, show: $ => tap($('.gh-sheet:not([data-up])')) },
  bubbles: { say: 'Tryck på bubblorna!', show: ($, $$) => tap($$('.bubble:not([data-popped])').find(vis)) },
  fish: { say: 'Tryck på fiskarna!', show: ($, $$) => tap($$('.fg-fish').find(vis)) },
  peek: { say: 'Tryck på en buske!', show: $ => tap($('.pk-bush:not(.open)')) },
  shapes: { say: 'Lägg formen på rätt plats!', show($, $$) { const p = $('.shape:not(.placed)'), k = p && p.querySelector('g').innerHTML; return p && drag(p, $$('.slotshape').find(s => s.querySelector('g').innerHTML === k)); } },
  sizes: { say: 'Lägg i rätt låda!', show($) { const i = $('.sz-item:not([data-locked])'); return i && drag(i, $(i.classList.contains('big') ? '.sz-box.big' : '.sz-box.small'), .5, .4); } },
  count: {
    say: null, show($) { // räkna först, välj sedan kort; eller mata monstret
      const st = '.cnt-stage:not(.cnt-out) ';
      if ($(st + '.cnt-right')) return null;
      const m = $(st + '.cnt-monster');
      if (m) return drag($(st + '.cnt-apple:not([data-locked])'), m);
      return tap($(st + '.cnt-thing:not(.cnt-on)') || $(st + '.cnt-card[data-right]'));
    }
  },
  apples: { say: 'Dra äpplet till korgen!', show: $ => drag($('.ag-apple:not(.in)'), $('.ag-basket')) },
  wash: { say: 'Gnugga bort leran!', show: $ => scrub($('.wg-spot')) },
  wood: { say: 'Lägg veden i vedboden!', show: $ => drag($('.wd-log:not([data-locked])'), $('.wd-slot.next')) },
  memory: {
    say: 'Hitta två som är lika!', show($, $$) {
      const face = c => c.querySelector('.mm-front').textContent, up = $('.mm-card.up:not(.got)'), left = $$('.mm-card:not(.up):not(.got)');
      return tap(up ? left.find(c => face(c) === face(up)) : left[0]);
    }
  },
  paint: { say: 'Tryck på bilden och måla!', show: $ => tap($('.pt-next') || $('.pt-part[fill="#fff"]')) },
  shadows: { say: 'Dra djuret till sin skugga!', show($, $$) { const a = $('.sh-animal:not([data-locked])'); return a && drag(a, $$('.sh-shadow:not(.full)').find(s => s.textContent === a.textContent)); } }
};

export function startHelp(game, root, level) {
  const h = HELP[game];
  if (!h) return () => {};
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  let next = Date.now() + WAIT, hand = null, raf = 0, end = 0, told = false, intro = 0;
  if (h.intro && !level) intro = setTimeout(() => say(h.say, null, true), 500);

  const hide = () => { cancelAnimationFrame(raf); clearTimeout(end); if (hand) hand.remove(); hand = null; };
  const touched = () => { next = Date.now() + WAIT; hide(); };

  function show() {
    const w = h.show($, $$);
    if (!w) return;
    const dur = w.tap ? 2000 : 2600, t0 = performance.now();
    hand = document.createElement('div');
    hand.className = 'helphand';
    hand.innerHTML = '<i></i><span>👆</span>';
    root.parentElement.append(hand);
    const me = hand;
    const frame = now => {
      if (hand !== me) return;
      const t = Math.min(1, Math.max(0, (now - t0) / dur));
      let p, press;
      if (w.tap) { p = w.tap(); press = (t > .3 && t < .45) || (t > .65 && t < .8); }
      else if (w.to) { // tar tag, drar, släpper
        const k = Math.min(1, Math.max(0, (t - .2) / .55)), e = k * k * (3 - 2 * k);
        p = [w.from[0] + (w.to[0] - w.from[0]) * e, w.from[1] + (w.to[1] - w.from[1]) * e]; press = t > .12 && t < .8;
      } else { p = [w.scrub[0] + Math.sin(t * 18) * innerHeight * .07, w.scrub[1]]; press = true; }
      if (!p) return hide(); // det handen pekade på är borta
      me.style.transform = `translate(${p[0]}px, ${p[1]}px)`;
      me.style.opacity = Math.min(1, t * 8, (1 - t) * 8);
      me.classList.toggle('press', press);
      raf = requestAnimationFrame(frame);
    };
    frame(t0);
    end = setTimeout(() => { hide(); next = Date.now() + AGAIN; }, dur);
    if (!told && h.say) { told = true; say(h.say, null, true); } // bara en gång per nivå, så det inte tjatar
  }

  const tick = setInterval(() => { if (!hand && !document.hidden && Date.now() > next) show(); }, 400);
  const evs = ['pointerdown', 'pointerup', 'pointercancel'];
  evs.forEach(e => addEventListener(e, touched, true));
  return () => { clearInterval(tick); clearTimeout(intro); hide(); evs.forEach(e => removeEventListener(e, touched, true)); };
}
