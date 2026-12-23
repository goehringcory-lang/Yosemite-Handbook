// Peregrine falcons: breeding pairs in every year for which we have a number.
import { env, canvas, calm, clamp, rng, shape, words } from '../kit.js';
import { block, panel } from './common.js';

// year, name on the slider, pairs (null: nobody counted), headline, what was going on
const YEARS = [
  [1935, 'Before 1940', null, 'A few pairs', 'Falcons nest on the big walls. Nobody is keeping count.'],
  [
    1950,
    'The 1940s to 1977',
    0,
    'No pairs',
    'DDT builds up in the birds that falcons eat, and their eggs break under the parent. For about 36 years there is no known nest here.',
  ],
  [1978, '1978', 1, '1 pair', 'Climbers see it on El Capitan. DDT had been banned six years before.'],
  [1994, '1994', 6, '6 pairs', 'In the whole Sierra Nevada south of Lake Tahoe, 14 pairs are known.'],
  [2009, '2009', 8, '8 pairs', 'Biologists and climbers begin to work together. A few routes close each spring.'],
  [2012, '2012', 14, '14 pairs', 'Six more than three years before.'],
  [2015, '2015', 13, '13 pairs', 'The number goes up and down a little from year to year.'],
  [2017, '2017', 16, '16 pairs', 'Twice as many as in 2009.'],
  [2020, '2020', 12, '12 pairs', 'Fewer are seen to breed than in the years around it.'],
  [2023, '2023', 18, '18 pairs', 'The highest number so far.'],
  [2024, '2024', 17, '17 pairs', 'The park now has more pairs for its size than any other part of the Sierra Nevada.'],
  [2025, '2025', 15, '15 pairs', 'Seven new nest places are found in one year. 22 young birds fly.'],
  [2026, '2026', 18, '18 pairs', 'As many as in 2023. Twenty young are counted.'],
];

// a place in the sky for each pair, far from the places before it
const SKY = (() => {
  const r = rng(12),
    list = [[0.52, 0.4]];
  while (list.length < 18) {
    let best = null,
      far = 0;
    for (let i = 0; i < 24; i++) {
      const p = [r(), r()],
        d = Math.min(...list.map(q => Math.hypot(p[0] - q[0], (p[1] - q[1]) * 0.6)));
      if (d > far) [best, far] = [p, d];
    }
    list.push(best);
  }
  return list;
})();

function ridge(x, W, H, seed, y0, swing, color) {
  const r = rng(seed);
  x.fillStyle = color;
  x.beginPath();
  x.moveTo(0, H);
  let y = H * y0;
  x.lineTo(0, y);
  for (let k = 0; k <= 16; k++) {
    const a = (k / 16) * W;
    y = H * (y0 + (r() - 0.5) * swing);
    x.lineTo(a, y);
    if (k % 3 === 1) x.lineTo(a + W * 0.012, y + H * swing * 1.1);
  }
  x.lineTo(W, H);
  x.fill();
}

export function pairs() {
  const { A } = env;
  let at = YEARS.length - 1,
    g,
    set,
    bars = [];

  function draw(x, W, H) {
    const [, , n] = YEARS[at],
      silent = n === 0,
      T = calm() ? 0 : performance.now() / 1000,
      floor = H - 34,
      tall = clamp(H * 0.2, 74, 120), // the highest bar
      sky = x.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, silent ? '#a3aaa8' : '#5f97c4');
    sky.addColorStop(1, silent ? '#d6d6cc' : '#e9ead9');
    x.fillStyle = sky;
    x.fillRect(0, 0, W, H);
    ridge(x, W, H, 5, 0.5, 0.14, '#a3a79f');
    ridge(x, W, H, 9, 0.6, 0.16, '#7d837c');
    x.fillStyle = '#24352f';
    x.fillRect(0, floor - tall - 40, W, H);

    // two birds for each pair
    const size = clamp(W / 12, 40, 84),
      count = n === null ? 3 : n,
      high = panel().bottom + size * 0.5;
    for (let k = 0; k < count; k++) {
      const [u, v] = SKY[k],
        a = W * (0.06 + 0.84 * u) + Math.sin(T * 0.35 + k) * 14,
        b = high + (floor - tall - 70 - high) * v + Math.cos(T * 0.5 + k * 2) * 8,
        flip = k % 2;
      x.globalAlpha = n === null ? 0.45 : 1;
      shape(x, 'bird', a - size / 2, b - size / 2, size, '#1f2a30', { turn: Math.sin(T * 0.4 + k) * 0.12, flip });
      shape(x, 'bird', a - size * 0.2, b + size * 0.02, size * 0.8, '#2c3a42', {
        turn: -0.1 + Math.cos(T * 0.4 + k) * 0.12,
        flip: !flip,
      });
      x.globalAlpha = 1;
    }
    if (silent) words(x, 'An empty sky', W / 2, H * 0.45, { s: Math.min(46, W * 0.07), w: 700, a: 'center', c: 'rgba(24,40,43,.66)' }); // prettier-ignore

    // a bar for every year
    const side = W > 700 ? 40 : 8,
      step = (W - 2 * side) / YEARS.length,
      wide = Math.min(step - 4, 54);
    bars = YEARS.map(([year, , pairs], i) => {
      const cx = side + step * (i + 0.5),
        h = pairs ? (pairs / 18) * tall : 3,
        on = i === at;
      x.fillStyle = on ? '#ffd27a' : 'rgba(233,240,236,.62)';
      if (pairs !== null) {
        block(x, cx - wide / 2, floor - h, wide, h, 4);
        x.fill();
      }
      const size = on ? 19 : 15;
      words(x, pairs === null ? '?' : String(pairs), cx, floor - h - 7, { s: size, w: on ? 700 : 600, a: 'center', c: on ? '#ffd27a' : '#e9f0ec' }); // prettier-ignore
      const name = i === 0 ? '' : i === 1 ? '' : step > 44 ? String(year) : '’' + String(year).slice(2);
      words(x, name, cx, floor + 21, { s: 15, w: on ? 700 : 500, a: 'center', c: on ? '#ffd27a' : '#cfdad4' });
      return [cx - step / 2, cx + step / 2];
    });
    if (step > 60) words(x, 'before the counts', side + step, floor + 21, { s: 15, w: 500, a: 'center', c: '#cfdad4' });
  }

  A.pane(h => {
    g = canvas(h, draw, { 'aria-label': 'Breeding pairs of peregrine falcons in Yosemite in different years' });
    g.cv.addEventListener('click', e => {
      const i = bars.findIndex(([a, b]) => e.offsetX >= a && e.offsetX < b);
      if (i >= 0 && e.offsetY > g.H * 0.6) set(i);
    });
    calm() ? g.redraw() : g.run();
  });
  set = A.slider({
    min: 0,
    max: YEARS.length - 1,
    v: at,
    label: 'Year',
    play: 1900,
    ticks: YEARS.map(y => y[1]),
    on: v => {
      at = v;
      A.read(YEARS[v][3], YEARS[v][4]);
      if (g) g.redraw();
    },
  });
  A.note(
    'Each two birds in the sky are one pair that was seen to breed. We show every year for which we have a number. The cliffs are a drawing, and no nest places are shown or stored here.',
  );
  A.table(
    ['When', 'Pairs seen to breed', 'What happened'],
    YEARS.map(y => [y[1], y[2] === null ? 'not counted' : y[2], y[4]]),
    'the counts',
  );
}
