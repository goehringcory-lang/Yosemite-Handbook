// The Fire page's pictures. They take the place of firemap, fireint and frid in stages.js and add five more.
// washburn stays in stages.js. Extra numbers come from data/d_fire2.json (see build_fire2.py).
import { S, frame, fmt, mark } from '../chart.js';
import { A, el } from '../picture.js';
import { env, alive, canvas, css, dark, calm, rng } from '../kit.js';
import { LZ, un } from '../data.js';
import { firePaths, firesAt, bars, LB } from '../stages.js';
import { CLASSES } from '../gov/burns.js';
import { nextTime } from '../gov/nexttime.js';

const NOW = 2026,
  FIRST = 1930,
  AC = 2.471,
  GW = 775,
  GH = 1013,
  CELL = 0.08;
const KIND = {
  WF: ['Wildfire', '#d65c20'],
  ML: ['Managed lightning fire', '#7e5cb2'],
  RX: ['Prescribed fire', '#4a94c4'],
};
const RECENT = [
  ['This year or last', '#ff5c14'],
  ['Within 10 years', '#d65822'],
  ['Within 30 years', '#a85430'],
  ['Older', '#78503c'],
];
const TIMES = [
  ['Once', '#f3c34a'],
  ['Twice', '#e7822f'],
  ['Three times', '#c9411f'],
  ['Four or more', '#7d1f3a'],
];
const NICE = {
  1: 'Ponderosa pine and black oak',
  17: 'Jeffrey pine',
  2: 'Dry mixed conifer',
  3: 'Moist mixed conifer',
  4: 'Canyon live oak',
  5: 'Oak woodland',
  6: 'Chaparral',
  7: 'Mountain chaparral',
  8: 'Red fir',
  9: 'Western white pine',
  10: 'Lodgepole pine',
  11: 'Subalpine forest',
  12: 'Aspen',
  13: 'Sagebrush',
  14: 'Low sagebrush',
  15: 'Mountain mahogany',
  16: 'Pinyon and juniper',
  101: 'Meadow or wetland',
  102: 'Rock, water, snow, or buildings',
};
// [name in the fire records, year, title, words, other names]
const BIG = [
  ['Rim', 2013, 'The Rim Fire, 2013', 'An illegal hunter’s campfire escaped on August 17, burning more than 255,000 acres, including about 77,000 inside Yosemite. It remains the largest fire on record here.'],
  ['Ackerson', 1996, 'The Ackerson Fire, 1996', 'The second-largest fire on record here, burning about 46,875 acres inside the park.'],
  ['A-Rock', 1990, 'A-Rock and Steamboat, 1990', 'Lightning fires closed Yosemite Valley from August 9 to 20 and burned most of Foresta.', ['A-Rock', 'Steamboat']],
  ['Ferguson', 2018, 'The Ferguson Fire, 2018', 'A superheated vehicle part ignited it. Smoke and fire closed Yosemite Valley from July 25 to August 14.'],
  ['Big Meadow', 2009, 'Big Meadow, 2009', 'A 91-acre prescribed burn escaped containment and burned 7,425 acres.'],
  ['Blue Jay', 2020, 'The Blue Jay Fire, 2020', 'Lightning ignited it near White Wolf, and crews managed it using natural granite barriers.'],
  ['Washburn', 2022, 'The Washburn Fire, 2022', 'Flames reached Mariposa Grove, where crews had used prescribed fire for 50 years. Every mature giant sequoia survived.'],
  ['Dome', 2026, 'The Dome Fire, 2026', 'An unattended campfire sparked it. It burned 6,788 acres before containment on October 17.'],
  ['Starr King', 1974, 'The Starr King Fire, 1974', 'One of the first large lightning fires managed for resource benefit, burning more than 3,700 acres.'],
];
const isBig = (f, b) => f[0] === b[1] && (b[4] || [b[0]]).some(n => f[1].trim().toLowerCase() === n.toLowerCase());

const F2 = () => LZ('fire2');
let tbP, pfrP, park;
const burnedLayers = () => tbP || (tbP = un(F2().tb));
const forestGrid = () => pfrP || (pfrP = un(F2().pfr));

// the park on the 80 m grid: a cell is in the park when two of its four 40 m cells are
function parkGrid() {
  if (park) return park;
  const m = env.D.parkm;
  park = new Uint8Array(GW * GH);
  for (let j = 0; j < GH; j++)
    for (let i = 0; i < GW; i++) {
      let n = 0;
      for (const [a, b] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ]) {
        const y = 2 * j + b;
        if (y < 2025 && m[y * 1550 + 2 * i + a]) n++;
      }
      park[j * GW + i] = n >= 2 ? 1 : 0;
    }
  return park;
}

// how often each cell burned up to a year, a picture of it, and the share of the park
function timesBurned(tb, upTo) {
  const N = GW * GH,
    c = new Uint8Array(N),
    v = upTo - 1929;
  for (let k = 0; k < F2().k; k++) {
    const o = k * N;
    for (let i = 0; i < N; i++) {
      const q = tb[o + i];
      if (q && q <= v) c[i]++;
    }
  }
  const cv = document.createElement('canvas');
  cv.width = GW;
  cv.height = GH;
  const g = cv.getContext('2d'),
    im = g.createImageData(GW, GH),
    d = im.data,
    p = parkGrid();
  const col = TIMES.map(t => [1, 3, 5].map(a => parseInt(t[1].slice(a, a + 2), 16)));
  let in1 = 0,
    in2 = 0,
    all = 0;
  for (let i = 0; i < N; i++) {
    const n = c[i];
    if (p[i]) {
      all++;
      if (n) in1++;
      if (n > 1) in2++;
    }
    if (!n) continue;
    const q = col[Math.min(4, n) - 1],
      k = i * 4;
    d[k] = q[0];
    d[k + 1] = q[1];
    d[k + 2] = q[2];
    d[k + 3] = 228;
  }
  g.putImageData(im, 0, 0);
  return { cv, once: (100 * in1) / all, twice: (100 * in2) / all };
}

// the box around some fires, in km
function boxOf(list) {
  let x0 = 99,
    x1 = -99,
    z0 = 99,
    z1 = -99;
  for (const f of list)
    for (const r of f[4]) {
      let X = r[0],
        Y = r[1];
      const add = () => {
        const x = X * 0.02,
          z = 81 - Y * 0.02;
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        z0 = Math.min(z0, z);
        z1 = Math.max(z1, z);
      };
      add();
      for (let i = 2; i < r.length; i += 2) {
        X += r[i];
        Y += r[i + 1];
        add();
      }
    }
  return [x0, x1, z0, z1];
}

const acresOf = y => {
  const a = env.D.fire.an.find(q => q.y === y);
  return a ? (a.ha_WF + a.ha_ML + a.ha_RX) * AC : 0;
};

