// The sightings map on an open species card: where people have photographed the species in the park and shared it on
// iNaturalist. Dots are squares of 200 m, or of 1 km for animals that people collect. Species whose places are kept
// private have a note in place of a map, and there is no record of them in the data at all (data/d_inat.json, made by
// scripts/inat/).
import { H, fmt, tip } from '../chart.js';
import { LZ } from '../data.js';
import { env, MONTH } from '../kit.js';

const COLORS = ['#ffb52e', '#5cc8ff', '#ff7eb6', '#c5f277'],
  WIDE = 62, // km, the same corner and size as every map of the park in the handbook
  TALL = 81;
const PLACES = [
  ['Hetch Hetchy', 17, 27.7],
  ['Tuolumne Meadows', 48.4, 36.1],
  ['Yosemite Valley', 28.4, 51.1],
  ['Wawona', 22.8, 73.3],
];
const VALLEY = [
  ['El Capitan', 25.06, 51.42],
  ['Yosemite Falls', 28.73, 49.01],
  ['Half Dome', 34.31, 50.34],
  ['Glacier Point', 30.69, 52.22, 30], // under its place, clear of the many dots on the valley floor
];
const WHY = {
  raptor: 'This handbook gives no locations for owls, hawks, falcons, and eagles. Disturbance at a nest can cost a pair its young.',
  protected: 'This species is protected or at risk, so this handbook does not show where people have seen it.',
  rare: 'This plant is rare, so this handbook does not show where it grows. Collecting and trampling can remove a whole population.',
};
const many = n => `${fmt(n)} ${n === 1 ? 'sighting' : 'sightings'}`;

let view = 'park'; // stays as it is from card to card

// the ground, darkened so that the dots stand out. Drawn once for each view and size, and kept
const grounds = new Map();
async function ground(which, w, h, box) {
  const key = `${which} ${w} ${h}`;
  if (!grounds.has(key)) {
    const { D } = env,
      cv = document.createElement('canvas'),
      x = cv.getContext('2d');
    cv.width = w;
    cv.height = h;
    x.drawImage(D.im[which === 'park' ? 'summer' : 'valley'], 0, 0, w, h);
    x.fillStyle = 'rgba(10,22,26,.42)';
    x.fillRect(0, 0, w, h);
    if (which === 'park') {
      const line = new Path2D(),
        k = w / (box[2] - box[0]);
      D.bnd.forEach(ring => {
        for (let i = 0; i < ring.length; i += 2)
          // the border counts from the south, the map from the north
          line[i ? 'lineTo' : 'moveTo']((ring[i] / 1000 - box[0]) * k, (TALL - ring[i + 1] / 1000 - box[1]) * k);
        line.closePath();
      });
      const out = new Path2D(line);
      out.rect(0, 0, w, h);
      x.fillStyle = 'rgba(10,22,26,.55)';
      x.fill(out, 'evenodd');
      x.strokeStyle = 'rgba(255,255,255,.8)';
      x.lineWidth = w / 300;
      x.stroke(line);
    }
    grounds.set(key, cv);
  }
  return grounds.get(key);
}

// the squares of one kind: [{ x, y in km, n }]
function squares(s, i) {
  const size = s.c ? 1 : 0.2,
    row = WIDE / size,
    out = [];
  let at = 0;
  for (let j = 0; j < s.d[i].length; j += 2) {
    at += s.d[i][j];
    out.push({ i, n: s.d[i][j + 1], x: ((at % row) + 0.5) * size, y: (Math.floor(at / row) + 0.5) * size });
  }
  return out;
}

function months(host, s) {
  const most = Math.max(...s.m);
  if (s.n < 12) return;
  const top = s.m.indexOf(most),
    w = H('div', { class: 'si-months', role: 'img', 'aria-label': `Sightings by month. Most are from ${MONTH[top]}: ${fmt(most)}.` }, host);
  s.m.forEach((n, i) => {
    const c = H('div', { title: `${MONTH[i]}: ${many(n)}` }, w);
    H('i', { style: `height:${n ? Math.max(2, (34 * n) / most) : 0}px` }, H('span', {}, c));
    H('b', {}, c, MONTH[i][0]);
  });
}

