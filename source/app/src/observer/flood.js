// Yosemite Valley from above Eagle Peak, rendered in Blender: the river on a summer day and in four floods, and the narrow
// strip between falling rock and high water. Pictures and places come from scripts/observer/flood_pack.py.
import { tip } from '../chart.js';
import { LZ, img } from '../data.js';
import { alive, canvas, words, calm, clamp, covered, meets } from '../kit.js';
import { A } from '../tool.js';

const HALO = 'rgba(6,13,16,.85)',
  RATIO = 2;
// Where the picture stands: it fills a wide stage; on a phone it lies below the headline.
// down: which part of it a low stage shows, from the top (0) to the bottom (1)
const LOW = 0.72;
const place = (W, H, down = LOW) => {
  const slim = W < 700,
    w = slim ? Math.max(W * 1.5, (H - 96) * 1.7) : Math.max(W, H * RATIO),
    h = w / RATIO;
  return { x: (W - w) * (slim ? 0.52 : 0.5), y: slim ? H - h : (H - h) * down, w, h };
};
// the top melts into the page above, so that the headline can be read
const fade = (x, W, p) => {
  const top = Math.max(0, p.y),
    s = x.createLinearGradient(0, top, 0, top + p.h * 0.34);
  s.addColorStop(0, W < 700 ? 'rgba(14,26,31,1)' : 'rgba(10,18,22,.45)');
  s.addColorStop(1, 'rgba(10,18,22,0)');
  x.fillStyle = s;
  x.fillRect(0, top, W, p.h * 0.34);
  if (W >= 700) shade(x);
  return top;
};
// The soft shade behind the headline belongs to the picture here, so that the names beside the headline stay bright
const shade = x => {
  const r = document.getElementById('read'),
    [w, h] = [r.offsetWidth / 2 + 65, r.offsetHeight / 2 + 38],
    s = x.createRadialGradient(0, 0, 0, 0, 0, 1);
  s.addColorStop(0, 'rgba(6,13,16,.66)');
  s.addColorStop(0.6, 'rgba(6,13,16,.46)');
  s.addColorStop(1, 'rgba(6,13,16,0)');
  x.save();
  x.translate(r.offsetLeft - 60 + w, r.offsetTop - 40 + h);
  x.scale(w, h);
  x.fillStyle = s;
  x.fillRect(-1, -1, 2, 2);
  x.restore();
};
// The names, the most important first. One that would touch another name or the headline is left out
const NAMES = [
  'Half Dome',
  'Yosemite Village',
  'Curry Village',
  'The Ahwahnee',
  'Housekeeping Camp',
  'Cook’s Meadow',
  'Upper Pines',
  'Royal Arches',
  'Ahwahnee Meadow',
];
const signs = (x, W, p, top, names) => {
  const taken = covered(x.canvas);
  for (const name of NAMES) {
    const [u, v] = names[name],
      px = p.x + (u / 100) * p.w,
      py = p.y + (v / 100) * p.h;
    x.font = "650 16px 'Source Sans 3',sans-serif";
    const half = x.measureText(name).width / 2 + 6,
      box = [px - half, py - 40, px + half, py];
    if (py < top + 34 || box[0] < 4 || box[2] > W - 4 || meets(box, taken)) continue;
    taken.push(box);
    x.fillStyle = '#fff';
    x.fillRect(px - 0.75, py - 18, 1.5, 16);
    words(x, name, px, py - 23, { s: 16, w: 650, a: 'center', c: '#fff', halo: HALO });
  }
};
const pixels = m => {
  const c = document.createElement('canvas');
  c.width = m.width;
  c.height = m.height;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(m, 0, 0);
  return { w: c.width, h: c.height, d: x.getImageData(0, 0, c.width, c.height).data };
};
const lookup = (map, g, e, down) => {
  if (!map) return null;
  const [px, py] = g.pos(e),
    p = place(g.W, g.H, down),
    i = Math.floor(((px - p.x) / p.w) * map.w),
    j = Math.floor(((py - p.y) / p.h) * map.h);
  return i < 0 || j < 0 || i >= map.w || j >= map.h
    ? null
    : map.d.subarray((j * map.w + i) * 4, (j * map.w + i) * 4 + 3);
};

