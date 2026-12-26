// The words and colors of the pictures about weeds.

// the colors of the flowers, in the order in which they stand on a seed head
export const FLOWERS = {
  g: { c: '#d9b66a', t: 'Grasses' },
  n: { c: '#8fbf6a', t: 'Small green flowers' },
  w: { c: '#f4f4ee', t: 'White flowers' },
  y: { c: '#ffd83d', t: 'Yellow flowers' },
  p: { c: '#ee7fc0', t: 'Pink or purple flowers' },
  b: { c: '#7fa8ff', t: 'Blue flowers' },
};
// how many plants, as the crews wrote it down (0: along roads and trails in 1999, only the name), and the seed head for it:
// how many seeds, and how large
export const MANY = [
  { t: 'found, not counted', head: [14, 1.2] },
  { t: 'fewer than 10 plants', head: [6, 0.9] },
  { t: '11 to 100 plants', head: [12, 1.2] },
  { t: '101 to 1,000 plants', head: [22, 1.55] },
  { t: '1,001 to 10,000 plants', head: [38, 1.95] },
  { t: 'more than 10,000 plants', head: [58, 2.4] },
];
// the weeds with a button of their own: the name in the survey, and a short one
export const FIRST = [
  ['Bromus tectorum', 'Cheatgrass'],
  ['Cirsium vulgare', 'Bull thistle'],
  ['Holcus lanatus', 'Velvet grass'],
  ['Centaurea solstitialis', 'Star-thistle'],
  ['Rubus discolor', 'Blackberry'],
  ['Centaurea maculosa', 'Knapweed'],
];
// what has happened since, for weeds that the park still works on: its work plan of 2024 and its page on treatment
export const NOTES = {
  'Bromus tectorum': 'It is still spreading, and it is too widespread to control across the whole park.',
  'Carduus pycnocephalus': 'The park’s 2024 work plan calls it one of Yosemite’s most threatening invasive plants.',
  'Centaurea maculosa':
    'Surveyors found several large new stands in Foresta in 2014. Crews treated eight stands in 2023.',
  'Centaurea solstitialis': 'Treatment has thinned it out greatly since. Crews treated 19 acres in 2023.',
  'Cirsium vulgare': 'The park’s 2024 work plan calls it the most widespread of the high-priority weeds.',
  'Holcus lanatus': 'It now grows in hundreds of acres of the park’s meadows.',
  'Hypericum perforatum': 'In the 1980s, the park released a leaf beetle in Yosemite Valley to control it.',
  'Leucanthemum vulgare': 'In 2023, crews checked 43 known stands, and nine had no plants left.',
  'Rubus discolor':
    'It once covered 130 acres of the park. By 2023, less than 6 acres were left along the Merced River.',
  'Verbascum thapsus': 'Volunteers were still removing it from meadows in 2023.',
};

// a common name inside a sentence: lowercase, but for a proper noun
const PROPER =
  /^(Australian|Bermuda|California|Canada|English|Herb Robert|Himalayan|Italian|Jerusalem|Kentucky|Klamath|Sweet William|Virginia)/;
export const low = n => (PROPER.test(n) ? n : n[0].toLowerCase() + n.slice(1));
export const list = a => (a.length < 3 ? a.join(' and ') : `${a.slice(0, -1).join(', ')}, and ${a.at(-1)}`);

