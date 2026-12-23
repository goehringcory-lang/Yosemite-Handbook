// Sky and far ridges behind the climb
import { rng, clamp } from '../kit.js';

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const rgb = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`;
const TOP = [[142, 182, 205], [62, 122, 182]],
  FOOT = [[236, 233, 214], [208, 228, 238]];

export class Backdrop {
  constructor() {
    const r = rng(77);
    this.waves = [...Array(26)].map(() => [r(), r(), r()]);
    this.clouds = [...Array(9)].map(() => [r(), r(), r()]);
  }
  draw(x, W, H, e, base, air) {
    const t = clamp((e - 1500) / 9500, 0, 1),
      g = x.createLinearGradient(0, 0, 0, base);
    g.addColorStop(0, rgb(mix(TOP[0], TOP[1], t)));
    g.addColorStop(1, rgb(mix(FOOT[0], FOOT[1], t)));
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    this.cloud(x, W, H, e);
    for (let k = 0; k < 3; k++) this.ridge(x, W, H, e, base, air, k);
  }
  cloud(x, W, H, e) {
    x.fillStyle = 'rgba(255,255,255,.5)';
    this.clouds.forEach(([a, b, c]) => {
      const cx = ((((a * 2600 - e * 0.05) % 2600) + 2600) % 2600) - 300,
        cy = H * (0.05 + 0.2 * b),
        s = 20 + 34 * c;
      if (cx > W + 200) return;
      for (let i = -2; i <= 2; i++) {
        x.beginPath();
        x.ellipse(cx + i * s * 0.8, cy + Math.abs(i) * s * 0.12, s * (1 - Math.abs(i) * 0.18), s * 0.34, 0, 0, 7);
        x.fill();
      }
    });
  }
  // the ridges grow from soft hills to sharp peaks on the way up
  ridge(x, W, H, e, base, air, k) {
    const speed = [0.06, 0.12, 0.22][k],
      sharp = u => clamp((u - 3500) / 6000, 0, 1),
      rise = H * [0.4, 0.29, 0.19][k];
    const y = a => {
      const u = e + (a - W / 2) / speed / 6,
        s = sharp(u),
        p = (a - W / 2 + e * speed * 6) / 6;
      let v = 0;
      this.waves.slice(k * 6, k * 6 + 6).forEach(([q, w], i) => {
        const f = Math.sin(p / (26 / (i + 1) ** 0.9) + q * 9) * (0.5 + w);
        v += ((1 - s) * f + s * (1 - 2 * Math.abs(f) ** 0.8)) / (i + 1.4);
      });
      return base - rise * (0.62 + 0.3 * v * (0.35 + 0.65 * s)) + (a - W / 2) * -0.02;
    };
    x.fillStyle = rgb(mix([92, 112, 118], air, [0.82, 0.7, 0.55][k]));
    x.beginPath();
    x.moveTo(0, H);
    for (let a = 0; a <= W + 4; a += 4) x.lineTo(a, y(a));
    x.lineTo(W, H);
    x.fill();
  }
}
