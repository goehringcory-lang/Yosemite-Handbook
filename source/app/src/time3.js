// Scenes for the same ground through time, second half: the ground under the trees, and one long line of time
import { H, fmt } from './chart.js';
import { env, alive, canvas, css, clamp, words, fig, quote, num } from './kit.js';
import { LZ, img, once, un, grid } from './data.js';
const A = new Proxy({}, { get: (_, k) => env.A[k] });
// ---------- the laser scan of Yosemite Valley, read once and kept
const laser = once(async () => {
  const L = LZ('lid'),
    [z, hs, g, th] = await Promise.all([grid({ d: L.z, w: L.w, h: L.h }), img(L.hs), un(L.tg), un(L.th)]),
    e = Float32Array.from(z.e, v => v * L.k),
    N = L.tn,
    X = new Float64Array(N);
  let p = 0,
    ix = 0;
  // the trees are stored as gaps along the rows of the grid
  for (let i = 0; i < N; i++) {
    let s = 0,
      v = 0,
      b;
    do {
      b = g[p++];
      v += (b & 127) * 2 ** s;
      s += 7;
    } while (b & 128);
    ix += v;
    X[i] = ix;
  }
  const O = [...Array(N).keys()].sort((a, b) => th[b] - th[a]),
    T = new Float32Array(N * 4),
    count = new Uint32Array(256);
  O.forEach((q, i) => {
    const c = X[q] % L.tw,
      r = Math.floor(X[q] / L.tw),
      j = Math.min(L.h - 1, r >> 2) * L.w + Math.min(L.w - 1, c >> 2);
    T[i * 4] = 21 + (c + 0.5) * 0.005;
    T[i * 4 + 1] = 48 + (r + 0.5) * 0.005;
    T[i * 4 + 2] = e[j];
    T[i * 4 + 3] = th[q];
    count[th[q]]++;
  });
  // how many trees reach each height, tallest first
  const least = new Uint32Array(256);
  for (let m = 255, s = 0; m >= 0; m--) {
    s += count[m];
    least[m] = s;
  }
  env.TR.addLidar({ box: L.box, w: L.w, h: L.h, e, hs, trees: T });
  return { n: N, least, max: th.reduce((a, b) => Math.max(a, b), 0) };
});
const open = async v => {
  const T = env.TR,
    ok = alive();
  A.map();
  T.set({ mask: false });
  T.view(v);
  A.on(() => {
    T.lidar(false);
    T.trees(1);
    if (T.lidTrees) T.lidTrees.geometry.instanceCount = LD_N;
  });
  const L = await laser();
  LD_N = L.n;
  if (!ok()) return null;
  T.set({ mask: false });
  T.lidar(true);
  T.view(v);
  A.click(q => q.x > 21 && q.x < 37 && q.z > 48 && q.z < 57 && A.place(q));
  return L;
};
let LD_N = 1e9;
export { open as laserMap }; // the page about bridges flies over the same ground
const TAG = [
  ['El Capitan', 25.4, 50.35, 90, 'tag'],
  ['Half Dome', 34.2, 50.5, 60, 'tag'],
  ['Yosemite Falls', 28.75, 49.3, 60, 'tag'],
  ['Bridalveil Fall', 24.25, 53.6, 60, 'tag'],
  ['Cathedral Rocks', 25.15, 53.6, 60, 'tag'],
  ['Glacier Point', 30.35, 52.25, 60, 'tag'],
  ['Happy Isles', 32.05, 51.75, 60, 'tag'],
  ['Mirror Lake', 32.75, 50, 60, 'tag'],
];
// ---------- shapes to read in the bare ground. a: which of WHAT made it; o: dots that trace it after the answer
const WHAT = ['Moving ice', 'A river or creek', 'Falling rock', 'A flood of mud and boulders'];
const SHAPES = [
  {
    t: 'A long, narrow ridge crosses the flat floor. The river has cut through it.',
    x: 24.48,
    z: 52.64,
    v: [24.5, 52.68, 2, 246, 40],
    a: 0,
    n: 'The El Capitan moraine',
    p: 'A glacier paused here and piled up rubble along its front edge, much as a bulldozer leaves a ridge of dirt when it backs up. In 1929 Ansel Hall wrote that it “looks much like a railroad embankment.” In 1879 Galen Clark blasted some of its boulders out of the river so the meadow upstream would drain.',
    o: [
      [
        [24.43, 52.555],
        [24.46, 52.6],
        [24.5, 52.67],
        [24.535, 52.725],
      ],
      [
        [24.6, 52.79],
        [24.64, 52.86],
      ],
    ],
  },
  {
    t: 'A lumpy tongue of ground reaches out from the foot of the cliff, and the river swings wide around it.',
    x: 25.45,
    z: 52.33,
    v: [25.5, 52.36, 2.9, 190, 46],
    a: 2,
    n: 'The great El Capitan rockfall',
    p: 'About 3,600 years ago, part of El Capitan broke free. Eight million tons of rock swept almost half a mile out from the cliff and pushed the Merced River into the bend it still follows today. People had lived in this region for thousands of years by then; someone may have heard it.',
    o: [
      [
        [25.23, 52.18],
        [25.24, 52.32],
        [25.3, 52.4],
        [25.37, 52.47],
        [25.45, 52.505],
        [25.52, 52.47],
        [25.58, 52.4],
        [25.64, 52.3],
        [25.69, 52.2],
      ],
    ],
  },
  {
    t: 'Curved grooves loop across the meadow, away from the water.',
    x: 28.15,
    z: 51.05,
    v: [28.5, 51, 2.4, 180, 56],
    a: 1,
    n: 'Places where the river used to flow',
    p: 'The Merced River wanders. It erodes the outside of each bend and deposits sand on the inside, until one day it cuts across and leaves the old loop behind. In a wet spring, those old bends fill first. Look for darker, wetter grass.',
    o: [
      [
        [28.24, 50.95],
        [28.16, 50.96],
        [28.11, 51.02],
        [28.1, 51.09],
        [28.14, 51.16],
        [28.22, 51.19],
      ],
      [
        [29.41, 50.44],
        [29.45, 50.38],
        [29.53, 50.36],
        [29.6, 50.42],
        [29.6, 50.5],
      ],
      [
        [28.47, 50.66],
        [28.6, 50.69],
        [28.76, 50.69],
      ],
    ],
  },
  {
    t: 'A sharp ridge runs down the middle of the upper valley, starting at the point between two canyons.',
    x: 31.8,
    z: 51.08,
    v: [31.75, 51.05, 2.4, 196, 44],
    a: 0,
    n: 'Where two glaciers met',
    p: 'Ice flowed down Tenaya Canyon on one side and Merced Canyon on the other. Each glacier carried rubble along its edge, and where the two joined, that rubble formed a ridge down the middle. Joseph LeConte walked it in 1870 and wrote: “Mr. Muir thinks this unmistakably a medial moraine.” Muir was right.',
    o: [
      [
        [31.55, 50.965],
        [31.65, 51.015],
        [31.78, 51.075],
        [31.9, 51.115],
        [32.03, 51.16],
      ],
    ],
  },
  {
    t: 'Below the great waterfall, the creek splits into a dozen threads across a gentle, spreading slope.',
    x: 28.92,
    z: 49.97,
    v: [28.92, 50.02, 1.9, 186, 50],
    a: 1,
    n: 'The fan of Yosemite Creek',
    p: 'Fast-moving water carries gravel. When the creek leaves the cliff and reaches flat ground, it slows, drops its load, and blocks its own channel, then carves a new one. Over thousands of years, those shifting channels build a fan.',
    o: [
      [
        [28.79, 49.77],
        [28.76, 49.9],
        [28.78, 50.05],
        [28.84, 50.2],
      ],
      [
        [28.86, 49.76],
        [28.98, 49.75],
        [29.07, 49.85],
        [29.08, 49.98],
        [29.02, 50.12],
        [28.92, 50.21],
      ],
    ],
  },
  {
    t: 'Deep gullies run straight down the slope. Each has a raised rim on both sides.',
    x: 26.08,
    z: 53.35,
    v: [26.1, 53.35, 2.6, 176, 50],
    a: 3,
    n: 'Debris-flow channels',
    p: 'During a violent storm, loose rock and mud can move together as thick as wet concrete. The flow pushes the largest boulders to the sides, where they stop and build raised rims. Water alone does not leave rims like these.',
    o: [
      [
        [25.93, 53.16],
        [25.955, 53.27],
        [25.975, 53.4],
        [26.0, 53.52],
        [25.985, 53.66],
        [25.95, 53.82],
      ],
      [
        [26.19, 53.1],
        [26.205, 53.25],
        [26.2, 53.37],
        [26.12, 53.48],
        [26.05, 53.6],
        [26.04, 53.75],
      ],
    ],
  },
  {
    t: 'High above the floor, thin lines run side by side along the slope, like rings in a bathtub.',
    x: 36.1,
    z: 50.45,
    v: [36.15, 50.6, 3, 186, 48],
    a: 0,
    n: 'Lines left by shrinking ice',
    p: 'The Merced Glacier filled this side canyon. Each time its surface dropped and held steady for a while, it left another ridge along its edge. Each line marks an earlier ice level, and each lower line is younger.',
    o: [
      [
        [35.8, 50.285],
        [35.95, 50.285],
        [36.1, 50.3],
        [36.2, 50.325],
        [36.3, 50.36],
      ],
      [
        [35.78, 50.415],
        [35.95, 50.425],
        [36.1, 50.435],
        [36.25, 50.49],
        [36.4, 50.56],
        [36.52, 50.63],
        [36.62, 50.69],
      ],
    ],
  },
  {
    t: 'Hundreds of blocks sit in one heap at the foot of the wall. Some are larger than a house.',
    x: 32.12,
    z: 50.93,
    v: [32.05, 50.95, 2, 210, 42],
    a: 2,
    n: 'A field of fallen boulders',
    p: 'Falling rock does not sort itself. Large blocks and small fragments land in one steep, sharp-edged pile, and the largest often roll farthest. A river would have rounded them; a glacier would have mixed them with fine powder.',
    o: [
      [
        [32.02, 50.78],
        [32.14, 50.765],
        [32.25, 50.83],
        [32.24, 50.95],
        [32.2, 51.1],
        [32.1, 51.12],
        [32.0, 51.0],
        [31.99, 50.88],
        [32.02, 50.78],
      ],
    ],
  },
  {
    t: 'Near Bridalveil Meadow, short ridges stand on both sides of the river, as if a wall had been broken open.',
    x: 23.35,
    z: 53.05,
    v: [23.4, 53.05, 2.3, 196, 46],
    a: 0,
    n: 'The farthest moraine',
    p: 'The last glacier probably reached about this far down Yosemite Valley and no farther. Mapmakers mark this limit as uncertain. Behind it, meltwater ponded, and the flat floor of the valley began to fill.',
    o: [
      [
        [23.48, 52.84],
        [23.41, 52.91],
        [23.34, 52.98],
        [23.3, 53.02],
      ],
      [
        [23.26, 53.17],
        [23.31, 53.23],
        [23.37, 53.285],
      ],
    ],
  },
];
const trail = (L, c, s = 6) =>
  L.flatMap(l => {
    const o = [];
    for (let i = 1; i < l.length; i++) {
      const [a, b] = l[i - 1],
        [p, q] = l[i],
        n = Math.max(1, Math.round(Math.hypot(p - a, q - b) / 0.013));
      for (let k = 0; k < n; k++) o.push({ x: a + ((p - a) * k) / n, z: b + ((q - b) * k) / n, c, s });
    }
    const e = l.at(-1);
    o.push({ x: e[0], z: e[1], c, s });
    return o;
  });

