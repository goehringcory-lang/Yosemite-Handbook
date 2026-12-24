// The Trees page (its id is still "forest", so that saved facts, notes and links keep working): quick numbers, facts,
// program tips and the introduction. The format is described in land.js. Fire has its own page, so nothing here is about
// fire. Sentences that other files point to by their first words (trivia_questions.js, facts/tools.js) are kept as they
// were.
export const TREES_PAGE = {
  what: 'About 35 kinds of trees grow wild in Yosemite, and each keeps to its own range of elevation. Oaks and gray pine stand lowest, then ponderosa pine, then red fir and Jeffrey pine, then lodgepole. The last trees are whitebark pines.',
  glance: [
    ['35', 'kinds of trees grow wild here'],
    ['5', 'elevation zones, from oak woodland to bare alpine ground'],
    ['3.5°F', 'cooler with every 1,000 feet you climb'],
    ['500 feet', 'higher: where the same tree grows on sunny slopes'],
    ['236 feet', 'tall: the largest known pine on Earth, a sugar pine in this park'],
    ['5, 3 or 2', 'needles in a bundle: count them to sort most pines'],
  ],
  scenes: [
      'Climb from the oaks to the last trees',
      'Every tree’s range, side by side',
      'Two sides of one mountain',
      'Which tree leads where',
      'The forest of the 1930s and of 1997',
      'What tree is this?',
    ],
  facts: [
    [
      'The zones, from the bottom up',
      [
        [
          'Foothill woodland, up to about 3,000 feet: oaks and gray pine.',
          'Blue oak, interior live oak, buckeye and gray pine grow around El Portal, where summers are hot and dry and it hardly ever snows. Less than 1% of the park is in this zone.',
          'plants vanwag20',
        ],
        [
          'Lower montane forest, from about 3,000 feet: ponderosa pine and black oak.',
          'Incense-cedar, sugar pine, white fir, Douglas-fir and canyon live oak grow with them. Yosemite Valley and the giant sequoias are in this zone.',
          'plants',
        ],
        [
          'Upper montane forest, from about 6,000 feet: red fir and Jeffrey pine.',
          'Snow can lie six feet deep until June. Firs lead where the soil is deep and moist, and pines where it is thin and dry.',
          'plants north16',
        ],
        [
          'Subalpine forest, from about 8,000 feet: lodgepole pine, western white pine and mountain hemlock.',
          'Snow lies three to nine feet deep. Hemlock takes the moist places and lodgepole the drier ones. Close to tree line whitebark pine joins the lodgepole.',
          'plants parker89',
        ],
        [
          'The park and the scientists do not agree on where the trees end.',
          'Park pages start the treeless alpine zone at about 9,500 feet. Scientists who sorted the park’s forests put it near 10,800. In our count crews met whitebark pine in 40 of 100 plots near 10,500 feet.',
          'plants vanwag20 treeplots',
        ],
        [
          'The highest trees that crews found were three whitebark pines at 12,000 feet.',
          'They stood on the Kuna Crest in 1991, and none was as tall as a person.',
          'treeplots',
        ],
        [
          'The zones have no hard edges.',
          'One tree thins out as the next comes in. At 6,500 feet crews met white fir in 54 of 100 plots and red fir in 21. At 7,500 feet it was 34 and 40. An old park book on trees calls the heights “only an approximation.”',
          'treeplots tresidder',
        ],
        [
          'Red fir leads on more of the park than any other tree.',
          'It is the main tree on about 111,000 acres. Lodgepole pine comes next with 80,000 and western white pine third with 68,000. This is our count from the park’s 1997 map.',
          'treemap',
        ],
        [
          'The lower forest mixes the most kinds of trees.',
          'Crews noted 26 kinds between 3,000 and 6,000 feet, and 10 between 8,000 and 10,800. The richest plot had eight kinds side by side, near Pohono Bridge in Yosemite Valley.',
          'treeplots',
        ],
        [
          'Old books use other names for the zones.',
          'Upper Sonoran is the foothills, Transition the lower montane forest, Canadian the upper montane and Hudsonian the subalpine. Grinnell and Storer sorted the life of Yosemite by them in 1924.',
          'tresidder gszones',
        ],
      ],
    ],
    [
      'What puts a tree where it is',
      [
        [
          'Climb 1,000 feet and the air is about 3.5°F cooler.',
          'By that rule Tioga Pass is about 20 degrees cooler than Yosemite Valley. In 1924 Grinnell and Storer called temperature the main reason for the zones, ahead of height, moisture and soil.',
          'weather gszones',
        ],
        [
          'Low on the mountain, trees run short of water. High up, they run short of summer.',
          'Scientists compared 17 kinds of trees here with the climate where they stand. Gray pine lives with the greatest shortage of water, and whitebark pine with the smallest.',
          'lutz10 sekisub',
        ],
        [
          'Forests all over the world stop where the growing season is shorter than about three months.',
          'Trees need at least 94 days of it, averaging 43.5°F or more. In Yosemite the forest stops near 10,800 feet.',
          'treeline vanwag20',
        ],
        [
          'Red fir takes over where most of the winter’s water falls as snow.',
          'Deep snow melts late and shortens the dry season. In one river basin north of here the snow on April 1 is about 15 inches deep among the pines at 5,200 feet and 85 inches among the red firs at 7,400.',
          'north16',
        ],
        [
          'The same tree grows about 500 feet higher on a sunny slope.',
          'Slopes that face south are warmer and drier. We compared the two sides for 13 kinds of trees on the park’s map, and all 13 stood higher in the sun. This is our own count and it is not published.',
          'treemap north16',
        ],
        [
          'Some trees pick a side of the mountain.',
          'Of the steep north and south slopes that Douglas-fir leads, 88 acres in 100 face north. For mountain hemlock it is 82, and for Sierra juniper only 11. This is our own count and it is not published.',
          'treemap',
        ],
        [
          'The two walls of Yosemite Valley carry different trees.',
          'The south wall is shaded and cool. The north wall takes in the sun and throws the heat back, so trees of hotter, drier country can live there.',
          'tresidder',
        ],
        [
          'The soil under the giant sequoias can hold more water than any other forest soil here.',
          'It has room for about six and a half inches of water. Under sugar pine it is a little over five, and under white fir four and a half.',
          'lutz10',
        ],
        [
          'Sierra juniper and Jeffrey pine hold the granite domes.',
          'They root in cracks where there is hardly any soil. A study in 1989 counted them as a type of forest of their own.',
          'parker89',
        ],
      ],
    ],
    [
      'How they get by',
      [
        [
          'Near tree line the whitebark pine lies down.',
          'Wind, ice and long snow cover keep it as low as a shrub. Such trees are called krummholz, German for “crooked wood.” The thickest one that crews measured near 10,500 feet was 37 inches through. At 11,200 feet it was two and a half.',
          'sekisub treeplots',
        ],
        [
          'Blue oaks can drop their leaves in a bad drought.',
          'It saves water. Most of them leaf out again the next spring.',
          'oakdrought',
        ],
        [
          'California buckeye drops its leaves at the start of summer.',
          'They come out from March on, while the ground is wet, and in the Sierra foothills they are gone by late spring or early summer. What is left is bare branches with big brown seeds. The seeds are poisonous, and the flowers can kill honey bees.',
          'buckeye',
        ],
        [
          'Some trees here live more than 1,000 years.',
          'Giant sequoia, Sierra juniper, whitebark pine and Douglas-fir all can.',
          'seqres',
        ],
      ],
    ],
    [
      'Tell them apart',
      [
        [
          'You can sort most pines by counting needles.',
          'Five in a bundle: sugar pine, western white pine or whitebark. Three: ponderosa, Jeffrey, gray or knobcone pine. Two: lodgepole. The single-leaf pinyon has one.',
          'cones',
        ],
        [
          'Your elevation is the second clue.',
          'A pine with three needles is most likely a ponderosa at 4,000 feet and a Jeffrey at 7,000. One with five needles is most likely a sugar pine at 6,000 feet, a western white pine at 8,000 and a whitebark at 10,500.',
          'treeplots',
        ],
        [
          'Most pine needles grow in bundles. Fir needles grow one by one.',
          'Ask that first about any tree with needles. The one pine with single needles is the single-leaf pinyon.',
          'redfir',
        ],
        [
          'Three big trees here have scales, not needles.',
          'Flat, lacy sprays are incense-cedar. Sharp scales all around the twig are giant sequoia. A stout trunk on bare granite with blue berries is Sierra juniper.',
          'cones',
        ],
        [
          'Jeffrey pine smells sweet.',
          'Put your nose in a crack of the bark. Some people say vanilla and some say pineapple. Its cones do not prick your hand the way ponderosa cones do.',
          'cones',
        ],
        [
          'The sugar pine has the longest cones of any conifer.',
          'Most are about a foot long. The longest on record was almost two feet.',
          'twocon',
        ],
        [
          'A bristle at the tip of every lobe means black oak.',
          'Blue oak and valley oak have no bristles. Canyon live oak and interior live oak keep their leaves all winter.',
          'broadleaf',
        ],
      ],
    ],
    [
      'Big, old and useful',
      [
        [
          'The largest known pine in the world grows in Yosemite.',
          'It is a sugar pine 236 feet tall and 8.7 feet thick, measured in August 2024. No other pine is known to hold as much wood.',
          'mossy',
        ],
        [
          'The tallest trees stand in the middle of the mountain.',
          'Field crews measured 430 trees between 1988 and 1993. The tallest was a 240-foot sugar pine below 5,000 feet. Above 9,000 feet none was taller than 82 feet.',
          'treeplots',
        ],
        ['A big tree is not always an old one.', 'Large sequoias are often large because they grew fast.', 'seqres'],
        [
          'The best wood of the incense-cedar goes into pencils.',
          'It is soft, straight and easy to sharpen. The tree belongs to the cypress family and is no true cedar.',
          'silvcedar twocon',
        ],
        [
          'Jeffrey pine helped to set the zero on the gasoline scale.',
          'Its resin gives heptane, a liquid that makes an engine knock. In 1930 pure heptane became 0 on the octane scale, and early batches were made from this tree.',
          'octane heptane',
        ],
      ],
    ],
    [
      'What is changing',
      [
        [
          'Yosemite lost about a quarter of its large trees between the 1930s and the 1990s.',
          'Two surveys of the whole park show it. That was before the long droughts of this century.',
          'lutz mortality',
        ],
        [
          'California lost about 142 million trees from 2012 to 2018.',
          'Drought weakened them and bark beetles finished the job.',
          'mortality',
        ],
        [
          'A thirsty tree cannot fight a beetle.',
          'It pushes beetles out with sap, and sap takes water. Incense-cedar alone is home to at least six kinds of bark beetle.',
          'mortality',
        ],
        [
          'In the drought of 2012 to 2016 beetles chose the biggest sugar pines.',
          'They died whether they were short of water or not. Among incense-cedars it was the small, thirsty trees. Scientists followed both in Sequoia National Park.',
          'twocon',
        ],
        [
          'About one in seven sugar pines was dead in 2023.',
          'Crews measured 1,730 sugar pines in 59 plots.',
          'sugar',
        ],
        [
          'The young of a tiny moth once killed whole forests.',
          'Needleminers eat lodgepole needles from the inside. In the 1950s about 46,000 acres of gray, dead trees were called ghost forests.',
          'ghost',
        ],
        [
          'Scientists expect trees here to run shorter of water.',
          'A study in 2010 figured that the yearly shortage would be 23% greater in 2020 to 2049 than in 1971 to 2000. Western white pine and mountain hemlock may feel it most, because they already stand near the dry edge of what they can take.',
          'lutz10',
        ],
      ],
    ],
    [
      'How we know',
      [
        [
          'The elevation ranges on this page come from 711 field plots in and around the park.',
          'Crews wrote down the trees on them from 1988 to 1993 and again in 1998 and 1999. We counted how often each tree turned up at each height.',
          'treeplots',
        ],
        [
          'A map from 1997 shows which tree leads in each patch of forest.',
          'It was drawn from air photographs and checked on the ground. Its types were right at least three times in four.',
          'treemap',
        ],
        [
          'Scientists visit the same trees every five years.',
          'Each one has a tag, down to saplings as thin as a finger. The first plots were set up in the early 1990s.',
          'plots',
        ],
        [
          'Crews measured trees all over the park in the 1930s.',
          'Their notes are good enough to compare with today.',
          'lutz',
        ],
      ],
    ],
    [
      'The map of the 1930s',
      [
        [
          'In the 1930s crews mapped the trees of the park on foot.',
          'They worked here from 1932 to 1936 under Albert Wieslander of the Forest Service. Their map is one of the best records of the forest before the long years without fire did their work.',
          'ob_veg37',
        ],
        [
          'Ponderosa pine led on about 63,000 acres then, and on about 39,000 in 1997.',
          'A fifth of the old pine forest had turned into forest of white fir, sugar pine and Douglas fir. Another eighth was brush and grass, most of it where the large fires of 1990 and 1996 had burned. The two maps were made in different ways, so take the numbers as rough. The comparison is ours.',
          'ob_veg37 treemap',
        ],
        [
          'On the west side of the Sierra there are fewer big trees and more small ones than in the 1930s.',
          'In most zones big trees are 41 to 60 percent fewer. Small trees, 4 to 12 inches thick, are 20 to 148 percent more. Scientists compared old and new counts from the central and northern Sierra.',
          'ob_dolanc',
        ],
      ],
    ],
  ],
  tips: {
    fact: 'Tell me how high we are and I can guess the tree. With three needles in a bundle it is most likely a ponderosa at 4,000 feet and a Jeffrey at 7,000.',
    where:
      'Anywhere with three kinds of trees in reach. The road from El Portal to Tioga Pass climbs through every zone, from oaks to whitebark pine. The top part is closed in winter.',
    care: 'Do not stop under dead trees, above all in wind. When you name a tree by elevation alone, say “most likely.” Let people smell the bark and hold a cone, and leave both where they were.',
    tricks: [
      'Hand out one pine needle bundle each and ask people to find others who hold the same kind.',
      'Give every small group one height on the mountain: 2,000, 4,000, 7,000, 9,000 or 12,000 feet. They guess which trees and animals live there. Then check it together.',
    ],
    school: [
      ['Grade 2', '2-LS4-1', 'Count the kinds of trees in a shady place and a sunny place. Which has more?'],
      ['Grade 3', '3-LS4-3', 'Match four trees to four places: hot and dry, deep snow, wet meadow, windy ridge.'],
      [
        'Middle school',
        'MS-LS2-1',
        'Use the ranges of two trees as evidence. What runs short at the bottom of each range, and what at the top?',
      ],
    ],
    epc: 'II',
  },
  intro: {
    text: [
      'About 35 kinds of trees grow wild in Yosemite, and they are sorted by height. At the park’s western edge, near 2,000 feet, blue oak, interior live oak and gray pine stand apart in dry grass. This is the foothill woodland. From about 3,000 feet the lower montane forest begins, with ponderosa pine, black oak, incense-cedar, sugar pine and white fir, and with the giant sequoias in their three groves. From about 6,000 feet, where deep snow can last until June, red fir and Jeffrey pine lead the upper montane forest. From about 8,000 feet lodgepole pine, western white pine and mountain hemlock make up the subalpine forest. The highest trees of all are whitebark pines, shorter with every step up, until only the low plants of the alpine zone are left.',
      'Climate draws these zones. The air cools by about 3.5°F for every 1,000 feet you climb, and the supply of water changes with it. Low on the mountain hardly any rain falls all summer. Blue oaks may drop their leaves in a drought to save water, and buckeyes stand bare by early summer. Higher up, more of the winter’s water falls as snow. It melts late and shortens the dry season, and where most of the water comes as snow, red fir takes over. Near tree line the trouble is cold. All over the world forests stop where the growing season is shorter than about three months or averages colder than about 43.5°F.',
      'Height is only the first part of a tree’s address. The second is the slope. Slopes that face south are warmer and drier, so the same kind of tree stands higher there, by about 500 feet in our own reading of the park’s map. In Yosemite Valley the shaded south wall and the sunny north wall carry different trees at the same height. The third part is the ground. Firs lead where the soil is deep and moist and pines where it is thin and dry. The soil under the giant sequoias can hold more water than any other forest soil in the park. Juniper and Jeffrey pine root in the cracks of granite domes, and alder and cottonwood follow the streams. So the zones slant and overlap, and none of them has a hard edge.',
      'Once you know the order, the trees tell you where you are. A pine with three needles in a bundle is most likely a ponderosa at 4,000 feet and a Jeffrey at 7,000. The order is old, but it is not fixed. The park lost about a quarter of its large trees between the 1930s and the 1990s, and drought and beetles killed about 142 million trees across California from 2012 to 2018. North of the park the lower edge of the ponderosa forest moved more than 1,700 feet uphill between 1850 and 1996. Scientists expect trees here to run shorter of water in the coming decades, and western white pine and mountain hemlock may be among the first to feel it.',
    ],
    src: 'treeintro plants treeplots treemap weather oakdrought buckeye north16 treeline tresidder lutz10 parker89 broadleaf lutz mortality cceco',
  },
};

