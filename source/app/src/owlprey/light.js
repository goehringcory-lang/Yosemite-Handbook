// The light of a day in late June over a mountain meadow, from midnight at the left to midnight at the right
import { clamp, rng } from '../kit.js';

const RAD = Math.PI / 180,
  DAY = 177; // June 26, the middle of the weeks in which the cameras ran
// how high the sun stands, in degrees. hour: daylight time, as on a watch in the park
export const sun = hour => {
  const b = ((DAY - 80) * 2 * Math.PI) / 365.24,
    tilt = 23.44 * Math.sin(b) * RAD,
    late = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b), // the equation of time, in minutes
    turn = ((hour - 1) * 60 + late + (120 - 119.6) * 4 - 720) * 0.25 * RAD,
    lat = 37.74 * RAD;
  return Math.asin(Math.sin(lat) * Math.sin(tilt) + Math.cos(lat) * Math.cos(tilt) * Math.cos(turn)) / RAD;
};
// colors by the height of the sun: height, color, color, …
const between = (table, a) => {
  let i = 0;
  while (i < table.length - 2 && a > table[i + 1][0]) i++;
  const p = table[i],
    q = table[i + 1],
    k = clamp((a - p[0]) / (q[0] - p[0]), 0, 1);
  return p.slice(1).map((c, j) => c.map((v, n) => v + (q[j + 1][n] - v) * k));
};
// the sky: overhead, and above the trees
const SKY = [
  [-18, [6, 10, 26], [17, 27, 56]],
  [-12, [10, 17, 44], [44, 48, 92]],
  [-7, [22, 32, 76], [150, 88, 104]],
  [-3, [48, 66, 118], [238, 136, 84]],
  [1, [82, 112, 160], [255, 188, 112]],
  [6, [86, 136, 184], [246, 220, 180]],
  [16, [66, 126, 184], [190, 214, 226]],
  [60, [44, 104, 172], [150, 194, 224]],
];
// a blade of grass: at its foot, and at its tip
const BLADE = [
  [-18, [9, 20, 27], [92, 128, 146]],
  [-9, [14, 26, 32], [116, 134, 150]],
  [-3, [26, 34, 26], [214, 150, 98]],
  [2, [34, 46, 18], [255, 202, 104]],
  [9, [36, 60, 16], [232, 218, 104]],
  [25, [34, 70, 18], [186, 214, 92]],
  [60, [40, 78, 22], [178, 212, 98]],
];
export const blade = hour => between(BLADE, sun(hour));
export const rgb = (c, a = 1) => `rgba(${c.map(v => Math.round(clamp(v, 0, 255)))},${a})`;

// Which picture of the meadow belongs to which hour. Between two of them one melts into the other.
const HOURS = [
  [0, 'night'],
  [3.7, 'night'],
  [4.9, 'twilight'],
  [5.8, 'lowsun'],
  [8, 'morning'],
  [10.5, 'noon'],
  [15.8, 'noon'],
  [18.2, 'evening'],
  [20.2, 'lowsun'],
  [21.1, 'twilight'],
  [22.3, 'night'],
  [24, 'night'],
];
const sheet = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
};

// Paints the meadow through the day on a canvas of W × H. pics: the pictures by name. ground: how far down the meadow
// begins, from 0 to 1. d: pixels of the screen for each pixel of the page
export function landscape(pics, W, H, ground, d) {
  const out = sheet(W * d, H * d),
    x = out.getContext('2d');
  x.scale(d, d);
  // the sky, small first and then drawn large
  const small = sheet(288, 64),
    s = small.getContext('2d'),
    p = s.createImageData(288, 64);
  for (let i = 0; i < 288; i++) {
    const [top, low] = between(SKY, sun(((i + 0.5) / 288) * 24));
    for (let j = 0; j < 64; j++) {
      const k = Math.min(1, j / 63 / 0.4) ** 1.1; // full color already at the height of the treetops
      p.data.set([...top.map((v, n) => v + (low[n] - v) * k), 255], (j * 288 + i) * 4);
    }
  }
  s.putImageData(p, 0, 0);
  x.imageSmoothingQuality = 'high';
  x.drawImage(small, 0, 0, W, H * ground);
  // stars, where it is dark enough for them
  const r = rng(77);
  for (let i = 0; i < 260; i++) {
    const a = r() * 24,
      b = r() ** 1.25 * H * ground,
      bright = r() ** 3,
      dark = clamp((-sun(a) - 9) / 8, 0, 1);
    if (!dark) continue;
    x.fillStyle = `rgba(225,235,255,${(0.25 + 0.7 * bright) * dark})`;
    x.beginPath();
    x.arc((a / 24) * W, b, 0.5 + bright * 1.1, 0, 7);
    x.fill();
  }
  // trees and meadow: every picture is laid down only for its own hours, and all of them together make the day
  const one = pics.noon,
    fit = Math.max(W / one.naturalWidth, H / one.naturalHeight),
    w = one.naturalWidth * fit,
    h = one.naturalHeight * fit,
    left = (W - w) / 2,
    // the edge of the forest stands at 64% of the pictures
    over = clamp(H * ground - h * 0.64, H - h, 0),
    all = sheet(W * d, H * d),
    y = all.getContext('2d'),
    part = sheet(W * d, H * d),
    z = part.getContext('2d');
  y.globalCompositeOperation = 'lighter';
  for (const name of new Set(HOURS.map(q => q[1]))) {
    z.setTransform(d, 0, 0, d, 0, 0);
    z.globalCompositeOperation = 'copy';
    z.imageSmoothingQuality = 'high';
    z.drawImage(pics[name], left, over, w, h);
    const g = z.createLinearGradient(0, 0, W, 0);
    HOURS.forEach(([hour, k]) => g.addColorStop(hour / 24, `rgba(0,0,0,${k === name ? 1 : 0})`));
    z.globalCompositeOperation = 'destination-in';
    z.fillStyle = g;
    z.fillRect(0, 0, W, H);
    y.drawImage(part, 0, 0);
  }
  y.globalCompositeOperation = 'destination-in';
  y.setTransform(d, 0, 0, d, 0, 0);
  y.imageSmoothingQuality = 'high';
  y.drawImage(pics.mask, left, over, w, h);
  x.drawImage(all, 0, 0, W, H);
  return out;
}
