// Sky, clouds, and behind them the real view from nine places on the way up. The views were worked out from elevation
// data (scripts/trees/step4_views.py), so Half Dome and the others stand where the eye sees them from there.
import { rng, clamp } from '../kit.js';
import { data } from './zones.js';

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const rgb = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`;
const TOP = [[142, 182, 205], [62, 122, 182]],
  FOOT = [[236, 233, 214], [208, 228, 238]],
  WOODS = [96, 116, 98];
const WIDE = 1500, // pixels of each view
  FADE = 130; // feet of climbing in which one view gives way to the next

export class Backdrop {
  constructor(ready) {
    const r = rng(77);
    this.clouds = [...Array(9)].map(() => [r(), r(), r()]);
    this.views = data().views.map((v, i, all) => ({ ...v, from: i ? all[i - 1].to : -1e9 }));
    this.ready = ready; // draw again when a view is unpacked
    this.peaks = []; // the mountains to name in this picture: [name, x, y, how clearly they can be seen]
  }
  // base: the foot of the drawn slope. roof: how far down the texts reach that cover the whole width on a phone.
  draw(x, W, H, e, base, air, roof) {
    const t = clamp((e - 1500) / 9500, 0, 1),
      g = x.createLinearGradient(0, 0, 0, base);
    g.addColorStop(0, rgb(mix(TOP[0], TOP[1], t)));
    g.addColorStop(1, rgb(mix(FOOT[0], FOOT[1], t)));
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    this.cloud(x, W, H, e);
    let low = 9; // the smallest scale in use
    this.peaks = [];
    this.from = []; // the places these views are seen from: [name, how clearly]
    for (const v of this.views) {
      const clear = Math.min(clamp((e - v.from) / FADE + 0.5, 0, 1), clamp((v.to - e) / FADE + 0.5, 0, 1)),
        near = e > v.from - 900 && e < v.to + 900 && this.unpack(v); // the next one is made ready in time
      if (!clear || !near) continue;
      const high = v.y - Math.min(v.y - 120, ...v.peaks.map(p => p[2])),
        s = Math.max(Math.min(H / 487, (base - roof - 54) / high), (W + 140) / WIDE),
        left = W / 2 - (WIDE / 2 + clamp((e - v.e) * 0.05, -66, 66)) * s,
        top = base - v.y * s;
      low = Math.min(low, s);
      x.globalAlpha = clear;
      x.drawImage(v.im, left, top, WIDE * s, v.im.naturalHeight * s);
      v.peaks.forEach(([name, a, b]) => this.peaks.push([name, left + a * s, top + b * s, clear]));
      this.from.push([v.n, clear]);
    }
    x.globalAlpha = 1;
    // mist where the view meets the drawn slope. The views end 50 of their pixels below it.
    const mist = mix(WOODS, air, 0.6),
      m = x.createLinearGradient(0, base - 45, 0, base + 45 * low);
    m.addColorStop(0, rgb(mist, 0));
    m.addColorStop(0.6, rgb(mist, 0.4));
    m.addColorStop(1, rgb(mist));
    x.fillStyle = m;
    x.fillRect(0, base - 45, W, H);
  }
  unpack(v) {
    if (!v.im) {
      v.im = new Image();
      v.im.onload = this.ready;
      v.im.src = 'data:image/webp;base64,' + v.img;
    }
    return v.im.complete && v.im.naturalWidth > 0;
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
}
