// The solar system as a walk across a meadow, true to scale: the Sun is as big as a pea, a softball or a boulder.
import { fmt } from '../chart.js';
import { env, canvas, calm, clamp, rng, words } from '../kit.js';
import { hiker } from '../people.js';

const AU = 107.47, // the distance from the Sun to Earth in widths of the Sun
  SUN = 1391980, // kilometers
  LIGHT = 499; // seconds from the Sun to Earth
// name, distance in units of Earth's, width in kilometers, color, what to say
const BODIES = [
  ['The Sun', 0, SUN, '#ffd34d', ''],
  ['Mercury', 0.387, 4879, '#b9aea2', 'A year there lasts 88 days.'],
  ['Venus', 0.723, 12104, '#f0dfb4', 'The brightest planet in Earth’s sky, and hot enough to melt lead.'],
  ['Earth', 1, 12742, '#5aa2e0', 'Everyone you have ever heard of lived on this speck.'],
  ['Mars', 1.524, 6779, '#dd7a4a', 'The planet explored by robotic rovers.'],
  ['Jupiter', 5.203, 139820, '#dcb48a', 'More than twice as massive as all the other planets combined.'],
  ['Saturn', 9.55, 116460, '#ecd59b', 'Its rings span more than halfway from Earth to the Moon.'],
  [
    'Uranus',
    19.2,
    50724,
    '#a5dde0',
    'Discovered by telescope in 1781; until then, no one knew additional planets existed.',
  ],
  [
    'Neptune',
    30.07,
    49244,
    '#5f86e6',
    'One orbit around the Sun takes 165 years. Neptune has completed just one orbit since its discovery in 1846.',
  ],
];
// the Sun as a thing that fits in a hand: key, inches, words
const SIZES = [
  ['pea', 0.3, 'a pea'],
  ['ball', 3.82, 'a softball'],
  ['rock', 60, 'a boulder, 5 feet wide'],
];
// something as wide as so many millimeters
const THINGS = [
  [0.08, 'a speck of dust'],
  [0.2, 'a grain of fine salt'],
  [0.6, 'a grain of sand'],
  [1.4, 'a poppy seed'],
  [2.4, 'a pinhead'],
  [5, 'a peppercorn'],
  [8.6, 'a pea'],
  [12, 'a blueberry'],
  [18, 'a marble'],
  [30, 'a grape'],
  [50, 'a ping-pong ball'],
  [75, 'a tennis ball'],
  [110, 'a softball'],
  [170, 'a grapefruit'],
];
const like = mm => (THINGS.find(t => mm < t[0]) || [0, 'a basketball'])[1];
const feet = f =>
  f < 1.5
    ? `${fmt(Math.round(f * 12))} inch${Math.round(f * 12) === 1 ? '' : 'es'}`
    : f < 5000
      ? `${fmt(Math.round(f))} feet`
      : `${(f / 5280).toFixed(1)} miles`;

