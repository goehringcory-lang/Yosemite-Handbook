// Maps of the park's borders, drawn on the relief picture that scripts/borders/border_map.py makes.
// Places are in kilometers east and south of the northwest corner of the guide's own map.
import { LZ, img, once } from '../data.js';
import { words, meets } from '../kit.js';

export const border = () => LZ('border');
export const relief = once(() => img(border().img));

export const COLOR = {
  park: '#8fdc97', // protected land
  state: '#ffc94d', // held by the state of California
  lost: '#ff8a5c',
  gained: '#74e0d2',
  water: '#8cc4e6',
};

// Published sizes, and what to say beside the small map: [first year, border, border before it, headline, more]
export const LAND = [
  [-1e6, null, null, 'Native homeland', 'All of it, on both sides of the mountains.'],
  [1848, null, null, 'Native homeland', 'No treaty for this land was ever ratified.'],
  [1864.5, '1864', null, 'About 50 square miles', 'Yosemite Valley and the Mariposa Grove, managed by California.'],
  [1890.75, '1890', '1864', 'About 1,512 square miles', 'California retains Yosemite Valley and the grove (yellow).'],
  [1905.1, '1905', '1864', 'About 1,082 square miles', 'Congress removes more than a quarter of the park.'],
  [1906.45, '1906', null, 'About 1,124 square miles', 'Yosemite Valley and the grove join the national park.'],
  [1932.62, 'today', null, 'Close to its size today', 'Wawona joins the park in 1932, and sugar pine forest in 1937.'],
  [2016.69, 'today', null, '1,187 square miles', 'The park boundary as it stands today.'],
];
export const landIn = year => LAND.findLast(l => l[0] <= year);

// fits a part of the map into a box of W by H pixels
export function view(W, H, box = border().box) {
  const [x0, z0, x1, z1] = box,
    s = Math.min(W / (x1 - x0), H / (z1 - z0)),
    left = (W - s * (x1 - x0)) / 2 - x0 * s,
    top = (H - s * (z1 - z0)) / 2 - z0 * s;
  return {
    s,
    X: x => left + x * s,
    Z: z => top + z * s,
    // and back from pixels to kilometers
    at: (px, py) => [(px - left) / s, (py - top) / s],
    frame: [left + x0 * s, top + z0 * s, (x1 - x0) * s, (z1 - z0) * s],
  };
}

const trace = (p, flat, v) => {
  for (let i = 0; i < flat.length; i += 2) p[i ? 'lineTo' : 'moveTo'](v.X(flat[i]), v.Z(flat[i + 1]));
};
export function outline(rings, v) {
  const p = new Path2D();
  rings.forEach(r => {
    trace(p, r, v);
    p.closePath();
  });
  return p;
}
export function path(lines, v) {
  const p = new Path2D();
  lines.forEach(l => trace(p, l, v));
  return p;
}
export const shape = (name, v) => outline(border().shapes[name], v);

// the relief, with water as it was in that year
export function ground(x, v, picture, { year = 2026, dim = 0 } = {}) {
  const { box, rivers, lakes } = border(),
    [l, t, w, h] = v.frame;
  x.save();
  x.beginPath();
  x.roundRect(l, t, w, h, 8);
  x.clip();
  x.drawImage(picture, v.X(box[0]), v.Z(box[1]), (box[2] - box[0]) * v.s, (box[3] - box[1]) * v.s);
  x.strokeStyle = x.fillStyle = COLOR.water;
  x.lineJoin = 'round';
  x.lineWidth = Math.max(0.6, v.s * 0.12);
  rivers.forEach(r => x.stroke(path([r[1]], v)));
  lakes.forEach(([, made, rings]) => (!made || made <= year) && x.fill(outline(rings, v)));
  if (dim) {
    x.fillStyle = `rgba(8,20,22,${dim})`;
    x.fillRect(l, t, w, h);
  }
  x.restore();
}

