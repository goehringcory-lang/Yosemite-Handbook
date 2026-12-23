// Drawings of Yosemite's trees, made of brush strokes on a canvas. A tree is drawn once, kept, and then stamped.
// Every drawing stands on (0,0) and grows upward, H pixels tall. The light comes from the upper left.
import { rng, clamp } from '../kit.js';

const RAD = Math.PI / 180;
const mix = (a, b, t) => a + (b - a) * t;
const pick = (r, list) => list[Math.floor(r() * list.length)];

// strokes of a few tones, dark to light, laid down in that order
class Brush {
  constructor(x, tones, width) {
    this.x = x;
    this.tones = tones;
    this.width = width;
    this.fresh();
  }
  fresh() {
    this.paths = this.tones.map(() => new Path2D());
  }
  // light: 0 is the darkest tone and 1 the lightest
  line(light, a, b, c, d) {
    const p = this.paths[clamp(Math.round(light * (this.tones.length - 1)), 0, this.tones.length - 1)];
    p.moveTo(a, b);
    p.lineTo(c, d);
  }
  lay() {
    const { x } = this;
    x.lineCap = 'round';
    x.lineWidth = this.width;
    this.paths.forEach((p, i) => {
      x.strokeStyle = this.tones[i];
      x.stroke(p);
    });
    this.fresh();
  }
}

// ---------- trunks
// the middle of the trunk at a height t, from 0 at the ground to 1 at the top
const axisOf = (H, o) => t => H * ((o.lean || 0) * t + (o.bend || 0) * Math.sin(Math.PI * t * 1.1));
function trunk(x, H, r, o, axis = axisOf(H, o)) {
  const { thick, bark, flare = 1.5, top = 1, tip = 0.1, skin = 'furrow' } = o,
    n = 16,
    left = [],
    right = [],
    half = t => H * thick * 0.5 * mix(1, tip, (t / top) ** 0.85) * (1 + (flare - 1) * Math.exp((-t / top) * 24));
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * top,
      w = half(t) * (1 + (r() - 0.5) * 0.07);
    left.push([axis(t) - w, -H * t]);
    right.unshift([axis(t) + w, -H * t]);
  }
  const w0 = half(0),
    g = x.createLinearGradient(-w0, 0, w0, 0);
  g.addColorStop(0, bark[1]);
  g.addColorStop(0.32, bark[2]);
  g.addColorStop(1, bark[0]);
  x.fillStyle = g;
  x.beginPath();
  [...left, ...right].forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.closePath();
  x.fill();
  // bark
  const dark = new Path2D(),
    lit = new Path2D(),
    count = Math.round(60 + 900 * thick);
  for (let i = 0; i < count; i++) {
    const t = r() ** 1.2 * top * 0.96,
      w = half(t),
      s = r() * 2 - 1,
      a = axis(t) + s * w * 0.86,
      b = -H * t,
      p = r() < 0.62 ? dark : lit;
    if (skin === 'eyes') {
      if (r() < 0.45) continue;
      p.moveTo(a - w * 0.35, b);
      p.lineTo(a + w * 0.35, b + (r() - 0.5));
    } else if (skin === 'plates') {
      const l = H * 0.012 * (0.6 + r());
      p.moveTo(a, b);
      p.lineTo(a + (r() - 0.5) * w * 0.5, b - l);
      p.lineTo(a + (r() - 0.5) * w * 0.9, b - l * 1.3);
    } else if (skin === 'squares') {
      const l = H * 0.006;
      p.moveTo(a - l * 0.6, b);
      p.lineTo(a + l * 0.6, b);
      p.moveTo(a, b);
      p.lineTo(a, b - l * 1.5);
    } else {
      const l = H * (skin === 'strips' ? 0.045 : 0.02) * (0.5 + r());
      p.moveTo(a, b);
      p.lineTo(axis(t + l / H) + s * half(Math.min(top, t + l / H)) * 0.86 + (r() - 0.5) * w * 0.12, b - l);
    }
  }
  x.lineCap = 'butt';
  x.lineWidth = Math.max(0.8, H * thick * 0.055);
  x.globalAlpha = 0.55;
  x.strokeStyle = bark[3] || bark[0];
  x.stroke(dark);
  x.globalAlpha = 0.45;
  x.strokeStyle = bark[4] || bark[2];
  x.stroke(lit);
  x.globalAlpha = 1;
  return { axis, half };
}

// a limb that gets thinner toward its end; gives back the points along it
function limb(x, a, b, c, d, rise, w0, w1, color) {
  const pts = [];
  for (let i = 0; i <= 6; i++) {
    const u = i / 6;
    pts.push([mix(a, c, u), mix(b, d, u) - rise * 4 * u * (1 - u)]);
  }
  x.strokeStyle = color;
  x.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    x.lineWidth = Math.max(0.5, mix(w0, w1, i / 6));
    x.beginPath();
    x.moveTo(...pts[i]);
    x.lineTo(...pts[i + 1]);
    x.stroke();
  }
  return pts;
}

