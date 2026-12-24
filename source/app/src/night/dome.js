// The night sky over a real skyline, drawn on a canvas for any place, date and hour.
// Three frames are used: the sky itself (right ascension and declination), the ground (x east, y north, z up),
// and the picture (x right, y up, z into the picture). Matrices turn one into the next.
import { LZ, img, once } from '../data.js';
import { clamp, covered, meets } from '../kit.js';
import { moment, sidereal, above, sun, moon, planet, PLANETS } from './ephemeris.js';

const RAD = Math.PI / 180,
  sin = d => Math.sin(d * RAD),
  cos = d => Math.cos(d * RAD),
  numbers = (text, Kind) => {
    const s = atob(text),
      u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return new Kind(u.buffer);
  },
  // the matrix that does b first and then a
  times = (a, b) =>
    [0, 1, 2].flatMap(i => [0, 1, 2].map(j => a[i * 3] * b[j] + a[i * 3 + 1] * b[j + 3] + a[i * 3 + 2] * b[j + 6])),
  rgb = c => `rgb(${c.map(Math.round)})`,
  // a value between the rows of a table [[at, value or list], ...]
  between = (table, at) => {
    let i = 1;
    while (i < table.length - 1 && at > table[i][0]) i++;
    const [a, u] = table[i - 1],
      [b, v] = table[i],
      f = clamp((at - a) / (b - a), 0, 1);
    return Array.isArray(u) ? u.map((q, k) => q + (v[k] - q) * f) : u + (v - u) * f;
  };

// what a naked eye can find besides stars: name, place, light years, words
export const CLOUDS = [
  [
    'Andromeda Galaxy',
    10.68,
    41.27,
    2.5e6,
    'A whole galaxy, larger than ours. It is the farthest thing most people ever see without a telescope.',
  ],
  ['Pleiades', 56.75, 24.12, 444, 'A cluster of young stars. Most people count six.'],
  ['Orion Nebula', 83.82, -5.39, 1340, 'A cloud of gas in which stars are being born.'],
  ['Beehive', 130.1, 19.67, 590, 'A cluster of about a thousand stars.'],
  ['M13', 250.42, 36.46, 25000, 'A ball of several hundred thousand old stars. A smudge in binoculars.'],
  ['Double Cluster', 34.75, 57.13, 7500, 'Two clusters of young stars, side by side.'],
  ['Lagoon Nebula', 270.92, -24.38, 4100, 'Another cloud where stars are being born.'],
  [
    'Center of the Milky Way',
    266.42,
    -29.01,
    26000,
    'The black hole there weighs as much as 4 million Suns. Dust hides it from our eyes.',
  ],
];

// patterns that are not constellations: a key, a name, and lines from star to star.
// Stars without a name of their own are given by right ascension and declination.
const PHI = [281.41, -26.99], // in Sagittarius
  TAU = [286.74, -27.67],
  MEDIA = [275.25, -29.83];
const PATTERNS = [
  ['dipper', 'Big Dipper', [['Alkaid', 'Mizar', 'Alioth', 'Megrez', 'Dubhe', 'Merak', 'Phecda', 'Megrez']]],
  ['triangle', 'Summer Triangle', [['Vega', 'Deneb', 'Altair', 'Vega']]],
  [
    'teapot',
    'Teapot',
    [
      ['Alnasl', MEDIA, 'Kaus Borealis', PHI, 'Nunki', TAU, 'Ascella', 'Kaus Australis', 'Alnasl'],
      ['Kaus Australis', MEDIA, PHI, 'Ascella'],
    ],
  ],
];

