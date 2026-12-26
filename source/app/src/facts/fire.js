// The Fire page: quick numbers, facts, program tips and the introduction.
// The format is described in land.js. Sentences that other files point to by their first words
// (trivia_questions.js, facts/tools.js) are kept as they were.
export const FIRE = {
  what: 'Fire shaped Yosemite’s forests long before the park existed. Before 1905, low surface fires moved through most lower-elevation forests about every ten years, clearing brush and renewing habitat. For most of the next century, crews suppressed nearly every fire. Since 1970, Yosemite National Park has worked to restore fire to the landscape.',
  glance: [
    ['10 years', 'typical interval between fires at one spot before 1905'],
    ['378 years', 'time to burn the same forest once at the post-1905 pace'],
    ['54%', 'of pine and mixed-conifer forest badly overdue for fire'],
    ['77,000 acres', 'burned inside Yosemite during the 2013 Rim Fire'],
    ['1970', 'year the park began lighting prescribed fires'],
    ['0', 'mature giant sequoias lost in the 2022 Washburn Fire'],
  ],
  scenes: [
    'One lightning storm, flash by flash',
    'Every mapped fire since 1930',
    'How hard each fire burned, 1984 to 2023',
    'Large fires at one scale',
    'How severely the Dome Fire burned',
    'Nine days of wildfire smoke',
    'Four centuries of fire scars',
    'How overdue each forest type is',
    'The Washburn Fire at the Mariposa Grove',
    'Surface fire or crown fire',
    'Whether one fire slows the next',
    'Where and when fires start',
    'Fire in Yosemite, year by year',
  ],
  facts: [
    [
      'How fire moves',
      [
        [
          'Three factors govern how a wildfire behaves: fuel, weather, and the shape of the land.',
          'Firefighters call these elements the fire behavior triangle. Wind is one of the strongest weather forces because it feeds oxygen to flames and pushes fire into fresh fuel.',
          'behavior',
        ],
        [
          'Damp fuel burns slowly, while dry fuel burns rapidly.',
          'A fire must drive out moisture before fuel ignites. Living green trees hold far more water than dead logs, and dry air strips moisture from both.',
          'behavior',
        ],
        [
          'Wildfire usually spreads faster uphill than across flat ground.',
          'Rising heat preheats fuel higher on the slope before flames arrive and can loft embers ahead to ignite spot fires.',
          'behavior',
        ],
        [
          'Young trees and low branches can carry surface flames up into the forest canopy.',
          'Firefighters call these ladder fuels. Crews thin them so fires stay low on the forest floor.',
          'fuels',
        ],
        [
          'Thick bark helps many mature trees survive low-intensity fire.',
          'Old pines, incense-cedars, and giant sequoias insulate their living wood with fire-resistant bark. Fire that climbs into the crowns, however, can kill entire stands.',
          'cones seqfs',
        ],
        [
          'Bare granite can act as a natural barrier to wildfire.',
          'When crews managed the 2020 Blue Jay Fire near White Wolf, they used granite domes and bare ground as natural containment lines.',
          'bluejay',
        ],
      ],
    ],
    [
      'How often it burned',
      [
        [
          'Before 1905 fire came back to any one spot about every ten years.',
          'Surviving trees record past fires as basal scars, and their annual growth rings reveal exact dates. In one old-growth forest, an area equal to the entire study site burned every 13 years.',
          'scholl',
        ],
        [
          'After 1905, fire nearly vanished from Yosemite’s forests.',
          'At the post-1905 rate, burning that same forest area once would take 378 years.',
          'scholl',
        ],
        [
          'Fire frequency roughly doubled in the late 1700s and early 1800s.',
          'A 400-year tree-ring record preserves this surge in burning.',
          'taylor12',
        ],
        [
          'Before 1850, yellow pine forest in California burned about every 11 years.',
          'Across statewide fire-history studies, moist mixed-conifer forest burned about every 16 years, red fir about every 40 years, and high subalpine forest about every 133 years.',
          'safford',
        ],
        [
          'Each forest type evolved with its own fire pattern.',
          'Lower pine and mixed-conifer forests burned frequently and gently. Higher red fir and lodgepole pine forests burned less often and hotter, likely during dry years.',
          'fireeco',
        ],
        [
          'Historically, about 16,000 acres of Yosemite may have burned in a typical year.',
          'That area equals about 2% of the park.',
          'firehist',
        ],
      ],
    ],
    [
      'Indigenous fire and early voices',
      [
        [
          'Native people have used fire in Yosemite for more than 4,000 years.',
          'Indigenous land stewards burned to encourage milkweed and dogbane for cordage, sedge roots for basketry, and grass seeds for food. Sediment cores from Yosemite Valley hold far more ash from the period after people settled there.',
          'firehist',
        ],
        [
          'Pollen and charcoal from three park sites point to centuries of human-set fire.',
          'Climate patterns alone do not explain these records as well. Two of the three fire records end around 1850.',
          'klim',
        ],
        [
          'In fall 1861, a visitor saw grass burning in Yosemite Valley and recognized Native American stewardship.',
          'H. Willis Baxley described a distant glow and a steady line of burning grass set to clear the ground for gathering acorns.',
          'nn28',
        ],
        [
          'Galen Clark wrote in 1894 that Native people had set fires in Yosemite Valley every year.',
          'Survivors who had been boys in 1851 shared this history with him. Regular burning killed newly sprouted conifers, kept groves open, and cleared ground for hunting and gathering acorns.',
          'nn28',
        ],
        [
          'In 1929, To-tu-ya, also known as Maria Lebrado, returned to Yosemite Valley and found it overgrown with brush.',
          'She had not seen her homeland in 78 years. She called the valley “dirty,” and explained that her grandfather, Chief Tenaya, had kept it clean. A neighbor wrote that she meant the annual burning of brush.',
          'gold',
        ],
        [
          'Native people burned beneath California black oaks to keep the groves healthy.',
          'They also pruned and planted oaks. When Indigenous people were forced from the valley, that regular burning stopped.',
          'stewards',
        ],
      ],
    ],
    [
      'Putting fires out',
      [
        [
          'Starting in 1866, setting a fire in Yosemite became illegal.',
          'State rules for the Yosemite Grant made cutting trees or lighting fires a crime punishable by a $500 fine or six months in jail.',
          'greene littlefires',
        ],
        [
          'The US Army managed the new national park beginning in 1891, and soldiers fought its fires.',
          'Black soldiers of the 24th Infantry and the 9th Cavalry served among those early wildland firefighters.',
          'wildland buffalo',
        ],
        [
          'In 1935, the US Forest Service set a goal of extinguishing every wildfire by 10 am the next morning.',
          'Other federal land agencies soon adopted similar rules, known as the 10 am policy.',
          'tenam',
        ],
        [
          'For most of the 1900s, park crews suppressed nearly every fire they could reach.',
          'Without regular surface fire, young shade-tolerant trees crowded the understory while needles and dead wood accumulated on the forest floor.',
          'firehist fireeco',
        ],
      ],
    ],
    [
      'An early debate',
      [
        [
          'In 1898, Yosemite’s acting superintendent warned that extinguishing every fire was a mistake.',
          'J. W. Zevely noted that Native people had burned frequently, doing little damage because there was “so little accumulation on the ground.”',
          'greene',
        ],
        [
          'J. W. Zevely urged the federal government in 1898 to conduct intentional forest burns.',
          'Three US Army officers who later managed the park echoed his recommendation in 1902, 1903, and 1904, yet prescribed burning did not begin until 1970.',
          'greene seqres',
        ],
      ],
    ],
    [
      'Since 1930',
      [
        [
          'Yosemite National Park has mapped its fires since 1930.',
          'For the first forty years, the fire map stays nearly blank because crews extinguished almost every ignition.',
          'firelog firehist',
        ],
        [
          'Most recorded fires in Yosemite remain small.',
          'Of 4,673 fires from 1930 to 2026, about 79% burned less than one acre. This count comes from park records and is not published.',
          'firelog',
        ],
        [
          'A handful of large wildfires account for much of the burned acreage.',
          'The ten largest fires represent 45% of all area burned since 1930. This count comes from park records and is not published.',
          'firelog',
        ],
        [
          'About one-third of Yosemite has burned at least once since 1930.',
          'Less than one-fifth has burned twice or more, while some ground has burned eight times or more. This calculation comes from park fire maps and is not published.',
          'firelog',
        ],
        [
          'Annual burned acreage has increased since 1970, yet remains below historic levels.',
          'Yosemite averaged about 580 acres burned per year from 1930 to 1969, about 6,100 acres from 1970 to 2012, and about 11,000 acres from 2013 to 2026. This calculation is not published.',
          'firelog',
        ],
        [
          'Lightning strikes Yosemite thousands of times each year.',
          'Lightning ignited about 550 recorded fires in the 1970s and roughly the same number in the 1980s.',
          'fireeco firelog',
        ],
        ['From 1984 to 2005, four times as much land burned each year as from 1972 to 1984.', '', 'ccfire'],
        [
          'More than half of Yosemite’s pine and mixed-conifer forest is badly overdue for fire.',
          'Park fire-return maps yield 54% overdue in these lower forests, while high, cold forests remain close to normal because fire was always rare there. This calculation is ours and is not published.',
          'frid',
        ],
      ],
    ],
    [
      'Where and when fires start',
      [
        [
          'Most lightning fires in Yosemite ignite in July, August, and September.',
          'July leads the season with about a quarter more starts than August. This count covers 1980 to 2019 from park records and is not published.',
          'firelog',
        ],
        [
          'Lightning ignites fires much higher in the mountains than people do.',
          'From 1980 to 2019, half of all lightning fires began above about 7,200 feet, whereas half of human-caused fires began below about 5,400 feet. This count is not published.',
          'firelog',
        ],
        [
          'Half of Yosemite’s human-caused fires started within about 720 feet of a road.',
          'For lightning fires, the median distance from a road was about 1.9 miles. This count covers 1980 to 2019 and is not published.',
          'firelog',
        ],
        [
          'Low-snow years can bring more than six times as many lightning fires as deep-snow years.',
          'The park reports that three times as many lightning strikes ignite fires in low-snow years. Our own unpublished averages for 1979 to 2019 show a smaller gap, with roughly twice as many starts.',
          'ccfire firelog',
        ],
        [
          'Crews light most prescribed fires in September and October, while managed lightning fires peak in July.',
          'Among larger fires from 1974 to 2005, lightning fires allowed to burn most often lasted 101 to 120 days.',
          'vw07',
        ],
      ],
    ],
    [
      'Bringing fire back',
      [
        [
          'The park has lit fires on purpose since 1970.',
          'Fire managers rely on three tools: prescribed fires lit under controlled conditions, mechanical thinning of small trees, and lightning wildfires monitored and allowed to play their natural role. Crews always suppress human-caused fires.',
          'wildfire seqres',
        ],
        [
          'In 1968, the National Park Service formally recognized fire as a natural ecological process.',
          'A 1963 advisory report led by A. Starker Leopold had urged parks to preserve functioning natural ecosystems, including fire.',
          'fireuse wildland',
        ],
        [
          'In 1972, Yosemite began allowing selected lightning fires to burn in the high country.',
          'The first managed zone lay above 8,000 feet. The following year, the park doubled the zone and extended it down to 4,000 feet.',
          'fireuse',
        ],
        [
          'In 1974, park managers allowed a lightning fire near Mount Starr King to burn across more than 3,700 acres.',
          'Crews held one flank of the fire to keep heavy smoke out of Yosemite Valley.',
          'fireuse',
        ],
        [
          'Federal officials paused managed lightning-fire programs in 1989 and resumed them in 1990.',
          'Following the 1988 Yellowstone fires, Washington halted these programs across parks and wilderness areas until agencies wrote updated fire management plans.',
          'fireuse',
        ],
        [
          'Illilouette Creek demonstrates how a watershed responds when lightning fires burn naturally.',
          'After 40 years of managed fires, the basin held 22% less dense forest, 24% more shrubland, and three times as much meadow, while the creek carried at least as much water as before.',
          'boisrame boisrame2',
        ],
        [
          'The Mariposa Grove came through the 2022 Washburn Fire without losing a single mature giant sequoia.',
          'The fire burned about 4,900 acres in and around the grove. Fifty years of prescribed burning had cleared ladder fuels, leaving flames little to climb.',
          'hankin',
        ],
        [
          'Giant sequoias rely on fire’s heat to open their cones.',
          'A cone can stay green and sealed on the tree for years. Rising heat dries the cone scales so they open and shower seeds onto bare mineral ash.',
          'fireeco seqfs',
        ],
        [
          'Trees that survive repeated fires carry a charred scar at their base.',
          'Each subsequent fire adds a new mark to the scar. Fire ecologists take a thin wedge and cross-date the growth rings to pinpoint exact fire years.',
          'scholl',
        ],
        [
          'Forest thinning removes small trees that can carry surface fire into the canopy.',
          'Crews stack cut branches and saplings into piles and burn them from fall through early spring.',
          'fuels smoke',
        ],
        [
          'Since 2017, Yosemite’s fire management plan has prioritized areas where people live and stay.',
          'Those priority communities are Yosemite Valley, Foresta, Wawona, El Portal, Yosemite West, and Hodgdon.',
          'fmp',
        ],
        [
          'Yosemite treats about 3,000 acres per year with prescribed fire and thinning.',
          'The park’s 2004 environmental analysis recommended treating about 16,000 acres annually.',
          'fmp',
        ],
        [
          'Traditionally associated Tribes are returning cultural fire to Yosemite.',
          'Tribal crews burned 80 piles of branches in Yosemite Valley in December 2025, reviving Indigenous burning practices that sustained this landscape for thousands of years before suppression halted them.',
          'ys26 littlefires',
        ],
        [
          'Prescribed fire can reduce the severity of a later wildfire by up to 72%.',
          'It also produces far less fine-particle smoke, emitting about 17% as much as an uncontrolled wildfire.',
          'littlefires',
        ],
      ],
    ],
    [
      'How hard fires burn',
      [
        [
          'Satellites show how hard a fire burned by comparing the ground before and after it.',
          'Healthy plants and burned ground reflect infrared light very differently. A federal program has mapped large fires across the country this way, back to 1984.',
          'mtbsfaq',
        ],
        [
          'From 1984 to 2023, large fires burned 28% of Yosemite, but only 4% of the park at high severity.',
          'In a forest, high severity means that most of the large trees died. The 4% equals about 30,500 acres. This calculation comes from federal maps and is not published.',
          'sevmaps sevwords',
        ],
        [
          'Most ground inside a large Yosemite fire burns lightly.',
          'From 1984 to 2023, 27% of it barely burned, 42% burned at low severity, 20% at moderate, and 11% at high severity. This calculation is not published.',
          'sevmaps',
        ],
        [
          'Some ground inside a fire line never burns.',
          'A study of fires from 1984 to 2009, with its own line between burned and unburned, found 37% unburned in Yosemite and 17% in Glacier National Park. These islands shelter wildlife and hold seeds for the next forest.',
          'kolden12',
        ],
        [
          'Fires that managers allow or light rarely burn at high severity.',
          'From 1984 to 2023, high severity covered 1% of the area of large prescribed fires, 6% of managed lightning fires, and 15% of wildfires. This calculation is not published.',
          'sevmaps firelog',
        ],
        [
          'From 1984 to 2009, Yosemite’s forests burned less severely than nearby national forests.',
          'In yellow pine forest, 15% of the burned area in the park burned at high severity, compared with 31% in national forests on the west side of the range. Severe patches averaged about 10 acres in the park and 22 acres in those forests.',
          'miller12',
        ],
        [
          'Of the large fires on Yosemite’s severity maps, the 2022 Washburn Fire has the largest share of high severity.',
          'It covers 43% of the fire’s area in the park, compared with 16% in the 2013 Rim Fire. Analysts set the limits between classes for each fire, so such comparisons stay rough. This calculation is not published.',
          'sevmaps mtbs',
        ],
        [
          'The largest patch of severely burned ground in the park from 1984 to 2023 lies around Foresta.',
          'About 2,900 connected acres, 2,200 of them in the park, burned at high severity in the A-Rock Fire of August 1990. Three-quarters of that patch burned again in the 2009 Big Meadow Fire. This calculation is not published.',
          'sevmaps',
        ],
      ],
    ],
    [
      'After a severe fire',
      [
        [
          'Soil can escape damage where many trees die.',
          'After the 2022 Washburn Fire, specialists rated only 5% of the soil as severely burned, while satellite maps show high severity for the trees and shrubs on about 35% of the fire.',
          'baer22 sevmaps',
        ],
        [
          'Young conifers return best close to living trees.',
          'Five to 11 years after 14 fires in California’s national forests, 43% of study plots held no conifer seedlings. Those plots lay about 225 feet from the nearest seed tree on average, compared with 120 feet where seedlings grew.',
          'welch16',
        ],
        [
          'In Yosemite, most severely burned ground lies close to ground that burned less.',
          'About 83% of it is within 200 feet of such ground, where seed trees may still stand. This calculation covers large fires from 1984 to 2023 and is not published.',
          'sevmaps',
        ],
        [
          'Ground that burned at high severity was six times as likely to do so again as ground that burned at low severity.',
          'Where two large fires crossed in Yosemite, 41% of the high-severity ground burned at high severity the next time, compared with 7% of the low-severity ground. This calculation is not published. A study of the Rim Fire found the same pattern.',
          'sevmaps harris17',
        ],
        [
          'Inside the 2022 Washburn Fire, ground treated with prescribed fire burned far less severely.',
          'High severity covered 5% of the 170 acres where prescribed fires had burned since 1970, compared with 46% of the rest of the fire in the park. Crews also held fire lines there. This calculation is not published, but a published study found the same pattern.',
          'sevmaps firelog hankin',
        ],
      ],
    ],
    [
      'Does fire stop fire?',
      [
        [
          'Ground that burned within the past ten years is far less likely to burn again.',
          'In yellow pine and mixed-conifer forest, its annual chance of reburning was three to eight times lower than in forest unburned for more than 40 years. This calculation covers 1974 to 2026 and is not published.',
          'firelog',
        ],
        [
          'Wildfire rarely spreads into forest burned less than nine years earlier, except during extreme weather.',
          'Scientists documented this self-limiting pattern in Yosemite’s Illilouette Creek basin.',
          'collins09',
        ],
        [
          'During the 2013 Rim Fire, forest previously thinned and treated with prescribed fire seldom burned severely.',
          'About 1.5% of treated forest burned at high severity, where nearly all trees die, compared with about 38% of untreated forest.',
          'lydersen',
        ],
        [
          'Forest that previously burned at very high severity often burns severely again.',
          'During the Rim Fire, roughly half of previously high-severity ground burned intensely once more.',
          'lydersen',
        ],
        [
          'Uncontrolled wildfires burn far hotter than prescribed fires.',
          'From 1974 to 2005, wildfires burned about ten times as large a share of land at high severity as prescribed fires did, and nearly three times the share of managed lightning fires.',
          'vw07',
        ],
        [
          'Both extreme weather and past fire history shaped how intensely the Rim Fire burned.',
          'Fire weather and nearby fuel treatments or gentle past burns mattered most. Nearly half the total area burned in two rapid surges, on August 21 and 22 and on August 25 and 26.',
          'lydersen',
        ],
      ],
    ],
    [
      'Major fires',
      [
        [
          'The Rim Fire of 2013 is the largest wildfire on record in Yosemite.',
          'It ignited on August 17 and burned more than 255,000 acres in total, including about 77,000 acres inside the park.',
          'firehist',
        ],
        [
          'The Rim Fire began when a hunter lost control of an illegal campfire.',
          'The blaze started in the Stanislaus National Forest west of Yosemite and spread eastward into the park.',
          'rimcause firehist',
        ],
        [
          'In August 1990, lightning-sparked fires forced the closure of Yosemite Valley.',
          'The valley remained closed from August 9 to 20, and fires destroyed 66 of 86 buildings in Foresta.',
          'memo90 time90',
        ],
        [
          'The Ackerson Fire of 1996 ranks as Yosemite’s second-largest fire on record.',
          'According to the park’s fire map, it burned 46,875 acres inside Yosemite.',
          'firehist',
        ],
        [
          'The Big Meadow Fire of 2009 started as a prescribed burn that escaped containment.',
          'Planned for 91 acres, it burned 7,425 acres and spread across slopes that had previously burned in 1990.',
          'bigmeadow',
        ],
        [
          'A hot vehicle component ignited the 2018 Ferguson Fire.',
          'Superheated fragments from a catalytic converter sparked dry vegetation along Highway 140. Fire and heavy smoke closed Yosemite Valley from July 25 to August 14.',
          'fergcause ferg18',
        ],
        [
          'In 2020, park fire managers allowed the lightning-ignited Blue Jay Fire to burn naturally.',
          'Lightning started the fire on July 24 near 9,000 feet, about four miles south of White Wolf.',
          'bluejay',
        ],
        [
          'The Washburn Fire reached the Mariposa Grove in July 2022.',
          'Crews evacuated more than 450 visitors from the grove by bus and about 1,600 people from Wawona. No giant sequoias or historic structures were lost.',
          'wash',
        ],
        [
          'An abandoned campfire started the September 2026 Dome Fire.',
          'It burned 6,788 acres north of Wawona before containment on October 17. Two pilots died when a firefighting helicopter crashed during suppression operations.',
          'kcradome calfiredome',
        ],
      ],
    ],
    [
      'Trees and shrubs',
      [
        [
          'Large ponderosa pines are far more abundant where fire has returned.',
          'Scientists counted about 8 large pines per hectare in recently burned forest, compared with one per two hectares where fire remained absent. One hectare equals roughly two football fields.',
          'lutz',
        ],
        [
          'One study plot near Crane Flat dropped from 1,545 living trees to 59 after a fire.',
          'Researchers surveyed the plot in 2008 and 2013 after a 2009 fire. Most of the trees killed were small understory trees.',
          'plots',
        ],
        [
          'Not every standing dead tree in Yosemite died from drought.',
          'Much of the dead timber recorded in the park’s 2022 forest survey resulted from fire. This finding is our own analysis of the data and is not published.',
          'health',
        ],
        [
          'Without fire, young incense-cedars and firs crowd beneath mature pines.',
          'These shade-tolerant species wait in the understory, and their share of Yosemite’s forests has expanded since fire suppression began around 1900.',
          'silvcedar redfir',
        ],
        [
          'Forests in western Yosemite stand denser today than in 1911.',
          'Areas without recent fire, or with only light burns, hold far more stems. In 1911, pines formed a larger share of the canopy and firs a smaller share.',
          'collins11',
        ],
        [
          'Prescribed fire can clear dense shrubs from long-unburned forest.',
          'In a research plot near Crane Flat, shrub cover dropped from 15% to under 1% following a prescribed burn.',
          'lutz17',
        ],
        [
          'Most lodgepole pines in Yosemite do not require fire to open their cones.',
          'By contrast, many lodgepole pine cones in the Rocky Mountains stay sealed until heat opens them.',
          'lodgepole',
        ],
        [
          'Lodgepole pine bark is so thin that even a low surface fire can kill the tree.',
          'Resin coating the bark also helps flames race up the trunk.',
          'cones',
        ],
        [
          'Knobcone pine cones stay sealed for years until fire arrives.',
          'Heat melts the resin, opens the scales, and releases seeds onto fresh soil.',
          'cones',
        ],
        [
          'Bark up to 8 inches thick helps mature incense-cedars survive fire.',
          'Its fibrous bark contains very little flammable pitch.',
          'cones',
        ],
        [
          'California nutmeg can sprout new branches directly from a fire-scorched trunk.',
          'Very few conifer species share that ability.',
          'cones',
        ],
        [
          'Burned bigleaf maples usually resprout vigorously from their base.',
          'Dormant buds on the root crown survive even when flames kill the upper trunk.',
          'feisacemac',
        ],
        [
          'Yosemite Valley was about three-quarters open meadow and woodland while Indigenous burning continued.',
          'A 1939 park book notes that Native people lit spring fires to curb young pines. After burning ceased, the valley shifted to nearly three-quarters forest.',
          'cones',
        ],
        [
          'Sweet white sap can ooze from fire scars on a sugar pine.',
          'That sugary resin gave the species its name, and a 1939 park book notes that local Native people used it as medicine.',
          'cones',
        ],
        [
          'Fire is one of three pressures reducing Yosemite’s sugar pines.',
          'Long-term plots in Yosemite, Sequoia, and Kings Canyon document about 30 years of decline. A 2026 study identifies fire, white pine blister rust, and forest crowding as primary drivers.',
          'battles26',
        ],
        [
          'In one 2023 survey, white pine blister rust appeared in fewer burned plots than unburned plots.',
          'Researchers detected the disease in 21 of 33 unburned sugar pine plots, compared with 6 of 23 plots burned by the 2013 Rim Fire.',
          'sugarstudy',
        ],
        [
          'Quaking aspen can expand after wildfire clears competing conifers.',
          'In a northern California study outside Yosemite, unburned aspen stands shrank by about three-quarters from 1941 to 1993, whereas burned stands expanded by 60 to 75%.',
          'brewen21',
        ],
        [
          'Many native shrubs resprout from roots and stumps soon after fire.',
          'Greenleaf manzanita can send up new shoots within three weeks, and mountain misery and whitethorn resprout rapidly as well.',
          'feisarcpat feischafol feisceacor',
        ],
        [
          'Other shrubs die in a fire and regenerate from heat-activated seeds.',
          'Buckbrush and whiteleaf manzanita store hard-coated seeds in the soil that sprout only after fire heats them.',
          'feisceacun manzwhite',
        ],
        [
          'Deer brush seeds can wait dormant in the soil for more than a century until fire heats them.',
          'Following one burn, researchers counted about 300,000 seedlings per acre the very next spring.',
          'deerbrush',
        ],
      ],
    ],
    [
      'Animals',
      [
        [
          'Many forest bird species thrive where fire has burned.',
          'Across Yosemite, Sequoia, and Kings Canyon, 28 of 42 bird species were more abundant in burned forest, and 11 remained more common for 35 years or longer, mostly following low- or moderate-severity fires.',
          'ray',
        ],
        [
          'Black-backed woodpeckers specialize in freshly burned forest.',
          'They forage in stands burned one to eight years earlier, feeding on wood-boring beetles that colonize fire-killed trees.',
          'clbbwp birdlog',
        ],
        [
          'Fire changes which bird species inhabit a forest more than total bird numbers.',
          'After three recent fires, overall counts barely shifted, yet hermit warblers declined by about two-thirds while lazuli buntings increased nearly fourfold. This result is ours and is not published.',
          'birdlog',
        ],
        [
          'Great gray owls persisted in almost every burned meadow after the 2013 Rim Fire.',
          'Of 22 burned meadows occupied by owls before the fire and resurveyed afterward, 21 still supported owls.',
          'siegel19',
        ],
        [
          'California spotted owls have declined in the decade since the Rim Fire.',
          'Inside the burn perimeter, occupancy dropped from 93% of surveyed sites in 2015 to 43% in 2025. Across all 35 burned and unburned study sites, occupancy fell from 89% to 54%.',
          'ys26',
        ],
        [
          'Low-intensity prescribed fires benefit Pacific fishers over time, while severe wildfires harm their habitat for years.',
          'Oregon State University researchers documented this contrast through multi-year population surveys.',
          'ys26',
        ],
        [
          'Small mammal species respond to fire in contrasting ways.',
          'In Yosemite burns 2 to 15 years old, deer mice declined where fire burned hottest, whereas brush mice increased where oaks provided greater cover.',
          'roberts08',
        ],
        [
          'Some American black bears den inside fire-carved hollows of large trees.',
          'Others shelter in cavities beneath large boulders.',
          'bearden',
        ],
        [
          'Fire beetles detect active burns from miles away using heat sensors.',
          'Melanophila beetles carry two infrared-sensing pits that guide them to freshly burned wood where they lay their eggs.',
          'amnhbeetle',
        ],
        [
          'Morel mushrooms can fruit abundantly the spring after a wildfire.',
          'Following the Rim Fire, researchers counted about 685 morels per acre in old-growth forest, concentrated on severely burned ground.',
          'larson16 sefsmorel',
        ],
      ],
    ],
    [
      'Water, smoke, and the years ahead',
      [
        [
          'After 40 years of managed lightning fires, summer soil in the Illilouette basin holds an estimated 30% more water.',
          'The same 2021 study reported that remarkably few trees died there during the severe drought of 2014 and 2015.',
          'stephens21',
        ],
        [
          'Wildfire smoke now drives Yosemite’s poorest air-quality days.',
          'One to three weeks of unhealthy air in August and September has become common.',
          'air seasons',
        ],
        [
          'Cool night air traps smoke close to the valley floor.',
          'Temperature inversions hold campfire and wildfire smoke low overnight and into early morning, affecting people sensitive to smoke.',
          'smoke',
        ],
        [
          'Yosemite summers have warmed by more than 4 degrees Fahrenheit over the past century.',
          '',
          'ccfire',
        ],
        [
          'Climate models project about 19% more lightning fires per year in Yosemite from 2020 to 2049 than from 1984 to 2005.',
          'The same modeling projects about 22% more area burned at high severity as snowpacks shrink and melt earlier.',
          'lutzclim ccfire',
        ],
        [
          'The Sierra Nevada snowpack may decline by about 64% by 2100.',
          'That projection comes from climate models reported by Yosemite National Park.',
          'ccfire',
        ],
      ],
    ],
    [
      'Living with fire',
      [
        [
          'In Yosemite Valley and at Hodgdon Meadow, summer wood fires are permitted only from 5 to 10 pm.',
          'This schedule applies from May through September to limit overnight smoke. Fire rules change with weather and fuel dryness, so check Yosemite National Park’s fire restrictions before lighting any fire.',
          'smoke firerules campregs',
        ],
        [
          'Build campfires only in designated fire rings, grates, or stoves.',
          'In wilderness areas, campfires are allowed only below 9,600 feet, inside existing rings, and at least 100 feet from trails and water.',
          'firerules',
        ],
        [
          'Never burn giant sequoia wood, needles, leaves, or cones.',
          'Wet or green wood is also prohibited, and fireworks are banned year-round to prevent wildfires.',
          'firerules',
        ],
        [
          'Gather firewood only in areas where park rules allow.',
          'Outside Yosemite Valley and below 9,600 feet, collect only dead and downed wood thinner than six inches. Inside Yosemite Valley, gather firewood only within campgrounds.',
          'campregs',
        ],
        [
          'Clear everything burnable within ten feet of a campfire.',
          '',
          'smoke',
        ],
        [
          'A campfire is completely out only when it feels cold to the touch.',
          'Follow Smokey Bear’s method to prevent escaped fires: drown it with water, stir the ashes, drown it again, and test for heat with the back of your hand.',
          'smokey',
        ],
        [
          'Buy firewood close to where you plan to burn it.',
          'Yosemite National Park asks visitors to use firewood sourced within 50 miles because transported wood can introduce destructive forest pests.',
          'campregs',
        ],
      ],
    ],
  ],
  tips: {
    fact: 'Before 1905, low surface fires moved through a forest like this about every ten years. Then people suppressed fire for nearly a century.',
    where:
      'Any mature pine bearing a charred scar at its base. The road past Crane Flat displays forest burned in 2009 and 2013, while the Mariposa Grove reveals how decades of prescribed fire protect ancient trees. From Washburn Point, burns from 1991, 2004, 2014, and 2022 share one view.',
    care: 'Visitors in your group may have lost homes to wildfire or work as wildland firefighters. Describe fire effects objectively without assigning blame. Severe wildfires kill mature trees, and two pilots died fighting the 2026 Dome Fire.',
    tricks: [
      'Invite visitors to touch a fire scar gently. Charcoal still smudges fingertips years after the flames passed.',
      'Stand two rows of dominoes, one tightly packed and one spaced apart, and tip the first piece in each. The spacing shows why forest density often matters more than the spark.',
      'At an overlook, give each person one color of the severity map: teal, yellow, orange, or red. Ask everyone to find ground that matches it, then compare.',
    ],
    school: [
      ['Grade 3', '3-LS4-4', 'A fire opens a dense forest canopy. Predict which animals leave and which move in.'],
      ['Middle school', 'MS-LS2-4', 'Use Yosemite’s fire map as evidence. How does a forest change when fire stops?'],
      [
        'Middle school',
        'MS-LS2-5',
        'Compare three management approaches for one forest: light prescribed fires, thin small trees, or leave the stand untouched.',
      ],
    ],
    epc: 'III',
  },
  intro: {
    text: [
      'Fire shaped Yosemite’s forests over millennia, and native plants evolved to live with it. Before 1905, any single spot in the lower forest burned about every ten years, usually in gentle surface fires that cleared needles, brush, and saplings while leaving thick-barked trunks standing. Surviving trees recorded those fires as basal scars, and their growth rings preserve exact dates. Giant sequoia cones can remain green and sealed for years until rising heat dries them and releases seeds onto bare ash. Higher up, where red fir and lodgepole pine grow under deep snow, fire arrived less often and burned hotter, likely during dry years. Near alpine summits, fire remained rare.',
      'People belonged to this fire story long before Yosemite became a park. Native people have used fire here for more than 4,000 years to tend plants needed for cordage, basketry, and food. After forced removal halted Indigenous burning, agencies suppressed nearly every wildfire for most of a century. At the post-1905 pace, burning one old-growth forest once would take 378 years. Needles and branches piled deep, shade-tolerant incense-cedars and firs crowded under mature pines, and dense saplings formed ladder fuels capable of carrying flames into tree crowns.',
      'Since 1970, Yosemite National Park has restored fire through prescribed burns, mechanical thinning, and carefully monitored lightning fires, producing measurable ecological change. After 40 years of managed lightning fires in the Illilouette Creek basin, meadows and shrublands expanded, creek flow stayed at least as strong as before, and far fewer trees died during drought. During the 2013 Rim Fire, forest previously thinned and treated with prescribed fire seldom burned severely. At the Mariposa Grove, fifty years of prescribed fire helped every mature giant sequoia survive the 2022 Washburn Fire. Traditionally associated Tribal crews are also returning fire to Yosemite Valley through a program called Little Fires.',
      'Fire’s return brings real risks alongside ecological renewal. The 2013 Rim Fire burned more than 255,000 acres, including about 77,000 acres inside the park, and an abandoned campfire ignited the 2026 Dome Fire. Severity matters as much as size: by our unpublished calculation from federal maps, large fires burned 28% of the park from 1984 to 2023, but only 4% of it at high severity, where most large trees die. Warmer summers and low-snow winters bring more lightning ignitions. By our unpublished calculation from park fire maps, more than half of Yosemite’s pine and mixed-conifer forest remains badly overdue for fire. The essential question to explore with visitors is not whether fire will return to Yosemite, but what kind of fire, when it burns, and who guides it.',
    ],
    src: 'scholl taylor12 safford fireeco firehist silvcedar redfir seqfs fuels wildfire seqres boisrame boisrame2 stephens21 lydersen hankin littlefires kcradome calfiredome sevmaps ccfire frid',
  },
};

