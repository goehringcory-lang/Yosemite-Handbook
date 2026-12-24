// Scenes for the same ground through time, first half: the satellite years and the map of the 1890s
import { H, S, fmt, frame, hoverX, path } from './chart.js';
import { env, alive, canvas, css, clamp, headRoom, words } from './kit.js';
import { LZ, img, once, un } from './data.js';
import { firesAt, firePaths } from './stages.js';
const A = new Proxy({}, { get: (_, k) => env.A[k] });
// says whether the scene that asked is still open: use it after every wait
const MON = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  day = s => `${MON[+s.slice(0, 2) - 1]} ${+s.slice(2)}`;
const SAT = { LT05: 'Landsat 5', LE07: 'Landsat 7', LC08: 'Landsat 8', S2: 'Sentinel-2' };
// ---------- satellite summers. Each picture is stored as its difference from an average one
const pixels = im => {
  const c = H('canvas'),
    x = c.getContext('2d', { willReadFrequently: true });
  c.width = im.width;
  c.height = im.height;
  x.drawImage(im, 0, 0);
  return x.getImageData(0, 0, c.width, c.height);
};
const base = {},
  kept = new Map();
function summer(k, i) {
  const id = k + i;
  if (!kept.has(id)) {
    kept.set(
      id,
      once(async () => {
        const L = LZ('sat')[k],
          b = (base[k] = base[k] || pixels(await img(L.b))),
          d = pixels(await img(L.d[i])),
          p = b.data,
          q = d.data;
        for (let j = 0; j < q.length; j += 4) {
          q[j] = p[j] + (q[j] - 128) * 2;
          q[j + 1] = p[j + 1] + (q[j + 1] - 128) * 2;
          q[j + 2] = p[j + 2] + (q[j + 2] - 128) * 2;
        }
        const c = H('canvas');
        c.width = d.width;
        c.height = d.height;
        c.getContext('2d').putImageData(d, 0, 0);
        return c;
      }),
    );
    if (kept.size > 6) kept.delete(kept.keys().next().value);
  }
  return kept.get(id)();
}
// fires of one year inside the park, largest first, and the middle of a fire in kilometers
const burned = y =>
  env.D.fire.f
    .map((f, i) => [f, i])
    .filter(([f]) => f[0] === y && f[3] > 40 && f[5])
    .sort((a, b) => b[0][3] - a[0][3]);
const middle = f => {
  const r = f[4].reduce((a, b) => (b.length > a.length ? b : a));
  let x = r[0],
    y = r[1],
    sx = x,
    sy = y,
    n = 1;
  for (let i = 2; i < r.length; i += 2) {
    x += r[i];
    y += r[i + 1];
    sx += x;
    sy += y;
    n++;
  }
  return [sx / n / 50, 81 - sy / n / 50];
};
const acres = f => fmt(Math.round((f[3] * 2.471) / 10) * 10);
const edge = (x, i, c, w) => {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.stroke(firePaths()[i]);
};
// what to look for in some of the pictures
const LOOK = {
  1984: 'The first summer in the satellite record. Notice the dark forest west of Yosemite Valley.',
  1990: 'Two August fires, A-Rock and Steamboat, burned the hills west of Yosemite Valley.',
  1996: 'The Ackerson Fire was Yosemite’s largest until 2013. The satellite passed overhead while it still smoked.',
  1998: 'After a deep winter, the highest summits remain white at the end of August.',
  2009: 'The Big Meadow Fire began as a prescribed burn that escaped containment. Its smoke is visible here.',
  2013: 'The Rim Fire burns here one week after ignition. The pale blue haze is its smoke.',
  2014: 'One year after the Rim Fire, the burn scar covers the park’s northwest corner.',
  2015: 'In the fourth year of severe drought, almost no snow remains on the high peaks.',
  2017: 'Smoke spreads a blue haze across the south while deep snow from winter lingers in the high country.',
  2018: 'The Ferguson Fire reached the park’s western edge this summer.',
  2022: 'The Washburn Fire burned to the Mariposa Grove in July, and the Red Fire is still burning.',
  2023: 'In late August, the high country remains white after the deepest snowpack in decades.',
  2026: 'The most recent summer image in the series.',
};
const FOLLOW = {
  f: [
    { c: '#3f7f4a', l: 'Living vegetation' },
    { c: '#8c2f25', l: 'Fresh burn' },
    { c: '#c79a86', l: 'Bare rock and dry ground' },
    { c: '#4fc6e8', l: 'Snow and ice' },
  ],
  n: [],
};
// ---------- how strongly plants showed up in each quarter-mile square
let GR;
const plants = async () => {
  if (GR) return GR;
  const g = LZ('green'),
    d = new Int8Array((await un(g.d)).buffer),
    b = await un(g.bare),
    v = new Uint8Array(d.length);
  for (let i = 0; i < d.length; i += g.n)
    for (let k = 0, s = 0; k < g.n; k++) {
      s += d[i + k];
      v[i + k] = s;
    }
  return (GR = {
    ...g,
    at(x, z) {
      const i = clamp(Math.floor(z / g.cell), 0, g.h - 1) * g.w + clamp(Math.floor(x / g.cell), 0, g.w - 1);
      return (b[i >> 3] >> (7 - (i & 7))) & 1 ? null : [...v.subarray(i * g.n, (i + 1) * g.n)];
    },
  });
};
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
// the story of one square: what fire took, and how long the green took to come back
export function story(ys, v, F) {
  const o = [];
  F.forEach((f, q) => {
    const i = ys.findIndex(y => y >= f[0]);
    if (i < 2) return;
    const b = mean(v.slice(Math.max(0, i - 3), i)),
      a = Math.min(v[i], v[i + 1] ?? 99);
    if (b - a < 9) return;
    let k = i + (v[i + 1] < v[i] ? 2 : 1);
    const nx = F[q + 1] ? F[q + 1][0] : 9999;
    while (k < ys.length && ys[k] < nx && !(v[k] >= b * 0.9 && (v[k + 1] ?? v[k]) >= b * 0.85)) k++;
    const back = k < ys.length && ys[k] < nx ? ys[k] - f[0] : null;
    o.push({ f, b: Math.round(b), a, back, cut: k < ys.length ? ys[k] : null });
  });
  return o;
}
// places worth showing first: name, what makes it interesting, and words of our own where no fire explains the change
const SPOTS = [
  { n: 'A hillside above Foresta', w: 'burned in 1990 and again in 2009', x: 15.8, z: 51 },
  { n: 'Below Clouds Rest', w: 'the Meadow Fire of 2014', x: 39, z: 48.6 },
  { n: 'Near Miguel Meadow', w: 'two fires, slow recovery', x: 6.6, z: 28.2 },
  { n: 'Near Bald Mountain', w: 'the same two fires, fast recovery', x: 13.4, z: 38.2 },
  { n: 'Illilouette Creek', w: 'where lightning fires are allowed to burn', x: 33, z: 58.2 },
  { n: 'Beside the Mariposa Grove', w: 'the Washburn Fire of 2022', x: 27.8, z: 74.6 },
  {
    n: 'Forest near the Merced Grove',
    w: 'no fire, but look at 2016',
    x: 9,
    z: 49.8,
    s: 'No fire is on record here. Between the summers of 2015 and 2016, the vegetation index dropped from 72 to 54 after four years of drought weakened trees and bark beetles killed pines across the Sierra Nevada.',
  },
  {
    n: 'Basket Dome',
    w: 'a climb of more than 30 years',
    x: 33.4,
    z: 47.8,
    s: 'A lightning fire burned here in 1981, just before the record begins. The vegetation index rose from 8 in 1984 to 49 in 2015, taking more than 30 years on thin soil over granite.',
  },
  { n: 'South of Grant Lakes', w: '42 quiet years', x: 32.2, z: 35.8 },
];
const near = (x, z) => {
  const p = env.D.places
    .map(p => [Math.hypot(p[2] / 1000 - x, 81 - p[3] / 1000 - z), p[0]])
    .sort((a, b) => a[0] - b[0])[0];
  return p[0] < 0.5 ? p[1] : `${p[0] < 1.6 ? 'Near' : (p[0] * 0.6214).toFixed(1) + ' miles from'} ${p[1]}`;
};

