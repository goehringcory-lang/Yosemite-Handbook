// Needles, leaves, cones and fruits of the 29 trees, drawn at one scale, as on a collector's table.
// One unit is one inch. A specimen stands on y = 0 and grows upward. u is how many pixels make one inch.
import { rng, clamp } from '../kit.js';

const TAU = Math.PI * 2,
  RAD = Math.PI / 180;
const mix = (a, b, t) => a + (b - a) * t;
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
// a color between the dark, the middle and the light tone of something
const tone = (list, t) => {
  const s = clamp(t, 0, 1) * (list.length - 1),
    i = Math.min(list.length - 2, Math.floor(s)),
    [p, q] = [hex(list[i]), hex(list[i + 1])];
  return `rgb(${p.map((v, k) => Math.round(mix(v, q[k], s - i))).join(',')})`;
};
// a smooth line through points set by hand: [[t, value], …]
const curve = (pts, t) => {
  let i = 0;
  while (i < pts.length - 2 && pts[i + 1][0] < t) i++;
  const [a, b] = [pts[i], pts[i + 1]],
    s = clamp((t - a[0]) / (b[0] - a[0]), 0, 1);
  return mix(a[1], b[1], s * s * (3 - 2 * s));
};
const line = (x, color, width, ...pts) => {
  x.strokeStyle = color;
  x.lineWidth = width;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.beginPath();
  pts.forEach((p, i) => (p.length === 4 ? x.quadraticCurveTo(...p) : i ? x.lineTo(...p) : x.moveTo(...p)));
  x.stroke();
};
const shape = (x, color, pts) => {
  x.fillStyle = color;
  x.beginPath();
  pts.forEach((p, i) => (p.length === 4 ? x.quadraticCurveTo(...p) : i ? x.lineTo(...p) : x.moveTo(...p)));
  x.closePath();
  x.fill();
};
const oval = (x, color, a, b, rx, ry, turn = 0) => {
  x.fillStyle = color;
  x.beginPath();
  x.ellipse(a, b, rx, ry, turn, 0, TAU);
  x.fill();
};
const placed = (x, a, b, turn, draw) => {
  x.save();
  x.translate(a, b);
  x.rotate(turn * RAD);
  draw();
  x.restore();
};