// Sources that sources.js does not have yet. apply.py adds only the keys that are missing.
export const FIRE_SOURCES = {
  behavior: ['NPS: Wildland fire behavior', 'https://www.nps.gov/articles/wildland-fire-behavior.htm'],
  fuels: ['NPS: Managing wildfire, prescribed fire and fuels', 'https://www.nps.gov/yose/learn/nature/fuelsmanagement.htm'],
  smoke: ['NPS: Smoke management and air quality', 'https://www.nps.gov/yose/learn/nature/smokemanagement.htm'],
  firerules: ['NPS: Fire restrictions, October 2026', 'https://www.nps.gov/yose/planyourvisit/firerestrictions.htm'],
  smokey: ['Smokey Bear: Campfire safety', 'https://smokeybear.com/campfire-safety'],
  bluejay: ['NPS blog: Blue Jay Fire update, August 2020', 'https://www.nps.gov/yose/blogs/blue-jay-fire-update-august-12-2020.htm'],
  safford: ['Safford & Van de Water 2014, USDA research paper', 'https://research.fs.usda.gov/treesearch/45476'],
  nn28: [
    'Yosemite Nature Notes, May 1949: E. F. Ernst, Vanishing meadows',
    'https://www.yosemite.ca.us/library/yosemite_nature_notes/28/28-5.pdf',
  ],
  gold: ['N. D. Chamberlain 1936, The Call of Gold', 'https://www.yosemite.ca.us/library/call_of_gold/indian_anecdotes.html'],
  tenam: [
    'Forest History Society: U.S. Forest Service fire suppression',
    'https://foresthistory.org/research-explore/us-forest-service-history/policy-and-law/fire-u-s-forest-service/u-s-forest-service-fire-suppression/',
  ],
  fireuse: ['van Wagtendonk 2007, Fire Ecology: History of wildland fire use', 'https://doi.org/10.4996/fireecology.0302003'],
  vw07: ['van Wagtendonk & Lutz 2007, Fire Ecology', 'https://doi.org/10.4996/fireecology.0302034'],
  fmp: ['NPS: Fire Management Plan amendment', 'https://www.nps.gov/yose/getinvolved/fmpamendment.htm'],
  collins09: ['Collins and others 2009, Ecosystems', 'https://pubs.usgs.gov/publication/70033094'],
  lydersen: ['Lydersen and others 2017, Ecological Applications', 'https://research.fs.usda.gov/download/treesearch/55246.pdf'],
  rimcause: [
    'NPR 2013: The Rim Fire was started by a hunter',
    'https://www.npr.org/sections/thetwo-way/2013/09/05/219356523/california-rim-fire-was-started-hunters-illegal-fire',
  ],
  memo90: ['NPS memo on the August 1990 fires', 'https://npgallery.nps.gov/GetAsset/f82dca46f2ef4b249d1657775554d340/original'],
  time90: ['TIME 1990: Fire at El Capitan', 'https://time.com/archive/6715736/fire-at-el-capitan/'],
  bigmeadow: ['NPS: Big Meadow Fire questions and answers', 'https://www.nps.gov/yose/learn/nature/bigmeadowfirefaq.htm'],
  fergcause: [
    'ABC30: Forest Service releases the cause of the Ferguson Fire',
    'https://abc30.com/post/us-forest-service-releases-cause-of-the-ferguson-fire/4422059/',
  ],
  ferg18: [
    'NPS: Yosemite Valley reopens, August 2018',
    'https://www.nps.gov/yose/learn/news/yosemite-valley-to-reopen-to-visitors-on-tuesday-august-14th-at-9-00-a-m.htm',
  ],
  wash: ['NPS: Washburn Fire suppression', 'https://www.nps.gov/articles/000/yosemite-washburn-fire-suppression.htm'],
  kcradome: [
    'KCRA 2026: Dome Fire started by an abandoned campfire',
    'https://www.kcra.com/article/yosemite-dome-fire-cause-abandoned-campfire/73950483',
  ],
  calfiredome: ['CAL FIRE: Dome Fire 2026', 'https://www.fire.ca.gov/incidents/2026/9/15/dome-fire'],
  stephens21: [
    'Stephens and others 2021, Environmental Research Communications',
    'https://doi.org/10.1088/2515-7620/ac17e2',
  ],
  roberts08: ['Roberts and others 2008, small mammals after fire', 'https://pubs.usgs.gov/publication/70177123'],
  lutzclim: ['Lutz and others 2009, International Journal of Wildland Fire', 'https://pubs.usgs.gov/publication/70035791'],
  collins11: [
    'Collins, Everett & Stephens 2011, Ecosphere',
    'https://nature.berkeley.edu/stephenslab/wp-content/uploads/2015/04/Collins-et-al.-Yosemite-1911-EcoSphere-4-11.pdf',
  ],
  mtbs: ['Monitoring Trends in Burn Severity: Mapping methods', 'https://mtbs.gov/mapping-methods'],
  mtbsfaq: ['Monitoring Trends in Burn Severity: Questions and answers', 'https://www.mtbs.gov/faqs'],
  sevmaps: [
    'Burn severity maps, 1984 to 2023 (USGS and USDA Forest Service), our calculation',
    'https://www.sciencebase.gov/catalog/item/5e91dee782ce172707f02cdd',
  ],
  sevwords: ['USGS and USDA Forest Service: Burn severity glossary', 'https://burnseverity.cr.usgs.gov/node/30'],
  kolden12: ['Kolden and others 2012, Forest Ecology and Management', 'https://pubs.usgs.gov/publication/70249837'],
  miller12: ['Miller and others 2012, Ecosphere', 'https://research.fs.usda.gov/treesearch/43891'],
  harris17: ['Harris & Taylor 2017, Ecosphere', 'https://doi.org/10.1002/ecs2.2019'],
  welch16: ['Welch, Safford & Young 2016, Ecosphere', 'https://doi.org/10.1002/ecs2.1609'],
  baer22: [
    'InciWeb 2022: Washburn postfire soil burn severity map',
    'https://inciweb.wildfire.gov/incident-publication/caynp-washburn-postfire-baer/washburn-postfire-soil-burn-severity-map-released',
  ],
  lutz17: ['Lutz and others 2017, Fire Ecology', 'https://fireecology.springeropen.com/articles/10.4996/fireecology.1301104'],
};

