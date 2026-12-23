// The ground around both villages, seen from above: the river, meadows, roads, trees and houses of today.
import { LZ, un } from '../data.js';
import { dark } from '../kit.js';

// colors by day and in the dark theme. `old` and `now` are the two villages.
export const COLORS = () =>
  dark()
    ? {
        ground: '#1b2723',
        meadow: '#2b3d29',
        tree: '#2f5040',
        crown: '#3b634c',
        river: '#2f6379',
        bank: '#1a3a47',
        road: '#8f8a78',
        edge: '#131c19',
        path: '#726e5e',
        old: '#d98548',
        now: '#3fb0b8',
        house: '#58666a',
        gone: '#c9a58b',
        ink: '#eef4f1',
        halo: 'rgba(16,25,22,.86)',
      }
    : {
        ground: '#e4e4cc',
        meadow: '#cfdda9',
        tree: '#a9bd95',
        crown: '#8eaa80',
        river: '#8ec3da',
        bank: '#6aa6c0',
        road: '#fffdf4',
        edge: '#b9b195',
        path: '#a99d7e',
        old: '#9a4a1e',
        now: '#007c9a',
        house: '#a3a8a2',
        gone: '#9b7b67',
        ink: '#14282b',
        halo: 'rgba(250,249,238,.9)',
      };

let kept;
// everything in metres of the guide's own grid: x to the east, y to the north
export function ground() {
  return (kept =
    kept ||
    (async () => {
      const v = LZ('village'),
        [west, south] = v.box,
        metres = list => Float64Array.from(list, (n, i) => n * v.k + (i % 2 ? south : west)),
        shapes = o => Object.fromEntries(Object.entries(o).map(([key, list]) => [key, metres(list)]));
      return {
        box: v.box,
        roads: v.roads.map(([wide, line]) => [wide, metres(line)]),
        paths: v.paths.map(metres),
        river: v.river.map(metres),
        creeks: v.creeks.map(metres),
        meadows: v.meadows.map(metres),
        houses: v.houses.map(metres),
        shapes: { ...shapes(v.old), ...shapes(v.new) },
        trees: await treetops(v.box),
      };
    })());
}

// the treetops of the satellite estimate that the page on the laser scan uses, small ones first: [x, y, height] in metres
async function treetops([west, south, east, north]) {
  const L = LZ('lid'),
    [gaps, heights] = await Promise.all([un(L.tg), un(L.th)]),
    CELL = 5,
    out = [];
  let at = 0,
    cell = 0;
  for (let i = 0; i < L.tn; i++) {
    let shift = 0,
      gap = 0,
      byte;
    do {
      byte = gaps[at++];
      gap += (byte & 127) * 2 ** shift;
      shift += 7;
    } while (byte & 128);
    cell += gap;
    // a tree is known to five metres. Moved a little inside its square, the forest does not look like a chessboard.
    const shake = ((cell * 7919) % 97) / 97 - 0.5,
      shake2 = ((cell * 6131) % 89) / 89 - 0.5,
      x = 21000 + ((cell % L.tw) + 0.5 + shake * 0.8) * CELL,
      y = 33000 - (Math.floor(cell / L.tw) + 0.5 + shake2 * 0.8) * CELL;
    if (x > west && x < east && y > south && y < north) out.push([x, y, heights[i]]);
  }
  return out.sort((a, b) => a[2] - b[2]);
}

// a view: scale in pixels for a metre, and the place in the middle of the picture
export const project = (view, W, H) => ({
  X: x => W / 2 + (x - view.x) * view.k,
  Y: y => H / 2 - (y - view.y) * view.k,
});

export function trace(x, list, { X, Y }, close = true) {
  x.beginPath();
  for (let i = 0; i < list.length; i += 2) {
    const a = X(list[i]),
      b = Y(list[i + 1]);
    i ? x.lineTo(a, b) : x.moveTo(a, b);
  }
  if (close) x.closePath();
}

export function drawGround(x, W, H, g, view) {
  const c = COLORS(),
    p = project(view, W, H),
    k = view.k,
    fill = (list, color) => {
      x.fillStyle = color;
      trace(x, list, p);
      x.fill();
    },
    line = (list, color, width) => {
      x.strokeStyle = color;
      x.lineWidth = width;
      trace(x, list, p, false);
      x.stroke();
    };
  x.fillStyle = c.ground;
  x.fillRect(0, 0, W, H);
  x.lineJoin = x.lineCap = 'round';
  g.meadows.forEach(m => fill(m, c.meadow));
  g.river.forEach(r => {
    line(r, c.bank, Math.max(1.5, 1.6 * k));
    fill(r, c.river);
  });
  g.creeks.forEach(r => line(r, c.river, Math.max(1.5, 3 * k)));
  for (const [tx, ty, h] of g.trees) {
    const a = p.X(tx),
      b = p.Y(ty),
      r = Math.max(1, (1.1 + h * 0.075) * k);
    if (a < -r || b < -r || a > W + r || b > H + r) continue;
    x.fillStyle = c.tree;
    x.beginPath();
    x.arc(a, b, r, 0, 7);
    x.fill();
    if (r > 2) {
      x.fillStyle = c.crown;
      x.beginPath();
      x.arc(a - r * 0.18, b - r * 0.2, r * 0.62, 0, 7);
      x.fill();
    }
  }
  x.setLineDash([Math.max(2.5, 2.4 * k), Math.max(3, 2.6 * k)]);
  g.paths.forEach(r => line(r, c.path, Math.max(1, 1.1 * k)));
  x.setLineDash([]);
  const width = wide => Math.max(wide > 1 ? 2.2 : 1.4, (wide > 1 ? 7 : 4) * k);
  g.roads.forEach(([wide, r]) => line(r, c.edge, width(wide) + 2));
  g.roads.forEach(([wide, r]) => line(r, c.road, width(wide)));
}
