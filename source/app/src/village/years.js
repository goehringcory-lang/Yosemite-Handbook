// The village year by year: a map from above. Houses appear when they were built and leave an outline when they went.
import { H } from '../chart.js';
import { env, canvas, calm, clamp, words } from '../kit.js';
import { NEW, OLD, MOMENTS, nameOf, stands } from './buildings.js';
import { COLORS, drawGround, ground, project, trace } from './ground.js';

// what each view must show: west, south, east, north in metres
const STREET = [29075, 30205, 29365, 30520],
  BOTH = [28930, 30200, 29960, 31190];
// words on the map of the street: [lines, x, y]
const PLACES = [
  [['Merced River'], 29082, 30452],
  [['Sentinel Bridge'], 29352, 30521],
  [['Main Street', 'now Southside Drive'], 29058, 30268],
];
const ALL = { ...OLD, ...NEW };
const SPAN = b => (b[2] ? `${b[1]} to ${b[2]}` : `since ${b[1]}`);

export async function years() {
  const { A } = env;
  let g,
    land,
    at = 0, // which moment
    chosen = null, // a house somebody has tapped
    free = true, // the map moves by itself until somebody chooses a view
    wide = 0, // 0 the street, 1 both villages
    goal = 0,
    raf = 0,
    last = 0,
    placed = []; // where names stand now: [left, top, right, bottom, key]
  const grown = {}; // how much of each house is there, 0 to 1

  // ---------- the view
  // the part of the picture that the headline leaves free: [left, top, right, bottom]
  function room() {
    const head = document.querySelector('#read'),
      side = g.W > 860;
    return side
      ? [head.offsetLeft + head.offsetWidth + 6, 12, g.W - 12, g.H - 12]
      : [6, head.offsetTop + head.offsetHeight + 8, g.W - 6, g.H - 8];
  }
  function viewOf(box) {
    const [l, t, r, b] = room(),
      k = Math.min((r - l) / (box[2] - box[0]), (b - t) / (box[3] - box[1]));
    return {
      k,
      x: (box[0] + box[2]) / 2 - ((l + r) / 2 - g.W / 2) / k,
      y: (box[1] + box[3]) / 2 + ((t + b) / 2 - g.H / 2) / k,
    };
  }
  function view() {
    const a = viewOf(STREET),
      b = viewOf(BOTH),
      s = wide * wide * (3 - 2 * wide),
      k = a.k * (b.k / a.k) ** s,
      m = a.k === b.k ? s : (1 / k - 1 / a.k) / (1 / b.k - 1 / a.k); // so that the map glides in a straight line
    return { k, x: a.x + (b.x - a.x) * m, y: a.y + (b.y - a.y) * m };
  }

  // ---------- the picture
  const overlaps = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  function label(x, key, box, text, color, strong) {
    const size = strong ? 17 : 15.5;
    x.font = `${strong ? 700 : 600} ${size}px 'Source Sans 3',sans-serif`;
    const w = x.measureText(text).width,
      [l, t, r, b] = box,
      mx = (l + r) / 2,
      my = (t + b) / 2,
      river = key in OLD && ['sentinel', 'ivy', 'cosmo', 'pavilion', 'best', 'office', 'foley', 'boysen', 'store'].includes(key), // prettier-ignore
      right = ['left', r + 7, my + 5],
      left = ['right', l - 7, my + 5],
      above = ['center', mx, t - 6],
      below = ['center', mx, b + 17],
      free = room();
    for (const [a, px, py] of river ? [left, right, above, below] : [right, left, below, above]) {
      const x0 = a === 'left' ? px : a === 'right' ? px - w : px - w / 2,
        q = [x0 - 3, py - size, x0 + w + 3, py + 5];
      if (q[0] < 2 || q[2] > g.W - 2 || q[1] < 2 || q[3] > g.H - 2) continue;
      if (g.W <= 860 ? q[1] < free[1] - 6 : overlaps(q, head())) continue;
      if (placed.some(o => o[4] !== key && overlaps(q, o))) continue;
      words(x, text, px, py, { s: size, w: strong ? 700 : 600, a, c: color, halo: COLORS().halo });
      placed.push([...q, key]);
      return;
    }
  }
  const head = () => {
    const e = document.querySelector('#read');
    return [e.offsetLeft - 4, e.offsetTop - 4, e.offsetLeft + e.offsetWidth + 6, e.offsetTop + e.offsetHeight + 6];
  };

  function draw(x, W, Hh) {
    if (!land || !W) return;
    const v = view(),
      p = project(v, W, Hh),
      c = COLORS(),
      year = MOMENTS[at][0],
      boxOf = key => {
        const s = land.shapes[key];
        let [l, t, r, b] = [1e9, 1e9, -1e9, -1e9];
        for (let i = 0; i < s.length; i += 2) {
          const a = p.X(s[i]),
            q = p.Y(s[i + 1]);
          l = Math.min(l, a);
          r = Math.max(r, a);
          t = Math.min(t, q);
          b = Math.max(b, q);
        }
        return [l, t, r, b];
      };
    drawGround(x, W, Hh, land, v);
    // all the other houses of today
    const others = grown.others || 0;
    if (others > 0) {
      x.globalAlpha = others;
      x.fillStyle = c.house;
      land.houses.forEach(s => {
        trace(x, s, p);
        x.fill();
      });
      x.globalAlpha = 1;
    }
    const boxes = {};
    Object.keys(ALL).forEach(key => {
      const s = land.shapes[key],
        is = grown[key] || 0,
        was = ALL[key][2] !== null && year >= ALL[key][2];
      boxes[key] = boxOf(key);
      if (!is && !was) return;
      const [l, t, r, b] = boxes[key],
        mx = (l + r) / 2,
        my = (t + b) / 2,
        // small houses are drawn a little larger when the whole Valley floor is in the picture
        big = Math.max(1, 11 / Math.max(8, Math.min(r - l, b - t)));
      x.save();
      x.translate(mx, my);
      x.scale(big, big);
      x.translate(-mx, -my);
      if (was) {
        x.strokeStyle = c.gone;
        x.lineWidth = 1.6 / big;
        x.setLineDash([4 / big, 3.5 / big]);
        trace(x, s, p);
        x.stroke();
        x.setLineDash([]);
      }
      if (is) {
        const pop = is < 1 && !was ? 1.35 - 0.35 * is : 1;
        x.globalAlpha = is;
        x.translate(mx, my);
        x.scale(pop, pop);
        x.translate(-mx, -my);
        x.fillStyle = key in OLD ? c.old : c.now;
        x.strokeStyle = c.halo;
        x.lineWidth = 1.6 / big;
        trace(x, s, p);
        x.stroke();
        x.fill();
      }
      x.restore();
      if (key === chosen) {
        x.strokeStyle = c.ink;
        x.lineWidth = 2.5;
        x.beginPath();
        x.arc(mx, my, Math.max(16, Math.hypot(r - l, b - t) / 2 + 6), 0, 7);
        x.stroke();
      }
    });
    // names: first the house that was tapped, then what has just changed, then all others that find room
    placed = Object.entries(boxes)
      .filter(([key]) => grown[key] > 0.5)
      .map(([key, b]) => [...b, key]);
    const near = wide < 0.5,
      since = at ? MOMENTS[at - 1][0] : 0,
      fresh = key => ALL[key][1] > since && ALL[key][1] <= year,
      lost = key => ALL[key][2] !== null && ALL[key][2] > since && ALL[key][2] <= year,
      order = Object.keys(ALL)
        .filter(key => (near ? key in OLD : key in NEW || key === 'chapel') || key === chosen)
        .filter(key => key === chosen || lost(key) || stands(ALL[key], year))
        .map(key => [key === chosen ? 0 : fresh(key) ? 1 : lost(key) ? 2 : 3, key])
        .sort((a, b) => a[0] - b[0]);
    if (near)
      PLACES.forEach(([lines, a, b]) => {
        x.globalAlpha = 1 - wide * 2;
        x.font = "italic 500 15px 'Source Sans 3',sans-serif";
        const w = Math.max(...lines.map(t => x.measureText(t).width)),
          [mx, my] = [p.X(a), p.Y(b)],
          q = [mx - w / 2 - 4, my - 16, mx + w / 2 + 4, my + lines.length * 18 - 10];
        if (q[0] > 2 && q[2] < W - 2 && q[1] > 2 && !overlaps(q, head())) {
          lines.forEach((t, i) => words(x, t, mx, my + i * 18, { s: 15, w: 500, a: 'center', c: c.ink, halo: c.halo }));
          placed.push([...q, '']);
        }
        x.globalAlpha = 1;
      });
    else {
      const n = Object.keys(OLD).filter(key => stands(OLD[key], year)).length,
        lines = W < 560 ? ['Old Village', `${n} of 19 left`] : ['The Old Village', `${n} of 19 buildings left`],
        size = W < 560 ? 19 : 22,
        a = p.X(29085),
        b = p.Y(30392);
      words(x, lines[0], a, b, {
        s: size,
        w: 700,
        a: 'right',
        c: c.ink,
        halo: c.halo,
        f: "'National Park',sans-serif",
      });
      words(x, lines[1], a, b + 20, { s: 15.5, a: 'right', c: c.ink, halo: c.halo });
      placed.push([a - 170, b - 24, a + 4, b + 26, '']);
    }
    order.forEach(([rank, key]) => label(x, key, boxes[key], nameOf(key, year), c.ink, rank < 2));
  }

  // ---------- movement
  function targets() {
    const year = MOMENTS[at][0];
    return {
      ...Object.fromEntries(Object.entries(ALL).map(([key, b]) => [key, +stands(b, year)])),
      others: +(year > 2000),
    };
  }
  function settle() {
    Object.assign(grown, targets());
    wide = goal;
    g && g.redraw();
  }
  function move() {
    cancelAnimationFrame(raf);
    if (calm()) return settle();
    last = performance.now();
    const want = targets(),
      step = now => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        let busy = Math.abs(goal - wide) > 1e-3;
        wide = busy ? wide + clamp(goal - wide, -dt * 0.8, dt * 0.8) : goal;
        Object.entries(want).forEach(([key, to]) => {
          const is = grown[key] || 0;
          grown[key] = is + clamp(to - is, -dt * 1.6, dt * 1.6);
          if (grown[key] !== to) busy = true;
        });
        g.redraw();
        if (busy) raf = requestAnimationFrame(step);
      };
    raf = requestAnimationFrame(step);
  }

  // ---------- words over the map
  function write() {
    if (chosen) {
      const b = ALL[chosen];
      return A.read(`${nameOf(chosen, MOMENTS[at][0])}, ${SPAN(b)}`, [b[3], b[4]].filter(Boolean).join(' '));
    }
    const [year, title, text] = MOMENTS[at];
    A.read(`${year === 2026 ? 'Today' : year}: ${title}`, text);
  }
  function show(n) {
    at = n;
    chosen = null;
    if (free) goal = MOMENTS[at][0] >= 1920 ? 1 : 0;
    if (views) [...views.children].forEach((b, i) => b.setAttribute('aria-pressed', i === goal));
    write();
    if (g) move();
  }

  let views;
  A.pane(host => {
    g = canvas(host, draw, {
      'aria-label': 'A map of the Old Village and the new village. Tap a house to read about it.',
    });
  }, 'game village');
  A.on(() => cancelAnimationFrame(raf));
  land = await ground();
  if (!g.cv.isConnected) return;

  // the house under a finger, or the nearest one that is not far away
  function houseAt([a, b]) {
    const p = project(view(), g.W, g.H),
      year = MOMENTS[at][0];
    let best = null,
      near = 20;
    Object.keys(ALL).forEach(key => {
      if (ALL[key][1] > year) return;
      const s = land.shapes[key];
      let inside = false,
        d = 1e9;
      for (let i = 0, j = s.length - 2; i < s.length; j = i, i += 2) {
        const [x1, y1, x2, y2] = [p.X(s[i]), p.Y(s[i + 1]), p.X(s[j]), p.Y(s[j + 1])];
        if (y1 > b !== y2 > b && a < ((x2 - x1) * (b - y1)) / (y2 - y1) + x1) inside = !inside;
        const t = clamp(((a - x1) * (x2 - x1) + (b - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2 || 1), 0, 1);
        d = Math.min(d, Math.hypot(a - x1 - t * (x2 - x1), b - y1 - t * (y2 - y1)));
      }
      if (inside) d = 0;
      if (d < near) [near, best] = [d, key];
    });
    const name = placed.find(q => q[4] && a > q[0] && a < q[2] && b > q[1] && b < q[3]);
    return near > 0 && name ? name[4] : best;
  }
  g.cv.addEventListener('click', e => {
    const key = houseAt(g.pos(e));
    chosen = key === chosen ? null : key;
    write();
    g.redraw();
  });
  g.cv.addEventListener('pointermove', e => (g.cv.style.cursor = houseAt(g.pos(e)) ? 'pointer' : 'default'));

  const set = A.slider({
    label: 'Year',
    min: 0,
    max: MOMENTS.length - 1,
    v: 0,
    play: 3200,
    ticks: MOMENTS.map(m => (m[0] === 2026 ? 'today' : String(m[0]))),
    on: show,
  });
  A.btn('Next change', () => set((at + 1) % MOMENTS.length), true);
  views = A.seg(
    [
      [0, 'Main Street'],
      [1, 'Both villages'],
    ],
    goal,
    n => {
      free = false;
      goal = n;
      move();
    },
  );
  const c = COLORS();
  A.legend([{ c: c.old, l: 'Old Village' }, { c: c.now, l: 'Today’s village' }, { l: 'Dashed line: gone' }]);
  A.note(
    'Tap a house to read about it. The river, roads, meadows and trees are those of today. The old houses are placed from a sketch map of 1920, good to about 60 feet. Map data © OpenStreetMap contributors, through Overture Maps.',
  );
  A.table(
    ['Building', 'Here from', 'Until', 'What it was', 'What became of it'],
    Object.values(ALL).map(b => [b[0], b[1], b[2] || 'still here', b[3], b[4] || '']),
    'all buildings',
  );
}
