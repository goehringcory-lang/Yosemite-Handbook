// "Yosemite in numbers": the tables people look things up in, and three pictures made from them.
import { H, S, frame, mark, rowName, fmt } from './chart.js';
import { env, MO, MONTH } from './kit.js';
import { A, para } from './tool.js';
import { sourceOf } from './facts/sources.js';

// ---------- the numbers
// name, height in feet, more, kind: cliff, fall or building
const TALL = [
  ['Half Dome', 4733, 'from the Valley floor to the top', 'cliff'],
  ['El Capitan', 3593, 'from its base to its top', 'cliff'],
  ['North Dome', 3562, 'above the Valley floor', 'cliff'],
  ['Glacier Point', 3214, 'above the Valley floor', 'cliff'],
  ['Sentinel Rock', 3068, 'above the Valley floor', 'cliff'],
  ['Yosemite Point', 2970, 'above the Valley floor', 'cliff'],
  ['Yosemite Falls', 2425, 'in three parts: 1,430, 675 and 320 feet', 'fall'],
  ['Sentinel Falls', 2000, 'in several drops', 'fall'],
  ['Ribbon Fall', 1612, 'in one drop', 'fall'],
  ['Wapama Falls', 1400, 'at Hetch Hetchy', 'fall'],
  ['Horsetail Fall', 1000, 'on the east side of El Capitan', 'fall'],
  ['Bridalveil Fall', 620, 'runs all year', 'fall'],
  ['Nevada Fall', 594, 'runs all year', 'fall'],
  ['Vernal Fall', 317, 'runs all year', 'fall'],
  ['Burj Khalifa', 2717, 'in Dubai, the tallest building in the world', 'building'],
  ['Empire State Building', 1454, 'in New York, with its antenna', 'building'],
  ['Eiffel Tower', 1083, 'in Paris', 'building'],
];
// average high, low (°F) and rain and melted snow (inches), 1991 to 2020
const NORMAL = {
  valley: {
    name: 'Yosemite Valley, 4,000 feet',
    color: 'var(--c2)',
    hi: [48, 51, 57, 63, 71, 81, 89, 89, 83, 71, 56, 46],
    lo: [29, 30, 34, 38, 45, 51, 57, 57, 51, 41, 33, 28],
    wet: [7.0, 6.5, 5.5, 3.2, 1.9, 0.5, 0.3, 0.2, 0.4, 1.6, 4.1, 5.6],
  },
  tuol: {
    name: 'Tuolumne Meadows, 8,600 feet',
    color: 'var(--c1)',
    hi: [41, 39, 42, 45, 54, 65, 72, 70, 65, 57, 47, 40],
    lo: [13, 12, 15, 22, 27, 33, 39, 37, 32, 26, 20, 12],
    wet: [6.2, 4.0, 4.2, 2.0, 1.7, 0.6, 0.5, 0.5, 0.5, 1.8, 3.1, 4.6],
  },
};
// place, miles and minutes by car from Yosemite Valley, and where it is on the map (kilometers east and south)
const FAR = [
  ['Bridalveil Fall', 6, 10, 23.84, 53.3],
  ['Tunnel View', 8, 15, 21.53, 53.35],
  ['Arch Rock Entrance', 11, 20, 16.85, 56.4],
  ['El Portal', 14, 30, 11.97, 57.63],
  ['Crane Flat', 16, 30, 10.73, 48.84],
  ['Tuolumne Grove', 17, 30, 10.37, 48.27],
  ['Merced Grove', 21, 40, 7.12, 47.67],
  ['Badger Pass', 20, 45, 23.36, 58.95],
  ['Big Oak Flat Entrance', 25, 45, 4.45, 43.45],
  ['Wawona', 27, 45, 23.87, 72.4],
  ['Glacier Point', 30, 60, 30.69, 51.94],
  ['White Wolf', 31, 60, 24.39, 36.37],
  ['South Entrance', 35, 60, 24.83, 76.64],
  ['Mariposa Grove', 37, 75, 27.35, 75.79],
  ['Hetch Hetchy', 38, 75, 12.52, 27.33],
  ['Tenaya Lake', 47, 75, 40.96, 41.05],
  ['Tuolumne Meadows', 55, 90, 48.44, 36.11],
  ['Tioga Pass', 62, 105, 59.01, 32.65],
  ['Lee Vining', 74, 120],
  ['Mono Lake, South Tufa', 78, 135],
  ['Merced', 81, 120],
  ['Fresno', 94, 135],
  ['Sacramento', 160, 240],
  ['San Francisco', 195, 240],
  ['Los Angeles', 313, 360],
];
const time = m => {
  const h = Math.floor(m / 60),
    r = m % 60;
  return [h && (h === 1 ? '1 hour' : `${h} hours`), r && `${r} minutes`].filter(Boolean).join(' ');
};

