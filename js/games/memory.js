// Memory på en picknickfilt, tillsammans med Nova, Evelin och Kåda: vänd två kort i taget och hitta paren. Varannan nivå är det familjens ansikten, varannan djur. Rösten säger vem det är.
import { sfx } from '../audio.js';
import { burst, hearts } from '../fx.js';
import { say } from '../extras.js';
import { HOUSES } from '../data.js';
import { personSVG } from '../art.js';
import { scene, box, toned, hill, tree, cloud, sun, meadow } from '../scenes.js';
import { stand, who, cheer } from '../crew.js';
import { face, pic } from '../pics.js';

const THINGS = [['dog', 'Hund'], ['cat', 'Katt'], ['cow', 'Ko'], ['pig', 'Gris'], ['frog', 'Groda'], ['duck', 'Anka'], ['horse', 'Häst'], ['rabbit', 'Kanin'], ['owl', 'Uggla'], ['fish', 'Fisk']];
// alla i husen, en gång var
const PEOPLE = [...new Map(HOUSES.flatMap(h => [...h.family, ...(h.upstairs || []), ...(h.basement || [])]).map(p => [p.name, p])).values()];
// de här liknar varandra: bara en ur varje grupp får vara med samtidigt, annars går paren inte att skilja åt
const ALIKE = [['Mamma', 'Nova'], ['Oscar', 'Max', 'Evelin'], ['Bamse', 'Chiba', 'Wasabi'], ['Elsie', 'Spöket'], ['Morfar', 'Jonatan']];
function faces(n) {
  const out = [], near = PEOPLE.filter(p => ['Mamma', 'Nova', 'Pappa', 'Kåda', 'Echo'].includes(p.name));
  // några av de närmaste är alltid med, resten slumpas
  for (const p of [...shuffle(near).slice(0, 2), ...shuffle(PEOPLE.slice())]) {
    if (out.length === n) break;
    if (out.includes(p) || ALIKE.some(g => g.includes(p.name) && out.some(o => g.includes(o.name)))) continue;
    out.push(p);
  }
  return out.map(p => [personSVG(who(p.name), { head: true }), p.name]);
}
const PHOTO = ['#ffe1ea', '#dff0ff', '#fff1c9', '#e2f6df', '#ece3ff', '#ffe6d3']; // fotobakgrunder, en per par
const BACKS = ['#ff8fab', '#6fb8ff', '#ffd23f', '#6bcb77'];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Ängen med den rutiga filten. b = filtens ruta, hz = där gräset börjar
const picnic = (b, hz) => (W, H) => {
  const u = H / 100, land = W > H, far = hill(W, H, hz - 5 * u, 2.6 * u, 1.2, .4, ['#c3e8c2', '#a3d7a5']), near = hill(W, H, hz, 1.2 * u, 1.6, 2, ['#9bd98f', '#7ac574']), t = 8 * u;
  let plaid = '';
  for (let x = b.x + t * .6; x < b.x + b.w - t * .3; x += t * 2) plaid += box(x, b.y, Math.min(t, b.x + b.w - x), b.h, '#ff7d92', 0, 'opacity=".34"');
  for (let y = b.y + t * .6; y < b.y + b.h - t * .3; y += t * 2) plaid += box(b.x, y, b.w, Math.min(t, b.y + b.h - y), '#ff7d92', 0, 'opacity=".34"');
  const fringe = Array.from({ length: Math.floor(b.h / (2.2 * u)) }, (_, i) => { const y = b.y + 1.6 * u + i * 2.2 * u; return `M${b.x} ${y} h${-1.6 * u} M${b.x + b.w} ${y} h${1.6 * u}`; }).join(' ');
  const T = land ? [[.03, 26, 0], [.13, 20, 1], [.9, 22, 0], [.985, 27, 2]] : [[.03, 20, 0], [.2, 15, 1], [.82, 16, 2], [.97, 21, 0]];
  return toned(0, 0, W, hz + 4 * u, ['#a4daff', '#eef9f0']) + sun(W * (land ? .2 : .26), H * (land ? .1 : .165), 4.6 * u) + cloud(W * .42, H * .09, 18 * u, .9) + cloud(W * .64, H * .14, 14 * u, .8) + far.svg
    + T.map(([x, h, v]) => tree(W * x, near.at(W * x) + 1.5 * u, h * u, v)).join('') + near.svg + toned(0, hz + 3 * u, W, H - hz, ['#90d485', '#62b65e']) + meadow(W * .01, W * .99, hz + 6 * u, H * .99, land ? 44 : 40, u)
    + `<rect x="${b.x - .4 * u}" y="${b.y + 1 * u}" width="${b.w + .8 * u}" height="${b.h}" rx="${1.6 * u}" fill="#1d4a24" opacity=".22"/><path d="${fringe}" stroke="#fff6ea" stroke-width="${.7 * u}" stroke-linecap="round"/>` + toned(b.x, b.y, b.w, b.h, ['#fffaf1', '#ffeedd'], 1.4 * u) + plaid + `<rect x="${b.x + 1.2 * u}" y="${b.y + 1.2 * u}" width="${b.w - 2.4 * u}" height="${b.h - 2.4 * u}" rx="${1 * u}" fill="none" stroke="#fff" stroke-width="${.5 * u}" stroke-dasharray="${1.6 * u} ${1.2 * u}"/>`;
};

