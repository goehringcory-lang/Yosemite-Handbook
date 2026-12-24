// Grinnell's slice across the Sierra (Mammals page, scene "grinslice"): a side view of the ground along
// one line from Snelling to Mono Lake, with the heights seven animals lived at in 1914 to 1920 and in the
// resurvey of 2003 to 2006. Ground and stations: slice_data.js (build_grinnell.py).
import { S, fmt, frame, mark } from '../chart.js';
import { A } from '../picture.js';
import { calm } from '../kit.js';
import { SLICE } from './slice_data.js';

const THEN = '#c98a2b',
  SAME = '#2f8a72',
  LOST = '#e0662a',
  GAINED = '#2f78c4';
const ROCK = 'color-mix(in srgb, var(--mut) 30%, var(--panel))';

// Table 1 of Moritz and others 2008 (west slope): metres turned into feet, to the nearest 10.
// The lodgepole chipmunk's changes were not significant, so it is drawn unchanged.
export const ANIMALS = [
  ['alch', 'Alpine chipmunk', [7570, 11000], [9630, 11000], 'Lower edge about 2,060 feet higher'],
  ['gmgs', 'Golden-mantled ground squirrel', [5400, 10500], [6200, 10500], 'Lower edge about 800 feet higher'],
  ['ltvo', 'Long-tailed vole', [2040, 10780], [4060, 10780], 'Lower edge about 2,010 feet higher'],
  ['jump', 'Western jumping mouse', [4240, 10450], [4760, 10240], 'Lower edge about 520 feet higher'],
  ['mosh', 'Montane shrew', [7260, 10780], [3970, 10780], 'Lower edge about 3,290 feet lower'],
  ['wash', 'Water shrew', [5440, 10350], [7120, 10350], 'Lower edge about 1,680 feet higher'],
  ['loch', 'Lodgepole chipmunk', [5800, 10350], [5800, 10350], 'No clear change'],
];

let chosen = '', // '' is the survey itself; both are kept while the page is open
  view = 'then';

const wide = f => f.W >= 640;

