// The summer of 1998: one plant in a meadow for every weed that volunteers removed, from the log they kept. The plants stand
// in strips, one strip for each weed, each week, or each place, and every plant gets one square foot. Data: "v" in
// data/d_weeds.json (month, day, place, weed, how many). The plants and the view to Half Dome in data/d_weedfield.json were
// rendered in Blender (scripts/weeds/render).
import { tip, fmt } from '../chart.js';
import { LZ, img } from '../data.js';
import { alive, calm, canvas, clamp, covered, headRoom, meets, rng, words, MONTH } from '../kit.js';
import { A } from '../tool.js';
import { camera } from '../gov/points.js';
import { field } from './field.js';
import { FLOWERS, list, low } from './text.js';

const HALO = 'rgba(6,12,14,.85)',
  FOV = 38,
  EYE = 5.6, // feet, for the walk along the front edge
  GRASS = 22000, // tufts of grass around the bed
  FIRST = Date.UTC(1998, 5, 15), // the Monday before the first entry
  DAY = 864e5,
  dayOf = (m, d) => Math.round((Date.UTC(1998, m - 1, d) - FIRST) / DAY),
  date = n => {
    const t = new Date(FIRST + n * DAY);
    return `${MONTH[t.getUTCMonth()]} ${t.getUTCDate()}`;
  };
const NOTE =
  'From the log of the summer of 1998; many entries are round estimates. A 3D rendering: every plant has one square foot and its usual height, and the arrangement is illustrated. Behind it is the view from Sentinel Meadow, built from a laser scan of 2019 and lit as on July 4 at 7:30 pm. The person is 5½ feet tall.';
const about = n => (n < 1000 ? fmt(n) : fmt(Math.round(n / 100) * 100));

