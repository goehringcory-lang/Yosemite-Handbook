// The same evening from the side: a cut through the Valley, true to scale, with rulers.
import { LZ } from '../data.js';
import { clamp, rng, words } from '../kit.js';
import { AT, CALLS, sky, smooth, TRAVEL } from './evening.js';

const FOOT = 0.3048,
  LIP = 2196, // metres above the sea
  LEDGE = LIP - 890 * FOOT,
  FLOOR = 1216,
  CAMP = [742, FLOOR + 3]; // metres from the edge, height
const random = rng(9),
  TREES = Array.from({ length: 150 }, () => [random(), 22 + 26 * random(), random()]),
  COALS = Array.from({ length: 160 }, () => [random(), random(), random(), random()]);
// where trees stand on the cut, in metres from the edge: below the cliff, along the river, below the far wall
const WOODS = [
  [400, 1010],
  [1370, 1790],
  [-690, -30],
];

export function drawSide(x, W, H, { t, clock = 0 }) {
  const night = sky(x, W, H, t, clock),
    { cut } = LZ('walls'),
    phone = W < 600,
    k = phone ? Math.min(W / 985, H / 1350) : Math.max(H / 1230, W / 3500),
    behind = phone ? 175 : clamp(W / k - 2860, 330, 690),
    X = s => W - (behind + s) * k,
    Y = z => H - (z - 1150) * k,
    text = (line, a, b, o = {}) => words(x, line, a, b, { s: 16, w: 600, c: '#fff', halo: 'rgba(8,13,24,.8)', ...o }),
    rule = (points, dash = [], c = '#fff', w = 2) => {
      x.strokeStyle = c;
      x.lineWidth = w;
      x.setLineDash(dash);
      x.beginPath();
      points.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
      x.stroke();
      x.setLineDash([]);
    };
  // trees behind, then the rock
  const wood = `rgb(${[46, 76, 58].map((c, i) => Math.round(c * (1 - night) + [13, 24, 26][i] * night)).join(',')})`,
    ground = s => {
      const i = Math.max(
          1,
          cut.findIndex(p => p[0] >= s),
        ),
        [a, b] = [cut[i - 1], cut[i]];
      return a[1] + ((b[1] - a[1]) * (s - a[0])) / (b[0] - a[0]);
    };
  x.fillStyle = wood;
  TREES.forEach(([u, tall], i) => {
    const [from, to] = WOODS[i % 5 < 3 ? 0 : i % 5 === 3 ? 1 : 2],
      s = from + u * (to - from),
      a = X(s),
      b = Y(ground(s)) + 2;
    x.beginPath();
    x.moveTo(a - tall * 0.2 * k, b);
    x.lineTo(a, b - tall * k);
    x.lineTo(a + tall * 0.2 * k, b);
    x.fill();
  });
  const rock = x.createLinearGradient(0, Y(2200), 0, H),
    tone = (day, dark) => `rgb(${day.map((c, i) => Math.round(c * (1 - night) + dark[i] * night)).join(',')})`;
  rock.addColorStop(0, tone([176, 168, 154], [66, 72, 88]));
  rock.addColorStop(1, tone([112, 108, 100], [30, 35, 48]));
  x.fillStyle = rock;
  x.beginPath();
  x.moveTo(X(cut[0][0]), H + 5);
  cut.forEach(([s, z]) => x.lineTo(X(s), Y(z)));
  x.lineTo(X(cut.at(-1)[0]) - 400, Y(cut.at(-1)[1] + 200));
  x.lineTo(X(cut.at(-1)[0]) - 400, H + 5);
  x.fill();

  // the fire and the coals
  const flames = smooth((t - AT.dusk) / 3) * (1 - smooth((t - AT.end - 4) / 7)),
    front = clamp((t - AT.fall) / (AT.ledge - AT.fall), 0, 1),
    tail = clamp((t - AT.end) / 9, 0, 1),
    way = v => [X(4 + 7 * v), Y(LIP + (LEDGE - LIP) * v)],
    glow = (a, b, r, alpha) => {
      const q = x.createRadialGradient(a, b, 0, a, b, r);
      q.addColorStop(0, `rgba(255,170,84,${alpha})`);
      q.addColorStop(1, 'rgba(255,110,30,0)');
      x.fillStyle = q;
      x.fillRect(a - r, b - r, 2 * r, 2 * r);
    };
  if (flames > 0) glow(X(-5), Y(LIP + 5), 26, flames * (0.85 + 0.15 * Math.sin(clock * 9)));
  if (front > tail) {
    x.save();
    x.globalCompositeOperation = 'lighter';
    x.lineCap = 'round';
    const [a, b] = way((front + tail) / 2);
    glow(a, b, 120 * k * 2, 0.34);
    rule([way(tail), way(front)], [], 'rgba(255,140,56,.8)', 4);
    COALS.forEach(([p, q, r, d]) => {
      const v = (p + clock * (0.034 + 0.012 * q)) % 1;
      if (v > front || v < tail) return;
      const [c, e] = way(v);
      x.fillStyle = `rgba(255,${150 + Math.round(80 * d)},${70 + Math.round(60 * r)},.8)`;
      x.fillRect(c + (q - 0.5) * (2 + 5 * v), e, 1.6, 2.6);
    });
    if (front >= 1) glow(...way(1), 24, 0.7 * smooth((t - AT.ledge) / 6) * (1 - tail));
    x.restore();
  }
  // the lamps of the camp
  for (let i = 0; i < 16; i++) {
    if (t < AT.dusk + (i % 5) || t > AT.lamps + (i * 3.4) / 16) continue;
    x.fillStyle = 'rgba(255,222,150,.95)';
    x.fillRect(X(CAMP[0] + 110 - i * 15), Y(FLOOR + 6 + (i % 3) * 4), 2.6, 2.6);
  }

  // rulers
  const one = X(70),
    two = X(phone ? 470 : 500),
    top = Y(LIP),
    ends = (a, b) => rule([[a - 5, b], [a + 5, b]]); // prettier-ignore
  rule([[X(8), top], [two - 5, top]], [2, 5], 'rgba(255,255,255,.6)', 1.5); // prettier-ignore
  rule([[one, top], [one, Y(LEDGE)]]); // prettier-ignore
  ends(one, top);
  ends(one, Y(LEDGE));
  rule([[one, Y(LEDGE)], [X(14), Y(LEDGE)]], [2, 5], 'rgba(255,255,255,.6)', 1.5); // prettier-ignore
  text('890 feet', one - 10, Y((LIP + LEDGE) / 2) - 1, { s: 20, w: 700, a: 'right', f: "'National Park',sans-serif" });
  text('to the ledge', one - 10, Y((LIP + LEDGE) / 2) + 18, { a: 'right' });
  rule([[two, top], [two, Y(ground(500))]]); // prettier-ignore
  ends(two, top);
  const low = Y(LIP - 2000 * FOOT);
  ends(two, low);
  text('3,200 feet', two - 10, Y(LIP - 1500 * FOOT) - 1, {
    s: 20,
    w: 700,
    a: 'right',
    f: "'National Park',sans-serif",
  });
  text('to the camp', two - 10, Y(LIP - 1500 * FOOT) + 18, { a: 'right' });
  text('2,000 feet, said', two - 10, low - 2, { a: 'right', c: '#ffd9a8' });
  text('the postcards', two - 10, low + 17, { a: 'right', c: '#ffd9a8' });

  // the way of a shout
  const call = CALLS.find(c => t >= c[0] && t < c[0] + TRAVEL + 0.4);
  if (call) {
    const ends = [
        [X(CAMP[0]), Y(CAMP[1] + 5)],
        [X(3), top],
      ],
      [from, to] = call[1] === 'camp' ? ends : [...ends].reverse(),
      u = Math.min(1, (t - call[0]) / TRAVEL);
    rule([from, to], [3, 6], 'rgba(255,255,255,.55)', 2);
    for (let i = 0; i < 3; i++) {
      const v = u - i * 0.035;
      if (v < 0) continue;
      x.strokeStyle = `rgba(255,255,255,${0.95 - i * 0.3})`;
      x.lineWidth = 2.5;
      const turn = Math.atan2(to[1] - from[1], to[0] - from[0]);
      x.beginPath();
      x.arc(from[0] + (to[0] - from[0]) * v, from[1] + (to[1] - from[1]) * v, 13, turn - 0.9, turn + 0.9);
      x.stroke();
    }
  }
  // names
  text('Glacier Point', phone ? W - 8 : X(-24), top + (phone ? 26 : 28), { s: 18, w: 650, a: phone ? 'right' : 'left', f: "'National Park',sans-serif" }); // prettier-ignore
  text('Camp Curry', Math.max(X(CAMP[0]), 46), Y(1150) - 8, { a: 'center' });
  if (!phone) {
    text('Merced River', X(1540), Y(1150) - 8, { a: 'center' });
    text('Royal Arches', X(2120), Y(1560), { a: 'right' });
    x.fillStyle = tone([120, 170, 190], [60, 92, 120]);
    x.fillRect(X(1600), Y(1212), 24 * k, 4);
    x.fillRect(X(1494), Y(1212), 24 * k, 4);
  }
}