// ---------- cones
const BODY = {
  egg: [[0, 0.55], [0.12, 0.9], [0.32, 1], [0.6, 0.82], [0.82, 0.5], [1, 0.06]],
  hive: [[0, 0.72], [0.09, 0.96], [0.28, 1], [0.58, 0.84], [0.82, 0.5], [1, 0.08]],
  long: [[0, 0.4], [0.08, 0.84], [0.25, 1], [0.62, 0.9], [0.86, 0.62], [1, 0.12]],
  barrel: [[0, 0.55], [0.08, 0.9], [0.4, 1], [0.8, 0.94], [0.93, 0.7], [1, 0.25]],
  oval: [[0, 0.5], [0.12, 0.86], [0.42, 1], [0.74, 0.88], [0.92, 0.56], [1, 0.2]],
};
// skin: how the scales look. open, shut, points, rims (fir, Douglas-fir, hemlock) or shields (sequoia)
// tip: out, in or claw, the prickle at the end of each scale. hang: the stem is on top
function cone(x, u, o) {
  const { len, wide, n, body, tones, skin = 'open', tip = '', hang = false, bend = 0, lump = 0, seed = 5, tags } = o,
    r = rng(seed),
    way = hang ? 1 : -1,
    R = t => (curve(BODY[body], t) * wide) / 2,
    mid = t => bend * len * (t * t - 0.25),
    lift = skin === 'open' ? 0 : wide * 0.07,
    Y = t => (hang ? -(1 - t) * len * 0.96 - lift : -t * len * 0.96 - lift);
  if (hang) line(x, '#5a4630', Math.max(0.13, 1.6 / u), [mid(0), -len + 0.1], [mid(0) - 0.05, -len - Math.min(0.5, len * 0.12)]);
  // the dark inside
  const edge = [];
  for (let i = 0; i <= 24; i++) edge.push([mid(i / 24) - R(i / 24) * 0.86, Y(i / 24)]);
  for (let i = 24; i >= 0; i--) edge.push([mid(i / 24) + R(i / 24) * 0.86, Y(i / 24)]);
  shape(x, tones[0], edge);
  // scales sit in a spiral, as on a real cone, each with the same room
  const sum = [0];
  for (let i = 1; i <= 200; i++) sum.push(sum[i - 1] + Math.max(R(i / 200), wide * 0.06));
  const room = Math.sqrt((TAU * sum[200] * len) / 200 / n),
    spots = [];
  for (let i = 0; i < n; i++) {
    const want = ((i + 0.5) / n) * sum[200],
      t = sum.findIndex(v => v >= want) / 200,
      turn = i * 2.39996 + 0.7;
    const front = Math.cos(turn);
    if (front > -0.32) spots.push({ t, front, side: Math.sin(turn), q: r() });
  }
  spots.sort((a, b) => a.front * 0.5 - a.t * 2.2 - (b.front * 0.5 - b.t * 2.2));
  const thin = Math.max(0.018, 0.7 / u);
  for (const s of spots) {
    const swell = 1 + lump * clamp(s.side * 1.3, 0, 1) * (1 - s.t * 0.5),
      size = room * swell * (0.72 + 0.28 * curve(BODY[body], s.t)),
      face = clamp(s.front, 0, 1),
      reach = skin === 'open' ? 1.1 : 1 + lump * 0.18 * clamp(s.side, 0, 1),
      a = mid(s.t) + s.side * R(s.t) * reach,
      b = Y(s.t) + way * size * (skin === 'open' ? 0.2 : 0),
      light = 0.5 + 0.26 * face - 0.3 * s.side + 0.12 * (s.q - 0.5);
    if (skin === 'rims') {
      // thin round scales that overlap like tiles
      const w = size * mix(0.5, 0.98, face),
        h = size * 0.86;
      if (tags) {
        // the three-pointed tag under each scale of a Douglas-fir cone
        const c = [a + s.side * size * 0.5, b + way * h * 1.5];
        for (const k of [-0.34, 0, 0.34])
          line(x, tone(tags, light + 0.15), Math.max(0.05, 1.1 / u), [a, b], [a + s.side * size * 0.3, b + way * h * 0.95], [c[0] + k * size * mix(0.4, 0.9, face), c[1] + (k ? 0 : way * size * 0.32)]);
      }
      oval(x, tones[0], a, b, w + thin, h + thin);
      oval(x, tone(tones, light - 0.05), a, b, w, h);
      x.save();
      x.globalAlpha = 0.6;
      oval(x, tone(tones, light + 0.24), a - w * 0.1, b + way * h * 0.36, w * 0.68, h * 0.42);
      x.restore();
      continue;
    }
    const w = size * mix(0.42, skin === 'open' ? 0.66 : 0.74, face),
      h = size * (skin === 'open' ? 0.34 : skin === 'shields' ? 0.52 : 0.56);
    if (skin === 'open') {
      // the side of the scale, going back to the middle of the cone, and the dark gap behind it
      shape(x, tone(tones, light - 0.42), [
        [mid(s.t) + s.side * R(s.t) * 0.35, b - way * size * 0.42],
        [a - w * 0.9, b],
        [a, b + way * h],
        [a + w * 0.9, b],
      ]);
      oval(x, tones[0], a, b + way * h * 1.05, w * 1.02, h * 0.8);
    }
    if (skin === 'points') {
      shape(x, tones[0], [[a - w - thin, b - way * h * 0.3], [a, b + way * h * 1.42], [a + w + thin, b - way * h * 0.3], [a, b - way * h]]);
      shape(x, tone(tones, light), [[a - w, b - way * h * 0.3], [a, b + way * h * 1.25], [a + w, b - way * h * 0.3], [a, b - way * h]]);
      shape(x, tone(tones, light + 0.25), [[a - w * 0.7, b - way * h * 0.2], [a, b + way * h * 1.1], [a, b - way * h * 0.2]]);
      continue;
    }
    const rhomb = (k, dy = 0) => [
      [a - w * k, b + dy],
      [a - w * k * 0.42, b - h * k * 0.8 + dy, a, b - h * k + dy],
      [a + w * k * 0.42, b - h * k * 0.8 + dy, a + w * k, b + dy],
      [a + w * k * 0.42, b + h * k * 0.8 + dy, a, b + h * k + dy],
      [a - w * k * 0.42, b + h * k * 0.8 + dy, a - w * k, b + dy],
    ];
    shape(x, tone(tones, light - 0.36), rhomb(1.06));
    shape(x, tone(tones, light), rhomb(0.94));
    // the upper half catches the light
    x.save();
    x.globalAlpha = 0.65;
    shape(x, tone(tones, light + 0.28), [[a - w * 0.86, b], [a - w * 0.36, b - h * 0.72, a, b - h * 0.86], [a + w * 0.36, b - h * 0.72, a + w * 0.86, b]]);
    x.restore();
    line(x, tone(tones, light - 0.3), thin, [a - w * 0.86, b], [a + w * 0.86, b]);
    if (skin === 'shields') {
      for (const k of [-0.5, 0, 0.5]) line(x, tone(tones, light - 0.24), thin, [a + k * w, b - h * 0.45], [a + k * w * 0.6, b + h * 0.45]);
      oval(x, tone(tones, light - 0.42), a, b, w * 0.2, h * 0.16);
      continue;
    }
    if (tip === 'claw') {
      // a thick hook: at the edge it sticks out and bends up, in front it points at you and bends up
      const l = size * mix(0.95, 0.62, face),
        c = a + s.side * l,
        d = b + way * l * 0.62;
      shape(x, tone(tones, light - 0.34), [[a - w * 0.5, b + h * 0.55], [a + s.side * l * 1.05, b + h * 0.5, c, d], [a + s.side * l * 0.45, b - h * 0.25, a + w * 0.5, b - h * 0.35]]);
      shape(x, tone(tones, light + 0.3), [[a - w * 0.36, b + h * 0.2], [a + s.side * l * 0.8, b + h * 0.22, c, d], [a + s.side * l * 0.4, b - h * 0.22, a + w * 0.3, b - h * 0.3]]);
    } else if (tip) {
      const l = o.prickle || size * 0.34;
      oval(x, tone(tones, light - 0.38), a, b, size * 0.1, size * 0.08);
      if (tip === 'out') line(x, tone(['#2b1a10', '#c9b48f'], 0.2 + 0.5 * face), Math.max(0.03, 0.9 / u), [a, b], [a + s.side * l * 1.25, b - way * l * 0.12 + face * l * 0.4]);
      else line(x, tone(['#2b1a10', '#8a6a44'], 0.4), Math.max(0.025, 0.8 / u), [a, b], [a - s.side * l * 0.3, b - way * l * 0.55]);
    }
  }
}

