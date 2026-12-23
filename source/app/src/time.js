// The time machine: forty-two summers from space, a map from the 1890s, the ground under the trees, and one long line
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
    theme: 'Satellites have watched this park for forty-two summers, and they saw what nobody standing in it could.',
    s: [
      {
        k: 'sat_years',
        t: 'Forty-two summers in a minute',
        b: ['42 pictures', 'one from each summer, 1984 to 2026'],
        p: 'Press Play. Every frame is a real satellite picture from late summer, laid over the mountains. In the first view, living plants are green, fresh burns are dark red and snow is bright blue. Watch 1996 and 2013. Then switch to the way your eye would see it.',
      },
      {
        k: 'sat_spot',
        t: 'One piece of forest, every year',
        b: ['1.3 million', 'readings, one for every quarter-mile square, every summer'],
        p: 'Click anywhere. The line shows how strongly living plants showed up in that spot each summer. Most sudden drops are fire. The climb back is the part to watch. Some places are green again in a few years, and some are still waiting. But green is not the same as forest: brush looks green long before there is any shade.',
      },
      {
        k: 'sat_two',
        t: 'Put two summers side by side',
        b: ['30 meters', 'one dot in a Landsat picture, about as wide as a baseball infield'],
        p: 'Choose any two summers and slide between them. Take a minute and find one thing that changed. Then look up what happened.',
      },
    ],
    tell: {
      hook: 'If you came here as a child, you are in a picture taken from 438 miles up. You are inside one of the dots.',
      say: 'One dot in these pictures is as wide as a baseball infield, so this whole group would fit in one. The satellite does not know what it is looking at. It writes down light. But put the summers in a row and you can watch a forest disappear in a week and spend thirty years coming back. No person could stand still long enough to see that.',
      act: 'Make a graph out of people. Ten people stand in a row, and each one is a summer on one hillside above Foresta, from 1989 to 2011. Call out the numbers: 65, 0, 0, 11, 31, 51, 57, 59, 0, 40. A hand over the head means 65 and a hand at the ankle means 0. Then everyone looks down the row. That is two fires and nineteen years of healing in between.',
      ask: 'A burned hill turns green again. Is it the same forest? What would you have to walk in and check?',
      door: 'These pictures used to cost thousands of dollars each. Since 2008 they have been free to everyone. What would you go looking for?',
    },
    voice: {
      q: 'Then we hear a diesel engine start up. The winds shift. A strange heat brushes past our faces and arms. We can sense a faint glow in whatever horizon we can see through our thick forest.',
      by: 'Annie Boucher, packing up her home in Foresta on the night of August 8, 1990. From “Foresta in Flames,” Yosemite, Summer 1991',
      now: 'Of about 80 cabins, 17 buildings were left. Hers was one of them. A satellite crossed over on August 25 and drew the edge of the burn in a fraction of a second. You need both of these records to tell the story: one knows where the fire went, and the other knows what it was like.',
    },
    know: 'Landsat satellites have passed over Yosemite about every 16 days since 1984. Europe’s Sentinel-2 satellites joined them in 2015. We took one clear picture from each late summer, matched the colors using bare rock that does not change, and lined them all up with the map. The plant signal compares two kinds of light we cannot see. Leaves bounce back near infrared and soak up shortwave infrared. Burned ground does the opposite.',
    sure: [
      [
        'Strong',
        'Where the big fires burned, and how sudden the change was. The pictures and the park’s own fire map agree.',
      ],
      ['Probable', 'How long the green took to return. Grass, brush and young trees all count as green.'],
      [
        'Limits',
        'One picture a summer. Smoke, late snow or a change of satellite can bend a single year. 2017 is smoky, and 1997 is missing.',
      ],
      ['Preliminary', 'The yearly numbers are this project’s own calculation and have not been published.'],
    ],
    deep: [
      'Landsat 5 was built to last three years. It worked for almost twenty-nine, and took more than 2.5 million pictures.',
      'One picture cost $4,000 in 1995. After they became free in 2008, use of the archive jumped from 53 pictures a day to 5,775.',
      'The plant signal is the normalized burn ratio that fire scientists use: near infrared minus shortwave infrared, divided by the two added together, times 100.',
      'The largest fires since 1984, by acres inside the park: Rim 2013 (79,151), Ackerson 1996 (46,875) and Ferguson 2018 (11,124).',
      'The 2013 picture was taken on August 24, one week after the Rim Fire began.',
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
    arrive: 'Hold your thumb up to the sky. From a satellite, all of us are behind it.',
    leave:
      'A satellite can see that a place changed. It cannot say what the place meant to anybody. Who could tell us that?',
  },

  {
    id: 'oldmap',
    nav: 'The 1890s map',
    theme: 'An old map shows the land. It also shows what the people who drew it cared about.',
    s: [
      {
        k: 'old_wipe',
        t: 'Slide back to the 1890s',
        b: ['4 summers', 'for one surveyor and his helpers to map most of this park'],
        p: 'This is the first detailed government map of Yosemite. Slide it away and today’s satellite picture is underneath. Compare the rivers, the roads, the villages and the ice. Some of them have hardly moved. Some are gone.',
      },
      {
        k: 'old_find',
        t: 'Map detective',
        b: ['9 clues', 'and a map older than anyone alive'],
        p: 'Read the clue, then click the map. It tells you if you are cold, warm or hot. Every answer is a short story you can use outdoors.',
      },
      {
        k: 'old_board',
        t: 'Make a map the old way',
        b: ['2 summits', 'and a straight edge put a peak on paper'],
        p: 'Before airplanes, mapping meant climbing. A surveyor carried a drawing board to a summit, sighted along a ruler at every peak in view, and drew a line toward each one. Then came the next summit, and the same peaks again. Where the lines crossed, the peak went on the map. Try it.',
      },
    ],
    tell: {
      hook: 'The best map of this park in 1901 spelled the name of that dome wrong. It has been in the way ever since.',
      say: 'In 1893 a government surveyor named R. B. Marshall started climbing summits here with a drawing board and a brass sight. He drew a line toward everything he could see, walked to the next summit, and did it again. In four summers he had most of the park on paper: the glaciers, the wagon roads, the hotels. The names Tenaya and Hetch Hetchy are on his map. Nothing on it says whose names they were.',
      act: 'Two people stand twenty steps apart. Both point, arm out straight, at the same tree across the meadow. A third person walks along one arm’s line until they are on the other line too. That is the tree’s place on the map. Now have the first two stand one step apart and try again. What goes wrong?',
      ask: 'What is on this map that is gone now? What was here that nobody drew?',
      door: 'In 130 years somebody will study our maps. What will they say we left out?',
    },
    voice: {
      q: 'He came into that thousand square miles of wilderness with no maps, and few reliable guides, with only cattle and sheep trails',
      by: 'Katherine Ames Taylor on Gabriel Sovulewski, who arrived with the Army in 1895 and built many of the park’s trails. Yosemite Tales and Trails, 1934',
      now: 'The map proves her nearly right. The sheet for the Valley was printed in 1897, two years after he came. Look at the north half of the park on it: the trails are few, thin and mostly follow the sheep. To the families whose home this was, of course, it was never a wilderness without guides.',
    },
    know: 'We took the original sheets from the U.S. Geological Survey’s historical map collection and fitted them to the ground using the lines of latitude and longitude printed on them. The margin of each sheet names the surveyors and the years they worked.',
    sure: [
      ['Strong', 'What was printed, by whom, and in which years.'],
      [
        'Limits',
        'The slopes between measured points were sketched by eye. A creek or a ridge can be off by several hundred feet.',
      ],
      ['Limits', 'A blank spot means that nobody drew it. It does not mean that nothing was there.'],
    ],
    deep: [
      'R. B. Marshall drew the Yosemite sheet in 1893 and 1894 and the Mount Lyell sheet in 1898 and 1899. The northwest was surveyed from 1891 to 1896, and the northeast corner from 1905 to 1909.',
      'He named Alger Lake for John Alger, who packed supplies for the survey.',
      'Until about 1935 the Survey drew every topographic map in the field, on a plane table.',
      'The park on this map is larger than today’s. A law of 1905 cut about twelve townships from the east and west sides and added about three in the north.',
      'One name went onto the wrong mountain when the sheets were printed. See Regulation Peak on the page about place names.',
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
    arrive: 'Everyone point north. Now look around at all those arms.',
    leave: 'That map was made with tired legs and a ruler. What could they not see from up there?',
  },

  {
    id: 'lidar',
    nav: 'Under the trees',
    theme: 'Take the forest away, and the Valley floor shows how it was made.',
    s: [
      {
        k: 'lid_trees',
        t: 'Lift the forest off',
        b: ['16 feet', 'the size of the smallest square of bare ground you can see here'],
        p: 'In October 2019 an airplane crossed Yosemite, firing pulses of laser light at the ground. Most of them hit leaves. Enough slipped through the gaps to draw the soil. Slide the forest away and look for anything long, lumpy or curved.',
      },
      {
        k: 'lid_read',
        t: 'Point first, then read it',
        b: ['9 shapes', 'made by ice, water, mud or falling rock'],
        p: 'The camera stops at a shape in the ground. Decide what made it before you see the answer. These are real places. Most of them are a short walk from a road, hidden in plain sight by trees.',
      },
      {
        k: 'lid_tall',
        t: 'Where the giants stand',
        b: ['148 feet', 'a tree has to be about this tall to join the giants of the Valley'],
        p: 'Move the slider to hide the shorter trees first. The ones that stay show you where deep soil, water and shelter come together. Then ask why whole stretches of the floor go empty.',
      },
    ],
    tell: {
      hook: 'A glacier left something in this forest, and most people drive right past it.',
      say: 'In 1906 a survey party had to haul a heavy drawing table up a dome near Little Yosemite Valley. They took the easy way: a smooth, wooded ramp that climbed at a steady angle. It was so even that it could have been built by an engineer. It was a moraine, a line of rubble left by the edge of a glacier. They found it with their feet. Today a laser finds the same shapes in an afternoon, but your feet still work.',
      act: 'Lay a jacket over three or four objects on the ground. Someone who did not see them pokes gently with the end of a stick and says what is underneath. The jacket is the forest. The stick is the laser.',
      ask: 'Walk along this ridge, then walk across it. What carries rocks of every size and sets them down in one long line?',
      door: 'The largest rockfall ever found on this Valley floor sat under the trees for 3,600 years before a map showed its true shape. What else are we standing on?',
    },
    voice: {
      q: 'Some 40 feet high, it rose with steady, uninterrupted grade, as if laid by a careful engineer, carrying its strip of forest with it across the bare, sun-baked granite slope',
      by: 'François Matthes, on the ridge his survey party followed up Moraine Dome in 1906',
      now: 'Matthes went on to draw the most famous map of Yosemite Valley, on foot, with a board and a brass sight. The laser scan agrees with him to a remarkable degree. Slide the trees off the upper Valley and look for ridges like the one he climbed.',
    },
    know: 'The laser times how long each pulse takes to come back. Computers keep only the lowest returns, which are the ground. We drew it in 16-foot squares and lit it from several sides at once. The trees did not come from the laser. Their heights are a computer’s estimate from satellite pictures.',
    sure: [
      ['Strong', 'The shape of the bare ground.'],
      ['Strong', 'The El Capitan rock avalanche fell about 3,600 years ago. Cosmic rays dated its boulders.'],
      [
        'Probable',
        'Which ridges are moraines. They match the geologic map, and geologists have read the biggest ones the same way for more than a century.',
      ],
      ['Limits', 'Tree heights are estimates. Any single tree may be off by many feet.'],
      [
        'Limits',
        'We left the scan coarse on purpose. Some of what lies under these trees belongs to Native families, and its places are not ours to point out.',
      ],
    ],
    deep: [
      'The El Capitan rock avalanche: about 3.75 million cubic yards, or 8 million tons. It ran nearly 2,200 feet past the foot of the cliff, about 1,400 feet wide and at least 60 feet deep.',
      'Four of five dated boulders came out between 3,400 and 3,700 years old. An earthquake on the Owens Valley fault is the likely trigger.',
      'In 1930 Matthes called it a “hummocky mass, partly obscured by a growth of trees and brush.” A laser map in 2006 showed its outline clearly.',
      'Galen Clark blasted boulders out of the El Capitan moraine in 1879 to drain the meadow above it. Rivers cut deeper after that.',
      'From 9 feet up to the tallest, the trees here were found by looking for the highest point in each 80-foot square of the canopy map.',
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
    arrive: 'Walk the next minute without talking. Raise a hand when your feet feel the ground start to climb.',
    leave: 'So the ground keeps a record. What else around here does?',
  },

  {
    id: 'line',
    nav: 'One long line',
    theme: 'Squeeze the life of this granite into one year, and you arrive with 24 seconds to go.',
    s: [
      {
        k: 'line_year',
        t: 'All of it in one year',
        b: ['1 minute = 200 years', 'when 105 million years become one year'],
        p: 'El Capitan’s granite hardens at midnight on January 1. Step through the year and watch the bars. For a long time only the first one moves. Everything a visitor comes to see happens on the last day, and everything on the signs happens in the last minute.',
      },
      {
        k: 'line_zoom',
        t: 'Zoom in on time',
        b: ['105 million years', 'down to a single lifetime'],
        p: 'Slide to zoom. The right edge is always today. At first there is only rock. Then ice shows up, then people, then a tree, then a park. Things that looked like one thin line turn out to have room for thousands of years.',
      },
      {
        k: 'line_walk',
        t: 'Turn your steps into years',
        b: ['Your steps', 'turn into years'],
        p: 'Choose a story and the number of steps you have. The handbook works out where each event falls. Print the page and take it outside.',
      },
    ],
    tell: {
      hook: 'If the life of this rock were one calendar year, every date on every sign in this park would fit in the last minute.',
      say: 'El Capitan’s granite hardens at midnight on New Year’s Day. Half Dome’s comes in February. Then almost nothing you would recognize until December. The Valley starts to cut deep eleven days before Christmas. The ice comes and goes. On New Year’s Eve, about ten past eleven at night, people are here. The Grizzly Giant sprouts at a quarter to twelve. The national park is 41 seconds old.',
      act: 'Pace it out. Use the walk on this page: a hundred steps along a trail, one person at each event. Most of the group will be crowded into the last step. Have them look back.',
      ask: 'Which of these surprised you by being so late?',
      door: 'A long life is 24 seconds on this clock. What do you want to do with yours?',
    },
    voice: {
      q: '… we have been present in the region for over ten thousand years.',
      by: 'North Fork Rancheria of Mono Indians of California, in Voices of the People, 2019',
      now: 'That is fifty minutes before midnight on the last day. The first soldiers rode in 52 seconds before midnight. When someone says that Yosemite was “discovered” in 1851, this is the picture to have in your head.',
    },
    know: 'Crystals in the granite are dated by uranium turning into lead. Moraines and fallen boulders are dated by atoms that cosmic rays make in fresh rock. Trees are dated by rings. The last 175 years come from letters, laws and newspapers. The one-year clock is plain arithmetic: each age divided by 105 million years.',
    sure: [
      ['Strong', 'El Capitan’s granite is about 105 million years old. The written dates are exact.'],
      ['Probable', 'The Valley’s deep cutting began about 5 million years ago. The evidence allows 10 to 4.'],
      ['Probable', 'The Grizzly Giant’s age, 2,995 years, give or take 250.'],
      [
        'Probable',
        'How long people have lived here. The park says as long as 8,000 years, the North Fork Rancheria says over 10,000, and several tribes say since time immemorial.',
      ],
    ],
    deep: [
      'On the one-year clock a day is 287,700 years, an hour is 12,000 years, a minute is 200 years and a second is 3⅓ years.',
      'Half Dome’s rock: February 12 to 26. Dinosaurs end: May 16. First glaciers: December 23. Peak of the last ice: December 31, 10:20 p.m. Ice leaves the Valley: 10:45 p.m.',
      'People, by the North Fork Rancheria’s account: 11:10 p.m. By the park’s: 11:20 p.m. El Capitan rock avalanche: 11:42 p.m. Grizzly Giant: 11:45 p.m.',
      'The Mariposa Battalion: 52 seconds left. The Yosemite Grant: 49. The national park: 41. The National Park Service: 33. The first of our satellite pictures: 13.',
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
    arrive: 'Take one step. On the trail of time we are about to walk, that was a million years.',
    leave: 'Twenty-four seconds each. Let’s spend a few of them looking at this.',
  },
];
