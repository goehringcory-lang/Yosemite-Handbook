// The cut through the ground: ocean, sinking plate, volcanoes, magma and granite, then erosion and tilt.
// Places are in kilometers. x runs from the ocean in the west to the desert in the east, z runs down from sea level.
import { Lava, Lens } from './lava.js';
import { meets } from '../kit.js';
import { time, at, clamp, smooth, mix, follow } from './story.js';

const TRENCH = 96,
  HINGE = 176, // the west edge of the block that tilts later
  CREST = 286, // its east edge, where the faults are
  MILE = 1.609344;
const wave = (x, seed) =>
  Math.sin(x * 0.71 + seed) * 0.5 +
  Math.sin(x * 1.63 + seed * 2.1) * 0.28 +
  Math.sin(x * 3.7 + seed * 0.7) * 0.14 +
  Math.sin(x * 8.3 + seed) * 0.08;

// ---------- the granites. Each batch: place, size, and the age at which it arrives, in millions of years
const ring = (n, rx, rz, r, from, to, turn) =>
  Array.from({ length: n }, (_, i) => {
    const a = turn + i * 2.4;
    return { a, rx, rz, r: r * (0.92 + 0.16 * ((i * 0.618) % 1)), at: from + ((to - from) * i) / Math.max(1, n - 1) };
  });
const HEART = [259.5, 9.8]; // the middle of the Tuolumne rocks
const spot = (x, z, r, at) => ({ x, z, r, at });
export const GRANITES = [
  {
    name: 'Older granites',
    color: [150, 134, 108],
    keep: 3,
    batches: [
      spot(270, 13, 2.6, 205),
      spot(275.5, 10.4, 2.4, 190),
      spot(224.5, 13, 2.4, 168),
      spot(279, 13.4, 2.6, 152),
      spot(272.4, 8.4, 1.8, 146),
    ],
  },
  {
    name: 'Foothill granites',
    color: [184, 166, 128],
    keep: 2.6,
    batches: [
      spot(230.6, 9.4, 2.5, 121),
      spot(234.4, 12, 2.9, 118),
      spot(229.4, 13.4, 2.6, 114.5),
      spot(233.4, 7.4, 2.1, 111),
      spot(236.6, 9.6, 2.2, 107.5),
    ],
    label: [232.4, 12.6, 120],
  },
  {
    name: 'El Capitan Granite',
    color: [217, 206, 186],
    keep: 2,
    batches: [
      spot(241.2, 8.4, 2.3, 106.6),
      spot(243.8, 10.8, 2.5, 106),
      spot(241.4, 12.6, 2.3, 105.3),
      spot(245, 8, 1.9, 104.6),
    ],
    label: [242.8, 10, 106.2],
  },
  {
    name: '',
    color: [170, 160, 148],
    keep: 2,
    batches: [spot(247, 13.2, 2.1, 101.5), spot(248.4, 10, 1.7, 99.4)],
  },
  {
    name: 'Kuna Crest',
    color: [112, 122, 134],
    keep: 1.3,
    heart: true,
    batches: ring(9, 9.2, 4.1, 2.5, 95.2, 93.2, 0.4),
    label: [251.6, 6.7, 95],
  },
  {
    name: 'Half Dome',
    color: [161, 167, 172],
    keep: 1.3,
    heart: true,
    batches: ring(9, 5.4, 2.5, 2.35, 92.8, 88.8, 1.3),
    label: [254.6, 9, 92.4],
  },
  {
    name: 'Cathedral Peak',
    color: [212, 186, 170],
    keep: 1.2,
    heart: true,
    batches: ring(6, 2.5, 1.2, 1.95, 88.3, 86.4, 0.2),
    label: [259.6, 11.4, 88],
  },
  {
    name: 'Johnson',
    color: [233, 221, 206],
    keep: 1.1,
    heart: true,
    batches: ring(1, 0, 0, 1.35, 85.4, 85.4, 0),
    label: [259.6, 9.4, 85.3, 18], // the last number: how many pixels higher on a phone, where the names stand close
  },
];
// what a later batch does to the ones that are already there: it heats them, more when it is close
const ALL = GRANITES.flatMap(g => g.batches.map(b => Object.assign(b, { keep: g.keep, heart: g.heart })));
const home = b => (b.heart ? [HEART[0] + b.rx * Math.cos(b.a), HEART[1] + b.rz * Math.sin(b.a)] : [b.x, b.z]);
ALL.forEach(b => {
  const [x, z] = home(b);
  b.later = ALL.filter(q => q.at <= b.at).map(q => {
    const [u, v] = home(q);
    return [q.at, q.keep, q === b ? 1 : 0.7 * Math.exp(-((u - x) ** 2 + (v - z) ** 2) / 26)];
  });
});
const heatOf = (b, ago) =>
  Math.min(
    1.05,
    b.later.reduce((s, [at, keep, share]) => (ago > at ? s : s + share * Math.exp(-(at - ago) / keep)), 0),
  );