// ---------- 105 million years as one calendar year
const ALL = 105e6,
  yearAt = (a, round = 0) => {
    const s = (1 - a / ALL) * 365 * 86400 + round,
      t = new Date(Date.UTC(2023, 0, 1) + s * 1000),
      d = t.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }),
      c = t
        .toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', timeZone: 'UTC' })
        .replace(' AM', ' am')
        .replace(' PM', ' pm');
    return { d, c, left: (a / ALL) * 365 * 86400 };
  };
// [years ago, title, words, what stands beside them]
const DAY = [
  [
    105e6,
    'El Capitan hardens',
    'Miles underground, the magma of El Capitan’s granite cools into crystal. Volcanoes rise overhead. Set the clock running.',
    s => num(s, '105 million', 'years ago'),
  ],
  [
    90.8e6,
    'Half Dome’s rock arrives',
    'Batch after batch arrives over four million years. By mid-March, the last of the high-country granite is in place, yet nothing at the surface looks like Yosemite.',
    s => num(s, '92.8 to 88.8 million', 'years ago'),
  ],
  [
    66e6,
    'The dinosaurs disappear',
    'An asteroid ends their era. The volcanoes above Yosemite have already gone quiet. Rain and rivers wear the overlying mountains down, grain by grain.',
    s => num(s, '66 million', 'years ago'),
  ],
  [
    5e6,
    'Yosemite Valley deepens',
    'All summer and fall, rivers cross a gentler landscape. Then, eleven days before Christmas, the canyon begins cutting down rapidly.',
    s => num(s, 'About 5 million', 'years ago. It could be as many as 10.'),
  ],
  [
    2.5e6,
    'Ice',
    'The first glaciers grind down the canyons two days before Christmas. They will advance and retreat many times.',
    s => num(s, 'About 2.5 million', 'years ago'),
  ],
  [
    2e4,
    'The last great ice',
    'New Year’s Eve, late evening. Ice nearly 4,000 feet thick fills the Tuolumne Canyon. Only the highest summits rise clear.',
    s => num(s, 'About 20,000', 'years ago'),
  ],
  [
    1.5e4,
    'The valley is ice-free',
    'The ice retreats from the valley floor. Within a quarter of an hour on our clock, it disappears from almost everywhere.',
    s => num(s, 'About 15,000', 'years ago'),
  ],
  [
    1e4,
    'People',
    'People are here. The North Fork Rancheria states over ten thousand years. The park estimates as long as eight thousand. Several Tribes say since time immemorial.',
    s =>
      quote(
        s,
        '… we have been present in the region for over ten thousand years.',
        'North Fork Rancheria of Mono Indians of California, Voices of the People, 2019',
      ),
  ],
  [
    3600,
    'El Capitan falls',
    'Part of the cliff breaks free and pushes the river aside. It is the largest rockfall identified on the valley floor.',
    s => num(s, 'About 3,600', 'years ago'),
  ],
  [
    2995,
    'A seed sprouts',
    'A giant sequoia sprouts, the tree that will become known as the Grizzly Giant. It is a quarter to midnight.',
    s => fig(s, 'grizzly', 'The Grizzly Giant in 1861'),
  ],
  [
    175,
    'Soldiers ride in',
    'The Mariposa Battalion enters Yosemite Valley to drive out the Ahwahneechee. Less than a minute remains in the year.',
    s => num(s, '52 seconds', 'before midnight'),
  ],
  [
    136,
    'A national park',
    'Congress protects the high country. The national park has existed for the last 41 seconds of the year.',
    s => num(s, '41 seconds', 'before midnight'),
  ],
  [
    80,
    'A lifetime',
    'If you live to be eighty, this is your entire span: 24 seconds.',
    s => num(s, '24 seconds', 'from birth to midnight'),
  ],
];
// ---------- zooming in. lanes with spans [from, to, label, importance] and moments [years ago, label, importance]
const LANE = [
  {
    n: 'Rock and river',
    c: '--c2',
    s: [
      [105e6, 85e6, 'Granite forms', 9],
      [85e6, 1e7, 'Rivers wear the old mountains down', 6],
      [5e6, 0, 'The valley deepens rapidly', 8],
    ],
    m: [
      [105e6, 'El Capitan’s granite', 7],
      [3600, 'El Capitan rock avalanche', 8],
      [30, 'Happy Isles rockfall, 1996', 5],
    ],
  },
  {
    n: 'Ice',
    c: '--c1',
    s: [
      [2.5e6, 15e3, 'Glaciers advance and retreat', 9],
      [28e3, 15e3, 'The last major advance', 8],
    ],
    m: [
      [2e4, 'Peak of the last ice', 7],
      [154, 'Muir measures a moving glacier, 1872', 6],
      [13, 'Lyell Glacier stops flowing, 2013', 6],
    ],
  },
  {
    n: 'Living things',
    c: '--c4',
    s: [
      [66e6, 0, 'After the dinosaurs', 6],
      [2995, 0, 'The life of the Grizzly Giant', 9],
    ],
    m: [
      [66e6, 'The dinosaurs disappear', 9],
      [104, 'Last grizzly near here is shot, early 1920s', 6],
      [13, 'Rim Fire, 2013', 5],
      [36, 'A-Rock Fire, 1990', 3],
    ],
  },
  {
    n: 'People',
    c: '--c3',
    s: [
      [1e4, 0, 'People live here', 9],
      [162, 0, 'Protected by law', 7],
    ],
    m: [
      [175, 'The Mariposa Battalion, 1851', 8],
      [162, 'The Yosemite Grant, 1864', 7],
      [136, 'National park, 1890', 8],
      [126, 'The first car, 1900', 5],
      [108, 'First woman ranger, 1918', 4],
      [58, 'The last Firefall, 1968', 5],
      [42, 'Satellite imagery begins, 1984', 4],
    ],
  },
];
const SPAN = v =>
  v >= 2e6
    ? `${fmt(+(v / 1e6).toFixed(v >= 2e7 ? 0 : 1))} million years`
    : v >= 1e4
      ? `${fmt(Math.round(v / 1000) * 1000)} years`
      : v >= 1000
        ? `${fmt(Math.round(v / 100) * 100)} years`
        : `${Math.round(v)} years`;