// ---------- needles
// a bundle: n needles of one length that come out of one small brown sheath
function bundle(x, u, { n, len, tones, fan = 13, droop = 0, sheath = 0.5, bow = 1 }) {
  const wide = Math.max(0.058, 1.7 / u);
  for (let i = 0; i < n; i++) {
    const s = n === 1 ? 0.12 : (i / (n - 1)) * 2 - 1,
      turn = s * fan * RAD,
      a = Math.sin(turn) * len,
      b = -Math.cos(turn) * len * (1 - droop * (0.5 + 0.5 * Math.abs(s))),
      pts = [[s * 0.03, -sheath * 0.6], [a * (0.18 + droop * 0.3) * bow, -len * (0.62 + droop * 0.25), a * (1 + droop * 1.6), b]];
    line(x, tones[0], wide * 1.35, ...pts);
    line(x, tones[1], wide * 0.55, ...pts.map(p => p.map((v, k) => v - (k % 2 ? 0 : wide * 0.22))));
  }
  shape(x, '#6b523a', [[-0.07 - 0.6 / u, 0], [-0.06 - 0.6 / u, -sheath], [0.06 + 0.6 / u, -sheath], [0.07 + 0.6 / u, 0]]);
  line(x, '#a58663', 0.03 + 0.4 / u, [-0.02, -0.04], [-0.02, -sheath + 0.05]);
}
// a twig with single needles. way: flat (two neat rows), up (all curved upward), round (all around), star (short, in tufts)
function twig(x, u, { len, needle, tones, way, step = 0.085, bark = '#7a6248', seed = 3, lean = 62 }) {
  const r = rng(seed),
    wide = Math.max(0.07, 1.4 / u),
    rows = [];
  for (let s = 0.25; s <= len; s += step) {
    const end = clamp((len - s) / 0.7, 0.35, 1),
      one = (turn, l, light) => {
        const a = Math.sin(turn * RAD) * l,
          b = -Math.cos(turn * RAD) * l;
        rows.push({ s, a, b, light, turn, l });
      };
    if (way === 'flat')
      for (const side of [-1, 1]) one(side * mix(38, 76, end) + 5 * (r() - 0.5), needle * mix(0.62, 1, end) * (0.92 + 0.1 * r()), side < 0 ? 0.62 : 0.38);
    else if (way === 'up') for (const side of [-1, 1]) one(side, needle * (0.86 + 0.18 * r()), side < 0 ? 0.75 : 0.3);
    else {
      const turn = (r() - 0.5) * (way === 'star' ? 250 : 170),
        l = needle * (0.62 + 0.38 * r());
      one(turn, l, 0.25 + 0.6 * r());
      one(-turn * 0.8, l * 0.9, 0.2 + 0.6 * r());
    }
  }
  if (way === 'up') {
    // a leaning twig: the needles leave it on both sides, and all of them bend upward like hockey sticks
    const [p, q] = [Math.sin(lean * RAD), -Math.cos(lean * RAD)];
    rows.sort((a, b) => a.turn - b.turn);
    let bare = true;
    for (const n of rows) {
      if (n.turn > 0 && bare) line(x, bark, Math.max(0.1, 2 / u), [0, 0], [p * len, q * len]), (bare = false);
      const [a, b] = [p * n.s, q * n.s],
        o = n.turn < 0 ? -0.2 : 0.42;
      line(x, tone(tones, n.light), wide, [a, b], [a + o * n.l, b + n.l * (n.turn < 0 ? -0.1 : 0.12), a + o * n.l * 1.25, b - n.l * 0.78]);
    }
    return;
  }
  line(x, bark, Math.max(0.1, 2 / u), [0, 0], [0, -len]);
  for (const q of rows) line(x, tone(tones, q.light), wide, [0, -q.s], [q.a, -q.s + q.b]);
  if (way === 'star') for (let i = 0; i < 9; i++) line(x, tone(tones, 0.4 + 0.5 * r()), wide, [0, -len], [Math.sin(i * 0.7) * needle * 0.8, -len - Math.cos(i * 0.7) * needle * 0.8]);
}
// cords and flat sprays made of tiny scales
function spray(x, u, { len, tones, way, seed = 4 }) {
  const r = rng(seed);
  const cord = (a, b, turn, l, w, depth) => {
    const c = a + Math.sin(turn) * l,
      d = b - Math.cos(turn) * l;
    if (depth > 0) {
      const count = way === 'flat' ? 6 : way === 'awl' ? 4 : 5;
      for (let i = 1; i <= count; i++) {
        const t = i / (count + 0.6),
          side = i % 2 ? 1 : -1,
          open = (way === 'flat' ? 42 : 30 + 16 * r()) * RAD;
        cord(mix(a, c, t), mix(b, d, t), turn + side * open, l * (way === 'flat' ? 0.52 : 0.46) * (1.12 - t * 0.7), w * 0.86, depth - 1);
      }
    }
    line(x, tones[0], w * 1.25 + 0.5 / u, [a, b], [c, d]);
    line(x, tones[1], w, [a, b], [c, d]);
    const joints = Math.round(l / (way === 'flat' ? 0.17 : 0.11));
    for (let i = 1; i <= joints; i++) {
      const t = i / joints,
        p = mix(a, c, t),
        q = mix(b, d, t),
        nx = Math.cos(turn) * w,
        ny = Math.sin(turn) * w;
      if (way === 'awl') {
        // sharp scales that stand off the cord
        for (const s of [-1, 1])
          shape(x, tones[s < 0 ? 2 : 1], [[p - Math.sin(turn) * 0.1, q + Math.cos(turn) * 0.1], [p + s * nx * 1.5 + Math.sin(turn) * 0.09, q + s * ny * 1.5 - Math.cos(turn) * 0.09], [p, q]]);
      } else if (way === 'flat') {
        line(x, tones[0], Math.max(0.016, 0.6 / u), [p - nx * 0.5, q - ny * 0.5], [p + nx * 0.5, q + ny * 0.5]);
        line(x, tones[2], Math.max(0.014, 0.5 / u), [p - nx * 0.2, q - ny * 0.2], [p - nx * 0.2 - Math.sin(turn) * 0.1, q - ny * 0.2 + Math.cos(turn) * 0.1]);
      } else {
        oval(x, tones[2], p - nx * 0.22, q - ny * 0.22, w * 0.24, w * 0.24);
        oval(x, tones[0], p + nx * 0.28, q + ny * 0.28, w * 0.17, w * 0.17);
      }
    }
  };
  cord(0, 0, (way === 'flat' ? 5 : -4) * RAD, len, way === 'flat' ? 0.12 : 0.13, 2);
}

