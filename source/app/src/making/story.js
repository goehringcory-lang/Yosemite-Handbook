// The film "How Yosemite formed": its chapters, and the clock behind it.
// The film runs from p = 0 to p = 1. time(p) gives the age in millions of years. The clock runs at a different speed in
// each chapter, because the granite took tens of millions of years and the last meadow only a few thousand.

// long: the share of the film, in hundredths. ago: the age at both ends, in millions of years, or a list of
// [share of the chapter, age] when the clock changes speed inside a chapter. name: the word on the timeline.
// title and text stand beside the picture. sure: what is known, and what is still argued about.
export const CHAPTERS = [
  {
    id: 'sea',
    long: 5,
    ago: [500, 220],
    name: 'Old sea',
    title: 'No mountains yet, only the edge of an ocean',
    text: 'Sand, mud and lime settle on the sea floor. Some of it is still in the park, squeezed and baked: Yosemite’s oldest rocks are 400 to 500 million years old.',
    sure: 'The shape of this old coast is only a sketch.',
  },
  {
    id: 'plate',
    long: 15,
    ago: [220, 122],
    name: 'Plate goes down',
    title: 'The Farallon Plate slides under North America',
    text: 'The sea floor sinks into the hot mantle and carries water down with it. The water helps rock to melt. The melt is lighter than the rock around it, so it rises. A chain of volcanoes grows above.',
    sure: 'Mountains and volcanoes are drawn five times too tall. The depths are to scale.',
  },
  {
    id: 'first',
    long: 10,
    ago: [122, 97],
    name: 'First granite',
    title: 'Most of the magma never reaches the surface',
    text: 'It stops 3 to 10 miles down and cools there, slowly. The granites of the western foothills come first. The rock of El Capitan follows about 106 million years ago.',
    sure: 'The ages are measured in crystals. The shapes are a sketch.',
  },
  {
    id: 'repeat',
    long: 17,
    ago: [97, 84.5],
    name: 'Heat, cool, repeat',
    title: 'New magma pushes into rock that is still hot',
    text: 'One batch cools. The next one comes up through the middle and heats it again. For 10 million years the Tuolumne rocks grow this way, from the outside in. Half Dome’s rock alone takes about 4 million years.',
    sure: 'Many geologists think that only a small part was liquid at any one time. We draw more of it glowing, so that you can see it.',
  },
  {
    id: 'quiet',
    long: 6,
    ago: [84.5, 65],
    name: 'Fires die',
    title: 'The magma stops coming',
    text: 'The plate below no longer feeds this place. The volcanoes die, and the last magma turns to stone. Crystals have had a very long time to grow, so you can see them without a lens.',
    sure: 'Most geologists think that the plate began to slide in at a flatter angle, and that the melting moved inland.',
  },
  {
    id: 'worn',
    long: 8,
    ago: [65, 10],
    name: 'Worn down',
    title: 'Miles of rock wear away',
    text: 'Rain and rivers carry the volcanoes to the sea, grain by grain. By about 50 million years ago the granite itself lies in the sun. This becomes a land of low hills and slow rivers.',
    sure: 'Nobody knows how high the range stood in this time.',
  },
  {
    id: 'tilt',
    long: 7,
    ago: [10, 5],
    name: 'Tilt',
    title: 'The range breaks along its east side and tips west',
    text: 'Faults lift the east edge of the Sierra block and drop the land beyond it. The rivers on the long west slope grow steep and fast.',
    sure: 'Geologists still argue about how much of today’s height is new. The tilt is drawn too steep.',
  },
  {
    id: 'river',
    long: 8,
    ago: [5, 2.5],
    name: 'River canyon',
    title: 'The Merced River cuts down',
    text: 'You are looking up the valley of the Merced from the west. Most of the depth of Yosemite Valley was cut in the last 10 million years, and probably in the last 5.',
    sure: 'Real ground, worked backward from today’s heights. The older shapes are our drawing.',
  },
  {
    id: 'ice',
    long: 16,
    ago: [
      [0, 2.5],
      [0.07, 1.15],
      [0.2, 0.95],
      [0.3, 0.8],
      [0.44, 0.2],
      [0.54, 0.145],
      [0.6, 0.125],
      [0.68, 0.035],
      [0.8, 0.021],
      [0.92, 0.0165],
      [1, 0.015],
    ],
    name: 'Ice',
    title: 'Glaciers fill the canyon again and again',
    text: 'The largest glacier, about a million years ago, reaches almost to the top of Half Dome and digs a hole far below today’s floor. Sand and mud fill that hole long before the last glacier comes. That one fills the Valley only halfway.',
    sure: 'There were more cold and warm turns than the three drawn here.',
  },
  {
    id: 'today',
    long: 8,
    ago: [0.015, 0],
    name: 'Today',
    title: 'A lake becomes a meadow, and rock keeps falling',
    text: 'The last glacier leaves a low ridge of stones that dams the river. A shallow lake forms, fills with silt and turns into meadow and forest. Rock still falls from these walls about once a week.',
    sure: 'Colors of the last picture come from a satellite.',
  },
];

// where each chapter begins and ends in the film
let end = 0;
CHAPTERS.forEach(c => {
  c.from = end;
  end = c.to = Math.round((end + c.long / 100) * 1000) / 1000;
  c.clock = Array.isArray(c.ago[0])
    ? c.ago
    : [
        [0, c.ago[0]],
        [1, c.ago[1]],
      ];
});

export const chapterAt = p => CHAPTERS.find(c => p < c.to) || CHAPTERS.at(-1);
// a point in the film: part k of a chapter
export const at = (id, k = 0) => {
  const c = CHAPTERS.find(q => q.id === id);
  return c.from + (c.to - c.from) * k;
};
export function time(p) {
  const c = chapterAt(p),
    k = Math.min(1, (p - c.from) / (c.to - c.from)),
    i = Math.max(
      1,
      c.clock.findIndex(q => q[0] >= k),
    ),
    [a, b] = [c.clock[i - 1], c.clock[i]];
  return a[1] + ((b[1] - a[1]) * (k - a[0])) / (b[0] - a[0]);
}
// the point in the film for an age
export function pointAt(ago) {
  const c = CHAPTERS.find(q => ago > q.clock.at(-1)[1]) || CHAPTERS.at(-1),
    i = Math.max(
      1,
      c.clock.findIndex(q => q[1] <= ago),
    ),
    [a, b] = [c.clock[i - 1], c.clock[i]];
  return c.from + (c.to - c.from) * (a[0] + ((a[1] - ago) / (a[1] - b[1])) * (b[0] - a[0]));
}
// an age in words
export function ageInWords(ago) {
  if (ago < 0.0004) return 'Today';
  if (ago < 0.02)
    return `${(Math.round(ago * 1000 * 2) / 2).toLocaleString('en-US')},000 years ago`.replace('.5,000', ',500');
  if (ago < 1) return `${(Math.round(ago * 100) * 10000).toLocaleString('en-US')} years ago`;
  if (ago < 10) return `${ago.toFixed(1).replace('.0', '')} million years ago`;
  return `${Math.round(ago)} million years ago`;
}

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mix = (a, b, k) => a + (b - a) * k;
// a value that follows a list of [point, value] pairs, eased between them
export function follow(keys, p) {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++)
    if (p <= keys[i][0]) return mix(keys[i - 1][1], keys[i][1], smooth(keys[i - 1][0], keys[i][0], p));
  return keys.at(-1)[1];
}
