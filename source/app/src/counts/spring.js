// One spring on a nest ledge: eggs, chicks and first flights on the average dates of 2025, and the months in which climbing routes close.
import { env, canvas, calm, clamp, rng, shape, words } from '../kit.js';
import { falcon, chick } from './birds.js';
import { block, panel } from './common.js';

// days of the year
const FIRST = 32, // February 1
  LAST = 227, // August 15
  EGGS = 94, // April 4
  HATCH = 127, // May 7
  FLIGHT = 167, // June 16
  CLOSED = [60, 196]; // March 1 to July 15
const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August'],
  STARTS = [1, 32, 60, 91, 121, 152, 182, 213, 244];
const date = d => {
  const m = STARTS.findIndex((s, i) => d >= s && d < STARTS[i + 1]);
  return `${NAMES[m]} ${d - STARTS[m] + 1}`;
};
const PARTS = [
  [EGGS, HATCH, 'eggs', 'eggs', '#e9c46a'],
  [HATCH, FLIGHT, 'chicks', 'chicks', '#f3eee1'],
  [FLIGHT, CLOSED[1], 'learning to fly', 'flying', '#8fbfe0'],
];
// from which day on, headline, words
const STORY = [
  [FIRST, 'The pair is back at its cliff', 'They fly together and choose a ledge. They build no nest. A hollow in the gravel is enough.'],
  [CLOSED[0], 'Some climbing routes close', 'The park closes the routes near nests before the first egg is laid. More than 95% of all routes stay open.'],
  [EGGS, 'They sit on the eggs', 'The average start in 2025 was April 4. A frightened parent leaves the eggs, and they get cold.'],
  [HATCH, 'The chicks hatch', 'May 7 was the average. They are white, and at first they can hardly hold up their heads. One parent hunts and the other keeps them warm.'],
  [HATCH + 20, 'The chicks grow fast', 'Brown feathers push out the white down. Now both parents hunt birds from morning to evening.'],
  [FLIGHT, 'The first flight', 'June 16 was the average. In this park 85 of every 100 young falcons fly for the first time in June.'],
  [FLIGHT + 8, 'They still need the ledge', 'The young come back to be fed while they learn to hunt. The park gives them about a month.'],
  [CLOSED[1] + 1, 'The routes open again', 'Most closures end on July 15. The young birds are on their own soon.'],
]; // prettier-ignore

function climber(x, a, b, s) {
  x.save();
  x.translate(a, b);
  x.scale(s / 100, s / 100);
  x.lineCap = x.lineJoin = 'round';
  const line = (c, w, ...p) => {
    x.strokeStyle = c;
    x.lineWidth = w;
    x.beginPath();
    p.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q)));
    x.stroke();
  };
  line('#d9a441', 3, [4, -400], [2, 0], [8, 150]); // the rope
  line('#8f4b2b', 13, [-2, 2], [-16, 34], [-30, 60]);
  line('#8f4b2b', 13, [2, 2], [20, 26], [12, 58]);
  line('#2f6f8f', 24, [0, -2], [2, -34]);
  line('#c98d6b', 9, [-6, -36], [-26, -52], [-22, -78]);
  line('#c98d6b', 9, [10, -36], [30, -40], [38, -62]);
  x.fillStyle = '#e07b39';
  x.beginPath();
  x.arc(3, -54, 14, 0, 7);
  x.fill();
  x.restore();
}

