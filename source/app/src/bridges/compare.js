// “Photograph and drawing”: a photograph of a bridge, and over it the lines that engineers drew of the same bridge. A line
// between the two can be dragged. Both come from the Historic American Engineering Record.
// scripts/bridges/overlays.py lays each drawing over its photograph. d_bridges.json, pairs, holds for each bridge
//   photo, lines   two pictures of the same size, w x h; the lines are light on black
//   focus          the height of the bridge in the photograph, 0 to 1: a low, wide stage keeps this part in sight
//   at             where the named parts are, as parts of the picture
import { H } from '../chart.js';
import { LZ, img } from '../data.js';
import { alive, calm, canvas, clamp, words } from '../kit.js';
import { A, btn, para } from '../tool.js';
import { notePair, rows } from './common.js';
import { PAIRS } from './pairs.js';

const WHITE = '#fff',
  HALO = 'rgba(6, 22, 38, .82)',
  REST = 0.4; // where the line comes to rest after it has drawn the bridge, unless pairs.js says otherwise
let last = PAIRS[0].id;

// The photograph as a blueprint: gray, then dark blue, then the engineers' lines in pale blue
function blueprint(photo, lines, w, h) {
  const sheet = (picture, steps) => {
    const c = document.createElement('canvas'),
      x = c.getContext('2d');
    c.width = w;
    c.height = h;
    x.drawImage(picture, 0, 0, w, h);
    steps.forEach(([mode, color]) => {
      x.globalCompositeOperation = mode;
      x.fillStyle = color;
      x.fillRect(0, 0, w, h);
    });
    return c;
  };
  const plan = sheet(photo, [
      ['saturation', '#808080'],
      ['multiply', '#33566f'],
      ['lighter', '#081729'],
    ]),
    x = plan.getContext('2d');
  x.globalCompositeOperation = 'screen';
  x.drawImage(sheet(lines, [['multiply', '#c4eeff']]), 0, 0);
  return plan;
}

// Both pictures of a bridge, ready to be drawn
const pictures = d =>
  Promise.all([img(d.photo), img(d.lines)]).then(([photo, lines]) => ({ photo, plan: blueprint(photo, lines, d.w, d.h) }));

// Where a picture lies on a stage of W x h: it fills the stage and keeps the bridge in sight. [left, top, width, height]
function fill(d, W, h) {
  const s = Math.max(W / d.w, h / d.h);
  return [(W - d.w * s) / 2, clamp(h / 2 - d.focus * d.h * s, h - d.h * s, 0), d.w * s, d.h * s];
}

// The tile of this page on the opening page of Cultural history: Yosemite Creek Bridge, half photograph, half drawing.
// Its arch lies high in the picture, where the words of the tile leave room
export function tile(b) {
  const W = 720,
    h = 600,
    d = LZ('bridges').pairs.yosemite,
    x = H('canvas', { width: W, height: h, 'aria-hidden': 'true' }, b).getContext('2d'),
    wide = (h / d.h) * d.w,
    place = [W / 2 - 0.42 * wide, 0, wide, h];
  pictures(d).then(
    ({ photo, plan }) => {
      x.drawImage(photo, ...place);
      x.beginPath();
      x.rect(W / 2, 0, W / 2, h);
      x.clip();
      x.drawImage(plan, ...place);
      x.fillStyle = WHITE;
      x.fillRect(W / 2, 0, 3, h);
    },
    () => {}, // on a broken connection the tile stays dark
  );
}