const LEVELS = ['A summer day', '2-year flood', '10-year flood', '25-year flood', '100-year flood'];

export async function vflood() {
  const open = alive(),
    S = LZ('vflood'),
    pics = [];
  let g = null,
    base = null,
    map = null,
    level = 0,
    auto = true;
  // the picture opens on Half Dome and sinks to the meadows as the river rises
  const down = () => {
    const k = clamp(level / 1.6, 0, 1);
    return 0.05 + (LOW - 0.05) * k * k * (3 - 2 * k);
  };
  const draw = (x, W, H) => {
    x.clearRect(0, 0, W, H);
    if (!base) return;
    const p = place(W, H, down());
    x.drawImage(base, p.x, p.y, p.w, p.h);
    const at = Math.floor(level),
      part = level - at;
    [
      [at, 1],
      [at + 1, part],
    ].forEach(([i, a]) => {
      if (i < 1 || i > 4 || a <= 0 || !pics[i]) return;
      const [u, v, w, h] = S.steps[i - 1].box;
      x.globalAlpha = a;
      x.drawImage(pics[i], p.x + u * p.w, p.y + v * p.h, w * p.w, h * p.h);
    });
    x.globalAlpha = 1;
    signs(x, W, p, fade(x, W, p), S.names);
  };
  A.room(430);
  A.tall(520);
  A.pane(h => {
    g = canvas(h, draw, {
      'aria-label':
        'Aerial view of Yosemite Valley showing the Merced River on a summer day and during four flood levels',
    });
  }, 'opener shaded');
  const say = [
    [
      'Merced River in summer',
      'The river stays within its banks, leaving the meadows dry. Move the slider to watch the water rise.',
    ],
    [
      `2-year flood: ${S.acres[0]} acres`,
      'Snowmelt or a winter storm fills old channels across the meadows. The meadows depend on this periodic flooding.',
    ],
    [
      `10-year flood: ${S.acres[1]} acres`,
      `Water spreads among the cabins of Housekeeping Camp, reaching ${S.houses[1]} of ${S.all.toLocaleString('en-US')} buildings.`,
    ],
    [
      `25-year flood: ${S.acres[2]} acres`,
      `Beyond this point, larger floods mostly grow deeper rather than wider. This flood reaches ${S.houses[2]} of ${S.all.toLocaleString('en-US')} buildings.`,
    ],
    [
      `100-year flood: ${S.acres[3]} acres`,
      `Half of the flooded area lies beneath more than ${S.deep[3]} feet of water. A park study classifies the January 1997 flood as a 100-year event.`,
    ],
  ];
  let told = -1;
  const set = A.slider({
    min: 0,
    max: 4,
    v: 0,
    step: 0.05,
    label: innerWidth < 700 ? 'Flood' : 'Flood level',
    f: v => LEVELS[Math.round(v)],
    on: v => {
      level = v;
      const n = Math.round(v);
      if (n !== told) A.read(...say[(told = n)]);
      g.redraw();
    },
  });
  A.legend([
    { l: 'A 10-year flood has a 1-in-10 chance of occurring in any year; a 100-year flood has a 1-in-100 chance' },
  ]);
  A.note(
    'Rendered in 3D from Yosemite National Park flood lines, airborne laser-scanned terrain, satellite imagery, and park road and building maps. The flood lines come from a 1998 model. Water extent between lines, flood depth, and building counts are this project’s calculations. Trees are illustrated. The model covers only the east end of Yosemite Valley.',
  );
  A.table(
    ['Flood', 'Flooded area (acres)', 'Median depth (feet)', 'Buildings reached'],
    S.acres.map((a, i) => [LEVELS[i + 1], a, S.deep[i], S.houses[i]]),
    'the four floods',
  );
  const point = e => {
    const c = lookup(map, g, e, down());
    if (!c) return tip(null);
    const first = Math.round(c[0] / 40),
      deep = c[1] / 10;
    tip(
      e,
      first === 5
        ? ['Merced River', 'Flows year-round']
        : first
          ? [
              `Flooded in a ${LEVELS[first]}`,
              `About ${deep < 1 ? 'one foot' : Math.round(deep) + ' feet'} deep in a 100-year flood`,
            ]
          : null,
    );
  };
  g.cv.style.touchAction = 'pan-y';
  g.cv.addEventListener('pointermove', point);
  g.cv.addEventListener('pointerdown', point);
  g.cv.addEventListener('pointerleave', () => tip(null));
  const stop = () => (auto = false);
  ['pointerdown', 'keydown', 'input'].forEach(n => document.querySelector('#ctl').addEventListener(n, stop));
  A.on(() =>
    ['pointerdown', 'keydown', 'input'].forEach(n => document.querySelector('#ctl').removeEventListener(n, stop)),
  );

  base = await img(S.base);
  if (!open()) return;
  g.redraw();
  const [m, ...rest] = await Promise.all([img(S.map), ...S.steps.map(s => img(s.picture))]);
  if (!open()) return;
  map = pixels(m);
  rest.forEach((q, i) => (pics[i + 1] = q));
  g.redraw();
  if (calm() || !auto) return;
  // the river rises once
  const t0 = performance.now(),
    go = now => {
      if (!open() || !auto) return;
      const k = clamp((now - t0 - 900) / 7000, 0, 1);
      set(Math.round(k * k * (3 - 2 * k) * 80) / 20);
      if (k < 1) requestAnimationFrame(go);
    };
  requestAnimationFrame(go);
}