const TABLES = [
  {
    t: 'The park',
    c: ['', '', ''],
    r: [
      ['Size', '1,187 square miles', '759,620 acres'],
      ['Wilderness', '704,624 acres', 'more than nine-tenths of the park'],
      ['Lowest and highest', 'about 2,000 to 13,114 feet', 'from El Portal to Mount Lyell'],
      ['First protected', 'June 30, 1864', 'the Valley and the Mariposa Grove'],
      ['National park', 'October 1, 1890', 'the Valley and the grove were added in 1906'],
      ['World Heritage Site', '1984', ''],
      ['Visits in 2025', '4.3 million', '5.0 million in 2016, the busiest year'],
      ['Paved roads', '214 miles', 'with 29 bridges and 4 tunnels'],
      ['Trails', 'about 800 miles', 'with 102 footbridges'],
      ['Lakes', 'about 3,200', 'and two reservoirs'],
      ['Streams', 'about 1,700 miles', ''],
      ['Campsites', '485 in the Valley', 'and 1,043 in the rest of the park, without group camps'],
      ['Staff', '674 in summer', '499 in winter, for the National Park Service'],
    ],
    s: 'nstats stats sheds founding visits',
  },
  {
    t: 'Heights above the sea',
    c: ['Place', 'Feet', 'More'],
    r: [
      ['Mount Lyell', 13114, 'the highest point in the park'],
      ['Mount Dana', 13057, ''],
      ['Kuna Peak', 13002, ''],
      ['Mount Hoffmann', 10850, 'close to the middle of the park'],
      ['Tioga Pass', 9945, 'the highest highway pass in California'],
      ['Clouds Rest', 9926, ''],
      ['Half Dome', 8842, '4,733 feet above the Valley floor'],
      ['Tuolumne Meadows', 8575, ''],
      ['Sentinel Dome', 8122, ''],
      ['El Capitan', 7569, '3,593 feet from base to top'],
      ['North Dome', 7542, '3,562 feet above the Valley floor'],
      ['Glacier Point', 7214, '3,214 feet above the Valley floor'],
      ['Sentinel Rock', 7038, '3,068 feet above the Valley floor'],
      ['Yosemite Point', 6936, '2,970 feet above the Valley floor'],
      ['Yosemite Valley', 4000, ''],
      ['Wawona', 4000, ''],
    ],
    s: 'nstats',
  },
  {
    t: 'Waterfalls',
    c: ['Waterfall', 'Feet', 'When it runs'],
    r: [
      ['Yosemite Falls', 2425, 'November to July. Upper 1,430, middle 675, Lower 320'],
      ['Chilnualna Falls', 2200, 'all year, near Wawona. In several drops'],
      ['Sentinel Falls', 2000, 'March to June. In several drops'],
      ['Ribbon Fall', 1612, 'March to June'],
      ['Wapama Falls', 1400, 'all year, at Hetch Hetchy'],
      ['Silver Strand Falls', 1170, ''],
      ['Horsetail Fall', 1000, 'December to April'],
      ['Bridalveil Fall', 620, 'all year'],
      ['Nevada Fall', 594, 'all year'],
      ['Illilouette Fall', 370, 'all year'],
      ['Vernal Fall', 317, 'all year'],
    ],
    n: 'Most of them are fullest in May.',
    s: 'falls nstats',
  },
  {
    t: 'Weather in Yosemite Valley, by month',
    c: ['Month', 'High', 'Low', 'Rain and snow'],
    r: MONTH.map((m, i) => [
      m,
      NORMAL.valley.hi[i] + ' °F',
      NORMAL.valley.lo[i] + ' °F',
      NORMAL.valley.wet[i].toFixed(1) + ' in',
    ]),
    n: 'Averages from 1991 to 2020 at 4,000 feet. Snow is counted as the water in it.',
    s: 'weather',
  },
  {
    t: 'Weather at Tuolumne Meadows, by month',
    c: ['Month', 'High', 'Low', 'Rain and snow'],
    r: MONTH.map((m, i) => [
      m,
      NORMAL.tuol.hi[i] + ' °F',
      NORMAL.tuol.lo[i] + ' °F',
      NORMAL.tuol.wet[i].toFixed(1) + ' in',
    ]),
    n: 'Averages from 1991 to 2020 at 8,600 feet. Snow is counted as the water in it.',
    s: 'weather',
  },
  {
    t: 'Weather records in Yosemite Valley',
    c: ['Record', '', 'When'],
    r: [
      ['Hottest', '106 °F', 'August 14, 1933'],
      ['Coldest', '−6 °F', 'January 2, 1924 and January 21, 1937'],
      ['Wettest day', '6.92 inches', 'December 23, 1955'],
      ['Most snow in a day', '29 inches', 'January 14, 1907'],
      ['Snowiest winter', '192 inches', '1992 to 1993'],
      ['Wettest year', '61.1 inches', '1937 to 1938, October to September'],
      ['Driest year', '11.5 inches', '1976 to 1977, October to September'],
    ],
    n: 'We read these from the daily records of the station at park headquarters, which start in 1905.',
    s: 'noaa',
  },
  {
    t: 'By car from Yosemite Valley',
    c: ['To', 'Miles', 'Time'],
    r: FAR.map(([n, mi, m]) => [n, mi, time(m)]),
    n: 'Without traffic or snow. The Tioga, Glacier Point and Mariposa Grove roads close in winter.',
    s: 'drive',
  },
  {
    t: 'How many kinds live here',
    c: ['Group', 'Kinds', 'More'],
    r: [
      ['Flowering plants', 'about 1,500', 'more than 160 of them are rare'],
      ['Lichens', 'probably over 500', ''],
      ['Birds', '262', 'about 165 are regular'],
      ['Butterflies', '100', 'seen on the yearly count since 2011'],
      ['Mammals', 'about 90', '17 of them are bats'],
      ['Trees', '35', ''],
      ['Reptiles', '22', '13 snakes, 8 lizards and 1 turtle'],
      ['Amphibians', '12', '11 of them are native'],
      ['Native fish', '6', ''],
    ],
    s: 'nstats animals lichen bcount',
  },
  {
    t: 'Dates',
    c: ['Year', 'What happened'],
    r: [
      ['1851', 'The Mariposa Battalion drives the people of the Valley out'],
      ['1855', 'The first party of tourists, and the first drawing'],
      ['1859', 'The first photographs'],
      ['1864', 'Lincoln signs the law that protects the Valley and the Mariposa Grove'],
      ['1866', 'Galen Clark becomes the first guardian'],
      ['1868', 'John Muir arrives'],
      ['1874', 'The first two wagon roads reach the Valley'],
      ['1875', 'George Anderson reaches the top of Half Dome'],
      ['1883', 'The road over the mountains to the Tioga mine'],
      ['1890', 'The national park'],
      ['1891', 'The Army arrives'],
      ['1898', 'The first two rangers'],
      ['1900', 'The first car'],
      ['1903', 'Roosevelt and Muir camp together'],
      ['1906', 'The Valley and the Mariposa Grove join the national park'],
      ['1907', 'The railroad reaches El Portal'],
      ['1913', 'Congress allows the dam at Hetch Hetchy'],
      ['1920', 'The first official nature programs'],
      ['1923', 'The dam is finished'],
      ['1926', 'The road up the Merced canyon opens'],
      ['1927', 'The Ahwahnee opens'],
      ['1940', 'The last bear-feeding show'],
      ['1954', 'One million visits in a year for the first time'],
      ['1958', 'The first climb of El Capitan'],
      ['1968', 'The last Firefall'],
      ['1970', 'The first fires lit on purpose by the park'],
      ['1978', 'Peregrine falcons are found nesting again'],
      ['1984', 'World Heritage Site'],
      ['1990', 'The last trout put into the lakes'],
      ['1996', 'The rockfall at Happy Isles'],
      ['1997', 'The largest flood on record'],
      ['2013', 'The Rim Fire'],
      ['2016', 'Five million visits'],
      ['2018', 'The Wahhoga agreement with the Southern Sierra Miwuk Nation'],
      ['2022', 'The Washburn Fire reaches the Mariposa Grove'],
      ['2025', 'About 900 acres go back to the Southern Sierra Miwuk Nation'],
    ],
    s: 'founding law1864 disrupt hutchings guardians roads flood1 henness',
  },
  {
    t: 'When good sources disagree',
    wide: 1,
    c: ['Question', 'One answer', 'Another answer', 'Why, and what we use'],
    r: [
      [
        'How big is the park?',
        '759,620 acres',
        '747,956 acres',
        'Two official pages count the land in different ways. We use the first.',
      ],
      [
        'How many visits in 2025?',
        '4.3 million',
        '4.45 million',
        'The first counts visits for fun. The second counts everybody who enters. We use the first.',
      ],
      [
        'How much meadow is there?',
        'about 21,000 acres',
        '36,620 acres',
        'It depends on what is called a meadow. Both are on park pages.',
      ],
      [
        'How many lakes?',
        'about 3,200',
        '2,655',
        'The first counts every pond over about 1,000 square feet. The second counts those that crews surveyed for fish and frogs.',
      ],
      [
        'How many birds?',
        '262 kinds',
        'about 165 kinds',
        'The first is every bird ever recorded. The second is those that come every year.',
      ],
      [
        'How high is El Capitan?',
        '3,593 feet',
        '3,000 feet',
        'The first is measured from the base. The second is the steep wall alone, rounded.',
      ],
      [
        'How cold has the Valley been?',
        '−6 °F',
        '6 °F',
        'The daily records show minus 6. A park page has the same day without the minus sign.',
      ],
      [
        'How much snow falls in the Valley?',
        'about 43 inches a year',
        '29 inches a year',
        'We averaged the daily records since 1991. The park page does not say which years it used.',
      ],
      [
        'How big was the Rim Fire in the park?',
        '79,151 acres',
        '77,254 acres',
        'Two maps of the same fire. We use the park’s fire history map.',
      ],
      [
        'How much rock fell at Middle Brother in 1987?',
        'about 20,000 cubic meters',
        '600,000 cubic meters',
        'Lasers and old photographs measured it again in 2020. The older number was a guess.',
      ],
      [
        'When did the Merced canyon road open?',
        '1926',
        '1927',
        'It opened in July 1926. The first full year was 1927.',
      ],
      [
        'How many people use Hetch Hetchy water?',
        '2.7 million',
        '2.5 or 2.6 million',
        'The number grows. We use the newest park page.',
      ],
    ],
    s: 'nstats stats founding visits meadows sheds knapp00 birds noaa wildfire firehist guerin roads hetch',
  },
];

