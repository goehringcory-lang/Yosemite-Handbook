// The severity maps of the large fires of 1984 to 2023 (data/d_severity.json): one small map for each fire, in squares of 30 m.
import { LZ, once, unfile } from '../data.js';
import { env } from '../kit.js';

export const FIRST = 1984,
  LAST = 2023;
// the four classes from the edge of a fire to its hardest burned parts, with the words of the program that maps them
export const CLASSES = [
  ['Unburned to low', '#5f9c8c', 'Inside the fire line, but little or nothing burned.'],
  ['Low severity', '#ecdc82', 'Brush and small trees burned. Most large trees live.'],
  ['Moderate severity', '#ee8430', 'A mix of living and dead trees.'],
  ['High severity', '#d62a55', 'In a forest, most of the large trees died.'],
];
// two more kinds of squares that the satellite saw: greener than before the fire, and hidden by clouds, smoke, or shade
export const OTHER = { 5: 'greener after the fire', 6: 'not known, the satellite’s view was blocked' };
export const KINDS = {
  WF: ['Wildfires', 'wildfire'],
  ML: ['Managed lightning fires', 'managed lightning fire'],
  RX: ['Prescribed fires', 'prescribed fire'],
};
// a fire that one picture hands to the other: the map opens with it
export const open = { fire: null };
export const sum = L => L.reduce((a, b) => a + b, 0);
// acres as people say them
export const round = v => (v >= 1000 ? Math.round(v / 100) * 100 : v >= 100 ? Math.round(v / 10) * 10 : Math.round(v));
export const acres = v => round(v).toLocaleString('en-US');
export const percent = (part, all) => {
  const p = (100 * part) / all;
  return p > 0 && p < 0.5 ? 'under 1%' : Math.round(p) + '%';
};
export const title = f => (f.name.startsWith('Unnamed') || f.name.startsWith('Near') ? f.name : f.name + ' Fire');

export const burns = once(async () => {
  const S = LZ('severity'),
    cells = await unfile(S.cells);
  let from = 0;
  const fires = S.fires.map(([name, year, kind, x, y, w, h, park, all, ...at]) => {
    const f = { name, year, kind, x, y, w, h, park, all, at, total: sum(park), row: (w + 1) >> 1, from };
    from += f.row * h;
    return f;
  });
  return {
    w: S.w,
    h: S.h,
    cell: S.cell,
    fires,
    // the fires that burned 50 acres or more inside the park
    inPark: fires.filter(f => f.total >= 50),
    // calls go(column, row, class) for every burned square of a fire
    each(f, go) {
      for (let j = 0; j < f.h; j++)
        for (let i = 0, q = f.from + j * f.row; i < f.w; i += 2, q++) {
          const two = cells[q];
          if (two >> 4) go(f.x + i, f.y + j, two >> 4);
          if (two & 15) go(f.x + i + 1, f.y + j, two & 15);
        }
    },
    // how hard a fire burned at one place, in kilometers from the corner of the map: 0 when it did not reach there
    hard(f, x, z) {
      const i = Math.floor(x / S.cell) - f.x,
        j = Math.floor(z / S.cell) - f.y;
      if (i < 0 || j < 0 || i >= f.w || j >= f.h) return 0;
      const two = cells[f.from + j * f.row + (i >> 1)];
      return i & 1 ? two & 15 : two >> 4;
    },
    // does this square lie in the park?
    inside: (i, j) => env.D.parkm[Math.min(2024, (j * 0.75) | 0) * 1550 + Math.min(1549, (i * 0.75) | 0)] > 0,
  };
});
