// Rockfalls whose hour is known, on a sheet of the hours and days of a year. Behind them the light of the sky at that time.
import { H, tip, fmt } from '../chart.js';
import { LZ } from '../data.js';
import { alive, canvas, words, clamp, headRoom, calm, MO } from '../kit.js';
import { A } from '../tool.js';

const HALO = 'rgba(6,10,16,.85)',
  KINDS = [
    ['Rain, snow, or ice', '#7fd4ff'],
    ['Freeze and thaw', '#e9f3ff'],
    ['Heat', '#ff9b45'],
    ['Earthquake', '#ff6f91'],
    ['Other cause', '#c9b8ff'],
    ['Unknown', '#f3e6c4'],
  ],
  GROUPS = {
    all: ['All', () => true],
    wet: ['Rain, snow, and ice', k => k === 0],
    frost: ['Freeze and thaw', k => k === 1],
    heat: ['Heat', k => k === 2],
    none: ['No known cause', k => k === 5],
  };
// how high the sun stands over the Valley, in degrees. day: from January 1. hour: Pacific Standard Time
const RAD = Math.PI / 180;
const sun = (day, hour) => {
  const b = ((day - 80) * 2 * Math.PI) / 365.24,
    tilt = 23.44 * Math.sin(b) * RAD,
    late = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b), // the equation of time, in minutes
    turn = (hour * 60 + late + (120 - 119.6) * 4 - 720) * 0.25 * RAD,
    lat = 37.74 * RAD;
  return Math.asin(Math.sin(lat) * Math.sin(tilt) + Math.cos(lat) * Math.cos(tilt) * Math.cos(turn)) / RAD;
};
// night, dawn, day
const SKY = [
  [-18, [9, 13, 30]],
  [-9, [30, 34, 78]],
  [-3, [120, 74, 110]],
  [0.5, [226, 138, 92]],
  [6, [150, 170, 190]],
  [20, [84, 142, 186]],
  [75, [52, 116, 172]],
];
const light = a => {
  let i = 0;
  while (i < SKY.length - 2 && a > SKY[i + 1][0]) i++;
  const [p, c] = SKY[i],
    [q, d] = SKY[i + 1],
    k = clamp((a - p) / (q - p), 0, 1);
  return c.map((v, j) => v + (d[j] - v) * k);
};
const clock = t => {
  const h = Math.floor(t / 60),
    m = t % 60;
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};
const START = MO.map((_, i) => Math.round((Date.UTC(2001, i, 1) - Date.UTC(2001, 0, 1)) / 864e5));
const dateOf = d => {
  let m = 11;
  while (START[m] > d) m--;
  return [m, d - START[m] + 1];
};
const LONG = 'January February March April May June July August September October November December'.split(' ');

