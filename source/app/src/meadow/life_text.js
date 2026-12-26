// The headline, the note under the picture, and the table for each layer of “Life in a meadow”.
// d: d_meadow.json, visit: which of the five visits to the wells is open
import { fmt } from '../chart.js';
import { inches } from './common.js';

const at = cm => (cm < 0 ? 'above the ground' : cm < 3 ? 'at the surface' : `${inches(cm)} inches down`);
const feet = d => fmt(d.pair.feet);
export const NAMES = {
  leafhoppers: 'Leafhoppers',
  planthoppers: 'Planthoppers',
  aphids: 'Aphids',
  bugs: 'Other true bugs',
  flies: 'Flies',
  spiders: 'Spiders',
  beetles: 'Beetles',
  wasps: 'Wasps, bees, and ants',
  others: 'Everything else',
};
export const countOf = (d, k) => d.net.total[d.net.groups.indexOf(k)];
export const caught = d => d.net.total.reduce((a, b) => a + b);
const SOIL = [
  ['Left well, a fen', '0 to 22 inches', 'Peat: dead plants that never fully rotted'],
  ['Left well, a fen', '22 to 25 inches', 'Pale band, noted as “may be ash” from a volcano'],
  ['Left well, a fen', '26 to 45 inches', 'More peat, with some sand near the bottom'],
  ['Left well, a fen', '45 to 57 inches', 'Sandy loam, then clay loam'],
  ['Left well, a fen', '58 to 59 inches', 'Peat again'],
  ['Right well, a wet meadow', '0 to 14 inches', 'Black loam'],
  ['Right well, a wet meadow', '15 to 19 inches', 'Brown loam with gravel'],
  ['Right well, a wet meadow', '19 to 27 inches', 'Yellowish-brown loam'],
  ['Right well, a wet meadow', '28 to 43 inches', 'Not described'],
];

// what stands behind each layer: the table of the whole picture, and of the layers that have no numbers of their own
const behind = d => [
  ['Layer', 'What it rests on'],
  [
    ['Water', 'Two wells in one Yosemite wetland, read five times from July 2015 to August 2020'],
    ['Soil', 'The colors and layers of the soil at the same two wells'],
    [
      'Plants',
      `${d.found} kinds listed in Yosemite’s wetlands, and their cover in ${d.squares.length} test squares, 2015 to 2020`,
    ],
    ['Insects', `${fmt(caught(d))} animals in ${d.net.samples.length} net samples from 16 wetlands, 2015 to 2020`],
    ['Voles', 'Live traps in a survey of great gray owl prey, which held a vole 36 times'],
    ['Gophers', 'Fresh diggings in 10 of the 14 plots searched in the same survey'],
    ['Owl', 'Published studies of what great gray owls eat in California'],
  ],
  'the data behind it',
];
// the kinds of plants that grew in the most squares
const common = d => {
  const n = d.kinds.length - d.ground,
    all = d.kinds.slice(0, n).map((k, i) => {
      const at = d.squares.flatMap(q => q[4].filter(p => p[0] === i).map(p => p[1]));
      return [
        k,
        Math.round((at.length / d.squares.length) * 100),
        (at.reduce((a, b) => a + b, 0) / d.squares.length).toFixed(1),
      ];
    });
  return [
    ['Plant', 'Squares that held it (%)', 'Average cover (%)'],
    all.sort((a, b) => b[1] - a[1] || b[2] - a[2]).slice(0, 40),
    'the 40 most common plants',
  ];
};

