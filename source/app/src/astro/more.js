// Star stories, the ladder of distance, the lives of stars, planning an evening and watching your eyes adapt.
import { H, fmt } from '../chart.js';
import { env, canvas, clamp, calm, MO, MONTH, rng } from '../kit.js';
import { Dome } from '../night/dome.js';
import { skyIn, dayName, dateOf } from '../night/scenes.js';
import { at, clock, moment, moon, planet, above, night, PLANETS } from '../night/ephemeris.js';
import * as V from './view.js';
import { LONG, SHORT, SEASON, seasonOf, fill } from './outline.js';

const { cos, sin, INK, MUT, GOLD, BLUE, ICE, YEAR, say, dot, vec, radec, rgb } = V;
const dayNumber = (m, d) => Math.round((Date.UTC(YEAR, m, d) - Date.UTC(YEAR, 0, 1)) / 864e5) + 1;
const toward = az => ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][Math.round((((az % 360) + 360) % 360) / 45) % 8];

// ---------- one shape, many pictures
const DIPPER = ['Dubhe', 'Merak', 'Phecda', 'Megrez', 'Alioth', 'Mizar', 'Alkaid'];
const TELL = {
  ladle: ['A dipper', 'North America', 'Most people in the United States and Canada call it the Big Dipper, a water ladle.'],
  bear: [
    'A great bear',
    'Ancient Greece',
    'The bowl and handle form only part of a bear. In one Greek myth, the nymph Callisto was transformed into this bear.',
  ],
  plough: ['A plough', 'Britain and Ireland', 'Farmers saw the tool they worked with in the fields. In Irish, it is also called the bent plough.'],
  wagon: ['A wagon', 'Old English and Swedish', 'Known as Charles’s Wain in older English and Karl’s wagon in Sweden.'],
  sages: [
    'Seven sages',
    'Hindu tradition',
    'The Saptarishi, seven great sages. Mizar represents Vasishtha, and the faint star beside it represents his wife, Arundhati.',
  ],
  bier: ['A bier and mourners', 'Arabic sky lore', 'The bowl forms a funeral bier, and the three handle stars represent daughters walking in the procession.'],
  net: ['A salmon net', 'Finland', 'Its Finnish name is Otava, a word that once meant a salmon net.'],
};
async function shapes() {
  const open = await V.opening('game astro shapes');
  if (!open) return;
  const { A, box, data } = open,
    stars = V.named(data);
  let which = 'ladle',
    g = null;
  // a flat map seen from inside the sky, with the pointers upward
  const norm = v => v.map(q => q / Math.hypot(...v)),
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    dotp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    mean = list => norm(list.reduce((s, p) => s.map((v, i) => v + p[i]), [0, 0, 0])),
    at3 = n => vec(stars[n][0], stars[n][1]),
    D = mean(DIPPER.map(at3)),
    upRaw = at3('Dubhe').map((v, i) => v - at3('Merak')[i]),
    up = norm(upRaw.map((v, i) => v - D[i] * dotp(upRaw, D))),
    right = cross(D, up);
  const flat = p => {
    const z = dotp(p, D);
    return [dotp(p, right) / z, -dotp(p, up) / z];
  };
  const F = Object.fromEntries(DIPPER.map(n => [n, flat(at3(n))]));
  // the other stars of the bear, from the constellation lines
  const BEAR = data.figures.find(f => f.id === 'UMa').lines.flat().map(flat);
  const views = {
    ladle: [F.Megrez[0], F.Megrez[1] + 0.01, 0.6],
    bear: [0.295, 0.115, 1.0],
    plough: [F.Megrez[0], F.Megrez[1] + 0.03, 0.62],
    wagon: [F.Megrez[0], F.Megrez[1] + 0.03, 0.62],
    sages: [F.Megrez[0], F.Megrez[1] + 0.01, 0.58],
    bier: [F.Megrez[0], F.Megrez[1] + 0.02, 0.6],
    net: [F.Megrez[0], F.Megrez[1] + 0.02, 0.6],
  };
  function draw(x, W, Hh) {
    x.fillStyle = '#0b1424';
    x.fillRect(0, 0, W, Hh);
    const top = V.headRoom(),
      [cx0, cy0, span] = views[which],
      s = Math.min((W - (which === 'sages' ? 70 : 0)) / span, (Hh - top) / (span * 0.72)), // the sages need room beside the stars
      // the bear is turned so that it stands on its feet
      c = Math.cos(which === 'bear' ? 0.61 : 0),
      n = Math.sin(which === 'bear' ? 0.61 : 0),
      turned = ([a, b]) => [0.175 + (a - 0.175) * c - (b - 0.185) * n, 0.185 + (a - 0.175) * n + (b - 0.185) * c],
      P = p => {
        const [a, b] = turned(p);
        return [W / 2 + (a - cx0) * s, top + (Hh - top) / 2 + (b - cy0) * s];
      },
      S = Object.fromEntries(DIPPER.map(n => [n, P(F[n])])),
      u = s / 900;
    // faint background stars
    for (let i = 0; i < data.n && data.mag[i] < 5.6; i++) {
      const p = [data.spin[i * 3], data.spin[i * 3 + 1], data.spin[i * 3 + 2]];
      if (dotp(p, D) < 0.8) continue;
      const q = P(flat(p));
      if (q[0] > 0 && q[0] < W && q[1] > 0 && q[1] < Hh) dot(x, ...q, V.starSize(data.mag[i], 0.75), [190, 204, 228]);
    }
    x.save();
    x.lineCap = x.lineJoin = 'round';
    x.strokeStyle = 'rgba(255,214,150,.9)';
    x.fillStyle = 'rgba(255,214,150,.13)';
    x.lineWidth = 2.2;
    ART[which](x, S, P, u);
    x.restore();
    DIPPER.forEach(n => dot(x, ...S[n], V.starSize(stars[n][3], 1.9), [235, 242, 255], 4));
    if (which === 'bear') BEAR.forEach(p => dot(x, ...P(p), 2.4, [215, 228, 250], 3));
    if (which === 'sages') {
      const names = ['Kratu', 'Pulaha', 'Pulastya', 'Atri', 'Angiras', 'Vasishtha', 'Marichi'];
      DIPPER.forEach((n, i) => say(x, names[i], S[n][0], S[n][1] - 30 * u - 16, { s: 14, a: 'center' }));
      const [ax, ay] = [S.Mizar[0] + 18 * u + 7, S.Mizar[1] - 6 * u];
      dot(x, ax, ay, 2.6, [210, 222, 245], 3);
      say(x, 'Arundhati', ax + 7, ay + 4, { s: 14, c: ICE });
    }
  }
  const poly = (x, pts, fill = true) => {
    x.beginPath();
    pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
    if (fill) (x.closePath(), x.fill());
    x.stroke();
  };
  const person = (x, [a, b], u, { sit = false, cane = false, color } = {}) => {
    if (color) x.strokeStyle = color;
    x.beginPath();
    x.arc(a, b - 34 * u - 6, 10 * u + 3, 0, 7);
    x.fill();
    x.stroke();
    x.beginPath();
    if (sit) {
      x.moveTo(a - 24 * u - 4, b + 22 * u + 4);
      x.quadraticCurveTo(a - 9 * u, b - 24 * u, a, b - 22 * u - 2);
      x.quadraticCurveTo(a + 9 * u, b - 24 * u, a + 24 * u + 4, b + 22 * u + 4);
      x.quadraticCurveTo(a, b + 32 * u + 6, a - 24 * u - 4, b + 22 * u + 4);
    } else {
      x.moveTo(a, b - 22 * u - 2);
      x.quadraticCurveTo(a - 20 * u - 3, b + 10 * u, a - 14 * u - 3, b + 46 * u + 4);
      x.lineTo(a + 14 * u + 3, b + 46 * u + 4);
      x.quadraticCurveTo(a + 18 * u + 3, b + 8 * u, a, b - 22 * u - 2);
    }
    x.closePath();
    x.fill();
    x.stroke();
    if (cane) {
      x.beginPath();
      x.moveTo(a + 22 * u + 4, b - 10 * u);
      x.lineTo(a + 26 * u + 5, b + 46 * u + 4);
      x.stroke();
    }
  };
  const ART = {
    ladle(x, S, P, u) {
      poly(x, [S.Megrez, S.Dubhe, S.Merak, S.Phecda]);
      x.lineWidth = 9 * u + 2;
      x.strokeStyle = 'rgba(255,214,150,.45)';
      poly(x, [S.Megrez, S.Alioth, S.Mizar, S.Alkaid], false);
      x.strokeStyle = 'rgba(150,210,255,.8)';
      x.fillStyle = 'rgba(150,210,255,.5)';
      x.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        const [a, b] = [S.Phecda[0] + (i - 1) * 22 * u, S.Phecda[1] + 36 * u + i * 18 * u + 12];
        x.beginPath();
        x.moveTo(a, b - 9);
        x.quadraticCurveTo(a + 8, b + 4, a, b + 6);
        x.quadraticCurveTo(a - 8, b + 4, a, b - 9);
        x.fill();
        x.stroke();
      }
    },
    bear(x, S, P, u) {
      // the outline, point by point, in the same flat coordinates as the stars: nose, head, back, long tail,
      // three legs that can be seen, belly and throat
      const OUT = [
        [0.6, -0.118], [0.52, -0.15], [0.44, -0.155], [0.415, -0.192], [0.372, -0.14], [0.3, -0.105],
        [0.21, -0.125], [0.1, -0.085], [0.0, -0.05], [-0.075, -0.052], [-0.15, -0.07], [-0.23, -0.03],
        [-0.29, 0.012], [-0.245, 0.032], [-0.15, -0.008], [-0.07, 0.012], [0.0, 0.035], [0.015, 0.09],
        [0.012, 0.18], [0.05, 0.3], [0.072, 0.45], [0.05, 0.53], [0.1, 0.545], [0.162, 0.535],
        [0.135, 0.47], [0.128, 0.36], [0.135, 0.29], [0.22, 0.33], [0.3, 0.355], [0.385, 0.34],
        [0.37, 0.285], [0.29, 0.245], [0.215, 0.19], [0.235, 0.135], [0.33, 0.12], [0.44, 0.15],
        [0.56, 0.19], [0.645, 0.185], [0.635, 0.125], [0.54, 0.105], [0.44, 0.06], [0.41, 0.01],
        [0.45, -0.045], [0.53, -0.082],
      ].map(P);
      const half = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      x.fillStyle = 'rgba(214,160,110,.3)';
      x.beginPath();
      x.moveTo(...half(OUT[OUT.length - 1], OUT[0]));
      OUT.forEach((p, i) => x.quadraticCurveTo(...p, ...half(p, OUT[(i + 1) % OUT.length])));
      x.fill();
      x.stroke();
      const eye = P([0.47, -0.118]),
        nose = P([0.566, -0.116]);
      dot(x, ...eye, 2.6, [255, 226, 170]);
      dot(x, ...nose, 3, [255, 214, 150]);
    },
    plough(x, S, P, u) {
      // the beam along the handle, the body in the bowl, a pointed share at the foot
      x.lineWidth = 8 * u + 2;
      x.strokeStyle = 'rgba(214,176,120,.8)';
      poly(x, [S.Alkaid, S.Mizar, S.Alioth, S.Megrez], false);
      x.lineWidth = 2.2;
      x.strokeStyle = 'rgba(255,214,150,.9)';
      poly(x, [S.Megrez, S.Dubhe, S.Merak, S.Phecda]);
      // the two handles behind
      x.beginPath();
      x.moveTo(...S.Dubhe);
      x.lineTo(S.Dubhe[0] + 90 * u, S.Dubhe[1] - 50 * u);
      x.moveTo(...S.Merak);
      x.lineTo(S.Merak[0] + 120 * u, S.Merak[1] - 100 * u);
      x.stroke();
      // share and coulter
      x.fillStyle = 'rgba(180,196,220,.45)';
      poly(x, [S.Phecda, S.Merak, [S.Phecda[0] - 46 * u, S.Phecda[1] + 40 * u]]);
      x.strokeStyle = 'rgba(160,128,92,.75)';
      x.lineWidth = 1.6;
      for (let i = 0; i < 4; i++) {
        x.beginPath();
        const y = S.Phecda[1] + 70 * u + i * 20 * u + 6;
        x.moveTo(S.Alkaid[0], y);
        for (let q = S.Alkaid[0]; q < S.Merak[0] + 120 * u; q += 24) x.quadraticCurveTo(q + 12, y + 7, q + 24, y);
        x.stroke();
      }
    },
    wagon(x, S, P, u) {
      poly(x, [S.Megrez, S.Dubhe, S.Merak, S.Phecda]);
      const wheel = ([a, b]) => {
        const r = 34 * u + 6;
        x.beginPath();
        x.arc(a, b + r * 0.55, r, 0, 7);
        for (let k = 0; k < 8; k++) {
          x.moveTo(a, b + r * 0.55);
          x.lineTo(a + r * Math.cos((k * Math.PI) / 4), b + r * 0.55 + r * Math.sin((k * Math.PI) / 4));
        }
        x.stroke();
      };
      wheel(S.Phecda);
      wheel(S.Merak);
      poly(x, [S.Megrez, S.Alioth, S.Mizar, S.Alkaid], false);
      // two horses in the shafts
      const horse = ([a, b]) => {
        const o = (dx, dy) => [a + dx * u, b + dy * u];
        x.beginPath();
        x.moveTo(...o(30, 8));
        x.quadraticCurveTo(...o(0, 26), ...o(-26, 12));
        x.lineTo(...o(-40, -22));
        x.lineTo(...o(-62, -14));
        x.lineTo(...o(-52, -40));
        x.lineTo(...o(-44, -52));
        x.lineTo(...o(-28, -34));
        x.quadraticCurveTo(...o(-14, -4), ...o(22, -8));
        x.quadraticCurveTo(...o(44, -8), ...o(48, 24));
        x.quadraticCurveTo(...o(36, 6), ...o(30, 8));
        x.fill();
        x.stroke();
        x.beginPath();
        [-22, -12, 20, 30].forEach(k => {
          x.moveTo(...o(k, 16));
          x.lineTo(...o(k - 4, 52));
        });
        x.stroke();
      };
      horse(S.Mizar);
      horse(S.Alkaid);
    },
    sages(x, S, P, u) {
      DIPPER.forEach(n => {
        person(x, S[n], u, { sit: true });
        const [a, b] = S[n],
          y = b - 34 * u - 6 + 8 * u + 2;
        x.save();
        x.fillStyle = 'rgba(236,242,252,.85)';
        x.beginPath();
        x.moveTo(a - 8 * u - 3, y - 2);
        x.quadraticCurveTo(a - 9 * u - 2, y + 11 * u + 3, a, y + 15 * u + 6);
        x.quadraticCurveTo(a + 9 * u + 2, y + 11 * u + 3, a + 8 * u + 3, y - 2);
        x.quadraticCurveTo(a, y + 5 * u + 1, a - 8 * u - 3, y - 2);
        x.fill();
        x.restore();
      });
    },
    bier(x, S, P, u) {
      // a bier with a covered form, carried toward the mourners
      poly(x, [S.Megrez, S.Dubhe, S.Merak, S.Phecda]);
      const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
        from = mid(S.Dubhe, S.Megrez),
        to = mid(S.Merak, S.Phecda);
      x.beginPath();
      x.moveTo(...from);
      x.quadraticCurveTo(...mid(from, to), ...to);
      x.moveTo(S.Megrez[0] - 14 * u, S.Megrez[1] + 4);
      x.lineTo(S.Dubhe[0] + 26 * u, S.Dubhe[1] - 4);
      x.moveTo(S.Phecda[0] - 14 * u, S.Phecda[1] + 4);
      x.lineTo(S.Merak[0] + 26 * u, S.Merak[1] - 4);
      x.stroke();
      [S.Alioth, S.Mizar, S.Alkaid].forEach(p => person(x, p, u));
    },
    net(x, S, P, u) {
      const rim = [S.Megrez, S.Dubhe, S.Merak, S.Phecda];
      poly(x, rim);
      x.save();
      x.beginPath();
      rim.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
      x.closePath();
      x.clip();
      x.lineWidth = 1;
      x.strokeStyle = 'rgba(170,215,255,.55)';
      const xs = rim.map(p => p[0]),
        ys = rim.map(p => p[1]),
        a = Math.min(...xs),
        b = Math.max(...xs),
        c = Math.min(...ys),
        d = Math.max(...ys);
      for (let k = -(d - c); k < b - a + (d - c); k += 26 * u + 6) {
        x.beginPath();
        x.moveTo(a + k, c);
        x.lineTo(a + k + (d - c), d);
        x.moveTo(a + k, d);
        x.lineTo(a + k + (d - c), c);
        x.stroke();
      }
      x.restore();
      x.lineWidth = 8 * u + 2;
      x.strokeStyle = 'rgba(214,176,120,.8)';
      poly(x, [S.Megrez, S.Alioth, S.Mizar, S.Alkaid], false);
      // two salmon
      x.lineWidth = 1.8;
      x.strokeStyle = 'rgba(255,170,150,.9)';
      x.fillStyle = 'rgba(255,170,150,.25)';
      [
        [S.Merak[0] + 70 * u, S.Merak[1] + 40 * u, -1],
        [S.Phecda[0] - 10 * u, S.Phecda[1] + 90 * u + 10, 1],
      ].forEach(([px, py, dir]) => {
        x.save();
        x.translate(px, py);
        x.scale(dir * (u + 0.25), u + 0.25);
        x.beginPath();
        x.moveTo(-34, 0);
        x.quadraticCurveTo(-6, -20, 26, 0);
        x.quadraticCurveTo(-6, 20, -34, 0);
        x.moveTo(26, 0);
        x.lineTo(42, -12);
        x.lineTo(42, 12);
        x.closePath();
        x.fill();
        x.stroke();
        x.restore();
      });
    },
  };
  g = canvas(box, draw, { 'aria-label': 'The seven stars of the Big Dipper drawn as different peoples saw them.' });
  A.seg(
    Object.entries(TELL).map(([k, v]) => [k, v[0]]),
    which,
    k => {
      which = k;
      tell();
    },
  );
  A.note('Illustrations are drawn over accurate star positions. The bear is rotated to stand on its feet. Traditional stories exist in many versions.');
  function tell() {
    const [name, who, words] = TELL[which];
    A.read(`${name}: ${who}`, words);
    if (g) g.redraw();
  }
  tell();
}

