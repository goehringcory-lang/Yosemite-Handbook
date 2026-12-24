// The Dome Fire of 2026 from the air: before it, after it, and how hard it burned, with a line to slide across. Three
// pictures rendered in Blender from satellite pictures, heights and tree heights.
import { tip } from '../chart.js';
import { LZ, img } from '../data.js';
import { alive, canvas, words, calm, clamp, covered, meets } from '../kit.js';
import { A } from '../tool.js';

const CLASSES = [
  ['Unchanged', '#a9cf9a', 'Satellite imagery shows almost no change here. Bare rock appears the same.'],
  ['Low severity', '#e9dd84', 'Fire moved along the ground, leaving most trees green.'],
  ['Low to moderate', '#f2a33a', 'Some trees turned brown.'],
  ['Moderate to high', '#d8502a', 'Many trees turned brown or black.'],
  ['High severity', '#c21f4a', 'Little green vegetation remained.'],
];
const HALO = 'rgba(6,13,16,.85)';

export async function domefire() {
  const open = alive(),
    S = LZ('domefire'),
    pics = {};
  let g = null,
    map = null,
    right = 'hard',
    cut = 1,
    aim = 0.3,
    grabbed = false;
  // where the picture stands: it fills a wide stage; on a phone it lies below the headline
  const place = (W, H) => {
    const slim = W < 700,
      w = slim ? Math.max(W * 1.18, (H - 96) * 1.55) : Math.max(W, H * 2),
      h = w / 2;
    return { x: (W - w) * (slim ? 0.56 : 0.5), y: slim ? H - h + h * 0.12 : (H - h) * 0.58, w, h };
  };
  const draw = (x, W, H) => {
    x.clearRect(0, 0, W, H);
    const p = place(W, H),
      a = pics.before,
      b = pics[right],
      at = cut * W;
    if (a) x.drawImage(a, p.x, p.y, p.w, p.h);
    if (b) {
      x.save();
      x.beginPath();
      x.rect(at, 0, W - at, H);
      x.clip();
      x.drawImage(b, p.x, p.y, p.w, p.h);
      x.restore();
    }
    if (!a && !b) return;
    // the top melts into the page above, so that the headline can be read
    const top = Math.max(0, p.y),
      s = x.createLinearGradient(0, top, 0, top + p.h * 0.3);
    s.addColorStop(0, W < 700 ? 'rgba(14,26,31,1)' : 'rgba(10,18,22,.72)');
    s.addColorStop(1, 'rgba(10,18,22,0)');
    x.fillStyle = s;
    x.fillRect(0, top, W, p.h * 0.3);
    const over = covered(x.canvas);
    x.font = "650 16px 'Source Sans 3',sans-serif";
    for (const [name, [u, v]] of Object.entries(S.names)) {
      const px = p.x + (u / 100) * p.w,
        py = p.y + (v / 100) * p.h,
        half = x.measureText(name).width / 2 + 6;
      if (py < top + 34 || px < 60 || px > W - 60 || meets([px - half, py - 38, px + half, py], over)) continue;
      x.fillStyle = '#fff';
      x.fillRect(px - 0.75, py - 16, 1.5, 14);
      words(x, name, px, py - 21, { s: 16, w: 650, a: 'center', c: '#fff', halo: HALO });
    }
    // the line, with a handle
    if (cut > 0.002 && cut < 0.998) {
      const y = H * 0.62;
      x.fillStyle = '#fff';
      x.fillRect(at - 1.25, top, 2.5, H - top);
      x.beginPath();
      x.arc(at, y, 17, 0, 7);
      x.fill();
      x.fillStyle = '#14313a';
      for (const d of [-1, 1]) {
        x.beginPath();
        x.moveTo(at + d * 11, y);
        x.lineTo(at + d * 4, y - 6);
        x.lineTo(at + d * 4, y + 6);
        x.fill();
      }
      const l = 'October 2025',
        r = right === 'hard' ? 'Burn severity' : 'October 2026';
      if (at > 130) words(x, l, at - 14, H - 14, { s: 16, w: 700, a: 'right', c: '#fff', halo: HALO });
      if (W - at > 170) words(x, r, at + 14, H - 14, { s: 16, w: 700, c: '#fff', halo: HALO });
    }
  };
  A.pane(h => {
    g = canvas(h, draw, {
      'aria-label':
        'The Dome Fire area from the west, before and after the fire, colored by burn severity',
    });
  }, 'opener');
  const say = () =>
    right === 'hard'
      ? A.read(
          'A patchwork, not a wasteland',
          'More than half of the burned area remained unchanged or burned at low severity. Only one acre in twenty burned at high severity.',
        )
      : A.read('One year apart', 'The same slopes on October 12, 2025, and October 17, 2026, after the fire.');
  const set = A.slider({
    min: 0,
    max: 100,
    v: 100,
    label: innerWidth < 700 ? 'Slide' : 'Compare before and after',
    step: 0.5,
    f: v => (v >= 100 ? 'Before' : v <= 0 ? 'After' : ''),
    on: v => {
      cut = v / 100;
      g.redraw();
    },
  });
  A.seg(
    [
      ['hard', 'Burn severity'],
      ['after', 'After the fire'],
    ],
    right,
    k => {
      right = k;
      say();
      g.redraw();
    },
  );
  say();
  A.legend(CLASSES.map(([l, c], i) => ({ c, l: `${l}, ${Math.round(S.shares[i])}%` })));
  A.note(
    'Rendered in 3D from Sentinel-2 satellite imagery, USGS elevation data, and a tree-height map. The trees are drawn slightly larger than life. Burn severity is this project’s calculation from the two satellite images, not the official severity map. Vertical elevation is exaggerated 1.5 times.',
  );
  A.table(
    ['Burn severity', 'Share of burned area'],
    CLASSES.map(([l], i) => [l, S.shares[i] + '%']),
  );

  const under = e => {
    if (!map) return 0;
    const [px, py] = g.pos(e),
      p = place(g.W, g.H),
      i = Math.floor(((px - p.x) / p.w) * map.w),
      j = Math.floor(((py - p.y) / p.h) * map.h);
    return px < cut * g.W || i < 0 || j < 0 || i >= map.w || j >= map.h
      ? 0
      : Math.round(map.d[(j * map.w + i) * 4] / 50);
  };
  const slide = e => set(clamp(Math.round((g.pos(e)[0] / g.W) * 200) / 2, 0, 100));
  g.cv.style.touchAction = 'pan-y';
  g.cv.style.cursor = 'ew-resize';
  g.cv.addEventListener('pointerdown', e => {
    grabbed = true;
    aim = null;
    g.cv.setPointerCapture(e.pointerId);
    tip(null);
    slide(e);
  });
  g.cv.addEventListener('pointerup', () => (grabbed = false));
  g.cv.addEventListener('pointercancel', () => (grabbed = false));
  g.cv.addEventListener('pointermove', e => {
    if (grabbed) return slide(e);
    const k = under(e);
    tip(e, k ? [CLASSES[k - 1][0], [CLASSES[k - 1][2], '', CLASSES[k - 1][1]]] : null);
  });
  g.cv.addEventListener('pointerleave', () => tip(null));

  const [a, b, m] = await Promise.all([img(S.before), img(S.hard), img(S.classes)]);
  if (!open()) return;
  pics.before = a;
  pics.hard = b;
  {
    const c = document.createElement('canvas');
    c.width = m.width;
    c.height = m.height;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(m, 0, 0);
    map = { w: c.width, h: c.height, d: x.getImageData(0, 0, c.width, c.height).data };
  }
  // the line comes in from the right once, and stops where both sides can be seen
  if (calm()) set(aim * 100);
  else {
    const t0 = performance.now();
    const go = now => {
      if (!open() || aim == null) return;
      const k = clamp((now - t0 - 500) / 2600, 0, 1),
        s = k * k * (3 - 2 * k);
      set(Math.round((1 - s * (1 - aim)) * 200) / 2);
      if (k < 1) requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  }
  const c = await img(S.after);
  if (!open()) return;
  pics.after = c;
  g.redraw();
}
