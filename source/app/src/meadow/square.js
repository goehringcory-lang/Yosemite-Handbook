// “One square meter”: 188 real test squares, each one a patchwork of photographs. A plant's photograph takes up as much of
// the square as the plant covered. One square lies open at full size, the others wait beside it, from the poorest to the
// richest. Choosing a plant shows in which of them it stands.
// d_meadow.json: squares [f fen or m wet meadow, elevation in feet, month, how many kinds, [[number of the kind, cover in %]…]],
// kinds (their names), ground (so many names at the end are not plants), inside (how many kinds all squares hold).
// d_meadowpics.json: plants, photographs by the name of the kind
import { fmt } from '../chart.js';
import { LZ, img } from '../data.js';
import { alive, canvas, clamp, headRoom, rng, words } from '../kit.js';
import { credit } from '../meet.js';
import { photoOf } from '../field/cards.js';
import { A } from '../tool.js';
import { HALO, haze, place } from './common.js';

// plants that have a photograph on their species card already
const CARD = {
  'Jeffrey’s shooting star': 'Primula jeffreyi',
  'alpine laurel': 'Kalmia polifolia',
  'western bistort': 'Bistorta bistortoides',
  'few-flowered spikerush': 'Eleocharis quinqueflora',
  'marsh marigold': 'Caltha leptosepala',
  'Parish’s yampah': 'Perideridia parishii',
  'corn lily': 'Veratrum californicum',
  'arrowhead butterweed': 'Senecio triangularis',
  'lodgepole pine seedling': 'Pinus contorta',
  'red fir seedling': 'Abies magnifica',
  'Newberry’s gentian': 'Gentiana newberryi',
};
// what lies on the ground is illustrated: base color, light and dark strokes, and how
const EARTH = {
  'dead leaves and stems': ['#a98f5e', '#d9c48e', '#6d5631', 'straw'],
  'dead plant mat': ['#8d7a52', '#c4af7c', '#5a4929', 'straw'],
  'bare ground': ['#6b5540', '#8d745a', '#47372a', 'grain'],
  'bare peat': ['#2f2620', '#5b4636', '#17110d', 'straw'],
  'standing water': ['#2f6f8c', '#8fd0e6', '#1c4c63', 'wave'],
  wood: ['#7c6450', '#a48a70', '#4c3a2c', 'wave'],
  gravel: ['#8a8377', '#c3bbad', '#59534a', 'grain'],
};
const LEAF = ['#5c7a35', '#93ad58', '#37501f', 'blade'];

// rectangles, as square as possible, that fill a square of side 1: one for each number, the largest number first
// (Bruls, Huizing, and van Wijk 2000, “Squarified treemaps”)
function patches(parts) {
  const sum = parts.reduce((a, b) => a + b),
    v = parts.map(p => p / sum),
    out = [];
  let [x, y, w, h] = [0, 0, 1, 1],
    i = 0;
  while (i < v.length) {
    const side = Math.min(w, h),
      worst = row => {
        const s = row.reduce((a, b) => a + b);
        return Math.max((side * side * row[0]) / (s * s), (s * s) / (side * side * row.at(-1)));
      };
    let row = [v[i++]];
    while (i < v.length && worst([...row, v[i]]) <= worst(row)) row.push(v[i++]);
    const deep = row.reduce((a, b) => a + b) / side;
    let along = 0;
    for (const p of row) {
      const long = p / deep;
      out.push(w >= h ? [x, y + along, deep, long] : [x + along, y, long, deep]);
      along += long;
    }
    if (w >= h) [x, w] = [x + deep, w - deep];
    else [y, h] = [y + deep, h - deep];
  }
  return out;
}

let at = 120, // the open square
  who = -1; // the chosen plant

