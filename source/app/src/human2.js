// Scenes for the first half of the human story: the first people, pictures, roads and soldiers
import { H, S, fmt } from './chart.js';
import {
  env,
  canvas,
  css,
  dark,
  calm,
  clamp,
  rng,
  disc,
  oval,
  words,
  shape,
  steps,
  wheel,
  fig,
  quote,
  num,
} from './kit.js';
import { stereo, gallery } from './pictures.js';
import { HS3, nameMap } from './human3.js';
const A = new Proxy({}, { get: (_, k) => env.A[k] });
// a crowd of small figures. g: [[how many, color, words]…]
export function crowd(host, g) {
  const w = H('div', { class: 'crowd' }, host),
    cv = H('canvas', { role: 'img', 'aria-label': g.map(q => `${q[0]} ${q[2]}`).join(', ') }, w),
    x = cv.getContext('2d');
  const go = () => {
    const W = w.clientWidth;
    if (!W) return;
    const n = g.reduce((a, b) => a + b[0], 0),
      c = Math.max(8, Math.floor(W / Math.ceil(Math.sqrt(n * 2.1)))),
      per = Math.floor(W / c),
      h = Math.ceil(n / per) * c * 1.75,
      d = Math.min(2, devicePixelRatio || 1);
    cv.width = W * d;
    cv.height = h * d;
    cv.style.height = h + 'px';
    x.setTransform(d, 0, 0, d, 0, 0);
    let i = 0;
    g.forEach(q => {
      x.fillStyle = css(q[1]);
      for (let j = 0; j < q[0]; j++, i++) {
        const a = ((i % per) + 0.5) * c,
          b = Math.floor(i / per) * c * 1.75 + c * 0.32;
        x.beginPath();
        x.arc(a, b, c * 0.2, 0, 7);
        x.fill();
        x.beginPath();
        x.roundRect(a - c * 0.27, b + c * 0.26, c * 0.54, c * 0.6, c * 0.2);
        x.fill();
        x.fillRect(a - c * 0.2, b + c * 0.7, c * 0.17, c * 0.5);
        x.fillRect(a + c * 0.03, b + c * 0.7, c * 0.17, c * 0.5);
      }
    });
  };
  const ro = new ResizeObserver(go);
  ro.observe(w);
  A.on(() => ro.disconnect());
  g.forEach(q => {
    const l = H('p', {}, w);
    H('i', { style: `background:var(${q[1]})` }, l);
    l.append(`${fmt(q[0])} ${q[2]}`);
  });
}
// a point a given part of the way along a line of kilometer pairs
const along = L => {
  const d = [0];
  for (let i = 1; i < L.length; i++) d.push(d[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
  const n = d.at(-1);
  return {
    n,
    at(f) {
      const t = clamp(f, 0, 1) * n;
      let i = 1;
      while (i < d.length - 1 && d[i] < t) i++;
      const k = (t - d[i - 1]) / (d[i] - d[i - 1] || 1),
        a = L[i - 1],
        b = L[i];
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[1] - a[1], b[0] - a[0])];
    },
    cut(f) {
      const t = clamp(f, 0, 1) * n,
        o = [];
      for (let i = 0; i < L.length && d[i] <= t; i++) o.push(L[i]);
      o.push(this.at(f));
      return o;
    },
  };
};
const line = (x, L, c, w) => {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineJoin = x.lineCap = 'round';
  x.beginPath();
  L.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0] * 25, p[1] * 25));
  x.stroke();
};
const loop = (f, ms = 50) => {
  const t = setInterval(f, ms);
  A.on(() => clearInterval(t));
};

