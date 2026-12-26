// “A bridge squeezes the river”: the same arch in rivers of different natural widths, seen from upstream. Streaks on the water
// show how the current speeds up where the bridge leaves it less room. d_bridges.json, river, holds
//   base, w, h   the river without its bridge
//   add          for each state what is different: a picture, and where it lies: [left, top, width, height]
//   water        for each state the water that can be seen, as a picture that is clear everywhere else
//   m            the matrix from a place on the water (feet across, feet downstream) to a place in the picture, 0 to 1
//   open         half the opening of the arch, in feet
// The pictures are 3D renderings (scripts/bridges/river.py).
import { H } from '../chart.js';
import { LZ, img } from '../data.js';
import { alive, calm, canvas, clamp, rng, words } from '../kit.js';
import { A, para } from '../tool.js';
import { noteSources, rows } from './common.js';
import { AWAY, DEBATE, RIVERS } from './river_text.js';

const WHITE = '#fff',
  GOLD = '#ffd34d',
  TAKEN = '#ff9b5c',
  HALO = 'rgba(8, 18, 22, .85)',
  FROM = -96, // the streaks run from here to there, in feet downstream of the bridge
  TO = 210,
  NOTE =
    'Illustration. The arch stays the same; the river’s natural width changes by the share that a study measured in 1978. Streaks run faster where the channel is narrower.';
const ease = t => {
  const k = clamp(t, 0, 1);
  return k * k * (3 - 2 * k);
};

