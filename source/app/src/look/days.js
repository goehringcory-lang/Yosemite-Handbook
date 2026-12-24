// Every night and every afternoon in the Valley since 1907, each a small block of color: one row a year, January at the
// left. At the right a bar for each year counts the nights that froze.
import { tip, fmt } from '../chart.js';
import { canvas, words, alive, headRoom, MO } from '../kit.js';
import { A } from '../tool.js';
import { daily, dayName, monthStarts, NONE } from './records.js';

// degrees and colors. The step at 32 is sharp on purpose: it is where water turns to ice
const SCALE = [
  [-6, '#f4fbff'],
  [12, '#8fd0ff'],
  [24, '#3d86d6'],
  [31.5, '#1b3f8f'],
  [32.5, '#4a1f57'],
  [45, '#8e2a5e'],
  [60, '#d6483f'],
  [78, '#f28c28'],
  [94, '#ffcf4d'],
  [110, '#fff6cf'],
];
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const color = t => {
  let i = 1;
  while (i < SCALE.length - 1 && t > SCALE[i][0]) i++;
  const [a, ca] = SCALE[i - 1],
    [b, cb] = SCALE[i],
    k = Math.max(0, Math.min(1, (t - a) / (b - a))),
    p = rgb(ca),
    q = rgb(cb);
  return p.map((v, j) => Math.round(v + (q[j] - v) * k));
};
const noSuchDay = (y, i) => i === 59 && new Date(Date.UTC(y, 1, 29)).getUTCDate() !== 29;
const deg = v => (v < 0 ? '−' + -v : v) + ' °F';

// Nights at or below freezing in each year, month by month: the share of the readings that froze, times the days of the
// month. So a winter month with missed days counts in full. Years with fewer than ten readings in any month are left out
const DAYS = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const freezing = R => {
  const o = [];
  for (let r = 0; r < R.ny - 1; r++) {
    const months = DAYS.map((n, m) => {
      const L = R.low.subarray(r * 366 + monthStarts[m], r * 366 + (monthStarts[m + 1] ?? 366)).filter(t => t !== NONE);
      return L.length < 10 ? NaN : (L.filter(t => t <= 32).length / L.length) * n;
    });
    const sum = months.reduce((a, b) => a + b);
    if (sum >= 0) o.push([R.y0 + r, Math.round(sum)]);
  }
  return o;
};

// one pixel for each day. A year without February 29 repeats the day before, so that no gap runs through the picture
export function blocks(R, which) {
  const c = document.createElement('canvas');
  c.width = 366;
  c.height = R.ny;
  const x = c.getContext('2d'),
    im = x.createImageData(366, R.ny);
  R[which].forEach((t, i) => {
    if (t === NONE && noSuchDay(R.y0 + Math.floor(i / 366), i % 366)) t = R[which][i - 1];
    if (t !== NONE) im.data.set([...color(t), 255], i * 4);
  });
  x.putImageData(im, 0, 0);
  return c;
}