// ---------- firs, hemlock, Douglas-fir, cedar: branches in tiers, each a spray of short needles
function spire(x, H, r, o) {
  const axis = axisOf(H, o),
    brush = new Brush(x, o.green, H * (o.needle || 0.0032)),
    angle = t => (t < 0.5 ? mix(o.rise[0], o.rise[1], t * 2) : mix(o.rise[1], o.rise[2], t * 2 - 1)),
    lowest = 1 - o.bare;
  const branch = (t, side, len, near) => {
    const h = 1 - t * lowest,
      y0 = -H * h,
      x0 = axis(h),
      a = angle(t) * RAD + (r() - 0.5) * 0.24,
      small = 0.45 + 0.55 * Math.min(1, t / 0.16), // finer toward the tip
      steps = Math.max(2, Math.round(len / (H * 0.0085)));
    if (len > H * 0.03 && o.wood) {
      x.strokeStyle = o.wood;
      x.lineWidth = H * 0.0028;
      x.beginPath();
      x.moveTo(x0, y0);
      x.quadraticCurveTo(
        x0 + side * len * 0.5 * Math.cos(a),
        y0 - len * 0.5 * Math.sin(a),
        x0 + side * len * 0.9 * Math.cos(a),
        y0 - len * 0.9 * Math.sin(a) - o.curl * len * 0.8,
      );
      x.stroke();
    }
    for (let i = 0; i <= steps; i++) {
      const u = (i + r() * 0.6) / steps,
        px = x0 + side * len * u * Math.cos(a),
        py = Math.min(y0 - len * u * Math.sin(a) - o.curl * len * u * u, -H * 0.022),
        thick = len * o.spray * Math.sin(Math.PI * Math.min(0.95, 0.2 + u * 0.72));
      for (let k = 0; k < o.dens; k++) {
        const v = r(), // 0 is the top of the spray, 1 its lower edge
          qx = px + (r() - 0.5) * H * 0.016 * small,
          qy = py + v * thick - thick * 0.25,
          l = H * o.size * (0.65 + 0.7 * r()) * small;
        let light = 0.62 - v * 0.55 + u * 0.16 + (side < 0 ? 0.13 : -0.12) + near + (r() - 0.5) * 0.36;
        for (let j = 0; j < 2; j++) {
          let d;
          if (o.leaf === 'hang') d = (-88 + (r() - 0.5) * 60 + side * 22) * RAD;
          else if (o.leaf === 'fan') d = (side > 0 ? 0 : 180) * RAD + side * (-34 + (r() - 0.5) * 100) * RAD;
          else d = (side > 0 ? 0 : 180) * RAD + side * (angle(t) * 0.6 + (r() - 0.45) * 52) * RAD;
          brush.line(light, qx, qy, qx + l * Math.cos(d), qy - l * Math.sin(d));
          light += 0.08;
        }
      }
    }
  };
  const width = t => H * o.wide * o.form(t);
  const tiers = o.tiers;
  // the far side of the crown, in the dark
  for (let i = tiers; i > 0; i--) {
    const t = (i - r() * 0.6) / tiers;
    if (t < 0.06) continue;
    for (const s of [-1, 1]) if (r() > (o.gap || 0)) branch(t, s, width(t) * (0.55 + 0.35 * r()), -0.42);
  }
  brush.lay();
  const T = trunk(x, H, r, { ...o, tip: 0.06 }, axis);
  if (o.lichen) lichen(x, H, r, T, o);
  for (let i = tiers; i >= 0; i--) {
    const t = clamp((i + (r() - 0.5) * 0.7) / tiers, 0.03, 1);
    for (const s of r() < 0.5 ? [-1, 1] : [1, -1])
      if (r() > (o.gap || 0)) branch(t, s, width(t) * (0.8 + 0.34 * r()), 0);
    for (let k = 0; k < 2; k++) if (r() > 0.25) branch(t, r() < 0.5 ? -1 : 1, width(t) * (0.12 + 0.42 * r()), 0.07);
    brush.lay();
  }
  // the leader
  const tipX = axis(1);
  if (o.nod) {
    const s = r() < 0.5 ? -1 : 1,
      n = H * 0.042,
      at = u => [mix(tipX, tipX + s * n, u * u), -H * (0.95 + 0.2 * u - 0.175 * u * u)];
    x.strokeStyle = o.wood;
    x.lineCap = 'round';
    x.lineWidth = H * 0.0038;
    x.beginPath();
    x.moveTo(...at(0));
    for (let i = 1; i <= 8; i++) x.lineTo(...at(i / 8));
    x.stroke();
    for (let i = 0; i < 70; i++) {
      const [a, b] = at(r());
      brush.line(0.25 + r() * 0.75, a, b, a + (r() - 0.5) * H * 0.014, b + H * 0.013 * r());
    }
    brush.lay();
  } else {
    x.strokeStyle = o.wood;
    x.lineCap = 'round';
    x.lineWidth = H * 0.0034;
    x.beginPath();
    x.moveTo(axis(0.95), -H * 0.95);
    x.lineTo(tipX, -H);
    x.stroke();
    for (let i = 0; i < 34; i++) {
      const u = r(), // from the tip down
        h = 1 - u * 0.05,
        l = H * (0.003 + 0.011 * u) * (r() < 0.5 ? -1 : 1);
      brush.line(0.25 + 0.75 * r(), axis(h), -H * h, axis(h) + l, -H * h - Math.abs(l) * 0.7);
    }
    brush.lay();
  }
}
// bright wolf lichen on the trunk of a red fir, above the winter snow
function lichen(x, H, r, T, o) {
  const p = new Path2D();
  for (let i = 0; i < 90; i++) {
    const t = 0.075 + r() * (o.bare + 0.12),
      a = T.axis(t) + (r() * 2 - 1.05) * T.half(t) * 0.9,
      b = -H * t;
    p.moveTo(a, b);
    p.lineTo(a + (r() - 0.5) * H * 0.008, b - H * 0.006 * r());
  }
  x.strokeStyle = '#b9c83a';
  x.lineWidth = H * 0.0042;
  x.lineCap = 'round';
  x.globalAlpha = 0.9;
  x.stroke(p);
  x.globalAlpha = 1;
}

