// "How a team gets up a wall": the three ways to climb, the rope, hauling, sleeping and how far a fall goes.
// Drawings to show the ideas, not instruction in how to climb.
import { H } from '../chart.js';
import { canvas, calm, rng, words as label } from '../kit.js';
import { A } from '../tool.js';
import { photoBeside } from './common.js';
import { CLIMB_SOURCES, OLD } from './sources.js';

const SRC = { ...OLD, ...CLIMB_SOURCES, walls: ['NPS: Climbing rules', 'https://www.nps.gov/yose/planyourvisit/climbing_regulations.htm'] };
const ORANGE = '#e0632f';

export const VIEWS = [
  {
    id: 'styles',
    tab: 'Styles',
    when: 'Three ways to climb',
    t: 'Read what you see',
    p: [
      'In aid climbing, climbers pull on or stand in their gear, often using webbing ladders.',
      'In free climbing, only hands and feet move climbers upward; the rope and gear serve only to catch a fall.',
      'In free soloing, a climber uses no rope at all, and a fall from any height can be fatal. Alex Honnold trained for more than a year and practiced on a rope before free-soloing El Capitan.',
    ],
    src: 'natgeo',
  },
  {
    id: 'lead',
    tab: 'Lead',
    when: 'Step 1',
    t: 'The leader goes first',
    p: [
      'The leader climbs first, placing gear in cracks and clipping the rope through each piece. The belayer below manages the rope through a device that holds it if the leader falls.',
      'At the end of a rope length, the leader builds a strong anchor.',
    ],
    src: 'fall',
  },
  {
    id: 'follow',
    tab: 'Follow',
    when: 'Step 2',
    t: 'The second removes the gear',
    p: [
      'The leader fixes the rope to the anchor. The second climber ascends the rope with two clamps, called ascenders or jumars, removing the gear along the way to reuse higher up.',
    ],
    src: 'walls',
  },
  {
    id: 'haul',
    tab: 'Haul',
    when: 'Step 3',
    t: 'Everything comes up',
    p: [
      'Water, food, sleeping bags, and waste go inside a haul bag pulled up on its own rope through a pulley.',
      'A team on a big wall may spend several days there and must carry every drop of water it needs.',
    ],
    src: 'walls',
  },
  {
    id: 'sleep',
    tab: 'Sleep',
    when: 'At night',
    t: 'A night on the wall',
    p: [
      'Climbers sleep on natural ledges or on portaledges, folding cots suspended from an anchor. Nothing may be thrown from the wall; teams pack all waste out with them.',
      'Anyone spending the night on a big wall needs a free wilderness permit. From the meadow below, climbers’ lamps look like small stars.',
    ],
    src: 'stewardship',
  },
  {
    id: 'fall',
    tab: 'A fall',
    when: 'Try it',
    t: 'How far is a fall?',
    p: [
      'A leader who slips drops to the last piece of gear, falls roughly the same distance below it, and then stretches the rope.',
      'A fall therefore covers about twice the height above the last piece, plus rope stretch. That stretch softens the stop for both the climber and the gear.',
    ],
    src: 'fall',
  },
];

// how it looks in real life, where there is a photograph
const REAL = {
  styles: ['cl_tf_coolaid', 'Aid, in 1961'],
  lead: ['cl_tf_roof', 'A leader, 1961'],
  follow: ['cl_follow', 'A real climber'],
  sleep: ['cl_dinner', 'A real night out'],
};

let view = 'styles';