export function spring() {
  const { A } = env;
  let day = 140,
    g,
    set,
    band = null,
    wall = null;
  A.tall(500);

  // the cliff is drawn once for each size
  function cliff(W, H, ground) {
    const c = document.createElement('canvas'),
      d = Math.min(2, devicePixelRatio || 1),
      x = c.getContext('2d'),
      r = rng(21);
    c.width = W * d;
    c.height = H * d;
    x.scale(d, d);
    const sky = x.createLinearGradient(0, 0, 0, ground);
    sky.addColorStop(0, '#6fa6cf');
    sky.addColorStop(1, '#e6ecdf');
    x.fillStyle = sky;
    x.fillRect(0, 0, W, ground);
    // far wall and forest
    x.fillStyle = '#a9b3b0';
    x.beginPath();
    x.moveTo(W * 0.6, ground * 0.62);
    [[0.7, 0.46], [0.78, 0.5], [0.84, 0.36], [0.9, 0.4], [1, 0.3], [1, 1], [0.6, 1]].forEach(([a, b]) => x.lineTo(W * a, ground * b)); // prettier-ignore
    x.fill();
    x.fillStyle = '#6f8a6d';
    x.beginPath();
    x.moveTo(W * 0.6, ground);
    x.lineTo(W * 0.6, ground * 0.86);
    for (let k = 0; k <= 30; k++)
      x.lineTo(W * (0.6 + (0.4 * k) / 30), ground * (0.84 + (k % 2 ? 0.02 : -0.012) + r() * 0.01));
    x.lineTo(W, ground);
    x.fill();
    // the near wall
    const edge = y => W * (0.8 + 0.05 * Math.sin(y * 3.1) - 0.09 * Math.max(0, 0.45 - y)),
      stone = x.createLinearGradient(0, 0, W * 0.8, 0);
    stone.addColorStop(0, '#a39c8f');
    stone.addColorStop(0.7, '#c4bdae');
    stone.addColorStop(1, '#d8d1c0');
    x.fillStyle = stone;
    x.beginPath();
    x.moveTo(0, 0);
    for (let k = 0; k <= 40; k++) x.lineTo(edge(k / 40) + (r() - 0.5) * 7, (ground * k) / 40);
    x.lineTo(0, ground);
    x.closePath();
    x.fill();
    x.save();
    x.clip();
    // dark streaks of lichen, and cracks
    for (let k = 0; k < 16; k++) {
      const a = r() * W * 0.8,
        w = 6 + r() * 26,
        f = x.createLinearGradient(0, 0, 0, ground * 0.8);
      f.addColorStop(0, 'rgba(58,56,52,.26)');
      f.addColorStop(1, 'rgba(58,56,52,0)');
      x.fillStyle = f;
      x.fillRect(a, 0, w, ground);
    }
    x.strokeStyle = 'rgba(66,60,52,.5)';
    for (let k = 0; k < 9; k++) {
      x.lineWidth = 0.8 + r() * 1.6;
      let a = r() * W * 0.8,
        b = r() * ground * 0.5;
      x.beginPath();
      x.moveTo(a, b);
      for (let n = 0; n < 7; n++) x.lineTo((a += (r() - 0.42) * W * 0.05), (b += ground * (0.03 + r() * 0.08)));
      x.stroke();
    }
    x.restore();
    return c;
  }

  function draw(x, W, H) {
    const T = calm() ? 0 : performance.now() / 1000,
      low = 108,
      ground = H - low;
    if (!wall || wall.w !== W || wall.h !== H) wall = { w: W, h: H, pic: cliff(W, H, ground) };
    x.drawImage(wall.pic, 0, 0, W, H);
    const top = W < 760 ? panel().bottom + 6 : 0,
      room = ground - top,
      s = clamp(room * 0.42, 92, Math.min(W * 0.3, 220)), // the height of a grown falcon
      ledge = ground - Math.max(20, room * 0.12),
      left = W * 0.12,
      right = W * 0.76,
      nest = W * (W < 760 ? 0.42 : 0.46);
    // the hollow behind the ledge, and the ledge
    x.fillStyle = 'rgba(52,46,40,.5)';
    x.beginPath();
    x.moveTo(left, ledge);
    x.bezierCurveTo(left + 10, ledge - s * 1.25, right - W * 0.16, ledge - s * 1.4, right - 6, ledge);
    x.fill();
    x.fillStyle = '#cfc7b6';
    x.beginPath();
    x.moveTo(left - 14, ledge + 6);
    x.lineTo(left + 12, ledge - 7);
    x.lineTo(right - 10, ledge - 7);
    x.lineTo(right + 16, ledge + 8);
    x.closePath();
    x.fill();
    x.fillStyle = '#978f80';
    x.beginPath();
    x.moveTo(left - 14, ledge + 6);
    x.lineTo(right + 16, ledge + 8);
    x.lineTo(right - 24, ground);
    x.lineTo(left + 16, ground);
    x.closePath();
    x.fill();
    const r = rng(4);
    for (let k = 0; k < 90; k++) {
      x.fillStyle = ['#8d8474', '#b0a795', '#756c5e'][k % 3];
      x.fillRect(nest + (r() - 0.5) * s * 1.7, ledge - 4 + r() * 7, 2 + r() * 3, 2);
    }

    const flying = (a, b, w, turn, flip, c = '#27343c') =>
        shape(x, 'bird', a - w / 2, b - w / 2, w, c, { turn: turn + Math.sin(T * 0.7 + a) * 0.08, flip }),
      air = W * (W < 760 ? 0.86 : 0.88),
      high = Math.max(top + s * 0.3, ground * 0.24),
      sway = Math.sin(T * 0.5) * 10;
    if (day < CLOSED[0]) {
      flying(air - s * 0.2 + sway, high, s * 0.72, -0.1, false);
      flying(air + s * 0.05 - sway, high + s * 0.42, s * 0.6, 0.1, true);
    } else if (day < EGGS) {
      falcon(x, nest, ledge, s);
      flying(air + sway, high, s * 0.7, -0.1, true);
    } else if (day < HATCH) {
      [
        [0.02, 0],
        [0.14, 1],
        [0.25, 0],
      ].forEach(([k, n]) => {
        x.fillStyle = n ? '#b4633a' : '#a4552f';
        x.beginPath();
        x.ellipse(nest + s * k, ledge - s * 0.065, s * 0.07, s * 0.088, 0.1, 0, 7);
        x.fill();
      });
      falcon(x, nest - s * 0.06, ledge + s * 0.05, s * 0.92, { low: true });
      flying(air + sway, high, s * 0.62, -0.1, true);
    } else if (day < FLIGHT) {
      const grown = (day - HATCH) / (FLIGHT - HATCH),
        size = s * (0.24 + 0.6 * Math.pow(grown, 0.8));
      falcon(x, nest - s * 0.72, ledge, s);
      [
        [-0.1, 1],
        [0.42, 0.94],
        [0.92, 1.04],
      ].forEach(([k, q], i) => {
        const a = nest + s * k * (0.62 + 0.5 * grown),
          bob = Math.max(0, Math.sin(T * 2.2 + i * 2)) * s * 0.012;
        if (grown > 0.82) falcon(x, a, ledge - bob, size * q * 1.08, { young: true, flip: i === 2 });
        else chick(x, a, ledge - bob, size * q, { grown, flip: i === 2 });
      });
      flying(air + sway, high + s * 0.2, s * 0.66, 0.06, true);
    } else if (day <= CLOSED[1]) {
      const away = clamp((day - FLIGHT) / 12, 0, 1);
      falcon(x, nest - s * 0.7, ledge, s);
      falcon(x, nest + s * 0.05, ledge, s * 0.92, { young: true });
      if (away < 0.5) falcon(x, nest + s * 0.7, ledge, s * 0.94, { young: true, flip: true });
      else flying(air - s * 0.1 - sway, high + s * 0.75, s * 0.6, 0.15, false, '#5b4636');
      flying(air + sway, high, s * 0.62, -0.12, true, '#5b4636');
    } else {
      climber(x, W * 0.3, Math.max(top + s * 0.5, ground * 0.42), s * 0.42);
      flying(air + sway, high, s * 0.5, -0.12, true, '#5b4636');
      flying(air - s * 0.28 - sway, high + s * 0.5, s * 0.44, 0.1, false);
    }

    // the calendar
    x.fillStyle = '#1c2b27';
    x.fillRect(0, ground, W, low);
    const pad = W < 560 ? 10 : 24,
      X = d => pad + ((d - FIRST) / (LAST - FIRST)) * (W - 2 * pad),
      row = (from, to, y, text, c, ink) => {
        x.fillStyle = c;
        block(x, X(from) + 1, y, X(to) - X(from) - 2, 23, 4);
        x.fill();
        words(x, text, (X(from) + X(to)) / 2, y + 17, { s: 15.5, w: 650, a: 'center', c: ink });
      };
    PARTS.forEach(([from, to, long, short, c]) => row(from, to, ground + 12, X(to) - X(from) > 104 ? long : short, c, '#22302b')); // prettier-ignore
    row(...CLOSED, ground + 40, W < 560 ? 'routes near nests are closed' : 'climbing routes near nests are closed', '#b5502c', '#fff'); // prettier-ignore
    for (let m = 1; m < 8; m++) {
      const a = X(STARTS[m]);
      x.fillStyle = 'rgba(255,255,255,.4)';
      x.fillRect(a, ground + 69, 1, 8);
      const name = NAMES[m];
      if (m < 7) words(x, W < 760 ? name.slice(0, 3) : name, a + 4, ground + 92, { s: 15, w: 500, c: '#d5dfda' });
      else if (W > 460) words(x, 'Aug', a + 4, ground + 92, { s: 15, w: 500, c: '#d5dfda' });
    }
    const m = X(day);
    x.strokeStyle = '#fff';
    x.lineWidth = 2.5;
    x.beginPath();
    x.moveTo(m, ground + 4);
    x.lineTo(m, ground + 76);
    x.stroke();
    x.fillStyle = '#fff';
    x.beginPath();
    x.moveTo(m - 8, ground);
    x.lineTo(m + 8, ground);
    x.lineTo(m, ground + 11);
    x.fill();
    band = { X, ground, pad };
  }

  A.pane(h => {
    g = canvas(h, draw, { 'aria-label': 'A nest ledge of peregrine falcons on a cliff, from February to August' });
    let held = false;
    const move = e => {
      const { pad } = band,
        d = FIRST + ((e.offsetX - pad) / (g.W - 2 * pad)) * (LAST - FIRST);
      set(clamp(Math.round(d), FIRST, LAST));
    };
    g.cv.addEventListener('pointerdown', e => {
      if (!band || e.offsetY < band.ground) return;
      held = true;
      g.cv.setPointerCapture(e.pointerId);
      move(e);
    });
    g.cv.addEventListener('pointermove', e => held && move(e));
    ['pointerup', 'pointercancel'].forEach(k => g.cv.addEventListener(k, () => (held = false)));
    calm() ? g.redraw() : g.run();
  });
  set = A.slider({
    min: FIRST,
    max: LAST,
    v: day,
    label: 'Day',
    play: 110,
    f: date,
    on: v => {
      day = v;
      const [, title, text] = [...STORY].reverse().find(p => day >= p[0]);
      A.read(`${date(day)}: ${title[0].toLowerCase()}${title.slice(1)}`, text);
      if (g) g.redraw();
    },
  });
  A.note(
    'The dates for eggs, chicks and first flights are the averages for all nests in the park in 2025. Every pair has its own dates. The ledge is a drawing.',
  );
  A.table(
    ['What happens', 'Average date in 2025'],
    [
      ['Routes near nests close', 'March 1'],
      ['The parents begin to sit on the eggs', 'April 4'],
      ['The chicks hatch', 'May 7'],
      ['The first flight', 'June 16'],
      ['Most routes open again', 'July 15'],
    ],
    'the dates',
  );
}