// ---------- the ladder of distance
// name, light time in seconds, how it is said, a few words
const YR = 3.156e7;
const RUNGS = [
  ['The Moon', 1.28, '1.3 seconds', 'You see the Moon as it was a moment ago.'],
  ['The Sun', 499, '8 minutes', 'If the Sun went out, we would not know for 8 minutes.'],
  ['Saturn', 70 * 60, '1 hour 10 minutes', 'At its closest approach to Earth, in October 2027.'],
  ['Voyager 1', 86400, '1 day', 'The farthest human-made object. Launched in 1977, it passed one light-day from Earth in November 2026.'],
  ['Proxima Centauri', 4.24 * YR, '4.2 years', 'The nearest star beyond the Sun. It never rises above Yosemite’s horizon.'],
  ['Arcturus', 37 * YR, '37 years', 'The light you see tonight left the star around 1990.'],
  ['Deneb', 1400 * YR, '1,400 years or more', 'Its light left around the year 600, or earlier.'],
  ['The center of the galaxy', 26000 * YR, '26,000 years', 'Its light left during the last ice age.'],
  ['The Andromeda Galaxy', 2.5e6 * YR, '2.5 million years', 'Its light left before modern humans existed.'],
];
async function ladder() {
  const open = await V.opening('game astro ladder');
  if (!open) return;
  const { A, box } = open;
  let k = 0,
    g = null,
    t0 = performance.now();
  const LO = -0.3,
    HI = 14.4;
  // how long the pulse takes on the screen
  const onScreen = s => (s < 2 ? s : clamp(2 + Math.log10(s) / 2.5, 2.5, 7));
  function draw(x, W, Hh, beat) {
    x.fillStyle = '#0b1424';
    x.fillRect(0, 0, W, Hh);
    const R2 = rng(31);
    for (let i = 0; i < 140; i++) dot(x, R2() * W, R2() * Hh, 0.3 + R2() * 0.8, [140, 155, 180]);
    const top = V.headRoom() + 8,
      narrow = W < 520,
      lx = narrow ? 58 : 92,
      y = s => Hh - 30 - ((Math.log10(s) - LO) / (HI - LO)) * (Hh - 30 - top);
    // the scale: each mark is ten times the one below
    x.strokeStyle = 'rgba(160,184,210,.35)';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(lx, y(10 ** LO));
    x.lineTo(lx, y(10 ** HI));
    x.stroke();
    const marks = [
      [1, '1 s'],
      [60, '1 min'],
      [3600, '1 hour'],
      [86400, '1 day'],
      [YR, '1 year'],
      [100 * YR, '100 yr'],
      [1e4 * YR, '10,000 yr'],
      [1e6 * YR, '1 million yr'],
    ];
    x.lineWidth = 1;
    const short = { '1 hour': '1 h', '1 year': '1 yr', '10,000 yr': '10k yr', '1 million yr': '1M yr' };
    marks.forEach(([s, t]) => {
      x.beginPath();
      x.moveTo(lx - 6, y(s));
      x.lineTo(lx, y(s));
      x.stroke();
      say(x, (narrow && short[t]) || t, lx - 9, y(s) + 4, { s: narrow ? 12.5 : 14, a: 'right', c: MUT });
    });
    RUNGS.forEach(([name, s], i) => {
      const on = i === k;
      dot(x, lx, y(s), on ? 7 : 3.6, on ? [255, 211, 77] : i < k ? [143, 212, 255] : [130, 145, 170], on ? 3 : 0);
      say(x, name, lx + 14, y(s) + 5, { s: on ? (narrow ? 15 : 18) : narrow ? 12 : 14, c: on ? GOLD : i < k ? INK : MUT });
    });
    // the chosen rung: the object, and a pulse of its light on the way to you
    const [name, secs, words] = RUNGS[k],
      left = narrow ? lx + 150 : lx + 250,
      right = W - (narrow ? 34 : 70),
      cy = top + (Hh - top) * (narrow ? 0.66 : 0.5);
    if (right - left > 60) {
      const dur = onScreen(secs),
        t = calm() ? 0.6 : (((performance.now() - t0) / 1000) % (dur + 1.2)) / dur;
      x.strokeStyle = 'rgba(160,184,210,.3)';
      x.setLineDash([2, 8]);
      x.beginPath();
      x.moveTo(left, cy);
      x.lineTo(right, cy);
      x.stroke();
      x.setLineDash([]);
      picture(x, k, left, cy, narrow ? 0.7 : 1);
      // you, on the right
      x.strokeStyle = INK;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(right, cy - 16, 6, 0, 7);
      x.moveTo(right, cy - 10);
      x.lineTo(right, cy + 8);
      x.lineTo(right - 8, cy + 22);
      x.moveTo(right, cy + 8);
      x.lineTo(right + 8, cy + 22);
      x.moveTo(right - 10, cy - 2);
      x.lineTo(right + 10, cy - 2);
      x.stroke();
      say(x, 'you', right, cy + 42, { s: 13, a: 'center', c: MUT });
      if (t <= 1) dot(x, left + (right - left) * t, cy, 5, [255, 240, 190], 6);
      say(
        x,
        secs < 2 ? 'shown at its real speed' : 'shown much faster than it is',
        (left + right) / 2,
        cy + 58,
        { s: 14, a: 'center', c: MUT },
      );
      say(x, words, (left + right) / 2, cy - (narrow ? 54 : 74), { s: narrow ? 22 : 34, a: 'center', w: 700, c: GOLD });
      say(x, 'for light to reach you', (left + right) / 2, cy - (narrow ? 34 : 46), { s: 13.5, a: 'center', c: MUT });
    }
  }
  function picture(x, i, a, b, z) {
    const R = rng(41 + i);
    if (i === 0) return V.moonDisc(x, a, b, 24 * z, 110, 0.67);
    if (i === 1) return dot(x, a, b, 22 * z, [255, 214, 100], 3);
    if (i === 2) {
      dot(x, a, b, 16 * z, [233, 207, 111]);
      x.strokeStyle = 'rgba(233,215,160,.9)';
      x.lineWidth = 4 * z;
      x.beginPath();
      x.ellipse(a, b, 32 * z, 9 * z, -0.35, 0, 7);
      x.stroke();
      return;
    }
    if (i === 3) {
      x.strokeStyle = INK;
      x.lineWidth = 2;
      x.beginPath();
      x.ellipse(a, b - 4 * z, 20 * z, 11 * z, 0, 0, 7); // the dish
      x.moveTo(a, b + 6 * z);
      x.lineTo(a - 26 * z, b + 24 * z);
      x.moveTo(a, b + 6 * z);
      x.lineTo(a + 22 * z, b + 30 * z);
      x.moveTo(a, b - 4 * z);
      x.lineTo(a + 8 * z, b - 20 * z);
      x.stroke();
      return;
    }
    if (i === 7 || i === 8) {
      // a galaxy, seen at a slant
      for (let n = 0; n < 420; n++) {
        const t = R() * 4.4,
          arm = n % 2 ? 0 : Math.PI,
          r = (3 + t * 7) * z,
          th = t * 1.25 + arm + (R() - 0.5) * 0.7,
          u = r * Math.cos(th),
          v = r * Math.sin(th) * 0.42;
        dot(x, a + u * 0.95 - v * 0.3, b + u * 0.3 + v * 0.95, (0.4 + R() * 1.1) * z, [190, 205, 245]);
      }
      dot(x, a, b, 5 * z, [255, 225, 170], 3);
      if (i === 7) {
        x.strokeStyle = GOLD;
        x.lineWidth = 2;
        x.beginPath();
        x.arc(a, b, 10 * z, 0, 7);
        x.stroke();
      }
      return;
    }
    const color = [[255, 180, 150], [255, 190, 120], [235, 242, 255]][i - 4];
    dot(x, a, b, (i === 6 ? 9 : 7) * z, color, 6);
  }
  g = canvas(box, draw, { 'aria-label': 'A ladder of distances from the Moon to the Andromeda Galaxy, measured in the time light takes.' });
  A.btn('Lower', () => set(k - 1));
  A.btn('Higher', () => set(k + 1), true);
  A.keys(e => {
    const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
    if (!by || !RUNGS[k + by]) return false;
    e.preventDefault();
    set(k + by);
    return true;
  });
  A.note('Each mark on the scale represents ten or more times the distance below it. Distances come from NASA and the Hipparcos catalog; Deneb’s distance remains uncertain.');
  A.table(
    ['Object', 'Light travel time'],
    RUNGS.map(r => [r[0], r[2]]),
    'the ladder',
  );
  function set(i) {
    if (!RUNGS[i]) return;
    k = i;
    t0 = performance.now();
    A.read(RUNGS[k][0], RUNGS[k][3]);
    if (g) g.redraw();
  }
  set(0);
  if (!calm()) g.run();
}

