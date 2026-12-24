// Yosemite Valley from the air, looking east from above Tunnel View, with a slice cut straight through it.
// The ground is real: today's heights, and three older shapes worked out from them by scripts/valley/stages.py.
// The picture is made column by column on a plain canvas (from near to far, each hill hides what lies behind it),
// so it needs no graphics card. Places are in kilometers east (x) and south (z), heights in meters.
import { LZ, grid } from '../data.js';
import { meets } from '../kit.js';
import { at, clamp, smooth, mix, follow } from './story.js';

const CELL = 0.04;
const SUN = 46; // meters that a shadow drops per cell: a sun 38 degrees high in the southwest

// a small tile of random speckle, used for forest, rock and sand
const TILE = 256;
const speckle = (() => {
  const t = new Float32Array(TILE * TILE);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const [size, power] of [
    [32, 0.3],
    [12.8, 0.3],
    [5.12, 0.24],
    [1, 0.36],
  ]) {
    const n = Math.round(TILE / size),
      v = Float32Array.from({ length: n * n }, rnd);
    for (let j = 0; j < TILE; j++)
      for (let i = 0; i < TILE; i++) {
        const a = (i / TILE) * n,
          b = (j / TILE) * n,
          i0 = Math.floor(a),
          j0 = Math.floor(b),
          fx = a - i0,
          fy = b - j0,
          i1 = (i0 + 1) % n,
          j1 = (j0 + 1) % n;
        t[j * TILE + i] +=
          power * (mix(mix(v[j0 * n + i0], v[j0 * n + i1], fx), mix(v[j1 * n + i0], v[j1 * n + i1], fx), fy) - 0.5) * 2;
      }
  }
  return t;
})();
const grain = (a, b) => speckle[(((b | 0) & 255) << 8) | ((a | 0) & 255)];

// ---------- what the Valley looks like at each point of the film
export function stateAt(p) {
  const ice = k => at('ice', k),
    today = k => at('today', k),
    bump = (a, b, c, d) => smooth(ice(a), ice(b), p) * (1 - smooth(ice(c), ice(d), p));
  const s = {
    carve: smooth(at('river', 0.04), at('river', 0.98), p), // low hills turn into a river canyon
    dig: follow(
      [
        [ice(0.08), 0],
        [ice(0.23), 0.86],
        [ice(0.46), 0.86],
        [ice(0.56), 0.95],
        [ice(0.7), 0.95],
        [ice(0.85), 1],
      ],
      p,
    ), // the canyon turns into a trough
    fill: smooth(ice(0.28), ice(0.43), p), // sand and mud fill the hole
    great: bump(0.03, 0.17, 0.215, 0.31),
    middle: bump(0.44, 0.53, 0.555, 0.63),
    last: bump(0.67, 0.785, 0.84, 0.985),
    deepLake: smooth(ice(0.26), ice(0.3), p) * (1 - smooth(ice(0.4), ice(0.45), p)),
    lake: smooth(ice(0.93), ice(1), p) * (1 - smooth(today(0.2), today(0.42), p)),
    today: smooth(today(0.3), today(0.62), p),
    seen: smooth(today(0.62), today(0.8), p), // names on the last picture
  };
  s.ice = Math.max(s.great, s.middle, s.last);
  s.cold = clamp(1.25 * Math.max(s.great, s.middle, s.last));
  s.key = [s.carve, s.dig, s.fill, s.great, s.middle, s.last, s.deepLake, s.lake, s.today, s.cold]
    .map(v => Math.round(v * 400))
    .join();
  return s;
}

// where the camera stands, and where the slice is cut
function cameraAt(p) {
  const open = [at('today', 0.4), at('today', 0.85)],
    k = smooth(open[0], open[1], p);
  return {
    cut: mix(29.3, 21.1, k),
    x: mix(24.1, 20.3, k),
    z: mix(51.7, 54.3, k),
    h: mix(2560, 2380, k),
    turn: mix(11.5, 18, k),
    whole: smooth(0.75, 1, k), // 1 when the slice has gone
  };
}

