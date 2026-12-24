// "Nuts, cams and pitons": put a piece of gear into a crack and pull on it. A drawing to show the idea,
// not instruction in how to climb. The cam's numbers come from its patent: the curve meets the rock at about
// 14 degrees from the horizontal, so each wall is pushed about 1 / (2 tan 14°) = 2 times as hard as the pull.
import { H } from '../chart.js';
import { canvas, calm, clamp, rng, words as label } from '../kit.js';
import { A } from '../tool.js';
import { photoBeside } from './common.js';
import { CLIMB_SOURCES, OLD } from './sources.js';

const SRC = { ...OLD, ...CLIMB_SOURCES };
const CAM = (13.75 * Math.PI) / 180;

export const GEAR = [
  {
    id: 'chock',
    name: 'Chockstone',
    when: 'The oldest type',
    p: 'A stone wedged where a crack narrows. Early climbers tied loops around chockstones they found in place, then began carrying small stones of their own to wedge into cracks.',
    src: 'nutw',
  },
  {
    id: 'nut',
    name: 'Nut',
    when: 'Britain, 1950s and 1960s',
    p: 'A metal wedge on a wire, also called a stopper. Early climbers made them from machine nuts found beside railroad tracks, drilling out the threads and threading cord through them. Royal Robbins brought the idea to Yosemite and climbed the Nutcracker using only nuts in 1967.',
    src: 'cleanw',
  },
  {
    id: 'hex',
    name: 'Hex',
    when: 'Chouinard and Frost',
    p: 'A six-sided, intentionally asymmetric metal tube. Oriented one way, it acts as a simple wedge. In a straight crack, a downward pull twists it so it locks tighter against the rock. Yvon Chouinard designed the Hexentric with Tom Frost.',
    src: 'nutw',
  },
  {
    id: 'cam',
    name: 'Cam',
    when: 'Friends, 1978',
    p: 'Spring-loaded curved lobes. Pull the trigger, slide the unit into a crack, and release. A pull on the stem tries to rotate the lobes, driving them harder into the walls. Their curve meets the rock at about 14 degrees, pushing each wall about twice as hard as the pull so friction holds. Ray Jardine’s “Friends” made straight cracks far easier to protect.',
    src: 'camw',
  },
  {
    id: 'piton',
    name: 'Piton',
    when: 'Hammered in',
    p: 'A steel spike with an eye for clipping, hammered directly into a crack. Blacksmith John Salathé forged hardened steel pitons in the 1940s. Repeatedly driving and removing pitons chips the rock, leaving scars that widen each time.',
    src: 'salathe',
  },
  {
    id: 'bolt',
    name: 'Bolt',
    when: 'Drilled into blank rock',
    p: 'Where no crack exists, a climber drills a hole and sets a permanent bolt with a metal hanger. Harding’s first team placed about 125 on the Nose. Power drills are prohibited in Yosemite.',
    src: 'cleanw',
  },
];
const CRACKS = [
  ['narrow', 'Narrows'],
  ['straight', 'Straight'],
  ['flare', 'Widens'],
];
// what happens: 'holds', 'slips', or 'maybe' (holds a gentle pull only)
export const RESULT = {
  chock: {
    narrow: ['holds', 'The stone cannot slip past the constriction below it.'],
    straight: ['slips', 'Nothing below it narrows enough to catch the stone.'],
    flare: ['slips', 'The crack only widens below it.'],
  },
  nut: {
    narrow: ['holds', 'The wedge cannot slide past the narrow section below it.'],
    straight: ['slips', 'Straight sides offer nothing for a wedge to catch against.'],
    flare: ['slips', 'The crack only widens below it.'],
  },
  hex: {
    narrow: ['holds', 'It holds passively as a wedge.'],
    straight: ['holds', 'Its asymmetric shape twists and locks between the two walls.'],
    flare: ['slips', 'The walls widen below it.'],
  },
  cam: {
    narrow: ['holds', 'The lobes open to fit and press outward against both walls.'],
    straight: ['holds', 'Cams are built for straight-sided cracks like this.'],
    flare: ['maybe', 'Flaring cracks challenge cams; a hard pull may bring the unit out.'],
  },
  piton: {
    narrow: ['holds', 'Driven in tightly, the rock grips the spike.'],
    straight: ['holds', 'Driven in tightly, the rock grips the spike.'],
    flare: ['maybe', 'It grips only where driven and may pull out.'],
  },
  bolt: {
    narrow: ['holds', 'A bolt anchors directly into solid rock and needs no crack.'],
    straight: ['holds', 'A bolt anchors directly into solid rock and needs no crack.'],
    flare: ['holds', 'A bolt anchors directly into solid rock and needs no crack.'],
  },
};
// a real one of each, where there is a photograph
const REAL = {
  nut: ['cl_nut', 'A real nut'],
  hex: ['cl_tf_chouinard', 'Real hexes'],
  cam: ['cl_cam', 'A real cam'],
  piton: ['cl_pitons34', 'Real pitons'],
};
const WORD = { holds: 'It holds', slips: 'It slips out', maybe: 'It may slip' };