// ---------- the life of a star
// each stage: name, what goes on inside, how long, how to draw it
const LIVES = {
  half: {
    label: 'Half a Sun',
    mass: 0.5,
    stages: [
      ['A cold cloud', 'Gravity pulls a pocket of gas and dust together.', 'about a hundred thousand years', 'cloud'],
      ['A young star', 'Its core heats up inside a disk where planets can form.', 'tens of millions of years', 'young'],
      ['A small orange star', 'It fuses hydrogen into helium very slowly.', 'longer than the universe is old', 'small'],
      ['No ending yet', 'No star this small has finished its life since the universe began.', 'someday, a white dwarf', 'dwarf'],
    ],
  },
  sun: {
    label: 'The Sun',
    mass: 1,
    stages: [
      ['A cold cloud', 'Gravity pulls a pocket of gas and dust together.', 'about a hundred thousand years', 'cloud'],
      ['A young star', 'Its core heats up inside a disk that forms planets.', 'tens of millions of years', 'young'],
      ['A steady star', 'It fuses hydrogen into helium. The Sun is about halfway through this stage.', 'about 10 billion years', 'sun'],
      ['A red giant', 'Hydrogen runs low in the core and the star swells, fusing helium into carbon and oxygen.', 'about a billion years', 'giant'],
      ['A shell of gas', 'The outer layers drift away and glow.', 'some thousands of years', 'shell'],
      ['A white dwarf', 'The remaining core, about Earth’s size, slowly cools.', 'for good', 'dwarf'],
    ],
  },
  big: {
    label: '10 Suns',
    mass: 10,
    stages: [
      ['A cold cloud', 'Gravity pulls a much larger pocket together.', 'a short while', 'cloud'],
      ['A young star', 'Its core heats up rapidly.', 'less than a million years', 'young'],
      ['A blue-white star', 'It consumes hydrogen rapidly, shining about a thousand times brighter than the Sun or more.', 'about 20 to 30 million years', 'blue'],
      ['A red supergiant', 'It fuses heavier elements, layer by layer, up to iron.', 'about a million years', 'super'],
      ['A supernova', 'The core collapses and the star explodes, scattering heavy elements into space.', 'seconds, then weeks of light', 'nova'],
      ['A neutron star', 'A dense core as wide as a city, yet more massive than the Sun.', 'for good', 'neutron'],
    ],
  },
  huge: {
    label: '25 Suns',
    mass: 25,
    stages: [
      ['A cold cloud', 'Gravity pulls a much larger pocket together.', 'a short while', 'cloud'],
      ['A young star', 'Its core heats up very rapidly.', 'some tens of thousands of years', 'young'],
      ['A hot blue star', 'It shines tens of thousands of times brighter than the Sun.', 'less than 10 million years', 'hot'],
      ['A supergiant', 'It fuses heavier elements up to iron faster and faster.', 'under a million years', 'super'],
      ['A supernova', 'The core collapses and the star explodes.', 'seconds, then weeks of light', 'nova'],
      ['A black hole', 'Gravity grows so strong that not even light escapes.', 'for good', 'hole'],
    ],
  },
};
async function life() {
  const open = await V.opening('game astro starlife');
  if (!open) return;
  const { A, box } = open;
  let which = 'sun',
    k = 2,
    g = null;
  const stage = () => LIVES[which].stages[k];
  function draw(x, W, Hh, beat) {
    x.fillStyle = '#0b1424';
    x.fillRect(0, 0, W, Hh);
    const R2 = rng(23);
    for (let i = 0; i < 120; i++) dot(x, R2() * W, R2() * Hh, 0.3 + R2() * 0.7, [140, 155, 180]);
    const top = V.headRoom(),
      pathY = Hh - 70,
      cx = W / 2,
      cy = top + (pathY - top) * 0.46,
      r = Math.min(W, pathY - top) * 0.36,
      t = calm() ? 0 : beat;
    ART[stage()[3]](x, cx, cy, r, t);
    say(x, stage()[2], cx, pathY - 24, { s: 15, a: 'center', c: MUT });
    // the path of this star's life
    const n = LIVES[which].stages.length,
      step = (W - 40) / n;
    x.strokeStyle = 'rgba(160,184,210,.3)';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(20 + step / 2, pathY + 14);
    x.lineTo(W - 20 - step / 2, pathY + 14);
    x.stroke();
    LIVES[which].stages.forEach((s, i) => {
      const px = 20 + step * (i + 0.5);
      x.save();
      ART[s[3]](x, px, pathY + 14, Math.min(20, step * 0.32), 0, true);
      x.restore();
      if (i === k) {
        x.strokeStyle = GOLD;
        x.lineWidth = 2;
        x.beginPath();
        x.arc(px, pathY + 14, Math.min(26, step * 0.42), 0, 7);
        x.stroke();
      }
      if (W > 560 || i === k) say(x, s[0].replace(/^A /, ''), px, pathY + 52, { s: 13.5, a: 'center', c: i === k ? GOLD : MUT });
    });
  }
  const glow = (x, a, b, r, c, k2 = 2.2) => {
    const g2 = x.createRadialGradient(a, b, r * 0.3, a, b, r * k2);
    g2.addColorStop(0, rgb(c, 0.55));
    g2.addColorStop(1, rgb(c, 0));
    x.fillStyle = g2;
    x.fillRect(a - r * k2, b - r * k2, 2 * r * k2, 2 * r * k2);
  };
  const ball = (x, a, b, r, c) => {
    const g2 = x.createRadialGradient(a - r * 0.3, b - r * 0.3, 0, a, b, r);
    g2.addColorStop(0, '#fff');
    g2.addColorStop(0.5, rgb(c));
    g2.addColorStop(1, rgb(c.map(v => v * 0.75)));
    x.fillStyle = g2;
    x.beginPath();
    x.arc(a, b, r, 0, 7);
    x.fill();
  };
  const ART = {
    cloud(x, a, b, r, t, small) {
      const R = rng(5);
      for (let i = 0; i < (small ? 14 : 60); i++) {
        const th = R() * 7,
          d = R() ** 0.6 * r * 0.95,
          px = a + Math.cos(th + t * 0.03) * d,
          py = b + Math.sin(th + t * 0.03) * d * 0.7,
          rr = r * (0.18 + R() * 0.26),
          c = i % 3 ? [110, 90, 150] : [150, 100, 90];
        const g2 = x.createRadialGradient(px, py, 0, px, py, rr);
        g2.addColorStop(0, rgb(c, 0.3));
        g2.addColorStop(1, rgb(c, 0));
        x.fillStyle = g2;
        x.fillRect(px - rr, py - rr, 2 * rr, 2 * rr);
      }
      dot(x, a, b, Math.max(1.5, r * 0.02), [255, 220, 170], small ? 0 : 6);
    },
    young(x, a, b, r, t) {
      x.strokeStyle = 'rgba(214,170,120,.55)';
      for (let i = 0; i < 5; i++) {
        x.lineWidth = Math.max(1, r * 0.05);
        x.beginPath();
        x.ellipse(a, b, r * (0.45 + i * 0.13), r * (0.13 + i * 0.038), -0.2, 0, 7);
        x.stroke();
      }
      glow(x, a, b, r * 0.3, [255, 190, 110]);
      ball(x, a, b, r * 0.24, [255, 196, 120]);
    },
    small(x, a, b, r) {
      glow(x, a, b, r * 0.3, [255, 150, 90]);
      ball(x, a, b, r * 0.3, [255, 150, 90]);
    },
    sun(x, a, b, r) {
      glow(x, a, b, r * 0.4, [255, 214, 100]);
      ball(x, a, b, r * 0.4, [255, 214, 100]);
    },
    blue(x, a, b, r) {
      glow(x, a, b, r * 0.5, [170, 200, 255]);
      ball(x, a, b, r * 0.5, [180, 210, 255]);
    },
    hot(x, a, b, r) {
      glow(x, a, b, r * 0.58, [140, 180, 255], 2.6);
      ball(x, a, b, r * 0.58, [160, 195, 255]);
    },
    giant(x, a, b, r, t) {
      glow(x, a, b, r * 0.82, [255, 120, 70], 1.4);
      ball(x, a, b, r * 0.82 * (1 + 0.015 * Math.sin(t * 2)), [255, 128, 76]);
    },
    super(x, a, b, r, t) {
      glow(x, a, b, r * 0.95, [255, 96, 60], 1.4);
      ball(x, a, b, r * 0.95 * (1 + 0.02 * Math.sin(t * 1.5)), [240, 100, 66]);
    },
    shell(x, a, b, r, t) {
      const g2 = x.createRadialGradient(a, b, r * 0.25, a, b, r);
      g2.addColorStop(0, 'rgba(90,200,210,0)');
      g2.addColorStop(0.45, 'rgba(90,200,210,.45)');
      g2.addColorStop(0.75, 'rgba(230,110,120,.4)');
      g2.addColorStop(1, 'rgba(230,110,120,0)');
      x.fillStyle = g2;
      x.fillRect(a - r, b - r, 2 * r, 2 * r);
      dot(x, a, b, Math.max(1.5, r * 0.04), [240, 248, 255], 5);
    },
    dwarf(x, a, b, r) {
      glow(x, a, b, r * 0.12, [215, 230, 255], 3);
      ball(x, a, b, Math.max(2.5, r * 0.1), [220, 232, 255]);
    },
    nova(x, a, b, r, t, small) {
      const R = rng(9),
        pulse = small ? 1 : 0.85 + 0.15 * Math.sin(t * 3);
      glow(x, a, b, r * 0.5 * pulse, [255, 235, 200], 2);
      x.strokeStyle = 'rgba(255,224,170,.8)';
      for (let i = 0; i < (small ? 10 : 36); i++) {
        const th = R() * 2 * Math.PI,
          d = r * (0.5 + 0.55 * R()) * pulse;
        x.lineWidth = Math.max(0.8, R() * r * 0.04);
        x.beginPath();
        x.moveTo(a + Math.cos(th) * d * 0.35, b + Math.sin(th) * d * 0.35);
        x.lineTo(a + Math.cos(th) * d, b + Math.sin(th) * d);
        x.stroke();
      }
      ball(x, a, b, r * 0.2, [255, 240, 210]);
    },
    neutron(x, a, b, r, t, small) {
      const th = small ? -0.7 : -0.7 + Math.sin(t * 1.4) * 0.25;
      x.fillStyle = 'rgba(150,200,255,.28)';
      for (const d of [0, Math.PI]) {
        x.beginPath();
        x.moveTo(a, b);
        x.arc(a, b, r, th + d - 0.09, th + d + 0.09);
        x.fill();
      }
      glow(x, a, b, r * 0.1, [190, 215, 255], 3);
      ball(x, a, b, Math.max(2, r * 0.07), [200, 222, 255]);
    },
    hole(x, a, b, r, t, small) {
      // hot gas circling in a flat disk. Gravity bends the light of the far side up over the top.
      const disk = (from, to) => {
        x.beginPath();
        x.ellipse(a, b + r * 0.04, r * 0.8, r * 0.16, 0, from, to);
        x.stroke();
      };
      x.lineCap = 'round';
      x.strokeStyle = 'rgba(255,160,80,.75)';
      x.lineWidth = Math.max(1.5, r * 0.1);
      disk(Math.PI, 2 * Math.PI);
      x.beginPath();
      x.arc(a, b, r * 0.37, Math.PI * 0.96, Math.PI * 2.04);
      x.stroke();
      x.fillStyle = '#000';
      x.beginPath();
      x.arc(a, b, r * 0.3, 0, 7);
      x.fill();
      x.strokeStyle = 'rgba(255,226,170,.95)';
      x.lineWidth = Math.max(1, r * 0.022);
      x.beginPath();
      x.arc(a, b, r * 0.31, 0, 7);
      x.stroke();
      x.strokeStyle = 'rgba(255,190,110,.95)';
      x.lineWidth = Math.max(1.5, r * 0.1);
      disk(0, Math.PI);
    },
  };
  g = canvas(box, draw, { 'aria-label': 'The life of a star, stage by stage, for stars of four weights.' });
  A.seg(
    Object.entries(LIVES).map(([key, v]) => [key, v.label]),
    which,
    key => {
      which = key;
      set(Math.min(k, LIVES[key].stages.length - 1));
      setStage(k);
    },
  );
  const setStage = A.slider({
    k: 'stage',
    label: 'Stage',
    min: 0,
    max: 5,
    v: k,
    play: 2200,
    f: v => LIVES[which].stages[Math.min(v, LIVES[which].stages.length - 1)][0],
    on: v => set(Math.min(v, LIVES[which].stages.length - 1)),
  });
  A.note('Sizes are not to scale, and timescales are approximate: the more massive a star is, the faster it burns through its fuel.');
  function set(i) {
    k = i;
    const s = stage();
    A.read(s[0], `${s[1]}`);
    if (g) g.redraw();
  }
  set(k);
  if (!calm()) g.run();
}

