// Slices of real forests, from the foothills to the last trees, made of the echoes of a laser in an airplane.
import { LZ, un } from '../data.js';
import { alive, canvas, words, calm, clamp, headRoom } from '../kit.js';
import { A } from '../tool.js';
import { camera, cloud, leaves, still } from './points.js';

const HALO = 'rgba(5,10,14,.9)',
  GAP = 7, // meters between two slices
  RISE = 5, // each forest stands a step higher
  FT = 3.28084,
  HIGH = [0.022, 0.043, 0.075],
  LOW = [0.066, 0.105, 0.135],
  TONES = new Float32Array([
    0.36, 0.72, 0.62, 0.93, 0.72, 0.38, 0.56, 0.62, 0.86, 0.86, 0.5, 0.4, 0.62, 0.78, 0.4, 0.8, 0.62, 0.78, 0.4, 0.68,
    0.82, 0.9, 0.84, 0.6,
  ]);
// the name on the picture, the headline, and a line about the forest
const WORDS = {
  oaks: [
    'Foothill woodland',
    'Low, rounded, and widely spaced',
    'Oaks and pines near El Portal, just outside the park. Summers are dry here, and more than half of the ground lies open to the sky.',
  ],
  ponderosa: [
    'Ponderosa pine',
    'Straight and tall',
    'Near Wawona. Low in the conifer belt, summers are long, and enough rain and snow falls to sustain tall trees.',
  ],
  blackoak: [
    'Black oak',
    'Broad crowns pierced by conifers',
    'Near Wawona. The pointed trees are conifers rising through the oak canopy. Oaks need sunlight, and without fire, conifers shade them out.',
  ],
  mixed: [
    'Mixed conifer',
    'Two of every three trees top 150 feet',
    'Near the Tuolumne Grove. White fir dominates here, alongside sugar pine and incense-cedar.',
  ],
  sequoia: [
    'Giant sequoia',
    'the Grizzly Giant and its neighbors',
    'No other crown here spreads as wide. The laser measured 210 feet; the park lists 209.',
  ],
  redfir: [
    'Red fir',
    'Narrow crowns in deep snow',
    'Near Badger Pass. Snow in a red fir forest can lie 6 feet deep until June.',
  ],
  jeffrey: [
    'Jeffrey pine',
    'Open stands with room to spread',
    'On Illilouette Ridge, south of Glacier Point. Half of the ground lies open to the sky.',
  ],
  hemlock: [
    'Mountain hemlock',
    'The deepest shade of the ten',
    'Near Tenaya Lake. Only 38 of every 100 laser pulses reached the ground. Mountain hemlocks favor moist, shaded sites.',
  ],
  lodgepole: [
    'Lodgepole pine',
    'The most crowded of the ten',
    'Near Tuolumne Meadows. This stand holds 129 trees per acre, and none reaches 100 feet.',
  ],
  whitebark: [
    'Whitebark pine',
    'the last trees below treeline',
    'West of Tioga Pass. The tallest tree here reaches 57 feet. Higher up, summers are too short for trees.',
  ],
};

const SHORT = {
  oaks: 'Foothills',
  ponderosa: 'Ponderosa',
  mixed: 'Mixed',
  sequoia: 'Sequoia',
  jeffrey: 'Jeffrey',
  hemlock: 'Hemlock',
  lodgepole: 'Lodgepole',
  whitebark: 'Whitebark',
};

