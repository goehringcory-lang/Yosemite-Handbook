// The words beside each photograph and drawing (compare.js).
//   tab    the button;  name, when, p   the words
//   rows   a short list of [name, words]
//   tags   [part, its name, how far to the side, how far down, 'left' or 'right' when the words end or begin there]:
//          the way from the part to its name, counted in heights of the picture. Where the parts are: d_bridges.json, pairs.at
//   rest   where the line comes to rest, 0 at the left edge and 1 at the right edge (0.4)
//   drawn  who drew the sheet;  item   the number of the record at the Library of Congress
//   more   [label, address] of a picture that says more
export const PAIRS = [
  {
    id: 'stoneman',
    tab: 'Stoneman',
    name: 'Stoneman Bridge',
    when: 'Built in 1932',
    p: 'It looks like solid granite. The engineers cut open the right half to show what does the work: a thin arch of reinforced concrete. The stone is a wall in front of it.',
    rows: [
      ['Holds it up', 'A concrete arch on wood piles'],
      ['Main span', '72 feet'],
    ],
    tags: [
      ['wall', 'Granite face', -0.02, -0.3],
      ['tunnel', 'Horse tunnel', -0.1, 0.26],
      ['arch', 'Concrete arch', -0.04, -0.34],
      ['footing', 'Concrete footing', 0.16, 0.12, 'left'],
      ['fill', 'Gravel fill', 0.06, -0.24],
    ],
    drawn: 'David R. Fleming',
    item: 'ca1642',
    more: ['See it built in ten steps', 'bridges.2'],
  },
  {
    id: 'ahwahnee',
    rest: 0.3,
    tab: 'Ahwahnee',
    name: 'Ahwahnee Bridge',
    when: 'Built from 1927 to 1928',
    p: 'Trees hide the left arch in the photograph. The drawing brings it back and looks below the river, where concrete piers stand on wood piles.',
    rows: [
      ['Holds it up', 'Three concrete arches on wood piles'],
      ['Today', 'Open to walkers and cyclists'],
    ],
    tags: [
      ['stones', 'Granite arch stones', 0.02, -0.34],
      ['arch', 'Concrete arch', 0.05, -0.34],
      ['pier', 'Concrete pier', -0.22, 0.2, 'right'],
      ['piles', 'Wood piles', 0.02, 0.17],
      ['sheets', 'Steel sheets, left in place', 0.0, 0.2],
    ],
    drawn: 'David R. Fleming',
    item: 'ca1646',
  },
  {
    id: 'yosemite',
    rest: 0.14,
    tab: 'Yosemite Creek',
    name: 'Yosemite Creek Bridge',
    when: 'Built in 1921',
    p: 'This is the oldest stone-faced arch in the park that carries cars. The engineers drew its other half cut open; here that half is turned over to lie on the photograph.',
    rows: [
      ['Holds it up', 'A concrete arch'],
      ['Gone', 'Lanterns that stood on the corner posts'],
    ],
    tags: [
      ['guard', 'Stone guard wall', 0.1, -0.12, 'left'],
      ['arch', 'Concrete arch', 0.12, 0.2, 'left'],
      ['fill', 'Earth fill', 0.0, -0.13],
      ['footing', 'Concrete footing', 0.42, 0.1, 'left'],
    ],
    drawn: 'Todd A. Croteau',
    item: 'ca1649',
  },
  {
    id: 'sentinel',
    rest: 0.2,
    tab: 'Old Sentinel',
    name: 'The old Sentinel Bridge',
    when: 'Stood from 1919 to 1993',
    p: 'The drawing brings back what crews took down in 1960: stone lanterns and the first railing. Behind the granite, concrete beams carry the road. The engineers even drew a photographer on the bridge.',
    rows: [
      ['Holds it up', 'Concrete beams and piers'],
      ['Replaced', 'In 1994, by a wider bridge'],
    ],
    tags: [
      ['lantern', 'Lantern, taken down in 1960', 0.0, -0.16],
      ['face', 'Granite face', -0.12, 0.3],
      ['beam', 'Concrete beam', -0.12, -0.36],
      ['pier', 'Concrete pier', 0.0, 0.3],
    ],
    drawn: 'Marie-Claude LeSauteur',
    item: 'ca1641',
  },
  {
    id: 'elcapitan',
    rest: 0.25,
    tab: 'El Capitan',
    name: 'El Capitan Bridge',
    when: 'Built in 1932, opened in 1933',
    p: 'Those are real redwood logs, but they do not carry the road. The right half of the drawing leaves them off and shows the steel beams behind them.',
    rows: [
      ['Holds it up', 'Steel beams on stone piers'],
      ['Before it', 'A truss bridge that failed in 1930'],
    ],
    tags: [
      ['log', 'Redwood log', -0.02, -0.4],
      ['steel', 'Steel beam', 0.06, 0.2, 'left'],
      ['pier', 'Stone pier', -0.1, 0.02, 'right'],
      ['rail', 'Later metal railing', 0.06, -0.24],
    ],
    drawn: 'Marie-Claude LeSauteur',
    item: 'ca1648',
  },
  {
    id: 'wawona',
    rest: 0.3,
    tab: 'Wawona',
    name: 'Wawona Covered Bridge',
    when: 'Built in 1868, covered about 1878',
    p: 'Take off the boards, and a truss of hand-hewn pine timbers appears. It carries the load; the roof and walls keep it dry. After a flood in 1955, crews took the bridge apart and rebuilt it by hand.',
    rows: [
      ['Holds it up', 'Two timber trusses'],
      ['Crosses', 'South Fork Merced River'],
    ],
    tags: [
      ['truss', 'Timber truss', 0.0, -0.32],
      ['rod', 'Metal rod', 0.02, 0.24],
      ['boards', 'Board walls', 0.02, -0.34],
      ['added', 'Added in 1900', 0.02, 0.36],
    ],
    drawn: 'Dione De Martelaere',
    item: 'ca1653',
  },
  {
    id: 'cascade',
    rest: 0.3,
    tab: 'Cascade Creek',
    name: 'Cascade Creek Bridge',
    when: 'Built from 1938 to 1939',
    p: 'This bridge hides nothing. On the new Big Oak Flat Road, engineers left the concrete bare and opened the space above the arch. The drawing adds the half that trees cover in the photograph.',
    rows: [
      ['Holds it up', 'A bare concrete arch'],
      ['Span', '101 feet'],
    ],
    tags: [
      ['arch', 'Concrete arch', -0.22, 0.12, 'right'],
      ['open', 'Open arches', 0.12, -0.42],
      ['deck', 'Road, sloping downhill', -0.1, -0.2],
    ],
    drawn: 'Todd A. Croteau and Christopher Marston',
    item: 'ca1632',
  },
  {
    id: 'oldhappy',
    rest: 0.2,
    tab: 'Old Happy Isles',
    name: 'The old Happy Isles Bridge',
    when: 'Built in 1921, taken down in 2001',
    p: 'A concrete bridge with no stone at all. The left half of the drawing shows its first railing, a row of little arches. The right half shows the bridge as the engineers found it in 1991.',
    rows: [
      ['Holds it up', 'Concrete beams, shaped like an arch'],
      ['Why it is gone', 'Badly damaged by the flood of 1997'],
    ],
    tags: [
      ['first', 'Railing of 1921', 0.0, -0.3],
      ['later', 'Railing in 1991', 0.04, -0.3],
      ['beam', 'Concrete beam', 0.0, 0.3],
      ['bank', 'New end wall', 0.1, 0.16, 'left'],
    ],
    drawn: 'David R. Fleming',
    item: 'ca1636',
  },
];
