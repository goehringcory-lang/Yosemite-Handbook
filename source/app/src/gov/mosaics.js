// The large fires of 1984 to 2023 side by side at one scale. Each is a piece of the shaded ground, cut out along the edge of the
// fire and colored by how hard it burned. Three orders: by size, by severity, and by the kind of fire.
import { tip } from '../chart.js';
import { LZ, img } from '../data.js';
import { alive, canvas, words, calm, clamp, covered, headRoom } from '../kit.js';
import { A } from '../tool.js';
import { get } from '../guide.js';
import { burns, sum, acres, percent, title, open as openOnMap, CLASSES, KINDS } from './burns.js';

const HALO = 'rgba(6,13,16,.85)',
  THICK = 5, // squares: how deep each piece is cut
  EDGE = THICK + 3; // room around it
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)),
  COLORS = [...CLASSES.map(c => rgb(c[1])), rgb(CLASSES[0][1]), [112, 128, 132]];

// one fire as a picture, a pixel for each square of 30 m. Only the part inside the park is there
function piece(B, f, ground) {
  let [l, t, r, b] = [1e9, 1e9, 0, 0];
  const own = [];
  B.each(f, (i, j, c) => {
    if (!B.inside(i, j)) return;
    own.push(i, j, c);
    l = Math.min(l, i);
    r = Math.max(r, i);
    t = Math.min(t, j);
    b = Math.max(b, j);
  });
  const w = r - l + 1,
    h = b - t + 1,
    face = document.createElement('canvas'),
    all = document.createElement('canvas');
  [face.width, face.height] = [w, h];
  [all.width, all.height] = [w + EDGE * 2, h + EDGE * 2];
  const x = face.getContext('2d'),
    d = x.createImageData(w, h);
  // where the fire crossed the boundary, the cut is pale
  const cut = (i, j) => [2, -2].some(k => !B.inside(i + k, j) || !B.inside(i, j + k));
  const rows = Array.from({ length: h }, () => [1e9, -1]);
  for (let q = 0; q < own.length; q += 3) {
    const [i, j, c] = [own[q], own[q + 1], own[q + 2]];
    d.data.set([...(cut(i, j) ? [255, 240, 200] : COLORS[c - 1]), 255], ((j - t) * w + i - l) * 4);
    const row = rows[j - t];
    row[0] = Math.min(row[0], i - l);
    row[1] = Math.max(row[1], i - l + 1);
  }
  x.putImageData(d, 0, 0);
  // the silhouette, for the sides of the piece
  const y = all.getContext('2d');
  y.drawImage(face, EDGE, EDGE);
  y.globalCompositeOperation = 'source-in';
  y.fillStyle = '#4a2a1c';
  y.fillRect(0, 0, all.width, all.height);
  const side = document.createElement('canvas');
  [side.width, side.height] = [all.width, all.height];
  side.getContext('2d').drawImage(all, 0, 0);
  y.globalCompositeOperation = 'source-over';
  for (let k = THICK; k > 0; k--) y.drawImage(side, 0, k);
  // hills and shadows on the face
  const s = ground.width / B.w;
  x.globalCompositeOperation = 'multiply';
  x.drawImage(ground, l * s, t * s, w * s, h * s, 0, 0, w, h);
  x.globalCompositeOperation = 'destination-in';
  const hole = document.createElement('canvas');
  [hole.width, hole.height] = [w, h];
  hole.getContext('2d').putImageData(d, 0, 0);
  x.drawImage(hole, 0, 0);
  y.drawImage(face, EDGE, EDGE);
  // rows and columns: from where to where the piece reaches in each. mid: the middle of the burned ground
  let mid = 0;
  for (let q = 0; q < own.length; q += 3) mid += own[q] - l;
  mid /= own.length / 3;
  return { ...f, w, h, mid, rows, columns: turned(own, l, t, w), face: all, hot: f.park[3] / f.total };
}
const turned = (own, l, t, w) => {
  const C = Array.from({ length: w }, () => [1e9, -1]);
  for (let q = 0; q < own.length; q += 3) {
    const c = C[own[q] - l];
    c[0] = Math.min(c[0], own[q + 1] - t);
    c[1] = Math.max(c[1], own[q + 1] - t + 1);
  }
  return C;
};
const short = f => (/^(Near|Unn)/.test(f.name) ? '' : f.name);

