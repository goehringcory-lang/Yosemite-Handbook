// The words of “Bridges and floods” (then.js), in the order of time. The form of a card is described in history/album.js.
//   photo   its key in d_bridges.json, album; a card without one shows the chart of the floods
//   spots   places to look at closely: [left %, top %, name, words, how many times larger]
// Bridges: histories by the Historic American Engineering Record (1991). Photographs: titles and dates of the park archives.
export const CARDS = [
  {
    photo: 'br_hutchings',
    tab: '1868',
    when: 'Between 1868 and 1878',
    t: 'The flood took every bridge',
    p: 'In December 1867 a flood carried off every bridge on the Merced River in Yosemite Valley. James Hutchings put up this white truss beside his hotel. Visitors crossed it until an iron bridge took its place in 1878.',
    spots: [
      [73, 60, 'A box of logs', 'The bridge rests on a crib: a box of stacked logs, filled with stones.', 2.6],
      [44, 73, 'Someone in a boat', 'A person sits in a flat boat in the middle of the river.', 3],
    ],
  },
  {
    photo: 'br_iron',
    tab: '1878',
    when: 'Built in 1878, printed in 1919',
    t: 'Iron, and one wagon wide',
    p: 'Iron replaced wood at the same place in 1878, with room for a single wagon. In 1911 the officer in charge of the park reported that visitors gathered here for the view and had to move for every wagon. They still gather, now on the bridge of 1994.',
  },
  {
    photo: 'br_truss',
    tab: '1884',
    when: '1884',
    t: 'Timber over Yosemite Creek',
    p: 'A low timber truss meets its own reflection in Yosemite Creek. The flood of 1867 wrecked the first bridge here after about a year, and more wooden ones followed. In 1921 a stone-faced arch took their place, the first one in the park for cars.',
  },
  {
    photo: 'br_wawona',
    tab: 'Wawona',
    when: 'Photograph undated',
    t: 'A roof for a bridge',
    p: 'Galen Clark built this toll bridge over the South Fork of the Merced River in 1868. About 1878 the Washburn family covered it, perhaps against heavy snow, perhaps in memory of New England.',
    spots: [[37, 32, 'The sign', '“Get correct road information at Shell station. Merced 63 mi.”', 3.2]],
  },
  {
    photo: 'br_masons',
    tab: '1927',
    when: 'September 1, 1927',
    t: 'Every arch stone cut by hand',
    p: 'Masons finish arch stones for today’s Sugar Pine and Ahwahnee Bridges. The contractors cut trees without permission, dug stone in the wrong places, and used too much dynamite, until the acting superintendent had them arrested.',
    spots: [
      [54.5, 49, 'A mason at work', 'Hammer in one hand, chisel in the other. Wooden templates gave each stone its shape.', 3.2],
      [39.5, 63.5, 'A mark in paint', '“3.VII,” says the block. Marks like this one probably told the crew where a stone belonged.', 3.4],
    ],
  },
  {
    photo: 'br_clark',
    tab: '1928',
    when: 'July 27, 1928',
    t: 'A bridge half finished',
    p: 'This photograph shows the order of the work. The granite face stands almost complete, while boards still fill the horse tunnel. The archive asks, “Happy Isles or Clark’s?” Work at Happy Isles began only in August 1928, so this is most likely Clark’s Bridge (this project’s reading).',
  },
  {
    photo: 'br_rider',
    tab: '1929',
    when: '1929',
    t: 'A road above, a trail below',
    p: 'A rider in a white shirt and a tie comes out of Happy Isles Bridge. Tunnels kept horses and cars apart on the new trails at the east end of the valley. Three bridges have them: Clark’s, Happy Isles, and Stoneman. From the road, they are easy to miss.',
  },
  {
    photo: 'br_logs',
    tab: '1932',
    when: 'November 20, 1932',
    t: 'Redwood logs to hide the steel',
    p: 'A crew shapes redwood logs, 42 inches thick, for El Capitan Bridge. Superintendent Charles Goff Thomson wanted a change from stone, because one more arch would look repetitious. Steel beams behind the logs carry the road.',
    spots: [[68.5, 55, 'Measuring by hand', 'A worker holds long calipers to the end of a log to check its width.', 2.8]],
  },
  {
    photo: 'br_bare',
    tab: '1937',
    when: 'December 13, 1937',
    t: 'The flood undressed a bridge',
    p: 'On December 11, 1937, warm rain on early snow sent the Merced River over its banks. At El Capitan Bridge it tore off the guard rail and the redwood logs, and out came what they had hidden: a plain bridge of steel beams. New logs were in place the next May.',
  },
  {
    photo: 'br_pohono',
    tab: '1938',
    when: 'January 17, 1938',
    t: 'Proof that the stone is a face',
    p: 'The same flood washed the ground from under one end of Pohono Bridge. Granite blocks line the edge of the arch, and right behind them runs smooth concrete. The stone is what people see. The concrete is what holds.',
    spots: [
      [57, 22, 'Stone, then concrete', 'Granite arch stones line only the edge. The smooth concrete arch runs all the way through the bridge.', 2.2],
      [19.5, 66, 'A worker', 'Someone digs with a shovel at the foot of the bridge, where the river washed the ground away.', 3],
    ],
  },
  {
    photo: 'br_cascade',
    tab: '1940',
    when: 'May 11, 1940',
    t: 'A bridge that hides nothing',
    p: 'High above Cascade Creek, the new Big Oak Flat Road crosses an arch of bare concrete: no granite, no logs. It was planned for faster travel, and its three bridges have a streamlined look. They broke with the bridges of the 1920s, which wore stone to look as old as the park.',
  },
  {
    photo: 'br_watchers',
    tab: '1950',
    when: 'November 19, 1950',
    t: 'The day the river peaked',
    p: 'A grown-up holds two children by the hand while the Merced River races past. On this day it reached 20 feet at Pohono Bridge, twice the height at which it leaves its banks. The flood washed out more than 700 feet of stone wall along the El Portal Road.',
  },
  {
    photo: 'br_hewing',
    tab: '1956',
    when: '1956 to 1957',
    t: 'Saved with hand tools',
    p: 'The flood of 1955 left the Wawona Covered Bridge sagging by 3 to 4 feet. Some wanted concrete or steel in its place, but park leaders argued to save it. Crews took it apart and hewed new beams by hand. The work inspired the Pioneer Yosemite History Center, which grew up around the bridge.',
  },
  {
    tab: 'Floods',
    when: '1916 to today',
    t: 'Five floods, eight arches',
    p: 'A gauge at Pohono Bridge has measured the Merced River since 1916. Its five largest floods all came between November and January. They tore the logs from El Capitan Bridge (1937), broke stone walls along the road (1950), and left the Wawona Covered Bridge sagging (1955). All eight stone-faced arches of the valley still stand.',
    more: ['More about the river', 'rivers'],
  },
  {
    photo: 'br_new',
    tab: '1994',
    when: 'Built in 1994, photographed in 2001',
    t: 'New, and old-fashioned on purpose',
    p: 'The newest Sentinel Bridge has the stone face and the gentle curve of the 1920s, but the arch is only a shape: behind the stone, straight concrete beams span 113 feet. People still stop halfway across to see Half Dome twice, in the sky and in the river.',
  },
];

// The five largest floods of the Merced River at Pohono Bridge since October 1916, from the California Nevada River Forecast
// Center: [when, the height of the river in feet]
export const FLOODS = [
  ['December 1937', 19.1],
  ['November 1950', 20.0],
  ['December 1955', 21.5],
  ['December 1964', 17.0],
  ['January 1997', 23.4],
];