// ---------- leaves
// a plain leaf from its half-width at each height, light on the left. teeth: [how many, how long, straight out or up]
const LEAF = {
  oval: [[0, 0.05], [0.12, 0.5], [0.42, 1], [0.7, 0.85], [0.9, 0.42], [1, 0]],
  lance: [[0, 0.05], [0.18, 0.62], [0.42, 1], [0.7, 0.72], [0.9, 0.28], [1, 0]],
  egg: [[0, 0.2], [0.1, 0.72], [0.3, 1], [0.6, 0.8], [0.85, 0.36], [1, 0]],
  round: [[0, 0.3], [0.12, 0.78], [0.4, 1], [0.7, 0.86], [0.88, 0.42], [1, 0]],
  heart: [[0, 0.55], [0.08, 0.92], [0.22, 1], [0.5, 0.74], [0.8, 0.3], [1, 0]],
  wide: [[0, 0.06], [0.16, 0.46], [0.48, 0.96], [0.72, 1], [0.92, 0.55], [1, 0]],
};
function leaf(x, u, { len, wide, form = 'oval', stem = 0.4, tones, teeth, waves, veins = 6, arcs, gloss, stalk = '#8a7a4a' }) {
  const N = 90,
    half = side => {
      const out = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        let w = (curve(LEAF[form], t) * wide) / 2;
        if (waves) w *= 1 + waves[1] * Math.sin(t * waves[0] * TAU + (side > 0 ? 0.6 : 0)) * Math.sin(Math.PI * t);
        if (teeth) {
          const [count, size] = teeth,
            q = (t * count + (side > 0 ? 0.3 : 0)) % 1;
          if (t > 0.07 && t < 0.97) w += size * q ** 3;
        }
        out.push([side * w, -stem - t * len]);
      }
      return out;
    },
    l = half(-1),
    rr = half(1),
    fine = Math.max(0.02, 0.8 / u);
  line(x, stalk, Math.max(0.05, 1.6 / u), [0, 0], [0, -stem - len * 0.2]);
  shape(x, tones[0], [...l, ...[...rr].reverse()].map(([a, b]) => [a * 1.03, b]));
  shape(x, tones[2], [...l, [0, -stem]].map(([a, b]) => [a * 0.97, b]));
  shape(x, tones[1], [...rr, [0, -stem]].map(([a, b]) => [a * 0.97, b]));
  if (gloss) {
    x.save();
    x.globalAlpha = 0.35;
    oval(x, '#ffffff', -wide * 0.2, -stem - len * 0.55, wide * 0.07, len * 0.22, 0.12);
    x.restore();
  }
  const vein = tone([tones[2], '#ffffff'], 0.28);
  x.save();
  x.globalAlpha = 0.75;
  for (let i = 1; i <= veins; i++) {
    const t = i / (veins + 1),
      w = (curve(LEAF[form], Math.min(1, t + 0.16)) * wide) / 2;
    for (const s of [-1, 1])
      if (arcs) line(x, vein, fine, [0, -stem - t * len * 0.62], [s * w * 0.95, -stem - (t * 0.72 + 0.1) * len, s * w * 0.55, -stem - Math.min(0.96, t * 0.75 + 0.36) * len]);
      else line(x, vein, fine, [0, -stem - t * len * 0.92], [s * w * 0.8, -stem - Math.min(0.97, t * 0.92 + 0.13) * len]);
  }
  line(x, vein, Math.max(0.035, 1.1 / u), [0, -stem], [0, -stem - len * 0.96]);
  x.restore();
}
// a leaf made of lobes: [height on the middle vein, angle, length, width], drawn on both sides, and a lobe at the top
function lobed(x, u, { len, stem = 0.6, lobes, top, tones, points, stalk = '#8a7a4a' }) {
  const all = [];
  lobes.forEach(([t, turn, l, w]) => {
    for (const s of [-1, 1]) all.push([0, -stem - t * len, s * turn, l * len, w * len, s]);
  });
  all.push([0, -stem - top[0] * len, 0, top[1] * len, top[2] * len, -0.4]);
  const outline = (l, w) =>
    points
      ? [
          [-w * 0.3, 0],
          [-w * 0.3, -l * 0.34, -w * 0.62, -l * 0.6],
          [-w * 0.28, -l * 0.66],
          [-w * 0.3, -l * 0.8],
          [0, -l],
          [w * 0.3, -l * 0.8],
          [w * 0.28, -l * 0.66],
          [w * 0.62, -l * 0.6],
          [w * 0.3, -l * 0.34, w * 0.3, 0],
        ]
      : [
          [-w * 0.3, 0],
          [-w * 0.42, -l * 0.4, -w * 0.5, -l * 0.7],
          [-w * 0.5, -l, 0, -l],
          [w * 0.5, -l, w * 0.5, -l * 0.7],
          [w * 0.42, -l * 0.4, w * 0.3, 0],
        ];
  const middle = (grow, color) =>
    shape(x, color, [
      [-0.03 * len - grow, -stem],
      [-0.09 * len - grow, -stem - 0.5 * len],
      [-0.05 * len, -stem - 0.85 * len],
      [0.05 * len, -stem - 0.85 * len],
      [0.09 * len + grow, -stem - 0.5 * len],
      [0.03 * len + grow, -stem],
    ]);
  const rim = Math.max(0.035, 1 / u);
  line(x, stalk, Math.max(0.06, 1.8 / u), [0, 0], [0, -stem - 0.1 * len]);
  // all the edges first and then all the fillings, so that the lobes grow together
  for (const [a, b, turn, l, w] of all)
    placed(x, a, b, turn, () => {
      shape(x, tones[0], outline(l + rim * 2, w + rim * 3));
      if (points)
        for (const [p, q, dx, dy] of [
          [-w * 0.62, -l * 0.6, -0.5, -0.5],
          [0, -l, 0, -1],
          [w * 0.62, -l * 0.6, 0.5, -0.5],
        ])
          line(x, tones[0], Math.max(0.02, 0.9 / u), [p, q], [p + dx * 0.05 * len, q + dy * 0.05 * len]);
    });
  middle(rim, tones[0]);
  middle(0, tones[1]);
  for (const [a, b, turn, l, w, s] of all)
    placed(x, a, b, turn, () => {
      shape(x, tones[s < 0 ? 2 : 1], outline(l, w));
      if (turn) return;
      x.beginPath();
      x.rect(0, -l * 2, l, l * 2.2);
      x.clip();
      shape(x, tones[1], outline(l, w));
    });
  const vein = tone([tones[2], '#ffffff'], 0.3);
  for (const [a, b, turn, l] of all) placed(x, a, b, turn, () => line(x, vein, Math.max(0.025, 0.9 / u), [0, 0], [0, -l * 0.86]));
  line(x, vein, Math.max(0.04, 1.3 / u), [0, -stem], [0, -stem - len * 0.9]);
}