// ---------- everything that depends on the point p in the film
const VIEW = {
  x: [
    [at('plate', 0.78), 205],
    [at('first', 0.2), 251],
    [at('repeat', 0.97), 251],
    [at('quiet', 0.3), 222],
    [at('quiet', 0.68), 222],
    [at('worn', 0.12), 251],
    [at('worn', 0.9), 251],
    [at('tilt', 0.3), 238],
    [at('tilt', 0.72), 238],
    [at('river', 0.1), 250],
  ].map(([p, v]) => [p, v === 251 ? 249.8 : v]),
  wide: [
    [at('plate', 0.78), 400],
    [at('first', 0.2), 47],
    [at('repeat', 0.97), 47],
    [at('quiet', 0.3), 380],
    [at('quiet', 0.68), 380],
    [at('worn', 0.12), 47],
    [at('worn', 0.9), 47],
    [at('tilt', 0.3), 150],
    [at('tilt', 0.72), 150],
    [at('river', 0.1), 30],
  ],
  sky: [
    [at('plate', 0.78), 0.25],
    [at('first', 0.2), 0.27],
    [at('repeat', 0.97), 0.27],
    [at('quiet', 0.3), 0.25],
    [at('quiet', 0.68), 0.25],
    [at('worn', 0.12), 0.34],
    [at('worn', 0.5), 0.5],
    [at('worn', 0.9), 0.52],
    [at('tilt', 0.3), 0.5],
    [at('tilt', 0.72), 0.5],
    [at('river', 0.1), 0.5],
  ],
};
const logFollow = (keys, p) =>
  Math.exp(
    follow(
      keys.map(([a, b]) => [a, Math.log(b)]),
      p,
    ),
  );

export class Section {
  constructor() {
    this.lava = new Lava();
    this.lens = new Lens();
    this.covered = false; // true while something lies over the lower part of the picture
    this.over = []; // boxes that names stay out of: the headline, the buttons
  }
  // p: the point in the film. beat: seconds since the scene opened, for everything that never stops moving
  draw(x, W, H, p, beat) {
    const ago = time(p),
      gone = (a, b) => clamp((a - ago) / (a - b)), // from 0 at age a to 1 at age b
      wide = Math.max(logFollow(VIEW.wide, p) * (W < 560 ? 0.62 : 1), 14),
      s = {
        ago,
        gone,
        p,
        beat,
        W,
        H,
        wide,
        scale: W / wide,
        left: follow(VIEW.x, p) - wide / 2,
        sea: H * follow(VIEW.sky, p),
        tall: mix(1.6, 5, smooth(Math.log(50), Math.log(300), Math.log(wide))),
        close: 1 - smooth(Math.log(60), Math.log(150), Math.log(wide)), // 1 when the magma fills the picture
        dive: smooth(0, 1, gone(219, 186)),
        flat: smooth(0, 1, gone(83, 67)),
        worn: smooth(0, 1, gone(80, 14)), // how much of the rock on top is gone
        tilt: smooth(0, 1, gone(10, 5)),
      };
    s.removed = s.worn * 8.6;
    s.lift = q =>
      s.removed +
      s.tilt * 2.9 * clamp((q - HINGE) / (CREST - HINGE)) * (q > CREST ? 0 : 1) -
      (q > CREST ? s.tilt * 1.6 : 0);
    s.X = q => (q - s.left) * s.scale;
    s.Z = z => s.sea + z * s.scale; // depth
    s.wet = mix(1, 2.2, 1 - s.close);
    s.up = h => s.sea - h * s.scale * (h < 0 ? s.wet : s.tall); // height of the land, drawn too tall so that it can be seen
    this.magma(s);
    this.sky(x, s);
    this.ground(x, s);
    this.water(x, s);
    this.names(x, s);
    return s;
  }

