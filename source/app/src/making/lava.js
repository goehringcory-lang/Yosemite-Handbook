// Molten rock and granite, drawn as soft drops that run together, the way wax does in a lava lamp.
// A layer is {color, drops}: one kind of granite and its drops. A drop is {x, z, r, heat}: its place and size in
// kilometers, and its heat from 0 (stone) to 1 (fresh magma). Later layers cover earlier ones.
import { clamp, smooth } from './story.js';

const EDGE = 0.35; // where the summed drops become solid to the eye
const REACH = 1.56; // how far the soft edge of a drop goes, as a multiple of its size
// [heat, red, green, blue]
const GLOW = [
  [0.08, 58, 20, 14],
  [0.28, 124, 30, 14],
  [0.48, 206, 62, 18],
  [0.7, 248, 124, 30],
  [0.88, 255, 190, 72],
  [1.04, 255, 240, 188],
];
const glowAt = (t, out) => {
  let i = 1;
  while (i < GLOW.length - 1 && GLOW[i][0] < t) i++;
  const a = GLOW[i - 1],
    b = GLOW[i],
    k = clamp((t - a[0]) / (b[0] - a[0]));
  for (let c = 0; c < 3; c++) out[c] = a[c + 1] + (b[c + 1] - a[c + 1]) * k;
};

export class Lava {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.light = document.createElement('canvas'); // the glow around hot rock, very small so that it blurs when it is enlarged
    this.small = document.createElement('canvas');
    this.small.width = 44;
    this.small.height = 24;
    let seed = 7;
    this.grain = Float32Array.from(
      { length: 4096 },
      () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 26,
    );
  }
  // view: {width, height} of the small picture, {left, top} the kilometers at its corner, scale in pixels a kilometer,
  // and lift(x), how far the rock at x has been moved up
  paint(layers, view) {
    const { width: w, height: h } = view,
      x = this.canvas.getContext('2d'),
      y = this.light.getContext('2d');
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = this.light.width = w;
      this.canvas.height = this.light.height = h;
      this.sum = new Float32Array(w * h);
      this.hot = new Float32Array(w * h);
    }
    const picture = x.createImageData(w, h),
      light = y.createImageData(w, h);
    layers.forEach(l => this.layer(l, view, picture.data, light.data));
    x.putImageData(picture, 0, 0);
    y.putImageData(light, 0, 0);
    const s = this.small.getContext('2d');
    s.clearRect(0, 0, 44, 24);
    s.drawImage(this.light, 0, 0, 44, 24);
  }
  layer({ color, drops }, view, picture, light) {
    const { width: w, height: h, left, top, scale, lift } = view,
      { sum, hot, grain } = this,
      box = [w, h, 0, 0];
    sum.fill(0);
    hot.fill(0);
    drops.forEach(d => {
      const R = d.r * REACH * scale,
        cx = (d.x - left) * scale,
        cy = (d.z - (lift ? lift(d.x) : 0) - top) * scale,
        x0 = Math.max(0, Math.floor(cx - R)),
        x1 = Math.min(w - 1, Math.ceil(cx + R)),
        y0 = Math.max(0, Math.floor(cy - R)),
        y1 = Math.min(h - 1, Math.ceil(cy + R)),
        q = 1 / (R * R);
      if (R < 0.6 || x0 > x1 || y0 > y1) return;
      box[0] = Math.min(box[0], x0);
      box[1] = Math.min(box[1], y0);
      box[2] = Math.max(box[2], x1);
      box[3] = Math.max(box[3], y1);
      for (let j = y0; j <= y1; j++)
        for (let i = x0, k = j * w + x0; i <= x1; i++, k++) {
          const u = 1 - ((i - cx) ** 2 + (j - cy) ** 2) * q;
          if (u > 0) {
            sum[k] += u * u;
            hot[k] += u * u * d.heat;
          }
        }
    });
    const c = [0, 0, 0];
    for (let j = box[1]; j <= box[3]; j++)
      for (let i = box[0], k = j * w + i; i <= box[2]; i++, k++) {
        const s = sum[k];
        if (s < EDGE - 0.06) continue;
        const t = hot[k] / s,
          molten = smooth(0.06, 0.34, t),
          depth = clamp((s - EDGE) / 0.5),
          cover = smooth(EDGE - 0.06, EDGE + 0.05, s);
        glowAt(t, c);
        const g = grain[(i * 7 + j * 131) & 4095],
          rise = i && j ? clamp((s - sum[k - w - 1]) * 3.2, -0.6, 1) : 0, // light from the upper left
          rim = molten * (0.5 + 0.5 * depth) + (1 - molten) * (0.84 + 0.16 * depth),
          o = k * 4,
          before = 1 - cover;
        for (let q = 0; q < 3; q++) {
          const v = (color[q] + g) * (1 - molten) + (c[q] + rise * 46) * molten;
          picture[o + q] = picture[o + q] * before + v * rim * cover;
        }
        picture[o + 3] = Math.max(picture[o + 3], cover * 255);
        light[o] = 255;
        light[o + 1] = 96;
        light[o + 2] = 24;
        light[o + 3] = Math.max(light[o + 3] * before, 255 * molten * clamp(t) * cover);
      }
  }
  // put the picture on the page, over a rectangle of the main canvas
  show(x, width, height, glow = 0.55) {
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = 'high';
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = glow;
    x.drawImage(this.small, 0, 0, width, height);
    x.globalCompositeOperation = 'source-over';
    x.globalAlpha = 1;
    x.drawImage(this.canvas, 0, 0, width, height);
  }
}

