// Enkel drag med pekare (stöder flera fingrar). Elementen är position:absolute i en fullskärms-container.
let z = 10;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function makeDrag(el, { start, move, end } = {}) {
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', e => {
    if (el.dataset.locked) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    const r = el.getBoundingClientRect();
    const ox = e.clientX - r.left, oy = e.clientY - r.top, pid = e.pointerId;
    el.classList.add('drag');
    el.classList.remove('snap');
    el.style.zIndex = ++z;
    start && start(el);
    const mv = ev => {
      if (ev.pointerId !== pid) return;
      const x = clamp(ev.clientX - ox, 0, innerWidth - r.width);
      const y = clamp(ev.clientY - oy, 0, innerHeight - r.height);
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
