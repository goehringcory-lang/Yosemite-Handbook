// The Trees page (its id is still "forest", so that saved facts, notes and links keep working): quick numbers, facts,
// program tips and the introduction. The format is described in land.js. Fire has its own page, so nothing here is about
// fire. Sentences that other files point to by their first words (trivia_questions.js, facts/tools.js) are kept as they
// were.
export const TREES_PAGE = {
  what: 'About 35 native tree species grow in Yosemite, arranged in distinct bands across the mountain slope. Oaks and gray pines anchor the warm foothills, giving way uphill to ponderosa pine, red fir, Jeffrey pine, and lodgepole pine. At the upper edge of forest life, wind-sculpted whitebark pines hold the final boundary before bare alpine rock.',
  glance: [
    ['35', 'native tree species grow in Yosemite'],
    ['5', 'elevation zones, from foothill oak woodland to bare alpine peaks'],
    ['3.5°F', 'average temperature drop for every 1,000 feet of elevation gain'],
    ['500 feet', 'higher that the same tree species grows on sunny south-facing slopes'],
    ['236 feet', 'tall: the largest known pine on Earth, a sugar pine in Yosemite'],
    ['5, 3, or 2', 'needles per bundle: count them to identify most Yosemite pines'],
  ],
  scenes: [
    'Climb from the oaks to the last trees',
    'Ten real forests, built from laser light',
    'Every tree’s elevation range, side by side',
    'Two sides of one mountain',
    'Which tree leads each forest zone',
    'Yosemite’s forest in the 1930s and 1997',
    'What tree is this?',
  ],
  facts: [
    [
      'The zones, from the bottom up',
      [
        [
          'Foothill woodland rises to about 3,000 feet, led by oaks and gray pine.',
          'Blue oak, interior live oak, California buckeye, and gray pine grow near El Portal, where summers are hot and dry and snow rarely falls. Less than 1% of Yosemite lies in this zone.',
          'plants vanwag20',
        ],
        [
          'Lower montane forest begins near 3,000 feet, featuring ponderosa pine and California black oak.',
          'Incense-cedar, sugar pine, white fir, Douglas-fir, and canyon live oak grow alongside them. Yosemite Valley and all three giant sequoia groves sit within this zone.',
          'plants',
        ],
        [
          'Upper montane forest begins near 6,000 feet, led by red fir and Jeffrey pine.',
          'Snowpack can lie six feet deep into June. Red firs dominate deep, moist soils, while Jeffrey pines hold thin, dry ground.',
          'plants north16',
        ],
        [
          'Subalpine forest starts near 8,000 feet, shaped by lodgepole pine, western white pine, and mountain hemlock.',
          'Winter snow lies three to nine feet deep. Mountain hemlock favors moist basins, lodgepole pine occupies drier ground, and whitebark pine joins the forest near tree line.',
          'plants parker89',
        ],
        [
          'Park summaries and forest ecologists place the upper tree line at different elevations.',
          'Park pages start the treeless alpine zone at about 9,500 feet, whereas scientists classifying Yosemite’s forests place it near 10,800 feet. In our count of park plot data, crews recorded whitebark pine in 40 of 100 plots near 10,500 feet.',
          'plants vanwag20 treeplots',
        ],
        [
          'The highest trees recorded by park crews were three whitebark pines at 12,000 feet.',
          'Field crews measured them on Kuna Crest in 1991, and none stood as tall as a person.',
          'treeplots',
        ],
        [
          'Yosemite’s forest zones blend gradually without sharp borders.',
          'One species thins as the next gains ground. At 6,500 feet, crews found white fir in 54 of 100 plots and red fir in 21; at 7,500 feet, counts shifted to 34 and 40. An early park book calls these elevations “only an approximation.”',
          'treeplots tresidder',
        ],
        [
          'Red fir dominates more acres of Yosemite than any other tree species.',
          'Red fir leads on about 111,000 acres, followed by lodgepole pine at 80,000 acres and western white pine at 68,000 acres. This is our count from the park’s 1997 vegetation map.',
          'treemap',
        ],
        [
          'Lower montane forests hold Yosemite’s highest diversity of tree species.',
          'Field crews recorded 26 tree species between 3,000 and 6,000 feet, compared with 10 between 8,000 and 10,800 feet. The richest single plot held eight species side by side near Pohono Bridge in Yosemite Valley.',
          'treeplots',
        ],
        [
          'Early naturalists used older biological names for Yosemite’s elevation zones.',
          'In 1924, Joseph Grinnell and Tracy Storer mapped Yosemite’s wildlife using Upper Sonoran for foothills, Transition for lower montane, Canadian for upper montane, and Hudsonian for subalpine.',
          'tresidder gszones',
        ],
      ],
    ],
    [
      'What puts a tree where it is',
      [
        [
          'Air cools by about 3.5°F for every 1,000 feet you climb.',
          'By that lapse rate, Tioga Pass averages roughly 20 degrees cooler than Yosemite Valley. In 1924, Grinnell and Storer ranked temperature as the primary control on life zones, ahead of elevation, moisture, and soil.',
          'weather gszones',
        ],
        [
          'Low on the mountain, trees run short of water; high up, they run short of summer.',
          'Researchers compared 17 Yosemite tree species against local climate and found that gray pine endures the sharpest water deficit, while whitebark pine experiences the smallest.',
          'lutz10 sekisub',
        ],
        [
          'Forests all over the world stop where the growing season falls below about three months.',
          'Trees require at least 94 days of growing season averaging 43.5°F or warmer. In Yosemite, that climate boundary falls near 10,800 feet.',
          'treeline vanwag20',
        ],
        [
          'Red fir takes over where most winter precipitation falls as snow.',
          'Deep snow melts late and shortens the summer drought. In one Sierra river basin north of Yosemite, April 1 snowpack averages about 15 inches among pines at 5,200 feet and 85 inches among red firs at 7,400 feet.',
          'north16',
        ],
        [
          'The same tree species grows about 500 feet higher on a sunny slope than on a shaded one.',
          'South-facing slopes receive more direct sun and stay warmer and drier. Comparing opposite slopes for 13 tree species on Yosemite’s vegetation map, all 13 grew higher on sunlit slopes. This is our own count and is not published.',
          'treemap north16',
        ],
        [
          'Several tree species strongly favor one side of a mountain.',
          'On steep north- and south-facing slopes dominated by Douglas-fir, 88 acres in 100 face north. Mountain hemlock shows 82 in 100 facing north, whereas Sierra juniper shows only 11. This is our own count and is not published.',
          'treemap',
        ],
        [
          'The two walls of Yosemite Valley support contrasting forest communities.',
          'The south wall sits in cool shade, while the north wall absorbs and radiates sunlight, allowing species of warmer, drier slopes to thrive there.',
          'tresidder',
        ],
        [
          'Soil beneath giant sequoias holds more water than any other forest soil in Yosemite.',
          'Giant sequoia soils store about six and a half inches of moisture, compared with just over five inches under sugar pine and four and a half inches under white fir.',
          'lutz10',
        ],
        [
          'Sierra juniper and Jeffrey pine anchor Yosemite’s bare granite domes.',
          'Both root deep inside rock fractures where soil is nearly absent. A 1989 ecological study classified these dome stands as their own distinct forest type.',
          'parker89',
        ],
      ],
    ],
    [
      'How trees survive extremes',
      [
        [
          'Near tree line the whitebark pine hugs the ground like a shrub.',
          'Fierce wind, blowing ice, and long snow cover shape these stunted trees into krummholz, German for “crooked wood.” The thickest whitebark pine crews measured near 10,500 feet was 37 inches in diameter, compared with two and a half inches at 11,200 feet.',
          'sekisub treeplots',
        ],
        [
          'Blue oaks can shed their leaves during severe drought.',
          'Dropping foliage conserves scarce moisture, and most trees leaf out again the following spring.',
          'oakdrought',
        ],
        [
          'California buckeye sheds its leaves at the start of summer to survive heat and dryness.',
          'Leaves emerge in March while soils stay moist and drop by late spring or early summer in the Sierra foothills, leaving bare branches hung with large brown seeds. Both seeds are poisonous and the blossoms can kill honey bees.',
          'buckeye',
        ],
        [
          'Several Yosemite tree species can live more than 1,000 years.',
          'Giant sequoia, Sierra juniper, whitebark pine, and Douglas-fir all reach lifespans past a millennium.',
          'seqres',
        ],
      ],
    ],
    [
      'How to tell them apart',
      [
        [
          'You can sort most pines in Yosemite by counting needles per bundle.',
          'Five needles per bundle indicate sugar pine, western white pine, or whitebark pine; three indicate ponderosa, Jeffrey, gray, or knobcone pine; two indicate lodgepole pine. Single-leaf pinyon carries just one.',
          'cones',
        ],
        [
          'Elevation provides the second key clue for identifying pines.',
          'A three-needle pine is most likely ponderosa pine at 4,000 feet and Jeffrey pine at 7,000 feet. A five-needle pine is most likely sugar pine at 6,000 feet, western white pine at 8,000 feet, and whitebark pine at 10,500 feet.',
          'treeplots',
        ],
        [
          'Most pine needles grow in bundles, whereas fir needles attach singly to the twig.',
          'Check that feature first on any needle-bearing conifer. The sole pine with single needles is single-leaf pinyon.',
          'redfir',
        ],
        [
          'Three major Yosemite conifers carry overlapping scales rather than needles.',
          'Flat, lacy sprays identify incense-cedar; sharp scales wrapping the twig identify giant sequoia; and a gnarled trunk on bare granite bearing blue berrylike cones identifies Sierra juniper.',
          'cones',
        ],
        [
          'Jeffrey pine smells sweet when you sniff inside its bark furrows.',
          'Many visitors describe a scent of vanilla or pineapple. Unlike prickly ponderosa pine cones, Jeffrey pine cones feel smooth to the touch.',
          'cones',
        ],
        [
          'The sugar pine has the longest cones of any conifer on Earth.',
          'Typical cones measure about a foot long, and the longest recorded reached nearly two feet.',
          'twocon',
        ],
        [
          'Tiny bristles at the tip of every leaf lobe identify California black oak.',
          'Blue oak and valley oak lack bristles, while canyon live oak and interior live oak keep their leathery leaves all winter.',
          'broadleaf',
        ],
      ],
    ],
    [
      'Big, old, and useful',
      [
        [
          'The largest known pine in the world grows in Yosemite.',
          'Measured in August 2024, this sugar pine stands 236 feet tall and 8.7 feet in diameter, holding more wood volume than any other known pine.',
          'mossy',
        ],
        [
          'Yosemite’s tallest trees grow along the middle elevations of the range.',
          'Between 1988 and 1993, field crews measured 430 trees. The tallest was a 240-foot sugar pine below 5,000 feet, whereas above 9,000 feet no tree exceeded 82 feet.',
          'treeplots',
        ],
        [
          'A massive trunk does not always mean an ancient tree.',
          'Many enormous giant sequoias reached their size because favorable moisture and light let them grow rapidly.',
          'seqres',
        ],
        [
          'The best wood of the incense-cedar has long gone into making pencils.',
          'Its wood is soft, straight-grained, and easy to sharpen. Despite its common name, incense-cedar belongs to the cypress family rather than true cedars.',
          'silvcedar twocon',
        ],
        [
          'Jeffrey pine helped to set zero on the gasoline octane scale.',
          'Its resin yields heptane, a hydrocarbon that causes engine knock. In 1930, pure heptane became 0 on the octane scale, and chemists distilled early test batches from Jeffrey pine resin.',
          'octane heptane',
        ],
      ],
    ],
    [
      'What is changing',
      [
        [
          'Yosemite lost about one-quarter of its large trees between the 1930s and the 1990s.',
          'Two parkwide forest surveys document that decline, which occurred even before the severe droughts of the 2000s and 2010s.',
          'lutz mortality',
        ],
        [
          'California lost an estimated 142 million trees from 2012 to 2018.',
          'Multi-year drought weakened the forests and native bark beetles killed the stressed trees.',
          'mortality',
        ],
        [
          'A drought-stressed tree cannot flush out invading bark beetles.',
          'Conifers push beetles back with resin, which requires ample water. Incense-cedar alone hosts at least six bark beetle species.',
          'mortality',
        ],
        [
          'During the 2012 to 2016 drought, bark beetles targeted the largest sugar pines.',
          'In a study from neighboring Sequoia National Park, large sugar pines died regardless of water stress, whereas among incense-cedars, small, drought-stressed trees died most often.',
          'twocon',
        ],
        [
          'Roughly one in seven surveyed sugar pines stood dead in 2023.',
          'Field crews assessed 1,730 sugar pines across 59 monitoring plots.',
          'sugar',
        ],
        [
          'Caterpillars of a tiny native moth once killed entire subalpine forests.',
          'Lodgepole needleminers hollow out needles from within. During the 1950s, outbreaks left about 46,000 acres of pale, dead lodgepole pines known as ghost forests.',
          'ghost',
        ],
        [
          'Scientists project sharper water shortages for Yosemite’s trees in coming decades.',
          'A 2010 study estimated that annual water deficits would grow 23% higher from 2020 to 2049 than from 1971 to 2000. Western white pine and mountain hemlock face high vulnerability because they already grow near their dry limits.',
          'lutz10',
        ],
      ],
    ],
    [
      'How we know',
      [
        [
          'The elevation ranges on this page come from 711 field plots surveyed across Yosemite and adjacent lands.',
          'Crews tallied tree species in each plot from 1988 to 1993 and again in 1998 and 1999. We calculated how frequently each species occurred across elevation bands.',
          'treeplots',
        ],
        [
          'A 1997 vegetation map shows which tree species dominates each stand across the park.',
          'Mappers interpreted aerial photographs and verified classifications on the ground, achieving accuracy at least three times in four.',
          'treemap',
        ],
        [
          'Forest ecologists revisit and remeasure the same tagged trees every five years.',
          'Crews tag every stem down to saplings as thin as a finger in permanent plots established in the early 1990s.',
          'plots',
        ],
        [
          'Field crews mapped and measured Yosemite’s forests systematically during the 1930s.',
          'Their detailed survey records remain thorough enough to compare directly with modern forests.',
          'lutz',
        ],
      ],
    ],
    [
      'The 1930s forest map',
      [
        [
          'In the 1930s, survey crews mapped Yosemite’s forests on foot.',
          'Working from 1932 to 1936 under Albert Wieslander of the US Forest Service, they created one of the best baseline records of the forest before decades of fire suppression reshaped it.',
          'ob_veg37',
        ],
        [
          'Ponderosa pine dominated about 63,000 acres in the 1930s, compared with about 39,000 acres in 1997.',
          'A fifth of that former pine forest shifted to white fir, sugar pine, and Douglas-fir, while another eighth became brush and grass, mostly where large fires burned in 1990 and 1996. Because the two maps used different methods, these figures from this project’s comparison are rough estimates.',
          'ob_veg37 treemap',
        ],
        [
          'West-slope Sierra Nevada forests now hold fewer large trees and more small trees than in the 1930s.',
          'Across most elevation zones, large trees declined by 41% to 60%, while small trees 4 to 12 inches in diameter increased by 20% to 148%, according to scientists comparing historic and modern surveys in the central and northern Sierra Nevada.',
          'ob_dolanc',
        ],
      ],
    ],
  ],
  tips: {
    fact: 'Tell me your elevation and I can narrow down the tree. A pine with three needles per bundle is most likely a ponderosa pine at 4,000 feet and a Jeffrey pine at 7,000 feet.',
    where:
      'Any stop with three distinct tree species within view. Driving from El Portal to Tioga Pass climbs through every zone, from foothill oaks to alpine whitebark pine, when the high road is open.',
    care: 'Keep groups clear of standing dead trees, especially in wind. When identifying a tree by elevation alone, always qualify it with “most likely.” Invite visitors to smell bark and examine fallen cones, then return natural objects where they lay.',
    tricks: [
      'Hand each visitor one fallen pine needle bundle and invite them to group with others holding the same needle count.',
      'Assign each small group an elevation on the mountain: 2,000, 4,000, 7,000, 9,000, or 12,000 feet. Have them predict which trees and animals live there, then verify together.',
    ],
    school: [
      ['Grade 2', '2-LS4-1', 'Count the tree species in a shaded area and a sunny area. Which supports greater variety?'],
      ['Grade 3', '3-LS4-3', 'Match four tree species to four environments: hot and dry, deep snow, wet meadow, and windy ridge.'],
      [
        'Middle school',
        'MS-LS2-1',
        'Use the elevation ranges of two tree species as evidence. Which resource runs short at the lower edge of each range, and which runs short at the upper edge?',
      ],
    ],
    epc: 'II',
  },
  intro: {
    text: [
      'About 35 native tree species grow wild in Yosemite, sorted into bands by elevation and climate. Near the park’s western edge around 2,000 feet, blue oak, interior live oak, and gray pine stand scattered across dry foothill grasslands. Beginning near 3,000 feet, lower montane forest brings ponderosa pine, California black oak, incense-cedar, sugar pine, white fir, and giant sequoias in their three groves. Above roughly 6,000 feet, where deep snow lingers into June, red fir and Jeffrey pine lead the upper montane forest. From about 8,000 feet upward, lodgepole pine, western white pine, and mountain hemlock form the subalpine forest. At the highest elevations, wind-pruned whitebark pines shrink step by step until only low alpine plants remain.',
      'Climate draws the boundaries of every zone. Air cools by about 3.5°F for each 1,000 feet climbed, reshaping how water arrives and persists. Low in the foothills, almost no rain falls all summer, prompting blue oaks to drop leaves during severe drought and California buckeyes to stand bare by early summer. Higher up, winter precipitation arrives mostly as snow that melts late and shortens the dry season; where snow dominates the water supply, red fir takes command. Near tree line, cold sets the limit. Worldwide, forests end where the growing season falls below roughly three months or averages cooler than about 43.5°F.',
      'Elevation is only the first line of a tree’s address. Slope aspect is the second. South-facing slopes receive stronger sun and stay warmer and drier, lifting each species about 500 feet higher according to our unpublished count of Yosemite’s vegetation map. Inside Yosemite Valley, the shaded south wall and sun-baked north wall support noticeably different tree communities at the exact same elevation. Soil and rock add the third line: firs thrive on deep, moist soils, pines endure thin, dry ground, giant sequoia soils store more water than any other forest soil in the park, Sierra juniper and Jeffrey pine root in granite dome crevices, and alders and cottonwoods line streams. Together these forces tilt and blur every boundary.',
      'Once you recognize this pattern, the trees themselves become a living compass. A three-needle pine is most likely ponderosa pine at 4,000 feet and Jeffrey pine at 7,000 feet. Yet this ancient arrangement is shifting. Yosemite lost roughly one-quarter of its large trees between the 1930s and the 1990s, and drought combined with bark beetles killed about 142 million trees across California from 2012 to 2018. North of the park, the lower margin of ponderosa pine forest shifted more than 1,700 feet uphill between 1850 and 1996. Scientists expect sharper water deficits in coming decades, placing western white pine and mountain hemlock among the first species to feel the squeeze.',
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
    'Most likely you are looking at an incense-cedar. Both species share reddish-brown, furrowed bark and a flared base, and incense-cedar is one of the most abundant trees in Yosemite Valley. Wild giant sequoias grow naturally in only three Yosemite groves: Mariposa, Tuolumne, and Merced.',
    'Check a fallen twig on the ground. Does it form a flat, lacy spray, or do sharp scales wrap all the way around the stem?',
    'Flat, lacy sprays identify incense-cedar. The few giant sequoias growing in Yosemite Valley were planted by people.',
    'trees',
    'forest',
    'Cone-bearing Trees of Yosemite',
    'https://www.yosemite.ca.us/library/cone-bearing_trees/',
  ],
  [
    'Why do trees stop growing up on those ridges?',
    'Summers up high are too brief and cold for trees to build wood. Forests require about three months of growing season, which alpine ridges cannot provide, while fierce wind and blowing ice prune anything rising above the snowpack.',
    'Spot the highest dark patches on the slope. How tall do you estimate those last trees stand?',
    'The final trees are whitebark pines. Near their upper limit they hug the rock as low mats, and park crews recorded three at 12,000 feet.',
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
    'Only nine species are',
    'Yosemite has 17 native conifer species bearing needles or scales, and only nine are true pines. The rest are firs, Douglas-fir, mountain hemlock, incense-cedar, giant sequoia, juniper, and California nutmeg.',
    '“Check a fallen needle. If it grew in a bundle, it came from a pine.”',
    'High',
    'forest.7',
  ],
  [
    '“Trees stop at 9,500 feet.”',
    'Much higher',
    'Lodgepole pine, mountain hemlock, and whitebark pine all form subalpine forests well above 9,500 feet. Field crews recorded lodgepole pine in 64 of 100 plots near 10,000 feet.',
    '“Continuous forest ends near 10,800 feet, and dwarfed whitebark pines shorter than a person survive up to 12,000 feet.”',
    'High',
    'forest.3',
  ],
];
