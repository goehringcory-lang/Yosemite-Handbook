// The pictures on the tiles of the Astronomy wall: each page's own corner of the real sky.
import { H } from '../chart.js';
import { rng } from '../kit.js';
import { sky } from '../night/dome.js';
import { at, moment, sidereal } from '../night/ephemeris.js';
import * as V from './view.js';

const { vec, radec, dot, starSize, rgb, moonDisc } = V;
const W = 720,
  Hh = 480;
const norm = v => v.map(q => q / Math.hypot(...v)),
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dotp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// a flat view as seen from the ground, east on the left and north up
function view(ra, dec, fov, cy = 0.4) {
  const c = vec(ra, dec),
    east = norm(cross([0, 0, 1], c)),
    north = cross(c, east),
    s = W / 2 / Math.tan((fov / 2) * V.RAD);
  const at1 = p => {
    const z = dotp(p, c);
    if (z < 0.3) return null;
    return [W / 2 - (dotp(p, east) / z) * s, Hh * cy - (dotp(p, north) / z) * s];
  };
  return { c, east, north, s, cy, at: at1, sky: (a, d) => at1(vec(a, d)) };
}

function ground(x) {
  x.fillStyle = '#0b1424';
  x.fillRect(0, 0, W, Hh);
}
// the Milky Way, worked out on a small picture and drawn large
function river(x, d, v) {
  const n = 180,
    m = 120,
    small = document.createElement('canvas');
  small.width = n;
  small.height = m;
  const g = small.getContext('2d'),
    img = g.createImageData(n, m),
    o = img.data;
  for (let j = 0, i = 0; j < m; j++)
    for (let k = 0; k < n; k++, i += 4) {
      const u = (((k + 0.5) * W) / n - W / 2) / v.s,
        w = (((j + 0.5) * Hh) / m - Hh * v.cy) / v.s,
        p = norm(v.c.map((q, t) => q - u * v.east[t] - w * v.north[t])),
        [ra, dec] = radec(p),
        a = Math.floor((ra / 360) * d.bw) % d.bw,
        b = Math.min(d.bh - 1, Math.floor(((90 - dec) / 180) * d.bh)),
        l = d.band[b * d.bw + a] / 255;
      o[i] = 150;
      o[i + 1] = 168;
      o[i + 2] = 208;
      o[i + 3] = Math.min(255, l * 190);
    }
  g.putImageData(img, 0, 0);
  x.imageSmoothingEnabled = true;
  x.drawImage(small, 0, 0, W, Hh);
}
function stars(x, d, v, limit = 5.4, k = 1.5) {
  for (let i = 0; i < d.n && d.mag[i] < limit; i++) {
    const q = v.at(d.spin.subarray(i * 3, i * 3 + 3));
    if (!q || q[0] < -8 || q[0] > W + 8 || q[1] < -8 || q[1] > Hh + 8) continue;
    dot(x, ...q, starSize(d.mag[i], k), d.color[i], d.mag[i] < 2 ? 4 : 0);
  }
}
function lines(x, d, v, ids, color = 'rgba(143,212,255,.55)', width = 2) {
  x.strokeStyle = color;
  x.lineWidth = width;
  x.lineCap = x.lineJoin = 'round';
  ids.forEach(id => {
    const f = d.figures.find(q => q.id === id);
    if (!f) return;
    f.lines.forEach(line => {
      x.beginPath();
      let pen = false;
      line.forEach(p => {
        const q = v.at(p);
        if (!q) return (pen = false);
        pen ? x.lineTo(...q) : x.moveTo(...q);
        pen = true;
      });
      x.stroke();
    });
  });
}
const chart = (ra, dec, fov, figs, o = {}) => (x, d) => {
  const v = view(ra, dec, fov, o.cy);
  ground(x);
  if (o.milky) river(x, d, v);
  figs.forEach(([ids, color, width]) => lines(x, d, v, ids, color, width));
  stars(x, d, v, o.limit, o.k);
  if (o.more) o.more(x, d, v);
};
const GOLD = 'rgba(255,211,77,.85)';