// ---------- fruits
// an acorn with its cup on top. cup: how much of the nut it hides
function acorn(x, u, { len, wide, cup, nut, shell, point = 0.1 }) {
  const w = wide / 2,
    top = -len,
    g = x.createLinearGradient(-w, 0, w, 0);
  g.addColorStop(0, nut[1]);
  g.addColorStop(0.3, nut[2]);
  g.addColorStop(1, nut[0]);
  x.fillStyle = g;
  x.beginPath();
  x.moveTo(-w * 0.94, top + len * 0.2);
  x.bezierCurveTo(-w * 1.05, top + len * 0.62, -w * 0.62, -len * 0.08, -w * 0.08, -point * len * 0.4);
  x.lineTo(0, 0);
  x.lineTo(w * 0.08, -point * len * 0.4);
  x.bezierCurveTo(w * 0.62, -len * 0.08, w * 1.05, top + len * 0.62, w * 0.94, top + len * 0.2);
  x.fill();
  x.save();
  x.globalAlpha = 0.5;
  oval(x, '#ffffff', -w * 0.42, top + len * 0.56, w * 0.1, len * 0.14, 0.12);
  x.restore();
  const deep = len * cup;
  line(x, '#6d5638', Math.max(0.07, 1.6 / u), [0, top], [0.04, top - 0.28]);
  shape(x, shell[0], [[-w * 1.13, top + deep], [-w * 1.2, top - len * 0.06, 0, top - len * 0.07], [w * 1.2, top - len * 0.06, w * 1.13, top + deep], [0, top + deep * 1.16, -w * 1.13, top + deep]]);
  const r = rng(7),
    n = Math.round(clamp(deep * u * 1.4, 10, 90));
  for (let i = 0; i < n; i++) {
    const t = r(),
      half = w * mix(0.35, 1.08, Math.sqrt(t)),
      a = (r() * 2 - 1) * half;
    oval(x, shell[a < w * 0.2 ? 2 : 1], a, top - len * 0.03 + t * deep * 1.02, Math.max(0.035, 0.9 / u), Math.max(0.03, 0.7 / u));
  }
}
function ball(x, color, a, b, rr, light = '#ffffff', strength = 0.45) {
  oval(x, color, a, b, rr, rr);
  x.save();
  x.globalAlpha = strength;
  oval(x, light, a - rr * 0.32, b - rr * 0.36, rr * 0.3, rr * 0.24, -0.6);
  x.restore();
}