// ---------- things to find on the old map: clue, hint, km place, how close counts, the story, where the camera goes to show
// it, and how far north of the place its name stands (km)
const FIND = [
  [
    'Yosemite Valley lay outside the national park when this map was drawn. Find the boundary that surrounded it.',
    'Look for a dashed line boxing in Yosemite Valley.',
    27.8,
    47.6,
    1.6,
    'The state park boundary',
    'From 1864 to 1906, California managed Yosemite Valley, so the 1890 national park surrounded it like a doughnut. US Army soldiers guarded one side of this line while a state guardian oversaw the other.',
    [28.3, 49.2, 17, 180, 74],
  ],
  [
    'Find the hotels and stores of the 1890s village.',
    'Follow the Merced River to the widest part of the valley floor and look for a row of small black squares beside a bridge.',
    29.05,
    50.8,
    1,
    'The Old Village',
    'Each black square marks a building. Hotels, stores, the chapel, and the saloon stood on the damp, shaded south side until the village relocated to the sunny north side in the 1920s.',
    [29.4, 50.4, 8, 180, 76],
  ],
  [
    'Find the reflective lake that managers tried to preserve.',
    'Look for a small blue lake in the canyon below Half Dome.',
    32.7,
    50,
    0.9,
    'Mirror Lake',
    'Because visitors prized its reflection, workers built a low dam in 1889 and dredged sand for decades. Dredging ended in the summer of 1971, and the lake is now naturally filling in to become a meadow.',
    [32.7, 50, 8, 180, 76],
  ],
  [
    'A mining company built a road through the high country in 1883. Find where it crosses the largest meadow.',
    'Two parallel thin lines mark a wagon road. Look in the northeast.',
    47.8,
    36.6,
    1.7,
    'The mining road',
    'Built to reach a silver mine that never shipped ore, the Great Sierra Wagon Road was already deteriorating when this map was drawn. Today it is the Tioga Road.',
    [48.5, 36.4, 12, 180, 74],
  ],
  [
    'Find cold water that fizzes naturally.',
    'Look on the north side of Tuolumne Meadows.',
    49.9,
    36.2,
    0.8,
    'Soda Springs',
    'Carbon dioxide bubbles up through the granite here, though its exact source remains uncertain. John Muir and Robert Underwood Johnson camped nearby in 1889 and discussed creating a national park.',
    [49.9, 36.3, 8, 180, 76],
  ],
  [
    'The mapmaker misspelled a dome’s name. Find it.',
    'Look for the prominent dome at the east end of Tuolumne Meadows.',
    51.9,
    35.7,
    1,
    '“Lambert Dome”',
    'The correct name is Lembert, honoring John Lembert, who homesteaded in Tuolumne Meadows in 1885 and sold butterflies to museums. Once printed on a government map, a misspelling is hard to erase.',
    [51.5, 35.9, 8, 180, 76],
    0.35, // the misspelled name on the map stays in sight
  ],
  [
    'Find the glacier that has lost the most ice since this map was drawn.',
    'Look on the park’s highest mountain for blue contour lines curving across white.',
    57.5,
    51.3,
    1.5,
    'Lyell Glacier',
    'On this map, ice forms one broad sheet across the head of the canyon. Only two small patches remain, and they no longer creep downhill.',
    [57.4, 51.2, 8, 180, 72],
  ],
  [
    'Find a grove of trees enclosed in its own box on the map.',
    'Look in the far south. The box contains words rather than tree symbols.',
    27.2,
    75.4,
    1.8,
    'Mariposa Grove',
    'In 1864, Congress granted the Mariposa Grove of giant sequoias to California along with Yosemite Valley, creating a two-part reserve 15 miles apart before any national park existed.',
    [27.2, 75.2, 11, 180, 74],
  ],
  [
    'Find a settlement divided by the original park boundary.',
    'Look along the South Fork of the Merced River on the way to the giant sequoias.',
    22.9,
    73.3,
    1.5,
    'Wawona',
    'The original park boundary ran straight through Wawona. The hotel and its meadows remained outside Yosemite until 1932, when 8,785 acres of the Wawona basin joined the park.',
    [23.2, 73, 12, 180, 74],
  ],
];
// ---------- mapping with a board and a straight edge: two summits to stand on, four peaks to place
const STAND = [
  { n: 'Mount Hoffmann', x: 36.54, z: 39.28 },
  { n: 'Sentinel Dome', x: 29.73, z: 52.77 },
];
const PEAK = [
  { n: 'Half Dome', x: 34.23, z: 50.52, m: [24, 34, 48, 58] },
  { n: 'Mount Starr King', x: 35.55, z: 55.18, m: [24, 36, 48, 60] },
  { n: 'Mount Clark', x: 43.38, z: 56.1, m: [24, 36, 48, 60] },
  { n: 'Mount Conness', x: 53.58, z: 26.33, m: [24, 22, 60, 58] },
];
// ground height in meters, smooth between grid points
const bil = (g, a, b) => {
  const i = clamp(Math.floor(a), 0, g.w - 2),
    j = clamp(Math.floor(b), 0, g.h - 2),
    u = clamp(a - i, 0, 1),
    v = clamp(b - j, 0, 1),
    k = j * g.w + i;
  return (g.e[k] * (1 - u) + g.e[k + 1] * u) * (1 - v) + (g.e[k + g.w] * (1 - u) + g.e[k + g.w + 1] * u) * v;
};
export const ground = (x, z) =>
  x > 21.1 && x < 38.9 && z > 44.1 && z < 55.9
    ? bil(env.D.V, (x - 21) / 0.03 - 0.5, (z - 44) / 0.03 - 0.5)
    : bil(env.D.G.dem, x / 0.12 - 0.5, z / 0.12 - 0.5);
