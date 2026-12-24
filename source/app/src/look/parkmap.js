// The front page: the whole park as a model, rendered in Blender under the light of six hours. scripts/render/park/ holds the
// scene, data/d_parkmap.json the pictures. A small map beside them knows the place and the height of every point.
import { H, tip, fmt } from '../chart.js';
import { LZ, img } from '../data.js';
import { alive, canvas, clamp, meets } from '../kit.js';
import { A } from '../tool.js';
import { el } from '../picture.js';

const FT = 3.28084;
const HOURS = [
  ['dawn', '6:45 am'],
  ['morning', '9 am'],
  ['noon', '12 pm'],
  ['afternoon', '4:30 pm'],
  ['evening', '6:45 pm'],
  ['night', 'Full moon'],
];
const EVENING = 4;
// name, the page it opens, what stands beside it, and whether it is also shown on a phone
const PLACES = [
  ['Yosemite Valley', 'making', 'See how the valley formed', 1],
  ['Half Dome', 'rock', '8,842 feet above sea level. Explore the rock', 0],
  ['Tuolumne Meadows', 'ice', 'Once under more than 1,600 feet of ice. Follow the glaciers', 1],
  ['Hetch Hetchy', 'hetch', 'Discover the valley beneath the water', 1],
  ['Wawona', 'roads', 'Travel the stagecoach roads', 1],
  ['Mariposa Grove', 'sequoia', 'Meet the giant sequoias', 0],
  ['Mount Lyell', 'snow', '13,114 feet, the highest point. Explore the snow', 1],
];

