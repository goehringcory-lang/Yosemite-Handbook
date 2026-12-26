// The words beside “A bridge squeezes the river” (river.js). The shares of the channel are those of Milestone (1978), as given in
// the park's restoration strategy for the Merced River; speeds in a large flood are from Minear and Wright (2013).
//   id     the picture in d_bridges.json, river;  share   the part of the natural channel that the bridge and its banks take
//   below  what the water does below the bridge, in the picture: [the words, the same on a phone]
export const RIVERS = [
  {
    id: 'h12',
    tab: 'Happy Isles',
    name: 'Happy Isles Bridge',
    share: 0.12,
    big: 'About 12%',
    p: 'A modest squeeze. The bridge also crosses the river at an angle, and high water swings toward the right bank and wears it away just below the bridge.',
    rows: [['Built', '1929']],
  },
  {
    id: 'a25',
    tab: 'Ahwahnee',
    name: 'Ahwahnee Bridge',
    share: 0.25,
    big: 'About 25%',
    p: 'A “relatively modest” squeeze, in the words of the park’s river study. The real bridge has three arches; the picture shows one each time, to keep the comparison simple.',
    rows: [
      ['Built', '1928'],
      ['In a large flood', '3 to 4 miles per hour under the bridge'],
    ],
  },
  {
    id: 'c40',
    tab: 'Clark’s',
    name: 'Clark’s Bridge',
    share: 0.4,
    big: 'About 40%',
    p: 'A strong squeeze on paper. But the riverbed is steep here, and one study concluded that the slope keeps the effects small. How much a bridge matters depends on its place, not only on its size.',
    rows: [['Built', '1928']],
  },
  {
    id: 's48',
    tab: 'Sugar Pine',
    name: 'Sugar Pine Bridge',
    share: 0.48,
    big: 'Nearly half',
    p: 'High water backs up above the bridge, slows, and drops gravel in a bar. From 1919 to 1989 the river above the bridge also grew almost 50% wider, as its banks wore away.',
    below: ['Fast water digs into the riverbed', 'Digs deeper'],
    rows: [
      ['Built', '1928'],
      ['In a large flood', 'Almost 7 miles per hour under the bridge'],
    ],
  },
];
export const AWAY = {
  name: 'Without Sugar Pine Bridge',
  big: 'The full channel',
  p: 'The river has room again. The current spreads, and nothing forces it to dig in one place. But the bridge is gone, too: the longest single stone-faced arch in Yosemite Valley, and the way across for walkers and bicycles.',
};
export const DEBATE = {
  when: '2012 to today',
  name: 'Keep or remove?',
  p: [
    'To give the river room, planners studied taking out Sugar Pine, Ahwahnee, and Stoneman Bridges. In 2012 the National Trust for Historic Preservation listed the valley’s bridges among America’s 11 most endangered historic places.',
    'The river plan of 2014 kept every bridge for now and asked for more study of Sugar Pine Bridge. From 2016 to 2019, four projects rebuilt banks in the valley with logs and native plants.',
    'The law protects both. Which would you have chosen?',
  ],
};