// Visitor questions: [question, answer, a question to hand back, more if they want it, subject, page, source, link]
const Y = 'https://www.nps.gov/yose/';
export const FIRE_QA = [
  [
    'Is this smoke from a wildfire or a prescribed burn?',
    'Both occur in Yosemite. Fire crews light prescribed burns under specific conditions, and they also monitor selected lightning fires allowed to play their natural role. Prescribed fires produce far less fine-particle smoke than uncontrolled wildfires.',
    'Would you prefer a modest amount of smoke on a day crews choose, or heavy smoke on a day no one chooses?',
    'Park air-quality specialists monitor smoke closely during every managed fire. Overnight, cool air traps smoke close to the ground.',
    'trees',
    'fire',
    'NPS, Smoke management',
    Y + 'learn/nature/smokemanagement.htm',
  ],
  [
    'Did the fire kill these trees?',
    'Some may have died, though many survive. A low surface fire can char the outer bark while leaving the living wood unharmed. Look up into the canopy for green needles before deciding.',
    'Find a tree with a blackened trunk and a green crown. How did it survive the flames?',
    'Where fire climbs into tree crowns, entire stands can die. Even then, standing dead trees provide shelter and food for woodpeckers and beetles for decades.',
    'trees',
    'fire',
    'Cone-bearing Trees of Yosemite',
    'https://www.yosemite.ca.us/library/cone-bearing_trees/',
  ],
  [
    'Can a wildfire kill giant sequoias?',
    'Yes, an unusually severe wildfire can. Thick bark protects mature trees from low surface fires, yet extreme wildfires since 2015 have killed about one in six of the large giant sequoias on Earth.',
    'What protected the Mariposa Grove when wildfire arrived in 2022?',
    'Crews conducted prescribed burns around the grove for 50 years. When the Washburn Fire arrived in 2022, every mature giant sequoia survived.',
    'trees',
    'fire',
    'NPS, Washburn Fire',
    'https://www.nps.gov/articles/000/yosemite-washburn-fire-suppression.htm',
  ],
  [
    'Why not put every fire out?',
    'Land managers tried full suppression for most of the 1900s. Without periodic low fire, needles, brush, and young trees piled up, leaving forests crowded and primed to burn far hotter.',
    'What would your yard look like if no one cleared fallen branches or weeds for a century?',
    'Firefighters still suppress every human-caused fire. They allow selected lightning fires to burn when weather, terrain, and safety permit.',
    'trees',
    'fire',
    'NPS, Fire history',
    Y + 'learn/nature/firehistory.htm',
  ],
  [
    'What started the Rim Fire?',
    'A hunter lost control of an illegal campfire in the national forest west of Yosemite in August 2013. The wildfire burned more than 255,000 acres, including about 77,000 acres inside the park.',
    'What checks would you make before lighting a campfire on a hot, windy afternoon?',
    '',
    'trees',
    'fire',
    'NPR, 2013',
    'https://www.npr.org/sections/thetwo-way/2013/09/05/219356523/california-rim-fire-was-started-hunters-illegal-fire',
  ],
  [
    'Can we have a campfire tonight?',
    'Check Yosemite National Park’s fire restrictions first, because rules shift with weather and dryness. In Yosemite Valley and at Hodgdon Meadow, summer wood fires are permitted only from 5 to 10 pm and only inside fire rings, grates, or stoves.',
    'How can you be certain a campfire is completely out?',
    'Drown the fire with water, stir the ashes, drown it again, and feel for warmth with the back of your hand. Never burn giant sequoia wood, needles, or cones.',
    'trees',
    'fire',
    'NPS, Fire restrictions',
    Y + 'planyourvisit/firerestrictions.htm',
  ],
  [
    'Will this burned forest grow back?',
    'Recovery depends on fire severity. Where flames stayed low, mature trees survive and recover quickly. Where severe fire killed the canopy, grasses and native shrubs may dominate for decades before tall conifers return.',
    'What new growth can you spot here that was absent before the fire?',
    'Satellite imagery shows green vegetation returning within a few years, long before shade and mature trees come back.',
    'trees',
    'fire',
    'NPS, Fire ecology',
    Y + 'learn/nature/fireecology.htm',
  ],
  [
    'Does a wildfire burn everything inside its boundary?',
    'No. The acres in the news count everything inside the fire line. In Yosemite’s large fires from 1984 to 2023, 27% of that area barely burned, 42% burned at low severity, and only 11% burned at high severity, where most large trees died.',
    'How many green patches can you find inside the burn in front of us?',
    'The mix differs from fire to fire. High severity covered 43% of the Washburn Fire’s area in the park and 16% of the Rim Fire’s. These shares are this project’s calculation from federal maps.',
    'trees',
    'fire.3',
    'Burn severity maps, USGS and USDA Forest Service',
    'https://www.sciencebase.gov/catalog/item/5e91dee782ce172707f02cdd',
  ],
  [
    'How do scientists know when a forest burned centuries ago?',
    'Trees keep the record. Low fires scar the base of a living tree without killing it, and each later fire adds a mark to the scar. Fire ecologists cross-date the growth rings around each scar to pinpoint exact years.',
    'What other natural features in Yosemite record their own history?',
    'In one old-growth Yosemite stand, tree rings show fire returning about every ten years before 1905 and almost never afterward.',
    'trees',
    'fire.7',
    'Scholl & Taylor 2010',
    'https://doi.org/10.1890/08-2324.1',
  ],
];