// Sources that sources.js did not have yet.
export const TREE_SOURCES = {
  treeplots: [
    'Park vegetation plots, 1988 to 1999, our count',
    'https://irma.nps.gov/DataStore/Reference/Profile/2288594',
  ],
  treemap: ['Park vegetation map, 1997, our count', 'https://irma.nps.gov/DataStore/Reference/Profile/1047770'],
  treeintro: [
    'Broadleaved Trees of Yosemite: introduction',
    'https://www.yosemite.ca.us/library/broadleaved_trees/introduction.html',
  ],
  tresidder: [
    'Trees of Yosemite: life zones',
    'https://www.yosemite.ca.us/library/trees_of_yosemite/life_zones.html',
  ],
  gszones: [
    'Grinnell & Storer 1924: life zones',
    'https://npshistory.com/publications/yose/grinnell-storer/distribution.htm',
  ],
  parker89: ['Parker 1989, Vegetatio', 'https://link.springer.com/article/10.1007/BF00217981'],
  lutz10: ['Lutz and others 2010, Journal of Biogeography', 'https://pubs.usgs.gov/publication/70176785'],
  vanwag20: ['van Wagtendonk and others 2020, Fire Ecology', 'https://doi.org/10.1186/s42408-020-00079-9'],
  north16: [
    'North and others 2016, Montane forests',
    'https://northlab.faculty.ucdavis.edu/wp-content/uploads/sites/195/2016/02/Montane-Forests-North-2016.pdf',
  ],
  silvblue: ['US Forest Service: Blue oak', 'https://research.fs.usda.gov/silvics/blue-oak'],
  treeline: ['Paulsen & Körner 2014, Alpine Botany', 'https://doi.org/10.1007/s00035-014-0124-0'],
  sekisub: [
    'NPS: Subalpine forests, Sequoia and Kings Canyon',
    'https://www.nps.gov/seki/learn/nature/subalpine-forests.htm',
  ],
};

