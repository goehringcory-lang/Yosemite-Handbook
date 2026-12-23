import { S, H, frame, path, hoverX, mark, tip, fmt, linfit, nice, rowName } from './chart.js';
import { WEB } from './chapters.js';
import { TREES } from './field/forest.js';
import { PLANTS } from './field/plants.js';
import { get } from './guide.js';
const FT = 3.28084,
  MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const C = () => ({
  a: css('--c1'),
  b: css('--c2'),
  c: css('--c3'),
  d: css('--c4'),
  ink: css('--ink'),
  mut: css('--mut'),
  grid: css('--line'),
});
const num = o =>
  Object.keys(o)
    .map(Number)
    .sort((a, b) => a - b);
export const ROCK = {
  meta: ['Older rocks, cooked and squeezed', '#6e5a86', 'before 125 million years'],
  fg: ['Western foothill granites', '#c0a13f', 'about 123 to 105 million years'],
  elc: ['El Capitan and Taft granites', '#d9773f', 'about 106 million years'],
  gr: ['Other granites and diorites', '#d9c7ae', 'mostly 120 to 85 million years'],
  t1: ['Tuolumne rim: Kuna Crest', '#2c5a78', 'from about 95 million years'],
  t2: ['Half Dome Granodiorite', '#4f93b5', '93 to 89 million years'],
  t3: ['Cathedral Peak Granodiorite', '#9ccbd8', 'younger than Half Dome'],
  t4: ['Johnson porphyry', '#e8556d', 'last, by about 85 million years'],
  vol: ['Volcanic rocks', '#8a3d2e', 'the last 23 million years or so'],
  ice: ['Glacial deposits', '#b9c7a2', 'ice ages'],
  sed: ['River gravel, sand and talus', '#dcdcb0', 'recent'],
  water: ['Water and glaciers', '#3f7fa6', 'today'],
};
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const ZN = [
  ['Foothill woodland', 1800, 3000, '#c9a24a'],
  ['Lower montane forest', 3000, 6000, '#7fa04a'],
  ['Upper montane forest', 6000, 8000, '#3f8a62'],
  ['Subalpine forest', 8000, 9500, '#4a87b0'],
  ['Alpine', 9500, 14000, '#a89ad0'],
];
export const zone = f => (ZN.find(z => f >= z[1] && f < z[2]) || ['Below the zones we map'])[0];
// what kind of plant a record with a height is. The cards of the Trees and Plants pages say which is which.
const sciIn = groups => new Set(groups.flatMap(g => g.cards.map(c => c.s)));
let treeSci, shrubSci;
export const PLANT_TYPES = ['Shrubs', 'Wildflowers', 'Sedges and grasses'];
function plantType(p) {
  treeSci ||= sciIn(TREES.groups);
  shrubSci ||= sciIn(PLANTS.groups.filter(g => g.g.startsWith('Shrubs')));
  if (treeSci.has(p.s)) return 'Trees';
  // Labrador tea and Eastwood's willow are shrubs that have no card of their own.
  if (shrubSci.has(p.s) || p.s === 'Rhododendron columbianum' || p.s === 'Salix eastwoodiae') return 'Shrubs';
  return /\b(sedge|grass|rush)/i.test(p.n) ? 'Sedges and grasses' : 'Wildflowers';
}
export const LB = {
  park: [
    ['Yosemite Valley', 26.5, 51.7],
    ['Tuolumne Meadows', 48.4, 36.1],
    ['Hetch Hetchy', 17, 27.7],
    ['Wawona', 22.8, 73.3],
    ['Mount Lyell', 57.3, 51.7],
    ['Tower Peak', 34.2, 6.1],
    ['Crane Flat', 6.9, 47.6],
    ['Mount Hoffmann', 36.6, 39.2],
  ],
  valley: [
    ['Half Dome', 34.23, 50.52],
    ['El Capitan', 25.25, 50.52],
    ['Glacier Point', 30.69, 51.94],
    ['Yosemite Falls', 28.89, 48.84],
    ['Clouds Rest', 38.25, 48.03],
    ['Three Brothers', 27.12, 50.14],
    ['Bridalveil Meadow', 23.05, 53.24],
  ],
  tuol: [
    ['Tuolumne Meadows', 48.44, 36.11],
    ['Cathedral Peak', 45.84, 39.34],
    ['Tenaya Lake', 40.96, 41.05],
    ['Mount Conness', 53.58, 26.3],
    ['Mount Hoffmann', 36.6, 39.22],
    ['Half Dome', 34.23, 50.52],
    ['Mount Lyell', 57.32, 51.67],
  ],
};
let D, TR, A;
export function init(d, t, a) {
  D = d;
  TR = t;
  A = a;
}
// ---- helpers for the map overlay
function paintGeo(show) {
  const u = D.geo.u,
    cl = new Array(u.length + 1);
  u.forEach((q, i) => {
    cl[i + 1] = show(q[3]) ? hex(ROCK[q[3]][1]) : null;
  });
  TR.draw(x => {
    const im = x.createImageData(1550, 2025),
      d = im.data,
      g = D.geog;
    for (let i = 0; i < g.length; i++) {
      const c = cl[g[i]];
      if (c) {
        const k = i * 4;
        d[k] = c[0];
        d[k + 1] = c[1];
        d[k + 2] = c[2];
        d[k + 3] = 200;
      }
    }
    x.putImageData(im, 0, 0);
  });
}
let fp = null;
export function firePaths() {
  if (fp) return fp;
  fp = D.fire.f.map(f => {
    const p = new Path2D();
    f[4].forEach(r => {
      let x = r[0],
        y = r[1];
      p.moveTo(x / 2, 2025 - y / 2);
      for (let i = 2; i < r.length; i += 2) {
        x += r[i];
        y += r[i + 1];
        p.lineTo(x / 2, 2025 - y / 2);
      }
      p.closePath();
    });
    return p;
  });
  return fp;
}
function paintFire(y, mode, only) {
  const P = firePaths();
  TR.draw(x => {
    D.fire.f.forEach((f, i) => {
      if (f[0] > y || (only && !only(f))) return;
      const g = y - f[0];
      x.fillStyle =
        mode === 't'
          ? { RX: 'rgba(74,148,196,.72)', ML: 'rgba(126,92,178,.72)' }[f[2]] || 'rgba(214,92,32,.72)'
          : g <= 1
            ? 'rgba(255,92,20,.95)'
            : g <= 10
              ? 'rgba(214,88,34,.72)'
              : g <= 30
                ? 'rgba(168,84,48,.55)'
                : 'rgba(120,80,60,.42)';
      x.fill(P[i], 'evenodd');
    });
  });
}
export function firesAt(x, z) {
  const c = document.createElement('canvas').getContext('2d'),
    P = firePaths(),
    o = [];
  D.fire.f.forEach((f, i) => {
    if (
      c.isPointInPath(P[i], x * 25, z * 25, 'evenodd') &&
      !o.some(q => q[0] === f[0] && q[1].toLowerCase() === f[1].toLowerCase())
    )
      o.push(f);
  });
  return o;
}
export const gi = (x, z) =>
  Math.min(2024, Math.max(0, Math.floor(z * 25))) * 1550 + Math.min(1549, Math.max(0, Math.floor(x * 25)));
function mapStage(o) {
  A.map();
  TR.set(o);
  TR.view(o.view);
  A.click(o.click || (q => A.place(q)));
}
const tbl = (c, r) => A.table(c, r);
const lines = (f, xs, ser) =>
  ser.forEach(s =>
    S(
      'path',
      {
        d: path(xs.map((x, i) => [f.X(x), s.v[i] == null ? NaN : f.Y(s.v[i])])),
        fill: 'none',
        stroke: s.c,
        'stroke-width': s.w || 2,
        opacity: s.o ?? 1,
        'stroke-linejoin': 'round',
      },
      f.g,
    ),
  );
const ends = (f, L) => {
  L.sort((a, b) => a[1] - b[1]);
  let y = -99;
  L.forEach(l => {
    const v = Math.max(l[1], y + 17);
    y = v;
    S('text', { x: l[0], y: v + 5, class: 'dl', 'text-anchor': l[3] || 'start' }, f.s, l[2]);
  });
};
const roll = (v, n) =>
  v.map((_, i) => {
    const w = v.slice(Math.max(0, i - n), i + n + 1).filter(q => q != null);
    return w.length > n ? w.reduce((a, b) => a + b, 0) / w.length : null;
  });
export function bars(host, rows, o) {
  // horizontal bars [label,val,color,tiprows,valtext]
  const L = o.l || 190;
  const f = frame(host, {
    x: [0, o.max],
    y: [0, 1],
    noY: true,
    noX: !o.xf,
    xf: o.xf,
    m: { l: L, r: o.r || 90, t: o.t || 20, b: o.xf ? 30 : 14 },
  });
  const n = rows.length,
    h = (f.H - f.m.t - f.m.b) / n,
    bh = Math.min(34, h * 0.62);
  rows.forEach((r, i) => {
    const y = f.m.t + h * i + (h - bh) / 2;
    const g = S('g', {}, f.g);
    S('rect', { x: 0, y: f.m.t + h * i, width: f.W, height: h, fill: 'transparent' }, g);
    S('rect', { x: L, y, width: Math.max(2, f.X(r[1]) - L), height: bh, rx: 3, fill: r[2] }, g);
    rowName(g, L - 10, y + bh / 2, r[0]);
    S('text', { x: f.X(r[1]) + 8, y: y + bh / 2 + 5, class: 'dl' }, g, r[4] ?? fmt(r[1]));
    mark(g, r[3] || [r[0].replace('|', ' '), [r[4] ?? fmt(r[1]), o.unit || '']]);
  });
  return f;
}
const doyD = d =>
  new Date(Date.UTC(2025, 0, 1 + Math.round(d))).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
const WM = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
  WMi = [0, 31, 61, 92, 123, 151, 182, 212, 243, 273, 304, 335].map(d => d / 5);
const wyax = { xt: WMi, xf: v => WM[WMi.indexOf(v)] };
const wd = i => {
  const d = new Date(Date.UTC(2024, 9, 1 + i * 5));
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
};