export default function start(root, ctx) {
  const lv = Math.max(0, Math.min(5, ctx.level || 0));
  const pairs = [2, 3, 3, 4, 5, 6][lv];
  const vw = innerWidth, vh = innerHeight, land = vw > vh;
  root.classList.add('memory-game');
  const family = lv % 2 === 0, things = family ? faces(pairs) : shuffle(THINGS.slice()).slice(0, pairs).map(([k, name]) => [k === 'fish' ? pic(k) : face(k), name]);
  const cards = shuffle(things.flatMap((t, i) => [{ t, i }, { t, i }]));
  const n = cards.length;
  // rutnät som fyller filten; barnen står bredvid (liggande skärm) eller bakom filten (stående)
  const area = land ? { w: vw * .77, h: vh * .8, y: vh * .125 } : { w: vw * .93, h: vh * .63, y: vh * .335 };
  let best = null;
  for (let cols = 2; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    const size = Math.min(area.w / (cols * 1.12), area.h / (rows * 1.12));
    if (!best || size > best.size) best = { cols, rows, size };
  }
  const { cols, rows, size } = best;
  const y0 = area.y + (area.h - rows * size * 1.12) / 2, m = vh * .022, b = { x: (vw - cols * size * 1.12) / 2 - m, w: cols * size * 1.12 + m * 2, y: y0 - m, h: rows * size * 1.12 + m * 2 };
  scene(root, picnic(b, vh * (land ? .24 : .245)));
  if (land) {
    const H = Math.min(vh * .5, b.x * 1.9), x = Math.max(H * .3, b.x * .47), kid = name => H / (who(name).size || 1);
    stand(root, 'Nova', { x, foot: vh * .93, h: kid('Nova'), z: 0 });
    stand(root, 'Evelin', { x: vw - x, foot: vh * .93, h: kid('Evelin'), z: 0 });
  } else [['Nova', .3, .185], ['Kåda', .52, .15], ['Evelin', .74, .185]].forEach(([name, x, H]) => stand(root, name, { x: vw * x, foot: b.y + vh * .004, h: vh * H / (who(name).size || 1), z: 0 }));
  const back = BACKS[lv % BACKS.length];
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  let open = [], found = 0, lock = false;

  cards.forEach((c, k) => {
    const r = Math.floor(k / cols), col = k % cols, inRow = Math.min(cols, n - r * cols);
    const x = vw / 2 + (col - (inRow - 1) / 2) * size * 1.12 - size / 2;
    const y = y0 + (r + .06 / 1.12) * size * 1.12;
    const card = document.createElement('button');
    card.className = 'mm-card' + (family ? ' face' : '');
    card.dataset.k = c.i; // paret (hjälphanden i help.js letar efter samma nummer)
    card.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;--back:${back};--bg:${PHOTO[c.i % PHOTO.length]};animation-delay:${k * 50}ms`;
    card.innerHTML = `<div class="mm-in"><div class="mm-face mm-back"><i style="font-size:${size * .5}px">★</i></div><div class="mm-face mm-front">${c.t[0]}</div></div>`;
    card.setAttribute('aria-label', 'Kort');
    root.append(card);
    c.el = card;
    card.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (lock || card.classList.contains('up') || card.classList.contains('got')) return;
      card.classList.add('up');
      sfx.pop(3);
      say(c.t[1], null, true);
      open.push(c);
      if (open.length < 2) return;
      const [a, d] = open;
      open = [];
      if (a.i === d.i) {
        later(() => {
          a.el.classList.add('got'); d.el.classList.add('got');
          sfx.pling(found + 2);
          const rr = d.el.getBoundingClientRect();
          burst(rr.left + rr.width / 2, rr.top + rr.height / 2, { n: 12, r: size * .7 });
          found++;
          cheer(root, found === pairs);
          if (found === pairs) {
            later(() => { hearts(vw / 2, vh * .4); say('Du hittade alla par!', null, true); }, 700);
            later(() => ctx.win({ exit: true }), 1500);
          }
        }, 350);
      } else {
        lock = true;
        later(() => { a.el.classList.remove('up'); d.el.classList.remove('up'); lock = false; }, 1000);
      }
    });
  });
  later(() => say('Hitta två som är lika!', null, true), 500);
  return () => timers.forEach(clearTimeout);
}
