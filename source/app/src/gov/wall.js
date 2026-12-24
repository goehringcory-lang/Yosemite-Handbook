// El Capitan, as a laser on the Valley floor saw it: a million points, each with its own distance and color. Two taps measure
// between them.
import { fmt } from '../chart.js';
import { LZ, img, un, unfile } from '../data.js';
import { alive, canvas, words, calm, clamp } from '../kit.js';
import { A } from '../tool.js';
import { camera, cloud, still } from './points.js';

const HALO = 'rgba(5,10,14,.9)',
  FT = 3.28084,
  HIGH = [0.022, 0.043, 0.075],
  LOW = [0.066, 0.105, 0.135],
  CLOSE = 90, // meters from the wall
  SUN = [0.62, -0.45, 0.64],
  // things of a known height, in feet, for the comparison
  THINGS = [
    [209, 'the Grizzly Giant'],
    [317, 'Vernal Fall'],
    [620, 'Bridalveil Fall'],
    [2425, 'Yosemite Falls'],
  ];

const compare = ft => {
  if (ft < 60) return `About ${Math.max(1, Math.round(ft / 6))} climber${ft < 9 ? '' : 's'}, head to toe.`;
  if (ft < 180) return `A building of ${Math.round(ft / 11)} stories stands about as tall.`;
  const [h, name] = THINGS.reduce((a, b) => (Math.abs(Math.log(ft / b[0])) < Math.abs(Math.log(ft / a[0])) ? b : a)),
    r = ft / h;
  if (r > 0.93 && r < 1.07) return `About the height of ${name}.`;
  return r < 1
    ? `About ${Math.round(r * 100)}% of the height of ${name}.`
    : `About ${r.toFixed(1)} times the height of ${name}.`;
};