  // ---------- the surface of the land, in kilometers above the sea
  surface(q, s, back = 0) {
    const active = s.gone(214, 190) * (1 - s.gone(84, 78)),
      cones = [
        [226, 9, 0.8],
        [243, 11, 1],
        [258, 13, 1.12],
        [274, 10, 0.9],
      ],
      trench = -3.4 * s.dive * (1 - s.flat * 0.6) * Math.exp(-(((q - TRENCH) / 9) ** 2));
    let h = mix(-4.3, 0.1, smooth(TRENCH + 4, 160, q)) + trench;
    if (q > 150) {
      const land = smooth(150, 205, q),
        plateau = mix(0.15, 1.5, s.gone(215, 150)) * smooth(196, 232, q),
        old = 1 - s.worn;
      h += land * (plateau * mix(0.45, 1, old) + 0.13 * wave(q * 1.4 + back * 40, 3 + back * 5) * mix(1.6, 1, old));
      if (back < 2)
        cones.forEach(([c, r, size], i) => {
          const u = Math.abs(q - c - back * 7.5) / (r * (1 + 0.12 * back)),
            grown =
              s.gone(214 - i * 7, 176 - i * 7) *
              (0.86 + 0.14 * Math.sin(s.ago * 0.35 + i * 2)) *
              (1 - s.gone(82 - i, 48));
          if (u < 1)
            h += size * 2.7 * grown * ((1 - u) ** 1.35 - (u < 0.09 && active > 0.2 ? 0.075 * (1 - u / 0.09) : 0));
        });
    }
    if (s.tilt)
      h +=
        s.tilt *
        (q <= CREST
          ? 2.5 * clamp((q - HINGE) / (CREST - HINGE)) ** 1.15
          : -0.2 + 0.25 * smooth(CREST + 6, CREST + 40, q));
    return h;
  }
  outline(s, back = 0, step = 3) {
    const o = [];
    for (let i = -step; i <= s.W + step; i += step)
      o.push([i, s.up(this.surface(s.left + i / s.scale, s, back)) - back * (6 + 8 * s.close)]);
    return o;
  }

