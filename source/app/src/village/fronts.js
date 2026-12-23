// The house fronts on Main Street in 1913, drawn to scale. One unit is one foot: a runs to the right, b runs up from the ground.
// Sizes and materials come from Major Benson's inspection of 1906 and from a list of the hotel company of 1923.
// Where neither says anything, the front is our own guess. The words beside the picture say so (GUESS).
import { rng } from '../kit.js';

let night = false;
const toned = {};
// a color by day, or the same color after sunset
function tone(hex) {
  if (!night) return hex;
  return (toned[hex] ||=
    'rgb(' + [0.36, 0.43, 0.56].map((f, i) => Math.round(parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16) * f)) + ')');
}
function rect(x, a, b, w, h, color) {
  x.fillStyle = tone(color);
  x.fillRect(a, b, w, h);
}
function trace(x, points) {
  x.beginPath();
  points.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
}
function line(x, points, color, width = 0.3) {
  trace(x, points);
  x.strokeStyle = tone(color);
  x.lineWidth = width;
  x.stroke();
}
// the lines that show what a wall or a roof is made of
const PATTERN = {
  boards(a, b, w, h, l) {
    for (let q = b + 0.8; q < b + h; q += 0.8) l(a, q, a + w, q);
  },
  battens(a, b, w, h, l) {
    for (let q = a + 0.6; q < a + w; q += 1.25) l(q, b, q, b + h);
  },
  shakes(a, b, w, h, l, random) {
    for (let q = b; q < b + h; q += 1.2) {
      l(a, q, a + w, q);
      for (let p = a + random(); p < a + w; p += 0.55 + random() * 0.8) l(p, q, p, q + 1.2);
    }
  },
  stone(a, b, w, h, l, random) {
    for (let q = b; q < b + h; q += 1.5) {
      l(a, q, a + w, q);
      for (let p = a + random() * 2; p < a + w; p += 1.6 + random() * 1.6) l(p, q, p, q + 1.5);
    }
  },
  bark(a, b, w, h, l) {
    for (let p = a - h; p < a + w; p += 1.1) {
      l(p, b, p + h, b + h);
      l(p + h, b, p, b + h);
    }
  },
};
function face(x, points, color, style, seed = 7) {
  const as = points.map(p => p[0]),
    bs = points.map(p => p[1]),
    [a, b] = [Math.min(...as), Math.min(...bs)];
  x.save();
  trace(x, points);
  x.fillStyle = tone(color);
  x.fill();
  x.clip();
  x.beginPath();
  PATTERN[style](
    a,
    b,
    Math.max(...as) - a,
    Math.max(...bs) - b,
    (p, q, r, s) => {
      x.moveTo(p, q);
      x.lineTo(r, s);
    },
    rng(seed),
  );
  x.strokeStyle = 'rgba(30,18,8,.27)';
  x.lineWidth = 0.13;
  x.stroke();
  x.restore();
}
const wall = (x, a, b, w, h, color, style) =>
  face(
    x,
    [
      [a, b],
      [a + w, b],
      [a + w, b + h],
      [a, b + h],
    ],
    color,
    style,
  );
const WHITE = '#f3eddd',
  ROOF = '#6d5a49';