// ---------- pines: long limbs with clouds of needles toward their ends
function cloud(brush, r, cx, cy, rx, ry, o, H, side) {
  const n = Math.max(5, Math.round((o.dens || 1) * ((rx * ry) / (H * H)) * 9000)),
    len = H * o.size;
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283,
      q = Math.sqrt(r()),
      dx = Math.cos(a) * q,
      dy = Math.sin(a) * q,
      px = cx + dx * rx,
      py = cy + dy * ry,
      light = 0.52 - dy * 0.42 - dx * 0.12 - side * 0.1 + (r() - 0.5) * 0.34;
    const k = o.rays || 6;
    for (let j = 0; j < k; j++) {
      const d = (o.up ?? 20) * RAD + ((j + r() * 0.8) / k) * 6.283,
        l = len * (0.6 + 0.6 * r()) * (Math.sin(d) < -0.3 ? 0.7 : 1);
      brush.line(
        light + Math.sin(d) * 0.16,
        px,
        py,
        px + l * Math.cos(d),
        py - l * Math.sin(d) - (o.lift || 0) * len,
      );
    }
  }
}
function pine(x, H, r, o) {
  const axis = axisOf(H, o),
    brush = new Brush(x, o.green, H * (o.needle || 0.0028)),
    lowest = 1 - o.bare,
    angle = t => (t < 0.5 ? mix(o.rise[0], o.rise[1], t * 2) : mix(o.rise[1], o.rise[2], t * 2 - 1));
  const cones = [];
  const arm = (t, side, len, near) => {
    const h = 1 - t * lowest,
      x0 = axis(h),
      y0 = -H * h,
      a = angle(t) * RAD + (r() - 0.5) * 0.3,
      ex = x0 + side * len * Math.cos(a),
      ey = y0 - len * Math.sin(a),
      sag = (o.sag || 0) * len,
      pts = limb(
        x,
        x0,
        y0,
        ex,
        ey,
        -sag,
        H * o.thick * 0.24 * (0.5 + 0.5 * t),
        H * 0.0025,
        near < 0 ? o.bark[0] : o.limb || o.bark[1],
      );
    const pads = Math.max(1, Math.round((len / (H * o.pad)) * (o.fill || 0.9)));
    for (let i = 0; i < pads; i++) {
      const u = 1 - (i / pads) * (o.along || 0.62),
        q = pts[Math.min(6, Math.round(u * 6))],
        s = H * o.pad * (0.62 + 0.55 * r()) * (i ? 0.92 : 1);
      cloud(
        brush,
        r,
        q[0] + side * s * 0.15 + (r() - 0.5) * s * 0.4,
        q[1] - s * 0.22 + (r() - 0.5) * s * 0.3,
        s,
        s * (o.flat || 0.55),
        { ...o, dens: (o.dens || 1) * (near < 0 ? 0.8 : 1) },
        H,
        side + (near < 0 ? 4 : 0),
      );
      if (o.cone && near >= 0 && i === 0 && r() < o.cone.share) cones.push([q[0] + side * s * 0.5, q[1] + s * 0.12]);
    }
  };
  const width = t => H * o.wide * o.form(t),
    n = o.tiers;
  for (let i = n; i > 0; i--) {
    const t = (i - 0.5 * r()) / n;
    for (const s of [-1, 1]) if (r() > (o.gap || 0) + 0.12) arm(t, s, width(t) * (0.5 + 0.35 * r()), -1);
  }
  brush.lay();
  trunk(x, H, r, { ...o, tip: 0.1 }, axis);
  if (o.dead)
    for (let i = 0; i < o.dead; i++) {
      const h = mix(0.12, o.bare + 0.08, r()),
        s = r() < 0.5 ? -1 : 1,
        l = H * (0.02 + 0.045 * r());
      limb(x, axis(h), -H * h, axis(h) + s * l, -H * h + l * 0.25, 0, H * 0.004, H * 0.0015, o.bark[0]);
    }
  if (o.stuck) stuck(x, H, r, axis, o);
  for (let i = n; i >= 0; i--) {
    const t = clamp((i + (r() - 0.5) * 0.8) / n, 0.02, 1);
    for (const s of r() < 0.5 ? [-1, 1] : [1, -1])
      if (r() > (o.gap || 0)) arm(t, s, width(t) * (0.74 + 0.4 * r()), 0);
    if (r() < 0.75) arm(t, r() < 0.5 ? -1 : 1, width(t) * (0.1 + 0.4 * r()), 1);
    brush.lay();
  }
  cloud(brush, r, axis(1), -H * 0.985, H * o.pad * 0.42, H * o.pad * 0.5, o, H, -1);
  brush.lay();
  if (o.cone)
    for (const [a, b] of cones) {
      const { l, w, c } = o.cone;
      x.save();
      x.translate(a, b);
      x.rotate((r() - 0.5) * 0.3 + (o.cone.tilt || 0) * (a < 0 ? 1 : -1));
      x.fillStyle = c[0];
      x.beginPath();
      x.ellipse(0, (H * l) / 2, H * w, (H * l) / 2, 0, 0, 7);
      x.fill();
      x.fillStyle = c[1];
      x.beginPath();
      x.ellipse(-H * w * 0.3, H * l * 0.46, H * w * 0.42, (H * l) / 2.5, 0, 0, 7);
      x.fill();
      x.restore();
    }
}
// closed cones in rings around the trunk of a knobcone pine
function stuck(x, H, r, axis, o) {
  for (let k = 0; k < o.stuck; k++) {
    const h = 0.2 + (k / o.stuck) * 0.62;
    for (const s of [-1, 0.1, 1]) {
      x.save();
      x.translate(axis(h) + s * H * o.thick * 0.55, -H * h);
      x.rotate(s * 0.7);
      x.fillStyle = s > 0.5 ? '#7a5c3c' : '#a37f55';
      x.beginPath();
      x.ellipse(0, H * 0.012, H * 0.0115, H * 0.024, 0, 0, 7);
      x.fill();
      x.restore();
    }
  }
}

// ---------- broad-leaved trees: a fork, limbs, and clumps of leaves over a round crown
function broad(x, H, r, o) {
  const cy = -H * (o.low + (1 - o.low) / 2),
    rx = (H * o.wide) / 2,
    ry = (H * (1 - o.low)) / 2,
    brush = new Brush(x, o.green, H * o.leafsize),
    n = o.clumps,
    C = [];
  // clumps spread evenly over the crown, wider at the middle than at the top
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + r() * 0.5,
      q = Math.sqrt((i + 0.5) / n),
      dx = Math.cos(a) * q,
      dy = Math.sin(a) * q;
    const squash = dy > 0 ? 1 - 0.12 * dy : 1 - (o.point || 0) * dy * dy;
    C.push({
      a: dx * rx * squash * (0.93 + 0.12 * r()),
      b: cy + dy * ry * (0.92 + 0.1 * r()),
      s: rx * o.clump * (0.75 + 0.5 * r()),
      q,
      dx,
      dy,
      front: r(),
    });
  }
  const stems = o.stems || 1,
    feet = [...Array(stems).keys()].map(i => (stems > 1 ? (i / (stems - 1) - 0.5) * H * (o.spreadfoot || 0.06) : 0)),
    fork = i => [feet[i] + (stems > 1 ? (i / (stems - 1) - 0.5) * H * (o.splay || 0.2) : (o.lean || 0) * H), -H * o.fork];
  // limbs
  const wood = o.bark,
    T0 = H * o.thick;
  C.filter((c, i) => i % (o.few || 2) === 0).forEach(c => {
    const f = fork(Math.floor(r() * stems));
    limb(x, f[0], f[1] + H * 0.03, c.a, c.b, (Math.abs(c.a) / rx) * H * (o.arch || 0.03), T0 * 0.36, T0 * 0.07, wood[0]);
  });
  const leaf = (c, near) => {
    const m = Math.round(o.dens * (near ? 1 : 0.75)),
      ls = H * o.leaflong;
    for (let i = 0; i < m; i++) {
      const a = r() * 6.283,
        q = Math.sqrt(r()) * (1 + 0.12 * r()),
        dx = Math.cos(a) * q,
        dy = Math.sin(a) * q,
        px = c.a + dx * c.s,
        py = c.b + dy * c.s * (o.flat || 0.8),
        d = o.droop ? (90 + (r() - 0.5) * 70) * RAD : r() * 6.283,
        light =
          0.5 -
          dy * 0.36 -
          dx * 0.14 -
          c.dx * 0.12 -
          c.dy * 0.16 +
          (near ? 0.05 : -0.42) +
          (r() - 0.5) * (o.sparkle || 0.4);
      brush.line(light, px, py, px + ls * Math.cos(d), py + ls * Math.sin(d));
    }
  };
  C.filter(c => c.front < 0.6).forEach(c => leaf({ ...c, a: c.a * 0.86, b: c.b + H * 0.02 }, false));
  brush.lay();
  // trunk or trunks
  feet.forEach((f, i) => {
    const [fx, fy] = fork(i);
    x.save();
    x.translate(f, 0);
    const h = -fy + H * 0.05;
    trunk(x, h, r, {
      thick: (T0 / h) * (stems > 1 ? 0.62 : 1),
      bark: wood,
      flare: o.flare || 1.5,
      tip: 0.62,
      lean: (fx - f) / h,
      skin: o.skin,
    });
    x.restore();
  });
  // the main limbs, over the dark leaves
  C.filter((c, i) => i % ((o.few || 2) * 2) === 1).forEach(c => {
    const f = fork(Math.floor(r() * stems));
    limb(
      x,
      f[0],
      f[1],
      c.a * 0.8,
      mix(f[1], c.b, 0.82),
      (Math.abs(c.a) / rx) * H * (o.arch || 0.03),
      T0 * 0.42,
      T0 * 0.08,
      wood[1],
    );
  });
  C.sort((a, b) => b.b - a.b + (b.front - a.front) * H * 0.06);
  C.forEach((c, i) => {
    if (r() < (o.open || 0)) return;
    leaf(c, true);
    if (i % 3 === 2) brush.lay();
  });
  brush.lay();
  if (o.bloom) bloom(x, H, r, C, o.bloom);
}
// flowers of buckeye (white candles) and dogwood (white stars)
function bloom(x, H, r, C, kind) {
  C.filter(c => c.dy < 0.55).forEach(c => {
    for (let k = 0; k < (kind === 'candle' ? 2 : 5); k++) {
      const a = c.a + (r() - 0.5) * c.s * 1.6,
        b = c.b - c.s * 0.55 + (r() - 0.5) * c.s * 1.1;
      if (kind === 'candle') {
        for (let i = 0; i < 13; i++) {
          x.fillStyle = pick(r, ['#fffdf6', '#fbeff0', '#f2e3e0']);
          x.beginPath();
          x.arc(a + (r() - 0.5) * H * 0.022 * (1 - i / 17), b - (i / 13) * H * 0.1, H * 0.0085, 0, 7);
          x.fill();
        }
      } else {
        x.fillStyle = pick(r, ['#ffffff', '#fbfaf0', '#f1f2e2']);
        for (let i = 0; i < 5; i++) {
          x.beginPath();
          x.ellipse(
            a + Math.cos(i * 1.257) * H * 0.011,
            b + Math.sin(i * 1.257) * H * 0.008,
            H * 0.0095,
            H * 0.0065,
            i * 1.257,
            0,
            7,
          );
          x.fill();
        }
        x.fillStyle = '#c9c46a';
        x.beginPath();
        x.arc(a, b, H * 0.0045, 0, 7);
        x.fill();
      }
    }
  });
}