export const WORDS = {
  all: d => ({
    read: ['From groundwater to owl', 'Select a layer to go closer.'],
    note: `3D rendering of an imagined meadow. Its soil and water follow two wells in one Yosemite wetland near ${feet(d)} feet, set closer together here.`,
    alt: 'A mountain meadow in evening light, cut open at the front. Below the ground: dark peat, brown soil, and blue groundwater. Above it: flowers, a vole, and a great gray owl on a stump.',
    table: behind(d),
  }),
  water: (d, i) => {
    const [a, b] = [d.pair.fen[i], d.pair.meadow[i]];
    return {
      read: [
        `${d.pair.when[i]}: water ${at(a)} in the fen, ${at(b)} in the wet meadow`,
        'Both wells stand in the same wetland. Move the slider through five visits.',
      ],
      note: 'Crews read each well once a summer, on dates from late July to September. Between the wells, the water line is illustrated, not measured.',
      alt: `The meadow cut open, with blue groundwater ${at(a)} at the left well and ${at(b)} at the right well.`,
      table: [
        ['Visit', 'Fen: water below the ground (cm)', 'Wet meadow: water below the ground (cm)'],
        d.pair.when.map((w, j) => [w, d.pair.fen[j], d.pair.meadow[j]]),
        'the well readings',
      ],
    };
  },
  soil: () => ({
    read: [
      'Wet ground turns dead plants into peat',
      'At the left well, black peat reaches down 45 inches, broken by a pale band that may be volcanic ash. At the right well lies loam.',
    ],
    note: 'Soil colors follow the crew’s color book. Below 27 inches at the right, no color was recorded, so that part is a guess. The bits of charcoal and wood stand for finds in other cores.',
    alt: 'The cut face of the meadow without its water: black peat with a pale band at the left, brown loam and gravel at the right.',
    table: [['Where', 'Depth', 'What the crew found'], SOIL, 'the layers of the soil'],
  }),
  plants: d => ({
    read: [
      '13 kinds of plants in an average square meter',
      `Crews listed ${d.found} kinds in the wetlands, mosses included. The richest square held 27.`,
    ],
    note: `Percentages: how many of ${d.squares.length} test squares held the plant. It grows here as thick as at the two wells, but real meadows do not bloom all at once.`,
    alt: 'A close view of meadow plants: pink alpine laurel, yellow buttercups, purple alpine asters, sedges, and grasses.',
    table: common(d),
  }),
  insects: d => ({
    read: [
      `${fmt(caught(d))} insects and spiders from ${d.net.samples.length} net samples`,
      `Leafhoppers and planthoppers, which drink the sap of sedges and grasses, made up ${Math.round(((countOf(d, 'leafhoppers') + countOf(d, 'planthoppers')) / caught(d)) * 100)}%.`,
    ],
    note: '3D rendering, enlarged. The leafhopper in the middle is about a fifth of an inch long.',
    alt: 'Sedge leaves close up. A green leafhopper, a straw-colored one, a brown planthopper, a long-legged fly, and a striped spider in its web.',
    table: [['Animals', 'Counted'], d.net.groups.map((k, i) => [NAMES[k], d.net.total[i]]), 'the counts'],
  }),
  voles: d => ({
    read: [
      'Voles cut trails through the grass',
      'A runway measures 1 to 1½ inches across. Below it, dry grass lines a nest.',
    ],
    note: 'Live traps in Yosemite’s meadows held a vole 36 times during a survey of great gray owl prey. The runway and nest follow a description from 1924.',
    alt: 'A brown vole on its trail between grass stems. Below it, a ball of dry grass in a hollow.',
    table: behind(d),
  }),
  gophers: d => ({
    read: [
      'Pocket gophers dig at the meadow’s edge',
      'Fresh diggings turned up in 7 of 8 survey plots along the forest edge, and in 3 of the 6 searched out in the meadow.',
    ],
    note: 'From a survey of great gray owl prey that the National Park Service published in 2026. Gophers are scarce in soggy ground, so the picture puts one at the dry end.',
    alt: 'A pocket gopher with long yellow teeth in its tunnel, under a mound of fresh soil.',
    table: behind(d),
  }),
  owl: d => ({
    read: [
      'A great gray owl eats mostly voles and gophers',
      'Together they make up about 90% of its food by weight in California. It finds them by ear.',
    ],
    note: 'No picture or number in this handbook shows where these rare owls nest or hunt.',
    alt: 'A great gray owl with rings around its yellow eyes on a gray stump in evening light.',
    table: behind(d),
  }),
};
