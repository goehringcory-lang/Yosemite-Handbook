// The Firefall at night: embers pushed over the edge of Glacier Point.
// Used by the timeline. The drawn show that was on the Firefall page is kept in scripts/firefall/removed_show.
import { clamp, rng } from '../kit.js';

const STARS = (() => {
  const r = rng(77);
  return Array.from({ length: 150 }, () => [r(), r() * 0.62, 0.4 + r() * 1.1, r()]);
})();
const SPARKS = (() => {
  const r = rng(5);
  return Array.from({ length: 420 }, () => [r(), r(), r(), r()]);
})();

// The edge of the cliff: [across, down] as parts of the width and height. The embers fall from the lip
// to a ledge, a little more than a quarter of the way down.
const LIP = [0.6, 0.19],
  LEDGE = [0.578, 0.385],
  WALL = [
    [1, 0.1],
    [0.86, 0.085],
    [0.77, 0.12],
    [0.7, 0.115],
    [0.655, 0.15],
    [0.63, 0.165],
    LIP,
    [0.604, 0.29],
    [0.601, 0.378],
    [0.55, 0.392],
    [0.562, 0.44],
    [0.572, 0.56],
    [0.573, 0.7],
    [0.55, 0.8],
    [0.5, 0.88],
    [0.44, 0.93],
  ];

// fall: how far down the embers have come, from 0 to 1. strength: how many there are. t: seconds, for the flicker
export function drawFirefall(x, W, H, { fall = 1, strength = 1, t = 0, dark = 1 } = {}) {
  const px = (a, b) => [a * W, b * H],
    sky = x.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#050914');
  sky.addColorStop(0.7, '#101a33');
  sky.addColorStop(1, '#0b1220');
  x.fillStyle = sky;
  x.fillRect(0, 0, W, H);
  STARS.forEach(([a, b, r, f]) => {
    x.fillStyle = `rgba(226,234,255,${(0.35 + 0.45 * Math.abs(Math.sin(f * 40 + t * (0.4 + f)))) * dark})`;
    x.fillRect(a * W, b * H, r, r);
  });
  // far wall of the Valley, then the cliff below Glacier Point
  x.fillStyle = '#0c1424';
  x.beginPath();
  x.moveTo(0, H);
  [
    [0, 0.42],
    [0.09, 0.36],
    [0.16, 0.4],
    [0.24, 0.34],
    [0.33, 0.45],
    [0.45, 0.62],
    [0.6, 0.8],
  ].forEach(p => x.lineTo(...px(...p)));
  x.lineTo(W, H);
  x.fill();
  const rock = x.createLinearGradient(0.5 * W, 0, W, 0);
  rock.addColorStop(0, '#2a2f3d');
  rock.addColorStop(0.5, '#1b2130');
  rock.addColorStop(1, '#131826');
  x.fillStyle = rock;
  x.beginPath();
  x.moveTo(W, H);
  WALL.forEach(p => x.lineTo(...px(...p)));
  x.lineTo(...px(0.36, 1));
  x.fill();
  const [ax, ay] = px(...LIP),
    base = LEDGE[1] * H,
    length = (base - ay) * clamp(fall, 0, 1),
    drift = v => (LEDGE[0] - LIP[0]) * W * v * v; // the stream leans out a little from the wall
  if (fall > 0) {
    // light on the rock
    const glow = x.createRadialGradient(ax, ay + length * 0.4, 0, ax, ay + length * 0.4, H * 0.36);
    glow.addColorStop(0, `rgba(255,120,40,${0.42 * strength})`);
    glow.addColorStop(1, 'rgba(255,90,20,0)');
    x.fillStyle = glow;
    x.fillRect(0, 0, W, H);
    // the stream: many short strokes, brightest at the top
    x.save();
    x.globalCompositeOperation = 'lighter';
    x.lineCap = 'round';
    const wide = Math.max(5, W * 0.012) * (0.4 + 0.6 * strength);
    SPARKS.slice(0, Math.round(SPARKS.length * (0.25 + 0.75 * strength))).forEach(([a, b, c, d]) => {
      const v = (a + t * (0.09 + 0.05 * b)) % 1,
        y = ay + v * (base - ay);
      if (y > ay + length) return;
      const spread = wide * (0.5 + 1.7 * v),
        sx = ax - 3 + drift(v) + (b - 0.5) * 2 * spread * (c < 0.12 ? 2.4 : 1),
        k = 1 - v * 0.55;
      x.strokeStyle = `rgba(255,${Math.round(90 + 130 * k * d)},${Math.round(30 + 70 * k * c)},${0.62 * k})`;
      x.lineWidth = 0.8 + 1.7 * c;
      x.beginPath();
      x.moveTo(sx, y);
      x.lineTo(sx + (b - 0.5) * 2, Math.min(base, y + H * (0.008 + 0.014 * d)));
      x.stroke();
    });
    if (fall > 0.96) {
      const foot = x.createRadialGradient(ax + drift(1), base, 0, ax + drift(1), base, H * 0.09);
      foot.addColorStop(0, `rgba(255,160,70,${0.75 * strength})`);
      foot.addColorStop(1, 'rgba(255,110,30,0)');
      x.fillStyle = foot;
      x.fillRect(0, 0, W, H);
      // a few coals jump over the ledge and go out on the way down
      SPARKS.slice(0, Math.round(26 * strength)).forEach(([a, b, c, d]) => {
        const v = (a + t * (0.05 + 0.03 * b)) % 1;
        x.fillStyle = `rgba(255,${Math.round(120 + 70 * d)},60,${0.8 * (1 - v)})`;
        x.fillRect(LEDGE[0] * W - W * (0.012 + 0.03 * b), base + v * H * 0.24, 1.6, 1.6 + 2 * c);
      });
    }
    x.restore();
  }
  // the fire on the edge
  const fire = x.createRadialGradient(ax + W * 0.012, ay - 2, 0, ax + W * 0.012, ay - 2, H * 0.09);
  fire.addColorStop(0, `rgba(255,214,130,${0.95 * strength})`);
  fire.addColorStop(0.3, `rgba(255,140,50,${0.6 * strength})`);
  fire.addColorStop(1, 'rgba(255,110,30,0)');
  x.fillStyle = fire;
  x.fillRect(0, 0, W, H);
  // trees and lights of the camp
  const r = rng(11);
  x.fillStyle = '#05080f';
  for (let a = 0; a < W; a += W * 0.018) {
    const h = H * (0.07 + 0.09 * r());
    x.beginPath();
    x.moveTo(a - W * 0.013, H);
    x.lineTo(a, H - h);
    x.lineTo(a + W * 0.013, H);
    x.fill();
  }
  x.fillStyle = '#ffd98a';
  for (let i = 0; i < 9; i++) x.fillRect((0.06 + 0.32 * r()) * W, H * (0.955 + 0.03 * r()), 2.2, 2.2);
}