  // ---------- drops of magma and granite, painted small and enlarged later
  magma(s) {
    const { ago, beat } = s,
      layers = [];
    let heat = 0,
      cx = 0,
      cz = 0,
      hottest = null;
    GRANITES.forEach(g => {
      const drops = [];
      g.batches.forEach((b, i) => {
        if (ago > b.at) return;
        const age = b.at - ago,
          grown = 1 - (1 - clamp(age / (b.keep * 0.45))) ** 3,
          hot = heatOf(b, ago),
          push = b.heart ? mix(0.3, 1, clamp(age / Math.max(0.4, b.at - 85)) ** 0.75) : 1,
          spot = b.heart
            ? [HEART[0] + b.rx * push * Math.cos(b.a), HEART[1] + b.rz * push * Math.sin(b.a)]
            : [b.x, b.z],
          stir = clamp(hot - 0.2) * 0.34;
        const d = {
          x: spot[0] + stir * Math.sin(beat * 0.9 + i * 2.1),
          z: spot[1] + 4.5 * (1 - grown) + stir * Math.cos(beat * 0.8 + i * 1.7),
          r: b.r * (0.35 + 0.65 * grown) * (1 + 0.06 * clamp(hot) * Math.sin(beat * 1.6 + i)),
          heat: hot,
        };
        drops.push(d);
        if (hot > 0.3) {
          heat += hot;
          cx += d.x * hot;
          cz += d.z * hot;
          hottest = drops;
        }
      });
      if (drops.length) layers.push({ color: g.color, drops });
    });
    s.heat = clamp(heat / 2.4);
    s.center = heat ? [cx / heat, cz / heat] : HEART;
    const extra = [];
    if (s.close > 0.05 && s.heat > 0.05) {
      const [x, z] = s.center;
      // hot drops rise through the middle and sink again at the sides
      for (let i = 0; i < 12; i++) {
        const k = (beat * 0.055 * (1 + (i % 3) * 0.22) + i / 12) % 1,
          side = i % 2 ? 1 : -1,
          up = Math.sin(k * Math.PI),
          turn = smooth(0.42, 0.95, k);
        extra.push({
          x: x + side * (0.5 + 3.6 * turn) + 0.5 * Math.sin(beat * 0.7 + i * 1.9),
          z: z + 2.6 - 5.4 * up,
          r: (0.62 + 0.36 * ((i * 0.37) % 1)) * s.heat * smooth(0, 0.08, k) * smooth(1, 0.9, k),
          heat: mix(1.05, 0.62, turn),
        });
      }
      // and fresh magma keeps coming from below
      for (let i = 0; i < 10; i++) {
        const k = (beat * 0.085 + i / 10) % 1;
        extra.push({
          x: x + 0.9 * Math.sin(k * 7 + i) * (1 - k),
          z: mix(27, z + 1.5, k ** 0.9),
          r: (1.15 - 0.35 * k) * (0.75 + 0.35 * ((i * 0.53) % 1)) * smooth(0.02, 0.3, s.heat),
          heat: 1.02,
        });
      }
      // a little goes on up to the volcanoes
      const vent = [226, 243, 258, 274].reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
      for (let i = 0; i < 17; i++) {
        const k = (beat * 0.13 + i / 17) % 1;
        extra.push({
          x: mix(x, vent, smooth(0, 0.8, k)) + 0.12 * Math.sin(i * 3 + k * 9),
          z: mix(z - 2.6, -2.2, k),
          r: 0.36 * s.heat,
          heat: 0.98,
        });
      }
    }
    if (s.close < 0.95) {
      // the wide view: drops leave the wedge above the plate and climb to the volcanoes
      const on = s.gone(206, 180) * (1 - s.gone(85, 80)) * (1 - s.close);
      for (let i = 0; i < 26 && on > 0.02; i++) {
        const k = (beat * 0.035 * (1 + (i % 4) * 0.12) + i / 26) % 1,
          to = [226, 243, 258, 274][i % 4];
        extra.push({
          x: mix(262 + ((i * 7.3) % 26) - 10, to, smooth(0.1, 0.8, k)) + 1.6 * Math.sin(k * 11 + i),
          z: mix(104 + ((i * 5.1) % 12) - (262 - to) * 0.2, 5, k ** 0.86),
          r: mix(5.2, 1.7, k) * on * smooth(0, 0.1, k) * smooth(1, 0.94, k) * (0.8 + 0.4 * ((i * 0.41) % 1)),
          heat: mix(0.66, 1, k),
        });
      }
    }
    if (extra.length)
      (hottest
        ? layers.find(l => l.drops === hottest).drops
        : (layers.push({ color: [150, 134, 108], drops: [] }), layers.at(-1).drops)
      ).push(...extra);
    const small = Math.min(1, 330 / s.W);
    this.lava.paint(layers, {
      width: Math.round(s.W * small),
      height: Math.round(s.H * small),
      left: s.left,
      top: -s.sea / s.scale,
      scale: s.scale * small,
      lift: s.lift,
    });
  }

  // ---------- sky, far mountains, smoke
  sky(x, s) {
    const g = x.createLinearGradient(0, 0, 0, s.sea * 1.05),
      dusk = s.heat * s.close;
    g.addColorStop(0, `rgb(${mix(96, 74, dusk)},${mix(140, 96, dusk)},${mix(176, 128, dusk)})`);
    g.addColorStop(1, `rgb(${mix(226, 240, dusk)},${mix(226, 196, dusk)},${mix(208, 158, dusk)})`);
    x.fillStyle = g;
    x.fillRect(0, 0, s.W, s.H);
    this.ghost(x, s);
    const smoke = s.gone(208, 192) * (1 - s.gone(85, 81));
    [2, 1].forEach(back => {
      const green = s.worn * 0.6;
      x.fillStyle =
        back === 2
          ? `rgb(${mix(158, 150, green)},${mix(160, 170, green)},${mix(158, 150, green)})`
          : `rgb(${mix(124, 108, green)},${mix(122, 138, green)},${mix(116, 104, green)})`;
      x.beginPath();
      x.moveTo(-9, s.H);
      this.outline(s, back, 5).forEach(q => x.lineTo(...q));
      x.lineTo(s.W + 9, s.H);
      x.fill();
    });
    if (smoke > 0.02)
      [226, 243, 258, 274].forEach((c, i) => {
        const a = s.X(c),
          b = s.up(this.surface(c, s)),
          big = s.scale * mix(5, 1.05, s.close);
        if (a < -80 || a > s.W + 80) return;
        for (let k = 0; k < 11; k++) {
          const u = (s.beat * 0.07 + k / 11 + i * 0.23) % 1,
            f = smooth(0, 0.12, u) * (1 - u) * smoke;
          x.globalAlpha = 0.34 * f;
          x.fillStyle = k % 3 ? '#6d655f' : '#a79a8d';
          x.beginPath();
          x.arc(
            a + big * (u * 3.4 + 0.35 * Math.sin(k * 2.4 + u * 5)),
            b - big * (0.3 + u * 3.6),
            big * (0.35 + 1.25 * u),
            0,
            7,
          );
          x.fill();
        }
        x.globalAlpha = 1;
      });
  }