// host: where the map goes. key: the address of the card without its page. name: the name on it
export function sightings(host, key, name) {
  const { hidden, sp, until } = LZ('inat');
  if (hidden[key]) {
    const w = H('section', { class: 'si none' }, host);
    H('h4', {}, w, 'No sightings map');
    H('p', {}, w, WHY[hidden[key]]);
    return;
  }
  const s = sp[key];
  if (!s) return;
  const w = H('section', { class: 'si', 'aria-label': `Sightings of ${name}` }, host);
  H('h4', {}, w, 'Where people have seen it');
  if (!s.n) {
    H('p', {}, w, `As of ${until}, iNaturalist has no confirmed, openly licensed sighting in the park with a precise location. For some species, iNaturalist blurs the location on purpose.`);
    return;
  }
  const dots = s.d.flatMap((_, i) => squares(s, i)).sort((a, b) => b.n - a.n), // the small ones on top
    [left, low, right, high] = env.D.V.box.map(v => v / 1000), // its heights are counted from the south
    box = [left, TALL - high, right, TALL - low],
    boxes = { park: [0, 0, WIDE, TALL], valley: box },
    inValley = dots.filter(d => d.x > box[0] && d.x < box[2] && d.y > box[1] && d.y < box[3]),
    some = inValley.reduce((sum, d) => sum + d.n, 0),
    bar = H('div', { class: 'si-views', role: 'group', 'aria-label': 'Part of the park' }, w),
    cv = H('canvas', { role: 'img' }, w),
    buttons = [
      ['park', 'Whole park'],
      ['valley', 'Yosemite Valley'],
    ].map(([v, text]) => {
      const b = H('button', { type: 'button', 'data-v': v }, bar, text);
      b.addEventListener('click', () => {
        view = v;
        draw();
      });
      return b;
    });
  let placed = [];

  async function draw() {
    const now = view,
      b = boxes[now],
      W = cv.clientWidth,
      dpr = Math.min(2, devicePixelRatio || 1);
    if (!W) return;
    buttons.forEach(q => q.setAttribute('aria-pressed', q.dataset.v === now));
    const k = W / (b[2] - b[0]),
      Hh = Math.round(k * (b[3] - b[1]));
    cv.setAttribute(
      'aria-label',
      now === 'park'
        ? `Map of Yosemite National Park with ${many(s.n)} of ${name}, ${fmt(some)} of them in and around Yosemite Valley.`
        : `Map of Yosemite Valley with ${many(some)} of ${name}.`,
    );
    const g = await ground(now, Math.round(W * dpr), Math.round(Hh * dpr), b);
    if (!cv.isConnected || now !== view) return;
    cv.width = g.width;
    cv.height = g.height;
    cv.style.height = Hh + 'px';
    const x = cv.getContext('2d');
    x.drawImage(g, 0, 0);
    x.scale(dpr, dpr);
    const least = now === 'park' ? 2.3 : 3.6,
      big = now === 'park' ? 7 : 11;
    placed = dots
      .filter(d => d.x > b[0] && d.x < b[2] && d.y > b[1] && d.y < b[3])
      .map(d => ({ ...d, px: (d.x - b[0]) * k, py: (d.y - b[1]) * k, r: Math.min(big, least + Math.sqrt(d.n - 1) * 0.55) }));
    x.lineWidth = 0.9;
    x.strokeStyle = 'rgba(0,0,0,.75)';
    placed.forEach(d => {
      x.fillStyle = COLORS[d.i];
      x.globalAlpha = 0.9;
      x.beginPath();
      x.arc(d.px, d.py, d.r, 0, 7);
      x.fill();
      x.stroke();
    });
    x.globalAlpha = 1;
    x.font = "600 15px 'Source Sans 3',sans-serif";
    x.lineJoin = 'round';
    x.lineWidth = 3.5;
    x.strokeStyle = 'rgba(8,18,21,.85)';
    x.fillStyle = '#fff';
    (now === 'park' ? PLACES : VALLEY).forEach(([t, a, c, down = -11]) => {
      const half = x.measureText(t).width / 2 + 5,
        px = Math.max(half, Math.min(W - half, (a - b[0]) * k)) - half + 5,
        py = (c - b[1]) * k + down;
      x.strokeText(t, px, py);
      x.fillText(t, px, py);
    });
  }
  const near = e => {
    const r = cv.getBoundingClientRect(),
      a = e.clientX - r.left,
      c = e.clientY - r.top;
    let best = null,
      least = 14;
    placed.forEach(d => {
      const far = Math.max(0, Math.hypot(d.px - a, d.py - c) - d.r);
      if (far <= least) ((best = d), (least = far));
    });
    return best;
  };
  const say = e => {
    const d = near(e);
    tip(e, d && [s.l[d.i], `${many(d.n)} in this ${s.c ? '1 km' : '200 m'} square`]);
  };
  cv.addEventListener('pointermove', say);
  cv.addEventListener('pointerdown', say);
  cv.addEventListener('pointerleave', () => tip(null));
  const watch = new ResizeObserver(() => (cv.isConnected ? cv.clientWidth !== was && ((was = cv.clientWidth), draw()) : (tip(null), watch.disconnect())));
  let was = 0;
  watch.observe(cv);

  if (s.l.length > 1) {
    const key = H('p', { class: 'si-key' }, w);
    s.l.forEach((l, i) => {
      const q = H('span', {}, key);
      H('i', { style: 'background:' + COLORS[i] }, q);
      q.append(`${l}: ${fmt(s.k[i])}`);
    });
  } else if (s.l[0].toLowerCase() !== name.toLowerCase()) H('p', { class: 'si-key' }, w, s.l[0]);
  months(w, s);
  const years = s.y[0] === s.y[1] ? s.y[0] : `${s.y[0]} to ${s.y[1]}`,
    p = H('p', { class: 'si-says' }, w, `${many(s.n)}, ${years}. Dots show where people looked, not how many live there. Source: `);
  H('a', { href: `https://www.inaturalist.org/taxa/${s.t}`, target: '_blank', rel: 'noopener' }, p, 'iNaturalist');
  p.append('.');
}
