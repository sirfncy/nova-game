import { makeDrag, insets, upp } from '../drag.js';
import { pictureURI } from '../art.js';
import { sfx } from '../audio.js';
import { say } from '../extras.js';
import { scene, box, toned, planks, ceiling } from '../scenes.js';
import { peep, cheer } from '../crew.js';

let lastSrc = null;

// Köksbordet: familjen sitter på andra sidan. edge = bordets bortre kant
const FAMILY = ['Mamma', 'Kåda', 'Nova', 'Echo', 'Pappa'];
const tableEdge = () => innerHeight * (innerWidth > innerHeight ? .14 : .17) + upp() * .35;
function kitchen(W, H) {
  const u = H / 100, e = tableEdge(), stripe = Math.max(26, W / 26);
  return toned(0, 0, W, e, ['#ffe9ec', '#ffdbe2']) + Array.from({ length: Math.ceil(W / stripe / 2) }, (_, i) => box(i * stripe * 2, 0, stripe, e, '#fff', 0, 'opacity=".45"')).join('') + ceiling(W, u, '#ffeaee')
    + planks(W, e, H, 6, '#e9bd8c', '#d9a673', u, true) + box(0, e, W, 1.1 * u, '#f6d3a8') + box(0, e + 1.1 * u, W, .5 * u, '#7a4a24', 0, 'opacity=".16"');
}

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
  scene(root, kitchen);
  const img = new Image();
  img.onload = () => { if (!dead) build(img.naturalWidth / img.naturalHeight || 4 / 3); };
  img.src = src;

  function build(ratio) {
    ratio = Math.max(0.5, Math.min(1.8, ratio));
    const vw = innerWidth, vh = innerHeight, land = vw > vh;
    // familjen: på rad mellan hemknappen och stjärnorna (stående: under dem)
    const rim = tableEdge(), px0 = land ? Math.max(vh * .15, 92) : Math.max(vh * .135, 96), px1 = land ? vw - Math.max(vh * .3, 150) : vw * .96;
    const step = Math.min((px1 - px0) / FAMILY.length, vh * .2), ph0 = Math.min(land ? vh * .115 : vh * .08, step * .7, rim - upp());
    FAMILY.forEach((name, i) => peep(root, name, { x: (px0 + px1) / 2 + (i - 2) * step, edge: rim + vh * .006, h: ph0 * (name === 'Nova' ? .9 : name === 'Echo' ? .82 : 1) }));
    // Stort pussel: brädet till vänster och bitarna till höger, i stående läge brädet överst och bitarna under.
    // Allt ligger en bra bit från skärmkanten: där tar surfplattans egna svep över och det är svårt att få tag i bitarna.
    const n = rows * cols, sa = insets(), RAM = 10, rand = Math.max(28, Math.min(vw, vh) * .045), gap = rand * .8, luft = Math.max(8, vh * .012);
    const y0 = rim + Math.max(12, vh * .025), y1 = vh - Math.max(rand * 1.1, sa.b + 16), hem = Math.max(vh * .135, 86);
    const x0 = Math.max(sa.l + rand, land && y0 < hem ? sa.l + hem : 0), x1 = vw - sa.r - rand; // på mobiler når hemknappen ner till bordet
    // Bitarna är lite mindre när de ligger löst och blir stora när man tar upp dem. Då får brädet vara stort
    // utan att bitarna täcker varandra. s = hur stora de är när de ligger, g = hur många i bredd.
    const plan = bw => {
      const bh = bw / ratio, pw = bw / cols, ph = bh / rows, tapp = Math.min(pw, ph) * .256;
      const aw = land ? x1 - x0 - bw - 2 * RAM - gap : x1 - x0, ah = land ? y1 - y0 : y1 - y0 - bh - 2 * RAM - gap;
      const cw = pw + tapp + luft, ch = ph + tapp + luft;
      let s = 0, g = 1;
      for (let i = 1; i <= n; i++) { const k = Math.min(1, aw / i / cw, ah / Math.ceil(n / i) / ch); if (k > s + .001) { s = k; g = i; } }
      const gr = Math.ceil(n / g);
      return { bw, bh, pw, ph, tapp, s, g, gr, left: land ? aw - g * cw * s : ah - gr * ch * s };
    };
    let pl = plan(Math.min((x1 - x0 - 2 * RAM) * (land ? .6 : 1), (y1 - y0 - 2 * RAM) * (land ? 1 : .68) * ratio));
    // så stort bräde som möjligt, men bitarna ska vara lätta att få tag i
    while (pl.s < .72 && (pl.s < .55 || pl.s * Math.min(pl.pw, pl.ph) < 95) && pl.bw > vw * .2) pl = plan(pl.bw * .985);
    const { bw, bh, pw, ph, tapp, s, g, gr } = pl;
    const bx = land ? x0 + RAM + pl.left * .3 : (vw - bw) / 2, by = y0 + RAM + (land ? (y1 - y0 - 2 * RAM - bh) / 2 : pl.left * .25);

    const board = div('pboard', bx, by, bw, bh);
    root.append(board);
    const short = Math.min(pw, ph), pad = short * .27, W = pw + 2 * pad, H = ph + 2 * pad;
    // Jämna kanter: tappar (+1) och hål (-1) slumpas mellan grannar, men aldrig tappar åt båda hållen på samma bit (då tar den för stor plats)
    const row = len => { let v = 1; return Array.from({ length: len }, () => (v = v < 0 || Math.random() < .5 ? -1 : 1)); };
    const vs = Array.from({ length: rows }, () => row(cols - 1)), hsc = Array.from({ length: cols }, () => row(rows - 1));
    const top = (c, r) => (r === 0 ? 0 : -hsc[c][r - 1]), bottom = (c, r) => (r === rows - 1 ? 0 : hsc[c][r]);
    const left = (c, r) => (c === 0 ? 0 : -vs[r][c - 1]), right = (c, r) => (c === cols - 1 ? 0 : vs[r][c]);
    // en kant med lika stor tapp på alla sidor, även om biten är avlång
    const edge = (x0, y0, dx, dy, L, sgn) => {
      if (!sgn) return `L${x0 + dx * L} ${y0 + dy * L}`;
      const nx = dy, ny = -dx; // utåt (medurs)
      const P = (u, v) => { const a = L / 2 + (u - .5) * short, b = v * short * sgn * .8; return `${(x0 + dx * a + nx * b).toFixed(1)} ${(y0 + dy * a + ny * b).toFixed(1)}`; };
      return `L${P(0.37, 0)} C${P(0.37, 0.07)} ${P(0.30, 0.10)} ${P(0.31, 0.19)} C${P(0.32, 0.30)} ${P(0.43, 0.32)} ${P(0.50, 0.32)} C${P(0.57, 0.32)} ${P(0.68, 0.30)} ${P(0.69, 0.19)} C${P(0.70, 0.10)} ${P(0.63, 0.07)} ${P(0.63, 0)} L${x0 + dx * L} ${y0 + dy * L}`;
    };
    const shape = (c, r) => {
      const x0 = pad, y0 = pad, x1 = pad + pw, y1 = pad + ph;
      return `M${x0} ${y0} ${edge(x0, y0, 1, 0, pw, top(c, r))} ${edge(x1, y0, 0, 1, ph, right(c, r))} ${edge(x1, y1, -1, 0, pw, bottom(c, r))} ${edge(x0, y1, 0, -1, ph, left(c, r))}Z`;
    };
    const bgOf = (c, r) => `background-image:url("${src}");background-size:${bw}px ${bh}px;background-position:${pad - c * pw}px ${pad - r * ph}px;`;
    const slots = [];
    let placed = 0;

    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const d = shape(c, r);
      const sl = div('js', bx + c * pw - pad, by + r * ph - pad, W, H);
      sl.innerHTML = `<div class="pimg"></div><svg viewBox="0 0 ${W} ${H}"><path d="${d}" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="2.5" stroke-dasharray="7 6"/></svg>`;
      sl.firstChild.style.cssText = bgOf(c, r) + `clip-path:path("${d}")`;
      root.append(sl);
      slots.push({ el: sl, x: bx + c * pw - pad, y: by + r * ph - pad });
    }
    // De lösa bitarna får var sin ruta bredvid eller under brädet, i blandad ordning och lite huller om buller i rutan
    const ax = land ? bx + bw + RAM + gap : x0, ay = land ? y0 : by + bh + RAM + gap, cw = (x1 - ax) / g, ch = (y1 - ay) / gr;
    const cells = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5);
    const home = (k, c, r) => {
      const inRow = Math.floor(k / g) === gr - 1 ? n - g * (gr - 1) : g; // sista raden kan ha färre bitar: ställ dem i mitten
      const [eL, eR, eT, eB] = [left(c, r), right(c, r), top(c, r), bottom(c, r)].map(v => v > 0 ? tapp : 0);
      const free = [cw - (pw + eL + eR + luft) * s, ch - (ph + eT + eB + luft) * s].map(v => (Math.random() - .5) * Math.max(0, v) * .8);
      return { x: ax + (k % g + .5 + (g - inRow) / 2) * cw + free[0] - (eR - eL) / 2 * s - W / 2, y: ay + (Math.floor(k / g) + .5) * ch + free[1] - (eB - eT) / 2 * s - H / 2 };
    };
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c, sp = home(cells[i], c, r), slot = slots[i], d = shape(c, r);
      const p = div('jp', sp.x, sp.y, W, H);
      p.style.setProperty('--s', s.toFixed(3));
      p.innerHTML = `<i class="hit" style="inset:${Math.max(0, pad - 14)}px"></i><div class="pimg"></div><svg viewBox="0 0 ${W} ${H}"><path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`;
      p.querySelector('.pimg').style.cssText = bgOf(c, r) + `clip-path:path("${d}")`;
      p.dataset.i = i;
      root.append(p);
      const near = (x, y) => Math.hypot((x - slot.x) / pw, (y - slot.y) / ph) < .62;
      makeDrag(p, {
        free: true,
        move(el, x, y) { slot.el.classList.toggle('near', near(x, y)); }, // platsen lyser när biten är rätt
        end(el, x, y) {
          slot.el.classList.remove('near');
          if (near(x, y)) {
            el.classList.add('snap', 'placed');
            el.style.left = slot.x + 'px'; el.style.top = slot.y + 'px';
            el.dataset.locked = '1';
            el.style.zIndex = 1;
            slot.el.style.display = 'none';
            sfx.pling(placed++);
            cheer(root, placed === n);
            if (placed === n) { say('Pusslet är klart!', null, true); setTimeout(() => ctx.win({ exit: true }), 350); }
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
