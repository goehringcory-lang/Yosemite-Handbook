// The Firefall as people saw it from the meadow beside Camp Curry, second by second.
// The cliff is the real one. Fire, people, trees and lamps are drawn.
import { clamp, rng, words } from '../kit.js';
import { lit, mix, wall } from './walls.js';

// what happens when, in seconds of the show. From the first call on it runs in real time.
export const AT = {
  dusk: 5,
  night: 15,
  lamps: 22,
  ask: 26,
  answer: 30,
  shout: 34,
  fall: 38,
  ledge: 63,
  end: 77,
  dark: 88,
};
export const CALLS = [
  [AT.ask, 'camp', '“Hello Glacier Point, is the fire ready?”'],
  [AT.answer, 'point', '“The fire is ready.”'],
  [AT.shout, 'camp', '“Let the fire fall!”'],
];
export const TRAVEL = 3.6; // seconds that a shout needs for the way

const SKY_TOP = [
    [0, [92, 150, 200]],
    [0.45, [52, 66, 112]],
    [1, [5, 9, 20]],
  ],
  SKY_LOW = [
    [0, [222, 234, 236]],
    [0.45, [235, 164, 112]],
    [1, [24, 36, 64]],
  ],
  LIGHT = [
    [0, [255, 238, 214]],
    [0.45, [176, 140, 150]],
    [1, [46, 58, 92]],
  ];
const CAMP = [588, 640], // the camp in the picture of the cliff, in its pixels
  FIRE = '#ff8a3c';

const random = rng(77),
  STARS = Array.from({ length: 190 }, () => [random(), random() * 0.7, 0.5 + random() * 1.2, random()]),
  SPARKS = Array.from({ length: 460 }, () => [random(), random(), random(), random()]),
  TREES = Array.from({ length: 64 }, (_, i) => [(i + random()) / 64, 0.6 + 0.7 * random(), random()]),
  LAMPS = Array.from({ length: 34 }, () => [random(), random(), random()]),
  CROWD = Array.from({ length: 40 }, (_, i) => [(i + 0.2 + 0.6 * random()) / 40, random(), random()]);

export const smooth = v => {
  const k = clamp(v, 0, 1);
  return k * k * (3 - 2 * k);
};

// Pictures that are made once: the rock in the light of the fire, and the rock in the light of the hour.
let rock,
  glow,
  hourly = {};
export const ready = wall('point').then(w => {
  rock = w;
  glow = lit(w, FIRE, [(w.lip[0] + w.ledge[0]) / 2, (w.lip[1] + w.ledge[1]) / 2 + 10, 330]);
});
const rockAt = night => {
  const key = Math.round(night * 20);
  return (hourly[key] ||= lit(rock, mix(LIGHT, key / 20)));
};

// where the picture of the cliff goes on the canvas: { s: scale, X, Y }
function frame(W, H, near) {
  const wide = Math.max(H / rock.h, W / rock.w),
    s = near ? wide * 3 : wide,
    middle = near ? [rock.lip[0] + 6, (rock.lip[1] + rock.ledge[1]) / 2 + 6] : [W < 600 ? 712 : 800, rock.h / 2],
    left = clamp(W / 2 - middle[0] * s, W - rock.w * s, 0),
    // the edge of the cliff stays below the words at the top
    top = near ? H * 0.54 - middle[1] * s : Math.max(H - rock.h * s, (W < 600 ? 96 : 62) - rock.lip[1] * s);
  return { s, X: a => left + a * s, Y: b => top + b * s };
}

