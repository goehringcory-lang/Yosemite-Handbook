// A drawn glaciated valley: what the ice left, and what lives on it now. Press a number.
import { H, S } from '../chart.js';
import { A } from '../tool.js';
import { sources, grow } from './cite.js';

// [title, across and down in the drawing, words, sources]
const SPOTS = [
  ['Peaks above the ice', 57, 7, 'Only steep, sharp peaks and ridges rose above the ice; glaciers ground lower rock smooth.', 'tioga'],
  ['Lakes in scraped hollows', 36, 38.8, 'Glaciers carved thousands of lake basins and ponds. Waterfalls blocked fish from reaching most high lakes, leaving them to native frogs and insects until people stocked trout.', 'aquatic fish'],
  ['The top of the last glacier', 7.5, 29, 'Below this trimline, glaciers scoured away soil and weathered rock. Above it, slopes retained older soils and vegetation.', 'tioga'],
  ['Bare, polished granite', 12, 45, 'Where glaciers scraped bedrock bare, soil returns slowly. Some granite also lacks phosphorus, an essential plant nutrient, leaving slopes nearly bare.', 'tioga hahm'],
  ['Waterfalls off the walls', 85.5, 42, 'Glaciers widened, steepened, and deepened the main canyons, leaving tributary creeks to plunge from hanging valleys as waterfalls.', 'falls'],
  ['A ridge of rubble', 24, 58.5, 'A moraine marks where a glacier paused. In 1879, Galen Clark blasted boulders from a moraine in Yosemite Valley to drain the meadow behind it, allowing the Merced River to cut deeper.', 'matthes'],
  ['A flat floor that is a fill', 36, 70.5, 'Glaciers carved far deeper than today’s valley floor. Rivers and ancient lakes filled the basin with up to 2,000 feet of sand, gravel, and mud in Yosemite Valley.', 'hut'],
  ['Meadows on flat, wet ground', 66, 52, 'Meadows form on flat ground framed by steep slopes, absorbing snowmelt and storing water like an underground reservoir.', 'meadows'],
  ['The river feeds the meadow', 51, 54, 'Each spring, rising river water and groundwater flood the meadows, delivering nutrients that sustain meadow ecosystems.', 'meadows'],
  ['Black oaks and the people who tend them', 36, 49, 'Native American people burned beneath California black oaks, pruned them, and planted them. Tribes and the National Park Service steward these groves together today.', 'stewards littlefires'],
];

// the drawing is 100 wide and 76 high
const W0 = 100,
  H0 = 76;

