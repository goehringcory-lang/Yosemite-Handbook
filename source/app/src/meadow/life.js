// “Life in a meadow”: a wetland cut open, with everything in it at its true size. A button flies to each layer.
// The pictures are 3D renderings (scripts/meadow/). All of them were taken from the same spot, only with a longer lens, so
// that they fit into one another without a seam. d_meadowpics.json holds
//   dry, wet    the whole picture, and its lower part once more with wet ground
//   close       a sharp picture for each layer: u (the picture), x, z (its middle), w (its width), all in meters
//   bugs        where the small animals sit in their picture, as parts of its width and height
// A place in the picture is x meters to the right of its middle and z meters above the ground at the cut.
import { H, fmt } from '../chart.js';
import { LZ, img } from '../data.js';
import { alive, calm, canvas, clamp, covered, headRoom, meets, words } from '../kit.js';
import { A } from '../tool.js';
import { el } from '../picture.js';
import { inches } from './common.js';
import { showCores } from './cores.js';
import { WORDS, caught, countOf } from './life_text.js';

export const WIDE = 7.6,
  TOP = 1.7,
  TALL = 3.04;
const LOW = TOP - TALL, // the lower edge of the picture
  WELL = { fen: -1.55, meadow: 1.18 }, // where the two wells stand
  GROUND = { fen: 0.015, meadow: -0.001 }, // how high the ground is there
  WET_FROM = 0.565, // the wet picture begins here, as a part of the height
  GLASS = 'rgba(11, 18, 14, 0.70)',
  WHITE = '#fff',
  PALE = '#d5e2d0',
  BLUE = '#9fe0ff';
const below = cm =>
  cm == null ? 'dry' : cm < 0 ? 'above the ground' : cm < 2 ? 'at the surface' : `${inches(cm)} inches down`;

// see: how wide and how high the part is that has to be in sight, round the place `at`.
// spot: what the button in the whole picture points to. pill: where the button stands.
// slim: the same on a phone, which shows only a part of the meadow
export const LAYERS = [
  {
    id: 'water',
    name: 'Water',
    sub: 'read at two wells',
    at: [-0.185, -0.36],
    see: [3.1, 1.8],
    spot: [-0.55, -0.3],
    pill: [-0.5, -0.78],
    slim: { spot: [1.75, -0.6], pill: [1.62, -0.98] },
  },
  {
    id: 'soil',
    name: 'Soil',
    sub: '21 cores',
    at: [-0.185, -0.36],
    see: [3.1, 1.8],
    spot: [-2.5, -0.62],
    pill: [-2.75, -0.95],
    slim: { spot: [2.3, -0.42], pill: [2.42, -0.75] },
  },
  {
    id: 'plants',
    name: 'Plants',
    sub: '205 kinds',
    at: [0.1, 0.16],
    see: [0.5, 0.5],
    spot: [-2.2, 0.16],
    pill: [-2.25, 0.56],
    slim: { spot: [1.72, 0.16], pill: [1.5, 0.5] },
  },
  {
    id: 'insects',
    name: 'Insects',
    sub: '19,005 counted',
    spot: [-0.55, 0.2],
    pill: [-0.42, 0.72],
    slim: { spot: [2.85, 0.24], pill: [3.2, 0.5] },
  },
  {
    id: 'voles',
    name: 'Voles',
    sub: 'trails in the grass',
    at: [0.77, 0],
    see: [0.34, 0.27],
    spot: [0.8, 0.06],
    pill: [0.42, -0.42],
    slim: { spot: [0.92, 0.02], pill: [0.97, -0.38] },
  },
  {
    id: 'gophers',
    name: 'Gophers',
    sub: 'at the forest edge',
    at: [3.1, -0.08],
    see: [0.5, 0.33],
    spot: [3.13, -0.2],
    pill: [2.95, -0.62],
    slim: { spot: [3.13, -0.2], pill: [3.2, -0.58] },
  },
  {
    id: 'owl',
    name: 'Owl',
    sub: 'listening',
    at: [1.95, 0.93], // left of the owl, so that it stands clear of the headline
    see: [0.62, 0.62],
    spot: [2.37, 1.03],
    pill: [3.05, 0.95],
    slim: { at: [2.26, 0.94], spot: [2.37, 1.03], pill: [3.2, 1.0] },
  },
];