function stream(x, { s, X, Y }, t, clock) {
  const [ax, ay] = rock.lip,
    [bx, by] = rock.ledge,
    front = clamp((t - AT.fall) / (AT.ledge - AT.fall), 0, 1),
    tail = clamp((t - AT.end) / 9, 0, 1), // the last coals leave the edge
    path = v => [ax + (bx - ax) * v + 2.5 * Math.sin(v * 2.4), ay + (by - ay) * v];
  if (front <= tail) return 0;
  x.save();
  x.globalCompositeOperation = 'lighter';
  x.lineCap = 'round';
  // one soft band of light, then single coals
  const band = x.createLinearGradient(0, Y(ay), 0, Y(by));
  band.addColorStop(0, 'rgba(255,190,96,.75)');
  band.addColorStop(0.5, 'rgba(255,128,46,.5)');
  band.addColorStop(1, 'rgba(240,84,24,.34)');
  x.strokeStyle = band;
  for (const [width, alpha] of [
    [7, 0.35],
    [3.2, 0.8],
  ]) {
    // prettier-ignore
    x.lineWidth = Math.max(1.4, width * s * 0.62);
    x.globalAlpha = alpha;
    x.beginPath();
    for (let v = tail; v <= front + 1e-6; v += (front - tail) / 24) {
      const [a, b] = path(v);
      v === tail ? x.moveTo(X(a), Y(b)) : x.lineTo(X(a), Y(b));
    }
    x.stroke();
  }
  x.globalAlpha = 1;
  SPARKS.forEach(([a, b, c, d]) => {
    const v = (a + clock * (0.034 + 0.012 * b)) % 1;
    if (v > front || v < tail) return;
    const [p, q] = path(v),
      off = (b - 0.5) * (3 + 11 * v) * (c < 0.1 ? 2.2 : 1),
      heat = 1 - 0.55 * v;
    x.strokeStyle = `rgba(255,${Math.round(96 + 140 * heat * d)},${Math.round(34 + 90 * heat * c)},${0.75 * heat})`;
    x.lineWidth = (0.5 + 1.1 * c) * Math.max(1, s * 1.1);
    x.beginPath();
    x.moveTo(X(p + off), Y(q));
    x.lineTo(X(p + off + (b - 0.5)), Y(q + 2 + 4 * d));
    x.stroke();
  });
  // on the ledge the coals pile up, and some roll on along it, down to the left
  if (front >= 1) {
    const heap = 0.75 * smooth((t - AT.ledge) / 6) * (1 - 0.7 * tail);
    const spot = x.createRadialGradient(X(bx), Y(by), 0, X(bx), Y(by), 34 * s);
    spot.addColorStop(0, `rgba(255,150,64,${heap})`);
    spot.addColorStop(1, 'rgba(255,100,30,0)');
    x.fillStyle = spot;
    x.fillRect(X(bx - 40), Y(by - 40), 80 * s, 80 * s);
    SPARKS.slice(0, 70).forEach(([a, b, c]) => {
      const v = (a + clock * 0.05) % 1;
      if (v * 14 > t - AT.ledge) return;
      x.fillStyle = `rgba(255,${120 + Math.round(60 * b)},50,${0.7 * (1 - v) * (1 - tail)})`;
      const r = Math.max(0.8, (0.6 + c) * s);
      x.fillRect(X(bx - 62 * v + 5 * b), Y(by + 47 * v + 7 * b * v), r, r);
    });
  }
  x.restore();
  return smooth(front * 1.4) * (1 - tail);
}

// the sky of the hour. Returns how dark it is, from 0 to 1.
export function sky(x, W, H, t, clock) {
  const night = smooth((t - AT.dusk) / (AT.night - AT.dusk)),
    air = x.createLinearGradient(0, 0, 0, H * 0.8),
    out = clamp((night - 0.7) / 0.3, 0, 1);
  air.addColorStop(0, mix(SKY_TOP, night));
  air.addColorStop(1, mix(SKY_LOW, night));
  x.fillStyle = air;
  x.fillRect(0, 0, W, H);
  STARS.forEach(([a, b, r, f]) => {
    x.fillStyle = `rgba(228,236,255,${out * (0.4 + 0.4 * Math.abs(Math.sin(f * 40 + clock * (0.3 + f))))})`;
    x.fillRect(a * W, b * H, r, r);
  });
  return night;
}

