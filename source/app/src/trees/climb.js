// "Climb from the oaks to the last trees": a mountainside to pull past a walking ranger, from 1,500 to 12,500 feet.
// One pixel sideways is one foot of climbing. The trees that stand there follow the park's own counts.
import { H } from '../chart.js';
import { env, canvas, calm, clamp, rng } from '../kit.js';
import { stamp, sprite, drawn, VARIANTS } from './draw.js';
import { ranger } from './ranger.js';
import { LOW, HIGH, ZONES, zoneAt, PLACES, data, at, nameOf, soft, feet, tenAcres, tallness } from './zones.js';
import { card } from './card.js';
import { Backdrop } from './backdrop.js';
import { ribbon } from './ribbon.js';

const OPENING = 5880, // the height that is shown before anyone starts
  SECONDS = 85, // the length of the whole climb
  SLOPE = 0.1;

// pixels for one foot of a tree, on a picture 545 pixels high. The scale changes slowly with the height, so that
// small trees near the top can still be seen. The ranger, always six feet tall, shows the scale.
const ZOOM = [
  [500, 3.1], [1500, 3], [2600, 2.7], [3600, 2], [4600, 1.72], [5900, 1.5], [7400, 1.75], [8600, 2.2], [9600, 3], [10400, 4.4],
  [11000, 6.4], [11600, 8.6], [13500, 9.4],
];
const between = (list, e) => {
  let i = 0;
  while (i < list.length - 2 && list[i + 1][0] < e) i++;
  const [a, b] = [list[i], list[i + 1]],
    t = clamp((e - a[0]) / (b[0] - a[0]), 0, 1),
    s = t * t * (3 - 2 * t);
  return typeof a[1] === 'number' ? a[1] + (b[1] - a[1]) * t : a[1].map((v, k) => v + (b[1][k] - v) * s);
};
const rgb = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`;
const EARTH = [
  [1500, [201, 168, 92]], [2700, [186, 156, 88]], [3600, [140, 118, 74]], [5200, [128, 98, 66]], [7000, [138, 110, 80]],
  [8200, [166, 146, 116]], [9600, [180, 166, 141]], [10800, [176, 168, 153]], [12500, [158, 154, 147]],
];
const BELOW = [
  [1500, [128, 98, 48]], [3600, [84, 66, 40]], [5200, [70, 52, 36]], [7000, [80, 62, 46]], [8600, [112, 98, 78]],
  [10800, [116, 110, 100]], [12500, [98, 95, 91]],
];
const HAZE = [
  [1500, [199, 205, 190]], [4000, [176, 198, 202]], [7000, [166, 194, 210]], [10000, [164, 194, 218]], [12500, [158, 190, 220]],
];

// ---------- the world: every tree, bush, stone and patch of snow on the way up, the same on every visit
let world = null;
function build() {
  if (world) return world;
  const d = data(),
    r = rng(20261),
    keys = Object.keys(d.land),
    kinds = d.order,
    owed = { open: 0 },
    patches = [];
  // patches of forest: whichever tree has waited longest for its share of the land at this height comes next
  for (let u = 300; u < 13600; ) {
    const wide = 95 + 70 * r(),
      e = clamp(u + wide / 2, LOW, HIGH);
    let trees = 0;
    for (const k of keys) {
      const share = at(d.land[k], e) / 100;
      trees += share;
      owed[k] = (owed[k] || 0) + share;
    }
    owed.open += Math.max(0, 1 - trees);
    const lead = Object.keys(owed).reduce((a, b) => (owed[b] > owed[a] ? b : a));
    owed[lead] -= 1;
    patches.push({ from: u, to: (u += wide), lead });
  }
  const patchAt = u => patches.find(p => u < p.to) || patches.at(-1);
  // which tree stands here: the patch's own tree, or one of those that field crews met at this height
  const choose = (u, own) => {
    const e = clamp(u, LOW, HIGH),
      { lead } = patchAt(u);
    if (lead !== 'open' && (r() < own || e > 10750)) return lead;
    const met = kinds.map(k => (k === 'seq' || k === lead ? 0 : at(d.sp[k].f, e))),
      most = Math.max(...met),
      // strays stay out of the picture, and near the top only whitebark pine is left
      w = met.map((v, i) => (v < most * 0.16 || (e > 10750 && kinds[i] !== 'wbp') ? 0 : v ** 1.25)),
      sum = w.reduce((a, b) => a + b, 0);
    if (!sum) return lead === 'open' ? null : lead;
    let q = r() * sum;
    return kinds[w.findIndex(v => (q -= v) <= 0)];
  };
  const grown = (k, u) => (k === 'wbp' && u > 10650 + 500 * r() ? 'mat' : k);
  const row = (gap, own, thin) => {
    const out = [];
    for (let u = 320; u < 13500; ) {
      const open = patchAt(u).lead === 'open',
        k = open && r() < thin ? null : choose(u, own);
      if (k && !(k === 'wbp' && u > 12060)) {
        const kind = grown(k, u),
          h = tallness(kind, u, r() ** 0.8);
        out.push({ u, k, kind, h, v: Math.floor(r() * VARIANTS), flip: r() < 0.5, near: r() });
        u += gap(kind, h, u) * (0.72 + 0.6 * r());
      } else u += 46 + 40 * r();
    }
    return out;
  };
  const crown = { mat: 4.2, buc: 1.2, blu: 1, ilo: 1.1, vlo: 1.1, clo: 1, blo: 0.8, bay: 0.62, wbp: 0.7, jun: 0.7, gra: 0.55, map: 0.8, dog: 0.8 };
  const room = (k, h, u) => h * between(ZOOM, u) * (crown[k] || 0.25) * 0.62 + 17;
  const front = row(room, 0.52, 0.86),
    back = row((k, h, u) => room(k, h, u) * 0.78, 0.6, 0.8);
  // a grove of giant sequoias, and three small whitebark pines, the highest trees that field crews ever wrote down
  const grove = [5770, 5852, 5925, 6012];
  for (let i = front.length - 1; i >= 0; i--) if (grove.some(g => Math.abs(front[i].u - g) < 34)) front.splice(i, 1);
  grove.forEach((u, i) =>
    front.push({ u, k: 'seq', kind: 'seq', h: [224, 262, 238, 210][i], v: i % 3, flip: i % 2 === 0, near: [0.2, 0.7, 0.35, 0.8][i] }),
  );
  [11988, 12002, 12019].forEach((u, i) =>
    front.push({ u, k: 'wbp', kind: 'mat', h: [2.6, 3.6, 2.2][i], small: true, v: i, flip: i === 1, near: 0.55 + i * 0.12 }),
  );
  // every kind of tree shows itself at least once, at its usual height; pinyon on dry ground, far from the big trees
  for (const k of kinds) {
    if (front.some(t => t.k === k)) continue;
    const mid = k === 'pin' ? 6420 : d.sp[k].q[3],
      t = front
        .filter(q => !['seq', 'wbp'].includes(q.k) && front.filter(s => s.k === q.k).length > 2)
        .reduce((a, b) => (Math.abs(b.u - mid) < Math.abs(a.u - mid) ? b : a));
    Object.assign(t, { k, kind: k, h: tallness(k, mid, 0.85) });
  }
  front.sort((a, b) => a.near - b.near);
  back.sort((a, b) => a.near - b.near);
  // the far hillside
  const far = [];
  for (let u = 0; u < 13900; u += 8 + 9 * r()) {
    if (patchAt(u).lead === 'open' && r() < 0.86) continue;
    const k = choose(u, 0.72);
    if (!k || (k === 'wbp' && u > 11300)) continue;
    const kind = grown(k, u);
    far.push({ u, kind, h: tallness(kind, u, r()), v: Math.floor(r() * 2), flip: r() < 0.5, near: r() });
  }
  far.sort((a, b) => a.near - b.near);
  // The few conifers that stray down into the oak woodland would tower over it, and so would the last lodgepoles over the
  // small trees near tree line. The usual tree of that height stands in for them.
  for (const t of [...front, ...back, ...far]) {
    const k =
      t.u < 2500 && ['pon', 'ced', 'dfi', 'sug', 'wfi'].includes(t.kind) ? 'gra' : t.u > 10750 && t.kind === 'lod' ? 'wbp' : null;
    if (k) Object.assign(t, { k, kind: k, h: tallness(k, t.u, 0.6) });
  }
  // what lies on the ground
  const things = [];
  const put = (type, u, more) => things.push({ type, u, near: r(), s: r(), t: r(), ...more });
  for (let u = 320; u < 13500; u += 7) {
    const e = u,
      grass = clamp((3900 - e) / 1500, 0, 1) + clamp((e - 7900) / 900, 0, 0.5) * clamp((10600 - e) / 900, 0, 1),
      brush = clamp(1 - Math.abs(e - 5200) / 3600, 0, 1),
      stone = clamp((e - 6000) / 4200, 0.05, 1),
      snow = clamp((e - 7300) / 5200, 0, 0.62);
    if (r() < grass) put('grass', u + 7 * r(), { gold: e < 3600 });
    if (r() < brush * 0.32) put('bush', u);
    if (r() < stone * 0.42) put('stone', u);
    if (r() < snow * 0.17) put('snow', u);
    if (e > 3000 && e < 8800 && r() < 0.16) put('cone', u);
    if (e > 4000 && e < 9500 && r() < 0.012) put('log', u);
    if (r() < (e < 3000 ? 0.12 : e > 8300 && e < 11800 ? 0.16 : 0.035)) put('flower', u);
  }
  things.sort((a, b) => a.near - b.near);
  return (world = { patches, front, back, far, things });
}

// ---------- the ground
const bump = u => 4.5 * Math.sin(u / 91) + 2.6 * Math.sin(u / 37 + 1) + 1.4 * Math.sin(u / 17 + 2);
const FLOWERS = [
  [2900, ['#e8892b', '#7a5fb0', '#e7c93c']],
  [8000, ['#d8452f', '#f2f0e6', '#8b6fc0']],
  [Infinity, ['#d65f9a', '#e9d25a', '#8d86d8', '#f4f2ec']], // a wide window shows ground beyond the highest climb
];
function thing(x, t, a, b, z) {
  const s = 0.6 + 0.8 * t.s;
  switch (t.type) {
    case 'grass': {
      x.strokeStyle = t.gold ? (t.t < 0.5 ? '#d9bd6d' : '#a98638') : t.t < 0.5 ? '#9aa761' : '#6f8447';
      x.lineWidth = 1.2;
      x.beginPath();
      for (let i = -3; i <= 3; i++) {
        x.moveTo(a + i * 1.6, b);
        x.lineTo(a + i * 3.1 * s + 2, b - (9 + (i % 2) * 3) * s);
      }
      return x.stroke();
    }
    case 'bush': {
      const w = clamp(4.2 * z * s, 5, 26);
      for (const [dx, dy, q, c] of [
        [0, 0, 1, '#3f5a30'],
        [-0.45, -0.1, 0.62, '#587842'],
        [0.35, -0.22, 0.6, '#6c8e50'],
      ]) {
        x.fillStyle = c;
        x.beginPath();
        x.ellipse(a + dx * w, b - w * 0.42 + dy * w, w * q, w * q * 0.56, 0, 0, 7);
        x.fill();
      }
      return;
    }
    case 'stone': {
      const w = 7 + 22 * t.s ** 2.4;
      x.fillStyle = '#8f8a82';
      x.beginPath();
      x.moveTo(a - w, b + 2);
      x.lineTo(a - w * 0.72, b - w * 0.5);
      x.lineTo(a - w * 0.1, b - w * (0.62 + 0.2 * t.t));
      x.lineTo(a + w * 0.68, b - w * 0.42);
      x.lineTo(a + w, b + 2);
      x.fill();
      x.fillStyle = '#d3cec4';
      x.beginPath();
      x.moveTo(a - w * 0.72, b - w * 0.5);
      x.lineTo(a - w * 0.1, b - w * (0.62 + 0.2 * t.t));
      x.lineTo(a + w * 0.68, b - w * 0.42);
      x.lineTo(a + w * 0.1, b - w * 0.22);
      x.fill();
      return;
    }
    case 'snow': {
      const w = 26 + 70 * t.s;
      x.fillStyle = 'rgba(120,150,180,.5)';
      x.beginPath();
      x.ellipse(a, b + 2, w, 5 + 4 * t.t, -0.09, 0, 7);
      x.fill();
      x.fillStyle = '#f7fafc';
      x.beginPath();
      x.ellipse(a, b, w, 4.5 + 4 * t.t, -0.09, 0, 7);
      x.fill();
      return;
    }
    case 'cone':
      x.fillStyle = t.t < 0.5 ? '#6b472b' : '#4d3220';
      x.beginPath();
      x.ellipse(a, b, 3.4, 1.9, t.t * 3, 0, 7);
      return x.fill();
    case 'log': {
      const w = 30 + 40 * t.s;
      x.strokeStyle = '#5d4835';
      x.lineCap = 'round';
      x.lineWidth = 8;
      x.beginPath();
      x.moveTo(a - w, b + 1);
      x.lineTo(a + w, b - 4 - 5 * t.t);
      x.stroke();
      x.strokeStyle = '#90745a';
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(a - w, b - 1.5);
      x.lineTo(a + w, b - 6.5 - 5 * t.t);
      return x.stroke();
    }
    default: {
      const colors = FLOWERS.find(f => t.u < f[0])[1];
      x.fillStyle = colors[Math.floor(t.t * colors.length)];
      for (let i = 0; i < 5; i++) {
        x.beginPath();
        x.arc(a + Math.sin(i * 2.4 + t.s * 9) * 9, b - 3 - (i % 3) * 2.6, 1.9, 0, 7);
        x.fill();
      }
    }
  }
}

// ---------- the scene
export function climb() {
  const { A } = env,
    W0 = build(),
    behind = new Backdrop(() => closing || parts.g.redraw()),
    parts = {};
  let e = OPENING, // the height of the ranger
    goal = null, // where a tap on the ribbon sends them
    playing = false,
    touched = false,
    way = 1,
    steps = 0,
    shown = '',
    last = 0,
    hits = [], // trees that can be tapped: [left, top, right, bottom, key, middle, top, tree, whether it is small and stands behind]
    picked = null,
    closing = false;

  A.pane(host => {
    host.classList.add('climb');
    parts.host = host;
    parts.big = H('button', { type: 'button', class: 'filmplay' }, host, 'Start the climb');
    parts.hint = H('p', { class: 'filmhint' }, host, 'Or pull the mountain. Tap a tree.');
    const g = (parts.g = canvas(host, draw, { 'aria-label': 'A mountainside with the trees that grow at each height' }));
    host.prepend(g.cv);
    g.cv.classList.add('pull');
    parts.big.addEventListener('click', () => {
      set(LOW);
      play(true);
    });
    let from = null,
      far = 0;
    g.cv.addEventListener('pointerdown', ev => {
      from = [ev.clientX, e, ev.pointerId];
      far = 0;
      goal = null;
      play(false);
    });
    g.cv.addEventListener('pointermove', ev => {
      if (!from) {
        const [a, b] = g.pos(ev);
        g.cv.style.cursor = find(a, b) ? 'pointer' : '';
        return;
      }
      const dx = ev.clientX - from[0];
      far = Math.max(far, Math.abs(dx));
      if (far < 5) return;
      if (!g.cv.hasPointerCapture(from[2])) g.cv.setPointerCapture(from[2]);
      set(from[1] - dx);
    });
    g.cv.addEventListener('pointerup', ev => {
      if (from && far < 5) {
        const [a, b] = g.pos(ev);
        pick(find(a, b));
      }
      from = null;
    });
    g.cv.addEventListener('pointercancel', () => (from = null));
  }, 'game film');
  controls();
  text();
  // draw the other trees while the reader looks at the first picture
  const waiting = data()
    .order.concat('mat')
    .flatMap(k => [0, 1, 2].map(v => [k, v]))
    .sort((a, b) => a[1] - b[1]);
  const warm = () => {
    if (closing) return;
    const end = performance.now() + 9;
    while (waiting.length && performance.now() < end) sprite(...waiting.shift());
    if (waiting.length) setTimeout(warm, playing ? 60 : 24);
    else {
      parts.over = parts.size = null;
      parts.g.redraw();
    }
  };
  setTimeout(warm, 500);
  A.on(() => (closing = true));

  function find(a, b) {
    for (let i = hits.length - 1; i >= 0; i--) {
      const q = hits[i];
      if (a > q[0] && a < q[2] && b > q[1] && b < q[3]) return q[4];
    }
    return null;
  }
  function pick(k) {
    picked = k;
    if (k) touch();
    card(parts.host, k, () => pick(null));
    parts.g.redraw();
  }

  // ---------- one picture
  function move(now) {
    const dt = Math.min(0.1, (now - last) / 1000 || 0),
      before = e;
    last = now;
    if (playing) {
      e = Math.min(HIGH, e + (dt * (HIGH - LOW)) / SECONDS);
      if (e >= HIGH) play(false);
    } else if (goal != null) {
      const left = goal - e;
      e = Math.abs(left) < 2 || calm() ? goal : e + left * Math.min(1, dt * 5);
      if (e === goal) goal = null;
    }
    if (e !== before) {
      way = e > before ? 1 : -1;
      steps += clamp(Math.abs(e - before) / 26, 0, 0.5);
      text();
    }
    if (!playing && goal == null) parts.g.stop();
  }
  function draw(x, W, Hh) {
    if (!W || !Hh) return;
    if (parts.size !== W + 'x' + Hh) {
      parts.size = W + 'x' + Hh;
      measure();
    }
    move(performance.now());
    const q = clamp(Hh / 545, 0.55, 1.7),
      slope = Math.min(SLOPE, 96 / W),
      cx = W / 2,
      ruler = 50, // the band with the heights at the bottom
      base = Hh - ruler - clamp(Hh * 0.075, 26, 60) - (W * slope) / 2,
      X = u => cx + u - e,
      G = u => base - (u - e) * slope + bump(u),
      seen = (t, pad) => t.u > e - cx - pad && t.u < e + cx + pad,
      z = u => between(ZOOM, u) * q,
      air = between(HAZE, e),
      dpr = x.getTransform().a,
      kindAt = (t, v = t.v) => (drawn(t.kind, v) ? v : 0);
    const chart = panel(W);
    behind.draw(x, W, Hh, e, base, air, W < 760 ? Math.max(parts.under, chart.top + chart.high) : 0);

    // the far hillside moves at half the speed
    const half = 0.5,
      far = u => cx + (u - e) * half,
      farG = u => base - 26 * q - (u - e) * half * slope * 1.5 + 9 * Math.sin(u / 160) + 5 * Math.sin(u / 71),
      reach = cx / half + 60;
    const veil = rgb(air, 0.5);
    for (const t of W0.far) {
      if (t.u < e - reach || t.u > e + reach) continue;
      stamp(x, t.kind, far(t.u), farG(t.u) + 6 + t.near * 16, t.h * z(t.u) * 0.42, { v: 0, flip: t.flip, haze: hazeOf(e), dpr });
    }
    x.fillStyle = rgb(between(EARTH, e).map((c, i) => c * 0.62 + air[i] * 0.38));
    x.beginPath();
    x.moveTo(0, Hh);
    for (let a = 0; a <= W + 12; a += 12) x.lineTo(a, farG(e + (a - cx) / half) + 13);
    x.lineTo(W, Hh);
    x.fill();
    x.fillStyle = veil;
    x.globalAlpha = 0.35;
    x.fillRect(0, 0, W, Hh);
    x.globalAlpha = 1;

    // trees behind the crest of the slope
    hits = [];
    for (const t of W0.back) {
      if (!seen(t, 260)) continue;
      const h = t.h * z(t.u) * 0.86,
        a = X(t.u),
        b = G(t.u) + 3;
      stamp(x, t.kind, a, b, h, { v: kindAt(t), flip: t.flip, haze: hazeOf(e, true), dpr });
      if (a > 0 && a < W && h > 34) hits.push([a - h * 0.14 - 6, b - h, a + h * 0.14 + 6, b, t.k, a, b - h, t, h < Hh * 0.3]);
    }
    // the slope itself
    const fill = x.createLinearGradient(0, base - 30, 0, Hh);
    fill.addColorStop(0, rgb(between(EARTH, e)));
    fill.addColorStop(1, rgb(between(BELOW, e)));
    x.fillStyle = fill;
    x.beginPath();
    x.moveTo(0, Hh);
    for (let a = 0; a <= W + 8; a += 8) x.lineTo(a, G(e + a - cx));
    x.lineTo(W, Hh);
    x.fill();
    const deep = clamp(Hh * 0.075, 26, 60) + 8,
      onGround = t => G(t.u) + 5 + t.near * deep;
    for (const t of W0.things) if (seen(t, 110)) thing(x, t, X(t.u), onGround(t), z(t.u));
    // shadows, then the trees in front
    const here = W0.front.filter(t => seen(t, 260));
    x.fillStyle = 'rgba(22,30,24,.24)';
    for (const t of here) {
      const h = t.h * z(t.u);
      x.beginPath();
      x.ellipse(X(t.u) + h * 0.09, onGround(t), h * (t.kind === 'mat' ? 2 : 0.2) + 6, 3 + h * 0.012, 0, 0, 7);
      x.fill();
    }
    for (const t of here) {
      const h = t.h * z(t.u),
        a = X(t.u),
        b = onGround(t),
        w = h * (t.kind === 'mat' ? 2.1 : ['blu', 'ilo', 'vlo', 'clo', 'buc'].includes(t.k) ? 0.45 : 0.17) + 8;
      if (t.small) {
        x.save();
        x.translate(a, b);
        x.scale(0.4, 1);
        stamp(x, 'mat', 0, 0, h, { v: t.v, flip: t.flip, dpr });
        x.restore();
      } else stamp(x, t.kind, a, b, h, { v: kindAt(t), flip: t.flip, dpr });
      if (a > -w && a < W + w) hits.push([a - w, b - Math.max(h, 34), a + w, b + 8, t.k, a, b - h, t]);
    }
    const tall = 6 * z(e),
      foot = G(e) + 5 + deep * 0.92;
    x.fillStyle = 'rgba(22,30,24,.3)';
    x.beginPath();
    x.ellipse(cx + tall * 0.1, foot, tall * 0.3 + 2, 2 + tall * 0.04, 0, 0, 7);
    x.fill();
    ranger(x, cx, foot, tall, steps, way);
    labels(x, W, Hh, foot, tall, chart);
    mountains(x, W, chart);
    scale(x, W, Hh, ruler);
    acres(x, chart);
  }

  // names over the trees
  function pill(x, words, a, b, on) {
    x.font = "600 16px 'Source Sans 3',sans-serif";
    const w = x.measureText(words).width + 16;
    x.fillStyle = on ? '#c2700f' : 'rgba(14,24,24,.74)';
    x.beginPath();
    x.roundRect(a - w / 2, b - 12, w, 24, 7);
    x.fill();
    x.fillStyle = '#fff';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(words, a, b + 1);
  }
  // what lies over the picture. The names of the trees keep clear of it.
  function covered(W, Hh) {
    const now = [W, Hh, touched].join();
    if (parts.over?.now !== now) {
      const o = parts.g.cv.getBoundingClientRect();
      parts.over = {
        now,
        boxes: [parts.big, parts.hint, document.querySelector('#tblbtn')]
          .filter(q => q?.offsetParent)
          .map(q => q.getBoundingClientRect())
          .map(q => [q.left - o.left - 4, q.top - o.top - 4, q.right - o.left + 4, q.bottom - o.top + 4]),
      };
    }
    return parts.over.boxes;
  }
  function labels(x, W, Hh, foot, tall, chart) {
    const top = W < 700 ? parts.under + 90 : 104,
      taken = [...covered(W, Hh), seenFrom(x, chart)],
      free = b => taken.every(t => b[2] < t[0] || b[0] > t[2] || b[3] < t[1] || b[1] > t[3]),
      named = new Set();
    x.font = "600 16px 'Source Sans 3',sans-serif";
    taken.push(tall < 34 ? [W / 2 - 62, foot - tall - 34, W / 2 + 62, foot] : [W / 2 - tall * 0.3, foot - tall, W / 2 + tall * 0.3, foot]);
    // the ten-acre panel stays clear
    if (W >= 700) taken.push([W - 352, 0, W, 124]);
    // the picked tree first, then the trees in front, and those near the ranger before the others
    const list = [...hits].sort(
      (a, b) =>
        (b[4] === picked) - (a[4] === picked) || !!a[8] - !!b[8] || Math.abs(a[5] - W / 2) - Math.abs(b[5] - W / 2),
    );
    for (const h of list) {
      const k = h[4];
      if (named.has(k) || named.size > W / 130) continue;
      const name = nameOf(k),
        w = x.measureText(name).width / 2 + 9,
        a = clamp(h[5], w + 4, W - w - 4);
      if (Math.abs(a - h[5]) > 46) continue;
      const b = Math.max(h[6] - 15, top);
      for (const y of [b, b + 27, b + 54, b + 81, b - 27, b - 54]) {
        const box = [a - w, y - 14, a + w, y + 14];
        if (!free(box) || y > h[3] - 20 || y < top) continue;
        if (y < h[6] - 4) {
          x.strokeStyle = 'rgba(14,24,24,.6)';
          x.lineWidth = 1.4;
          x.beginPath();
          x.moveTo(h[5], y + 11);
          x.lineTo(h[5], h[6]);
          x.stroke();
        }
        pill(x, name, a, y, k === picked);
        taken.push(box);
        named.add(k);
        break;
      }
    }
    parts.taken = taken;
    if (tall < 34) {
      x.strokeStyle = '#fff';
      x.lineWidth = 1.6;
      x.beginPath();
      x.moveTo(W / 2, foot - tall - 4);
      x.lineTo(W / 2, foot - tall - 12);
      x.stroke();
      pill(x, '6-foot ranger', W / 2, foot - tall - 22);
    }
  }
  // white words on the view itself
  function onView(x, words, a, b, clear, align) {
    x.globalAlpha = clear;
    x.font = "600 15px 'Source Sans 3',sans-serif";
    x.textAlign = align;
    x.textBaseline = 'middle';
    x.shadowColor = '#12303f';
    x.shadowBlur = 5 * x.getTransform().a;
    x.fillStyle = '#fff';
    for (let i = 0; i < 3; i++) x.fillText(words, a, b);
    x.shadowBlur = 0;
    x.globalAlpha = 1;
  }
  // which place this view is seen from. Gives back the room that the words take.
  function seenFrom(x, chart) {
    const a = chart.small ? 14 : 22,
      b = (chart.small ? chart.top + chart.high : parts.under) + 12;
    // while one view fades into the next, only the clearer one is named
    behind.from.forEach(([name, clear]) => clear > 0.5 && onView(x, 'View from ' + name, a, b, clear * 2 - 1, 'left'));
    return [0, b - 12, 210, b + 12];
  }
  // the names of the mountains. They fade where a tree or another name comes near.
  function mountains(x, W, chart) {
    const texts = [
        [0, 0, parts.beside, parts.under],
        [chart.left - 4, 0, chart.left + chart.wide + 4, chart.top + chart.high + 4],
      ],
      // a crown may touch a name, but not stand in the middle of it
      others = [...hits.map(q => [q[5] - (q[2] - q[0]) / 4, q[1], q[5] + (q[2] - q[0]) / 4, q[3]]), ...parts.taken],
      apart = (p, q) => Math.max(q[0] - p[2], p[0] - q[2], q[1] - p[3], p[1] - q[3]);
    x.font = "600 15px 'Source Sans 3',sans-serif";
    for (const [name, a, b, clear] of behind.peaks) {
      const w = x.measureText(name).width + 6;
      let box = [a - w / 2, b - 27, a + w / 2, b + 2];
      // beside the top where the headline is in the way
      const beside = texts.some(t => apart(box, t) < 0),
        c = Math.max(b - 5, parts.under + 8);
      if (beside) box = [a + 6, c - 10, a + 12 + w, c + 10];
      const room = Math.min(box[0], W - box[2], box[1], ...others.map(q => apart(box, q)));
      if (room <= 0 || c > b + 12 || (beside && texts.some(t => apart(box, t) < -4))) continue;
      const near = clear * clamp(room / 8, 0, 1);
      if (beside) onView(x, name, a + 12, c, near, 'left');
      else {
        onView(x, name, a, b - 17, near, 'center');
        x.globalAlpha = near;
        x.fillRect(a - 0.75, b - 8, 1.5, 7);
        x.globalAlpha = 1;
      }
    }
  }
  // the band with the heights, like a measuring tape under the ranger's boots
  function scale(x, W, Hh, h) {
    const y = Hh - h;
    x.fillStyle = 'rgba(13,21,20,.86)';
    x.fillRect(0, y, W, h);
    x.fillStyle = zoneAt(e).color;
    for (const zone of ZONES) {
      const a = Math.max(0, W / 2 + zone.from - e),
        b = Math.min(W, W / 2 + (zone.id === 'alpine' ? 20000 : zone.to) - e);
      if (zone.id === 'foothill' && a > 0) x.fillRect(0, y, a, 5);
      x.fillStyle = zone.color;
      if (b > a) x.fillRect(a, y, b - a, 5);
    }
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';
    x.strokeStyle = 'rgba(255,255,255,.6)';
    x.lineWidth = 1.2;
    x.beginPath();
    for (let v = Math.ceil((e - W / 2 - 60) / 100) * 100; v < e + W / 2 + 60; v += 100) {
      if (v < LOW - 200 || v > HIGH + 600) continue;
      const a = W / 2 + v - e,
        big = v % 500 === 0;
      x.moveTo(a, y + 5);
      x.lineTo(a, y + (big ? 13 : 9));
      if (big) {
        x.font = "600 15px 'Source Sans 3',sans-serif";
        x.fillStyle = '#e9efec';
        x.fillText(feet(v) + ' ft', a, y + 27);
      }
    }
    x.stroke();
    x.font = "650 15.5px 'National Park','Source Sans 3',sans-serif";
    x.textAlign = 'left';
    x.fillStyle = '#ffd27a';
    for (const [name, v] of PLACES) {
      const a = W / 2 + v - e;
      if (a < -180 || a > W + 6) continue;
      x.beginPath();
      x.moveTo(a, y + 32);
      x.lineTo(a - 5, y + 39);
      x.lineTo(a + 5, y + 39);
      x.fill();
      x.fillText(name, a + 9, y + 44);
    }
    x.fillStyle = '#fff';
    x.beginPath();
    x.moveTo(W / 2, y + 8);
    x.lineTo(W / 2 - 8, y - 5);
    x.lineTo(W / 2 + 8, y - 5);
    x.fill();
  }
  // what leads on ten average acres at this height
  function panel(W) {
    const small = W < 620,
      wide = small ? W - 16 : 340;
    return { small, wide, left: small ? 8 : W - wide - 10, top: small ? parts.under : 10, high: small ? 70 : 104 };
  }
  function acres(x, { small, wide: w, left, top, high }) {
    const rows = tenAcres(e),
      tall = 38,
      step = (w - 22) / 10;
    x.fillStyle = 'rgba(14,24,24,.76)';
    x.beginPath();
    x.roundRect(left, top, w, high, 10);
    x.fill();
    x.textAlign = 'left';
    x.textBaseline = 'alphabetic';
    x.fillStyle = '#fff';
    x.font = "650 15.5px 'National Park','Source Sans 3',sans-serif";
    x.fillText('Of every 10 acres at this height', left + 12, top + 20);
    let i = 0;
    for (const [k, n] of rows)
      for (let j = 0; j < n; j++, i++) {
        const a = left + 11 + step * (i + 0.5),
          b = top + 63;
        if (k === 'open') {
          x.fillStyle = 'rgba(255,255,255,.16)';
          x.beginPath();
          x.roundRect(a - step * 0.36, b - 9, step * 0.72, 8, 4);
          x.fill();
        } else {
          const wide = ['blu', 'ilo', 'clo', 'wbp', 'blo', 'jun'].includes(k);
          stamp(x, k === 'wbp' && e > 10900 ? 'mat' : k, a, b, k === 'wbp' && e > 10900 ? 8 : wide ? tall * 0.68 : tall, { v: j % 2, dpr: 2 });
        }
      }
    if (small) return;
    x.fillStyle = '#e4ebe8';
    x.font = "500 15px 'Source Sans 3',sans-serif";
    const words = rows.map(([k, n]) => `${n} ${k === 'open' ? 'open' : soft(k).replace(/^(California|Sierra) /, '')}`);
    let line = '',
      y = top + 81;
    words.forEach((t, j) => {
      const next = line ? line + ', ' + t : t;
      if (x.measureText(next).width > w - 22 && line) {
        x.fillText(line + ',', left + 12, y);
        y += 17;
        line = t;
      } else line = next;
      if (j === words.length - 1) x.fillText(line, left + 12, y);
    });
  }

  // ---------- controls
  function set(v) {
    touch();
    e = clamp(v, LOW, HIGH);
    steps += 0.25;
    text();
    parts.g.redraw();
  }
  function run(v) {
    touch();
    goal = clamp(v, LOW, HIGH);
    last = performance.now();
    if (calm()) return set(goal), (goal = null);
    parts.g.run();
  }
  function touch() {
    if (touched) return;
    touched = true;
    parts.big.remove();
    parts.hint.remove();
  }
  function play(on) {
    if (on) touch();
    playing = on;
    parts.play.textContent = on ? 'Pause' : 'Climb';
    if (!on) return;
    goal = null;
    if (e >= HIGH) e = LOW;
    last = performance.now();
    parts.g.run();
  }
  function controls() {
    const ctl = A.btn('Climb', () => play(!playing), true).parentNode;
    parts.play = ctl.lastChild;
    const jump = by => {
      const i = ZONES.indexOf(zoneAt(goal ?? e)),
        z = ZONES[clamp(i + by, 0, ZONES.length - 1)];
      play(false);
      run((z.from + z.to) / 2 + (z.id === 'alpine' ? -150 : 0));
    };
    A.btn('Zone below', () => jump(-1));
    A.btn('Zone above', () => jump(1));
    parts.ribbon = ribbon(ctl, v => {
      play(false);
      Math.abs(v - e) > 700 ? run(v) : set(v);
    });
    parts.words = H('div', { class: 'filmt zonet' }, ctl);
    ZONES.forEach(z => {
      const d = H('div', { 'data-c': z.id }, parts.words);
      H('p', {}, d, z.text);
      H('p', { class: 'dim' }, d, z.more);
    });
    const d = data();
    A.table(
      ['Elevation, feet', ...Object.keys(d.land).map(k => nameOf(k) + ', %'), 'No forest, %'],
      d.land.pon.map((_, i) => {
        const v = Object.values(d.land).map(l => l[i]);
        return [feet(d.b[0] + i * d.b[1]), ...v, Math.max(0, Math.round((100 - v.reduce((a, b) => a + b, 0)) * 10) / 10)];
      }),
    );
    A.note('Drawn from 711 field plots (1988 to 1999), the park’s 1997 map and, for the mountains, USGS elevations.');
  }
  function text() {
    const z = zoneAt(e),
      high = Math.round(e / 10) * 10,
      cooler = Math.round(((e - 2000) * 3.5) / 1000);
    parts.ribbon.show(e, goal != null);
    A.read(
      `${feet(high)} feet`,
      z.name + (cooler > 1 ? `, about ${cooler}°F cooler than El Portal` : ', about as warm as El Portal'),
    );
    measure();
    if (shown !== z.id)
      [...parts.words.children].forEach(q => q.classList.toggle('on', q.dataset.c === z.id));
    shown = z.id;
  }
  // how far down and across the headline reaches
  function measure() {
    const head = document.querySelector('#read');
    parts.under = head.offsetTop + head.offsetHeight + 6;
    parts.beside = head.offsetLeft + head.offsetWidth + 6;
  }
}
// the color of the air, in steps, because every step keeps its own copies of the trees
function hazeOf(e, near) {
  const c = between(HAZE, [2500, 5500, 8500, 11200].reduce((a, b) => (Math.abs(b - e) < Math.abs(a - e) ? b : a)));
  return rgb(c, near ? 0.2 : 0.5);
}
