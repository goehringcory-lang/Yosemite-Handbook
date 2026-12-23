// Shared pieces of the astronomy pictures: a dark pane, words on it, the named stars and a few sums on the sphere.
import { env, words, rng } from '../kit.js';
import { sky } from '../night/dome.js';

export const YEAR = 2027; // the season these pages are written for
export const RAD = Math.PI / 180;
export const sin = d => Math.sin(d * RAD),
  cos = d => Math.cos(d * RAD),
  asin = v => Math.asin(Math.max(-1, Math.min(1, v))) / RAD,
  atan2 = (y, x) => (Math.atan2(y, x) / RAD + 360) % 360;
export const INK = '#e8eef6',
  MUT = '#a7b8cc',
  GOLD = '#ffd34d',
  BLUE = '#8fb0d4',
  ICE = '#8fd4ff',
  HALO = 'rgba(6,10,18,.85)';
export const rgb = (c, a = 1) => `rgba(${c.map(Math.round)},${a})`;

// words on the dark picture, with a dark edge so that stars and lines do not run through them
export const say = (x, t, a, b, o = {}) => words(x, t, a, b, { c: INK, ...o, s: Math.max(15, o.s || 16), halo: o.halo === false ? null : HALO });

// a dark pane for a sky picture. Gives back null when another picture was opened while the stars were loading.
let turn = 0;
export async function opening(classes, fill) {
  const { A } = env,
    mine = ++turn;
  let box;
  A.pane(host => {
    box = host;
    if (fill) fill(host);
  }, classes);
  const data = await sky();
  return mine === turn && box.className === classes ? { A, box, data } : null;
}

// how far down the headline over the picture reaches
export const headRoom = () => {
  const r = document.getElementById('read');
  return r && !r.hidden ? r.offsetTop + r.offsetHeight + 8 : 10;
};

// a direction on the sphere for right ascension and declination, and back again
export const vec = (ra, dec) => [cos(dec) * cos(ra), cos(dec) * sin(ra), sin(dec)];
export const radec = ([a, b, c]) => [atan2(b, a), asin(c)];
// points along the great circle from one direction to another
export function arc(a, b, n = 24) {
  const d = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
  if (d < 1e-4) return [a, b];
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n,
      p = Math.sin((1 - t) * d) / Math.sin(d),
      q = Math.sin(t * d) / Math.sin(d);
    return [p * a[0] + q * b[0], p * a[1] + q * b[1], p * a[2] + q * b[2]];
  });
}

// the named stars: name -> [right ascension, declination, light-years, magnitude, index]
export function named(data) {
  const out = {};
  data.names.forEach((n, i) => {
    if (!n) return;
    const [a, b, c] = data.spin.subarray(i * 3, i * 3 + 3),
      [ra, dec] = radec([a, b, c]);
    out[n[0]] = [ra, dec, n[1], data.mag[i], i];
  });
  return out;
}

// a star as a dot with a soft glow, on a flat chart
export function dot(x, a, b, r, color = [230, 238, 250], glow = 0) {
  if (glow) {
    const g = x.createRadialGradient(a, b, 0, a, b, r * glow);
    g.addColorStop(0, rgb(color, 0.45));
    g.addColorStop(1, rgb(color, 0));
    x.fillStyle = g;
    x.fillRect(a - r * glow, b - r * glow, 2 * r * glow, 2 * r * glow);
  }
  x.fillStyle = rgb(color);
  x.beginPath();
  x.arc(a, b, r, 0, 7);
  x.fill();
}
// the size of a star on a flat chart, from its magnitude
export const starSize = (mag, k = 1) => Math.max(0.55, 2.9 * 10 ** (-0.13 * (mag + 1.2)) * k);

// the Moon as it looks from here: growing on the right side, shrinking on the left. age is in degrees, 0 is new.
export function moonDisc(x, a, b, r, age, lit, { earth = true, marks = r > 30 } = {}) {
  const waxing = age < 180;
  x.save();
  x.translate(a, b);
  if (!waxing) x.scale(-1, 1);
  x.fillStyle = earth ? '#2a3550' : '#1d2638';
  x.beginPath();
  x.arc(0, 0, r, 0, 7);
  x.fill();
  const bright = () => {
    x.beginPath();
    x.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
    x.ellipse(0, 0, Math.abs(1 - 2 * lit) * r, r, 0, Math.PI / 2, -Math.PI / 2, lit < 0.5);
    x.closePath();
  };
  x.fillStyle = '#f4efdc';
  bright();
  x.fill();
  if (marks) {
    // the dark plains, drawn by eye: left and right are swapped back so that they stay where they are on the Moon
    x.save();
    bright();
    x.clip();
    if (!waxing) x.scale(-1, 1);
    x.fillStyle = 'rgba(120,128,140,.42)';
    [
      [-0.3, -0.42, 0.27, 0.2],
      [0.18, -0.36, 0.17, 0.15],
      [0.33, -0.12, 0.19, 0.17],
      [0.72, -0.25, 0.09, 0.11],
      [0.52, 0.14, 0.13, 0.15],
      [-0.55, -0.05, 0.3, 0.4],
      [-0.17, 0.34, 0.2, 0.17],
    ].forEach(([u, v, w, h]) => {
      x.beginPath();
      x.ellipse(u * r, v * r, w * r, h * r, 0, 0, 7);
      x.fill();
    });
    const R = rng(5);
    for (let i = 0; i < 40; i++) {
      x.fillStyle = `rgba(255,255,255,${0.06 + R() * 0.1})`;
      x.beginPath();
      x.arc((R() - 0.5) * 1.8 * r, (R() - 0.5) * 1.8 * r, R() * 0.05 * r + 1, 0, 7);
      x.fill();
    }
    x.restore();
  }
  x.restore();
}