// by the height of the Sun: color overhead, at the horizon, and at the horizon on the side of the Sun
const SKY = [
    [-18, [5, 9, 21, 12, 18, 33, 12, 18, 33]],
    [-15, [6, 11, 27, 15, 23, 44, 22, 30, 50]],
    [-12, [9, 17, 41, 20, 30, 60, 52, 56, 82]],
    [-6, [20, 40, 86, 52, 70, 112, 206, 134, 92]],
    [0, [44, 88, 150, 120, 138, 168, 246, 186, 128]],
    [8, [66, 126, 196, 168, 198, 224, 206, 216, 226]],
  ],
  // the faintest star that still shows
  FAINTEST = [
    [-18, 6.3],
    [-15, 5.5],
    [-12, 4.3],
    [-9, 2.9],
    [-6, 1.2],
    [-3, -1.2],
    [0, -3.6],
  ],
  // the ground, from far to near: colors at night and by day
  LAND = [
    [
      [30, 40, 58],
      [112, 132, 152],
    ],
    [
      [20, 28, 40],
      [84, 100, 100],
    ],
    [
      [10, 15, 21],
      [50, 64, 54],
    ],
  ],
  STAR_COLOR = [
    [-0.3, [160, 188, 255]],
    [0, [205, 219, 255]],
    [0.4, [244, 245, 255]],
    [0.8, [255, 238, 214]],
    [1.2, [255, 212, 158]],
    [1.6, [255, 182, 112]],
    [2, [255, 158, 92]],
  ],
  PLANET_COLOR = {
    Mercury: [225, 214, 200],
    Venus: [255, 250, 232],
    Mars: [255, 158, 104],
    Jupiter: [255, 236, 206],
    Saturn: [247, 226, 172],
  };

// the stars and the Milky Way, unpacked once
async function unpack() {
  const d = LZ('sky'),
    { stars } = d,
    ra = numbers(stars.ra, Uint16Array),
    dec = numbers(stars.dec, Int16Array),
    mag = numbers(stars.mag, Uint8Array),
    bv = numbers(stars.bv, Uint8Array),
    spin = new Float32Array(stars.n * 3),
    names = [];
  for (let i = 0; i < stars.n; i++) {
    const a = (ra[i] / 65535) * 360,
      b = dec[i] / 300;
    spin.set([cos(b) * cos(a), cos(b) * sin(a), sin(b)], i * 3);
  }
  const place = {}, // the named stars by name
    to = ([a, b]) => [cos(b) * cos(a), cos(b) * sin(a), sin(b)];
  for (const [name, [i, far]] of Object.entries(stars.names)) {
    names[i] = [name, far];
    place[name] = [(ra[i] / 65535) * 360, dec[i] / 300];
  }
  const im = await img(d.mw),
    c = document.createElement('canvas');
  c.width = im.width;
  c.height = im.height;
  const x = c.getContext('2d');
  x.drawImage(im, 0, 0);
  const px = x.getImageData(0, 0, c.width, c.height).data,
    band = new Uint8Array(c.width * c.height);
  for (let i = 0; i < band.length; i++) band[i] = px[i * 4];
  return {
    n: stars.n,
    spin,
    mag: Float32Array.from(mag, m => m / 25 - 2),
    color: Array.from(bv, b => between(STAR_COLOR, (b - 40) / 100)),
    names,
    figures: [
      ...d.figures.map(([id, name, latin, a, b, lines]) => ({
        id,
        name,
        latin,
        at: [a, b],
        lines: lines.map(l => l.map(to)),
      })),
      ...PATTERNS.map(([id, name, lines]) => ({
        id,
        name,
        own: true,
        lines: lines.map(l => l.map(p => to(place[p] || p))),
      })),
    ],
    band,
    bw: c.width,
    bh: c.height,
    step: d.step,
    spots: Object.fromEntries(
      Object.entries(d.spots).map(([k, s]) => {
        const layers = s.layers.map(l => Float32Array.from(numbers(l, Int16Array), v => v / 100));
        return [k, { ...s, layers, top: layers[0].map((v, i) => Math.max(v, layers[1][i], layers[2][i])) }];
      }),
    ),
  };
}
export const sky = once(unpack);