export function rope() {
  let g,
    box,
    real, // the photograph in the corner
    above = 6, // feet above the last piece, for the fall
    let_go = null,
    t0 = performance.now();
  A.pane(host => {
    const v = H('div', { class: 'v cl-rope' }, host);
    box = H('div', { class: 't al-t' }, host);
    g = canvas(v, draw, { 'aria-label': 'Climbers on a wall of granite' });
    real = photoBeside(v);
  }, 'duo story');
  const seg = A.seg(
    VIEWS.map(q => [q.id, q.tab]),
    view,
    v => {
      view = v;
      open();
    },
  );
  seg.classList.add('cl-seg');
  A.note('Conceptual illustration only. This diagram is not climbing instruction.');
  open();

  function open() {
    let_go = null;
    t0 = performance.now();
    real.show(...(REAL[view] || []));
    const old = document.querySelector('#ctl .cl-extra');
    if (old) old.remove();
    if (view === 'fall') {
      const wrap = H('div', { class: 'sld cl-extra' }, document.getElementById('ctl'));
      const l = H('label', {}, wrap);
      H('span', {}, l, 'Height above the last piece');
      const i = H('input', { type: 'range', min: 1, max: 10, step: 1, value: above }, l),
        out = H('output', {}, wrap);
      const b = H('button', { type: 'button', class: 'btn main' }, wrap, 'Slip');
      const say = () => (out.textContent = `${above} ft`);
      say();
      i.addEventListener('input', () => {
        above = +i.value;
        let_go = null;
        say();
        write();
        g.redraw();
      });
      b.addEventListener('click', () => {
        let_go = performance.now();
        g.run();
      });
    }
    write();
    if (calm()) {
      g.stop();
      g.redraw();
    } else g.run();
  }
  function write() {
    const q = VIEWS.find(q => q.id === view);
    box.textContent = '';
    H('p', { class: 'al-when' }, box, q.when);
    H('h3', {}, box, q.t);
    q.p.forEach(t => H('p', {}, box, t));
    if (view === 'fall')
      H('p', { class: 'cl-res maybe' }, box, `${above} feet above the last piece: a fall of about ${above * 2} feet, plus rope stretch.`);
    const s = H('p', { class: 'al-cr' }, box, 'Source: ');
    H('a', { href: SRC[q.src][1], target: '_blank', rel: 'noopener' }, s, SRC[q.src][0]);
  }

  // ---------- the drawing
  function draw(x, W, Hh) {
    const t = calm() ? 1.3 : (performance.now() - t0) / 1000;
    const mark = () => label(x, 'Illustration', 12, Hh - 12, { s: 15, w: 600, c: '#14201f', halo: '#eef3f4' });
    if (view === 'styles') return styles(x, W, Hh, t), mark();
    const night = view === 'sleep',
      edge = wall(x, W, Hh, W * (W < 520 ? 0.5 : 0.56), night, t);
    if (view === 'lead') lead(x, W, Hh, edge, t);
    if (view === 'follow') follow(x, W, Hh, edge, t);
    if (view === 'haul') haul(x, W, Hh, edge, t);
    if (view === 'sleep') sleep(x, W, Hh, edge, t);
    if (view === 'fall') slip(x, W, Hh, edge);
    mark();
  }
  function lead(x, W, Hh, edge, t) {
    const s = Math.min(Hh * 0.075, 44),
      by = Hh * 0.84,
      pieces = [0.63, 0.47, 0.32].map(k => k * Hh),
      lift = Math.sin(t * 1.3) * 4,
      ly = Hh * 0.18 + lift;
    ledge(x, edge(by + s * 0.9), by + s * 0.9, s * 2.2);
    belayer(x, edge(by) - s * 1.1, by, s);
    cord(x, [[edge(by) - s * 0.75, by - s * 0.15], ...pieces.map(y => [edge(y) - 6, y]), [edge(ly) - s * 0.5, ly + s * 0.15]]);
    pieces.forEach(y => piece(x, edge(y), y));
    climber(x, edge(ly) - s * 0.62, ly, s, Math.sin(t * 2.6));
    tag(x, 'the leader', edge(ly) - s * 1.7, ly - s * 0.6, 'right');
    tag(x, 'gear in the crack', edge(pieces[1]) - 30, pieces[1] - 4, 'right');
    tag(x, W < 520 ? 'the belayer' : 'the belayer holds the rope', edge(by) - s * 1.8, by - s * 0.3, 'right');
  }
  function follow(x, W, Hh, edge, t) {
    const s = Math.min(Hh * 0.075, 44),
      top = Hh * 0.17,
      k = (t * 0.12) % 1,
      sy = Hh * (0.78 - 0.46 * k),
      pieces = [0.66, 0.52, 0.4, 0.29].map(v => v * Hh);
    cord(x, [[edge(top) - 8, top], [edge(sy) - s * 0.7, sy - s * 1.05], [edge(Hh * 0.93) - s * 0.9, Hh * 0.93]]);
    pieces.forEach(y => {
      if (y < sy - s) piece(x, edge(y), y);
    });
    sitter(x, edge(top) - s * 0.8, top + s * 0.25, s);
    piece(x, edge(top), top);
    piece(x, edge(top) - 2, top - 12);
    jumar(x, edge(sy) - s * 0.75, sy, s, Math.sin(t * 4));
    tag(x, W < 520 ? 'the leader' : 'the leader at the anchor', edge(top) - s * 1.7, top - s * 0.3, 'right');
    tag(x, W < 520 ? 'the second' : 'the second on the fixed rope', edge(sy) - s * 1.7, sy - s * 0.2, 'right');
    tag(x, 'gear still to take out', edge(pieces[3]) - 30, pieces[3] - 2, 'right', sy - s > pieces[3]);
  }
  function haul(x, W, Hh, edge, t) {
    const s = Math.min(Hh * 0.075, 44),
      top = Hh * 0.17,
      k = (t * 0.09) % 1,
      by = Hh * (0.86 - 0.52 * k),
      px = edge(top) - s * 1.9;
    cord(x, [[edge(top) - 8, top - 10], [px, top + 8]], '#7b8890', 3);
    wheel(x, px, top + 8, s * 0.3, t);
    cord(x, [[px - s * 0.3, top + 8], [px - s * 0.3, by - s * 0.7]]);
    cord(x, [[px + s * 0.3, top + 8], [edge(top + s * 1.6) - s * 0.9, top + s * 1.6]]);
    ledge(x, edge(top + s * 2.3), top + s * 2.3, s * 2);
    belayer(x, edge(top + s * 1.3) - s * 0.8, top + s * 1.4, s);
    piece(x, edge(top), top - 10);
    bag(x, px - s * 0.3, by, s);
    tag(x, W < 520 ? 'pulley' : 'pulley at the anchor', px - s * 0.6, top - 2, 'right');
    tag(x, 'the haul bag', px - s * 1.2, by, 'right');
  }
  function sleep(x, W, Hh, edge, t) {
    const s = Math.min(Hh * 0.075, 44),
      ay = Hh * 0.26,
      ly = Hh * 0.58,
      ax = edge(ay) - 6,
      right = edge(ly) - 4,
      left = right - Math.min(W * 0.34, s * 6.2);
    cord(x, [[ax, ay], [left + 4, ly]], '#cdd5d9', 3);
    cord(x, [[ax, ay], [right - 6, ly]], '#cdd5d9', 3);
    cord(x, [[ax, ay], [(left + right) / 2, ly]], '#cdd5d9', 2);
    piece(x, edge(ay), ay);
    x.fillStyle = '#2f4d63';
    x.beginPath();
    x.roundRect(left, ly, right - left, s * 0.55, 5);
    x.fill();
    x.strokeStyle = '#c9d2d6';
    x.lineWidth = 3;
    x.stroke();
    sleeper(x, left + (right - left) * 0.29, ly - 2, s, '#c2410c', 1);
    sleeper(x, left + (right - left) * 0.73, ly - 2, s, '#2f7a4d', -1);
    bag(x, left - s * 0.5, ly + s * 1.9, s);
    cord(x, [[ax, ay], [left - s * 0.5, ly + s * 1.2]], '#7b8890', 2.5);
    // the lamp
    const glow = x.createRadialGradient(left + s * 1.3, ly - s * 0.6, 1, left + s * 1.3, ly - s * 0.6, s * 2.6);
    glow.addColorStop(0, `rgba(255,224,150,${0.55 + 0.1 * Math.sin(t * 3)})`);
    glow.addColorStop(1, 'rgba(255,224,150,0)');
    x.fillStyle = glow;
    x.beginPath();
    x.arc(left + s * 1.3, ly - s * 0.6, s * 2.6, 0, 7);
    x.fill();
    tag(x, 'anchor', ax - 16, ay - 4, 'right', true, '#e6eeeb', '#14201f');
    if (W < 520) tag(x, 'a portaledge', right - 4, ly + s * 1.2, 'right', true, '#e6eeeb', '#14201f');
    else tag(x, 'a portaledge', left - 12, ly + 12, 'right', true, '#e6eeeb', '#14201f');
  }
  function slip(x, W, Hh, edge) {
    const s = Math.min(Hh * 0.07, 40),
      ft = Hh * 0.026,
      py = Hh * 0.46,
      top = py - above * ft,
      end = py + above * ft + above * ft * 0.14,
      by = Hh * 0.9;
    let y = top;
    if (let_go) {
      const u = Math.min(1.6, (performance.now() - let_go) / 900),
        fall = u < 1 ? u * u : 1 + Math.sin((u - 1) * 9) * 0.06 * (1.6 - u);
      y = top + (end - top) * fall;
      if (u >= 1.6) {
        y = end;
        g.stop();
      }
    }
    ledge(x, edge(by + s * 0.9), by + s * 0.9, s * 2.2);
    belayer(x, edge(by) - s * 1.1, by, s);
    // the rope: from the belayer up through the last piece to the climber
    const taut = y > py + above * ft * 0.9;
    cord(x, [[edge(by) - s * 0.75, by - s * 0.15], [edge(py) - 6, py], [edge(y) - s * (taut ? 0.55 : 0.45), y - s * (taut ? 0.4 : 0.1)]]);
    piece(x, edge(py), py);
    if (let_go) {
      x.save();
      x.globalAlpha = 0.28;
      climber(x, edge(top) - s * 0.62, top, s, 0);
      x.restore();
    }
    climber(x, edge(y) - s * 0.62, y, s, 0);
    // the ruler
    const rx = Math.max(92, edge(py) - s * 4.2);
    x.strokeStyle = '#18282b';
    x.lineWidth = 2;
    x.setLineDash([4, 4]);
    [top, py, end].forEach(v => {
      x.beginPath();
      x.moveTo(rx - 6, v);
      x.lineTo(edge(v) - s * 1.6, v);
      x.stroke();
    });
    x.setLineDash([]);
    vline(x, rx, top, py, `${above} ft`);
    vline(x, rx, py, end, `${above} ft`, '+ stretch');
    if (W < 520) tag(x, 'last piece', edge(py) + 14, py + 5, 'left');
    else tag(x, 'last piece', edge(py) - s * 1.7, py - 8, 'right');
  }
  function styles(x, W, Hh, t) {
    const cols = [
        ['Aid', 'stands in the gear', 0],
        ['Free', 'rope only catches', 1],
        ['Free solo', 'no rope', 2],
      ],
      cw = W / 3;
    cols.forEach(([name, what, i]) => {
      x.save();
      x.beginPath();
      x.rect(i * cw, 0, cw, Hh);
      x.clip();
      x.translate(i * cw, 0);
      const edge = wall(x, cw, Hh, cw * 0.62, false, t),
        s = Math.min(Hh * 0.085, cw * 0.19, 46),
        y = Hh * 0.45 + Math.sin(t * 1.4 + i * 2) * 3;
      if (i === 0) {
        const py = y - s * 1.45;
        piece(x, edge(py), py);
        piece(x, edge(Hh * 0.66), Hh * 0.66);
        // the ladder of webbing that the climber stands in
        x.strokeStyle = '#6d28d9';
        x.lineWidth = 3;
        const lx = edge(y) - s * 0.62;
        x.beginPath();
        x.moveTo(edge(py) - 7, py);
        x.lineTo(lx - s * 0.18, y + s * 0.8);
        x.moveTo(edge(py) - 7, py);
        x.lineTo(lx + s * 0.2, y + s * 0.8);
        for (let k = 0; k < 4; k++) {
          const v = y - s * 0.3 + k * s * 0.34;
          x.moveTo(lx - s * (0.05 + k * 0.04), v);
          x.lineTo(lx + s * (0.06 + k * 0.045), v);
        }
        x.stroke();
        cord(x, [[edge(Hh * 0.66) - 6, Hh * 0.66], [edge(y) - s * 0.5, y]]);
        cord(x, [[edge(Hh * 0.66) - 6, Hh * 0.66], [edge(Hh * 0.95) - s, Hh + 10]]);
        climber(x, edge(y) - s * 0.62, y, s, -0.2);
      }
      if (i === 1) {
        piece(x, edge(Hh * 0.58), Hh * 0.58);
        piece(x, edge(Hh * 0.73), Hh * 0.73);
        cord(x, [[edge(y) - s * 0.5, y + s * 0.1], [edge(Hh * 0.58) - 6, Hh * 0.58], [edge(Hh * 0.73) - 6, Hh * 0.73], [edge(Hh * 0.95) - s, Hh + 10]]);
        climber(x, edge(y) - s * 0.62, y, s, Math.sin(t * 2));
      }
      if (i === 2) climber(x, edge(y) - s * 0.62, y, s, Math.sin(t * 2 + 1));
      x.restore();
      const a = i * cw + cw * 0.5;
      label(x, name, a, 34, { s: cw < 150 ? 19 : 24, w: 700, f: "'National Park',sans-serif", a: 'center', c: '#14201f', halo: '#e9f0f3' });
      label(x, what, a, 57, { s: cw < 150 ? 13 : 16, w: 600, a: 'center', c: '#2b3d40', halo: '#e9f0f3' });
      if (i) {
        x.strokeStyle = 'rgba(20,32,31,.5)';
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(i * cw, 0);
        x.lineTo(i * cw, Hh);
        x.stroke();
      }
    });
  }
}