// Common claims, tested: [claim, verdict, why, say instead, confidence, page]
export const FIRE_MYTHS = [
  [
    '“Every wildfire should be put out right away.”',
    'Not anymore',
    'Nearly a century of full suppression allowed needles, brush, and young trees to build up into heavy fuels. Since 1972, Yosemite has allowed selected lightning fires to burn when conditions permit.',
    '“Fire belongs in these forests, and managers decide which fires burn, where, and when.”',
    'High',
    'fire',
  ],
  [
    '“Black bark means the tree is dead.”',
    'Often still alive',
    'Thick bark insulates the living wood beneath. Many mature Yosemite trees carry charred scars from multiple fires and continue growing for centuries.',
    '“Look up for green needles before deciding whether a tree survived.”',
    'High',
    'fire',
  ],
  [
    '“A prescribed burn creates as much smoke as a wildfire.”',
    'Far less',
    'A prescribed fire releases roughly 17% as much fine-particle smoke as an uncontrolled wildfire.',
    '“Managing a little smoke on our terms helps prevent far heavier wildfire smoke later.”',
    'Moderate',
    'fire',
  ],
  [
    '“A wildfire turns everything inside its boundary to ash.”',
    'Rarely',
    'Across Yosemite’s large fires from 1984 to 2023, 69% of the area barely burned or burned at low severity, and 11% burned at high severity. This calculation is ours and is not published.',
    '“Fires burn in patches. Look for green islands between the gray snags.”',
    'High',
    'fire.3',
  ],
  [
    '“Most fires in Yosemite are started by people.”',
    'Mostly lightning',
    'Among fires with a known cause from 1980 to 2019, lightning ignited 1,550, people ignited 825, and crews lit 215 prescribed fires. This count is ours and is not published.',
    '“Lightning starts most fires in Yosemite. People start many others, usually closer to roads and at lower elevations.”',
    'High',
    'fire.12',
  ],
];

// Claims that are true: [claim, why, page]
export const FIRE_SAFE = [
  [
    '“Lightning starts fires here every summer.”',
    'Yes. Lightning strikes Yosemite thousands of times each year, and most lightning fires ignite in July, August, and September.',
    'fire.12',
  ],
  [
    '“Fire can open the cones of giant sequoias.”',
    'Yes. Giant sequoia cones can stay green and sealed for years until rising heat dries the scales and releases the seeds.',
    'fire',
  ],
];

// What has changed: [year, what was said, what is known now, page, source, link]
export const FIRE_NEWS = [
  [
    '2025',
    'Native people stopped burning in Yosemite Valley long ago.',
    'Tribal crews burned brush piles in Yosemite Valley again in December 2025 under a new program led by traditionally associated Tribes.',
    'fire',
    'NPS, Little Fires',
    Y + 'learn/historyculture/littlefires.htm',
  ],
  [
    '2021',
    'Letting fires burn reduces a watershed’s water supply.',
    'In the Illilouette Creek basin, 40 years of managed lightning fires left more moisture in summer soils and no loss of streamflow.',
    'fire',
    'Stephens and others 2021',
    'https://doi.org/10.1088/2515-7620/ac17e2',
  ],
];