function scenery(g) {
  const P = (d, cls, more) => S('path', { d, class: cls, ...more }, g);
  P('M0,0H100V64H0Z', 'gsky');
  // the far range, with sharp summits that stood above the ice
  P('M10,36L20,24L26,28L35,13L41,22L50,4L54,14L58,11L64,20L71,12L77,24L88,31V42H10Z', 'gfar');
  P('M50,4L47.4,10L49.6,9L50.6,11.4L51.4,8.6L53,10.6Z', 'gsnow');
  P('M35,13L32.6,17.6L35,16.8L36.2,18.8L37.4,16.4Z', 'gsnow');
  // rounded domes: the ice went over these
  P('M55,37C57,24 69,22 74,37Z', 'gdome');
  P('M27,36C29,28 37,27 41,36Z', 'gdome');
  // the valley floor
  P('M24,40H76L94,64H6Z', 'gfloor');
  // the high bench with its lakes
  P('M15,34L45,31.6L52,39L21,41Z', 'gpolish');
  [
    [30, 36, 4.2, 1.4],
    [40.5, 34.6, 2.6, 0.9],
    [23.5, 37.8, 2.2, 0.8],
  ].forEach(([cx, cy, rx, ry]) => S('ellipse', { cx, cy, rx, ry, class: 'gwater' }, g));
  // the two walls
  P('M0,13L8,17L13,23L18,34L22,43L29,50L33,52L17,64H0Z', 'grock');
  P('M100,11L91,17L85,26L81,37L76,45L70,50L66,52L83,64H100Z', 'grock');
  // the ground above the ice kept its soil and trees
  P('M0,13L8,17L13,23L15.4,28.4L0,30.4Z', 'gsoil');
  P('M100,11L91,17L85,26L83.8,28.6L100,31Z', 'gsoil');
  // polish on the walls
  P('M3,36L9,34L15,45L10,48Z M6,52L12,49L19,55L13,58Z M90,38L95,37L90,50L86,49Z', 'gpolish');
  P('M0,30.4L16.4,28.2 M100,31L83,28.4', 'gline', { fill: 'none' });
  // the waterfall from a side valley
  P('M92,27.5C89,28.6 87,31.4 84.4,32', 'gstream', { fill: 'none' });
  P('M84.4,32C83,36 80.6,40 80,47', 'gfall', { fill: 'none' });
  S('ellipse', { cx: 79.8, cy: 47.8, rx: 2.4, ry: 1, class: 'gspray' }, g);
  // the river, down the floor
  P('M50,40C45,42.6 57,44.6 53,47.4C48,50.8 41,52 47,55.4C54,59 59,60.4 50,64', 'griver', { fill: 'none' });
  // the ridge of rubble across the floor
  P('M13,61.4Q28,52.6 44.6,58.4L45,60.8Q29,58.4 11.4,63.4Z', 'gmoraine');
  P('M56,59.4Q71,53 87,60.6L89,63.2Q71,58.4 55.4,61.6Z', 'gmoraine');
  [
    [19, 59.6],
    [27, 57],
    [34, 57.2],
    [41, 59],
    [61, 58.4],
    [68, 57],
    [77, 57.8],
  ].forEach(([cx, cy], i) => S('ellipse', { cx, cy, rx: i % 2 ? 0.9 : 1.3, ry: i % 2 ? 0.6 : 0.9, class: 'gstone' }, g));
  // trees: pines and firs at the foot of the walls, oaks beside the meadow
  const pine = (x, y, h) => P(`M${x},${y - h}L${x + h * 0.34},${y}H${x - h * 0.34}Z`, 'gtree');
  [
    [3, 22, 3.4],
    [7, 25, 3],
    [11, 27, 2.6],
    [96, 21, 3.4],
    [91, 24, 3],
    [88, 28, 2.4],
    [24, 46, 3.6],
    [27.5, 49, 4.2],
    [31, 51, 3.4],
    [21, 50, 3],
    [70, 47.6, 3.6],
    [74, 46, 3],
    [20, 63, 4.6],
    [15, 63.6, 3.8],
    [83, 62.6, 4.4],
    [31, 56.8, 3],
    [73, 56.8, 3.2],
  ].forEach(([x, y, h]) => pine(x, y, h));
  const oak = (x, y, r) => {
    P(`M${x},${y}v${-r}`, 'gtrunk', { fill: 'none' });
    S('ellipse', { cx: x, cy: y - r * 1.5, rx: r * 1.15, ry: r * 0.85, class: 'goak' }, g);
  };
  oak(38.5, 47, 1.8);
  oak(41.5, 45.4, 1.5);
  oak(36.5, 45, 1.3);
  oak(61, 46, 1.5);
  // tufts of meadow grass
  let d = '';
  for (let i = 0; i < 46; i++) {
    const x = 30 + ((i * 17.3) % 42),
      y = 43 + ((i * 7.9) % 12);
    d += `M${x},${y}l.3,-1M${x + 0.7},${y}l0,-1.2M${x + 1.4},${y}l-.3,-1`;
  }
  P(d, 'gtuft', { fill: 'none' });
  // the cut face: bedrock shaped like a U, and what filled it
  [
    ['M0,64H100V65.6H0Z', 'gtop'],
    ['M0,65.6H100V68.6H0Z', 'gsand'],
    ['M0,68.6H100V72.2H0Z', 'gmud'],
    ['M0,72.2H100V76H0Z', 'ggravel'],
  ].forEach(([q, c]) => P(q, c));
  P('M0,64H17C23,75 33,75.4 50,75.4C67,75.4 77,75 83,64H100V76H0Z', 'gbed');
}