let piece = 'cam',
  shape = 'straight';

export function gear() {
  let pull = 0,
    g,
    box,
    real, // the photograph in the corner
    fall = null; // when the piece began to slip
  A.pane(host => {
    const v = H('div', { class: 'v cl-gear' }, host);
    box = H('div', { class: 't al-t cl-tbl' }, host);
    g = canvas(v, draw, { 'aria-label': 'A crack in granite with a piece of climbing gear in it' });
    real = photoBeside(v);
    real.show(...(REAL[piece] || []));
  }, 'duo story');
  A.seg(
    GEAR.map(q => [q.id, q.name]),
    piece,
    v => {
      piece = v;
      real.show(...(REAL[piece] || []));
      reset();
    },
  );
  A.seg(CRACKS, shape, v => {
    shape = v;
    real.close();
    reset();
  });
  const set = A.slider({
    min: 0,
    max: 10,
    v: 0,
    label: 'Pull on it',
    f: v => (v ? String(v) : 'no pull'),
    on: v => {
      pull = v;
      if (v) real.close();
      const out = slipping();
      if (out && !fall) {
        fall = performance.now();
        g && g.run();
      }
      if (!out) {
        fall = null;
        g && g.stop();
      }
      if (g && !fall) g.redraw();
      write();
    },
  });
  A.note('Conceptual illustration only. This diagram is not climbing instruction.');
  A.table(
    ['Gear', 'Crack narrows downward', 'Straight sides', 'Crack widens downward'],
    GEAR.map(q => [q.name, ...CRACKS.map(([c]) => WORD[RESULT[q.id][c][0]])]),
    'what holds where',
  );

  function reset() {
    fall = null;
    set(0);
  }
  function slipping() {
    const r = RESULT[piece][shape][0];
    return (r === 'slips' && pull > 2) || (r === 'maybe' && pull > 6);
  }
  function write() {
    if (!box) return;
    const q = GEAR.find(q => q.id === piece),
      [r, why] = RESULT[piece][shape];
    box.textContent = '';
    H('p', { class: 'al-when' }, box, q.when);
    H('h3', {}, box, q.name);
    H('p', {}, box, q.p);
    const res = H('p', { class: 'cl-res ' + r }, box);
    H('strong', {}, res, `In a crack that ${shape === 'narrow' ? 'narrows' : shape === 'flare' ? 'widens' : 'has straight sides'}: ${WORD[r].toLowerCase()}.`);
    H('span', {}, res, ' ' + why);
    if (piece === 'cam' && r === 'holds' && pull)
      H('p', { class: 'cl-ft' }, box, `Pull ${pull}: the cam pushes each wall with about ${Math.round(pull / (2 * Math.tan(CAM)))}.`);
    const s = H('p', { class: 'al-cr' }, box, 'Source: ');
    H('a', { href: SRC[q.src][1], target: '_blank', rel: 'noopener' }, s, SRC[q.src][0]);
  }

  // ---------- the drawing
  function draw(x, W, Hh) {
    const S = Math.min(W, Hh),
      cx = W * 0.5,
      y0 = Hh * 0.4,
      b = S * 0.085;
    // half the width of the crack at height y
    const half = y => {
      const t = (y - y0) / S;
      if (shape === 'narrow') return Math.max(S * 0.02, b - t * S * 0.2);
      if (shape === 'flare') return Math.max(S * 0.02, b + t * S * 0.2);
      return b;
    };
    granite(x, W, Hh, cx, half);
    const r = RESULT[piece][shape][0];
    let drop = 0,
      tilt = 0;
    if (fall) {
      const t = calm() ? 2 : (performance.now() - fall) / 1000;
      drop = Math.min(Hh, t * t * S * 0.9);
      tilt = Math.min(0.5, t * 0.6);
      if (drop >= Hh) g.stop();
    } else if (r !== 'holds') drop = Math.min(3, pull);
    const settle = fall ? 0 : Math.min(4, pull * 0.4);
    x.save();
    x.translate(cx, y0 + drop + settle);
    x.rotate(piece === 'bolt' ? 0 : tilt);
    x.translate(-cx, -y0);
    const push = !fall && pull > 0 && r !== 'slips';
    if (piece === 'chock') chockstone(x, cx, y0, half, S, pull);
    if (piece === 'nut') nut(x, cx, y0, half, S);
    if (piece === 'hex') hex(x, cx, y0, half, S, pull);
    if (piece === 'cam') cam(x, cx, y0, half, S, pull);
    if (piece === 'piton') piton(x, cx, y0, half, S, pull);
    if (piece === 'bolt') bolt(x, cx + S * 0.27, y0, S);
    // the load: a carabiner, the rope and the pull
    const bx = piece === 'bolt' ? cx + S * 0.27 : cx,
      by = y0 + S * (piece === 'cam' ? 0.34 : piece === 'bolt' ? 0.07 : 0.28);
    carabiner(x, bx, by, S);
    rope(x, bx, by + S * 0.09, Hh);
    x.restore();
    if (pull && !fall) arrow(x, bx + S * 0.09, by + S * 0.03, 0, S * 0.04 + pull * S * 0.018, '#ffd34d', 'pull');
    // what the walls feel
    if (push && piece !== 'bolt') {
      const k = piece === 'cam' || piece === 'hex' ? pull / (2 * Math.tan(CAM)) : pull,
        len = S * 0.03 + k * S * 0.008,
        yy = piece === 'cam' ? y0 + (half(y0) / Math.cos(CAM)) * Math.sin(CAM) : y0;
      [-1, 1].forEach(side =>
        arrow(x, cx + side * (half(yy) + 3), yy, side * len, 0, '#ff8a5c', piece === 'cam' && side > 0 ? 'push' : ''),
      );
    }
    // the verdict
    const badge = WORD[r],
      col = r === 'holds' ? '#1f7a4d' : r === 'slips' ? '#b0351c' : '#a86400';
    x.font = "700 19px 'National Park',sans-serif";
    const w = x.measureText(badge).width + 26;
    x.fillStyle = col;
    x.beginPath();
    x.roundRect(14, 14, w, 34, 8);
    x.fill();
    label(x, badge, 27, 37, { s: 19, w: 700, f: "'National Park',sans-serif", c: '#fff' });
    label(x, 'A drawing', 14, Hh - 12, { s: 15, w: 600, c: '#14201f', halo: '#eef3f4' });
  }
}

