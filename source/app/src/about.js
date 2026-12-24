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
    'The land',
    [
      'Rock: National Park Service digital geologic map of Yosemite National Park and vicinity.',
      'Ice: Extent of the last glaciation from the National Park Service and US Geological Survey (USGS) map SIM 3414. Ice thickness was estimated for this handbook.',
      'Rockfall: National Park Service rockfall database, 1857 to 2025.',
      'Elevation: AWS Terrain Tiles, built from the USGS 3D Elevation Program (3DEP) and other sources. The 3D park model is exaggerated vertically by about one-third so slopes read clearly.',
      'Laser scan of Yosemite Valley: USGS 3D Elevation Program lidar survey, flown in October 2019. Displayed at about 16 feet per grid square, covering Yosemite Valley only.',
      'Tree canopy heights: Meta and World Resources Institute canopy height map, derived from satellite imagery and verified against lidar scans.',
    ],
  ],
  [
    'From space',
    [
      'Summer satellite imagery, 1984 to 2026: NASA and USGS Landsat 5, 7, and 8, and European Copernicus Sentinel-2. Contains modified Copernicus Sentinel data.',
      'The vegetation index in “From space” is this project’s own calculation from that imagery. It has not been published.',
    ],
  ],
  [
    'The night sky',
    [
      'Stars: Positions, brightness, and distances from the Hipparcos satellite, prepared by the d3-celestial project (Olaf Frohn, BSD license) and the HYG database (David Nash, CC BY-SA 4.0).',
      'Sun, Moon, and planets: Calculated for this handbook using published astronomical formulas and verified against professional planetarium software.',
      'Skylines: Calculated from USGS elevation data (AWS Terrain Tiles) for five locations, without tree cover.',
    ],
  ],
  [
    'Weather, snow, water, and air',
    [
      'Weather: NOAA daily records for Yosemite Park Headquarters (since 1905) and Hetch Hetchy.',
      'Monthly normals: National Park Service averages from 1991 to 2020.',
      'Snow: California Data Exchange Center automated snow sensors (snow pillows).',
      'River: USGS stream gauge on the Merced River at Happy Isles. Figures for 2026 are provisional.',
      'Air quality: US Environmental Protection Agency monitors at Turtleback Dome.',
    ],
  ],
  [
    'Fire and trees',
    [
      'Fire: National Park Service fire history for Yosemite and CAL FIRE perimeters.',
      'Forest plots: USGS Sierra Nevada Forest Dynamics Plot Network.',
      'Trees and elevation ranges: National Park Service vegetation plots from 1988 to 1993 and from 1998 and 1999, plus the 1997 vegetation map interpreted from aerial photographs. Elevation ranges are this project’s own count.',
      'Mountain profile behind the elevation climb on the Trees page: Built from the USGS 3D Elevation Program elevation grid and colored using the 1997 vegetation map.',
      'Meadows: National Park Service vegetation map, 1997.',
    ],
  ],
  [
    'Plants and animals',
    [
      'Plant ranges: Museum specimens and iNaturalist observations shared through GBIF. Many records carry noncommercial licenses.',
      'Out this month, Train your eye, and wildlife photographs: 79,880 openly licensed iNaturalist observations from Yosemite.',
      'One-line species notes for 260 species reflect general field-guide knowledge, not measurements taken in Yosemite.',
      'Mammal map: Museum specimens and photographic sightings shared through GBIF, tallied in 1 km grid squares. Many carry noncommercial licenses. Elevation ranges draw on those records, Grinnell and Storer, later resurveys, park studies, and the California Department of Fish and Wildlife.',
      'Fish and frog map: Waterways from the USGS National Hydrography Dataset. Common species and trout come from GBIF records tallied in 1 km grid squares, many with noncommercial licenses. No locations of protected frogs, toads, or turtles are displayed or stored.',
      'Birds: National Park Service landbird counts, Sierra Nevada Network, 2011 to 2024.',
      'Frogs: USGS monitoring records from one Yosemite meadow, 2003 to 2022.',
      'Historical and modern animal ranges: Grinnell and Storer (1924) and the later resurveys led by Craig Moritz and colleagues.',
      '2025 field season findings: “Yosemite Science,” annual review of research, volume 1, 2026. Statements were checked against public sources where available.',
    ],
  ],
  [
    'People and history',
    [
      'Climbing times: Records maintained by the climbing community.',
      '1890s maps: USGS Historical Topographic Map Collection.',
      'Paintings, photographs, and stereo cards: Smithsonian Institution museums, released into the public domain.',
      'Firefall photograph: “Firefall - The real one!” by Cliff Stone, 1962, via Flickr under a Creative Commons license that prohibits derivatives (CC BY-ND 2.0). Shown unaltered as published.',
      'Historic book photographs, John Muir’s 1869 drawings, and Sierra Club Bulletin illustrations (1904 to 1920): Biodiversity Heritage Library, public domain.',
      'Laws, letters, and reports: US Congress, the National Archives, the National Park Service, and Linda Wedel Greene’s historic resource study of Yosemite (1987).',
      'Park boundaries: Drawn for this handbook from the text of each enabling statute and the Public Land Survey System. US outline: US Census Bureau, prepared by the us-atlas project (ISC license).',
      'Place names, ranger notes, and quotations: Historic Yosemite books, Yosemite Nature Notes (1922 to 1980 in this handbook), and Yosemite magazine.',
      'Visitation: National Park Service visitor statistics. Counts before 1979 come from a separately compiled public record.',
      'Roads and rivers: USGS National Map.',
      'Old Village: Ansel Hall’s 1920 map, public domain. Modern buildings, trails, and river channels: OpenStreetMap contributors via the Overture Maps Foundation (Open Database License).',
      'Cliffs above Old Village, at Glacier Point, and around Horsetail Fall: USGS 3D Elevation Program elevation grid and 2019 lidar scan.',
      'Interpretive methods: Publicly available naturalist guides and training publications, cross-checked against public sources.',
    ],
  ],
];
export function about(p, band) {
  const top = H('div', { class: 'wtop' }, p);
  H('h1', {}, top, 'About this handbook');
  para(
    top,
    `This reference handbook serves anyone seeking verified facts about Yosemite National Park and the rangers, educators, and guides who interpret the park for others. It gathers ${fmt(LIST.length)} sourced facts across ${STORY.length} subjects. It works without the internet.`,
    'lede',
  );
  const w = H('div', { class: 'cols about' }, p),
    part = title => section(w, title);

  const how = part('How every page works');
  const steps = H('ol', {}, how);
  [
    'At the top: a concise overview, key numbers at a glance, and interactive maps, charts, and diagrams.',
    'Below: sourced facts, visitor questions, common myths, historic quotations, and full source citations.',
    'At the bottom, in the shaded band: practical tips for interpretive programs and school groups.',
  ].forEach(t => H('li', {}, steps, t));
  para(
    how,
    'Select “Keep” beneath any fact to save it to your personal list. Use Search to scan every page at once.',
  );

  const sure = part('How sure we are');
  para(sure, 'Every subject page rates the strength of its evidence using four plain labels.');
  const u = H('ul', {}, sure);
  [
    ['Strong or published', 'Supported by a direct count, an agency publication, or a peer-reviewed study.'],
    ['Probable', 'Supported by solid evidence, while leaving room for revision as research continues.'],
    [
      'Preliminary',
      'Calculated from public data for this project and not yet externally reviewed. State this clearly if you cite it.',
    ],
    ['Simulated or made up', 'An illustration or interactive model showing how a process works, labeled directly on screen.'],
  ].forEach(([a, b]) => {
    const l = H('li', {}, u);
    H('b', {}, l, a + ': ');
    l.append(b);
  });
  const both = para(sure, 'Reliable sources do not always agree. ');
  H('button', { type: 'button', class: 'plain' }, both, 'See where they differ and which figures we use.').addEventListener(
    'click',
    () => A.go('numbers.tables'),
  );

  const made = part('Who made it');
  para(
    made,
    'This handbook draws on public datasets, peer-reviewed research, official park pages, historic books, and this project’s own library. It is not an official publication of the National Park Service or any other organization. This is the third version, December 2026. Earlier books share a similar title, including Ansel Hall’s 1921 “Handbook of Yosemite National Park,” which serves as one of our historic sources.',
  );

  const out = part('Left out on purpose');
  para(
    out,
    'To protect wildlife and fragile habitats, no map in this handbook shows nesting sites of falcons, eagles, or owls, or exact locations of sensitive frogs, Sierra Nevada bighorn sheep, red foxes, or rare plants. Those coordinates are excluded from the underlying data files as well.',
  );
  para(
    out,
    'Native American village sites and sensitive cultural places are not mapped, and sacred stories are not retold. The map of the 1851 Mariposa Battalion march displays only routes already published by historians.',
  );

  para(
    part('Native history'),
    'This handbook draws on published history, official park pages, and public statements shared by Tribal members. It names Yosemite’s seven traditionally associated Tribes as the living, sovereign peoples they are today. Older books often wrote about Native American people in the past tense, as if they were gone. They are not. For their history and perspectives, turn to the Tribes directly. No Tribe has reviewed this handbook yet.',
  );

  para(
    part('What plant and animal observations show'),
    'Community observations record where people looked and which species they photographed. We use these records to show where and when species are commonly observed, never to claim that a population is increasing or declining.',
  );

  const data = part('Where the data came from');
  para(data, 'Every fact cites its source directly underneath. Maps, charts, and visuals draw on these collections:');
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
    'Wildlife and plant photographs come from iNaturalist and were resized for offline use; species-card thumbnails were cropped square. Every image is in the public domain (CC0) or licensed under Creative Commons Attribution 4.0, with photographer credits displayed alongside each image. Thank you to:',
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
    'Credits for sensitive species omit the date and location of each photograph. Some images were taken elsewhere in the American West.',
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
    'Your display theme, kept facts, notes, viewed visuals, quiz scores, custom program, and pack list stay in this browser alone. Nothing leaves your device. On a shared computer, clear your saved data before you leave.',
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
    'Please tell the person who gave you this file. Note the page, the specific fact, and the source you trust more. A reference handbook stays accurate only when its readers help correct it.',
  );
  const n = H('nav', { class: 'pn', 'aria-label': 'Other pages' }, p);
  btn(n, 'Go to the front page', () => A.go('home'));
  btn(n, `Start with the first subject: ${ALL[0].nav}`, () => A.go(ALL[0].id), true);
  tips(band, { nav: 'This handbook', tips: ABOUT.tips });
}
