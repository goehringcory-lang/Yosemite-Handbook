// The same ground through time: forty-two summers from space, a map from the 1890s, the ground under the trees, and one long line
import { T2 } from './time2.js';
import { T3 } from './time3.js';
export const TS = { ...T2, ...T3 };
const N = 'https://www.nps.gov/yose/learn/',
  HN = 'https://home.nps.gov/yose/learn/',
  Y = 'https://www.yosemite.ca.us/library/',
  DOI = 'https://doi.org/';
export const TIM = [
  {
    id: 'sat',
    nav: 'From space',
    name: 'From space, 1984 to 2026',
    theme: 'For forty-two summers, satellites have recorded changes across Yosemite that no one standing inside the park could see.',
    s: [
      {
        k: 'sat_years',
        t: 'Forty-two summers in a minute',
        b: ['42 images', 'one from each summer, 1984 to 2026'],
        p: 'Press Play to step through real late-summer satellite images draped across Yosemite’s terrain. In false color, living plants appear green, fresh burns appear dark red, and snow appears bright blue. Watch 1996 and 2013, then switch to natural color to see the park as your eyes would.',
      },
      {
        k: 'sat_spot',
        t: 'One patch of forest, year after year',
        b: ['1.3 million', 'readings covering every quarter-mile square each summer'],
        p: 'Click anywhere on the map to chart how strongly living plants showed up in that spot each summer. Sudden drops usually mark fire, while the rebound tells a subtler story. Some slopes turn green within a few years and others are still waiting, yet green is not the same as forest: brush looks green long before tall trees cast shade.',
      },
      {
        k: 'sat_two',
        t: 'Compare two summers side by side',
        b: ['30 meters', 'the width of one Landsat pixel, roughly a baseball infield'],
        p: 'Choose any two summers and drag the slider between them. Take a minute to spot one clear change on the land, then look up what happened there.',
      },
    ],
    tell: {
      hook: 'If you visited Yosemite as a child, you appear in an image captured from 438 miles above Earth, tucked inside a single pixel.',
      say: 'One pixel in these satellite images spans the width of a baseball infield, so our entire group fits inside it. A satellite does not know what trees or flames are; it simply records reflected light. Yet stack forty-two summers in sequence and you can watch a forest disappear in a week and spend thirty years returning, a timescale no single person could stand still long enough to witness.',
      act: 'Build a living graph with ten people standing in a row, each representing a summer on one hillside above Foresta from 1989 to 2011. Call out the vegetation scores: 65, 0, 0, 11, 31, 51, 57, 59, 0, 40. A hand overhead marks 65 and a hand at the ankle marks 0. Look down the row together to see two wildfires and nineteen years of regrowth between them.',
      ask: 'When a burned hillside turns green again from space, is it the same forest? What would you need to walk in and check?',
      door: 'These satellite images once cost thousands of dollars each, but since 2008 they have been free to everyone. What change on Earth would you look for first?',
    },
    voice: {
      q: 'Then we hear a diesel engine start up. The winds shift. A strange heat brushes past our faces and arms. We can sense a faint glow in whatever horizon we can see through our thick forest.',
      by: 'Annie Boucher, packing up her home in Foresta on the night of August 8, 1990. From “Foresta in Flames,” Yosemite, Summer 1991',
      now: 'Of about 80 cabins, 17 buildings survived, including hers. On August 25, a satellite passed overhead and mapped the burn perimeter in a fraction of a second. Telling the full story takes both records: one shows where the fire went, and the other reveals what it felt like to live through it.',
    },
    know: 'Landsat satellites have passed over Yosemite roughly every 16 days since 1984, joined by Europe’s Sentinel-2 satellites in 2015. We chose one clear late-summer image each year, calibrated colors against unchanging bare rock, and aligned every frame to the map. The vegetation signal compares two wavelengths of light invisible to human eyes: living leaves reflect near-infrared light and absorb shortwave infrared, while burned ground does the opposite.',
    sure: [
      [
        'Strong',
        'Where major fires burned and how abruptly the canopy changed; the satellite images and the park’s fire map agree.',
      ],
      ['Probable', 'How quickly green cover returned, since grasses, shrubs, and young trees all register as green.'],
      [
        'Limits',
        'Each year relies on a single summer image, so smoke, late snow, or a change of satellite can skew one year. 2017 is smoky, and 1997 is missing.',
      ],
      ['Preliminary', 'The yearly values are this project’s own calculation and have not been published.'],
    ],
    deep: [
      'Built to last three years, Landsat 5 operated for nearly twenty-nine years and captured more than 2.5 million images.',
      'One Landsat image cost $4,000 in 1995. After the archive became free in 2008, daily downloads jumped from 53 images to 5,775.',
      'The vegetation signal is the normalized burn ratio used by fire scientists: near-infrared minus shortwave infrared, divided by their sum, multiplied by 100.',
      'The largest fires inside park boundaries since 1984, by Yosemite acres burned: Rim in 2013 (79,151), Ackerson in 1996 (46,875), and Ferguson in 2018 (11,124).',
      'The 2013 image was captured on August 24, one week after the Rim Fire began.',
    ],
    src: [
      [
        'NASA: Landsat 5 sets a world record',
        'https://science.nasa.gov/missions/landsat/landsat-5-sets-guinness-world-record-for-longest-operating-earth-observation-satellite/',
      ],
      [
        'USGS: Free, open Landsat data',
        'https://www.usgs.gov/news/free-open-landsat-data-unleashed-power-remote-sensing-decade-ago',
      ],
      ['USGS: Landsat normalized burn ratio', 'https://www.usgs.gov/landsat-missions/landsat-normalized-burn-ratio'],
      ['Images: Landsat 5, 7 and 8, U.S. Geological Survey and NASA', 'https://www.usgs.gov/landsat-missions'],
      ['Images: Copernicus Sentinel-2', 'https://registry.opendata.aws/sentinel-2-l2a-cogs/'],
      ['Boucher 1991, “Foresta in Flames,” Yosemite 53:3', Y + 'yosemite/53-3.pdf'],
      ['Fire lines: NPS fire history of Yosemite, 1930 to 2026', ''],
    ],
    arrive: 'Hold your thumb up toward the sky. From a satellite overhead, our entire group disappears behind it.',
    leave:
      'A satellite can detect that a landscape changed, but not what that place meant to anyone. Who can tell us that part of the story?',
  },

  {
    id: 'oldmap',
    nav: 'The 1890s map',
    theme: 'An old map records the shape of the land, and it reveals what its makers chose to value and what they left out.',
    s: [
      {
        k: 'old_wipe',
        t: 'Slide back to the 1890s',
        b: ['4 summers', 'for one surveyor and his crew to map most of Yosemite'],
        p: 'Swipe across this first detailed government topographic map of Yosemite to reveal today’s satellite view underneath. Compare the rivers, roads, villages, and glaciers: some have barely moved, while others are gone.',
      },
      {
        k: 'old_find',
        t: 'Map detective',
        b: ['9 clues', 'on a map older than anyone alive today'],
        p: 'Read each clue and click the map to search for the location. The map signals whether you are cold, warm, or hot, and every discovery unlocks a short story you can share outdoors.',
      },
      {
        k: 'old_board',
        t: 'Survey a peak the historic way',
        b: ['2 summits', 'and a straightedge fix a peak on paper'],
        p: 'Before airplanes, mapmaking meant climbing. A surveyor carried a plane table to one summit, sighted along a ruler toward every peak in view, and drew a line toward each one. Repeating the process from a second summit fixed each peak where the lines crossed. Try triangulating a peak yourself.',
      },
    ],
    tell: {
      hook: 'In 1901, the finest map of Yosemite misspelled the name of that dome, and the mistake has followed it ever since.',
      say: 'Beginning in 1893, US Geological Survey topographer R. B. Marshall climbed summits across Yosemite carrying a drawing board and brass sight. From each peak he drew sight lines toward every visible landmark, walked to the next summit, and repeated the work. In four summers he put most of the park on paper: glaciers, wagon roads, and hotels. The names Tenaya and Hetch Hetchy appear on his map, yet nothing on it tells whose languages they came from.',
      act: 'Have two people stand twenty paces apart and point straight-armed at the same tree across a meadow. A third person walks along one sight line until intersecting the second, marking the tree’s map position. Now have the first two stand only one pace apart and try again. Ask the group what goes wrong.',
      ask: 'What landmarks appear on this map that are gone today? What living communities and places were here that no one drew?',
      door: 'In 130 years, someone will study our maps of Yosemite. What will they notice we left out?',
    },
    voice: {
      q: 'He came into that thousand square miles of wilderness with no maps, and few reliable guides, with only cattle and sheep trails',
      by: 'Katherine Ames Taylor on Gabriel Sovulewski, who arrived with the US Army in 1895 and built many of the park’s trails. Yosemite Tales and Trails, 1934',
      now: 'The historical map nearly bears her out. The sheet for Yosemite Valley was printed in 1897, two years after Sovulewski arrived, and the northern half of the park shows only a handful of faint trails mostly following sheep routes. To the Native American families whose homeland this was, however, it was never a wilderness without guides.',
    },
    know: 'We gathered original sheets from the US Geological Survey’s historical map collection and aligned them to modern terrain using their printed latitude and longitude grids. Each sheet’s margin names the surveyors and the years they worked.',
    sure: [
      ['Strong', 'What was printed, who surveyed each sheet, and when field crews worked.'],
      [
        'Limits',
        'Surveyors sketched slopes between measured points by eye, so a creek or ridge can be off by several hundred feet.',
      ],
      ['Limits', 'Blank space on a historic map means no one recorded a feature, not that nothing existed there.'],
    ],
    deep: [
      'R. B. Marshall surveyed the Yosemite sheet in 1893 and 1894 and the Mount Lyell sheet in 1898 and 1899. Crews mapped the northwest from 1891 to 1896 and the northeast corner from 1905 to 1909.',
      'Marshall named Alger Lake for John Alger, who packed supplies for the survey crew.',
      'Until about 1935, the US Geological Survey drafted every topographic map directly in the field on a plane table.',
      'The park shown on this map is larger than today’s Yosemite. A 1905 law removed about twelve townships from the east and west sides and added about three in the north.',
      'One peak name landed on the wrong mountain during printing; see Regulation Peak on the place names page.',
    ],
    src: [
      [
        'Maps: USGS Historical Topographic Map Collection (Yosemite 1897, Dardanelles 1898, Mount Lyell 1901, Bridgeport 1911)',
        'https://ngmdb.usgs.gov/topoview/',
      ],
      ['Farquhar 1926, Place Names of the High Sierra', Y + 'place_names_of_the_high_sierra/'],
      ['Taylor 1934, Yosemite Tales and Trails', Y + 'yosemite_tales_and_trails/'],
      ['Hall 1921, Handbook of Yosemite National Park (boundary changes)', Y + 'handbook_of_yosemite_national_park/'],
      ['Matthes 1962, François Matthes and the Marks of Time (plane-table mapping)', Y + 'matthes/'],
    ],
    arrive: 'Have everyone point north, then look around at where every arm aims.',
    leave: 'Surveyors built that map with tired legs, a brass sight, and a ruler. What hidden shapes on the valley floor could they never see from the summits?',
  },

  {
    id: 'lidar',
    nav: 'Under the trees',
    theme: 'Strip away the forest canopy, and the floor of Yosemite Valley reveals the ice, water, and rockfalls that shaped it.',
    s: [
      {
        k: 'lid_trees',
        t: 'Lift the forest canopy',
        b: ['16 feet', 'the width of the smallest bare-ground square shown here'],
        p: 'In October 2019, a survey aircraft flew over Yosemite firing pulses of laser light, a technique called lidar, toward the ground. Most pulses struck leaves, yet enough slipped through canopy gaps to map the bare soil. Slide the trees away and scan for long ridges, lumpy mounds, and curved channels.',
      },
      {
        k: 'lid_read',
        t: 'Read the landform first',
        b: ['9 landforms', 'shaped by ice, water, mud, or falling rock'],
        p: 'The camera stops at a real shape etched into the ground. Decide what force created it before revealing the answer. Most of these landforms lie a short walk from a road, hidden in plain sight beneath the trees.',
      },
      {
        k: 'lid_tall',
        t: 'Where the tallest trees stand',
        b: ['148 feet', 'the approximate height a tree reaches to join Yosemite Valley’s giants'],
        p: 'Move the slider to hide shorter trees first. The giants that remain highlight where deep soil, water, and shelter align. Then ask why whole stretches of the valley floor stay open.',
      },
    ],
    tell: {
      hook: 'A glacier left a massive landmark inside this forest, and most visitors drive right past it without knowing it is there.',
      say: 'In 1906, a survey crew hauling a heavy plane table up a dome near Little Yosemite Valley took the easiest route: a smooth, wooded ramp climbing at a steady grade, as neat as an engineered road. They were walking a moraine, a ridge of rocky rubble piled along a glacier’s edge. They discovered it with their boots. Today, airborne lasers map the same landforms in an afternoon, though your feet can still read them.',
      act: 'Drape a jacket over three or four small objects on the ground. Have a volunteer who did not see them probe gently with a stick to guess what lies underneath. The jacket is the forest canopy; the stick is the laser.',
      ask: 'Walk along this ridge, then cross over its crest. What natural force carries rocks of every size and sets them down in one long line?',
      door: 'The largest rock avalanche ever found on the floor of Yosemite Valley lay hidden under trees for 3,600 years before a laser map showed its true shape. What else rests quietly beneath our feet?',
    },
    voice: {
      q: 'Some 40 feet high, it rose with steady, uninterrupted grade, as if laid by a careful engineer, carrying its strip of forest with it across the bare, sun-baked granite slope',
      by: 'François Matthes, on the ridge his survey party followed up Moraine Dome in 1906',
      now: 'Matthes went on to draw the most famous topographic map of Yosemite Valley on foot, with a plane table and brass sight. Modern laser scans agree with his hand-drawn contours to a remarkable degree. Peel the trees off upper Yosemite Valley to spot ridges like the one he climbed.',
    },
    know: 'Airborne lidar times how long each laser pulse takes to bounce back. Computers isolate the lowest returns to reveal bare earth, rendered here in 16-foot squares lit from several angles at once. The tree heights come separately, estimated by a computer model from satellite imagery.',
    sure: [
      ['Strong', 'The measured shape of the bare terrain.'],
      ['Strong', 'The El Capitan rock avalanche fell about 3,600 years ago, dated by cosmic-ray exposure on its boulders.'],
      [
        'Probable',
        'Which ridges are glacial moraines; they match the geologic map, and geologists have interpreted the largest ones the same way for more than a century.',
      ],
      ['Limits', 'Tree heights are estimates, and any individual tree may differ by many feet.'],
      [
        'Limits',
        'We intentionally kept the terrain scan coarse. Some features beneath these trees belong to Native American families, and those cultural places are not ours to point out.',
      ],
    ],
    deep: [
      'The El Capitan rock avalanche moved about 3.75 million cubic yards, or 8 million tons, of granite. It traveled nearly 2,200 feet beyond the cliff base, spreading about 1,400 feet wide and at least 60 feet deep.',
      'Four of five dated boulders came out between 3,400 and 3,700 years old, likely triggered by an earthquake on the Owens Valley fault.',
      'In 1930, Matthes called it a “hummocky mass, partly obscured by a growth of trees and brush.” A 2006 laser map brought its outline clearly into view.',
      'In 1879, Galen Clark blasted boulders from the El Capitan moraine to drain the meadow above it, allowing the river to cut deeper afterward.',
      'Tree heights from 9 feet up to the tallest giants represent the highest point found within each 80-foot square of the canopy map.',
    ],
    src: [
      [
        'NPS: Investigating the El Capitan rock avalanche',
        HN + 'nature/investigating-the-el-capitan-rock-avalanche.htm',
      ],
      ['Stock & Uhrhammer 2010, Earth Surface Processes and Landforms', DOI + '10.1002/esp.1982'],
      ['Matthes 1962, François Matthes and the Marks of Time', Y + 'matthes/'],
      ['LeConte 1875, A Journal of Ramblings Through the High Sierra', Y + 'leconte/'],
      ['Data: USGS 3D Elevation Program, Yosemite, October 2019', 'https://www.usgs.gov/3d-elevation-program'],
      [
        'Data: Meta and World Resources Institute canopy height maps',
        'https://ai.meta.com/ai-for-good/datasets/canopy-height-maps/',
      ],
    ],
    arrive: 'Walk the next minute in silence. Raise a hand the moment your feet feel the ground start to climb.',
    leave: 'Bare ground keeps a physical record of deep time. What else around us stores the park’s history?',
  },

  {
    id: 'line',
    nav: 'One long line',
    theme: 'Compress the entire history of Yosemite’s granite into one calendar year, and a human lifetime arrives with 24 seconds to go.',
    s: [
      {
        k: 'line_year',
        t: 'All of Yosemite in one calendar year',
        b: ['1 minute = 200 years', 'when 105 million years become one year'],
        p: 'El Capitan’s granite solidifies at midnight on January 1. Step through the year and watch the bars advance. For months, only the first bar moves. Everything visitors come to see takes shape on the final day, and every date on park wayside signs fits inside the last minute.',
      },
      {
        k: 'line_zoom',
        t: 'Zoom in through deep time',
        b: ['105 million years', 'scaled down to a single lifetime'],
        p: 'Drag the slider to zoom toward today on the right edge. At first only granite exists; then glaciers arrive, followed by people, an ancient tree, and a national park. What looked like a hair-thin line opens to reveal thousands of years.',
      },
      {
        k: 'line_walk',
        t: 'Turn your steps into years',
        b: ['Your steps', 'become a scale model of time'],
        p: 'Choose a story and the number of steps along your route. The handbook calculates where each milestone falls so you can print the page and walk through time outdoors.',
      },
    ],
    tell: {
      hook: 'If the lifespan of Yosemite’s granite were one calendar year, every historical date on every sign in this park would fit in the last minute.',
      say: 'El Capitan’s granite solidifies at midnight on New Year’s Day, and Half Dome’s granite follows in February. Almost nothing familiar appears until December. Yosemite Valley begins cutting deep eleven days before Christmas, and glaciers advance and retreat. On New Year’s Eve, around ten past eleven at night, Native people are living here. The Grizzly Giant sprouts at a quarter to twelve. The national park itself is 41 seconds old.',
      act: 'Pace it out using the walk tool on this page: a hundred steps along a trail, placing one person at each milestone. Most of the group will crowd into the final step. Have them turn and look back.',
      ask: 'Which milestone surprised you most by arriving so late in the year?',
      door: 'A long human life lasts 24 seconds on this clock. What do you want to do with yours?',
    },
    voice: {
      q: '… we have been present in the region for over ten thousand years.',
      by: 'North Fork Rancheria of Mono Indians of California, in Voices of the People, 2019',
      now: 'On our one-year clock, that places Native presence fifty minutes before midnight on the final day, while the first soldiers rode in 52 seconds before midnight. Whenever someone says Yosemite was “discovered” in 1851, hold that picture in mind.',
    },
    know: 'Uranium decaying into lead dates zircon crystals inside the granite, while atoms created by cosmic rays in freshly exposed rock date moraines and fallen boulders. Tree rings date ancient sequoias, and letters, laws, and newspapers record the last 175 years. The one-year clock is straightforward arithmetic: each age divided by 105 million years.',
    sure: [
      ['Strong', 'El Capitan’s granite is about 105 million years old, and written historical dates are exact.'],
      ['Probable', 'Yosemite Valley’s deep cutting began about 5 million years ago, though evidence allows 10 to 4 million years ago.'],
      ['Probable', 'The Grizzly Giant’s age of 2,995 years, give or take 250 years.'],
      [
        'Probable',
        'How long people have lived here. The National Park Service cites archaeological evidence back as long as 8,000 years, the North Fork Rancheria states over 10,000 years, and several traditionally associated Tribes affirm their presence since time immemorial.',
      ],
    ],
    deep: [
      'On the one-year clock, one day equals 287,700 years, one hour equals 12,000 years, one minute equals 200 years, and one second equals 3⅓ years.',
      'Half Dome’s rock: February 12 to 26. Dinosaurs go extinct: May 16. First glaciers: December 23. Peak of the last glaciation: December 31 at 10:20 pm. Ice leaves Yosemite Valley: 10:45 pm.',
      'Human presence by the North Fork Rancheria’s account: 11:10 pm. By National Park Service archaeological dates: 11:20 pm. El Capitan rock avalanche: 11:42 pm. Grizzly Giant sprouts: 11:45 pm.',
      'Mariposa Battalion enters the valley: 52 seconds left. Yosemite Grant: 49 seconds. National park established: 41 seconds. National Park Service created: 33 seconds. First satellite image in this handbook: 13 seconds.',
    ],
    src: [
      ['Ages of the granite: see the sources on the page about rock', ''],
      ['Cuffey and others 2022, GSA Bulletin (age of the Valley)', DOI + '10.1130/b36497.1'],
      [
        'Wahrhaftig, Stock and others, USGS SIM 3414 (the last ice)',
        'https://pubs.usgs.gov/sim/3414/sim3414_pamphlet.pdf',
      ],
      ['NPS: Traditionally associated tribes', HN + 'historyculture/triberesources.htm'],
      ['NPS: Their lifeways', N + 'historyculture/their-lifeways.htm'],
      ['NPS: Sequoia research (Grizzly Giant)', N + 'nature/sequoia-research.htm'],
    ],
    arrive: 'Take one step forward. On the trail of time we are about to walk, that single stride covered a million years.',
    leave: 'Twenty-four seconds each on this granite clock. Let’s spend a few of them truly seeing this place.',
  },
];
