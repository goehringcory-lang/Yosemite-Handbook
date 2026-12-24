// About this guide: what it is, how sure it is, what is left out, where everything came from
import { H, fmt } from './chart.js';
import { LZ } from './data.js';
import { ALL, STORY } from './guide.js';
import { A, para, btn } from './tool.js';
import { LIST } from './facts/index.js';
import { ABOUT } from './facts/tools.js';
import { section, tips } from './page.js';
const DATA = [
  [
    'The ground',
    [
      'Rock: National Park Service digital geologic map of Yosemite and vicinity.',
      'Ice: extent of the last glaciation from the National Park Service and USGS map SIM 3414. We estimated the thickness for this handbook.',
      'Rockfall: National Park Service rockfall database, 1857 to 2025.',
      'Heights: AWS Terrain Tiles, built from USGS 3DEP and other sources. The 3D park is stretched upward by about a third, so slopes read clearly.',
      'Laser scan of Yosemite Valley: USGS 3D Elevation Program, flown in October 2019. Shown at about 16 feet to a square, in the Valley only.',
      'Heights of trees: Meta and World Resources Institute canopy height map, made from satellite pictures and checked against laser scans.',
      'The 3D renderings on the Ice and Rock pages were made for this handbook with the program Blender, from the data above. The colors of the ground under the ice come from a Copernicus Sentinel-2 picture of July 6, 2025.',
    ],
  ],
  [
    'From space',
    [
      'Summer pictures, 1984 to 2026: NASA and USGS Landsat 5, 7 and 8, and European Copernicus Sentinel-2. Contains modified Copernicus Sentinel data.',
      'The plant signal in “From space” is our own calculation from those pictures. It has not been published.',
    ],
  ],
  [
    'The night sky',
    [
      'Stars: places, brightness and distances from the Hipparcos satellite, prepared by the d3-celestial project (Olaf Frohn, BSD license) and the HYG database (David Nash, CC BY-SA 4.0).',
      'Sun, Moon and planets: worked out in this handbook with published formulas, and compared with a professional star program.',
      'Skylines: worked out from USGS elevation data (AWS Terrain Tiles) for five places, without trees.',
    ],
  ],
  [
    'Weather, snow, water and air',
    [
      'Weather: NOAA daily records, Yosemite Park Headquarters (since 1905) and Hetch Hetchy.',
      'Normal months: National Park Service averages for 1991 to 2020.',
      'Snow: California Data Exchange Center snow pillows.',
      'River: USGS gauge on the Merced River at Happy Isles. The numbers for 2026 are provisional.',
      'Air: US Environmental Protection Agency monitors at Turtleback Dome.',
    ],
  ],
  [
    'Pictures made from government data',
    [
      'Lightning: NOAA and NASA, GOES-17 and GOES-18 satellites. A satellite sees most flashes, not all of them, and places each one to within several miles. Fires found afterward: National Interagency Fire Center.',
      'Smoke: NOAA weather model HRRR. The smoke is calculated, not measured.',
      'Dome Fire: how hard it burned is our own calculation from Copernicus Sentinel-2 pictures of October 2025 and October 2026. It is not the official map. The view is a 3D rendering.',
      'Earthquakes: NCEDC (2014), Northern California Earthquake Data Center, UC Berkeley Seismological Laboratory, doi:10.7932/NCEDC.',
      'The Merced River from tree rings, 900 to 2012: University of Arizona for the California Department of Water Resources.',
      'Heat of the ground: our own calculation from Landsat 8 (NASA and USGS), August 30, 2021. It is not corrected for the air in between.',
      'Temperature since 1895: NOAA nClimGrid. Futures: the average of the LOCA2 climate models for California, through Cal-Adapt. The Valley below that sky is a 3D rendering from the USGS laser scan of 2019, Sentinel-2 pictures and the canopy height map.',
      'City lights: NOAA VIIRS satellite pictures of October 2024, through the World Bank’s Light Every Night.',
    ],
  ],
  [
    'The park’s own maps',
    [
      'Yosemite National Park GIS, public map data copied on December 23, 2026: floodplains, buildings, roads, springs, camping and campfire rules, waterbodies from the 2019 laser scan. The park says that the data come as they are, without a guarantee.',
      'Rockfalls and the hazard line: National Park Service, Yosemite National Park; U.S. Geological Survey.',
      'Vegetation maps of 1937 and 1997: National Park Service, Yosemite National Park, Vegetation and Restoration Branch, Resources Management and Science Division. The map of 1937 goes back to the survey of A. E. Wieslander, U.S. Forest Service.',
      'The Valley from above Eagle Peak: rendered in Blender for this handbook from the park’s laser scan and map data and from Sentinel-2 pictures (contains modified Copernicus Sentinel data).',
      'Left out on purpose: nests and views from nests of falcons and eagles, the springs found in 2022, and everything that the park keeps off its public maps.',
    ],
  ],
  [
    'Fire and trees',
    [
      'Fire: National Park Service fire history for Yosemite and CAL FIRE maps.',
      'Forest plots: USGS Sierra Nevada Forest Dynamics Plot Network.',
      'Trees and their elevations: National Park Service vegetation plots of 1988 to 1993 and of 1998 and 1999, and the vegetation map drawn from air photographs of 1997. The ranges are our own count.',
      'The mountains behind the climb on the Trees page: worked out from the elevation grid of the USGS 3D Elevation Program and colored by the vegetation map of 1997.',
      'Meadows: National Park Service vegetation map, 1997.',
    ],
  ],
  [
    'Plants and animals',
    [
      'Plant ranges: museum specimens and iNaturalist records shared through GBIF. Many of these are licensed for noncommercial use.',
      'Out this month, Train your eye and the pictures of small animals: 79,880 iNaturalist records from Yosemite with open licenses.',
      'The one-line notes on 260 species are general field-guide knowledge. They are not measurements made here.',
      'Mammal map: museum specimens and photo sightings shared through GBIF, counted in squares of 1 km. Many are licensed for noncommercial use. Heights come from those records, Grinnell and Storer, the resurveys, park studies and California Fish and Wildlife.',
      'Fish and frog map: water from the USGS National Hydrography Dataset. Common animals and trout are records shared through GBIF, counted in squares of 1 km, many licensed for noncommercial use. No site of a protected frog, toad or turtle is shown or stored.',
      'Birds: National Park Service landbird counts, Sierra Nevada Network, 2011 to 2024.',
      'Frogs: USGS records of one Yosemite meadow, 2003 to 2022.',
      'Animal ranges then and now: Grinnell and Storer 1924, and the later resurveys by Moritz and others.',
      'Results of the field season of 2025: “Yosemite Science”, annual review of research, volume 1, 2026. We checked its statements against public sources where we could.',
    ],
  ],
  [
    'People and history',
    [
      'Climbing times: lists kept by climbers.',
      'Climbing photographs: Tom Frost and others, from Wikimedia Commons and Flickr, under Creative Commons licenses, and the National Park Service, free of rights. They were made smaller for this handbook. The Climbing page names the maker, the license and the original of each one.',
      'Maps of the 1890s: USGS Historical Topographic Map Collection.',
      'Paintings, photographs and stereo cards: Smithsonian museums, released free of rights.',
      'The photograph of the Firefall: “Firefall - The real one!” by Cliff Stone, 1962, from Flickr, under a Creative Commons license that allows no changes (CC BY-ND 2.0). It is shown as it was published.',
      'Photographs from old books, John Muir’s drawings of 1869 and pictures from the Sierra Club Bulletin (1904 to 1920): Biodiversity Heritage Library, free of rights.',
      'Laws, letters and reports: Congress, the National Archives, the National Park Service, and Linda Greene’s history of the park (1987).',
      'Borders of the park: drawn for this handbook from the words of each law and from the public land survey. Outline of the United States: US Census Bureau, prepared by the us-atlas project (ISC license).',
      'Names, ranger notes and quotations: historic books about Yosemite, Yosemite Nature Notes (1922 to 1980 in this handbook) and Yosemite magazine.',
      'Visitors: National Park Service visitor statistics. Counts before 1979 come from a public list that somebody else compiled.',
      'Roads and rivers: USGS National Map.',
      'The Old Village: Ansel Hall’s map of 1920, free of rights. Today’s houses, paths and river: OpenStreetMap contributors, through the Overture Maps Foundation (Open Database License).',
      'The cliffs over the Old Village, at Glacier Point and around Horsetail Fall: USGS 3D Elevation Program, from an elevation grid and the laser scan of 2019.',
      'Methods for programs: guides and training papers for naturalists. We used only what a public source also says.',
    ],
  ],
];
export function about(p, band) {
  const top = H('div', { class: 'wtop' }, p);
  H('h1', {}, top, 'About this handbook');
  para(
    top,
    `This is a reference book about Yosemite for anyone who needs a fact, and for the people who explain the park to others. It holds ${fmt(LIST.length)} facts with their sources, on ${STORY.length} subjects. It works without the internet.`,
    'lede',
  );
  const w = H('div', { class: 'cols about' }, p),
    part = title => section(w, title);

  const how = part('How every page works');
  const steps = H('ol', {}, how);
  [
    'At the top: what the subject is, a few quick numbers, and pictures and maps that you can move and change.',
    'Below: all the facts, then questions that people ask, common mistakes, old quotations and the sources.',
    'At the bottom, in the colored band: tips for programs and classes.',
  ].forEach(t => H('li', {}, steps, t));
  para(
    how,
    'Press “Keep” under a fact to put it on your own list. The Search button looks through everything at once.',
  );

  const sure = part('How sure we are');
  para(sure, 'Every subject page has a list that says how solid its facts are. These are the words that we use.');
  const u = H('ul', {}, sure);
  [
    ['Strong or published', 'a direct count, an agency source or a reviewed study says so.'],
    ['Probable', 'the evidence points this way, and there is still room to be wrong.'],
    [
      'Preliminary',
      'we worked it out from public data for this project. Nobody outside has checked it. Say so if you use it.',
    ],
    ['Simulated or made up', 'a drawing or a game that shows how something works. The picture says so.'],
  ].forEach(([a, b]) => {
    const l = H('li', {}, u);
    H('b', {}, l, a + ': ');
    l.append(b);
  });
  const both = para(sure, 'Good sources do not always agree. ');
  H('button', { type: 'button', class: 'plain' }, both, 'See where they differ, and what we use.').addEventListener(
    'click',
    () => A.go('numbers.tables'),
  );

  const made = part('Who made it');
  para(
    made,
    'It was made from public data, published studies, official park pages, historic books and this project’s own library. It is not an official publication of the National Park Service or of any other organization. This is the third version, December 2026. Older books have a similar name. One of our sources is the “Handbook of Yosemite National Park” that Ansel Hall edited in 1921.',
  );

  const out = part('Left out on purpose');
  para(
    out,
    'Nests of falcons, eagles and owls, and the places where frogs, bighorn sheep, red foxes and rare plants live, are not on any map here. Their locations are not hidden in the file either.',
  );
  para(
    out,
    'Village sites and other places that belong to Native history are not mapped, and sacred stories are not retold. The map of the march of 1851 shows only routes that historians have published.',
  );

  para(
    part('Native history'),
    'This handbook uses published history, park pages, and words that tribal members have chosen to say in public. It names the seven associated tribes as they are today. Older books often write about Native people as if they were gone. They are not. For their history, ask them first. No tribe has reviewed this handbook yet.',
  );

  para(
    part('What the records of plants and animals can tell you'),
    'They show where people looked and what they liked to photograph. We use them to say where and when something is seen. We never use them to say that it is increasing or declining.',
  );

  const data = part('Where the data came from');
  para(data, 'The source of each fact stands under the fact. The maps, charts and pictures were made from these:');
  DATA.forEach(([t, L]) => {
    const d = H('details', {}, data);
    H('summary', {}, d, t);
    const l = H('ul', {}, d);
    L.forEach(x => H('li', {}, l, x));
  });
  const d = H('details', {}, data);
  H('summary', {}, d, 'Photographers');
  para(
    d,
    'Photographs of living things come from iNaturalist and were made smaller for this handbook. The ones on the species cards were also cut to a square. Each is in the public domain (CC0) or under a Creative Commons Attribution 4.0 license. The credit for each picture stands beside it. Thank you to:',
  );
  const by = [
    ...new Set([
      ...Object.values(LZ('pics').hero).map(x => x.by),
      ...LZ('sp').sp.map(s => s.by),
      ...Object.values(LZ('field').p).map(x => x.by),
    ]),
  ].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
  para(d, by.join(', ') + '.');
  para(
    d,
    'For protected animals the credit leaves out where and when the picture was taken. Some were taken elsewhere in the West.',
  );
  const c = para(d, 'License: ');
  H(
    'a',
    { href: 'https://creativecommons.org/licenses/by/4.0/', target: '_blank', rel: 'noopener' },
    c,
    'Creative Commons Attribution 4.0',
  );

  const mem = part('What this computer remembers');
  para(
    mem,
    'Your theme, the facts that you kept, your notes, the pictures you have opened, your scores, your program and your pack are kept in this browser only. Nothing is sent anywhere. On a shared computer, clear them before you leave.',
  );
  btn(mem, 'Forget everything', b => {
    ['yg-seen', 'yg-ask', 'yg-news', 'yg-prog', 'yg-told', 'yg-know', 'yg-miss', 'yg-pack', 'yg-kept', 'yg-trivia'].forEach(k =>
      A.keep(k, null),
    );
    A.seen.clear();
    dispatchEvent(new Event('yg-forget'));
    b.textContent = 'Forgotten';
    b.disabled = true;
  });

  para(
    part('Found a mistake?'),
    'Please tell the person who gave you this file. Say which page and which fact, and what source you trust more. A handbook like this one is only as good as the people who correct it.',
  );
  const n = H('nav', { class: 'pn', 'aria-label': 'Other pages' }, p);
  btn(n, 'Go to the front page', () => A.go('home'));
  btn(n, `Start with the first subject: ${ALL[0].nav}`, () => A.go(ALL[0].id), true);
  tips(band, { nav: 'This handbook', tips: ABOUT.tips });
}
