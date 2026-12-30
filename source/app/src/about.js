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
      'Film “How Yosemite formed”: Created for this handbook in Blender. Today’s land comes from AWS Terrain Tiles, the 2019 USGS lidar scan, and Sentinel-2 imagery from July 6, 2025 (contains modified Copernicus Sentinel data). Earlier landscapes and everything underground are drawings based on the studies cited on that page.',
      '3D renderings on the front page and the Ice and Rock pages: Created for this handbook in Blender from the datasets above. Ground colors on the front page and beneath the ice come from a Copernicus Sentinel-2 image from July 6, 2025.',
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
    'Visuals built from government data',
    [
      'Lightning: NOAA and NASA GOES-17 and GOES-18 satellites. Satellites detect most flashes, not all, and locate each within several miles. Subsequent fires: National Interagency Fire Center.',
      'Smoke: NOAA High-Resolution Rapid Refresh (HRRR) weather model. Smoke levels are modeled, not directly measured.',
      'Dome Fire: Burn severity is this project’s own calculation from Copernicus Sentinel-2 imagery from October 2025 and October 2026. It is not the official severity map. The view is a 3D rendering.',
      'Burn severity, 1984 to 2023: Monitoring Trends in Burn Severity, a program of the US Geological Survey and the USDA Forest Service. The maps leave out most fires smaller than about 1,000 acres. Matching each burned square to a fire and all totals for the park are this project’s own work.',
      'Earthquakes: Northern California Earthquake Data Center (NCEDC, 2014), UC Berkeley Seismological Laboratory, doi:10.7932/NCEDC.',
      'Merced River flow from tree rings, 900 to 2012: University of Arizona for the California Department of Water Resources.',
      'Ground temperature: This project’s own calculation from NASA and USGS Landsat 8 imagery from August 30, 2021. It is not corrected for atmospheric effects.',
      'Temperature since 1895: NOAA nClimGrid. Climate projections: Average of the LOCA2 climate models for California, via Cal-Adapt. Yosemite Valley below is a 3D rendering built from the 2019 USGS lidar scan, Sentinel-2 imagery, and the canopy height map.',
      'City lights: NOAA VIIRS satellite imagery from October 2024, via the World Bank’s Light Every Night.',
      'Ten forests: USGS 3D Elevation Program airborne lidar, October 2019 and June 2022. Which points belong to which tree, and how many trees stand in each block, are this project’s own estimates.',
      'El Capitan: Corbett, Collins, and Helfrich (2025), USGS data release, doi:10.5066/P1YT5RK3. About one point in 30 was kept, and the points were joined into a surface.',
      'Campers’ home ZIP codes: Recreation.gov. Reservations with a Yosemite Valley ZIP code are excluded because most were probably made by staff at the desk. ZIP codes with fewer than five reservations are not shown.',
      'Recorded sounds: National Park Service, public domain. Of the 24 recordings, 11 were made in Yosemite and most others in national parks of the West.',
      'Natural and human sound levels: National Park Service Natural Sounds and Night Skies Division. Sound levels are modeled, not directly measured.',
      'Deer migrations: California Department of Fish and Wildlife (2022), “Migration Routes of Mule Deer in the Jawbone Ridge Herd in California,” USGS data release, doi:10.5066/P9TKA3L8 (CC BY 4.0). Routes were simplified, and all years were placed on one calendar.',
      'Two winters: Trujillo, Hedrick, and Marks (2025), US Department of Agriculture, doi:10.15482/USDA.ADC/29403614.v1, from Airborne Snow Observatory flights. Snow courses weighed by hand: California Cooperative Snow Surveys.',
    ],
  ],
  [
    'The park’s own maps',
    [
      'Yosemite National Park GIS public map data, copied December 23, 2026: floodplains, buildings, roads, springs, camping and campfire regulations, and waterbodies from the 2019 lidar scan. The park provides these data as is, without warranty.',
      'Rockfalls and hazard line: National Park Service, Yosemite National Park, and US Geological Survey.',
      'Vegetation maps of 1937 and 1997: National Park Service, Yosemite National Park, Vegetation and Restoration Branch, Resources Management and Science Division. The 1937 map builds on the survey by A. E. Wieslander, US Forest Service.',
      'Yosemite Valley from above Eagle Peak: Rendered in Blender for this handbook from the park’s lidar scan, GIS data, and Sentinel-2 imagery (contains modified Copernicus Sentinel data).',
      'Deliberately omitted: Nest sites and viewsheds of falcons and eagles, springs located in 2022, and all data the park excludes from its public maps.',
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
      'Life in a meadow: National Park Service wetland monitoring in the Sierra Nevada, 2014 to 2022, public domain (doi:10.57830/2321627). Counts are this project’s own. Meadows appear only by type and rounded elevation. The scenes are 3D renderings made for this handbook in Blender.',
    ],
  ],
  [
    'Plants and animals',
    [
      'Plant ranges: Museum specimens and iNaturalist observations shared through GBIF. Many records carry noncommercial licenses.',
      'Out this month, Train your eye, and wildlife photographs: 79,880 openly licensed iNaturalist observations from Yosemite.',
      'One-line species notes for 260 species reflect general field-guide knowledge, not measurements taken in Yosemite.',
      'Tree of life: names and relationships follow the taxonomy of iNaturalist as of December 27, 2026. Scientists still revise parts of it. A few ranks between the main seven are left out. The species without a card are those with an openly licensed photograph from inside the park in the iNaturalist Open Dataset of that day. Of these, 1,993 have a confirmed sighting, and 1,105 are marked as not confirmed. Another 166 species are left out, because iNaturalist gives their place too vaguely to tell whether they were inside the park. Plants and animals marked as planted or kept are left out too. Common names: iNaturalist.',
      'Sightings maps on the species cards: research-grade observations from the iNaturalist Open Dataset, November 2026, counted in squares of 200 m, or of 1 km for animals that people collect. Many photographs behind them are licensed for noncommercial use. Locations that iNaturalist blurs are left out. No sighting of a protected or rare species is shown or stored.',
      'Mammal map: Museum specimens and photographic sightings shared through GBIF, tallied in 1 km grid squares. Many carry noncommercial licenses. Elevation ranges draw on those records, Grinnell and Storer, later resurveys, park studies, and the California Department of Fish and Wildlife.',
      'Fish and frog map: Waterways from the USGS National Hydrography Dataset. Common species and trout come from GBIF records tallied in 1 km grid squares, many with noncommercial licenses. No locations of protected frogs, toads, or turtles are displayed or stored.',
      'Weeds of 1998 and 1999: Gerlach and others (2003), US Geological Survey Open-File Report 02-170, with the tables of that survey and the log of weeds removed in 1998 (USGS and National Park Service). Names of plants follow the survey, and some have changed since. The names of the crews are left out.',
      'Photographs beside the weed map: iNaturalist Open Dataset, CC0 or CC BY 4.0, cropped and resized. Each one names its photographer and links to its original. Most were taken outside Yosemite.',
      'Weed seeds on a sock, and the meadow of weeds removed in 1998: 3D renderings created for this handbook in Blender from published measurements. The Valley behind the meadow is built from the 2019 USGS lidar scan, Sentinel-2 imagery (contains modified Copernicus Sentinel data), and the canopy height map of Meta and the World Resources Institute.',
      'Birds: National Park Service landbird counts, Sierra Nevada Network, 2011 to 2024.',
      'Roadside birds: North American Breeding Bird Survey Dataset 1966–2025, US Geological Survey (Ziolkowski and others 2026), with thanks to the volunteers who counted. Averages and comparisons are this project’s own work. Route lines: California Department of Fish and Wildlife, USGS Patuxent Wildlife Research Center, and OpenStreetMap contributors via the Overture Maps Foundation. Road strips: Landsat and Copernicus Sentinel-2 images.',
      'Frogs: USGS monitoring records from one Yosemite meadow, 2003 to 2022.',
      'Prey of the great gray owl: National Park Service survey by Jessica Blois, University of California, Merced, 2023 and 2024, public domain. The hours, the visits, and the count of 3,909 photos are this project’s calculation from its photo records. The meadows are not named, to protect the owls.',
      'The owl’s menu and the vole meadow: 3D renderings created for this handbook in Blender. Weights and lengths follow Grinnell and Storer (1924). Photograph of a vole at a bait block: NPS / Jessica Blois.',
      'Historical and modern animal ranges: Grinnell and Storer (1924) and the later resurveys led by Craig Moritz and colleagues.',
      '2025 field season findings: “Yosemite Science,” annual review of research, volume 1, 2026. Statements were checked against public sources where available.',
    ],
  ],
  [
    'People and history',
    [
      'Climbing times: Records maintained by the climbing community.',
      'Climbing photographs: Tom Frost and other photographers via Wikimedia Commons and Flickr under Creative Commons licenses, and public-domain images from the National Park Service. Images were resized for this handbook. The Climbing page lists the photographer, license, and source for each image.',
      'Styles of climbing: 3D renderings created for this handbook in Blender. The climbers are made-up figures shaped from the MakeHuman body (CC0). The Valley behind them is built from the 2019 USGS lidar scan, Sentinel-2 imagery (contains modified Copernicus Sentinel data), and the canopy height map.',
      'Photo archive: NPGallery, the digital archive of the National Park Service, and nps.gov, public domain. Images were cropped, turned upright, and resized for this handbook. Each one names its photographer, where known, and links to its original.',
      'Stone bridges: Drawings, histories, and photographs by Brian C. Grogan from the Historic American Engineering Record, National Park Service, kept by the Library of Congress (no known restrictions). Older photographs: Yosemite National Park Archives through NPGallery, public domain. The drawings were fitted to the photographs, and the model of Stoneman Bridge was built from them, for this handbook.',
      '1890s maps: USGS Historical Topographic Map Collection.',
      'Paintings, photographs, and stereo cards: Smithsonian Institution museums, released into the public domain.',
      'Firefall photograph: “Firefall - The real one!” by Cliff Stone, 1962, via Flickr under a Creative Commons license that prohibits derivatives (CC BY-ND 2.0). Shown unaltered as published.',
      'Historic book photographs, John Muir’s 1869 drawings, and Sierra Club Bulletin illustrations (1904 to 1920): Biodiversity Heritage Library, public domain.',
      'Laws, letters, and reports: US Congress, the National Archives, the National Park Service, and Linda Wedel Greene’s historic resource study of Yosemite (1987).',
      'Park boundaries: Drawn for this handbook from the text of each enabling statute and the Public Land Survey System. US outline: US Census Bureau, prepared by the us-atlas project (ISC license).',
      'Place names, ranger notes, and quotations: Historic Yosemite books, Yosemite Nature Notes (1922 to 1980 in this handbook), and Yosemite magazine.',
      'Old field notes: Yosemite Nature Notes through the Yosemite Online Library, and books printed before 1931 by Joseph Grinnell and Tracy Storer, John Muir, William Brewer, Joseph LeConte, James Hutchings, J. Smeaton Chase, Mary Elizabeth Parsons, Harvey and Carlotta Hall, and others, through the Yosemite Online Library and the Biodiversity Heritage Library. Each note names its writer and links to the printed page. Spelling is as printed. A row of three periods shows where words are left out.',
      'Visitation: National Park Service visitor statistics. Counts before 1979 come from a separately compiled public record.',
      'Roads and rivers: USGS National Map.',
      'Old Village: Ansel Hall’s 1920 map, public domain. Modern buildings, trails, and river channels: OpenStreetMap contributors via the Overture Maps Foundation (Open Database License).',
      'Cliffs above Old Village, at Glacier Point, and around Horsetail Fall: USGS 3D Elevation Program elevation grid and 2019 lidar scan.',
      'Films: Yosemite Nature Notes, National Park Service. Many of them are credited to Yosemite Conservancy (CC BY-ND 4.0), and the Films page says which. “California’s Gold” with Huell Howser is a public television series. None of these films is stored in this handbook: the windows and their small pictures come from YouTube and nps.gov, and need the internet.',
      'Interpretive methods: Publicly available naturalist guides and training publications, cross-checked against public sources.',
    ],
  ],
];
// always the newest version on the download page of the GitHub repository
const ONE_FILE =
  'https://github.com/goehringcory-lang/Yosemite-Handbook/releases/latest/download/The_Yosemite_Handbook.html';
export function about(p, band) {
  const top = H('div', { class: 'wtop' }, p);
  H('h1', {}, top, 'About this handbook');
  const lede = para(
    top,
    `This reference handbook serves anyone seeking verified facts about Yosemite National Park and the rangers, educators, and guides who interpret the park for others. It gathers ${fmt(LIST.length)} sourced facts across ${STORY.length} subjects. It works without the internet.`,
    'lede',
  );
  // the website offers the handbook as one file
  if (location.protocol.startsWith('http')) {
    lede.append(' ');
    H('a', { href: ONE_FILE }, lede, 'Download the handbook as one file');
    lede.append('.');
  }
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
      ...Object.values(LZ('meadowpics').plants).map(x => x.by),
      ...Object.values(LZ('meadowpics').bugphotos).map(x => x.by),
      ...Object.values(LZ('weedpics')).map(x => x.by).filter(Boolean),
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