// ---------- the species
const cone = (point = 1) => t => 0.06 + 0.94 * t ** point;
const dome = (peak = 0.6) => t => (t < peak ? Math.sin(((t / peak) * Math.PI) / 2) ** 0.75 : 1 - 0.34 * ((t - peak) / (1 - peak)) ** 1.5);

const BLUEGREEN = ['#1c3a33', '#28503f', '#38684e', '#4f8262', '#7aa584'],
  REDFIR = ['#17332f', '#214639', '#2f5d49', '#447659', '#719a78'],
  WHITEFIR = ['#23422f', '#32583d', '#46724c', '#648f63', '#93b58a'],
  DOUGFIR = ['#1f3a22', '#2d5130', '#40693b', '#5b8549', '#86a767'],
  CEDAR = ['#2c4a1e', '#40642a', '#587f35', '#789e45', '#a5c265'],
  HEMLOCK = ['#1e3b38', '#2a524a', '#3b6a5c', '#54866f', '#84ab92'],
  PONDEROSA = ['#2f4a1f', '#44652a', '#5c8036', '#7a9c47', '#a6bd69'],
  JEFFREY = ['#294631', '#3a5f41', '#4f7a53', '#6b9569', '#97b68d'],
  SUGAR = ['#264529', '#365e38', '#4b7848', '#679360', '#94b586'],
  WHITEPINE = ['#264540', '#375e54', '#4c7969', '#689480', '#97b7a3'],
  LODGE = ['#2d4722', '#40602d', '#587b3a', '#76974b', '#a3ba70'],
  GRAY = ['#4c6250', '#647c66', '#7f967e', '#9db099', '#c0cdb8'],
  KNOB = ['#35502c', '#4a693a', '#638349', '#829f5f', '#adc286'],
  WBARK = ['#2c4a2f', '#40633f', '#587d50', '#779968', '#a5bd90'],
  PINYON = ['#4b6152', '#627a68', '#7c947f', '#9aae99', '#becbb8'];