// ---------- a piece of ground: heights of every stage, and the light and color of the moment
class Ground {
  constructor(x0, z0, cell, w, h) {
    Object.assign(this, { x0, z0, cell, w, h, n: w * h });
    for (const k of ['now', 'upland', 'canyon', 'bedrock', 'last', 'base', 'top', 'light', 'shade', 'steep'])
      this[k] = new Float32Array(this.n);
    this.kind = new Uint8Array(this.n); // 0 land, 1 ice, 2 water
    this.wet = new Uint8Array(this.n); // the rivers
    this.color = new Uint8Array(this.n * 3);
    this.photo = new Uint8Array(this.n * 3).fill(120);
  }
  each(fn) {
    for (let j = 0, i = 0; j < this.h; j++)
      for (let q = 0; q < this.w; q++, i++) fn(i, this.x0 + (q + 0.5) * this.cell, this.z0 + (j + 0.5) * this.cell);
  }
  // the ground, the ice and the water of one moment
  shape(s) {
    const { now, upland, canyon, bedrock, last, base, top, kind, w, h, cell, x0, z0 } = this,
      // a glacier comes from the east: how far its surface is below the full height, near the front
      front = (end, x, reach, drop) => drop * (1 - Math.sqrt(clamp((x - end) / reach)));
    for (let j = 0, i = 0; j < h; j++) {
      const z = z0 + (j + 0.5) * cell;
      for (let q = 0; q < w; q++, i++) {
        const x = x0 + (q + 0.5) * cell;
        let g = upland[i] + (canyon[i] - upland[i]) * s.carve;
        g += (bedrock[i] - g) * s.dig;
        if (s.fill > 0 && bedrock[i] < now[i] - 2) g = Math.max(g, now[i] - (1 - s.fill) * 620 + (1 - s.dig) * 320);
        base[i] = g;
        let t = g,
          k = 0;
        if (s.great > 0.002) {
          const a = 2640 + (x - 34.2) * 33 + 5 * speckle[(((z * 9) & 255) << 8) | ((x * 9) & 255)];
          t = Math.max(t, a - front(mix(46, 16, s.great), x, 12, 1700));
        }
        // the middle one was thinner than the last one and did not come as far
        if (s.middle > 0.002 && last[i] > 0) t = Math.max(t, last[i] - 90 - front(mix(46, 27.6, s.middle), x, 7, 700));
        if (s.last > 0.002 && last[i] > 0) t = Math.max(t, last[i] - front(mix(46, 16, s.last), x, 10, 1100));
        if (t > g + 5) k = 1;
        else t = g;
        if (s.deepLake > 0.01 && x > 24.4 && x < 33 && z > 49 && z < 53.5) {
          const level = 1222 + 320 * (1 - s.dig) - 60 * (1 - s.deepLake);
          if (g < level - 1 && t < level) ((t = level), (k = 2));
        } else if (s.lake > 0.01 && x > 25.36 && x < 32.6 && z > 49.4 && z < 53) {
          const level = 1206 + 13 * s.lake;
          if (g < level && t < level) ((t = level), (k = 2));
        }
        top[i] = t;
        kind[i] = k;
      }
    }
    this.lit();
    this.paint(s);
  }
  // sunlight, and the shadows of cliffs
  lit() {
    const { top, light, shade, steep, w, h, cell } = this,
      drop = (SUN * cell) / CELL,
      r = 1 / (2000 * cell);
    for (let q = 0; q < w; q++)
      for (let j = h - 1; j >= 0; j--) {
        const i = j * w + q,
          before = q && j < h - 1 ? shade[i + w - 1] - drop : 0;
        shade[i] = Math.max(top[i], before);
      }
    for (let j = 0, i = 0; j < h; j++)
      for (let q = 0; q < w; q++, i++) {
        const dx = (top[q < w - 1 ? i + 1 : i] - top[q ? i - 1 : i]) * r,
          dz = (top[j < h - 1 ? i + w : i] - top[j ? i - w : i]) * r,
          sun = Math.max(0, (0.557 * dx - 0.557 * dz + 0.616) / Math.sqrt(1 + dx * dx + dz * dz)),
          dark = clamp((shade[i] - top[i]) / 45);
        light[i] = 0.4 + 0.76 * sun * (1 - 0.86 * dark);
        steep[i] = Math.sqrt(dx * dx + dz * dz);
      }
  }
  paint(s) {
    const { top, base, kind, wet, color, photo, steep, w, h, cell, x0, z0 } = this,
      { cold, today } = s;
    for (let j = 0, i = 0; j < h; j++) {
      const z = z0 + (j + 0.5) * cell;
      for (let q = 0; q < w; q++, i++) {
        const x = x0 + (q + 0.5) * cell,
          n = speckle[(((z * 23) & 255) << 8) | ((x * 23) & 255)];
        let R, G, B;
        if (kind[i] === 1) {
          // ice: blue where it is thin, gray bands of rock where two glaciers have joined
          const deep = clamp((top[i] - base[i]) / 160),
            flow = z + 0.12 * Math.sin(x * 0.9) - (x < 32.6 ? 51.4 - (31 - x) * 0.09 : 99),
            dirt = Math.max(0, 1 - Math.abs(flow) / 0.07) + 0.6 * Math.max(0, 1 - Math.abs(flow - 0.42) / 0.05),
            crack = 7 * Math.sin(x * 34 + 2.4 * Math.sin(z * 5)) * clamp(1 - deep * 0.5);
          R = mix(176, 226, deep) + 13 * n + crack - 74 * dirt;
          G = mix(208, 236, deep) + 11 * n + crack - 78 * dirt;
          B = mix(226, 244, deep) + 8 * n + crack * 0.7 - 80 * dirt;
        } else if (kind[i] === 2) {
          R = 62 + 6 * n;
          G = 112 + 6 * n;
          B = 138 + 6 * n;
        } else {
          const slope = steep[i],
            high = clamp((top[i] - 2550) / 500),
            rock = clamp(smooth(0.42, 0.95, slope + 0.22 * n) + high * 0.7),
            flat = smooth(0.12, 0.03, slope) * smooth(0.1, 0.5, n + 0.2);
          // forest, with meadow on flat ground; bare tundra and snow when it is cold
          R = mix(mix(70, 142, flat), 126, cold) + 20 * n;
          G = mix(mix(86, 138, flat), 122, cold) + 18 * n;
          B = mix(mix(52, 82, flat), 110, cold) + 12 * n;
          R = mix(R, 202 + 20 * n, rock);
          G = mix(G, 194 + 20 * n, rock);
          B = mix(B, 180 + 20 * n, rock);
          const snow = cold * smooth(0.95, 0.45, slope) * smooth(1500, 2150, top[i] + 260 * n);
          R = mix(R, 238, snow);
          G = mix(G, 243, snow);
          B = mix(B, 248, snow);
          if (wet[i]) {
            R = mix(74, 150, cold * 0.5);
            G = mix(122, 176, cold * 0.5);
            B = mix(140, 190, cold * 0.5);
          }
          if (today) {
            const t = today * (1 - 0.8 * smooth(0.9, 1.7, slope));
            R = mix(R, 14 + 0.86 * photo[i * 3], t);
            G = mix(G, 14 + 0.86 * photo[i * 3 + 1], t);
            B = mix(B, 14 + 0.86 * photo[i * 3 + 2], t);
          }
        }
        color[i * 3] = R < 0 ? 0 : R > 255 ? 255 : R;
        color[i * 3 + 1] = G < 0 ? 0 : G > 255 ? 255 : G;
        color[i * 3 + 2] = B < 0 ? 0 : B > 255 ? 255 : B;
      }
    }
  }
  // a value between four cells
  look(a, x, z) {
    const { w, h } = this,
      u = clamp((x - this.x0) / this.cell - 0.5, 0, w - 1.001),
      v = clamp((z - this.z0) / this.cell - 0.5, 0, h - 1.001),
      i = (v | 0) * w + (u | 0),
      fx = u - (u | 0),
      fz = v - (v | 0);
    return (a[i] * (1 - fx) + a[i + 1] * fx) * (1 - fz) + (a[i + w] * (1 - fx) + a[i + w + 1] * fx) * fz;
  }
}

