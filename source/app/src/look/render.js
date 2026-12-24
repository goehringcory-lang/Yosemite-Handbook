// Two pictures that were rendered in Blender from the measured ground. scripts/render/ holds the scenes, data/d_render.json
// the pictures. Next to each picture is a small map of what stands at every point of it, so that the pointer can ask.
import { tip, fmt } from '../chart.js';
import { LZ, img } from '../data.js';
import { alive, canvas, clamp, covered, css, meets, words } from '../kit.js';
import { A } from '../tool.js';
import { ROCK } from '../stages.js';

const FT = 3.28084;
// the small map: one number for each point, in the red of a picture without loss
const numbers = i => {
  const c = document.createElement('canvas');
  c.width = i.naturalWidth;
  c.height = i.naturalHeight;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(i, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data;
  return {
    w: c.width,
    h: c.height,
    at: (u, v) => d[4 * (Math.floor(v * c.height) * c.width + Math.floor(u * c.width))],
  };
};
// Where a picture of 16 to 9 lies on a stage of W by H. fill: it covers the stage and loses its edges, around the point
// (u, v), but it never loses more than a quarter of its height: a very wide stage stays dark at both ends.
const place = (W, H, fill, u = 0.5, v = 0.5) => {
  const s = fill ? Math.min(Math.max(W / 16, H / 9), H / (9 * 0.75)) : Math.min(W / 16, H / 9),
    w = 16 * s,
    h = 9 * s;
  return {
    x: fill && w > W ? clamp(W / 2 - u * w, W - w, 0) : (W - w) / 2,
    y: fill ? clamp(H / 2 - v * h, H - h, 0) : (H - h) / 2,
    w,
    h,
  };
};
// the name of a place. At the edge of the picture it moves in; outside, and under the headline, there is none
const label = (x, name, px, py, up = 22) => {
  const W = x.canvas.clientWidth;
  x.font = "650 16px 'Source Sans 3',sans-serif";
  const half = x.measureText(name).width / 2 + 6,
    middle = clamp(px, half, W - half);
  if (px < 0 || px > W || meets([middle - half, py - up - 20, middle + half, py - up], covered(x.canvas))) return;
  if (up) {
    x.strokeStyle = 'rgba(255,255,255,.75)';
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(px, py - 2);
    x.lineTo(px, py - up);
    x.stroke();
  }
  words(x, name, middle, py - up - 6, {
    s: 16,
    w: 650,
    a: 'center',
    c: '#fff',
    halo: 'rgba(8,16,20,.8)',
  });
};

// ---------- the Valley and its glaciers
const TIMES = [
  [
    'big',
    'About 900,000 years ago',
    'The largest glacier rose nearly to the summit of Half Dome and buried Glacier Point.',
  ],
  ['t0', 'About 20,000 years ago', 'The last major glacier reached its maximum extent near Bridalveil Meadow.'],
  ['t1', 'About 18,000 years ago', 'As the climate warms, the lower end of the glacier melts first.'],
  ['t2', 'About 17,000 years ago', 'The glacier retreats up the valley.'],
  ['t3', 'About 16,000 years ago', 'Ice remains only in the high canyons.'],
  ['now', 'Today', 'Forest and meadow cover the valley floor, while the walls still show how high the ice stood.'],
];
export async function iceValley() {
  const open = alive(),
    R = LZ('render').ice,
    pics = [],
    deep = [];
  let at = 1,
    g = null;
  const where = (W, H) => place(W, H, true, 0.46, 0.585);
  const draw = (x, W, H) => {
    x.clearRect(0, 0, W, H);
    const p = where(W, H),
      i = Math.floor(at),
      a = at - i;
    if (pics[i]) x.drawImage(pics[i], p.x, p.y, p.w, p.h);
    if (a && pics[i + 1]) {
      x.globalAlpha = a;
      x.drawImage(pics[i + 1], p.x, p.y, p.w, p.h);
      x.globalAlpha = 1;
    }
    // the ends of the picture fade into the dark
    if (p.w < W - 1)
      for (const [from, to] of [
        [p.x - 1, p.x + p.w * 0.12],
        [p.x + p.w + 1, p.x + p.w * 0.88],
      ]) {
        const f = x.createLinearGradient(from, 0, to, 0);
        f.addColorStop(0, css('--bg'));
        f.addColorStop(1, 'transparent');
        x.fillStyle = f;
        x.fillRect(Math.min(from, to), 0, Math.abs(to - from), H);
      }
    for (const [name, u, v, always, up] of R.names)
      if (always || W > 800) label(x, name, p.x + (u / 100) * p.w, p.y + (v / 100) * p.h, up);
  };
  A.tall(480); // Half Dome and the end of the glacier both have to fit
  A.pane(h => {
    g = canvas(h, draw, {
      'aria-label':
        'Yosemite Valley from the west, showing El Capitan on the left and Half Dome in the distance, under past glaciers and today',
    });
  }, 'opener');
  const show = v => {
    at = v / 100;
    const t = TIMES[Math.round(at)];
    A.read(t[1], t[2]);
    g.redraw();
  };
  const set = A.slider({
    min: 0,
    max: 500,
    v: 100,
    step: 4,
    label: 'Time',
    play: 40,
    f: v => TIMES[Math.round(v / 100)][1].replace('About ', '').replace(' ago', ''),
    on: show,
  });
  A.btn('Largest glacier', () => set(0));
  A.btn('Last major glacier', () => set(100));
  A.btn('Today', () => set(500));
  A.note(
    'A 3D rendering, not a photograph: 2019 airborne laser-scanned terrain draped with July 2025 satellite imagery. The extent of the last glacier follows mapped limits; its depth is this project’s estimate. The height of the largest glacier follows published elevations. The melting sequence and ice appearance are illustrated.',
  );
  A.table(
    ['Period', 'Glacier extent shown'],
    TIMES.map(t => [t[1], t[2]]),
  );
  const ask = e => {
    const [px, py] = g.pos(e),
      p = where(g.W, g.H),
      k = Math.round(at),
      n = deep[k] && deep[k].at(clamp((px - p.x) / p.w, 0, 0.999), clamp((py - p.y) / p.h, 0, 0.999));
    tip(e, n > 3 ? [`About ${fmt(Math.round((n * 6 * FT) / 50) * 50)} feet of ice here`, [TIMES[k][1], '']] : null);
  };
  g.cv.addEventListener('pointermove', ask);
  g.cv.addEventListener('pointerdown', ask);
  g.cv.addEventListener('pointerleave', () => tip(null));
  // the picture that is open comes first
  for (const i of [1, 0, 2, 3, 4, 5]) {
    const [pic, map] = await Promise.all([img(R[TIMES[i][0]]), R.deep[TIMES[i][0]] && img(R.deep[TIMES[i][0]])]);
    if (!open()) return;
    pics[i] = pic;
    if (map) deep[i] = numbers(map);
    g.redraw();
  }
}

// ---------- the park as a block of rock
const ORDER = ['meta', 'fg', 'elc', 'gr', 't1', 't2', 't3', 't4', 'vol', 'ice', 'sed', 'water'],
  // oldest first
  AGES = [null, 'meta', 'fg', 'gr', 'elc', 't1', 't2', 't3', 't4', 'vol', 'ice', 'sed'];
const kind = v => Math.round(v / 20); // the small map holds 20 for the first rock, 40 for the second
export async function rockBlock() {
  const open = alive(),
    R = LZ('render').rock;
  let g = null,
    pic = null,
    map = null,
    on = null;
  const veils = {};
  // everything but one rock, to be darkened
  const veil = k => {
    if (veils[k]) return veils[k];
    const n = ORDER.indexOf(k) + 1,
      c = document.createElement('canvas');
    c.width = map.w;
    c.height = map.h;
    const x = c.getContext('2d'),
      d = x.createImageData(map.w, map.h);
    for (let j = 0, q = 3; j < map.h; j++)
      for (let i = 0; i < map.w; i++, q += 4)
        d.data[q] = kind(map.at((i + 0.5) / map.w, (j + 0.5) / map.h)) === n ? 0 : 205;
    x.putImageData(d, 0, 0);
    return (veils[k] = c);
  };
  const where = (W, H) => {
    // the words stand at the top left: beside the block on a wide screen, above it on a narrow one
    const slim = W < 700,
      top = slim ? 104 : 0,
      p = place(W, H - top, false),
      s = slim ? 1.16 : Math.min(1.12, H / p.h);
    return {
      x: p.x - (p.w * (s - 1)) / 2 + (slim ? 0 : W * 0.07),
      y: top + p.y - (p.h * (s - 1)) / 2 + (slim ? 0 : H * 0.025),
      w: p.w * s,
      h: p.h * s,
    };
  };
  const draw = (x, W, H) => {
    x.clearRect(0, 0, W, H);
    if (!pic) return;
    const p = where(W, H);
    x.drawImage(pic, p.x, p.y, p.w, p.h);
    if (on && map) {
      x.globalCompositeOperation = 'source-atop';
      x.drawImage(veil(on), p.x, p.y, p.w, p.h);
      x.globalCompositeOperation = 'source-over';
    }
    for (const [name, u, v, always] of R.names)
      if (always || W > 700) label(x, name, p.x + (u / 100) * p.w, p.y + (v / 100) * p.h, 26);
  };
  A.pane(h => {
    g = canvas(h, draw, {
      'aria-label':
        'Yosemite National Park cut out as a 3D rock block, viewed from the southwest. Each color represents one rock group.',
    });
  }, 'opener');
  const show = i => {
    on = AGES[i];
    const r = ROCK[on];
    if (r) A.read(r[0], `${r[2][0].toUpperCase() + r[2].slice(1)}. ${R.share[on]}% of the park’s surface.`);
    else A.read('What makes up the park', 'Point to any rock to identify it. Select it to highlight its full extent.');
    g.redraw();
  };
  const set = A.slider({
    min: 0,
    max: AGES.length - 1,
    v: 0,
    label: 'Oldest to youngest',
    play: 1500,
    f: i => (AGES[i] ? `${i} of ${AGES.length - 1}` : 'All'),
    on: show,
  });
  A.btn('Show all', () => set(0));
  A.legend(
    Object.values(ROCK).map(r => ({ c: r[1], l: r[0] })),
    1,
  );
  A.note(
    'A 3D rendering from the National Park Service geologic map and measured elevation data, exaggerated twice vertically. The map shows surface geology only: the cut sides simply extend the surface rock downward and are not a survey of underground geology.',
  );
  A.table(
    ['Rock group', 'Age', 'Share of park surface'],
    ORDER.map(k => [ROCK[k][0], ROCK[k][2], R.share[k] + '%']),
  );
  const under = e => {
    if (!map) return null;
    const [px, py] = g.pos(e),
      p = where(g.W, g.H),
      u = (px - p.x) / p.w,
      v = (py - p.y) / p.h;
    return u >= 0 && u < 1 && v >= 0 && v < 1 ? ORDER[kind(map.at(u, v)) - 1] : null;
  };
  g.cv.addEventListener('pointermove', e => {
    const k = under(e);
    g.cv.style.cursor = k ? 'pointer' : '';
    tip(e, k ? [ROCK[k][0], [ROCK[k][2], '']] : null);
  });
  g.cv.addEventListener('pointerleave', () => tip(null));
  g.cv.addEventListener('click', e => {
    const k = under(e),
      i = AGES.indexOf(k);
    if (k === 'water') return;
    set(k && k !== on ? i : 0);
  });
  const [a, b] = await Promise.all([img(R.pic), img(R.map)]);
  if (!open()) return;
  pic = a;
  map = numbers(b);
  g.redraw();
}
