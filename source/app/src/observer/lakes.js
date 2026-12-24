// Every lake, pond and reservoir of the park at one scale: on the map, by size, or at its height above the sea.
import { tip, fmt } from '../chart.js';
import { LZ } from '../data.js';
import { alive, canvas, words, calm, clamp, headRoom } from '../kit.js';
import { A } from '../tool.js';

const LOW = 3500,
  HIGH = 12000,
  HALO = 'rgba(6,13,16,.85)';
// from the warm water of the foothills to the ice of the crest
const RAMP = [
  [3700, [38, 118, 128]],
  [6500, [44, 148, 170]],
  [8500, [70, 178, 214]],
  [10000, [136, 211, 240]],
  [11900, [232, 248, 255]],
];
const color = h => {
  let i = 0;
  while (i < RAMP.length - 2 && h > RAMP[i + 1][0]) i++;
  const [a, p] = RAMP[i],
    [b, q] = RAMP[i + 1],
    k = clamp((h - a) / (b - a), 0, 1);
  return `rgb(${p.map((v, j) => Math.round(v + (q[j] - v) * k))})`;
};

export function lakeall() {
  const open = alive(),
    S = LZ('lakeall'),
    lakes = S.lakes.map(([name, acres, high, x, y, flat]) => {
      const v = flat.split(' ').map(Number),
        path = new Path2D();
      let [l, r, t, b] = [0, 0, 0, 0];
      for (let i = 0; i < v.length; i += 2) {
        i ? path.lineTo(v[i] * 4, -v[i + 1] * 4) : path.moveTo(v[0] * 4, -v[1] * 4);
        l = Math.min(l, v[i] * 4);
        r = Math.max(r, v[i] * 4);
        t = Math.min(t, -v[i + 1] * 4);
        b = Math.max(b, -v[i + 1] * 4);
      }
      path.closePath();
      return { name, acres, high, x: x * 10, y: y * 10, path, l, r, t, b, c: color(high), w: r - l, h: b - t };
    }),
    border = new Path2D();
  S.border.forEach(([x, y], i) => (i ? border.lineTo(x * 10, y * 10) : border.moveTo(x * 10, y * 10)));
  let mode = 'size',
    g = null,
    from = null,
    to = null,
    k = 1,
    over = null;

  // ---------- three ways to lay them out. Each gives a place for every lake and the size of a meter
  const map = (W, H, below) => {
    // in a wide picture the park stands beside the headline and takes the whole height
    const read = document.getElementById('read'),
      wide = W > 900,
      top = wide ? 10 : below,
      s = Math.min((H - top - 14) / S.tall, (W - 40) / S.wide),
      x0 = Math.max((W - S.wide * s) / 2, wide ? read.offsetLeft + read.offsetWidth + 24 : 0),
      y0 = top + 4;
    return { s: s * 3, base: s, x0, y0, at: lakes.map(q => [x0 + q.x * s, y0 + q.y * s]) };
  };
  const short = q => q.name.replace(/^Lake | Lakes?$/g, ''),
    // does the name have room below a lake that is w pixels wide?
    named = (q, w) => q.name && w > Math.max(44, short(q).length * 6.4);
  // rows from the largest to the smallest; the largest scale that still fits
  const rows = (W, H, top) => {
    const gap = W < 700 ? 5 : 9,
      side = W < 700 ? 10 : 26,
      name = 20;
    const lay = s => {
      const at = [];
      let x = side,
        y = top,
        high = 0;
      // a shelf keeps filling the free space below its smaller lakes
      let stack = null;
      for (const q of lakes) {
        const w = Math.max(q.w * s, 3),
          h = Math.max(q.h * s, 3) + (named(q, w) ? name : 0);
        if (stack && w <= stack.w && stack.y + h <= y + high) {
          at.push([stack.x + (stack.w - w) / 2 - q.l * s, stack.y - q.t * s]);
          stack.y += h + gap;
          continue;
        }
        if (x + w > W - side) {
          x = side;
          y += high + gap;
          high = 0;
        }
        if (!high) high = h;
        at.push([x - q.l * s, y - q.t * s]);
        stack = { x, w, y: y + h + gap };
        x += w + gap;
      }
      return { s, at, foot: y + high };
    };
    let a = 0.002,
      b = 0.3;
    for (let i = 0; i < 22; i++) {
      const m = (a + b) / 2;
      lay(m).foot < H - 12 && Math.max(...lakes.map(q => q.w)) * m < W - side * 2 ? (a = m) : (b = m);
    }
    return lay(a);
  };
  const feet = (h, H, top) => H - 24 - ((h - LOW) / (HIGH - LOW)) * (H - top - 44);
  // each lake at its height, as near to the middle as its neighbors let it
  const heights = (W, H, top) => {
    const side = W < 700 ? 66 : 92;
    const lay = (s, gap = 1.5) => {
      const put = [],
        at = [];
      let far = 0;
      for (const q of lakes) {
        const w = Math.max(q.w * s, 3) / 2 + gap,
          h = Math.max(q.h * s, 3) / 2 + 1,
          y = Math.min(feet(q.high, H, top), H - 5 - h),
          mid = (W + side) / 2,
          near = put.filter(p => Math.abs(p.y - y) < p.h + h).map(p => [p.x - p.w - w, p.x + p.w + w]);
        const spots = [mid, ...near.flat()].sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid)),
          x = spots.find(v => near.every(([a, b]) => v <= a + 0.01 || v >= b - 0.01));
        put.push({ x, y, w, h });
        far = Math.max(far, Math.abs(x - mid) + w);
        at.push([x - ((q.l + q.r) / 2) * s, y - ((q.t + q.b) / 2) * s]);
      }
      return { s, at, far };
    };
    // the largest value for which everything stays inside the picture
    const largest = (a, b, far) => {
      for (let i = 0; i < 9; i++) {
        const m = (a + b) / 2;
        far(m) < (W - side) / 2 - 12 ? (a = m) : (b = m);
      }
      return a;
    };
    // the largest lake, Hetch Hetchy, has to stay below 6,500 feet, where few others are in its way
    const s = largest(0.002, Math.min(0.12, (H - feet(6500, H, top)) / lakes[0].h), m => lay(m).far);
    return lay(
      s,
      largest(1.5, 5, gap => lay(s, gap).far),
    );
  };
  const LAY = { map, size: rows, height: heights };

  const now = () => {
    if (!from || k >= 1) return to;
    const e = k * k * (3 - 2 * k);
    return {
      s: from.s + (to.s - from.s) * e,
      at: to.at.map((p, i) => [from.at[i][0] + (p[0] - from.at[i][0]) * e, from.at[i][1] + (p[1] - from.at[i][1]) * e]),
    };
  };
  let was = '';
  const draw = (x, W, H) => {
    const top = headRoom() + 6,
      size = [W, H, top, mode].join();
    if (size !== was) {
      was = size;
      to = LAY[mode](W, H, top);
    }
    x.clearRect(0, 0, W, H);
    const p = now(),
      d = x.getTransform(),
      plain = (mode === 'map' ? k : from && from.base ? 1 - k : 0) || 0;
    if (plain > 0.01) {
      const m = mode === 'map' ? to : from;
      x.save();
      x.translate(m.x0, m.y0);
      x.scale(m.base, m.base);
      x.globalAlpha = plain;
      x.fillStyle = 'rgba(150,176,170,.13)';
      x.strokeStyle = 'rgba(214,226,218,.55)';
      x.lineWidth = 1.4 / m.base;
      x.fill(border);
      x.stroke(border);
      x.restore();
    }
    if (mode === 'height') {
      x.globalAlpha = k;
      for (let h = 4000; h <= 12000; h += W < 700 || H < 420 ? 2000 : 1000) {
        const y = feet(h, H, top);
        x.fillStyle = 'rgba(190,210,212,.16)';
        x.fillRect(W < 700 ? 62 : 86, y - 0.5, W, 1);
        words(x, fmt(h) + ' ft', W < 700 ? 6 : 16, y + 5, { s: 15, w: 500, c: '#a3b5b2' });
      }
      x.globalAlpha = 1;
    }
    lakes.forEach((q, i) => {
      const [a, b] = p.at[i];
      x.setTransform(d.a * p.s, 0, 0, d.d * p.s, a * d.a, b * d.d);
      x.fillStyle = q === over ? '#ffd56b' : q.c;
      x.fill(q.path);
      // a pond never gets smaller than a dot
      if (q.w * p.s < 3) x.fillRect(-1.5 / p.s, -1.5 / p.s, 3 / p.s, 3 / p.s);
    });
    x.setTransform(d);
    // names under the large ones
    if (k > 0.9) {
      const taken = [];
      lakes.forEach((q, i) => {
        if (!q.name || (mode === 'size' ? !named(q, q.w * p.s) : i > (W < 700 ? 3 : 11))) return;
        const n = mode !== 'size' || q.w * p.s > 130 ? q.name : short(q),
          a = p.at[i][0] + ((q.l + q.r) / 2) * p.s,
          low = p.at[i][1] + q.b * p.s + 16,
          b = low > H - 4 ? p.at[i][1] + q.t * p.s - 7 : low; // below the lake, or above it at the lower edge
        x.font = "600 15px 'Source Sans 3',sans-serif";
        const w = x.measureText(n).width / 2 + 4,
          mid = clamp(a, w + 4, W - w - 4);
        if (taken.some(t => Math.abs(t[0] - mid) < t[2] + w && Math.abs(t[1] - b) < 17)) return;
        taken.push([mid, b, w]);
        words(x, n, mid, b, { s: 15, a: 'center', c: '#e6f1f0', halo: HALO });
      });
    }
  };
  A.room(430);
  A.tall(560);
  A.pane(h => {
    g = canvas(h, draw, {
      'aria-label': 'Outlines of all 383 lakes, ponds, and reservoirs in Yosemite National Park at the same scale',
    });
  }, 'opener');
  const say = {
    size: () =>
      A.read(
        'Two reservoirs and 381 lakes and ponds',
        'Hetch Hetchy Reservoir and Lake Eleanor hold more than a third of this surface area behind dams. You could walk around half of the remaining lakes and ponds in about ten minutes.',
      ),
    height: () =>
      A.read(
        'Half of the lakes lie between 9,000 and 11,000 feet',
        'Glaciers carved most of these basins from the rock. Only ' +
          lakes.filter(q => q.high < 7000).length +
          ' lie below 7,000 feet.',
      ),
    map: () => A.read('Where they lie', 'Each lake is drawn three times larger than true scale so it remains visible.'),
  };
  const go = m => {
    if (m === mode) return;
    // nothing to move from when the first picture is not drawn yet
    from = to && { ...now(), base: mode === 'map' ? to.base : 0, x0: to.x0, y0: to.y0 };
    mode = m;
    say[m]();
    was = '';
    k = calm() ? 1 : 0;
    over = null;
    tip(null);
    if (k) return g.redraw();
    const t0 = performance.now(),
      step = t => {
        if (!open() || mode !== m) return;
        k = clamp((t - t0) / 1300, 0, 1);
        g.redraw();
        if (k < 1) requestAnimationFrame(step);
      };
    requestAnimationFrame(step);
  };
  A.seg(
    [
      ['size', 'By size'],
      ['height', 'By elevation'],
      ['map', 'On the map'],
    ],
    mode,
    go,
  );
  say[mode]();
  A.legend([
    { c: color(4000), l: 'Low' },
    { c: color(8500), l: '8,500 ft' },
    { c: color(11800), l: 'High' },
  ]);
  A.note(
    'Outlines from the park’s 2019 airborne laser scan, which captures lakes and ponds of about two acres or larger as they stood that autumn. Names come from the national geographic database; most smaller ponds are unnamed there.',
  );
  A.table(
    ['Name', 'Acres', 'Elevation (feet)'],
    lakes.map(q => [q.name || 'Unnamed on map', q.acres, q.high]),
    'all 383 lakes',
  );
  const under = e => {
    const [px, py] = g.pos(e),
      p = now();
    let best = null,
      near = 9;
    if (!p) return best; // nothing is drawn yet
    lakes.forEach((q, i) => {
      const [a, b] = p.at[i],
        dx = Math.max(a + q.l * p.s - px, 0, px - a - q.r * p.s),
        dy = Math.max(b + q.t * p.s - py, 0, py - b - q.b * p.s),
        d = Math.hypot(dx, dy);
      if (d < near) {
        near = d;
        best = q;
      }
    });
    return best;
  };
  const point = e => {
    const q = under(e);
    if (q !== over) {
      over = q;
      g.redraw();
    }
    tip(
      e,
      q && [q.name || 'Unnamed lake', `${fmt(q.acres)} acres, ${fmt(q.high)} feet above sea level`],
    );
  };
  g.cv.addEventListener('pointermove', point);
  g.cv.addEventListener('pointerdown', point);
  g.cv.addEventListener('pointerleave', () => {
    over = null;
    tip(null);
    g.redraw();
  });
}