const sources = keys => keys.split(' ').map(sourceOf).filter(Boolean);
export function numbersBelow(p) {
  const s = H('section', { id: 'tables' }, p);
  H('h2', {}, s, 'All the tables');
  const w = H('div', { class: 'filters' }, s),
    i = H('input', { type: 'search', placeholder: 'Find a number', 'aria-label': 'Find a number' }, w),
    none = para(w, '', 'dim'),
    g = H('div', { class: 'numg' }, s),
    all = [];
  TABLES.forEach(t => {
    const b = H('section', { class: 'numt' + (t.wide ? ' wide' : '') }, g);
    H('h3', {}, b, t.t);
    const table = H('table', {}, H('div', { class: 'tw' }, b));
    if (t.c.some(Boolean)) {
      const h = H('tr', {}, H('thead', {}, table));
      t.c.forEach(c => H('th', { scope: 'col' }, h, c));
    }
    const body = H('tbody', {}, table);
    const rows = t.r.map(r => {
      const l = H('tr', {}, body);
      r.forEach((v, j) => H(j ? 'td' : 'th', j ? {} : { scope: 'row' }, l, typeof v === 'number' ? fmt(v) : v));
      return [l, r.join(' ').toLowerCase().replace(/,/g, '')];
    });
    if (t.n) para(b, t.n, 'dim');
    const q = para(b, 'Source: ', 'fsrc');
    sources(t.s).forEach(([label, url], j) => {
      if (j) q.append('; ');
      url ? H('a', { href: url, target: '_blank', rel: 'noopener' }, q, label) : q.append(label);
    });
    all.push([b, t.t.toLowerCase(), rows]);
  });
  i.addEventListener('input', () => {
    const W = i.value.toLowerCase().replace(/,/g, '').split(/\s+/).filter(Boolean);
    let n = 0;
    all.forEach(([b, title, rows]) => {
      let any = 0;
      rows.forEach(([l, text]) => {
        const on = W.every(x => text.includes(x) || title.includes(x));
        l.hidden = !on;
        any += on;
      });
      b.hidden = !any;
      n += any;
    });
    none.textContent = W.length ? (n ? `${n} rows` : 'Nothing found. Try one plain word.') : '';
  });
}