// where each layer goes deeper: the words on the button, and the picture that it opens
const cores = look => () => {
  showCores(look);
  A.go('meadows.3');
};
const DEEPER = {
  water: ['Water in all 21 wells', cores('water')],
  soil: ['All 21 soil cores', cores('soil')],
  plants: ['See 188 square meters', () => A.go('meadows.4')],
  insects: ['See the whole catch', () => A.go('meadows.2')],
  voles: ['More on the owl’s prey', () => A.go('owl.2')],
  gophers: ['More on the owl’s prey', () => A.go('owl.2')],
  owl: ['More on great gray owls', () => A.go('owl')],
};

// ---------- the flight from one part of the picture to another: out far enough to see both, and in again
// (Van Wijk and Nuij 2003, “Smooth and efficient zooming and panning”). A view is [x, z, width]
const RHO = 1.35;
function flight([ax, az, aw], [bx, bz, bw]) {
  const dx = bx - ax,
    dz = bz - az,
    d2 = dx * dx + dz * dz,
    r2 = RHO * RHO;
  if (d2 < 1e-9) {
    const S = Math.log(bw / aw) / RHO;
    return { long: Math.abs(S), at: t => [ax + t * dx, az + t * dz, aw * Math.exp(RHO * t * S)] };
  }
  const d1 = Math.sqrt(d2),
    b0 = (bw * bw - aw * aw + r2 * r2 * d2) / (2 * aw * r2 * d1),
    b1 = (bw * bw - aw * aw - r2 * r2 * d2) / (2 * bw * r2 * d1),
    r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0),
    r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1),
    S = (r1 - r0) / RHO;
  return {
    long: Math.abs(S),
    at(t) {
      const s = t * S,
        c0 = Math.cosh(r0),
        u = (aw / (r2 * d1)) * (c0 * Math.tanh(RHO * s + r0) - Math.sinh(r0));
      return [ax + u * dx, az + u * dz, (aw * c0) / Math.cosh(RHO * s + r0)];
    },
  };
}
const ease = t => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const between = (v, a, b) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

let view = 'all',
  visit = 1; // July 2016
// opens the picture at one layer
export function openLayer(id) {
  view = id;
  A.go('meadows');
}