export async function mosaics() {
  const open = alive(),
    S = LZ('severity');
  let mode = 'size',
    g = null,
    F = [],
    from = null,
    to = null,
    k = 1,
    over = null,
    was = '';
  const total = f => f.total,
    orders = {
      size: () => [[null, [...F].sort((a, b) => b.total - a.total)]],
      hot: () => [[null, [...F].sort((a, b) => b.hot - a.hot || b.total - a.total)]],
      kind: () => Object.keys(KINDS).map(q => [q, F.filter(f => f.kind === q).sort((a, b) => b.total - a.total)]),
    };

  // ---------- laying them out. They fill the picture from the left, on a phone from the top. Each one goes where it comes
  // closest to that side, past the outlines of those before it. Across, the picture is counted in lanes of 2 pixels
  const LANE = 2,
    // the lanes that a piece takes with its name and one lane of room on both sides: how far it reaches into each, from its own corner
    outline = (f, s, down, name) => {
      const lines = down ? f.columns : f.rows,
        L = [],
        add = (q, lo, hi) => {
          const o = L[q + 100] || (L[q + 100] = [1e9, -1e9]);
          o[0] = Math.min(o[0], lo);
          o[1] = Math.max(o[1], hi);
        };
      lines.forEach(([lo, hi], i) => {
        if (hi < 0) return;
        for (let q = Math.floor((i * s) / LANE); q <= Math.floor(((i + 1) * s) / LANE); q++) add(q, lo * s, hi * s);
      });
      if (name) {
        const { x, y, half } = name;
        if (down) for (let q = Math.floor((x - half) / LANE); q <= (x + half) / LANE; q++) add(q, y, y + 36);
        else for (let q = Math.floor(y / LANE); q <= (y + 36) / LANE; q++) add(q, x - half, x + half);
      }
      const first = L.findIndex(Boolean) - 1,
        wide = [];
      for (let q = first; q <= L.length; q++) {
        const o = [L[q - 1], L[q], L[q + 1]].filter(Boolean);
        wide.push(o.length ? [Math.min(...o.map(v => v[0])), Math.max(...o.map(v => v[1]))] : null);
      }
      return { first: first - 100, L: wide };
    },
    // two lines stand below the middle of the burned ground, under a piece that is at least so wide
    second = f => (mode === 'hot' ? `${percent(f.park[3], f.total)} high` : String(f.year)),
    halves = new Map(),
    label = (f, s, x, least) => {
      if (f.w * s < least || !short(f)) return null;
      if (!halves.has(f)) {
        const long = (font, t) => ((x.font = `${font}px 'Source Sans 3',sans-serif`), x.measureText(t).width);
        halves.set(f, Math.max(long('650 15', short(f)), long('500 14', second(f))) / 2 + 3);
      }
      const half = halves.get(f),
        mid = f.mid * s;
      let low = 0;
      f.columns.forEach(([, b], i) => b > low && Math.abs(i * s - mid) < half && (low = b));
      return { x: mid, y: (low + THICK) * s, half };
    },
    // lanes: where each piece stood before. Then only the gaps between them change
    lay = (x, W, H, top, s, least = 56, gap = 0, lanes = null) => {
      const down = H > W,
        margin = W < 700 ? 10 : 18,
        close = W < 700 ? 4 : 6, // the least gap
        kinds = mode === 'kind',
        a0 = down ? margin : kinds ? top + 74 : 8,
        a1 = down ? W - margin : H - 10,
        n = Math.floor((a1 - a0) / LANE),
        end = (down ? H : W) - margin,
        front = new Float32Array(n).fill(down ? top : margin),
        limit = new Float32Array(n).fill(end),
        at = new Map(),
        stood = new Map(),
        heads = [];
      // in a wide picture the pieces also fill the space beside the headline, up to the button for the numbers
      if (!down && !kinds)
        for (const [l, t, r, b] of covered(x.canvas))
          for (let q = Math.max(0, Math.floor((t - 8 - a0) / LANE)); q < Math.min(n, (b + 10 - a0) / LANE); q++)
            l > W / 2 ? (limit[q] = Math.min(limit[q], l - 14)) : (front[q] = Math.max(front[q], r + 24));
      for (const [kind, list] of orders[mode]()) {
        if (kind) {
          const start = Math.max(...front) + (heads.length ? (down ? 14 : 34) : 0);
          front.fill(start + (down ? 66 : 0));
          heads.push([kind, start]);
        }
        for (const f of list) {
          const name = label(f, s, x, least),
            { first, L } = outline(f, s, down, name);
          let best = 1e9,
            place = lanes ? lanes.get(f)[0] : 0;
          for (let p = place; p + L.length <= n; p += lanes ? n : 2) {
            let far = -1e9,
              room = 1e9;
            for (let q = 0; q < L.length; q++) {
              if (!L[q]) continue;
              far = Math.max(far, front[p + q] - L[q][0]);
              room = Math.min(room, limit[p + q] - L[q][1]);
            }
            const here = Math.min(far + Math.max(close, gap), room);
            if (here < best - 0.5 && here >= far + close) {
              best = here;
              place = p;
            }
          }
          if (best === 1e9) return null; // no room at this scale
          L.forEach((o, q) => o && (front[place + q] = Math.max(front[place + q], best + o[1])));
          stood.set(f, [place, L]);
          const across = a0 + (place - first) * LANE;
          at.set(f, [...(down ? [across, best] : [best, across]), name]);
        }
        if (kind && !down) front.fill(Math.max(...front, heads.at(-1)[1] + 180));
      }
      return { s, at, down, heads, top, least, lanes: stood, limit, close, spare: end - Math.max(...front) };
    },
    // The room that is left goes between the pieces. lay() pushed each one as far to the start as it goes. Here each gets a
    // second place, as far to the end as it goes, and then stands between the two: the first ones at the start, the last
    // ones at the end. Nobody touches a neighbor that way, because a piece never lags behind the ones in front of it
    spread = L => {
      const { at, lanes, limit, close, down } = L,
        along = down ? 1 : 0,
        all = [...lanes].map(([f, [place, rows]]) => ({
          p: at.get(f),
          place,
          rows,
          first: at.get(f)[along],
          after: [],
        })),
        begin = Math.min(...all.map(q => q.first));
      all.forEach((a, i) => {
        a.last = Math.min(...a.rows.map((o, q) => (o ? limit[a.place + q] - o[1] : 1e9)));
        for (const b of all.slice(i + 1)) {
          let apart = -1e9;
          for (
            let r = Math.max(a.place, b.place);
            r < Math.min(a.place + a.rows.length, b.place + b.rows.length);
            r++
          ) {
            const o = a.rows[r - a.place],
              u = b.rows[r - b.place];
            if (o && u) apart = Math.max(apart, o[1] - u[0] + close);
          }
          if (apart > -1e9) a.after.push([b, apart]);
        }
      });
      for (const a of [...all].reverse()) for (const [b, apart] of a.after) a.last = Math.min(a.last, b.last - apart);
      const finish = Math.max(...all.map(q => q.last));
      for (const a of all) {
        a.share = Math.max(a.share || 0, (a.first - begin) / (finish - begin));
        for (const [b] of a.after) b.share = Math.max(b.share || 0, a.share);
        a.p[along] = a.first + a.share * Math.max(0, a.last - a.first);
      }
      return L;
    },
    // the largest scale at which all of them fit; then more names and wider gaps, until the picture is full
    fit = (x, W, H, top) => {
      halves.clear();
      const fits = (...how) => {
        const L = lay(x, W, H, top, ...how);
        return L && L.spare >= 0 ? L : null;
      };
      let best = null,
        low = 0.02,
        high = 1.2;
      for (let i = 0; i < 9; i++) {
        const s = (low + high) / 2,
          L = fits(s);
        L ? ((low = s), (best = L)) : (high = s);
      }
      if (!best) return null;
      // at each scale the pieces fall into place anew, so a somewhat larger one may fit although one in between did not
      for (let i = 1; i <= 18; i++) best = fits(low * 1.02 ** i) || best;
      // names on smaller pieces, if there is room
      best = fits(best.s, 34) || fits(best.s, 44) || best;
      if (mode !== 'kind') return spread(best);
      // then everybody keeps the lanes and moves apart
      for (let i = 0, a = 0, b = 60; i < 9; i++) {
        const gap = (a + b) / 2,
          L = fits(best.s, best.least, gap, best.lanes);
        L ? ((a = gap), (best = L)) : (b = gap);
      }
      // the last of the room goes between the groups
      if (!best.down)
        orders.kind().forEach(([, list], i) => {
          const more = (best.spare / best.heads.length) * i;
          list.forEach(f => (best.at.get(f)[0] += more));
          best.heads[i][1] += more;
        });
      return best;
    };

  const now = () => {
    if (!from || k >= 1) return to;
    const e = k * k * (3 - 2 * k),
      at = new Map();
    to.at.forEach((p, f) => {
      const o = from.at.get(f);
      at.set(f, [o[0] + (p[0] - o[0]) * e, o[1] + (p[1] - o[1]) * e, p[2]]);
    });
    return { ...to, s: from.s + (to.s - from.s) * e, at };
  };
  const bar = (x, v, a, b, w, h) => {
    const all = sum(v.slice(0, 4));
    let at = a;
    for (let i = 3; i >= 0; i--) {
      const one = (v[i] / all) * w;
      x.fillStyle = CLASSES[i][1];
      x.fillRect(at, b, Math.max(0, one - (i ? 2 : 0)), h);
      at += one;
    }
  };
  const draw = (x, W, H) => {
    if (!F.length || !W) return;
    // the headline can change while somebody reads about one fire: the pieces stay where they are
    const size = [W, H, mode].join();
    if (size !== was) {
      was = size;
      to = fit(x, W, H, headRoom() + 6) || to;
    }
    x.clearRect(0, 0, W, H);
    if (!to) return;
    x.imageSmoothingQuality = 'high';
    const p = now();
    p.at.forEach(([a, b], f) => {
      x.globalAlpha = over && over !== f ? 0.34 : 1;
      x.drawImage(f.face, a - EDGE * p.s, b - EDGE * p.s, f.face.width * p.s, f.face.height * p.s);
    });
    x.globalAlpha = 1;
    if (k < 0.92) return;
    p.at.forEach(([a, b, name], f) => {
      if (!name) return;
      x.globalAlpha = over && over !== f ? 0.45 : 1;
      const mid = a + name.x,
        low = b + name.y;
      words(x, short(f), mid, low + 14, { s: 15, w: 650, a: 'center', c: '#eef4f1', halo: HALO });
      words(x, second(f), mid, low + 30, {
        s: 14,
        w: 500,
        a: 'center',
        c: '#a9bcb8',
        halo: HALO,
      });
    });
    x.globalAlpha = 1;
    p.heads.forEach(([q, start]) => {
      const v = S.kinds[q],
        a = p.down ? 12 : start,
        b = p.down ? start : p.top;
      words(x, KINDS[q][0], a, b + 16, { s: 17, w: 700, c: '#eef4f1' });
      bar(x, v, a, b + 26, 170, 9);
      words(x, `${percent(v[3], sum(v))} at high severity`, a, b + 52, { s: 15, w: 500, c: '#c3d2ce' });
    });
  };
  A.room(470);
  A.tall(860);
  A.pane(h => {
    g = canvas(h, draw, {
      'aria-label':
        'Seventy-two large fires that burned in Yosemite National Park from 1984 to 2023, side by side at one scale, colored by burn severity',
    });
  }, 'opener');
  A.read('Large fires, side by side', 'Every one at the same scale, colored by how hard it burned.');
  const [B, light] = await Promise.all([burns(), img(S.relief)]);
  if (!open()) return;
  // the shaded ground, lifted a little so that the colors keep their strength in the shadows
  const ground = document.createElement('canvas');
  [ground.width, ground.height] = [light.width, light.height];
  {
    const x = ground.getContext('2d');
    x.drawImage(light, 0, 0);
    x.globalCompositeOperation = 'lighter';
    x.fillStyle = 'rgb(74,74,74)';
    x.fillRect(0, 0, ground.width, ground.height);
  }
  F = B.inPark.map(f => piece(B, f, ground));
  const big = [...F].sort((a, b) => b.total - a.total),
    say = {
      size: () =>
        A.read(
          `${F.length} large fires, two giants`,
          `The Rim and Ackerson Fires make up ${percent(big[0].total + big[1].total, sum(F.map(total)))} of the park acres that large fires burned from 1984 to 2023.`,
        ),
      hot: () => {
        const mild = F.filter(f => f.hot < 0.05).length,
          first = [...F].sort((a, b) => b.hot - a.hot)[0];
        A.read(
          `Hardest burned: the ${title(first)}`,
          `${percent(first.park[3], first.total)} of its area in the park burned at high severity. In ${mild} of these ${F.length} fires, less than 5% did.`,
        );
      },
      kind: () => {
        const share = q => percent(S.kinds[q][3], sum(S.kinds[q]));
        A.read(
          'Fires that managers choose burn milder',
          `High severity covers ${share('WF')} of the area of wildfires, ${share('ML')} of lightning fires that managers let burn, and ${share('RX')} of prescribed fires.`,
        );
      },
    };
  const go = m => {
    if (m === mode) return;
    from = to && now();
    mode = m;
    pick(null);
    tip(null);
    was = '';
    k = calm() || !from ? 1 : 0;
    if (k) return g.redraw();
    const t0 = performance.now(),
      step = t => {
        if (!open() || mode !== m) return;
        k = clamp((t - t0) / 1300, 0, 1);
        g.redraw();
        if (k < 1) requestAnimationFrame(step);
      };
    requestAnimationFrame(step);
  };
  A.seg(
    [
      ['size', 'Largest first'],
      ['hot', 'Most severe first'],
      ['kind', 'By kind of fire'],
    ],
    mode,
    go,
  );
  const choose = A.select(
      'Find a fire',
      [
        ['', 'All fires'],
        ...[...F]
          .sort((a, b) => a.name.localeCompare(b.name) || a.year - b.year)
          .map(f => [F.indexOf(f), `${f.name}, ${f.year}`]),
      ],
      '',
      v => pick(F[v]),
    ),
    see = A.btn('See it on the map', () => {
      openOnMap.fire = picked;
      A.go('fire.' + (get('fire').s.findIndex(s => s.k === 'severity') + 1));
    });
  // one fire is in the light, the others step back
  let picked = null;
  const pick = f => {
    picked = over = f || null;
    see.hidden = !f;
    choose.value = f ? F.indexOf(f) : '';
    g.redraw();
    if (!f) return say[mode]();
    const [barely, low, some, high] = f.park.map(v => percent(v, f.total));
    A.read(
      `${title(f)}, ${f.year}`,
      `${acres(f.total)} acres in the park: ${high} high severity, ${some} moderate, ${low} low, ${barely} unburned to low.`,
    );
  };
  see.hidden = true;
  say[mode]();
  g.redraw();
  A.legend(CLASSES.map(([l, c]) => ({ l, c })));
  A.note(
    'Federal burn severity maps, 1984 to 2023, for fires of about 1,000 acres or larger. Analysts set the limits between classes for each fire, so compare fires with care. Shown is every fire that burned at least 50 acres inside the park, and only that part: a pale edge marks the park boundary, and gray marks ground hidden from the satellite. Names and kinds of fire come from park records. Shares are this project’s calculation. The thickness of each piece is illustrated.',
  );
  A.table(
    ['Fire', 'Year', 'Kind', 'Acres in the park', 'Unburned to low', 'Low', 'Moderate', 'High'],
    big.map(f => [f.name, f.year, KINDS[f.kind][1], f.total, ...[0, 1, 2, 3].map(i => percent(f.park[i], f.total))]),
  );

  const under = e => {
    const [px, py] = g.pos(e),
      p = now();
    let best = null,
      near = 10;
    if (!p) return best;
    p.at.forEach(([a, b], f) => {
      const row = f.rows[Math.floor((py - b) / p.s)],
        d = row && row[1] > 0 ? Math.max(a + row[0] * p.s - px, px - a - row[1] * p.s, 0) : 99;
      if (d < near) {
        near = d;
        best = f;
      }
    });
    return best;
  };
  const point = e => {
    const f = under(e);
    if ((f || picked) !== over) {
      over = f || picked;
      g.redraw();
    }
    g.cv.style.cursor = f ? 'pointer' : '';
    tip(
      e,
      f && [
        `${title(f)}, ${f.year}`,
        `${acres(f.total)} acres in the park, a ${KINDS[f.kind][1]}`,
        ...[3, 2, 1, 0].map(i => [percent(f.park[i], f.total), CLASSES[i][0].toLowerCase(), CLASSES[i][1]]),
      ],
    );
  };
  g.cv.addEventListener('pointermove', point);
  g.cv.addEventListener('click', e => pick(under(e)));
  g.cv.addEventListener('pointerleave', () => {
    over = picked;
    tip(null);
    g.redraw();
  });
}