export function square() {
  const here = alive(),
    D = LZ('meadow'),
    P = LZ('meadowpics'),
    S = D.squares.map(q => ({
      t: q[0],
      ft: q[1],
      when: q[2],
      n: q[3],
      parts: q[4],
      box: patches(q[4].map(p => p[1])),
    })),
    first = D.kinds.length - D.ground, // the kinds from here on are not plants
    art = {}, // photographs and drawn ground by the number of the kind
    stat = D.kinds.map((_, k) => {
      const has = S.flatMap(s => s.parts.filter(p => p[0] === k).map(p => p[1]));
      return {
        squares: has.length,
        share: has.length / S.length,
        cover: has.reduce((a, b) => a + b, 0) / (has.length || 1),
      };
    });
  let g,
    lay = null, // where everything stands: big [left, top, side], quilt { l, t, pitch, side, cols }
    sheet = null, // the quilt, drawn once
    back = null,
    meadow = null,
    raf = 0;
  A.tall(690);
  A.room(440);
  A.pane(host => {
    g = canvas(host, paint, {});
  }, 'meadow');
  A.on(() => cancelAnimationFrame(raf));

  // ---------- the pictures
  const source = {}; // who took them
  function drawn([base, light, dark, how], seed) {
    const n = 150,
      c = Object.assign(document.createElement('canvas'), { width: n, height: n }),
      x = c.getContext('2d'),
      r = rng(seed * 131 + 7);
    x.fillStyle = base;
    x.fillRect(0, 0, n, n);
    x.lineCap = 'round';
    for (let i = 0; i < (how === 'wave' ? 26 : how === 'grain' ? 620 : 210); i++) {
      const px = r() * n,
        py = r() * n;
      x.strokeStyle = x.fillStyle = r() < 0.5 ? light : dark;
      x.globalAlpha = 0.25 + r() * 0.5;
      if (how === 'grain') {
        const z = 0.8 + r() * r() * 5;
        x.beginPath();
        x.ellipse(px, py, z, z * 0.7, r() * 3, 0, 7);
        x.fill();
        continue;
      }
      x.lineWidth = how === 'wave' ? 1.4 + r() * 1.6 : 1 + r() * 2;
      x.beginPath();
      if (how === 'wave') {
        x.moveTo(-5, py);
        x.bezierCurveTo(n * 0.3, py + 10 * (r() - 0.5), n * 0.7, py + 10 * (r() - 0.5), n + 5, py + 6 * (r() - 0.5));
      } else {
        const a = how === 'blade' ? -Math.PI / 2 + (r() - 0.5) * 0.9 : r() * Math.PI,
          l = 14 + r() * 42;
        x.moveTo(px, py);
        x.quadraticCurveTo(
          px + Math.cos(a) * l * 0.5 + (r() - 0.5) * 9,
          py + Math.sin(a) * l * 0.5,
          px + Math.cos(a) * l,
          py + Math.sin(a) * l,
        );
      }
      x.stroke();
    }
    return c;
  }
  D.kinds.forEach((name, k) => {
    const own = P.plants[name],
      card = !own && CARD[name] && photoOf({ s: CARD[name] });
    art[k] = drawn(EARTH[name] || LEAF, k + 1);
    if (!own && !card) return;
    source[k] = own ? credit(own, '', true) : card.credit;
    img(own ? own.u : card.src).then(i => {
      art[k] = i;
      sheet = null;
      if (here()) soon();
    });
  });
  img(P.dry).then(i => {
    meadow = i;
    back = null;
    if (here()) soon();
  });
  function soon() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => g.redraw());
  }

  // ---------- where everything stands
  function plan(W, H) {
    const small = W < 700,
      top = headRoom();
    if (small) {
      const side = Math.min(W - 44, (H - top) * 0.62),
        t = top + 6,
        qt = t + side + 26,
        cols = Math.ceil(Math.sqrt((S.length * (W - 16)) / (H - qt - 6))),
        pitch = Math.min((W - 16) / cols, (H - qt - 6) / Math.ceil(S.length / cols));
      return {
        big: [(W - side) / 2 + 8, t, side],
        quilt: { l: (W - pitch * cols) / 2, t: qt, pitch, side: pitch - 2, cols },
      };
    }
    // above the square stays room for the button with the numbers
    const side = Math.min(H - 76, W * 0.46),
      l = W - side - 24,
      wide = l - 52 - 18,
      tall = H - top - 14;
    let cols = 1;
    while ((wide / cols) * Math.ceil(S.length / cols) > tall) cols++;
    const pitch = wide / cols;
    return { big: [l, 54, side], quilt: { l: 18, t: top + 2, pitch, side: pitch * 0.9, cols } };
  }
  const spot = i => {
    const q = lay.quilt;
    return [q.l + (i % q.cols) * q.pitch, q.t + Math.floor(i / q.cols) * q.pitch];
  };
  // a photograph fills its patch, cropped in the middle
  function fill(x, pic, l, t, w, h) {
    const pw = pic.naturalWidth || pic.width,
      ph = pic.naturalHeight || pic.height,
      s = Math.max(w / pw, h / ph);
    x.drawImage(pic, (pw - w / s) / 2, (ph - h / s) / 2, w / s, h / s, l, t, w, h);
  }

  // ---------- drawing
  function paint(x, W, H) {
    if (!W) return;
    const d = g.cv.width / W;
    lay = plan(W, H);
    if (meadow && (!back || back.width !== Math.ceil(W))) back = haze(meadow, W, H, 0.72);
    if (back) x.drawImage(back, 0, 0, W, H);
    else {
      x.fillStyle = '#10180f';
      x.fillRect(0, 0, W, H);
    }
    const q = lay.quilt,
      key = `${W} ${H} ${q.t}`;
    if (!sheet || sheet.key !== key) {
      const c = Object.assign(document.createElement('canvas'), { width: W * d, height: H * d }),
        y = c.getContext('2d');
      y.scale(d, d);
      y.imageSmoothingQuality = 'high';
      S.forEach((s, i) => {
        const [l, t] = spot(i);
        s.box.forEach((b, n) =>
          fill(y, art[s.parts[n][0]], l + b[0] * q.side, t + b[1] * q.side, b[2] * q.side, b[3] * q.side),
        );
      });
      sheet = { key, c };
    }
    x.drawImage(sheet.c, 0, 0, W, H);
    S.forEach((s, i) => {
      const [l, t] = spot(i);
      if (who >= 0 && !s.parts.some(p => p[0] === who)) {
        x.fillStyle = 'rgba(8, 14, 11, 0.80)';
        x.fillRect(l - 0.5, t - 0.5, q.side + 1, q.side + 1);
      }
      if (i !== at) return;
      x.strokeStyle = '#fff';
      x.lineWidth = 3;
      x.strokeRect(l - 2.5, t - 2.5, q.side + 5, q.side + 5);
    });
    open(x, W);
  }
  function open(x, W) {
    const [l, t, side] = lay.big,
      s = S[at],
      small = W < 700,
      rim = small ? 5 : 8;
    // the frame that is laid on the ground, with a mark for every tenth of a meter
    x.fillStyle = '#e9e4d4';
    x.fillRect(l - rim, t - rim, side + rim * 2, side + rim * 2);
    x.fillStyle = '#20261d';
    x.fillRect(l, t, side, side);
    for (let i = 1; i < 10; i++) {
      x.fillRect(l + (side * i) / 10 - 0.75, t + side, 1.5, rim);
      x.fillRect(l - rim, t + (side * i) / 10 - 0.75, rim, 1.5);
    }
    x.imageSmoothingQuality = 'high';
    s.box.forEach((b, n) => {
      const [k, cover] = s.parts[n],
        a = [l + b[0] * side, t + b[1] * side, b[2] * side, b[3] * side],
        dim = who >= 0 && who !== k;
      x.save();
      x.beginPath();
      x.rect(a[0] + 0.75, a[1] + 0.75, a[2] - 1.5, a[3] - 1.5);
      x.clip();
      x.globalAlpha = dim ? 0.3 : 1;
      fill(x, art[k], ...a);
      x.globalAlpha = dim ? 0.5 : 1;
      label(x, D.kinds[k], cover, a, small);
      x.restore();
      if (who === k) {
        x.strokeStyle = '#fff';
        x.lineWidth = 3;
        x.strokeRect(a[0] + 1.5, a[1] + 1.5, a[2] - 3, a[3] - 3);
      }
    });
  }
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const pct = v => (v < 1 ? 'under 1%' : `${Math.round(v)}%`);
  // the name in the lower corner of a patch, if it fits there
  function label(x, name, cover, [l, t, w, h], small) {
    const s = small ? 15 : clamp(w / 11, 15, 19);
    x.font = `650 ${s}px 'Source Sans 3',sans-serif`;
    const lines = [];
    for (const word of cap(name).split(' ')) {
      const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
      if (lines.length && x.measureText(longer).width <= w - 14) lines[lines.length - 1] = longer;
      else lines.push(word);
    }
    const tall = lines.length * s * 1.12 + s * 1.2 + 8;
    if (lines.some(q => x.measureText(q).width > w - 12) || tall > h) return;
    const f = x.createLinearGradient(0, t + h - tall - 22, 0, t + h);
    f.addColorStop(0, 'rgba(6, 12, 8, 0)');
    f.addColorStop(0.4, 'rgba(6, 12, 8, 0.62)');
    f.addColorStop(1, 'rgba(6, 12, 8, 0.78)');
    x.fillStyle = f;
    x.fillRect(l, t + h - tall - 22, w, tall + 22);
    lines.forEach((q, i) => words(x, q, l + 8, t + h - tall + s + i * s * 1.12, { s, w: 650, c: '#fff' }));
    words(x, pct(cover), l + 8, t + h - 8, { s: s * 0.94, w: 600, c: '#d8ecc0' });
  }

  // ---------- choosing
  const inBig = (px, py) => {
    const [l, t, side] = lay.big,
      [u, v] = [(px - l) / side, (py - t) / side];
    return u < 0 || v < 0 || u > 1 || v > 1
      ? -1
      : S[at].box.findIndex(b => u >= b[0] && u <= b[0] + b[2] && v >= b[1] && v <= b[1] + b[3]);
  };
  const inQuilt = (px, py) => {
    const q = lay.quilt,
      c = Math.floor((px - q.l) / q.pitch),
      r = Math.floor((py - q.t) / q.pitch),
      i = r * q.cols + c;
    return c < 0 || c >= q.cols || r < 0 || i >= S.length ? -1 : i;
  };
  g.cv.addEventListener('click', e => {
    if (!lay) return;
    const p = g.pos(e),
      n = inBig(...p),
      i = n < 0 ? inQuilt(...p) : -1;
    if (n >= 0) {
      const k = S[at].parts[n][0];
      who = who === k ? -1 : k;
      list.value = [...list.options].some(o => +o.value === who) ? who : -1;
    } else if (i >= 0) go(i);
    write();
    g.redraw();
  });
  g.cv.addEventListener('pointermove', e => {
    if (lay) g.cv.style.cursor = inBig(...g.pos(e)) >= 0 || inQuilt(...g.pos(e)) >= 0 ? 'pointer' : '';
  });
  let quiet = false;
  function go(i) {
    at = i;
    quiet = true;
    bar();
    quiet = false;
  }
  function bar() {
    A.slider({
      min: 0,
      max: S.length - 1,
      v: at,
      label: 'Square',
      play: 420,
      f: v => `${S[v].n} kinds`,
      on: v => {
        if (quiet || v === at) return;
        at = v;
        write();
        g.redraw();
      },
    });
  }
  bar();
  const often = D.kinds.map((_, k) => k).filter(k => k < first && stat[k].squares >= 9);
  often.sort((a, b) => stat[b].squares - stat[a].squares);
  const list = A.select('Show a plant', [[-1, 'All plants'], ...often.map(k => [k, cap(D.kinds[k])])], who, v => {
    who = +v;
    // open the square where it covers the most ground
    if (who >= 0 && !S[at].parts.some(p => p[0] === who)) {
      const cover = i => S[i].parts.find(p => p[0] === who)?.[1] || 0;
      go(S.reduce((a, _, i) => (cover(i) > cover(a) ? i : a), 0));
    }
    write();
    g.redraw();
  });

  // ---------- the words
  function write() {
    const s = S[at];
    if (who >= 0) {
      const q = stat[who];
      A.read(
        `${cap(D.kinds[who])}: in ${q.squares} of ${S.length} squares`,
        `Where it ${who < first ? 'grew' : 'lay'}, it covered ${pct(q.cover).replace('under', 'less than')} of the ground on average.${source[who] ? ` ${source[who]}.` : ''}`,
      );
    } else
      A.read(
        `${s.n} kinds of plants in one square meter`,
        `${place(s.t, s.ft)}, ${s.when}. Each photo fills as much of the square as its plant covered.`,
      );
    A.note(
      `${S.length} squares from Yosemite’s wetlands, poorest to richest, 2015 to 2020. Crews judged the cover by eye. Bare ground, dead leaves, and plants without a photo are illustrated.`,
    );
    A.table(
      ['Plant', 'Squares with it (%)', 'Ground covered where it grew (%)', 'Photograph'],
      D.kinds
        .map((n, k) => [k, n])
        .filter(([k]) => stat[k].squares)
        .sort(([a], [b]) => stat[b].squares - stat[a].squares)
        .map(([k, n]) => [
          cap(n),
          Math.round(stat[k].share * 100) || 'less than 1',
          stat[k].cover < 1 ? 'less than 1' : Math.round(stat[k].cover),
          (source[k] || '').replace('Photo: ', ''),
        ]),
      'the plants',
    );
    g.cv.setAttribute(
      'aria-label',
      `One square meter with ${s.n} kinds of plants: ${s.parts
        .slice(0, 8)
        .map(([k, v]) => `${D.kinds[k]} ${pct(v)}`)
        .join(', ')}. Beside it, ${fmt(S.length)} small squares from the poorest to the richest.`,
    );
  }
  write();
}