  // the rock that has worn away: the old mountains as a pale shape above the land of the moment
  ghost(x, s) {
    const on = s.close * smooth(0.03, 0.2, s.worn) * (1 - s.gone(15, 10));
    if (on < 0.02) return;
    const old = { ...s, ago: 84, worn: 0, tilt: 0, gone: (a, b) => clamp((a - 84) / (a - b)) },
      line = [];
    for (let i = -4; i <= s.W + 4; i += 4)
      line.push([i, s.up(this.surface(s.left + i / s.scale, old)) - s.removed * s.scale]);
    x.save();
    x.beginPath();
    line.forEach(q => x.lineTo(...q));
    this.outline(s, 0, 4)
      .reverse()
      .forEach(q => x.lineTo(...q));
    x.closePath();
    x.globalAlpha = 0.34 * on;
    x.fillStyle = '#c9b49a';
    x.fill();
    x.globalAlpha = 0.9 * on;
    x.setLineDash([9, 7]);
    x.lineWidth = 2;
    x.strokeStyle = '#5d4c3c';
    x.beginPath();
    line.forEach(q => x.lineTo(...q));
    x.stroke();
    x.restore();
  }

  // ---------- the plate that slides down. at(length, depth): a place along the plate, that far below its upper side
  plate(s) {
    const bend = 105,
      degrees = mix(mix(1, 50, smooth(0, 0.35, s.dive)), 9, s.flat),
      R = bend / ((degrees * Math.PI) / 180),
      floor = 4.4 * s.wet;
    return (l, d) => {
      if (l < 0) return [TRENCH + l, floor + d];
      const a = Math.min(l, bend) / R,
        r = R - d,
        rest = Math.max(0, l - bend);
      return [TRENCH + r * Math.sin(a) + rest * Math.cos(a), floor + R - r * Math.cos(a) + rest * Math.sin(a)];
    };
  }
  ground(x, s) {
    const { X, Z, W, H, close } = s,
      land = this.outline(s);
    x.save();
    x.beginPath();
    x.moveTo(-9, H + 9);
    land.forEach(q => x.lineTo(...q));
    x.lineTo(W + 9, H + 9);
    x.clip();
    // the hot mantle
    const m = x.createLinearGradient(0, Z(0), 0, Z(200));
    m.addColorStop(0, '#7b4a2c');
    m.addColorStop(0.45, '#8d4a25');
    m.addColorStop(1, '#a4521f');
    x.fillStyle = m;
    x.fillRect(0, 0, W, H);
    if (close < 0.98) this.deep(x, s);
    this.crust(x, s);
    this.lava.show(x, W, H, mix(0.4, 0.62, close));
    x.restore();
    // the skin of the land: soil and forest once the mountains are worn down
    x.lineJoin = 'round';
    x.lineWidth = mix(2.5, 5, close);
    x.strokeStyle = `rgb(${mix(96, 92, s.worn)},${mix(84, 112, s.worn)},${mix(70, 62, s.worn)})`;
    x.beginPath();
    land.forEach((q, i) => (s.left + q[0] / s.scale > 152 ? x.lineTo(...q) : x.moveTo(...q)));
    x.stroke();
  }
  // what only the wide views show: the plate, the wedge above it and the root of the continent
  deep(x, s) {
    const { X, Z, W } = s,
      on = this.plate(s),
      to = mix(75, 330, s.dive),
      band = (d0, d1, color) => {
        x.fillStyle = color;
        x.beginPath();
        for (let l = -140; l <= to; l += 5) x.lineTo(...(q => [X(q[0]), Z(q[1])])(on(l, d0)));
        for (let l = to; l >= -140; l -= 5) x.lineTo(...(q => [X(q[0]), Z(q[1])])(on(l, d1)));
        x.fill();
      };
    // slow currents in the mantle
    x.strokeStyle = 'rgba(255,196,120,.055)';
    x.lineWidth = 7;
    for (let i = 0; i < 7; i++) {
      x.beginPath();
      for (let q = 0; q <= 400; q += 12) x.lineTo(X(q), Z(118 + i * 15 + 7 * Math.sin(q * 0.02 + i + s.beat * 0.12)));
      x.stroke();
    }
    // the stiff root of the continent
    x.fillStyle = '#56603f';
    x.beginPath();
    x.moveTo(X(296), Z(40));
    x.quadraticCurveTo(X(300), Z(92), X(345), Z(98));
    x.lineTo(X(430), Z(98));
    x.lineTo(X(430), Z(30));
    x.fill();
    band(0, 52, '#4c5a55');
    band(0, 9, '#26383f');
    // marks on the plate, so that the eye can follow it when the timeline moves
    const slide = s.dive ? (219 - Math.max(66, s.ago)) * 5.5 : 0;
    x.strokeStyle = 'rgba(190,214,214,.55)';
    x.lineWidth = Math.max(1.5, s.scale * 0.9);
    for (let l = -140 + (((slide % 26) + 26) % 26); l < to - 3; l += 26) {
      const a = on(l, 1.5),
        b = on(l, 7.5);
      x.beginPath();
      x.moveTo(X(a[0]), Z(a[1]));
      x.lineTo(X(b[0]), Z(b[1]));
      x.stroke();
    }
    // water leaves the plate
    const wet = s.gone(200, 180) * (1 - s.flat);
    for (let i = 0; i < 34 && wet; i++) {
      const u = (s.beat * 0.06 + i / 34) % 1,
        [a, b] = on(118 + ((i * 37) % 52), 0);
      x.globalAlpha = wet * 0.85 * Math.sin(u * Math.PI);
      x.fillStyle = '#9fdcf2';
      x.beginPath();
      x.arc(X(a + 5 * u), Z(b - 24 * u), Math.max(1.6, s.scale * 0.95), 0, 7);
      x.fill();
    }
    x.globalAlpha = 1;
    // slices of sea floor scraped off against the continent
    const scraped = s.gone(214, 150);
    for (let i = 0; i < 6 * scraped; i++) {
      x.fillStyle = i % 2 ? '#8d8470' : '#756d5e';
      x.beginPath();
      x.moveTo(X(TRENCH + 6 + i * 8), Z(1));
      x.lineTo(X(TRENCH + 15 + i * 8), Z(1));
      x.lineTo(X(TRENCH + 26 + i * 9.5), Z(13 + i * 3.4));
      x.lineTo(X(TRENCH + 15 + i * 9.5), Z(9 + i * 3));
      x.fill();
    }
  }
  crust(x, s) {
    const { X, Z, W, H, close, lift } = s,
      from = Math.max(s.left - 4, 128),
      to = Math.min(s.left + s.wide + 4, 420),
      step = Math.max(0.35, s.wide / 220),
      floor = q => mix(14, 44, smooth(130, 226, q));
    const edge = f => {
      for (let q = from; q <= to; q += step) x.lineTo(X(q), Z(f(q)));
    };
    const back = f => {
      for (let q = to; q >= from; q -= step) x.lineTo(X(q), Z(f(q)));
    };
    const deep = x.createLinearGradient(0, Z(0), 0, Z(44));
    deep.addColorStop(0, '#a08a70');
    deep.addColorStop(0.4, '#8b745c');
    deep.addColorStop(1, '#5b4839');
    x.fillStyle = deep;
    x.beginPath();
    edge(() => -9);
    back(floor);
    x.fill();
    // folded layers of the old sea floor, baked by the magma
    const tones = ['#8f7b67', '#6f6156', '#a08c72', '#7d6b5b', '#5f5650'];
    x.globalAlpha = mix(0.3, 0.92, close);
    const fold = (q, k) => k * 1.25 - 10.6 + 0.95 * Math.sin(q * 0.42 + k * 0.32) + 0.42 * Math.sin(q * 1.05 + k * 0.7);
    for (let k = 0; k < 21; k++) {
      x.fillStyle = tones[(k * 3) % 5];
      x.beginPath();
      edge(q => fold(q, k) - lift(q));
      back(q => fold(q, k + 1) - lift(q));
      x.fill();
    }
    x.globalAlpha = 1;
    const shade = x.createLinearGradient(0, Z(12), 0, Z(27));
    shade.addColorStop(0, 'rgba(74,56,44,0)');
    shade.addColorStop(1, 'rgba(74,56,44,.95)');
    if (close > 0.02) {
      x.fillStyle = shade;
      x.fillRect(0, Z(12), W, H);
    }
    // the faults on the east side
    if (s.tilt > 0.02) {
      x.strokeStyle = `rgba(30,20,14,${0.75 * s.tilt})`;
      x.lineWidth = 3;
      [0, 7].forEach(d => {
        x.beginPath();
        x.moveTo(X(CREST + 0.6 + d), Z(-4));
        x.lineTo(X(CREST + 11 + d), Z(26));
        x.stroke();
      });
    }
  }
  water(x, s) {
    if (s.left > 166) return;
    const y = s.sea,
      right = Math.min(s.W, s.X(161)),
      g = x.createLinearGradient(0, y, 0, y + 9 * s.scale);
    g.addColorStop(0, 'rgba(70,140,168,.86)');
    g.addColorStop(1, 'rgba(24,66,96,.9)');
    x.save();
    x.beginPath();
    x.moveTo(-9, y);
    this.outline(s).forEach(q => q[0] <= right + 6 && x.lineTo(q[0], Math.max(y, q[1])));
    x.lineTo(right, y);
    x.closePath();
    x.fillStyle = g;
    x.fill();
    x.restore();
    x.strokeStyle = 'rgba(232,246,250,.8)';
    x.lineWidth = 1.5;
    x.beginPath();
    for (let i = 0; i <= right; i += 6) x.lineTo(i, y + 1.2 * Math.sin(i * 0.09 + s.beat * 1.6));
    x.stroke();
  }

