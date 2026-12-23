// A century of the Merced River as a mountain range: one ridge for each year, the oldest at the back. The color of a ridge
// tells when half of the year's water had gone by.
import { tip, fmt } from '../chart.js';
import { env, canvas, words, clamp, headRoom } from '../kit.js';
import { A } from '../tool.js';

const MONTHS = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
  STARTS = [0, 31, 61, 92, 123, 151, 182, 212, 243, 273, 304, 335].map(d => d / 5);
const DEEP = [
  [255, 138, 61],
  [255, 214, 130],
  [150, 205, 235],
  [58, 128, 220],
];
const tint = k => {
  const v = clamp(k, 0, 1) * (DEEP.length - 1),
    i = Math.min(DEEP.length - 2, Math.floor(v));
  return DEEP[i].map((a, j) => Math.round(a + (DEEP[i + 1][j] - a) * (v - i)));
};
// half: days after January 1, so 0 is January 1
const dateOf = half =>
  new Date(Date.UTC(2023, 0, 1 + half)).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });

export function century() {
  const r = env.D.river,
    years = Object.keys(r.cur).map(Number),
    halves = years.map(y => r.half[y]).sort((a, b) => a - b),
    early = halves[4],
    late = halves.at(-5);
  const all = years.flatMap(y => r.cur[y].filter(v => v != null)),
    most = Math.max(...all);
  let chosen = 2026,
    g = null;
  const box = (W, H) => {
    const high = Math.min(190, H * 0.3);
    const small = W < 700;
    return {
      x0: small ? 46 : 74,
      x1: W - 22,
      high,
      y0: small ? Math.max(78 + high * 0.72, headRoom() + high * 0.5) : 78 + high * 0.72,
      y1: H - 32,
    };
  };
  const base = (p, y) => p.y0 + ((y - years[0]) / (years.at(-1) - years[0])) * (p.y1 - p.y0);
  const draw = (x, W, H) => {
    const p = box(W, H),
      X = i => p.x0 + (i / 72) * (p.x1 - p.x0);
    x.clearRect(0, 0, W, H);
    STARTS.forEach((s, i) => {
      x.fillStyle = 'rgba(160,190,195,.12)';
      x.fillRect(X(s), p.y0 - p.high * 0.4, 1, p.y1 - p.y0 + p.high * 0.4);
      if (W > 700 || !(i % 2)) words(x, MONTHS[i], X(s) + 4, H - 9, { s: 15, w: 500, c: '#a3b5b2' });
    });
    x.lineJoin = 'round';
    years.forEach(y => {
      const Y = base(p, y),
        c = tint((r.half[y] - early) / (late - early)),
        on = y === chosen,
        P = r.cur[y].slice(0, 73).map((v, i) => [X(i), Y - ((v ?? 0) / most) * p.high]);
      const shade = x.createLinearGradient(0, Y - p.high * 0.7, 0, Y);
      shade.addColorStop(0, `rgba(${c},${on ? 0.95 : 0.6})`);
      shade.addColorStop(1, on ? `rgba(${c},.35)` : 'rgba(10,18,20,.96)');
      x.beginPath();
      x.moveTo(p.x0, Y);
      P.forEach(q => x.lineTo(...q));
      x.lineTo(p.x1, Y);
      x.closePath();
      x.fillStyle = shade;
      x.fill();
      x.beginPath();
      P.forEach(q => x.lineTo(...q));
      x.strokeStyle = on ? '#fff' : `rgba(${c},.9)`;
      x.lineWidth = on ? 2.5 : 1;
      x.stroke();
    });
    for (let y = 1920; y <= 2020; y += 20)
      words(x, y, p.x0 - 8, base(p, y) + 5, { s: 15, w: 500, a: 'right', c: '#a3b5b2' });
    words(x, chosen, p.x0 + 6, base(p, chosen) - 5, { s: 18, w: 700, c: '#fff', halo: 'rgba(10,18,20,.9)' });
  };
  A.pane(h => {
    g = canvas(h, draw, {
      'aria-label': 'The flow of the Merced River in every year since 1916, one ridge for each year',
    });
  }, 'opener');
  const set = A.slider({
    min: years[0],
    max: years.at(-1),
    v: chosen,
    label: 'Year',
    play: 260,
    f: v => String(v),
    on: v => {
      chosen = v;
      A.read(
        `${v}: half the water had passed by ${dateOf(r.half[v])}`,
        `Biggest day: ${fmt(r.peak[v])} cubic feet a second on ${r.peakday[v]}.`,
      );
      g.redraw();
    },
  });
  [
    [1997, 'The flood of 1997'],
    [1983, 'The big melt, 1983'],
    [2026, 'The earliest, 2026'],
  ].forEach(([y, label]) => A.btn(label, () => set(y)));
  A.legend([
    { c: `rgb(${DEEP[0]})`, l: 'Water came early' },
    { c: `rgb(${DEEP[1]})`, l: 'In between' },
    { c: `rgb(${DEEP[3]})`, l: 'Water came late' },
  ]);
  A.note(
    'Merced River at Happy Isles, U.S. Geological Survey. One ridge for each water year, October to September, drawn from a reading every five days. A flood that lasts a day can fall between two readings, so its ridge is lower than the biggest day.',
  );
  A.table(
    ['Year', 'Half of the water had passed by', 'Biggest day, cubic feet a second', 'Date of the biggest day'],
    years.map(y => [y, dateOf(r.half[y]), r.peak[y], r.peakday[y]]),
  );
  const pick = e => {
    const [px, py] = g.pos(e),
      p = box(g.W, g.H),
      i = clamp(Math.round(((px - p.x0) / (p.x1 - p.x0)) * 72), 0, 72);
    // the ridge in front that reaches up to the pointer
    return years.findLast(y => base(p, y) >= py && base(p, y) - ((r.cur[y][i] ?? 0) / most) * p.high <= py + 3);
  };
  g.cv.addEventListener('pointermove', e => {
    const y = pick(e);
    g.cv.style.cursor = y ? 'pointer' : '';
    tip(e, y ? [String(y), ['Half the water by', dateOf(r.half[y])]] : null);
  });
  g.cv.addEventListener('pointerleave', () => tip(null));
  g.cv.addEventListener('click', e => {
    const y = pick(e);
    if (y) set(y);
  });
}