const DRAW = {
  // the whole sky of a July evening
  skyseasons(x, d) {
    ground(x);
    const lat = 37.748,
      lst = sidereal(moment(at(V.YEAR, 6, 15, 22)), -119.591),
      z = vec(lst, lat),
      east = norm(cross([0, 0, 1], z)),
      north = cross(z, east),
      R = 196,
      cx = W / 2,
      cy = 206;
    const put = p => {
      const c = dotp(p, z);
      if (c < -0.02) return null;
      const e = dotp(p, east),
        n = dotp(p, north),
        h = Math.hypot(e, n) || 1,
        r = R * Math.tan(Math.acos(Math.min(1, c)) / 2);
      return [cx - (e / h) * r, cy - (n / h) * r]; // north up, east left: lying down, head to the north
    };
    x.fillStyle = '#111e36';
    x.beginPath();
    x.arc(cx, cy, R, 0, 7);
    x.fill();
    lines(x, d, { at: put }, d.figures.map(f => f.id).filter(id => !['triangle', 'teapot', 'dipper'].includes(id)), 'rgba(143,212,255,.28)', 1.3);
    lines(x, d, { at: put }, ['dipper', 'triangle'], GOLD, 2.4);
    for (let i = 0; i < d.n && d.mag[i] < 4.6; i++) {
      const q = put(d.spin.subarray(i * 3, i * 3 + 3));
      if (q) dot(x, ...q, starSize(d.mag[i], 1.25), d.color[i], d.mag[i] < 1.5 ? 4 : 0);
    }
    x.strokeStyle = 'rgba(167,184,204,.8)';
    x.lineWidth = 3;
    x.beginPath();
    x.arc(cx, cy, R, 0, 7);
    x.stroke();
  },
  skynorth: chart(190, 72, 66, [[['UMa'], 'rgba(143,212,255,.3)', 1.5], [['dipper'], GOLD, 3], [['UMi'], 'rgba(143,212,255,.8)', 2.2]], { cy: 0.4 }),
  skyspring: chart(208, 26, 92, [[['Boo', 'Vir', 'CrB', 'Leo'], 'rgba(143,212,255,.55)', 2], [['dipper'], GOLD, 2.6]], {
    cy: 0.42,
    k: 1.6,
    more(x, d, v) {
      const n = V.named(d),
        path = [n.Alioth, n.Mizar, n.Alkaid, n.Arcturus, n.Spica].map(s => vec(s[0], s[1]));
      x.setLineDash([9, 9]);
      x.strokeStyle = GOLD;
      x.lineWidth = 2.6;
      x.beginPath();
      path.forEach((p, i) => {
        if (i < 3) return i ? x.lineTo(...v.at(p)) : x.moveTo(...v.at(p));
        V.arc(path[i - 1], p, 16).forEach(q => x.lineTo(...v.at(q)));
      });
      x.stroke();
      x.setLineDash([]);
    },
  }),
  skysummer: chart(293, 27, 68, [[['Lyr', 'Cyg', 'Aql'], 'rgba(143,212,255,.55)', 1.8], [['triangle'], GOLD, 2.8]], { milky: true, cy: 0.42 }),
  skydraco: chart(262, 66, 58, [[['UMi'], 'rgba(143,212,255,.35)', 1.5], [['Dra'], GOLD, 3]], { cy: 0.42 }),
  skyfall: chart(8, 44, 66, [[['And', 'Peg'], 'rgba(143,212,255,.55)', 1.8], [['Cas'], GOLD, 3]], {
    milky: true,
    cy: 0.42,
    more(x, d, v) {
      const q = v.sky(10.68, 41.27);
      x.save();
      x.translate(...q);
      x.rotate(-0.6);
      x.scale(1, 0.36);
      const g = x.createRadialGradient(0, 0, 0, 0, 0, 38);
      g.addColorStop(0, 'rgba(255,240,215,.95)');
      g.addColorStop(1, 'rgba(190,205,245,0)');
      x.fillStyle = g;
      x.fillRect(-40, -40, 80, 80);
      x.restore();
    },
  }),
  skymeteors: chart(52, 46, 84, [], {
    milky: true,
    cy: 0.42,
    limit: 5,
    more(x, d, v) {
      const from = v.sky(48, 58),
        R = rng(17);
      x.lineCap = 'round';
      for (let i = 0; i < 17; i++) {
        const th = R() * 2 * Math.PI,
          a = 50 + R() * 190,
          b = a + 34 + R() * 110,
          p = [from[0] + Math.cos(th) * a, from[1] + Math.sin(th) * a],
          q = [from[0] + Math.cos(th) * b, from[1] + Math.sin(th) * b],
          g = x.createLinearGradient(...p, ...q);
        g.addColorStop(0, 'rgba(255,240,200,0)');
        g.addColorStop(1, 'rgba(255,248,225,.95)');
        x.strokeStyle = g;
        x.lineWidth = 1.5 + R() * 2.6;
        x.beginPath();
        x.moveTo(...p);
        x.lineTo(...q);
        x.stroke();
      }
    },
  }),
  skyplanets: chart(150, 14, 62, [[['Leo'], 'rgba(143,212,255,.45)', 1.8]], {
    cy: 0.4,
    more(x, d, v) {
      moonDisc(x, W * 0.76, 120, 66, 62, 0.27);
      [
        [v.sky(139, 17), 13, [255, 246, 224]],
        [v.sky(156, 9), 8, [255, 150, 105]],
      ].forEach(([q, r, c]) => dot(x, ...q, r, c, 4));
    },
  }),
  skystories: chart(294, 26, 70, [], {
    milky: true,
    cy: 0.42,
    more(x, d, v) {
      const a = v.sky(279.23, 38.78),
        b = v.sky(297.7, 8.87);
      [a, b].forEach((q, i) => dot(x, ...q, 9, i ? [235, 242, 255] : [190, 215, 255], 5));
      // the bridge of magpies across the river
      for (let i = 1; i < 12; i++) {
        const t = i / 12,
          px = a[0] + (b[0] - a[0]) * t + Math.sin(t * Math.PI) * 26,
          py = a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 18,
          s = 9 + 3 * Math.sin(i * 7);
        x.strokeStyle = '#ffe9b0';
        x.lineWidth = 3.4;
        x.lineCap = 'round';
        x.beginPath();
        x.moveTo(px - s, py - s * 0.5);
        x.quadraticCurveTo(px - s * 0.3, py - s * 0.8, px, py);
        x.quadraticCurveTo(px + s * 0.3, py - s * 0.8, px + s, py - s * 0.5);
        x.stroke();
      }
    },
  }),
  // a galaxy like ours, seen at a slant
  skydeep(x) {
    ground(x);
    const R = rng(3),
      cx = W / 2,
      cy = 190;
    for (let i = 0; i < 260; i++) dot(x, R() * W, R() * Hh, 0.5 + R() * 1.2, [150, 165, 195]);
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, 250);
    g.addColorStop(0, 'rgba(255,225,170,.5)');
    g.addColorStop(0.35, 'rgba(150,170,230,.16)');
    g.addColorStop(1, 'rgba(150,170,230,0)');
    x.save();
    x.translate(cx, cy);
    x.rotate(-0.28);
    x.scale(1, 0.46);
    x.translate(-cx, -cy);
    x.fillStyle = g;
    x.fillRect(cx - 260, cy - 260, 520, 520);
    for (let i = 0; i < 2600; i++) {
      const t = R() * 4.6,
        arm = i % 2 ? 0 : Math.PI,
        r = 16 + t * 52 + (R() - 0.5) * 26,
        th = t * 1.2 + arm + (R() - 0.5) * 0.5;
      dot(x, cx + r * Math.cos(th), cy + r * Math.sin(th), 0.7 + R() * 2, i % 9 ? [186, 204, 246] : [255, 170, 190]);
    }
    x.restore();
    dot(x, cx, cy, 14, [255, 232, 190], 5);
  },
  // people lying under the sky, and one green beam
  skyprogram: chart(280, 20, 90, [[['Lyr', 'Aql', 'Cyg'], 'rgba(143,212,255,.3)', 1.4]], {
    milky: true,
    cy: 0.36,
    more(x, d, v) {
      const star = v.sky(279.23, 38.78);
      x.fillStyle = '#05080d';
      x.beginPath();
      x.moveTo(0, Hh);
      x.lineTo(0, 300);
      [
        [60, 262],
        [130, 292],
        [210, 246],
        [290, 284],
        [380, 268],
        [470, 298],
        [560, 240],
        [650, 280],
        [720, 256],
      ].forEach(p => x.lineTo(...p));
      x.lineTo(W, Hh);
      x.fill();
      x.fillStyle = '#17233c';
      x.fillRect(0, 318, W, Hh - 318);
      // the guide, standing, and four people lying on their backs
      const hand = [198, 262];
      const g = x.createLinearGradient(...hand, ...star);
      g.addColorStop(0, 'rgba(90,255,130,.95)');
      g.addColorStop(1, 'rgba(90,255,130,.25)');
      x.strokeStyle = g;
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(...hand);
      x.lineTo(star[0], star[1]);
      x.stroke();
      x.strokeStyle = x.fillStyle = '#cfe0f4';
      x.lineCap = 'round';
      x.lineWidth = 12;
      x.beginPath();
      x.moveTo(168, 272);
      x.lineTo(168, 322);
      x.moveTo(168, 322);
      x.lineTo(152, 356);
      x.moveTo(168, 322);
      x.lineTo(184, 356);
      x.moveTo(168, 284);
      x.lineTo(...hand);
      x.stroke();
      x.beginPath();
      x.arc(168, 252, 15, 0, 7);
      x.fill();
      [300, 415, 530, 632].forEach((px, i) => {
        const py = 338 + (i % 2) * 16;
        x.beginPath();
        x.arc(px - 40, py, 13, 0, 7);
        x.fill();
        x.beginPath();
        x.moveTo(px - 22, py + 6);
        x.lineTo(px + 24, py + 8);
        x.lineTo(px + 46, py - 8);
        x.lineTo(px + 62, py + 8);
        x.stroke();
      });
    },
  }),
};

export const tileFor = id => b => {
  const cv = H('canvas', { width: W, height: Hh, 'aria-hidden': 'true' }, b);
  sky().then(d => DRAW[id](cv.getContext('2d'), d));
};
