// "Which tree leads where": the park's 1997 vegetation map laid over the land in 3D, one color for each leading tree.
import { H, S, frame, nice } from '../chart.js';
import { un } from '../data.js';
import { env, css } from '../kit.js';
import { stepBack } from '../terrain.js';
import { data, nameOf, soft, feet, about } from './zones.js';

// color, and the trees that share it
export const COLORS = [
  ['foothill', '#d6a63a', ['gra', 'blu', 'ilo', 'vlo'], 'Gray pine and foothill oaks'],
  ['clo', '#9a5427', ['clo']],
  ['blo', '#ee7f2d', ['blo']],
  ['pon', '#ffd93b', ['pon']],
  ['dfi', '#7c9a2e', ['dfi']],
  ['wfi', '#a6dc6c', ['wfi']],
  ['seq', '#ff3b30', ['seq']],
  ['jef', '#2fae4e', ['jef']],
  ['rfi', '#0a6a4c', ['rfi']],
  ['asp', '#fff6a8', ['asp']],
  ['jun', '#d873c4', ['jun']],
  ['wwp', '#2cc0cc', ['wwp']],
  ['lod', '#2f7fe0', ['lod']],
  ['hem', '#22408f', ['hem']],
  ['wbp', '#b59bf0', ['wbp']],
];
const label = c => c[3] || nameOf(c[2][0]);
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const PLACES = [
  ['Yosemite Valley', 26.5, 51.7],
  ['Tuolumne Meadows', 48.4, 36.1],
  ['Hetch Hetchy', 17, 27.7],
  ['Wawona', 22.8, 73.3],
  ['Mount Lyell', 57.3, 51.7],
  ['Tower Peak', 34.2, 6.1],
  ['Crane Flat', 6.9, 47.6],
  ['Mount Hoffmann', 36.6, 39.2],
  ['Mariposa Grove', 27.4, 75.8],
];
const W = 1550,
  HIGH = 2025; // cells of 40 meters
let cells = null; // unpacked once, and kept

