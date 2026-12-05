const layer = () => document.getElementById('fx');
const COLORS = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#c77dff', '#ff9f1c'];

export function burst(x, y, { n = 10, colors = COLORS, r = 70 } = {}) {
  for (let i = 0; i < n; i++) {
    const d = document.createElement('i');
    d.className = 'p';
    const s = 10 + Math.random() * 14;
    Object.assign(d.style, { left: x + 'px', top: y + 'px', width: s + 'px', height: s + 'px', background: colors[i % colors.length], borderRadius: Math.random() < 0.5 ? '50%' : '4px' });
    layer().append(d);
    const a = Math.random() * Math.PI * 2, dist = r * (0.5 + Math.random());
    d.animate([
      { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * dist}px), calc(-50% + ${Math.sin(a) * dist}px)) scale(.2)`, opacity: 0 }
    ], { duration: 600 + Math.random() * 300, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => d.remove();
  }
}

export function confetti() {
  for (let i = 0; i < 70; i++) {
    const d = document.createElement('i');
    d.className = 'p';
    const s = 10 + Math.random() * 12;
    Object.assign(d.style, { left: Math.random() * 100 + 'vw', top: '-5vh', width: s + 'px', height: s * 0.6 + 'px', background: COLORS[i % COLORS.length], borderRadius: '3px' });
    layer().append(d);
    d.animate([
      { transform: 'translateY(0) rotate(0)', opacity: 1 },
      { transform: `translate(${(Math.random() - 0.5) * 200}px, 110vh) rotate(${Math.random() * 900}deg)`, opacity: 1 }
    ], { duration: 1800 + Math.random() * 1600, delay: Math.random() * 500, easing: 'ease-in' }).onfinish = () => d.remove();
  }
  bigStar();
}

export function bigStar() {
  const d = document.createElement('div');
  d.className = 'bigstar';
  d.textContent = '⭐';
  layer().append(d);
  d.animate([
    { transform: 'translate(-50%,-50%) scale(0) rotate(-40deg)', opacity: 0 },
    { transform: 'translate(-50%,-50%) scale(1.25) rotate(8deg)', opacity: 1, offset: 0.4 },
    { transform: 'translate(-50%,-50%) scale(1) rotate(0)', opacity: 1, offset: 0.7 },
    { transform: 'translate(-50%,-50%) scale(1.1)', opacity: 0 }
  ], { duration: 1800, easing: 'ease-out' }).onfinish = () => d.remove();
}

export function hearts(x, y) {
  for (let i = 0; i < 3; i++) {
    const d = document.createElement('div');
    d.className = 'heart';
    d.textContent = ['❤️', '💛', '💖'][i];
    d.style.left = x + (i - 1) * 40 + 'px';
    d.style.top = y + 'px';
    layer().append(d);
    d.animate([
      { transform: 'translate(-50%,0) scale(.4)', opacity: 1 },
      { transform: `translate(-50%,-${120 + i * 30}px) scale(1.2)`, opacity: 0 }
    ], { duration: 1000, delay: i * 90, easing: 'ease-out', fill: 'backwards' }).onfinish = () => d.remove();
  }
}