export function compare() {
  const here = alive(),
    D = LZ('bridges').pairs,
    art = {}; // the pictures that have arrived
  let id = last,
    cut = 1, // where the line stands: 0 at the left edge, 1 at the right edge
    g,
    box,
    set,
    held = false,
    raf = 0;
  const now = () => PAIRS.find(p => p.id === id);

  A.pane(host => {
    const v = H('div', { class: 'v br-cut' }, host);
    g = canvas(v, draw, {});
    box = H('div', { class: 't al-t' }, host);
  }, 'duo story');
  const seg = A.seg(
    PAIRS.map(p => [p.id, p.tab]),
    id,
    open,
  );
  seg.setAttribute('aria-label', 'Bridge');
  set = A.slider({
    min: 0,
    max: 100,
    v: 0,
    label: 'Drawing',
    on: v => {
      cut = 1 - v / 100;
      g.redraw();
    },
  });
  A.on(() => cancelAnimationFrame(raf));

  // ---------- the line follows a finger or the mouse
  const drag = e => {
    cancelAnimationFrame(raf);
    set(Math.round(100 - clamp(g.pos(e)[0] / g.W, 0, 1) * 100));
  };
  g.cv.addEventListener('pointerdown', e => {
    held = true;
    g.cv.setPointerCapture(e.pointerId);
    if (e.pointerType === 'mouse') drag(e);
  });
  g.cv.addEventListener('pointermove', e => held && drag(e));
  ['pointerup', 'pointercancel'].forEach(n => g.cv.addEventListener(n, () => (held = false)));
  document.querySelector('#ctl').addEventListener('input', halt);
  A.on(() => document.querySelector('#ctl').removeEventListener('input', halt));
  function halt() {
    cancelAnimationFrame(raf);
  }

  open(id);

  function open(to) {
    id = last = to;
    cancelAnimationFrame(raf);
    set(0);
    write();
    if (art[id]) return sweep();
    const mine = id;
    pictures(D[id]).then(both => {
      art[mine] = both;
      if (here() && mine === id) sweep();
    });
  }
  // first the photograph, then the line draws the bridge
  function sweep() {
    const to = 100 - (now().rest ?? REST) * 100;
    if (calm()) return set(to);
    const t0 = performance.now() + 450,
      step = t => {
        const k = clamp((t - t0) / 1300, 0, 1);
        set(Math.round(to * k * k * (3 - 2 * k)));
        if (k < 1) raf = requestAnimationFrame(step);
      };
    g.redraw();
    raf = requestAnimationFrame(step);
  }

  // ---------- the words
  function write() {
    const p = now();
    box.textContent = '';
    para(box, p.when, 'al-when');
    H('h3', {}, box, p.name);
    para(box, p.p);
    rows(box, p.rows);
    if (p.more) btn(box, p.more[0], () => A.go(p.more[1]));
    notePair(
      'Drag the line, or move the slider. Each drawing was turned and scaled to match its photograph; lettering and measurement lines are left out.',
      p.item,
      p.drawn,
    );
    g.cv.setAttribute(
      'aria-label',
      `Photograph of ${p.name.replace(/^The/, 'the')}, with the engineers’ drawing of it laid over the right part. ` +
        `The drawing names: ${p.tags.map(q => q[1]).join(', ')}.`,
    );
    box.scrollTop = 0;
  }

  // ---------- the picture
  function draw(x, W, h) {
    const p = now(),
      d = D[id],
      a = art[id];
    x.fillStyle = '#0c1a22';
    x.fillRect(0, 0, W, h);
    if (!a) return;
    const [left, top, wide, high] = fill(d, W, h),
      X = Math.round(cut * W);
    x.drawImage(a.photo, left, top, wide, high);
    caption(x, 'Photograph', X - 14, h - 14, 'right', X);
    if (X >= W) return;
    x.save();
    x.beginPath();
    x.rect(X, 0, W - X, h);
    x.clip();
    x.drawImage(a.plan, left, top, wide, high);
    p.tags.forEach(q => {
      const [u, v] = d.at[q[0]],
        px = left + u * wide;
      if (px > 4 && px < W - 4) tag(x, q, px, top + v * high, W, h, X); // a narrow screen shows only the middle
    });
    caption(x, 'Engineers’ drawing', X + 14, h - 14, 'left', W - X);
    x.restore();
    x.fillStyle = 'rgba(0, 0, 0, .35)';
    x.fillRect(X - 2.5, 0, 5, h);
    x.fillStyle = WHITE;
    x.fillRect(X - 1.5, 0, 3, h);
    knob(x, clamp(X, 18, W - 18), h * 0.5);
  }
  function caption(x, text, a, b, side, space) {
    x.font = "650 15px 'Source Sans 3',sans-serif";
    if (x.measureText(text).width + 26 < space) words(x, text, a, b, { s: 15, w: 650, a: side, c: WHITE, halo: HALO });
  }
  function knob(x, a, b) {
    x.beginPath();
    x.arc(a, b, 15, 0, 7);
    x.fill();
    x.strokeStyle = '#17415f';
    x.lineWidth = 2.4;
    x.lineCap = x.lineJoin = 'round';
    x.beginPath();
    [-1, 1].forEach(q => {
      x.moveTo(a + q * 4, b - 5);
      x.lineTo(a + q * 9, b);
      x.lineTo(a + q * 4, b + 5);
    });
    x.stroke();
  }
  // The name of a part, with a line to it. It comes when the line of the picture has passed the part and its name
  function tag(x, [, name, dx, dy, side = 'center'], px, py, W, h, X) {
    const small = W < 560,
      size = small ? 15 : 17,
      k = small ? 0.8 : 1;
    x.font = `650 ${size}px 'Source Sans 3',sans-serif`;
    const w = x.measureText(name).width,
      ey = clamp(py + dy * h * k, size + 10, h - 38),
      ex = clamp(
        px + dx * h * k,
        side === 'left' ? 8 : side === 'right' ? w + 8 : w / 2 + 8,
        W - (side === 'left' ? w + 8 : side === 'right' ? 8 : w / 2 + 8),
      ),
      from = Math.min(px, side === 'left' ? ex : side === 'right' ? ex - w : ex - w / 2);
    x.globalAlpha = clamp((from - X + 6) / 24, 0, 1);
    if (!x.globalAlpha) return void (x.globalAlpha = 1);
    const up = dy < 0;
    x.strokeStyle = WHITE;
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(side === 'left' ? ex - 5 : side === 'right' ? ex + 5 : ex, side === 'center' ? ey + (up ? 6 : -size) : ey - 5);
    x.stroke();
    x.fillStyle = WHITE;
    x.beginPath();
    x.arc(px, py, 4, 0, 7);
    x.fill();
    words(x, name, ex, ey, { s: size, w: 650, a: side, c: WHITE, halo: HALO });
    x.globalAlpha = 1;
  }
}