// ---- trade over the crest. The path is a wide band on purpose: it shows a direction, not a trail
const OVER = along([
  [1, 57.4],
  [9, 56],
  [18, 54],
  [26.5, 51.7],
  [34, 47.5],
  [41, 41],
  [48.4, 36.4],
  [55, 37.5],
  [61.6, 38.8],
]);
const GOODS = {
  acorn: ['Acorns', 1, 'Going east. Oaks are few beyond the mountains, so a load of acorns was worth the climb.'],
  obsidian: [
    'Obsidian',
    0,
    'Coming west. This volcanic glass breaks into edges sharper than a razor. None of it forms on this side, so every piece found here was carried over by somebody.',
  ],
  salt: [
    'Salt and pine nuts',
    0,
    'Coming west. Salt from the desert basins, and rich, oily nuts from the pines of the dry side.',
  ],
  fly: [
    'Fly pupae',
    0,
    'Coming west. In summer the shore of Mono Lake is black with alkali flies. Their pupae, dried and cleaned, are a rich food. The Kootzaduka’a people take their name from it.',
  ],
  shell: [
    'Shell beads',
    1,
    'Going east. Clamshell beads and dried fish came from the coast and the big valley, passed from one people to the next.',
  ],
};
// ---- how five travelers cover sixty miles. at(h): part of the way after h hours
const TRIP = [
  { k: 'mule', y: '1859', l: 'By mule', n: 'Horace Greeley, newspaper editor', end: 19, at: h => h / 19 },
  {
    k: 'coach',
    y: '1890',
    l: 'By stagecoach',
    n: 'Ten hours, a bed at Wawona, six more hours',
    end: 30,
    at: h => (h < 10 ? (h / 10) * 0.6875 : h < 24 ? 0.6875 : 0.6875 + ((h - 24) / 6) * 0.3125),
  },
  {
    k: 'train',
    y: '1907',
    l: 'By train, then horses',
    n: 'The last 14 miles take four hours',
    end: 6.4,
    at: h => (h < 2.4 ? ((h / 2.4) * 46) / 60 : 46 / 60 + (((h - 2.4) / 4) * 14) / 60),
  },
  {
    k: 'bus',
    y: '1913',
    l: 'By train, then motor stage',
    n: 'The first cars that carried passengers',
    end: 4,
    at: h => (h < 2.4 ? ((h / 2.4) * 46) / 60 : 46 / 60 + (((h - 2.4) / 1.6) * 14) / 60),
  },
  { k: 'car', y: 'Now', l: 'By car', n: 'If the gate is quiet', end: 1.7, at: h => h / 1.7 },
];
const clock = h => {
  const t = (6 + h) % 24,
    m = Math.round(t * 60) % 1440,
    a = Math.floor(m / 60),
    b = m % 60;
  return `${((a + 11) % 12) + 1}:${String(b).padStart(2, '0')} ${a < 12 ? 'a.m.' : 'p.m.'}`;
};
const wheelR = (x, a, b, r, c) => {
  x.strokeStyle = c;
  x.lineWidth = Math.max(1.4, r * 0.2);
  x.beginPath();
  x.arc(a, b, r, 0, 7);
  x.stroke();
  for (let i = 0; i < 4; i++) {
    x.beginPath();
    x.moveTo(a - r * Math.cos(i * 0.785), b - r * Math.sin(i * 0.785));
    x.lineTo(a + r * Math.cos(i * 0.785), b + r * Math.sin(i * 0.785));
    x.lineWidth = 1;
    x.stroke();
  }
};
// small vehicles, about 2.4 s wide, standing on (a,b) and facing right
const RIDE = {
  mule(x, a, b, s, c) {
    const w = s * 1.5;
    shape(x, 'horse', a - w * 0.5, b - w * 0.97, w, c, { flip: true });
    const y = b - w * 0.58;
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(a - s * 0.16, y + s * 0.04);
    x.lineTo(a - s * 0.13, y - s * 0.36);
    x.quadraticCurveTo(a - s * 0.02, y - s * 0.46, a + s * 0.08, y - s * 0.35);
    x.lineTo(a + s * 0.12, y - s * 0.2);
    x.lineTo(a + s * 0.36, y - s * 0.14);
    x.lineTo(a + s * 0.35, y - s * 0.07);
    x.lineTo(a + s * 0.06, y - s * 0.1);
    x.lineTo(a + s * 0.08, y + s * 0.04);
    x.fill();
    x.beginPath();
    x.moveTo(a - s * 0.06, y);
    x.lineTo(a + s * 0.16, y + s * 0.36);
    x.lineTo(a + s * 0.27, y + s * 0.35);
    x.lineTo(a + s * 0.1, y - s * 0.04);
    x.fill();
    disc(x, a, y - s * 0.53, s * 0.11, c);
    x.fillRect(a - s * 0.19, y - s * 0.65, s * 0.38, s * 0.055);
    x.beginPath();
    x.roundRect(a - s * 0.1, y - s * 0.8, s * 0.2, s * 0.19, s * 0.05);
    x.fill();
  },
  coach(x, a, b, s, c) {
    [0.5, 1.02].forEach(q => shape(x, 'horse', a + s * q, b - s * 0.86, s * 0.88, c, { flip: true }));
    x.fillStyle = c;
    x.beginPath();
    x.roundRect(a - s * 1.1, b - s * 1.02, s * 1.15, s * 0.66, s * 0.12);
    x.fill();
    x.fillRect(a - s * 1.18, b - s * 1.1, s * 1.3, s * 0.08);
    x.fillStyle = 'rgba(255,255,255,.75)';
    [-0.98, -0.62, -0.26].forEach(q => x.fillRect(a + s * q, b - s * 0.9, s * 0.22, s * 0.26));
    disc(x, a + s * 0.12, b - s * 1.3, s * 0.11, c);
    x.fillStyle = c;
    x.fillRect(a, b - s * 1.2, s * 0.24, s * 0.3);
    x.strokeStyle = c;
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(a + s * 0.2, b - s * 1.05);
    x.lineTo(a + s * 1.5, b - s * 0.5);
    x.stroke();
    wheelR(x, a - s * 0.82, b - s * 0.26, s * 0.26, c);
    wheelR(x, a - s * 0.18, b - s * 0.21, s * 0.21, c);
  },
  train(x, a, b, s, c) {
    x.fillStyle = c;
    x.fillRect(a - s * 1.6, b - s * 0.82, s * 1.05, s * 0.58);
    x.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < 4; i++) x.fillRect(a - s * (1.5 - i * 0.25), b - s * 0.7, s * 0.16, s * 0.2);
    x.fillStyle = c;
    x.fillRect(a - s * 0.45, b - s * 0.95, s * 0.42, s * 0.72);
    x.beginPath();
    x.roundRect(a - s * 0.1, b - s * 0.72, s * 0.95, s * 0.42, s * 0.12);
    x.fill();
    x.fillRect(a + s * 0.6, b - s * 1.06, s * 0.14, s * 0.4);
    x.fillRect(a + s * 0.55, b - s * 1.1, s * 0.24, s * 0.08);
    x.beginPath();
    x.moveTo(a + s * 0.82, b - s * 0.3);
    x.lineTo(a + s * 1.1, b - s * 0.06);
    x.lineTo(a + s * 0.8, b - s * 0.06);
    x.fill();
    [-1.4, -0.76, -0.3, 0.05, 0.38].forEach(q => disc(x, a + s * q, b - s * 0.13, s * 0.13, c));
    [0, 1, 2].forEach(i => {
      x.globalAlpha = 0.32 - 0.09 * i;
      disc(x, a + s * (0.6 - i * 0.3), b - s * (1.24 + i * 0.16), s * (0.12 + i * 0.05), c);
    });
    x.globalAlpha = 1;
  },
  bus(x, a, b, s, c) {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(a - s * 1.05, b - s * 0.22);
    x.lineTo(a - s * 1.05, b - s * 0.6);
    x.lineTo(a + s * 0.5, b - s * 0.6);
    x.lineTo(a + s * 0.56, b - s * 0.52);
    x.lineTo(a + s * 1.02, b - s * 0.5);
    x.lineTo(a + s * 1.05, b - s * 0.22);
    x.fill();
    [-0.8, -0.42, -0.04].forEach(q => {
      disc(x, a + s * q, b - s * 0.88, s * 0.1, c);
      x.fillRect(a + s * (q - 0.11), b - s * 0.79, s * 0.22, s * 0.25);
    });
    x.fillRect(a + s * 0.44, b - s * 0.92, s * 0.05, s * 0.34);
    wheelR(x, a - s * 0.72, b - s * 0.2, s * 0.2, c);
    wheelR(x, a + s * 0.74, b - s * 0.2, s * 0.2, c);
  },
  car(x, a, b, s, c) {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(a - s * 0.95, b - s * 0.16);
    x.lineTo(a - s * 0.95, b - s * 0.46);
    x.quadraticCurveTo(a - s * 0.74, b - s * 0.52, a - s * 0.6, b - s * 0.8);
    x.lineTo(a + s * 0.18, b - s * 0.8);
    x.quadraticCurveTo(a + s * 0.4, b - s * 0.52, a + s * 0.84, b - s * 0.46);
    x.quadraticCurveTo(a + s * 0.98, b - s * 0.4, a + s * 0.96, b - s * 0.16);
    x.fill();
    x.fillStyle = 'rgba(255,255,255,.8)';
    x.beginPath();
    x.moveTo(a - s * 0.56, b - s * 0.5);
    x.lineTo(a - s * 0.46, b - s * 0.72);
    x.lineTo(a - s * 0.2, b - s * 0.72);
    x.lineTo(a - s * 0.2, b - s * 0.5);
    x.fill();
    x.beginPath();
    x.moveTo(a - s * 0.12, b - s * 0.5);
    x.lineTo(a - s * 0.12, b - s * 0.72);
    x.lineTo(a + s * 0.14, b - s * 0.72);
    x.lineTo(a + s * 0.28, b - s * 0.5);
    x.fill();
    disc(x, a - s * 0.56, b - s * 0.14, s * 0.17, c);
    disc(x, a + s * 0.58, b - s * 0.14, s * 0.17, c);
    disc(x, a - s * 0.56, b - s * 0.14, s * 0.07, '#fff');
    disc(x, a + s * 0.58, b - s * 0.14, s * 0.07, '#fff');
  },
};
// sky colors through the day: [hour, top, bottom, darkness 0-1]
const SKY = [
  [0, '#0b1730', '#1b2b46', 1],
  [4.6, '#14233f', '#33415c', 0.9],
  [6, '#5d83b0', '#f0c39a', 0.25],
  [8, '#6fa9d8', '#dbe9ee', 0],
  [17, '#6fa9d8', '#e4ebe4', 0],
  [19.4, '#4d6791', '#ee9f68', 0.25],
  [20.8, '#1a2a4a', '#4a4f70', 0.8],
  [24, '#0b1730', '#1b2b46', 1],
];
const mix = (a, b, k) =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
const sky = t => {
  let i = 1;
  while (SKY[i][0] < t) i++;
  const a = SKY[i - 1],
    b = SKY[i],
    k = (t - a[0]) / (b[0] - a[0]);
  return [mix(a[1], b[1], k), mix(a[2], b[2], k), a[3] + (b[3] - a[3]) * k];
};