// ---------- the 29 trees: how wide and high the drawing is, and what lies on the table
const at = (x, a, draw, turn = 0, b = 0) => placed(x, a, b, turn, draw);
const OAK = ['#24401f', '#4b7434', '#74994f'];
export const SPEC = {
  // three needles
  gra: [10.2, 9, (x, u) => {
    at(x, -2.7, () => bundle(x, u, { n: 3, len: 10, tones: ['#66786a', '#a9b9a6'], fan: 11, droop: 0.16, sheath: 0.8, bow: 0.5 }));
    at(x, 1.7, () => cone(x, u, { len: 7.4, wide: 4.8, n: 58, body: 'egg', tones: ['#24140c', '#74451f', '#c08a50'], tip: 'claw', seed: 2 }));
  }],
  kno: [6, 5.4, (x, u) => {
    at(x, -1.6, () => bundle(x, u, { n: 3, len: 4.6, tones: ['#5d7a2c', '#a9bd68'], fan: 15 }));
    at(x, 0.9, () => cone(x, u, { len: 4.7, wide: 2.3, n: 84, body: 'egg', tones: ['#4a2c14', '#a87840', '#e0b77c'], skin: 'shut', lump: 1.1, bend: 0.16, seed: 4 }));
  }],
  pon: [7.4, 8, (x, u) => {
    at(x, -2.1, () => bundle(x, u, { n: 3, len: 7.6, tones: ['#4c6a22', '#9bb052'], fan: 12, sheath: 0.7 }));
    at(x, 1.5, () => cone(x, u, { len: 4, wide: 3, n: 74, body: 'egg', tones: ['#2a130a', '#96542a', '#dc9c62'], tip: 'out', prickle: 0.26, seed: 6 }));
  }],
  jef: [8.6, 8.2, (x, u) => {
    at(x, -2.6, () => bundle(x, u, { n: 3, len: 8, tones: ['#46706c', '#9dbdb0'], fan: 12, sheath: 0.7 }));
    at(x, 1.7, () => cone(x, u, { len: 7, wide: 4.6, n: 118, body: 'hive', tones: ['#2f1c0d', '#9a6b3b', '#e4be88'], tip: 'in', seed: 3 }));
  }],
  // five needles
  sug: [9, 16.8, (x, u) => {
    at(x, -2.6, () => bundle(x, u, { n: 5, len: 3.4, tones: ['#3f6a55', '#93b59b'], fan: 24 }));
    at(x, 1.3, () => cone(x, u, { len: 16, wide: 4.3, n: 112, body: 'long', tones: ['#35200f', '#b0763c', '#eec48a'], hang: true, bend: 0.05, seed: 8 }));
  }],
  wwp: [7, 7.6, (x, u) => {
    at(x, -1.9, () => bundle(x, u, { n: 5, len: 3, tones: ['#3f6b5c', '#97b8a4'], fan: 25 }));
    at(x, 1.1, () => cone(x, u, { len: 7, wide: 2.1, n: 62, body: 'long', tones: ['#341f10', '#a06d40', '#dcb080'], hang: true, bend: 0.16, seed: 5 }));
  }],
  wbp: [5.4, 3, (x, u) => {
    at(x, -1.3, () => bundle(x, u, { n: 5, len: 2.4, tones: ['#566f2c', '#a7b765'], fan: 27, sheath: 0.35 }));
    at(x, 1, () => cone(x, u, { len: 2.5, wide: 2, n: 44, body: 'egg', tones: ['#160b18', '#54324b', '#a77c86'], skin: 'points', seed: 7 }));
  }],
  // two needles, one needle
  lod: [3.6, 2.5, (x, u) => {
    at(x, -0.95, () => bundle(x, u, { n: 2, len: 2.2, tones: ['#5a7a24', '#b0c25f'], fan: 17, sheath: 0.28 }));
    at(x, 0.7, () => cone(x, u, { len: 1.65, wide: 1.25, n: 62, body: 'egg', tones: ['#2e1a0c', '#a87741', '#e5be86'], tip: 'out', prickle: 0.1, seed: 9 }));
  }],
  pin: [4.2, 2.3, (x, u) => {
    at(x, -1.2, () => bundle(x, u, { n: 1, len: 1.6, tones: ['#56786f', '#aac6b8'], sheath: 0.2 }));
    at(x, 0.7, () => {
      cone(x, u, { len: 2, wide: 2, n: 24, body: 'egg', tones: ['#3a200f', '#b0763d', '#ebbf86'], seed: 5 });
      for (const [a, b] of [[-0.35, -0.62], [0.42, -0.8], [0.05, -1.15]]) oval(x, '#5a3620', a, b, 0.13, 0.2, 0.3);
    });
  }],
  // single needles on the twig
  nut: [6.4, 5.4, (x, u) => {
    at(x, -1.2, () => twig(x, u, { len: 3.9, needle: 1.9, tones: ['#17401f', '#2f6a33', '#7fae62'], way: 'flat', step: 0.17, bark: '#8a6a3f' }), -6);
    at(x, 1.9, () => {
      oval(x, '#3f6a35', 0, -0.78, 0.56, 0.78);
      oval(x, '#6f9a52', -0.08, -0.82, 0.42, 0.62);
      const r = rng(5);
      x.save();
      x.globalAlpha = 0.7;
      for (let i = 0; i < 9; i++) {
        const a = (r() - 0.5) * 0.76,
          b = -0.35 - r() * 0.7;
        line(x, '#6b4560', Math.max(0.025, 0.7 / u), [a, b], [a * 1.06, b - 0.12 - r() * 0.16]);
      }
      x.restore();
      x.save();
      x.globalAlpha = 0.5;
      oval(x, '#ffffff', -0.2, -1.05, 0.08, 0.2, 0.2);
      x.restore();
    });
  }],
  dfi: [5, 4.7, (x, u) => {
    at(x, -1, () => twig(x, u, { len: 3.8, needle: 1.02, tones: ['#24502c', '#4a7a3c', '#93b565'], way: 'round', step: 0.075, bark: '#8b6b45' }), -4);
    at(x, 1.35, () => cone(x, u, { len: 3, wide: 1.35, n: 40, body: 'long', tones: ['#34190c', '#96602f', '#d7a56e'], skin: 'rims', hang: true, tags: ['#7a4c22', '#c2925a', '#efd19a'], seed: 4 }));
  }],
  wfi: [6.2, 5, (x, u) => {
    at(x, -1.2, () => twig(x, u, { len: 3.9, needle: 1.6, tones: ['#3f6555', '#648a72', '#a9c4ad'], way: 'flat', step: 0.115, bark: '#8f8a6a' }), -4);
    at(x, 1.75, () => cone(x, u, { len: 4.3, wide: 1.75, n: 108, body: 'barrel', tones: ['#33351a', '#80814a', '#c2c08a'], skin: 'rims', seed: 3 }));
  }],
  rfi: [6.8, 6.9, (x, u) => {
    for (const [a, b, l] of [[-3.3, -3.2, 2.4], [-3.1, -0.5, 2.8]]) at(x, a, () => twig(x, u, { len: l, needle: 1.15, tones: ['#2a5148', '#4c7a69', '#9dbdaa'], way: 'up', step: 0.12, bark: '#7a4c36' }), 0, b);
    at(x, 1.55, () => cone(x, u, { len: 6.5, wide: 2.9, n: 132, body: 'barrel', tones: ['#26151a', '#74504a', '#b89a84'], skin: 'rims', seed: 6 }));
  }],
  hem: [4.2, 4.3, (x, u) => {
    at(x, -0.85, () => twig(x, u, { len: 3.3, needle: 0.66, tones: ['#2f5a52', '#578474', '#a3c2b1'], way: 'star', step: 0.07, bark: '#8b6a55' }), 9);
    at(x, 1.15, () => cone(x, u, { len: 2.2, wide: 0.95, n: 48, body: 'long', tones: ['#24141f', '#74505a', '#b9959b'], skin: 'rims', hang: true, seed: 5 }));
  }],
  // scales
  seq: [5.4, 3.9, (x, u) => {
    at(x, -1.1, () => spray(x, u, { len: 3.4, tones: ['#2c4c38', '#4c7355', '#86a882'], way: 'awl' }));
    at(x, 1.5, () => cone(x, u, { len: 2.6, wide: 1.75, n: 40, body: 'oval', tones: ['#2a2410', '#80683a', '#c6ab73'], skin: 'shields', seed: 3 }));
  }],
  ced: [5, 4.1, (x, u) => {
    at(x, -0.75, () => spray(x, u, { len: 3.8, tones: ['#4a6b20', '#7f9c34', '#c0d06f'], way: 'flat' }));
    at(x, 1.7, () => {
      // open like the bill of a duck, with a flat plate in the middle
      line(x, '#6d5030', Math.max(0.07, 1.4 / u), [0, -1.15], [0, -1.5]);
      shape(x, '#8f5f2c', [[-0.07, -1.18], [-0.05, -0.5, -0.03, -0.02], [0.03, -0.02], [0.05, -0.5, 0.07, -1.18]]);
      for (const s of [-1, 1]) {
        shape(x, s < 0 ? '#d9a75e' : '#b07a3b', [[s * 0.04, -1.2], [s * 0.34, -0.95, s * 0.42, -0.1], [s * 0.4, 0, s * 0.3, -0.08], [s * 0.18, -0.62, s * 0.04, -1.2]]);
        line(x, '#7a5023', Math.max(0.02, 0.8 / u), [s * 0.05, -1.18], [s * 0.2, -0.66, s * 0.32, -0.1]);
      }
      oval(x, '#5f3f1e', 0, -1.2, 0.12, 0.09);
    });
  }],
  jun: [4.6, 3.5, (x, u) => {
    at(x, -0.1, () => {
      spray(x, u, { len: 3.1, tones: ['#4c6550', '#7d9779', '#b9caa9'], way: 'cord', seed: 8 });
      for (const [a, b] of [[-0.95, -1.5], [-0.62, -1.22], [0.72, -1.72], [1.02, -1.4], [0.3, -2.62], [-0.45, -2.42], [0.55, -0.95]]) ball(x, '#3c4a72', a, b, 0.16, '#c8d2ee', 0.75);
    });
  }],
  // oaks
  ilo: [4.6, 3.1, (x, u) => {
    at(x, -1.25, () => leaf(x, u, { len: 1.9, wide: 1.15, tones: ['#1c3a1c', '#2f5c2a', '#5a8a44'], teeth: [6, 0.13], gloss: true, stem: 0.35 }), -10);
    at(x, 0.05, () => leaf(x, u, { len: 1.6, wide: 0.9, tones: ['#1c3a1c', '#37652e', '#64924a'], gloss: true, stem: 0.3 }), 8);
    at(x, 1.45, () => acorn(x, u, { len: 1.35, wide: 0.56, cup: 0.42, point: 0.22, nut: ['#5a3418', '#9a6430', '#d09a58'], shell: ['#6f5232', '#93744c', '#bf9f72'] }));
  }],
  blu: [4.9, 3.5, (x, u) => {
    at(x, -1.1, () => leaf(x, u, { len: 2.4, wide: 1.45, form: 'wide', tones: ['#3f6361', '#6b908a', '#9dbbb0'], waves: [3.4, 0.17], stem: 0.35 }), -6);
    at(x, 1.35, () => acorn(x, u, { len: 1.25, wide: 0.68, cup: 0.24, nut: ['#6a4420', '#a87238', '#d9a765'], shell: ['#7d6a4c', '#a08a66', '#c9b592'] }));
  }],
  vlo: [6, 4.7, (x, u) => {
    at(x, -1.1, () => lobed(x, u, { len: 3.4, stem: 0.5, tones: OAK, top: [0.76, 0.25, 0.2], lobes: [[0.12, 66, 0.2, 0.12], [0.29, 62, 0.34, 0.145], [0.49, 55, 0.38, 0.15], [0.68, 44, 0.3, 0.14]] }), -4);
    at(x, 1.75, () => acorn(x, u, { len: 1.95, wide: 0.66, cup: 0.27, point: 0.2, nut: ['#6a4018', '#a8702e', '#dcab62'], shell: ['#85714a', '#ab9468', '#d4c092'] }));
  }],
  clo: [5.2, 3.2, (x, u) => {
    at(x, -1.45, () => leaf(x, u, { len: 2.1, wide: 1.15, tones: ['#234223', '#3f6a33', '#6c9450'], teeth: [6, 0.16], stem: 0.3, gloss: true }), -9);
    at(x, 0.05, () => leaf(x, u, { len: 1.9, wide: 0.95, tones: ['#8a7430', '#b09a4a', '#d8c474'], stem: 0.3 }), 8);
    at(x, 1.65, () => acorn(x, u, { len: 1.25, wide: 0.84, cup: 0.36, nut: ['#5f3c1a', '#9c6a30', '#cf9c58'], shell: ['#a67c22', '#cfa23c', '#efcf7a'] }));
  }],
  blo: [6.2, 6.6, (x, u) => {
    at(x, -0.85, () => lobed(x, u, { len: 4.9, stem: 1.1, tones: ['#23431c', '#447430', '#74a04c'], points: true, top: [0.7, 0.32, 0.22], lobes: [[0.14, 68, 0.25, 0.15], [0.34, 60, 0.42, 0.2], [0.58, 48, 0.42, 0.21]] }), -3);
    at(x, 2.2, () => acorn(x, u, { len: 1.35, wide: 0.92, cup: 0.52, nut: ['#5c3818', '#96632c', '#cb9854'], shell: ['#6f4f30', '#96744c', '#c4a074'] }));
  }],
  // other broad leaves
  buc: [8.6, 7.2, (x, u) => {
    at(x, -0.7, () => {
      line(x, '#8a7a3a', Math.max(0.08, 2 / u), [0, 0], [0, -2.6]);
      for (const t of [-104, 104, -56, 56, 0]) placed(x, 0, -2.5, t, () => leaf(x, u, { len: Math.abs(t) > 100 ? 2.6 : 3.8, wide: Math.abs(t) > 100 ? 0.95 : 1.35, form: 'wide', stem: 0.25, veins: 9, tones: ['#2b5128', '#4f8040', '#82ab60'], teeth: [16, 0.05] }));
    });
    at(x, 2.7, () => {
      ball(x, '#6f3a18', 0, -0.86, 0.86, '#ffe2bd', 0.6);
      oval(x, '#d8b98c', 0.2, -0.42, 0.42, 0.24, -0.4);
    });
  }],
  bay: [4.6, 5, (x, u) => {
    at(x, -0.9, () => leaf(x, u, { len: 4.2, wide: 1.05, form: 'lance', stem: 0.3, veins: 8, tones: ['#1d4220', '#3a6b30', '#6d9a4e'], gloss: true }), -7);
    at(x, 0.25, () => leaf(x, u, { len: 3.4, wide: 0.9, form: 'lance', stem: 0.3, veins: 8, tones: ['#1d4220', '#3f7235', '#74a154'], gloss: true }), 9);
    at(x, 1.65, () => {
      line(x, '#b0a04a', Math.max(0.09, 2 / u), [0, -0.95], [0, -1.45]);
      oval(x, '#5f7a34', 0, -0.52, 0.38, 0.52);
      oval(x, '#93a94e', -0.08, -0.56, 0.24, 0.36);
      oval(x, '#c9bf62', 0, -1, 0.16, 0.08);
    });
  }],
  ald: [4.4, 3.9, (x, u) => {
    at(x, -0.8, () => leaf(x, u, { len: 2.7, wide: 1.7, form: 'egg', stem: 0.5, veins: 9, tones: ['#23481f', '#45752f', '#7aa650'], teeth: [22, 0.06] }), -4);
    at(x, 1.15, () => {
      line(x, '#6d5236', Math.max(0.05, 1.4 / u), [0, -1.9], [0.1, -1.3, 0, -0.75]);
      line(x, '#6d5236', Math.max(0.05, 1.4 / u), [0.03, -1.35], [0.4, -1.1]);
      line(x, '#6d5236', Math.max(0.05, 1.4 / u), [0.02, -1.6], [-0.4, -1.3]);
      for (const [a, b, s] of [[0, -0.05, 9], [0.45, -0.42, 3], [-0.45, -0.62, 5]]) at(x, a, () => cone(x, u, { len: 0.52, wide: 0.37, n: 26, body: 'egg', tones: ['#1f130b', '#5a3a22', '#9a7348'], skin: 'shut', hang: true, seed: s }), 0, b);
    });
  }],
  map: [9, 8.6, (x, u) => {
    at(x, -0.9, () => {
      line(x, '#a08a3c', Math.max(0.08, 2 / u), [0, 0], [0.2, -1.2, 0, -2.5]);
      const T = ['#36611f', '#5f9031', '#98bd55'];
      placed(x, 0, -2.2, 0, () =>
        lobed(x, u, { len: 5.9, stem: 0.1, tones: T, points: true, stalk: '#a08a3c', top: [0.08, 0.88, 0.36], lobes: [[0.02, 100, 0.36, 0.17], [0.05, 52, 0.76, 0.32]] }),
      );
    });
    at(x, 3.45, () => {
      for (const s of [-1, 1]) {
        shape(x, s < 0 ? '#d9bd84' : '#c3a367', [[0, -1.9], [s * 0.75, -1.5, s * 0.66, -0.1], [s * 0.42, 0, s * 0.3, -0.2], [s * 0.22, -1.1, 0, -1.6]]);
        line(x, '#9b7c46', Math.max(0.02, 0.7 / u), [s * 0.06, -1.72], [s * 0.5, -1.2, s * 0.5, -0.2]);
        oval(x, '#8d6a3a', s * 0.14, -1.75, 0.2, 0.15, s * 0.6);
      }
    });
  }],
  cot: [6, 5.4, (x, u) => {
    at(x, -0.95, () => leaf(x, u, { len: 3.7, wide: 2.6, form: 'heart', stem: 1.4, veins: 7, tones: ['#204a26', '#437a38', '#7dab58'], stalk: '#a59a52' }), -4);
    at(x, 1.6, () => {
      line(x, '#8a7a4a', Math.max(0.05, 1.4 / u), [0, -4], [0.15, -2, 0, -0.2]);
      const r = rng(4);
      for (let i = 0; i < 11; i++) {
        const b = -3.7 + i * 0.34,
          s = i % 2 ? 1 : -1;
        if (i > 4) for (let k = 0; k < 16; k++) oval(x, k % 3 ? 'rgba(255,255,255,.75)' : 'rgba(214,214,206,.6)', s * 0.2 + (r() - 0.5) * 0.75, b + (r() - 0.5) * 0.55, 0.05 + 0.1 * r(), 0.05 + 0.08 * r());
        oval(x, i > 4 ? '#a98f4e' : '#7c9a45', s * 0.15, b, 0.13, 0.17);
      }
    });
  }],
  dog: [6.4, 5, (x, u) => {
    at(x, -1.35, () => leaf(x, u, { len: 3.9, wide: 2.1, form: 'oval', stem: 0.4, veins: 5, arcs: true, tones: ['#28511f', '#4c8034', '#82ae56'] }), -5);
    at(x, 1.7, () => {
      line(x, '#7a5a3a', Math.max(0.07, 1.6 / u), [0, 0], [0, -1.6]);
      const r = rng(12);
      for (let i = 0; i < 26; i++) {
        const q = r() * TAU,
          d = Math.sqrt(r());
        ball(x, i % 3 ? '#c8321f' : '#a3201a', Math.cos(q) * d * 0.62, -2 + Math.sin(q) * d * 0.55, 0.2, '#ffffff', 0.4);
      }
    });
  }],
  asp: [5, 4, (x, u) => {
    at(x, -1, () => leaf(x, u, { len: 1.95, wide: 1.95, form: 'round', stem: 1.7, veins: 5, teeth: [18, 0.05], tones: ['#3c6a2c', '#6a9a43', '#a2c56b'], stalk: '#c3b45c' }), -7);
    at(x, 0.85, () => leaf(x, u, { len: 1.75, wide: 1.8, form: 'round', stem: 1.5, veins: 5, teeth: [18, 0.05], tones: ['#b07a12', '#e0a81e', '#f6d255'], stalk: '#d2b545' }), 12);
  }],
};