// the outline of the ground, in picture units
function ground(f) {
  const P = SLICE.h.map((v, i) => [f.X(i * SLICE.step), f.Y(v)]);
  return (
    `M${f.X(0)} ${f.Y(0)}` +
    P.map(p => `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('') +
    `L${f.X(SLICE.km)} ${P[P.length - 1][1].toFixed(1)}L${f.X(SLICE.km)} ${f.Y(0)}Z`
  );
}

// names of places under the ground, the ones that matter most first
function places(f) {
  const order = ['Yosemite Valley', 'Tioga Pass', 'Snelling', 'Mono Lake', 'Tuolumne Meadows', 'Coulterville', 'Crane Flat'];
  const used = [];
  [...SLICE.places]
    .sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]))
    .forEach(([name, km]) => {
      const w = name.length * 7.3,
        x = Math.max(f.m.l + w / 2 - 34, Math.min(f.W - w / 2 - 1, f.X(km)));
      if (used.some(([a, b]) => x - w / 2 < b + 8 && x + w / 2 > a - 8)) return;
      used.push([x - w / 2, x + w / 2]);
      S('line', { x1: f.X(km), x2: f.X(km), y1: f.Y(0), y2: f.Y(0) + 5, class: 'zero' }, f.g);
      S('text', { x, y: f.Y(0) + 21, 'text-anchor': 'middle' }, f.g, name);
    });
}

// the stations: a dot at the height of each, with its name when there is room
function stations(f, named) {
  const used = [];
  const dots = S('g', {}, f.g);
  SLICE.st.forEach(([name, ft, km]) => {
    const x = f.X(km),
      y = f.Y(ft);
    const c = S('circle', { cx: x, cy: y, r: named ? 4.5 : 3.5, style: 'fill:var(--panel);stroke:var(--ink);stroke-width:1.6', opacity: named ? 1 : 0.6 }, dots);
    mark(c, [name, `${fmt(ft)} feet. A place the survey team worked.`]);
    used.push([x - 6, y - 6, x + 6, y + 6]);
  });
  if (!named || !wide(f)) return;
  const want = ['Mount Hoffmann', 'Lyell Canyon', 'La Grange', 'El Portal', 'Merced Lake', 'Mono Mills', 'Crane Flat', 'Glen Aulin', 'Aspen Valley'];
  want.forEach(n => {
    const s = SLICE.st.find(v => v[0] === n);
    if (!s) return;
    const [, ft, km] = s,
      w = n.length * 7.3,
      x = f.X(km),
      y = f.Y(ft);
    for (const [tx, ty, anchor] of [
      [x + 8, y + 5, 'start'],
      [x - 8, y + 5, 'end'],
      [x, y - 9, 'middle'],
    ]) {
      const x0 = anchor === 'start' ? tx : anchor === 'end' ? tx - w : tx - w / 2,
        box = [x0, ty - 12, x0 + w, ty + 3];
      if (box[0] < f.m.l || box[2] > f.W - 2) continue;
      if (used.some(u => box[0] < u[2] && box[2] > u[0] && box[1] < u[3] && box[3] > u[1])) continue;
      used.push(box);
      S('text', { x: tx, y: ty, 'text-anchor': anchor, class: 'halo' }, dots, n);
      return;
    }
  });
}

// a small map in the empty sky over the foothills: the park, and where the line runs
function locator(f) {
  const W = 236,
    lon = [-120.52, -118.92],
    lat = [37.4, 38.15],
    k = Math.cos((37.8 * Math.PI) / 180),
    H = Math.round((W * (lat[1] - lat[0])) / ((lon[1] - lon[0]) * k));
  if (!wide(f) || f.H - f.m.t - f.m.b < H + 120) return;
  const x0 = f.m.l + 8,
    y0 = f.m.t + 4,
    X = v => x0 + ((v - lon[0]) / (lon[1] - lon[0])) * W,
    Y = v => y0 + ((lat[1] - v) / (lat[1] - lat[0])) * H,
    line = P => P.map(([a, b], i) => `${i ? 'L' : 'M'}${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join('');
  const g = S('g', {}, f.g);
  S('rect', { x: x0, y: y0, width: W, height: H, rx: 8, style: 'fill:var(--panel);stroke:var(--line)' }, g);
  S('path', { d: line(SLICE.park) + 'Z', style: 'fill:color-mix(in srgb, #2f8a72 28%, var(--panel));stroke:#2f8a72' }, g);
  S('path', { d: line(SLICE.line), style: 'fill:none;stroke:var(--ink);stroke-width:1.8' }, g);
  SLICE.st.forEach(s => S('circle', { cx: X(s[5]), cy: Y(s[6]), r: 2, style: 'fill:var(--ink)' }, g));
  S('text', { x: X(-119.55), y: Y(37.6), 'text-anchor': 'middle', class: 'halo' }, g, 'The park');
  S('text', { x: X(-120.46), y: Y(37.45), class: 'halo' }, g, 'Snelling');
  S('text', { x: X(-118.95), y: Y(38.08), 'text-anchor': 'end', class: 'halo' }, g, 'Mono Lake');
}

export const SLICE_SCENES = {
  grinslice() {
    A.tall(470);
    let raf = 0;
    const animal = () => ANIMALS.find(a => a[0] === chosen);
    const words = () => {
      const a = animal();
      if (!a) {
        A.read('Grinnell’s slice across the Sierra', 'From 1914 to 1920, Joseph Grinnell’s team surveyed 40 stations along a transect 89 miles long and 17 miles wide. Pick a species to see how its elevation range shifted.');
        A.legend([
          { c: ROCK, l: 'The ground along one line' },
          { c: 'var(--ink)', l: 'A station of the survey' },
        ]);
        A.note('Sixteen survey stations are shown in approximate positions. Elevations are vertically exaggerated to show terrain shape; because this profile follows a single line, some stations sit above or below the ridge line.');
        return;
      }
      const [, name, then, , change] = a;
      if (view === 'then') {
        A.read(`${name}: how high it lived then`, `From 1914 to 1920, surveys recorded it from about ${fmt(then[0])} to ${fmt(then[1])} feet on the west slope.`);
        A.legend([{ c: THEN, l: 'Its heights then' }]);
      } else {
        A.read(`${name}: then and now`, change);
        A.legend([
          { c: SAME, l: 'Still there' },
          { c: LOST, l: 'Striped: lost' },
          { c: GAINED, l: 'Striped: gained' },
        ]);
      }
      const park = a[0] === 'alch' ? ' Yosemite National Park’s website cites about 7,800 and 9,800 feet for its lower edge.' : '';
      A.note(`Elevation only, not habitat. West slope only, from Moritz and others (2008).${park}`);
    };

    const draw = host => {
      cancelAnimationFrame(raf);
      words();
      const f = frame(host, {
        x: [0, SLICE.km],
        y: [0, 12000],
        yt: [0, 2000, 4000, 6000, 8000, 10000, 12000],
        noX: true,
        yl: 'Elevation (feet)',
        m: { l: 56, r: 10, t: 26, b: 28 },
        label: 'Cross-section of the Sierra Nevada from Snelling to Mono Lake, showing Grinnell survey stations',
      });
      const d = ground(f),
        a = animal(),
        xc = f.X(SLICE.crest);
      const defs = S('defs', {}, f.s);
      S('path', { d }, S('clipPath', { id: 'gs-ground' }, defs));
      [
        ['gs-lost', LOST],
        ['gs-gained', GAINED],
      ].forEach(([id, c]) => {
        const p = S('pattern', { id, width: 7, height: 7, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
        S('rect', { width: 7, height: 7, fill: c, opacity: 0.45 }, p);
        S('rect', { width: 3.5, height: 7, fill: c }, p);
      });
      S('path', { d, style: `fill:${ROCK}` }, f.g);

      // the Sierra crest
      const peak = SLICE.h[Math.round(SLICE.crest / SLICE.step)];
      S('line', { x1: xc, x2: xc, y1: f.Y(peak) - 4, y2: f.Y(11300), class: 'ref' }, f.g);
      S('text', { x: xc, y: f.Y(11300) - 6, 'text-anchor': 'middle' }, f.g, 'Sierra crest');

      let slide = null;
      if (a) {
        const [, , then, now] = a;
        const band = fill => S('rect', { x: f.X(0), width: xc - f.X(0), 'clip-path': 'url(#gs-ground)', fill }, f.g);
        const set = (r, lo, hi) => {
          r.setAttribute('y', f.Y(Math.max(lo, hi)));
          r.setAttribute('height', Math.max(0, f.Y(Math.min(lo, hi)) - f.Y(Math.max(lo, hi))));
        };
        const line = (lo, text, below) => {
          const l = S('line', { x1: f.X(0), x2: xc, y1: f.Y(lo), y2: f.Y(lo), class: 'ref', style: 'stroke:var(--ink)' }, f.g);
          const t = S('text', { x: f.X(0) + 6, y: f.Y(lo) + (below ? 18 : -7), class: 'yl halo', style: 'font-weight:650' }, f.g, text);
          return [l, t];
        };
        if (view === 'then') {
          set(band(THEN), then[0], then[1]);
          line(then[0], `Lower edge then: ${fmt(then[0])} feet`);
        } else {
          const up = now[0] > then[0],
            moved = now[0] !== then[0];
          const kept = band(SAME),
            low = band(up ? 'url(#gs-lost)' : 'url(#gs-gained)'),
            top = band('url(#gs-lost)');
          set(top, Math.min(then[1], now[1]), then[1]);
          if (moved) line(then[0], `Then: ${fmt(then[0])} feet`, up);
          const [nl, nt] = line(now[0], moved ? `Now: ${fmt(now[0])} feet` : `Then and now: ${fmt(now[0])} feet`, !up && moved);
          const xa = f.X(SLICE.km * 0.34),
            arrow = S('path', { style: 'fill:none;stroke:var(--ink);stroke-width:2.6' }, f.g);
          // t runs from 0 (then) to 1 (now)
          slide = t => {
            const lo = then[0] + (now[0] - then[0]) * t;
            set(kept, Math.max(lo, then[0]), Math.min(then[1], now[1]));
            set(low, then[0], lo);
            nl.setAttribute('y1', f.Y(lo));
            nl.setAttribute('y2', f.Y(lo));
            nt.setAttribute('y', f.Y(lo) + (!up && moved ? 18 : -7));
            const y1 = f.Y(then[0]),
              y2 = f.Y(lo),
              s = y2 < y1 ? 1 : -1;
            arrow.setAttribute('d', Math.abs(y2 - y1) < 8 ? '' : `M${xa} ${y1}V${y2}M${xa - 6} ${y2 + 8 * s}L${xa} ${y2}L${xa + 6} ${y2 + 8 * s}`);
          };
          if (calm() || !moved) slide(1);
          else {
            slide(0);
            let t0 = 0;
            const step = time => {
              t0 = t0 || time;
              const u = Math.min(1, Math.max(0, (time - t0 - 250) / 1300));
              slide(u * u * (3 - 2 * u));
              if (u < 1) raf = requestAnimationFrame(step);
            };
            raf = requestAnimationFrame(step);
          }
        }
        if (wide(f)) S('text', { x: (xc + f.X(SLICE.km)) / 2, y: f.Y(2600), 'text-anchor': 'middle', class: 'halo' }, f.g, 'East side not shown');
      }
      places(f);
      stations(f, !a);
      if (!a) locator(f);
    };

    let seg = null;
    const sync = () => {
      seg.hidden = !chosen;
      [...seg.children].forEach((b, i) => b.setAttribute('aria-pressed', ['then', 'change'][i] === view));
    };
    A.select('Animal', [['', 'The survey'], ...ANIMALS.map(a => [a[0], a[1]])], chosen, v => {
      chosen = v;
      view = 'then';
      sync();
      A.redraw();
    });
    seg = A.seg(
      [
        ['then', '1914 to 1920'],
        ['change', 'What changed'],
      ],
      view,
      v => {
        view = v;
        A.redraw();
      },
    );
    sync();
    A.on(() => cancelAnimationFrame(raf));
    A.chart(draw);
  },
};
