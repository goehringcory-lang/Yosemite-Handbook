// The Yosemite Nature Notes films of the National Park Service, and a few others.
// One entry for each film:
//   id     its address: films.half-dome
//   n      number of the episode, or null for a special
//   t, w   title, and one or two sentences about it
//   yt     its id on YouTube, from the park's own channel (youtube.com/@YosemiteNPS)
//   nps    its page on nps.gov (the id at the end of the address)
//   mp4    the film itself on nps.gov. The handbook plays this one when it is opened as a file, where YouTube refuses to play
//   min    length, minutes:seconds
//   also   another place to watch it: name, address
//   by     credit, where the page on nps.gov names somebody
//   g      group on the Films page
//   on     the pages that show it. A page that no longer exists is skipped
const YC = 'Yosemite Conservancy, CC BY-ND 4.0',
  OLD = 'legacy/yose/',
  NEW = 'audiovideo/';

export const GROUPS = [
  ['rock', 'Rock and ice'],
  ['water', 'Rivers and waterfalls'],
  ['winter', 'Winter'],
  ['plants', 'Trees and flowers'],
  ['animals', 'Animals'],
  ['night', 'Night and sound'],
  ['people', 'People and the park'],
];

const LIST = [
  { id: 'half-dome', n: 4, t: 'Half Dome', g: 'rock', on: 'rock', yt: 'ihNpkUp5JdM', min: '9:35', by: YC,
    nps: '051093FC-1DD8-B71B-0B74ACB25621F9E5', mp4: OLD + '051093FC-1DD8-B71B-0B74ACB25621F9E5/yose-YosemiteNatureNotes-4-HalfDome_1280x720.mp4',
    w: 'The park’s best-known landmark, and the hikers who climb to its summit each year.' },
  { id: 'granite', n: 20, t: 'Granite', g: 'rock', on: 'rock making', yt: 'Y5RQp77uVPA', min: '7:11', by: YC,
    nps: 'CE3ADF13-1DD8-B71B-0B77F86729E2A7AB', mp4: OLD + 'CE3ADF13-1DD8-B71B-0B77F86729E2A7AB/yose-ynn20-granite1_1280x720.mp4',
    w: 'The rock behind the cliffs and domes of Yosemite.' },
  { id: 'rock-fall', n: 10, t: 'Rock Fall', g: 'rock', on: 'rockfall', yt: 'H0YhlqP1BgE', min: '8:30',
    nps: 'FD5E8943-046C-4A2E-857ADD5C1E8B71AF', mp4: NEW + '074a2f61-ed20-4273-99b8-66eab39f8aa4720p.mp4',
    w: 'Rockfall has shaped Yosemite Valley since the glaciers retreated. Park geologists study it to help protect visitors.' },
  { id: 'glaciers', n: 12, t: 'Glaciers', g: 'rock', on: 'ice', yt: 'mgnzSTY5zRg', min: '8:34', by: YC,
    nps: '025615A1-1DD8-B71B-0B94871F3814C7E3', mp4: OLD + '025615A1-1DD8-B71B-0B94871F3814C7E3/yose-ynn12-glaciers_1280x720.mp4',
    w: 'Ice carved much of this landscape. This 2010 film visits the glaciers that remained near the highest peaks.' },
  { id: 'sky-islands', n: 16, t: 'Sky Islands', g: 'rock', on: 'ice plants', yt: 'yneADYBWRvs', min: '6:39', by: YC,
    nps: 'D2D0E56A-1DD8-B71B-0B8D0235F2178FC2', mp4: OLD + 'D2D0E56A-1DD8-B71B-0B8D0235F2178FC2/yose-ynn16-skyislands1_854x480.mp4',
    w: 'High, flat plateaus above the reach of the glaciers, and the plants that live there.' },

  { id: 'yosemite-falls', n: 2, t: 'Yosemite Falls', g: 'water', on: 'rivers', yt: '2mSNY3TdDZ4', min: '9:32', by: YC,
    nps: '060F9A73-1DD8-B71B-0B0C07948EF0A817', mp4: OLD + '060F9A73-1DD8-B71B-0B0C07948EF0A817/yose-YosemiteNatureNotes-2-YosemiteFalls_1280x720.mp4',
    w: 'One waterfall through the seasons, from the spring roar to the silence of late summer.' },
  { id: 'horsetail-fall', n: 14, t: 'Horsetail Fall', g: 'water', on: 'firefall rivers', yt: 'oyoa-QfeGho', min: '8:12', by: YC,
    nps: '01DF6014-1DD8-B71B-0B1A4A8C6F650A51', mp4: OLD + '01DF6014-1DD8-B71B-0B1A4A8C6F650A51/yose-ynn14-horsetailfall1_854x480.mp4',
    w: 'A small seasonal waterfall on the eastern edge of El Capitan glows orange at sunset for about two weeks in February.' },
  { id: 'frazil-ice', n: 9, t: 'Frazil Ice', g: 'water', on: 'rivers', yt: '9V9p4mFEYXc', min: '7:39', by: YC,
    nps: '02C7187C-1DD8-B71B-0BEC396B2D997904', mp4: OLD + '02C7187C-1DD8-B71B-0BEC396B2D997904/yose-YosemiteNatureNotes-9-FrazilIce_1280x720.mp4',
    w: 'In March and April, slushy ice can flow down the creeks below the waterfalls of Yosemite Valley.' },
  { id: 'tuolumne-river', n: 7, t: 'Tuolumne River', g: 'water', on: 'rivers hetch', yt: '80CulKuksHc', min: '8:18',
    nps: 'FD636EB3-B959-08A0-AF94B22E4BCCF673', mp4: OLD + 'FD636EB3-B959-08A0-AF94B22E4BCCF673/yose-ynn7-tuolumneriver_854x480.mp4',
    w: 'Follow the river from its headwaters through Tuolumne Meadows and the Grand Canyon of the Tuolumne.' },
  { id: 'water', n: 18, t: 'Water', g: 'water', on: 'rivers hetch', yt: 'IWrUh3phnBc', min: '6:31', by: YC,
    nps: 'D1A8A8F9-1DD8-B71B-0B9E4E9D0112734C', mp4: OLD + 'D1A8A8F9-1DD8-B71B-0B9E4E9D0112734C/yose-YosemiteNatureNotes-18-Water_1280x720.mp4',
    w: 'The Merced and Tuolumne rivers and the Sierra Nevada snowpack, and all that depends on them.' },

  { id: 'snow', n: 5, t: 'Snow', g: 'winter', on: 'snow', yt: 'BrWp4iFl29g', min: '8:34',
    nps: '0053D6D4-9232-5CD7-0A089C57CD38086A', mp4: OLD + '0053D6D4-9232-5CD7-0A089C57CD38086A/yose-ynn5-snow_854x480.mp4',
    w: 'Snow shapes the ecology and the water supply of Yosemite, and changes how the whole landscape looks.' },
  { id: 'snow-line', n: 8, t: 'Snow Line', g: 'winter', on: 'climate snow', yt: '4lxWNsWYSyo', min: '8:44',
    nps: 'FC5616AD-0931-0E07-7B5A6385221A26FF', mp4: OLD + 'FC5616AD-0931-0E07-7B5A6385221A26FF/yose-ynn8-snowline_854x480.mp4',
    w: 'The elevation where rain turns to snow shifts with every storm. A meteorologist and park scientists follow it.' },
  { id: 'winter-in-tuolumne-meadows', n: 37, t: 'Winter in Tuolumne Meadows', g: 'winter', on: 'snow rangers', yt: 'tXAL7fPDaJE', min: '10:59',
    nps: 'EBEA9825-B4CE-4F1F-9E5C-D4B1579ED342', mp4: NEW + '2b80bf0a-8196-4cf2-a56b-b365f0b20173720p.mp4',
    w: 'Winter rangers patrol the snow-covered meadows and survey the snow.' },
  { id: 'ski-yosemite', n: 28, t: 'Ski Yosemite', g: 'winter', on: 'people snow', yt: 'WmrrsBdNY2E', min: '7:53',
    nps: '9C179296-1DD8-B71B-0B442F677FB0BA9E', mp4: OLD + '9C179296-1DD8-B71B-0B442F677FB0BA9E/yose-SkiYosemite-YosemiteNatureNotes-Episode28_1280x720.mp4',
    w: 'Yosemite’s ski traditions, from the ski area to the backcountry huts.' },

  { id: 'wildflowers', n: 1, t: 'Wildflowers', g: 'plants', on: 'plants', yt: 'HFpvV7ZjvYA', min: '9:23', by: YC,
    nps: '074DA3DE-1DD8-B71B-0BF88E970DC6B51C', mp4: OLD + '074DA3DE-1DD8-B71B-0BF88E970DC6B51C/yose-YosemiteNatureNotes-1-Wildflowers_1280x720.mp4',
    w: 'Hundreds of kinds of flowers bloom across the park’s elevations. Meet some of them, and the people who studied them.' },
  { id: 'meadows', n: 33, t: 'Meadows', g: 'plants', on: 'plants links', yt: 'hFpWxrQOyPQ', min: '7:26',
    nps: 'B959A382-BBD7-DCAF-B531583F8544E8A2', mp4: OLD + 'B959A382-BBD7-DCAF-B531583F8544E8A2/yose-YNN33Meadowsh26416mbps_1280x720.mp4',
    w: 'Meadows cover a small share of the park and support a wide range of its species.' },
  { id: 'fire-followers', n: 31, t: 'Fire Followers', g: 'plants', on: 'fire plants', yt: 'bn0iDXBp-E0', min: '5:40',
    nps: '30E162BF-1DD8-B71B-0B693690B59C2198', mp4: OLD + '30E162BF-1DD8-B71B-0B693690B59C2198/yose-YNN31FireFollowersFINAL_1280x720.mp4',
    w: 'Some wildflowers bloom after a fire, then fade until the next one.' },
  { id: 'big-trees', n: 11, t: 'Big Trees', g: 'plants', on: 'forest sequoia', yt: 'GBiHAGYJXVQ', min: '8:09',
    nps: 'FD0B655A-E78B-0323-19A9209D1C5A5A48',
    w: 'The forests of Yosemite, and the giant sequoias that grow in its mountain climate.' },
  { id: 'giant-sequoias', n: 34, t: 'Giant Sequoias', g: 'plants', on: 'sequoia seq_future', yt: 'dVx4XdT7qrk', min: '8:55',
    nps: '794A4AB1-8821-4FC7-9ED0-E1F3F98E408F', mp4: NEW + '9157aab7-7aa1-4a69-9bd9-8fd00c1b5ca3720p.mp4',
    w: 'A changing climate and past forest management threaten giant sequoias. Research looks for ways to help them thrive.' },
  { id: 'black-oaks', n: 17, t: 'Black Oaks', g: 'plants', on: 'oak forest', yt: '2SbAvYUVsus', min: '7:43', by: YC,
    nps: 'D240CD2A-1DD8-B71B-0B0A748CC63929F2', mp4: OLD + 'D240CD2A-1DD8-B71B-0B0A748CC63929F2/yose-ynn17-blackoaks1_854x480.mp4',
    w: 'The oaks of Yosemite Valley and the acorns they bear.' },
  { id: 'snow-plants', n: 21, t: 'Snow Plants', g: 'plants', on: 'snowplant', yt: 'kSBqmAdR1tg', min: '7:24',
    nps: 'CC55BDB1-1DD8-B71B-0B6DCF3F649E6A95',
    w: 'A bright red plant of spring that depends on fungi and on the trees around it.' },
  { id: 'mystery-trees', n: 36, t: 'Mystery Trees in Tenaya Lake', g: 'plants', on: 'climate forest', yt: 'JUIKeoefUpw', min: '7:26',
    nps: '27EB9CA5-2697-4CD8-AFD8-2F93B750A2C7', mp4: NEW + '883fc082-65f9-4873-b63d-7d726c0cbbd4720p.mp4',
    w: 'Old trees rise from the surface of Tenaya Lake. They hold clues to droughts of the past.' },

  { id: 'black-bears', n: 26, t: 'Black Bears', g: 'animals', on: 'bear mammals', yt: 'ijIePq9gGfo', min: '9:06', by: YC,
    nps: 'C9F11116-1DD8-B71B-0BD76D636EA05822', mp4: OLD + 'C9F11116-1DD8-B71B-0BD76D636EA05822/yose-ynn26-blackbears1_1280x720.mp4',
    w: 'The black bears of Yosemite, and how people and bears live side by side.' },
  { id: 'california-grizzly', n: 30, t: 'California Grizzly', g: 'animals', on: 'bear mammals', yt: 'L-H93WQKRNU', min: '6:31', by: YC,
    nps: '587443BA-1DD8-B71B-0BA9F830CE167295', mp4: OLD + '587443BA-1DD8-B71B-0BA9F830CE167295/yose-YNN30CAGRIZMASTER_1280x720.mp4',
    w: 'Grizzly bears once lived in Yosemite. This is the story of how they vanished from California.' },
  { id: 'bighorn-sheep', n: 27, t: 'Bighorn Sheep', g: 'animals', on: 'bighorn mammals', yt: 'qCf47SrgDss', min: '8:58', by: YC,
    nps: '9C88ABB3-1DD8-B71B-0BA0B67F3AB4BBBE', mp4: OLD + '9C88ABB3-1DD8-B71B-0BA0B67F3AB4BBBE/yose-BighornSheep-YosemiteNatureNotes-Episode27_1280x720.mp4',
    w: 'The return of Sierra Nevada bighorn sheep to the high country of the park.' },
  { id: 'to-find-a-fisher', n: 35, t: 'To Find a Fisher', g: 'animals', on: 'fisher mammals', yt: 'H6WcorECb0k', min: '7:37',
    nps: 'C1CABF3F-2B12-4B8E-B24E-FDEC42758EA5', mp4: NEW + '38cb01ff-0d6c-41c1-aff1-c2beb31f70a0720p.mp4',
    w: 'Biologists study and protect a rare forest hunter that faces the threat of wildfire.' },
  { id: 'birdsongs', n: 23, t: 'Birdsongs', g: 'animals', on: 'birds air', yt: 'CWB5sm02OYI', min: '6:23', by: YC,
    nps: 'C87D7447-1DD8-B71B-0B82603B8150C783', mp4: OLD + 'C87D7447-1DD8-B71B-0B82603B8150C783/yose-ynn23-birdsongs1_1280x720.mp4',
    w: 'Listen to the birds that give each part of the park its own sound.' },
  { id: 'yellow-legged-frogs', n: 32, t: 'Mountain Yellow-Legged Frogs', g: 'animals', on: 'frog water', yt: 'JblxFD6kxKM', min: '7:33',
    nps: 'E6560152-F182-C3C3-42C353F076EE9954', mp4: OLD + 'E6560152-F182-C3C3-42C353F076EE9954/yose-YNN32MYLFFINAL_1280x720.mp4',
    w: 'The decline of an endangered frog, and the work to bring it back to Yosemite’s lakes.' },
  { id: 'yosemite-toad', n: 38, t: 'The Yosemite Toad', g: 'animals', on: 'water', yt: 'FD9MKkVs7rQ', min: '9:43',
    nps: 'AB245400-C913-4EA1-AE2A-A4B82DDD37F3', mp4: NEW + 'f4fa7c3e-23f6-489f-819d-bb7938aba75f720p.mp4',
    w: 'A toad of the high country that lives only in the Sierra Nevada. Hear the males trill as the snow melts.' },
  { id: 'monarchs-milkweed', n: 24, t: 'Monarchs and Milkweed', g: 'animals', on: 'small plants', yt: 'V3jpu2th34o', min: '7:48', by: YC,
    nps: 'CCB2A1FA-1DD8-B71B-0B4D7C760D421504', mp4: OLD + 'CCB2A1FA-1DD8-B71B-0B4D7C760D421504/yose-ynn24-monarchsandmilkweed1_1280x720.mp4',
    w: 'Monarch butterflies cannot survive without milkweed. See who else depends on it.' },

  { id: 'night-skies', n: 19, t: 'Night Skies', g: 'night', on: 'night', yt: 'ZhgR3zVfo-0', min: '7:52', by: YC,
    nps: 'CFC7487A-1DD8-B71B-0B2096D9A0182056', mp4: OLD + 'CFC7487A-1DD8-B71B-0B2096D9A0182056/yose-ynn19-nightskies_1280x720.mp4',
    w: 'Yosemite keeps some of the darkest skies in the country.' },
  { id: 'moonbows', n: 15, t: 'Moonbows', g: 'night', on: 'night rivers', yt: 'W6KMnPzZ0Eo', min: '6:58', by: YC,
    nps: '00F82050-1DD8-B71B-0BCF47E5B73E1FDA', mp4: OLD + '00F82050-1DD8-B71B-0BCF47E5B73E1FDA/yose-YosemiteNatureNotes-15-Moonbows_1280x720.mp4',
    w: 'Under the full moons of spring and early summer, the spray of the waterfalls can hold a rainbow at night.' },
  { id: 'soundscapes', n: 29, t: 'Soundscapes', g: 'night', on: 'air', yt: '9X5JfGI0hr0', min: '6:37', by: YC,
    nps: '2A76AC68-1DD8-B71B-0BFB8507F926347A', mp4: OLD + '2A76AC68-1DD8-B71B-0BFB8507F926347A/yose-ynn29-soundscapes1_1280x720.mp4',
    w: 'Natural sound is something the park protects. Take a moment to listen.' },

  { id: 'wilderness', n: 3, t: 'Wilderness', g: 'people', on: 'park', yt: 'hKyfyYDgxeA', min: '8:56',
    nps: 'FDAEDE4E-B9BA-89EB-8BB4900C748C40FC', mp4: OLD + 'FDAEDE4E-B9BA-89EB-8BB4900C748C40FC/yose-YosemiteNatureNotes-3-Wilderness_1280x720.mp4',
    w: 'Beyond the roads lies most of Yosemite. See what draws people into its wilderness.' },
  { id: 'maps', n: 6, t: 'Maps', g: 'people', on: 'oldmap names', yt: 'h_U4Vwawkc0', min: '9:29',
    nps: 'FD6B41E0-04CC-5984-0410D04A3F4B090D', mp4: OLD + 'FD6B41E0-04CC-5984-0410D04A3F4B090D/yose-YosemiteNatureNotes-6-Maps_1280x720.mp4',
    w: 'From the first surveys to maps made by computer, and what each says about protecting the park.' },
  { id: 'rangers-club', n: 13, t: 'Rangers’ Club', g: 'people', on: 'mather rangers', yt: 'zzXRgcCV7Uc', min: '7:18',
    nps: '417B13FB-EBD0-920A-2533312860078167',
    w: 'A National Historic Landmark in Yosemite Valley, and the rangers who have called it home.' },
  { id: 'nature-notes', n: 22, t: 'Yosemite Nature Notes', g: 'people', on: 'rangers', yt: 'gCXK2oNEkEE', min: '6:54', by: YC,
    nps: 'C9B268B6-1DD8-B71B-0B6F50B1D6163098', mp4: OLD + 'C9B268B6-1DD8-B71B-0B6F50B1D6163098/yose-YNN22YNNMASTER_1280x720.mp4',
    w: 'The films take their name from a park publication that began in 1922. This one tells its story.' },
  { id: 'ghost-towns', n: 25, t: 'Ghost Towns', g: 'people', on: 'roads', yt: 'rCpq-o7egVc', min: '6:50', by: YC,
    nps: 'CBBC8D48-1DD8-B71B-0B100A44DC270273', mp4: OLD + 'CBBC8D48-1DD8-B71B-0B100A44DC270273/yose-ynn25-ghosttowns-cc_1280x720.mp4',
    w: 'Miners rushed to the high country around Tioga Pass. See what they left behind.' },
  { id: 'one-day-in-yosemite', n: null, t: 'One Day in Yosemite', g: 'people', on: 'people', yt: '7QLVMwyxU_Q', min: '14:52',
    w: 'Filmmakers across the park record a single summer day, June 26, 2012.' },
  { id: 'fall-moments', n: null, t: 'Fall Moments', g: 'people', on: 'forest', yt: 'UzA-M8ASGqk', min: '3:25',
    w: 'A short look at autumn in Yosemite.' },
  { id: 'california-gold-firefall', other: 'California’s Gold with Huell Howser', t: 'The Yosemite Firefall', g: 'people', on: 'firefall', yt: '_hDIdgpJ1nU',
    also: ['about the episode, PBS SoCal', 'https://www.pbssocal.org/shows/californias-gold-with-huell-howser/episodes/firefall'],
    w: 'Huell Howser goes to Glacier Point with Nic Fiore and recalls the summer nights when burning coals fell from the cliff.' },
];

export const FILMS = LIST.map(f => ({ ...f, on: f.on.split(' ') }));
export const filmsOn = page => {
  // the film that belongs to this page first of all comes first
  const L = FILMS.filter(f => f.on.includes(page));
  return L.sort((a, b) => a.on.indexOf(page) - b.on.indexOf(page) || !!b.other - !!a.other);
};
export const series = f => f.other || (f.n ? `Yosemite Nature Notes, episode ${f.n}` : 'Yosemite Nature Notes, special');
export const youtube = f => `https://www.youtube.com/watch?v=${f.yt}`;
export const player = f => `https://www.youtube-nocookie.com/embed/${f.yt}?autoplay=1&rel=0`;
export const still = f => `https://i.ytimg.com/vi/${f.yt}/hqdefault.jpg`;
export const npsPage = f => f.nps && `https://www.nps.gov/media/video/view.htm?id=${f.nps}`;
export const npsFilm = f => f.mp4 && `https://www.nps.gov/nps-audiovideo/${f.mp4}`;
