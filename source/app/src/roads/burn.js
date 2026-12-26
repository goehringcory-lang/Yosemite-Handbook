// One road, before and after fire. Every summer since 1997 is one row of a woven cloth: what the satellite saw along the
// 24.5 miles, half a mile wide, with a light for each bird that the observer heard or saw at each of the 50 stops.
import { H, tip } from '../chart.js';
import { img } from '../data.js';
import { alive, canvas, clamp, env, headRoom, words, MONTH } from '../kit.js';
import { birds, face, headFace, many, portrait, survey } from './common.js';

const FIRE = 2013, // the Rim Fire burned here in August, after that summer's count
  INSIDE = 7, // stops 8 to 50 lie in the fire's area, stops 1 to 7 outside
  STOPS = 50,
  // a bird stands in the first two groups when its change in the burn stands out from three roads outside the fire
  GROUPS = [
    ['More after the fire', '#ffcf4a', ['Lazuli Bunting', 'Mountain Quail', 'Western Tanager', 'Fox Sparrow']],
    ['Fewer after the fire', '#a9dcff', ['Golden-crowned Kinglet', 'Red-breasted Nuthatch', 'Yellow-rumped Warbler', 'Mountain Chickadee', 'Wrentit']],
    ['Changed without fire, too', '#e3c4ff', ['Hermit Warbler', 'Western Bluebird']],
    ['Hardly changed', '#ffffff', ['American Robin', 'Steller’s Jay', 'Black-headed Grosbeak']],
  ], // prettier-ignore
  // stop, name, and how the name lies to its stop: from it, over it, up to it
  PLACES = [
    [1, 'Crane Flat', 'left'],
    [16, 'Big Oak Flat Entrance', 'center'],
    [25, 'Ackerson Meadow', 'center'],
    [33, 'Mather', 'center'],
    [50, 'Hetch Hetchy', 'right'],
  ];

