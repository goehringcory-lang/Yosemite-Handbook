// Eleven bridges of Yosemite Valley, in the order in which the river passes them.
//   at       place on the 3D map of the handbook: km from its west edge and from its north edge
//   turn     the direction of the road over the bridge, in degrees from north
//   long     how long it is drawn, in feet: its openings and a piece of wall at both ends (the real walls are often longer)
//   spans    the width of its openings, in feet;  rise: how high they are drawn;  tunnel: with two horse tunnels
//   eye      where the camera stands: km away, direction in degrees, height in degrees
//   crop     which part of its photograph stays in view on the card, from the top (0) to the bottom (100)
//   aside    how far its number stands beside it while the whole valley is in view, in km: some bridges lie close together
//   photo    its photograph in d_bridges.json, when that is not under the id;  open: words for the table when there is no arch
export const PLACES = [
  {
    id: 'happy',
    tab: 'Happy Isles',
    name: 'Happy Isles Bridge',
    year: 1929,
    at: [32.04, 51.77],
    turn: 82,
    long: 126,
    spans: [75],
    rise: 14,
    tunnel: true,
    eye: [1.5, 350, 42],
    crop: 15,
    p: 'Look for two low tunnels beside the big arch. Riders on horseback passed through them, so horses and cars never met. One boulder near the Three Brothers gave much of the granite.',
    rows: [
      ['Arch', '75 feet wide'],
      ['Builder’s loss', '$9,332'],
      ['Today', 'Buses, and hikers to Vernal Fall'],
    ],
  },
  {
    id: 'clark',
    tab: 'Clark’s',
    name: 'Clark’s Bridge',
    year: 1928,
    at: [31.493, 50.977],
    turn: 58,
    long: 126,
    spans: [75.5],
    rise: 14,
    tunnel: true,
    eye: [1.5, 325, 42],
    crop: 20,
    p: 'The first of three bridges with horse tunnels. It was a race with the river: in early 1928 crews finished pouring the footings only two hours before the water rose. The bridge crosses at a slant, 20 degrees off square.',
    rows: [
      ['Arch', '75 1/2 feet wide'],
      ['Cost', 'About $40,000'],
      ['Today', 'The road between the campgrounds'],
    ],
  },
  {
    id: 'tenaya',
    tab: 'Tenaya Creek',
    name: 'Tenaya Creek Bridge',
    year: 1928,
    at: [32.097, 50.741],
    turn: 59,
    long: 84,
    spans: [56.75],
    rise: 13,
    eye: [1.5, 300, 40],
    crop: 18,
    p: 'This one crosses Tenaya Creek on the way to Mirror Lake. Its arch slants 25 degrees off square. Cars have not crossed it since 1970, when the park closed the east end of the valley to them, so it is a good place to hear the creek.',
    rows: [
      ['Arch', '56 3/4 feet wide'],
      ['Cost', '$37,749'],
      ['Today', 'Walkers and bicycles'],
    ],
  },
  {
    id: 'sugarpine',
    tab: 'Sugar Pine',
    name: 'Sugar Pine Bridge',
    year: 1928,
    at: [31.072, 50.436],
    aside: [0.05, -0.1],
    turn: 67,
    long: 140,
    spans: [106],
    rise: 18,
    eye: [1.5, 285, 40],
    crop: 50,
    p: 'The longest single arch in the valley, and the most expensive bridge of the group. It narrows the river more than any other, so planners have weighed its future since the 1990s.',
    rows: [
      ['Arch', '106 feet wide'],
      ['Cost', '$73,507'],
      ['Today', 'Walkers and bicycles'],
    ],
  },
  {
    id: 'ahwahnee',
    tab: 'Ahwahnee',
    name: 'Ahwahnee Bridge',
    year: 1928,
    at: [30.777, 50.46],
    aside: [-0.3, -0.1],
    turn: 92,
    long: 146,
    spans: [39, 42, 39],
    rise: 9.5,
    eye: [1.5, 275, 38],
    crop: 62,
    p: 'Count the arches: three, where the others have one. Trees hide the left one here. It was built with Sugar Pine Bridge to move the road to Mirror Lake and make room for The Ahwahnee hotel. Look for Half Dome above the road.',
    rows: [
      ['Arches', '39, 42, and 39 feet wide'],
      ['Cost', '$59,913'],
      ['Today', 'Walkers and bicycles'],
    ],
  },
  {
    id: 'stoneman',
    tab: 'Stoneman',
    name: 'Stoneman Bridge',
    year: 1932,
    at: [30.709, 50.865],
    turn: 148,
    long: 155,
    spans: [72],
    rise: 14,
    tunnel: true,
    eye: [1.5, 285, 36],
    crop: 81,
    p: 'The last stone-faced arch of its time, and a busy one: it carries most of the traffic from Curry Village to Yosemite Village. From the river bank, look past it to North Dome and the Royal Arches.',
    rows: [
      ['Arch', '72 feet wide'],
      ['Cost', '$71,675'],
      ['Today', 'Cars, bicycles, and walkers'],
    ],
  },
  {
    id: 'sentinel',
    tab: 'Sentinel',
    name: 'Sentinel Bridge',
    year: 1994,
    at: [29.322, 50.493],
    turn: 7,
    long: 138,
    spans: [113],
    rise: 12,
    photo: 'br_new',
    eye: [1.6, 262, 26],
    crop: 14,
    p: 'Upstream stands Half Dome, and still water doubles it. The bridge only looks like an arch of the 1920s. It dates from 1994, and behind its stone face, straight concrete beams carry the road.',
    rows: [
      ['Span', '113 feet'],
      ['Bridges here', 'Since about 1859'],
      ['Today', 'Cars, and cameras at sunset'],
    ],
  },
  {
    id: 'yosemite',
    tab: 'Yosemite Creek',
    name: 'Yosemite Creek Bridge',
    year: 1921,
    at: [28.823, 50.263],
    turn: 118,
    long: 75,
    spans: [48],
    rise: 9,
    eye: [1.4, 170, 34],
    crop: 28,
    p: 'The oldest stone-faced arch for cars in the park. Everyone who drives out of the upper valley rolls over it, right beside Yosemite Falls. In September 1935 the creek washed out part of its western end.',
    rows: [
      ['Arch', '48 feet wide'],
      ['Cost', '$32,000'],
      ['Today', 'Cars; walkers cross beside it'],
    ],
  },
  {
    id: 'elcapitan',
    tab: 'El Capitan',
    name: 'El Capitan Bridge',
    year: 1933,
    at: [25.596, 52.55],
    turn: 107,
    long: 137,
    spans: [40, 45, 40],
    girder: true,
    eye: [1.4, 110, 30],
    crop: 55,
    p: 'Not a stone arch, and not a log bridge either. Peeled redwood logs hide the steel beams that carry the road. Lean over the bank to see the steel, then look up at El Capitan.',
    rows: [
      ['Spans', '40, 45, and 40 feet'],
      ['Today', 'Cars, and people who watch climbers'],
    ],
  },
  {
    id: 'bridalveil',
    tab: 'Bridalveil',
    name: 'Bridalveil Fall bridges',
    year: 1913,
    at: [23.973, 53.158],
    turn: 48,
    long: 56,
    spans: [20, 20],
    rise: 7,
    eye: [1.3, 350, 28],
    crop: 30,
    p: 'Three small bridges cross the creek below the fall. They were built for horse-drawn carriages while the Army still ran the park, and they are among its first bridges of reinforced concrete.',
    rows: [
      ['Arches', 'About 20 feet wide'],
      ['Cost', '$4,046 for all three, plus hauling'],
      ['Today', 'The trail to the fall'],
    ],
  },
  {
    id: 'pohono',
    tab: 'Pohono',
    name: 'Pohono Bridge',
    year: 1928,
    at: [22.496, 53.29],
    turn: 174,
    long: 106,
    spans: [80],
    rise: 15,
    eye: [1.5, 275, 30],
    crop: 32,
    p: 'The last bridge before the river leaves the valley: one arch, no tunnels. Below it the calm Merced turns into rapids and drops into the canyon. A gauge beside the bridge has measured every flood since 1916.',
    rows: [
      ['Arch', '80 feet wide'],
      ['Cost', '$29,082'],
      ['Today', 'Cars, and the river gauge'],
    ],
  },
];