export class Dome {
  constructor(data) {
    this.d = data;
    this.spot = data.spots.school || data.spots.valley;
    this.ms = Date.now();
    this.az = 180;
    this.alt = 26;
    this.fov = 95;
    this.lines = this.names = this.marks = this.compass = true;
    this.trail = 0; // hours of star trails
    this.lit = []; // constellations that are drawn in gold: ['UMa']
    this.show = []; // stars that carry their names even when names are off
    this.ring = null; // [right ascension, declination, words] of the thing to look at
    this.keep = () => []; // boxes that names must leave free: words that a scene writes on the finished picture
    this.glow = document.createElement('canvas');
  }

  // everything that depends on the moment: where the sky stands, how light it is
  look() {
    const t = moment(this.ms),
      s = this.spot,
      key = this.ms + s.name;
    if (this.key === key) return this.now;
    this.key = key;
    const m = moon(t),
      up = above(m.ra, m.dec, t, s),
      q = sun(t),
      day = above(q.ra, q.dec, t, s);
    up.alt -= cos(up.alt) * 0.95; // the Moon is near: from here it stands a little lower
    const bright = up.alt > 0 ? m.lit ** 1.6 * clamp(up.alt / 8 + 0.35, 0, 1) : 0;
    this.now = {
      t,
      sid: sidereal(t, s.lon),
      sun: { ...q, ...day },
      moon: { ...m, ...up },
      moonlight: bright,
      planets: PLANETS.map(name => {
        const p = planet(name, t);
        return { name, ...p, ...above(p.ra, p.dec, t, s) };
      }),
      faintest: between(FAINTEST, day.alt) - 1.9 * bright,
      dark: clamp((-day.alt - 9) / 8, 0, 1) * (1 - 0.93 * bright),
    };
    return this.now;
  }
  ground(az) {
    const top = this.spot.top;
    return top[Math.round((((az % 360) + 360) % 360) / this.d.step) % top.length];
  }

  // ---------- from the sky to the picture
  turnTo(sid) {
    const L = sid,
      f = this.spot.lat;
    return times(this.camera, [
      -sin(L),
      cos(L),
      0,
      -cos(L) * sin(f),
      -sin(L) * sin(f),
      cos(f),
      cos(L) * cos(f),
      sin(L) * cos(f),
      sin(f),
    ]);
  }
  aim(W, H) {
    const { az, alt } = this;
    this.W = W;
    this.H = H;
    this.S = W / 2 / (2 * Math.tan((this.fov / 4) * RAD));
    this.camera = [
      cos(az),
      -sin(az),
      0,
      -sin(az) * sin(alt),
      -cos(az) * sin(alt),
      cos(alt),
      sin(az) * cos(alt),
      cos(az) * cos(alt),
      sin(alt),
    ];
  }
  // a point of the picture for a direction; null when it is behind the viewer
  project(m, a, b, c, back = -0.75) {
    const z = m[6] * a + m[7] * b + m[8] * c;
    if (z < back) return null;
    const k = (2 / (1 + z)) * this.S;
    return [this.W / 2 + k * (m[0] * a + m[1] * b + m[2] * c), this.H / 2 - k * (m[3] * a + m[4] * b + m[5] * c)];
  }
  onGround(az, alt, back) {
    return this.project(this.camera, sin(az) * cos(alt), cos(az) * cos(alt), sin(alt), back);
  }
  onSky(ra, dec, m = this.m) {
    return this.project(m, cos(dec) * cos(ra), cos(dec) * sin(ra), sin(dec));
  }

  draw(x, W, H, beat = 0) {
    if (!W || !H) return;
    this.aim(W, H);
    const n = this.look();
    this.m = this.turnTo(n.sid);
    this.drawAir(x, n);
    if (this.lines) this.drawFigures(x, n);
    if (this.trail) this.drawTrails(x, n);
    this.drawStars(x, n, beat);
    this.drawMoonAndPlanets(x, n);
    this.drawLand(x, n);
    this.drawWords(x, n);
  }

