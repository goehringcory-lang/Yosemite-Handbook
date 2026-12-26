// Where the names beside the seed heads stand on the screen, in pixels. Each name stands on the side of its head where it
// covers no other name and hides the least of the other heads. The name of a part of the park stays clear of the other parts
// that have a name, so that nobody reads it as theirs. A name without a free place stays away.
import { clamp } from '../kit.js';

// how far to the right of its head a name stands, and how far up
const SIDES = {
  above: [0, 1],
  right: [1, 0],
  left: [-1, 0],
  below: [0, -1],
  'above right': [0.7, 0.7],
  'above left': [-0.7, 0.7],
  'below right': [0.7, -0.7],
  'below left': [-0.7, -0.7],
};

const meet = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

// how far the middle of a head is from a box
const away = (box, { x, y }) => Math.hypot(Math.max(box[0] - x, 0, x - box[2]), Math.max(box[1] - y, 0, y - box[3]));

// 0: the box leaves the head free, 1: it lies on the middle of the head
const hides = (box, c, margin = 0) => Math.max(0, 1 - away(box, c) / (c.r + margin));

// All places a name could take, each with its cost.
// n: x and y (the middle of its head), w and h (the size of the name), mine and others (heads with x, y, r, and clear: how
// far from its middle the name of another part of the park has to stay), part (true for the name of a part of the park),
// side (the side in the data), and was (the side it stands on now).
// room: left, top, end and foot of the free room, width of the map, over (what lies above the map), and moving (true while
// the map turns: then a name keeps its side as long as it can)
const spots = (n, { left, top, end, foot, width, over, moving }) => {
  const reach = (k, s) => Math.max(...n.mine.map(c => s * (c[k] - n[k]) + c.r)),
    rim = [reach('x', -1), reach('x', 1), reach('y', -1), reach('y', 1)]; // left, right, up, down
  return Object.entries(SIDES).flatMap(([side, [dx, dy]]) => {
    let x = n.x + dx * (rim[dx < 0 ? 0 : 1] + 7) + (Math.sign(dx) * n.w) / 2;
    const y = n.y - dy * (rim[dy < 0 ? 3 : 2] + 6) + (n.h * (1 - Math.sign(dy))) / 2; // its lower edge
    if (n.x > 0 && n.x < width) x = clamp(x, n.w / 2 + 5, width - n.w / 2 - 5); // a name that would run over the edge moves in
    const box = [x - n.w / 2 - 5, y - n.h, x + n.w / 2 + 5, y];
    if (box[0] < left || box[2] > end || y <= top || y >= foot || over.some(b => meet(box, b))) return [];
    if (n.part && n.others.some(c => away(box, c) < c.clear)) return [];
    const heads = [...n.mine.map(c => hides(box, c) * c.r), ...n.others.map(c => hides(box, c, 9) * c.r)],
      cost =
        heads.reduce((s, v) => s + v, 0) / 12 +
        (side === (n.side || 'above') ? 0 : dx && dy ? 0.8 : 0.5) +
        (side === n.was ? 0 : moving ? 2 : 0.3);
    return { side, x, y, box, cost };
  });
};

// The best spot for each name, or null. The first names come first; a name that finds no room gets a try before all others
export function placeNames(names, room) {
  const free = names.map(n => (n.mine.length ? spots(n, room).sort((a, b) => a.cost - b.cost) : [])),
    // what it costs to leave a name out
    loss = names.map((n, i) => 12 - i / names.length + (room.moving && n.was ? 4 : 0)),
    round = order => {
      const spot = names.map(() => null);
      let cost = 0;
      for (const i of order) {
        spot[i] = free[i].find(o => !spot.some(s => s && meet(o.box, s.box))) || null;
        cost += spot[i] ? spot[i].cost : loss[i];
      }
      return { order, spot, cost };
    };
  let best = round([...names.keys()].sort((a, b) => (room.moving ? !names[a].was - !names[b].was : 0)));
  for (const i of names.keys())
    if (!best.spot[i] && free[i].length) {
      const next = round([i, ...best.order.filter(k => k !== i)]);
      if (next.cost < best.cost) best = next;
    }
  return best.spot;
}