// two blocks of granite with a crack between them
function granite(x, W, Hh, cx, half) {
  x.fillStyle = '#151c1c';
  x.fillRect(0, 0, W, Hh);
  [-1, 1].forEach(side => {
    const r = rng(side > 0 ? 71 : 37);
    x.beginPath();
    x.moveTo(side < 0 ? 0 : W, 0);
    for (let y = 0; y <= Hh + 12; y += 12) x.lineTo(cx + side * (half(y) + (r() - 0.5) * 3.2), y);
    x.lineTo(side < 0 ? 0 : W, Hh + 12);
    x.closePath();
    const g = x.createLinearGradient(side < 0 ? 0 : W, 0, cx, 0);
    g.addColorStop(0, '#b9b2a4');
    g.addColorStop(1, '#d8d2c5');
    x.fillStyle = g;
    x.fill();
    x.save();
    x.clip();
    // the crystals of the granite
    for (let i = 0; i < 1100; i++) {
      const u = r() * W,
        v = r() * Hh,
        k = r();
      x.fillStyle = k < 0.14 ? 'rgba(40,38,34,.55)' : k < 0.3 ? 'rgba(255,255,255,.55)' : 'rgba(150,120,100,.22)';
      x.fillRect(u, v, 1 + r() * 2.6, 1 + r() * 2.2);
    }
    // a shadow along the edge of the crack
    x.strokeStyle = 'rgba(20,24,24,.34)';
    x.lineWidth = 9;
    x.beginPath();
    for (let y = 0; y <= Hh + 12; y += 12) x.lineTo(cx + side * (half(y) + 1), y);
    x.stroke();
    x.restore();
  });
}