export const ST = {
  home() {
    mapStage({ view: 'park', labels: LB.park });
    A.note('Drag to turn the park. Scroll to fly closer. Click anywhere to ask what happened there.');
  },
  rockmap() {
    mapStage({ view: 'park', relief: 1, labels: LB.park });
    paintGeo(() => true);
    A.click(q => {
      const g = D.geog[gi(q.x, q.z)],
        u = g && D.geo.u[g - 1];
      u ? A.read(u[1], `${ROCK[u[3]][0]}, ${ROCK[u[3]][2]}`) : A.read('Not mapped here', '');
    });
    A.note('Click the map to name the rock. Some small units are grouped by their closest family.');
    A.legend(
      Object.values(ROCK).map(r => ({ c: r[1], l: r[0] })),
      1,
    );
  },
  rockbuild() {
    mapStage({ view: 'tuol', relief: 1, labels: LB.tuol });
    const st = [
      ['meta', 'Before the granite', 'Old sea-floor rocks, folded and heated'],
      ['fg', '123 to 105 million years ago', 'Western foothill granites arrive'],
      ['elc', 'About 106 million years ago', 'El Capitan and Taft granites'],
      ['t1', 'About 95 million years ago', 'The rim of the Tuolumne bullseye'],
      ['t2', '93 to 89 million years ago', 'Half Dome Granodiorite, batch by batch'],
      ['t3', 'After 89 million years ago', 'Cathedral Peak Granodiorite fills the middle'],
      ['t4', 'By about 85 million years ago', 'The last small pulse in the center'],
    ];
    const go = i => {
      const on = new Set(st.slice(0, i + 1).map(s => s[0]));
      paintGeo(c => on.has(c));
      A.read(st[i][1], st[i][2]);
    };
    A.slider({ min: 0, max: 6, v: 6, label: 'Rock arriving over time', play: 900, on: go });
    A.legend(
      st.map(s => ({ c: ROCK[s[0]][1], l: ROCK[s[0]][0] })),
      1,
    );
    A.note(
      'Other granites of the same age range are left uncolored here because we have not matched a date to each one.',
    );
  },
  rocktime() {
    A.chart(h => {
      const c = C(),
        R = [
          ['Western foothill granites', 123, 105, ROCK.fg[1]],
          ['El Capitan Granite', 106.1, 104.9, ROCK.elc[1]],
          ['Whole Tuolumne suite', 95, 85, '#5f8fa8'],
          ['Half Dome Granodiorite alone', 92.8, 88.8, ROCK.t2[1]],
          ['One big blob, cooling (model)', 92.8, 92.3, c.mut],
        ];
      const f = frame(h, {
        x: [126, 82],
        y: [0, 1],
        noY: true,
        xt: [125, 120, 115, 110, 105, 100, 95, 90, 85],
        m: { l: Math.min(250, h.clientWidth * 0.34), r: 24, t: 34, b: 34 },
        yl: 'Millions of years ago',
      });
      const n = R.length,
        k = (f.H - f.m.t - f.m.b) / n,
        sm = f.W < 560,
        bh = sm ? 14 : 30;
      [125, 120, 115, 110, 105, 100, 95, 90, 85].forEach(v =>
        S('line', { x1: f.X(v), x2: f.X(v), y1: f.m.t, y2: f.H - f.m.b, class: 'grid' }, f.g),
      );
      R.forEach((r, i) => {
        const y = f.m.t + k * i + k / 2,
          g = S('g', {}, f.g);
        S(
          'rect',
          { x: f.X(r[1]), y: y - 15, width: Math.max(5, f.X(r[2]) - f.X(r[1])), height: bh, rx: 4, fill: r[3] },
          g,
        );
        rowName(g, f.m.l - 12, y, r[0]);
        const d = r[1] - r[2],
          t =
            i === 4
              ? 'under 0.5 million years'
              : i === 1
                ? '105.5, within error'
                : `${r[1]} to ${r[2]}  (${fmt(d)} million years)`;
        if (sm) {
          S('text', { x: Math.min(f.X(r[1]), f.W - t.length * 7), y: y + 16 }, g, t);
          return;
        }
        const right = f.X(r[2]) + 10 + t.length * 7.4 < f.W;
        S(
          'text',
          { x: right ? f.X(r[2]) + 10 : f.X(r[1]) - 10, y: y + 5, 'text-anchor': right ? 'start' : 'end' },
          g,
          t,
        );
      });
    });
    tbl(
      ['Rock', 'Oldest (million years)', 'Youngest'],
      [
        ['Western foothill granites', 123, 105],
        ['El Capitan Granite', 105.5, 105.5],
        ['Tuolumne suite', 95, 85],
        ['Half Dome Granodiorite', 92.8, 88.8],
      ],
    );
  },
  ice() {
    mapStage({
      view: 'ice',
      ice: true,
      labels: [...LB.tuol, ['Hetch Hetchy', 17, 27.7], ['Harden Lake', 22.2, 33.4], ['Tower Peak', 34.2, 6.1]].map(
        l => [l[0], l[1], l[2], 700],
      ),
    });
    const go = v => {
      const t = v / 100;
      TR.iceLine(t <= 0 ? -3000 : 900 + t * 3300);
      A.read(
        t <= 0
          ? 'About 20,000 years ago'
          : t >= 1
            ? 'Today'
            : `About ${fmt(Math.round((18 - 3 * t) * 10) / 10)} thousand years ago`,
        t <= 0
          ? 'Ice at its greatest extent'
          : t >= 1
            ? 'Only scraps of ice are left near Mount Lyell'
            : 'Low ice goes first. High basins hold on longest.',
      );
    };
    A.slider({ min: 0, max: 100, v: 0, label: 'Melt the ice', play: 45, on: go });
    A.legend([
      { c: '#cce6f2', l: 'Thin ice' },
      { c: '#6ba8cc', l: 'Ice more than 4,000 feet deep' },
    ]);
    A.click(q => {
      const g = D.G,
        i = Math.min(g.dem.h - 1, Math.floor(q.z / 0.12)) * g.dem.w + Math.min(g.dem.w - 1, Math.floor(q.x / 0.12)),
        t = g.ice[i] * 6 * FT;
      A.read(
        t > 0 ? `About ${fmt(Math.round(t / 50) * 50)} feet of ice here` : 'No ice here at the peak',
        'Our estimate at the ice maximum, about 20,000 years ago',
      );
    });
    A.note(
      'Click the ice to read its depth. Extent is mapped. Depth is our estimate, and the order of melting is an illustration.',
    );
  },
  valleyage() {
    mapStage({ view: 'valleyW', labels: LB.valley });
    A.legend([]);
    A.note('Look down the Valley from the west. Drag to stand where you like.');
  },
  lyell() {
    mapStage({
      view: 'lyell',
      lyell: true,
      labels: [
        ['Mount Lyell', 57.32, 51.67],
        ['Mount Maclure', 56.58, 51.19],
      ],
      mask: true,
    });
    A.note(
      'Satellite image from September 17, 2025, when most of the winter snow has melted. What is left of the ice sits on the shaded north side, just below these two peaks. From space, bare ice, old snow and pale granite can look alike.',
    );
  },
  rfmap() {
    mapStage({ view: 'valley', labels: LB.valley });
    const R = D.rockfall.e
      .map(e => ({
        y: e[0],
        m: e[1],
        x: e[2] / 1000,
        z: 81 - e[3] / 1000,
        vol: e[4],
        loc: D.rockfall.loc[e[5]],
        d: e[8],
        s: e[4] >= 10000 ? 20 : e[4] >= 1000 ? 14 : e[4] >= 100 ? 10 : 6.5,
        c: '#f0b429',
      }))
      .filter(p => p.x > 0 && p.x < 62 && p.z > 0 && p.z < 81);
    const go = y => {
      const v = R.filter(p => p.y <= y);
      v.forEach(p => (p.c = p.y >= y - 2 ? '#ff5a36' : '#f0b429'));
      TR.points(v);
      const n = v.length;
      A.read(`${y}: ${fmt(n)} recorded so far`, `${v.filter(p => p.y === y).length} this year`);
    };
    A.slider({ min: 1857, max: 2025, v: 2025, label: 'Year', play: 70, on: go });
    A.hover(
      p =>
        p && [
          p.loc || 'Yosemite',
          [`${p.m ? MO[p.m - 1] + ' ' : ''}${p.y}`, ''],
          p.vol >= 0 ? [fmt(p.vol) + ' cubic meters', p.vol >= 1000 ? '(large)' : ''] : 'Size not recorded',
        ],
    );
    A.note('Eight more events lie outside this map. Early records are incomplete.');
    A.legend([{ c: '#ff5a36', l: 'Last two years' }, { c: '#f0b429', l: 'Earlier' }, { l: 'Bigger dot, more rock' }]);
  },
  rfmonth() {
    let mode = 'share';
    A.chart(h => {
      const c = C(),
        e = D.rockfall.e.filter(r => r[1]),
        n = Array(12).fill(0),
        b = Array(12).fill(0);
      e.forEach(r => {
        n[r[1] - 1]++;
        if (r[4] >= 100) b[r[1] - 1]++;
      });
      const N = e.length,
        B = b.reduce((a, q) => a + q, 0);
      h.textContent = '';
      h.classList.add('two');
      const ps = [H('div', { class: 'pane' }, h), H('div', { class: 'pane' }, h)];
      [
        [n, N, 'All recorded events', c.a],
        [b, B, 'Large events only (100 cubic meters or more)', c.b],
      ].forEach(([v, t, l, col], pi) => {
        const d = ps[pi];
        const p = v.map(q => (100 * q) / t);
        const f = frame(d, {
          x: [-0.5, 11.5],
          y: [0, 20],
          xt: [...Array(12).keys()],
          xf: i => MO[i],
          yf: q => q + '%',
          yl: l + ': share by month',
          m: { t: 36 },
        });
        S('line', { x1: f.m.l, x2: f.W - f.m.r, y1: f.Y(8.33), y2: f.Y(8.33), class: 'ref' }, f.g);
        const w = ((f.W - f.m.l - f.m.r) / 12) * 0.66;
        p.forEach((q, i) =>
          mark(
            S(
              'rect',
              {
                x: f.X(i) - w / 2,
                y: f.Y(q),
                width: w,
                height: f.Y(0) - f.Y(q),
                rx: 3,
                fill: col,
                opacity: i < 4 || i === 11 ? 1 : 0.42,
              },
              f.g,
            ),
            [MO[i], [v[i], 'events'], [fmt(q) + '%', 'of the total']],
          ),
        );
        S('text', { x: f.X(8), y: f.Y(8.33) - 6, 'text-anchor': 'middle', class: 'halo' }, f.g, 'an even share');
      });
    });
    const e = D.rockfall.e.filter(r => r[1]);
    tbl(
      ['Month', 'All events', 'Large events'],
      MO.map((m, i) => [m, e.filter(r => r[1] === i + 1).length, e.filter(r => r[1] === i + 1 && r[4] >= 100).length]),
    );
    A.legend([{ l: 'Solid bars are December through April' }]);
  },
  rftrig() {
    const n = {},
      T = D.rockfall.trg;
    D.rockfall.e.forEach(e => {
      n[T[e[7]]] = (n[T[e[7]]] || 0) + 1;
    });
    const has = (k, q) => k.split(/[,/]/).includes(q);
    const G = [
      ['Rain or snow', k => has(k, 'P') || k === 'RS'],
      ['No trigger recognized|by a good observer', k => k === 'UNR'],
      ['Too little information', k => k === 'UKN'],
      ['Snowmelt', k => k === 'SM'],
      ['Heating and cooling', k => k === 'TS'],
      ['Earthquake', k => k === 'EQ'],
      ['Freezing and thawing', k => has(k, 'FT') || k === 'F/T'],
    ];
    const used = new Set(),
      r = G.map(g => {
        let s = 0;
        for (const k in n)
          if (!used.has(k) && g[1](k)) {
            used.add(k);
            s += n[k];
          }
        return [g[0], s];
      });
    const o = Object.keys(n)
      .filter(k => !used.has(k))
      .reduce((a, k) => a + n[k], 0);
    r.push(['Everything else|and mixed causes', o]);
    const t = D.rockfall.e.length;
    A.chart(h => {
      const c = C();
      bars(
        h,
        r.map((q, i) => [q[0], q[1], i === 4 ? c.b : c.a, null, `${fmt(q[1])}  (${Math.round((100 * q[1]) / t)}%)`]),
        { max: Math.max(...r.map(q => q[1])), unit: 'events', r: 110 },
      );
    });
    tbl(
      ['Recorded trigger', 'Events'],
      r.map(q => [q[0].replace('|', ' '), q[1]]),
    );
    A.note(
      '“Heating and cooling” is rarely written down because it leaves no storm to blame. The crack study suggests it does more than this chart shows.',
    );
  },
  temp() {
    let k = 'HH';
    const go = v => {
      k = v;
      A.redraw();
    };
    A.seg(
      [
        ['HH', 'Hetch Hetchy'],
        ['HQ', 'Yosemite Valley'],
      ],
      k,
      go,
    );
    A.chart(h => {
      const c = C(),
        d = D.climate[k],
        a = d.y[0],
        b = 2025,
        ys = [];
      for (let y = a; y <= b; y++) ys.push(y);
      const g = q =>
        ys.map(y => {
          const i = d.y.indexOf(y);
          return i < 0 ? null : d[q][i];
        });
      const tn = g('tn'),
        tx = g('tx');
      const f = frame(h, {
        x: [a, b],
        m: { r: 92 },
        y: [-6, 8],
        xt: nice(a, b, 6),
        yf: v => (v > 0 ? '+' : '') + v + '°',
        yl: 'Yearly average compared with 1951–1980, °F',
      });
      ys.forEach((y, i) => {
        [
          [tn, c.a],
          [tx, c.b],
        ].forEach(
          ([v, q]) => v[i] != null && S('circle', { cx: f.X(y), cy: f.Y(v[i]), r: 2.6, fill: q, opacity: 0.45 }, f.g),
        );
      });
      const rn = roll(tn, 4),
        rx = roll(tx, 4);
      lines(f, ys, [
        { v: rn, c: c.a, w: 3 },
        { v: rx, c: c.b, w: 3 },
      ]);
      const l = v => [...v].reverse().find(q => q != null);
      ends(f, [
        [f.X(b) + 4, f.Y(l(rn)), 'Nights'],
        [f.X(b) + 4, f.Y(l(rx)), 'Afternoons'],
      ]);
      hoverX(f, ys, i => [
        String(ys[i]),
        [tn[i] == null ? '–' : (tn[i] > 0 ? '+' : '') + tn[i].toFixed(1) + ' °F', 'nights', c.a],
        [tx[i] == null ? '–' : (tx[i] > 0 ? '+' : '') + tx[i].toFixed(1) + ' °F', 'afternoons', c.b],
      ]);
      tbl(
        ['Year', 'Nights (°F vs 1951–80)', 'Afternoons'],
        d.y.map((y, i) => [y, d.tn[i], d.tx[i]]),
      );
    });
    A.legend([
      { c: 'var(--c1)', l: 'Night lows' },
      { c: 'var(--c2)', l: 'Afternoon highs' },
      { l: 'Lines are 9-year averages. Gaps are incomplete years.' },
    ]);
  },
  warm() {
    mapStage({ view: 'park', relief: 1, labels: LB.park });
    const hy = D.hyps,
      T = hy.reduce((a, b) => a + b, 0),
      area = (lo, hi) =>
        (hy.reduce((s, v, i) => {
          const a = 1500 + i * 250;
          return s + (v * Math.max(0, Math.min(hi, a + 250) - Math.max(lo, a))) / 250;
        }, 0) /
          T) *
        100;
    const go = v => {
      const u = (v / 3.5) * 1000;
      TR.bands(ZN.map((z, i) => [z[1] + u - (i ? 0 : 3000), z[2] + u + (i === 4 ? 9e3 : 0), z[3], 0.62]));
      const a = area(9500 + u, 2e4),
        b = area(9500, 2e4);
      A.read(
        v ? `+${v} °F moves each zone up about ${fmt(Math.round(u / 10) * 10)} feet` : 'Today’s zones',
        `Room at alpine temperatures: ${a.toFixed(a < 10 ? 1 : 0)}% of the park${v ? ` (now ${b.toFixed(0)}%)` : ''}`,
      );
    };
    A.slider({ min: 0, max: 8, step: 0.5, v: 0, label: 'Warming, °F', play: 350, on: go });
    A.legend(ZN.map(z => ({ c: z[3], l: z[0] })));
    A.note('Arithmetic, not a forecast. It assumes 3.5 °F per 1,000 feet and moves the zone lines by that much.');
  },
  snowsat() {
    mapStage({ view: [31, 41, 100, 180, 56], a: 'dry', b: 'wet', wipe: 0.5, labels: LB.park, mask: true });
    A.wipe('April 6, 2022', 'April 6, 2023');
    A.slider({
      min: 0,
      max: 100,
      v: 50,
      label: 'Sweep between the two years',
      on: v => {
        TR.U.uWipe.value = v / 100;
        TR.dirty = true;
        A.wipeAt(v / 100);
      },
    });
    A.legend([]);
    A.note(
      'Copernicus Sentinel-2 satellite images. Snow water at Tuolumne Meadows on April 1: 4.3 inches in 2022, 51.2 inches in 2023.',
    );
  },
  swe() {
    let st = 'TUM',
      yr = 2026;
    A.seg(
      [
        ['DAN', 'Dana Meadows'],
        ['TUM', 'Tuolumne Meadows'],
        ['GIN', 'Gin Flat'],
      ],
      st,
      v => {
        st = v;
        A.redraw();
      },
    );
    A.slider({
      min: 1983,
      max: 2026,
      v: yr,
      label: 'Winter ending in',
      play: 420,
      on: v => {
        yr = v;
        A.redraw();
      },
    });
    A.chart(h => {
      const c = C(),
        d = D.snow[st],
        ys = num(d.cur);
      const xs = [...Array(73).keys()],
        mx = Math.max(...ys.flatMap(y => d.cur[y].map(v => v || 0)));
      const f = frame(h, {
        x: [0, 72],
        y: [0, Math.ceil(mx / 10) * 10],
        ...wyax,
        yl: `Water held in the snow, inches. ${d.n}, ${fmt(d.ft)} feet`,
      });
      ys.forEach(y => y !== yr && lines(f, xs, [{ v: d.cur[y].slice(0, 73), c: c.mut, w: 1, o: 0.28 }]));
      const med = xs.map(i => {
        const q = ys
          .map(y => d.cur[y][i])
          .filter(v => v != null)
          .sort((a, b) => a - b);
        return q.length > 8 ? q[q.length >> 1] : null;
      });
      lines(f, xs, [{ v: med, c: c.b, w: 2.5 }]);
      const v = d.cur[yr];
      if (v) lines(f, xs, [{ v: v.slice(0, 73), c: c.a, w: 3.5 }]);
      S('line', { x1: f.X(182 / 5), x2: f.X(182 / 5), y1: f.m.t, y2: f.H - f.m.b, class: 'ref' }, f.g);
      S('text', { x: f.X(182 / 5) + 6, y: f.m.t + 12 }, f.g, 'April 1');
      const a = d.apr1[yr];
      A.read(
        v ? `Winter ${yr - 1}–${String(yr).slice(2)}` : `${yr}: record too patchy to draw`,
        a != null ? `${a} inches of water on April 1` : 'No April 1 reading',
      );
      hoverX(f, xs, i => [
        wd(i),
        [v && v[i] != null ? v[i] + ' in' : '–', String(yr), c.a],
        [med[i] != null ? fmt(med[i]) + ' in' : '–', 'middle year', c.b],
      ]);
      tbl(
        ['Winter', 'April 1 water, inches'],
        num(d.apr1).map(y => [y, d.apr1[y]]),
      );
    });
    A.legend([
      { c: 'var(--c1)', l: 'Chosen winter' },
      { c: 'var(--c2)', l: 'Middle (median) winter' },
      { c: 'var(--mut)', l: 'Every other winter' },
    ]);
  },
  apr1() {
    let st = 'TUM';
    const O = Object.entries(D.snow).sort((a, b) => b[1].ft - a[1].ft);
    A.select(
      'Station',
      O.map(([k, v]) => [k, `${v.n}, ${fmt(v.ft)} ft`]),
      st,
      v => {
        st = v;
        A.redraw();
      },
    );
    A.chart(h => {
      const c = C(),
        d = D.snow[st],
        ys = num(d.apr1),
        v = ys.map(y => d.apr1[y]),
        r = linfit(ys, v),
        m = v.reduce((a, b) => a + b, 0) / v.length;
      const f = frame(h, {
        x: [1979, 2027],
        y: [0, Math.ceil(Math.max(...v) / 10) * 10],
        xt: [1980, 1990, 2000, 2010, 2020],
        yl: 'Water in the snow on April 1, inches',
      });
      const w = Math.min(13, ((f.W - f.m.l - f.m.r) / 48) * 0.68);
      ys.forEach((y, i) => {
        mark(
          S(
            'rect',
            {
              x: f.X(y) - w / 2,
              y: f.Y(v[i]),
              width: w,
              height: Math.max(1, f.Y(0) - f.Y(v[i])),
              rx: 2,
              fill: c.a,
              opacity: 0.8,
            },
            f.g,
          ),
          [`April 1, ${y}`, [v[i] + ' in', 'of water']],
        );
      });
      S(
        'line',
        {
          x1: f.X(ys[0]),
          y1: f.Y(r.a + r.b * ys[0]),
          x2: f.X(ys.at(-1)),
          y2: f.Y(r.a + r.b * ys.at(-1)),
          stroke: c.b,
          'stroke-width': 3,
        },
        f.g,
      );
      const p = (1000 * r.b) / m;
      A.read(
        `${p > 0 ? '+' : '−'}${Math.abs(p).toFixed(0)}% per decade`,
        `${d.n}, ${ys[0]} to ${ys.at(-1)}, ${ys.length} winters`,
      );
      tbl(
        ['Year', 'April 1 water, inches'],
        ys.map((y, i) => [y, v[i]]),
      );
    });
    A.legend([
      { c: 'var(--c1)', l: 'One winter' },
      { c: 'var(--c2)', l: 'Straight-line trend' },
    ]);
    A.note('One station on one mountain is noisy. Trust the pattern across stations more than any single number.');
  },
  hydro() {
    let yr = 2026;
    const R = D.river,
      ys = num(R.cur);
    A.slider({
      min: 1916,
      max: 2026,
      v: yr,
      label: 'Water year',
      play: 230,
      on: v => {
        yr = v;
        A.redraw();
      },
    });
    const xs = [...Array(73).keys()],
      med = xs.map(i => {
        const q = ys
          .map(y => R.cur[y][i])
          .filter(v => v != null)
          .sort((a, b) => a - b);
        return q[q.length >> 1];
      });
    A.chart(h => {
      const c = C();
      const f = frame(h, {
        x: [0, 72],
        y: [0, Math.max(4000, Math.ceil(Math.max(...(R.cur[yr] || [0])) / 1000) * 1000)],
        ...wyax,
        yl: 'Flow at Happy Isles, cubic feet per second',
      });
      ys.forEach(y => y % 2 === 0 && y !== yr && lines(f, xs, [{ v: R.cur[y].slice(0, 73), c: c.mut, w: 1, o: 0.16 }]));
      lines(f, xs, [{ v: med, c: c.b, w: 2.5 }]);
      const v = R.cur[yr];
      if (v) {
        const p = xs.map(i => [f.X(i), f.Y(v[i])]);
        S('path', { d: path(p) + `L${f.X(72)} ${f.Y(0)}L${f.X(0)} ${f.Y(0)}Z`, fill: c.a, opacity: 0.18 }, f.g);
        lines(f, xs, [{ v: v.slice(0, 73), c: c.a, w: 3.5 }]);
        const hx = (R.half[yr] + 92) / 5;
        S(
          'line',
          {
            x1: f.X(hx),
            x2: f.X(hx),
            y1: f.m.t + 4,
            y2: f.H - f.m.b,
            stroke: c.ink,
            'stroke-width': 2,
            'stroke-dasharray': '2 4',
          },
          f.g,
        );
        const rt = hx < 50;
        S(
          'text',
          { x: f.X(hx) + (rt ? 8 : -8), y: f.m.t + 18, class: 'dl', 'text-anchor': rt ? 'start' : 'end' },
          f.g,
          (f.W < 560 ? 'Half gone: ' : 'Half the water gone: ') + doyD(R.half[yr]),
        );
      }
      A.read(String(yr), v ? `Biggest single day ${fmt(R.peak[yr])} cubic feet per second, on ${R.peakday[yr]}` : '');
      hoverX(f, xs, i => [wd(i), [v ? fmt(v[i]) : '–', `in ${yr}`, c.a], [fmt(med[i]), 'middle year', c.b]]);
    });
    tbl(
      ['Water year', 'Half-flow day', 'Total flow (thousand acre-feet)', 'Biggest day (cfs)'],
      ys.map(y => [y, doyD(R.half[y]), R.vol[y], R.peak[y]]),
    );
    A.legend([
      { c: 'var(--c1)', l: 'Chosen year' },
      { c: 'var(--c2)', l: 'Middle (median) year' },
      { c: 'var(--mut)', l: 'Other years' },
    ]);
    A.note(
      'Lines show five-day averages, so single flood days are taller than drawn. A water year runs October to September.',
    );
  },
  half() {
    const R = D.river,
      ys = num(R.half),
      v = ys.map(y => R.half[y]),
      r = linfit(ys, v);
    A.chart(h => {
      const c = C();
      const f = frame(h, {
        x: [1914, 2030],
        y: [95, 175],
        xt: [1920, 1940, 1960, 1980, 2000, 2020],
        yt: [104, 119, 134, 151, 165],
        yf: doyD,
        yl: 'Day when half the year’s water had passed',
        m: { l: 64 },
      });
      const V = ys.map(y => R.vol[y]),
        mx = Math.max(...V);
      S(
        'line',
        {
          x1: f.X(1916),
          x2: f.X(2026),
          y1: f.Y(r.a + r.b * 1916),
          y2: f.Y(r.a + r.b * 2026),
          stroke: c.b,
          'stroke-width': 3,
        },
        f.g,
      );
      ys.forEach((y, i) => {
        const e = y === 2026 || y === 2022;
        mark(
          S(
            'circle',
            {
              cx: f.X(y),
              cy: f.Y(v[i]),
              r: 3 + 7 * Math.sqrt(V[i] / mx),
              fill: e ? c.b : c.a,
              'fill-opacity': 0.6,
              stroke: css('--panel'),
              'stroke-width': 1.5,
            },
            f.g,
          ),
          [String(y), [doyD(v[i]), 'halfway day'], [fmt(V[i] * 1000), 'acre-feet for the year']],
        );
        if (e || y === 1951 || y === 1983)
          S('text', { x: f.X(y) - 11, y: f.Y(v[i]) + 5, 'text-anchor': 'end', class: 'dl' }, f.g, y);
      });
    });
    A.read(
      `${Math.abs(r.b * 10).toFixed(1)} days earlier per decade`,
      'Simple trend. Allowing for wet and dry years gives about 1 day per decade.',
    );
    tbl(
      ['Water year', 'Half-flow day'],
      ys.map((y, i) => [y, doyD(v[i])]),
    );
    A.legend([{ l: 'Bigger circle, bigger water year' }, { c: 'var(--c2)', l: 'Trend, and the two earliest years' }]);
  },
  wtemp() {
    const t = D.river.temp,
      ys = num(t),
      v = ys.map(y => t[y] * 1.8 + 32);
    A.chart(h => {
      const c = C(),
        r = linfit(ys, v);
      const f = frame(h, {
        x: [1965, 2024],
        y: [56, 62],
        xt: [1970, 1980, 1990, 2000, 2010, 2020],
        yf: q => q + '°',
        yl: 'Average daily high of the river, July to September, °F',
      });
      S(
        'rect',
        {
          x: f.X(1992.6),
          y: f.m.t,
          width: f.X(2012.4) - f.X(1992.6),
          height: f.H - f.m.t - f.m.b,
          fill: c.mut,
          opacity: 0.12,
        },
        f.g,
      );
      S('text', { x: f.X(2002.5), y: f.m.t + 24, 'text-anchor': 'middle' }, f.g, 'no data');
      S(
        'line',
        {
          x1: f.X(1967),
          x2: f.X(2022),
          y1: f.Y(r.a + r.b * 1967),
          y2: f.Y(r.a + r.b * 2022),
          stroke: c.b,
          'stroke-width': 2.5,
          'stroke-dasharray': '7 5',
        },
        f.g,
      );
      ys.forEach((y, i) => {
        mark(
          S('circle', { cx: f.X(y), cy: f.Y(v[i]), r: 7, fill: c.a, stroke: css('--panel'), 'stroke-width': 2 }, f.g),
          [String(y), [v[i].toFixed(1) + ' °F', 'average daily high']],
        );
        if (y === 2021) S('text', { x: f.X(y), y: f.Y(v[i]) - 13, 'text-anchor': 'middle', class: 'dl' }, f.g, '2021');
      });
    });
    tbl(
      ['Summer', '°F'],
      ys.map((y, i) => [y, +v[i].toFixed(1)]),
    );
    A.legend([
      { c: 'var(--c1)', l: 'One summer' },
      { c: 'var(--c2)', l: 'Trend across the gap: treat with care' },
    ]);
  },
  ozcal() {
    let k = 'oz';
    A.seg(
      [
        ['oz', 'Ozone (smog)'],
        ['pm', 'Smoke particles'],
      ],
      k,
      v => {
        k = v;
        A.redraw();
      },
    );
    A.chart(h => {
      const c = C(),
        d = D.air[k],
        ys = num(d),
        oz = k === 'oz';
      const f = frame(h, {
        x: [0, 366],
        y: [0, 1],
        noY: true,
        xt: [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334],
        xf: v => MO[[0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334].indexOf(v)],
        m: { l: 46, r: 10, t: 8, b: 30 },
      });
      const cv = H('canvas', { class: 'heat' }, h);
      const w = f.W - f.m.l - f.m.r,
        hh = f.H - f.m.t - f.m.b,
        rh = hh / ys.length,
        dp = devicePixelRatio || 1;
      cv.width = w * dp;
      cv.height = hh * dp;
      cv.style.cssText = `left:${f.m.l}px;top:${f.m.t}px;width:${w}px;height:${hh}px`;
      const x = cv.getContext('2d');
      x.scale(dp, dp);
      const dark = document.documentElement.dataset.theme === 'dark';
      const st = oz
        ? [
            [55, dark ? '#22302f' : '#e3e9e7'],
            [63, dark ? '#3a4c48' : '#cddad5'],
            [70.5, dark ? '#6a5a34' : '#ecd7a4'],
            [85, '#d9822b'],
            [999, '#93290f'],
          ]
        : [
            [12, dark ? '#22302f' : '#e3e9e7'],
            [35.4, dark ? '#6a5a34' : '#ecd7a4'],
            [55, '#d9822b'],
            [9999, '#93290f'],
          ];
      const dw = w / 366;
      ys.forEach((y, j) => {
        d[y].forEach((v, i) => {
          if (v == null) return;
          x.fillStyle = st.find(q => v < q[0])[1];
          x.fillRect(i * dw, j * rh + 0.5, oz ? dw + 0.3 : dw * 2.6, rh - 1.2);
        });
        if (rh > 15 || j % 2 === 0)
          S('text', { x: f.m.l - 7, y: f.m.t + j * rh + rh / 2 + 5, 'text-anchor': 'end' }, f.g, y);
      });
      cv.addEventListener('pointermove', e => {
        const b = cv.getBoundingClientRect(),
          i = Math.floor(((e.clientX - b.left) / b.width) * 366),
          y = ys[Math.floor(((e.clientY - b.top) / b.height) * ys.length)];
        if (y == null) return;
        const v = d[y][i];
        tip(e, [
          `${doyD(i)}, ${y}`,
          v == null
            ? 'No reading'
            : [v + (oz ? ' ppb' : ' µg/m³'), oz ? 'highest 8-hour ozone' : 'smoke and dust, daily average'],
        ]);
      });
      cv.addEventListener('pointerleave', () => tip(null));
      A.legend(
        oz
          ? [
              { c: st[0][1], l: 'Clean (under 55 ppb)' },
              { c: st[1][1], l: '55 to 62' },
              { c: st[2][1], l: '63 to 70' },
              { c: st[3][1], l: 'Over today’s standard (71 to 84)' },
              { c: st[4][1], l: '85 or more' },
            ]
          : [
              { c: st[0][1], l: 'Clean (under 12 µg/m³)' },
              { c: st[1][1], l: '12 to 35' },
              { c: st[2][1], l: 'Over the daily standard' },
              { c: st[3][1], l: 'Over 55' },
            ],
      );
      const q = D.air[k + 'd'];
      tbl(
        ['Year', oz ? 'Days over 70 ppb' : 'Days over 35 µg/m³', 'Days measured'],
        num(q).map(y => [y, ...q[y]]),
      );
    });
  },
  ozbar() {
    let k = 'oz';
    A.seg(
      [
        ['oz', 'Bad ozone days'],
        ['pm', 'Bad smoke days'],
      ],
      k,
      v => {
        k = v;
        A.redraw();
      },
    );
    A.chart(h => {
      const c = C(),
        q = D.air[k + 'd'],
        ys = num(q),
        mx = k === 'oz' ? 110 : 12;
      const f = frame(h, {
        x: [1994, 2026],
        y: [0, mx],
        xt: [1995, 2000, 2005, 2010, 2015, 2020, 2025],
        yl: k === 'oz' ? 'Days a year above 70 ppb ozone' : 'Sampled days a year above 35 µg/m³ of fine particles',
      });
      const w = ((f.W - f.m.l - f.m.r) / 32) * 0.7;
      ys.forEach(y => {
        const v = q[y][0];
        mark(
          S(
            'rect',
            {
              x: f.X(y) - w / 2,
              y: f.Y(Math.max(v, mx * 0.004)),
              width: w,
              height: f.Y(0) - f.Y(Math.max(v, mx * 0.004)),
              rx: 3,
              fill: k === 'oz' ? c.a : c.b,
            },
            f.g,
          ),
          [String(y), [v, 'days over the line'], [q[y][1], 'days measured']],
        );
      });
      tbl(
        ['Year', 'Days over', 'Days measured'],
        ys.map(y => [y, ...q[y]]),
      );
    });
    A.note('Smoke is sampled about every third day, so the true number of smoky days is roughly three times higher.');
  },
  firemap() {
    let m = 'a',
      yr = 2025;
    mapStage({ view: 'park', relief: 0.85, labels: LB.park });
    const an = Object.fromEntries(D.fire.an.map(a => [a.y, a]));
    const go = y => {
      yr = y;
      paintFire(y, m);
      const f = D.fire.f.filter(q => q[0] === y && q[5]).sort((a, b) => b[3] - a[3])[0];
      const a = an[y],
        ac = a ? (a.ha_WF + a.ha_ML + a.ha_RX) * 2.471 : 0;
      A.read(
        `${y}: ${fmt(Math.round(ac))} acres burned in the park`,
        f && f[3] > 150 ? `Largest: ${f[1] || 'unnamed'}, ${fmt(f[3] * 2.471)} acres in the park` : 'No large fire',
      );
    };
    A.slider({ min: 1930, max: 2025, v: yr, label: 'Year', play: 190, on: go });
    const leg = () =>
      A.legend(
        m === 'a'
          ? [
              { c: '#ff5c14', l: 'This year or last' },
              { c: '#d65822', l: 'Within 10 years' },
              { c: '#a85430', l: 'Within 30 years' },
              { c: '#78503c', l: 'Older' },
            ]
          : [
              { c: '#d65c20', l: 'Wildfire' },
              { c: '#7e5cb2', l: 'Lightning fire allowed to burn' },
              { c: '#4a94c4', l: 'Lit on purpose by crews' },
            ],
      );
    A.seg(
      [
        ['a', 'How recent'],
        ['t', 'What kind'],
      ],
      m,
      v => {
        m = v;
        leg();
        go(yr);
      },
    );
    leg();
    A.click(q => {
      const F = firesAt(q.x, q.z);
      A.read(
        F.length ? `Burned ${F.length} time${F.length > 1 ? 's' : ''} since 1930` : 'No mapped fire here since 1930',
        F.slice(-5)
          .map(f => `${f[1] || 'Unnamed'} ${f[0]}`)
          .join(', '),
      );
    });
    A.note('Click any spot to list its fires.');
  },
  fireint() {
    A.chart(h => {
      const c = C();
      bars(
        h,
        [
          [
            'Before 1905|natural and Native-lit fire',
            13,
            c.b,
            ['Before 1905', ['13 years', 'to burn an area the size of the forest']],
            '13 years',
          ],
          ['After 1905|fires put out', 378, c.a, ['After 1905', ['378 years', 'to burn the same area']], '378 years'],
        ],
        { max: 378, l: 210, r: 100, t: 40 },
      );
    });
    A.read('Fire rotation', 'How long it takes to burn an area as large as the whole study forest');
    tbl(
      ['Period', 'Fire rotation, years'],
      [
        ['Before 1905', 13],
        ['After 1905', 378],
      ],
    );
    A.note('From fire scars in one old mixed-conifer forest in Yosemite. Scholl and Taylor 2010.');
  },
  frid() {
    const nm = {
      'Yellow pine (ponderosa, black oak)': 'Ponderosa pine',
      'Jeffrey pine (mostly upper montane, granite)': 'Jeffrey pine',
      'Dry mixed conifer': 'Dry mixed conifer',
      'Moist mixed conifer': 'Moist mixed conifer',
      'Mixed evergreen (canyon live oak)': 'Canyon live oak',
      'Montane chaparral': 'Montane chaparral',
      'Red fir': 'Red fir',
      'Lodgepole pine': 'Lodgepole pine',
      'Western white pine': 'Western white pine',
      'Subalpine forest': 'Subalpine forest',
    };
    const R = D.fire.frid
      .filter(f => nm[f.name])
      .map(f => [nm[f.name], (100 * f.cc3) / f.ha, (100 * f.cc2) / f.ha, f.ha])
      .sort((a, b) => b[1] - a[1]);
    A.chart(h => {
      const c = C();
      const L = 170,
        f = frame(h, { x: [0, 100], y: [0, 1], noY: true, xf: v => v + '%', m: { l: L, r: 20, t: 10, b: 30 } }),
        k = (f.H - 40) / R.length,
        bh = Math.min(28, k * 0.66);
      R.forEach((r, i) => {
        const y = 10 + k * i + (k - bh) / 2,
          g = S('g', {}, f.g);
        let x = 0;
        [
          [r[1], c.b],
          [r[2], c.b],
          [100 - r[1] - r[2], c.mut],
        ].forEach(([v, q], j) => {
          if (v <= 0) return;
          S(
            'rect',
            {
              x: f.X(x) + (x ? 1 : 0),
              y,
              width: Math.max(0, f.X(x + v) - f.X(x) - (x ? 1 : 0)),
              height: bh,
              fill: q,
              opacity: [1, 0.42, 0.16][j],
              rx: 2,
            },
            g,
          );
          x += v;
        });
        S('text', { x: L - 10, y: y + bh / 2 + 5, 'text-anchor': 'end', class: 'dl' }, g, r[0]);
        if (r[1] > 12) S('text', { x: f.X(0) + 9, y: y + bh / 2 + 5, class: 'on' }, g, Math.round(r[1]) + '%');
        mark(g, [
          r[0],
          [Math.round(r[1]) + '%', 'badly overdue', c.b],
          [Math.round(r[2]) + '%', 'somewhat overdue'],
          [fmt(r[3] * 2.471), 'acres in the park'],
        ]);
      });
    });
    A.legend([
      { c: 'var(--c2)', l: 'Badly overdue for fire' },
      { c: 'color-mix(in srgb,var(--c2) 42%,var(--panel))', l: 'Somewhat overdue' },
      { c: 'color-mix(in srgb,var(--mut) 20%,var(--panel))', l: 'Within its historic range' },
    ]);
    tbl(
      ['Forest', 'Badly overdue %', 'Somewhat overdue %', 'Hectares'],
      R.map(r => [r[0], Math.round(r[1]), Math.round(r[2]), r[3]]),
    );
  },
  washburn() {
    mapStage({
      view: 'grove',
      labels: [
        ['Mariposa Grove', 27.35, 75.78],
        ['Wawona', 22.8, 73.25],
        ['Wawona Point', 27.67, 75.42],
      ],
    });
    let m = 'w';
    const go = v => {
      m = v;
      paintFire(2022, 't', f => (v === 'w' ? f[0] === 2022 && f[1] === 'Washburn' : v === 'b' ? f[0] < 2022 : true));
    };
    A.seg(
      [
        ['b', 'Fires before 2022'],
        ['w', 'The Washburn Fire'],
        ['x', 'Both'],
      ],
      'x',
      go,
    );
    go('x');
    A.legend([
      { c: '#d65c20', l: 'Wildfire' },
      { c: '#7e5cb2', l: 'Lightning fire allowed to burn' },
      { c: '#4a94c4', l: 'Lit on purpose by crews' },
    ]);
  },
  stand() {
    let k = 'CRCRPIPO',
      i = 3,
      V = 's';
    const nm = {
      CRCRPIPO: 'Crane Creek (burned 2009)',
      YOHOPIPO: 'Hodgdon Meadow (burned 2007, 2013)',
      SFTRABMA: 'High red fir forest',
      POFLABMA: 'Red fir near Porcupine Flat',
      GIBBS: 'Whitebark pine, Mount Gibbs',
    };
    nm.SFTRABMA = 'Red fir forest, 8,100 feet';
    nm.POFLABMA = 'Red fir forest, 8,300 feet';
    const F = D.forest;
    const sl = () =>
      A.slider({
        min: 0,
        max: F.p[k].y.length - 1,
        v: i,
        label: 'Visit',
        play: 1300,
        ticks: F.p[k].y,
        on: v => {
          i = v;
          A.redraw();
        },
      });
    A.select('Plot', Object.entries(nm), k, v => {
      k = v;
      i = Math.min(i, F.p[k].y.length - 1);
      sl();
      A.redraw();
    });
    sl();
    const gc = s =>
      /Pinus/.test(s)
        ? '#6f9a3a'
        : /Abies/.test(s)
          ? '#2f6f5e'
          : /Calocedrus/.test(s)
            ? '#a3762f'
            : /Quercus/.test(s)
              ? '#c9a227'
              : '#7a7f3a';
    A.chart(h => {
      h.textContent = '';
      const p = F.p[k],
        n = p.y.length,
        W = h.clientWidth,
        Hh = h.clientHeight,
        cv = H('canvas', { class: 'full', role: 'img', 'aria-label': `${p.alive[i]} living trees in ${p.y[i]}` }, h),
        dp = Math.min(2, devicePixelRatio || 1);
      cv.width = W * dp;
      cv.height = Hh * dp;
      const x = cv.getContext('2d');
      x.scale(dp, dp);
      const mx = Math.max(...p.t.map(t => t[0])),
        my = Math.max(...p.t.map(t => t[1]));
      const sc = Math.min((W - 40) / ((mx + my) * 0.8), (Hh * 0.62) / ((mx + my) * 0.3)),
        ox = W / 2 - (mx - my) * 0.4 * sc,
        oy = Hh - 26;
      const P = (a, b) => [ox + (a - b) * 0.8 * sc, oy - (a + b) * 0.3 * sc];
      const dk = document.documentElement.dataset.theme === 'dark';
      const c = [
        [0, 0],
        [mx, 0],
        [mx, my],
        [0, my],
      ].map(q => P(...q));
      x.beginPath();
      c.forEach((q, j) => (j ? x.lineTo(...q) : x.moveTo(...q)));
      x.closePath();
      x.fillStyle = dk ? '#2a332a' : '#d9dccb';
      x.fill();
      const al = (t, j) => (t[4] >> (n - 1 - j)) & 1;
      const vs = Math.min(1.35, (Hh * 0.42) / (55 * sc));
      const T = p.t
        .map(t => ({ t, a: al(t, i), was: [...Array(i).keys()].some(j => al(t, j)) }))
        .filter(q => q.a || q.was)
        .sort((a, b) => b.t[0] + b.t[1] - (a.t[0] + a.t[1]));
      for (const q of T) {
        const [a, b] = P(q.t[0], q.t[1]),
          d = q.t[2],
          ht = (1.5 + 52 * (1 - Math.exp(-d / 62))) * sc * vs,
          w = Math.max(0.7, (d / 100) * sc * 1.6);
        if (!q.a) {
          x.strokeStyle = dk ? 'rgba(190,190,180,.30)' : 'rgba(90,86,80,.26)';
          x.lineWidth = Math.max(0.6, w * 0.7);
          x.beginPath();
          x.moveTo(a, b);
          x.lineTo(a, b - ht * 0.72);
          x.stroke();
          continue;
        }
        const g = gc(F.sp[q.t[3]]);
        x.fillStyle = dk ? '#6b5442' : '#5b4636';
        x.fillRect(a - w / 2, b - ht, w, ht);
        const cr = Math.max(1.4, (1.1 + d / 30) * sc * 0.62);
        x.fillStyle = g;
        x.globalAlpha = 0.88;
        x.beginPath();
        x.moveTo(a, b - ht * 1.04);
        x.lineTo(a + cr, b - ht * 0.36);
        x.lineTo(a - cr, b - ht * 0.36);
        x.fill();
        x.globalAlpha = 0.25;
        x.fillStyle = '#000';
        x.beginPath();
        x.moveTo(a, b - ht * 1.04);
        x.lineTo(a + cr, b - ht * 0.36);
        x.lineTo(a, b - ht * 0.36);
        x.fill();
        x.globalAlpha = 1;
      }
      A.read(
        `${p.y[i]}: ${fmt(p.alive[i])} living trees`,
        `${p.big[i]} of them two feet thick or more. ${p.ha === 2.39 ? '2.4 hectares' : 'One hectare'} at ${fmt(Math.round((p.m * FT) / 100) * 100)} feet`,
      );
      tbl(
        ['Plot', 'Visit', 'Living trees', 'Two feet thick or more'],
        Object.entries(F.p).flatMap(([a, q]) => q.y.map((y, j) => [nm[a], y, q.alive[j], q.big[j]])),
      );
    });
    A.legend([
      { c: '#2f6f5e', l: 'Fir' },
      { c: '#6f9a3a', l: 'Pine' },
      { c: '#a3762f', l: 'Incense cedar' },
      { c: '#c9a227', l: 'Oak' },
      { c: '#9a958c', l: 'Dead since an earlier visit' },
    ]);
    A.note('Positions and thickness are measured. Heights and shapes are drawn from thickness.');
  },
  trees() {
    const F = D.forest.p,
      nm = [
        ['CRCRPIPO', 'Crane Creek'],
        ['YOHOPIPO', 'Hodgdon Meadow'],
        ['SFTRABMA', 'Red fir, 8,100 ft'],
        ['POFLABMA', 'Red fir, 8,300 ft'],
      ];
    let k = 'big';
    A.seg(
      [
        ['big', 'Big trees'],
        ['alive', 'All living trees'],
      ],
      k,
      v => {
        k = v;
        A.redraw();
      },
    );
    A.chart(h => {
      const c = C(),
        cs = [c.a, c.b, c.c, c.d];
      const f = frame(h, {
          x: [1990, 2020],
          m: { r: 136 },
          y: [0, k === 'big' ? 140 : 3200],
          xt: [1990, 1995, 2000, 2005, 2010, 2015, 2020],
          yl: k === 'big' ? 'Living trees two feet thick or more, per plot' : 'Living trees of any size, per plot',
        }),
        E = [];
      nm.forEach(([a, l], i) => {
        const p = F[a];
        lines(f, p.y, [{ v: p[k], c: cs[i], w: 3 }]);
        p.y.forEach((y, j) =>
          mark(
            S(
              'circle',
              { cx: f.X(y), cy: f.Y(p[k][j]), r: 6, fill: cs[i], stroke: css('--panel'), 'stroke-width': 2 },
              f.g,
            ),
            [l, [y, 'visit'], [fmt(p[k][j]), k === 'big' ? 'big living trees' : 'living trees']],
          ),
        );
        E.push([f.X(p.y.at(-1)) + 11, f.Y(p[k].at(-1)), l]);
      });
      ends(f, E);
    });
    A.legend(nm.map((n, i) => ({ c: `var(--c${i + 1})`, l: n[1] })));
    tbl(
      ['Plot', 'Visit', 'Big trees', 'All trees'],
      nm.flatMap(([a, l]) => F[a].y.map((y, j) => [l, y, F[a].big[j], F[a].alive[j]])),
    );
  },
  elevator() {
    const small = D.plants.sp.filter(p => plantType(p) !== 'Trees');
    mapStage({ view: 'park', relief: 0.9, labels: LB.park });
    const go = v => {
      TR.bands([[v - 250, v + 250, '#ffce3a', 0.88]]);
      const L = small
        .filter(p => v >= p.q[0] && v <= p.q[2])
        .sort((a, b) => Math.abs(a.q[1] - v) - Math.abs(b.q[1] - v));
      A.read(
        `${fmt(v)} feet: ${zone(v)}`,
        L.length
          ? `Who lives here: ${L.slice(0, 7)
              .map(p => p.n)
              .join(', ')}`
          : v > 12000
            ? 'Lichen on rock, and a few cushion plants'
            : 'Few records in our data at this height',
      );
    };
    A.slider({ min: 2000, max: 13000, step: 250, v: 4000, label: 'Elevation, feet', play: 260, on: go });
  },
  ranges() {
    let sel = 'Snow plant';
    const R = D.plants.sp.filter(p => plantType(p) !== 'Trees');
    A.chart(h => {
      const c = C();
      h.textContent = '';
      h.classList.add('scr');
      const box = H('div', { class: 'rng' }, h);
      const hd = H('div', { class: 'rngh' }, box);
      const cur = R.find(r => r.n === sel) || R[0];
      hd.append(H('strong', {}, null, cur.n), H('em', {}, null, ' ' + cur.s));
      const b = H('div', { class: 'mon' }, hd),
        mx = Math.max(...cur.m);
      cur.m.forEach((v, i) => {
        const q = H('div', { title: `${MO[i]}: ${v} records` }, b);
        H('i', { style: `height:${Math.max(2, (44 * v) / mx)}px` }, q);
        H('span', {}, q, MO[i][0]);
      });
      H(
        'p',
        {},
        hd,
        `${fmt(cur.k)} records. Nine in ten between ${fmt(Math.round(cur.q[0] / 100) * 100)} and ${fmt(Math.round(cur.q[2] / 100) * 100)} feet.`,
      );
      const list = H('div', { class: 'rngl' }, box);
      const order = PLANT_TYPES.flatMap(type => R.filter(r => plantType(r) === type));
      let last = '';
      order.forEach(r => {
        const type = plantType(r);
        if (type !== last) {
          last = type;
          H('p', { class: 'rngk' }, list, `${type} (${R.filter(q => plantType(q) === type).length})`);
        }
        const a = ((r.q[0] - 1400) / 11600) * 100,
          w = ((r.q[2] - r.q[0]) / 11600) * 100;
        const e = H('button', { class: 'rr' + (r.n === sel ? ' on' : ''), type: 'button' }, list);
        H('span', {}, e, r.n);
        const t = H('span', { class: 'tr' }, e);
        H('i', { style: `left:${a}%;width:${w}%` }, t);
        H('b', { style: `left:${((r.q[1] - 1400) / 11600) * 100}%` }, t);
        e.addEventListener('click', () => {
          sel = r.n;
          const s = box.querySelector('.rngl').scrollTop;
          A.redraw();
          h.querySelector('.rngl').scrollTop = s;
        });
      });
      const ax = H('div', { class: 'rax' }, box);
      H('span', {}, ax, '');
      const t = H('span', { class: 'tr' }, ax);
      (h.clientWidth < 620 ? [2000, 6000, 10000] : [2000, 4000, 6000, 8000, 10000, 12000]).forEach(v =>
        H('small', { style: `left:${((v - 1400) / 11600) * 100}%` }, t, fmt(v)),
      );
    });
    tbl(
      ['Plant', 'Scientific name', 'Records', 'Low (ft)', 'Middle', 'High'],
      R.map(r => [r.n, r.s, r.k, ...r.q]),
    );
    A.note(
      'Click a plant for its calendar. Bars run from the 5th to the 95th percentile of records. The tick is the middle one.',
    );
  },
  meadow() {
    mapStage({ view: 'tuol', labels: LB.tuol });
    TR.draw(x => {
      const im = x.createImageData(1550, 2025),
        d = im.data,
        m = D.mdw;
      for (let i = 0; i < m.length; i++)
        if (m[i]) {
          const k = i * 4;
          d[k] = 120;
          d[k + 1] = 226;
          d[k + 2] = 84;
          d[k + 3] = 225;
        }
      x.putImageData(im, 0, 0);
    });
    A.legend([{ c: '#78e254', l: 'Mapped meadow, 1997 park vegetation map' }]);
    A.note('Each square is 40 meters. Small meadows look larger than they are.');
  },
  birdfind() {
    let c = 'CLNU';
    const B = D.birds,
      SP = [...B.sp].sort((a, b) => a.n.localeCompare(b.n));
    mapStage({ view: 'park', relief: 0.55, labels: LB.park });
    const go = v => {
      c = v;
      const s = B.sp.find(q => q.c === c);
      TR.points(s.p.map(i => ({ x: B.px[i] / 1000, z: 81 - B.py[i] / 1000, c: '#ffd23f', s: 9 })));
      A.read(
        `${s.n}: found at ${fmt(s.p.length)} of ${fmt(B.px.length)} points`,
        `Most between ${fmt(Math.round(s.q[0] / 100) * 100)} and ${fmt(Math.round(s.q[2] / 100) * 100)} feet`,
      );
      A.inset(h => {
        const k = C(),
          mx = (Math.max(...s.e) / 10) * 1.12;
        const f = frame(h, {
          x: [3281, 11155],
          y: [0, mx],
          xt: [4000, 6000, 8000, 10000],
          xf: q => fmt(q),
          yt: nice(0, mx, 3),
          yf: q => q + '%',
          yl: 'Share of counts, by feet of elevation',
          m: { l: 40, r: 8, t: 28, b: 26 },
        });
        s.e.forEach((v, i) => {
          if (B.nb[i] < 15 || i > 12) return;
          const a = B.bins[i] * FT,
            w = 200 * FT;
          mark(
            S(
              'rect',
              {
                x: f.X(a) + 1,
                y: f.Y(v / 10),
                width: f.X(a + w) - f.X(a) - 2,
                height: f.Y(0) - f.Y(v / 10),
                rx: 2,
                fill: k.a,
              },
              f.g,
            ),
            [`${fmt(a)} to ${fmt(a + w)} feet`, [fmt(v / 10) + '%', 'of counts']],
          );
        });
      });
    };
    A.select(
      'Bird',
      SP.map(s => [s.c, s.n]),
      c,
      go,
    );
    go(c);
    A.note('Owls, hawks, falcons and other sensitive birds are left out on purpose.');
  },
  birdyear() {
    let c = 'GCKI';
    const B = D.birds,
      SP = [...B.sp].sort((a, b) => a.n.localeCompare(b.n));
    const nt = {
      GCKI: 'A drop after 2021. The cause is not known.',
      BBWO: 'A burned-forest specialist. 2016 is three years after the Rim Fire.',
      CORA: 'One raven in Grinnell’s surveys, 1914 to 1920.',
      HEWA: 'Falls after canopy fires, even where the park total looks steady.',
    };
    A.select(
      'Bird',
      SP.map(s => [s.c, s.n]),
      c,
      v => {
        c = v;
        A.redraw();
      },
    );
    A.chart(h => {
      const k = C(),
        s = B.sp.find(q => q.c === c),
        v = s.y.map(q => q / 10),
        ys = B.ys,
        mx = Math.max(...v) * 1.2;
      const f = frame(h, {
        x: [2010.5, 2024.5],
        y: [0, mx],
        xt: [2011, 2013, 2016, 2018, 2021, 2024],
        yf: q => q + '%',
        yl: `Share of counts with ${s.n}`,
      });
      const full = [],
        fv = [];
      for (let y = 2011; y <= 2024; y++) {
        full.push(y);
        const i = ys.indexOf(y);
        fv.push(i < 0 ? null : v[i]);
      }
      lines(f, full, [{ v: fv, c: k.a, w: 3 }]);
      ys.forEach((y, i) => {
        const n = B.ny[i],
          p = v[i] / 100,
          e = 196 * Math.sqrt(Math.max(p * (1 - p), 0.0004) / n);
        S(
          'line',
          {
            x1: f.X(y),
            x2: f.X(y),
            y1: f.Y(Math.max(0, v[i] - e)),
            y2: f.Y(Math.min(mx, v[i] + e)),
            stroke: k.a,
            'stroke-width': 2,
            opacity: 0.35,
          },
          f.g,
        );
        mark(
          S('circle', { cx: f.X(y), cy: f.Y(v[i]), r: 7, fill: k.a, stroke: css('--panel'), 'stroke-width': 2 }, f.g),
          [String(y), [fmt(v[i]) + '%', 'of counts'], [n, 'counts that year']],
        );
      });
      A.read(s.n, nt[c] || `${fmt(s.k)} counts with this bird in all`);
      tbl(
        ['Year', 'Counts made', 'Share with this bird, %'],
        ys.map((y, i) => [y, B.ny[i], v[i]]),
      );
    });
    A.legend([
      { c: 'var(--c1)', l: 'Share of counts, with its likely range' },
      { l: 'No Yosemite counts in 2015 or 2020' },
    ]);
  },
  birdfire() {
    const R = [
      ['Hermit Warbler', 0.35, 0.24, 0.53],
      ['Nashville Warbler', 0.36, 0.26, 0.52],
      ['Olive-sided Flycatcher', 1.5, 0.7, 3],
      ['Lazuli Bunting', 3.8, 1.4, 10.5],
    ];
    A.chart(h => {
      const c = C(),
        lg = Math.log2;
      const f = frame(h, {
        x: [-2.4, 3.6],
        y: [0, 1],
        noY: true,
        xt: [-2, -1, 0, 1, 2, 3],
        xf: v => ({ '-2': '¼ as many', '-1': 'half', 0: 'no change', 1: 'twice', 2: '4 times', 3: '8 times' })[v],
        m: { l: Math.min(190, h.clientWidth * 0.28), r: 24, t: 36, b: 34 },
        yl: 'Birds after fire, compared with similar unburned places',
      });
      [-2, -1, 0, 1, 2, 3].forEach(v =>
        S('line', { x1: f.X(v), x2: f.X(v), y1: f.m.t, y2: f.H - f.m.b, class: v ? 'grid' : 'zero' }, f.g),
      );
      const k = (f.H - f.m.t - f.m.b) / R.length;
      R.forEach((r, i) => {
        const y = f.m.t + k * (i + 0.5),
          q = r[2] > 1 ? c.b : r[3] < 1 ? c.a : c.mut,
          g = S('g', {}, f.g);
        S(
          'line',
          {
            x1: f.X(lg(r[2])),
            x2: f.X(lg(r[3])),
            y1: y,
            y2: y,
            stroke: q,
            'stroke-width': 6,
            opacity: 0.35,
            'stroke-linecap': 'round',
          },
          g,
        );
        S('circle', { cx: f.X(lg(r[1])), cy: y, r: 11, fill: q, stroke: css('--panel'), 'stroke-width': 2 }, g);
        rowName(g, f.m.l - 12, y, r[0]);
        mark(g, [r[0], [r[1] + ' times', 'as many after fire'], `Likely between ${r[2]} and ${r[3]}`]);
      });
    });
    A.legend([
      { c: 'var(--c1)', l: 'Clearly fewer' },
      { c: 'var(--c2)', l: 'Clearly more' },
      { c: 'var(--mut)', l: 'Not clear' },
    ]);
    tbl(['Bird', 'Ratio after fire', 'Low', 'High'], R);
    A.note('Rim, Meadow and Red/Rodgers/Washburn fires. This project’s analysis: preliminary, not published.');
  },
  raven() {
    A.chart(h => {
      const c = C();
      h.textContent = '';
      const W = h.clientWidth,
        Hh = h.clientHeight,
        s = S('svg', { width: W, height: Hh, class: 'cht' }, h),
        half = W / 2;
      S('text', { x: half / 2, y: 30, 'text-anchor': 'middle', class: 'big2' }, s, '1914 to 1920');
      S('text', { x: half * 1.5, y: 30, 'text-anchor': 'middle', class: 'big2' }, s, '2011 to 2024');
      S('text', { x: half / 2, y: 54, 'text-anchor': 'middle' }, s, 'Ravens seen: one');
      S('text', { x: half * 1.5, y: 54, 'text-anchor': 'middle' }, s, 'Ravens at 44 of 75 sites');
      const bird = (x, y, k, q) =>
        S(
          'path',
          {
            d: `M${x - 11 * k} ${y - 3 * k}Q${x - 5 * k} ${y - 8 * k} ${x} ${y}Q${x + 5 * k} ${y - 8 * k} ${x + 11 * k} ${y - 3 * k}Q${x + 5 * k} ${y - 3.5 * k} ${x} ${y + 4 * k}Q${x - 5 * k} ${y - 3.5 * k} ${x - 11 * k} ${y - 3 * k}Z`,
            fill: q,
          },
          s,
        );
      bird(half / 2, Hh / 2 + 20, 2.6, c.ink);
      const n = 10,
        cw = (half - 30) / n,
        ch = Math.min(cw, (Hh - 90) / 8);
      for (let i = 0; i < 75; i++) {
        const x = half + 15 + cw * ((i % n) + 0.5),
          y = 80 + ch * (Math.floor(i / n) + 0.5);
        if (i < 44) bird(x, y, Math.min(1.5, cw / 24), c.ink);
        else S('circle', { cx: x, cy: y, r: 3, fill: c.mut, opacity: 0.45 }, s);
      }
      S('line', { x1: half, x2: half, y1: 16, y2: Hh - 16, class: 'grid' }, s);
    });
    A.note(
      'Each symbol on the right is one survey site. The two eras used different methods, but a bird this loud and large is hard to miss.',
    );
  },
  mamband() {
    const M = [
      ['Alpine chipmunk', [7800, 14000], [9860, 14000], 'Lower edge about 2,060 feet higher'],
      ['Montane shrew', [6900, 10800], [4000, 10800], 'Came down about 3,000 feet, to the Valley floor'],
      ['Lodgepole chipmunk', [6200, 10350], [6200, 10350], 'Barely moved'],
      ['Golden-mantled ground squirrel', [5500, 10500], [6300, 10500], 'Lower edge about 800 feet higher'],
      ['American water shrew', [5500, 10350], [7180, 10350], 'Lower edge about 1,680 feet higher'],
      ['Long-tailed vole', [3900, 10500], [5900, 10500], 'Lower edge about 2,010 feet higher'],
      ['Western jumping mouse', [3950, 10500], [4470, 10290], 'Gone from Yosemite Valley'],
    ];
    let i = 0,
      e = 'now';
    mapStage({ view: 'park', relief: 1, labels: LB.park });
    const go = () => {
      const [n, a, b, t] = M[i];
      if (e === 'then') TR.bands([[a[0], a[1], '#c98a2b', 0.72]]);
      else {
        const B = [],
          lo = Math.max(a[0], b[0]),
          hi = Math.min(a[1], b[1]);
        B.push([lo, hi, '#2f8a72', 0.72]);
        if (b[0] < a[0]) B.push([b[0], a[0], '#2f78c4', 0.8, 1]);
        if (a[0] < b[0]) B.push([a[0], b[0], '#e0662a', 0.8, 1]);
        if (b[1] < a[1]) B.push([b[1], a[1], '#e0662a', 0.8, 1]);
        TR.bands(B);
      }
      A.read(
        e === 'then' ? `${n}, 1914 to 1920` : n,
        e === 'then'
          ? `Found from about ${fmt(a[0])} feet${a[1] === 14000 ? ' to the summits' : ' to ' + fmt(a[1]) + ' feet'}`
          : t,
      );
    };
    A.select(
      'Animal',
      M.map((m, j) => [j, m[0]]),
      0,
      v => {
        i = +v;
        go();
      },
    );
    A.seg(
      [
        ['then', 'Then'],
        ['now', 'Now'],
      ],
      e,
      v => {
        e = v;
        go();
      },
    );
    go();
    A.legend([
      { c: '#c98a2b', l: 'Range then' },
      { c: '#2f8a72', l: 'Still there' },
      { c: '#e0662a', l: 'Striped: lost' },
      { c: '#2f78c4', l: 'Striped: gained' },
    ]);
    A.note('Elevation only, not habitat. The resurvey was in 2003 to 2006.');
  },
  mamcount() {
    A.chart(h => {
      const c = C();
      bars(
        h,
        [
          ['Range shrank', 10, c.b, null, '10 species'],
          ['About the same', 14, c.mut, null, '14 species'],
          ['Range grew', 6, c.a, null, '6 species'],
        ],
        { max: 14, l: 150, r: 100, t: 30 },
      );
    });
    tbl(
      ['Change', 'Species'],
      [
        ['Shrank', 10],
        ['Same', 14],
        ['Grew', 6],
      ],
    );
    A.note('Thirty small and medium mammals with enough records to compare across a century.');
  },
  bears() {
    const R = [
      ['1915 to 1919|a few hotels, some garbage', 13],
      ['1928 to 1939|bear shows at the dumps', 27],
      ['1975 to 1985|dumps closed, bears raid camps', 35],
      ['2001 to 2007|steel food lockers everywhere', 13],
    ];
    A.chart(h => {
      const c = C();
      bars(
        h,
        R.map((r, i) => [r[0], r[1], i === 2 ? c.b : c.a, null, r[1] + '%']),
        { max: 40, l: Math.min(270, h.clientWidth * 0.42), r: 60, t: 16, unit: 'of the diet was human food' },
      );
    });
    tbl(
      ['Years', 'Human food, % of diet'],
      R.map(r => [r[0].replace('|', ': '), r[1]]),
    );
    A.read('Share of human food in bears’ diets', 'Read from chemistry locked in their hair');
  },
  lakes() {
    let m = 'now';
    A.seg(
      [
        ['old', 'Before 1877'],
        ['now', 'Today'],
      ],
      m,
      v => {
        m = v;
        A.redraw();
      },
    );
    A.chart(h => {
      h.textContent = '';
      const c = C(),
        W = h.clientWidth,
        Hh = h.clientHeight,
        cv = H(
          'canvas',
          { class: 'full', role: 'img', 'aria-label': '2,655 lakes: 245 with trout, 282 with frogs, 5 with both' },
          h,
        ),
        dp = Math.min(2, devicePixelRatio || 1);
      cv.width = W * dp;
      cv.height = Hh * dp;
      const x = cv.getContext('2d');
      x.scale(dp, dp);
      const N = 2655,
        s = Math.sqrt(((W - 24) * (Hh - 20)) / N),
        n = Math.floor((W - 24) / s);
      let k = 1;
      const R = [];
      for (let i = 0; i < N; i++) {
        k = (k * 16807) % 2147483647;
        R.push([k, i]);
      }
      R.sort((a, b) => a[0] - b[0]);
      const st = new Uint8Array(N);
      R.forEach((r, j) => {
        st[r[1]] = m === 'old' ? 0 : j < 240 ? 1 : j < 245 ? 3 : j < 522 ? 2 : 0;
      });
      for (let i = 0; i < N; i++) {
        const a = 12 + s * ((i % n) + 0.5),
          b = 10 + s * (Math.floor(i / n) + 0.5);
        x.globalAlpha = st[i] ? 1 : 0.32;
        x.fillStyle = [c.mut, c.b, c.d, c.ink][st[i]];
        x.beginPath();
        x.arc(a, b, s * (st[i] === 3 ? 0.5 : st[i] ? 0.4 : 0.26), 0, 7);
        x.fill();
      }
      A.read(
        m === 'old' ? 'Before stocking: almost every lake fishless' : '240 trout only. 277 frogs only. 5 have both.',
        m === 'old'
          ? 'We do not know how many held frogs. Early accounts say they were everywhere.'
          : 'About 2,130 have neither',
      );
    });
    A.legend([
      { c: 'var(--c2)', l: 'Trout' },
      { c: 'var(--c4)', l: 'Yellow-legged frogs' },
      { c: 'var(--ink)', l: 'Both' },
      { c: 'var(--mut)', l: 'Neither found' },
    ]);
    tbl(
      ['Water', 'Count'],
      [
        ['All lakes and ponds', 2655],
        ['With trout', 245],
        ['With frogs', 282],
        ['With both', 5],
      ],
    );
    A.note('Dots are placed at random. They are not a map, because frog locations are protected.');
  },
  frogs() {
    const F = D.life.frog;
    A.chart(h => {
      const c = C();
      const f = frame(h, {
        x: [2002, 2023],
        y: [0, 80],
        xt: [2003, 2006, 2009, 2012, 2015, 2018, 2021],
        yl: 'Frogs caught per survey, one Yosemite meadow',
      });
      S(
        'rect',
        {
          x: f.X(2011.8),
          y: f.m.t,
          width: f.X(2016.2) - f.X(2011.8),
          height: f.H - f.m.t - f.m.b,
          fill: c.b,
          opacity: 0.13,
        },
        f.g,
      );
      S('text', { x: f.X(2014), y: f.m.t + 18, 'text-anchor': 'middle', class: 'dl' }, f.g, 'Drought');
      const w = ((f.W - f.m.l - f.m.r) / 21) * 0.64;
      F.forEach(r => {
        const v = r[2] / r[1];
        mark(
          S(
            'rect',
            { x: f.X(r[0]) - w / 2, y: f.Y(v), width: w, height: Math.max(1.5, f.Y(0) - f.Y(v)), rx: 3, fill: c.d },
            f.g,
          ),
          [String(r[0]), [fmt(v), 'caught per survey'], [r[1], 'surveys'], [r[3], 'different frogs']],
        );
      });
    });
    tbl(['Year', 'Surveys', 'Captures', 'Different frogs'], F);
    A.note('2012 to 2016 was California’s severe drought. A match in time is a clue, not proof.');
  },
  pollen() {
    const R = [
      ['Woski Pond|Yosemite Valley', [[1290, 1855]]],
      ['Wawona Meadow|south end of the park', [[1590, 1850]]],
      [
        'Swamp Lake|near Hetch Hetchy',
        [
          [1300, 1500],
          [1610, 1880],
        ],
      ],
    ];
    A.chart(h => {
      const c = C(),
        f = frame(h, {
          x: [1200, 2030],
          y: [0, 1],
          noY: true,
          xt: [1200, 1400, 1600, 1800, 2000],
          m: { l: Math.min(200, h.clientWidth * 0.32), r: 20, t: 44, b: 34 },
          yl: 'When the pollen points to people burning',
        });
      const k = (f.H - 78) / 3;
      [1200, 1400, 1600, 1800, 2000].forEach(v =>
        S('line', { x1: f.X(v), x2: f.X(v), y1: f.m.t, y2: f.H - f.m.b, class: 'grid' }, f.g),
      );
      R.forEach((r, i) => {
        const y = f.m.t + k * (i + 0.5);
        rowName(f.g, f.m.l - 12, y, r[0]);
        r[1].forEach(b =>
          mark(
            S('rect', { x: f.X(b[0]), y: y - 17, width: f.X(b[1]) - f.X(b[0]), height: 34, rx: 5, fill: c.b }, f.g),
            [r[0].split('|')[0], [`about ${b[0]} to ${b[1]}`, '']],
          ),
        );
      });
      S(
        'line',
        { x1: f.X(1851), x2: f.X(1851), y1: f.m.t - 6, y2: f.H - f.m.b, stroke: c.ink, 'stroke-width': 2 },
        f.g,
      );
      const right = f.W > 620;
      S(
        'text',
        { x: f.X(1851) + (right ? 8 : -8), y: f.m.t + 6, class: 'dl', 'text-anchor': right ? 'start' : 'end' },
        f.g,
        right ? '1851: driven out' : '1851: people driven out',
      );
    });
    tbl(
      ['Site', 'From', 'To'],
      R.flatMap(r => r[1].map(b => [r[0].replace('|', ', '), ...b])),
    );
    A.note(
      'Dates carry an error of decades. Burning surely happened at other times and places that left no trace here.',
    );
  },
  visits() {
    const V = D.people.v,
      ys = num(V),
      v = ys.map(y => V[y]);
    A.chart(h => {
      const c = C(),
        f = frame(h, {
          x: [1904, 2028],
          y: [0, 5.5e6],
          xt: [1910, 1930, 1950, 1970, 1990, 2010, 2025],
          yf: q => (q ? q / 1e6 + ' M' : '0'),
          yl: 'Recreation visits a year',
        });
      S(
        'path',
        {
          d: path(ys.map((y, i) => [f.X(y), f.Y(v[i])])) + `L${f.X(ys.at(-1))} ${f.Y(0)}L${f.X(ys[0])} ${f.Y(0)}Z`,
          fill: c.a,
          opacity: 0.14,
        },
        f.g,
      );
      lines(f, ys, [{ v, c: c.a, w: 3 }]);
      [
        [1927, 'All-year highway', -26],
        [1943, 'War', -14],
        [1954, 'First million', -26],
        [1997, 'Flood', 26],
        [2016, 'Record year', -12],
        [2020, 'Pandemic', 22],
      ].forEach(([y, t, d]) => {
        if (f.W < 560 && d > 0) return;
        S('circle', { cx: f.X(y), cy: f.Y(V[y]), r: 5, fill: c.b }, f.g);
        S('text', { x: f.X(y), y: f.Y(V[y]) + d, 'text-anchor': y > 2010 ? 'end' : 'middle', class: 'dl' }, f.g, t);
      });
      hoverX(f, ys, i => [String(ys[i]), [fmt(v[i]), 'visits']]);
    });
    tbl(
      ['Year', 'Visits'],
      ys.map((y, i) => [y, v[i]]),
    );
  },
  months() {
    let y = 2025;
    const M = D.people.mo,
      ys = num(M);
    A.slider({
      min: 1979,
      max: 2025,
      v: y,
      label: 'Year',
      play: 260,
      on: v => {
        y = v;
        A.redraw();
      },
    });
    A.chart(h => {
      const c = C(),
        v = M[y],
        f = frame(h, {
          x: [-0.5, 11.5],
          y: [0, 8e5],
          xt: [...Array(12).keys()],
          xf: i => MO[i],
          yf: q => (q ? fmt(q / 1000) + 'k' : '0'),
          yl: 'Visits each month',
        });
      const w = ((f.W - f.m.l - f.m.r) / 12) * 0.66;
      v.forEach((q, i) => {
        mark(S('rect', { x: f.X(i) - w / 2, y: f.Y(q), width: w, height: f.Y(0) - f.Y(q), rx: 4, fill: c.a }, f.g), [
          `${MO[i]} ${y}`,
          [fmt(q), 'visits'],
          [fmt(M[1980][i]), 'in 1980'],
        ]);
        S(
          'line',
          {
            x1: f.X(i) - w / 2 - 2,
            x2: f.X(i) + w / 2 + 2,
            y1: f.Y(M[1980][i]),
            y2: f.Y(M[1980][i]),
            stroke: c.b,
            'stroke-width': 3,
          },
          f.g,
        );
      });
      A.read(String(y), `${fmt(v.reduce((a, b) => a + b, 0))} visits`);
    });
    A.legend([
      { c: 'var(--c1)', l: 'Chosen year' },
      { c: 'var(--c2)', l: '1980, for comparison' },
    ]);
    tbl(
      ['Year', ...MO],
      ys.map(q => [q, ...M[q]]),
    );
  },
  web() {
    let sel = 'nights';
    A.chart(h => {
      const c = C();
      h.textContent = '';
      h.classList.add('webw');
      const W = h.clientWidth,
        box = H('div', { class: 'webg' }, h),
        Hh = box.clientHeight,
        s = S('svg', { width: box.clientWidth, height: Hh, class: 'cht' }, box),
        bw = box.clientWidth,
        p = k => [24 + (WEB.n[k][1] / 100) * (bw - 70) + 10, 20 + (WEB.n[k][2] / 100) * (Hh - 50)];
      const L = WEB.e.filter(e => e[0] === sel || e[1] === sel),
        nb = new Set(L.flatMap(e => [e[0], e[1]]));
      WEB.e.forEach(e => {
        const on = L.includes(e),
          [a, b] = [p(e[0]), p(e[1])],
          mx = (a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.12,
          my = (a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.12;
        S(
          'path',
          {
            d: `M${a}Q${mx} ${my} ${b}`,
            fill: 'none',
            stroke: on ? c.b : c.mut,
            'stroke-width': on ? 3 : 1.3,
            opacity: on ? 0.95 : 0.28,
            'stroke-dasharray': e[2] ? null : '6 6',
          },
          s,
        );
      });
      for (const k in WEB.n) {
        const [x, y] = p(k),
          on = k === sel,
          g = S('g', { class: 'nd', tabindex: 0, role: 'button', 'aria-label': WEB.n[k][0] }, s);
        const r = on ? 15 : nb.has(k) ? 11 : 8;
        S('circle', { cx: x, cy: y, r: 24, fill: 'transparent' }, g);
        S(
          'circle',
          { cx: x, cy: y, r, fill: on ? c.b : nb.has(k) ? c.a : c.mut, stroke: css('--panel'), 'stroke-width': 3 },
          g,
        );
        const lw = WEB.n[k][0].length * 4;
        S(
          'text',
          {
            x: Math.max(lw + 2, Math.min(bw - lw - 2, x)),
            y: y + r + 17,
            'text-anchor': 'middle',
            class: 'dl halo',
            opacity: nb.has(k) ? 1 : 0.7,
          },
          g,
          WEB.n[k][0],
        );
        const f = () => {
          sel = k;
          A.redraw();
        };
        g.addEventListener('click', f);
        g.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), f()));
      }
      const pn = H('div', { class: 'webp' }, h);
      H('h3', {}, pn, WEB.n[sel][0]);
      L.forEach(e => {
        const d = H('div', { class: 'lk' }, pn);
        H('b', {}, d, `${WEB.n[e[0]][0]} → ${WEB.n[e[1]][0]}`);
        H('p', {}, d, e[3]);
        H('small', { class: e[2] ? 'ok' : 'pre' }, d, e[2] ? 'Published evidence' : 'Preliminary or not proven here');
      });
      const go = H('button', { class: 'btn', type: 'button' }, pn, `Open ${get(WEB.n[sel][3]).nav}`);
      go.addEventListener('click', () => A.go(WEB.n[sel][3]));
    });
  },
  compare() {
    const SR = series();
    let a = 'Snow at Tuolumne Meadows, April 1 (inches)',
      b = 'River halfway day (day of year)';
    const op = Object.keys(SR).map(k => [k, k]);
    A.select('First', op, a, v => {
      a = v;
      A.redraw();
    });
    A.select('Second', op, b, v => {
      b = v;
      A.redraw();
    });
    A.chart(h => {
      h.textContent = '';
      h.classList.add('cmp');
      const c = C(),
        A1 = SR[a],
        B1 = SR[b];
      const y0 = Math.max(1900, Math.min(...num(A1), ...num(B1))),
        cm = num(A1).filter(y => B1[y] != null),
        x0 = cm.length ? Math.max(y0, cm[0] - 3) : y0,
        y1 = 2026;
      const l = H('div', { class: 'cl' }, h),
        r = H('div', { class: 'cr' }, h),
        ps = [H('div', { class: 'pane' }, l), H('div', { class: 'pane' }, l)];
      [
        [A1, a, c.a],
        [B1, b, c.b],
      ].forEach(([q, n, col], pi) => {
        const d = ps[pi],
          ys = [];
        for (let y = x0; y <= y1; y++) ys.push(y);
        const v = ys.map(y => q[y] ?? null),
          w = v.filter(z => z != null),
          mn = Math.min(...w),
          mx = Math.max(...w);
        const f = frame(d, {
          x: [x0, y1],
          y: [mn >= 0 && mn < mx * 0.5 ? 0 : mn - (mx - mn) * 0.08, mx + (mx - mn) * 0.05 || 1],
          xt: nice(x0, y1, 5),
          yl: n,
          m: { l: 58 },
        });
        lines(f, ys, [{ v, c: col, w: 2.5 }]);
        v.forEach((z, i) => z != null && S('circle', { cx: f.X(ys[i]), cy: f.Y(z), r: 2.6, fill: col }, f.g));
        hoverX(f, ys, i => [String(ys[i]), [v[i] == null ? '–' : fmt(v[i]), n]]);
      });
      if (cm.length > 4) {
        const X = cm.map(y => A1[y]),
          Y = cm.map(y => B1[y]),
          fx = [Math.min(...X), Math.max(...X)],
          fy = [Math.min(...Y), Math.max(...Y)],
          px = (fx[1] - fx[0]) * 0.05 || 1,
          py = (fy[1] - fy[0]) * 0.05 || 1;
        const f = frame(r, {
          x: [fx[0] - px, fx[1] + px],
          y: [fy[0] - py, fy[1] + py],
          xf: fmt,
          xt: nice(...fx, 4),
          yl: 'Each dot is one year',
          m: { l: 62, b: 48 },
        });
        S(
          'text',
          { x: (f.m.l + f.W) / 2, y: f.H - 6, 'text-anchor': 'middle' },
          f.s,
          a.length * 7 > f.W - 60 ? a.split(' (')[0] : a,
        );
        const q = linfit(X, Y);
        S(
          'line',
          {
            x1: f.X(fx[0]),
            x2: f.X(fx[1]),
            y1: f.Y(q.a + q.b * fx[0]),
            y2: f.Y(q.a + q.b * fx[1]),
            stroke: c.mut,
            'stroke-width': 2,
            'stroke-dasharray': '6 5',
          },
          f.g,
        );
        cm.forEach((y, i) =>
          mark(
            S(
              'circle',
              { cx: f.X(X[i]), cy: f.Y(Y[i]), r: 6, fill: c.c, 'fill-opacity': 0.75, stroke: css('--panel') },
              f.g,
            ),
            [String(y), [fmt(X[i]), a], [fmt(Y[i]), b]],
          ),
        );
        const R = Math.abs(q.r),
          need = 1.96 / Math.sqrt(cm.length - 1),
          w =
            R < need
              ? 'No clear pattern'
              : R < 0.5
                ? 'A loose pattern'
                : R < 0.75
                  ? 'A clear pattern'
                  : 'A strong pattern';
        A.read(
          `${w}${R < need ? '' : q.r > 0 ? ': they rise together' : ': one rises as the other falls'}`,
          `${cm.length} years in common, correlation ${q.r.toFixed(2)}. This is not proof of cause.`,
        );
      } else {
        H('p', { class: 'empty' }, r, 'These two records share fewer than five years, so there is nothing to compare.');
        A.read('Not enough shared years', 'Pick another pair');
      }
      tbl(
        ['Year', a, b],
        cm.map(y => [y, A1[y], B1[y]]),
      );
    });
  },
};
function series() {
  const o = {},
    s = D.snow,
    R = D.river,
    B = D.birds,
    fa = D.fire.an,
    obj = (ys, v) => Object.fromEntries(ys.map((y, i) => [y, v[i]]).filter(q => q[1] != null));
  o['Snow at Tuolumne Meadows, April 1 (inches)'] = s.TUM.apr1;
  o['Snow at Gin Flat, April 1 (inches)'] = s.GIN.apr1;
  o['Snow at Dana Meadows, April 1 (inches)'] = s.DAN.apr1;
  o['River halfway day (day of year)'] = Object.fromEntries(Object.entries(R.half).map(([y, v]) => [y, v + 1]));
  o['River total for the year (thousand acre-feet)'] = R.vol;
  o['River’s biggest day (cubic feet per second)'] = R.peak;
  o['River summer temperature (°F)'] = Object.fromEntries(
    Object.entries(R.temp).map(([y, v]) => [y, +(v * 1.8 + 32).toFixed(1)]),
  );
  const c = D.climate;
  o['Hetch Hetchy nights (°F from average)'] = obj(c.HH.y, c.HH.tn);
  o['Hetch Hetchy afternoons (°F from average)'] = obj(c.HH.y, c.HH.tx);
  o['Hetch Hetchy rain and snow (inches a year)'] = c.HH.pr;
  o['Acres burned in the park'] = obj(
    fa.map(a => a.y),
    fa.map(a => Math.round((a.ha_WF + a.ha_ML + a.ha_RX) * 2.471)),
  );
  o['Fires started by lightning'] = obj(
    fa.map(a => a.y),
    fa.map(a => a.ign_L),
  );
  o['Bad ozone days'] = Object.fromEntries(Object.entries(D.air.ozd).map(([y, v]) => [y, v[0]]));
  o['Bad smoke days (sampled)'] = Object.fromEntries(Object.entries(D.air.pmd).map(([y, v]) => [y, v[0]]));
  const rf = {};
  D.rockfall.e.forEach(e => {
    if (e[0] >= 2006) rf[e[0]] = (rf[e[0]] || 0) + 1;
  });
  o['Rockfalls and slides recorded'] = rf;
  o['Visitors'] = D.people.v;
  for (const n of [
    'Common Raven',
    'Golden-crowned Kinglet',
    'Black-backed Woodpecker',
    'Hermit Warbler',
    "Steller's Jay",
    'Mountain Chickadee',
    'Western Tanager',
    "Clark's Nutcracker",
  ]) {
    const q = B.sp.find(z => z.n === n);
    if (q)
      o[n + ' (% of counts)'] = obj(
        B.ys,
        q.y.map(v => v / 10),
      );
  }
  o['Frogs caught per survey, one meadow'] = Object.fromEntries(
    D.life.frog.map(r => [r[0], +(r[2] / r[1]).toFixed(1)]),
  );
  return o;
}