export function river() {
  const here = alive(),
    D = LZ('bridges').river,
    art = {},
    r = rng(5),
    // each streak keeps its lane between the middle and the bank
    drops = Array.from({ length: 170 }, () => ({ lane: (r() * 2 - 1) * 0.96, y: FROM + r() * (TO - FROM), long: 0.7 + r() * 0.6 }));
  let id = 's48',
    gone = false, // the bridge is taken away
    talk = false, // the words are about the question whether to keep the bridges
    g,
    box,
    flow = null, // the streaks, before they are cut to the water that can be seen
    raf = 0,
    last = 0;
  const now = () => RIVERS.find(q => q.id === id),
    state = () => (gone ? 'none' : id);

  A.pane(host => {
    const v = H('div', { class: 'v br-river' }, host);
    g = canvas(v, draw, {});
    box = H('div', { class: 't al-t' }, host);
  }, 'duo story');
  const seg = A.seg(
      RIVERS.map(q => [q.id, q.tab]),
      id,
      to => {
        id = to;
        gone = talk = false;
        show();
      },
    ),
    take = A.btn('Take the bridge away', () => {
      gone = !gone;
      id = 's48';
      talk = false;
      show();
    }),
    ask = A.btn('Keep or remove?', () => {
      talk = !talk;
      if (talk) {
        id = 's48';
        gone = false;
      }
      show();
    });
  seg.setAttribute('aria-label', 'Bridge');
  A.on(() => cancelAnimationFrame(raf));

  const load = [['none', img(D.base), img(D.water.none)], ...RIVERS.map(q => [q.id, img(D.add[q.id][0]), img(D.water[q.id])])];
  load.forEach(([key, ...two]) =>
    Promise.all(two).then(([picture, water]) => {
      art[key] = { picture, water };
      if (here()) g.redraw();
    }),
  );
  show();
  if (!calm()) raf = requestAnimationFrame(tick);

  function tick(t) {
    raf = requestAnimationFrame(tick);
    if (t - last < 30) return;
    const dt = Math.min(0.06, (t - last) / 1000);
    last = t;
    drops.forEach(d => {
      d.y += speed(d.y) * (1 - 0.35 * d.lane * d.lane) * 17 * dt;
      if (d.y > TO) d.y = FROM - r() * 14;
    });
    g.redraw();
  }

  // ---------- the river: half the width that the current fills at a place downstream, and how fast it runs there
  function wide() {
    return D.open / (1 - now().share);
  }
  function half(y) {
    const w = wide();
    if (gone) return w - 3;
    return D.open - 3 + (w - D.open) * (y < 0 ? ease((-y - 23) / 34) : ease((y - 24) / 150));
  }
  const speed = y => (wide() / half(y)) ** 1.15;

  // ---------- the words
  function show() {
    const q = now();
    [...seg.children].forEach((b, i) => b.setAttribute('aria-pressed', RIVERS[i].id === id && !gone));
    take.textContent = gone ? 'Put the bridge back' : 'Take the bridge away';
    take.setAttribute('aria-pressed', gone);
    ask.setAttribute('aria-pressed', talk);
    box.textContent = '';
    if (talk) {
      para(box, DEBATE.when, 'al-when');
      H('h3', {}, box, DEBATE.name);
      DEBATE.p.forEach(p => para(box, p));
    } else {
      const s = gone ? AWAY : q;
      para(box, s.name, 'al-when');
      H('h3', {}, box, gone ? s.big : `${s.big} of the channel taken`);
      para(box, s.p);
      if (s.rows) rows(box, s.rows);
    }
    talk ? noteSources('Illustration.', ['br_rod', 'br_trust', 'br_register', 'br_projects']) : noteSources(NOTE, ['br_restore', 'br_usgs']);
    box.scrollTop = 0;
    g.cv.setAttribute(
      'aria-label',
      gone
        ? 'Illustration of the river without the bridge: the current runs evenly across the whole channel.'
        : `Illustration of a stone bridge that takes ${q.big.toLowerCase()} of the river’s natural channel. The current speeds up under the arch${q.below ? ' and digs into the riverbed below it' : ''}.`,
    );
    g.redraw();
  }

  // ---------- the picture
  function draw(x, W, h) {
    x.fillStyle = '#23403f';
    x.fillRect(0, 0, W, h);
    const base = art.none,
      s = Math.max(W / D.w, h / D.h),
      left = (W - D.w * s) / 2,
      top = (h - D.h * s) / 2,
      m = D.m,
      at = (a, b) => {
        const k = m[6] * a + m[7] * b + m[8];
        return [left + ((m[0] * a + m[1] * b + m[2]) / k) * D.w * s, top + ((m[3] * a + m[4] * b + m[5]) / k) * D.h * s];
      };
    if (!base) return;
    x.drawImage(base.picture, left, top, D.w * s, D.h * s);
    const a = art[state()];
    if (!a) return;
    if (!gone) {
      const [, b] = D.add[id];
      x.drawImage(a.picture, left + b[0] * s, top + b[1] * s, b[2] * s, b[3] * s);
    }
    current(x, W, h, at, a.water, left, top, s);
    signs(x, W, h, at);
  }
  // the streaks, cut to the water that is not hidden by the bridge
  function current(x, W, h, at, water, left, top, s) {
    const d = x.canvas.width / W;
    flow ||= document.createElement('canvas');
    if (flow.width !== x.canvas.width || flow.height !== x.canvas.height) {
      flow.width = x.canvas.width;
      flow.height = x.canvas.height;
    }
    const f = flow.getContext('2d');
    f.setTransform(d, 0, 0, d, 0, 0);
    f.globalCompositeOperation = 'source-over';
    f.clearRect(0, 0, W, h);
    f.lineCap = 'round';
    drops.forEach(q => {
      const v = speed(q.y),
        back = q.y - v * v * 7 * q.long,
        k = clamp((v - 1) / 0.95, 0, 1);
      f.strokeStyle = `rgba(${Math.round(226 + 29 * k)}, ${Math.round(242 - 31 * k)}, ${Math.round(238 - 161 * k)}, ${0.34 + 0.56 * k})`;
      f.lineWidth = (1.3 + 1.5 * k) * clamp(W / 900, 0.75, 1.3);
      f.beginPath();
      f.moveTo(...at(q.lane * half(back), back));
      f.quadraticCurveTo(...at(q.lane * half((q.y + back) / 2), (q.y + back) / 2), ...at(q.lane * half(q.y), q.y));
      f.stroke();
    });
    f.globalCompositeOperation = 'destination-in';
    f.drawImage(water, left, top, D.w * s, D.h * s);
    x.drawImage(flow, 0, 0, W, h);
  }
  // a measuring line across the natural channel: white where the water may pass, orange where the bridge stands in its way
  function signs(x, W, h, at) {
    const small = W < 560,
      size = small ? 15 : 18,
      w = wide(),
      y = -57,
      line = (a, b, color, thick) => {
        x.strokeStyle = color;
        x.lineWidth = thick;
        x.lineCap = 'butt';
        x.beginPath();
        x.moveTo(...at(a, y));
        x.lineTo(...at(b, y));
        x.stroke();
      },
      say = (text, a, b, c = WHITE) => words(x, text, clamp(a, 10, W - 10), b, { s: size, w: 650, a: 'center', c, halo: HALO });
    line(-w - 0.4, w + 0.4, 'rgba(0,0,0,.55)', 9);
    line(-w, w, WHITE, 5);
    if (!gone) {
      line(-w, -D.open, TAKEN, 5);
      line(D.open, w, TAKEN, 5);
    }
    [-w, w].concat(gone ? [] : [-D.open, D.open]).forEach(q => {
      const [a, b] = at(q, y);
      x.fillStyle = Math.abs(q) === w && !gone ? TAKEN : WHITE;
      x.fillRect(a - 2, b - 11, 4, 22);
    });
    const [mx, my] = at(0, y),
      row = my + size + 15 < h ? my + size + 10 : my - 17; // below the line, or above it where the stage ends
    say(gone ? 'Natural channel, all open' : 'Left open', mx, row);
    if (!gone) {
      const [ax] = at((-w - D.open) / 2, y),
        [sx, sy] = at(0, 62),
        { below } = now();
      say(small ? 'Taken' : 'Taken by the bridge', ax - (small ? 0 : 30), row, TAKEN);
      if (below && sy > size + 8) say(below[small ? 1 : 0], sx, sy + 5);
    }
    words(x, 'Illustration', 12, 24, { s: 15, c: WHITE, halo: HALO });
  }
}
