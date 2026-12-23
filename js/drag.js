// Enkel drag med pekare (stöder flera fingrar). Elementen är position:absolute i en fullskärms-container.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Kanter där det är svårt att dra: hacket på mobiler och hemstrecket på surfplattor (px)
export function insets() {
  const p = document.createElement('div');
  p.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
  document.body.append(p);
  const s = getComputedStyle(p), v = k => parseFloat(s['padding' + k]) || 0, r = { t: v('Top'), r: v('Right'), b: v('Bottom'), l: v('Left') };
  p.remove();
  return r;
}
// Så mycket av skärmens överkant som ligger under iPadens statusrad och hinna (js/top.js). 0 på andra skärmar. Samma som --upp i css/style.css.
export const upp = () => { const t = insets().t; return Math.min(t * 1.8, t + 20); };
// Så mycket längre ner som hemknappen, räknaren och stjärnorna sitter där: max(2vh, var(--upp)) i css/style.css
export const sunk = () => Math.max(0, upp() - innerHeight * .02);

// Den man tar tag i läggs överst. Numren packas ihop varje gång: annars växer de för varje lyft, och när man lekt
// en stund hamnar saker ovanpå hemknappen (30) eller under det som redan ligger där.
const lift = el => [...el.parentElement.children].filter(c => c !== el && c._z && +c.style.zIndex === c._z)
  .sort((a, b) => a._z - b._z).concat(el).forEach((c, i) => { c.style.zIndex = c._z = 13 + i; });

// free: följer fingret ända ut till skärmkanten i stället för att stanna vid den. För saker med osynlig marginal
// runt om, som pusselbitarna, och för saker som är ritade mindre när de ligger stilla (platsen räknas utan skalning).
export function makeDrag(el, { start, move, end, free = false } = {}) {
  el.style.touchAction = 'none';
  // Eget lager. Annars målar Safari om bakgrunden under saken hela tiden medan man drar, och det hackar på en surfplatta.
  el.style.willChange = 'transform';
  let pid = null; // fingret som håller i saken
  el.addEventListener('pointerdown', e => {
    if (el.dataset.locked) return;
    e.preventDefault();
    if (pid !== null && el.hasPointerCapture(pid)) return; // ett finger till (eller handflatan) får inte rycka i den samtidigt
    try { el.setPointerCapture(e.pointerId); } catch (err) { return; } // fingret hann släppa
    const id = pid = e.pointerId;
    // Platsen i spelet, inte rutan på skärmen: rutan växer när saken är snedställd eller förstorad, och då hoppade saken till.
    const x0 = el.offsetLeft, y0 = el.offsetTop, ox = e.clientX - x0, oy = e.clientY - y0, w = el.offsetWidth, h = el.offsetHeight;
    const stay = (v, max) => free ? v : clamp(v, 0, max);
    el.classList.add('drag');
    el.classList.remove('snap');
    el.style.left = x0 + 'px'; el.style.top = y0 + 'px'; // var den på väg hem stannar den här, under fingret
    lift(el);
    start && start(el);
    const mv = ev => {
      if (ev.pointerId !== id) return;
      const x = stay(ev.clientX - ox, innerWidth - w);
      const y = stay(ev.clientY - oy, innerHeight - h);
      el.style.left = x + 'px';
      el.style.top = y + 'px';
      move && move(el, x, y);
    };
    const up = ev => {
      if (ev.pointerId !== id) return;
      pid = null;
      el.removeEventListener('pointermove', mv);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.classList.remove('drag');
      end && end(el, parseFloat(el.style.left), parseFloat(el.style.top));
    };
    el.addEventListener('pointermove', mv);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  });
}