export function walk() {
  const { A } = env;
  let size = SIZES[1],
    at = 0, // feet from the Sun
    g,
    feetPer, // the distance of Earth
    bodies = [];
  const random = rng(41),
    stars = Array.from({ length: 170 }, () => [random(), random() ** 1.3, random()]),
    ridge = [31, 77].map(seed => {
      const r = rng(seed);
      return Array.from({ length: 5 }, (_, i) => [r() * 6, (0.6 + i) * 1.1, 1 / (i + 1.3)]);
    }),
    height = (k, u) => ridge[k].reduce((s, [p, f, a]) => s + a * Math.sin(u * f + p), 0);

  function draw(x, W, H) {
    if (!bodies.length) return;
    const scale = W / (W < 560 ? 22 : 42), // pixels a foot
      floor = H * 0.76,
      me = W * 0.36,
      X = f => me + (f - at) * scale,
      sky = x.createLinearGradient(0, 0, 0, floor);
    sky.addColorStop(0, '#060b1a');
    sky.addColorStop(1, '#1f3350');
    x.fillStyle = sky;
    x.fillRect(0, 0, W, H);
    stars.forEach(([a, b, c]) => {
      x.fillStyle = `rgba(228,236,255,${0.25 + c * 0.6})`;
      const r = 0.6 + c * 0.9;
      x.fillRect(a * W, b * floor * 0.85, r, r);
    });
    ['#15243a', '#0e1a2a'].forEach((c, k) => {
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(0, floor);
      for (let i = 0; i <= 60; i++) {
        const u = i / 7 + (at / bodies.at(-1).f) * (k + 1) * 2.4;
        x.lineTo((i / 60) * W, floor - H * (0.13 - k * 0.055) - height(k, u) * H * 0.045);
      }
      x.lineTo(W, floor);
      x.fill();
    });
    x.fillStyle = '#1b2f27';
    x.fillRect(0, floor, W, H - floor);
    // a mark every 10 feet
    const step = scale > 30 ? 5 : 10;
    for (let f = Math.max(0, Math.ceil((at - me / scale) / step) * step); X(f) < W; f += step) {
      x.fillStyle = 'rgba(214,232,220,.32)';
      x.fillRect(X(f), floor, 1.5, 9);
      if (f % (step * 2) === 0)
        words(x, `${fmt(f)} ft`, X(f), floor + 27, { s: 15, w: 500, a: 'center', c: '#a8c2b4' });
    }
    // the Sun, in its true size
    const inch = scale / 12,
      r = Math.max(1.5, (size[1] * inch) / 2);
    if (X(0) > -r * 8) {
      const b = floor - Math.max(r, size[1] > 20 ? r : 3.2 * scale),
        glow = x.createRadialGradient(X(0), b, 0, X(0), b, r * 5 + 26);
      glow.addColorStop(0, 'rgba(255,214,96,.75)');
      glow.addColorStop(1, 'rgba(255,190,60,0)');
      x.fillStyle = glow;
      x.fillRect(X(0) - r * 5 - 26, b - r * 5 - 26, r * 10 + 52, r * 10 + 52);
      if (size[1] < 20) {
        x.fillStyle = '#7f8f88';
        x.fillRect(X(0) - 1.5, b, 3, floor - b);
      }
      x.fillStyle = '#ffd34d';
      x.beginPath();
      x.arc(X(0), b, r, 0, 7);
      x.fill();
      words(x, 'The Sun', X(0) + r + 14, b + 6, { s: 17, w: 650, c: '#ffe08a', halo: '#2a2410' });
    }
    // the planets: each in a glass that makes them larger, on a post at the true distance
    const jupiter = bodies[5].mm,
      glass = clamp(H * 0.095, 32, W < 520 ? 32 : 58),
      zoom = (glass * 0.62) / (jupiter / 2);
    let next = -1e9;
    bodies.slice(1).forEach((p, i) => {
      const foot = X(p.f),
        lift = i % 2 ? 0.38 : 0.26, // the first four stand close together
        b = floor - H * lift + glass * 0.2,
        // glasses that would lie on each other move apart, and their posts lean toward the true places
        a = Math.max(foot, next);
      next = a + glass + 34;
      if (foot < -160 || a > W + 160) return;
      x.strokeStyle = '#7f8f88';
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(a, b + glass);
      x.lineTo(foot, floor);
      x.stroke();
      x.fillStyle = 'rgba(8,14,28,.92)';
      x.beginPath();
      x.arc(a, b, glass, 0, 7);
      x.fill();
      x.strokeStyle = '#c4d2da';
      x.lineWidth = 2.5;
      x.stroke();
      const q = Math.max(1.1, (p.mm * zoom) / 2);
      if (p.name === 'Saturn') {
        x.strokeStyle = 'rgba(236,213,155,.8)';
        x.lineWidth = q * 0.32;
        x.beginPath();
        x.ellipse(a, b, q * 1.95, q * 0.55, -0.25, 0, 7);
        x.stroke();
      }
      x.fillStyle = p.color;
      x.beginPath();
      x.arc(a, b, q, 0, 7);
      x.fill();
      if (p.name === 'Earth') {
        // the Moon, at its true distance from Earth
        x.fillStyle = '#d5d5d0';
        x.beginPath();
        x.arc(a + Math.min(glass * 0.86, (384400 / 12742) * p.mm * zoom), b, Math.max(0.8, q * 0.27), 0, 7);
        x.fill();
      }
      // the name moves in at the edge of the picture
      x.font = "650 17px 'Source Sans 3',sans-serif";
      const half = x.measureText(p.name).width / 2 + 8;
      if (a > 0 && a < W)
        words(x, p.name, clamp(a, half, W - half), b - glass - 10, { s: 17, w: 650, a: 'center', c: '#fff' });
    });
    hiker(x, me - 1.7 * scale, floor + 4, 5.6 * scale, (at / 2.5) * Math.PI);
    // the whole walk, small
    const l = 18,
      w = W - 36,
      y = H - 20,
      all = bodies.at(-1).f;
    x.fillStyle = 'rgba(6,12,16,.55)';
    x.fillRect(0, H - 46, W, 46);
    x.fillStyle = '#6d8a82';
    x.fillRect(l, y - 1, w, 2);
    bodies.forEach(p => {
      x.fillStyle = p.color;
      x.beginPath();
      x.arc(l + (p.f / all) * w, y, p.f && p.f < all / 8 ? 3 : 4.5, 0, 7);
      x.fill();
    });
    if (W > 560)
      bodies.slice(5).forEach(p =>
        words(x, p.name, l + (p.f / all) * w, y - 11, {
          s: 15,
          w: 500,
          a: p.f === all ? 'right' : 'center',
          c: '#c8d8d2',
        }),
      );
    const now = l + clamp(at / all, 0, 1) * w;
    x.fillStyle = '#ff9a56';
    x.beginPath();
    x.moveTo(now - 6, y + 14);
    x.lineTo(now + 6, y + 14);
    x.lineTo(now, y + 4);
    x.fill();
  }

  A.pane(host => {
    g = canvas(host, draw, {
      'aria-label': 'A person walks across a meadow at night, from a Sun on a post past the planets',
      tabindex: 0,
    });
  }, 'game sunwalk');
  let slide;
  // pulling the picture walks as well
  let from = null;
  g.cv.addEventListener('pointerdown', e => {
    from = [e.clientX, at];
    g.cv.setPointerCapture(e.pointerId);
  });
  g.cv.addEventListener('pointermove', e => {
    if (from) slide(clamp(from[1] - ((e.clientX - from[0]) / g.W) * (g.W < 560 ? 22 : 42), 0, bodies.at(-1).f + 4));
  });
  g.cv.addEventListener('pointerup', () => (from = null));

  function read() {
    const near = bodies.findLast(b => Math.abs(b.f - at) < Math.max(1.6, bodies[3].f * 0.055)),
      next = bodies.find(b => b.f > at),
      paces = Math.round(at / 2.5);
    if (near && near.f === 0)
      A.read(
        `The Sun is ${size[2]}`,
        `Start walking. Earth stands ${feet(feetPer)} away, while the next nearest star would be ${fmt(Math.round((268550 * feetPer) / 5280 / 10) * 10)} miles away.`,
      );
    else if (near)
      A.read(
        `${near.name}: ${feet(near.f)}, about ${near.f < 3.75 ? '1 step' : `${fmt(Math.round(near.f / 2.5))} steps`}`,
        `About the size of ${like(near.mm)}. ${near.name === 'Earth' ? `The Moon sits ${near.mm * 30.17 > 25 ? feet((near.mm * 30.17) / 304.8) : 'one-tenth of an inch'} away, the farthest humans have ever traveled. ` : ''}${near.text} Sunlight takes ${near.light} to reach it.`,
      );
    else if (next)
      A.read(
        `${fmt(paces)} steps: empty space`,
        `${next.name} lies ${feet(next.f - at)} farther ahead. At this scale, light travels at ${size[1] < 1 ? 'less than one-tenth of an inch' : (feetPer * 12) / LIGHT < 3 ? ((feetPer * 12) / LIGHT).toFixed(1) + ' inches' : ((feetPer * 12) / LIGHT).toFixed(0) + ' inches'} per second.`,
      );
    else
      A.read(
        'The planets end here',
        `The next nearest star beyond the Sun lies ${fmt(Math.round((268550 * feetPer) / 5280 / 10) * 10)} miles farther ahead.`,
      );
    g.redraw();
  }
  function open(key) {
    size = SIZES.find(s => s[0] === key);
    feetPer = (AU * size[1]) / 12;
    const mm = (size[1] * 25.4) / SUN;
    bodies = BODIES.map(([name, far, km, color, text]) => {
      const s = far * LIGHT,
        light = s < 3600 ? `${Math.round(s / 60)} minutes` : `${(s / 3600).toFixed(1)} hours`;
      return { name, f: far * feetPer, mm: km * mm, color, text, light };
    });
    const all = bodies.at(-1).f + Math.min(12, feetPer / 4),
      step = all > 5000 ? 12 : all > 300 ? 1 : 0.1;
    at = 0;
    slide = A.slider({
      k: 'walk',
      label: 'Walk',
      min: 0,
      max: Math.ceil(all / step) * step,
      step,
      v: 0,
      play: calm() ? 90 : 40,
      f: v => (v ? feet(v) : 'Start'),
      on: v => {
        at = v;
        read();
      },
    });
  }
  A.seg(
    [
      ['pea', 'Sun as a pea'],
      ['ball', 'As a softball'],
      ['rock', 'As a boulder'],
    ],
    'ball',
    key => {
      open(key);
      table();
    },
  );
  const table = () =>
    A.table(
      ['', 'Feet from the Sun', 'Steps', 'As big as', 'Sunlight needs'],
      bodies
        .slice(1)
        .map(b => [b.name, fmt(Math.round(b.f * 10) / 10), fmt(Math.round(b.f / 2.5)), like(b.mm), b.light]),
      'the distances',
    );
  A.note(
    'Distances and planet sizes share the same scale; only the magnified circles on the posts enlarge the planets for visibility. In reality, the planets never align in one row. One step equals 2½ feet.',
  );
  open('ball');
  table();
}