export async function stands() {
  const open = alive(),
    S = LZ('stands'),
    F = S.f.map(f => ({ ...f, name: WORDS[f.k]?.[0] || f.k })),
    { wide: WIDE, deep: DEEP, cell: CELL, grid: GRID } = S,
    N = F.length,
    STEP = WIDE + GAP,
    parts = [];
  let g = null,
    view = null,
    W = 0,
    Hh = 0,
    at = 0, // the forest that is shown
    all = true,
    tone = 0,
    grow = calm() ? 1 : 0, // 0: the points lie on the ground, 1: the trees stand
    turn = [0, 0],
    pick = null, // [forest, tree]
    share = 1, // how many of the points are drawn: fewer on a slow computer
    cam = null,
    now = null;

  const seen = F.map(() => 1), // the forests below the one that is shown step aside
    wish = i => (all || i >= at ? 1 : 0),
    base = i => [i * STEP, 0, i * RISE];
  // where the camera should be
  const tan = d => Math.tan((d * Math.PI) / 360);
  const goal = () => {
    const slim = W < 900; // the headline is as wide as the picture
    if (all && slim) {
      // on a phone the row runs away from the reader
      const w = N * STEP - GAP;
      return { at: [w * 0.36, DEEP / 2, N * RISE * 0.36 + 16], far: w * 0.52, az: 52, el: 13, fov: 38 };
    }
    if (all) {
      const w = N * STEP - GAP,
        fov = 20,
        far = Math.max((w * 1.045) / 2 / tan(fov) / (W / Hh), 260);
      return { at: [w / 2, DEEP / 2, (N * RISE) / 2 + 26 - far * tan(fov) * 0.06], far, az: 0, el: 7, fov };
    }
    // the block with its tallest trees fills the free part of the picture
    const f = F[at],
      [x, y, z] = base(at),
      ends = [
        [0, 0],
        [WIDE, 0],
        [WIDE, DEEP],
        [0, DEEP],
      ].map(([a, b]) => [x + a, y + b, z + (f.floorAt?.(a, b) || 0) - 3]),
      tops = (f.tree || []).slice(0, 12).map(t => [x + t[0], y + t[1], z + t[3] + t[2]]),
      box = slim ? [14, headRoom() + 30, W - 14, Hh - 12] : [W * 0.46, 46, W - 40, Hh - 8];
    let v = { at: [x + WIDE / 2, DEEP / 2, z + 30], far: 150, az: slim ? 20 : 26, el: 8, fov: 34 };
    for (let turn = 0; turn < 7; turn++) {
      const c = camera(v, W, Hh, shift()),
        p = [...ends, ...tops].map(q => c.spot(...q)),
        [l, r] = [Math.min(...p.map(q => q[0])), Math.max(...p.map(q => q[0]))],
        [t, b] = [Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[1]))],
        m = v.far / c.unit,
        across = ((l + r - box[0] - box[2]) / 2) * m,
        A1 = (v.az * Math.PI) / 180;
      v = {
        ...v,
        at: [
          v.at[0] + across * Math.cos(A1),
          v.at[1] - across * Math.sin(A1),
          v.at[2] - ((t + b - box[1] - box[3]) / 2) * m,
        ],
        far: clamp(v.far * Math.max((b - t) / (box[3] - box[1]), (r - l) / (box[2] - box[0])), 60, 600),
      };
    }
    return v;
  };
  const shift = () => [0, W < 900 && all ? 0.09 : 0];
  const mixed = (a, b, k) => ({
    at: a.at.map((v, i) => v + (b.at[i] - v) * k),
    far: a.far * (b.far / a.far) ** k,
    az: a.az + (b.az - a.az) * k,
    el: a.el + (b.el - a.el) * k,
    fov: a.fov + (b.fov - a.fov) * k,
  });
  const paint = t => {
    if (!W || !now) return;
    const sway = calm() ? 0 : Math.sin(t / 5200) * (all ? 2 : 6);
    cam = camera({ ...now, az: now.az + turn[0] + sway, el: clamp(now.el + turn[1], 1, 80) }, W, Hh, shift());
    view?.draw(
      W,
      Hh,
      cam,
      parts
        .filter(p => p && seen[p.i] > 0)
        .map(p => ({
          ...p,
          land: seen[p.i] > 0.4 ? p.land : null,
          share,
          u: {
            uCell: CELL,
            uGrow: grow,
            uPick: pick ? (pick[0] === p.i ? pick[1] : -2) : -1,
            uMode: tone,
            uGone: 1 - seen[p.i],
          },
        })),
      {
        high: HIGH,
        low: LOW,
        calm: 0.72,
        edge: 0.05 * now.far,
        tones: TONES,
        haze: now.far + 30,
        dot: (all ? 0.46 : 0.32) / Math.sqrt(share),
      },
    );
  };
  let flat = null; // the picture for a browser without WebGL 2
  const marks = (x, w, h) => {
    const moved = w !== W || h !== Hh;
    W = w;
    Hh = h;
    if (moved && W) now = goal();
    if (moved) paint(performance.now());
    x.clearRect(0, 0, w, h);
    if (!cam) return;
    if (!view) {
      const m = cam.m.join();
      if (flat?.m !== m || flat.n !== parts.length) {
        const c = document.createElement('canvas');
        [c.width, c.height] = [Math.round(w), Math.round(h)];
        c.getContext('2d').putImageData(
          still(
            x,
            w,
            h,
            cam,
            parts.filter(p => seen[p.i] > 0),
            { cell: CELL, high: HIGH, low: LOW, edge: 0.05 * now.far },
          ),
          0,
          0,
        );
        flat = { m, n: parts.length, c };
      }
      x.drawImage(flat.c, 0, 0, w, h);
    }
    // the words nearest to the reader first. A label that would touch another one is left out
    const taken = [],
      room = (l, t, r, b) => {
        if (l < 4 || r > w - 4 || b > h || taken.some(q => l < q[2] && r > q[0] && t < q[3] && b > q[1])) return false;
        taken.push([l, t, r, b]);
        return true;
      },
      feet = F.map((f, i) => cam.spot(base(i)[0] + WIDE / 2, 0, base(i)[2] + (f.low || 0) - 6)),
      list = F.map((f, i) => ({ f, i, p: feet[i] })),
      tight = w >= 900 && w < 1345; // ten names do not fit side by side: every second one hangs below its neighbors
    for (const { f, i, p } of list.sort((a, b) => a.p[2] - b.p[2] || b.f.tall - a.f.tall)) {
      if ((!all && i !== at) || !f.tree) continue;
      const [bx, by, bz] = base(i);
      if (all) {
        x.font = "650 16px 'Source Sans 3',sans-serif";
        const half = x.measureText(f.name).width / 2 + 4,
          u = clamp(p[0], half + 5, w - half - 5), // the first and the last name stay inside of the window
          v = tight && i % 2 ? Math.max(...feet.slice(i - 1, i + 2).map(q => q[1])) + 46 : p[1];
        if (!room(u - half, v - 8, u + half, v + 34)) continue;
        if (v > p[1]) {
          x.fillStyle = 'rgba(220,232,238,.4)';
          x.fillRect(Math.round(p[0]), p[1] - 2, 1, v - p[1] - 8);
        }
        words(x, f.name, u, v + 8, { s: 16, w: 650, a: 'center', c: '#fff', halo: HALO });
        words(x, `${f.ft.toLocaleString('en-US')} ft`, u, v + 28, {
          s: 15,
          w: 500,
          a: 'center',
          c: '#c9d6de',
          halo: HALO,
        });
      }
      // the tallest tree, the one with a name, or the one that was chosen
      const chosen = pick?.[0] === i ? pick[1] : !all && f.star ? f.star[0] : 0,
        t = f.tree[chosen];
      if (!t || grow < 1) continue;
      const a = cam.spot(bx + t[0], by + t[1], bz + t[3]),
        b = cam.spot(bx + t[0], by + t[1], bz + t[3] + t[2]),
        text = `${!all && f.star?.[0] === chosen ? f.star[1] + ', ' : ''}${Math.round(t[2] * FT)} ft`,
        s = all ? 16 : 19,
        half = text.length * s * 0.28;
      if (!all) {
        x.strokeStyle = 'rgba(255,236,190,.75)';
        x.lineWidth = 1.5;
        x.beginPath();
        x.moveTo(a[0], a[1]);
        x.lineTo(b[0], b[1]);
        x.stroke();
        person(x, i);
      }
      if (room(b[0] - half, b[1] - 8 - s, b[0] + half, b[1] - 6))
        words(x, text, b[0], b[1] - 8, { s, w: 700, a: 'center', c: '#ffe9b8', halo: HALO });
    }
  };
  // a person of six feet at the front edge
  const person = (x, i) => {
    const f = F[i],
      [bx, by, bz] = base(i);
    if (!f.edge) return;
    const px = WIDE * 0.7,
      z = f.edge(px),
      a = cam.spot(bx + px, by + 0.5, bz + z),
      b = cam.spot(bx + px, by + 0.5, bz + z + 1.83),
      h = a[1] - b[1];
    if (h <= 0) return; // behind the reader, on the way to another forest
    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(a[0], b[1] + h * 0.1, h * 0.095, 0, 7);
    x.rect(a[0] - h * 0.17, b[1] + h * 0.03, h * 0.34, h * 0.045);
    x.roundRect(a[0] - h * 0.13, b[1] + h * 0.22, h * 0.26, h * 0.4, h * 0.08);
    x.rect(a[0] - h * 0.11, b[1] + h * 0.55, h * 0.095, h * 0.45);
    x.rect(a[0] + h * 0.015, b[1] + h * 0.55, h * 0.095, h * 0.45);
    x.fill();
    words(x, 'a person', a[0], a[1] + 18, { s: 15, w: 600, a: 'center', c: '#fff', halo: HALO });
  };

  A.tall(480);
  A.pane(h => {
    view = cloud(h);
    g = canvas(h, marks, {
      'aria-label': 'Cross-sections of ten real forests from low to high elevation, each tree built from laser points',
    });
    g.cv.style.position = 'relative';
    g.cv.style.touchAction = 'pan-y';
    g.cv.style.cursor = 'grab';
    if (!view) grow = 1;
  }, 'opener');

  const feet = f => `${f.ft.toLocaleString('en-US')} feet`;
  const say = () => {
    if (all)
      return A.read(
        'The tallest trees stand midway up the mountain',
        'Low elevations run short of water; high elevations run short of summer.',
      );
    const f = F[at],
      w = WORDS[f.k];
    A.read(`${feet(f)}: ${w[1][0].toLowerCase()}${w[1].slice(1)}`, w[2]);
  };
  let from = null,
    k = 1,
    t0 = 0;
  const travel = () => {
    from = now;
    k = calm() || !view ? 1 : 0;
    t0 = performance.now();
    if (k === 1) {
      now = goal();
      F.forEach((_, i) => (seen[i] = wish(i)));
    }
    g.redraw();
    paint(performance.now());
  };
  let quiet = true;
  const set = A.slider({
    min: -1, // all of them
    max: N - 1,
    v: -1,
    label: 'Climb',
    play: 4200,
    f: v => (v < 0 ? 'All ten' : (innerWidth < 700 ? SHORT[F[Math.round(v)].k] : '') || F[Math.round(v)].name),
    on: v => {
      if (quiet) return;
      all = v < 0;
      at = Math.max(0, Math.round(v));
      pick = null;
      turn = [0, 0];
      say();
      travel();
    },
  });
  A.btn('All of them', () => set(-1));
  A.seg(
    [
      [0, 'By height'],
      [1, 'By tree'],
    ],
    0,
    v => {
      tone = v;
      paint(performance.now());
    },
  );
  A.note(
    'Each dot marks an echo of laser light sent from an airplane and returned by a needle, a branch, or the ground (US Geological Survey lidar). Nine forests were surveyed in October 2019 and the foothill oaks in June 2022. Each block measures about 200 by 150 feet, and colors show height. Drag to rotate a forest, or select a tree to read its height.',
  );
  A.table(
    [
      'Forest',
      'Elevation',
      'Tallest tree in the block',
      'Trees per acre (10 feet and taller)',
      'Laser light reaching the ground',
    ],
    F.map(f => [f.name, `${f.ft.toLocaleString('en-US')} ft`, `${f.tall} ft`, String(f.acre), `${f.floor}%`]),
  );
  quiet = false;
  say();

  // ---------- unpack one forest after the other
  for (const [i, f] of F.entries()) {
    const [p, gr, tr] = await Promise.all([leaves(f.p, S.levels), un(f.g), un(f.t)]);
    if (!open()) return;
    const land = new Uint16Array(gr.buffer),
      GW = Math.round(WIDE / GRID) + 1,
      GD = land.length / GW,
      ground = (x, y) => {
        const u = clamp(x / GRID, 0, GW - 1.001),
          v = clamp(y / GRID, 0, GD - 1.001),
          a = u | 0,
          b = v | 0,
          q = b * GW + a;
        return (
          ((land[q] * (1 - u + a) + land[q + 1] * (u - a)) * (1 - v + b) +
            (land[q + GW] * (1 - u + a) + land[q + GW + 1] * (u - a)) * (v - b)) *
          0.02
        );
      },
      tree = [...Array(f.m)].map((_, j) => {
        const [x, y, h] = [0, 1, 2].map(c => new Uint16Array(tr.buffer)[j * 3 + c] / 65535);
        return [x * WIDE, y * DEEP, h * 100, ground(x * WIDE, y * DEEP)];
      });
    f.tree = tree;
    f.low = Math.min(...[...Array(GW)].map((_, a) => land[a] * 0.02));
    f.edge = x => ground(x, 0.5);
    f.floorAt = ground;
    // which tree owns each half meter of the floor: a tall tree reaches farther, and the Grizzly Giant farthest
    const OW = WIDE * 2,
      OD = DEEP * 2,
      owner = new Uint8Array(OW * OD).fill(255);
    for (let b = 0; b < OD; b++)
      for (let a = 0; a < OW; a++) {
        let best = 1.6;
        for (let j = 0; j < Math.min(254, tree.length); j++) {
          const t = tree[j],
            d = Math.hypot(t[0] - a / 2, t[1] - b / 2) / (0.8 + 0.1 * t[2]) / (f.star?.[0] === j ? 1.6 : 1);
          if (d < best) {
            best = d;
            owner[b * OW + a] = j;
          }
        }
      }
    // how much of the floor lies under branches
    const roof = new Float32Array(WIDE * DEEP);
    const bytes = new ArrayBuffer(p.n * 12),
      n2 = new Uint16Array(bytes),
      n1 = new Uint8Array(bytes),
      hs = new Float32Array(p.n);
    for (let q = 0; q < p.n; q++) {
      const x = (p.x[q] + 0.5) * CELL,
        y = (p.y[q] + 0.5) * CELL;
      hs[q] = Math.max(0, (p.z[q] + 0.5) * CELL - ground(x, y));
      if (hs[q] > 2) roof[Math.min(DEEP - 1, y | 0) * WIDE + Math.min(WIDE - 1, x | 0)]++;
    }
    const shade = (x, y) => {
      let s = 0;
      for (let b = -2; b <= 2; b++)
        for (let a = -2; a <= 2; a++)
          s += Math.min(1, (roof[clamp((y | 0) + b, 0, DEEP - 1) * WIDE + clamp((x | 0) + a, 0, WIDE - 1)] || 0) / 5);
      return 1 - (0.5 * s) / 25;
    };
    // drawn in a mixed order, so that any part of the list is a thinner copy of the whole forest
    let r = 7;
    const mix = Uint32Array.from({ length: p.n }, (_, q) => q);
    for (let q = p.n - 1; q > 0; q--) {
      r = (r * 16807) % 2147483647;
      const o = r % (q + 1),
        t = mix[q];
      mix[q] = mix[o];
      mix[o] = t;
    }
    for (let o = 0; o < p.n; o++) {
      const q = mix[o],
        x = (p.x[q] + 0.5) * CELL,
        y = (p.y[q] + 0.5) * CELL,
        h = hs[q],
        j = h < 0.6 ? 255 : owner[Math.min(OD - 1, (y * 2) | 0) * OW + Math.min(OW - 1, (x * 2) | 0)],
        t = tree[j];
      let light = h < 0.3 ? shade(x, y) : 0.62;
      if (t) {
        // the sun stands on the left, in front and above. Inside and low down a crown is darker
        const R = 1.1 + 0.085 * t[2],
          a = (x - t[0]) / R,
          b = (y - t[1]) / R,
          l = Math.hypot(a, b, 0.55);
        light =
          (0.46 + 0.54 * clamp(h / t[2], 0, 1) ** 0.8) *
          (0.74 + 0.4 * clamp((-a * 0.62 - b * 0.45 + 0.55 * 0.64) / l, -0.4, 1));
      }
      n2.set([p.x[q], p.y[q], p.z[q], Math.min(65535, h / CELL)], o * 6);
      n1.set([clamp(light, 0, 1) * 255, j, (o * 97) % 256, 0], o * 12 + 8);
    }
    // the block of earth
    const corner = [],
      tri = [],
      zAt = (a, b) => land[b * GW + a] * 0.02,
      put = (a, b, down, l) => corner.push(a * GRID, b * GRID, zAt(a, b) - down, down, l) / 5 - 1;
    for (let b = 0; b < GD; b++)
      for (let a = 0; a < GW; a++) {
        const sx = zAt(Math.min(GW - 1, a + 1), b) - zAt(Math.max(0, a - 1), b),
          sy = zAt(a, Math.min(GD - 1, b + 1)) - zAt(a, Math.max(0, b - 1));
        put(a, b, 0, clamp(0.85 + sx * 0.12 + sy * 0.08, 0.5, 1.2) * shade(a * GRID, b * GRID));
      }
    for (let b = 0; b < GD - 1; b++)
      for (let a = 0; a < GW - 1; a++) {
        const q = b * GW + a;
        tri.push(q, q + 1, q + GW, q + 1, q + GW + 1, q + GW);
      }
    const rim = [];
    for (let a = 0; a < GW - 1; a++) rim.push([a, 0]);
    for (let b = 0; b < GD - 1; b++) rim.push([GW - 1, b]);
    for (let a = GW - 1; a > 0; a--) rim.push([a, GD - 1]);
    for (let b = GD - 1; b > 0; b--) rim.push([0, b]);
    const DOWN = [0.002, 1.2, 3.4, 8],
      first = corner.length / 5;
    for (const [a, b] of rim) for (const d of DOWN) put(a, b, d, 1);
    rim.forEach((_, q) => {
      const o = first + q * DOWN.length,
        e = first + ((q + 1) % rim.length) * DOWN.length;
      for (let d = 0; d < DOWN.length - 1; d++) tri.push(o + d, e + d, o + d + 1, e + d, e + d + 1, o + d + 1);
    });
    parts[i] = view
      ? { i, at: base(i), dots: view.dots(bytes, p.n), land: view.land(new Float32Array(corner), new Uint16Array(tri)) }
      : { i, at: base(i), points: { n: p.n, two: n2, one: n1 } };
    now = goal();
    g.redraw();
    paint(performance.now());
    await new Promise(done => setTimeout(done));
    if (!open()) return;
  }
  now = goal();

  // ---------- the hand
  let held = null;
  g.cv.addEventListener('pointerdown', e => {
    held = { x: e.clientX, y: e.clientY, t: [...turn], far: 0 };
    g.cv.setPointerCapture(e.pointerId);
    g.cv.style.cursor = 'grabbing';
  });
  g.cv.addEventListener('pointerup', e => {
    if (held && held.far < 6) choose(e);
    held = null;
    g.cv.style.cursor = 'grab';
  });
  g.cv.addEventListener('pointercancel', () => (held = null));
  g.cv.addEventListener('pointermove', e => {
    if (!held) return;
    const dx = e.clientX - held.x,
      dy = e.clientY - held.y;
    held.far = Math.max(held.far, Math.hypot(dx, dy));
    turn = [
      clamp(held.t[0] - dx * 0.25, -80, 80),
      clamp(held.t[1] + (e.pointerType === 'touch' ? 0 : dy * 0.2), -8, 60),
    ];
  });
  const choose = e => {
    const [px, py] = g.pos(e);
    let best = null,
      near = 26;
    F.forEach((f, i) => {
      if (wish(i))
        f.tree?.forEach((t, j) => {
          const [bx, by, bz] = base(i),
            b = cam.spot(bx + t[0], by + t[1], bz + t[3] + t[2]),
            a = cam.spot(bx + t[0], by + t[1], bz + t[3] + t[2] * 0.25),
            q = clamp(
              ((px - a[0]) * (b[0] - a[0]) + (py - a[1]) * (b[1] - a[1])) /
                ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1),
              0,
              1,
            ),
            d = Math.hypot(px - a[0] - q * (b[0] - a[0]), py - a[1] - q * (b[1] - a[1])) + b[2] * 0.02;
          if (d < near) {
            near = d;
            best = [i, j];
          }
        });
    });
    pick = best;
    if (best) {
      const [i, j] = best,
        h = Math.round(F[i].tree[j][2] * FT);
      A.read(
        `${h} feet tall`,
        `${F[i].name}${F[i].k === 'oaks' ? '' : ' forest'} at ${feet(F[i])}. A building of ${Math.max(1, Math.round(h / 11))} ${h < 17 ? 'story' : 'stories'} stands about as tall.`,
      );
    } else say();
    g.redraw();
  };

  let then = 0,
    pace = 40;
  const loop = t => {
    if (!open()) return;
    requestAnimationFrame(loop);
    if (document.hidden || !W || t - then < 28) return;
    const dt = Math.min(0.1, (t - then) / 1000);
    pace += (Math.min(400, t - then) - pace) * 0.08;
    then = t;
    if (pace > 90 && share > 0.35) {
      share *= 0.7;
      pace = 40;
    }
    if (grow < 1) grow = Math.min(1, grow + dt / 2.2);
    F.forEach((_, i) => (seen[i] += clamp(wish(i) - seen[i], -dt * 1.1, dt * 1.1)));
    if (k < 1) {
      k = clamp((t - t0) / 1900, 0, 1);
      now = mixed(from, goal(), k * k * (3 - 2 * k));
    }
    paint(t);
    g.redraw();
  };
  if (!calm() && view) requestAnimationFrame(loop);
  else grow = 1;
}