// The nine seeds on the sock. tab: a shorter name for its button. t and b: the headline and what it says. ring: how large the ring around the seed is, in cm.
// name: where its name stands, in parts of the picture, and how the words lie there. middle: what a phone shows.
export const SEEDS = {
  cheatgrass: {
    latin: 'Bromus tectorum',
    short: 'Cheatgrass',
    t: 'Cheatgrass: barbs on a long bristle',
    b: 'Clingy barbs and a long bristle hitch the seed to clothing and fur. No other weed turned up along as many trails.',
    size: 'About 1 inch with its bristle',
    way: 'Barbs; clothing, fur, vehicles, hay',
    years: '2 to 5',
    ring: 0.62,
    name: [0.8, 0.155, 'left'],
  },
  bullthistle: {
    latin: 'Cirsium vulgare',
    short: 'Bull thistle',
    t: 'Bull thistle: a plume for short trips',
    b: 'The plume breaks off easily, and most seeds land close to the plant. Livestock, vehicles, machinery, and hay can carry them farther.',
    size: 'Seed ⅛ inch, plume up to 1¼ inches',
    way: 'Feathery plume; wind, animals, vehicles, hay',
    years: 'Up to 5',
    ring: 0.5,
    name: [0.829, 0.3, 'left'],
    middle: 0.72,
  },
  salsify: {
    latin: 'Tragopogon dubius',
    short: 'Yellow salsify',
    tab: 'Salsify',
    t: 'Yellow salsify: seeds on parachutes',
    b: 'Most seeds land within 16 feet of the plant, but a gust can carry one more than 820 feet. Few live longer than two years in the soil.',
    size: 'About 1 inch, parachute 2 inches or wider',
    way: 'Parachute; wind and water',
    years: '1 to 2',
    ring: 0.5,
    name: [0.398, 0.66, 'right'],
    middle: 0.5,
  },
  starthistle: {
    latin: 'Centaurea solstitialis',
    short: 'Yellow star-thistle',
    tab: 'Star-thistle',
    t: 'Yellow star-thistle: barbed bristles',
    b: 'Wind moves these seeds 16 feet at most. Barbed bristles cling to clothing and fur, and vehicles, road machinery, and hay carry seeds much farther.',
    size: '⅛ inch, bristles about as long',
    way: 'Barbed bristles; clothing, fur, vehicles, hay',
    years: 'Up to 10',
    ring: 0.52,
    name: [0.8, 0.69, 'left'],
  },
  hedgeparsley: {
    latin: 'Torilis arvensis',
    short: 'Hedge parsley',
    t: 'Hedge parsley: hooks on every side',
    b: 'Each fruit is about ⅛ inch long. Its prickles end in minute barbs that cling to clothing, hair, and fur.',
    size: 'About ⅛ inch',
    way: 'Hooked prickles; clothing, hair, fur',
    years: null,
    ring: 0.5,
    name: [0.8, 0.58, 'left'],
  },
  filaree: {
    latin: 'Erodium cicutarium',
    short: 'Filaree',
    t: 'Filaree: a seed that drills itself in',
    b: 'The plant can fling its seeds 20 inches. On the ground, the tail coils in dry air and uncoils in damp air, and that motion drives the seed into the soil.',
    size: 'Seed ¼ inch, tail up to 2 inches',
    way: 'Coiled tail; the plant flings its seeds',
    years: null,
    ring: 0.85,
    name: [0.8, 0.47, 'left'],
  },
  wallbarley: {
    latin: 'Hordeum murinum',
    short: 'Wall barley',
    t: 'Wall barley: a fan of barbed bristles',
    b: 'The ripe head of this grass, also called foxtail, breaks into clusters like this one. The stiff, barbed bristles can injure the mouths, eyes, noses, and ears of animals.',
    size: 'About 1½ inches with its bristles',
    way: 'Barbed bristles; fur and clothing',
    years: null,
    ring: 0.62,
    name: [0.474, 0.58, 'right'],
  },
  burclover: {
    latin: 'Medicago polymorpha',
    short: 'Burclover',
    t: 'Burclover: a coiled pod with hooks',
    b: 'Each bur is a seed pod, tightly coiled two to six times, with several seeds inside. Its prickles often end in tiny hooks.',
    size: 'About ¼ inch without its prickles',
    way: 'Hooked prickles; wool, fur, clothing',
    years: null,
    ring: 0.72,
    name: [0.474, 0.69, 'right'],
  },
  mullein: {
    latin: 'Verbascum thapsus',
    short: 'Woolly mullein',
    tab: 'Mullein',
    t: 'Woolly mullein: seeds as fine as dust',
    b: 'These seeds have no hooks and no wings, and half of them land within 3 feet of the plant. But a large plant can drop 100,000 or more, and some have sprouted after 100 years in the soil.',
    size: 'Less than 1/32 inch',
    way: 'No hooks or wings; dung, water, moved soil',
    years: '100 or more',
    ring: 0.75,
    name: [0.8, 0.86, 'left'],
  },
};
