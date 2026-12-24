// The large picture for a date on the timeline. Every kind that events.js names in "show" is one function here.
// A function gets the rest of the list and gives back { el, ready?, stop? }: the element, a promise for when
// it can be shown, and something to stop when the next picture comes.
import { H, S, mark, nice, fmt } from '../chart.js';
import { LZ, shown } from '../data.js';
import { env, words, rng, calm } from '../kit.js';
import { firePaths } from '../stages.js';
import { credit } from '../meet.js';
import { border, relief, view, ground, protectedLand, outline, path, place, COLOR } from './borders.js';

const INK = '#eef4f1',
  SOFT = '#a9bbb6',
  GOLD = '#ffc94d',
  PALE = '#5f8f8b';

// ---------- a canvas that keeps the size of its box
// moving: true for a picture that never stands still, or the seconds after which it does
export function board(draw, label, moving) {
  const el = H('div', { class: 'v-board' }),
    cv = H('canvas', { role: 'img', 'aria-label': label }, el),
    x = cv.getContext('2d');
  let W = 0,
    Hh = 0,
    raf = 0;
  const t0 = performance.now(),
    clock = () => (calm() && moving > 1 ? moving : (performance.now() - t0) / 1000),
    paint = () => {
      if (!W) return;
      x.clearRect(0, 0, W, Hh);
      x.save();
      draw(x, W, Hh, clock());
      x.restore();
    },
    size = () => {
      const d = Math.min(2, devicePixelRatio || 1);
      W = el.clientWidth;
      Hh = el.clientHeight;
      cv.width = W * d;
      cv.height = Hh * d;
      x.setTransform(d, 0, 0, d, 0, 0);
      paint();
    },
    watch = new ResizeObserver(size);
  watch.observe(el);
  if (moving && !calm()) {
    const step = () => {
      paint();
      if (moving === true || clock() < moving) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  return {
    el,
    paint,
    stop() {
      watch.disconnect();
      cancelAnimationFrame(raf);
    },
  };
}
const onRelief = async (draw, label) => {
  const picture = await relief();
  return board((x, W, Hh) => draw(x, view(W, Hh), picture, W, Hh), label);
};
const captioned = (b, text) => {
  const el = H('figure', { class: 'v-map' });
  el.append(b.el);
  H('figcaption', {}, el, text);
  return { ...b, el };
};

// ---------- photographs, paintings and drawings
// (the cards for the stereo viewer have no title in the data)
const CARDS = {
  cav: {
    t: 'Troop D, 9th Cavalry',
    a: 'H. C. White Company',
    d: 'published 1905',
    s: 'National Museum of African American History and Culture',
    page: 'https://nmaahc.si.edu/object/nmaahc_2014.37.7.16',
  },
};
export const pictureOf = (kind, key) =>
  kind === 'hist'
    ? LZ('hist')[key]
    : kind === 'lives'
      ? LZ('lives')[key]
    : kind === 'stereo'
      ? { ...LZ('pics').stereo[key], ...CARDS[key] }
      : kind === 'nps' // from the park archives: app/src/archive/
        ? LZ('nps')[key]
        : LZ('pics')[kind][key];
export const creditOf = (kind, key, title = true) => {
  const p = pictureOf(kind, key);
  if (kind === 'hero') return credit(p, key);
  return `${title && p.t ? p.t + '. ' : ''}${[p.a, p.d].filter(Boolean).join(', ')}. ${p.s}`;
};
// one picture as large as its box allows, with a caption below it, or beside it when that leaves more room for the picture
export function photo(kind, key, caption) {
  const p = pictureOf(kind, key),
    half = kind === 'hist' && key === 'party',
    w = half ? 700 : p.w || 900,
    h = half ? 690 : p.h || 868,
    el = H('figure', { class: 'v-pic', style: `--ar:${(w / h).toFixed(4)}` }),
    i = H('img', { alt: p.t || caption }, half ? H('span', { class: 'half' }, el) : el);
  i.src = p.u || p.l;
  const c = H('figcaption', {}, el);
  if (caption) H('span', {}, c, caption);
  H('small', {}, c, creditOf(kind, key, !caption));
  return {
    el,
    ready: shown(i),
    fit: (W, Hh) => el.classList.toggle('beside', Math.min(W - 170, Hh * (w / h)) > Math.min(W, (Hh - 52) * (w / h))),
  };
}

// The Firefall as Cliff Stone photographed it. The licence (CC BY-ND) allows no change at all, so the whole picture
// is shown, never cropped, rounded, filtered or written on, and its credit and licence stand beside it.
export function firefallPhoto() {
  const p = LZ('ffphoto'),
    el = H('figure', { class: 'v-pic v-nd', style: `--ar:${(p.w / p.h).toFixed(4)}` }),
    i = H('img', { alt: p.alt }, el);
  i.src = p.u;
  const c = H('figcaption', {}, el);
  H('span', {}, c, p.cap);
  const s = H('small', {}, c);
  s.append(`${p.a}, “${p.t},” ${p.d}. `);
  H('a', { href: p.page, target: '_blank', rel: 'noopener' }, s, 'Flickr');
  s.append(' · ');
  H('a', { href: p.licUrl, target: '_blank', rel: 'noopener' }, s, p.lic);
  return {
    el,
    ready: shown(i),
    fit: (W, Hh) => el.classList.toggle('beside', W - 170 > (Hh - 52) * (p.w / p.h)),
  };
}

// ---------- words and numbers
function quotation(text, by) {
  const el = H('blockquote', { class: 'v-words' });
  if (text.length > 110) el.classList.add('long');
  H('p', {}, el, text);
  H('cite', {}, el, by);
  return { el };
}
function number(big, text) {
  const el = H('div', { class: 'v-num' });
  H('strong', {}, el, big);
  H('span', {}, el, text);
  return { el };
}
// every dot is one thousand people; the bright ones are still there at the end
function people(before, after) {
  const el = H('div', { class: 'v-dots' });
  H('p', {}, el, `Each circle is 1,000 Native people in California. In 1846 there were about ${before},000.`);
  const w = H('div', { role: 'img', 'aria-label': `${after} of ${before} circles are filled` }, el);
  for (let i = 0; i < before; i++) H('i', { class: i < after ? 'on' : '' }, w);
  H('p', {}, el, `In 1870 about ${after},000 were left.`);
  return { el };
}

// two lists side by side: [heading, color, [lines]] twice
function sides(...lists) {
  const el = H('div', { class: 'v-sides' });
  lists.forEach(([heading, color, lines]) => {
    const d = H('div', {}, el);
    H('h4', { style: `border-color:${color}` }, d, heading);
    lines.forEach(l => H('p', {}, d, l));
  });
  return { el };
}

// ---------- charts: one row of bars, with the ones that matter in gold
// rows: [name, value, what to say (optional)], on: names to mark, labels: words over a marked bar, every: which names to print
export function bars(title, rows, { on = [], labels = {}, every = () => true, behind, unit = '', left } = {}) {
  const el = H('div', { class: 'v-bars' });
  H('p', {}, el, title);
  const box = H('div', {}, el),
    top = Math.max(...rows.map(r => r[1]), ...(behind ? behind.map(r => r[1]) : [])),
    draw = () => {
      box.textContent = '';
      const W = box.clientWidth,
        Hh = box.clientHeight;
      if (W < 40 || Hh < 40) return;
      const m = { l: 58, r: 8, t: 26, b: 28 },
        s = S('svg', { width: W, height: Hh, role: 'img', 'aria-label': title }, box),
        step = (W - m.l - m.r) / rows.length,
        Y = v => Hh - m.b - (v / top) * (Hh - m.t - m.b),
        bar = (i, v, fill) => {
          const w = Math.max(1, step - (step > 5 ? 2 : 0.6)),
            y = Y(v),
            r = Math.min(4, w / 2, Hh - m.b - y);
          return S(
            'path',
            {
              d: `M${m.l + i * step} ${Hh - m.b}V${y + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${Hh - m.b}z`,
              fill,
            },
            s,
          );
        };
      nice(0, top, 3).forEach(v => {
        S('line', { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), stroke: 'rgba(255,255,255,.16)' }, s);
        S('text', { x: m.l - 8, y: Y(v) + 5, 'text-anchor': 'end', fill: SOFT }, s, v >= 1e6 ? v / 1e6 + ' M' : fmt(v));
      });
      if (behind) behind.forEach((r, i) => bar(i, r[1], 'rgba(95,143,139,.6)'));
      rows.forEach((r, i) => {
        const hot = on.includes(r[0]),
          b = r[1] > 0 ? bar(i, r[1], hot || behind ? GOLD : PALE) : null,
          mid = m.l + (i + 0.5) * step;
        const hit = S(
          'rect',
          { x: m.l + i * step, y: m.t, width: step, height: Hh - m.t - m.b, fill: 'transparent' },
          s,
        );
        mark(hit, [
          String(r[0]),
          [fmt(r[1]), unit, hot ? GOLD : PALE],
          ...(behind ? [`${fmt(behind[i][1])} ${unit} the year before`] : []),
        ]);
        if (labels[r[0]] != null) {
          const end = left || mid > W * 0.86 ? 'end' : mid < W * 0.2 ? 'start' : 'middle',
            x = end === 'end' ? mid + 6 : end === 'start' ? mid - 6 : mid,
            wide = labels[r[0]].length * 8.4,
            from = end === 'end' ? x - wide : end === 'start' ? x : x - wide / 2,
            // the label stands above every bar that it would cover, with a line down to its own bar
            under = rows.filter((_, j) => Math.abs(m.l + (j + 0.5) * step - from - wide / 2) < wide / 2 + step),
            y = Y(Math.max(...under.map(q => q[1]))) - 8;
          if (Y(r[1]) - y > 14)
            S('line', { x1: mid, x2: mid, y1: y + 5, y2: Y(r[1]) - 2, stroke: INK, 'stroke-width': 1.5 }, s);
          S(
            'text',
            {
              x,
              y,
              'text-anchor': end,
              class: 'lab',
              fill: INK,
            },
            s,
            labels[r[0]],
          );
        }
        if (every(r[0], i)) S('text', { x: mid, y: Hh - 8, 'text-anchor': 'middle', fill: SOFT }, s, r[0]);
        if (b) b.setAttribute('pointer-events', 'none');
      });
    },
    watch = new ResizeObserver(draw);
  watch.observe(box);
  return { el, stop: () => watch.disconnect() };
}
const yearly = o =>
  Object.entries(o)
    .map(([y, v]) => [+y, v])
    .filter(r => r[1] != null)
    .sort((a, b) => a[0] - b[0]);
const short = v => (v >= 1e6 ? (v / 1e6).toFixed(1) + ' million' : fmt(v));
const decades = n => y => y % n === 0;
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

const CHARTS = {
  visits(year) {
    const rows = yearly(env.D.people.v),
      v = rows.find(r => r[0] === year)[1];
    return bars('Visits to Yosemite in each year since 1906', rows, {
      on: [year],
      labels: { [year]: `${year}: ${short(v)}` },
      every: decades(20),
      unit: 'visits',
    });
  },
  months(year, before) {
    const m = env.D.people.mo,
      list = y => m[y].map((v, i) => [MONTHS[i], v]);
    return bars(`Visits in each month of ${year} (yellow) and ${before} (green)`, list(year), {
      behind: list(before),
      unit: 'visits',
      labels: { Apr: 'none', Jul: '' },
    });
  },
  floods(year) {
    const big = { 1938: 'Dec 1937', 1951: '1950', 1956: '1955', 1997: 'Jan 1997' },
      rows = yearly(env.D.river.peak);
    return bars('Highest flow of the Merced River at Happy Isles in each year (cubic feet a second)', rows, {
      on: Object.keys(big).map(Number),
      labels: innerWidth > 700 ? big : { [year]: big[year] },
      every: decades(20),
      unit: 'cubic feet a second',
    });
  },
  snow(year) {
    const rows = yearly(env.D.snow.TUM.apr1);
    return bars('Water in the snow at Tuolumne Meadows on April 1, in inches', rows, {
      on: [year],
      labels: { [year]: `${year}: 51 inches` },
      every: decades(10),
      unit: 'inches of water',
    });
  },
  burns() {
    const rows = env.D.fire.an.map(r => [r.y, Math.round((r.ha_RX || 0) * 2.471)]);
    return bars('Acres that the park burned on purpose in each year', rows, {
      on: [1970],
      labels: { 1970: '1970: the first' },
      left: true,
      every: decades(20),
      unit: 'acres',
    });
  },
};

// ---------- maps
const MAPS = {
  async map(now, before) {
    const grant = +now < 1906,
      b = await onRelief(
        (x, v, im) => protectedLand(x, v, im, { now, before, state: grant ? '1864' : null, year: +now || 2026 }),
        'Map of the park and its border',
      ),
      said = {
        1890: 'Green: the new national park. Yellow: the Valley and the Mariposa Grove, still held by the state.',
        1905: 'Orange: land taken out of the park in 1905. Light blue: land added in the north. Yellow: still held by the state.',
        1906: 'Light blue: land that came into the park in 1906. Orange: a strip taken out.',
        today: 'Light blue: land added since 1906. Orange: land traded away.',
      };
    return captioned(b, said[now]);
  },
  async line(key, caption) {
    const b = await onRelief((x, v, im) => {
      ground(x, v, im, { dim: 0.3 });
      x.lineJoin = x.lineCap = 'round';
      const p = path(env.D.lines[key], v);
      x.lineWidth = 7;
      x.strokeStyle = 'rgba(8,20,22,.7)';
      x.stroke(p);
      x.lineWidth = 3.6;
      x.strokeStyle = GOLD;
      x.stroke(p);
      place(x, v, [28.5, 52.3, 'Yosemite Valley']);
      place(x, v, [59, 32.7, 'Tioga Pass']);
    }, caption);
    return captioned(b, caption + '.');
  },
  async rivers(...names) {
    const lines = { 'Merced River': 'merced', 'Tuolumne River': 'tuolumne' },
      b = await onRelief((x, v, im) => {
        ground(x, v, im, { dim: 0.42 });
        x.lineJoin = x.lineCap = 'round';
        names.forEach((n, i) => {
          x.lineWidth = 4;
          x.strokeStyle = ['#66d9ff', '#b6f0c8'][i];
          x.stroke(path(env.D.lines[lines[n]], v));
        });
        words(x, 'Merced River', v.X(31), v.Z(59), { s: 18, c: '#66d9ff', halo: '#0b1a1c' });
        words(x, 'Tuolumne River', v.X(16), v.Z(22), { s: 18, c: '#b6f0c8', halo: '#0b1a1c' });
      }, 'Map of the Merced and Tuolumne rivers');
    return captioned(b, 'The two protected rivers inside the park.');
  },
  async fire(name, year) {
    const f = env.D.fire.f.findIndex(q => q[1].toLowerCase().startsWith(name.toLowerCase()) && q[0] === year),
      p = firePaths()[f],
      near = name === 'Washburn',
      picture = await relief(), // the fires are stored at 25 points to a kilometer
      box = near ? [14, 60, 44, 81] : border().box,
      b = board((x, W, Hh) => {
        const v = view(W, Hh, box);
        ground(x, v, picture, { dim: 0.25 });
        x.save();
        x.beginPath();
        x.roundRect(...v.frame, 8);
        x.clip();
        x.save();
        x.translate(v.X(0), v.Z(0));
        x.scale(v.s / 25, v.s / 25);
        x.fillStyle = 'rgba(255,112,48,.55)';
        x.fill(p, 'evenodd');
        x.lineWidth = 40 / v.s;
        x.strokeStyle = '#ffb27a';
        x.stroke(p);
        x.restore();
        x.strokeStyle = COLOR.park;
        x.lineWidth = 2;
        x.stroke(outline(border().shapes.today, v));
        x.restore();
        place(x, v, near ? [27.4, 75.8, 'Mariposa Grove'] : [28.5, 52.3, 'Yosemite Valley']);
        if (!near) place(x, v, [17, 27.7, 'Hetch Hetchy']);
      }, `Map of the ${name} Fire`);
    return captioned(
      b,
      `Orange: the part of the ${name} Fire that the park has mapped. Green line: the park’s border.`,
    );
  },
};

// ---------- drawings
const DRAWINGS = {
  tents(n) {
    const b = board((x, W, Hh) => drawTents(x, W, Hh, n), `Drawing: ${n} tents, and the outlines of 18 more`);
    return captioned(
      b,
      'A drawing. Seven tents in June, and the outlines of the 18 that were added by the end of the summer.',
    );
  },
};
function drawTents(x, W, Hh, n) {
  const g = x.createLinearGradient(0, 0, 0, Hh);
  g.addColorStop(0, '#12263a');
  g.addColorStop(0.62, '#3c5b6a');
  g.addColorStop(1, '#2c3f35');
  x.fillStyle = g;
  x.beginPath();
  x.roundRect(0, 0, W, Hh, 8);
  x.fill();
  x.clip();
  const r = rng(9),
    line = Hh * 0.62;
  x.fillStyle = '#1d3134';
  x.beginPath();
  x.moveTo(0, line);
  [0, 0.12, 0.2, 0.31, 0.42, 0.5, 0.63, 0.72, 0.84, 1].forEach((a, i) =>
    x.lineTo(a * W, Hh * [0.2, 0.12, 0.3, 0.22, 0.34, 0.4, 0.24, 0.14, 0.3, 0.16][i]),
  );
  x.lineTo(W, line);
  x.fill();
  for (let a = 0; a < W; a += W * 0.021) {
    const h = Hh * (0.2 + 0.2 * r()),
      w = W * 0.018;
    x.fillStyle = r() > 0.5 ? '#16292a' : '#1a3131';
    x.beginPath();
    x.moveTo(a - w, line + 6);
    x.lineTo(a, line - h);
    x.lineTo(a + w, line + 6);
    x.fill();
  }
  x.fillStyle = '#3f5a41';
  x.fillRect(0, line, W, Hh - line);
  const size = Math.min(W / 9.4, Hh * 0.2);
  // rows from back to front; the first seven are canvas, the rest only outlines
  const spots = [];
  [
    [0.68, 9, 0.62],
    [0.78, 9, 0.78],
    [0.92, 7, 1],
  ].forEach(([z, many, k]) => {
    for (let i = 0; i < many; i++) spots.push([((i + 0.5) / many) * W, z * Hh, size * k]);
  });
  spots.forEach(([a, b, s], i) => {
    const solid = i >= spots.length - n;
    x.beginPath();
    x.moveTo(a - s / 2, b);
    x.lineTo(a, b - s * 0.82);
    x.lineTo(a + s / 2, b);
    x.closePath();
    if (solid) {
      x.fillStyle = '#f0e4c8';
      x.fill();
      x.beginPath();
      x.moveTo(a, b - s * 0.82);
      x.lineTo(a + s / 2, b);
      x.lineTo(a + s * 0.14, b);
      x.closePath();
      x.fillStyle = '#c9b88f';
      x.fill();
      x.beginPath();
      x.moveTo(a, b - s * 0.6);
      x.lineTo(a + s * 0.12, b);
      x.lineTo(a - s * 0.12, b);
      x.fillStyle = '#6d5a34';
      x.fill();
    } else {
      x.strokeStyle = 'rgba(240,228,200,.6)';
      x.lineWidth = 1.5;
      x.setLineDash([5, 4]);
      x.stroke();
      x.setLineDash([]);
    }
  });
}

const KINDS = {
  hist: (...q) => photo('hist', ...q),
  lives: (...q) => photo('lives', ...q),
  pics: (...q) => photo('pics', ...q),
  hero: (...q) => photo('hero', ...q),
  stereo: (...q) => photo('stereo', ...q),
  nps: (...q) => photo('nps', ...q),
  words: quotation,
  num: number,
  sides,
  people,
  ...CHARTS,
  ...MAPS,
  ...DRAWINGS,
  firefall: firefallPhoto,
};
export const visual = async ([kind, ...rest]) => {
  const v = await KINDS[kind](...rest);
  await v.ready;
  return v;
};

// ---------- the small picture on the filmstrip
export const thumbKey = e =>
  e.pic || (['hist', 'pics', 'hero', 'stereo', 'lives', 'nps'].includes(e.show[0]) ? `${e.show[0]}.${e.show[1]}` : null);
// the picture that belongs to such a key
export const thumbOf = key =>
  key && (key.startsWith('nps.') ? LZ('npsthumb')[key.slice(4)] : LZ('thumb')[key]);
const MINI = {
  map: (x, v, im, now, before) =>
    protectedLand(x, v, im, { now, before, state: +now < 1906 ? '1864' : null, year: +now || 2026 }),
  line(x, v, im, key) {
    ground(x, v, im, { dim: 0.3 });
    x.lineWidth = 3;
    x.strokeStyle = GOLD;
    x.stroke(path(env.D.lines[key], v));
  },
  rivers(x, v, im) {
    ground(x, v, im, { dim: 0.45 });
    x.lineWidth = 3;
    x.strokeStyle = '#66d9ff';
    x.stroke(path(env.D.lines.merced, v));
    x.stroke(path(env.D.lines.tuolumne, v));
  },
  fire(x, v, im, name, year) {
    ground(x, v, im, { dim: 0.25 });
    x.translate(v.X(0), v.Z(0));
    x.scale(v.s / 25, v.s / 25);
    x.fillStyle = 'rgba(255,112,48,.8)';
    x.fill(firePaths()[env.D.fire.f.findIndex(q => q[1].startsWith(name) && q[0] === year)], 'evenodd');
  },
};
const SERIES = {
  visits: y => [yearly(env.D.people.v), [y]],
  months: y => [env.D.people.mo[y].map((v, i) => [i, v]), []],
  floods: () => [yearly(env.D.river.peak), [1938, 1951, 1956, 1997]],
  snow: y => [yearly(env.D.snow.TUM.apr1), [y]],
  burns: () => [env.D.fire.an.map(r => [r.y, r.ha_RX || 0]), [1970]],
};
// draws the small picture of a date that has no photograph
export async function miniature(e, cv) {
  const x = cv.getContext('2d'),
    [W, Hh] = [cv.width, cv.height],
    [kind, ...rest] = e.show;
  // the Firefall photograph may not be cut or written on, so its small tile is the word and not the picture
  if (kind === 'firefall') {
    x.fillStyle = '#101a1b';
    x.fillRect(0, 0, W, Hh);
    x.font = "700 34px 'Source Sans 3',sans-serif";
    x.fillStyle = '#ffb15c';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    return x.fillText('Firefall', W / 2, Hh * 0.3);
  }
  if (kind === 'tents') return drawTents(x, W, Hh, rest[0]);
  if (MINI[kind]) {
    const im = await relief(),
      zoom = kind === 'fire' && rest[0] === 'Washburn' ? [14, 60, 44, 80] : [-9, 4, 81, 62.1];
    x.save();
    MINI[kind](x, view(W, Hh, zoom), im, ...rest);
    return x.restore();
  }
  const [rows, on] = SERIES[kind](...rest),
    top = Math.max(...rows.map(r => r[1])),
    w = (W - 12) / rows.length;
  x.fillStyle = '#17302f';
  x.fillRect(0, 0, W, Hh);
  rows.forEach(([k, v], i) => {
    const h = (v / top) * (Hh - 16);
    x.fillStyle = on.includes(k) ? GOLD : '#5f9d97';
    x.fillRect(6 + i * w, Hh - h, Math.max(0.8, w - (w > 3 ? 1 : 0.2)), h);
    if (on.includes(k)) x.fillRect(6 + i * w - 1.5, Hh - h, Math.max(3.5, w), h);
  });
}