export const PAINT = {
  // oaks and their neighbors
  blu: (x, H, r) =>
    broad(x, H, r, {
      low: 0.28, wide: 1.0, fork: 0.3, thick: 0.062, clumps: 40, clump: 0.25, dens: 100, flat: 0.72, few: 1,
      leafsize: 0.0092, leaflong: 0.009, arch: 0.05, open: 0.16, stems: 1, flare: 1.4, sparkle: 0.42,
      green: ['#3f5a50', '#557468', '#6f8f80', '#8fab99', '#b8cbb9'],
      bark: ['#6b665c', '#8d887b', '#b3ae9f', '#55504a', '#cbc6b7'],
    }),
  ilo: (x, H, r) =>
    broad(x, H, r, {
      low: 0.12, wide: 1.12, fork: 0.2, thick: 0.07, clumps: 46, clump: 0.25, dens: 135, flat: 0.8, few: 3,
      leafsize: 0.0082, leaflong: 0.007, arch: 0.03, open: 0.02, stems: 3, splay: 0.24, spreadfoot: 0.08, flare: 1.3,
      green: ['#1d3820', '#2a4d2b', '#3b6538', '#537f49', '#7ea167'],
      bark: ['#4a453e', '#69635a', '#8a8478', '#38342f', '#a29b8d'],
    }),
  vlo: (x, H, r) =>
    broad(x, H, r, {
      low: 0.2, wide: 1.12, fork: 0.24, thick: 0.07, clumps: 54, clump: 0.2, dens: 100, flat: 0.75, few: 1,
      leafsize: 0.0072, leaflong: 0.008, arch: 0.09, open: 0.08, flare: 1.4,
      green: ['#33491f', '#48642b', '#617f39', '#819c4d', '#afc277'],
      bark: ['#58524a', '#7a7368', '#9c9588', '#433e38', '#b3ac9e'],
    }),
  buc: (x, H, r) =>
    broad(x, H, r, {
      low: 0.1, wide: 1.42, fork: 0.16, thick: 0.06, clumps: 40, clump: 0.22, dens: 100, flat: 0.85, few: 2,
      leafsize: 0.014, leaflong: 0.02, droop: true, arch: 0.02, open: 0.02, stems: 5, splay: 0.42, spreadfoot: 0.12,
      green: ['#2f5a26', '#417534', '#589045', '#79ab5c', '#a8cb86'],
      bark: ['#8b867c', '#aaa59a', '#c8c4b8', '#6e6a61', '#dcd8cc'], flare: 1.2, bloom: 'candle',
    }),
  bay: (x, H, r) =>
    broad(x, H, r, {
      low: 0.12, wide: 0.66, fork: 0.2, thick: 0.055, clumps: 48, clump: 0.29, dens: 125, flat: 0.95, few: 3, point: 0.3,
      leafsize: 0.007, leaflong: 0.013, droop: true, open: 0.02, stems: 4, splay: 0.2, spreadfoot: 0.07, flare: 1.2,
      green: ['#1c4124', '#295832', '#3a7142', '#558c55', '#86b076'],
      bark: ['#4d463e', '#6b6257', '#8b8174', '#3a352f', '#a09587'],
    }),
  clo: (x, H, r) =>
    broad(x, H, r, {
      low: 0.14, wide: 1.06, fork: 0.24, thick: 0.075, clumps: 50, clump: 0.23, dens: 135, flat: 0.78, few: 3,
      leafsize: 0.0074, leaflong: 0.007, arch: 0.05, open: 0.03, stems: 2, splay: 0.24, spreadfoot: 0.05, flare: 1.4,
      green: ['#20391f', '#2f4f2a', '#446736', '#688448', '#a29e55'],
      bark: ['#5a544b', '#7e776b', '#a19a8c', '#444039', '#b9b2a3'],
    }),
  blo: (x, H, r) =>
    broad(x, H, r, {
      low: 0.24, wide: 0.86, fork: 0.32, thick: 0.05, clumps: 48, clump: 0.23, dens: 105, flat: 0.75, few: 1,
      leafsize: 0.0078, leaflong: 0.01, arch: 0.06, open: 0.13, flare: 1.4, sparkle: 0.46,
      green: ['#33501c', '#4a6d26', '#668a33', '#8aa945', '#bccf72'],
      bark: ['#2d2925', '#433d37', '#5d554c', '#1f1c19', '#766c60'],
    }),
  ald: (x, H, r) =>
    broad(x, H, r, {
      low: 0.26, wide: 0.5, fork: 0.5, thick: 0.036, clumps: 46, clump: 0.3, dens: 95, flat: 0.85, few: 1, point: 0.4,
      leafsize: 0.0066, leaflong: 0.008, open: 0.06, flare: 1.2, skin: 'eyes',
      green: ['#254a25', '#366334', '#4c7d45', '#6b995b', '#9abd82'],
      bark: ['#7d7d78', '#a3a29b', '#c6c5bc', '#5d5d59', '#dcdbd2'],
    }),
  asp: (x, H, r) =>
    broad(x, H, r, {
      low: 0.36, wide: 0.42, fork: 0.62, thick: 0.03, clumps: 40, clump: 0.32, dens: 85, flat: 0.9, few: 1, point: 0.35,
      leafsize: 0.0074, leaflong: 0.004, open: 0.1, flare: 1.15, skin: 'eyes', sparkle: 0.62,
      green: ['#4a6b2c', '#64863a', '#83a24b', '#a7c064', '#d5e29a'],
      bark: ['#b9b8a8', '#dcdbcc', '#f3f2e7', '#3b3a35', '#ffffff'],
    }),
  dog: (x, H, r) =>
    broad(x, H, r, {
      low: 0.2, wide: 0.86, fork: 0.24, thick: 0.034, clumps: 40, clump: 0.22, dens: 70, flat: 0.45, few: 1,
      leafsize: 0.0086, leaflong: 0.013, arch: 0.02, open: 0.1, stems: 3, splay: 0.24, spreadfoot: 0.04, flare: 1.2,
      green: ['#3a5f2c', '#51793a', '#6c944c', '#8daf66', '#b9cf91'],
      bark: ['#6d635a', '#8d8277', '#aca094', '#544b44', '#c0b5a8'], bloom: 'star',
    }),
  map: (x, H, r) =>
    broad(x, H, r, {
      low: 0.18, wide: 0.86, fork: 0.26, thick: 0.05, clumps: 50, clump: 0.24, dens: 85, flat: 0.75, few: 2,
      leafsize: 0.0125, leaflong: 0.009, open: 0.04, stems: 2, splay: 0.2, flare: 1.3,
      green: ['#33561f', '#48722b', '#628f3a', '#86ac51', '#b6cf7f'],
      bark: ['#5f574d', '#7f7668', '#a09687', '#494239', '#b8ad9d'],
    }),
  cot: (x, H, r) =>
    broad(x, H, r, {
      low: 0.2, wide: 0.52, fork: 0.4, thick: 0.04, clumps: 60, clump: 0.27, dens: 90, flat: 0.95, few: 1, point: 0.3,
      leafsize: 0.0062, leaflong: 0.006, open: 0.07, flare: 1.4, sparkle: 0.56,
      green: ['#34561f', '#49712c', '#638d3c', '#86a954', '#b9cd85'],
      bark: ['#5c564e', '#7d766b', '#a19a8d', '#454039', '#bab3a5'],
    }),
  // pines
  gra: (x, H, r) => {
    // the trunk forks low into two or three leaders, and the crown lets the light through
    const o = {
        green: GRAY, bark: ['#4f4740', '#6d645a', '#8d8377', '#3c3630', '#a2988b'], skin: 'furrow',
        size: 0.034, rays: 9, needle: 0.0024, pad: 0.07, flat: 0.8, dens: 0.24, up: 60, lift: 0.1,
        rise: [66, 44, 14], tiers: 10, wide: 0.25, form: dome(0.6), gap: 0.18, along: 0.5, fill: 0.75, thick: 0.045,
        cone: { share: 0.2, l: 0.036, w: 0.014, c: ['#6a4a2c', '#97724a'] },
      },
      h = 0.24;
    const lead = (lean, tall) => {
      x.save();
      x.translate(H * lean * 0.05, -H * (h - 0.02));
      pine(x, H * (1 - h + 0.02) * tall, r, { ...o, bare: 0.2, lean, bend: -lean * 0.3, flare: 1 });
      x.restore();
    };
    lead(-0.36, 0.86);
    trunk(x, H * h, r, { thick: 0.23, bark: o.bark, flare: 1.3, tip: 0.86, skin: 'furrow' });
    lead(0.33, 0.93);
    lead(-0.05, 1);
  },
  kno: (x, H, r) =>
    pine(x, H, r, {
      green: KNOB, bark: ['#4e463e', '#6e645a', '#8f8477', '#3b352f', '#a59a8b'], skin: 'furrow',
      bare: 0.16, wide: 0.24, form: dome(0.7), rise: [62, 40, 14], tiers: 15, size: 0.03, rays: 8, needle: 0.0036,
      pad: 0.062, flat: 0.72, dens: 0.5, up: 50, lift: 0.1, gap: 0.14, along: 0.62, thick: 0.034, stuck: 6, bend: 0.02,
    }),
  pon: (x, H, r) =>
    pine(x, H, r, {
      green: PONDEROSA, bark: ['#8a4f2a', '#b9733d', '#dba064', '#4b2c1a', '#edbd86'], skin: 'plates', limb: '#8f5c37',
      bare: 0.44, wide: 0.125, form: dome(0.52), rise: [52, 14, -16], tiers: 21, size: 0.0125, rays: 7, needle: 0.0024,
      pad: 0.036, flat: 0.66, dens: 0.95, up: 40, lift: 0.25, gap: 0.1, along: 0.66, thick: 0.031, dead: 7, sag: 0.05,
    }),
  jef: (x, H, r) =>
    pine(x, H, r, {
      green: JEFFREY, bark: ['#7a4129', '#a5603c', '#c98b60', '#43251a', '#dba77e'], skin: 'plates', limb: '#7d4d34',
      bare: 0.27, wide: 0.2, form: dome(0.5), rise: [46, 14, -12], tiers: 16, size: 0.0155, rays: 7, needle: 0.0028,
      pad: 0.05, flat: 0.62, dens: 0.8, up: 45, lift: 0.25, gap: 0.14, along: 0.66, thick: 0.041, dead: 5, sag: 0.04,
      bend: 0.012, cone: { share: 0.12, l: 0.012, w: 0.0045, c: ['#6d4a2c', '#9a7048'] },
    }),
  sug: (x, H, r) => {
    // a flat top and a few very long, level arms with cones at their tips
    const long = [...Array(16)].map(() => 0.5 + 0.62 * r());
    pine(x, H, r, {
      green: SUGAR, bark: ['#6a4938', '#8f6750', '#b38b71', '#40291f', '#c6a189'], skin: 'furrow', limb: '#7a5644',
      bare: 0.4, wide: 0.225, form: t => (0.36 + 0.64 * Math.min(1, t * 2.6)) * long[Math.round(t * 15)], rise: [34, 8, -9],
      tiers: 15, size: 0.0088, rays: 7, needle: 0.0021, pad: 0.036, flat: 0.52, dens: 1.2, up: 40, lift: 0.2, gap: 0.16,
      along: 0.86, fill: 1.15, thick: 0.036, dead: 3, sag: 0.03,
      cone: { share: 0.5, l: 0.026, w: 0.0044, c: ['#7a5a3a', '#b18a5c'] },
    });
  },
  wwp: (x, H, r) =>
    pine(x, H, r, {
      green: WHITEPINE, bark: ['#5a5049', '#7d7167', '#a09488', '#3d352f', '#b5a99b'], skin: 'squares',
      bare: 0.28, wide: 0.135, form: t => 0.2 + 0.8 * Math.sin(Math.min(1, t * 1.5) * 1.57) * (0.82 + 0.18 * Math.sin(t * 21)),
      rise: [58, 22, -4], tiers: 20, size: 0.0115, rays: 7, needle: 0.0024, pad: 0.034, flat: 0.55, dens: 1, up: 50, lift: 0.3,
      gap: 0.12, along: 0.74, thick: 0.03, dead: 4, cone: { share: 0.16, l: 0.02, w: 0.0032, c: ['#7b5e40', '#aa8a62'] },
    }),
  lod: (x, H, r) =>
    pine(x, H, r, {
      green: LODGE, bark: ['#83705c', '#aa957c', '#ccb99e', '#5c4d3e', '#ddcdb5'], skin: 'squares',
      bare: 0.3, wide: 0.105, form: t => 0.14 + 0.86 * Math.sin(Math.min(1, t * 1.35) * 1.57), rise: [56, 24, -10], tiers: 24,
      size: 0.0125, rays: 7, needle: 0.0032, pad: 0.036, flat: 0.62, dens: 0.8, up: 50, lift: 0.25, gap: 0.1, along: 0.74,
      thick: 0.022, dead: 14,
    }),
  wbp: (x, H, r) => {
    // several stems from one root, spread like the fingers of a hand
    const o = {
      green: WBARK, bark: ['#8f887c', '#b6afa1', '#d8d2c5', '#6a645a', '#ebe6da'], skin: 'squares',
      size: 0.02, rays: 8, needle: 0.0048, pad: 0.064, flat: 0.7, dens: 0.5, up: 60, lift: 0.2, limb: '#a39c8f',
      rise: [66, 46, 24], tiers: 9, wide: 0.17, form: dome(0.5), gap: 0.2, along: 0.45, bare: 0.3, thick: 0.05, flare: 1.2,
    };
    const stems = [
      [-0.5, 0.74],
      [0.48, 0.78],
      [-0.24, 0.93],
      [0.22, 0.86],
      [0.02, 0.97],
    ];
    stems.forEach(([lean, tall]) => {
      x.save();
      x.translate(lean * H * 0.1, 0);
      pine(x, H * tall * (0.94 + 0.06 * r()), r, { ...o, lean: lean + (r() - 0.5) * 0.08, bend: -lean * 0.16 });
      x.restore();
    });
  },
  // the same tree at the edge of its world: a mat a few feet high, shaped by wind and snow
  mat: (x, H, r) => {
    const W = H * 2.3,
      brush = new Brush(x, ['#223d29', '#34573a', '#4c714c', '#6a8e61', '#9cb585'], H * 0.0095),
      top = u => H * (0.7 + 0.2 * Math.sin(u * 6.5 + 1) + 0.08 * Math.sin(u * 17)) * (1 - Math.abs(u) ** 2.4) + H * 0.06;
    const tuft = (a, b, light) => {
      for (let j = 0; j < 8; j++) {
        const d = (18 + (j / 7) * 144 + (r() - 0.5) * 20) * RAD,
          l = H * (0.042 + 0.03 * r());
        brush.line(light + Math.sin(d) * 0.12 + (r() - 0.5) * 0.16, a, b, a + l * Math.cos(d), b - l * Math.sin(d));
      }
    };
    for (let i = 0; i < 900; i++) {
      const u = r() * 2 - 1;
      tuft(u * W * 0.97, -top(u) * r() * 0.86, 0.02 + 0.16 * r());
    }
    brush.lay();
    for (let k = 0; k < 13; k++) {
      const u = (r() - 0.5) * 1.5,
        s = r() < 0.75 ? 1 : -1;
      limb(
        x, u * W, -H * 0.05, u * W + s * H * (0.35 + 0.5 * r()), -top(u) * (0.55 + 0.42 * r()), H * 0.05, H * 0.036, H * 0.01,
        pick(r, ['#9b9488', '#bdb6a8', '#857e72']),
      );
    }
    for (let i = 0; i < 1300; i++) {
      const u = r() * 2 - 1,
        v = i / 1300, // from the top edge down, so that near tufts cover far ones
        b = -top(u) * (1 - 0.93 * v * (0.75 + 0.25 * r()));
      if (Math.sin(u * 11 + v * 5) > 0.86) continue; // gaps where the wood shows
      tuft(u * W, b, 0.78 - v * 0.5 - (u > 0 ? 0.06 : 0) + (r() - 0.5) * 0.2);
      if (i % 90 === 89) brush.lay();
    }
    brush.lay();
  },
  pin: (x, H, r) => {
    const o = {
      green: PINYON, bark: ['#4d443c', '#6b6056', '#8a7e72', '#3a332d', '#a09385'], skin: 'furrow',
      size: 0.021, rays: 8, needle: 0.005, pad: 0.082, flat: 0.8, dens: 0.42, up: 60, rise: [62, 34, 10], tiers: 9, wide: 0.33,
      form: dome(0.55), gap: 0.08, along: 0.66, bare: 0.14, thick: 0.075, flare: 1.3, bend: 0.03,
    };
    pine(x, H, r, o);
  },
  // firs and their kin
  wfi: (x, H, r) =>
    spire(x, H, r, {
      green: WHITEFIR, bark: ['#5f5a53', '#85807680'.slice(0, 7), '#aaa59a', '#45413b', '#c0bbaf'], skin: 'furrow', wood: '#4c463d',
      bare: 0.17, wide: 0.135, form: t => 0.05 + 0.95 * Math.sin(Math.min(1, t * 1.25) * 1.57) ** 1.05, rise: [36, 8, -20], curl: 0.06,
      tiers: 34, spray: 0.24, dens: 5, size: 0.0115, gap: 0.05, leaf: 'flat', thick: 0.029, needle: 0.0036,
    }),
  rfi: (x, H, r) =>
    spire(x, H, r, {
      green: REDFIR, bark: ['#4d2a20', '#74402f', '#975c46', '#2f1a14', '#aa715a'], skin: 'furrow', wood: '#3d2a22',
      bare: 0.24, wide: 0.1, form: t => 0.05 + 0.95 * Math.sin(Math.min(1, t * 1.15) * 1.57) * (0.86 + 0.14 * Math.cos(t * 60)),
      rise: [30, 2, -22], curl: 0.12, tiers: 30, spray: 0.2, dens: 5, size: 0.0105, gap: 0.04, leaf: 'flat', thick: 0.028, needle: 0.0036,
      lichen: true,
    }),
  dfi: (x, H, r) =>
    spire(x, H, r, {
      green: DOUGFIR, bark: ['#3f352c', '#5f5245', '#807160', '#2b241e', '#958673'], skin: 'furrow', wood: '#3f352c',
      bare: 0.2, wide: 0.165, form: t => 0.05 + 0.95 * t ** 0.72 * (0.84 + 0.16 * Math.sin(t * 31)), rise: [44, 10, -14], curl: 0.02,
      tiers: 28, spray: 0.34, dens: 5, size: 0.015, gap: 0.12, leaf: 'hang', thick: 0.032, needle: 0.0033,
    }),
  hem: (x, H, r) =>
    spire(x, H, r, {
      green: HEMLOCK, bark: ['#4b3c35', '#6a574d', '#8a756a', '#352a25', '#a08a7d'], skin: 'furrow', wood: '#4b3c35',
      bare: 0.09, wide: 0.165, form: t => 0.03 + 0.97 * t ** 0.95 * (0.88 + 0.12 * Math.sin(t * 40)), rise: [20, -6, -20], curl: 0.05,
      tiers: 34, spray: 0.34, dens: 6, size: 0.0125, gap: 0.05, leaf: 'hang', thick: 0.034, needle: 0.0038, nod: true, bend: -0.012,
    }),
  nut: (x, H, r) =>
    spire(x, H, r, {
      green: ['#1b3c22', '#28522e', '#3a6a3d', '#56864f', '#89ab74'], bark: ['#6f6453', '#93876f', '#b5a98e', '#50483b', '#c6bb9f'],
      wood: '#5a5142', bare: 0.1, wide: 0.26, form: cone(0.75), rise: [34, 4, -14], curl: -0.03, tiers: 17, spray: 0.17, dens: 6,
      size: 0.026, gap: 0.1, leaf: 'flat', thick: 0.04, needle: 0.0056,
    }),
  // the cypress family
  ced: (x, H, r) =>
    spire(x, H, r, {
      green: CEDAR, bark: ['#75391f', '#a1552f', '#c67c50', '#45200f', '#dc9d73'], skin: 'strips', wood: '#6d3a22',
      bare: 0.13, wide: 0.135, form: t => 0.06 + 0.94 * Math.sin(Math.min(1, t * 1.12) * 1.57) * (0.9 + 0.1 * Math.sin(t * 27)),
      rise: [58, 22, -10], curl: 0.1, tiers: 32, spray: 0.4, dens: 6, size: 0.0125, gap: 0.05, leaf: 'fan', thick: 0.044, needle: 0.0038,
      flare: 1.7,
    }),
  seq: (x, H, r) => {
    const o = {
      green: ['#27491f', '#39632b', '#4f7d39', '#6d994c', '#9abb70'], bark: ['#7c3a22', '#ad5a35', '#d28658', '#4a1f10', '#e6a77b'],
      skin: 'strips', thick: 0.105, flare: 1.45, bare: 0.4, tip: 0.3,
    };
    const brush = new Brush(x, o.green, H * 0.0042),
      axis = axisOf(H, {}),
      billow = (a, b, s, near) => {
        for (let i = 0; i < 150; i++) {
          const q = Math.sqrt(r()),
            d = r() * 6.283,
            dx = Math.cos(d) * q,
            dy = Math.sin(d) * q,
            px = a + dx * s,
            py = b + dy * s * 0.72,
            light = 0.52 - dy * 0.42 - dx * 0.16 - (a / (H * 0.17)) * 0.14 + (near ? 0 : -0.45) + (r() - 0.5) * 0.36,
            e = (-90 + (r() - 0.5) * 130) * RAD,
            l = H * 0.011 * (0.6 + 0.8 * r());
          brush.line(light, px, py, px + l * Math.cos(e), py - l * Math.sin(e) * 0.8);
        }
      };
    const arms = [];
    for (let i = 0; i < 26; i++) {
      const t = i / 25,
        h = 0.965 - t * 0.55,
        s = i % 2 ? -1 : 1,
        w = H * 0.155 * (0.32 + 0.68 * Math.sin(Math.min(1, t * 1.7 + 0.08) * 1.57)) * (0.72 + 0.5 * r()) * (t > 0.85 ? 0.8 : 1);
      arms.push([h, s, w]);
    }
    arms.forEach(([h, s, w]) => billow(axis(h) - s * w * 0.62, -H * h, H * 0.045, false));
    brush.lay();
    trunk(x, H, r, { ...o, top: 0.93 });
    arms.reverse().forEach(([h, s, w], i) => {
      const e = [axis(h) + s * w, -H * (h + 0.012)];
      limb(x, axis(h), -H * (h - 0.012), e[0], e[1], -H * 0.006, H * 0.014, H * 0.005, o.bark[i % 3 ? 0 : 1]);
      billow(axis(h) + s * w * 0.42, -H * (h + 0.006), H * (0.026 + 0.014 * r()), true);
      billow(e[0], e[1] - H * 0.008, H * (0.036 + 0.018 * r()), true);
      if (i % 3 === 0) brush.lay();
    });
    for (let i = 0; i < 9; i++) {
      billow((r() - 0.5) * H * 0.07, -H * (0.52 + 0.045 * i + 0.02 * r()), H * (0.024 + 0.014 * r()), true);
      brush.lay();
    }
    for (let i = 0; i < 6; i++) billow((r() - 0.5) * H * 0.1, -H * (0.925 + 0.035 * r()), H * 0.042, true);
    brush.lay();
  },
  jun: (x, H, r) => {
    const lean = r() < 0.5 ? -0.1 : 0.1,
      o = {
        bark: ['#7a4326', '#a86238', '#cd8c5c', '#4a2513', '#e2ad80'], thick: 0.17, flare: 1.7, tip: 0.3, lean, bend: -lean * 0.7,
        skin: 'strips',
      },
      brush = new Brush(x, ['#294335', '#395b46', '#4f775b', '#6d9377', '#9cb89f'], H * 0.0066),
      axis = axisOf(H, o);
    const puff = (a, b, s, near) => {
      const n = Math.round(260 * (s / (H * 0.1)) ** 2);
      for (let i = 0; i < n; i++) {
        const q = Math.sqrt(r()),
          d = r() * 6.283,
          dx = Math.cos(d) * q,
          dy = Math.sin(d) * q,
          light = 0.52 - dy * 0.42 - dx * 0.16 + (near ? 0 : -0.45) + (r() - 0.5) * 0.4,
          e = (50 + r() * 80) * RAD,
          l = H * 0.017 * (0.5 + 0.8 * r());
        brush.line(light, a + dx * s, b + dy * s * 0.75, a + dx * s + l * Math.cos(e), b + dy * s * 0.75 - l * Math.sin(e));
      }
    };
    const P = [];
    for (let i = 0; i < 20; i++) {
      const h = 0.36 + 0.56 * ((i + 0.5) / 20),
        s = i % 2 ? -1 : 1,
        w = H * 0.27 * Math.sin(0.55 + (1 - (h - 0.36) / 0.56) * 1.35) * (0.5 + 0.62 * r());
      P.push([axis(h) + s * w, -H * h, H * (0.066 + 0.042 * r()), h]);
    }
    P.forEach(p => puff(p[0] * 0.45, p[1], p[2] * 1.2, false));
    brush.lay();
    // a dead top, bleached by the sun
    limb(x, axis(0.7), -H * 0.7, axis(0.9) - lean * H * 0.6, -H * 1.0, H * 0.012, H * 0.035, H * 0.006, '#b3a99a');
    trunk(x, H, r, { ...o, top: 0.8 });
    P.forEach((p, i) =>
      limb(x, axis(p[3] * 0.8), -H * p[3] * 0.8, p[0], p[1], H * 0.02, H * 0.026, H * 0.008, i % 3 ? o.bark[0] : o.bark[1]),
    );
    P.forEach((p, i) => {
      if (i % 5) puff(axis(p[3]) * 0.5 + p[0] * 0.5, p[1] - H * 0.01, p[2] * 0.8, true);
      puff(p[0], p[1] - H * 0.02, p[2], true);
      if (i % 3 === 2) brush.lay();
    });
    for (let i = 0; i < 4; i++) puff(axis(0.8) + (r() - 0.5) * H * 0.2, -H * (0.8 + 0.12 * r()), H * 0.08, true);
    brush.lay();
  },
};