// everything seen from one spot: for each direction, the ridges from near to far as [angle, distance]
function around(s, n = 3600) {
  if (s.see) return s.see;
  const e = ground(s.x, s.z) + 4,
    o = [];
  for (let c = 0; c < n; c++) {
    const a = (c / n) * 2 * Math.PI,
      sx = Math.sin(a),
      sz = -Math.cos(a),
      q = [];
    let m = -9;
    for (let d = 0.12; d < 46; d += 0.045 + d * 0.006) {
      const x = s.x + sx * d,
        z = s.z + sz * d;
      if (x < 0.2 || x > 61.6 || z < 0.2 || z > 80.6) break;
      const t = (ground(x, z) - e) / (d * 1000) - d / 12740;
      if (t > m) {
        m = t;
        q.push([t, d]);
      }
    }
    o.push(q);
  }
  return (s.see = o);
}
const bearing = (a, b) => ((Math.atan2(b.x - a.x, a.z - b.z) * 180) / Math.PI + 360) % 360;
const lerp = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

export const T2 = {
  sat_years() {
    const T = env.TR,
      live = alive(),
      L = LZ('sat'),
      ys = L.years;
    let k = 'f',
      i = ys.length - 1,
      on = false,
      n = 0,
      line = true;
    A.map();
    T.set({ mask: false });
    T.view('park');
    const mark = () => {
      const B = line ? burned(ys[i]) : [];
      T.draw(x =>
        B.forEach(([, j]) => {
          edge(x, j, 'rgba(10,20,22,.6)', 5);
          edge(x, j, '#fff', 2.2);
        }),
      );
      T.label(
        B.filter(([f]) => f[3] > 300)
          .slice(0, 3)
          .map(([f]) => [(f[1] || 'Unnamed') + ' Fire', ...middle(f), 200, 'tag']),
      );
    };
    const go = async v => {
      i = v;
      const y = ys[v],
        B = burned(y)[0],
        t = ++n,
        d = L.dates[v];
      A.read(
        String(y),
        LOOK[y] ||
          (B ? `Largest fire in the park: ${B[0][1] || 'unnamed'}, ${acres(B[0])} acres` : 'No large fire in the park'),
      );
      A.note(
        `Captured ${day(d[1])}, ${y}, by ${SAT[d[0]]}. Colors are matched across years, so small year-to-year shifts may not indicate real change.`,
      );
      const c = await summer(k, v);
      if (!live() || t !== n) return;
      T.paint('sat', c);
      if (!on) {
        on = true;
        T.set({ a: 'sat', mask: false });
      }
      mark();
      if (v < ys.length - 1) summer(k, v + 1);
    };
    A.slider({ min: 0, max: ys.length - 1, v: 0, label: 'Summer', ticks: ys.map(String), play: 850, on: go });
    A.seg(
      [
        ['f', 'Burns and snow'],
        ['n', 'Natural color'],
      ],
      k,
      v => {
        k = v;
        A.legend(FOLLOW[k]);
        go(i);
      },
    );
    A.seg(
      [
        [1, 'Fire lines'],
        [0, 'No lines'],
      ],
      1,
      v => {
        line = !!v;
        mark();
      },
    );
    A.legend(FOLLOW.f);
    A.click(q => A.place(q));
    A.table(
      ['Summer', 'Image date', 'Satellite', 'Largest fire in the park', 'Acres in the park'],
      ys.map((y, j) => {
        const b = burned(y)[0];
        return [
          y,
          day(L.dates[j][1]),
          SAT[L.dates[j][0]],
          b ? b[0][1] || 'unnamed' : 'none over 100 acres',
          b ? Math.round(b[0][3] * 2.471) : null,
        ];
      }),
    );
  },

  async sat_spot() {
    A.tall(500);
    const T = env.TR,
      live = alive(),
      ys = LZ('sat').years;
    A.map();
    T.set({ mask: false });
    T.view('park');
    const G = await plants();
    if (!live()) return;
    const go = q => {
      const v = G.at(q.x, q.z),
        F = firesAt(q.x, q.z)
          .filter(f => f[0] >= 1984)
          .sort((a, b) => a[0] - b[0]),
        R = v ? story(ys, v, F) : [];
      T.points([{ x: q.x, z: q.z, c: '#ff3f6c', s: 16 }]);
      const all = env.D.fire.f;
      T.draw(x =>
        F.forEach(f => {
          const j = all.indexOf(f);
          edge(x, j, 'rgba(10,20,22,.55)', 5);
          edge(x, j, '#ffb347', 2.4);
        }),
      );
      T.label(F.map(f => [`${f[1]} ${f[0]}`, ...middle(f), 200, 'tag']));
      const say = !v
        ? 'Mostly bare rock or water, with too little vegetation for the signal to be meaningful.'
        : R.length
          ? R.slice(-2)
              .map(
                r =>
                  `The ${r.f[1]} Fire of ${r.f[0]} dropped the index from ${r.b} to ${r.a}. ${r.back ? `It took ${r.back} years to regain most of that cover.` : r.cut ? `It had not yet recovered when it burned again in ${r.cut}.` : `It has not yet recovered.`}`,
              )
              .join(' ')
          : `${F.length ? 'Fire passed through and barely changed the index.' : 'No mapped fire since 1984.'} The vegetation index ${(d => (Math.abs(d) < 4 ? 'remains near where it began' : d > 0 ? 'is higher than where it began' : 'is lower than where it began'))(mean(v.slice(-4)) - mean(v.slice(0, 4)))}.`;
      A.read(q.n || near(q.x, q.z), q.s || say);
      A.inset(h => {
        h.classList.add('wide');
        h.textContent = '';
        if (!v) return H('p', { class: 'empty' }, h, 'No data line for bare rock or water.');
        const f = frame(h, {
          x: [1983.5, 2026.5],
          y: [0, 94],
          yt: [0, 20, 40, 60, 80],
          yl: 'Vegetation index, 0 to 80',
          xt: [1985, 1995, 2005, 2015, 2025],
          m: { l: 36, r: 12, t: 28, b: 26 },
          label: 'Vegetation index each summer',
        });
        let end = -99,
          row = 0;
        F.forEach(e => {
          const x = f.X(e[0]);
          S(
            'line',
            {
              x1: x,
              x2: x,
              y1: f.m.t,
              y2: f.H - f.m.b,
              stroke: css('--c2'),
              'stroke-width': 2.5,
              'stroke-dasharray': '5 4',
            },
            f.g,
          );
          const r = x > f.W * 0.68,
            wide = `${e[1]} ${e[0]}`.length * 7.8 + 6,
            from = r ? x - wide : x;
          row = from < end ? row + 1 : 0;
          end = Math.max(end, from + wide);
          S(
            'text',
            { x: x + (r ? -6 : 6), y: f.m.t + 13 + row * 18, 'text-anchor': r ? 'end' : 'start', class: 'halo dl' },
            f.g,
            `${e[1]} ${e[0]}`,
          );
        });
        S(
          'path',
          {
            d: path(ys.map((y, i) => [f.X(y), f.Y(v[i])])),
            fill: 'none',
            stroke: css('--c4'),
            'stroke-width': 3,
            'stroke-linejoin': 'round',
          },
          f.g,
        );
        ys.forEach((y, i) =>
          S(
            'circle',
            { cx: f.X(y), cy: f.Y(v[i]), r: 3.4, fill: css('--c4'), stroke: css('--panel'), 'stroke-width': 1.2 },
            f.g,
          ),
        );
        hoverX(f, ys, i => [String(ys[i]), [String(v[i]), 'vegetation index', css('--c4')]]);
      });
      if (v)
        A.table(
          ['Summer', 'Vegetation index', 'Mapped fire'],
          ys.map((y, i) => [
            y,
            v[i],
            F.filter(f => f[0] === y)
              .map(f => f[1])
              .join(', '),
          ]),
        );
    };
    // the chart covers the lower right of the picture, so the place sits above and left of the middle
    const look = (s, now) => T.view([s.x + 1.6, s.z + 3.4, 24, 190, 46], now);
    A.on(() => document.querySelector('#inset').classList.remove('wide'));
    A.click(go);
    A.select('Go to', [['', 'Choose a place'], ...SPOTS.map((s, i) => [i, s.n + ': ' + s.w])], '0', v => {
      if (v === '') return;
      const s = SPOTS[+v];
      look(s);
      go(s);
    });
    look(SPOTS[0], T.reduced);
    go(SPOTS[0]);
    A.note(
      'Or click any spot on the map. The index compares near-infrared and shortwave-infrared light, scaled by 100: dense forest measures 50 to 70, while a fresh burn falls near 0. Smoke or late snow can skew a single year.',
    );
  },

  async sat_two() {
    const T = env.TR,
      live = alive(),
      L = LZ('sat'),
      ys = L.years,
      at = y => ys.indexOf(y);
    let k = 'n',
      a = 2011,
      b = 2014,
      w = 0.5,
      n = 0;
    A.map();
    T.set({ mask: false });
    T.view([13, 29, 44, 196, 48]);
    A.click(q => A.place(q));
    const go = async () => {
      const t = ++n,
        [p, q] = await Promise.all([summer(k, at(a)), summer(k, at(b))]);
      if (!live() || t !== n) return;
      T.paint('satA', p);
      T.paint('satB', q);
      T.set({ a: 'satA', b: 'satB', wipe: w, mask: false });
      A.wipe(String(a), String(b));
      A.wipeAt(w);
      const d = y => `${day(L.dates[at(y)][1])}, ${y}`;
      A.read(`${a} and ${b}`, PAIR.find(p => p[0] === a && p[1] === b)?.[3] || `Left: ${d(a)}. Right: ${d(b)}.`);
      A.note(
        `Left: ${d(a)}, ${SAT[L.dates[at(a)][0]]}. Right: ${d(b)}, ${SAT[L.dates[at(b)][0]]}. Drag the map to explore.`,
      );
    };
    const PAIR = [
      [
        2011,
        2014,
        'The Rim Fire',
        'The Rim Fire burned in 2013. Follow its burn edge along the right side.',
        [13, 29, 44, 196, 48],
      ],
      [
        2015,
        2017,
        'Dry year, snowy year',
        'The left image was captured in July, the right one four weeks later in the season, yet the later summer still holds far more snow.',
        [42, 30, 46, 196, 46],
      ],
      [
        1989,
        1991,
        'Above El Portal, 1990',
        'Two fires in August 1990 burned the hills west of Yosemite Valley.',
        [17, 52, 30, 190, 48],
      ],
      [
        1984,
        2026,
        'First and last',
        'Forty-two years apart, captured by two different satellites. Look past the overall tint and trace the forest edges.',
        [31.5, 42, 92, 180, 50],
      ],
    ];
    const O = ys.map(y => [y, String(y)]);
    const sa = A.select('Left', O, a, v => {
        a = +v;
        go();
      }),
      sb = A.select('Right', O, b, v => {
        b = +v;
        go();
      });
    const g = A.seg([...PAIR.map((p, i) => [i, p[2]])], 0, i => {
      const p = PAIR[i];
      a = p[0];
      b = p[1];
      sa.value = a;
      sb.value = b;
      T.view(p[4]);
      go();
    });
    A.seg(
      [
        ['n', 'Natural color'],
        ['f', 'Burns and snow'],
      ],
      k,
      v => {
        k = v;
        A.legend(FOLLOW[k]);
        go();
      },
    );
    A.slider({
      min: 0,
      max: 100,
      v: 50,
      label: 'Slide',
      play: 55,
      on: v => {
        w = v / 100;
        T.U.uWipe.value = w;
        A.wipeAt(w);
        T.dirty = true;
      },
    });
    go();
  },

  async old_wipe() {
    const T = env.TR,
      live = alive();
    A.map();
    T.set({ mask: false });
    T.view('valley');
    A.click(q => A.place(q));
    const L = LZ('old'),
      im = await img(L.img);
    if (!live()) return;
    T.paint('old', im);
    const P = {
      v: [
        'Yosemite Valley',
        'Each small black square marks a building. The Merced River keeps the same major bends today, while the village relocated from the dense row of squares near the old bridge.',
        [29.4, 50.8, 15, 180, 62],
        [
          ['Mirror Lake', 32.7, 50, 60, 'tag'],
          ['Old Village', 29.05, 50.95, 60, 'tag'],
          ['El Capitan', 25.4, 50.2, 60, 'tag'],
        ],
      ],
      t: [
        'Tuolumne Meadows',
        'The 1890s map shows a wagon road, a few trails, and two or three buildings at Soda Springs. The campground, store, and visitor center came later.',
        [48.6, 36.6, 14, 180, 62],
        [
          ['Soda Springs', 49.9, 36.2, 60, 'tag'],
          ['Lembert Dome', 51.7, 35.7, 60, 'tag'],
        ],
      ],
      l: [
        'Mount Lyell',
        'The white fan with blue contour lines just north of the summit is the Lyell Glacier when it formed one sheet of ice. Slide the bar to compare.',
        [57.4, 51.4, 9, 180, 64],
        [['Mount Lyell', 57.25, 52.35, 60, 'tag']],
      ],
      g: [
        'Mariposa Grove and Wawona',
        'The Mariposa Grove of giant sequoias had its own small rectangular reserve, while the original park boundary cut Wawona in two.',
        [25.4, 71.6, 17, 180, 62],
        [
          ['Wawona', 22.8, 73.25, 60, 'tag'],
          ['Mariposa Grove', 27.3, 75.5, 60, 'tag'],
        ],
      ],
      a: [
        'The whole park',
        'One surveyor and a small crew mapped most of the park in four summers.',
        [31.5, 41, 94, 180, 66],
        [],
      ],
    };
    let w = 0.5;
    const go = k => {
      const p = P[k];
      T.set({ a: 'old', b: 'summer', wipe: w, relief: 0.12, mask: false, labels: p[3] });
      T.view(p[2]);
      A.read(p[0], p[1]);
    };
    A.seg(
      Object.entries(P).map(([k, p]) => [k, p[0]]),
      'v',
      go,
    );
    A.wipe('1890s', 'Today');
    A.slider({
      min: 0,
      max: 100,
      v: 50,
      label: 'Slide',
      play: 60,
      on: v => {
        w = v / 100;
        T.U.uWipe.value = w;
        A.wipeAt(w);
        T.dirty = true;
      },
    });
    go('v');
    A.note(
      'Maps: US Geological Survey, surveyed 1891 to 1899; the far northeast corner was surveyed 1905 to 1909. Historical survey lines do not align exactly with modern terrain.',
    );
  },

  async old_find() {
    const T = env.TR,
      live = alive();
    A.map();
    T.set({ mask: false });
    T.view([31.5, 41, 94, 180, 70]);
    const L = LZ('old'),
      im = await img(L.img);
    if (!live()) return;
    T.paint('old', im);
    T.set({ a: 'old', relief: 0.1, mask: false });
    let i = 0,
      n = 0,
      won = 0;
    const done = [];
    const ctl = document.querySelector('#ctl');
    const ask = () => {
      const f = FIND[i];
      n = 0;
      ctl.textContent = '';
      A.read(`${i + 1} of ${FIND.length}`, f[0]);
      A.btn('Give me a hint', () => {
        A.read(`${i + 1} of ${FIND.length}`, `${f[0]} Hint: ${f[1]}`);
        n++;
      });
      A.btn('Take me there', () => hit(true));
      A.btn('See the whole map', () => T.view([31.5, 41, 94, 180, 70], false, 0));
      A.note('Click the map where you think it is. Drag to pan, and scroll or pinch to zoom.');
      T.points(done.map(d => ({ x: d[2], z: d[3], c: '#2f8a5f', s: 11 })));
    };
    const hit = gave => {
      const f = FIND[i];
      if (!gave) won++;
      done.push(f);
      ctl.textContent = '';
      A.read(gave ? f[5] : n ? `Found it: ${f[5]}` : `First try: ${f[5]}`, f[6]);
      // in the middle of what the headline leaves free. On a phone the headline stands above the map
      const { offsetTop, clientHeight } = document.querySelector('#map');
      T.view(f[7], false, clamp(headRoom() - offsetTop, 0, clientHeight / 2) / 2);
      T.points(
        done.map((d, j) => ({
          x: d[2],
          z: d[3],
          c: j === done.length - 1 ? '#ff3f6c' : '#2f8a5f',
          s: j === done.length - 1 ? 17 : 11,
        })),
      );
      T.label([[f[5], f[2], f[3] - (f[8] || 0), 140, 'tag']]);
      A.btn(
        i < FIND.length - 1 ? 'Next clue' : 'See how you did',
        () => {
          i++;
          if (i < FIND.length) {
            T.label([]);
            ask();
          } else end();
        },
        true,
      );
      A.btn('Slide to today', b => {
        b.remove();
        T.U.tB.value = T.tex.summer;
        A.wipe('1890s', 'Today');
        A.slider({
          min: 0,
          max: 100,
          v: 100,
          label: 'Slide',
          on: v => {
            T.U.uWipe.value = v / 100;
            A.wipeAt(v / 100);
            T.dirty = true;
          },
        });
        A.btn('Restore the historical map', () => {
          document.querySelector('#wipe').hidden = true;
          T.U.uWipe.value = -1;
          T.dirty = true;
          ctl.querySelector('.sld')?.remove();
        });
      });
      A.note('');
    };
    const end = () => {
      ctl.textContent = '';
      T.view([31.5, 41, 94, 180, 70], false, 0);
      T.label(done.map(f => [f[5], f[2], f[3], 140, 'tag']));
      T.points(done.map(d => ({ x: d[2], z: d[3], c: '#2f8a5f', s: 13 })));
      A.read(`You found ${won} of ${FIND.length} on your own`, 'Nine stories on one historical map.');
      A.btn(
        'Start again',
        () => {
          i = 0;
          won = 0;
          done.length = 0;
          T.label([]);
          ask();
        },
        true,
      );
    };
    const nxt = ctl.querySelector.bind(ctl);
    A.click(q => {
      if (i >= FIND.length || done.includes(FIND[i])) return;
      const f = FIND[i],
        d = Math.hypot(q.x - f[2], q.z - f[3]);
      document.querySelector('#wipe').hidden = true;
      if (d <= f[4]) return hit();
      n++;
      const m = d * 0.6214;
      A.read(
        m > 14 ? 'Freezing' : m > 7 ? 'Cold' : m > 3 ? 'Warmer' : 'Hot',
        `${m > 14 ? 'More than 14 miles away.' : m > 7 ? 'More than 7 miles away.' : m > 3 ? 'Within 7 miles.' : 'Within 3 miles. Look closely.'} ${f[0]}`,
      );
      T.points([
        ...done.map(d => ({ x: d[2], z: d[3], c: '#2f8a5f', s: 11 })),
        { x: q.x, z: q.z, c: m > 7 ? '#4a9bd4' : m > 3 ? '#e0a13a' : '#ff5c14', s: 14 },
      ]);
    });
    A.on(() => {
      T.U.uWipe.value = -1;
    });
    ask();
  },

  old_board() {
    let ti = 0,
      st = 0,
      az = [232, 20],
      rays = [],
      old = null,
      showOld = 0;
    const D = env.D;
    A.tall(660); // the view, the paper, and the words under each other
    A.pane(h => {
      const up = H('div', { class: 'sv-up' }, h),
        dn = H('div', { class: 'sv-dn' }, h),
        mp = H('div', { class: 'sv-map' }, dn),
        tx = H('div', { class: 'sv-tx', 'aria-live': 'polite' }, dn);
      const Hz = ['North', 'Northeast', 'East', 'Southeast', 'South', 'Southwest', 'West', 'Northwest'];
      // the view: a strip of what the eye sees, with the sight wire down the middle
      const v = canvas(
        up,
        (x, W, Hh) => {
          const s = STAND[Math.min(st, 1)],
            R = around(s),
            deg = W / Math.min(64, Math.max(34, W / 15)),
            y0 = Hh * 0.44,
            vs = deg * 1.7,
            a = az[Math.min(st, 1)],
            g = x.createLinearGradient(0, 0, 0, Hh * 0.6);
          g.addColorStop(0, '#86b2d6');
          g.addColorStop(1, '#e6eef0');
          x.fillStyle = g;
          x.fillRect(0, 0, W, Hh);
          const near = [58, 74, 58],
            far = [176, 196, 210],
            step = 1;
          for (let c = 0; c < W; c += step) {
            const b = (((a + (c - W / 2) / deg) % 360) + 360) % 360,
              q = R[Math.floor(b * 10) % 3600];
            let py = Hh;
            for (let k = 0; k < q.length; k++) {
              const [t, d] = q[k],
                y = y0 - Math.atan(t) * 57.296 * vs;
              if (y >= py - 0.4 && k < q.length - 1) continue;
              const m = clamp(Math.log(d / 0.4) / Math.log(80), 0, 1),
                C = lerp(near, far, Math.pow(m, 0.8)),
                sh = ((d * 7) % 1) * 8 - 4;
              x.fillStyle = `rgb(${C[0] + sh},${C[1] + sh},${C[2] + sh})`;
              x.fillRect(c, y, step + 0.5, py - y);
              py = Math.min(py, y);
            }
          }
          const Y = t => y0 - Math.atan(t) * 57.296 * vs,
            X = b => {
              let d = ((b - a + 540) % 360) - 180;
              return W / 2 + d * deg;
            };
          for (let i = 0; i < 8; i++) {
            const X0 = X(i * 45);
            if (X0 > -60 && X0 < W + 60)
              words(x, Hz[i], X0, Hh - 12, { a: 'center', s: 16, c: '#fff', halo: 'rgba(20,32,30,.55)' });
          }
          const L = st < 2 ? [PEAK[ti]] : [];
          L.forEach(p => {
            const X0 = X(bearing(s, p));
            if (X0 < -40 || X0 > W + 40) return;
            const e = (ground(p.x, p.z) - ground(s.x, s.z) - 4) / (Math.hypot(p.x - s.x, p.z - s.z) * 1000),
              yy = Y(e);
            x.strokeStyle = '#18282b';
            x.lineWidth = 1.5;
            x.beginPath();
            x.moveTo(X0, yy - 6);
            x.lineTo(X0, yy - 34);
            x.stroke();
            words(x, p.n, X0, yy - 40, { a: 'center', s: 18, c: '#18282b', halo: 'rgba(255,255,255,.8)' });
          });
          if (st < 2) {
            x.strokeStyle = '#c2410c';
            x.lineWidth = 2;
            x.beginPath();
            x.moveTo(W / 2, 0);
            x.lineTo(W / 2, Hh);
            x.stroke();
            x.fillStyle = '#c2410c';
            x.beginPath();
            x.moveTo(W / 2 - 9, 0);
            x.lineTo(W / 2 + 9, 0);
            x.lineTo(W / 2, 12);
            x.fill();
          }
          words(x, st < 2 ? `View from ${s.n}` : 'Both sightlines drawn', 18, 28, {
            s: 20,
            c: '#18282b',
            halo: 'rgba(255,255,255,.75)',
          });
        },
        { 'aria-label': 'Panorama from the summit. Rotate with the left and right arrow keys.', tabindex: 0 },
      );
      // the sheet of paper on the board
      const m = canvas(
        mp,
        (x, W, Hh) => {
          const p = PEAK[ti],
            [x0, z0, x1, z1] = p.m,
            k = Math.min((W - 24) / (x1 - x0), (Hh - 24) / (z1 - z0)),
            ox = (W - k * (x1 - x0)) / 2,
            oy = (Hh - k * (z1 - z0)) / 2,
            X = v => ox + (v - x0) * k,
            Y = v => oy + (v - z0) * k;
          x.fillStyle = css('--soft');
          x.fillRect(0, 0, W, Hh);
          x.fillStyle = '#f4ead0';
          x.fillRect(X(x0), Y(z0), k * (x1 - x0), k * (z1 - z0));
          x.save();
          x.beginPath();
          x.rect(X(x0), Y(z0), k * (x1 - x0), k * (z1 - z0));
          x.clip();
          if (old && showOld) {
            x.globalAlpha = showOld;
            x.drawImage(
              old,
              x0 * 50,
              z0 * 50,
              (x1 - x0) * 50,
              (z1 - z0) * 50,
              X(x0),
              Y(z0),
              k * (x1 - x0),
              k * (z1 - z0),
            );
            x.globalAlpha = 1;
          }
          const ray = (i, a, c, w, d) => {
            const s = STAND[i],
              r = (a * Math.PI) / 180;
            x.setLineDash(d || []);
            x.strokeStyle = c;
            x.lineWidth = w;
            x.beginPath();
            x.moveTo(X(s.x), Y(s.z));
            x.lineTo(X(s.x + Math.sin(r) * 80), Y(s.z - Math.cos(r) * 80));
            x.stroke();
            x.setLineDash([]);
          };
          if (st < 2) ray(st, az[st], 'rgba(194,65,12,.55)', 2, [7, 6]);
          rays.forEach((a, i) => ray(i, a, '#8f2d0a', 2.4));
          STAND.forEach((s, i) => {
            if (i > st) return;
            x.fillStyle = '#18282b';
            x.beginPath();
            x.moveTo(X(s.x), Y(s.z) - 10);
            x.lineTo(X(s.x) + 9, Y(s.z) + 6);
            x.lineTo(X(s.x) - 9, Y(s.z) + 6);
            x.fill();
            // the name stands to the right of the mark, or to the left, or above it where the paper is too narrow for both
            x.font = "600 16px 'Source Sans 3',sans-serif";
            const long = x.measureText(s.n).width,
              right = X(s.x) + 20 + long < X(x1),
              left = X(s.x) - 20 - long > X(x0),
              half = long / 2 + 6,
              [a, at, up] = right
                ? ['left', X(s.x) + 14, 5]
                : left
                  ? ['right', X(s.x) - 14, 5]
                  : ['center', clamp(X(s.x), X(x0) + half, X(x1) - half), -17];
            words(x, s.n, at, Y(s.z) + up, {
              s: 16,
              a,
              c: '#18282b',
              halo: 'rgba(250,242,220,.9)',
            });
          });
          if (rays.length === 2) {
            const c = cross();
            if (c) {
              x.strokeStyle = '#c2410c';
              x.lineWidth = 3;
              x.beginPath();
              x.arc(X(c.x), Y(c.z), 11, 0, 7);
              x.stroke();
              words(x, `Your ${p.n}`, X(c.x) + 16, Y(c.z) - 8, {
                s: 17,
                w: 650,
                c: '#8f2d0a',
                halo: 'rgba(250,242,220,.92)',
              });
            }
          }
          x.restore();
          x.strokeStyle = 'rgba(60,45,20,.5)';
          x.lineWidth = 1;
          x.strokeRect(X(x0), Y(z0), k * (x1 - x0), k * (z1 - z0));
          const mi = 5 * 1.609 * k;
          x.fillStyle = '#18282b';
          x.fillRect(X(x0) + 12, Y(z1) - 16, mi, 3);
          words(x, '5 miles', X(x0) + 12 + mi + 8, Y(z1) - 10, { s: 15, c: '#18282b' });
        },
        { 'aria-label': 'The map being drawn' },
      );
      const cross = () => {
        const [a, b] = STAND,
          r = rays.map(q => (q * Math.PI) / 180),
          d1 = [Math.sin(r[0]), -Math.cos(r[0])],
          d2 = [Math.sin(r[1]), -Math.cos(r[1])],
          q = d1[0] * d2[1] - d1[1] * d2[0];
        if (Math.abs(q) < 0.004) return null;
        const t = ((b.x - a.x) * d2[1] - (b.z - a.z) * d2[0]) / q;
        return { x: a.x + d1[0] * t, z: a.z + d1[1] * t, t };
      };
      const both = () => {
        v.redraw();
        m.redraw();
      };
      const turn = d => {
        if (st > 1) return;
        az[st] = (((az[st] + d) % 360) + 360) % 360;
        both();
      };
      let dr = null;
      const deg = () => v.W / Math.min(64, Math.max(34, v.W / 15));
      v.cv.style.touchAction = 'pan-y';
      v.cv.style.cursor = 'ew-resize';
      v.cv.addEventListener('pointerdown', e => {
        dr = e.clientX;
        v.cv.setPointerCapture(e.pointerId);
      });
      v.cv.addEventListener('pointermove', e => {
        if (dr == null) return;
        turn((dr - e.clientX) / deg());
        dr = e.clientX;
      });
      ['pointerup', 'pointercancel'].forEach(k => v.cv.addEventListener(k, () => (dr = null)));
      v.cv.addEventListener('keydown', e => {
        const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (k) {
          e.preventDefault();
          turn(k * (e.shiftKey ? 5 : 0.2));
        }
      });
      const btn = (t, f, main) => {
        const b = H('button', { type: 'button', class: 'btn' + (main ? ' main' : '') }, tx, t);
        b.addEventListener('click', f);
        return b;
      };
      const say = () => {
        const p = PEAK[ti],
          s = STAND[st];
        tx.textContent = '';
        if (st < 2) {
          H('h3', {}, tx, st ? `Now from ${s.n}` : `Put ${p.n} on the map`);
          H(
            'p',
            {},
            tx,
            st
              ? `You descended, hiked to the second summit, and climbed again. Rotate the view until the red sighting wire crosses ${p.n}, then draw the second line.`
              : `You stand on ${s.n} with a plane-table drawing board. Drag the view until the red sighting wire crosses the top of ${p.n}, then draw the line.`,
          );
          btn(
            'Draw the line',
            () => {
              rays[st] = az[st];
              st++;
              if (st === 1) az[1] = (bearing(STAND[1], p) + 330) % 360;
              both();
              say();
            },
            true,
          );
          if (st)
            H(
              'p',
              { class: 'dim' },
              tx,
              `${p.n} lies somewhere along the first line. One line alone cannot tell how far away it is.`,
            );
        } else {
          const c = cross();
          if (!c || c.t < 0) {
            H('h3', {}, tx, 'The lines never meet');
            H('p', {}, tx, 'At least one sightline missed. Try again.');
          } else {
            const off = Math.hypot(c.x - p.x, c.z - p.z) * 3280.84;
            H(
              'h3',
              {},
              tx,
              off < 5280
                ? `Your ${p.n} is ${fmt(Math.round(off / 10) * 10)} feet off`
                : `Your ${p.n} is ${(off / 5280).toFixed(1)} miles off`,
            );
            H(
              'p',
              {},
              tx,
              off < 400
                ? 'Strong surveying with a ruler. From two summits and two sightlines, you mapped a peak nobody had to climb.'
                : p.n === 'Mount Conness'
                  ? 'From these two summits, the sightlines run nearly parallel, so a tiny angle slip shifts their crossing a long way. Mapmakers chose widely spaced summits for this reason.'
                  : 'A small error in angle grows with distance. Surveyors drew a third line from a third summit to check their accuracy.',
            );
          }
          btn(
            'Lay the 1894 map underneath',
            async () => {
              old = old || (await img(LZ('old').img));
              showOld = showOld ? 0 : 0.9;
              m.redraw();
            },
            true,
          );
          btn('Try again', () => start(ti));
          if (ti < PEAK.length - 1) btn(`Next: ${PEAK[ti + 1].n}`, () => start(ti + 1));
        }
      };
      const start = i => {
        ti = i;
        st = 0;
        rays = [];
        showOld = 0;
        az = [(bearing(STAND[0], PEAK[i]) + 28) % 360, 20];
        both();
        say();
      };
      start(0);
    }, 'survey');
    A.note(
      'This panorama uses modern elevation data with slight vertical exaggeration. Historical surveyors sighted along a brass ruler called an alidade mounted on a drawing board called a plane table.',
    );
  },
};
