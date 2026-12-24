// One water year over the whole park: snow by height from three snow sensors, and the Merced River as it fills.
// Day and year are chosen in the graph that lies under the map.
import { H, fmt } from '../chart.js';
import { env, canvas, words, calm, clamp } from '../kit.js';
import { A } from '../tool.js';
import { el } from '../picture.js';

const STEPS = 73; // one value for every five days, from October 1
const SENSORS = [
  ['GIN', 'Gin Flat', '7,050 feet', '#4f86b8'],
  ['TUM', 'Tuolumne Meadows', '8,600 feet', '#8fc0e6'],
  ['DAN', 'Dana Meadows', '9,800 feet', '#ffffff'],
];
const RIVER = '#3fa7ff';
const MONTHS = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
  STARTS = [0, 31, 61, 92, 123, 151, 182, 212, 243, 273, 304, 335].map(d => d / 5);
const dateOf = i =>
  new Date(Date.UTC(2023, 9, 1 + Math.round(i * 5))).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
// a value between two readings. A reading that is missing gives null
const between = (list, i) => {
  const a = list?.[Math.floor(i)],
    b = list?.[Math.min(STEPS - 1, Math.ceil(i))];
  return a == null || b == null ? null : a + (b - a) * (i % 1);
};

export function winter({ day = 34, play = false } = {}) {
  let year = 2023;
  const { snow, river, lines } = env.D,
    TR = env.TR;
  // a year counts when at least two of the sensors and the river gauge have it
  const years = Object.keys(snow.TUM.cur)
    .map(Number)
    .filter(y => river.cur[y] && SENSORS.filter(([k]) => snow[k].cur[y]).length > 1);
  const deepest = y => Math.max(...SENSORS.flatMap(([k]) => (snow[k].cur[y] || []).filter(v => v != null)));
  const most = Math.max(...years.map(deepest)),
    fullest = Math.max(...years.flatMap(y => river.cur[y].filter(v => v != null)));

  A.map();
  A.tall(play ? 590 : 500); // the front page has its name and the search above the map
  TR.set({
    labels: [
      ['Yosemite Valley', 28.5, 51.7],
      ['Tuolumne Meadows', 48.4, 36.1],
      ['Hetch Hetchy', 17, 27.7],
      ['Mount Lyell', 57.3, 51.7],
      ['Wawona', 22.8, 73.3],
      ['Mariposa Grove', 27.4, 75.8],
    ],
  });
  TR.riverLines(['merced', 'tuolumne', 'sfork', 'tenaya', 'ycreek'].flatMap(k => lines[k]));
  A.click(q => A.place(q));

  const box = H('div', { class: 'under-map' }, el.view);
  A.on(() => box.remove());
  // The whole park stands in the room that the words, the buttons and the graph leave free: beside the words on a wide
  // screen, below them on a narrow one. From the southwest its long side fills a wide picture.
  const line = document.createRange();
  const room = (W, Hh) => {
    const at = el.view.getBoundingClientRect(),
      words = [...el.bar.querySelectorAll('.over > *'), el.read]
        .map(e => {
          const own = e.getBoundingClientRect();
          if (!e.firstChild) return own; // the search field
          line.selectNodeContents(e); // the written words can be narrower than their block
          const b = line.getBoundingClientRect();
          return { width: own.width && b.width, right: b.right, bottom: b.bottom };
        })
        .filter(b => b.width),
      foot = box.getBoundingClientRect().top - at.top - 2;
    if (matchMedia('(max-width: 900px)').matches)
      return [16, Math.min(foot - 120, Math.max(0, ...words.map(b => b.bottom - at.top)) + 34), W - 16, foot];
    // beside the buttons or, on a tablet, under them: where the park gets larger. It is about twice as wide as high here.
    const side = el.mapbtns.getBoundingClientRect(),
      left = Math.max(0, ...words.map(b => b.right - at.left)) + 24,
      beside = [left, 30, (side.width ? side.left - at.left : W) - 24, foot],
      under = [left, side.bottom - at.top + 12, W - 20, foot],
      wide = ([l, t, r, b]) => Math.min(r - l, (b - t) * 2.1);
    return side.width && wide(under) > wide(beside) ? under : beside;
  };
  // the graph: snow up, river down, and at the right one bar for every winter
  let g = null;
  const layout = (W, Hh) => {
    const small = W < 760,
      split = small ? W : W * 0.7,
      top = 30,
      zero = Hh * 0.66;
    return { small, x0: 20, x1: split - 20, top, zero, foot: Hh - 24, b0: split + 14, b1: W - 20 };
  };
  const draw = (x, W, Hh) => {
    const p = layout(W, Hh),
      X = i => p.x0 + (i / (STEPS - 1)) * (p.x1 - p.x0),
      up = v => p.zero - (v / most) * (p.zero - p.top),
      down = v => p.zero + Math.sqrt(v / fullest) * (p.foot - p.zero);
    x.clearRect(0, 0, W, Hh);
    const area = (list, Y, fill, line) => {
      if (!list) return;
      x.beginPath();
      x.moveTo(X(0), p.zero);
      list.forEach((v, i) => x.lineTo(X(i), Y(v ?? 0)));
      x.lineTo(X(list.length - 1), p.zero);
      x.closePath();
      x.fillStyle = fill;
      x.fill();
      x.strokeStyle = line;
      x.lineWidth = 1.5;
      x.beginPath();
      list.forEach((v, i) => x.lineTo(X(i), Y(v ?? 0)));
      x.stroke();
    };
    [...SENSORS].reverse().forEach(([k, , , c]) => area(snow[k].cur[year]?.slice(0, STEPS), up, c + '38', c));
    area(river.cur[year].slice(0, STEPS), down, RIVER + '66', RIVER);
    words(x, 'Water in the snow', p.x0, 20, { s: 15, c: '#dfeaf0', halo: 'rgba(6,13,16,.8)' });
    words(x, 'Merced River', p.x0, p.foot - 5, { s: 15, c: '#8fcbff', halo: 'rgba(6,13,16,.8)' });
    MONTHS.forEach((m, i) => {
      if (p.small && i % 2) return;
      words(x, m, X(STARTS[i]), Hh - 6, { s: 15, w: 500, c: '#a3b5b2' });
    });
    x.fillStyle = '#ffd98a';
    x.fillRect(X(day) - 1, p.top - 4, 2, p.foot - p.top + 6);
    if (p.small) return;
    const n = years.at(-1) - years[0] + 1,
      w = (p.b1 - p.b0) / n;
    words(x, 'Every winter: deepest snow', p.b0, 20, { s: 15, c: '#dfeaf0', halo: 'rgba(6,13,16,.8)' });
    years.forEach(y => {
      const h = (deepest(y) / most) * (p.foot - p.top - 6);
      x.fillStyle = y === year ? '#ffd98a' : 'rgba(190,215,232,.55)';
      x.fillRect(p.b0 + (y - years[0]) * w, p.foot - h, Math.max(2, w - 2), h);
    });
    [1990, 2000, 2010, 2020].forEach(y =>
      words(x, y, p.b0 + (y - years[0] + 0.5) * w, Hh - 6, { s: 15, w: 500, a: 'center', c: '#a3b5b2' }),
    );
  };
  g = canvas(box, draw, { 'aria-label': 'Snowpack water content and Merced River flow through one water year, beside the peak snowpack of each winter' });

  let set = null;
  const show = () => {
    const now = SENSORS.map(([k]) => between(snow[k].cur[year], day)),
      flow = between(river.cur[year], day) ?? 0;
    // a silent sensor takes the reading of its neighbor
    const known = now.map((v, i) => v ?? now[i + 1] ?? now[i - 1] ?? now[(i + 2) % 3] ?? 0);
    TR.season(known, Math.sqrt(flow / fullest));
    const [, meadow, pass] = now;
    A.read(
      `${dateOf(day)}, ${day < 18.4 ? year - 1 : year}`,
      `Water in the snow: ${meadow == null ? 'no reading' : fmt(Math.round(meadow * 10) / 10) + ' inches'} at Tuolumne Meadows and ${pass == null ? 'no reading' : fmt(Math.round(pass * 10) / 10) + ' inches'} at Dana Meadows. River flow: ${fmt(Math.round(flow))} cubic feet per second.`,
    );
    g.redraw();
  };
  const table = () =>
    A.table(
      ['Date', ...SENSORS.map(s => `${s[1]} (inches of water)`), 'Merced River (cubic feet per second)'],
      Array.from({ length: STEPS }, (_, i) => [
        dateOf(i),
        ...SENSORS.map(([k]) => snow[k].cur[year]?.[i] ?? null),
        river.cur[year][i],
      ]),
    );
  const pickYear = y => {
    year = y;
    yearBox.value = y;
    table();
    show();
  };
  set = A.slider({
    min: 0,
    max: STEPS - 1,
    step: 0.25,
    v: day,
    label: 'Day',
    play: 60,
    f: i => dateOf(i).replace(/^(\w{3})\w*/, '$1'),
    on: v => {
      day = v;
      show();
    },
  });
  const yearBox = A.select(
    'Winter ending in',
    years.toReversed().map(y => [y, y]),
    year,
    v => pickYear(+v),
  );
  [
    [2023, 'Deep snow, 2023'],
    [2026, 'Early melt, 2026'],
    [2015, 'Drought, 2015'],
  ].forEach(([y, label]) => years.includes(y) && A.btn(label, () => pickYear(y)));
  table();
  TR.fit(room, 236, 32, 7);
  TR.turn(true);
  // the words and the graph can still change their size
  const again = new ResizeObserver(() => TR.fitted && !TR.moved && TR.refit(!!TR.fly));
  [box, el.read, el.mapbtns, ...el.bar.children].forEach(e => again.observe(e));
  A.on(() => again.disconnect());
  A.legend([...SENSORS.map(([, n, ft, c]) => ({ c, l: `${n}, ${ft}` })), { c: RIVER, l: 'River at Happy Isles' }]);
  A.note(
    'Measured at three automated snow sensors and one river gauge. Snow cover between sensors is this project’s estimate based on elevation and slope, not satellite imagery. River widths throughout the park scale with the single gauge at Happy Isles.',
  );
  // press or drag on the graph
  const at = e => {
    const [px] = g.pos(e),
      p = layout(g.W, g.H);
    if (!p.small && px > p.b0 - 8) {
      const y = years[0] + Math.floor(((px - p.b0) / (p.b1 - p.b0)) * (years.at(-1) - years[0] + 1));
      pickYear(years.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a)));
    } else {
      const playing = [...el.ctl.querySelectorAll('.play')].find(b => b.textContent === 'Pause');
      playing?.click();
      set(clamp(Math.round(((px - p.x0) / (p.x1 - p.x0)) * (STEPS - 1) * 4) / 4, 0, STEPS - 1));
    }
  };
  g.cv.addEventListener('pointerdown', e => {
    g.cv.setPointerCapture(e.pointerId);
    at(e);
  });
  g.cv.addEventListener('pointermove', e => e.buttons && at(e));
  if (play && !calm()) el.ctl.querySelector('.play').click();
}