// ---------- the scene
export class Valley {
  static async load(D) {
    const f = LZ('form'),
      [upland, canyon, hole] = await Promise.all([grid(f.upland), grid(f.canyon), grid(f.hole)]);
    return new Valley(D, f, { upland, canyon, hole });
  }
  constructor(D, f, old) {
    const [x0, z0, x1, z1] = f.box,
      dem = D.G.dem,
      fine = D.V,
      [west, south, east, north] = fine.box.map(v => v / 1000),
      zTop = 81 - north,
      sample = (g, a, b) => {
        const u = clamp(a, 0, g.w - 1.001),
          v = clamp(b, 0, g.h - 1.001),
          i = (v | 0) * g.w + (u | 0),
          fx = u - (u | 0),
          fz = v - (v | 0);
        return mix(mix(g.e[i], g.e[i + 1], fx), mix(g.e[i + g.w], g.e[i + g.w + 1], fx), fz);
      },
      coarse = (x, z) => sample(dem, x / 0.12 - 0.5, z / 0.12 - 0.5),
      iceGrid = { w: dem.w, h: dem.h, e: D.G.ice },
      // the top of the last glacier, or 0 where there was none
      iceTop = (x, z) => {
        const deep = 6 * sample(iceGrid, x / 0.12 - 0.5, z / 0.12 - 0.5);
        return deep > 3 ? coarse(x, z) + deep : 0;
      };
    // the country around: every 240 meters, with its canyons closed for the oldest stage
    const far = (this.far = new Ground(19, 30, 0.24, 179, 175));
    far.each((i, x, z) => {
      far.now[i] = coarse(x, z);
      far.last[i] = iceTop(x, z);
    });
    far.upland.set(this.closed(far, 6));
    far.each((i, x, z) => {
      far.canyon[i] = 0.45 * far.upland[i] + 0.55 * far.now[i];
      far.bedrock[i] = far.now[i];
    });
    // the Valley: every 40 meters
    const near = (this.near = new Ground(x0, z0, CELL, Math.round((x1 - x0) / CELL), Math.round((z1 - z0) / CELL)));
    near.each((i, x, z) => {
      const inside = smooth(0.05, 0.4, Math.min(x - west, east - x, z - zTop, 81 - south - z));
      let h = coarse(x, z);
      if (inside > 0) h = mix(h, sample(fine, (x - west) / 0.03 - 0.5, (z - zTop) / 0.03 - 0.5), inside);
      near.now[i] = h;
      near.last[i] = iceTop(x, z);
      const edge = smooth(0, 1.6, Math.min(x1 - x, z - z0, z1 - z)),
        u = (x - x0) / f.cell - 0.5,
        v = (z - z0) / f.cell - 0.5;
      near.upland[i] = mix(far.look(far.upland, x, z), sample(old.upland, u, v), edge);
      near.canyon[i] = mix(far.look(far.canyon, x, z), sample(old.canyon, u, v), edge);
      near.bedrock[i] = h - sample(old.hole, u, v);
    });
    this.even(near, 6);
    this.even(far, 2);
    // rivers
    for (const name of ['merced', 'tenaya', 'ycreek'])
      for (const line of D.lines[name] || [])
        for (let i = 2; i < line.length; i += 2) {
          const [a, b, c, d] = [line[i - 2], line[i - 1], line[i], line[i + 1]],
            n = Math.ceil(Math.hypot(c - a, d - b) / 0.02) + 1;
          for (let k = 0; k <= n; k++) {
            const q = Math.floor((mix(a, c, k / n) - x0) / CELL),
              j = Math.floor((mix(b, d, k / n) - z0) / CELL);
            if (q > 0 && j > 0 && q < near.w && j < near.h)
              for (const o of name === 'merced' ? [0, -1, -near.w] : [0]) near.wet[j * near.w + q + o] = 1;
          }
        }
    // satellite colors for the last picture
    const pixels = (im, w, h) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(im, 0, 0, w, h);
      return { w, h, d: x.getImageData(0, 0, w, h).data };
    };
    const park = pixels(D.im.summer, 516, 675);
    this.photo = pixels(D.im.valley, 1800, 1200);
    this.photo.box = [west, zTop, 1800 / (east - west), 1200 / (north - south)];
    const wide = pixels(D.im.valley, Math.round((east - west) / CELL), Math.round((north - south) / CELL));
    for (const g of [far, near])
      g.each((i, x, z) => {
        const a = Math.min(515, (x / 0.12) | 0),
          b = Math.min(674, (z / 0.12) | 0),
          k = 4 * (b * 516 + a),
          q = Math.floor((x - west) / CELL),
          j = Math.floor((z - zTop) / CELL),
          mine = q >= 0 && j >= 0 && q < wide.w && j < wide.h ? 4 * (j * wide.w + q) : -1;
        for (let c = 0; c < 3; c++) g.photo[i * 3 + c] = mine < 0 ? park.d[k + c] : wide.d[mine + c];
      });
    this.canvas = document.createElement('canvas');
  }
  // the glacier was worked out on a coarse grid: smooth its surface
  even(g, times) {
    const { w, h } = g;
    for (let k = 0; k < times; k++) {
      const a = g.last.slice();
      for (let j = 1; j < h - 1; j++)
        for (let q = 1; q < w - 1; q++) {
          const i = j * w + q;
          if (!a[i]) continue;
          let sum = a[i],
            n = 1;
          for (const o of [-1, 1, -w, w]) if (a[i + o]) ((sum += a[i + o]), n++);
          g.last[i] = sum / n;
        }
    }
  }
  // the land with its canyons filled up to the rims, then smoothed
  closed(g, r) {
    const { w, h } = g,
      pass = (a, pick) => {
        const o = new Float32Array(a.length);
        for (let j = 0; j < h; j++)
          for (let q = 0; q < w; q++) {
            let v = a[j * w + q];
            for (let b = -r; b <= r; b += 2)
              for (let c = -r; c <= r; c += 2)
                if (b * b + c * c <= r * r)
                  v = pick(v, a[Math.max(0, Math.min(h - 1, j + b)) * w + Math.max(0, Math.min(w - 1, q + c))]);
            o[j * w + q] = v;
          }
        return o;
      },
      blur = (a, n) => {
        for (let k = 0; k < n; k++) {
          const o = new Float32Array(a.length);
          for (let j = 0; j < h; j++)
            for (let q = 0; q < w; q++) {
              const l = q ? -1 : 0,
                e = q < w - 1 ? 1 : 0,
                u = j ? -w : 0,
                d = j < h - 1 ? w : 0,
                i = j * w + q;
              o[i] = 0.2 * (a[i] + a[i + l] + a[i + e] + a[i + u] + a[i + d]);
            }
          a = o;
        }
        return a;
      };
    return blur(pass(pass(g.now, Math.max), Math.min), 5);
  }

  // W, H: size on the page. fine: 1 while things move, more for a still picture
  draw(x, W, H, p, beat, fine = 1) {
    const s = stateAt(p);
    if (this.key !== s.key) {
      this.near.shape(s);
      this.far.shape(s);
      this.key = s.key;
    }
    const most = fine > 1 ? 1500 : 700,
      w = Math.round(Math.min(most, W * fine)),
      h = Math.round((H * w) / W),
      cam = cameraAt(p),
      sig = [s.key, w, h, cam.cut.toFixed(3)].join();
    if (this.sig !== sig) {
      this.trace(w, h, s, cam, fine > 1 ? 1.0032 : 1.0062);
      this.sig = sig;
    }
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = 'high';
    x.drawImage(this.canvas, 0, 0, W, H);
    this.words(x, W, H, s, cam, p, beat);
  }
  lens(w, h, cam) {
    const a = (cam.turn * Math.PI) / 180;
    return {
      f: Math.max(w * 1.16, h * 1.9),
      horizon: h * 0.17,
      fx: Math.cos(a),
      fz: -Math.sin(a),
      rx: Math.sin(a),
      rz: Math.cos(a),
    };
  }
  // a place on the picture
  spot(W, H, cam, [px, pz, ph]) {
    const o = this.lens(W, H, cam),
      dx = px - cam.x,
      dz = pz - cam.z,
      d = dx * o.fx + dz * o.fz;
    return [W / 2 + ((dx * o.rx + dz * o.rz) / d) * o.f, o.horizon + ((cam.h - ph) / 1000 / d) * o.f, d];
  }
  trace(w, h, s, cam, grow) {
    const c = this.canvas;
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
      this.pen = c.getContext('2d');
      this.image = this.pen.createImageData(w, h);
      this.words32 = new Uint32Array(this.image.data.buffer);
    }
    const out = this.words32,
      { near, far, photo } = this,
      { f, horizon, fx, fz, rx, rz } = this.lens(w, h, cam),
      F = f / 1000,
      edge = [near.x0, near.z0, near.x0 + near.w * CELL, near.z0 + near.h * CELL],
      rgb = new Float32Array(3),
      last = new Float32Array(3),
      cold = s.cold,
      sky = [mix(206, 214, cold), mix(222, 224, cold), mix(230, 232, cold)],
      zenith = [mix(92, 128, cold), mix(140, 156, cold), mix(186, 184, cold)];
    // the color of the ground at a place
    const shine = (x, z, d, o) => {
      const g = x > edge[0] && x < edge[2] && z > edge[1] && z < edge[3] ? near : far,
        u = clamp((x - g.x0) / g.cell - 0.5, 0, g.w - 1.001),
        v = clamp((z - g.z0) / g.cell - 0.5, 0, g.h - 1.001),
        i = (v | 0) * g.w + (u | 0),
        fu = u - (u | 0),
        fv = v - (v | 0),
        a = (1 - fu) * (1 - fv),
        b = fu * (1 - fv),
        c = (1 - fu) * fv,
        e = fu * fv,
        lit = g.light[i] * a + g.light[i + 1] * b + g.light[i + g.w] * c + g.light[i + g.w + 1] * e,
        C = g.color,
        k = i * 3,
        m = (i + g.w) * 3,
        n = 1 + 0.16 * grain(x * 90, z * 90) * (g.kind[i] ? 0.35 : 1);
      let R = C[k] * a + C[k + 3] * b + C[m] * c + C[m + 3] * e,
        G = C[k + 1] * a + C[k + 4] * b + C[m + 1] * c + C[m + 4] * e,
        B = C[k + 2] * a + C[k + 5] * b + C[m + 2] * c + C[m + 5] * e,
        L = lit * n;
      if (s.today > 0.02) {
        const pu = ((x - photo.box[0]) * photo.box[2]) | 0,
          pv = ((z - photo.box[1]) * photo.box[3]) | 0;
        if (pu >= 0 && pv >= 0 && pu < photo.w && pv < photo.h && !g.kind[i]) {
          const q = 4 * (pv * photo.w + pu);
          // on a cliff the picture from above is only a smear: keep the drawn rock there
          const S = g.steep,
            t = s.today * (1 - 0.8 * smooth(0.9, 1.7, S[i] * a + S[i + 1] * b + S[i + g.w] * c + S[i + g.w + 1] * e));
          R = mix(R, 14 + 0.86 * photo.d[q], t);
          G = mix(G, 14 + 0.86 * photo.d[q + 1], t);
          B = mix(B, 14 + 0.86 * photo.d[q + 2], t);
        }
        L = mix(L, 0.62 + 0.42 * lit, s.today); // the satellite picture has its own light and shadow
      }
      const air = 1 - Math.exp(-Math.pow(d / 40, 1.4));
      o[0] = mix(R * L, sky[0], air);
      o[1] = mix(G * L, sky[1], air);
      o[2] = mix(B * L, sky[2], air);
    };
    const put = (i, R, G, B) => {
      out[i] =
        0xff000000 |
        ((B < 0 ? 0 : B > 255 ? 255 : B) << 16) |
        ((G < 0 ? 0 : G > 255 ? 255 : G) << 8) |
        (R < 0 ? 0 : R > 255 ? 255 : R);
    };
    for (let q = 0; q < w; q++) {
      const u = (q + 0.5 - w / 2) / f,
        vx = fx + rx * u,
        vz = fz + rz * u,
        d0 = (cam.cut - cam.x) / vx,
        z0 = cam.z + vz * d0;
      // the face of the slice
      const top = near.look(near.top, cam.cut, z0),
        land = near.look(near.base, cam.cut, z0),
        rock = Math.min(land, this.floor(s, cam.cut, z0)),
        wet =
          near.kind[near.w * clamp(((z0 - near.z0) / CELL) | 0, 0, near.h - 1) + (((cam.cut - near.x0) / CELL) | 0)];
      let y = horizon + (cam.h - top) * (F / d0),
        low = Math.max(0, Math.min(h, Math.ceil(y)));
      for (let r = low; r < h; r++) {
        const m = cam.h - ((r + 0.5 - horizon) * d0) / F,
          n = grain(z0 * 210, m * 0.21),
          t = grain(z0 * 41, m * 0.041);
        let R, G, B;
        if (m > land) {
          const k = clamp((top - m) / 500);
          if (wet === 2) ((R = 58 - 18 * k), (G = 112 - 30 * k), (B = 142 - 26 * k));
          else {
            const band = 6 * Math.sin((m - land) * 0.05 + 2 * t);
            R = mix(206, 128, k) + band + 6 * n;
            G = mix(228, 172, k) + band + 6 * n;
            B = mix(240, 206, k) + band + 6 * n;
          }
        } else if (m > rock) {
          const band = 13 * grain(z0 * 3.1, m * 0.42) + 10 * n;
          R = 190 + band;
          G = 160 + band;
          B = 112 + band * 0.8;
        } else {
          const joint =
              Math.abs(((z0 * 2.3 + 0.12 * t) % 1) - 0.5) > 0.487 ||
              Math.abs(((m * 0.0052 + 0.1 * t) % 1) - 0.5) > 0.489,
            k = clamp((land - m) / 1500);
          R = mix(172, 138, k) + 26 * n + 8 * t - (joint ? 26 : 0);
          G = mix(163, 128, k) + 25 * n + 8 * t - (joint ? 26 : 0);
          B = mix(152, 118, k) + 24 * n + 8 * t - (joint ? 24 : 0);
        }
        if (Math.abs(m - land) * (F / d0) < 1.3 && m > rock - 1) ((R *= 0.55), (G *= 0.52), (B *= 0.46));
        put(r * w + q, R, G, B);
      }
      // the land behind it
      let px = cam.cut,
        pz = z0,
        pd = d0,
        ph = top;
      for (let d = d0 * grow; low > 0; d *= grow) {
        const x = cam.x + vx * d,
          z = cam.z + vz * d;
        if (x > 61.6 || z < 30.4 || z > 71.6) break;
        const inside = x > edge[0] && x < edge[2] && z > edge[1] && z < edge[3],
          m = inside ? near.look(near.top, x, z) : far.look(far.top, x, z);
        y = horizon + (cam.h - m) * (F / d);
        if (y < low - 0.5) {
          const to = Math.max(0, Math.round(y)),
            n = low - to;
          shine(x, z, d, rgb);
          if (n > 1) {
            shine(px, pz, pd, last);
            const cliff = n > 3 && d < 26 ? 1 : 0;
            for (let r = to; r < low; r++) {
              const k = (r - to) / n;
              let t = 1;
              if (cliff)
                t = 1 + 0.17 * grain((x + z) * 120, (m + (ph - m) * k) * 0.09) + 0.1 * grain((x + z) * 260, m * 0.012);
              put(r * w + q, mix(rgb[0], last[0], k) * t, mix(rgb[1], last[1], k) * t, mix(rgb[2], last[2], k) * t);
            }
          } else put(to * w + q, rgb[0], rgb[1], rgb[2]);
          low = to;
        }
        px = x;
        pz = z;
        pd = d;
        ph = m;
      }
      for (let r = 0; r < low; r++) {
        const k = clamp(1 - r / (horizon * 1.15));
        put(r * w + q, mix(sky[0], zenith[0], k), mix(sky[1], zenith[1], k), mix(sky[2], zenith[2], k));
      }
    }
    this.pen.putImageData(this.image, 0, 0);
  }
  // solid rock under the sand and mud
  floor(s, x, z) {
    const g = this.near,
      a = mix(g.look(g.upland, x, z), g.look(g.canyon, x, z), s.carve);
    return mix(a, g.look(g.bedrock, x, z), s.dig);
  }

  // ---------- old outlines on the slice, names and falling snow
  words(x, W, H, s, cam, p, beat) {
    const small = W < 560,
      F = this.lens(W, H, cam),
      say = (t, a, b, o = {}) => {
        const alpha = o.alpha ?? 1;
        if (alpha < 0.03 || (small && b < 78)) return; // the headline covers this strip on a phone
        x.save();
        x.globalAlpha = alpha;
        x.font = `650 ${o.size || (small ? 15 : 17)}px 'Source Sans 3',sans-serif`;
        x.textAlign = o.align || 'center';
        const half = x.measureText(t).width / 2;
        if (!o.align) a = clamp(a, half + 8, W - half - 8);
        const left = a - half * { left: 0, center: 1, right: 2 }[o.align || 'center'];
        if (meets([left - 6, b - 17, left + 2 * half + 6, b + 6], this.over)) {
          x.restore();
          return;
        }
        x.lineJoin = 'round';
        x.lineWidth = 4;
        x.strokeStyle = 'rgba(18,16,14,.74)';
        x.strokeText(t, a, b);
        x.fillStyle = '#fff';
        x.fillText(t, a, b);
        x.restore();
      };
    // the older shapes of the land, dashed, where they stood above the ground of the moment
    const profile = (grid, color, on, label, part) => {
      if (on < 0.03) return;
      const line = [];
      for (let q = 0; q <= W; q += 3) {
        const u = (q - W / 2) / F.f,
          d = (cam.cut - cam.x) / (F.fx + F.rx * u),
          z = cam.z + (F.fz + F.rz * u) * d,
          a = this.near.look(grid, cam.cut, z),
          b = this.near.look(this.near.base, cam.cut, z);
        line.push([q, F.horizon + ((cam.h - a) / 1000 / d) * F.f, a > b + 55]);
      }
      x.save();
      x.globalAlpha = on;
      x.lineWidth = 2.5;
      x.setLineDash([9, 6]);
      for (const [width, tone] of [
        [5, 'rgba(20,16,12,.5)'],
        [2.5, color],
      ]) {
        x.lineWidth = width;
        x.strokeStyle = tone;
        x.beginPath();
        line.forEach((q, i) => (q[2] && i && line[i - 1][2] ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])));
        x.stroke();
      }
      x.restore();
      const mine = line.filter(q => q[2]);
      if (mine.length > 12) {
        const q = mine[Math.round((mine.length - 1) * part)];
        say(label, q[0], q[1] - 11, { alpha: on, size: small ? 15 : 16 });
      }
    };
    const cut = 1 - smooth(at('today', 0.4), at('today', 0.55), p),
      bare = 1 - smooth(0.02, 0.2, s.great + s.middle + s.last);
    profile(
      this.near.upland,
      '#ffe08a',
      cut * smooth(0.25, 0.5, s.carve) * (s.dig > 0.02 ? bare : 1),
      'The land before the canyon',
      0.42,
    );
    profile(
      this.near.canyon,
      '#9fe0ff',
      cut * smooth(0.2, 0.6, s.dig) * bare,
      small ? 'River canyon' : 'The river canyon before the ice',
      0.86,
    );
    // what the face of the slice is made of
    const here = (z, h) => this.spot(W, H, cam, [cam.cut, z, h]),
      floor = this.near.look(this.near.base, cam.cut, 50.45),
      rock = this.floor(s, cam.cut, 50.45);
    let q = here(49.1, floor > 1700 ? 1500 : 1150);
    if (q[1] > H - 16) q[1] = H - 18;
    say('Granite', q[0], q[1], { alpha: cut });
    if (floor - rock > 90) {
      q = here(50.45, mix(rock, floor, 0.42));
      say(small ? 'Sand and mud' : 'Sand, gravel and mud', q[0], Math.min(H - 14, q[1]), {
        alpha: cut * smooth(90, 200, floor - rock),
      });
    }
    const top = this.near.look(this.near.top, cam.cut, 50.45);
    if (s.ice > 0.4 && top - floor > 120) {
      q = here(50.45, mix(floor, top, 0.5));
      say(s.great > 0.4 ? 'The largest glacier' : s.last > 0.4 ? 'The last glacier' : 'A smaller glacier', q[0], q[1], {
        alpha: cut * smooth(0.4, 0.8, s.ice),
      });
    }
    if (s.deepLake > 0.4) {
      q = here(50.45, 1222 + 320 * (1 - s.dig));
      say('A lake fills the hole', q[0], q[1] - 12, { alpha: cut * smooth(0.4, 0.9, s.deepLake) });
    }
    if (s.lake > 0.4) {
      q = this.spot(W, H, cam, [30.6, 51.1, 1219]);
      say('Lake Yosemite', q[0], q[1] - 12, { alpha: smooth(0.4, 0.9, s.lake) });
    }
    // the names everybody knows
    for (const [name, a, b, h, up] of NAMES) {
      if (small && !['El Capitan', 'Half Dome', 'Bridalveil Fall'].includes(name)) continue;
      const v = this.spot(W, H, cam, [a, b, h]);
      const k = name === 'Half Dome' ? Math.max(s.seen, smooth(0.3, 0.6, s.great) * 0.95) : s.seen;
      if (k < 0.03 || v[2] < 1) continue;
      x.save();
      x.globalAlpha = k;
      x.strokeStyle = '#fff';
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(v[0], v[1] - 2);
      x.lineTo(v[0], v[1] - up + 4);
      x.stroke();
      x.restore();
      say(name, v[0], v[1] - up, { alpha: k, size: small ? 15 : 16 });
    }
    if (s.cold > 0.4 && beat !== undefined) {
      x.save();
      x.fillStyle = '#fff';
      for (let i = 0; i < 70; i++) {
        const a = ((i * 97.3 + beat * (9 + (i % 5) * 4)) % (W + 20)) - 10,
          b = (i * 61.7 + beat * (26 + (i % 7) * 7)) % H;
        x.globalAlpha = 0.5 * smooth(0.4, 1, s.cold) * (0.4 + 0.6 * ((i * 0.37) % 1));
        x.beginPath();
        x.arc(a, b, 1 + (i % 3) * 0.6, 0, 7);
        x.fill();
      }
      x.restore();
    }
  }
}
const NAMES = [
  ['El Capitan', 25.75, 51.05, 1830, 0],
  ['Half Dome', 34.23, 50.52, 2694, 18],
  ['Bridalveil Fall', 24.2, 53.33, 1460, 26],
  ['Cathedral Rocks', 25.08, 53.57, 2020, 30],
  ['Clouds Rest', 38.25, 48.03, 3025, 34],
  ['Sentinel Dome', 29.73, 52.78, 2476, 26],
];