// ---------- pictures
import { css } from './kit.js';
const INK = {
  cliff: ['--c3', 'Cliff or dome'],
  fall: ['--c1', 'Waterfall'],
  building: ['--mut', 'Building, for scale'],
};
// the outline of one column: a rough cliff, falling water, or a stepped tower. x and w in pixels, y from the ground up
function outline(kind, i, x, w, top, base) {
  const h = base - top,
    r = k => (((Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
  if (kind === 'building') {
    const p = [
      [0.5, 1],
      [0.5, 0.78],
      [0.62, 0.78],
      [0.62, 0.55],
      [0.76, 0.55],
      [0.76, 0.28],
      [0.9, 0.28],
      [0.9, 0],
    ];
    const right = p.map(([a, b]) => [x + w * (0.5 + (a - 0.5) * 1.1), base - h * b]),
      left = [...p].reverse().map(([a, b]) => [x + w * (0.5 - (a - 0.5) * 1.1), base - h * b]);
    return [...right, ...left];
  }
  if (kind === 'fall')
    return [
      [x + w * 0.3, top],
      [x + w * 0.7, top],
      [x + w * 0.78, base],
      [x + w * 0.22, base],
    ];
  const o = [];
  for (let k = 0; k <= 6; k++) o.push([x + w * (0.14 - 0.14 * (k / 6) + 0.05 * r(k)), base - (h * (6 - k)) / 6]);
  o[0][1] = top + h * 0.02;
  const right = [];
  for (let k = 0; k <= 6; k++)
    right.push([x + w * (0.84 + 0.16 * (k / 6) - 0.05 * r(k + 9)), base - (h * (6 - k)) / 6]);
  right[0][1] = top + h * 0.035;
  return [...o, ...right.reverse(), [x + w * 0.6, top], [x + w * 0.4, top + h * 0.006]];
}
let show = 'all';
function tall() {
  A.tall(520);
  const pick = () => TALL.filter(t => t[3] === 'building' || show === 'all' || t[3] === show);
  A.seg(
    [
      ['all', 'Everything'],
      ['cliff', 'Cliffs and domes'],
      ['fall', 'Waterfalls'],
    ],
    show,
    v => {
      show = v;
      A.redraw();
    },
  );
  A.chart(h => {
    const L = [...pick()].sort((a, b) => b[1] - a[1]),
      W = h.clientWidth,
      max = Math.max(...L.map(l => l[1])),
      tip = l => [l[0], [fmt(l[1]) + ' feet', l[2]]];
    if (W / L.length < 62) {
      // narrow: bars that lie on their side
      const f = frame(h, { x: [0, max], y: [0, 1], noY: true, noX: true, m: { l: 152, r: 62, t: 8, b: 6 } }),
        rh = (f.H - 14) / L.length;
      L.forEach((l, i) => {
        const y = 8 + rh * i,
          g = S('g', {}, f.g);
        S('rect', { x: 0, y, width: f.W, height: rh, fill: 'transparent' }, g);
        S(
          'rect',
          {
            x: 152,
            y: y + rh * 0.2,
            width: Math.max(2, f.X(l[1]) - 152),
            height: rh * 0.6,
            rx: 3,
            fill: `var(${INK[l[3]][0]})`,
          },
          g,
        );
        rowName(g, 144, y + rh / 2, l[0]);
        S('text', { x: f.X(l[1]) + 7, y: y + rh / 2 + 5, class: 'dl' }, g, fmt(l[1]));
        mark(g, tip(l));
      });
      return;
    }
    const f = frame(h, {
        x: [0, L.length],
        y: [0, max * 1.04],
        noX: true,
        yf: v => fmt(v),
        yl: 'Feet from bottom to top',
        m: { l: 50, r: 6, t: 30, b: 62 },
        label: 'Heights of cliffs, waterfalls and buildings on one scale',
      }),
      cw = f.X(1) - f.X(0);
    L.forEach((l, i) => {
      const g = S('g', {}, f.g),
        x = f.X(i) + cw * 0.08,
        w = cw * 0.84,
        base = f.Y(0),
        top = f.Y(l[1]);
      S('rect', { x: f.X(i), y: f.m.t, width: cw, height: f.H - f.m.t, fill: 'transparent' }, g);
      S(
        'path',
        {
          d:
            'M' +
            outline(l[3], i, x, w, top, base)
              .map(q => q.map(v => v.toFixed(1)).join(' '))
              .join('L') +
            'Z',
          fill: `var(${INK[l[3]][0]})`,
          'fill-opacity': l[3] === 'building' ? 0.55 : 0.88,
        },
        g,
      );
      if (l[0] === 'Yosemite Falls')
        [320, 995].forEach(v =>
          S(
            'line',
            { x1: x + w * 0.16, x2: x + w * 0.84, y1: f.Y(v), y2: f.Y(v), stroke: css('--panel'), 'stroke-width': 3 },
            g,
          ),
        );
      S('text', { x: f.X(i + 0.5), y: top - 7, class: 'dl halo', 'text-anchor': 'middle' }, g, fmt(l[1]));
      const name = l[0].split(' '),
        lines = [];
      name.forEach(q => {
        const last = lines.length - 1;
        if (last >= 0 && (lines[last] + ' ' + q).length * 7.2 < cw) lines[last] += ' ' + q;
        else lines.push(q);
      });
      lines
        .slice(0, 3)
        .forEach((q, k) => S('text', { x: f.X(i + 0.5), y: base + 19 + k * 17, 'text-anchor': 'middle' }, g, q));
      mark(g, tip(l));
    });
  });
  A.legend(Object.values(INK).map(([c, l]) => ({ c: `var(${c})`, l })));
  A.read('One scale for all of them', 'Half Dome stands almost a mile above the Valley floor.');
  A.note('Heights: National Park Service. The shapes are only drawings. The heights are to scale.');
  A.table(
    ['Name', 'Feet', 'More'],
    TALL.map(t => t.slice(0, 3)),
  );
}
export function year() {
  const P = Object.values(NORMAL);
  A.room(430);
  A.chart(h => {
    h.className = 'two';
    const a = H('div', { class: 'pane' }, h),
      b = H('div', { class: 'pane' }, h),
      band = (f, i) => ({
        x: f.X(i),
        y: f.m.t,
        width: f.X(i + 1) - f.X(i),
        height: f.H - f.m.t - f.m.b,
        fill: 'transparent',
      }),
      rows = i => [
        MONTH[i],
        ...P.map(p => [`${p.hi[i]} to ${p.lo[i]} °F`, `${p.wet[i].toFixed(1)} in. ${p.name.split(',')[0]}`, p.color]),
      ],
      xt = MO.map((m, i) => i + 0.5),
      xf = v => MO[Math.floor(v)],
      wide = h.clientWidth > 760, // room for the word "freezing" beside the bars
      m = { l: 40, r: wide ? 70 : 8, b: 26 };
    const t = frame(a, {
        x: [0, 12],
        y: [0, 100],
        yf: v => v + '°',
        xt,
        xf,
        yl: 'Average high and low, °F',
        m,
      }),
      w = frame(b, { x: [0, 12], y: [0, 8], xt, xf, yl: 'Rain and melted snow, inches', m }),
      cw = t.X(1) - t.X(0),
      bw = Math.min(26, cw * 0.36);
    S('line', { x1: t.m.l, x2: t.W - t.m.r, y1: t.Y(32), y2: t.Y(32), class: 'ref' }, t.g);
    for (let i = 0; i < 12; i++) {
      P.forEach((p, k) => {
        const x = t.X(i + 0.5) + (k ? 1.5 : -bw - 1.5);
        S('rect', { x, y: t.Y(p.hi[i]), width: bw, height: t.Y(p.lo[i]) - t.Y(p.hi[i]), rx: 4, fill: p.color }, t.g);
        S('rect', { x, y: w.Y(p.wet[i]), width: bw, height: w.Y(0) - w.Y(p.wet[i]), rx: 3, fill: p.color }, w.g);
        if (cw > 74) {
          S('text', { x: x + bw / 2, y: t.Y(p.hi[i]) - 6, 'text-anchor': 'middle', class: 'dl' }, t.g, p.hi[i]);
          S('text', { x: x + bw / 2, y: t.Y(p.lo[i]) + 17, 'text-anchor': 'middle' }, t.g, p.lo[i]);
        }
      });
      mark(S('rect', band(t, i), t.s), rows(i));
      mark(S('rect', band(w, i), w.s), rows(i));
    }
    // over the bars, with a rim in the color of the ground
    const rim = 'paint-order: stroke; stroke: var(--panel); stroke-width: 5px; pointer-events: none';
    const at = wide ? { x: t.W - t.m.r + 8, y: t.Y(32) + 5 } : { x: t.W - t.m.r, y: t.Y(32) - 5, 'text-anchor': 'end' };
    S('text', { ...at, style: rim }, t.s, 'freezing');
  });
  A.legend(P.map(p => ({ c: p.color, l: p.name })));
  A.read('A normal year', 'Summer is almost dry. Winter brings nearly all of the rain and snow.');
  A.note('Averages for 1991 to 2020, from the National Park Service.');
  A.table(
    ['Month', ...P.flatMap(p => [`${p.name.split(',')[0]}, high °F`, 'low °F', 'inches'])],
    MONTH.map((m, i) => [m, ...P.flatMap(p => [p.hi[i], p.lo[i], p.wet[i]])]),
  );
}
function far() {
  const T = env.TR,
    L = FAR.filter(f => f[3]),
    shade = m =>
      ['#ffe08a', '#f5b041', '#dd7a1f', '#a94a12', '#6e2a0c'][
        m <= 20 ? 0 : m <= 40 ? 1 : m <= 60 ? 2 : m <= 75 ? 3 : 4
      ];
  A.map();
  T.set({ relief: 0.35 });
  T.view('park');
  T.draw(x => {
    x.lineWidth = 7;
    x.lineJoin = x.lineCap = 'round';
    x.strokeStyle = 'rgba(255,255,255,.95)';
    ['tioga', 'wawona', 'oakflat', 'portal', 'glacier'].forEach(k =>
      env.D.lines[k].forEach(l => {
        x.beginPath();
        for (let i = 0; i < l.length; i += 2) x.lineTo(l[i] * 25, l[i + 1] * 25);
        x.stroke();
      }),
    );
  });
  T.points([
    { x: 28.6, z: 50.6, s: 18, c: '#ffffff', far: ['Yosemite Valley', 0, 0] },
    ...L.map(f => ({ x: f[3], z: f[4], s: 15, c: shade(f[2]), far: f })),
  ]);
  T.label([
    ['Start: Yosemite Valley', 28.6, 50.6, 120, 'tag'],
    ...[...L].sort((a, b) => b[2] - a[2]).map(f => [`${f[0]}, ${time(f[2]).replace('minutes', 'min')}`, f[3], f[4]]),
  ]);
  A.hover(p => p.far && [p.far[0], p.far[2] ? [time(p.far[2]), `${p.far[1]} miles from the Valley`] : 'The start']);
  A.click(q => {
    const n = L.map(f => [Math.hypot(f[3] - q.x, f[4] - q.z), f]).sort((a, b) => a[0] - b[0])[0][1];
    A.read(`${n[0]}: ${time(n[2])}`, `${n[1]} miles from Yosemite Valley by car`);
  });
  A.read('By car from Yosemite Valley', 'Click a place, or open the table for cities outside the park.');
  A.legend(
    [
      [20, '20 minutes or less'],
      [40, 'up to 40 minutes'],
      [60, 'up to an hour'],
      [75, 'an hour and a quarter'],
      [105, 'an hour and a half or more'],
    ].map(([m, l]) => ({ c: shade(m), l })),
  );
  A.note('Times from the National Park Service, without traffic or snow. White lines are the main roads.');
  A.table(
    ['From Yosemite Valley to', 'Miles', 'Time by car'],
    FAR.map(([n, mi, m]) => [n, mi, time(m)]),
  );
}
export const NUMBERS = { num_tall: tall, clim_year: year, num_far: far };