export function life() {
  const here = alive(),
    D = LZ('meadow'),
    P = LZ('meadowpics'),
    art = {},
    spots = {},
    goal = () => [D.pair.fen[visit], D.pair.meadow[visit]];
  let g,
    cam = null, // what the canvas shows now
    fly = null, // { path, t0, ms } while it moves
    came = 0, // when it arrived
    pan = null, // on a narrow screen: the middle of the whole picture
    level = goal(), // how deep the water stands at the wells now
    wet = view === 'soil' ? 0 : 1,
    owl = view === 'owl' ? 1 : 0, // the close picture of the owl has a blurred forest, so it only shows once the owl is open
    air = null, // the sky above the picture
    raf = 0,
    last = 0,
    deeper = null; // the button to the next picture
  A.tall(440);
  A.room(440);
  A.pane(host => {
    g = canvas(host, paint, {});
    LAYERS.forEach(q => {
      const b = H('button', { type: 'button', class: 'mw-spot', title: `Go closer: ${q.name}` }, host);
      H('b', {}, b, q.name);
      H('span', {}, b, q.sub);
      b.addEventListener('click', () => open(q.id));
      spots[q.id] = b;
    });
  }, 'meadow');
  const seg = A.seg([['all', 'Whole meadow'], ...LAYERS.map(q => [q.id, q.name])], view, open);
  A.on(() => cancelAnimationFrame(raf));
  drag();

  // ---------- the pictures. The whole one comes first, then the one that is open, then the others
  const get = (key, src) =>
    img(src).then(i => {
      art[key] = key in P.close ? soft(i) : i;
      if (key === 'dry') air = higher(i);
      if (here()) wake();
    });
  get('dry', P.dry)
    .then(() => Promise.all([get('wet', P.wet), P.close[view] && get(view, P.close[view].u)]))
    .then(() => Promise.all(Object.keys(P.close).map(k => k !== view && here() && !art[k] && get(k, P.close[k].u))));
  // the upper edge of the sky, spread out until no detail is left, and clear at its foot
  function higher(i) {
    const sheet = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }),
      row = sheet(28, 1),
      c = sheet(28, 32),
      x = row.getContext('2d'),
      y = c.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(i, 0, 0, i.naturalWidth, i.naturalHeight * 0.01, 0, 0, 28, 1);
    for (let n = 0; n < 32; n++) {
      y.globalAlpha = Math.min(1, (32 - n) / 7);
      y.drawImage(row, 0, n);
    }
    return c;
  }
  // a close picture fades out at its edges, so that it melts into the whole one
  function soft(i) {
    const c = document.createElement('canvas'),
      x = c.getContext('2d'),
      w = (c.width = i.naturalWidth),
      h = (c.height = i.naturalHeight),
      e = h * 0.05;
    x.drawImage(i, 0, 0);
    x.globalCompositeOperation = 'destination-out';
    for (const [l, t, r, b, w2, h2] of [
      [0, 0, 0, e, w, e],
      [0, h, 0, h - e, w, e],
      [0, 0, e, 0, e, h],
      [w, 0, w - e, 0, e, h],
    ]) {
      const f = x.createLinearGradient(l, t, r, b);
      f.addColorStop(0, '#000');
      f.addColorStop(1, 'rgba(0, 0, 0, 0)');
      x.fillStyle = f;
      x.fillRect(Math.min(l, r), Math.min(t, b), w2, h2);
    }
    return c;
  }

  // ---------- where to look
  // on a phone the picture gets more sky, half a meter of it, for the headline to lie on
  const sky = W => (W < 620 ? 0.5 : 0);
  const inside = ([x, z, w], W, h) => {
    w = Math.min(w, WIDE, ((TALL + sky(W)) * W) / h);
    const t = (w * h) / W;
    return [clamp(x, (w - WIDE) / 2, (WIDE - w) / 2), clamp(z, LOW + t / 2, TOP + sky(W) - t / 2), w];
  };
  function frame(id, W, h) {
    const q = LAYERS.find(l => l.id === id),
      flat = W / h;
    if (!q) {
      const w = Math.min(WIDE, (TALL + sky(W)) * flat);
      if (pan == null) pan = 2.2;
      return inside([w < WIDE * 0.86 ? pan : 0, 0.18, w], W, h);
    }
    const c = P.close[id];
    if (!c) return inside([...q.at, Math.max(q.see[0], q.see[1] * flat)], W, h);
    const tall = c.w * P.ratio,
      at = q.at || [c.x + (P.bugs.leafhopper[0] + 0.04 - 0.5) * c.w, c.z + c.w * 0.03];
    if (W < 620) {
      // On a phone the headline hides the upper part, so everything moves below it
      const top = Math.min(headRoom(), h * 0.45),
        see = q.see || [c.w * 0.5, tall * 0.92],
        s = Math.min(W / see[0], (h - top) / see[1]),
        [x, z] = q.slim.at || at;
      return inside([x, Math.max(z + top / 2 / s, c.z - tall * 0.47 + h / 2 / s), W / s], W, h);
    }
    // a close picture is soft at its edges, so the window stays inside it
    const full = [c.w * 0.97, tall * 0.95],
      w = Math.min(q.see ? Math.max(q.see[0], q.see[1] * flat) : 9, full[0], full[1] * flat),
      room = [(full[0] - w) / 2, (full[1] - w / flat) / 2];
    return [clamp(at[0], c.x - room[0], c.x + room[0]), clamp(at[1], c.z - room[1], c.z + room[1]), w];
  }
  function open(id) {
    const from = cam || frame(view, g.W, g.H);
    view = id;
    [...seg.children].forEach((b, i) => b.setAttribute('aria-pressed', (i ? LAYERS[i - 1].id : 'all') === id));
    const path = flight(from, frame(id, g.W, g.H));
    fly = calm() ? null : { path, t0: performance.now(), ms: clamp(path.long * 620, 500, 2600) };
    came = fly ? Infinity : 0;
    if (!fly) cam = null;
    write();
    wake();
  }

  // ---------- time
  function wake() {
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    let more = false;
    if (fly) {
      const t = clamp((now - fly.t0) / fly.ms, 0, 1);
      cam = t < 1 ? fly.path.at(ease(t)) : null;
      if (t < 1) more = true;
      else {
        fly = null;
        came = now;
      }
    }
    const k = calm() ? 1 : 1 - Math.exp(-dt * 4.5);
    goal().forEach((v, i) => {
      const d = (v ?? 150) - level[i];
      level[i] = Math.abs(d) < 0.15 ? level[i] + d : level[i] + d * k;
      more ||= Math.abs(d) >= 0.15;
    });
    const w = (view === 'soil' ? 0 : 1) - wet;
    wet = Math.abs(w) < 0.01 ? wet + w : wet + w * k;
    const o = (view === 'owl' ? 1 : 0) - owl;
    owl = Math.abs(o) < 0.01 ? owl + o : owl + o * k;
    more ||= Math.abs(w) >= 0.01 || Math.abs(o) >= 0.01 || now - came < 400;
    g.redraw();
    if (more) wake();
    else last = 0;
  }

  // ---------- drawing
  function paint(x, W, h) {
    if (!W) return;
    const c = cam || frame(view, W, h),
      s = W / c[2], // pixels in a meter
      at = (mx, mz) => [W / 2 + (mx - c[0]) * s, h / 2 - (mz - c[1]) * s];
    x.fillStyle = '#22271f';
    x.fillRect(0, 0, W, h);
    if (!art.dry) return place(at, W, h);
    // only the part in sight is drawn: far in, the whole picture would be a mile wide
    const part = (pic, x0, z0, wide, tall) => {
      const l = Math.max(x0, c[0] - c[2] / 2),
        r = Math.min(x0 + wide, c[0] + c[2] / 2),
        half = h / s / 2,
        t = Math.min(z0, c[1] + half),
        b = Math.max(z0 - tall, c[1] - half),
        pw = pic.naturalWidth || pic.width,
        ph = pic.naturalHeight || pic.height;
      if (r <= l || t <= b) return;
      const [dx, dy] = at(l, t);
      x.drawImage(
        pic,
        ((l - x0) / wide) * pw,
        ((z0 - t) / tall) * ph,
        ((r - l) / wide) * pw,
        ((t - b) / tall) * ph,
        dx,
        dy,
        (r - l) * s,
        (t - b) * s,
      );
    };
    part(art.dry, -WIDE / 2, TOP, WIDE, TALL);
    const above = at(0, TOP)[1];
    if (above > 0) {
      const p = air.width / WIDE;
      x.drawImage(air, (c[0] - c[2] / 2 + WIDE / 2) * p, 0, c[2] * p, 32, 0, 0, W, above * 1.23);
    }
    const close = k => {
      const q = P.close[k],
        a = art[k]
          ? between(q.w / c[2], k === 'insects' ? 0.12 : 0.22, k === 'insects' ? 0.5 : 0.48) * (k === 'owl' ? owl : 1)
          : 0;
      if (!a) return;
      x.globalAlpha = a;
      part(art[k], q.x - q.w / 2, q.z + (q.w * P.ratio) / 2, q.w, q.w * P.ratio);
      x.globalAlpha = 1;
    };
    Object.keys(P.close).forEach(k => k !== view && close(k));
    if (P.close[view]) close(view);
    if (wet > 0.01) water(x, W, h, c, at, part);
    const shown = fly ? 0 : came === 0 ? 1 : clamp((performance.now() - came) / 350, 0, 1);
    if (shown && view !== 'all') {
      x.globalAlpha = shown;
      if (view === 'water') depths(x, W, h, at);
      else tags(x, W, h, at, label[view]());
      x.globalAlpha = 1;
    }
    place(at, W, h);
  }
  // the ground is wet below a line from one well to the other
  const line = mx => {
    const [a, b] = [GROUND.fen - level[0] / 100, GROUND.meadow - level[1] / 100];
    return a + (b - a) * between(mx, WELL.fen, WELL.meadow);
  };
  function water(x, W, h, c, at, part) {
    const l = c[0] - c[2] / 2,
      steps = 60,
      P0 = Array.from({ length: steps + 1 }, (_, i) => at(l + (c[2] * i) / steps, line(l + (c[2] * i) / steps)));
    if (Math.min(...P0.map(p => p[1])) > h) return;
    x.save();
    x.beginPath();
    P0.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p));
    x.lineTo(W, h + 2);
    x.lineTo(0, h + 2);
    x.closePath();
    x.clip();
    // above the ground there is nothing to make wet
    const ground = at(0, 0.03)[1];
    x.beginPath();
    x.rect(0, ground, W, h - ground);
    x.clip();
    x.globalAlpha = wet;
    if (art.wet) part(art.wet, -WIDE / 2, TOP - TALL * WET_FROM, WIDE, TALL * (1 - WET_FROM));
    const top = at(0, 0)[1],
      f = x.createLinearGradient(0, top, 0, at(0, LOW)[1]);
    f.addColorStop(0, 'rgba(58, 150, 190, 0.30)');
    f.addColorStop(1, 'rgba(34, 98, 146, 0.24)');
    x.fillStyle = f;
    x.fillRect(0, 0, W, h);
    x.restore();
    x.globalAlpha = wet * (view === 'water' || view === 'all' ? 1 : 0.55);
    x.strokeStyle = BLUE;
    x.lineWidth = view === 'water' ? 3 : 2;
    x.lineJoin = 'round';
    x.beginPath();
    P0.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p));
    x.stroke();
    x.globalAlpha = 1;
  }

  // the buttons in the whole picture, each with a line to what it is about
  function place(at, W, h) {
    const all = view === 'all' && !fly,
      small = W < 620;
    LAYERS.forEach(q => {
      const b = spots[q.id],
        slim = small && pan > 1.9 ? q.slim : q,
        [sx, sy] = at(...slim.spot),
        there = all && sx > 8 && sx < W - 8 && sy > 0 && sy < h;
      b.hidden = !there;
      if (!there) return;
      const [px, py] = at(...slim.pill),
        bw = b.offsetWidth,
        bh = b.offsetHeight,
        l = clamp(px - bw / 2, 6, W - bw - 6),
        t = clamp(py - bh / 2, small ? 6 : headRoom(), h - bh - 6);
      b.style.transform = `translate(${l}px, ${t}px)`;
      const x = g.x,
        cx = clamp(sx, l + 14, l + bw - 14),
        cy = sy < t ? t : t + bh;
      x.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(cx, cy);
      x.lineTo(sx, sy);
      x.stroke();
      x.fillStyle = WHITE;
      x.beginPath();
      x.arc(sx, sy, 4, 0, 7);
      x.fill();
    });
  }
  // Names on dark glass, each with a line to what it names. to: places in the picture. A name takes the first place that is
  // in sight and has free room beside it. Without one it stays away. up: it stands above its place, if there is room
  const SIDES = [
    [1, 1, 24],
    [-1, 1, 24],
    [1, -1, 24],
    [-1, -1, 24],
    [1, 1, 56],
    [-1, 1, 56],
    [1, -1, 56],
    [-1, -1, 56],
  ];
  function tags(x, W, h, at, list) {
    const small = W < 620,
      s1 = small ? 16 : 18,
      s2 = small ? 15 : 16,
      taken = covered(g.cv),
      over = g.cv.getBoundingClientRect(),
      box = el.read.getBoundingClientRect();
    // the whole box round the headline, not only its words
    taken.push([box.left - over.left, box.top - over.top, box.right - over.left, box.bottom - over.top]);
    list.forEach(({ to, name, more = [], up }) => {
      const lines = [].concat(more),
        long = (t, w, s) => {
          x.font = `${w} ${s}px 'Source Sans 3',sans-serif`;
          return x.measureText(t).width;
        },
        w = Math.max(long(name, 650, s1), ...lines.map(t => long(t, 500, s2))) + 20,
        tall = 13 + s1 * 1.15 + lines.length * s2 * 1.25;
      for (const place of to) {
        const [px, py] = at(...place);
        if (px < 10 || px > W - 10 || py < 10 || py > h - 10 || meets([px - 5, py - 5, px + 5, py + 5], taken))
          continue;
        const free = [...SIDES]
          .sort((p, q) => (up ? p[1] - q[1] : 0))
          .map(([a, b, d]) => [a > 0 ? px + d : px - d - w, b > 0 ? py + d * 0.55 : py - d * 0.55 - tall])
          .find(
            ([l, t]) =>
              l > 5 &&
              t > 5 &&
              l + w < W - 5 &&
              t + tall < h - 5 &&
              !meets([l - 6, t - 5, l + w + 6, t + tall + 5], taken),
          );
        if (!free) continue;
        const [l, t] = free;
        taken.push([l, t, l + w, t + tall], [px - 6, py - 6, px + 6, py + 6]);
        x.strokeStyle = x.fillStyle = 'rgba(255, 255, 255, 0.92)';
        x.lineWidth = 1.5;
        x.beginPath();
        x.moveTo(px, py);
        x.lineTo(px < l ? l : l + w, clamp(py, t + 8, t + tall - 8));
        x.stroke();
        x.beginPath();
        x.arc(px, py, 4, 0, 7);
        x.fill();
        x.fillStyle = GLASS;
        x.beginPath();
        x.roundRect(l, t, w, tall, 8);
        x.fill();
        words(x, name, l + 10, t + 6 + s1 * 0.92, { s: s1, w: 650, c: WHITE });
        lines.forEach((q, i) =>
          words(x, q, l + 10, t + 6 + s1 * 1.15 + s2 * 1.25 * i + s2 * 0.92, { s: s2, w: 500, c: PALE }),
        );
        return;
      }
    });
  }

  // ---------- the names in each close picture
  const grew = name =>
      `${Math.round((D.squares.filter(q => q[4].some(p => D.kinds[p[0]] === name)).length / D.squares.length) * 100)}% of squares`,
    plant = (name, ...to) => ({ name: name[0].toUpperCase() + name.slice(1), more: grew(name), to }),
    bug = key => {
      const c = P.close.insects,
        [u, v] = P.bugs[key];
      return [[c.x + (u - 0.5) * c.w, c.z + (0.5 - v) * c.w * P.ratio]];
    },
    label = {
      water: () => [],
      soil: () => [
        {
          name: 'Peat',
          more: 'down to 45 inches',
          to: [
            [-1.12, -0.22],
            [-0.9, -0.3],
          ],
        },
        {
          name: 'Pale silt',
          more: 'maybe volcanic ash',
          to: [
            [-0.8, -0.6],
            [-1.2, -0.6],
            [-0.45, -0.595],
          ],
        },
        {
          name: 'Black loam',
          to: [
            [0.3, -0.16],
            [0.75, -0.16],
          ],
        },
        { name: 'Loam with gravel', to: [[0.55, -0.4]] },
        {
          name: 'Yellowish-brown loam',
          to: [
            [0.2, -0.56],
            [0.75, -0.56],
          ],
        },
        {
          name: 'Not described',
          more: 'this part is a guess',
          to: [
            [0.1, -0.92],
            [0.6, -0.92],
          ],
        },
      ],
      plants: () => [
        plant('Jeffrey’s shooting star', [0.073, 0.36], [0.073, 0.3]),
        plant('alpine aster', [0.537, 0.256], [-0.298, 0.298], [0.13, 0.27]),
        plant('alpine laurel', [-0.56, 0.206], [-0.152, 0.118]),
        plant('water plantain buttercup', [0.698, 0.167], [0.2, 0.194]),
        plant('Holm’s sedge', [-0.069, 0.2]),
        plant('western bistort', [0.31, 0.28], [0.195, 0.303]),
        plant('fringed cottongrass', [-0.5, 0.274]),
        plant('sphagnum moss', [-0.049, 0.0025]),
      ],
      insects: () => [
        { name: 'Leafhopper', more: `${fmt(countOf(D, 'leafhoppers'))} in the nets`, to: bug('leafhopper'), up: true },
        { name: 'Planthopper', more: `${fmt(countOf(D, 'planthoppers'))} in the nets`, to: bug('planthopper') },
        { name: 'Long-legged fly', more: `one of ${fmt(countOf(D, 'flies'))} flies`, to: bug('fly'), up: true },
        { name: 'Orbweaver', more: `one of ${fmt(countOf(D, 'spiders'))} spiders`, to: bug('orbweaver') },
      ],
      voles: () => [
        { name: 'Montane vole', more: '1 to 3 ounces', to: [[0.8, 0.045]], up: true },
        {
          name: 'Runway',
          more: 'clipped through the grass',
          to: [
            [0.62, 0.006],
            [0.9, 0.006],
          ],
        },
        { name: 'Nest of dry grass', to: [[0.8, -0.085]] },
      ],
      gophers: () => [
        { name: 'Mountain pocket gopher', more: '3 to 6 ounces', to: [[3.14, -0.165]], up: true },
        {
          name: 'Mound',
          more: 'soil from the tunnel',
          to: [
            [3.12, 0.045],
            [3.06, 0.05],
            [2.98, 0.06],
          ],
        },
      ],
      owl: () => [
        { name: 'Rings of feathers', more: 'guide sound to the ears', to: [[2.335, 1.05]] },
        { name: 'Great gray owl', more: '2 feet tall, 2 to 3 pounds', to: [[2.4, 0.76]] },
      ],
    };
  // beside each well: how deep the water stands
  function depths(x, W, h, at) {
    const small = W < 620;
    ['fen', 'meadow'].forEach((k, i) => {
      const side = i ? -1 : 1,
        [wx, top] = at(WELL[k], GROUND[k]),
        foot = at(WELL[k], GROUND[k] - level[i] / 100)[1],
        cm = D.pair[k][visit],
        px = wx + side * (small ? 18 : 28);
      if (cm > 8) {
        x.strokeStyle = WHITE;
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(px, top);
        x.lineTo(px, foot - 2);
        x.moveTo(px - 6, foot - 10);
        x.lineTo(px, foot - 2);
        x.lineTo(px + 6, foot - 10);
        x.stroke();
      }
      const name = i ? 'Wet meadow' : 'Fen',
        s1 = small ? 17 : 21,
        s2 = small ? 15 : 18;
      x.font = `650 ${s1}px 'Source Sans 3',sans-serif`;
      const w1 = x.measureText(name).width;
      x.font = `600 ${s2}px 'Source Sans 3',sans-serif`;
      const w = Math.max(w1, x.measureText(below(cm)).width) + 22,
        tall = s1 * 1.2 + s2 * 1.25 + 14,
        l = side > 0 ? px + 12 : px - 12 - w,
        t = clamp(cm > 30 ? (top + foot) / 2 - tall / 2 : foot + 14, 6, h - tall - 6);
      x.fillStyle = GLASS;
      x.beginPath();
      x.roundRect(clamp(l, 6, W - w - 6), t, w, tall, 9);
      x.fill();
      words(x, name, clamp(l, 6, W - w - 6) + 11, t + 6 + s1 * 0.95, { s: s1, w: 650, c: WHITE });
      words(x, below(cm), clamp(l, 6, W - w - 6) + 11, t + 6 + s1 * 1.2 + s2 * 0.98, { s: s2, w: 600, c: BLUE });
    });
  }

  // ---------- the words over the picture and under it
  function write() {
    const say = WORDS[view](D, visit);
    A.read(...say.read);
    A.note(say.note || '');
    A.table(...say.table);
    g.cv.setAttribute('aria-label', say.alt);
    g.cv.style.cursor = '';
    const old = document.querySelector('#ctl .sld');
    if (view === 'water') {
      if (!old)
        A.slider({
          min: 0,
          max: D.pair.when.length - 1,
          v: visit,
          label: 'Visit',
          play: 1900,
          ticks: D.pair.when,
          on: v => {
            if (v === visit) return;
            visit = v;
            write();
            wake();
          },
        });
    } else old?.remove();
    if (deeper?.dataset.view === view) return;
    deeper?.remove();
    // beside the slider there is no room for it in a small window; the button of the soil leads to the same picture
    deeper = DEEPER[view] && (view !== 'water' || g.W > 1180) ? A.btn(...DEEPER[view]) : null;
    if (deeper) deeper.dataset.view = view;
  }

  // on a narrow screen the finger moves the whole picture from side to side
  function drag() {
    let from = null;
    const cv = g.cv;
    cv.addEventListener('pointerdown', e => {
      if (view !== 'all' || fly) return;
      from = [e.clientX, pan];
      cv.setPointerCapture?.(e.pointerId);
    });
    cv.addEventListener('pointermove', e => {
      if (!from) return;
      const w = frame('all', g.W, g.H)[2],
        most = (WIDE - w) / 2;
      pan = clamp(from[1] - ((e.clientX - from[0]) * w) / g.W, -most, most);
      wake();
    });
    ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => (from = null)));
  }
  write();
  wake();
}