export function ground() {
  let now = 0;
  const pick = i => {
    now = (i + SPOTS.length) % SPOTS.length;
    A.redraw();
  };

  function draw(box) {
    const W = box.clientWidth,
      narrow = W < 500,
      Hh = narrow ? Math.round((W * H0) / W0) : box.clientHeight,
      k = Math.min(W / W0, Hh / H0),
      dx = (W - W0 * k) / 2,
      dy = narrow ? 0 : Math.max(0, Math.min(14, (Hh - H0 * k) / 2)),
      at = (x, y) => [dx + x * k, dy + y * k],
      s = S('svg', { width: W, height: Math.max(Hh, H0 * k), class: 'cht eco-ground', role: 'group', 'aria-label': 'A drawing of a valley that glaciers carved, with ten numbered places' }, box),
      g = S('g', { transform: `translate(${dx},${dy}) scale(${k})` }, s);
    scenery(g);
    const label = (x, y, t, a = 'start') => {
      const [px, py] = at(x, y);
      S('text', { x: px, y: py, 'text-anchor': a, class: 'halo dl' }, s, t);
    };
    label(1.5, 4.5, 'A drawing, not a real place');
    if (!narrow) label(17.6, 29.4, 'top of the ice');
    SPOTS.forEach(([title, x, y], i) => {
      const [px, py] = at(x, y),
        on = i === now,
        b = S('g', { class: 'nd', role: 'button', tabindex: 0, 'aria-label': `${i + 1}. ${title}`, 'aria-pressed': on }, s);
      S('circle', { cx: px, cy: py, r: 19, fill: 'transparent' }, b);
      S('circle', { cx: px, cy: py, r: on ? 15 : 12.5, class: on ? 'gspot on' : 'gspot' }, b);
      S('text', { x: px, y: py + 5.5, 'text-anchor': 'middle', class: on ? 'eco-on' : 'dl' }, b, i + 1);
      b.addEventListener('click', () => pick(i));
      b.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(i)));
    });
  }

  function panel(side) {
    H('h3', {}, side, 'What the ice left behind');
    const bar = H('div', { class: 'bar eco-steps' }, side);
    const back = H('button', { class: 'btn', type: 'button' }, bar, 'Back'),
      next = H('button', { class: 'btn main', type: 'button' }, bar, 'Next');
    back.addEventListener('click', () => pick(now - 1));
    next.addEventListener('click', () => pick(now + 1));
    const list = H('ol', { class: 'eco-trail' }, side);
    SPOTS.forEach(([title, , , text, keys], i) => {
      const li = H('li', { class: i === now ? 'on' : null }, list);
      const b = H('button', { type: 'button', class: 'eco-st', 'aria-current': i === now ? 'step' : null }, li, title);
      b.addEventListener('click', () => pick(i));
      if (i === now) {
        H('p', {}, li, text);
        sources(li, keys);
      }
    });
  }

  A.read('The glaciers are gone, yet their carved landscape still shapes where every species lives.', 'Press a number.');
  A.chart(h => {
    const size = h.clientWidth >= 760 ? 'wide' : h.clientWidth >= 500 ? 'mid' : 'slim';
    h.classList.add('eco', 'ground', size);
    const box = H('div', { class: 'eco-pic' }, h),
      side = H('div', { class: 'eco-side' }, h);
    draw(box);
    panel(side);
    if (size !== 'wide') grow(h);
  });
  A.table(
    ['Number', 'What', 'In words'],
    SPOTS.map(([title, , , text], i) => [i + 1, title, text]),
    'the ten places',
  );
}
