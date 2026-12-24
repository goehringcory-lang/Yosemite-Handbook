// "Two sides of one mountain": the left side faces north and lies in the shade, the right side faces south into the sun.
// Which tree stands at which height on each side follows the park's 1997 vegetation map.
import { env, canvas, clamp, rng, css, covered, meets } from '../kit.js';
import { stamp } from './draw.js';
import { data, nameOf, soft, feet, about } from './zones.js';

const LOWEST = 2200,
  HIGHEST = 12300,
  SMALL = { clo: 15, blo: 18, asp: 17, jun: 13, wbp: 14, hem: 20, wwp: 23, lod: 22 }; // pixels; the others are 26 tall

function stroke(x, a, b, color, width, dash = []) {
  x.strokeStyle = color;
  x.lineWidth = width;
  x.setLineDash(dash);
  x.beginPath();
  x.moveTo(...a);
  x.lineTo(...b);
  x.stroke();
  x.setLineDash([]);
}

export function sides() {
  const { A } = env,
    d = data(),
    trees = Object.keys(d.face).sort((a, b) => d.face[a].mn[1] - d.face[b].mn[1]),
    shift = k => d.face[k].ms[1] - d.face[k].mn[1],
    mean = Math.round(trees.reduce((sum, k) => sum + shift(k), 0) / trees.length / 100) * 100;
  let picked = null,
    stand = null, // every small tree on the mountain
    size = '',
    m = null; // the shape of the mountain

  // the share of the land that a tree leads on one side at one height
  const share = (k, side, e) => {
    const list = d.face[k][side],
      i = (e - d.fb[0]) / d.fb[1];
    return list[clamp(Math.round(i), 0, list.length - 1)] || 0;
  };
  let g;
  A.pane(host => {
    g = canvas(host, draw, { 'aria-label': 'A mountain with a shady north side and a sunny south side' });
    g.cv.addEventListener('click', ev => {
      const [a, b] = g.pos(ev),
        near = stand.filter(t => Math.abs(t.a - a) < 14 && b < t.b + 4 && b > t.b - t.h - 4).at(-1);
      show(near && near.k !== picked ? near.k : null);
    });
  }, 'plain sides');
  if (innerWidth <= 700) A.tall(560);
  const list = A.select(
    'Follow one tree',
    [['', 'All of them'], ...trees.map(k => [k, nameOf(k)])],
    '',
    k => show(k || null),
  );
  A.btn('Next tree', () => show(trees[(trees.indexOf(picked) + 1) % trees.length]), true);
  A.note(
    'Drawn. The heights are our own reading of the park’s 1997 vegetation map and are not published.',
  );
  A.table(
    ['Tree, on slopes of 10 degrees or more', 'Middle on shady slopes, feet', 'Middle on sunny slopes, feet', 'Higher in the sun by, feet', 'Of 100 such acres, facing north'],
    trees.map(k => {
      const { mn, ms, cells } = d.face[k];
      return [nameOf(k), feet(mn[1]), feet(ms[1]), shift(k), Math.round((100 * cells[0]) / (cells[0] + cells[1]))];
    }),
  );
  show(null);

  function show(k) {
    picked = k;
    list.value = k || '';
    if (!k)
      A.read(
        `About ${mean} feet higher in the sun`,
        'The same tree species grow higher on south-facing slopes. Tap a species to trace it.',
      );
    else {
      const { mn, ms, cells } = d.face[k],
        north = Math.round((100 * cells[0]) / (cells[0] + cells[1]));
      A.read(
        `${nameOf(k)}: ${about(shift(k), 10)} feet higher in the sun`,
        north > 58
          ? `It likes the shade. Of its north and south slopes, ${north} in 100 face north.`
          : north < 42
            ? `It likes the sun. Of its north and south slopes, ${100 - north} in 100 face south.`
            : 'It grows on both sides about alike.',
      );
    }
    g.redraw();
  }

  function shape(W, H) {
    const read = document.querySelector('#read'),
      narrow = W < 620,
      // the top stands beside the headline if there is room for it, or else below
      beside = read.offsetLeft + read.offsetWidth < W * 0.54 - 90,
      top = beside ? 34 : read.offsetTop + read.offsetHeight + 14,
      base = H - 8,
      cx = W * (narrow ? 0.5 : 0.54),
      half = Math.min(W * (narrow ? 0.47 : W < 760 ? 0.4 : 0.44), (base - top) * 1.05),
      y = e => base - ((e - LOWEST) / (HIGHEST - LOWEST)) * (base - top),
      e = b => LOWEST + ((base - b) / (base - top)) * (HIGHEST - LOWEST),
      down = b => clamp((b - top) / (base - top), 0, 1),
      wob = b => 5 * Math.sin(b / 23) + 3 * Math.sin(b / 9 + 1),
      left = b => cx - half * down(b) ** 0.93 - wob(b) * down(b),
      right = b => cx + half * down(b) ** 0.93 + wob(b + 60) * down(b),
      crest = b => cx + 12 * Math.sin(b / 41) * down(b) + 5 * Math.sin(b / 15) * down(b) + down(b) * W * 0.012;
    return { top, base, cx, half, y, e, left, right, crest };
  }
  function plant(W, H) {
    const r = rng(4711),
      out = [],
      q = clamp((m.base - m.top) / 440, 0.7, 1.7);
    for (let b = m.top + 6; b < m.base + 8; b += 8.4 * q)
      for (let a = m.left(b) + 4 * r(); a < m.right(b); a += (8.5 + 5 * r()) * q) {
        const y = b + (r() - 0.5) * 6 * q,
          side = a < m.crest(y) ? 'n' : 's',
          e = m.e(y);
        let v = r() * 100;
        const k = trees.find(t => (v -= share(t, side, e)) < 0);
        if (!k) continue;
        const kind = k === 'wbp' && e > 10900 ? 'mat' : k,
          h = kind === 'mat' ? 5 * q : (SMALL[k] || 26) * q * (0.8 + 0.4 * r());
        out.push({ a, b: y, k, kind, h, side, v: Math.floor(r() * 3), flip: r() < 0.5 });
      }
    return out.sort((p, s) => p.b - s.b);
  }

  function draw(x, W, H) {
    if (!W || !H) return;
    if (size !== W + ' ' + H) {
      m = shape(W, H);
      stand = plant(W, H);
      size = W + ' ' + H;
    }
    const dpr = x.getTransform().a,
      narrow = W < 620,
      sky = x.createLinearGradient(0, 0, W, H);
    sky.addColorStop(0, '#6f9fc4');
    sky.addColorStop(0.55, '#bcd7e6');
    sky.addColorStop(1, '#fbeecb');
    x.fillStyle = sky;
    x.fillRect(0, 0, W, H);
    // the sun, high in the south
    const [sx, sy] = [W * (narrow ? 0.9 : 0.86), narrow ? m.top + 14 : 118];
    for (const [r, c] of [[90, 'rgba(255,240,190,.28)'], [54, 'rgba(255,236,170,.5)'], [26, '#fff6d8']]) {
      x.fillStyle = c;
      x.beginPath();
      x.arc(sx, sy, r, 0, 7);
      x.fill();
    }
    // heights. On a phone the plate of the picked tree stands in the same column
    const low = narrow && picked ? m.y(d.face[picked].mn[1]) + 22 : -99,
      kept = [...covered(x.canvas), [8, low - 13, 90, low + 13], [8, m.base - 27, 150, m.base - 1]];
    x.font = "600 15px 'Source Sans 3',sans-serif";
    for (let e = 4000; e <= 12000; e += 2000) {
      const y = m.y(e);
      x.fillStyle = 'rgba(20,40,50,.22)';
      x.fillRect(0, y, W, 1);
      x.fillStyle = '#1b3038';
      x.textAlign = 'left';
      if (e < 11000 && !meets([8, y - 18, 78, y], kept)) x.fillText(feet(e) + ' ft', 8, y - 4);
    }
    // the two faces: rock near the top, earth below; the shady one darker, with old snow
    const face = (from, to, light) => {
      const c = x.createLinearGradient(0, m.top, 0, m.base);
      c.addColorStop(0, light ? '#d9d3c6' : '#7d8794');
      c.addColorStop(0.3, light ? '#cabfa8' : '#6d7780');
      c.addColorStop(0.62, light ? '#a98f68' : '#56594c');
      c.addColorStop(1, light ? '#c3a35c' : '#5b5a3e');
      x.fillStyle = c;
      x.beginPath();
      for (let b = m.top; b <= m.base + 8; b += 6) x.lineTo(from(b), b);
      for (let b = m.base + 8; b >= m.top; b -= 6) x.lineTo(to(b), b);
      x.fill();
    };
    face(m.left, m.crest, false);
    face(m.crest, m.right, true);
    const r = rng(9);
    for (let i = 0; i < 46; i++) {
      const b = m.top + 8 + (m.base - m.top) * 0.36 * r() ** 1.3,
        north = r() < 0.72,
        a = north ? m.left(b) + (m.crest(b) - m.left(b)) * r() : m.crest(b) + (m.right(b) - m.crest(b)) * r(),
        w = (north ? 13 : 6) * (0.5 + r());
      x.fillStyle = north ? 'rgba(226,236,247,.85)' : 'rgba(255,255,255,.8)';
      x.beginPath();
      x.ellipse(a, b, w, w * 0.26, north ? -0.5 : 0.5, 0, 7);
      x.fill();
    }
    // the trees
    for (const t of stand) {
      const on = !picked || t.k === picked;
      x.globalAlpha = on ? 1 : 0.13;
      stamp(x, t.kind, t.a, t.b, t.h, { v: t.v, flip: t.flip, haze: t.side === 'n' ? 'rgba(18,38,66,.42)' : '', dpr });
    }
    x.globalAlpha = 1;
    pills(x, W, narrow);
    if (picked) follow(x, W, narrow);
    else steps(x, narrow);
  }
  function tag(x, words, a, b, color = 'rgba(14,24,24,.8)', align = 'center') {
    x.font = "650 16px 'Source Sans 3',sans-serif";
    const w = x.measureText(words).width + 18,
      l = align === 'left' ? a : align === 'right' ? a - w : a - w / 2;
    x.fillStyle = color;
    x.beginPath();
    x.roundRect(l, b - 13, w, 26, 7);
    x.fill();
    x.fillStyle = '#fff';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(words, l + w / 2, b + 1);
    x.textBaseline = 'alphabetic';
  }
  function pills(x, W, narrow) {
    const b = m.base - 14;
    tag(x, narrow ? 'Shady, faces north' : 'Shady side: faces north', narrow ? 8 : m.left(b) + 70, b, 'rgba(24,44,72,.92)', 'left');
    tag(x, narrow ? 'Sunny, faces south' : 'Sunny side: faces south', narrow ? W - 8 : m.right(b) - 70, b, 'rgba(178,96,8,.95)', 'right');
  }
  // six trees, each with the middle of its range on both sides: a stair on the crest of the mountain
  function steps(x, narrow) {
    for (const k of narrow ? ['clo', 'wfi', 'rfi', 'lod'] : ['clo', 'pon', 'wfi', 'rfi', 'lod', 'wbp']) {
      const { mn, ms } = d.face[k],
        [y0, y1] = [m.y(mn[1]), m.y(ms[1])],
        c = m.crest((y0 + y1) / 2);
      stroke(x, [m.left(y0), y0], [c, y0], '#cfe3ff', 2.5);
      stroke(x, [c, y0], [c, y1], '#fff', 2.5);
      stroke(x, [c, y1], [m.right(y1), y1], '#ffcf57', 2.5);
      tag(x, nameOf(k), c, (y0 + y1) / 2);
      if (narrow) continue;
      tag(x, `${about(mn[1], 50)} ft`, m.left(y0) - 6, y0, 'rgba(24,44,72,.92)', 'right');
      tag(x, `${about(ms[1], 50)} ft`, m.right(y1) + 6, y1, 'rgba(178,96,8,.95)', 'left');
    }
  }
  // one tree: the middle of its range on both sides, and the step between them
  function follow(x, W, narrow) {
    const { mn, ms } = d.face[picked],
      [y0, y1] = [m.y(mn[1]), m.y(ms[1])],
      a = m.crest(y0) + (m.right(y0) - m.crest(y0)) * 0.55;
    stroke(x, [m.left(y0), y0], [m.crest(y0), y0], '#cfe3ff', 4);
    stroke(x, [m.crest(y0), y0], [m.right(y0), y0], '#cfe3ff', 2, [6, 5]);
    stroke(x, [m.crest(y1), y1], [m.right(y1), y1], '#ffcf57', 4);
    stroke(x, [a, y0], [a, y1 + 9], '#fff', 4);
    x.fillStyle = '#fff';
    x.beginPath();
    x.moveTo(a, y1 + 1);
    x.lineTo(a - 8, y1 + 13);
    x.lineTo(a + 8, y1 + 13);
    x.fill();
    tag(x, `${about(mn[1], 50)} ft`, narrow ? 8 : m.left(y0) - 8, y0 + (narrow ? 22 : 0), 'rgba(24,44,72,.92)', narrow ? 'left' : 'right');
    tag(x, `${about(ms[1], 50)} ft, ${about(shift(picked), 10)} higher`, narrow ? W - 8 : Math.min(W - 6, m.right(y1) + 190), y1 - (narrow ? 22 : 0), 'rgba(178,96,8,.95)', 'right');
  }
}
