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
    name: 'Ancient sea',
    title: 'Before the mountains, an ocean edge',
    text: 'Sand, mud, and lime settle across the sea floor. Heat and pressure later squeeze and bake some of these layers into metamorphic stone: Yosemite’s oldest rocks are 400 to 500 million years old.',
    sure: 'The shape of this ancient coastline is an interpretive sketch.',
  },
  {
    id: 'plate',
    long: 15,
    ago: [220, 122],
    name: 'Sinking plate',
    title: 'The Farallon Plate slides beneath North America',
    text: 'As the sea floor subducts, or sinks, into the hot mantle, it carries water downward. That water helps overlying rock melt. Lighter than the rock around it, the molten rock rises and builds a chain of volcanoes above.',
    sure: 'Mountains and volcanoes are exaggerated five times in height; depths are to scale.',
  },
  {
    id: 'first',
    long: 10,
    ago: [122, 97],
    name: 'First granite',
    title: 'Most magma never reaches the surface',
    text: 'Instead, it stalls 3 to 10 miles underground and cools slowly into granite. The western foothill granites solidify first, followed by El Capitan’s rock about 106 million years ago.',
    sure: 'Mineral crystals record the ages; the underground shapes are a sketch.',
  },
  {
    id: 'repeat',
    long: 17,
    ago: [97, 84.5],
    name: 'Heat, cool, repeat',
    title: 'New magma pushes into rock that is still hot',
    text: 'One batch cools, and the next rises through its center and reheats it. Over 10 million years, the Tuolumne granites grow from the outside in. Half Dome’s granite alone takes about 4 million years to assemble.',
    sure: 'Many geologists think only a small fraction was liquid at any one time. More rock is shown glowing here for clarity.',
  },
  {
    id: 'quiet',
    long: 6,
    ago: [84.5, 65],
    name: 'Volcanoes fade',
    title: 'The magma supply shuts off',
    text: 'The sinking plate no longer feeds magma beneath this region. The volcanoes go extinct, and the last buried magma turns to stone. Slow cooling gives mineral crystals time to grow large enough to see without a lens.',
    sure: 'Most geologists think the plate flattened its angle of descent, shifting melting farther inland.',
  },
  {
    id: 'worn',
    long: 8,
    ago: [65, 10],
    name: 'Worn down',
    title: 'Miles of overlying rock erode away',
    text: 'Rain and rivers carry the ancient volcanoes to the sea, grain by grain. By about 50 million years ago, erosion exposes the buried granite to sunlight, leaving low hills and slow rivers.',
    sure: 'Geologists do not know how high the range stood during this period.',
  },
  {
    id: 'tilt',
    long: 7,
    ago: [10, 5],
    name: 'Tilt',
    title: 'The range breaks along its east side and tilts west',
    text: 'Faults lift the eastern edge of the Sierra Nevada block and drop the land beyond it. Steepened along the long western slope, rivers run faster and gain cutting power.',
    sure: 'Geologists still debate how much of today’s elevation is recent. The tilt is exaggerated here for clarity.',
  },
  {
    id: 'river',
    long: 8,
    ago: [5, 2.5],
    name: 'River canyon',
    title: 'The Merced River carves down',
    text: 'You are looking up the Merced River canyon from the west. Most of Yosemite Valley’s depth formed in the last 10 million years, and probably in the last 5.',
    sure: 'This view works backward from today’s measured terrain. Earlier canyon shapes are our drawings.',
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
    title: 'Glaciers fill and widen the canyon again and again',
    text: 'About a million years ago, the largest glacier reaches nearly to the top of Half Dome and scours a deep basin far below today’s floor. Sand and mud fill that basin long before the final glacier arrives, filling Yosemite Valley only halfway.',
    sure: 'Ice advanced and retreated more times than the three cycles drawn here.',
  },
  {
    id: 'today',
    long: 8,
    ago: [0.015, 0],
    name: 'Today',
    title: 'A lake becomes a meadow, and rock keeps falling',
    text: 'The final glacier leaves a low ridge of boulders and rubble that dams the river. A shallow lake forms, fills with silt, and transitions into meadow and forest. Rock still falls from these granite walls about once a week.',
    sure: 'Colors in the final view come from satellite imagery.',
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
