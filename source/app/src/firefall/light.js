// The last sunlight on Horsetail Fall: where the Sun stands, what hides it, and what color it has.
// The horizon and the cliff come from the laser scan and from elevation tiles (see scripts/firefall/).
import { LZ, un } from '../data.js';
import { clamp } from '../kit.js';
import { above, at, moment, sun } from '../night/ephemeris.js';

export const YEAR = 2026,
  UPPER = 1750; // metres above the sea: a point in the upper third of the fall
const FALL = { lat: 37.7313, lon: -119.6282 },
  RAD = Math.PI / 180,
  NOTHING = -2, // how the bytes of the data file are to be read, see make_walls.py
  FINE = 0.25;

export const dateOf = day => new Date(Date.UTC(YEAR, 0, day));
export const midday = day => at(YEAR, dateOf(day).getUTCMonth(), dateOf(day).getUTCDate(), 12);

// direction and height of the Sun as we see it. The air lifts it a little when it is low.
export function sunAt(ms) {
  const t = moment(ms),
    s = sun(t),
    { az, alt } = above(s.ra, s.dec, t, FALL),
    lift = alt < -1.5 ? 0 : (0.82 * 1.02) / 60 / Math.tan((alt + 10.3 / (alt + 5.11)) * RAD);
  return { az, alt: alt + lift };
}

// how high the horizon stands in one direction, seen from the water at a height above the sea
// kind 'line': everything. kind 'land': without El Capitan itself
export function horizon(kind, height, az) {
  const w = LZ('west'),
    c = clamp((az - w.az[0]) / w.az[1], 0, w[kind][0].length - 1.001),
    i = Math.floor(c),
    up = w.up,
    k = clamp(up.findIndex(v => v >= height) < 0 ? up.length - 1 : up.findIndex(v => v >= height), 1, up.length - 1),
    u = clamp((height - up[k - 1]) / (up[k] - up[k - 1]), 0, 1),
    one = row => row[i] + (row[i + 1] - row[i]) * (c - i);
  return one(w[kind][k - 1]) * (1 - u) + one(w[kind][k]) * u;
}

// the last minute of the day in which the Sun still shines on the fall at this height
export function lastLight(day, height = UPPER) {
  const start = midday(day);
  for (let minutes = 9 * 60; minutes > 0; minutes--) {
    const ms = start + minutes * 6e4,
      s = sunAt(ms);
    if (s.alt > -1.5 && s.az < 290 && s.alt > horizon('line', height, s.az)) return { ms, ...s };
  }
  return null;
}

// what the air leaves of sunlight: red, green and blue, from 0 to 1. The lower the Sun, the longer the way.
// Kasten and Young's formula for the length of the way, and clear winter air
export function sunlight(alt) {
  const h = Math.max(alt, -1.2),
    way = 1 / (Math.sin(h * RAD) + 0.50572 * (h + 6.07995) ** -1.6364);
  return [0.1, 0.16, 0.27].map(k => Math.exp(-k * way));
}
// the same as a color for the screen, as bright as the screen can show it
export function color(alt) {
  const c = sunlight(alt);
  return c.map(v => Math.round(255 * (v / c[0]) ** (1 / 2.2)));
}
export const nameOf = alt => (alt < 2 ? 'orange to red' : alt < 5 ? 'orange' : alt < 13 ? 'yellow' : 'almost white');

// ---------- the wall
const undo = (bytes, columns) => {
  for (let i = 0; i < bytes.length; i++) if (i % columns) bytes[i] += bytes[i - 1];
  return bytes;
};
let wall;
// the numbers behind the picture of El Capitan, unpacked once
export function readWall() {
  return (wall ||= (async () => {
    const { cap, strip } = LZ('walls'),
      [left, top, w, h] = cap.part,
      half = Math.ceil(w / 2);
    return {
      left,
      top,
      w,
      h,
      half,
      west: cap.west,
      east: undo(await un(cap.east), w),
      north: undo(await un(cap.north), w),
      height: undo(await un(cap.height), w),
      rock: undo(await un(cap.rock), half),
      strip: { ...strip, rock: undo(await un(strip.rock), strip.n) },
    };
  })());
}
// between which two directions of the list we are: [index, part]
const between = (list, v) => {
  let i = 0;
  while (i < list.length - 2 && v > list[i + 1]) i++;
  return [i, clamp((v - list[i]) / (list[i + 1] - list[i]), 0, 1)];
};
const DISC = 0.53; // the Sun's width in degrees: the edge of a shadow is as soft as that

// Paint the sunlit rock into an image of the size w x h. The rest stays clear.
export function paintWall(q, image, { az, alt }) {
  const { w, h, half, east, north, height, rock, west } = q,
    [i, part] = between(west, az),
    layer = half * Math.ceil(h / 2),
    [r, g, b] = color(alt),
    flat = Math.cos(alt * RAD),
    turn = az + 1.61, // directions in the data follow the map grid
    [toEast, toNorth, toSky] = [Math.sin(turn * RAD) * flat, Math.cos(turn * RAD) * flat, Math.sin(alt * RAD)],
    far = Array.from({ length: 24 }, (_, k) => horizon('land', 1200 + k * 40, az)),
    out = image.data;
  for (let y = 0, p = 0; y < h; y++)
    for (let x = 0; x < w; x++, p++) {
      const n = (east[p] - 128) / 127,
        m = (north[p] - 128) / 127,
        faces = n * toEast + m * toNorth + Math.sqrt(Math.max(0, 1 - n * n - m * m)) * toSky,
        cell = (y >> 1) * half + (x >> 1);
      let alpha = 0;
      if (faces > 0 && height[p]) {
        const near = rock[i * layer + cell] * (1 - part) + rock[(i + 1) * layer + cell] * part,
          block = Math.max(near * FINE + NOTHING, far[Math.min(23, Math.round(height[p] / 10))]);
        alpha = clamp((alt - block) / DISC + 0.5, 0, 1) * clamp(faces * 2.2, 0, 1);
      }
      const o = p * 4,
        light = 0.55 + 0.45 * clamp(faces * 1.6, 0, 1);
      out[o] = r * light;
      out[o + 1] = g * light;
      out[o + 2] = b * light;
      out[o + 3] = alpha * 255;
    }
  return image;
}

// how wide the sunlit strip is, in feet, at 1,820 metres above the sea
export function stripWidth({ strip, west }, { az, alt }) {
  if (alt < horizon('land', strip.height, az)) return 0;
  const [i, part] = between(west, az);
  let n = 0;
  for (let k = 0; k < strip.n; k++) {
    const near = strip.rock[i * strip.n + k] * (1 - part) + strip.rock[(i + 1) * strip.n + k] * part;
    if (alt > near * FINE + NOTHING) n++;
  }
  return n * strip.step * 3.28084;
}
