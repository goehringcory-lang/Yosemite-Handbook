// The film "How Yosemite formed": its chapters, and the clock behind it.
// The film runs from second 0 to second LENGTH. time(t) gives the age in millions of years. The clock runs at a different
// speed in each chapter, because the granite took tens of millions of years and the last meadow only a few thousand.
// The same seconds and ages stand in scripts/making/story.py, which renders the film: change them in both places.

// long: how many seconds it lasts. ago: the age at both ends, in millions of years, or a list of [share of the chapter, age]
// when the clock changes speed inside a chapter. name: the words on the timeline. title and text stand on the picture.
// sure: what is known, and what is still argued about.
export const CHAPTERS = [
  {
    id: 'sea',
    long: 9,
    ago: [500, 220],
    name: 'Ancient sea',
    title: 'Before the mountains, an ocean edge',
    text: 'Sand, mud, and lime settle across the sea floor. The land beside it is bare rock until the first plants spread. Heat and pressure later squeeze and bake some of the sea’s layers into metamorphic stone: Yosemite’s oldest rocks are 400 to 500 million years old.',
    sure: 'This coastline is an interpretive drawing. The ocean is drawn about twice as deep as it was.',
  },
  {
    id: 'plate',
    long: 18,
    ago: [220, 122],
    name: 'Sinking plate',
    title: 'The Farallon Plate slides beneath North America',
    text: 'As the sea floor subducts, or sinks, into the hot mantle, it carries water downward. That water helps overlying rock melt. Lighter than the rock around it, the molten rock rises and builds a chain of volcanoes above.',
    sure: 'Underground depths are to scale. Volcanoes stand about four times too high, and much of the magma probably rose through narrow cracks instead of large drops.',
  },
  {
    id: 'first',
    long: 13,
    ago: [122, 97],
    name: 'First granite',
    title: 'Most magma never reaches the surface',
    text: 'Instead, it stalls 3 to 10 miles underground and cools slowly. Crystals of dark hornblende and mica, pale feldspar, and gray quartz grow until they lock together as granite. The western foothill granites solidify first, followed by El Capitan’s rock about 106 million years ago.',
    sure: 'Mineral crystals record the ages. The underground shapes and the close-up of crystals are drawings.',
  },
  {
    id: 'repeat',
    long: 21,
    ago: [97, 84.5],
    name: 'Heat, cool, repeat',
    title: 'New magma pushes into rock that is still hot',
    text: 'One batch cools, and the next rises through its center and reheats it. Over 10 million years, the Tuolumne granites grow from the outside in. Half Dome’s granite alone takes about 4 million years to assemble.',
    sure: 'Many geologists think only a small fraction was liquid at any one time. More rock is shown glowing here for clarity.',
  },
  {
    id: 'quiet',
    long: 7,
    ago: [84.5, 65],
    name: 'Fade',
    title: 'The magma supply shuts off',
    text: 'The sinking plate no longer feeds magma beneath this region. The volcanoes go extinct, and the last buried magma turns to stone. Slow cooling gives mineral crystals time to grow large enough to see without a lens.',
    sure: 'Most geologists think the plate flattened its angle of descent, shifting melting farther inland.',
  },
  {
    id: 'worn',
    long: 9,
    ago: [
      [0, 65],
      [0.58, 50],
      [1, 10],
    ],
    name: 'Worn down',
    title: 'Miles of overlying rock erode away',
    text: 'Rain and rivers carry the ancient volcanoes to the sea, grain by grain. By about 50 million years ago, erosion exposes the buried granite to sunlight, leaving low hills and slow rivers.',
    sure: 'The pale outline marks the lost mountains. Geologists do not know how high the range stood during this period.',
  },
  {
    id: 'tilt',
    long: 8,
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
    text: 'You are looking up the Merced River canyon from the west, with the land in front cut away. Most of Yosemite Valley’s depth formed in the last 10 million years, and probably in the last 5.',
    sure: 'This view works backward from today’s measured terrain. Earlier canyon shapes are our drawings.',
  },
  {
    id: 'ice',
    long: 24,
    ago: [
      [0, 2.5],
      [0.03, 1.2],
      [0.2, 0.95],
      [0.27, 0.87],
      [0.38, 0.75],
      [0.48, 0.2],
      [0.58, 0.15],
      [0.62, 0.14],
      [0.7, 0.11],
      [0.72, 0.035],
      [0.83, 0.021],
      [0.87, 0.0195],
      [0.98, 0.0155],
      [1, 0.015],
    ],
    name: 'Ice',
    title: 'Glaciers fill and widen the canyon again and again',
    text: 'About a million years ago, the largest glacier reaches nearly to the top of Half Dome and scours a deep basin far below today’s floor. Sand and mud fill that basin long before the final glacier arrives, filling Yosemite Valley only halfway.',
    sure: 'Ice advanced and retreated more times than the three cycles drawn here.',
  },
  {
    id: 'today',
    long: 12,
    ago: [0.015, 0],
    name: 'Today',
    title: 'A lake becomes a meadow, and rock keeps falling',
    text: 'The final glacier leaves a low ridge of boulders and rubble that dams the river. A shallow lake forms, fills with silt, and transitions into meadow and forest. Rock still falls from these granite walls about once a week.',
    sure: 'The cliffs in this view come from measured terrain, and the colors from a satellite picture of July 2025.',
  },
];

// where each chapter begins and ends, in seconds
let end = 0;
CHAPTERS.forEach(c => {
  c.from = end;
  end = c.to = end + c.long;
  c.clock = Array.isArray(c.ago[0])
    ? c.ago
    : [
        [0, c.ago[0]],
        [1, c.ago[1]],
      ];
});
export const LENGTH = end;

export const chapterAt = t => CHAPTERS.find(c => t < c.to) || CHAPTERS.at(-1);
// a second of the film: part k of a chapter
export const at = (id, k = 0) => {
  const c = CHAPTERS.find(q => q.id === id);
  return c.from + (c.to - c.from) * k;
};
// the age that the film shows at a second, in millions of years
export function time(t) {
  const c = chapterAt(t),
    k = Math.min(1, (t - c.from) / (c.to - c.from)),
    i = Math.max(
      1,
      c.clock.findIndex(q => q[0] >= k),
    ),
    [a, b] = [c.clock[i - 1], c.clock[i]];
  return a[1] + ((b[1] - a[1]) * (k - a[0])) / (b[0] - a[0]);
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
