// How the borders of Yosemite moved, from the Native homeland to today: one map after the other, for album.js.
// Published sizes come from L. C. Greene 1987 and from the laws. Where sources differ, the text says so.
import { relief, view, protectedLand, homeland, ground, placeAll, outline, border, COLOR } from './borders.js';

const PLACE = {
  valley: [28.5, 52.3, 'Yosemite Valley'],
  grove: [27.4, 75.8, 'Mariposa Grove'],
  hetch: [17, 27.7, 'Hetch Hetchy'],
  meadows: [48.4, 36.1, 'Tuolumne Meadows'],
  wawona: [22.8, 72.6, 'Wawona'],
  ritter: [63.6, 57.4, 'Mount Ritter'],
  postpile: [73.7, 64.8, 'Devils Postpile'],
  mono: [78.6, 20.5, 'Mono Lake'],
  carl: [6.1, 43.3, 'Carl Inn'],
  ackerson: [6.5, 39.3, 'Ackerson Meadow'],
  eleanor: [6.3, 23, 'Lake Eleanor'],
};
let picture;
const ready = async () => {
  picture = await relief();
};
// o: what protectedLand() in borders.js needs, or a function that draws the land itself
const map = (o, places, label) => ({
  ready,
  show: [
    'draw',
    (x, W, Hh, t, small) => {
      const v = view(W, Hh, small ? [-9, 4, 81, 62.1] : undefined);
      typeof o === 'function' ? o(x, v) : protectedLand(x, v, picture, o);
      if (!small)
        placeAll(
          x,
          v,
          places.map(n => PLACE[n]),
          W < 460 ? 15 : 17,
        );
    },
    label,
  ],
});

export const LINES = [
  {
    ...map((x, v) => homeland(x, v, picture), ['valley', 'mono'], 'Map: the mountains before government borders'),
    when: 'Before 1851',
    tab: 'Before',
    t: 'No lines on any government map',
    p: 'Native American peoples live on both sides of these mountains. They visit, trade, and marry across the passes, knowing their homelands and boundaries without official maps.',
  },
  {
    ...map({ now: '1864', year: 1864 }, ['valley', 'grove'], 'Map: the Yosemite Grant of 1864'),
    when: 'June 30, 1864',
    tab: '1864',
    t: 'The first boundary: about 50 square miles',
    p: 'Congress grants Yosemite Valley, along with a one-mile strip behind its rim, and the Mariposa Grove to California. The two parcels lie 15 miles apart. Historical sources report their combined size anywhere from 49 to 60 square miles.',
    more: ['Read the law', 'grant.2'],
  },
  {
    ...map(
      { now: '1890', state: '1864', year: 1890 },
      ['valley', 'hetch', 'meadows', 'ritter'],
      'Map: the national park of 1890',
    ),
    when: 'October 1, 1890',
    tab: '1890',
    t: 'A park drawn with a ruler: 1,512 square miles',
    p: 'The new national park comprises 42 survey squares, each six miles wide, spanning the Sierra crest. California retains Yosemite Valley and the Mariposa Grove, leaving a state-managed hole in the middle.',
    more: ['Read the law', 'park.2'],
  },
  {
    ...map({ now: '1890', state: '1864', year: 1890 }, ['ritter', 'postpile', 'wawona'], 'Map: the park in 1904'),
    when: '1904',
    t: 'A commission reviews the park boundaries',
    p: 'About 60,000 acres inside the park remain privately owned, including mines, ranches, and forestland. A three-member commission, led by a US Army engineer, examines the area. Seeing no prospect that Congress will buy out the owners, the commission recommends shrinking the park.',
  },
  {
    ...map(
      { now: '1905', before: '1890', state: '1864', year: 1905 },
      ['ritter', 'postpile', 'eleanor'],
      'Map: the park of 1905, showing land removed and added',
    ),
    when: 'February 7, 1905',
    tab: '1905',
    t: 'Congress cuts more than a third of the park',
    p: 'Congress removes 543 square miles for mining, timber, and grazing (orange) and adds 114 square miles in the north (light blue). Mount Ritter, the Minarets, and Devils Postpile now lie outside the boundary, leaving the park at about 1,082 square miles.',
  },
  {
    ...map(
      { now: '1905', before: '1890', state: '1864', year: 1905 },
      ['postpile'],
      'Map: Devils Postpile, outside the park',
    ),
    when: '1910 and 1911',
    tab: '1911',
    t: 'What happened to the land outside',
    p: 'In 1910, a proposal seeks to blast part of Devils Postpile and build a dam with the stone. District engineer Walter Huber opposes the plan, supported by John Muir and other Sierra Club leaders. In July 1911, President William Howard Taft designates it a national monument, though it never returns to Yosemite.',
  },
  {
    ...map({ now: '1906', before: '1905', year: 1906 }, ['valley', 'grove', 'wawona'], 'Map: the park of 1906'),
    when: 'June 11, 1906',
    tab: '1906',
    t: 'Yosemite Valley and the Mariposa Grove join the park',
    p: 'California returns Yosemite Valley and the Mariposa Grove, and Congress accepts them. For the first time, the entire area becomes one unified park under a single set of rules. Congress removes a southwest strip for a planned electric railroad to Wawona, which is never built.',
  },
  {
    ...map({ now: 'today', before: '1906', year: 1930 }, ['carl', 'wawona'], 'Map: land added after 1906'),
    when: '1930 to 1939',
    tab: '1930s',
    t: 'Western sugar pine forests are purchased for the park',
    p: 'To halt logging among the sugar pines, John D. Rockefeller Jr. pays half the cost of buying out private timberland in 1930. In 1932, 8,785 acres at Wawona join the park, and in 1937 Congress votes to buy 7,200 acres of sugar pine near Carl Inn.',
  },
  {
    ...map({ now: 'today', year: 2016 }, ['ackerson', 'valley'], 'Map: Ackerson Meadow'),
    when: 'September 7, 2016',
    tab: '2016',
    t: 'Ackerson Meadow adds 400 acres',
    p: 'Ackerson Meadow marks Yosemite’s largest addition since 1949. Offered to the park decades earlier, the meadow had operated as ranch land for more than a century.',
  },
  {
    ...map({ now: 'today', year: 2026 }, ['valley', 'hetch', 'meadows', 'grove', 'wawona'], 'Map: the park today'),
    when: 'Today',
    tab: 'Today',
    t: 'About three-quarters of a million acres',
    p: 'Official sources cite two figures for Yosemite’s size: 747,956 acres and 759,620 acres (1,169 or 1,187 square miles), measured by different methods at different times. Today’s park covers slightly more than three-quarters of its 1890 area.',
  },
];