export function everyDay() {
  const here = alive();
  let R = null,
    which = 'low',
    until = 0,
    ground = null,
    frost = [],
    g = null,
    spot = null;
  const paint = () => (ground = blocks(R, which));
  const box = (W, H) => {
    const small = W < 760;
    return {
      x0: small ? 46 : 64,
      x1: small ? W - 12 : W * 0.8,
      y0: Math.max(small ? 104 : 92, headRoom()),
      y1: H - 30,
      small,
    };
  };
  const draw = (x, W, H) => {
    x.clearRect(0, 0, W, H);
    if (!R) return;
    const p = box(W, H),
      row = (p.y1 - p.y0) / R.ny,
      n = until - R.y0 + 1;
    x.imageSmoothingEnabled = false;
    x.fillStyle = '#101b1e';
    x.fillRect(p.x0, p.y0, p.x1 - p.x0, p.y1 - p.y0);
    x.drawImage(ground, 0, 0, 366, n, p.x0, p.y0, p.x1 - p.x0, n * row);
    const X = i => p.x0 + (i / 366) * (p.x1 - p.x0);
    monthStarts.forEach((d, m) => {
      if (p.small && m % 2) return;
      words(x, MO[m], X(d + 15), H - 9, { s: 15, w: 500, a: 'center', c: '#a3b5b2' });
    });
    for (let y = 1910; y <= 2020; y += p.small ? 20 : 10)
      words(x, y, p.x0 - 8, p.y0 + (y - R.y0 + 0.5) * row + 5, { s: 15, w: 500, a: 'right', c: '#a3b5b2' });
    if (!p.small) {
      const b0 = p.x1 + 20,
        long = Math.max(...frost.map(f => f[1]));
      words(x, 'Freezing nights', b0, p.y0 - 12, { s: 16, c: '#dfeaf0' });
      frost.forEach(([y, v]) => {
        if (y > until) return;
        x.fillStyle = spot && spot.y === y ? '#ffd98a' : '#5fa4e6';
        x.fillRect(b0, p.y0 + (y - R.y0) * row, (v / long) * (W - b0 - 60), Math.max(1, row - 0.7));
      });
      const last = frost.findLast(f => f[0] <= until);
      [frost[0], last].forEach(f => {
        if (!f) return;
        words(x, f[1], b0 + (f[1] / long) * (W - b0 - 60) + 7, p.y0 + (f[0] - R.y0 + 0.5) * row + 5, {
          s: 16,
          c: '#fff',
        });
      });
    }
    if (spot) {
      x.strokeStyle = '#fff';
      x.lineWidth = 1.5;
      x.strokeRect(p.x0, p.y0 + (spot.y - R.y0) * row - 0.5, p.x1 - p.x0, row + 1);
    }
  };
  const headline = () => {
    A.read(
      which === 'low' ? 'Every night since 1907' : 'Every afternoon since 1907',
      which === 'low'
        ? 'Blue cells mark freezing nights: about 164 per year from 1907 to 1936, dropping to about 108 per year from 1996 to 2025.'
        : 'Each cell shows one day’s high temperature. White is above 100 °F; blue stayed below freezing.',
    );
  };
  A.pane(h => {
    g = canvas(h, draw, {
      'aria-label': 'Daily temperatures in Yosemite Valley since 1907, shown as one color cell per day',
    });
  }, 'opener');
  A.seg(
    [
      ['low', 'Nights'],
      ['high', 'Afternoons'],
    ],
    which,
    v => {
      which = v;
      if (!R) return;
      paint();
      headline();
      g.redraw();
    },
  );
  A.legend([
    { c: 'linear-gradient(90deg,#f4fbff,#8fd0ff,#3d86d6,#1b3f8f)', l: 'Below freezing (coldest is white)' },
    { c: '#8e2a5e', l: '45 °F' },
    { c: '#d6483f', l: '60 °F' },
    { c: '#ffcf4d', l: '94 °F' },
    { c: '#101b1e', l: 'No reading' },
  ]);
  A.note(
    'Weather station at park headquarters in Yosemite Valley. The bars adjust for missing days and omit years with fewer than ten readings in any month. The station has relocated over time, and nearby buildings can warm nighttime readings.',
  );
  daily().then(d => {
    if (!here()) return;
    R = d;
    frost = freezing(R);
    paint();
    until = R.y0 + R.ny - 1;
    A.table(['Year', 'Estimated freezing nights'], frost); // before the slider: its button makes the headline narrower
    A.slider({
      min: 1920,
      max: until,
      v: until,
      label: 'Through year',
      play: 70,
      f: v => String(v),
      on: v => {
        until = v;
        headline();
        g.redraw();
      },
    });
  });
  const over = e => {
    if (!R) return;
    const [px, py] = g.pos(e),
      p = box(g.W, g.H),
      y = R.y0 + Math.floor(((py - p.y0) / (p.y1 - p.y0)) * R.ny),
      i = Math.floor(((px - p.x0) / (p.x1 - p.x0)) * 366);
    if (y < R.y0 || y > until || i < 0 || py < p.y0) {
      spot = null;
      tip(null);
      return g.redraw();
    }
    spot = { y, i };
    g.redraw();
    const f = frost.find(q => q[0] === y),
      k = (y - R.y0) * 366 + i,
      count = f
        ? [`About ${fmt(f[1])}`, 'freezing nights that year']
        : 'Too few readings to count freezing nights that year';
    if (i > 365) return tip(e, [String(y), count]);
    tip(e, [
      `${dayName(i)}, ${y}`,
      noSuchDay(y, i)
        ? 'Not a leap year'
        : R.low[k] === NONE
          ? 'No reading'
          : ['Low', deg(R.low[k]), `rgb(${color(R.low[k])})`],
      ...(R.high[k] === NONE ? [] : [['High', deg(R.high[k]), `rgb(${color(R.high[k])})`]]),
      count,
    ]);
  };
  g.cv.addEventListener('pointermove', over);
  g.cv.addEventListener('pointerdown', over);
  g.cv.addEventListener('pointerleave', () => {
    spot = null;
    tip(null);
    g.redraw();
  });
}