// Visitor questions: [question, answer, a question to hand back, more if they want it, subject, page, source, link]
export const TREE_QA = [
  [
    'Is that a giant sequoia?',
    'Most likely it is an incense-cedar. Both have red-brown, furrowed bark and a wide base, and incense-cedar is one of the most common trees in the Valley. The giant sequoias grow wild in only three groves: Mariposa, Tuolumne and Merced.',
    'Find a twig on the ground. Is it a flat, lacy spray, or are there sharp scales all the way around?',
    'A flat spray is incense-cedar. The few sequoias in the Valley were planted by people.',
    'trees',
    'forest',
    'Cone-bearing Trees of Yosemite',
    'https://www.yosemite.ca.us/library/cone-bearing_trees/',
  ],
  [
    'Why are there no trees up there?',
    'Summer is too short and too cold for them. A tree needs about three months of growing season, and near the summits it does not get that. Wind and ice cut down whatever sticks out of the snow.',
    'Look for the highest dark spots on the slope. How tall do you think those trees are?',
    'The last ones are whitebark pines. Near the top of their range they grow as low mats, and field crews found three of them at 12,000 feet.',
    'trees',
    'forest',
    'Paulsen & Körner 2014, Alpine Botany',
    'https://doi.org/10.1007/s00035-014-0124-0',
  ],
];

// Common claims, tested: [claim, verdict, why, say instead, confidence, page]
export const TREE_MYTHS = [
  [
    '“They are all pine trees.”',
    'Only nine kinds are',
    'The park has 17 kinds of trees with needles or scales. Nine are pines. The others are firs, Douglas-fir, hemlock, incense-cedar, giant sequoia, juniper and California nutmeg.',
    '“Pick up a needle. If it came in a bundle, it is a pine.”',
    'High',
    'forest.6',
  ],
  [
    '“The trees stop at 9,500 feet.”',
    'Much higher',
    'Lodgepole, mountain hemlock and whitebark pine all make forests above that height. Crews met lodgepole in 64 of 100 plots near 10,000 feet.',
    '“The forest ends near 10,800 feet. The last whitebark pines, smaller than a person, stand near 12,000.”',
    'High',
    'forest.2',
  ],
];
