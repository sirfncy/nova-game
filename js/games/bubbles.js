import { sfx } from '../audio.js';
import { burst } from '../fx.js';
import { say, colorName } from '../extras.js';

export default function start(root, ctx) {
  root.style.setProperty('--bg', 'linear-gradient(#d9f0ff, #fff0f8)');
  root.style.background = 'linear-gradient(#d9f0ff, #fff0f8)';
  let pops = 0;
  const lv = ctx.level || 0, goal = [8, 12, 16, 20, 25, 30][lv];
  const sizeK = [1, 0.85, 0.75, 0.66, 0.58, 0.5][lv], speed = [1, 0.85, 0.72, 0.62, 0.55, 0.48][lv];
  const count = document.createElement('div');
  count.className = 'count';
  count.textContent = `0/${goal}`;
  root.append(count);
  const spawn = () => {
    if (root.querySelectorAll('.bubble:not([data-popped])').length >= 9) return;
    const b = document.createElement('div');
    b.className = 'bubble';
    const size = Math.max(70, Math.min(innerWidth, innerHeight) * (0.14 + Math.random() * 0.1) * sizeK);
    const hue = Math.random() * 360;
    b.style.cssText = `width:${size}px;height:${size}px;left:${Math.random() * (innerWidth - size)}px;--t:${(8 + Math.random() * 5) * speed}s;background:radial-gradient(circle at 35% 30%, hsla(${hue},90%,92%,.9), hsla(${hue},85%,72%,.75));`;
    b.dataset.hue = hue;
    b.addEventListener('animationend', () => b.remove());
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (b.dataset.popped || pops >= goal) return;
      b.dataset.popped = 1;
      const r = b.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      burst(cx, cy, { n: 12, r: r.width * 0.7, colors: [`hsl(${hue},90%,70%)`, '#fff', `hsl(${hue + 40},90%,75%)`] });
      sfx.pop();
      say(colorName(hue), null, true); // rösten säger färgen
      b.animate([{ transform: getComputedStyle(b).transform + ' scale(1)', opacity: 1 }, { transform: getComputedStyle(b).transform + ' scale(1.5)', opacity: 0 }], { duration: 160, fill: 'forwards' });
      setTimeout(() => b.remove(), 170);
      pops++;
      count.textContent = `${pops}/${goal}`;
      count.classList.remove('bump'); void count.offsetWidth; count.classList.add('bump');
      if (pops === goal) ctx.win({ exit: true });
    });
    root.append(b);
  };
  spawn(); spawn();
  const t = setInterval(spawn, [750, 630, 530, 450, 390, 330][lv]);
  return () => clearInterval(t);
}
