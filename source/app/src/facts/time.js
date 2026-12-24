// Facts, quick numbers and program tips for the pages about the same ground through time. The format is described in land.js.
export const TIME = {
  sat: {
    what: 'Earth-observing satellites have imaged Yosemite every summer since 1984. Explore 42 late-summer snapshots to watch wildfires sweep across ridges, droughts stress pine forests, and green vegetation return.',
    glance: [
      ['42', 'summers recorded, one satellite image each year'],
      ['438 miles', 'orbital altitude of Landsat satellites'],
      ['30 meters', 'ground width per pixel, roughly a baseball infield'],
      ['16 days', 'revisit cycle for each Landsat satellite'],
      ['79,151 acres', 'burned inside Yosemite by the 2013 Rim Fire'],
      ['$0', 'cost of a Landsat image since 2008, down from $4,000 in 1995'],
    ],
    scenes: ['Forty-two summers in one minute', 'Tracking one hillside across decades', 'Comparing two summers side by side'],
    facts: [
      [
        'What the satellite record reveals',
        [
          [
            'The biggest change in all 42 pictures is the 2013 Rim Fire.',
            'Park fire maps show it burned 79,151 acres inside Yosemite; that year’s satellite image captured the blaze on August 24, one week after ignition.',
            'landsat firehist',
          ],
          [
            'The 1996 Ackerson Fire ranks second in area burned inside Yosemite during this satellite record.',
            'It burned 46,875 park acres, followed in third place by the 2018 Ferguson Fire at 11,124 acres.',
            'firehist',
          ],
          [
            'One slope above Foresta burned to bare ground twice within two decades.',
            'Its vegetation reading plunged from 65 to 0 in the 1990 fire and needed 12 years to reach 60 again; after burning back to 0 in 2009, it rebounded in six years.',
            'landsat',
          ],
          [
            'Green comes back long before a mature forest returns.',
            'Grasses and shrubs turn a burned slope green within a few years, whereas shade-giving old-growth trees require a human lifetime or longer.',
            'landsat',
          ],
          [
            'A pine forest near the Merced Grove thinned sharply without a single wildfire.',
            'Between the summers of 2015 and 2016 its vegetation reading dropped from 72 to 54 as severe drought weakened trees and bark beetles killed pines across the Sierra Nevada; ten years later, canopy cover has still not recovered.',
            'landsat mortality',
          ],
          [
            'Late-summer satellite scenes starkly contrast wet winters with severe droughts.',
            'At the close of summer 2015 nearly all snow had vanished, whereas late August 2023 still showed bright white snowfields across the high country.',
            'landsat',
          ],
        ],
      ],
      [
        'How the satellites work',
        [
          [
            'Landsat 5 was built to operate for three years and worked for nearly 29.',
            'During its extraordinary lifespan, the satellite captured more than 2.5 million images of Earth.',
            'landsat5',
          ],
          [
            'Making Landsat data free in 2008 triggered an explosion in scientific use.',
            'Daily image downloads jumped from roughly 53 scenes per day before the policy change to 5,775 afterward.',
            'landsatfree',
          ],
          [
            'The satellites see light wavelengths invisible to human eyes.',
            'Healthy green leaves strongly reflect near-infrared light while charred soil reflects another infrared band, allowing scientists to calculate living plant cover for every pixel.',
            'landsat nbr',
          ],
          [
            'Since 2015, two European Sentinel satellites have sharpened Yosemite’s record from orbit.',
            'Their sensors resolve surface details down to 10-meter pixels.',
            'sentinel',
          ],
        ],
      ],
    ],
    tips: {
      fact: 'If you visited Yosemite as a child, the landscape from that exact summer is preserved in this satellite record.',
      where: 'Big Oak Flat Road above Foresta, or any overlook facing a recovering burn scar.',
      care: 'The vegetation readings represent this project’s own unpublished analysis. Describe recovering slopes as “green again” rather than claiming “the forest is back.”',
      tricks: ['Ask visitors for the year of their first Yosemite trip, display that summer’s satellite view, and then fade to today.'],
      school: [
        [
          'Grade 3',
          '3-LS4-4',
          'Select one burned area. Predict which plants and animals thrive there one year after fire versus 30 years later.',
        ],
        ['Grade 5', '5-ESS2-1', 'Compare two satellite scenes to explain how fire, vegetation, and water interact across a watershed.'],
        [
          'Middle school',
          'MS-LS2-4',
          'Analyze the vegetation graph for one location and cite evidence explaining what disturbance occurred and when.',
        ],
      ],
      epc: 'III',
    },
  },

  oldmap: {
    what: 'Between 1891 and 1909, US Geological Survey topographers climbed Yosemite’s summits carrying wooden plane tables to draw the park’s first detailed topographic maps. Slide back the century-old ink to reveal today’s satellite view beneath.',
    glance: [
      ['1897', 'publication year of the Yosemite Valley topographic sheet'],
      ['4', 'printed map sheets needed to cover the park'],
      ['4 summers', 'time R. B. Marshall spent mapping most of Yosemite'],
      ['2 summits', 'and a straightedge fixed each peak’s position'],
      ['1905', 'year Congress shrank Yosemite’s boundaries'],
      ['1 peak', 'received the wrong name by cartographic error'],
    ],
    scenes: ['Comparing the 1890s and today', 'Nine features to spot on the historic map', 'Surveying a map the 1890s way'],
    facts: [
      [
        'How surveyors mapped the Sierra Nevada',
        [
          [
            'Before airplanes, mapping Yosemite meant climbing high peaks with a drawing board.',
            'Surveyors carried a tripod-mounted plane table to a summit and sighted lines toward every visible peak; repeating the process from a second summit fixed each peak where the two sightlines crossed.',
            'matthes topo',
          ],
          [
            'Topographer R. B. Marshall mapped most of Yosemite over four field seasons.',
            'He surveyed the Yosemite sheet in 1893 and 1894, then mapped the Mount Lyell sheet in 1898 and 1899.',
            'topo farquhar',
          ],
          [
            'Surveyors sketched slopes and canyons between measured peaks by eye.',
            'Because terrain between triangulation points was hand-drawn, an individual creek or ridge can sit several hundred feet off its true location.',
            'topo',
          ],
          ['Until about 1935, federal topographers drafted all detailed US topographic maps outdoors using this field method.', '', 'matthes'],
        ],
      ],
      [
        'What the 1890s map reveals',
        [
          [
            'Yosemite Valley was not yet part of Yosemite National Park when the map was drawn.',
            'California managed Yosemite Valley from 1864 to 1906, leaving the 1890 national park wrapped around it like a doughnut.',
            'topo founding',
          ],
          [
            'Hetch Hetchy still appeared as a free-flowing river valley.',
            'Crews built O’Shaughnessy Dam roughly 25 years after topographers mapped the canyon.',
            'topo hetch',
          ],
          [
            'The Lyell Glacier stretched across the map as one broad sheet of moving ice.',
            'Only two small ice patches remain today, and neither flows downhill anymore.',
            'topo lyell',
          ],
          [
            'Yosemite National Park covered far more ground before 1905.',
            'In 1905 Congress removed about 12 townships along the east and west edges while adding about three in the north; each township measures 36 square miles.',
            'hall topo',
          ],
          [
            'Workers once dammed and dredged Mirror Lake to keep it open water.',
            'Crews built a low dam in 1889 and continued dredging until 1971; left to natural sediment flow, the basin is gradually transitioning into a meadow.',
            'greene',
          ],
          [
            'Indigenous names such as Tenaya and Hetch Hetchy appear on the historic sheet.',
            'Nothing on the map acknowledged the Native American communities behind those names or noted that Tribal families still lived in the region.',
            'topo',
          ],
        ],
      ],
      [
        'Cartographic errors that stuck',
        [
          [
            'The historic map misprints Lembert Dome as “Lambert Dome.”',
            'The granite dome honors John Lembert, who homesteaded in Tuolumne Meadows in 1885 and collected alpine butterflies for museums.',
            'topo farquhar',
          ],
          ['Mapmakers printed the name Regulation Peak on the wrong summit.', 'The misplaced label remains on official maps today.', 'farquhar topo'],
        ],
      ],
    ],
    tips: {
      fact: 'Early US Geological Survey cartographers had to climb a mountain summit just to triangulate a handful of neighboring peaks.',
      where: 'Any open dome or summit; Sentinel Dome served as one of the original triangulation stations.',
      care: 'Remind visitors that blank space on a historic map means surveyors did not record human presence, not that nobody lived there.',
      tricks: ['Bring a printed section of the 1890s map for your program site and invite visitors to spot what has vanished or changed.'],
      school: [
        [
          'Grade 3',
          'History 3.3',
          'Compare the 1890s map with today’s satellite image. List three features that remained and three that changed.',
        ],
        ['Grade 4', '4-ESS2-2', 'Use the topographic map to locate peaks, valleys, and lakes, and identify geographic patterns.'],
        ['Middle school', 'MS-ESS2-2', 'Measure how far a glacier margin or river channel has shifted between the historic map and today.'],
      ],
      epc: 'II',
    },
  },

  lidar: {
    what: 'In October 2019, a survey aircraft swept Yosemite with laser pulses, piercing the forest canopy to map the bare earth beneath. Strip away the trees to reveal ancient glacial moraines, abandoned Merced River bends, and massive rockfall aprons.',
    glance: [
      ['October 2019', 'when the lidar aircraft surveyed Yosemite'],
      ['16 feet', 'grid cell size shown in this terrain visualization'],
      ['8 million tons', 'estimated mass of the great El Capitan rockfall'],
      ['3,600 years', 'approximate age of that rockfall'],
      ['9', 'hidden landforms highlighted to explore'],
      ['148 feet', 'or taller: height of the tallest trees in Yosemite Valley'],
    ],
    scenes: ['Peeling back the forest canopy', 'Nine hidden landforms and how they formed', 'Mapping the tallest trees'],
    facts: [
      [
        'Hidden landforms beneath the forest',
        [
          [
            'About 3,600 years ago, a massive section of El Capitan collapsed onto the valley floor.',
            'Eight million tons of granite surged nearly half a mile from the cliff base, deflecting the Merced River into a sharp bend that persists today.',
            'uhr rflog',
          ],
          [
            'A regional earthquake likely triggered the giant El Capitan rockfall.',
            'Surface exposure dating places four of five sampled boulders between 3,400 and 3,700 years ago, matching movement along an Owens Valley fault.',
            'uhr',
          ],
          [
            'A low ridge crossing Yosemite Valley marks the farthest stall of a retreating glacier.',
            'Known as the El Capitan moraine, this band of rubble accumulated where melting ice held steady for centuries.',
            'lidar geology',
          ],
          [
            'In 1879 guardian Galen Clark blasted boulders out of the El Capitan moraine.',
            'He sought to drain the wet meadow upstream, and the Merced River has cut steadily deeper through the breach ever since.',
            'matthes',
          ],
          [
            'Two valley glaciers converged near Happy Isles, leaving a central ridge of debris.',
            'Each glacier carried rock along its flanks, merging those streams into a medial moraine ridge still visible beneath the trees.',
            'lidar',
          ],
          [
            'The Merced River has shifted across Yosemite Valley’s meadows repeatedly over millennia.',
            'Curved scars across the meadow floor trace abandoned river bends that still fill first during wet spring snowmelt.',
            'lidar meadows',
          ],
          [
            'Yosemite Creek has built a broad alluvial fan below Yosemite Falls.',
            'As fast water flattens onto the valley floor, it drops coarse gravel, plugs its own channel, and carves a fresh course.',
            'lidar',
          ],
          [
            'Steep gullies bordered by raised stone levees record fast-moving debris flows.',
            'Slurries of mud, water, and boulders push rocky rims outward like wet concrete, creating raised banks that clear water alone never forms.',
            'lidar',
          ],
        ],
      ],
      [
        'How lidar works',
        [
          [
            'Airborne lidar maps terrain by timing how long laser pulses take to bounce back.',
            'Most pulses strike leaves and branches, while the fraction slipping through canopy gaps to hit bare soil defines the true ground surface.',
            'lidar',
          ],
          [
            'Tree heights shown on this page come from satellite modeling rather than the 2019 lidar flight.',
            'Computer models estimate canopy height from satellite imagery, so any individual tree’s actual height can differ by many feet.',
            'canopy',
          ],
          [
            'In 1906 a survey crew discovered one glacial moraine ridge on foot and used it as a trail.',
            'Hauling a heavy plane table up Moraine Dome along the crest, geologist François Matthes noted it climbed “with steady, uninterrupted grade, as if laid by a careful engineer.”',
            'matthes',
          ],
        ],
      ],
    ],
    tips: {
      fact: 'Eight million tons of fallen granite lie hidden beneath the forest below El Capitan, passed unknowingly by millions of drivers.',
      where: 'El Capitan Meadow pullouts and trails, or the low glacial moraine crossing near El Capitan Bridge.',
      care: 'The terrain map is intentionally rendered at coarse resolution to protect Native American cultural sites hidden beneath the forest. If you encounter an archaeological feature, leave it undisturbed and never share its location.',
      tricks: ['Walk along the crest of a moraine, then step across it. Visitors feel subtle topography with their feet before recognizing it by sight.'],
      school: [
        ['Grade 2', '2-ESS2-2', 'Model Yosemite Valley in a sand tray, shaping granite walls, a meandering river, an alluvial fan, and a moraine ridge.'],
        ['Grade 4', '4-ESS2-1', 'Pour water and slide an ice block across damp sand, then compare the landforms each leaves behind.'],
        ['Middle school', 'MS-ESS2-2', 'Select one landform from the lidar map and cite evidence identifying whether ice, water, or rockfall shaped it.'],
      ],
      epc: 'III',
    },
  },

  line: {
    what: 'El Capitan’s granite solidified roughly 105 million years ago. Compress that vast expanse of geologic time into a single calendar year, and human presence arrives less than an hour before midnight on December 31.',
    glance: [
      ['105 million', 'years: approximate age of El Capitan’s granite'],
      ['200 years', 'compressed into every minute of the cosmic year'],
      ['December 20', 'when rivers begin carving Yosemite Valley deep'],
      ['50 minutes', 'before midnight: arrival of the first people'],
      ['41 seconds', 'before midnight: establishment of Yosemite National Park'],
      ['24 seconds', 'an entire 80-year human lifetime'],
    ],
    scenes: ['105 million years in one calendar year', 'Zooming in on deep time', 'Walking the timeline'],
    facts: [
      [
        'The first 364 days',
        [
          [
            'El Capitan’s granite turned solid about 105 million years ago.',
            'Molten magma cooled slowly miles underground beneath an ancient chain of volcanoes.',
            'granite geology',
          ],
          [
            'Half Dome’s granite is millions of years younger than El Capitan’s.',
            'Its magma crystallized between about 93 and 89 million years ago, falling in mid-February on the one-year clock.',
            'granite coleman',
          ],
          ['Non-avian dinosaurs went extinct 66 million years ago.', 'On El Capitan’s calendar year, that milestone arrives only in mid-May.', 'geology'],
          [
            'Yosemite Valley is dramatically younger than the granite forming its walls.',
            'Rivers began cutting deep canyons roughly 5 to 10 million years ago, during the final two weeks of December on the one-year scale.',
            'cuffey',
          ],
          ['The first Sierra Nevada glaciers formed about 2.5 million years ago.', 'On the calendar scale, ice arrives on December 23.', 'geology'],
        ],
      ],
      [
        'The last day',
        [
          [
            'The last major glacial advance peaked about 20,000 years ago.',
            'That climax falls at 10:20 pm on December 31, and glaciers retreated from Yosemite Valley by 10:45 pm.',
            'geology glaciers',
          ],
          [
            'Native American peoples lived in the Yosemite region by at least 8,000 years ago, or 11:20 pm.',
            'The North Fork Rancheria of Mono Indians states that its people have lived in this region for more than 10,000 years, which places their presence at 11:10 pm.',
            'tribes founding',
          ],
          ['The great El Capitan rockfall struck at 11:42 pm, about 3,600 years ago.', '', 'uhr'],
          [
            'The Grizzly Giant began growing at 11:45 pm on the one-year clock.',
            'Scientists estimate the giant sequoia’s age at about 2,995 years, give or take 250 years.',
            'seqfs seqres',
          ],
        ],
      ],
      [
        'The last minute',
        [
          ['State soldiers drove Native American families from Yosemite Valley 52 seconds before midnight, in 1851.', '', 'disrupt'],
          ['The Yosemite Grant of 1864 arrived at 49 seconds before midnight, and Yosemite National Park at 41 seconds.', '', 'law1864 founding'],
          [
            'An 80-year human lifetime occupies just 24 seconds on this clock.',
            'The geologic and historic dates come from scientific and archival records; the clock times follow direct arithmetic.',
            'granite',
          ],
        ],
      ],
      [
        'How scientists measure deep time',
        [
          [
            'Microscopic crystals locked inside Yosemite granite act as natural clocks.',
            'Uranium atoms trapped within zircon crystals decay into lead at a known, steady rate.',
            'granite',
          ],
          [
            'Cosmic rays from space allow geologists to date glacial retreats and rockfalls.',
            'High-energy particles create rare isotopes inside freshly exposed rock surfaces from the moment ice or overlying granite clears away.',
            'uhr cuffey',
          ],
          ['Annual tree rings date ancient sequoias, while diaries, letters, and laws document the past 175 years.', '', 'seqres'],
        ],
      ],
    ],
    tips: {
      fact: 'If El Capitan’s granite lifespan spanned a single year, every event on every wayside exhibit in Yosemite would crowd into the final minute.',
      where: 'A straight, level path with room for 100 paces, such as Cook’s Meadow boardwalk.',
      care: 'Native American peoples lived here for millennia before 1851. Whenever a visitor describes Yosemite as “discovered” in 1851, let the deep-time clock reframe the story.',
      tricks: ['Hand each visitor an event card and let the group arrange themselves along a path to discover where each milestone lands.'],
      school: [
        ['Grade 2', '2-ESS1-1', 'Sort geologic events into rapid and gradual changes: a rockfall, a flood, a glacier, and canyon erosion.'],
        ['Grade 4', '4-ESS1-1', 'Sequence granite formation, river carving, and glaciation, explaining the field evidence for their order.'],
        [
          'Middle school',
          'MS-ESS1-4',
          'Draw a 105-million-year scale on adding-machine tape and identify which recent human events become too thin to mark.',
        ],
      ],
      epc: 'III',
    },
  },
};