// ---------- kept drawings, each at several sizes, so that small trees stay clean
// for every tree: the height of its drawing, and the room it needs from side to side as a share of that height
const SIZE = {
    ilo: [320, 1.6], blu: [320, 1.5], vlo: [360, 1.6], buc: [250, 1.86], gra: [440, 0.86], kno: [320, 0.8], bay: [330, 1.1],
    clo: [330, 1.6], ald: [300, 0.8], blo: [360, 1.35], pon: [720, 0.4], dfi: [720, 0.42], ced: [620, 0.46], sug: [760, 0.74],
    dog: [220, 1.4], seq: [860, 0.54], wfi: [680, 0.44], pin: [240, 1.2], jef: [680, 0.66], asp: [300, 0.7], rfi: [720, 0.36],
    jun: [340, 0.92], wwp: [560, 0.5], lod: [560, 0.44], hem: [560, 0.52], wbp: [340, 1.12], mat: [110, 5.1], map: [300, 1.4],
    cot: [380, 0.9], nut: [240, 0.72],
  },
  // how far the top of a drawing reaches over the height it was asked for: taken out again, so that heights are right
  OVER = {
    ilo: 1.04, blu: 1.03, vlo: 1.05, buc: 1.14, gra: 1.07, kno: 1.09, bay: 1.02, clo: 1.08, ald: 1.04, blo: 1.04, pon: 1.04,
    sug: 1.05, dog: 1.05, pin: 1.12, jef: 1.07, asp: 1.02, wwp: 1.05, lod: 1.03, mat: 1.05, map: 1.08, cot: 1.04,
  },
  FOOT = 1.06, // from the top of the picture down to the ground, in tree heights
  FULL = 1.1,
  kept = new Map();
