// Enkel drag med pekare (stöder flera fingrar). Elementen är position:absolute i en fullskärms-container.
let z = 10;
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

// free: följer fingret ända ut till skärmkanten i stället för att stanna vid den. För saker med osynlig marginal
// runt om, som pusselbitarna, och för saker som är ritade mindre när de ligger stilla (platsen räknas utan skalning).
export function makeDrag(el, { start, move, end, free = false } = {}) {
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', e => {
    if (el.dataset.locked) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    const r = el.getBoundingClientRect();
    const ox = e.clientX - (free ? el.offsetLeft : r.left), oy = e.clientY - (free ? el.offsetTop : r.top), pid = e.pointerId;
    const stay = (v, max) => free ? v : clamp(v, 0, max);
    el.classList.add('drag');
    el.classList.remove('snap');
    el.style.zIndex = ++z;
    start && start(el);
    const mv = ev => {
      if (ev.pointerId !== pid) return;
      const x = stay(ev.clientX - ox, innerWidth - r.width);
      const y = stay(ev.clientY - oy, innerHeight - r.height);
      el.style.left = x + 'px';
      el.style.top = y + 'px';
      move && move(el, x, y);
    };
    const up = ev => {
      if (ev.pointerId !== pid) return;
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