// t: seconds of the show. clock: seconds that run on for the flicker. near: through field glasses
export function drawEvening(x, W, H, { t, clock = 0, near = false, talk = true }) {
  const night = sky(x, W, H, t, clock);
  if (!rock) return;
  const view = frame(W, H, near),
    { s, X, Y } = view,
    put = cv => x.drawImage(cv, X(0), Y(0), rock.w * s, rock.h * s),
    [ax, ay] = rock.lip;
  put(rockAt(night));

  // the fire on the edge: flames at eight, coals at nine
  const flames = smooth((t - AT.dusk) / 3) * (1 - smooth((t - AT.end - 4) / 7)),
    glowing = smooth((t - AT.night) / 6),
    flicker = 0.86 + 0.14 * Math.sin(clock * 9) * Math.sin(clock * 5.3);
  if (flames > 0) {
    const r = (20 - 8 * glowing) * Math.max(s, 0.55),
      fire = x.createRadialGradient(X(ax), Y(ay - 2), 0, X(ax), Y(ay - 2), r);
    fire.addColorStop(0, `rgba(255,${glowing > 0.5 ? 168 : 226},${glowing > 0.5 ? 84 : 150},${flames * flicker})`);
    fire.addColorStop(0.3, `rgba(255,136,46,${0.6 * flames * flicker})`);
    fire.addColorStop(1, 'rgba(255,100,30,0)');
    x.fillStyle = fire;
    x.fillRect(X(ax) - r, Y(ay - 2) - r, 2 * r, 2 * r);
  }
  const strength = stream(x, view, t, clock);
  if (strength > 0) {
    x.save();
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = strength * (0.8 + 0.2 * flicker);
    put(glow);
    x.restore();
  }

  // a shout on its way: rings of sound
  const camp = [X(CAMP[0]), Y(CAMP[1])],
    point = [X(ax), Y(ay)],
    call = CALLS.find(c => t >= c[0] && t < c[0] + TRAVEL + 0.4);
  if (talk && call && !near) {
    const [from, to] = call[1] === 'camp' ? [camp, point] : [point, camp],
      far = Math.hypot(to[0] - from[0], to[1] - from[1]) * Math.min(1, (t - call[0]) / TRAVEL);
    x.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const r = far - i * 15;
      if (r < 6) continue;
      x.strokeStyle = `rgba(255,255,255,${0.5 - i * 0.12})`;
      x.beginPath();
      const middle = Math.atan2(to[1] - from[1], to[0] - from[0]);
      x.arc(...from, r, middle - 0.42, middle + 0.42);
      x.stroke();
    }
  }
  if (near) return;

  // the forest, the lamps of the camp, and the people on the meadow
  const day = 1 - night,
    shade = k => `rgb(${[8 + 34 * day, 13 + 48 * day, 18 + 30 * day].map(c => Math.round(c * k)).join(',')})`;
  TREES.forEach(([u, tall, k]) => {
    const h = tall * H * 0.15,
      a = u * W * 1.04 - W * 0.02,
      b = H * 0.955;
    x.fillStyle = shade(0.8 + 0.35 * k);
    x.beginPath();
    x.moveTo(a, b - h);
    for (let i = 1; i <= 5; i++) {
      x.lineTo(a + h * 0.05 * i + h * 0.03, b - h + (h * i) / 5);
      x.lineTo(a + h * 0.05 * i - h * 0.02, b - h + (h * i) / 5 - h * 0.03);
    }
    for (let i = 5; i >= 1; i--) {
      x.lineTo(a - h * 0.05 * i + h * 0.02, b - h + (h * i) / 5 - h * 0.03);
      x.lineTo(a - h * 0.05 * i - h * 0.03, b - h + (h * i) / 5);
    }
    x.fill();
  });
  LAMPS.forEach(([a, b, c]) => {
    const on = smooth((t - AT.dusk - 5 * c) / 2) * (t < AT.lamps + 3.4 * a ? 1 : 0);
    if (!on) return;
    const p = camp[0] + (a - 0.5) * 300 * Math.max(s, 0.6),
      q = H * (0.905 + 0.035 * b);
    x.fillStyle = `rgba(255,206,120,${0.16 * on})`;
    x.beginPath();
    x.arc(p, q, 9, 0, 7);
    x.fill();
    x.fillStyle = `rgba(255,226,160,${on})`;
    x.fillRect(p - 1.4, q - 1.4, 2.8, 2.8);
  });
  x.fillStyle = shade(0.7);
  x.fillRect(0, H * 0.952, W, H);
  const here = smooth((t - AT.dusk - 3) / 5),
    size = clamp(W / 30, 17, 27);
  if (here > 0) {
    x.globalAlpha = here;
    CROWD.forEach(([u, k, m], i) => {
      if (W < 600 && i % 2) return;
      const r = size * (0.42 + 0.12 * k) * (m < 0.16 ? 0.72 : 1),
        a = u * W,
        b = H - size * (1.05 + 0.75 * m) + (m < 0.16 ? size * 0.5 : 0);
      x.fillStyle = `rgb(${[10 + 18 * day, 13 + 22 * day, 24 + 26 * day].map(Math.round).join(',')})`;
      x.beginPath();
      x.ellipse(a, b + r * 3.1, r * 2.1, r * 2.2, 0, Math.PI, 0);
      x.fill();
      x.fillRect(a - r * 2.1, b + r * 3, r * 4.2, size * 3);
      x.beginPath();
      x.arc(a, b, r, 0, 7);
      x.fill();
      if (k > 0.72) x.fillRect(a - r * 1.7, b - r * 0.55, r * 3.4, r * 0.34);
      // starlight on their hair and shoulders, then the light of the fire
      for (const color of [`rgba(140,165,215,${0.34 * night})`, `rgba(255,150,70,${0.72 * strength})`]) {
        x.strokeStyle = color;
        x.lineWidth = 1.8;
        x.beginPath();
        x.arc(a, b, r - 0.5, -2.2, -0.8);
        x.stroke();
        x.beginPath();
        x.ellipse(a, b + r * 3.1, r * 2.05, r * 2.15, 0, -2.3, -0.85);
        x.stroke();
      }
    });
    x.globalAlpha = 1;
  }
  if (talk && call) {
    const big = clamp(W / 34, 21, 34),
      up = call[1] === 'point',
      font = { s: big, w: 650, f: "'National Park',sans-serif", c: '#fff', halo: 'rgba(5,9,20,.75)' };
    x.font = `650 ${big}px 'National Park',sans-serif`;
    // two lines where one is too long
    const lines = x.measureText(call[2]).width > W - 30 ? call[2].split(/(?<=,) /) : [call[2]],
      longest = Math.max(...lines.map(l => x.measureText(l).width));
    lines.forEach((line, i) => {
      if (up) words(x, line, Math.max(16, point[0] - 26 * s - longest - 14), point[1] + i * big * 1.2, font);
      else words(x, line, clamp(camp[0] - longest / 2, 16, W - longest - 16), H * 0.8 - (lines.length - 1 - i) * big * 1.2, font); // prettier-ignore
    });
  }
}