// a wall with a pointed top, and the edges of the roof
function gable(x, { a = 0, w, h, rise, color, style, roof = ROOF, trim = WHITE, over = 1.6 }) {
  const top = [a + w / 2, h + rise],
    slope = rise / (w / 2);
  face(x, [[a, 0], [a + w, 0], [a + w, h], top, [a, h]], color, style); // prettier-ignore
  const edge = [
    [a - over, h - over * slope],
    [top[0], top[1] + 0.5],
    [a + w + over, h - over * slope],
  ];
  line(x, edge, trim, 1.1);
  line(
    x,
    edge.map(([p, q]) => [p, q + 0.7]),
    roof,
    0.8,
  );
}
// a wall under the long side of a roof
function eaves(x, { a = 0, w, h, rise, color, style, roof = ROOF, hip = 0, over = 1.8 }) {
  wall(x, a, 0, w, h, color, style);
  x.fillStyle = 'rgba(20,12,6,.3)';
  x.fillRect(a, h - 1.6, w, 1.6);
  cover(x, a - over, w + 2 * over, h - 0.4, rise, roof, hip);
}
function cover(x, a, w, b, rise, color = ROOF, hip = 0) {
  face(x, [[a, b], [a + w, b], [a + w - hip, b + rise], [a + hip, b + rise]], color, 'shakes', 11); // prettier-ignore
  line(x, [[a, b], [a + w, b]], WHITE, 0.55); // prettier-ignore
}
function glass(x, a, b, w = 3, h = 5, across = 2, up = 2, trim = WHITE) {
  rect(x, a - 0.45, b - 0.45, w + 0.9, h + 0.9, trim);
  x.fillStyle = night ? '#ffd27a' : '#41565c';
  x.fillRect(a, b, w, h);
  if (!night) {
    x.fillStyle = 'rgba(214,236,240,.34)';
    trace(x, [
      [a, b + h],
      [a + w * 0.55, b + h],
      [a, b + h * 0.35],
    ]);
    x.fill();
  }
  for (let i = 1; i < across; i++) line(x, [[a + (w * i) / across, b], [a + (w * i) / across, b + h]], trim, 0.25); // prettier-ignore
  for (let i = 1; i < up; i++) line(x, [[a, b + (h * i) / up], [a + w, b + (h * i) / up]], trim, 0.25); // prettier-ignore
}
function door(x, a, b = 0.6, w = 3.2, h = 7, color = '#5c4632', trim = WHITE) {
  rect(x, a - 0.45, b, w + 0.9, h + 0.45, trim);
  rect(x, a, b, w, h, color);
  rect(x, a + 0.5, b + 0.7, w - 1, h * 0.36, '#4a3727');
  x.fillStyle = night ? '#ffd27a' : '#41565c';
  x.fillRect(a + 0.5, b + h * 0.52, w - 1, h * 0.38);
}
// floors with posts in front of a house; the last number of levels is the height of the porch roof
function porch(x, { a, w, levels, step = 8, color = WHITE, rail = true, roof = ROOF, rise = 2.2, gate = null }) {
  const count = Math.max(1, Math.round(w / step));
  levels.slice(0, -1).forEach((b, i) => {
    const top = levels[i + 1];
    x.fillStyle = 'rgba(20,12,6,.3)';
    x.fillRect(a, b, w, top - b);
    rect(x, a - 0.4, b, w + 0.8, 0.65, '#a08a6b');
    if (rail)
      for (let j = 0; j < count; j++) {
        const [p, q] = [a + (w * j) / count, a + (w * (j + 1)) / count];
        if (!i && gate !== null && gate > p && gate < q) continue; // the way in
        line(x, [[p, b + 3.4], [q, b + 3.4]], color, 0.35); // prettier-ignore
        for (let r = p + 0.7; r < q; r += 0.8) line(x, [[r, b + 0.6], [r, b + 3.4]], color, 0.16); // prettier-ignore
      }
    for (let j = 0; j <= count; j++) rect(x, a + (w * j) / count - 0.3, b, 0.6, top - b, color);
  });
  cover(x, a - 1.2, w + 2.4, levels.at(-1) - 0.3, rise, roof, 1.2);
}
function chimney(x, a, b, h, color = '#8c5a45') {
  wall(x, a, b, 2.6, h, color, 'stone');
  rect(x, a - 0.3, b + h, 3.2, 0.6, '#5c3d31');
}
const every = (from, step, count, f) => Array.from({ length: count }, (_, i) => f(from + i * step));