  // the color of the air and the Milky Way, worked out on a small picture and drawn large
  drawAir(x, n) {
    const { W, H, S, camera: c, d } = this,
      w = 176,
      h = Math.max(40, Math.round((w * H) / W)),
      g = this.glow,
      key = [this.key, this.az, this.alt, this.fov, W, H].join();
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = 'high';
    // while only the stars twinkle, the air stays as it is
    if (this.air === key) return x.drawImage(g, 0, 0, W, H);
    this.air = key;
    if (g.width !== w || g.height !== h) [g.width, g.height] = [w, h];
    const gx = g.getContext('2d'),
      im = gx.createImageData(w, h),
      o = im.data,
      tone = between(SKY, n.sun.alt),
      f = this.spot.lat,
      L = n.sid,
      east = [-sin(L), cos(L)],
      north = [-cos(L) * sin(f), -sin(L) * sin(f), cos(f)],
      up = [cos(L) * cos(f), sin(L) * cos(f), sin(f)],
      mz = [sin(n.moon.az) * cos(n.moon.alt), cos(n.moon.az) * cos(n.moon.alt), sin(n.moon.alt)],
      sx = sin(n.sun.az),
      sy = cos(n.sun.az);
    for (let j = 0, i = 0; j < h; j++)
      for (let k = 0; k < w; k++, i += 4) {
        const px = (((k + 0.5) / w) * W - W / 2) / S,
          py = (H / 2 - ((j + 0.5) / h) * H) / S,
          q = px * px + py * py,
          s = 4 / (4 + q),
          cx = px * s,
          cy = py * s,
          cz = (4 - q) / (4 + q),
          a = c[0] * cx + c[3] * cy + c[6] * cz, // east
          b = c[1] * cx + c[4] * cy + c[7] * cz, // north
          z = c[2] * cx + c[5] * cy + c[8] * cz, // up
          low = Math.exp(-Math.max(z, 0) * 4.2),
          flat = Math.hypot(a, b) || 1,
          side = low * Math.max(0, (a * sx + b * sy) / flat) ** 2,
          near = Math.max(0, a * mz[0] + b * mz[1] + z * mz[2]),
          shine = n.moonlight * (0.55 + 0.9 * near ** 14 + 1.5 * near ** 160);
        let milk = 0;
        if (n.dark > 0.02 && z > -0.05) {
          const ex = east[0] * a + north[0] * b + up[0] * z,
            ey = east[1] * a + north[1] * b + up[1] * z,
            ez = north[2] * b + up[2] * z,
            u = (((Math.atan2(ey, ex) / RAD + 360) % 360) / 360) * d.bw,
            v = clamp(((90 - Math.asin(clamp(ez, -1, 1)) / RAD) / 180) * d.bh - 0.5, 0, d.bh - 1.001),
            u0 = u | 0,
            v0 = v | 0,
            fu = u - u0,
            fv = v - v0,
            u1 = (u0 + 1) % d.bw,
            row = v0 * d.bw,
            next = row + d.bw,
            above = d.band[row + (u0 % d.bw)] * (1 - fu) + d.band[row + u1] * fu,
            below = d.band[next + (u0 % d.bw)] * (1 - fu) + d.band[next + u1] * fu;
          milk = ((above * (1 - fv) + below * fv) / 255) * n.dark * clamp(z * 5 + 0.15, 0, 1);
        }
        for (let e = 0; e < 3; e++) {
          const base = tone[e] + (tone[e + 3] - tone[e]) * low,
            warm = base + (tone[e + 6] - base) * side;
          o[i + e] = warm + shine * [20, 28, 46][e] + milk * [92, 98, 116][e];
        }
        o[i + 3] = 255;
      }
    gx.putImageData(im, 0, 0);
    x.drawImage(g, 0, 0, W, H);
  }