const SHOW = {
  both: ['Both', true, true],
  rock: ['Falling rock', true, false],
  water: ['High water', false, true],
};
const ROCK = '#ff8a5c',
  WATER = '#58b7ff',
  FREE = '#fff6d8';

export async function squeeze() {
  const open = alive(),
    S = LZ('squeeze'),
    F = LZ('vflood');
  let g = null,
    base = null,
    map = null,
    show = 'both';
  const tint = {}; // the two zones as pictures of one color
  const draw = (x, W, H) => {
    x.clearRect(0, 0, W, H);
    if (!base) return;
    const p = place(W, H),
      [, rock, water] = SHOW[show],
      P = (u, v) => [p.x + (u / 1000) * p.w, p.y + (v / 1000) * p.h];
    x.drawImage(base, p.x, p.y, p.w, p.h);
    x.fillStyle = 'rgba(8,14,18,.30)';
    x.fillRect(p.x, p.y, p.w, p.h);
    if (water && tint.water) x.drawImage(tint.water, p.x, p.y, p.w, p.h);
    if (rock) {
      if (tint.rock) x.drawImage(tint.rock, p.x, p.y, p.w, p.h);
      x.lineJoin = x.lineCap = 'round';
      for (const [c, w] of [
        ['rgba(20,8,4,.75)', 6],
        [ROCK, 3],
      ]) {
        x.strokeStyle = c;
        x.lineWidth = w;
        x.beginPath();
        S.line.forEach(q => {
          for (let i = 0; i < q.length; i += 2) {
            const [a, b] = P(q[i], q[i + 1]);
            i ? x.lineTo(a, b) : x.moveTo(a, b);
          }
        });
        x.stroke();
      }
    }
    const s = p.w / 1366;
    for (const [u, v, first, stone] of S.houses) {
      const [a, b] = P(u, v),
        hit = (stone && rock) || (first && water);
      x.fillStyle = stone && rock ? ROCK : first && water ? WATER : FREE;
      x.globalAlpha = hit ? 1 : 0.8;
      x.beginPath();
      x.arc(a, b, (hit ? 3 : 2.1) * Math.max(0.85, s), 0, 7);
      x.fill();
      if (hit) {
        x.strokeStyle = 'rgba(8,12,16,.8)';
        x.lineWidth = 1;
        x.stroke();
      }
    }
    x.globalAlpha = 1;
    signs(x, W, p, fade(x, W, p), F.names);
  };
  A.room(430);
  A.tall(520);
  A.pane(h => {
    g = canvas(h, draw, {
      'aria-label':
        'Aerial view of eastern Yosemite Valley showing the rockfall hazard line below the cliffs and the 100-year floodplain',
    });
  }, 'opener shaded');
  const n = S.count;
  const say = {
    both: [
      `${Math.round((n.free / n.all) * 100)} of 100 buildings sit on the strip between`,
      'Falling rock can roll from either cliff wall, and floodwaters can rise from the middle, leaving a narrow corridor on each side of the river.',
    ],
    rock: [
      `${n.rock} buildings sit on the cliff side of the line`,
      'Over 50 years, there is a 1-in-10 chance that a boulder rolls past this line. In 2013, the park removed more than 200 buildings in Curry Village.',
    ],
    water: [
      `A 100-year flood reaches ${n.water} buildings`,
      'After the 1997 flood, the park removed two riverside campgrounds along with 248 guest rooms and cabins.',
    ],
  };
  A.seg(
    Object.entries(SHOW).map(([k, [name]]) => [k, name]),
    show,
    k => {
      show = k;
      A.read(...say[k]);
      legend();
      g.redraw();
    },
  );
  A.read(...say.both);
  const legend = () =>
    A.legend([
      ...(SHOW[show][1] ? [{ c: ROCK, l: 'Where fallen boulders can come to rest' }] : []),
      ...(SHOW[show][2] ? [{ c: WATER, l: 'Flooded in a 100-year flood' }] : []),
      { c: FREE, l: show === 'both' ? 'Buildings outside both zones' : 'Other buildings' },
    ]);
  legend();
  A.note(
    'Hazard lines from Yosemite National Park maps: the 2012 rockfall hazard line and flood lines from a 1998 model. Building counts are this project’s analysis from the park’s building layer; some structures are storage or vacant. The 3D view uses lidar and satellite imagery. For site-specific safety or planning decisions, consult Yosemite National Park.',
  );
  A.table(
    ['Buildings in eastern Yosemite Valley', 'Count'],
    [
      ['On the cliff side of the rockfall line', n.rock],
      ['Reached by a 100-year flood', n.water],
      ['Outside both zones', n.free],
      ['Total', n.all],
    ],
    'the counts',
  );
  const point = e => {
    const c = lookup(map, g, e);
    if (!c) return tip(null);
    const first = Math.round(c[0] / 40),
      rock = c[2] > 100;
    tip(
      e,
      rock
        ? ['Below the cliffs', 'Fallen boulders can come to rest here']
        : first === 5
          ? ['Merced River']
          : first
            ? ['Floodplain', `Flooded in a ${LEVELS[first]}`]
            : c[2] > 40
              ? ['Outside both zones']
              : null,
    );
  };
  g.cv.addEventListener('pointermove', point);
  g.cv.addEventListener('pointerdown', point);
  g.cv.addEventListener('pointerleave', () => tip(null));
  const [a, m] = await Promise.all([img(F.base), img(F.map)]);
  if (!open()) return;
  base = a;
  map = pixels(m);
  // color the zones from the map of classes
  for (const [name, [r, gr, b], yes] of [
    ['rock', [255, 110, 60], i => map.d[i + 2] > 100],
    ['water', [70, 165, 255], i => map.d[i] > 20],
  ]) {
    const c = document.createElement('canvas');
    c.width = map.w;
    c.height = map.h;
    const x = c.getContext('2d'),
      q = x.createImageData(map.w, map.h);
    for (let i = 0; i < map.d.length; i += 4) if (yes(i)) q.data.set([r, gr, b, name === 'rock' ? 92 : 120], i);
    x.putImageData(q, 0, 0);
    tint[name] = c;
  }
  g.redraw();
}