// ---------- walks: name, whole span, and the stops [years ago, what to say]
const WALK = {
  rock: [
    'Since the granite formed',
    105e6,
    [
      [105e6, 'El Capitan’s granite hardens, miles underground.'],
      [88.8e6, 'The last of Half Dome’s rock is in place.'],
      [66e6, 'The dinosaurs disappear.'],
      [5e6, 'Yosemite Valley begins cutting down rapidly.'],
      [2.5e6, 'The first glaciers arrive.'],
      [2e4, 'The last great ice reaches its peak.'],
      [1e4, 'People are here.'],
      [2995, 'The Grizzly Giant sprouts.'],
      [175, '1851. Soldiers enter Yosemite Valley.'],
      [0, 'You.'],
    ],
  ],
  ice: [
    'Since the last great ice',
    2e4,
    [
      [2e4, 'Ice nearly 4,000 feet thick fills the Tuolumne Canyon.'],
      [1.5e4, 'Ice retreats from Yosemite Valley.'],
      [1e4, 'People are here, by the North Fork Rancheria’s account.'],
      [8000, 'People are here, by the park’s estimate.'],
      [3600, 'Part of El Capitan falls and pushes the river aside.'],
      [2995, 'The Grizzly Giant sprouts.'],
      [175, '1851. Soldiers enter Yosemite Valley.'],
      [136, '1890. Yosemite becomes a national park.'],
      [0, 'You.'],
    ],
  ],
  tree: [
    'The life of one giant sequoia',
    3000,
    [
      [2995, 'The Grizzly Giant sprouts, give or take 250 years.'],
      [2026, 'The start of the calendar we use today.'],
      [534, '1492. Columbus sails.'],
      [250, '1776. The United States declares independence.'],
      [175, '1851. Soldiers enter Yosemite Valley.'],
      [162, '1864. The grove is protected by law.'],
      [0, 'You. The tree is still growing.'],
    ],
  ],
  park: [
    'Since 1851',
    175,
    [
      [175, '1851. The Mariposa Battalion drives the Ahwahneechee from Yosemite Valley.'],
      [162, '1864. Abraham Lincoln signs the Yosemite Grant.'],
      [136, '1890. Yosemite becomes a national park.'],
      [126, '1900. The first car arrives.'],
      [113, '1913. Congress approves the dam at Hetch Hetchy.'],
      [110, '1916. Congress establishes the National Park Service.'],
      [102, '1924. Grinnell and Storer publish their wildlife survey.'],
      [58, '1968. The last Firefall takes place.'],
      [56, '1970. Park managers return fire intentionally.'],
      [13, '2013. The Rim Fire burns.'],
      [0, 'You.'],
    ],
  ],
};
const FT = 2.5; // one walking step, in feet