export async function burned() {
  const { A } = env,
    open = alive(),
    R = survey(),
    G = R.grove,
    years = G.days.map(d => d[0]),
    last = years.length - 1,
    count = name => G.count[R.birds.indexOf(name)],
    seen = (name, row, stop) => parseInt(count(name)[row * STOPS + stop], 36);
  A.tall(690);
  A.room(480);

  // birds on an average morning. The same person counted from 2006 on, so only those years are compared
  const mean = (name, from, to, a, b) => {
    const rows = years.map((y, i) => [y, i]).filter(([y]) => y >= from && y <= to);
    let sum = 0;
    for (const [, i] of rows) for (let s = a; s < b; s++) sum += seen(name, i, s);
    return sum / rows.length;
  };
  const before = (name, a = INSIDE, b = STOPS) => mean(name, 2006, FIRE, a, b),
    after = (name, a = INSIDE, b = STOPS) => mean(name, FIRE + 1, 2025, a, b),
    outside = name => G.outside[R.birds.indexOf(name)]; // before and after, on the three roads together
  const tenth = v => (Math.round(v * 10 + 1e-6) / 10).toFixed(1); // toFixed alone makes 9.3 of 9.35
  // 9.5 and 9.4 would round to 10 and 9 and look like a loss
  const steady = name => {
    const [a, b] = outside(name);
    return Math.abs(a - b) < 0.5 ? `about ${Math.round((a + b) / 2)} before and after` : '';
  };

  let bird = 'Lazuli Bunting',
    upTo = last,
    cloth = null,
    g,
    at = null; // where the rows and stops lie on the canvas
  const buttons = new Map();
  const group = () => GROUPS.find(q => q[2].includes(bird));

  function lay(W, Hh) {
    const phone = W < 620,
      left = phone ? 38 : 50,
      right = W - (phone ? 18 : 26),
      top = headRoom() + (phone ? 4 : 6),
      ground = clamp(Hh * 0.17, 58, 84),
      fire = phone ? 18 : 22,
      gap = 4, // no count in 2020
      bottom = Hh - ground,
      h = (bottom - top - fire - gap) / years.length;
    const y = i => top + i * h + (years[i] > FIRE ? fire : 0) + (years[i] > 2020 ? gap : 0);
    return { phone, left, right, top, bottom, h, fire, y, w: (right - left) / STOPS, floor: Hh };
  }

  function draw(x, W, Hh) {
    x.clearRect(0, 0, W, Hh);
    at = lay(W, Hh);
    if (at.w < 1 || at.h < 2) return; // the page is still being laid out
    const { left, right, h, w, y, phone } = at,
      wide = right - left,
      color = group()[1];
    // the cloth
    years.forEach((year, i) => {
      x.globalAlpha = i <= upTo ? 1 : 0.16;
      if (cloth) x.drawImage(cloth, 0, (i * cloth.height) / years.length, cloth.width, cloth.height / years.length, left, y(i), wide, h - 1);
      else {
        x.fillStyle = '#2c4a38';
        x.fillRect(left, y(i), wide, h - 1);
      }
    }); // prettier-ignore
    x.globalAlpha = 1;
    x.fillStyle = 'rgba(6,12,14,.1)';
    x.fillRect(left, y(0), wide, y(last) + h - y(0));
    // one light for each bird
    const r = clamp(Math.min(h * 0.27, w * 0.24), 1.3, 3.4);
    for (let i = 0; i <= upTo; i++)
      for (let s = 0; s < STOPS; s++) {
        const n = seen(bird, i, s);
        if (!n) continue;
        const rows = n > 3 ? 2 : 1,
          line = Math.ceil(n / rows),
          k = Math.min(1, w / (line * r * 2.3), h / (rows * r * 2.3));
        for (let q = 0; q < n; q++) {
          const c = q % line,
            row = Math.floor(q / line),
            a = left + (s + 0.5) * w + (c - ((row ? n - line : line) - 1) / 2) * r * 2.2 * k,
            b = y(i) + (h - 1) / 2 + (row - (rows - 1) / 2) * r * 2.2 * k;
          x.fillStyle = 'rgba(4,10,12,.62)';
          x.beginPath();
          x.arc(a, b, r * k + 1, 0, 7);
          x.fill();
          x.fillStyle = color;
          x.beginPath();
          x.arc(a, b, r * k, 0, 7);
          x.fill();
        }
      }
    // the fire, between the counts of June 2013 and June 2014
    const f = years.indexOf(FIRE);
    if (upTo > f) {
      const b = y(f) + h + (at.fire - 1) / 2,
        a = left + INSIDE * w;
      const glow = x.createLinearGradient(0, b - 11, 0, b + 11);
      glow.addColorStop(0, 'rgba(255,110,30,0)');
      glow.addColorStop(0.5, 'rgba(255,120,30,.75)');
      glow.addColorStop(1, 'rgba(255,110,30,0)');
      x.fillStyle = glow;
      x.fillRect(a, b - 11, right - a, 22);
      x.fillStyle = '#ffd9a0';
      x.fillRect(a, b - 1, right - a, 2);
      const text = 'Rim Fire, August 2013',
        size = phone ? 13 : 15;
      x.font = `700 ${size}px 'Source Sans 3',sans-serif`;
      const half = x.measureText(text).width / 2 + 9,
        m = (a + right) / 2;
      x.fillStyle = '#7c2d0c';
      x.beginPath();
      x.roundRect(m - half, b - size * 0.68, half * 2, size * 1.36, 8);
      x.fill();
      words(x, text, m, b + size * 0.34, { s: size, w: 700, a: 'center', c: '#ffe9cf' });
    }
    // years, and who counted
    const small = phone ? 12 : 13.5;
    let low = -99;
    years.forEach((year, i) => {
      const b = y(i) + h / 2;
      if (i !== last && !(year % 4 === 1 && b - low > small * 1.15 && y(last) - y(i) > small)) return;
      low = b;
      words(x, year, left - 6, b + small * 0.34, {
        s: small,
        w: 600,
        a: 'right',
        c: i <= upTo ? '#dfe7e4' : '#6f7f7f',
      });
    });
    const second = years.indexOf(2006);
    [
      [0, second - 1, 'One observer'],
      [second, last, 'The next observer'],
    ].forEach(([a, b, text]) => {
      const from = y(a) + 1,
        to = y(b) + h - 2,
        e = right + (phone ? 4 : 6);
      x.fillStyle = '#5d7272';
      x.fillRect(e, from, 1.5, to - from);
      x.save();
      x.translate(e + (phone ? 4 : 6), (from + to) / 2);
      x.rotate(Math.PI / 2);
      x.font = `600 ${phone ? 11 : 12.5}px 'Source Sans 3',sans-serif`;
      if (x.measureText(text).width < to - from) words(x, text, 0, -1, { s: phone ? 11 : 12.5, a: 'center', c: '#9fb2b0' });
      x.restore();
    }); // prettier-ignore
    // the ground: how high each stop lies
    const lowest = Math.min(...G.ft),
      highest = Math.max(...G.ft),
      base = at.bottom + 4,
      tallest = Hh - base - (phone ? 30 : 34),
      up = s => Hh - 20 - ((G.ft[s] - lowest) / (highest - lowest)) * tallest - 4;
    x.beginPath();
    x.moveTo(left, Hh);
    x.lineTo(left, up(0));
    G.ft.forEach((_, s) => x.lineTo(left + (s + 0.5) * w, up(s)));
    x.lineTo(right, up(STOPS - 1));
    x.lineTo(right, Hh);
    const earth = x.createLinearGradient(0, base, 0, Hh);
    earth.addColorStop(0, '#6d7d64');
    earth.addColorStop(1, '#2a3a34');
    x.fillStyle = earth;
    x.fill();
    const taken = [];
    PLACES.forEach(([stop, name, align]) => {
      const a = align === 'left' ? left + 6 : align === 'right' ? right - 6 : left + (stop - 0.5) * w,
        text = phone ? name : `${name}, ${Math.round(G.ft[stop - 1] / 100) * 100} ft`.replace(/(\d)(\d{3}) ft/, '$1,$2 ft');
      x.font = `600 ${phone ? 12 : 13.5}px 'Source Sans 3',sans-serif`;
      const n = x.measureText(text).width,
        from = align === 'left' ? a : align === 'right' ? a - n : a - n / 2;
      if (taken.some(([p, q]) => from < q + 8 && from + n > p - 8)) return;
      taken.push([from, from + n]);
      words(x, text, a, Hh - 7, { s: phone ? 12 : 13.5, a: align, c: '#eef3ea' });
      x.fillStyle = '#eef3ea';
      x.beginPath();
      x.arc(left + (stop - 0.5) * w, up(stop - 1), 2.6, 0, 7);
      x.fill();
    }); // prettier-ignore
  }

  const legend = () =>
    A.legend([
      { c: '#1f5a40', l: 'Forest' },
      { c: '#a2995c', l: 'Shrubs, grass, and open ground' },
      { c: '#86543f', l: 'Burned or bare' },
      { c: group()[1], l: 'One bird' },
      { l: face(bird).credit },
    ]);
  const day = i => `${MONTH[G.days[i][1] - 1]} ${G.days[i][2]}, ${G.days[i][0]}`;
  const all = i => {
    let n = 0;
    for (let s = 0; s < STOPS; s++) n += seen(bird, i, s);
    return n;
  };
  function show() {
    buttons.forEach((b, name) => b.setAttribute('aria-pressed', name === bird));
    if (upTo < last) A.read(day(upTo), `${birds(all(upTo), bird)} along the road, from ${G.days[upTo][3]} to ${G.days[upTo][4]} am.`);
    else {
      const [a, b, c, d] = [before(bird), after(bird), ...outside(bird)].map(Math.round),
        word = group() === GROUPS[3] ? '' : b > a ? 'up' : 'down';
      A.read(
        word ? `${bird}: ${word} from ${a} to ${b}` : `${bird}: ${a} before, ${b} after`,
        `On an average June morning inside the burn. On three roads outside the fire: ${steady(bird) || `${c} before, ${d} after`}.`,
      );
    }
    headFace(bird);
    legend();
    if (g) g.redraw();
  } // prettier-ignore

  A.pane(host => {
    const v = H('div', { class: 'v rd-v' }, host),
      t = H('div', { class: 't rd-t' }, host);
    GROUPS.forEach(([title, color, names]) => {
      const box = H('div', { class: 'rd-g' }, t);
      H('h4', {}, box, title).style.setProperty('--dot', color);
      const list = H('div', { class: 'rd-l', role: 'group', 'aria-label': title }, box);
      names.forEach(name => {
        const b = H('button', { type: 'button' }, list);
        portrait(name, b);
        H('span', {}, b, name);
        const o = H('output', {}, b);
        o.append(Math.round(before(name)), ' to ');
        H('b', {}, o, Math.round(after(name)));
        b.addEventListener('click', () => {
          bird = name;
          show();
        });
        buttons.set(name, b);
      });
    });
    g = canvas(v, draw, {
      'aria-label':
        'Twenty-eight strips of satellite color, one for each summer from 1997 to 2025, along the road from Crane Flat to Hetch Hetchy. Green forest gives way to brown and pale ground after 2013. Dots mark the birds counted at each stop',
    });
  }, 'duo');
  A.slider({
    min: 0,
    max: last,
    v: last,
    label: 'Count of',
    play: 420,
    f: i => String(years[i]),
    on: i => {
      upTo = i;
      show();
    },
  });
  A.note(
    'Select a bird, and press Play to follow the summers. Each row is a strip half a mile wide along the 24.5-mile road, colored from Landsat and Sentinel-2 satellite images. One person made all the counts that the averages compare: 8 mornings before the fire and 11 after it. The three other roads are Strawberry, Wawona, and Dardanelle, where satellite images show a sharp loss of green at only 10 of 150 stops after 2013. Preliminary: this project’s calculation from US Geological Survey data, not published. No count took place in 2020.',
  );
  A.table(
    ['Bird', 'Stops 8 to 50, inside the fire: before', 'After', 'Stops 1 to 7, outside: before', 'After', 'Three other roads: before', 'After'],
    GROUPS.flatMap(q => q[2]).map(n => [n, before(n), after(n), before(n, 0, INSIDE), after(n, 0, INSIDE), ...outside(n)].map(v => (typeof v === 'number' ? tenth(v) : v))),
  ); // prettier-ignore

  // what one stop held on one morning
  const under = e => {
    if (!at) return null;
    const [a, b] = g.pos(e),
      s = Math.floor((a - at.left) / at.w),
      i = years.findIndex((_, k) => b >= at.y(k) && b < at.y(k) + at.h);
    return s >= 0 && s < STOPS && i >= 0 && i <= upTo ? { s, i } : null;
  };
  const say = e => {
    const q = under(e);
    if (!q) return tip(null);
    const hard = G.hard[q.s];
    tip(e, [
      `Stop ${q.s + 1}, ${day(q.i)}`,
      [birds(seen(bird, q.i, q.s), bird), 'in three minutes'],
      [`${G.ft[q.s].toLocaleString('en-US')} feet`, 'above sea level'],
      ...(years[q.i] <= FIRE ? [] : [[q.s < INSIDE ? 'Outside the Rim Fire' : hard >= 50 ? 'Mostly burned hard' : hard >= 20 ? 'Partly burned hard' : 'Mostly burned lightly', 'in 2013']]),
    ]);
  }; // prettier-ignore
  g.cv.addEventListener('pointermove', say);
  g.cv.addEventListener('pointerdown', say);
  g.cv.addEventListener('pointerleave', () => tip(null));

  show();
  cloth = await img(G.cloth);
  if (open()) g.redraw();
}
