// One water year in Yosemite: when the water falls, when the river carries it away, and what each season does with it.
import { H, S, tip, fmt } from '../chart.js';
import { A } from '../tool.js';
import { sources, grow } from './cite.js';

const MONTHS = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];
const LONG = ['October', 'November', 'December', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September'];
// Yosemite Valley, 1991 to 2020, National Park Service: rain and melted snow in inches, afternoon high and night low in °F
const WET = [1.6, 4.1, 5.6, 7.0, 6.5, 5.5, 3.2, 1.9, 0.5, 0.3, 0.2, 0.4];
const HIGH = [71, 56, 46, 48, 51, 57, 63, 71, 81, 89, 89, 83];
const LOW = [41, 33, 28, 29, 30, 34, 38, 45, 51, 57, 57, 51];
// Merced River at Happy Isles, cubic feet a second: the middle year of 1991 to 2020, our count from the USGS daily record
const RIVER = [15, 30, 48, 83, 124, 222, 646, 1197, 1061, 252, 49, 15];

// what each season does: [what, in words, sources]
const SEASONS = [
  {
    name: 'Fall',
    when: 'October and November',
    months: [0, 1],
    strands: [
      ['Water', 'Merced River flow drops to its lowest point in September and October before the first autumn storms arrive.', 'gauge weather'],
      ['Fire', 'Tree-ring records across the Sierra Nevada show that most historic fires burned in late summer or after trees stopped growing for the year.', 'sekiscar'],
      ['Animals', 'Acorns drop, and American black bears forage intensively before winter, consuming up to 20,000 calories a day, or about 11 pounds of acorns.', 'bearacorn'],
      ['People', 'Autumn brings the acorn harvest. Park records note that a family could gather and store about 2,000 pounds to last several years.', 'trade'],
    ],
  },
  {
    name: 'Winter',
    when: 'December to March',
    months: [2, 3, 4, 5],
    strands: [
      ['Water', 'More than three-quarters of Yosemite’s annual precipitation falls from November to March. Above about 6,000 feet, most accumulates as snow.', 'weather hydro'],
      ['Meadows', 'Snow blankets most of the park, including high-elevation meadows, from about November through May.', 'weather'],
      ['Fire', 'In December 2025, Tribal crews with the Little Fires program burned 80 brush piles in Yosemite Valley.', 'ys26'],
      ['Animals', 'Black bears enter winter dens, though some emerge occasionally. Great gray owls move down to snow-free ground where they can hunt rodents.', 'bears owl'],
      ['People', 'Snow surveyors measure snowpack depth and water content, typically four to five times each winter.', 'snowsurvey'],
    ],
  },
  {
    name: 'Melt',
    when: 'April to June',
    months: [6, 7, 8],
    strands: [
      ['Water', 'Melting snow fills creeks and rivers. Runoff typically peaks in May or June in the Merced River and at Yosemite’s waterfalls.', 'falls gauge'],
      ['Meadows', 'Meadows absorb spring snowmelt and store water like a sponge.', 'meadows'],
      ['Fire', 'Fire season begins as fuels dry; in 2025, the park declared fire season on June 6.', 'firestart'],
      ['Animals', 'Black bears emerge from dens to graze largely on meadow grasses. Yosemite toads breed in wet mountain meadows during spring.', 'bears amphib'],
    ],
  },
  {
    name: 'Dry',
    when: 'July to September',
    months: [9, 10, 11],
    strands: [
      ['Water', 'Very little rain falls. By August, Yosemite Falls often slows to a trickle or runs dry.', 'weather falls'],
      ['Meadows', 'Water stored in meadow soils keeps vegetation green and sustains streamflows long after the snowpack melts.', 'meadows pope'],
      ['Fire', 'Lightning ignites fires in vegetation dried by long, hot summers.', 'fireeco'],
      ['Animals', 'Clark’s nutcrackers cache tens of thousands of pine seeds each summer to survive winter. Sierra Nevada yellow-legged frog tadpoles can take up to 4 years to metamorphose, requiring lakes that hold water year-round.', 'nut snylfrog'],
      ['Air', 'Wildfire smoke frequently degrades air quality in summer and fall, causing the park’s worst air-quality days.', 'air'],
    ],
  },
];

export function year() {
  A.room(510);
  let now = 1;
  const pick = i => {
    now = i;
    A.redraw();
  };
  const season = m => SEASONS.findIndex(q => q.months.includes(m));

  // two small charts that share their months: never two scales on one chart
  function draw(box) {
    const W = box.clientWidth,
      Hh = Math.max(380, box.clientHeight),
      narrow = W < 520,
      s = S('svg', { width: W, height: Hh, class: 'cht eco-year', role: 'group', 'aria-label': 'Rain and snow, and river flow, month by month through one year' }, box),
      L = 46,
      R = 8,
      col = (W - L - R) / 12,
      X = i => L + col * i,
      temps = narrow ? 22 : 42,
      free = Hh - 32 - 2 * 32 - 22 - temps - 6,
      hA = Math.round(free * 0.4),
      hB = free - hA,
      a0 = 32 + 32,
      a1 = a0 + hA,
      b0 = a1 + 32,
      b1 = b0 + hB,
      yA = v => a1 - (v / 8) * hA,
      yB = v => b1 - (v / 1300) * hB,
      q = SEASONS[now];

    S('rect', { x: X(q.months[0]), y: 30, width: col * q.months.length, height: Hh - 32, rx: 8, class: 'eco-pick' }, s);

    // the two sets of grid lines
    const lines = (y, ticks, f) =>
      ticks.forEach(v => {
        S('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: v ? 'grid' : 'zero' }, s);
        S('text', { x: L - 6, y: y(v) + 5, 'text-anchor': 'end' }, s, f(v));
      });
    lines(yA, hA > 130 ? [0, 2, 4, 6, 8] : [0, 4, 8], v => String(v));
    lines(yB, hB > 130 ? [0, 250, 500, 750, 1000, 1250] : [0, 500, 1000], v => v.toLocaleString('en-US'));
    S('text', { x: 4, y: a0 - 14, class: 'yl halo' }, s, narrow ? 'Rain and snow, inches' : 'Yosemite Valley precipitation, inches per month');
    S('text', { x: 4, y: b0 - 11, class: 'yl halo' }, s, narrow ? 'Merced River, cubic feet per second' : 'Merced River at Happy Isles, cubic feet per second');

    // rain and snow: one bar a month
    const bw = Math.min(col * 0.64, 30);
    WET.forEach((v, i) => {
      const x = X(i) + (col - bw) / 2,
        y = yA(v),
        r = Math.min(4, a1 - y);
      S('path', { d: `M${x},${a1}V${y + r}Q${x},${y} ${x + r},${y}H${x + bw - r}Q${x + bw},${y} ${x + bw},${y + r}V${a1}Z`, class: 'eco-bar' }, s);
    });
    S('text', { x: X(3) + col / 2, y: yA(WET[3]) - 6, 'text-anchor': 'middle', class: 'dl halo' }, s, '7.0');

    // the river: one area
    const pts = RIVER.map((v, i) => [X(i) + col / 2, yB(v)]);
    S('path', { d: `M${pts[0][0]},${b1}` + pts.map(p => `L${p}`).join('') + `L${pts[11][0]},${b1}Z`, class: 'eco-area' }, s);
    S('path', { d: 'M' + pts.map(String).join('L'), class: 'eco-line' }, s);
    S('text', { x: pts[7][0], y: pts[7][1] - 8, 'text-anchor': 'middle', class: 'dl halo' }, s, '1,197');
    S('text', { x: pts[11][0], y: pts[11][1] - 9, 'text-anchor': 'middle', class: 'dl halo' }, s, '15');

    // months, then how warm the afternoons and how cold the nights
    MONTHS.forEach((m, i) => {
      const x = X(i) + col / 2;
      S('text', { x, y: b1 + 19, 'text-anchor': 'middle', class: 'dl' }, s, narrow ? m[0] : m);
      S('text', { x, y: b1 + 39, 'text-anchor': 'middle' }, s, `${HIGH[i]}°`);
      if (!narrow) S('text', { x, y: b1 + 59, 'text-anchor': 'middle' }, s, `${LOW[i]}°`);
    });
    S('text', { x: L - 6, y: b1 + 39, 'text-anchor': 'end' }, s, 'High');
    if (!narrow) S('text', { x: L - 6, y: b1 + 59, 'text-anchor': 'end' }, s, 'Low');

    // point at a month for its numbers, press it for its season
    MONTHS.forEach((m, i) => {
      const hit = S('rect', { x: X(i), y: 32, width: col, height: Hh - 34, fill: 'transparent', class: 'nd' }, s);
      hit.addEventListener('pointermove', e =>
        tip(e, [LONG[i], ['Rain and snow', `${WET[i].toFixed(1)} in`], ['River', `${fmt(RIVER[i])} cubic feet per second`], ['High and low', `${HIGH[i]}° and ${LOW[i]}°F`]]),
      );
      hit.addEventListener('pointerleave', () => tip(null));
      hit.addEventListener('click', () => pick(season(i)));
    });

    // the four seasons, as buttons over their months
    SEASONS.forEach((q, i) => {
      const x = X(q.months[0]) + 2,
        w = col * q.months.length - 4,
        g = S('g', { class: 'nd', role: 'button', tabindex: 0, 'aria-label': `${q.name}, ${q.when}`, 'aria-pressed': i === now }, s);
      S('rect', { x, y: 2, width: w, height: 27, rx: 7, class: i === now ? 'eco-tab on' : 'eco-tab' }, g);
      S('text', { x: x + w / 2, y: 21, 'text-anchor': 'middle', class: i === now ? 'eco-on' : 'dl' }, g, q.name);
      g.addEventListener('click', () => pick(i));
      g.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(i)));
    });
  }

  function panel(side) {
    const q = SEASONS[now];
    H('h3', {}, side, q.name);
    H('p', { class: 'dim' }, side, q.when);
    q.strands.forEach(([what, text, keys]) => {
      const d = H('div', { class: 'lk' }, side);
      H('b', {}, d, what);
      H('p', {}, d, text);
      sources(d, keys);
    });
  }

  A.read('Rain and snow peak in January. The river peaks in May and June.', 'One year in Yosemite Valley. Press a season.');
  A.chart(h => {
    const size = h.clientWidth >= 700 ? 'wide' : 'slim';
    h.classList.add('eco', 'ecoyear', size);
    const box = H('div', { class: 'eco-pic' }, h),
      side = H('div', { class: 'eco-side' }, h);
    draw(box);
    panel(side);
    if (size !== 'wide') grow(h);
  });
  A.note('Climate averages for Yosemite Valley, 1991 to 2020, from the National Park Service. River flow shows the median year from 1991 to 2020, calculated from the USGS daily record.');
  A.table(
    ['Month', 'Rain and melted snow (inches)', 'Merced River at Happy Isles (cubic feet per second)', 'Afternoon high (°F)', 'Night low (°F)'],
    LONG.map((m, i) => [m, WET[i].toFixed(1), RIVER[i], HIGH[i], LOW[i]]),
    'the numbers',
  );
}
