// How the borders of Yosemite moved, from the Native homeland to today: one map after the other, for album.js.
// Published sizes come from L. C. Greene 1987 and from the laws. Where sources differ, the text says so.
import { relief, view, protectedLand, homeland, ground, place, outline, border, COLOR } from './borders.js';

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
      if (!small) places.forEach(n => place(x, v, PLACE[n], W < 460 ? 15 : 17));
    },
    label,
  ],
});

export const LINES = [
  {
    ...map((x, v) => homeland(x, v, picture), ['valley', 'mono'], 'Map: the mountains before there was a border'),
    when: 'Before 1851',
    tab: 'Before',
    t: 'No line on any government map',
    p: 'Native peoples live on both sides of these mountains. They visit, trade and marry across the passes. They know whose land is whose. No official map shows it.',
  },
  {
    ...map({ now: '1864', year: 1864 }, ['valley', 'grove'], 'Map: the Yosemite Grant of 1864'),
    when: 'June 30, 1864',
    tab: '1864',
    t: 'The first line: about 50 square miles',
    p: 'Congress gives the Valley, with a mile of land behind its rim, and the Mariposa Grove to California. The two pieces lie 15 miles apart. Sources give their size as anything from 49 to 60 square miles.',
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
    p: 'The new national park is made of 42 squares, each six miles wide. It reaches across the crest of the mountains. California keeps the Valley and the grove, so they are a hole in the middle.',
    more: ['Read the law', 'park.2'],
  },
  {
    ...map({ now: '1890', state: '1864', year: 1890 }, ['ritter', 'postpile', 'wawona'], 'Map: the park in 1904'),
    when: '1904',
    t: 'Three men are asked where the line should run',
    p: 'About 60,000 acres inside the park are private: mines, ranches and forest. A commission of three, led by an Army engineer, looks at the land. It sees no hope that Congress will ever pay to buy the owners out. Its advice is to make the park smaller.',
  },
  {
    ...map(
      { now: '1905', before: '1890', state: '1864', year: 1905 },
      ['ritter', 'postpile', 'eleanor'],
      'Map: the park of 1905, with the land that was lost and gained',
    ),
    when: 'February 7, 1905',
    tab: '1905',
    t: 'More than a third is cut away',
    p: 'Congress takes 543 square miles out of the park, for mines, timber and grazing (orange). It adds 114 in the north (light blue). Mount Ritter, the Minarets and the Devils Postpile are outside now. The park has about 1,082 square miles.',
  },
  {
    ...map(
      { now: '1905', before: '1890', state: '1864', year: 1905 },
      ['postpile'],
      'Map: the Devils Postpile, outside the park',
    ),
    when: '1910 and 1911',
    tab: '1911',
    t: 'What happened to the land outside',
    p: 'In 1910 someone asked to blast part of the Devils Postpile and to build a dam with the stones. The district engineer, Walter Huber, was against it. John Muir and other leaders of the Sierra Club helped him. In July 1911 President William Howard Taft made it a national monument. It never came back to Yosemite.',
  },
  {
    ...map({ now: '1906', before: '1905', year: 1906 }, ['valley', 'grove', 'wawona'], 'Map: the park of 1906'),
    when: 'June 11, 1906',
    tab: '1906',
    t: 'The Valley and the grove come in',
    p: 'California gives the Valley and the Mariposa Grove back, and Congress accepts them. For the first time all of it is one park with one set of rules. A strip in the southwest is taken out, so that an electric railroad can be built to Wawona. The railroad stayed a plan.',
  },
  {
    ...map({ now: 'today', before: '1906', year: 1930 }, ['carl', 'wawona'], 'Map: land added after 1906'),
    when: '1930 to 1939',
    tab: '1930s',
    t: 'The forest in the west is bought back',
    p: 'Loggers were cutting the sugar pines. In 1930 John D. Rockefeller Jr. paid half of what it cost to buy them out. In 1932 Wawona joined the park, 8,785 acres. In 1937 Congress voted to buy 7,200 acres of sugar pine near Carl Inn.',
  },
  {
    ...map({ now: 'today', year: 2016 }, ['ackerson', 'valley'], 'Map: Ackerson Meadow'),
    when: 'September 7, 2016',
    tab: '2016',
    t: 'A meadow of 400 acres',
    p: 'Ackerson Meadow is the largest addition since 1949. It had been offered to the park long before, and it was ranch land for more than a century.',
  },
  {
    ...map({ now: 'today', year: 2026 }, ['valley', 'hetch', 'meadows', 'grove', 'wawona'], 'Map: the park today'),
    when: 'Today',
    tab: 'Today',
    t: 'About three quarters of a million acres',
    p: 'You will find two numbers for the size of the park: 747,956 acres and 759,620 acres. That is 1,169 or 1,187 square miles. They were measured in different ways and at different times. The park is a little more than three quarters as large as it was in 1890.',
  },
];
