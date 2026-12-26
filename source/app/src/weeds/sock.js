// Nine kinds of weed seeds on a hiker's sock, at true scale, and each of them up close. The pictures were rendered in
// Blender (scripts/weeds/render) and lie in data/d_weedsock.json, with the place of every seed.
import { tip } from '../chart.js';
import { LZ, img } from '../data.js';
import { alive, calm, canvas, clamp, css, headRoom, words } from '../kit.js';
import { A } from '../tool.js';
import { SEEDS } from './text.js';

const INCH = 2.54,
  // how long the line of a scale may be, in inches
  SCALES = [
    [1, '1 inch'],
    [1 / 2, '½ inch'],
    [1 / 4, '¼ inch'],
    [1 / 8, '⅛ inch'],
    [1 / 16, '1/16 inch'],
  ],
  WHITE = 'rgba(255,255,255,.92)',
  WARM = '#ffd77a',
  HALO = 'rgba(8,14,16,.82)';

export async function weedsock() {
  const open = alive(),
    S = LZ('weedsock'),
    PLACES = LZ('weeds'),
    [w0, h0] = S.size,
    seeds = S.seeds.map(s => {
      const more = SEEDS[s.k],
        k = PLACES.w.findIndex(w => w[1] === more.latin);
      return { ...s, ...more, places: PLACES.p.filter(p => p[6].some((v, i) => i % 2 === 0 && v === k)).length };
    });
  let sock = null,
    close = {}, // the close-ups that have arrived
    chosen = null,
    over = null,
    from = 0.62, // which part of the picture is in the middle of a narrow window: here it was, and here it goes
    to = 0.62,
    t0 = 0,
    g = null;

  // where the picture lies. On a wide window it covers everything, with the leg right of the middle and the words on the
  // left. On a phone it lies under the words and moves until the chosen seed can be seen
  const place = (W, H) => {
    const slim = W < 760,
      top = slim ? headRoom() - 6 : 0,
      s = slim ? (H - top) / h0 : Math.max(W / w0, H / h0),
      [w, h] = [w0 * s, h0 * s],
      t = clamp((performance.now() - t0) / 500, 0, 1),
      middle = from + (to - from) * (1 - (1 - t) ** 3);
    return {
      slim,
      w,
      h,
      x: clamp(slim ? W / 2 - middle * w : W * 0.635 - 0.62 * w, W - w, 0),
      y: slim ? top : (H - h) / 2,
    };
  };
  const ring = (s, p) => [p.x + s.at[0] * p.w, p.y + s.at[1] * p.h, Math.max(13, (s.ring / S.cm) * p.w)];

  const draw = (x, W, H) => {
    x.clearRect(0, 0, W, H);
    if (!sock) return;
    const p = place(W, H);
    x.drawImage(sock, p.x, p.y, p.w, p.h);
    if (p.slim) {
      const f = x.createLinearGradient(0, p.y, 0, p.y + 46);
      f.addColorStop(0, css('--bg'));
      f.addColorStop(1, 'transparent');
      x.fillStyle = f;
      x.fillRect(0, p.y - 1, W, 48);
    }
    const names = W >= 1000,
      lens = chosen && lensAt(W, H, p);
    if (lens) beam(x, ring(chosen, p), lens);
    for (const s of seeds) {
      const [a, b, r] = ring(s, p),
        lit = s === chosen || s === over;
      if (a < -r || a > W + r) continue;
      x.lineWidth = lit ? 3 : 1.6;
      for (const [color, by] of [
        [HALO, 1.5],
        [lit ? WARM : WHITE, 0],
      ]) {
        x.strokeStyle = color;
        x.beginPath();
        x.arc(a, b, r + by, 0, 7);
        x.stroke();
      }
      if (!names && !lit) continue;
      const [u, v, side] = s.name,
        [m, n] = names ? [p.x + u * p.w, p.y + v * p.h] : [clamp(a, 60, W - 60), b - r - 9],
        o = { s: 16, w: 650, a: names ? side : 'center', c: lit ? WARM : '#fff', halo: HALO };
      if (names) {
        // a line from the ring to its name
        const end = m + (side === 'left' ? -7 : 7),
          far = Math.hypot(end - a, n - 5 - b);
        x.strokeStyle = lit ? WARM : 'rgba(255,255,255,.6)';
        x.lineWidth = lit ? 1.8 : 1.2;
        x.beginPath();
        x.moveTo(a + ((end - a) / far) * r, b + ((n - 5 - b) / far) * r);
        x.lineTo(end, n - 5);
        x.stroke();
      }
      words(x, s.short, m, n, o);
    }
    if (lens) glass(x, lens);
  };

  // the window with the close-up: its place, the light that falls into it, and the seed with a scale
  const lensAt = (W, H, p) => {
      const room = H - headRoom() - 40,
        w = p.slim ? 176 : clamp((room * 4) / 3, 190, 372),
        h = w * 0.75,
        [a, b, r] = ring(chosen, p),
        hides = p.slim && a - r < w + 14 && b + r > H - h - 14;
      return { x: p.slim ? (hides ? W - w - 12 : 12) : 24, y: H - h - (p.slim ? 12 : 22), w, h };
    },
    beam = (x, [a, b, r], l) => {
      const side = a > l.x + l.w / 2 ? l.x + l.w : l.x;
      x.fillStyle = 'rgba(255,240,205,.13)';
      x.strokeStyle = 'rgba(255,240,205,.42)';
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(side, l.y + 6);
      x.lineTo(a, b - r);
      x.lineTo(a, b + r);
      x.lineTo(side, l.y + l.h - 6);
      x.fill();
      x.stroke();
    },
    glass = (x, l) => {
      const shape = () => {
        x.beginPath();
        x.roundRect(l.x, l.y, l.w, l.h, 12);
      };
      x.save();
      x.shadowColor = 'rgba(0,0,0,.6)';
      x.shadowBlur = 22;
      x.fillStyle = '#12211f';
      shape();
      x.fill();
      x.restore();
      x.save();
      shape();
      x.clip();
      if (close[chosen.k]) x.drawImage(close[chosen.k], l.x, l.y, l.w, l.h);
      x.restore();
      x.strokeStyle = WARM;
      x.lineWidth = 2;
      shape();
      x.stroke();
      const cm = l.w / chosen.cm,
        [long, text] = SCALES.find(([v]) => v * INCH * cm < l.w * 0.56),
        [a, b] = [l.x + 14, l.y + l.h - 13];
      x.fillStyle = '#fff';
      x.fillRect(a, b - 1, long * INCH * cm, 2.5);
      x.fillRect(a, b - 5, 2, 10);
      x.fillRect(a + long * INCH * cm - 2, b - 5, 2, 10);
      words(x, text, a, b - 9, { s: 15, w: 600, c: '#fff', halo: HALO });
    };

  A.tall(560);
  A.room(440);
  A.pane(h => {
    g = canvas(h, draw, {
      'aria-label': `A hiker’s ankle in a knitted sock and a boot, covered with the seeds of nine kinds of weeds: ${seeds.map(s => s.short.toLowerCase()).join(', ')}`,
    });
  }, 'opener weedsock');

  const say = () => {
    if (!chosen)
      return A.read(
        'Weed seeds ride on socks and fur',
        'All nine kinds on this sock grew in the park in 1998 and 1999. Barbs, hooks, and bristles hold them in cloth. Select a seed to see it up close.',
      );
    A.read(chosen.t, `${chosen.b} Crews found it at ${chosen.places} of ${PLACES.p.length} places in 1998 and 1999.`);
  };
  const choose = s => {
    chosen = s;
    [...seg.children].forEach((b, i) => b.setAttribute('aria-pressed', (seeds[i - 1] || null) === s));
    const now = clamp((performance.now() - t0) / 500, 0, 1);
    from += (to - from) * (1 - (1 - now) ** 3);
    to = s?.middle || 0.62;
    t0 = calm() || from === to ? 0 : performance.now();
    say();
    const move = () => {
      g.redraw();
      if (open() && performance.now() - t0 < 560) requestAnimationFrame(move);
    };
    move();
  };
  const seg = A.seg([[-1, 'All nine'], ...seeds.map((s, i) => [i, s.tab || s.short])], -1, i =>
    choose(seeds[i] || null),
  );
  say();
  A.note(
    'A 3D rendering made for this handbook, not a photograph. Seeds, sock, and boot share one scale, based on published measurements; their arrangement is illustrated. To leave weeds behind, brush off your boots, socks, and gear before and after a hike.',
  );
  A.table(
    ['Seed', 'Length', 'What holds or carries it', 'Years alive in soil', 'Places in 1998 and 1999'],
    seeds.map(s => [s.short, s.size, s.way, s.years, s.places]),
    'the seeds',
  );

  const at = e => {
    const [a, b] = g.pos(e),
      p = place(g.W, g.H);
    return seeds
      .map(s => {
        const [m, n, r] = ring(s, p),
          [u, v, side] = s.name,
          left = p.x + u * p.w - (side === 'right' ? 110 : 0),
          named = g.W >= 1000 && a > left && a < left + 110 && Math.abs(b - p.y - v * p.h + 5) < 14;
        return [named ? 0 : Math.hypot(a - m, b - n) / Math.max(22, r + 6), s];
      })
      .filter(([d]) => d < 1)
      .sort((q, z) => q[0] - z[0])[0]?.[1];
  };
  g.cv.addEventListener('pointermove', e => {
    const s = at(e);
    g.cv.style.cursor = s ? 'pointer' : '';
    tip(e, s && s !== chosen ? [s.short, s.size, 'Select to see it up close'] : null);
    if (s === over) return;
    over = s;
    g.redraw();
  });
  g.cv.addEventListener('pointerleave', () => {
    over = null;
    tip(null);
    g.redraw();
  });
  // a tap on the close-up closes it, also where it hides a ring
  g.cv.addEventListener('click', e => {
    const [a, b] = g.pos(e),
      l = chosen && lensAt(g.W, g.H, place(g.W, g.H)),
      s = l && a > l.x && a < l.x + l.w && b > l.y && b < l.y + l.h ? null : at(e);
    tip(null);
    choose(s && s !== chosen ? s : null);
  });

  sock = await img(S.p);
  if (!open()) return;
  g.redraw();
  for (const s of S.seeds) {
    const i = await img(s.p);
    if (!open()) return;
    close[s.k] = i;
    g.redraw();
  }
}