// what the hand holds: one small picture for each kind of leaf
export const ICON = {
  three: [3, 3, (x, u) => bundle(x, u, { n: 3, len: 2.7, tones: ['#3f6426', '#8fae4c'], fan: 24, sheath: 0.5 })],
  five: [3, 3, (x, u) => bundle(x, u, { n: 5, len: 2.7, tones: ['#2f6650', '#86b196'], fan: 34, sheath: 0.4 })],
  two: [3, 3, (x, u) => bundle(x, u, { n: 2, len: 2.7, tones: ['#4c7024', '#a5bb55'], fan: 17, sheath: 0.45 })],
  single: [3, 3, (x, u) => twig(x, u, { len: 2.5, needle: 1.25, tones: ['#2f5a46', '#527f63', '#8fb396'], way: 'flat', step: 0.33 })],
  scales: [3, 3, (x, u) => spray(x, u, { len: 2.7, tones: ['#4a6b20', '#7f9c34', '#c0d06f'], way: 'flat' })],
  oak: [3, 3, (x, u) => lobed(x, u, { len: 2.5, stem: 0.4, tones: OAK, top: [0.72, 0.29, 0.27], lobes: [[0.18, 62, 0.24, 0.17], [0.38, 56, 0.35, 0.21], [0.6, 46, 0.36, 0.22]] })],
  broad: [3, 3, (x, u) => leaf(x, u, { len: 2.4, wide: 1.9, form: 'egg', stem: 0.5, tones: ['#28511f', '#4c8034', '#82ae56'], veins: 5 })],
};

// draw one at the middle of (a, b), b being the table. spec is a list from above
export function lay(x, spec, a, b, u) {
  x.save();
  x.translate(a, b);
  x.scale(u, u);
  spec[2](x, u);
  x.restore();
}
