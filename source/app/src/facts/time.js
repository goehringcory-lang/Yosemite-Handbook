// Facts, quick numbers and program tips for "Time machine". The format is described in land.js.
export const TIME = {
  sat: {
    what: 'Satellites have photographed Yosemite every summer since 1984. This page holds 42 of their pictures, one from each late summer, so you can watch fires burn and plants grow back.',
    glance: [
      ['42', 'summers, one picture each'],
      ['438 miles', 'how high the Landsat satellites fly'],
      ['30 meters', 'of ground in one dot, about the width of a baseball infield'],
      ['16 days', 'between visits by one satellite'],
      ['79,151 acres', 'burned in the park by the Rim Fire of 2013'],
      ['$0', 'for a picture since 2008. It was $4,000 in 1995'],
    ],
    scenes: ['Forty-two summers in a minute', 'One piece of ground, every year', 'Two summers side by side'],
    facts: [
      [
        'What the pictures show',
        [
          [
            'The biggest change in all 42 pictures is the Rim Fire of 2013.',
            'It burned 79,151 acres inside the park by the park’s own fire map. That year’s picture was taken on August 24, one week after the fire began.',
            'landsat firehist',
          ],
          [
            'The Ackerson Fire of 1996 comes second.',
            'It burned 46,875 acres in the park. Third is the Ferguson Fire of 2018, with 11,124.',
            'firehist',
          ],
          [
            'One hillside above Foresta burned to nothing twice.',
            'Its plant reading fell from 65 to 0 in the fire of 1990, and took 12 years to climb back to 60. In 2009 it burned to 0 again. That time it was back in six years.',
            'landsat',
          ],
          [
            'Green comes back long before the forest does.',
            'Grass and brush can turn a burn green in a few years. Shade and big trees take a lifetime or more.',
            'landsat',
          ],
          [
            'A forest near the Merced Grove faded without any fire.',
            'Between the summers of 2015 and 2016 its reading fell from 72 to 54. Drought had weakened the trees, and bark beetles were killing pines all over the Sierra. Ten years later it has not come back.',
            'landsat mortality',
          ],
          [
            'You can see the wet years and the dry ones.',
            'Late in the summer of 2015 there is almost no snow. At the end of August 2023 the high country is still white.',
            'landsat',
          ],
        ],
      ],
      [
        'The satellites',
        [
          [
            'Landsat 5 was built to last three years. It worked for almost twenty-nine.',
            'It took more than 2.5 million pictures of the Earth.',
            'landsat5',
          ],
          [
            'The pictures became free in 2008, and then everybody wanted them.',
            'Before that people used about 53 a day. After it they used 5,775.',
            'landsatfree',
          ],
          [
            'The satellites see light that we cannot.',
            'Healthy leaves bounce back a kind of infrared light. Burned ground sends back a different kind. Comparing the two shows how much is alive in each dot.',
            'landsat nbr',
          ],
          [
            'Since 2015 two more satellites, from Europe, have helped.',
            'Their dots can be as small as 10 meters.',
            'sentinel',
          ],
        ],
      ],
    ],
    tips: {
      fact: 'If you came here as a child, your summer is in one of these pictures.',
      where: 'The Big Oak Flat Road above Foresta, or anywhere with a burned hillside in view.',
      care: 'The plant readings are this project’s own work and have not been published. Say “green again”, not “the forest is back”.',
      tricks: ['Ask for the year when somebody first came here. Show that summer first, and then today.'],
      school: [
        [
          'Grade 3',
          '3-LS4-4',
          'Choose one burned place. What could live there one year later, and thirty years later?',
        ],
        ['Grade 5', '5-ESS2-1', 'Use two pictures to show how fire, plants and water change each other.'],
        [
          'Middle school',
          'MS-LS2-4',
          'Read the graph for one spot. Write down the evidence for what happened, and when.',
        ],
      ],
      epc: 'III',
    },
  },

  oldmap: {
    what: 'The first detailed government map of Yosemite was made between 1891 and 1909 by people who climbed the summits with a drawing board. Slide it away, and today’s satellite picture is underneath.',
    glance: [
      ['1897', 'when the sheet with Yosemite Valley was printed'],
      ['4', 'sheets of paper cover the park'],
      ['4 summers', 'for R. B. Marshall to draw most of it'],
      ['2 summits', 'and a straight edge put a peak on the map'],
      ['1905', 'when Congress cut the park down in size'],
      ['1 peak', 'got the wrong name'],
    ],
    scenes: ['The 1890s and today', 'Nine things to find on the old map', 'Make a map the old way'],
    facts: [
      [
        'How it was made',
        [
          [
            'Before airplanes, making a map meant climbing.',
            'A surveyor carried a drawing board to a summit and drew a line toward every peak in sight. Then came another summit, and more lines. Where two lines crossed, the peak went on the map.',
            'matthes topo',
          ],
          [
            'R. B. Marshall drew most of the park in four summers.',
            'He worked on the Yosemite sheet in 1893 and 1894, and on the Mount Lyell sheet in 1898 and 1899.',
            'topo farquhar',
          ],
          [
            'The slopes between the measured points were sketched by eye.',
            'A creek or a ridge can be off by several hundred feet.',
            'topo',
          ],
          ['Until about 1935 the government drew all of its detailed maps outdoors like this.', '', 'matthes'],
        ],
      ],
      [
        'What it shows',
        [
          [
            'Yosemite Valley was not in the national park.',
            'California ran it from 1864 to 1906. The park of 1890 went around it like a doughnut.',
            'topo founding',
          ],
          [
            'Hetch Hetchy was still a valley with a river in it.',
            'The dam came about 25 years after the surveyors.',
            'topo hetch',
          ],
          [
            'The Lyell Glacier was one wide sheet of ice.',
            'Two small patches are left, and they no longer creep downhill.',
            'topo lyell',
          ],
          [
            'The park was bigger.',
            'In 1905 Congress cut about twelve townships from its east and west sides and added about three in the north. A township is 36 square miles.',
            'hall topo',
          ],
          [
            'Mirror Lake was dammed and dug out to keep it a lake.',
            'A low dam went up in 1889. The last digging was in 1971. Now the lake is turning into a meadow.',
            'greene',
          ],
          [
            'The names Tenaya and Hetch Hetchy are on the map.',
            'Nothing on it says whose names they were, or that people still lived here.',
            'topo',
          ],
        ],
      ],
      [
        'Mistakes that stayed',
        [
          [
            'The map says “Lambert Dome”.',
            'It should be Lembert, for John Lembert, who settled in Tuolumne Meadows in 1885 and sold butterflies to museums.',
            'topo farquhar',
          ],
          ['The name Regulation Peak was printed on the wrong mountain.', 'It is still there.', 'farquhar topo'],
        ],
      ],
    ],
    tips: {
      fact: 'The people who made this map had to climb to a summit for every few peaks that they drew.',
      where: 'Any open summit or dome. Sentinel Dome was one of the old map points.',
      care: 'A blank place on an old map means that nobody drew it. It does not mean that nobody lived there.',
      tricks: ['Print the old map of the place where you stand, and let the group find what is gone.'],
      school: [
        [
          'Grade 3',
          'History 3.3',
          'Compare the old map and the new picture. List three things that stayed and three that went.',
        ],
        ['Grade 4', '4-ESS2-2', 'Use a map to find where the peaks, valleys and lakes are. Is there a pattern?'],
        ['Middle school', 'MS-ESS2-2', 'Measure how far a glacier or a river has moved between the two.'],
      ],
      epc: 'II',
    },
  },

  lidar: {
    what: 'In October 2019 an airplane measured the ground of Yosemite with pulses of laser light. With the trees taken off the picture you can see the edges of old glaciers, lost river bends and piles of fallen rock.',
    glance: [
      ['October 2019', 'when the airplane flew'],
      ['16 feet', 'the size of the squares on this picture'],
      ['8 million tons', 'of rock in the great El Capitan rockfall'],
      ['3,600 years', 'since it fell'],
      ['9', 'shapes to find and read'],
      ['148 feet', 'or more: the tallest trees in the Valley'],
    ],
    scenes: ['Take the forest off', 'Nine shapes and what made them', 'Where the tallest trees stand'],
    facts: [
      [
        'What the ground shows',
        [
          [
            'About 3,600 years ago part of El Capitan fell.',
            'Eight million tons of rock ran almost half a mile out from the cliff. The pile pushed the Merced River into a bend that is still there.',
            'uhr rflog',
          ],
          [
            'An earthquake probably set off this rockfall from El Capitan.',
            'Four of five boulders date to between 3,400 and 3,700 years ago. A fault in the Owens Valley moved at about the same time.',
            'uhr',
          ],
          [
            'The long, low ridge across the Valley floor is a glacier’s front edge.',
            'It is the El Capitan moraine. The ice stood there for a while and piled up rubble.',
            'lidar geology',
          ],
          [
            'In 1879 Galen Clark blasted boulders out of that ridge.',
            'He wanted to drain the meadow above it. The river has cut deeper since then.',
            'matthes',
          ],
          [
            'Two glaciers met near Happy Isles.',
            'Each carried rubble along its edge, and where they joined it ran down the middle. The ridge is still there.',
            'lidar',
          ],
          [
            'The Merced River has moved again and again.',
            'Curved grooves in the meadows are its old bends. In a wet spring they fill first.',
            'lidar meadows',
          ],
          [
            'Yosemite Creek has built a fan.',
            'Below the fall it slows down, drops its gravel, blocks its own path and finds another one.',
            'lidar',
          ],
          [
            'Some gutters have raised rims on both sides.',
            'Mud and boulders made them, moving together like wet concrete. Water alone does not leave rims.',
            'lidar',
          ],
        ],
      ],
      [
        'How it works',
        [
          [
            'The laser times how long each pulse takes to come back.',
            'Most pulses hit leaves. A few slip through the gaps and reach the soil, and those draw the ground.',
            'lidar',
          ],
          [
            'The tree heights did not come from the laser.',
            'A computer estimated them from satellite pictures. Any single tree can be off by many feet.',
            'canopy',
          ],
          [
            'In 1906 a survey crew found one of these ridges with their feet.',
            'They used it as a ramp to haul a heavy drawing table up Moraine Dome. François Matthes wrote that it rose “with steady, uninterrupted grade, as if laid by a careful engineer.”',
            'matthes',
          ],
        ],
      ],
    ],
    tips: {
      fact: 'There is a pile of eight million tons of rock under the trees below El Capitan, and most people drive past without knowing it.',
      where: 'The road and paths west of El Capitan Meadow, or the low ridge at the El Capitan bridge.',
      care: 'We drew the ground coarsely on purpose. Some of what lies under the trees belongs to Native families. If you find an old place, leave it alone and do not point it out.',
      tricks: ['Walk along a moraine, then walk across it. People feel the shape before they see it.'],
      school: [
        ['Grade 2', '2-ESS2-2', 'Build the Valley in a tray of sand, with walls, a river, a fan and a ridge.'],
        ['Grade 4', '4-ESS2-1', 'Pour water, then slide ice, over sand. Compare the shapes that they leave.'],
        ['Middle school', 'MS-ESS2-2', 'Pick one shape. List the evidence that ice, water or falling rock made it.'],
      ],
      epc: 'III',
    },
  },

  line: {
    what: 'El Capitan’s granite is about 105 million years old. If you squeeze that time into one year, people arrive less than an hour before midnight on the last day.',
    glance: [
      ['105 million', 'years: the age of El Capitan’s granite'],
      ['200 years', 'in one minute of that year'],
      ['December 20', 'when the Valley starts to cut deep'],
      ['50 minutes', 'before midnight: people'],
      ['41 seconds', 'before midnight: the national park'],
      ['24 seconds', 'a human life of 80 years'],
    ],
    scenes: ['All of it in one year', 'Zoom in on time', 'Walk it'],
    facts: [
      [
        'The first 364 days',
        [
          [
            'El Capitan’s granite turned solid about 105 million years ago.',
            'It cooled miles underground, below a line of volcanoes.',
            'granite geology',
          ],
          [
            'Half Dome’s rock is younger.',
            'It hardened between about 93 and 89 million years ago. On the one-year clock that is the middle of February.',
            'granite coleman',
          ],
          ['The dinosaurs died out 66 million years ago.', 'On this clock it is only the middle of May.', 'geology'],
          [
            'The Valley is much younger than its rock.',
            'It began to cut deep about 5 million years ago, or as many as 10. That is the last two weeks or so of December.',
            'cuffey',
          ],
          ['The first glaciers came about 2.5 million years ago.', 'It is December 23.', 'geology'],
        ],
      ],
      [
        'The last day',
        [
          [
            'The last great ice was at its peak about 20,000 years ago.',
            'That is 10:20 at night on December 31. By 10:45 the ice had left the Valley.',
            'geology glaciers',
          ],
          [
            'People were here by at least 8,000 years ago, at 11:20 p.m.',
            'The North Fork Rancheria of Mono Indians says that its people have been here for more than 10,000 years. That would be 11:10.',
            'tribes founding',
          ],
          ['Part of El Capitan fell at 11:42 p.m., about 3,600 years ago.', '', 'uhr'],
          [
            'The Grizzly Giant began to grow at 11:45 p.m.',
            'The tree is about 2,995 years old, give or take 250.',
            'seqfs seqres',
          ],
        ],
      ],
      [
        'The last minute',
        [
          ['Soldiers drove the people out of the Valley 52 seconds before midnight, in 1851.', '', 'disrupt'],
          ['The law of 1864 came at 49 seconds, and the national park at 41.', '', 'law1864 founding'],
          [
            'A person who lives to be 80 gets 24 seconds.',
            'The dates are real. The seconds are plain arithmetic.',
            'granite',
          ],
        ],
      ],
      [
        'How we know',
        [
          [
            'Granite holds tiny crystals that keep time.',
            'Uranium inside them turns into lead at a steady rate.',
            'granite',
          ],
          [
            'Rays from space date the ice and the rockfalls.',
            'They make rare atoms in fresh rock from the day that it is uncovered.',
            'uhr cuffey',
          ],
          ['Tree rings date the trees, and letters and laws date the last 175 years.', '', 'seqres'],
        ],
      ],
    ],
    tips: {
      fact: 'If this rock’s life were one year, everything on every sign in the park would fit into the last minute.',
      where: 'A straight, level path with room for a hundred steps, such as Cook’s Meadow.',
      care: 'People were here long before 1851. When someone says that Yosemite was “discovered” then, show them the clock.',
      tricks: ['Give each event to a different person on a card. Let them find their own place in the line.'],
      school: [
        ['Grade 2', '2-ESS1-1', 'Sort events into fast and slow: a rockfall, a flood, a glacier, a canyon.'],
        ['Grade 4', '4-ESS1-1', 'Put rock, ice and river in order, and say how you know which came first.'],
        [
          'Middle school',
          'MS-ESS1-4',
          'Make a scale for 105 million years on a strip of paper. What is too thin to draw?',
        ],
      ],
      epc: 'III',
    },
  },
};