export function rfclock() {
  const open = alive(),
    S = LZ('rockclock'),
    falls = S.falls.map(([t, day, year, size, kind, place], i) => ({
      t,
      day,
      year,
      size,
      kind,
      place: S.places[place],
      told: S.told[i],
      r: 1.7 + Math.cbrt(size) * 0.68,
    })),
    stories = falls.filter(q => q.told).sort((a, b) => a.t - b.t);
  falls.sort((a, b) => b.r - a.r);
  let g = null,
    group = 'all',
    over = null,
    now = null, // the story that is told
    grow = calm() ? 1 : 0,
    box = null;
  const back = document.createElement('canvas');
  back.width = 192;
  back.height = 146;
  {
    const x = back.getContext('2d'),
      p = x.createImageData(back.width, back.height);
    for (let j = 0; j < back.height; j++)
      for (let i = 0; i < back.width; i++) {
        const c = light(sun(((j + 0.5) / back.height) * 365, ((i + 0.5) / back.width) * 24));
        p.data.set([...c, 255], (j * back.width + i) * 4);
      }
    x.putImageData(p, 0, 0);
  }
  const hours = () => {
    const n = new Array(24).fill(0);
    falls.forEach(q => GROUPS[group][1](q.kind) && n[Math.floor(q.t / 60)]++);
    return n;
  };
  let bars = hours(),
    shown = bars.slice();
  const lay = (W, Hh) => {
    const slim = W < 700,
      strip = clamp(Hh * 0.14, 42, 84);
    return { l: slim ? 40 : 58, r: W - (slim ? 8 : 20), t: headRoom() + 8, b: Hh - 26 - strip, strip, slim };
  };
  const at = (q, p) => [p.l + (q.t / 1440) * (p.r - p.l), p.t + ((q.day + 0.5) / 365) * (p.b - p.t)];
  const draw = (x, W, Hh) => {
    const p = lay(W, Hh),
      on = GROUPS[group][1];
    x.clearRect(0, 0, W, Hh);
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = 'high';
    x.save();
    x.beginPath();
    x.roundRect(p.l, p.t, p.r - p.l, p.b - p.t, 8);
    x.clip();
    x.drawImage(back, p.l, p.t, p.r - p.l, p.b - p.t);
    for (let h = 3; h < 24; h += 3) {
      x.fillStyle = 'rgba(255,255,255,.10)';
      x.fillRect(p.l + (h / 24) * (p.r - p.l) - 0.5, p.t, 1, p.b - p.t);
    }
    for (const q of falls) {
      const [a, b] = at(q, p),
        yes = on(q.kind),
        r = q.r * (p.slim ? 0.75 : 1) * clamp(grow * 2.2 - (q.day / 365) * 1.2, 0, 1);
      if (r <= 0) continue;
      x.globalAlpha = yes ? 0.86 : 0.08;
      x.fillStyle = KINDS[q.kind][1];
      x.beginPath();
      x.arc(a, b, r, 0, 7);
      x.fill();
      if (yes) {
        x.globalAlpha = 0.5;
        x.strokeStyle = '#0b1018';
        x.lineWidth = 0.8;
        x.stroke();
      }
    }
    x.globalAlpha = 1;
    // a ring around the falls that somebody saw or heard
    for (const q of stories) {
      if (!on(q.kind) || grow < 1) continue;
      const [a, b] = at(q, p);
      x.strokeStyle = q === now ? '#ffd56b' : '#fff';
      x.lineWidth = q === now ? 4 : 2;
      x.beginPath();
      x.arc(a, b, q.r * (p.slim ? 0.75 : 1) + 5, 0, 7);
      x.stroke();
    }
    x.restore();
    if (over) {
      const [a, b] = at(over, p);
      x.strokeStyle = '#ffd56b';
      x.lineWidth = 2.5;
      x.beginPath();
      x.arc(a, b, over.r + 3, 0, 7);
      x.stroke();
    }
    const step = (p.b - p.t) / 12 < 17 ? 2 : 1;
    MO.forEach((m, i) => {
      if (i % step) return;
      words(x, m, p.l - 8, p.t + ((START[i] + 15) / 365) * (p.b - p.t) + 5, {
        s: 15,
        w: 500,
        a: 'right',
        c: '#b9c8c8',
      });
    });
    // how many fell in each hour
    const most = Math.max(...bars, 4),
      foot = Hh - 24,
      wide = (p.r - p.l) / 24;
    shown.forEach((n, i) => {
      const h = Math.max(n ? 2 : 0, (n / most) * (p.strip - 24));
      x.fillStyle = `rgb(${light(sun(80, i + 0.5)).map(v => Math.round(v * 0.72 + 70))})`;
      x.beginPath();
      x.roundRect(p.l + i * wide + 1, foot - h, wide - 2, h, [3, 3, 0, 0]);
      x.fill();
    });
    const names = p.slim
      ? { 0: '12 am', 6: '6 am', 12: 'Noon', 18: '6 pm' }
      : { 0: 'Midnight', 3: '3 am', 6: '6 am', 9: '9 am', 12: 'Noon', 15: '3 pm', 18: '6 pm', 21: '9 pm' };
    Object.entries(names).forEach(([h, n]) =>
      words(x, n, p.l + (h / 24) * (p.r - p.l) + (+h ? 0 : 1), Hh - 6, {
        s: 15,
        w: 500,
        a: +h ? 'center' : 'left',
        c: '#b9c8c8',
      }),
    );
    if (!p.slim) words(x, 'Rockfalls per hour', p.l + 6, p.b + 18, { s: 15, c: '#dfeaf0', halo: HALO });
    place();
  };
  // the card with an account stands beside its fall, on the side with more room
  const place = () => {
    if (!box || !now || !g) return;
    const p = lay(g.W, g.H),
      [a, b] = at(now, p),
      w = box.offsetWidth,
      h = box.offsetHeight,
      gap = now.r + 14;
    const l = p.slim ? 10 : a + gap + w < g.W - 10 ? a + gap : a - gap - w,
      t = p.slim ? (b > g.H / 2 ? b - gap - h : b + gap) : b - h / 2;
    box.style.left = clamp(l, 8, Math.max(8, g.W - w - 8)) + 'px';
    box.style.top = clamp(t, p.t + 4, Math.max(p.t + 4, g.H - h - 30)) + 'px';
  };
  const tell = q => {
    now = q;
    box.hidden = !q;
    if (q) {
      const [m, d] = dateOf(q.day);
      box.textContent = '';
      H('strong', {}, box, q.told[0]);
      H('span', {}, box, `${LONG[m]} ${d}, ${q.year}, ${clock(q.t)}`);
      H('p', {}, box, q.told[1]);
      const shut = H('button', { type: 'button', class: 'btn' }, box, 'Close');
      shut.addEventListener('click', () => tell(null));
    }
    g.redraw();
  };
  A.room(440);
  A.tall(560);
  A.pane(h => {
    g = canvas(h, draw, {
      'aria-label': 'Rockfalls plotted by time of day and day of year against daylight and darkness',
    });
    box = H('div', { class: 'ob-told', hidden: '' }, h);
    box.hidden = true;
  }, 'opener');
  const say = {
    all: [
      'Rock falls at every hour',
      'Most reports occur in the afternoon, when the most visitors are watching. Nighttime falls were heard, felt, or discovered the next morning.',
    ],
    wet: [
      'Rain and melting snow: winter and spring',
      'Water seeps into cracks and builds pressure. These falls happen at any hour.',
    ],
    frost: [
      'Freeze and thaw: the cold half of the year',
      'Water expands as it freezes, prying cracks open overnight and releasing rock when ice melts.',
    ],
    heat: [
      'Heat: hot afternoons, peaking in July',
      'Sunlight warms the outer sheet of rock, causing it to expand, bow outward from the cliff, and break free without a drop of rain.',
    ],
    none: [
      'More than a third have no identified trigger',
      'Rock can hold fast for thousands of years before giving way on a calm, dry day.',
    ],
  };
  let turn = 0;
  const pick = key => {
    group = key;
    A.read(...say[key]);
    if (now && !GROUPS[group][1](now.kind)) tell(null);
    const a = shown.slice(),
      t0 = performance.now(),
      mine = ++turn;
    bars = hours();
    const step = t => {
      if (!open() || mine !== turn) return;
      const k = calm() ? 1 : clamp((t - t0) / 500, 0, 1);
      shown = bars.map((v, i) => a[i] + (v - a[i]) * k);
      g.redraw();
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  A.seg(
    Object.entries(GROUPS).map(([key, [name]]) => [key, name]),
    group,
    pick,
  );
  let next = 0;
  A.btn('Read eyewitness accounts', () => {
    const list = stories.filter(q => GROUPS[group][1](q.kind));
    if (!list.length) return;
    const i = now ? list.indexOf(now) + 1 : next;
    tell(list[i % list.length]);
    next = (i + 1) % list.length;
  });
  A.read(...say.all);
  A.legend([...KINDS.map(([l, c]) => ({ c, l })), { l: 'Ring: eyewitness account' }]);
  A.note(
    `From the park’s inventory of about ${fmt(S.all)} rockfalls and other slope movements since 1857. ${fmt(falls.length)} have a recorded clock time, shown in Pacific Standard Time year-round; some times are estimates. Larger dots represent larger volumes of rock. Eyewitness accounts are shortened, and falls that injured people are omitted.`,
  );
  A.table(
    ['Hour', 'All', ...KINDS.map(k => k[0])],
    Array.from({ length: 24 }, (_, i) => {
      const h = falls.filter(q => Math.floor(q.t / 60) === i);
      return [
        `${i % 12 || 12} ${i < 12 ? 'am' : 'pm'}`,
        h.length,
        ...KINDS.map((_, k) => h.filter(q => q.kind === k).length),
      ];
    }),
    'the falls by hour',
  );
  const under = e => {
    const [px, py] = g.pos(e),
      p = lay(g.W, g.H);
    let best = null,
      near = 12;
    for (const q of falls) {
      if (!GROUPS[group][1](q.kind)) continue;
      const [a, b] = at(q, p),
        d = Math.hypot(a - px, b - py) - (q.told ? q.r + 5 : q.r * 0.6);
      if (d < near) {
        near = d;
        best = q;
      }
    }
    return best;
  };
  g.cv.addEventListener('pointermove', e => {
    const q = under(e);
    if (q !== over) {
      over = q;
      g.redraw();
    }
    g.cv.style.cursor = q?.told ? 'pointer' : '';
    if (!q) return tip(null);
    const [m, d] = dateOf(q.day);
    tip(e, [
      q.place === 'n/a' ? 'Location unknown' : q.place,
      `${MO[m]} ${d}, ${q.year}, ${clock(q.t)}`,
      q.size ? `About ${fmt(q.size)} cubic meter${q.size === 1 ? '' : 's'}` : 'Less than a cubic meter',
      ['Trigger:', KINDS[q.kind][0].toLowerCase(), KINDS[q.kind][1]],
      ...(q.told ? ['Select to read eyewitness account'] : []),
    ]);
  });
  g.cv.addEventListener('pointerleave', () => {
    over = null;
    tip(null);
    g.redraw();
  });
  g.cv.addEventListener('click', e => {
    const q = under(e);
    tip(null);
    tell(q?.told ? q : null);
  });
  if (grow < 1) {
    const t0 = performance.now(),
      step = t => {
        if (!open()) return;
        grow = clamp((t - t0) / 2200, 0, 1);
        g.redraw();
        if (grow < 1) requestAnimationFrame(step);
      };
    requestAnimationFrame(step);
  }
}