// The side view of a bridge as a line of points, in feet: x along the road from its middle, y above the water
export function outline(b) {
  const deck = b.girder ? 13 : b.rise + 7,
    half = b.long / 2,
    arc = (from, to, foot, rise) =>
      Array.from({ length: 25 }, (_, i) => {
        const u = i / 24;
        return [from + (to - from) * u, foot + rise * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)) ** 0.9];
      }),
    P = [];
  // the top, from the left end to the right end: a little higher in the middle
  for (let i = 0; i <= 20; i++) {
    const u = i / 20;
    P.push([-half + b.long * u, deck - (b.girder ? 0 : 4 * (2 * u - 1) ** 2)]);
  }
  P.push([half, 0]);
  // the lower edge, back from right to left, with every opening
  const holes = [],
    pier = 6,
    all = b.spans.reduce((s, v) => s + v, 0) + pier * (b.spans.length - 1);
  let x = -all / 2;
  b.spans.forEach(w => {
    holes.push(b.girder ? [x, x + w, 0, deck - 5] : [x, x + w, 2, b.rise]);
    x += w + pier;
  });
  if (b.tunnel) {
    const at = all / 2 + 12;
    holes.unshift([-at - 8.5, -at, 3, 9]);
    holes.push([at, at + 8.5, 3, 9]);
  }
  holes.reverse().forEach(([l, r, foot, rise]) => {
    P.push([r, 0]);
    if (b.girder) P.push([r, rise], [l, rise]);
    else P.push(...arc(r, l, foot, rise));
    P.push([l, 0]);
  });
  P.push([-half, 0]);
  return P;
}