const metal = (x, a, b, c, d) => {
  const g = x.createLinearGradient(a, b, c, d);
  g.addColorStop(0, '#e8edf0');
  g.addColorStop(0.45, '#9aa7ae');
  g.addColorStop(1, '#5c6a72');
  return g;
};
function poly(x, pts, fill, edge = '#26333a') {
  x.beginPath();
  pts.forEach(([u, v], i) => (i ? x.lineTo(u, v) : x.moveTo(u, v)));
  x.closePath();
  x.fillStyle = fill;
  x.fill();
  x.strokeStyle = edge;
  x.lineWidth = 2;
  x.stroke();
}
function cord(x, pts, color, w) {
  x.strokeStyle = color;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.beginPath();
  pts.forEach(([u, v], i) => (i ? x.lineTo(u, v) : x.moveTo(u, v)));
  x.stroke();
}
function chockstone(x, cx, y, half, S, pull) {
  const w = Math.max(half(y - S * 0.05), S * 0.06) + S * 0.006,
    h = S * 0.07;
  poly(
    x,
    [
      [cx - w, y - h * 0.6],
      [cx - w * 0.2, y - h],
      [cx + w * 0.75, y - h * 0.8],
      [cx + w, y - h * 0.15],
      [cx + half(y + h * 0.6), y + h * 0.55],
      [cx, y + h * 0.9],
      [cx - half(y + h * 0.5), y + h * 0.6],
      [cx - w * 1.02, y],
    ],
    '#8d877b',
    '#47443d',
  );
  cord(x, [[cx - w * 0.55, y - h * 0.2], [cx, y + S * 0.285], [cx + w * 0.55, y - h * 0.2]], '#c2410c', 5);
}
function nut(x, cx, y, half, S) {
  const h = S * 0.11,
    top = shape === 'narrow' ? half(y - h / 2) : S * 0.085,
    bot = shape === 'narrow' ? half(y + h / 2) : S * 0.064;
  cord(x, [[cx - 4, y], [cx - 5, y + S * 0.23], [cx, y + S * 0.29], [cx + 5, y + S * 0.23], [cx + 4, y]], '#cdd5d9', 3.5);
  poly(
    x,
    [
      [cx - top, y - h / 2],
      [cx + top, y - h / 2],
      [cx + bot, y + h / 2],
      [cx - bot, y + h / 2],
    ],
    metal(x, cx - top, y - h, cx + top, y + h),
  );
}
function hex(x, cx, y, half, S, pull) {
  const w = (shape === 'flare' ? S * 0.085 : half(y)) * 1.01,
    h = S * 0.075,
    turn = shape === 'straight' ? Math.min(0.14, pull * 0.014) : 0;
  cord(x, [[cx - 8, y + h * 0.5], [cx - 6, y + S * 0.285], [cx + 6, y + S * 0.285], [cx + 8, y + h * 0.5]], '#2f7fc1', 6);
  x.save();
  x.translate(cx, y);
  x.rotate(turn);
  x.translate(-cx, -y);
  poly(
    x,
    [
      [cx - w, y - h * 0.62],
      [cx + w * 0.35, y - h],
      [cx + w, y - h * 0.25],
      [cx + w * 0.93, y + h * 0.66],
      [cx - w * 0.3, y + h],
      [cx - w * 0.96, y + h * 0.2],
    ],
    metal(x, cx - w, y - h, cx + w, y + h),
  );
  x.fillStyle = '#26333a';
  x.beginPath();
  x.ellipse(cx, y, w * 0.34, h * 0.34, 0.15, 0, 7);
  x.fill();
  x.restore();
}
// one blade of a cam: its edge is a logarithmic spiral, so the angle at which it meets the rock stays the same
function blade(x, cx, y, rc, side, turn) {
  const k = Math.tan(CAM),
    pts = [[cx, y]],
    contact = side < 0 ? Math.PI - CAM : CAM;
  for (let t = -1.55; t <= 0.95; t += 0.06) {
    const dir = contact + side * t + turn * side,
      // the radius grows downward, so a pull brings a larger radius against the rock
      r = rc * Math.exp(k * t);
    pts.push([cx + r * Math.cos(dir), y + r * Math.sin(dir)]);
  }
  poly(x, pts, metal(x, cx - rc, y - rc, cx + rc, y + rc));
}
function cam(x, cx, y, half, S, pull) {
  const rc = half(y) / Math.cos(CAM),
    turn = -Math.min(0.06, pull * 0.006);
  cord(x, [[cx, y], [cx, y + S * 0.27]], '#7b8890', 6);
  blade(x, cx, y, rc, -1, turn);
  blade(x, cx, y, rc, 1, turn);
  x.fillStyle = '#c2410c';
  x.beginPath();
  x.arc(cx, y, S * 0.014, 0, 7);
  x.fill();
  // the trigger and its two wires
  cord(x, [[cx - rc * 0.45, y + rc * 0.12], [cx - S * 0.036, y + S * 0.17]], '#cdd5d9', 2);
  cord(x, [[cx + rc * 0.45, y + rc * 0.12], [cx + S * 0.036, y + S * 0.17]], '#cdd5d9', 2);
  cord(x, [[cx - S * 0.045, y + S * 0.17], [cx + S * 0.045, y + S * 0.17]], '#c2410c', 9);
  cord(x, [[cx, y + S * 0.25], [cx - 9, y + S * 0.31], [cx, y + S * 0.36], [cx + 9, y + S * 0.31], [cx, y + S * 0.25]], '#2f7fc1', 5);
}
function piton(x, cx, y, half, S, pull) {
  const w = (shape === 'flare' ? half(y - S * 0.02) : half(y)) + S * 0.02,
    h = S * 0.032;
  poly(
    x,
    [
      [cx - w, y - h * 0.3],
      [cx + w * 0.8, y - h * 0.62],
      [cx + w, y + h * 0.62],
      [cx - w, y + h * 0.3],
    ],
    metal(x, cx - w, y - h, cx + w, y + h),
  );
  // the eye
  cord(x, [[cx, y + h * 0.3], [cx, y + S * 0.08]], '#7b8890', 8);
  x.strokeStyle = '#9aa7ae';
  x.lineWidth = 6;
  x.beginPath();
  x.arc(cx, y + S * 0.105, S * 0.026, 0, 7);
  x.stroke();
  cord(x, [[cx - 6, y + S * 0.12], [cx - 7, y + S * 0.285], [cx + 7, y + S * 0.285], [cx + 6, y + S * 0.12]], '#c2410c', 5);
  // the chips it leaves
  x.strokeStyle = 'rgba(30,26,22,.6)';
  x.lineWidth = 1.4;
  [-1, 1].forEach(side => {
    x.beginPath();
    x.moveTo(cx + side * w * 0.9, y - h * 0.5);
    x.lineTo(cx + side * (w + S * 0.035), y - h * 2.1);
    x.moveTo(cx + side * w * 0.9, y + h * 0.5);
    x.lineTo(cx + side * (w + S * 0.045), y + h * 1.5);
    x.stroke();
  });
}
function bolt(x, a, y, S) {
  poly(
    x,
    [
      [a - S * 0.033, y - S * 0.04],
      [a + S * 0.033, y - S * 0.04],
      [a + S * 0.038, y + S * 0.04],
      [a, y + S * 0.085],
      [a - S * 0.038, y + S * 0.04],
    ],
    metal(x, a - S * 0.04, y - S * 0.05, a + S * 0.04, y + S * 0.08),
  );
  x.fillStyle = '#414d54';
  x.beginPath();
  x.arc(a, y - S * 0.005, S * 0.019, 0, 7);
  x.fill();
  x.fillStyle = '#1d262a';
  x.beginPath();
  x.arc(a, y + S * 0.048, S * 0.016, 0, 7);
  x.fill();
}
function carabiner(x, a, b, S) {
  x.strokeStyle = '#c9d2d6';
  x.lineWidth = Math.max(4, S * 0.012);
  x.beginPath();
  x.roundRect(a - S * 0.028, b - S * 0.012, S * 0.056, S * 0.108, S * 0.026);
  x.stroke();
}
function rope(x, a, b, Hh) {
  cord(x, [[a, b], [a + 2, Hh + 20]], '#e0632f', 6);
}
function arrow(x, a, b, dx, dy, color, text) {
  const len = Math.hypot(dx, dy);
  if (len < 4) return;
  const ux = dx / len,
    uy = dy / len,
    e = a + dx,
    f = b + dy;
  x.strokeStyle = color;
  x.fillStyle = color;
  x.lineWidth = 5;
  x.lineCap = 'butt';
  x.beginPath();
  x.moveTo(a, b);
  x.lineTo(e - ux * 9, f - uy * 9);
  x.stroke();
  x.beginPath();
  x.moveTo(e, f);
  x.lineTo(e - ux * 13 - uy * 9, f - uy * 13 + ux * 9);
  x.lineTo(e - ux * 13 + uy * 9, f - uy * 13 - ux * 9);
  x.fill();
  if (text)
    label(x, text, dx ? (a + e) / 2 : e + 12, dx ? b - 13 : f - 2, {
      s: 17,
      w: 700,
      a: dx ? 'center' : 'left',
      c: color,
      halo: '#14201f',
    });
}