// Crystals under a hand lens. growth runs from 0 (all melt) to 1 (all crystal).
export class Lens {
  constructor(size = 150) {
    const n = 120,
      kinds = [
        [229, 225, 216],
        [229, 225, 216],
        [229, 225, 216],
        [216, 184, 168],
        [170, 175, 180],
        [170, 175, 180],
        [58, 54, 56],
      ];
    let seed = 91;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const seeds = Array.from({ length: n }, () => ({
      x: random() * size,
      y: random() * size,
      turn: random() * 3.14,
      long: 1 + random() * 1.1,
      start: random() * 0.45,
      color: kinds[Math.floor(random() * kinds.length)],
    }));
    this.size = size;
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.canvas.height = size;
    this.seeds = seeds;
    this.owner = new Uint8Array(size * size);
    this.reach = new Float32Array(size * size); // how grown the crystal must be to cover this spot
    for (let j = 0, k = 0; j < size; j++)
      for (let i = 0; i < size; i++, k++) {
        let best = 1e9,
          who = 0;
        seeds.forEach((s, q) => {
          const dx = i - s.x,
            dy = j - s.y,
            a = (dx * Math.cos(s.turn) + dy * Math.sin(s.turn)) / s.long,
            b = dy * Math.cos(s.turn) - dx * Math.sin(s.turn),
            d = Math.max(Math.abs(a), Math.abs(b)) + 0.25 * (Math.abs(a) + Math.abs(b));
          if (d < best) {
            best = d;
            who = q;
          }
        });
        this.owner[k] = who;
        this.reach[k] = seeds[who].start + (1 - seeds[who].start) * Math.min(1, best / (size * 0.12));
      }
  }
  draw(growth, heat) {
    const x = this.canvas.getContext('2d'),
      picture = x.createImageData(this.size, this.size),
      p = picture.data,
      melt = [0, 0, 0];
    glowAt(clamp(heat, 0.2, 1), melt);
    for (let k = 0; k < this.owner.length; k++) {
      const s = this.seeds[this.owner[k]],
        solid = this.reach[k] <= growth * 1.02,
        edge = solid && this.reach[k] > growth * 1.02 - 0.05 ? 0.86 : 1,
        c = solid ? s.color : melt,
        warm = solid ? clamp(heat) * 0.45 : 0,
        o = k * 4;
      for (let q = 0; q < 3; q++) p[o + q] = (c[q] * (1 - warm) + melt[q] * warm) * edge;
      p[o + 3] = 255;
    }
    x.putImageData(picture, 0, 0);
    return this.canvas;
  }
}