// a horizontal chart with several bars in each group
function grouped(host, o) {
  const L = Math.min(o.l || 150, host.clientWidth * 0.4),
    f = frame(host, { x: [0, o.max], y: [0, 1], noY: true, xf: o.xf, m: { l: L, r: 16, t: o.t || 8, b: 30 } }),
    gh = (f.H - f.m.t - f.m.b) / o.groups.length,
    bh = Math.max(2, Math.min(15, (gh * 0.82) / o.series.length));
  o.groups.forEach((name, i) => {
    const y = f.m.t + gh * i + (gh - bh * o.series.length) / 2;
    const g = S('g', {}, f.g);
    S('rect', { x: 0, y: f.m.t + gh * i, width: f.W, height: gh, fill: 'transparent' }, g);
    S('text', { x: L - 9, y: f.m.t + gh * i + gh / 2 + 5, 'text-anchor': 'end', class: 'dl' }, g, name);
    o.series.forEach((s, j) => {
      const v = s.v[i];
      if (v) S('rect', { x: L, y: y + j * bh, width: Math.max(1.5, f.X(v) - L), height: bh - 1, rx: 1.5, fill: s.c }, g);
    });
    mark(g, [name, ...o.series.map(s => [(o.vf || fmt)(s.v[i]), s.l, s.c])]);
  });
  return f;
}