export async function leaders() {
  const { A, TR } = env,
    d = data(),
    acres = c => c[2].reduce((sum, k) => sum + (d.sp[k].ac || 0), 0);
  let only = null,
    closed = false,
    spot = null,
    edge = null, // the park line, known once the map is unpacked: a button pressed before then waits for it
    fitted = '';
  A.on(() => (closed = true));
  A.map();
  A.tall(560); // on a phone the chart needs room under the park
  const inset = document.querySelector('#inset');
  inset.classList.add('acres');
  A.on(() => inset.classList.remove('acres'));
  TR.set({ view: 'park', relief: 0.55, labels: PLACES });
  // the button "Whole park" shows the park in the room that is free here
  const whole = document.querySelector('#mapbtns button');
  whole.addEventListener('click', fit);
  A.on(() => {
    whole.removeEventListener('click', fit);
    if (!TR.cam) return; // a browser without 3D
    TR.cam.clearViewOffset();
    TR.c.maxDistance = 150;
    TR.size();
  });
  A.click(look);
  // a button for each color
  const chips = H('div', { class: 'treechips', role: 'group', 'aria-label': 'Trees' }, document.querySelector('#ctl'));
  COLORS.forEach(c => {
    const b = H('button', { type: 'button', 'aria-pressed': 'false', 'data-c': c[0] }, chips);
    H('i', { style: 'background:' + c[1] }, b);
    b.append(label(c));
    b.addEventListener('click', () => {
      only = only === c ? null : c;
      spot = null;
      TR.points(null);
      show();
    });
  });
  A.note(
    'The tree that covers the most of each patch, from the park’s 1997 map of its vegetation, which is right in 75 to 80 of 100 places. No color: rock, water, meadow or brush.',
  );
  A.table(
    ['Tree', 'Acres it leads in the park', 'One in ten lies below, feet', 'Middle', 'One in ten lies above'],
    d.order
      .filter(k => d.sp[k].ac)
      .sort((a, b) => d.sp[b].ac - d.sp[a].ac)
      .map(k => [nameOf(k), d.sp[k].ac, ...[1, 2, 3].map(i => feet(d.sp[k].aq[i]))]),
  );
  A.read('Coloring the forest');
  cells = cells || (await un(d.map));
  if (closed) return;
  edge = TR.cam ? outline() : [];
  show();
  fit();

  function show() {
    if (!edge) return;
    [...chips.children].forEach(b => b.setAttribute('aria-pressed', !!only && b.dataset.c === only[0]));
    const paint = [];
    COLORS.forEach(c =>
      c[2].forEach(k => (paint[d.order.indexOf(k) + 1] = [...rgb(c[1]), !only ? 212 : only === c ? 240 : 0])),
    );
    TR.draw(x => {
      const im = x.createImageData(W, HIGH),
        p = im.data;
      for (let i = 0; i < cells.length; i++) {
        const c = paint[cells[i]];
        if (!c || !c[3]) continue;
        p[i * 4] = c[0];
        p[i * 4 + 1] = c[1];
        p[i * 4 + 2] = c[2];
        p[i * 4 + 3] = c[3];
      }
      x.putImageData(im, 0, 0);
    });
    headline();
    A.inset(mountain);
  }
  function headline() {
    if (!only) {
      const [a, b, c] = [...COLORS].sort((p, q) => acres(q) - acres(p));
      A.read(
        `${label(a)} leads the most land`,
        `About ${about(acres(a), 1000)} acres. ${label(b)} follows with ${about(acres(b), 1000)} and ${label(c).toLowerCase()} with ${about(acres(c), 1000)}. Tap the map to ask about one spot.`,
      );
    } else {
      const k = only[2].reduce((a, b) => ((d.sp[b].ac || 0) > (d.sp[a].ac || 0) ? b : a)),
        q = d.sp[k].aq,
        n = acres(only);
      A.read(
        `${label(only)}: ${about(n, n > 5000 ? 1000 : 10)} acres`,
        `Most of it lies between ${about(q[1])} and ${about(q[3])} feet, half of it above ${about(q[2])}.`,
      );
    }
  }
  // the first and the last cell of the park in every 25th row
  function outline() {
    const at = [];
    for (let j = 0; j < HIGH; j += 25) {
      const row = cells.subarray(j * W, (j + 1) * W),
        first = row.findIndex(v => v);
      if (first < 0) continue;
      let last = W - 1;
      while (!row[last]) last--;
      at.push(TR.P(first / 25, j / 25), TR.P(last / 25, j / 25));
    }
    return at;
  }
  // show the whole park, as large as it goes between the panels: beside them, or on a phone between them
  function fit() {
    const { cam, host } = TR;
    if (!cam || !edge) return; // a browser without 3D, or a map that is not unpacked yet
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    fitted = w + ' ' + h;
    const from = host.getBoundingClientRect(),
      box = id => document.querySelector(id).getBoundingClientRect(),
      [head, chart, buttons] = ['#read', '#inset', '#mapbtns'].map(box),
      room =
        head.width < w * 0.6
          ? { l: Math.max(chart.right, head.right) - from.left + 12, r: (buttons.width ? buttons.left - from.left : w - 26) - 8, t: 14, b: h - 14 }
          : { l: 14, r: w - 14, t: head.bottom - from.top + 10, b: chart.width ? chart.top - from.top - 8 : h - 14 },
      across = room.r - room.l,
      down = room.b - room.t,
      [x, z] = [31, 41],
      t = TR.P(x, z),
      eye = cam.clone();
    eye.clearViewOffset();
    eye.aspect = w / h;
    // where the edge of the park lies on the screen, seen from so far away at such an angle
    const seen = (far, tilt) => {
      const up = (tilt * Math.PI) / 180;
      eye.position.set(t.x, t.y + far * Math.sin(up), t.z + far * Math.cos(up));
      eye.lookAt(t);
      eye.updateProjectionMatrix();
      eye.updateMatrixWorld();
      const at = edge.map(p => p.clone().project(eye)),
        xs = at.map(p => ((p.x + 1) / 2) * w),
        ys = at.map(p => ((1 - p.y) / 2) * h);
      return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    };
    // the angle at which the park fills the most of the room
    let best = null;
    for (let tilt = 44; tilt <= 64; tilt += 2) {
      let far = 100,
        s;
      for (let i = 0; i < 4; i++) {
        s = seen(far, tilt);
        far *= Math.max((s[1] - s[0]) / across, (s[3] - s[2]) / down);
      }
      s = seen(far, tilt);
      const size = (s[1] - s[0]) * (s[3] - s[2]);
      if (!best || size > best.size) best = { far, tilt, s, size };
    }
    const [l, r, a, b] = best.s;
    cam.setViewOffset(w, h, (l + r - room.l - room.r) / 2, (a + b - room.t - room.b) / 2, w, h);
    TR.c.maxDistance = Math.max(150, best.far);
    // on a narrow picture the map steps back by itself, so that much less is asked for
    TR.view([x, z, best.far / stepBack(w / h), 180, best.tilt]);
  }
  // what stands around a spot: every cell within a quarter mile
  function look(q) {
    if (!cells || !q) return;
    const cx = Math.floor(q.x * 25),
      cz = Math.floor(q.z * 25),
      count = {};
    let all = 0,
      inside = 0;
    for (let j = -10; j <= 10; j++)
      for (let i = -10; i <= 10; i++) {
        if (i * i + j * j > 101 || cx + i < 0 || cx + i >= W || cz + j < 0 || cz + j >= HIGH) continue;
        const v = cells[(cz + j) * W + cx + i];
        all++;
        if (!v) continue;
        inside++;
        const k = v < 40 ? d.order[v - 1] : { 40: 'water', 41: 'rock', 42: 'meadow and grass', 43: 'brush', 44: 'young trees', 45: 'buildings and roads' }[v];
        count[k] = (count[k] || 0) + 1;
      }
    spot = q;
    TR.points([{ x: q.x, z: q.z, c: '#ffffff', s: 15 }]);
    if (inside < all / 2) return A.read('Outside the park', 'The map of the trees ends at the park line.');
    const rows = Object.entries(count).sort((a, b) => b[1] - a[1]),
      name = k => (d.sp[k] ? soft(k) : k),
      high = TR.h(q.x, q.z) * 3.28084,
      [first] = rows[0],
      words = name(first);
    A.read(
      `${words[0].toUpperCase()}${words.slice(1)}, ${about(high, 50)} feet`,
      'Within a quarter mile: ' +
        rows
          .slice(0, 4)
          .map(([k, n]) => `${name(k)} ${Math.max(1, Math.round((100 * n) / inside))}%`)
          .join(', '),
    );
  }
  // The park as a pile of acres: how much land lies at each height, colored by the tree that leads it.
  // One tree alone is drawn at its own scale, because some lead very little land.
  function mountain(host) {
    if (fitted && fitted !== TR.host.clientWidth + ' ' + TR.host.clientHeight) fit();
    host.textContent = '';
    const from = Math.round((2000 - d.b[0]) / d.b[1]), // hardly any of the park lies lower
      dry = d.dry.slice(from),
      xs = dry.map((_, i) => d.b[0] + (from + i) * d.b[1]),
      zero = xs.map(() => 0),
      led = c => xs.map((_, i) => c[2].reduce((sum, k) => sum + ((d.led[k] || [])[from + i] || 0), 0)),
      top = Math.max(...(only ? led(only) : dry)) * 1.06,
      f = frame(host, {
        x: [2000, 12750],
        y: [0, top],
        xt: [3000, 6000, 9000, 12000],
        xf: feet,
        yt: only ? nice(0, top, 2) : [],
        noY: !only,
        m: { l: only ? 54 : 10, r: 24, t: 31, b: 25 },
      }),
      area = (lower, upper, fill, more) =>
        S(
          'path',
          {
            ...more,
            d:
              'M' +
              xs.map((v, i) => `${f.X(v)},${f.Y(upper[i])}`).join('L') +
              'L' +
              [...xs.keys()].reverse().map(i => `${f.X(xs[i])},${f.Y(lower[i])}`).join('L') +
              'Z',
            fill,
          },
          f.g,
        );
    if (only) area(zero, led(only), only[1], { stroke: css('--mut') });
    else {
      area(zero, dry, css('--mut'), { opacity: 0.28 });
      let low = zero;
      COLORS.forEach(c => {
        const next = led(c).map((v, i) => v + low[i]);
        area(low, next, c[1]);
        low = next;
      });
    }
    S(
      'text',
      { x: 10, y: 18, class: 'dl' },
      f.s,
      only ? 'Acres it leads at each height, in feet' : 'Acres of the park at each height, in feet',
    );
  }
}