  drawFigures(x, n) {
    if (n.sun.alt > -4) return;
    const line = (fig, color, width) => {
      x.strokeStyle = color;
      x.lineWidth = width;
      x.beginPath();
      fig.lines.forEach(l => {
        let last = null;
        l.forEach(p => {
          const q = this.project(this.m, ...p);
          if (q && last) x.lineTo(...q);
          else if (q) x.moveTo(...q);
          last = q;
        });
      });
      x.stroke();
    };
    x.lineJoin = x.lineCap = 'round';
    this.d.figures.forEach(f => !f.own && !this.lit.includes(f.id) && line(f, 'rgba(150,188,228,.3)', 1.2));
    this.d.figures.forEach(f => this.lit.includes(f.id) && line(f, 'rgba(255,211,96,.85)', 2.2));
  }

  drawStars(x, n, beat) {
    const { spin, mag, color, n: count } = this.d,
      { m, W, H } = this,
      size = (95 / this.fov) ** 0.35;
    for (let i = 0; i < count; i++) {
      if (mag[i] > n.faintest) break; // they are sorted: the brightest come first
      const a = spin[i * 3],
        b = spin[i * 3 + 1],
        c = spin[i * 3 + 2],
        q = this.project(m, a, b, c);
      if (!q || q[0] < -9 || q[0] > W + 9 || q[1] < -9 || q[1] > H + 9) continue;
      const r = Math.max(0.6, 2.7 * 10 ** (-0.125 * (mag[i] + 1.4)) * size),
        twinkle = beat && mag[i] < 2.5 ? 0.86 + 0.14 * Math.sin(beat * (3 + (i % 5)) + i * 2.1) : 1;
      x.globalAlpha = clamp((n.faintest - mag[i]) * 0.55 + 0.3, 0, 1) * twinkle;
      x.fillStyle = rgb(color[i]);
      if (r < 0.95) x.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r);
      else {
        x.beginPath();
        x.arc(q[0], q[1], r, 0, 7);
        x.fill();
        if (mag[i] < 1.8) this.halo(x, q, r * 4.2, color[i], 0.24 * x.globalAlpha);
      }
    }
    x.globalAlpha = 1;
  }
  halo(x, [a, b], r, color, strength) {
    const g = x.createRadialGradient(a, b, 0, a, b, r),
      c = color.map(Math.round);
    g.addColorStop(0, `rgba(${c},${strength})`);
    g.addColorStop(1, `rgba(${c},0)`);
    x.fillStyle = g;
    x.fillRect(a - r, b - r, 2 * r, 2 * r);
  }

  // what a camera sees when it stays open: every star draws a piece of a circle
  drawTrails(x, n) {
    const { spin, mag, color, n: count } = this.d,
      steps = Math.max(2, Math.ceil(this.trail * 8)),
      turns = [...Array(steps + 1).keys()].map(k => this.turnTo(n.sid - (k / steps) * this.trail * 15.04));
    x.lineCap = 'round';
    for (let i = 0; i < count && mag[i] < 4.3; i++) {
      let last = null;
      x.beginPath();
      for (const m of turns) {
        const q = this.project(m, spin[i * 3], spin[i * 3 + 1], spin[i * 3 + 2]);
        if (q && last) x.lineTo(...q);
        else if (q) x.moveTo(...q);
        last = q;
      }
      x.globalAlpha = clamp(0.95 - mag[i] * 0.15, 0.2, 0.9);
      x.strokeStyle = rgb(color[i]);
      x.lineWidth = Math.max(0.7, 1.9 - mag[i] * 0.28);
      x.stroke();
    }
    x.globalAlpha = 1;
  }

  drawMoonAndPlanets(x, n) {
    const { m } = this;
    n.planets.forEach(p => {
      const q = this.onSky(p.ra, p.dec, m);
      if (!q || p.mag > n.faintest + 1) return;
      const r = clamp(3.1 - p.mag * 0.55, 2.2, 5);
      this.halo(x, q, r * 4.5, PLANET_COLOR[p.name], 0.3);
      x.fillStyle = rgb(PLANET_COLOR[p.name]);
      x.beginPath();
      x.arc(q[0], q[1], r, 0, 7);
      x.fill();
    });
    const q = this.onSky(n.moon.ra, n.moon.dec, m);
    if (!q) return;
    // the bright side looks to the Sun: find that direction on the picture
    const s = this.onSky(n.sun.ra, n.sun.dec, m),
      step = (() => {
        const v = [n.moon, n.sun].map(p => [cos(p.dec) * cos(p.ra), cos(p.dec) * sin(p.ra), sin(p.dec)]);
        return this.project(m, ...v[0].map((c, k) => c + (v[1][k] - c) * 0.02)) || s || [q[0] + 1, q[1]];
      })(),
      angle = Math.atan2(step[1] - q[1], step[0] - q[0]),
      r = Math.max(9, this.S * 0.26 * RAD * 1), // larger than life, so that its shape shows
      { lit } = n.moon;
    this.halo(x, q, r * 5, [214, 224, 255], 0.3 * lit + 0.04);
    x.save();
    x.translate(...q);
    x.rotate(angle);
    x.fillStyle = 'rgba(58,68,88,.92)';
    x.beginPath();
    x.arc(0, 0, r, 0, 7);
    x.fill();
    x.fillStyle = '#f6f1df';
    x.beginPath();
    x.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
    // the edge of the shadow is half an ellipse: it bends to one side before half moon and to the other after it
    x.ellipse(0, 0, Math.abs(1 - 2 * lit) * r, r, 0, Math.PI / 2, -Math.PI / 2, lit < 0.5);
    x.fill();
    if (lit > 0.4) {
      x.fillStyle = 'rgba(140,140,140,.35)';
      for (const [a, b, c] of [
        [0.28, -0.3, 0.26],
        [0.5, 0.12, 0.17],
        [0.1, 0.24, 0.16],
      ]) {
        x.beginPath();
        x.arc(a * r, b * r, c * r, 0, 7);
        x.fill();
      }
    }
    x.restore();
  }

  drawLand(x, n) {
    const light = clamp((n.sun.alt + 12) / 16, 0, 1),
      { step } = this.d;
    [2, 1, 0].forEach((layer, k) => {
      const l = this.spot.layers[layer],
        [night, day] = LAND[k],
        c = night.map((v, e) => v + (day[e] - v) * light + n.moonlight * [30, 35, 44][e] * (1 - k * 0.2));
      x.fillStyle = rgb(c);
      x.beginPath();
      x.rect(-2, -2, this.W + 4, this.H + 4);
      // the skyline is a closed line around the sky; everything outside of it is ground
      for (let i = 0; i < l.length; i++) {
        const q = this.onGround(i * step, l[i], -0.99995);
        if (!q) continue;
        const a = clamp(q[0], -9e3, 9e3),
          b = clamp(q[1], -9e3, 9e3);
        i ? x.lineTo(a, b) : x.moveTo(a, b);
      }
      x.closePath();
      x.fill('evenodd');
    });
    if (this.spot.falls) this.drawFalls(x, n, light);
  }

  // a waterfall on the wall: the water starts at the skyline, and nearer ground hides its lower part
  drawFalls(x, n, light) {
    const [az, lip, hidden] = this.spot.falls,
      corners = [
        [-0.22, lip],
        [0.22, lip],
        [0.6, hidden],
        [-0.6, hidden],
      ].map(([d, alt]) => this.onGround(az + d, alt));
    if (corners.some(q => !q)) return;
    const c = [204, 222, 240],
      fade = x.createLinearGradient(...corners[0], ...corners[3]),
      a = 0.62 + 0.3 * light + 0.08 * n.moonlight;
    fade.addColorStop(0, `rgba(${c},${a})`);
    fade.addColorStop(1, `rgba(${c},${a * 0.35})`);
    x.fillStyle = fade;
    x.beginPath();
    corners.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q)));
    x.closePath();
    x.fill();
  }

  // ---------- words
  drawWords(x, n) {
    const heads = covered(x.canvas),
      taken = [...heads, ...this.keep()],
      { W, H } = this;
    // writes a word if nothing else stands there
    const put = (text, a, b, { size = 15, color = '#dce8f2', weight = 600, align = 'left', always } = {}) => {
      x.font = `${weight} ${size}px 'Source Sans 3', sans-serif`;
      const w = x.measureText(text).width,
        l = align === 'center' ? a - w / 2 : a;
      if (!always && (l < 4 || l + w > W - 4 || b < size + 2 || b > H - 4)) return;
      const box = [l - 4, b - size, l + w + 4, b + 5];
      if (!always && meets(box, taken)) return;
      taken.push(box);
      x.textAlign = align;
      x.lineWidth = 3.5;
      x.lineJoin = 'round';
      x.strokeStyle = 'rgba(6,10,18,.75)';
      x.strokeText(text, a, b);
      x.fillStyle = color;
      x.fillText(text, a, b);
      x.textAlign = 'left';
    };
    const open = (ra, dec) => {
      const p = above(ra, dec, n.t, this.spot);
      return p.alt > this.ground(p.az) + 0.4;
    };
    if (this.ring) {
      const [ra, dec, text, r = 17] = this.ring,
        q = this.onSky(ra, dec);
      if (q) {
        x.strokeStyle = '#ffd34d';
        x.lineWidth = 2.4;
        x.beginPath();
        x.arc(...q, r, 0, 7);
        x.stroke();
        taken.push([q[0] - r, q[1] - r, q[0] + r, q[1] + r]);
        const gold = { size: 19, color: '#ffd34d', weight: 650, always: true };
        if (text && r) {
          // beside the ring, or below it where the picture ends
          x.font = `650 19px 'Source Sans 3', sans-serif`;
          const w = x.measureText(text).width;
          if (q[0] + r + 7 + w < W - 4) put(text, q[0] + r + 7, q[1] + 6, gold);
          else put(text, clamp(q[0], w / 2 + 6, W - w / 2 - 6), q[1] + r + 24, { ...gold, align: 'center' });
        } else if (text) {
          // the name of a whole constellation stands above it, or below it where there is no room
          const points = this.d.figures
              .filter(f => this.lit.includes(f.id))
              .flatMap(f => f.lines.flat().map(p => this.project(this.m, ...p)))
              .filter(Boolean),
            high = Math.min(...points.map(p => p[1])),
            low = Math.max(...points.map(p => p[1])),
            middle = clamp(points.reduce((s, p) => s + p[0], 0) / points.length, 80, W - 80),
            roof = Math.max(4, ...heads.filter(h => h[0] < middle + 80 && h[2] > middle - 80).map(h => h[3]));
          put(text, middle, high - 40 > roof ? high - 16 : Math.min(low + 30, H - 40), {
            ...gold,
            align: 'center',
          });
        }
      }
    }
    if (this.names && n.sun.alt < 3) {
      if (n.moon.alt > this.ground(n.moon.az)) {
        const q = this.onSky(n.moon.ra, n.moon.dec);
        if (q) put('Moon', q[0] + Math.max(9, this.S * 0.0045) + 7, q[1] + 5, { color: '#f6f1df' });
      }
      n.planets.forEach(p => {
        if (p.mag > n.faintest + 1 || p.alt < this.ground(p.az)) return;
        const q = this.onSky(p.ra, p.dec);
        if (q) put(p.name, q[0] + 10, q[1] + 5, { color: '#ffd9a0', size: 16 });
      });
    }
    if ((this.names || this.show.length) && n.sun.alt < -5) {
      const { mag, spin, names } = this.d,
        limit = Math.min(n.faintest - 0.6, this.fov > 80 ? 1.7 : this.fov > 50 ? 2.3 : 3.2);
      for (let i = 0; i < mag.length && mag[i] < 4; i++) {
        if (!names[i] || !((this.names && mag[i] < limit) || this.show.includes(names[i][0]))) continue;
        const v = [spin[i * 3], spin[i * 3 + 1], spin[i * 3 + 2]],
          q = this.project(this.m, ...v);
        if (!q || !open(Math.atan2(v[1], v[0]) / RAD, Math.asin(v[2]) / RAD)) continue;
        put(names[i][0], q[0] + 7, q[1] - 5, { color: '#dfe8f5' });
      }
      if (this.names && n.dark > 0.3)
        CLOUDS.forEach(([name, ra, dec]) => {
          const q = this.onSky(ra, dec);
          if (!q || !open(ra, dec)) return;
          this.halo(x, q, 11, [190, 205, 235], 0.5);
          put(name, q[0] + 9, q[1] + 16, { color: '#b7c8e6' });
        });
    }
    if (this.names && this.lines && n.sun.alt < -8)
      this.d.figures.forEach(f => {
        const gold = this.lit.includes(f.id);
        if (f.own || f.name === this.ring?.[2] || !open(...f.at)) return;
        const q = this.onSky(...f.at);
        if (q)
          put(f.name, ...q, {
            size: gold ? 18 : 15,
            color: gold ? '#ffd34d' : '#8fb0d4',
            align: 'center',
            weight: gold ? 650 : 500,
          });
      });
    if (this.marks)
      this.spot.marks.forEach(([name, az, alt]) => {
        const q = this.onGround(az, alt);
        if (!q || (this.marks !== true && !this.marks.includes(name))) return;
        x.strokeStyle = 'rgba(214,228,226,.6)';
        x.lineWidth = 1.2;
        x.beginPath();
        x.moveTo(q[0], q[1] + 3);
        x.lineTo(q[0], q[1] + 15);
        x.stroke();
        // the falls hang below their label point, so their name goes beside them
        const beside = name === 'Yosemite Falls' && this.spot.falls;
        put(name, q[0] + (beside ? 9 : 0), q[1] + 31, {
          align: beside ? 'left' : 'center',
          color: '#c3d3cf',
          weight: 500,
        });
      });
    // where north, east, south and west are, below the skyline
    if (!this.compass) return;
    [
      ['North', 0],
      ['Northeast', 45],
      ['East', 90],
      ['Southeast', 135],
      ['South', 180],
      ['Southwest', 225],
      ['West', 270],
      ['Northwest', 315],
    ].forEach(([name, az]) => {
      const q = this.onGround(az, -3);
      if (q && q[0] > 0 && q[0] < W)
        put(name, q[0], Math.min(q[1] + 8, H - 9), { align: 'center', color: '#ffd98a', size: 17 });
    });
  }

  // what stands at a point of the picture
  pick(a, b, reach = 18) {
    const n = this.look(),
      found = [],
      add = (q, what) => {
        if (!q) return;
        const far = Math.hypot(q[0] - a, q[1] - b);
        if (far < reach) found.push([far - (what.head || 0), what]);
      };
    if (n.moon.alt > 0) add(this.onSky(n.moon.ra, n.moon.dec), { kind: 'moon', head: 14, ...n.moon });
    n.planets.forEach(
      p => p.alt > 0 && p.mag < n.faintest + 1 && add(this.onSky(p.ra, p.dec), { kind: 'planet', head: 8, ...p }),
    );
    const { spin, mag, names } = this.d;
    for (let i = 0; i < mag.length && mag[i] < n.faintest; i++)
      if (names[i])
        add(this.project(this.m, spin[i * 3], spin[i * 3 + 1], spin[i * 3 + 2]), {
          kind: 'star',
          head: 3 - mag[i],
          name: names[i][0],
          far: names[i][1],
          mag: mag[i],
          ra: Math.atan2(spin[i * 3 + 1], spin[i * 3]) / RAD,
          dec: Math.asin(spin[i * 3 + 2]) / RAD,
        });
    if (n.dark > 0.3)
      CLOUDS.forEach(([name, ra, dec, far, text]) =>
        add(this.onSky(ra, dec), { kind: 'cloud', name, ra, dec, far, text }),
      );
    found.sort((p, q) => p[0] - q[0]);
    const best = found.length ? found[0][1] : null;
    if (!best) return null;
    const up = above(best.ra, best.dec, n.t, this.spot);
    return up.alt > this.ground(up.az) ? best : null;
  }
}