// sky to the left, granite to the right of a ragged edge; gives back edge(y)
function wall(x, W, Hh, at, night, t) {
  const sky = x.createLinearGradient(0, 0, 0, Hh);
  sky.addColorStop(0, night ? '#0b1726' : '#9cc4de');
  sky.addColorStop(1, night ? '#223448' : '#e6eef0');
  x.fillStyle = sky;
  x.fillRect(0, 0, W, Hh);
  if (night) {
    const r = rng(11);
    for (let i = 0; i < 90; i++) {
      const u = r() * W,
        v = r() * Hh * 0.9,
        k = r();
      x.fillStyle = `rgba(255,255,255,${0.35 + 0.5 * Math.abs(Math.sin(t * 0.8 + k * 9))})`;
      x.fillRect(u, v, k < 0.08 ? 2.4 : 1.4, k < 0.08 ? 2.4 : 1.4);
    }
  }
  const r = rng(29),
    pts = [];
  for (let y = -20; y <= Hh + 20; y += 26) pts.push(at + (r() - 0.5) * 16 - (y / Hh) * 10);
  const edge = y => {
    const i = Math.max(0, Math.min(pts.length - 2, Math.floor((y + 20) / 26))),
      u = (y + 20) / 26 - i;
    return pts[i] * (1 - u) + pts[i + 1] * u;
  };
  x.beginPath();
  x.moveTo(W + 2, -20);
  for (let i = 0; i < pts.length; i++) x.lineTo(pts[i], -20 + i * 26);
  x.lineTo(W + 2, Hh + 20);
  x.closePath();
  const g = x.createLinearGradient(at, 0, W, 0);
  g.addColorStop(0, night ? '#57554f' : '#d9d3c6');
  g.addColorStop(1, night ? '#38362f' : '#b0a898');
  x.fillStyle = g;
  x.fill();
  x.save();
  x.clip();
  for (let i = 0; i < 700; i++) {
    const u = at - 20 + r() * (W - at + 20),
      v = r() * Hh,
      k = r();
    x.fillStyle = k < 0.18 ? 'rgba(30,28,24,.4)' : k < 0.34 ? 'rgba(255,255,255,.28)' : 'rgba(140,110,90,.18)';
    x.fillRect(u, v, 1 + r() * 2.4, 1 + r() * 2);
  }
  // cracks
  x.strokeStyle = 'rgba(30,26,22,.42)';
  [0.2, 0.55].forEach(k => {
    let u = at + (W - at) * k;
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(u, -10);
    for (let v = 0; v <= Hh + 30; v += 30) x.lineTo((u += (r() - 0.5) * 16), v);
    x.stroke();
  });
  x.restore();
  return edge;
}
function cord(x, pts, color = ORANGE, w = 3.5) {
  x.strokeStyle = color;
  x.lineWidth = w;
  x.lineJoin = 'round';
  x.lineCap = 'round';
  x.beginPath();
  pts.forEach(([u, v], i) => (i ? x.lineTo(u, v) : x.moveTo(u, v)));
  x.stroke();
}
function piece(x, a, b) {
  x.fillStyle = '#49555c';
  x.beginPath();
  x.arc(a + 1, b, 4.5, 0, 7);
  x.fill();
  x.strokeStyle = '#e8edf0';
  x.lineWidth = 2.2;
  x.beginPath();
  x.ellipse(a - 6, b + 2, 4, 6.5, 0, 0, 7);
  x.stroke();
}
const limbs = (x, a, b, s, color, list) => {
  x.strokeStyle = color;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.lineWidth = s * 0.19;
  list.forEach(p => {
    x.beginPath();
    p.forEach(([u, v], i) => (i ? x.lineTo(a + u * s, b + v * s) : x.moveTo(a + u * s, b + v * s)));
    x.stroke();
  });
};
const head = (x, a, b, s) => {
  x.fillStyle = '#c2410c';
  x.beginPath();
  x.arc(a, b, s * 0.21, 0, 7);
  x.fill();
  x.fillStyle = '#e8b98e';
  x.beginPath();
  x.arc(a + s * 0.03, b + s * 0.06, s * 0.14, 0, 7);
  x.fill();
};
const torso = (x, a, b, s, from, to, color = '#1c2b2e') => {
  x.strokeStyle = color;
  x.lineCap = 'round';
  x.lineWidth = s * 0.34;
  x.beginPath();
  x.moveTo(a + from[0] * s, b + from[1] * s);
  x.lineTo(a + to[0] * s, b + to[1] * s);
  x.stroke();
};
// seen from the side, the wall to the right; m from -1 to 1 moves the arms
function climber(x, a, b, s, m) {
  limbs(x, a, b, s, '#14201f', [
    [[0.02, -0.55], [0.32, -0.75 - m * 0.08], [0.55, -1.08 - m * 0.14]],
    [[-0.05, -0.5], [0.22, -0.32], [0.55, -0.56 + m * 0.1]],
    [[0, 0.05], [0.42, 0.06], [0.45, 0.5 + m * 0.06]],
    [[-0.05, 0.05], [0.12, 0.45], [0.5, 0.72 - m * 0.08]],
  ]);
  torso(x, a, b, s, [0, -0.52], [-0.02, 0]);
  head(x, a + s * 0.02, b - s * 0.86, s);
}
function belayer(x, a, b, s) {
  limbs(x, a, b, s, '#14201f', [
    [[0, -0.45], [0.25, -0.2], [0.34, -0.12]],
    [[-0.02, -0.4], [0.12, -0.05], [0.3, 0.02]],
    [[0, 0.1], [0.12, 0.5], [0.12, 0.9]],
    [[-0.05, 0.1], [-0.18, 0.5], [-0.22, 0.9]],
  ]);
  torso(x, a, b, s, [0.02, -0.5], [-0.02, 0.08], '#2f5f7a');
  head(x, a + s * 0.06, b - s * 0.85, s);
}
function sitter(x, a, b, s) {
  limbs(x, a, b, s, '#14201f', [
    [[0, -0.5], [0.3, -0.35], [0.55, -0.5]],
    [[0, 0.05], [0.5, -0.02], [0.55, 0.42]],
    [[-0.05, 0.05], [0.35, 0.18], [0.4, 0.6]],
  ]);
  torso(x, a, b, s, [-0.06, -0.55], [0, 0], '#2f5f7a');
  head(x, a - s * 0.02, b - s * 0.9, s);
}
function jumar(x, a, b, s, m) {
  limbs(x, a, b, s, '#14201f', [
    [[0, -0.5], [0.12, -0.82], [0.04, -1.05 - m * 0.08]],
    [[-0.04, -0.42], [0.2, -0.5], [0.12, -0.74 + m * 0.08]],
    [[0, 0.05], [0.38, 0.2 - m * 0.1], [0.62, 0.55 - m * 0.1]],
    [[-0.05, 0.05], [0.18, 0.42 + m * 0.1], [0.55, 0.78 + m * 0.08]],
  ]);
  torso(x, a, b, s, [-0.04, -0.5], [-0.02, 0.02]);
  head(x, a - s * 0.1, b - s * 0.78, s);
}
function sleeper(x, a, b, s, color, side) {
  x.fillStyle = color;
  x.beginPath();
  x.ellipse(a + side * s * 0.22, b - s * 0.2, s * 0.95, s * 0.28, 0, 0, 7);
  x.fill();
  head(x, a - side * s * 0.82, b - s * 0.24, s);
}
function bag(x, a, b, s) {
  x.fillStyle = '#8a5a12';
  x.beginPath();
  x.roundRect(a - s * 0.45, b - s * 0.65, s * 0.9, s * 1.3, s * 0.28);
  x.fill();
  x.strokeStyle = '#3c2706';
  x.lineWidth = 2;
  x.stroke();
  x.strokeStyle = '#ffd34d';
  x.beginPath();
  x.moveTo(a - s * 0.45, b - s * 0.2);
  x.lineTo(a + s * 0.45, b - s * 0.2);
  x.stroke();
}
function wheel(x, a, b, r, t) {
  x.fillStyle = '#c9d2d6';
  x.beginPath();
  x.arc(a, b, r, 0, 7);
  x.fill();
  x.strokeStyle = '#3b474d';
  x.lineWidth = 2;
  x.stroke();
  x.beginPath();
  for (let k = 0; k < 3; k++) {
    const q = t * 3 + (k * Math.PI) / 1.5;
    x.moveTo(a, b);
    x.lineTo(a + Math.cos(q) * r * 0.8, b + Math.sin(q) * r * 0.8);
  }
  x.stroke();
}
function ledge(x, a, b, w) {
  x.fillStyle = '#8d877b';
  x.beginPath();
  x.moveTo(a + 4, b - 3);
  x.lineTo(a - w, b);
  x.lineTo(a - w * 0.85, b + 9);
  x.lineTo(a + 4, b + 22);
  x.closePath();
  x.fill();
}
// a measuring line with its words at the left, in two lines where one has no room
function vline(x, a, b, c, text, more = '') {
  x.strokeStyle = ORANGE;
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(a, b);
  x.lineTo(a, c);
  x.moveTo(a - 6, b);
  x.lineTo(a + 6, b);
  x.moveTo(a - 6, c);
  x.lineTo(a + 6, c);
  x.stroke();
  const look = { s: 17, w: 700, a: 'right', c: '#14201f', halo: '#eef3f4' },
    y = (b + c) / 2 + 5;
  if (!more || a > 130) return label(x, `${text} ${more}`.trim(), a - 10, y, look);
  label(x, text, a - 10, y - 10, look);
  label(x, more, a - 10, y + 10, look);
}
// a name beside a thing; left out when it would not fit
function tag(x, text, a, b, side = 'right', show = true, color = '#14201f', halo = '#eef3f4') {
  if (!show) return;
  x.font = "600 15px 'Source Sans 3',sans-serif";
  const w = x.measureText(text).width;
  if (side === 'right' && a - w < 4) a = w + 4;
  label(x, text, a, b, { s: 15, w: 600, a: side, c: color, halo });
}
