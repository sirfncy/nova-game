import { makeDrag } from '../drag.js';
import { pictureURI } from '../art.js';
import { sfx } from '../audio.js';
import { say } from '../extras.js';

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
    // stort pussel: brädet till vänster (bitarna till höger), i stående läge brädet överst
    let bw = land ? Math.min(vw * 0.53, vh * 0.8 * ratio) : Math.min(vw * 0.94, vh * 0.5 * ratio);
    const bh = bw / ratio;
    const bx = land ? Math.max(vw * 0.03, (vw * 0.55 - bw) / 2) : (vw - bw) / 2, by = land ? Math.max(vh * 0.12, (vh - bh) / 2 + vh * 0.03) : vh * 0.12;
    const pw = bw / cols, ph = bh / rows;

    const board = div('pboard', bx, by, bw, bh);
    root.append(board);
    const pad = Math.max(pw, ph) * 0.27, W = pw + 2 * pad, H = ph + 2 * pad;
    // Jämna kanter: tabbar (+1) och hål (-1) slumpas mellan grannar
    const hs = Array.from({ length: rows }, () => Array.from({ length: cols }, () => (Math.random() < 0.5 ? 1 : -1)));
    const vs = Array.from({ length: rows }, () => Array.from({ length: cols }, () => (Math.random() < 0.5 ? 1 : -1)));
    const top = (c, r) => (r === 0 ? 0 : -hs[r - 1][c]), bottom = (c, r) => (r === rows - 1 ? 0 : hs[r][c]);
    const left = (c, r) => (c === 0 ? 0 : -vs[r][c - 1]), right = (c, r) => (c === cols - 1 ? 0 : vs[r][c]);
    const edge = (x0, y0, dx, dy, L, sgn) => {
      if (!sgn) return `L${x0 + dx * L} ${y0 + dy * L}`;
      const nx = dy, ny = -dx; // utåt (medurs)
      const P = (u, v) => `${(x0 + dx * L * u + nx * L * v * sgn * 0.8).toFixed(1)} ${(y0 + dy * L * u + ny * L * v * sgn * 0.8).toFixed(1)}`;
      return `L${P(0.37, 0)} C${P(0.37, 0.07)} ${P(0.30, 0.10)} ${P(0.31, 0.19)} C${P(0.32, 0.30)} ${P(0.43, 0.32)} ${P(0.50, 0.32)} C${P(0.57, 0.32)} ${P(0.68, 0.30)} ${P(0.69, 0.19)} C${P(0.70, 0.10)} ${P(0.63, 0.07)} ${P(0.63, 0)} L${x0 + dx * L} ${y0 + dy * L}`;
    };
    const shape = (c, r) => {
      const x0 = pad, y0 = pad, x1 = pad + pw, y1 = pad + ph;
      return `M${x0} ${y0} ${edge(x0, y0, 1, 0, pw, top(c, r))} ${edge(x1, y0, 0, 1, ph, right(c, r))} ${edge(x1, y1, -1, 0, pw, bottom(c, r))} ${edge(x0, y1, 0, -1, ph, left(c, r))}Z`;
    };
    const bgOf = (c, r) => `background-image:url("${src}");background-size:${bw}px ${bh}px;background-position:${pad - c * pw}px ${pad - r * ph}px;`;
    const slots = [], pieces = [];
    let placed = 0;

    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const d = shape(c, r);
      const sl = div('js', bx + c * pw - pad, by + r * ph - pad, W, H);
      sl.innerHTML = `<div class="pimg"></div><svg viewBox="0 0 ${W} ${H}"><path d="${d}" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="2.5" stroke-dasharray="7 6"/></svg>`;
      sl.firstChild.style.cssText = bgOf(c, r) + `clip-path:path("${d}")`;
      root.append(sl);
      slots.push({ el: sl, x: bx + c * pw - pad, y: by + r * ph - pad });
    }
    // bitarna läggs i ett glest rutnät bredvid brädet (höger) eller under det (stående), i blandad ordning
    const n = rows * cols;
    const ax0 = land ? bx + bw + vw * 0.02 : vw * 0.02, ax1 = vw * 0.98;
    const ay0 = land ? vh * 0.1 : by + bh + vh * 0.02, ay1 = vh * 0.98;
    let gc = 1;
    while (gc < n && (ax1 - ax0) / (gc + 1) >= pw * 0.6) gc++;
    const gr = Math.ceil(n / gc), cw = (ax1 - ax0) / gc, ch = (ay1 - ay0) / gr;
    const cells = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5);
    const spots = cells.map(k => {
      const cx = ax0 + (k % gc + 0.5) * cw + (Math.random() - 0.5) * Math.max(0, cw - pw) * 0.6;
      const cy = ay0 + (Math.floor(k / gc) + 0.5) * ch + (Math.random() - 0.5) * Math.max(0, ch - ph) * 0.6;
      return { x: Math.max(-pad, Math.min(vw - W + pad, cx - W / 2)), y: Math.max(vh * 0.08 - pad, Math.min(vh - H + pad, cy - H / 2)) };
    });
    let idx = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const sp = spots[idx++];
      const d = shape(c, r);
      const p = div('jp', sp.x, sp.y, W, H);
      p.innerHTML = `<div class="pimg"></div><svg viewBox="0 0 ${W} ${H}"><path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`;
      p.firstChild.style.cssText = bgOf(c, r) + `clip-path:path("${d}")`;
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
            if (placed === rows * cols) { say('Pusslet är klart!', null, true); setTimeout(() => ctx.win({ exit: true }), 350); }
            else say(pick(['Bra!', 'Där ja!', 'Rätt!']), null, true);
          } else {
            // Fel plats: tillbaka till startplatsen
            sfx.bonk();
            el.classList.add('snap');
            el.style.left = sp.x + 'px'; el.style.top = sp.y + 'px';
          }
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
