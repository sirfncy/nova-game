import { makeDrag } from '../drag.js';
import { pictureURI } from '../art.js';
import { sfx } from '../audio.js';

let lastSrc = null;

export default function start(root, ctx) {
  const { house } = ctx;
  const kind = house.pictures ? house.pictures[Math.floor(Math.random() * house.pictures.length)] : house.picture;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const choices = (house.photos && house.photos.length) ? house.photos : [house.photo || pictureURI(kind || 'meadow')];
  const fresh = choices.filter(c => c !== lastSrc);
  const src = pick(fresh.length ? fresh : choices);
  lastSrc = src; // aldrig samma bild två gånger i rad
  const [cols, rows] = [[2, 2], [3, 2], [2, 3], [3, 3]][Math.min(ctx.level || 0, 3)];
  let dead = false;
  const img = new Image();
  img.onload = () => { if (!dead) build(img.naturalWidth / img.naturalHeight || 4 / 3); };
  img.src = src;

  function build(ratio) {
    ratio = Math.max(0.5, Math.min(1.8, ratio));
    const vw = innerWidth, vh = innerHeight, land = vw > vh;
    let bw = land ? Math.min(vw * 0.4, vh * 0.55 * ratio) : Math.min(vw * 0.8, vh * 0.4 * ratio);
    const bh = bw / ratio;
    const bx = (vw - bw) / 2, by = land ? (vh - bh) / 2 + vh * 0.03 : vh * 0.13;
    const pw = bw / cols, ph = bh / rows;

    const board = div('board', bx, by, bw, bh);
    root.append(board);
    const slots = [], pieces = [];
    let placed = 0;
    const bg = (c, r) => `background-image:url("${src}");background-size:${bw}px ${bh}px;background-position:${-c * pw}px ${-r * ph}px;`;

    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const s = div('slot', bx + c * pw, by + r * ph, pw, ph);
      s.style.cssText += bg(c, r);
      root.append(s);
      slots.push({ el: s, x: bx + c * pw, y: by + r * ph });
    }
    const spots = [];
    const guard = 18;
    for (let i = 0; i < rows * cols; i++) {
      let x, y, t = 0;
      do {
        x = Math.random() * (vw - pw);
        y = vh * 0.14 + Math.random() * (vh * 0.86 - ph);
        t++;
      } while (t < 80 && (overlap(x, y, pw, ph, bx - guard, by - guard, bw + guard * 2, bh + guard * 2) || spots.some(s => overlap(x, y, pw, ph, s.x - 10, s.y - 10, pw + 20, ph + 20))));
      if (t >= 80) { x = (i % 3) * pw * 1.1 + 10; y = vh - ph - 10 - Math.floor(i / 3) * ph * 1.1; }
      spots.push({ x, y });
    }
    let idx = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const sp = spots[idx++];
      const p = div('piece', sp.x, sp.y, pw, ph);
      p.style.cssText += bg(c, r);
      p.dataset.i = r * cols + c;
      root.append(p);
      pieces.push(p);
      makeDrag(p, {
        end(el, x, y) {
          const s = slots[+el.dataset.i];
          const d = Math.hypot(x - s.x, y - s.y);
          if (d < Math.max(pw, ph) * 0.5) {
            el.classList.add('snap', 'placed');
            el.style.left = s.x + 'px'; el.style.top = s.y + 'px';
            el.dataset.locked = '1';
            el.style.zIndex = 1;
            s.el.style.display = 'none';
            sfx.pling(placed++);
            if (placed === rows * cols) setTimeout(() => ctx.win({ exit: true }), 350);
          } else sfx.bonk();
        }
      });
    }
  }
  return () => { dead = true; };
}

function div(cls, x, y, w, h) {
  const d = document.createElement('div');
  d.className = cls;
  d.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;`;
  return d;
}
function overlap(x1, y1, w1, h1, x2, y2, w2, h2) { return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2; }