export const T3 = {
  async lid_trees() {
    const L = await open('lid');
    if (!L) return;
    const T = env.TR;
    T.label(TAG);
    A.slider({
      min: 0,
      max: 100,
      v: 100,
      label: 'Forest',
      play: 45,
      f: v => (v === 100 ? 'As it is' : v === 0 ? 'Bare ground' : v + '%'),
      on: v => {
        T.trees(v / 100);
        A.read(
          v > 60 ? 'Yosemite Valley with its forest' : v > 4 ? 'Fading out' : 'The ground beneath the trees',
          v > 60
            ? `${fmt(L.n)} of its trees, each drawn at its estimated height.`
            : v > 4
              ? 'Watch the valley floor.'
              : 'Now look for anything long, lumpy, or curved. Nothing out here is long and straight by accident.',
        );
      },
    });
    const V = { lid: 'Whole valley', a: 'El Capitan Meadow', b: 'Old river bends', c: 'Upper valley' },
      W = { lid: 'lid', a: [25, 52.5, 4, 200, 40], b: [28.7, 50.7, 4.4, 186, 48], c: [31.9, 51.1, 4, 205, 42] };
    A.seg(Object.entries(V), 'lid', k => T.view(W[k]));
    A.note(
      'Ground: US Geological Survey laser scan, October 2019, shown in 16-foot squares. Trees: computer estimate from satellite imagery (Meta and World Resources Institute). Heights are stretched by a third.',
    );
  },

  async lid_read() {
    const L = await open(SHAPES[0].v);
    if (!L) return;
    const T = env.TR;
    T.trees(0);
    let i = 0,
      ok = 0,
      got = [];
    const ctl = document.querySelector('#ctl');
    const ask = () => {
      const s = SHAPES[i];
      ctl.textContent = '';
      T.view(s.v);
      T.points(null);
      T.label([['Look here', s.x, s.z, 30, 'tag']]);
      A.read(`${i + 1} of ${SHAPES.length}. What shaped this?`, s.t);
      WHAT.forEach((w, j) => A.btn(w, () => tell(j)));
      A.note('The trees are hidden. Drag to rotate the terrain, and scroll or pinch to zoom in.');
    };
    const tell = j => {
      const s = SHAPES[i],
        y = j === s.a;
      if (y) ok++;
      got.push(y);
      ctl.textContent = '';
      T.label([[s.n, s.x, s.z, 60, 'tag']]);
      const P = trail(s.o, '#ffcf3f');
      if (T.reduced) T.points(P);
      else {
        let n = 2;
        const t = setInterval(() => {
          n += 4;
          T.points(P.slice(0, n));
          if (n >= P.length) clearInterval(t);
        }, 45);
        A.on(() => clearInterval(t));
      }
      A.read(`${y ? 'Yes.' : 'Not this time.'} ${WHAT[s.a]}`, s.p);
      A.btn(
        i < SHAPES.length - 1 ? 'Next feature' : 'See your results',
        () => {
          i++;
          i < SHAPES.length ? ask() : end();
        },
        true,
      );
      A.btn('Show the trees', b => {
        const on = b.dataset.on !== '1';
        b.dataset.on = on ? '1' : '';
        T.trees(on ? 1 : 0);
        b.textContent = on ? 'Hide the trees' : 'Show the trees';
      });
      A.note('');
    };
    const end = () => {
      ctl.textContent = '';
      T.trees(0);
      T.view('lid');
      T.points(SHAPES.flatMap(s => trail(s.o, ['#7cc4f2', '#5fd08c', '#ffb347', '#d9a2ff'][s.a], 7)));
      T.label(SHAPES.map(s => [s.n, s.x, s.z, 70, 'tag']));
      A.legend(
        [
          ['#7cc4f2', 'Ice'],
          ['#5fd08c', 'River'],
          ['#ffb347', 'Falling rock'],
          ['#d9a2ff', 'Mud and boulders'],
        ].map(([c, l]) => ({ c, l })),
      );
      A.read(
        `You identified ${ok} of ${SHAPES.length}`,
        'Four geologic forces, still shaping one valley floor. Only the ice has stopped.',
      );
      A.btn(
        'Start again',
        () => {
          i = 0;
          ok = 0;
          got = [];
          A.legend([]);
          ask();
        },
        true,
      );
    };
    ask();
  },

  async lid_tall() {
    const L = await open([28.6, 51.3, 13, 214, 38]);
    if (!L) return;
    const T = env.TR;
    T.label(TAG);
    const top = Math.min(L.max, 70);
    A.slider({
      min: 9,
      max: top,
      v: 45,
      label: 'Show trees at least',
      play: 260,
      f: v => `${Math.round(v * 3.281)} feet`,
      on: v => {
        const n = L.least[v];
        if (T.lidTrees) T.lidTrees.geometry.instanceCount = n;
        T.dirty = true;
        A.read(`${fmt(n)} trees`, `estimated at least ${Math.round(v * 3.281)} feet tall`);
      },
    });
    A.seg(
      [
        ['w', 'Whole valley'],
        ['e', 'Upper valley'],
        ['l', 'Lower valley'],
      ],
      'w',
      k => T.view({ w: [28.6, 51.3, 13, 214, 38], e: [31.6, 50.8, 5, 205, 40], l: [24.6, 52.7, 5, 205, 40] }[k]),
    );
    A.table(
      ['Minimum height (feet)', 'Trees'],
      Array.from({ length: Math.floor((top - 9) / 3) + 1 }, (_, i) => [
        Math.round((9 + i * 3) * 3.281),
        L.least[9 + i * 3],
      ]),
    );
    A.note(
      'Heights are computer estimates from satellite imagery, not field measurements. Treat each value as an approximation. The scan covers Yosemite Valley and the slopes above it.',
    );
  },

  line_year() {
    A.tall(490);
    A.room(420);
    let i = 0;
    A.pane(h => {
      const card = H('div', { class: 'st-card' }, h),
        box = H('div', { class: 'yr-b' }, h);
      // three bars: the year, its last day, and that day’s last hour. Each lights up when the story reaches it
      const g = canvas(
        box,
        (x, W, Hh) => {
          x.clearRect(0, 0, W, Hh);
          const a = DAY[i][0],
            left = yearAt(a).left,
            l = Math.max(8, W * 0.01),
            w = W - 2 * l,
            rows = [
              [365 * 86400, 'The whole year', '--c2'],
              [86400, 'December 31', '--c1'],
              [3600, 'The last hour', '--c3'],
              [60, 'The last minute', '--c4'],
            ],
            rh = Math.min(64, Hh / 4),
            bh = Math.min(26, rh * 0.42);
          rows.forEach(([T, n, c], r) => {
            const y = r * rh + rh - bh - 4,
              on = left <= T * 1.0001,
              k = 1 - left / T;
            x.globalAlpha = on || !r ? 1 : 0.32;
            words(x, n, l, y - 7, { s: 16, w: on ? 650 : 500, c: css(on ? '--ink' : '--mut') });
            x.fillStyle = css('--soft');
            x.beginPath();
            x.roundRect(l, y, w, bh, 6);
            x.fill();
            if (on) {
              x.fillStyle = css(c);
              x.beginPath();
              x.roundRect(l, y, Math.max(5, w * clamp(k, 0, 1)), bh, 6);
              x.fill();
            }
            // the last slice of this bar is the whole of the next
            if (r < 3) {
              const f = rows[r + 1][0] / T,
                x0 = l + w * (1 - f),
                y1 = y + rh;
              x.fillStyle = css(rows[r + 1][2]);
              x.globalAlpha = left <= rows[r + 1][0] ? 0.2 : 0.09;
              x.beginPath();
              x.moveTo(x0, y + bh);
              x.lineTo(l + w, y + bh);
              x.lineTo(l + w, y1);
              x.lineTo(l, y1);
              x.fill();
            }
            if (on) {
              x.globalAlpha = 1;
              x.fillStyle = css('--ink');
              x.fillRect(l + w * clamp(k, 0, 1) - 1.5, y - 4, 3, bh + 8);
            }
            x.globalAlpha = 1;
            const D =
              r === 0
                ? ['Jan 1', 'Dec 31']
                : r === 1
                  ? ['Midnight', 'Midnight']
                  : r === 2
                    ? ['11 pm', 'Midnight']
                    : ['11:59 pm', 'Midnight'];
            if (W > 560) {
              words(x, D[1], l + w, y - 7, { s: 15, w: 500, a: 'right', c: css('--mut') });
            }
          });
        },
        { 'aria-label': 'Bars showing how far through the year each event falls' },
      );
      const go = v => {
        i = v;
        const [a, t, p, s] = DAY[v],
          q = yearAt(a);
        card.textContent = '';
        const b = H('div', { class: 'st-tx' }, card);
        const late = q.d === 'December 31';
        H(
          'strong',
          { class: 'st-y' },
          b,
          a === ALL
            ? 'January 1, midnight'
            : late
              ? a < 400
                ? q.c
                : yearAt(a, 30).c.replace(/:\d\d (?=[ap])/, ' ')
              : q.d,
        );
        H('h3', {}, b, t);
        H('p', {}, b, p);
        s(H('div', { class: 'st-side' }, card));
        g.redraw();
      };
      A.slider({
        min: 0,
        max: DAY.length - 1,
        v: 0,
        label: 'Step through the year',
        play: 4200,
        ticks: DAY.map(d => d[1]),
        f: v => `${v + 1} of ${DAY.length}`,
        on: go,
      });
    }, 'yearp');
    A.table(
      ['Date on the one-year calendar', 'What happens', 'Years ago'],
      DAY.map(d => [yearAt(d[0]).d + ', ' + yearAt(d[0]).c, d[1], d[0]]),
    );
    A.note(
      'The math: 105 million years divided by one year. One day equals 287,700 years, one hour equals 12,000, one minute equals 200, and one second equals 3⅓.',
    );
  },

  line_zoom() {
    A.tall(460);
    let v = ALL,
      to = ALL,
      t = 0;
    A.pane(h => {
      const g = canvas(
        h,
        (x, W, Hh) => {
          x.clearRect(0, 0, W, Hh);
          const l = 18,
            r = 22,
            top = 112,
            w = W - l - r,
            X = a => l + w * (1 - a / v),
            lh = (Hh - top - 46) / 4,
            small = W < 560;
          words(x, SPAN(v), l, 54, { s: small ? 30 : 42, w: 700, f: "'National Park',sans-serif", c: css('--hi') });
          words(x, 'from the left edge to today', l, 82, { s: 18, w: 400, c: css('--mut') });
          LANE.forEach((L, i) => {
            const y = top + i * lh,
              c = css(L.c);
            x.fillStyle = css('--line');
            x.fillRect(l, y + lh - 2, w, 1);
            words(x, L.n, l, y + 16, { s: 16, w: 650, c: css('--ink') });
            const by = y + 26,
              bh = Math.min(26, lh * 0.24);
            L.s
              .filter(s => s[1] < v * 0.999)
              .sort((a, b) => b[3] - a[3])
              .reduce((R, s) => {
                const a = clamp(X(Math.min(s[0], v)), l, W - r),
                  b = X(s[1]);
                if (b - a < 2) return R;
                let k = 0;
                while (R.some(q => q.k === k && q.a < b + 3 && q.b > a - 3)) k++;
                if (k > 1) return R;
                R.push({ a, b, k });
                const yy = by + k * (bh + 3);
                x.fillStyle = c;
                x.globalAlpha = k ? 0.5 : 0.9;
                x.beginPath();
                x.roundRect(a, yy, b - a, bh, 5);
                x.fill();
                x.globalAlpha = 1;
                x.font = "600 15px 'Source Sans 3',sans-serif";
                const tw = x.measureText(s[2]).width;
                if (tw < b - a - 14) words(x, s[2], Math.max(a + 8, l + 8), yy + bh / 2 + 5, { s: 15, c: '#fff' });
                else if (a - tw - 8 > l + 90)
                  words(x, s[2], a - 7, yy + bh / 2 + 5, { s: 15, a: 'right', c: css('--ink') });
                return R;
              }, []);
            const my =
                by +
                (L.s.filter(s => s[1] < v * 0.999 && X(s[1]) - clamp(X(Math.min(s[0], v)), l, W - r) >= 2).length > 1
                  ? 2 * (bh + 3)
                  : bh + 3) +
                14,
              U = [];
            L.m
              .filter(m => m[0] <= v * 1.0001)
              .sort((a, b) => b[2] - a[2])
              .forEach(m => {
                const a = X(m[0]);
                x.font = "500 15.5px 'Source Sans 3',sans-serif";
                const tw = x.measureText(m[1]).width + 16,
                  right = a + tw < W - 6;
                let x0 = right ? a : a - tw;
                if (!right && x0 < l) return;
                for (let k = 0; k < 3; k++) {
                  const yy = my + k * 20;
                  if (yy > y + lh - 4) return;
                  if (!U.some(q => q.k === k && q.a < x0 + tw + 4 && q.b > x0 - 4)) {
                    U.push({ a: x0, b: x0 + tw, k });
                    x.fillStyle = c;
                    x.beginPath();
                    x.arc(a, yy - 5, 5, 0, 7);
                    x.fill();
                    words(x, m[1], right ? a + 10 : a - 10, yy, {
                      s: 15.5,
                      w: 500,
                      a: right ? 'left' : 'right',
                      c: css('--ink'),
                    });
                    return;
                  }
                }
              });
          });
          words(x, `${SPAN(v)} ago`, l, Hh - 14, { s: 16, w: 500, c: css('--mut') });
          words(x, 'Today', W - r, Hh - 14, { s: 16, w: 500, a: 'right', c: css('--mut') });
        },
        { 'aria-label': 'Four lanes of time: rock and river, ice, living things, people' },
      );
      const run = () => {
        cancelAnimationFrame(t);
        const f = () => {
          const d = Math.log(to / v);
          if (Math.abs(d) < 0.004) {
            v = to;
            g.redraw();
            return;
          }
          v *= Math.exp(d * 0.16);
          g.redraw();
          t = requestAnimationFrame(f);
        };
        env.TR.reduced ? ((v = to), g.redraw()) : f();
      };
      A.on(() => cancelAnimationFrame(t));
      const a = Math.log10(ALL),
        b = Math.log10(60);
      const set = A.slider({
        min: 0,
        max: 100,
        step: 0.5,
        v: 0,
        label: 'Zoom in',
        play: 110,
        f: q => SPAN(10 ** (a + ((b - a) * q) / 100)),
        on: q => {
          to = 10 ** (a + ((b - a) * q) / 100);
          run();
        },
      });
      const at = q => ((Math.log10(q) - a) / (b - a)) * 100;
      A.seg(
        [
          [ALL, 'Rock'],
          [3e6, 'Ice ages'],
          [22e3, 'Since the ice'],
          [3100, 'One tree’s life'],
          [180, 'Since 1851'],
        ],
        ALL,
        q => set(at(q)),
      );
    }, 'plain');
    A.table(
      ['Lane', 'Event', 'From (years ago)', 'To (years ago)'],
      LANE.flatMap(L => [...L.s.map(s => [L.n, s[2], s[0], s[1]]), ...L.m.map(m => [L.n, m[1], m[0], null])]),
    );
    A.note(
      'Dates come from the pages of this handbook, where sources and uncertainties are listed. Round numbers are estimates.',
    );
  },

  line_walk() {
    A.tall(520);
    let k = 'rock',
      n = 100;
    const gap = q => {
      const i = q * FT * 12;
      return i >= 18
        ? `${+(i / 12).toFixed(1)} feet`
        : i >= 1.5
          ? `${Math.round(i)} inches`
          : i >= 0.8
            ? 'One inch'
            : i >= 0.37
              ? 'Half an inch'
              : i >= 0.18
                ? 'A quarter of an inch'
                : i >= 0.06
                  ? 'The width of a grain of rice'
                  : i >= 0.02
                    ? 'The thickness of a credit card'
                    : i >= 0.003
                      ? 'The thickness of a sheet of paper'
                      : 'Less than the thickness of a hair';
    };
    const rows = () => {
      const [, span, E] = WALK[k];
      return E.map(([a, t]) => {
        const left = (a / span) * n,
          s = n - left;
        return {
          t,
          a,
          left,
          w:
            a === 0
              ? 'The last step'
              : a >= span * 0.997
                ? 'Start here'
                : left < 1
                  ? `${gap(left)} before the end`
                  : `Step ${Math.round(s)}`,
        };
      });
    };
    A.pane(h => {
      const b = H('div', { class: 'walk' }, h);
      const draw = () => {
        b.textContent = '';
        const [name, span] = WALK[k];
        H('h3', {}, b, `${name}, in ${n} steps`);
        H(
          'p',
          { class: 'lede' },
          b,
          `Each step represents ${SPAN(span / n)}. You need about ${fmt(Math.round((n * FT) / 10) * 10)} feet of trail. Assign each stop to one person in the group, and have them stand there and read their line.`,
        );
        const l = H('ol', {}, b);
        rows().forEach(r => {
          const q = H('li', {}, l);
          H('strong', {}, q, r.w);
          H('span', {}, q, r.t);
        });
      };
      h._d = draw;
      draw();
      A.select(
        'Walk',
        Object.entries(WALK).map(([q, w]) => [q, w[0]]),
        k,
        v => {
          k = v;
          draw();
        },
      );
      A.slider({
        min: 10,
        max: 500,
        step: 10,
        v: n,
        label: 'Steps',
        on: v => {
          n = v;
          draw();
        },
      });
      A.btn(
        'Print this walk',
        () =>
          A.print(f => {
            const [name, span] = WALK[k];
            H('p', { class: 'ck' }, f, 'A walk through time');
            H('h1', {}, f, `${name}, in ${n} steps`);
            H(
              'p',
              {},
              f,
              `Each step represents ${SPAN(span / n)}. Allow about ${fmt(Math.round((n * FT) / 10) * 10)} feet of trail. Assign each stop to one person, and have them read their line when the group arrives.`,
            );
            const u = H('ul', {}, f);
            rows().forEach(r => H('li', {}, u, `${r.w}: ${r.t}`));
            H('h2', {}, f, 'At the end, ask');
            H(
              'p',
              {},
              f,
              'Which stop surprised you by arriving so late? Look back at how far you walked before anyone was here to see it.',
            );
          }),
        true,
      );
    }, 'walkp');
    A.note('One step equals 2½ feet here. Count your own steps over 25 feet of trail and adjust.');
  },
};