export async function weedsummer() {
  const open = alive(),
    { w: WEEDS, v: LOG } = LZ('weeds'),
    F = LZ('weedfield'),
    rows = LOG.map(([m, d, place, weed, n], i) => ({ i, m, d, day: dayOf(m, d), place, weed, n })),
    TOTAL = rows.reduce((s, r) => s + r.n, 0),
    LAST = Math.max(...rows.map(r => r.day)),
    name = k => (k < 0 ? 'Not named in the log' : WEEDS[k][0]),
    sum = a => a.reduce((s, r) => s + r.n, 0),
    group = (key, of = rows) => {
      const g = new Map();
      for (const r of of) (g.get(key(r)) || g.set(key(r), []).get(key(r))).push(r);
      return [...g].map(([k, list]) => ({ key: k, list, n: sum(list) }));
    },
    most = (a, b) => b.n - a.n,
    byWeed = group(r => r.weed).sort(most),
    rank = new Map(byWeed.map((g, i) => [g.key, i])),
    byPlace = group(r => r.place).sort(most),
    OWN = 16, // places with a strip of their own
    rest = byPlace.slice(OWN).flatMap(g => g.list);

  // ---------- three ways to plant the meadow
  const WAYS = {
    weed: byWeed.map(g => ({ ...g, name: name(g.key), list: g.list.sort((a, b) => a.day - b.day) })),
    week: group(r => Math.floor(r.day / 7))
      .sort((a, b) => a.key - b.key)
      .map(g => ({
        ...g,
        name: date(g.key * 7),
        list: g.list.sort((a, b) => a.day - b.day || rank.get(a.weed) - rank.get(b.weed)),
      })),
    place: [...byPlace.slice(0, OWN), { key: '', list: rest, n: sum(rest) }].map(g => ({
      ...g,
      name: g.key || `${byPlace.length - OWN} other places`,
      list: g.list.sort((a, b) => rank.get(a.weed) - rank.get(b.weed) || a.day - b.day),
    })),
  };
  // Strips side by side, each as wide as its share asks for but never too thin to be seen, with a path between two of them
  const plant = (strips, total, least, path) => {
    let [a, b] = [50, 1e4];
    const wide = (g, deep) => Math.max(least, g.n / deep);
    for (let i = 0; i < 40; i++) {
      const m = (a + b) / 2;
      if (strips.reduce((s, g) => s + wide(g, m) + path, -path) > total) a = m;
      else b = m;
    }
    let x = -total / 2,
      deepest = 0;
    for (const g of strips) {
      const w = wide(g, b);
      g.x = x;
      g.w = w;
      g.across = Math.max(1, Math.round(w));
      g.sx = w / g.across;
      g.sy = 1 / g.sx;
      g.deep = Math.ceil(g.n / g.across) * g.sy;
      deepest = Math.max(deepest, g.deep);
      x += w + path;
    }
    strips.deep = deepest;
    strips.total = total;
  };

  let way = 'weed',
    day = LAST, // plants that were removed up to this day stand in the meadow
    shownDay = LAST,
    near = null, // the strip the reader walked up to
    over = null,
    view = null,
    g = null,
    cam = null,
    now = null, // where the camera stands: x, y, z
    from = null,
    t0 = 0, // the start of a walk
    m0 = -1e4, // the start of a move from one way of planting to another
    W = 0,
    Hh = 0,
    slim = false, // a phone
    horizon = 0.44, // how far down the picture it lies: lower on a phone, where the words stand above the mountains
    wind = calm() ? 0 : 1;
  const strips = () => WAYS[way];

  // ---------- the camera
  const tan = Math.tan((FOV * Math.PI) / 360),
    goal = () => {
      const s = strips(),
        side = (tan * W) / Hh;
      if (!near) {
        // the whole front edge is in the picture, with room for the volunteer beside it and the names below it
        const far = Math.max((s.total / 2 / side) * 1.12, 60),
          foot = (slim ? 0.86 : 0.81) - horizon;
        return [0, -far, far * foot * 2 * tan];
      }
      // a walker in front of one strip, a few steps farther back on a phone
      const x = clamp(near.x + near.w / 2, -s.total / 2 + 14, s.total / 2 - 14);
      return [x, slim ? -33 : -23, EYE + 0.6];
    },
    look = ([x, y, z]) =>
      camera({ at: [x, y + 30, z], far: 30, az: 0, el: 0, fov: FOV, near: 1.5, end: 4000 }, W, Hh, [0, horizon - 0.5]),
    ease = t => t * t * (3 - 2 * t);

  // ---------- where each plant stands
  const r = rng(5),
    chance = Float32Array.from({ length: (TOTAL + GRASS) * 2 }, r),
    start = [], // number of the first plant of every entry of the log
    at = new Float32Array((TOTAL + GRASS) * 4);
  rows.reduce((s, e) => ((start[e.i] = s), s + e.n), 0);
  const sow = () => {
    for (let i = 0; i < TOTAL; i++) {
      at[i * 4] = at[i * 4 + 2];
      at[i * 4 + 1] = at[i * 4 + 3];
    }
    for (const s of strips()) {
      let k = 0;
      for (const e of s.list)
        for (let j = 0; j < e.n; j++, k++) {
          const i = start[e.i] + j;
          at[i * 4 + 2] = s.x + ((k % s.across) + 0.5 + (chance[i * 2] - 0.5) * 0.7) * s.sx;
          at[i * 4 + 3] = (Math.floor(k / s.across) + 0.5 + (chance[i * 2 + 1] - 0.5) * 0.7) * s.sy;
        }
    }
  };
  // the bed for this window: narrower and deeper on a phone. The grass is as dense in the distance as it is near
  const lay = () => {
    const total = slim ? 128 : 190;
    if (strips().total !== total) for (const k in WAYS) plant(WAYS[k], total, slim ? 1.7 : 2.4, slim ? 0.9 : 1.5);
    const [, y, z] = goal(),
      side = Math.max((tan * W) / Hh, 0.5) * 1.05;
    for (let i = TOTAL; i < TOTAL + GRASS; i++) {
      const far = z / (0.022 + 0.62 * r() ** 1.35);
      at[i * 4] = at[i * 4 + 2] = (r() * 2 - 1) * side * far;
      at[i * 4 + 1] = at[i * 4 + 3] = y + far;
    }
    sow();
    sow(); // twice: nothing has to walk
    view?.move(at);
  };

  // ---------- drawing
  let still = null; // the picture for a browser without WebGL 2
  const paint = t => {
    if (!W || !now) return;
    if (!cam || t) cam = look(now);
    const s = strips(),
      lit = over && !near ? [over.x - 0.6, over.x + over.w + 0.6] : null;
    view?.draw(W, Hh, cam, {
      horizon: horizon - 0.5,
      aside: W > 900 ? 0.21 : W > 640 ? 0.1 : 0, // Half Dome stands beside the headline
      bed: [-s.total / 2 - 2, -1.5, s.total / 2 + 2, s.deep + 2],
      lit,
      move: clamp((performance.now() - m0) / 1700, 0, 1),
      day: shownDay,
      time: performance.now() / 1000,
      wind,
    });
  };
  const marks = (x, w, h) => {
    const moved = w !== W || h !== Hh;
    [W, Hh] = [w, h];
    if (moved && W) {
      slim = W < 700;
      horizon = slim ? 0.58 : 0.44;
      lay();
      from = null;
      now = goal();
      paint(1);
    }
    x.clearRect(0, 0, w, h);
    if (!cam) return;
    if (!view) still?.(x, w, h);
    const taken = covered(g.cv),
      s = strips(),
      free = b => b[0] > 0 && b[2] < w && b[3] < h - 3 && !meets(b, taken);
    // names under the front edge, the largest strips first, in up to three rows. A line leads from a strip to a lower row.
    // Each name takes the place that hides the fewest strips without a name
    if (performance.now() - m0 > 1200 && !from) {
      const marks = s
        .map(q => {
          const [left, front] = cam.spot(q.x, -0.6, 0),
            right = cam.spot(q.x + q.w, -0.6, 0)[0],
            number = fmt(count(q));
          x.font = "650 16px 'Source Sans 3',sans-serif";
          const wide = x.measureText(q.name).width;
          return {
            q,
            left,
            right,
            front,
            number,
            wide,
            all: wide + 7 + x.measureText(number).width,
            middle: clamp((left + right) / 2, 12, w - 12),
          };
        })
        .filter(m => m.right > 0 && m.left < w)
        .sort((a, b) => (b.q === near) - (a.q === near) || (b.q === over) - (a.q === over) || most(a.q, b.q));
      marks.forEach((m, i) => {
        const { q, left, right, front, number, wide, all, middle } = m,
          lit = q === over || q === near;
        let best = null;
        for (let row = 0; row < 3; row++)
          for (const slide of [0.5, 0.1, 0.9]) {
            const u = clamp(middle - all * slide, 8, w - all - 8),
              v = front + 9 + row * 23,
              box = [u - 7, v - 2, u + all + 7, v + 19],
              line = [middle - 4, front + 3, middle + 4, v - 2];
            if (!free(box) || (row && !free(line))) continue;
            // a name in the lowest row stands in the way of no line
            const hides = marks.slice(i + 1).filter(o => o.middle > box[0] - 4 && o.middle < box[2] + 4).length,
              cost = row * 0.4 + Math.abs(slide - 0.5) * 0.6 + hides * [0.7, 0.35, 0.1][row];
            if (!best || cost < best.cost) best = { cost, row, u, v, box, line };
          }
        if (!best) return;
        taken.push(best.box, best.line);
        if (number === '0' && q !== near) return; // nothing stands there yet
        x.strokeStyle = lit ? '#ffd77a' : 'rgba(240,240,225,.6)';
        x.lineWidth = lit ? 2 : 1;
        x.beginPath();
        x.moveTo(left + 1, front + 2);
        x.lineTo(right - 1, front + 2);
        if (best.row) {
          x.moveTo(middle, front + 2);
          x.lineTo(middle, best.v - 1);
        }
        x.stroke();
        words(x, q.name, best.u, best.v + 14, { s: 16, w: 650, c: lit ? '#ffd77a' : '#fff', halo: HALO });
        words(x, number, best.u + wide + 7, best.v + 14, { s: 16, w: 450, c: '#dbe5df', halo: HALO });
      });
    }
    person(x);
  };
  const count = q => (day >= LAST ? q.n : sum(q.list.filter(e => e.day <= day)));
  // a volunteer, five and a half feet tall, beside the front edge
  const person = x => {
    const s = strips(),
      reach = (-now[1] * tan * W * 0.6) / Hh, // stays in the picture beside a wide strip
      stand = near ? [Math.min(near.x + near.w + 1.6, now[0] + reach), -1.5] : [-s.total / 2 - 4.5, -1],
      [u, v] = cam.spot(...stand, 0),
      h = v - cam.spot(...stand, 5.5)[1];
    if (h < 9 || u < h * 0.2) return;
    const line = (wide, ...p) => {
        x.lineWidth = wide;
        x.beginPath();
        p.forEach(q => x.lineTo(...q));
        x.stroke();
      },
      round = (a, b, c, d) => {
        x.beginPath();
        x.ellipse(a, b, c, d, 0, 0, 7);
        x.fill();
      };
    x.save();
    x.translate(u, v);
    x.scale(h, -h);
    x.fillStyle = x.strokeStyle = '#e4e0d3';
    x.lineCap = x.lineJoin = 'round';
    line(0.07, [-0.05, 0.47], [-0.055, 0.25], [-0.065, 0.035]);
    line(0.07, [0.05, 0.47], [0.06, 0.25], [0.055, 0.035]);
    line(0.05, [-0.08, 0.022], [-0.055, 0.025]);
    line(0.05, [0.05, 0.025], [0.09, 0.022]);
    line(0.05, [-0.115, 0.765], [-0.15, 0.62], [-0.135, 0.49]);
    line(0.05, [0.115, 0.765], [0.155, 0.63], [0.175, 0.5]);
    x.beginPath();
    for (const p of [
      [-0.13, 0.785],
      [-0.05, 0.83],
      [0.05, 0.83],
      [0.13, 0.785],
      [0.09, 0.62],
      [0.09, 0.45],
      [-0.09, 0.45],
      [-0.09, 0.62],
    ])
      x.lineTo(...p);
    x.fill();
    line(0.05, [0, 0.82], [0, 0.88]);
    round(0, 0.905, 0.052, 0.062);
    round(0, 0.935, 0.125, 0.014);
    x.beginPath();
    x.roundRect(-0.056, 0.935, 0.112, 0.065, 0.03);
    x.fill();
    x.restore();
  };

  // ---------- the clock: runs while something moves, or while the wind blows
  let busy = false,
    slow = 0,
    then = 0;
  const step = t => {
    if (!open()) return;
    const gap = t - then;
    then = t;
    // a computer that needs too long for a picture gets no wind
    if (wind && gap < 400 && gap > 42 && ++slow > 24) wind = 0;
    const walks = from;
    if (from) {
      const k = clamp((performance.now() - t0) / 1500, 0, 1),
        to = goal();
      now = from.map((v, i) => (i === 2 ? v * (to[2] / v) ** ease(k) : v + (to[i] - v) * ease(k)));
      if (k === 1) from = null;
    }
    const was = shownDay;
    shownDay += (day - shownDay) * 0.22;
    if (Math.abs(day - shownDay) < 0.02) shownDay = day;
    const moves = walks || was !== shownDay || performance.now() - m0 < 1750;
    if (moves || wind) paint(t);
    if (moves) g.redraw();
    if (moves || wind) requestAnimationFrame(step);
    else busy = false;
  };
  const go = () => {
    if (calm()) {
      from = null;
      now = W ? goal() : null;
      shownDay = day;
      m0 = -1e4;
      paint(1);
      g.redraw();
      return;
    }
    if (busy) return;
    busy = true;
    then = performance.now();
    requestAnimationFrame(step);
  };

  // ---------- words
  const biggest = list => [...list].sort(most)[0],
    named = k => (k < 0 ? 'weeds not named in the log' : low(name(k))),
    many = list => new Set(list).size,
    say = () => {
      if (day < LAST) {
        const here = rows.filter(e => e.day <= day),
          today = rows.filter(e => e.day === day),
          top = today.length && biggest(group(e => `${e.weed}|${e.place}`, today));
        return A.read(
          `By ${date(day)}: about ${about(sum(here))} weeds`,
          today.length
            ? `Volunteers logged ${fmt(sum(today))} that day${today.length > 1 ? ', most of them' : ','} ${named(top.list[0].weed)} at ${top.list[0].place}.`
            : 'No weeds were logged that day.',
        );
      }
      if (near) return aboutStrip(near);
      if (way === 'weed')
        return A.read(
          'One plant for each weed pulled in 1998',
          `From June 16 to August 24, volunteers removed about ${about(TOTAL)} weeds by hand or with string trimmers, under the direction of park staff. Select a strip to walk up to it.`,
        );
      if (way === 'week') {
        const q = biggest(strips());
        return A.read(
          `The busiest week: ${about(q.n)} weeds`,
          `Most of the weeds in the strip of ${q.name} are goosefoots from Yellow Pines Campground, which the log gives as a round 20,000. Each strip is one week, named for its Monday.`,
        );
      }
      const [a, b] = strips();
      A.read(
        `Two places filled ${Math.round(((a.n + b.n) / TOTAL) * 100)}% of the meadow`,
        `${a.name} and ${b.name} lead the log. It names ${byPlace.length - 1} places, most of them in Yosemite Valley.`,
      );
    },
    aboutStrip = q => {
      const top = biggest(q.list),
        when = `${date(top.day)}`;
      if (way === 'weed')
        return A.read(
          `${q.name}: ${fmt(q.n)} plants`,
          `${many(q.list.map(e => e.place)) === 1 ? `All came from ${top.place}` : `Removed at ${many(q.list.map(e => e.place))} places on ${many(q.list.map(e => e.day))} days`}. ${
            q.list.length > 1 ? `The largest entry: ${fmt(top.n)} at ${top.place} on ${when}.` : `The date: ${when}.`
          }`,
        );
      const kinds = group(e => e.weed, q.list).sort(most);
      if (way === 'week')
        return A.read(
          `Week of ${q.name}: ${fmt(q.n)} weeds`,
          `The largest entry: ${fmt(top.n)} ${named(top.weed)} at ${top.place} on ${when}.`,
        );
      A.read(
        `${q.name}: ${fmt(q.n)} weeds`,
        `${kinds.length === 1 ? 'All' : 'Most'} of them: ${list(kinds.slice(0, 3).map(k => named(k.key)))}. Volunteers logged work here on ${many(q.list.map(e => e.day))} ${many(q.list.map(e => e.day)) === 1 ? 'day' : 'days'}.`,
      );
    };

  A.tall(560);
  A.room(440);
  A.pane(h => {
    g = canvas(h, marks, {
      'aria-label': `A meadow in Yosemite Valley with ${about(TOTAL)} plants, one for each weed that volunteers removed in the summer of 1998, with Half Dome in the evening light behind it`,
    });
    g.cv.style.position = 'relative';
  }, 'opener weedfield');

  const walk = to => {
    near = to;
    over = null;
    tip(null);
    from = now && [...now];
    t0 = performance.now();
    back.disabled = !near;
    say();
    go();
    g.redraw();
  };
  A.seg(
    [
      ['weed', 'By weed'],
      ['week', 'By week'],
      ['place', 'By place'],
    ],
    way,
    k => {
      way = k;
      sow();
      view?.move(at);
      m0 = performance.now();
      walk(null);
    },
  );
  const back = A.btn('Whole meadow', () => walk(null));
  back.disabled = true;
  let quiet = true;
  A.slider({
    min: 1,
    max: LAST,
    v: LAST,
    label: 'Date',
    play: 150,
    f: date,
    on: v => {
      day = v;
      if (quiet) return;
      tip(null);
      say();
      go();
      g.redraw();
    },
  });
  quiet = false;
  A.legend([]);
  A.note(NOTE);
  A.table(
    ['Date', 'Place', 'Weed', 'Plants removed'],
    [...rows].sort((a, b) => a.day - b.day || most(a, b)).map(e => [date(e.day), e.place, name(e.weed), e.n]),
    'the log',
  );
  say();

  // ---------- point at a plant, or select a strip
  const ask = e => {
    if (!cam || !W) return null;
    const [px, py] = g.pos(e),
      high = Hh / 2 / cam.unit,
      dx = ((px / W) * 2 - 1) * ((high * W) / Hh),
      dz = 2 * (horizon - py / Hh) * high,
      level = near ? 1.3 : 1.6; // about the middle of a plant
    const t = dz < 0 ? (now[2] - level) / -dz : 1e9,
      [x, y] = [now[0] + dx * t, now[1] + t],
      s = strips(),
      q = s.find(q => x >= q.x - 1 && x <= q.x + q.w + 1);
    if (!q || y > q.deep + 8 || y < -30) return null;
    let k =
      Math.floor(clamp(y, 0, q.deep - 0.01) / q.sy) * q.across + clamp(Math.floor((x - q.x) / q.sx), 0, q.across - 1);
    k = Math.min(k, q.n - 1);
    return { q, entry: y < 0 ? null : q.list.find(e => (k -= e.n) < 0) };
  };
  g.cv.addEventListener('pointermove', e => {
    const a = ask(e);
    g.cv.style.cursor = a && a.q !== near ? 'pointer' : '';
    const it = a?.entry && a.entry.day <= day ? a.entry : null;
    tip(
      e,
      it
        ? [
            name(it.weed),
            `${date(it.day)}, 1998, ${it.place}`,
            it.n > 1 ? `One of ${fmt(it.n)} in this entry of the log` : 'The only one in this entry of the log',
          ]
        : a
          ? [a.q.name, day < LAST ? `${fmt(count(a.q))} of ${fmt(a.q.n)} weeds by ${date(day)}` : `${fmt(a.q.n)} weeds`]
          : null,
    );
    if ((a?.q || null) === over) return;
    over = a?.q || null;
    if (!wind) paint();
    g.redraw();
  });
  g.cv.addEventListener('pointerleave', () => {
    over = null;
    tip(null);
    if (!wind) paint();
    g.redraw();
  });
  g.cv.addEventListener('click', e => {
    const a = ask(e);
    if (a && a.q !== near) walk(a.q);
    else if (!a && near) walk(null);
  });

  // ---------- the plants
  const [sheet, valley] = await Promise.all([img(F.p), img(F.back.p)]);
  if (!open()) return;
  const pictures = new Map();
  F.of.forEach(([weed], i) => {
    const k = weed === 'meadow' ? 'grass' : weed ? WEEDS.findIndex(w => w[1] === weed || (!w[1] && w[0] === weed)) : -1;
    pictures.set(k, [...(pictures.get(k) || []), i]);
  });
  const facts = new Float32Array((TOTAL + GRASS) * 4),
    grow = (i, weed, date) => {
      const of = pictures.get(weed);
      facts.set([of[Math.floor(chance[i * 2] * 997) % of.length], date, chance[i * 2], chance[i * 2 + 1]], i * 4);
    };
  for (const e of rows) for (let j = 0; j < e.n; j++) grow(start[e.i] + j, e.weed, e.day);
  for (let i = TOTAL; i < TOTAL + GRASS; i++) grow(i, 'grass', 0);
  view = field(g.cv.parentNode, {
    sheet,
    cells: F.cells,
    tall: F.of.map(q => q[1]),
    view: valley,
    reach: [F.back.side, F.back.up, F.back.down],
    grass: pictures.get('grass')[0],
  });
  if (view) {
    g.cv.parentNode.insertBefore(view.cv, g.cv);
    view.plants(facts);
    view.move(at);
  } else {
    // without WebGL 2: the same meadow, but only one plant in twenty, painted from back to front
    const some = [];
    for (let i = 0; i < TOTAL + GRASS; i++) if ((chance[i * 2] * 7919) % 1 < 0.05) some.push(i);
    A.note(`${NOTE} This browser cannot draw every plant, so one in 20 is shown.`);
    still = (x, w, h) => {
      const level = h * horizon,
        wide = F.back.side * cam.unit,
        inBed = i =>
          Math.abs(at[i * 4 + 2]) < strips().total / 2 + 2 && at[i * 4 + 3] > -1.5 && at[i * 4 + 3] < strips().deep + 2;
      const ground = x.createLinearGradient(0, level, 0, h);
      ground.addColorStop(0, '#1f2423');
      ground.addColorStop(0.2, '#212d1d');
      ground.addColorStop(1, '#141c10');
      x.fillStyle = ground;
      x.fillRect(0, 0, w, h);
      x.drawImage(valley, w / 2 - wide, level - F.back.up * cam.unit, wide * 2, (F.back.up + F.back.down) * cam.unit);
      for (const i of some.sort((a, b) => at[b * 4 + 3] - at[a * 4 + 3])) {
        const [cell, date, , b] = facts.subarray(i * 4, i * 4 + 4);
        if (date > day || (i >= TOTAL && inBed(i))) continue;
        const [u, v] = cam.spot(at[i * 4 + 2], at[i * 4 + 3], 0),
          size = ((F.of[cell][1] * (0.9 + 0.38 * b)) / (at[i * 4 + 3] - now[1])) * cam.unit * 1.25,
          [across, cw, ch] = F.cells;
        if (!(size > 1) || u < -size || u > w + size) continue;
        x.drawImage(
          sheet,
          (cell % across) * cw,
          Math.floor(cell / across) * ch,
          cw,
          ch,
          u - size / 4,
          v - size,
          size / 2,
          size,
        );
      }
    };
  }
  paint(1);
  g.redraw();
  go();
}