export const HS = {
  ...HS3,
  first_year() {
    wheel({
      c: 'One year',
      c2: 'in the Valley',
      at: Math.floor(((new Date().getMonth() + 1) % 12) / 3),
      seg: [
        [
          11,
          14,
          'Winter',
          [
            'Stores of acorns, seeds and dried food carry people through. Some families move lower, below the snow.',
            'Mushrooms are shredded and dried. The red winter shoots of creek dogwood are cut for baskets.',
          ],
          '#3f6f93',
          'Winter',
        ],
        [
          2,
          5,
          'Spring',
          [
            'Fresh greens end a winter of stored food. Creeks run high and the deer move back uphill.',
            'Basket makers watch their plants. New shoots are what a good basket is made of.',
          ],
          '#4d7f3e',
          'Spring',
        ],
        [
          5,
          8,
          'Summer',
          [
            'Women gather seeds, berries and basket plants. A basket is a tool here: it carries seeds and water, and food is cooked in it.',
            'Dried manzanita berries become a cool cider. At the end of the season people set small fires, to clear the ground under the oaks and help the useful plants.',
          ],
          '#b0660f',
          'Summer',
        ],
        [
          8,
          11,
          'Autumn',
          [
            'Acorns fall, and black oak is the favorite. They go into tall granaries called chuckahs, lined with strong-smelling plants. One chuckah holds several hundred pounds.',
            'The flour is rinsed until the bitter taste is gone. Then it is cooked in a watertight basket with hot stones, in about twenty minutes.',
          ],
          '#8f3f22',
          'Autumn',
        ],
      ],
    });
    A.note(
      'From the park’s pages on Native plant use, which describe Miwok and Paiute ways of living here. Families differed. Tribal members still burn, prune, plant and gather black oak in the park today.',
    );
  },
  first_trade() {
    let k = 'acorn',
      P = [];
    const r = rng(12),
      N = 64;
    env.TR && A.map();
    const T = env.TR;
    T.set({
      mask: false,
      relief: 0.35,
      labels: [
        ['Yosemite Valley', 29.5, 50.6],
        ['Tuolumne Meadows', 48.4, 36.4],
        ['To Mono Lake', 60.4, 38.7],
        ['The foothills', 5, 56.6],
      ],
    });
    T.view([33, 46.5, innerWidth < 900 ? 78 : 63, 196, 42]); // the whole way, from the foothills to Mono Lake
    A.click(null);
    T.draw(x => {
      x.globalAlpha = 0.34;
      line(x, OVER.cut(1), '#ffe7b0', 86);
      x.globalAlpha = 1;
    });
    const J = Array.from({ length: N }, (_, i) => ({ f: i / N, o: (r() - 0.5) * 2.5, v: 0.85 + 0.3 * r() }));
    const place = () =>
      P.forEach((p, i) => {
        const j = J[i],
          [x, z, a] = OVER.at(j.f);
        p.x = clamp(x - Math.sin(a) * j.o, 0.3, 61.4);
        p.z = z + Math.cos(a) * j.o;
      });
    const go = q => {
      k = q;
      const g = GOODS[k];
      P = J.map(() => ({ x: 0, z: 0, s: 11, c: g[1] ? '#c2700f' : '#2f7fd0' }));
      place();
      T.points(P);
      A.read(g[0], g[2]);
    };
    A.seg(
      Object.entries(GOODS).map(([a, b]) => [a, b[0]]),
      k,
      go,
    );
    A.legend([
      { c: '#c2700f', l: 'Going east' },
      { c: '#2f7fd0', l: 'Coming west' },
    ]);
    go(k);
    if (!calm())
      loop(() => {
        const e = GOODS[k][1] ? 1 : -1;
        J.forEach(j => {
          j.f = (j.f + e * j.v * 0.0016 + 1) % 1;
        });
        place();
        T.move();
      }, 45);
    A.note(
      'The band shows a direction, not a route. Trails and camps are left off this map on purpose. From the park’s page on tools and trade.',
    );
  },
  first_now() {
    steps({
      label: 'Step through the years',
      at: 0,
      from: 0,
      to: 11,
      fl: 'Before 1849',
      tl: '2025',
      play: 5200,
      side(s, i) {
        [
          () =>
            quote(
              s,
              '… we have been present in the region for over ten thousand years.',
              'North Fork Rancheria of Mono Indians, in the park’s report “Voices of the People,” 2019',
            ),
          () =>
            num(
              s,
              'Thousands',
              'of Miwok people were killed or starved during the gold rush, by the park’s own account',
            ),
          () =>
            num(
              s,
              '400 to 600',
              'bushels of acorns found and burned in the Valley, as Lafayette Bunnell of the battalion guessed',
            ),
          () => num(s, '6 of 7', 'of today’s associated tribes had ancestors who signed'),
          () => fig(s, 'council'),
          () =>
            quote(
              s,
              'This valley was not given to us by our fathers for a day, or a year, but for all time.',
              'From the petition of Native residents to the president and Congress, about 1891',
            ),
          () => quote(s, 'Too dirty; too much bushy.', 'To-tu-ya, looking over the meadow in July 1929'),
          () => num(s, '39 years', 'is how long this last village stood'),
          () =>
            quote(s, 'The Park Service came and burned the cabins out.', 'Deborah Tucker, in National Parks magazine'),
          () => num(s, '44 years', 'and still waiting for an answer in 2026'),
          () =>
            quote(
              s,
              'Wahhoga Village will be a place where the Indian people conduct traditional ceremonies and cultural activities.',
              'Sis Calhoun, Tribal Elder',
            ),
          () =>
            quote(
              s,
              'It will be a sanctuary for our people.',
              'Sandra Chapman, Council Chair, Southern Sierra Miwuk Nation, December 2025',
            ),
        ][i]();
      },
      ev: [
        [
          0,
          'Before',
          'Home',
          'Families move with the seasons between the Valley, the high country and the foothills. Seven tribes trace their ancestors to this land.',
        ],
        [1, '1849', 'The gold rush', 'Miners pour into the foothills. They take the rivers, the game and the land.'],
        [
          2,
          'March 1851',
          'Soldiers in the Valley',
          'A state militia called the Mariposa Battalion comes to remove the people. It burns their homes and their food for the winter.',
        ],
        [
          3,
          '1851',
          'Promises on paper',
          'Tribes in California sign treaties that promise them land. The Senate never ratifies them.',
        ],
        [
          4,
          '1850s on',
          'Coming home',
          'Families return. They live and work in a valley that is filling with hotels and tourists.',
        ],
        [
          5,
          'About 1891',
          'A letter to Washington',
          'Native residents ask the president and Congress for a fair hearing. The petition describes a valley fenced, plowed and grazed until their food plants are gone.',
        ],
        [
          6,
          '1929',
          'To-tu-ya comes back',
          'She was driven out as a girl in 1851. She returned 78 years later, when she was known as Maria Lebrado. She noticed at once that the open meadows were filling with brush. Writers called her “the last survivor.” Her people had not vanished.',
        ],
        [
          7,
          '1930',
          'A new village',
          'The government moves Native families into small cabins at Wahhoga. People had lived on that spot more than two thousand years before.',
        ],
        [
          8,
          '1969',
          'The last houses burn',
          'Families had to leave as their park jobs ended. In 1969 the last ones were gone, and the empty houses were burned.',
        ],
        [
          9,
          '1982',
          'Asking to be recognized',
          'The Southern Sierra Miwuk Nation petitions the federal government. In 2018 the government proposes to say no. The nation answers with more evidence.',
        ],
        [
          10,
          '2018',
          'Wahhoga again',
          'The park and the nation sign a 30-year agreement to bring the village back. In 2025 the first ceremony is held in the new roundhouse.',
        ],
        [
          11,
          'December 2025',
          'Land and fire',
          'About 900 acres at Henness Ridge, beside the park, are returned to the Southern Sierra Miwuk Nation. In the same month a cultural burning program called Little Fires lights its first fire in the park.',
        ],
      ],
    });
    A.note('The dots are evenly spaced so that you can choose them. The years between them are not equal.');
  },

  pic_stereo: () => stereo(['studio', 'nevada', 'cav']),
  pic_gallery: () => gallery(),
  pic_law() {
    steps({
      label: 'Follow the pictures east',
      from: 0,
      to: 6,
      fl: '1855',
      tl: '1865',
      play: 5200,
      side(s, i) {
        [
          () => num(s, '1857', 'Ayres’s drawings of Yosemite are shown in New York'),
          () => fig(s, 'mirror', 'Mirror Lake, made by Charles Weed on a later trip, in 1865'),
          () => fig(s, 'grizzly', 'The Grizzly Giant, Carleton Watkins, 1861'),
          () =>
            quote(
              s,
              'As specimens of the photographic art they are unequaled.',
              'The New York Times, 1862, on Watkins’s Yosemite pictures',
            ),
          () => fig(s, 'gates', 'Gates of the Yosemite, painted by Bierstadt about 1882'),
          () =>
            quote(
              s,
              '… for public use, resort, and recreation … inalienable for all time.',
              'The Yosemite Grant, signed June 30, 1864',
            ),
          () => num(s, '87 years', 'before Olmsted’s report was printed'),
        ][i]();
      },
      ev: [
        [
          0,
          '1855',
          'A tourist brings an artist',
          'James Hutchings leads the first party of tourists into the Valley. He brings Thomas Ayres to draw it. One of the drawings is printed and sold across California.',
        ],
        [
          1,
          '1859',
          'The first photographs',
          'Charles Weed carries a camera into the Valley in June. The first photograph of Yosemite comes only twenty years after photography was announced to the world.',
        ],
        [
          2,
          '1861',
          'Mules and glass',
          'Carleton Watkins has a cabinetmaker build him a giant camera. He comes back with thirty huge plates and a hundred stereo views.',
        ],
        [
          3,
          '1862',
          'New York is amazed',
          'Watkins’s pictures go on show at the Goupil gallery. The painter Albert Bierstadt sees them there and decides to go west.',
        ],
        [
          4,
          '1863',
          'The painter arrives',
          'Bierstadt camps in the Valley in August and sketches for weeks. Then he goes home to New York and paints canvases as big as walls.',
        ],
        [
          5,
          '1864',
          'A law',
          'Israel Raymond, of a steamship company, sends a letter and a set of Watkins’s pictures to Senator John Conness. The bill passes in three months. Lincoln signs it during the Civil War.',
        ],
        [
          6,
          '1865',
          'The artists are asked',
          'Frederick Law Olmsted, head of the new commission, writes to Watkins and two painters. He asks them what would spoil the scenery and what would help people enjoy it. His report was set aside for most of a century.',
        ],
      ],
    });
  },

  road_race() {
    A.tall(540);
    A.room(420);
    let h = 0,
      g;
    const say = () => {
      const a = TRIP.filter(t => h >= t.end - 0.001).map(t => t.k),
        day = h >= 18 ? 'The next day, ' : '';
      A.read(
        day + clock(h),
        h < 0.05
          ? 'Five travelers, sixty miles from the Valley. Press Play.'
          : h >= 30
            ? 'The stagecoach pulls in. Everyone is here.'
            : a.length === 4
              ? 'Greeley is lifted off his mule and put to bed without supper. The stagecoach passengers are asleep at Wawona.'
              : h >= 10 && h < 24
                ? 'The stagecoach has stopped for the night at Wawona. Greeley is still riding.'
                : a.length >= 3
                  ? 'Three have arrived. Two are on the road.'
                  : a.length
                    ? `${a.length === 1 ? 'One has' : 'Two have'} arrived.`
                    : 'All five are on the road.',
      );
    };
    A.pane(q => {
      g = canvas(
        q,
        (x, W, Hh) => {
          const t = (6 + h) % 24,
            [a, b, n] = sky(t),
            top = Math.max(170, Hh * 0.3),
            L = clamp(W * 0.27, W < 620 ? 154 : 132, 290),
            R = W - clamp(W * 0.09, 40, 96),
            lh = (Hh - top - 8) / 5,
            s = clamp(Math.min(lh * 0.44, W * 0.032), 13, 34);
          const G = x.createLinearGradient(0, 0, 0, top);
          G.addColorStop(0, a);
          G.addColorStop(1, b);
          x.fillStyle = G;
          x.fillRect(0, 0, W, top + 2);
          if (n > 0.3) {
            const r = rng(5);
            x.fillStyle = '#fff';
            for (let i = 0; i < 90; i++) {
              x.globalAlpha = n * r() * 0.9;
              x.fillRect(r() * W, r() * top * 0.8, 1.6, 1.6);
            }
            x.globalAlpha = 1;
          }
          const day = t >= 5.6 && t <= 19.6,
            p = day ? (t - 5.6) / 14 : ((t + 24 - 19.6) % 24) / 10;
          disc(
            x,
            W * 0.08 + p * W * 0.84,
            top * (1.05 - Math.sin(p * Math.PI) * 0.85),
            day ? 17 : 13,
            day ? '#ffe08a' : '#eef1ea',
          );
          // the skyline of the Valley, waiting on the right
          const far = mix('#7f969d', '#17233a', n),
            near = mix('#4c665b', '#0e1a24', n);
          x.fillStyle = far;
          x.beginPath();
          x.moveTo(0, top);
          x.lineTo(0, top * 0.86);
          x.quadraticCurveTo(W * 0.3, top * 0.72, W * 0.55, top * 0.8);
          x.lineTo(W * 0.68, top * 0.72);
          x.lineTo(W * 0.7, top * 0.42);
          x.lineTo(W * 0.755, top * 0.4);
          x.lineTo(W * 0.79, top * 0.72);
          x.lineTo(W * 0.845, top * 0.7);
          x.lineTo(W * 0.853, top * 0.36);
          x.quadraticCurveTo(W * 0.89, top * 0.22, W * 0.915, top * 0.42);
          x.quadraticCurveTo(W * 0.94, top * 0.66, W * 0.985, top * 0.7);
          x.lineTo(W, top * 0.68);
          x.lineTo(W, top);
          x.fill();
          x.fillStyle = near;
          const r = rng(9);
          for (let i = 0; i < 70; i++) {
            const u = (i / 70) * W + r() * 9,
              e = top * (0.07 + 0.12 * r()) * (u > W * 0.6 ? 1.1 : 0.8);
            x.beginPath();
            x.moveTo(u - e * 0.24, top + 1);
            x.lineTo(u, top - e);
            x.lineTo(u + e * 0.24, top + 1);
            x.fill();
          }
          const pn = css('--panel'),
            ink = css('--ink'),
            mut = css('--mut');
          x.fillStyle = pn;
          x.fillRect(0, top, W, Hh - top);
          TRIP.forEach((d, i) => {
            const y = top + lh * (i + 1) - lh * 0.16,
              f = clamp(d.at(Math.min(h, d.end)), 0, 1),
              px = L + f * (R - L),
              done = h >= d.end - 0.001,
              c = css(i === 0 ? '--c2' : '--hi');
            x.strokeStyle = css('--line');
            x.lineWidth = 5;
            x.lineCap = 'round';
            x.beginPath();
            x.moveTo(L, y + 4);
            x.lineTo(R, y + 4);
            x.stroke();
            x.strokeStyle = c;
            x.globalAlpha = 0.55;
            x.beginPath();
            x.moveTo(L, y + 4);
            x.lineTo(px, y + 4);
            x.stroke();
            x.globalAlpha = 1;
            const nar = W < 620;
            words(x, d.y, 14, y - (nar ? 20 : 18), {
              s: nar ? 17 : 20,
              w: 700,
              f: "'National Park',sans-serif",
              c: ink,
            });
            if (nar) {
              x.font = "600 15px 'Source Sans 3'";
              words(x, d.l.replace('By train, then ', 'Train, '), 14, y + 1, { s: 15, w: 500, c: mut });
            } else words(x, d.l, 14, y + 4, { s: 16, w: 500, c: mut });
            const k = i === 2 || i === 3 ? (h < 2.4 ? 'train' : i === 2 ? 'coach' : 'bus') : d.k;
            RIDE[k](x, Math.min(px, R - s * 0.2), y + 1, s, ink);
            if (done) {
              const q = clock(d.end) + (d.end > 18 ? (d.end >= 24 ? ', next day' : '') : '');
              words(x, q, Math.min(px, R) - s * 1.9, y - s * 0.5, { s: nar ? 15 : 17, w: 650, a: 'right', c });
            } else if (d.k === 'coach' && h >= 10 && h < 24)
              words(x, 'asleep at Wawona', px + s * 1.8, y - s * 0.4, { s: 15, w: 500, c: mut });
          });
        },
        { 'aria-label': 'Five travelers racing sixty miles to Yosemite Valley' },
      );
    }, 'game');
    A.slider({
      min: 0,
      max: 30,
      step: 0.1,
      v: 0,
      label: 'Hours on the road',
      play: 42,
      f: v => clock(v),
      on: v => {
        h = v;
        say();
        g && g.redraw();
      },
    });
    A.note(
      'Sources: Greeley’s letters (1859), S. Sargent, Wawona’s Yesterdays (1961), park reports, and our own estimate for a car. The distances are evened out to 60 miles. Real routes ran from 54 to 92 miles.',
    );
    A.table(
      ['Year', 'How', 'Arrives', 'Hours'],
      TRIP.map(t => [t.y, t.l + '. ' + t.n, clock(t.end) + (t.end >= 24 ? ' (next day)' : ''), t.end]),
    );
  },
  road_tioga() {
    const T = env.TR,
      D = env.D,
      R = along(
        D.lines.tioga
          .flatMap(l => {
            const o = [];
            for (let i = 0; i < l.length; i += 2) o.push([l[i], l[i + 1]]);
            return o;
          })
          .filter(p => p[0] < 61.6),
      ),
      r = rng(4),
      J = Array.from({ length: 34 }, (_, i) => ({
        f: -r() * 0.03,
        o: (r() - 0.5) * 1.1,
        c: i < 25 ? '#f0a63a' : '#5aa9e6',
      }));
    let day = 0,
      ins;
    A.map();
    T.set({
      relief: 0.25,
      mask: false,
      labels: [
        ['Crane Flat', 6.85, 47.58],
        ['White Wolf', 24.4, 36.4],
        ['Tenaya Lake', 41, 41],
        ['Tuolumne Meadows', 48.4, 36.1],
        ['Tioga Pass', 59, 32.65],
        ['To the mine', 61.2, 29.4],
      ],
    });
    T.view([34, 41.5, innerWidth < 900 ? 70 : 56, 188, 42]); // the whole road
    A.click(null);
    const prof = Array.from({ length: 120 }, (_, i) => {
      const p = R.at(i / 119);
      return T.h(p[0], p[1]) * 3.28084;
    });
    const pts = J.map(j => ({ x: 0, z: 0, s: 8, c: j.c }));
    const go = v => {
      day = v;
      const f = v / 130;
      T.draw(x => {
        line(x, R.cut(1), 'rgba(255,255,255,.38)', 5);
        if (v) line(x, R.cut(f), '#ffb02e', 10);
      });
      pts.forEach((p, i) => {
        const [x, z, a] = R.at(clamp(f + J[i].f + 0.008, 0, 1));
        p.x = x - Math.sin(a) * J[i].o * 0.5;
        p.z = z + Math.cos(a) * J[i].o * 0.5;
      });
      if (!T.pd) T.points(pts);
      else T.move();
      const d = new Date(1883, 3, 27 + v),
        mi = 56.5 * f;
      A.read(
        v ? `${mi < 56 ? mi.toFixed(0) : '56½'} miles of road` : 'April 27, 1883',
        v >= 130
          ? 'Done on September 4. It cost about $62,000. The mine closed in the summer of 1884.'
          : v
            ? `${d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}, day ${v}. The road must grow by about 765 yards every day.`
            : 'About 340 workers begin. Each dot is ten people.',
      );
      ins && ins();
    };
    A.slider({ min: 0, max: 130, v: 0, label: 'Days of work', play: 75, on: go });
    A.legend([
      { c: '#f0a63a', l: 'About 250 Chinese workers' },
      { c: '#5aa9e6', l: 'About 90 European American workers' },
    ]);
    A.inset(h => {
      ins = () => {
        h.textContent = '';
        const W = h.clientWidth - 20,
          Hh = h.clientHeight - 20,
          s = S(
            'svg',
            { width: W, height: Hh, class: 'cht', role: 'img', 'aria-label': 'How high the road climbs' },
            h,
          ),
          Y = v => Hh - 24 - ((v - 3500) / 7000) * (Hh - 60),
          X = i => 4 + (i / 119) * (W - 8);
        S('text', { x: 2, y: 14, class: 'dl' }, s, 'How high the road climbs');
        S(
          'path',
          {
            d:
              'M' +
              prof.map((v, i) => `${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('L') +
              `L${X(119)} ${Hh - 24}L${X(0)} ${Hh - 24}Z`,
            fill: 'var(--c2)',
            opacity: 0.35,
          },
          s,
        );
        const i = Math.round((day / 130) * 119);
        S(
          'circle',
          { cx: X(i), cy: Y(prof[i]), r: 7, fill: 'var(--c2)', stroke: 'var(--panel)', 'stroke-width': 2 },
          s,
        );
        S('text', { x: 2, y: Hh - 6 }, s, 'Foothills');
        S('text', { x: W - 2, y: Hh - 6, 'text-anchor': 'end' }, s, `Pass, 9,943 feet`);
      };
      ins();
    });
    A.note(
      'Dates from the road engineer’s report. A steady pace is assumed. The line follows today’s road, which differs from the 1883 road in places.',
    );
  },
  road_who() {
    steps({
      label: 'Step through the story',
      from: 0,
      to: 7,
      fl: '1869',
      tl: '2019',
      play: 5200,
      side(s, i) {
        [
          () =>
            quote(
              s,
              'He had names for all his horses, and they all knew their name.',
              'Ben C. Truman on George Monroe, Overland Monthly, 1903',
            ),
          () => crowd(s, [[300, '--c2', 'workers at the peak, in two camps']]),
          () => num(s, '1882', 'Congress bars Chinese workers from entering the United States'),
          () =>
            crowd(s, [
              [250, '--c2', 'Chinese workers'],
              [90, '--c1', 'European American workers'],
            ]),
          () => num(s, '47 years', 'in the kitchen of one hotel'),
          () =>
            quote(
              s,
              'I shall not forget that dinner; … soup, trout, chops, fried potatoes, string beans, fresh bread, hot apple pie, cheese and coffee.',
              'Robert Sterling Yard, on a meal by Tie Sing, 1916',
            ),
          () => num(s, 'All', 'Chinese employees of the hotel dismissed at once'),
          () => num(s, '10,552 feet', 'is the height of Sing Peak, on the park’s southern edge'),
        ][i]();
      },
      ev: [
        [
          0,
          '1869',
          'The best driver on the road',
          'George Monroe was born to free Black parents in Georgia and came west as a boy. He drove stagecoaches to Yosemite until 1886 and never had an accident. Three presidents rode behind him: Grant, Hayes and Garfield.',
        ],
        [
          1,
          '1874–75',
          'The Wawona Road',
          'Crews of mostly Chinese workers cut 23 miles of mountain road in four and a half months, with hand tools and blasting powder. The first stage came through before they had finished.',
        ],
        [2, '1882', 'A law against them', 'The men already here go on working, with fewer and fewer rights.'],
        [
          3,
          '1883',
          'The Tioga Road',
          'They build 56½ miles across the top of the Sierra in 130 days. Today it is one of the most loved drives in the country.',
        ],
        [
          4,
          '1886',
          'Ah You takes the kitchen',
          'He becomes head chef at the Wawona Hotel. He cooks for Presidents Harrison and Theodore Roosevelt and is famous for his pies.',
        ],
        [
          5,
          '1915',
          'The dinner that sold the parks',
          'Tie Sing, chef for the government’s mapmakers, cooks for a party of powerful guests in the high Sierra. Stephen Mather wants them to support a National Park Service. The next year they get one.',
        ],
        [
          6,
          '1933',
          'Sent away',
          'A new owner takes over the Wawona Hotel and dismisses every Chinese employee, Ah You among them.',
        ],
        [
          7,
          '2019',
          'Told at last',
          'The Chinese laundry building in Wawona, built in 1917, is restored to tell this story. Every summer people walk to the peak that carries Tie Sing’s name.',
        ],
      ],
    });
    A.note(
      'Evenly spaced so that you can choose a dot. From the park’s pages on Chinese history and on George Monroe, and from S. Sargent, Wawona’s Yesterdays (1961).',
    );
  },

  army_stereo: () => stereo(['cav']),
  army_sheep() {
    const T = env.TR,
      D = env.D,
      r = rng(21),
      N = 120,
      B = (() => {
        const b = D.bnd[0],
          o = [];
        for (let i = 0; i < b.length; i += 2) o.push([b[i] / 1000, b[i + 1] / 1000]);
        return o;
      })();
    A.map();
    T.set({
      relief: 0.45,
      labels: [
        ['Tuolumne Meadows', 48.4, 36.1],
        ['Yosemite Valley', 26.5, 51.7],
        ['Wawona', 22.8, 73.3],
        ['Hetch Hetchy', 17, 27.7],
      ],
    });
    T.view([33, 38, 88, 184, 48]);
    A.click(null);
    // one invented patrol: camp in the north, flock over the northwest line, herder over the southeast line
    const camp = [31, 17.5],
      sheepWay = along([camp, [27, 13], [22.5, 10.2], [17.5, 9.6]]),
      manWay = along([camp, [36, 24], [43, 31], [48.4, 36.2], [52, 43], [49.5, 52], [49, 60], [49.2, 68.5]]),
      patrol = along([[48.4, 36.1], [44.4, 32.2], [38, 26], camp]),
      back = along([
        [49.2, 68.5],
        [56, 61],
        [57, 52],
        [51, 44],
        [44, 33],
        [33, 22],
        [25, 14.5],
      ]);
    const J = Array.from({ length: N }, () => ({
      a: r() * 6.28,
      d: Math.sqrt(r()) * 1.7,
      x: (r() - 0.5) * 15,
      z: (r() - 0.5) * 8,
    }));
    const pts = [
      ...J.map(() => ({ x: 0, z: 0, s: 6, c: '#fbf7ea', n: 'Sheep' })),
      ...Array.from({ length: 6 }, () => ({ x: 0, z: 0, s: 10, c: '#4aa3ff', n: 'Soldiers' })),
      { x: 0, z: 0, s: 16, c: '#ff8a1f', n: 'The herder' },
    ];
    const go = v => {
      const s = v / 100,
        p1 = clamp(s / 0.2, 0, 1),
        p2 = clamp((s - 0.22) / 0.4, 0, 1),
        p3 = clamp((s - 0.64) / 0.36, 0, 1),
        fl = sheepWay.at(p2),
        sp = p2 ? 0.7 + p3 * 1.5 : 1.25 - p1 * 0.55;
      J.forEach((j, i) => {
        pts[i].x = clamp(fl[0] + Math.cos(j.a) * j.d * sp + j.x * p3 * 0.8, 3, 60);
        pts[i].z = clamp(fl[1] + Math.sin(j.a) * j.d * sp + j.z * p3 * 0.8, 2, 79);
      });
      const h = p3 ? back.at(p3 * 0.86) : p2 ? manWay.at(p2) : [camp[0] + 2.6 - p1 * 1.2, camp[1] + 1.7],
        so = patrol.at(p1);
      for (let i = 0; i < 6; i++) {
        const q = pts[N + i],
          o =
            p1 < 1
              ? [so[0] + (i - 2.5) * 0.35, so[1] - (i % 2) * 0.5]
              : i < 3
                ? [fl[0] + 1.5 + i * 0.4, fl[1] + 1.3 - i * 0.5]
                : p3
                  ? [48.4 + i * 0.35 - 1.5, 36.1]
                  : [h[0] - 0.6 - (i - 3) * 0.5, h[1] - 0.7];
        q.x = o[0];
        q.z = o[1];
      }
      pts[N + 6].x = h[0];
      pts[N + 6].z = h[1];
      if (!T.pd) T.points(pts);
      else T.move();
      const w = (a, b) => A.read(a, b);
      v < 2
        ? w(
            'A flock in the high meadows',
            'About 2,400 sheep and one herder, far from any road. Each white dot is 20 sheep.',
          )
        : p1 < 1
          ? w('The patrol rides in', 'Six soldiers have followed the dust and the droppings for days.')
          : p2 < 1
            ? w(
                'Two directions',
                'Three soldiers push the flock out over the nearest line. Three more walk the herder to the far side of the park.',
              )
            : p3 < 0.5
              ? w(
                  'Now go and find them',
                  'The herder is about forty miles from the sheep, on foot. The flock begins to scatter.',
                )
              : w(
                  'A very long week',
                  'It was legal, nobody was hurt, and it cost the owner a summer’s profit. Herders began to stay away.',
                );
    };
    A.slider({ min: 0, max: 100, v: 0, label: 'Follow the patrol', play: 70, f: () => '', on: go });
    A.legend([
      { c: '#fbf7ea', l: '20 sheep' },
      { c: '#4aa3ff', l: 'A soldier' },
      { c: '#ff8a1f', l: 'The herder' },
    ]);
    A.hover(p => [p.n]);
    A.note(
      'This patrol is invented to show how the trick worked. The practice is described in Army reports and park histories. The line is today’s boundary. The park of the 1890s was larger.',
    );
  },
  army_names: () => nameMap({ only: 'a' }),
};