// key: [width, height, how to draw it]
export const FRONTS = {
  store: [25, 32, x => {
    gable(x, { w: 25, h: 19, rise: 8, color: '#8d6b49', style: 'shakes' });
    wall(x, 0, 0, 25, 10, '#d8caa3', 'boards');
    glass(x, 2, 2.6, 6.5, 5.4, 3, 2);
    glass(x, 16.5, 2.6, 6.5, 5.4, 3, 2);
    door(x, 10, 0.6, 5, 7.4);
    every(4.5, 12.6, 2, a => glass(x, a, 12, 3.4, 5));
    porch(x, { a: -0.5, w: 26, levels: [0, 9.6], rail: false, step: 8.6 });
  }],
  boysen: [42, 19, x => {
    eaves(x, { a: 15, w: 27, h: 9.5, rise: 5.5, color: '#a78c69', style: 'battens' });
    every(20, 10.5, 2, a => glass(x, a, 2.8, 7, 4.8, 3, 2));
    gable(x, { w: 16, h: 10, rise: 6, color: '#b0946f', style: 'battens' });
    glass(x, 2, 2.8, 6, 5, 3, 2);
    door(x, 10.6);
  }],
  foley: [24, 18, x => {
    eaves(x, { w: 24, h: 9.6, rise: 7, color: '#96734e', style: 'shakes' });
    glass(x, 2.6, 2.8, 5, 4.8);
    glass(x, 16.4, 2.8, 5, 4.8);
    door(x, 10.4);
  }],
  office: [38, 50, x => {
    eaves(x, { w: 38, h: 19, rise: 9, hip: 9, color: '#7f6448', style: 'shakes' });
    wall(x, 0, 0, 38, 10, '#8d7f62', 'boards');
    every(4, 9.2, 4, a => glass(x, a, 11.8, 3.2, 5));
    glass(x, 4, 2.8, 5, 5);
    glass(x, 28.6, 2.8, 5, 5);
    door(x, 17.2, 0.6, 3.6);
    porch(x, { a: 2, w: 34, levels: [0, 9.8], step: 6.8, gate: 19 });
    line(x, [[43, 0], [43, 46]], '#e5e0d2', 0.45); // prettier-ignore
    rect(x, 43.3, 38.6, 11.5, 6.6, '#f1ece0');
    every(38.6, 1.02, 4, b => rect(x, 43.3, b * 1, 11.5, 0.5, '#a63b34'));
    every(42.2, 1.1, 3, b => rect(x, 43.3, b, 11.5, 0.5, '#a63b34'));
    rect(x, 43.3, 41.7, 5, 3.5, '#33466b');
  }],
  best: [15, 18, x => {
    gable(x, { w: 15, h: 10, rise: 5.6, color: '#b8b1a3', style: 'stone' });
    glass(x, 1.8, 2.8, 5.4, 5, 3, 2);
    door(x, 9.6);
  }],
  pavilion: [54, 26, x => {
    rect(x, 0, 2.2, 54, 11, '#2d2a22');
    every(3, 6, 8, a => rect(x, a, 4, 3.4, 9, '#51604a'));
    every(0, 9, 7, a => rect(x, a - 0.5, 0, 1, 14, '#9b7a55'));
    rect(x, -1.5, 0, 57, 2.4, '#8a6d4c');
    line(x, [[0, 5.6], [54, 5.6]], '#c9b48f', 0.4); // prettier-ignore
    cover(x, -3, 60, 13, 9, '#6d5a49', 11);
    every(4.5, 9, 6, a => {
      x.fillStyle = night ? '#ffe08a' : '#fff4c8';
      x.beginPath();
      x.arc(a, 11.6, 0.8, 0, 7);
      x.fill();
    });
  }],
  cosmo: [41, 21, x => {
    wall(x, 8, 0, 25, 10, '#d5c9a8', 'boards');
    glass(x, 10.6, 2.8, 4, 5);
    glass(x, 26.4, 2.8, 4, 5);
    door(x, 18.4, 0.6, 4, 7.2);
    porch(x, { a: 0.6, w: 39.8, levels: [0, 9.6], step: 6.6, rise: 8, gate: 20.5 });
  }],
  ivy: [50, 21, x => {
    eaves(x, { w: 50, h: 10.4, rise: 8, color: '#c6c9b0', style: 'boards' });
    every(3.4, 8, 3, a => glass(x, a, 2.8, 3.4, 5));
    every(36.5, 6.6, 2, a => glass(x, a, 2.8, 3.4, 5));
    door(x, 28.4);
    porch(x, { a: 1, w: 48, levels: [0, 9.6], step: 8, gate: 30, rise: 2.4 });
    chimney(x, 11, 17, 4.5);
  }],
  sentinel: [147, 34, x => {
    // River Cottage at the left, the hotel at the right, with stairs and porches between them
    eaves(x, { w: 42, h: 19, rise: 7, color: '#ddd6c2', style: 'boards' });
    every(3, 6.7, 6, a => (glass(x, a, 2.6, 3, 5.2), glass(x, a, 12, 3, 5.2)));
    porch(x, { a: 0, w: 42, levels: [0, 9.6, 18.6], step: 7, gate: 24.5, rise: 1.8 });
    for (const b of [1, 10.4]) line(x, [[42, b], [51.5, b + 8.6]], '#b49a75', 1.1); // prettier-ignore
    for (const b of [4.2, 13.6]) line(x, [[42, b], [51.5, b + 8.6]], WHITE, 0.35); // prettier-ignore
    eaves(x, { a: 52, w: 95, h: 20.4, rise: 9, color: '#ece7d9', style: 'boards' });
    every(55, 7.02, 13, a => {
      if (a > 95 && a < 101) door(x, a, 0.6, 3.6);
      else glass(x, a, 2.6, 3, 5.4);
      glass(x, a, 12.4, 3, 5.4);
    });
    porch(x, { a: 52, w: 95, levels: [0, 10, 20], step: 7.9, gate: 98.5, rise: 1.8 });
    chimney(x, 74, 27, 5);
    chimney(x, 121, 27, 5);
    every(127, 6.4, 4, a => rect(x, a, -9, 0.9, 9, '#6f5a43')); // the part over the river
  }],
  cedar: [82, 70, x => {
    eaves(x, { w: 60, h: 18.6, rise: 7, color: '#a3825b', style: 'boards' });
    every(3.4, 7.2, 8, a => {
      if (a > 30 && a < 33) door(x, a);
      else glass(x, a, 2.6, 3, 5);
      glass(x, a, 11.8, 3, 5);
    });
    porch(x, { a: 0, w: 60, levels: [0, 9.4, 18.2], step: 7.5, gate: 34, rise: 1.8, color: '#e6d9bc' });
    chimney(x, 14, 24, 5);
    // the Big Tree Room, with the living incense cedar that stood in it
    eaves(x, { a: 60, w: 22, h: 10, rise: 6, color: '#94744f', style: 'boards' });
    glass(x, 63, 2.8, 3.4, 5);
    glass(x, 75.4, 2.8, 3.4, 5);
    door(x, 69.2);
    face(x, [[67.4, 12.4], [74.4, 12.4], [73.4, 70], [68.4, 70]], '#8a4f33', 'battens'); // prettier-ignore
  }],
  oak: [75, 31, x => {
    eaves(x, { w: 75, h: 18.8, rise: 7.6, color: '#b9ad90', style: 'boards' });
    every(3.4, 7.3, 10, a => {
      if (a > 32 && a < 40) door(x, a);
      else glass(x, a, 2.6, 3, 5);
      glass(x, a, 11.8, 3, 5);
    });
    porch(x, { a: 0, w: 75, levels: [0, 9.4, 18.2], step: 7.5, gate: 34, rise: 1.8 });
  }],
  rock: [56, 28, x => {
    eaves(x, { w: 56, h: 11, rise: 11.5, color: '#a59a80', style: 'boards' });
    every(4, 8.6, 6, a => (a > 28 && a < 32 ? door(x, a) : glass(x, a, 2.8, 3.2, 5)));
    porch(x, { a: 1, w: 54, levels: [0, 9.6], step: 7.7, gate: 31.5 });
    every(8, 17, 3, a => {
      wall(x, a, 13.4, 6, 5, '#a59a80', 'boards');
      glass(x, a + 1.5, 14, 3, 3.8);
      line(x, [[a - 0.9, 18], [a + 3, 20.6], [a + 6.9, 18]], WHITE, 0.8); // prettier-ignore
    });
  }],
  wells: [24, 20, x => {
    gable(x, { w: 24, h: 10, rise: 7, color: '#7c5233', style: 'bark', trim: '#c49a63', over: 2.6 });
    every(0, 4.8, 6, a => rect(x, a - 0.45, 0, 0.9, 10, '#c49a63'));
    for (const b of [0.2, 3.6, 9.6]) rect(x, -0.6, b, 25.2, 0.8, '#c49a63');
    glass(x, 2.4, 4.8, 4.6, 4, 2, 2, '#d7b27c');
    glass(x, 17, 4.8, 4.6, 4, 2, 2, '#d7b27c');
    door(x, 10.4, 0.2, 3.4, 7.2, '#4e3422', '#d7b27c');
  }],
  bakery: [22, 25, x => {
    chimney(x, 2.6, 9, 12, '#9a5b42');
    gable(x, { w: 22, h: 10, rise: 7, color: '#d9ceb2', style: 'battens' });
    glass(x, 2.6, 2.8, 5.6, 5, 3, 2);
    door(x, 11);
    glass(x, 16, 3.4, 3.2, 4.4);
  }],
  degnan: [48, 32, x => {
    eaves(x, { a: 32, w: 16, h: 9.4, rise: 5, color: '#efeadd', style: 'battens' });
    glass(x, 38, 2.8, 3.6, 5);
    eaves(x, { w: 32, h: 18.6, rise: 8, color: '#f2eee2', style: 'battens' });
    every(4, 10.2, 3, a => glass(x, a, 11.8, 3.4, 5));
    glass(x, 4, 2.8, 3.4, 5);
    glass(x, 24.4, 2.8, 3.4, 5);
    door(x, 14.4);
    porch(x, { a: 1.5, w: 29, levels: [0, 9.4], step: 7.2, gate: 16 });
    chimney(x, 22, 25, 5);
  }],
  butcher: [28, 20, x => {
    eaves(x, { a: 17, w: 11, h: 8.6, rise: 4.4, color: '#a69a82', style: 'boards' });
    gable(x, { w: 18, h: 10, rise: 6, color: '#bcae91', style: 'boards' });
    glass(x, 2.4, 2.8, 5.4, 4.8, 3, 2);
    door(x, 11, 0.6, 4, 7.2);
  }],
  pillsbury: [40, 20, x => {
    eaves(x, { w: 40, h: 10, rise: 7.4, color: '#9fab92', style: 'boards' });
    glass(x, 2.4, 2.6, 7.4, 5.4, 4, 2);
    glass(x, 11.6, 2.6, 5.4, 5.4, 3, 2);
    door(x, 18.6, 0.6, 3.6);
    glass(x, 24.4, 2.6, 5.4, 5.4, 3, 2);
    glass(x, 31.4, 2.6, 6.4, 5.4, 3, 2);
  }],
  chapel: [26, 62, x => {
    const [dark, light] = ['#5f4636', '#e8dfc8'];
    gable(x, { w: 26, h: 13, rise: 15, color: dark, style: 'battens', trim: light, over: 2 });
    for (const a of [2.6, 20.2]) {
      glass(x, a, 4, 3.2, 6, 2, 3, light);
      line(x, [[a - 0.6, 10.4], [a + 1.6, 12.8], [a + 3.8, 10.4]], light, 0.6); // prettier-ignore
    }
    wall(x, 8, 0, 10, 33, dark, 'battens');
    for (const b of [0.3, 15, 24, 33]) rect(x, 7.6, b, 10.8, 0.7, light);
    for (const a of [7.6, 17.7]) rect(x, a, 0, 0.7, 33, light);
    door(x, 10.6, 0.6, 4.8, 8.4, '#7a5a3f', light);
    glass(x, 11.4, 17, 3.2, 5, 2, 2, light);
    rect(x, 10.4, 25.6, 5.2, 6.2, '#241b14');
    x.fillStyle = tone('#b08d3e');
    x.beginPath();
    x.arc(13, 28.2, 1.5, 0, 7);
    x.fill();
    face(x, [[6.4, 33.6], [19.6, 33.6], [13, 60]], '#5b4a3c', 'shakes'); // prettier-ignore
  }],
}; // prettier-ignore

// these fronts follow no description: their form is a guess
export const GUESS = ['office', 'pavilion', 'bakery', 'butcher', 'oak', 'rock', 'ivy'];

// draws one house with its left end at a and its floor at b, k pixels to a foot
export function drawFront(x, key, a, b, k, atNight) {
  night = atNight;
  x.save();
  x.translate(a, b);
  x.scale(k, -k);
  x.lineJoin = 'miter';
  x.fillStyle = 'rgba(20,14,8,.22)';
  x.fillRect(-1.5, -0.9, FRONTS[key][0] + 4, 1.2);
  FRONTS[key][2](x);
  x.restore();
}