  // ---------- words on the picture
  names(x, s) {
    const { X, Z, W, H, close, gone } = s,
      small = W < 560,
      ruler = small && close > 0.5 && gone(80, 60) < 1,
      say = (t, a, b, o = {}) => {
        const alpha = o.alpha ?? 1;
        if (alpha < 0.03 || (small && b < 78)) return; // the headline covers this strip on a phone
        x.save();
        x.globalAlpha = alpha;
        x.font = `${o.weight || 650} ${o.size || (small ? 15 : 17)}px 'Source Sans 3',sans-serif`;
        x.textAlign = o.align || 'center';
        const half = x.measureText(t).width / 2;
        if (!o.align) a = clamp(a, half + (ruler ? 62 : 8), W - half - 8);
        const left = a - half * { left: 0, center: 1, right: 2 }[o.align || 'center'];
        if (meets([left - 6, b - 17, left + 2 * half + 6, b + 6], this.over)) {
          x.restore();
          return true;
        }
        x.lineJoin = 'round';
        x.lineWidth = 4;
        x.strokeStyle = o.light ? 'rgba(255,255,255,.7)' : 'rgba(24,15,10,.78)';
        x.strokeText(t, a, b);
        x.fillStyle = o.light ? '#1e1a17' : '#fff';
        x.fillText(t, a, b);
        x.restore();
      };
    // the granite that is arriving, and how clearly its crystals show under the lens
    const newest = GRANITES.findLast(g => g.name && s.ago <= g.batches[0].at),
      magnified =
        smooth(0.7, 1, close) *
        smooth(at('first', 0.25), at('first', 0.42), s.p) *
        (1 - smooth(at('quiet', 0.7), at('quiet', 1), s.p));
    const far = 1 - smooth(0.05, 0.4, close);
    if (far > 0.03 && s.p < at('worn', 0.9)) {
      const q = this.plate(s)(-62, 5),
        deep = Math.min(Z(66), H - 58); // above the button for the ten parts, also in a low window
      // over the water, or in it where the headline hangs low
      if (say('Ocean', X(38), s.sea - 10, { alpha: far, light: true })) say('Ocean', X(38), s.sea + 18, { alpha: far });
      if (s.dive > 0.05) {
        say(small ? 'Farallon Plate' : 'Farallon Plate, sliding east', X(q[0]), Z(q[1] + 24), { alpha: far });
        // on a phone the last label of this view needs the same place
        say(small ? 'North America' : 'North American Plate', X(small ? 300 : 348), deep, {
          alpha: far * gone(214, 200) * (small ? 1 - gone(84, 80) : 1),
        });
        say('Volcanoes', X(250), s.up(5.7), { alpha: far * gone(196, 180) * (1 - gone(84, 80)), light: true });
        say(small ? 'Rock melts here' : 'Rock melts here and rises', X(small ? 268 : 316), Z(116), {
          alpha: far * gone(196, 176) * (1 - gone(84, 80)),
        });
        say('Water leaves the plate', X(152), Z(112), {
          alpha: far * gone(190, 170) * (1 - gone(84, 80)) * (small ? 0 : 1),
        });
        say('The plate slides in at a flatter angle', X(236), deep, { alpha: far * gone(80, 70) });
      }
    }
    if (s.tilt > 0.02 && s.p < at('river', 0.15)) {
      const f = smooth(at('tilt', 0), at('tilt', 0.25), s.p) * (1 - smooth(at('tilt', 0.78), at('tilt', 0.97), s.p));
      say('Central Valley', X(small ? 206 : 182), s.sea + 30, { alpha: f });
      say('Sierra crest', X(CREST - 6), s.up(this.surface(CREST - 1, s)) - 14, { alpha: f, light: true });
      say(small ? 'Faults' : 'Faults drop the desert side', X(CREST + 14), Z(9), { alpha: f });
      say('Granite', X(256), Z(3.5 - s.tilt), { alpha: f });
    }
    if (close > 0.5) {
      const f = smooth(0.5, 1, close) * (1 - smooth(at('worn', 0.9), at('tilt', 0.12), s.p));
      GRANITES.forEach(g => {
        if (!g.label || s.ago > g.label[2]) return;
        const y = Z(g.label[1] - s.lift(g.label[0])) - (small ? g.label[3] || 0 : 0);
        if (y > s.sea + 14 && y < H - 14)
          say(g.name, X(g.label[0]), y, { alpha: f * clamp((g.label[2] - s.ago) / 0.7), size: small ? 15 : 16 });
      });
      // a ruler of depth, in miles
      const r = f * (1 - s.gone(80, 60));
      if (r > 0.03) {
        const a = small ? 10 : 18;
        x.globalAlpha = r;
        x.strokeStyle = 'rgba(255,255,255,.85)';
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(a, Z(0));
        x.lineTo(a, Math.min(H, Z(10 * MILE)));
        [0, 3, 6, 10].forEach(m => {
          x.moveTo(a, Z(m * MILE));
          x.lineTo(a + 9, Z(m * MILE));
        });
        x.stroke();
        x.globalAlpha = 1;
        [3, 6, 10].forEach(m => {
          const y = Z(m * MILE) + 5;
          if (y < H - 6)
            say(small ? `${m} mi` : m === 3 ? '3 miles down' : `${m} miles`, a + 14, y, {
              alpha: r,
              align: 'left',
              size: 15,
            });
        });
      }
      const w = f * s.gone(68, 50) * (1 - s.gone(15, 10));
      say(
        small ? 'All this wore away' : 'All of this rock has worn away',
        X(251),
        s.up(1.4) - s.removed * s.scale * 0.5,
        {
          alpha: w,
          light: true,
        },
      );
    }
    // crystals under a lens, from the oldest batch of the granite that is arriving: it cools, and each new batch warms it
    if (magnified > 0.02 && newest && H > 250 && !this.covered) {
      // at the top on the right, or on a phone in the corner below, where there is nothing else
      const r = small ? 37 : clamp(Math.min(W, H) * 0.13, 40, 74),
        a = small ? r + 12 : W - r - 16,
        b = small ? H - r - 12 : r + 14,
        hot = clamp(heatOf(newest.batches[0], s.ago)),
        c = this.lens.draw(clamp(1.1 - hot, 0.1, 1), hot),
        state = hot > 0.72 ? 'mostly melt' : hot > 0.2 ? 'crystals grow' : 'solid rock';
      x.save();
      x.globalAlpha = magnified;
      x.beginPath();
      x.arc(a, b, r, 0, 7);
      x.save();
      x.clip();
      x.imageSmoothingEnabled = true;
      x.drawImage(c, a - r, b - r, 2 * r, 2 * r);
      x.restore();
      x.lineWidth = small ? 4 : 5;
      x.strokeStyle = '#f4efe4';
      x.stroke();
      x.restore();
      if (small) {
        say(newest.name, a + r + 11, b - 3, { alpha: magnified, align: 'left' });
        say(state, a + r + 11, b + 16, { alpha: magnified, align: 'left' });
      } else say(`${newest.name}: ${state}`, W - 14, b + r + 21, { alpha: magnified, size: 15, align: 'right' });
    }
  }
}