export const FIRE_SCENES = {
  firemap() {
    let mode = 'a',
      yr = NOW,
      big = null,
      spot = null,
      raster = null,
      tb = null,
      busy = false;
    const here = alive();
    A.map();
    env.TR.set({ view: 'park', relief: 0.85, labels: LB.park });
    env.TR.view('park');
    const paint = () =>
      env.TR.draw(x => {
        const P = firePaths();
        if (mode === 'n') {
          if (raster) x.drawImage(raster.cv, 0, 0, 1550, 2026);
          if (big) {
            x.strokeStyle = '#111';
            x.lineWidth = 6;
            env.D.fire.f.forEach((f, i) => isBig(f, big) && x.stroke(P[i]));
          }
        } else
          env.D.fire.f.forEach((f, i) => {
            if (f[0] > yr) return;
            const g = yr - f[0];
            x.fillStyle = big
              ? isBig(f, big)
                ? 'rgba(255,92,20,.93)'
                : 'rgba(120,92,76,.3)'
              : mode === 't'
                ? KIND[f[2]][1] + 'b8'
                : RECENT[g <= 1 ? 0 : g <= 10 ? 1 : g <= 30 ? 2 : 3][1] + ['f2', 'b8', '8c', '6b'][g <= 1 ? 0 : g <= 10 ? 1 : g <= 30 ? 2 : 3];
            x.fill(P[i], 'evenodd');
          });
        if (spot) {
          x.lineWidth = 9;
          x.strokeStyle = '#fff';
          x.beginPath();
          x.arc(spot.x * 25, spot.z * 25, 15, 0, 7);
          x.stroke();
          x.lineWidth = 4;
          x.strokeStyle = '#111';
          x.stroke();
        }
      });
    const tell = () => {
      if (big) return A.read(big[2], big[3]);
      if (mode === 'n') {
        if (!raster) return A.read('Counting the fires', '');
        return A.read(
          `${FIRST} to ${yr}: ${Math.round(raster.once)}% of the park has burned at least once`,
          `${Math.round(raster.twice)}% has burned twice or more. Some ground burns again and again, and much of the high country never has.`,
        );
      }
      const f = env.D.fire.f.filter(q => q[0] === yr && q[5]).sort((a, b) => b[3] - a[3])[0];
      A.read(
        `${yr}: ${fmt(Math.round(acresOf(yr)))} acres burned in the park`,
        f && f[3] > 150 ? `Largest: ${f[1].trim() === 'Nan' || !f[1] ? 'unnamed' : f[1].trim()}, ${fmt(Math.round(f[3] * AC))} acres in the park` : 'No large fire',
      );
    };
    const redo = async () => {
      if (mode === 'n') {
        tb = tb || (await burnedLayers());
        if (!here()) return;
        raster = timesBurned(tb, yr);
      }
      paint();
      tell();
    };
    const legend = () =>
      A.legend(
        (mode === 'a' ? RECENT : mode === 't' ? Object.values(KIND) : TIMES).map(([l, c]) => ({ c, l })),
      );
    A.seg(
      [
        ['a', 'How recent'],
        ['t', 'Fire type'],
        ['n', 'Times burned'],
      ],
      mode,
      v => {
        mode = v;
        legend();
        redo();
      },
    );
    let pick;
    const set = A.slider({
      min: FIRST,
      max: NOW,
      v: yr,
      label: 'Year',
      play: 170,
      on: y => {
        yr = y;
        if (!busy) {
          big = null;
          if (pick) pick.value = '';
        }
        redo();
      },
    });
    pick = A.select(
      'Go to a fire',
      [['', 'Choose a fire'], ...BIG.map((b, i) => [String(i), b[2].replace(/^The /, '')])],
      '',
      v => {
        if (v === '') {
          big = null;
          env.TR.view('park');
          return redo();
        }
        const b = BIG[+v];
        busy = true;
        big = b;
        spot = null;
        set(b[1]);
        busy = false;
        const list = env.D.fire.f.filter(f => isBig(f, b)),
          inside = list.filter(f => f[5]),
          [x0, x1, z0, z1] = boxOf(inside.length ? inside : list).map((v, i) => Math.max(0, Math.min(i < 2 ? 62 : 81, v)));
        env.TR.view([(x0 + x1) / 2, (z0 + z1) / 2, Math.max(x1 - x0, z1 - z0) * 1.9 + 9, 185, 50]);
      },
    );
    legend();
    A.click(async q => {
      spot = q;
      big = null;
      pick.value = '';
      paint();
      const kinds = await forestGrid();
      if (!here() || spot !== q) return;
      const code = kinds[Math.min(GH - 1, Math.floor(q.z / CELL)) * GW + Math.min(GW - 1, Math.floor(q.x / CELL))],
        t = F2().types.find(v => v[0] === code),
        F = firesAt(q.x, q.z).sort((a, b) => b[0] - a[0]),
        n = F.length,
        nm = f => (f[1].trim() && f[1].trim() !== 'Nan' ? f[1].trim() : 'unnamed');
      let more = t && t[2] ? `Before 1850, fire returned about every ${t[2]} years in this forest type (${t[3]} to ${t[4]}). ` : '';
      if (n)
        more += `Last mapped fire: ${F[0][0]}, ${nm(F[0])}. ${
          n > 1 ? 'Before that: ' + F.slice(1, 4).map(f => `${f[0]} ${nm(f)}`).join(', ') + '.' : ''
        }`;
      A.read(
        `${NICE[code] || 'Outside the park’s forest map'}: ${n ? `burned ${n} time${n > 1 ? 's' : ''} since ${FIRST}` : `no mapped fire since ${FIRST}`}`,
        more,
      );
    });
    A.note('Tap any spot to view its forest type and fire history. Fires of about 5 acres or larger are shown.');
  },

  // one tree, drawn: its rings and its fire scars
  fireint() {
    const START = 1660,
      BURNS = [1706, 1716, 1727, 1735, 1748, 1759, 1768, 1779, 1786, 1795, 1806, 1817, 1825, 1836, 1846, 1857, 1868, 1877, 1890, 1902],
      LAST = 2009;
    const R = rng(11);
    const width = [];
    for (let y = START; y <= NOW; y++) width.push(0.6 + R() * 0.8);
    const reach = [0];
    width.forEach(w => reach.push(reach[reach.length - 1] + w));
    const TOTAL = reach[reach.length - 1];
    let yr = NOW,
      g = null;
    A.tall(520);
    const under = () => (el.read.hidden ? 14 : el.read.offsetTop + el.read.offsetHeight + 10);
    const wobble = a => 1 + 0.022 * Math.sin(3 * a + 1) + 0.012 * Math.sin(7 * a + 2.6);
    const ANG = -0.42;
    function draw(x, W, Hh) {
      x.fillStyle = css('--panel');
      x.fillRect(0, 0, W, Hh);
      const top = under(),
        strip = 62,
        area = Hh - top - strip - 12,
        Rmax = Math.max(40, Math.min((W - 30) / 2, area / 2)),
        cx = W / 2,
        cy = top + area / 2,
        k = (Rmax * 0.93) / TOTAL,
        rad = y => reach[y - START + 1] * k,
        r = rad(yr);
      const ring = (v, from = 0, to = Math.PI * 2) => {
        x.beginPath();
        for (let i = 0; i <= 120; i++) {
          const a = from + ((to - from) * i) / 120,
            q = v * wobble(a);
          i ? x.lineTo(cx + q * Math.cos(a), cy + q * Math.sin(a)) : x.moveTo(cx + q * Math.cos(a), cy + q * Math.sin(a));
        }
      };
      // bark, then wood
      ring(r + Math.max(5, Rmax * 0.06));
      x.fillStyle = '#5b3a26';
      x.fill();
      ring(r);
      x.fillStyle = '#e2bd85';
      x.fill();
      ring(Math.min(r, rad(Math.min(yr, 1880))));
      x.fillStyle = '#c99a63';
      x.fill();
      x.strokeStyle = 'rgba(122,78,40,.55)';
      for (let y = START; y <= yr; y++) {
        x.lineWidth = Math.max(0.35, width[y - START] * k * 0.28);
        ring(rad(y));
        x.stroke();
      }
      const old = BURNS.filter(y => y <= yr),
        fires = old.concat(yr >= LAST ? [LAST] : []),
        bark = Math.max(5, Rmax * 0.06);
      // the open wound grows with each fire: a charred wedge in the side of the tree. Without new fires the tree
      // closes over it.
      const wound = (from, last, half) => {
        const inner = rad(from) * 0.985,
          open = yr - last < 24,
          outer = open ? r + bark + 2 : rad(last + 24);
        x.beginPath();
        x.moveTo(cx + inner * Math.cos(ANG), cy + inner * Math.sin(ANG));
        for (let i = 0; i <= 16; i++) {
          const a = ANG - half + (2 * half * i) / 16,
            q = open ? outer : outer - (Math.abs(a - ANG) / half) * (outer - inner) * 0.16;
          x.lineTo(cx + q * Math.cos(a), cy + q * Math.sin(a));
        }
        x.closePath();
        x.fillStyle = '#2c1c12';
        x.fill();
      };
      if (old.length) wound(old[0], old[old.length - 1], 0.02 + Math.min(old.length, 20) * 0.0045);
      // each scar runs along the ring that was outermost when the fire came, and curls out at both ends as the tree heals
      const lip = Math.max(3, Rmax * 0.025);
      x.lineCap = 'round';
      fires.forEach((f, i) => {
        const half = f === LAST ? 0.16 : 0.15 + Math.min(i, 20) * 0.012,
          v = rad(f);
        x.beginPath();
        for (let j = 0; j <= 48; j++) {
          const a = ANG - half + (2 * half * j) / 48,
            end = Math.max(0, Math.abs(j - 24) / 24 - 0.76) / 0.24,
            q = v * wobble(a) + lip * end * end;
          j ? x.lineTo(cx + q * Math.cos(a), cy + q * Math.sin(a)) : x.moveTo(cx + q * Math.cos(a), cy + q * Math.sin(a));
        }
        x.strokeStyle = f === yr ? '#ff8a1f' : '#2c1409';
        x.lineWidth = f === yr ? 6 : f === LAST ? 3.6 : 2.4;
        x.stroke();
      });
      x.lineCap = 'butt';
      // one year after another, along the bottom
      const L = 14,
        Rt = W - 14,
        X = y => L + ((y - START) / (NOW - START)) * (Rt - L),
        base = Hh - 24;
      x.fillStyle = dark() ? '#33423d' : '#e8e2d4';
      x.fillRect(X(1905), base - 26, X(2009) - X(1905), 26);
      x.strokeStyle = css('--mut');
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(L, base);
      x.lineTo(Rt, base);
      x.stroke();
      BURNS.concat([LAST]).forEach(f => {
        x.fillStyle = f <= yr ? '#e2622b' : css('--line');
        x.fillRect(X(f) - 1.5, base - 22, 3, 22);
      });
      x.fillStyle = css('--ink');
      x.fillRect(X(yr) - 1, base - 34, 2, 40);
      x.font = "600 15px 'Source Sans 3',sans-serif";
      x.textBaseline = 'alphabetic';
      x.textAlign = 'center';
      x.fillStyle = css('--mut');
      const narrow = W < 520;
      (narrow ? [1700, 1800, 1905, 2009] : [1700, 1750, 1800, 1850, 1905, 1970, 2009]).forEach(v => x.fillText(v, X(v), Hh - 7));
      x.fillStyle = css('--mut');
      x.fillText(narrow ? 'no fires' : 'almost no fires', (X(1905) + X(2009)) / 2, base - 9);
      x.textAlign = 'left';
      x.font = "600 15px 'Source Sans 3',sans-serif";
      x.fillText('A drawing', 10, top + 12);
    }
    A.pane(h => {
      g = canvas(h, draw, { 'aria-label': 'A drawing of a cut tree trunk. Dark marks on its rings are old fire scars.' });
    });
    A.slider({
      min: START,
      max: NOW,
      v: yr,
      label: 'Year',
      play: 32,
      on: v => {
        yr = v;
        const n = BURNS.filter(y => y <= v).length + (v >= LAST ? 1 : 0);
        A.read(
          `${v}: ${n} fire scar${n === 1 ? '' : 's'}`,
          v <= 1905
            ? 'A ring grows each year. A low-intensity fire kills a strip of bark, the tree heals over the wound, and the scar records the year.'
            : v < LAST
              ? 'After about 1905, fire suppression nearly eliminated fire. New rings grow without new scars.'
              : 'A prescribed fire leaves a new scar as fire returns to the forest.',
        );
        if (g) g.redraw();
      },
    });
    A.note(
      'The scar years in this illustration are stylized to show the pattern. In an actual Yosemite mixed-conifer forest, burning an area equal to the study site took 13 years before 1905 and 378 years afterward (Scholl and Taylor 2010).',
    );
  },

  frid() {
    let view = 'o';
    const nm = {
      1: 'Ponderosa pine',
      17: 'Jeffrey pine',
      2: 'Dry mixed conifer',
      3: 'Moist mixed conifer',
      4: 'Canyon live oak',
      5: 'Oak woodland',
      7: 'Montane chaparral',
      8: 'Red fir',
      9: 'Western white pine',
      10: 'Lodgepole pine',
      11: 'Subalpine forest',
      12: 'Aspen',
    };
    const overdue = h => {
      const short = {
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
      const R = env.D.fire.frid
        .filter(f => short[f.name])
        .map(f => [short[f.name], (100 * f.cc3) / f.ha, (100 * f.cc2) / f.ha, f.ha])
        .sort((a, b) => b[1] - a[1]);
      const c = css('--c2'),
        mut = css('--mut');
      const L = Math.min(170, h.clientWidth * 0.4),
        f = frame(h, { x: [0, 100], y: [0, 1], noY: true, xf: v => v + '%', m: { l: L, r: 20, t: 10, b: 30 } }),
        k = (f.H - 40) / R.length,
        bh = Math.min(28, k * 0.66);
      R.forEach((r, i) => {
        const y = 10 + k * i + (k - bh) / 2,
          g = S('g', {}, f.g);
        let x = 0;
        [r[1], r[2], 100 - r[1] - r[2]].forEach((v, j) => {
          if (v <= 0.05) return;
          S('rect', { x: f.X(x) + (x ? 1 : 0), y, width: Math.max(0, f.X(x + v) - f.X(x) - (x ? 1 : 0)), height: bh, fill: j < 2 ? c : mut, opacity: [1, 0.42, 0.16][j], rx: 2 }, g);
          x += v;
        });
        S('text', { x: L - 9, y: y + bh / 2 + 5, 'text-anchor': 'end', class: 'dl' }, g, r[0]);
        if (r[1] > 14) S('text', { x: f.X(0) + 9, y: y + bh / 2 + 5, class: 'on' }, g, Math.round(r[1]) + '%');
        mark(g, [r[0], [Math.round(r[1]) + '%', 'badly overdue', c], [Math.round(r[2]) + '%', 'somewhat overdue'], [fmt(r[3] * AC), 'acres in the park']]);
      });
      return R;
    };
    const CAP = 1000,
      TL = v => Math.log10(Math.max(3, v) / 3),
      thenNow = h => {
        const rows = F2()
          .types.filter(t => nm[t[0]] && t[5] != null)
          .sort((a, b) => a[2] - b[2]);
        const L = Math.min(170, h.clientWidth * 0.36),
          ticks = [3, 10, 30, 100, 300, 1000],
          f = frame(h, { x: [0, TL(CAP * 1.25)], y: [0, 1], noY: true, xt: ticks.map(TL), xf: v => fmt(Math.round(3 * 10 ** v)), m: { l: L, r: 14, t: 8, b: 46 } }),
          k = (f.H - f.m.t - f.m.b) / rows.length;
        ticks.forEach(v => S('line', { x1: f.X(TL(v)), x2: f.X(TL(v)), y1: f.m.t, y2: f.H - f.m.b, class: 'grid' }, f.g));
        S('text', { x: (L + f.W - f.m.r) / 2, y: f.H - 4, 'text-anchor': 'middle' }, f.g, 'Years');
        rows.forEach((t, i) => {
          const y = f.m.t + k * i + k / 2,
            g = S('g', {}, f.g),
            px = v => f.X(TL(Math.min(v, CAP)));
          S('rect', { x: 0, y: y - k / 2, width: f.W, height: k, fill: 'transparent' }, g);
          S('text', { x: L - 9, y: y + 5, 'text-anchor': 'end', class: 'dl' }, g, nm[t[0]]);
          S('rect', { x: px(t[3]), y: y - 6, width: px(t[4]) - px(t[3]), height: 12, rx: 6, fill: css('--c4'), opacity: 0.25 }, g);
          S('line', { x1: px(t[5]), x2: px(t[6]), y1: y, y2: y, stroke: css('--mut'), 'stroke-width': 1.6, opacity: 0.7 }, g);
          [
            [t[2], css('--c4'), 6],
            [t[5], '#8a8f94', 6],
            [t[6], '#e2622b', 6],
          ].forEach(([v, c, r], j) => {
            const X = px(v);
            if (v > CAP) S('path', { d: `M${X - 2},${y - 7}L${X + 11},${y}L${X - 2},${y + 7}Z`, fill: c }, g);
            else S('circle', { cx: X, cy: y, r, fill: c, stroke: css('--panel'), 'stroke-width': 1.5 }, g);
          });
          mark(g, [
            nm[t[0]],
            [`${t[2]} years`, `before 1850 (${t[3]} to ${t[4]})`, css('--c4')],
            [`${fmt(Math.round(t[5]))} years`, '1930 to 1971', '#8a8f94'],
            [`${fmt(Math.round(t[6]))} years`, 'since 1972', '#e2622b'],
          ]);
        });
      };
    const show = () => {
      A.tall(view === 'o' ? 520 : 660);
      A.chart(h => (view === 'o' ? overdue(h) : thenNow(h)));
      if (view === 'o') {
        A.read('How far behind are we?', 'The darker the bar, the more of that forest has missed so many fires that it is far out of step with its past.');
        A.legend([
          { c: 'var(--c2)', l: 'Badly overdue for fire' },
          { c: 'color-mix(in srgb,var(--c2) 42%,var(--panel))', l: 'Somewhat overdue' },
          { c: 'color-mix(in srgb,var(--mut) 20%,var(--panel))', l: 'Within its historic range' },
        ]);
        A.note('Our calculation from park fire-return-interval departure maps; not published.');
      } else {
        A.read('How often fire came, then and now', 'Before 1850, low-elevation forests burned every 10 to 15 years. By the mid-1900s, fire suppression stretched that interval to centuries. Since 1972, the gap has narrowed, though not enough.');
        A.legend([
          { c: 'var(--c4)', l: 'Before 1850 (bar: the range)' },
          { c: '#8a8f94', l: '1930 to 1971' },
          { c: '#e2622b', l: 'Since 1972' },
        ]);
        A.note('Historic figures represent typical years between fires at one spot; later figures show fire rotation (years needed to burn an area equal to that forest), a closely related measure. Triangles indicate more than 1,000 years. Our calculation from park fire maps.');
      }
    };
    A.seg(
      [
        ['o', 'How overdue'],
        ['t', 'Then and now'],
      ],
      view,
      v => {
        view = v;
        show();
      },
    );
    show();
  },

  // a forest drawn from the side, to show why the gap between fires matters
  firespread() {
    const GAP = [2, 5, 10, 20, 40, 80, 120];
    let gi = 1,
      wind = 1,
      lit = null,
      g = null;
    const R = rng(23);
    const BIGS = [0.06, 0.2, 0.34, 0.5, 0.64, 0.79, 0.93].map(x => ({ x: x + (R() - 0.5) * 0.05, h: 0.8 + R() * 0.2, s: R() }));
    const YOUNG = Array.from({ length: 34 }, () => ({ x: R(), h: R(), s: R(), d: R() }));
    const BRUSH = Array.from({ length: 46 }, () => ({ x: R(), r: 0.5 + R(), s: R() }));
    const fuel = () => {
      const y = GAP[gi];
      return {
        y,
        litter: Math.min(1, y / 35),
        brush: Math.max(0, Math.min(1, (y - 4) / 45)),
        ladder: Math.max(0, Math.min(1, (y - 8) / 60)),
      };
    };
    const youngList = f =>
      YOUNG.slice(0, Math.round(4 + 30 * f.ladder)).map(t => ({ ...t, ht: 0.07 + t.h * (0.05 + 0.47 * f.ladder) }));
    // what the fire does, worked out before it is shown
    function outcome(f, w) {
      const flame = (0.03 + 0.07 * f.litter + 0.13 * f.brush) * [1, 1.3, 1.75][w];
      const young = youngList(f);
      const torch = BIGS.map(b => young.some(t => Math.abs(t.x - b.x) < 0.065 && t.ht + flame >= 0.46));
      if (w && f.ladder > 0.5)
        for (let i = 1; i < BIGS.length; i++) if (torch[i - 1] && !torch[i] && BIGS[i].s < (w === 2 ? 0.85 : 0.4)) torch[i] = true;
      const dead = BIGS.map((b, i) => torch[i] || (f.litter >= 1 && f.ladder > 0.9 && b.s < 0.15));
      const youngDead = young.map(t => flame > t.ht * 0.34 || torch.some((v, i) => v && Math.abs(BIGS[i].x - t.x) < 0.1));
      return { flame, young, torch, dead, youngDead };
    }
    const under = () => (el.read.hidden ? 14 : el.read.offsetTop + el.read.offsetHeight + 10);
    const DUR = 6.5;
    function pine(x, px, gy, h, w, o) {
      // trunk
      x.fillStyle = o.charred ? '#2a1d14' : '#9b5a2c';
      x.beginPath();
      x.moveTo(px - w * 0.5, gy);
      x.lineTo(px - w * 0.2, gy - h * 0.92);
      x.lineTo(px + w * 0.2, gy - h * 0.92);
      x.lineTo(px + w * 0.5, gy);
      x.closePath();
      x.fill();
      if (o.scar) {
        x.fillStyle = 'rgba(25,14,8,.85)';
        x.beginPath();
        x.moveTo(px - w * 0.5, gy);
        x.quadraticCurveTo(px - w * 0.1, gy - h * 0.17, px + w * 0.05, gy);
        x.fill();
      }
      if (o.dead) {
        x.strokeStyle = '#241a12';
        x.lineCap = 'round';
        for (let i = 0; i < 7; i++) {
          const y = gy - h * (0.52 + i * 0.065),
            L = w * (2.3 - i * 0.24),
            s = i % 2 ? 1 : -1;
          x.lineWidth = Math.max(1, w * 0.11);
          x.beginPath();
          x.moveTo(px, y);
          x.lineTo(px + s * L, y - h * 0.02);
          x.stroke();
        }
        return;
      }
      // crown, from the lowest branches up
      for (let i = 0; i < 8; i++) {
        const t = i / 7,
          y = gy - h * (0.47 + t * 0.5),
          half = w * (2.7 - 2.3 * t);
        x.fillStyle = o.char && i < 2 ? '#8a6a36' : ['#2c5b37', '#356a3f', '#2f6140'][i % 3];
        x.beginPath();
        x.moveTo(px - half, y + h * 0.03);
        x.quadraticCurveTo(px - half * 0.5, y - h * 0.02, px, y - h * 0.085);
        x.quadraticCurveTo(px + half * 0.5, y - h * 0.02, px + half, y + h * 0.03);
        x.quadraticCurveTo(px, y + h * 0.005, px - half, y + h * 0.03);
        x.fill();
      }
    }
    function fir(x, px, gy, h, dead) {
      if (dead) {
        x.strokeStyle = '#2b1f16';
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(px, gy);
        x.lineTo(px, gy - h);
        for (let i = 1; i < 4; i++) {
          x.moveTo(px - h * 0.09, gy - (h * i) / 4);
          x.lineTo(px + h * 0.09, gy - (h * i) / 4 - 3);
        }
        x.stroke();
        return;
      }
      x.fillStyle = '#4b3524';
      x.fillRect(px - 1.5, gy - h * 0.12, 3, h * 0.12);
      for (let i = 0; i < 5; i++) {
        const y = gy - h * (0.1 + i * 0.18),
          half = h * (0.2 - i * 0.031);
        x.fillStyle = i % 2 ? '#3f7a47' : '#356a3f';
        x.beginPath();
        x.moveTo(px - half, y);
        x.lineTo(px, y - h * 0.24);
        x.lineTo(px + half, y);
        x.fill();
      }
    }
    function flame(x, px, gy, h, w, t, seed) {
      const q = 0.82 + 0.3 * Math.sin(t * 11 + seed * 40) + 0.12 * Math.sin(t * 23 + seed * 9);
      h *= q;
      for (const [s, c] of [
        [1, 'rgba(214,62,20,.86)'],
        [0.68, 'rgba(250,130,24,.92)'],
        [0.38, 'rgba(255,214,90,.95)'],
      ]) {
        x.fillStyle = c;
        x.beginPath();
        x.moveTo(px - w * s, gy);
        x.quadraticCurveTo(px - w * s * 0.6, gy - h * s * 0.5, px + Math.sin(t * 7 + seed * 20) * w * 0.4, gy - h * s);
        x.quadraticCurveTo(px + w * s * 0.7, gy - h * s * 0.45, px + w * s, gy);
        x.fill();
      }
    }
    function draw(x, W, Hh) {
      const f = fuel(),
        o = outcome(f, wind),
        t = lit == null ? -1 : calm() ? 99 : (performance.now() - lit) / 1000,
        front = t < 0 ? -1 : (t / DUR) * 1.16 - 0.08,
        passed = px => front > px,
        top = under(),
        gy = Hh - Math.max(26, Hh * 0.09),
        H0 = Math.max(60, gy - top - 6),
        night = dark();
      const sky = x.createLinearGradient(0, 0, 0, gy);
      sky.addColorStop(0, night ? '#13212b' : '#a9cbe0');
      sky.addColorStop(1, night ? '#3b4440' : '#e6ead9');
      x.fillStyle = sky;
      x.fillRect(0, 0, W, Hh);
      x.fillStyle = night ? '#1f2c2a' : '#b9c4ba';
      x.beginPath();
      x.moveTo(0, gy);
      for (let i = 0; i <= 12; i++) x.lineTo((W * i) / 12, gy - H0 * (0.18 + 0.13 * Math.sin(i * 2.1) ** 2));
      x.lineTo(W, gy);
      x.fill();
      x.fillStyle = '#8b6a44';
      x.fillRect(0, gy, W, Hh - gy);
      const litterH = 2 + 11 * f.litter;
      x.fillStyle = '#b48a4e';
      x.fillRect(0, gy - litterH, W, litterH);
      if (front > 0) {
        x.fillStyle = '#3a2a1f';
        x.fillRect(0, gy - Math.min(5, litterH), Math.min(W, front * W), Math.min(5, litterH) + (Hh - gy) * 0.25);
        x.fillStyle = night ? '#1f2c2a' : '#b9c4ba';
        x.fillRect(0, gy - litterH, Math.min(W, front * W), Math.max(0, litterH - 5));
      }
      const unit = Math.min(W / 30, H0 / 17);
      BIGS.forEach((b, i) => {
        const after = passed(b.x + 0.04);
        pine(x, b.x * W, gy, H0 * 0.97 * b.h, unit * 1.15, {
          dead: after && o.dead[i],
          scar: after,
          charred: after && o.dead[i],
          char: after && f.brush > 0.2,
        });
      });
      const nb = Math.round(46 * f.brush);
      BRUSH.slice(0, nb).forEach(b => {
        const px = b.x * W,
          r = unit * (0.45 + 0.75 * f.brush) * b.r,
          burnt = passed(b.x);
        x.fillStyle = burnt ? '#33261b' : b.s < 0.5 ? '#6f7f3a' : '#85783a';
        x.beginPath();
        x.ellipse(px, gy - r * (burnt ? 0.2 : 0.55), r, r * (burnt ? 0.3 : 0.7), 0, 0, 7);
        x.fill();
      });
      o.young.forEach((y, i) => fir(x, y.x * W, gy + 2, H0 * 0.97 * y.ht, passed(y.x) && o.youngDead[i]));
      if (t >= 0) {
        // flames on the ground, in the young trees and in the crowns
        for (let i = 0; i < 90; i++) {
          const px = (i / 89) * 1,
            age = (front - px) / 0.13;
          if (age < 0 || age > 1) continue;
          flame(x, px * W, gy, H0 * o.flame * (1 - age * 0.65), unit * 0.55, t, i / 89);
        }
        o.young.forEach((y, i) => {
          const age = (front - y.x) / 0.16;
          if (age > 0 && age < 1 && o.youngDead[i]) flame(x, y.x * W, gy - H0 * y.ht * 0.2, H0 * y.ht * 0.85, unit * 0.7, t, y.s);
        });
        BIGS.forEach((b, i) => {
          const age = (front - b.x - 0.02) / 0.22;
          if (!o.torch[i] || age < 0 || age > 1) return;
          const h = H0 * 0.97 * b.h;
          for (let j = 0; j < 6; j++)
            flame(x, b.x * W + Math.sin(j * 2.4) * unit * (2.2 - j * 0.3), gy - h * (0.46 + j * 0.085), h * 0.3 * (1 - age * 0.5), unit * 1.2, t, b.s + j);
        });
        // smoke and sparks
        const amount = Math.min(1, o.flame * 2.4 + o.torch.filter(Boolean).length * 0.16);
        const fx = Math.max(0, Math.min(1, front));
        for (let i = 0; i < 46; i++) {
          const k = (i * 0.618) % 1,
            life = (t * (0.28 + k * 0.2) + k) % 1,
            px = (fx - k * 0.55 + life * (0.04 + 0.1 * wind)) * W,
            py = gy - H0 * (0.12 + life * 0.95);
          if (front < 0 || front - k * 0.55 < 0 || t > DUR + 1.5) continue;
          x.fillStyle = `rgba(${night ? '150,150,150' : '105,105,110'},${0.3 * (1 - life) * amount})`;
          x.beginPath();
          x.arc(px, py, unit * (0.7 + life * 3.2) * (0.5 + amount), 0, 7);
          x.fill();
          if (i % 3 === 0 && amount > 0.55) {
            x.fillStyle = `rgba(255,190,70,${1 - life})`;
            x.fillRect(px + Math.sin(life * 9 + i) * 10, py + Math.cos(life * 7 + i) * 8, 2.4, 2.4);
          }
        }
      }
      x.fillStyle = night ? '#cfd8d3' : '#1f2d2a';
      x.font = "600 15px 'Source Sans 3',sans-serif";
      x.textAlign = 'right';
      x.fillText('A drawing to show the idea, not a model of a real fire', W - 10, Hh - 8);
      if (lit != null && t > DUR + 1.7) {
        g.stop();
        report(o);
      }
    }
    const report = o => {
      const alive = o.dead.filter(d => !d).length,
        small = o.youngDead.filter(d => !d).length;
      A.read(
        `After the fire: ${alive} of ${BIGS.length} big trees are alive`,
        `${small} of ${o.young.length} young trees are left. ` +
          (alive === BIGS.length
            ? 'A low-intensity surface fire. Old trees survive, and the forest floor clears.'
            : alive > BIGS.length / 2
              ? 'Young trees acted as ladder fuels, carrying flames into some crowns.'
              : 'A crown fire. Flames climbed ladder fuels and raced through the upper canopy.'),
      );
    };
    const before = () => {
      const f = fuel();
      lit = null;
      if (g) g.stop();
      A.read(
        `${f.y} years without fire`,
        f.y <= 10
          ? 'A thin layer of needles and a few young trees. Press Light it.'
          : 'Needles and brush pile up, and young trees grow toward the big crowns. Press Light it.',
      );
      if (g) g.redraw();
    };
    A.pane(h => {
      g = canvas(h, draw, { 'aria-label': 'Side view of a forest with mature pines, young trees, and brush before and after a fire.' });
    });
    A.slider({
      min: 0,
      max: GAP.length - 1,
      v: gi,
      label: 'Years without fire',
      f: i => GAP[i] + ' years',
      on: i => {
        gi = i;
        before();
      },
    });
    A.seg(
      [
        ['0', 'Calm'],
        ['1', 'Breeze'],
        ['2', 'Strong wind'],
      ],
      String(wind),
      v => {
        wind = +v;
        before();
      },
    );
    A.btn(
      'Light it',
      () => {
        lit = performance.now();
        A.read('The fire is running', 'Watch the ground, then the young trees, then the tops.');
        if (calm()) {
          g.redraw();
          report(outcome(fuel(), wind));
        } else g.run();
      },
      true,
    );
    A.btn('Start again', before);
    A.note('Wind, dry air, and slope matter as much as fuel. This illustration omits slope, though fire spreads faster uphill.');
  },

  fireagain() {
    let view = 'r',
      drop = 'all';
    const YRS = ['0 to 5 years ago', '6 to 10 years ago', '11 to 20 years ago', '21 to 40 years ago', 'More than 40 years ago', 'Not since 1930'];
    let extra;
    const show = () => {
      if (extra) extra.hidden = view !== 'r';
      A.tall(view === 'r' ? 540 : 500);
      A.legend(view === 'n' ? CLASSES.map(([l, c]) => ({ l, c })) : []);
      if (view === 'n') {
        const again = LZ('severity').again;
        A.chart(h => nextTime(h, again));
        A.read('What burned hard tends to burn hard again', 'How hard ground in the park burned in its next large fire, by how hard it burned in the one before.');
        A.note('Places where two large fires crossed, 1984 to 2023. This project’s calculation from federal severity maps, not published. A second severe fire can look milder from space, because fewer large trees are left to lose.');
      } else if (view === 'r') {
        const v = F2().haz[drop],
          max = Math.max(...F2().haz.all) * 1.15;
        A.chart(h => {
          bars(
            h,
            v.map((q, i) => [`Last burned|${YRS[i]}`, q, i < 2 ? '#2f8a5f' : i < 3 ? '#c2700f' : '#d65c20', [YRS[i], [q + '%', 'chance of burning in a year']], q.toFixed(1) + '%']),
            { max, l: Math.min(200, h.clientWidth * 0.46), r: 58, t: 14 },
          );
        });
        A.read('Recently burned ground seldom burns again', 'The chance that a spot in yellow pine or mixed forest burns in any one year, by how long it had been.');
        A.note('Lightning fires and wildfires from 1974 to 2026; our calculation from park fire maps, not published. Omitting 2013, the year of the Rim Fire, changes the middle bar most.');
      } else {
        const rows = [
          ['Had burned very hot before', 49],
          ['Never treated or burned', 38],
          ['Thinned, or surface fuel cleared', 30],
          ['Prescribed burn only', 12],
          ['Thinned, then burned', 1.5],
        ];
        A.chart(h => {
          bars(
            h,
            rows.map(([l, v]) => [l, v, v > 25 ? '#d65c20' : '#2f8a5f', [l, [v + '%', 'burned at high severity']], v + '%']),
            { max: 60, l: Math.min(210, h.clientWidth * 0.46), r: 58, t: 14 },
          );
        });
        A.read('Rim Fire, 2013: share burned at high severity', 'High severity means nearly all trees died. Prior fuel treatments made a major difference.');
        A.note('Lydersen and others 2017. The Rim Fire burned 33% of its whole area at high severity.');
      }
    };
    A.seg(
      [
        ['r', 'Chance of burning again'],
        ['n', 'How hard the next time'],
        ['s', 'The Rim Fire'],
      ],
      view,
      v => {
        view = v;
        show();
      },
    );
    extra = A.seg(
      [
        ['all', 'All years'],
        ['no2013', 'Without 2013'],
      ],
      drop,
      v => {
        drop = v;
        show();
      },
    );
    show();
  },

  firestarts() {
    let view = 'm';
    const S0 = F2().starts,
      CAUSE = [
        ['Lightning', '#e2a200'],
        ['People', '#c9427b'],
        ['Prescribed fire', '#2f9e77'],
      ];
    const n = [0, 1, 2].map(c => S0.filter(s => s[2] === c).length);
    const share = (c, key, edges) => {
      // a height of 0 and a road distance below 0 mean that the record has none
      const L = S0.filter(s => s[2] === c && (key === 5 ? s[key] > 0 : s[key] >= 0)),
        out = new Array(edges.length - 1).fill(0);
      L.forEach(s => {
        const i = edges.findIndex((e, k) => k && s[key] < e) - 1;
        if (i >= 0) out[i]++;
      });
      return out;
    };
    const legend = extraRows => A.legend([...CAUSE.map(([l, c], i) => ({ l: `${l}: ${fmt(n[i])}`, c })), ...(extraRows || [])]);
    const show = () => {
      A.tall({ m: 380, mo: 640, el: 580, rd: 660, sn: 520 }[view]);
      if (view === 'm') {
        A.map();
        env.TR.set({ view: 'park', relief: 0.9, labels: LB.park });
        env.TR.view('park');
        env.TR.draw(x => {
          [0, 2, 1].forEach(c => {
            x.fillStyle = CAUSE[c][1];
            x.strokeStyle = 'rgba(30,30,30,.55)';
            x.lineWidth = 1.2;
            S0.forEach(s => {
              if (s[2] !== c) return;
              x.beginPath();
              x.arc(s[0] / 4, s[1] / 4, 5.2, 0, 7);
              x.fill();
              x.stroke();
            });
          });
        });
        legend();
        A.read('Where fires start', 'Lightning starts fires all over the high forests. People’s fires cluster along roads and in the low country.');
      } else if (view === 'mo') {
        const series = CAUSE.map(([l, c], i) => ({ l, c, v: Array.from({ length: 12 }, (_, m) => S0.filter(s => s[2] === i && s[3] === m + 1).length) }));
        A.chart(h => grouped(h, { groups: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(m => (h.clientWidth < 520 ? m.slice(0, 3) : m)), series, max: Math.max(...series.flatMap(s => s.v)) * 1.08, l: 110 }));
        legend();
        A.read('July is the month of lightning', 'Summer dries the fuel and brings afternoon storms. People’s fires peak in August.');
      } else if (view === 'el') {
        const edges = [0, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 20000].map(f => f / 3.28084),
          series = CAUSE.map(([l, c], i) => ({ l, c, v: share(i, 5, edges) }));
        const names = ['under 3,000 ft', '3,000 to 4,000', '4,000 to 5,000', '5,000 to 6,000', '6,000 to 7,000', '7,000 to 8,000', '8,000 to 9,000', '9,000 to 10,000', 'over 10,000'];
        A.chart(h => grouped(h, { groups: names.slice().reverse(), series: series.map(s => ({ ...s, v: s.v.slice().reverse() })), max: Math.max(...series.flatMap(s => s.v)) * 1.08, l: 130 }));
        legend();
        A.read('Lightning starts them high, people start them low', 'Half of lightning fires began above about 7,200 feet, and half of people’s fires below about 5,400 feet.');
      } else if (view === 'sn') {
        const Y = F2().snow.filter(r => r[0] >= 1980).sort((a, b) => b[3] - a[3]);
        A.chart(h => {
          const narrow = h.clientWidth < 520,
            f = frame(h, { x: [0, 320], y: [0, 135], xt: narrow ? [0, 100, 200, 300] : [0, 50, 100, 150, 200, 250, 300], xf: v => v + '%', yt: [0, 25, 50, 75, 100, 125], yl: 'Lightning fires started', m: { l: 40, r: 14, t: 34, b: 46 } });
          S('line', { x1: f.X(100), x2: f.X(100), y1: f.m.t, y2: f.H - f.m.b, class: 'grid', 'stroke-dasharray': '4 4' }, f.g);
          S('text', { x: (f.m.l + f.W - f.m.r) / 2, y: f.H - 4, 'text-anchor': 'middle' }, f.g, 'Snow on April 1, compared with normal');
          Y.forEach(([y, swe, starts, ac]) => {
            const g = S('g', {}, f.g),
              r = Math.max(4, Math.min(24, Math.sqrt(ac) / 9));
            S('circle', { cx: f.X(swe), cy: f.Y(starts), r, fill: CAUSE[0][1], opacity: 0.55, stroke: css('--ink'), 'stroke-width': 0.7 }, g);
            if ([1983, 1987, 1996, 2017].includes(y)) S('text', { x: f.X(swe), y: f.Y(starts) - r - 4, 'text-anchor': 'middle', class: 'dl' }, g, y);
            mark(g, [String(y), [swe.toFixed(0) + '%', 'of normal snow'], [fmt(starts), 'lightning fires started'], [fmt(ac) + ' acres', 'burned by lightning fires']]);
          });
        });
        A.legend([{ c: CAUSE[0][1], l: 'A year. A bigger circle means more acres burned by lightning fires' }]);
        A.read('After little snow, more lightning fires', 'In low-snow years, lightning started about twice as many fires as after deep winters. This is a tendency, not a rule: some large burns followed heavy snowpacks, as in 1996 and 2017.');
        return A.note('1980 to 2019. Snowpack values reflect April 1 snow water equivalent across 18 automated sensors in and around the park. Our calculation, not published.');
      } else {
        const edges = [0, 100, 250, 500, 1000, 2000, 4000, 8000, 1e9],
          names = ['under 330 ft', '330 to 820 ft', '820 ft to 0.3 mi', '0.3 to 0.6 mi', '0.6 to 1.2 mi', '1.2 to 2.5 mi', '2.5 to 5 mi', 'over 5 mi'],
          series = CAUSE.map(([l, c], i) => ({ l, c, v: share(i, 6, edges).map(v => (100 * v) / n[i]) }));
        series.push({ l: 'Any spot that can burn', c: '#8a8f94', v: F2().randomRoad });
        A.chart(h => grouped(h, { groups: names, series, max: Math.max(...series.flatMap(s => s.v)) * 1.08, l: 128, xf: v => v + '%', vf: v => Math.round(v) + '%' }));
        legend([{ l: 'Any spot that can burn', c: '#8a8f94' }]);
        A.read('People start fires near roads', 'Half of the fires that people caused began within about 720 feet of a road. For lightning fires it was about 1.9 miles.');
      }
      A.note('Ignitions with a recorded cause in park fire records from 1980 to 2019; our count, not published. Causes were seldom recorded before 1980.');
    };
    A.seg(
      [
        ['m', 'Map'],
        ['mo', 'Month'],
        ['el', 'Height'],
        ['rd', 'Road distance'],
        ['sn', 'Snow'],
      ],
      view,
      v => {
        view = v;
        show();
      },
    );
    show();
  },

  firetime() {
    const E = [
      [1843, 'Over 4,000 years', 'Indigenous people use fire', 'For more than 4,000 years, Native American people burn here to tend plants for cordage, baskets, and food.'],
      [1849, '1700s and 1800s', 'Burning quickens', 'Tree-ring records show that fire frequency roughly doubled in the late 1700s and early 1800s.'],
      [1866, '1866', 'Fire becomes a crime', 'Yosemite Grant regulations make setting fires illegal.'],
      [1889, '1889', 'Fire in Mariposa Grove', 'Wildfire burns into the Mariposa Grove of giant sequoias.'],
      [1891, '1891', 'The US Army takes charge', 'US Army cavalry troops patrol the new national park and suppress its fires.'],
      [1898, '1898', 'An early warning', 'The acting superintendent warns that putting out every fire is a mistake.'],
      [1905, 'About 1905', 'Fire nearly stops', 'In studied mixed-conifer forests, fire scars almost disappear.'],
      [1935, '1935', 'Out by 10 am', 'The US Forest Service adopts a policy of suppressing every fire by 10 am the next morning.'],
      [1970, '1970', 'First prescribed burn', 'Yosemite ignites its first prescribed fire.'],
      [1972, '1972', 'Managed lightning fires', 'Park policy allows selected lightning fires to burn naturally above 8,000 feet.'],
      [1990, '1990', 'A-Rock and Steamboat', 'Lightning fires close Yosemite Valley and burn most of Foresta.'],
      [1996, '1996', 'Ackerson Fire', 'About 46,875 acres burn inside the park.'],
      [2009, '2009', 'Big Meadow Fire', 'A prescribed burn escapes containment and burns 7,425 acres.'],
      [2013, '2013', 'Rim Fire', 'The largest fire on record here burns more than 255,000 acres in total.'],
      [2018, '2018', 'Ferguson Fire', 'Smoke and wildfire close Yosemite Valley for about three weeks.'],
      [2022, '2022', 'Washburn Fire', 'Mariposa Grove comes through with every mature giant sequoia alive.'],
      [2025, '2025', 'Cultural burning', 'Tribal crews return cultural burning to Yosemite Valley in December.'],
      [2026, '2026', 'Dome Fire', 'An unattended campfire sparks a wildfire that burns 6,788 acres.'],
    ];
    let at = E.length - 1;
    A.tall(480);
    const Y0 = 1840,
      an = env.D.fire.an.filter(a => a.y >= FIRST && a.y <= NOW);
    const chart = h => {
      const narrow = h.clientWidth < 560,
        max = Math.max(...an.map(a => (a.ha_WF + a.ha_ML + a.ha_RX) * AC)),
        f = frame(h, { x: [Y0, NOW + 3], y: [0, max * 1.02], xt: narrow ? [1850, 1900, 1950, 2000] : [1850, 1875, 1900, 1925, 1950, 1975, 2000, 2025], m: { l: 56, r: 12, t: narrow ? 92 : 108, b: 30 } });
      S('rect', { x: f.X(Y0), y: f.m.t, width: f.X(FIRST) - f.X(Y0), height: f.H - f.m.t - f.m.b, fill: css('--line'), opacity: 0.35 }, f.g);
      const w = Math.max(1.5, (f.X(FIRST + 1) - f.X(FIRST)) * 0.86);
      an.forEach(a => {
        let base = 0;
        [
          ['WF', a.ha_WF],
          ['ML', a.ha_ML],
          ['RX', a.ha_RX],
        ].forEach(([k, v]) => {
          if (!v) return;
          const y1 = f.Y(base * AC),
            y2 = f.Y((base + v) * AC);
          S('rect', { x: f.X(a.y) - w / 2, y: y2, width: w, height: Math.max(0.5, y1 - y2), fill: KIND[k][1] }, f.g);
          base += v;
        });
      });
      // the marks, set in rows so that neighbours do not sit on each other
      const rows = [-99, -99, -99, -99],
        r = narrow ? 8 : 12;
      const spots = E.map(e => {
        const x = f.X(e[0]);
        let row = rows.findIndex(v => x - v > 2 * r + 2);
        if (row < 0) row = rows.indexOf(Math.min(...rows));
        rows[row] = x;
        return [x, f.m.t - 14 - row * (2 * r + 1)];
      });
      S('line', { x1: spots[at][0], x2: spots[at][0], y1: spots[at][1], y2: f.H - f.m.b, stroke: css('--ink'), 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }, f.g);
      // after the line, with an edge in the background color, so that the line never runs through the words
      S('text', { x: (f.X(Y0) + f.X(FIRST)) / 2, y: f.H - f.m.b - 10, 'text-anchor': 'middle', style: 'paint-order:stroke;stroke:var(--panel);stroke-width:5px' }, f.g, narrow ? 'No maps yet' : 'No fire maps before 1930');
      E.forEach((e, i) => {
        const [x, y] = spots[i],
          g = S('g', { tabindex: 0, role: 'button', 'aria-label': `${e[1]}: ${e[2]}` }, f.g);
        S('circle', { cx: x, cy: y, r, fill: i === at ? css('--c2') : css('--panel'), stroke: css('--c2'), 'stroke-width': 2 }, g);
        if (!narrow) S('text', { x, y: y + 5, 'text-anchor': 'middle', style: `font-size:15px;fill:${i === at ? '#fff' : 'var(--ink)'};font-weight:700` }, g, i + 1);
        mark(g, [`${e[1]}: ${e[2]}`], () => go(i));
        g.addEventListener('keydown', ev => (ev.key === 'Enter' || ev.key === ' ') && (ev.preventDefault(), go(i)));
      });
    };
    let set;
    const go = i => set(i);
    set = A.slider({
      min: 0,
      max: E.length - 1,
      v: at,
      label: 'Event',
      play: 2600,
      f: i => E[i][1],
      on: i => {
        at = i;
        A.read(`${E[i][1]}: ${E[i][2]}`, E[i][3]);
        A.redraw();
      },
    });
    A.chart(chart);
    A.legend(Object.values(KIND).map(([l, c]) => ({ l, c })));
    A.note('Tap a marker or press Play. Bars show acres burned inside the park each year, from park fire records.');
  },
};