export const VARIANTS = 3;
const halve = c => {
  const d = document.createElement('canvas');
  d.width = Math.max(1, Math.round(c.width / 2));
  d.height = Math.max(1, Math.round(c.height / 2));
  const x = d.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.drawImage(c, 0, 0, d.width, d.height);
  return d;
};
export const roomOf = kind => SIZE[kind][1];
const idOf = (kind, v, haze) => kind + v + (haze || '');
export const drawn = (kind, v) => kept.has(idOf(kind, v));
export function sprite(kind, v = 0, haze = '') {
  const id = idOf(kind, v, haze);
  let s = kept.get(id);
  if (s) return s;
  const [tall, room] = SIZE[kind];
  if (haze) {
    // the same tree, seen through air: only its small sizes, washed over with a color
    const from = sprite(kind, v);
    s = { ...from, sizes: from.sizes.slice(1).map(c => tint(c, haze)) };
  } else {
    const c = document.createElement('canvas');
    c.width = Math.ceil(tall * room);
    c.height = Math.ceil(tall * FULL);
    const x = c.getContext('2d');
    x.translate(c.width / 2, tall * FOOT);
    PAINT[kind](x, tall / (OVER[kind] || 1), rng(7919 * (v + 1) + kind.charCodeAt(0) * 131 + kind.charCodeAt(1) * 17 + kind.charCodeAt(2)));
    const sizes = [c];
    while (sizes.at(-1).height > 40) sizes.push(halve(sizes.at(-1)));
    s = { sizes, room };
  }
  kept.set(id, s);
  return s;
}
function tint(c, color) {
  const d = document.createElement('canvas');
  d.width = c.width;
  d.height = c.height;
  const x = d.getContext('2d');
  x.drawImage(c, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = color;
  x.fillRect(0, 0, d.width, d.height);
  return d;
}
// put a tree h pixels tall with its foot on (a, b)
export function stamp(x, kind, a, b, h, { v = 0, flip = false, haze = '', dpr = 2 } = {}) {
  const s = sprite(kind, v, haze),
    need = h * FULL * dpr * 0.8;
  let i = 0;
  while (i < s.sizes.length - 1 && s.sizes[i + 1].height >= need) i++;
  const w = s.room * h;
  if (!flip) return x.drawImage(s.sizes[i], a - w / 2, b - FOOT * h, w, FULL * h);
  x.save();
  x.translate(a, b);
  x.scale(-1, 1);
  x.drawImage(s.sizes[i], -w / 2, -FOOT * h, w, FULL * h);
  x.restore();
}