// ---------- plan an evening
async function plan() {
  const open = await V.opening('game astro plan');
  if (!open) return;
  const { A, box, data } = open,
    dome = new Dome(data),
    spot = dome.spot;
  let day = dayNumber(5, 5),
    start = 20,
    long = true,
    follow = true, // the start time follows sunset until someone sets it
    quiet = true,
    setStart = null;
  // about sunset, to meet while it is still light
  const atSunset = () => {
    const [m, d] = dateOf(day),
      h = (night(YEAR, m, d, spot).sunset - at(YEAR, m, d, 0)) / 36e5;
    return clamp(Math.round(h * 4) / 4, 17, 22.5);
  };
  start = atSunset();
  const out = H('div', { class: 'run' }, box);
  const strip = H('div', { class: 'strip' }, out),
    cv = H('canvas', { role: 'img', 'aria-label': 'How dark the sky is during the program, and when the Moon is up.' }, strip),
    head = H('div', { class: 'facts' }, out),
    list = H('ol', {}, out);
  const setDay = A.slider({
    k: 'day',
    label: 'Date',
    min: 1,
    max: 365,
    v: day,
    f: dayName,
    on: v => {
      day = v;
      if (follow && setStart) {
        quiet = true;
        setStart(atSunset());
        quiet = false;
      } else set();
    },
  });
  setStart = A.slider({
    k: 'start',
    label: 'Start',
    min: 17,
    max: 22.5,
    step: 0.25,
    v: start,
    f: v => clock(at(YEAR, 0, 15, v)),
    on: v => {
      start = v;
      if (!quiet) follow = false;
      set();
    },
  });
  quiet = false;
  A.seg(
    [
      ['90', '90 minutes'],
      ['60', '60 minutes'],
    ],
    '90',
    v => {
      long = v === '90';
      set();
    },
  );
  A.note('Twilight and darkness times are calculated for the Yosemite Valley school ball field in 2027. Valley walls block the low sky. Adjust your plan for the Moon, weather, and group.');
  addEventListener('resize', set);
  A.on(() => removeEventListener('resize', set));
  function set() {
    const [m, d] = dateOf(day),
      n = night(YEAR, m, d, spot),
      t0 = at(YEAR, m, d, start),
      len = (long ? 90 : 60) * 6e4,
      season = SEASON[seasonOf(m)],
      tour = t0 + (long ? 40 : 30) * 6e4, // when the sky tour starts
      tt = moment(tour),
      mm = moon(moment(t0 + len / 2)),
      u = above(mm.ra, mm.dec, tt, spot),
      moonOver = u.alt - cos(u.alt) * 0.95 > dome.ground(u.az),
      planets = PLANETS.map(name => {
        const p = planet(name, tt),
          q = above(p.ra, p.dec, tt, spot);
        return { name, ...p, ...q };
      }).filter(p => p.alt > dome.ground(p.az) && p.name !== 'Mercury'),
      light = tour < n.civil ? 'still in bright twilight' : tour < n.nautical ? 'in twilight, with only the bright stars' : tour < n.dark ? 'nearly dark' : 'fully dark';
    // the strip of the evening
    const W = strip.clientWidth || 600,
      Hh = 82,
      dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr;
    cv.height = Hh * dpr;
    cv.style.width = '100%';
    cv.style.height = Hh + 'px';
    const x = cv.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const from = Math.min(t0 - 36e5, n.sunset - 18e5),
      to = Math.max(t0 + len + 36e5, n.dark + 36e5),
      px = ms => ((ms - from) / (to - from)) * W,
      grad = x.createLinearGradient(0, 0, W, 0),
      stop = ms => clamp((ms - from) / (to - from), 0, 1);
    grad.addColorStop(0, '#9fc0e0');
    grad.addColorStop(stop(n.sunset), '#c9a06a');
    grad.addColorStop(stop(n.civil), '#4a5f8a');
    grad.addColorStop(stop(n.nautical), '#22345c');
    grad.addColorStop(stop(n.dark), '#0a1430');
    grad.addColorStop(1, '#0a1430');
    x.fillStyle = grad;
    x.fillRect(0, 0, W, 44);
    // the program
    x.fillStyle = 'rgba(255,211,77,.9)';
    x.fillRect(px(t0), 34, px(t0 + len) - px(t0), 7);
    // the Moon over the walls
    x.fillStyle = '#f4efdc';
    for (let ms = from; ms < to; ms += 6e5) {
      const mo = moon(moment(ms)),
        q = above(mo.ra, mo.dec, moment(ms), spot);
      if (q.alt - cos(q.alt) * 0.95 > dome.ground(q.az)) x.fillRect(px(ms), 5, px(ms + 6e5) - px(ms) + 0.5, 3);
    }
    const label = (ms, text) => {
      if (ms < from || ms > to) return;
      x.strokeStyle = 'rgba(255,255,255,.55)';
      x.beginPath();
      x.moveTo(px(ms), 12);
      x.lineTo(px(ms), 46);
      x.stroke();
      x.fillStyle = '#e8eef6';
      x.font = "600 15px 'Source Sans 3', sans-serif";
      x.textAlign = 'center';
      x.fillText(text, clamp(px(ms), 30, W - 30), 61);
      x.fillText(clock(ms).replace(/ [ap]m/, ''), clamp(px(ms), 30, W - 30), 78);
    };
    label(n.sunset, 'sunset');
    if (W >= 520) label(n.civil, 'first stars');
    label(n.dark, 'dark');
    head.textContent = '';
    const fact = (k, v) => {
      const d0 = H('div', {}, head);
      H('strong', {}, d0, k);
      H('span', {}, d0, v);
    };
    fact(`${MONTH[m]} ${d}, ${season.name.toLowerCase()}`, `The sky tour begins at ${clock(tour)}, ${light}.`);
    fact(
      mm.lit < 0.12 ? 'No Moon' : `Moon ${Math.round(mm.lit * 100)}% lit`,
      mm.lit < 0.12
        ? 'A good night for faint deep-sky objects.'
        : moonOver
          ? 'Up above the valley walls during the program. Lead with the Moon, the brightest stars, and the moonlit cliffs.'
          : 'Below the valley walls during the sky tour.',
    );
    fact(
      planets.length ? planets.map(p => p.name).join(' and ') : 'No planet',
      planets.length
        ? planets.map(p => `${p.name} ${toward(p.az)}, ${Math.round(p.alt)}° up`).join('; ') + '.'
        : 'None clear the walls at that hour. Explain where they are in the sky.',
    );
    list.textContent = '';
    const rows = long ? LONG : SHORT;
    rows.forEach(([min, place, text]) => {
      const li = H('li', {}, list);
      H('time', {}, li, clock(t0 + min * 6e4).replace(/ [ap]m/, ''));
      const b = H('div', {}, li);
      H('b', {}, b, place);
      H('p', {}, b, fill(text, season));
    });
    A.read('', '');
    document.getElementById('read').hidden = true;
  }
  set();
}