// only what lies in one shape and not in the other
function difference(x, v, one, other, color) {
  const c = document.createElement('canvas'),
    q = c.getContext('2d');
  c.width = x.canvas.width;
  c.height = x.canvas.height;
  q.setTransform(x.getTransform());
  q.fillStyle = color;
  q.fill(shape(one, v));
  q.globalCompositeOperation = 'destination-out';
  q.fill(shape(other, v));
  x.save();
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.drawImage(c, 0, 0);
  x.restore();
}

// The protected land in one year. now and state are names of shapes; with before, lost and gained land get their own colors.
export function protectedLand(x, v, picture, { now, state, before, year }) {
  ground(x, v, picture, { year, dim: 0.52 });
  const lit = (name, color) => {
    const p = shape(name, v);
    x.save();
    x.clip(p, 'evenodd');
    ground(x, v, picture, { year });
    x.fillStyle = color + '55';
    x.fill(p);
    x.restore();
    x.strokeStyle = color;
    x.lineWidth = Math.max(1.4, v.s * 0.3);
    x.lineJoin = 'round';
    x.stroke(p);
  };
  if (now) lit(now, now === '1864' ? COLOR.state : COLOR.park);
  if (before) {
    difference(x, v, before, now, COLOR.lost + 'b0');
    difference(x, v, now, before, COLOR.gained + 'b0');
  }
  if (state) lit(state, COLOR.state);
}

// the whole map tinted: land of Native people, not divided by any border
export function homeland(x, v, picture) {
  ground(x, v, picture, { year: 1850 });
  const [l, t, w, h] = v.frame;
  x.fillStyle = 'rgba(214,142,64,.34)';
  x.beginPath();
  x.roundRect(l, t, w, h, 8);
  x.fill();
}

// a ring on the map with a name beside it, on the side with more room
export function place(x, v, [east, south, name], size = 16, right = v.X(east) - v.frame[0] < v.frame[2] * 0.5) {
  const a = v.X(east),
    b = v.Z(south);
  x.beginPath();
  x.arc(a, b, 6, 0, 7);
  x.lineWidth = 6;
  x.strokeStyle = 'rgba(8,20,22,.75)';
  x.stroke();
  x.lineWidth = 2.6;
  x.strokeStyle = '#fff';
  x.stroke();
  if (name)
    words(x, name, a + (right ? 13 : -13), b + 5, { s: size, a: right ? 'left' : 'right', c: '#fff', halo: '#0b1a1c' });
}
// several places at once. Each name stands to the left or right of its ring, so that on a small map too no name lies on
// another name or on a ring
export function placeAll(x, v, list, size) {
  x.font = `600 ${size}px 'Source Sans 3',sans-serif`;
  const [l, , w] = v.frame,
    at = list.map(([east, south, name]) => {
      const a = v.X(east),
        b = v.Z(south),
        wide = x.measureText(name).width + 15,
        [up, down] = [b - size * 0.6, b + size * 0.6];
      return {
        ring: [a - 8, b - 8, a + 8, b + 8],
        left: [a - wide, up, a - 10, down],
        right: [a + 10, up, a + wide, down],
      };
    }),
    usual = at.map(p => (p.ring[0] + p.ring[2]) / 2 - l < w * 0.5);
  let best;
  for (let k = 0; k < 2 ** at.length; k++) {
    const sides = usual.map((right, i) => right !== !!((k >> i) & 1)),
      names = at.map((p, i) => (sides[i] ? p.right : p.left)),
      faults = names.reduce((n, q, i) => {
        const others = [...names.slice(i + 1), ...at.filter((p, j) => j !== i).map(p => p.ring)];
        return n + others.filter(r => meets(q, [r])).length + (q[0] < l || q[2] > l + w ? 1 : 0);
      }, 0),
      turned = sides.filter((right, i) => right !== usual[i]).length;
    if (!best || faults * 10 + turned < best.score) best = { score: faults * 10 + turned, sides };
  }
  list.forEach((p, i) => place(x, v, p, size, best.sides[i]));
}