export async function wall() {
  const open = alive(),
    S = LZ('wall'),
    { w, h } = S;
  let g = null,
    view = null,
    W = 0,
    Hh = 0,
    part = null,
    now = null, // { a, e, far }: the direction from the scanner to the place that we look at, and how far away we are
    from = null,
    goal = null,
    k = 1,
    t0 = 0,
    cam = null,
    tone = 0,
    sweep = calm() ? 9 : -9,
    pins = [];

  A.tall(450);
  A.room(440);
  A.pane(host => {
    view = cloud(host);
    g = canvas(host, (x, a, b) => marks(x, a, b), {
      'aria-label': 'The southeast face of El Capitan, built from laser points',
    });
    g.cv.style.position = 'relative';
    g.cv.style.touchAction = 'pan-y';
    g.cv.style.cursor = 'crosshair';
  }, 'opener');

  const [bits, raw, photo] = await Promise.all([un(S.on), unfile(S.d), img(S.img)]);
  if (!open()) return;
  // ---------- the points: a distance and a color for every direction
  const n = S.n,
    far = new Uint16Array(w * h), // 0: nothing there
    P = new Float32Array(n * 3),
    cell = new Uint32Array(n);
  let q = 0;
  for (let j = 0, start = 0; j < h; j++) {
    let v = start,
      first = true;
    for (let i = 0; i < w; i++) {
      const o = j * w + i;
      if (!(bits[o >> 3] & (128 >> (o & 7)))) continue;
      const z = raw[q] | (raw[n + q] << 8);
      v = (v + (z & 1 ? -(z + 1) / 2 : z / 2)) & 65535;
      if (first) start = v;
      first = false;
      far[o] = v;
      const r = v * S.step,
        a = S.a + (i + 0.5) * S.da,
        e = S.top - (j + 0.5) * S.da;
      P.set([r * Math.cos(e) * Math.sin(a), r * Math.cos(e) * Math.cos(a), r * Math.sin(e)], q * 3);
      cell[q++] = o;
    }
  }
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const px = c.getContext('2d', { willReadFrequently: true });
  px.drawImage(photo, 0, 0, w, h);
  const rgb = px.getImageData(0, 0, w, h).data;

  // a smooth copy of the wall in large squares: where to fly, and what stands out from it
  const B = 24,
    bw = Math.ceil(w / B),
    bh = Math.ceil(h / B),
    mean = new Float32Array(bw * bh);
  {
    const sum = new Float64Array(bw * bh),
      cnt = new Float64Array(bw * bh);
    for (let o = 0; o < far.length; o++)
      if (far[o]) {
        const b = Math.floor(Math.floor(o / w) / B) * bw + Math.floor((o % w) / B);
        sum[b] += far[o] * S.step;
        cnt[b]++;
      }
    let all = 0,
      m = 0;
    for (let b = 0; b < sum.length; b++) {
      all += sum[b];
      m += cnt[b];
    }
    // empty squares take the value of their neighbors
    for (let b = 0; b < sum.length; b++) mean[b] = cnt[b] > B ? sum[b] / cnt[b] : all / m;
    for (let turn = 0; turn < 60; turn++) {
      const old = Float32Array.from(mean);
      for (let j = 0; j < bh; j++)
        for (let i = 0; i < bw; i++) {
          const b = j * bw + i,
            real = cnt[b] > B;
          if (real && turn > 2) continue;
          let s = 0;
          for (const [a, d] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ])
            s += old[clamp(j + d, 0, bh - 1) * bw + clamp(i + a, 0, bw - 1)];
          mean[b] = real ? old[b] * 0.4 + s * 0.15 : s / 4;
        }
    }
  }
  const smooth = (i, j) => {
    const x = clamp(i / B - 0.5, 0, bw - 1.001),
      y = clamp(j / B - 0.5, 0, bh - 1.001),
      a = x | 0,
      b = y | 0,
      m = mean;
    return (
      (m[b * bw + a] * (1 - x + a) + m[b * bw + a + 1] * (x - a)) * (1 - y + b) +
      (m[(b + 1) * bw + a] * (1 - x + a) + m[(b + 1) * bw + a + 1] * (x - a)) * (y - b)
    );
  };
  const place = (a, e, r = smooth((a - S.a) / S.da, (S.top - e) / S.da)) => [
    r * Math.cos(e) * Math.sin(a),
    r * Math.cos(e) * Math.cos(a),
    r * Math.sin(e),
  ];

  // ---------- the surface: a corner for every second direction, the colors and the fine shape as pictures
  const low = [1e9, 1e9, 1e9],
    top = [-1e9, -1e9, -1e9];
  for (let o = 0; o < n * 3; o++) {
    low[o % 3] = Math.min(low[o % 3], P[o]);
    top[o % 3] = Math.max(top[o % 3], P[o]);
  }
  const CELL = Math.max(...top.map((v, i) => v - low[i])) / 65000,
    index = new Int32Array(w * h).fill(-1);
  for (let i = 0; i < n; i++) index[cell[i]] = i;
  // the mean distance around every direction, in a square with sides of 2 r + 1
  const around = r => {
    const s = new Float64Array((w + 1) * (h + 1)),
      m = new Uint32Array((w + 1) * (h + 1)),
      out = new Float32Array(w * h);
    for (let j = 0; j < h; j++)
      for (let i = 0, a = 0, b = 0; i < w; i++) {
        const v = far[j * w + i];
        a += v;
        b += v ? 1 : 0;
        s[(j + 1) * (w + 1) + i + 1] = s[j * (w + 1) + i + 1] + a;
        m[(j + 1) * (w + 1) + i + 1] = m[j * (w + 1) + i + 1] + b;
      }
    for (let j = 0; j < h; j++) {
      const y0 = Math.max(0, j - r) * (w + 1),
        y1 = Math.min(h, j + r + 1) * (w + 1);
      for (let i = 0; i < w; i++) {
        const x0 = Math.max(0, i - r),
          x1 = Math.min(w, i + r + 1);
        out[j * w + i] =
          ((s[y1 + x1] - s[y0 + x1] - s[y1 + x0] + s[y0 + x0]) /
            (m[y1 + x1] - m[y0 + x1] - m[y1 + x0] + m[y0 + x0] || 1)) *
          S.step;
      }
    }
    return out;
  };
  const skin = new Uint8Array(w * h * 4),
    form = new Uint8Array(w * h * 4),
    fine = around(3),
    wide = around(14),
    some = [];
  for (let o = 0; o < far.length; o += 37) if (far[o]) some.push(smooth(o % w, Math.floor(o / w)) - far[o] * S.step);
  const usual = some.sort((a, b) => a - b)[some.length >> 1];
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const o = j * w + i,
        here = index[o];
      skin.set([rgb[o * 4], rgb[o * 4 + 1], rgb[o * 4 + 2], 128], o * 4);
      if (here < 0) {
        form.set([128, 0, 128, 160], o * 4);
        continue;
      }
      const r = far[o] * S.step,
        out = smooth(i, j) - r - usual; // meters in front of the smooth wall
      skin[o * 4 + 3] = clamp(128 + Math.sign(out) * 127 * Math.sqrt(Math.abs(out) / 22), 0, 255);
      // the way the rock faces
      const near = (x, y) => {
          const q = i + x >= 0 && i + x < w && j + y >= 0 && j + y < h ? index[o + y * w + x] : -1;
          return q < 0 || Math.abs(far[o + y * w + x] - far[o]) * S.step > 9 ? here : q;
        },
        [l, t, u, d] = [near(-1, 0), near(1, 0), near(0, -1), near(0, 1)].map(v => v * 3),
        a = [P[t] - P[l], P[t + 1] - P[l + 1], P[t + 2] - P[l + 2]],
        b = [P[u] - P[d], P[u + 1] - P[d + 1], P[u + 2] - P[d + 2]];
      let N = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const m = Math.hypot(...N) || 1,
        side = N[0] * P[here * 3] + N[1] * P[here * 3 + 1] + N[2] * P[here * 3 + 2] > 0 ? -1 : 1;
      N = m > 1e-6 ? N.map(v => (v / m) * side) : [0, -1, 0];
      // cracks and corners lie deeper than what is around them
      const deep = 1 + clamp((fine[o] - r) * 0.55, -0.55, 0.3) + clamp((wide[o] - r) * 0.13, -0.45, 0.3);
      form.set([128 + N[0] * 127, 128 + N[1] * 127, 128 + N[2] * 127, clamp((deep / 1.6) * 255, 0, 255)], o * 4);
    }
  {
    const G = Math.max(w, h) > 1200 ? 2 : 1,
      gw = Math.floor((w - 1) / G) + 1,
      gh = Math.floor((h - 1) / G) + 1,
      number = new Int32Array(gw * gh).fill(-1),
      list = [];
    for (let j = 0; j < gh; j++)
      for (let i = 0; i < gw; i++) {
        // the point itself or, where it is missing, one beside it
        const o = j * G * w + i * G;
        const f = [o, o + 1, o + w, o + w + 1].find(
          q => q < index.length && index[q] >= 0 && Math.floor(q / w) - j * G < 2,
        );
        if (f == null) continue;
        number[j * gw + i] = list.length;
        list.push(f);
      }
    const corners = new Uint16Array(list.length * 6),
      tri = [];
    list.forEach((o, i) => {
      for (let d = 0; d < 3; d++) corners[i * 6 + d] = (P[index[o] * 3 + d] - low[d]) / CELL;
      corners[i * 6 + 4] = (((o % w) + 0.5) / w) * 65535;
      corners[i * 6 + 5] = ((Math.floor(o / w) + 0.5) / h) * 65535;
    });
    const whole = (a, b, c) => {
      if (a < 0 || b < 0 || c < 0) return;
      const v = [a, b, c].map(i => far[list[i]] * S.step);
      if (Math.max(...v) - Math.min(...v) < 4 + 0.006 * v[0]) tri.push(a, b, c);
    };
    for (let j = 0; j < gh - 1; j++)
      for (let i = 0; i < gw - 1; i++) {
        const o = j * gw + i,
          [a, b, c, d] = [number[o], number[o + 1], number[o + gw], number[o + gw + 1]];
        whole(a, c, b);
        whole(b, c, d);
      }
    if (view)
      part = {
        at: low,
        skin: view.skin(corners, Uint32Array.from(tri), [
          [w, h, skin],
          [w, h, form],
        ]),
      };
    else {
      const two = new Uint16Array(n * 6),
        one = new Uint8Array(n * 12);
      for (let i = 0; i < n; i++) {
        for (let d = 0; d < 3; d++) {
          two[i * 6 + d] = (P[i * 3 + d] - low[d]) / CELL;
          one[i * 12 + 8 + d] = skin[cell[i] * 4 + d] * (form[cell[i] * 4 + 3] / 175);
        }
        two[i * 6 + 3] = (r => Math.min(65535, (r * 1.6) / CELL))(far[cell[i]] * S.step * S.da);
      }
      part = { at: low, points: { n, two, one } };
    }
  }

  // ---------- the eye flies along the wall and always faces it
  const A0 = S.a,
    A1 = S.a + w * S.da,
    E0 = S.top - h * S.da,
    E1 = S.top,
    mid = place((A0 + A1) / 2, (E0 + E1) / 2),
    foot = low[2],
    peak = top[2];
  const whole = () => {
    const slim = W < 700;
    return {
      a: (A0 + A1) / 2,
      e: Math.atan2((foot + peak) / 2, Math.hypot(mid[0], mid[1])),
      far: Math.max((peak - foot) * (slim ? 2.0 : 2.05), ((top[0] - low[0]) * (slim ? 1.88 : 1.75) * Hh) / W),
    };
  };
  const pose = v => {
    const at = place(v.a, v.e),
      d = 0.09,
      l = place(v.a - d, v.e),
      r = place(v.a + d, v.e),
      face = (Math.atan2(r[1] - l[1], r[0] - l[0]) * -180) / Math.PI,
      close = clamp((1200 - v.far) / 900, 0, 1);
    return {
      at,
      far: v.far,
      az: face * close + ((v.a * 180) / Math.PI) * 0.35 * (1 - close),
      el: -11 * (1 - close) - 3,
      fov: 30,
      near: Math.max(2, v.far * 0.25),
      end: v.far + 1800,
    };
  };
  const paint = t => {
    if (!W || !now || !part) return;
    const p = pose(now),
      sway = calm() ? 0 : Math.sin(t / 5600) * clamp(now.far / 160, 1.2, 5);
    cam = camera({ ...p, az: p.az + sway }, W, Hh, [W > 900 ? 0.1 : 0, W < 700 ? 0.05 : 0.02]);
    view?.draw(W, Hh, cam, [{ ...part, u: { uCell: CELL, uMode: tone, uSweep: sweep, uSun: SUN } }], {
      high: HIGH,
      low: LOW,
      calm: 0.72,
      edge: 5,
      haze: now.far + 500,
    });
  };
  let flat = null; // the picture for a browser without WebGL 2
  function marks(x, a, b) {
    const moved = a !== W || b !== Hh;
    W = a;
    Hh = b;
    if (moved && W && part) {
      // a reader who has come closer stays there, for example when the picture fills the window
      now = goal = goal && (pins.length || goal.far < whole().far * 0.7) ? goal : whole();
      paint(performance.now());
    }
    x.clearRect(0, 0, W, Hh);
    if (!cam) return;
    if (!view) {
      const m = cam.m.join() + tone;
      if (flat?.m !== m) {
        const s = document.createElement('canvas');
        [s.width, s.height] = [Math.round(W), Math.round(Hh)];
        s.getContext('2d').putImageData(
          still(x, W, Hh, cam, [part], { cell: CELL, high: HIGH, low: LOW, edge: 9, photo: true }),
          0,
          0,
        );
        flat = { m, c: s };
      }
      x.drawImage(flat.c, 0, 0, W, Hh);
    }
    const at = pins.map(p => cam.spot(...p));
    if (at.length > 1) {
      x.lineCap = 'round';
      for (const [c1, l] of [
        [HALO, 7],
        ['#ffe9b8', 3],
      ]) {
        x.strokeStyle = c1;
        x.lineWidth = l;
        x.beginPath();
        x.moveTo(at[0][0], at[0][1]);
        x.lineTo(at[1][0], at[1][1]);
        x.stroke();
      }
    }
    at.forEach(([u, v]) => {
      x.beginPath();
      x.arc(u, v, 6, 0, 7);
      x.fillStyle = '#ffe9b8';
      x.fill();
      x.strokeStyle = 'rgba(5,10,14,.9)';
      x.lineWidth = 2;
      x.stroke();
    });
    if (at.length > 1) {
      const u = (at[0][0] + at[1][0]) / 2,
        v = (at[0][1] + at[1][1]) / 2;
      words(x, `${fmt(Math.round(length() * FT))} ft`, clamp(u + 14, 10, W - 90), clamp(v + 6, 24, Hh - 10), {
        s: 20,
        w: 750,
        c: '#fff',
        halo: HALO,
      });
    }
    climber(x);
    if (tone) scale(x);
    if (sweep > 2 && !tone && !pins.length && now.far > whole().far * 0.75 && W > 900) {
      const [u, v] = cam.spot(...dark),
        [a, b] = [u + 176, v - 118];
      x.strokeStyle = 'rgba(255,255,255,.7)';
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(u, v);
      x.lineTo(a - 6, b + 4);
      x.stroke();
      words(x, 'the “map of North America”:', a, b, { s: 15, w: 600, c: '#fff', halo: HALO });
      words(x, 'dark rock, younger than the wall', a, b + 19, { s: 15, w: 600, c: '#fff', halo: HALO });
    }
  }
  // what the colors mean, when they show how far the rock stands out
  const scale = x => {
    const wide = W < 700 ? W - 32 : 240,
      l = W < 700 ? 16 : 32,
      t = Hh - 26,
      f = x.createLinearGradient(l, 0, l + wide, 0);
    ['#1c3c70', '#2a68b0', '#8a8d92', '#e8923a', '#ffe6a8'].forEach((c, i) => f.addColorStop(i / 4, c));
    x.fillStyle = f;
    x.beginPath();
    x.roundRect(l, t, wide, 10, 5);
    x.fill();
    words(x, 'set back', l, t - 8, { s: 16, w: 600, c: '#fff', halo: HALO });
    words(x, 'stands out', l + wide, t - 8, { s: 16, w: 600, a: 'right', c: '#fff', halo: HALO });
  };
  const length = () => Math.hypot(...pins[0].map((v, i) => v - pins[1][i]));
  // a climber at the true size, beside the last pin or in the middle of the wall
  const climber = x => {
    if (sweep < 2) return;
    const p = pins.at(-1) || guest,
      a = cam.spot(p[0], p[1] - 1, p[2]),
      b = cam.spot(p[0], p[1] - 1, p[2] + 1.83),
      s = a[1] - b[1];
    if (a[0] < 20 || a[0] > W - 20 || a[1] < 80 || a[1] > Hh - 20) return;
    x.fillStyle = '#ff7b54';
    x.beginPath();
    if (s < 7) x.arc(a[0], a[1], Math.max(1.6, s / 2), 0, 7);
    else {
      x.arc(a[0], b[1] + s * 0.1, s * 0.1, 0, 7);
      x.roundRect(a[0] - s * 0.13, b[1] + s * 0.22, s * 0.26, s * 0.4, s * 0.08);
      x.rect(a[0] - s * 0.3, b[1] + s * 0.02, s * 0.09, s * 0.32);
      x.rect(a[0] + s * 0.2, b[1] + s * 0.2, s * 0.09, s * 0.3);
      x.rect(a[0] - s * 0.13, b[1] + s * 0.58, s * 0.1, s * 0.42);
      x.rect(a[0] + s * 0.04, b[1] + s * 0.58, s * 0.1, s * 0.32);
    }
    x.fill();
    if (!pins.length) {
      const side = a[0] > W - 190 ? -1 : 1; // near the right edge the words stand on the left
      x.strokeStyle = 'rgba(255,255,255,.7)';
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(a[0] + side * 5, a[1] - 5);
      x.lineTo(a[0] + side * 26, a[1] - 24);
      x.stroke();
      words(x, 'a climber at true scale', a[0] + side * 30, a[1] - 24, {
        s: 15,
        w: 600,
        a: side < 0 ? 'right' : 'left',
        c: '#fff',
        halo: HALO,
      });
    }
  };
  const nearest = (a, e) => {
    const i = clamp(Math.round((a - S.a) / S.da), 0, w - 1),
      j = clamp(Math.round((S.top - e) / S.da), 0, h - 1);
    for (let r = 0; r < 60; r++)
      for (let d = -r; d <= r; d++)
        for (const [x, y] of [
          [d, -r],
          [d, r],
          [-r, d],
          [r, d],
        ]) {
          const o = (j + y) * w + i + x;
          if (i + x >= 0 && i + x < w && j + y >= 0 && j + y < h && far[o])
            return place(S.a + (i + x + 0.5) * S.da, S.top - (j + y + 0.5) * S.da, far[o] * S.step);
        }
    return mid;
  };
  const guest = nearest(A0 + (A1 - A0) * 0.56, E0 + (E1 - E0) * 0.55),
    dark = nearest(A0 + (A1 - A0) * 0.455, E1 - (E1 - E0) * 0.42);

  const say = () => {
    if (pins.length < 2)
      return A.read(
        pins.length ? 'Now select a second point' : 'El Capitan, point by point',
        pins.length
          ? 'The scanner recorded the distance to every point.'
          : '59 million laser points. Select any two to measure the distance between them.',
      );
    const ft = length() * FT,
      drop = Math.abs(pins[0][2] - pins[1][2]);
    A.read(
      `${fmt(Math.round(ft))} feet`,
      `${compare(ft)}${drop > 25 ? ` A falling rock would cover the drop in about ${Math.sqrt((2 * drop) / 9.81).toFixed(drop > 200 ? 0 : 1)} seconds.` : ''}`,
    );
  };
  const fly = to => {
    from = now;
    goal = {
      ...to,
      a: clamp(to.a, A0 + 0.04, A1 - 0.04),
      e: clamp(to.e, E0 + 0.02, E1 - 0.02),
      far: clamp(to.far, CLOSE * 0.7, whole().far * 1.1),
    };
    k = calm() || !view ? 1 : 0;
    t0 = performance.now();
    if (k === 1) now = goal;
    paint(performance.now());
    g.redraw();
  };
  const up = v => Math.atan2(foot + ((peak - foot) * v) / 100, Math.hypot(mid[0], mid[1]));
  let quiet = true;
  A.slider({
    min: 0,
    max: 100,
    v: 40,
    label: 'Fly up',
    play: 130,
    f: v => `${fmt(Math.round(((foot + ((peak - foot) * v) / 100) * FT) / 50) * 50)} ft`,
    on: v => {
      if (quiet) return;
      const close = goal.far < whole().far * 0.7;
      const to = { a: goal.a, e: up(v), far: close ? goal.far : 420 };
      if (!close) fly(to);
      else {
        goal = { ...to, e: clamp(to.e, E0 + 0.02, E1 - 0.02) };
        if (k >= 1) {
          from = now;
          k = calm() || !view ? 1 : 0.999;
        }
        if (calm() || !view) {
          now = goal;
          paint(performance.now());
          g.redraw();
        }
      }
    },
  });
  A.btn('Closer', () => fly({ ...goal, far: goal.far * 0.55 }));
  A.btn('Whole wall', () => {
    pins = [];
    fly(whole());
    say();
  });
  A.seg(
    [
      [0, 'Rock color'],
      [1, 'Surface relief'],
    ],
    0,
    v => {
      tone = v;
      paint(performance.now());
      g.redraw();
    },
  );
  A.note(
    'Measured by the US Geological Survey on May 4, 2022, from a single spot at the edge of El Capitan Meadow. Colors come from the scanner’s camera; the shading was added for this handbook. Gaps at the base of the wall are shadows cast by trees. Heights are measured from the floor of Yosemite Valley.',
  );
  {
    const reach = [...far].filter(v => v).sort((a, b) => a - b),
      feet = v => `${fmt(Math.round((v * FT) / 10) * 10)} ft`;
    A.table(
      ['What the scanner measured', ''],
      [
        ['Highest point in view, above the valley floor', feet(peak)],
        ['Summit, set back out of the scanner’s view', '3,593 ft'],
        ['Lowest rock visible above the trees', feet(foot)],
        ['Distance to the nearest rock', feet(reach[Math.floor(reach.length * 0.001)] * S.step)],
        ['Distance to the farthest rock', feet(reach[Math.floor(reach.length * 0.999)] * S.step)],
        ['Points in the full scan', 'about 59 million'],
        [
          'Points shown here',
          `${(n / 1e6).toFixed(1)} million, one for every ${(reach[reach.length >> 1] * S.step * S.da * FT).toFixed(0)} feet of wall`,
        ],
      ],
    );
  }
  quiet = false;
  now = goal = whole();
  say();
  g.redraw();

  // ---------- the hand: a tap sets a pin, a pull moves along the wall
  let held = null;
  g.cv.addEventListener('pointerdown', e => {
    held = { x: e.clientX, y: e.clientY, v: { ...now }, far: 0 };
    g.cv.setPointerCapture(e.pointerId);
  });
  g.cv.addEventListener('pointercancel', () => (held = null));
  g.cv.addEventListener('pointermove', e => {
    if (!held) return;
    const dx = e.clientX - held.x,
      dy = e.pointerType === 'touch' ? 0 : e.clientY - held.y;
    held.far = Math.max(held.far, Math.hypot(dx, dy));
    if (held.far < 6) return;
    const r = Math.hypot(...place(held.v.a, held.v.e)),
      m = held.v.far / cam.unit / r;
    k = 1;
    now = goal = {
      a: clamp(held.v.a - dx * m, A0 + 0.04, A1 - 0.04),
      e: clamp(held.v.e + dy * m, E0 + 0.02, E1 - 0.02),
      far: held.v.far,
    };
    paint(performance.now());
    g.redraw();
  });
  g.cv.addEventListener('pointerup', e => {
    if (held && held.far < 6) pin(e);
    held = null;
  });
  const pin = e => {
    const [u, v] = g.pos(e),
      m = cam.m;
    let best = -1,
      d = 1e9;
    for (let i = 0; i < n; i++) {
      const x = P[i * 3],
        y = P[i * 3 + 1],
        z = P[i * 3 + 2],
        o = m[3] * x + m[7] * y + m[11] * z + m[15],
        a = (((m[0] * x + m[4] * y + m[8] * z + m[12]) / o + 1) / 2) * W - u,
        b = ((1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / o) / 2) * Hh - v,
        s = a * a + b * b;
      if (s < 64 && o + s * 0.4 < d) [d, best] = [o + s * 0.4, i];
    }
    if (best < 0) return;
    if (pins.length > 1) pins = [];
    pins.push([...P.subarray(best * 3, best * 3 + 3)]);
    say();
    g.redraw();
  };

  let then = 0;
  const loop = t => {
    if (!open()) return;
    requestAnimationFrame(loop);
    if (document.hidden || !W || t - then < 28) return;
    const dt = Math.min(0.1, (t - then) / 1000);
    then = t;
    if (sweep < 3) sweep = sweep < -8 ? A0 : sweep > A1 + 0.1 ? 9 : sweep + (dt * (A1 - A0)) / 4.5;
    if (k < 0.99) {
      k = clamp((t - t0) / 1900, 0, 1);
      const e = k * k * (3 - 2 * k);
      now = {
        a: from.a + (goal.a - from.a) * e,
        e: from.e + (goal.e - from.e) * e,
        far: from.far * (goal.far / from.far) ** e,
      };
      if (k > 0.98) k = 1;
    } else if (now !== goal) {
      const e = Math.min(1, dt * 5);
      now = {
        a: now.a + (goal.a - now.a) * e,
        e: now.e + (goal.e - now.e) * e,
        far: now.far * (goal.far / now.far) ** e,
      };
    }
    paint(t);
    g.redraw();
  };
  if (!calm() && view) requestAnimationFrame(loop);
  else sweep = 9;
  paint(0);
}