export async function parkMap() {
  const open = alive(),
    R = LZ('parkmap'),
    tall = R.size[1] / R.size[0], // of the picture
    pics = [];
  let at = EVENING,
    g = null,
    where = null, // the small map
    shape = null, // a coarse outline of the park
    spot = null; // where the picture lies on the stage
  A.tall(560);

  // Everything that lies over the picture. The park keeps clear of it, and is as large as that allows.
  const line = document.createRange();
  const boxes = cv => {
    const o = cv.getBoundingClientRect();
    return [...el.bar.querySelectorAll('.over > *')].map(e => {
      line.selectNodeContents(e);
      const b = (e.firstChild ? line : e).getBoundingClientRect();
      return [b.left - o.left - 18, b.top - o.top - 8, b.right - o.left + 18, b.bottom - o.top + 14];
    });
  };
  // does the park, w wide with its corner at x and y, touch one of the boxes?
  const touches = (x, y, w, list) => {
    const s = w / shape.w;
    return list.some(([l, t, r, b]) => {
      const [i0, i1] = [l, r].map(v => clamp(Math.floor((v - x) / s), 0, shape.w)),
        [j0, j1] = [t, b].map(v => clamp(Math.floor((v - y) / s), 0, shape.h));
      for (let j = j0; j <= j1 && j < shape.h; j++)
        for (let i = i0; i <= i1 && i < shape.w; i++) if (shape.a[j * shape.w + i]) return true;
      return false;
    });
  };
  const lay = (W, Hh) => {
    const list = boxes(g.cv),
      edge = W < 700 ? 2 : 18;
    for (let w = Math.min(W - 2 * edge, (Hh - 20) / tall); w > 120; w *= 0.98) {
      const h = w * tall,
        rows = [0.5, 0.65, 0.8, 1].map(v => 8 + v * (Hh - 16 - h)),
        // on a wide screen toward the right, but not against the edge when there is room
        columns = W < 900 ? [0.5] : [0.72, 0.86, 1];
      for (const c of columns)
        for (const y of rows) {
          const x = edge + c * (W - 2 * edge - w);
          if (!touches(x, y, w, list)) return { x, y, w, h };
        }
    }
    return { x: edge, y: Hh * 0.5, w: W - 2 * edge, h: (W - 2 * edge) * tall };
  };

  const names = H('div', { class: 'pm-names' });
  const draw = (x, W, Hh) => {
    x.clearRect(0, 0, W, Hh);
    if (!shape) return;
    spot = lay(W, Hh);
    const i = Math.floor(at),
      a = at - i,
      p = spot;
    x.imageSmoothingQuality = 'high';
    const under = pics[i] || pics[EVENING]; // until the others have arrived
    if (under) x.drawImage(under, p.x, p.y, p.w, p.h);
    if (a && pics[i + 1]) {
      x.globalAlpha = a;
      x.drawImage(pics[i + 1], p.x, p.y, p.w, p.h);
      x.globalAlpha = 1;
    }
    pin(W);
  };
  // names stand above their places. One that would lie on another name, or on the title, is left out
  const pin = W => {
    const taken = boxes(g.cv);
    [...names.children].forEach((b, k) => {
      const [u, v] = R.names[PLACES[k][0]],
        x = spot.x + (u / 100) * spot.w,
        y = spot.y + (v / 100) * spot.h;
      b.hidden = W < 700 && !PLACES[k][3];
      if (b.hidden) return;
      const half = b.offsetWidth / 2,
        middle = clamp(x, half + 4, W - half - 4),
        box = [middle - half, y - 22 - b.offsetHeight, middle + half, y - 20];
      b.style.left = middle + 'px';
      b.style.top = y + 'px';
      b.style.setProperty('--off', x - middle + 'px');
      b.hidden = box[1] < 0 || meets(box, taken);
      if (!b.hidden) taken.push(box);
    });
  };
  A.pane(h => {
    g = canvas(h, draw, {
      'aria-label':
        'A 3D model of all of Yosemite National Park seen from the southwest: forests in front, Yosemite Valley in the middle, and the bare granite of the Sierra Nevada crest behind',
    });
    h.append(names);
  }, 'opener parkmap');
  PLACES.forEach(([name, page, more]) => {
    const b = H('button', { type: 'button', title: more }, names, name);
    b.addEventListener('click', () => A.go(page));
  });

  const label = v => HOURS[Math.round(v / 100)][1];
  const set = A.slider({
    min: 0,
    max: 500,
    v: EVENING * 100,
    step: 2,
    label: 'Light on June 21',
    play: 40,
    f: label,
    on: v => {
      at = v / 100;
      A.read(
        'Yosemite National Park in 3D',
        at > 4.5 ? 'By the light of a full moon, illustrated.' : `In the sunlight of June 21 at ${label(v)}.`,
      );
      g.redraw();
    },
  });
  A.btn('Sunrise', () => set(0));
  A.btn('Midday', () => set(200));
  A.btn('Evening', () => set(400));
  A.btn('Moonlight', () => set(500));
  A.note(
    'Select a name to explore, or any point for a report on that place. A 3D rendering made in Blender, not a photograph: US Geological Survey elevation under a Sentinel-2 satellite image of July 6, 2025. Vertical elevation is exaggerated 1.9 times. Sunlight follows the sun’s true path on June 21. Moonlight is illustrated and far brighter than in nature. Rivers are drawn wider than they are.',
  );

  // the place under the pointer, in kilometers from the northwest corner of the map
  const under = e => {
    if (!where || !spot) return null;
    const [px, py] = g.pos(e),
      u = (px - spot.x) / spot.w,
      v = (py - spot.y) / spot.h;
    if (u < 0 || v < 0 || u >= 1 || v >= 1) return null;
    const k = 4 * (Math.floor(v * where.height) * where.width + Math.floor(u * where.width)),
      [r, s, up] = where.data.subarray(k, k + 3);
    return up ? { x: (r / 255) * 62, z: (1 - s / 255) * 81, up: up * (4096 / 255) } : null;
  };
  g.cv.addEventListener('pointermove', e => {
    const q = under(e);
    g.cv.style.cursor = q ? 'pointer' : '';
    tip(
      e,
      q && e.pointerType === 'mouse'
        ? [`About ${fmt(Math.round((q.up * FT) / 50) * 50)} feet above sea level`, ['Select for a report on this place', '']]
        : null,
    );
  });
  g.cv.addEventListener('pointerleave', () => tip(null));
  g.cv.addEventListener('click', e => {
    const q = under(e);
    if (!q) return;
    tip(null);
    A.place({ x: q.x, z: q.z });
  });
  // the title above the picture can change its height when the letters arrive
  const again = new ResizeObserver(() => g.redraw());
  [...el.bar.children].forEach(e => again.observe(e));
  A.on(() => again.disconnect());

  const pixels = i => {
    const c = document.createElement('canvas');
    c.width = i.naturalWidth;
    c.height = i.naturalHeight;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(i, 0, 0);
    return x.getImageData(0, 0, c.width, c.height);
  };
  const [outline, first] = await Promise.all([img(R.shape), img(R.light[HOURS[EVENING][0]])]);
  if (!open()) return;
  const o = pixels(outline);
  shape = { w: o.width, h: o.height, a: Array.from({ length: o.width * o.height }, (_, k) => o.data[4 * k] > 20) };
  pics[EVENING] = first;
  g.redraw();
  img(R.where).then(i => open() && (where = pixels(i)));
  for (const i of [3, 5, 2, 1, 0]) {
    const pic = await img(R.light[HOURS[i][0]]);
    if (!open()) return;
    pics[i] = pic;
    g.redraw();
  }
}