// ---------- watch your eyes adapt
// the faintest star that shows, minutes after the lights go out
const faintest = t => 2.4 + 2.3 * (1 - Math.exp(-t / 4)) + 1.8 * (1 - Math.exp(-t / 15));
async function eyes() {
  const open = await V.opening('game astro eyes turnable');
  if (!open) return;
  const { A, box, data } = open,
    dome = new Dome(data);
  let min = 0,
    flash = 0, // a white or red flash fading out
    red = false,
    g = null,
    dk = -1,
    playing = 0;
  dome.ms = at(YEAR, 7, 5, 22.25);
  dome.names = dome.lines = dome.marks = false;
  const base = dome.draw.bind(dome);
  dome.draw = (x, W, Hh, beat) => {
    const n = dome.look(),
      want = clamp((min - 3) / 22, 0, 1);
    n.faintest = faintest(min);
    n.dark = want;
    if (Math.abs(want - dk) > 0.015) {
      dk = want;
      dome.air = null;
    }
    base(x, W, Hh, beat);
    // when the eyes are new to the dark, the ground and sky are one black
    if (flash > 0) {
      x.fillStyle = red ? `rgba(150,0,0,${flash * 0.7})` : `rgba(255,255,255,${flash})`;
      x.fillRect(0, 0, W, Hh);
    }
  };
  const inView = () => {
    const W = box.clientWidth,
      Hh = box.clientHeight,
      top = faintest(min);
    let n = 0;
    for (let i = 0; i < data.n && data.mag[i] < top; i++) {
      const q = dome.m && dome.project(dome.m, data.spin[i * 3], data.spin[i * 3 + 1], data.spin[i * 3 + 2]);
      if (q && q[0] > 0 && q[0] < W && q[1] > 0 && q[1] < Hh) n++;
    }
    return n;
  };
  g = skyIn(box, dome, {});
  Object.assign(dome, { az: 100, alt: 62, fov: 92 });
  A.keys(e => {
    if (!g.keys(e)) return false;
    e.preventDefault();
    return true;
  });
  const setMin = A.slider({
    k: 'min',
    label: 'Minutes in the dark',
    min: 0,
    max: 40,
    step: 0.5,
    v: 0,
    play: 110,
    f: v => `${Math.floor(v)} min`,
    on: v => {
      min = v;
      tell();
    },
  });
  function light(isRed, back) {
    red = isRed;
    flash = 1;
    setMin(back);
    const t0 = performance.now();
    cancelAnimationFrame(playing);
    const fade = now => {
      flash = clamp(1 - (now - t0) / (isRed ? 700 : 1500), 0, 1);
      g.redraw();
      if (flash > 0) playing = requestAnimationFrame(fade);
    };
    playing = requestAnimationFrame(fade);
  }
  A.btn('Flash a white light', () => light(false, Math.min(min, 1)), true);
  A.btn('Use a dim red light', () => light(true, Math.max(0, min - 3)));
  A.on(() => cancelAnimationFrame(playing));
  A.note('Conceptual illustration set over an August evening sky. Eyes vary, and full dark adaptation can take 45 minutes or more.');
  function tell() {
    g.redraw();
    A.read(
      min < 1 ? 'Just outside: only the brightest stars' : min < 10 ? 'Pupils widen and night-vision cells adjust' : min < 25 ? 'The Milky Way appears' : 'Well adapted',
      `About ${fmt(inView())} stars are visible in this view. Look overhead for the Summer Triangle.`,
    );
  }
  tell();
  if (!calm()) g.run();
}

export const MORE_SCENES = {
  ax_shapes: shapes,
  ax_ladder: ladder,
  ax_starlife: life,
  ax_plan: plan,
  ax_eyes: eyes,
};
