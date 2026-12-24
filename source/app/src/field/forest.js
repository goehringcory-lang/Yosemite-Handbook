// The species cards of the “Trees” page. Each card: name n, scientific name s, tags t (K key, P at risk, S Sierra,
// H history, V visitors ask), status st, where, why it matters, how to know it, our own counts, a full page, and facts
// in the same form as the files in ../facts. el: the names of the tree in trees/zones.js, for its elevation and its drawing.
export const TREES = {
 "title": "Trees by elevation zone",
 "lede": "Explore Yosemite’s key trees, organized by the elevation zone where most grow, from the foothills to tree line. Select a card for elevation range, identification clues, and field facts.",
 "groups": [
  {
   "g": "Foothill woodland, up to about 3,000 feet",
   "cards": [
    {
     "n": "Gray pine (foothill pine)",
     "s": "Pinus sabiniana",
     "t": "KH",
     "st": "Common.",
     "where": "Hot, dry foothill slopes and canyons, mostly at lower elevations, reaching higher on warm canyon walls.",
     "why": "The signature pine of the foothills and the Merced River canyon; its pine nuts provided a traditional Native American food.",
     "know": "Forked trunk, sparse gray-green foliage, three needles 8 to 12 inches long, and heavy cones with hooked scales.",
     "facts": [
      [
       "From a distance, a gray pine can resemble an oak.",
       "Its trunk forks into a rounded, open crown, and sparse gray needles let the sky show through.",
       "cones"
      ],
      [
       "Gray pine cones rank among the heaviest of any American pine.",
       "They measure 6 to 13 inches long with hooked scales and can stay on the tree for years.",
       "cones"
      ],
      [
       "Native American peoples gathered gray pine nuts for food.",
       "The large seeds sit inside hard shells.",
       "cones"
      ]
     ],
     "el": [
      "gra"
     ]
    },
    {
     "n": "Interior live oak and blue oak",
     "s": "Quercus wislizeni, Quercus douglasii",
     "t": "K",
     "st": "Interior live oak is common on the park species list; blue oak is uncommon.",
     "where": "Foothills along the western edge of the park.",
     "why": "The signature oaks of Yosemite’s foothill woodland.",
     "know": "Blue oak has blue-green leaves and sheds them in winter; interior live oak stays green year-round.",
     "facts": [
      [
       "Blue oaks grow slowly and can live for centuries.",
       "One tree in Sequoia National Park was about 390 years old.",
       "silvblue"
      ]
     ],
     "el": [
      "blu",
      "ilo"
     ]
    },
    {
     "n": "California buckeye",
     "s": "Aesculus californica",
     "t": "V",
     "where": "Foothill slopes and canyons below about 4,000 feet, including near Arch Rock and the park’s western edge.",
     "why": "A poisonous foothill landmark with an unusual seasonal calendar.",
     "know": "Hand-shaped leaves with usually five leaflets, upright spikes of white to pale pink flowers, and pear-shaped fruit holding a large glossy seed.",
     "facts": [
      [
       "During lean years, Miwok people ate buckeye nuts after washing out the toxins.",
       "They roasted or boiled, mashed, and leached the nuts. Buckeye nuts are poisonous, so never eat them.",
       "plantuse"
      ],
      [
       "A California buckeye leaf is shaped like a hand.",
       "It usually has five leaflets, though it can have four to seven.",
       "broadleaf"
      ]
     ],
     "el": [
      "buc"
     ]
    }
   ]
  },
  {
   "g": "Lower montane forest, about 3,000 to 6,000 feet",
   "cards": [
    {
     "n": "Ponderosa pine",
     "s": "Pinus ponderosa",
     "t": "KV",
     "st": "Abundant.",
     "where": "Lower montane forest, including the floor of Yosemite Valley.",
     "why": "The defining pine of Yosemite Valley. By this project’s count from the park’s vegetation map, it dominates the forest from about 4,000 to 5,500 feet.",
     "know": "Three long yellow-green needles per bundle, mature bark in large yellow to orange plates, and prickly cones about 5 inches long.",
     "facts": [
      [
       "Mature ponderosa pine bark flakes off in jigsaw-puzzle pieces.",
       "Older trees develop large yellow plates, while younger trees have dark bark that many visitors fail to recognize.",
       "cones"
      ],
      [
       "North of Yosemite, the lower edge of the ponderosa pine forest shifted more than 1,700 feet uphill.",
       "The National Park Service cites the period from 1850 to 1996.",
       "cceco"
      ]
     ],
     "el": [
      "pon"
     ]
    },
    {
     "n": "California black oak",
     "s": "Quercus kelloggii",
     "t": "KHV",
     "st": "Common.",
     "where": "Foothills and lower montane forest, including the floor of Yosemite Valley.",
     "why": "A vital food tree for people and wildlife, and central to Yosemite Valley’s history.",
     "know": "Deeply lobed leaves ending in bristles.",
     "facts": [
      [
       "Emerging California black oak leaves are pink and velvety.",
       "They turn glossy green as they mature, then shift to tawny yellow and golden brown in fall.",
       "broadleaf"
      ]
     ],
     "page": "oak",
     "el": [
      "blo"
     ]
    },
    {
     "n": "Incense-cedar",
     "s": "Calocedrus decurrens",
     "t": "KV",
     "st": "Abundant.",
     "where": "Lower montane forest, including Yosemite Valley.",
     "why": "One of the most common trees in Yosemite Valley, often mistaken for a giant sequoia.",
     "know": "Flat, upright sprays of tiny scale-like leaves, deeply furrowed cinnamon bark, and a wide base.",
     "facts": [
      [
       "Many visitors mistake a large incense-cedar for a giant sequoia.",
       "Both have reddish, furrowed bark and a wide base, but incense-cedar holds its leaves in flat vertical sprays.",
       "cones"
      ],
      [
       "Incense-cedar releases its pollen in February.",
       "Look for small yellow-green pollen cones at branch tips along Yosemite Valley trails.",
       "winterpollen"
      ],
      [
       "Native American peoples built shelters from slabs of incense-cedar bark.",
       "The National Park Service calls this summer shelter an umacha.",
       "plantuse cones"
      ],
      [
       "Mature incense-cedar bark can grow 6 to 8 inches thick.",
       "It holds very little pitch.",
       "cones"
      ]
     ],
     "el": [
      "ced"
     ]
    },
    {
     "n": "Canyon live oak",
     "s": "Quercus chrysolepis",
     "t": "K",
     "st": "Abundant.",
     "where": "Rockslides, ledges, and canyon walls.",
     "why": "Yosemite’s most abundant oak, clothing the rockslides and slopes beneath the cliffs.",
     "know": "Thick evergreen leaves, spiny young leaves resembling holly, and acorn cups coated in golden fuzz.",
     "facts": [
      [
       "Young canyon live oaks are often mistaken for holly.",
       "Their young leaves have spiny edges, though true holly does not grow in the Yosemite region.",
       "broadleaf"
      ],
      [
       "Canyon live oak is also called golden cup oak.",
       "Bright yellow wool covers its acorn cups, and the acorns take two years to ripen.",
       "broadleaf"
      ],
      [
       "Canyon live oaks grow slowly and can live 200 to 300 years.",
       "Many grow across the rockslides around Yosemite Valley.",
       "broadleaf"
      ],
      [
       "Large canyon live oaks and California black oaks became more common from the 1930s to the 1990s.",
       "Several pine species and white fir lost large trees during those same decades.",
       "lutz"
      ]
     ],
     "el": [
      "clo"
     ]
    },
    {
     "n": "Douglas-fir",
     "s": "Pseudotsuga menziesii",
     "t": "V",
     "st": "Abundant.",
     "where": "Shady canyons and slopes near waterfalls.",
     "why": "The signature conifer beside Yosemite’s waterfalls, with unmistakable cones.",
     "know": "Hanging cones with three-pointed bracts protruding between the scales.",
     "facts": [
      [
       "Douglas-fir cones have three-pointed bracts sticking out between the scales.",
       "No other conifer in Yosemite has this feature.",
       "cones"
      ],
      [
       "Douglas-fir is not a true fir.",
       "Its cones hang downward and fall whole, whereas a true fir’s cones stand upright and break apart on the branch.",
       "cones"
      ],
      [
       "In Yosemite, look for Douglas-firs beside the waterfalls.",
       "They favor shady canyons between about 3,500 and 5,500 feet.",
       "cones"
      ]
     ],
     "el": [
      "dfi"
     ]
    },
    {
     "n": "Sugar pine",
     "s": "Pinus lambertiana",
     "t": "KPV",
     "st": "Abundant in the park, though declining. Not federally listed (IUCN Least Concern).",
     "where": "Lower montane forest, mixed with other conifers.",
     "why": "The world’s largest pine, with the largest known individual growing in Yosemite, now losing ground to disease, drought, and beetles.",
     "know": "Five needles per bundle and long, level branches with very long cones hanging from the tips.",
     "facts": [
      [
       "Sugar pine takes its name from a real sugar in its sap.",
       "Sweet white sap can ooze from wounded wood; a 1939 park book notes that local Native American peoples used it as medicine.",
       "cones"
      ],
      [
       "Most sugar pine seeds land close to the parent tree.",
       "About 80 of every 100 fall within 100 feet, and a single cone can hold up to 150 seeds.",
       "feispinlam"
      ],
      [
       "Sugar pines in Yosemite, Sequoia, and Kings Canyon have declined for about 30 years.",
       "Long-term forest plots document the drop, and a 2026 study names blister rust and crowding among the main causes.",
       "battles26"
      ],
      [
       "The rust that kills sugar pines cannot spread directly from pine to pine.",
       "White pine blister rust must pass through currants, gooseberries, or a few other plants first. Introduced from overseas, it reached the southern Sierra Nevada by the 1960s.",
       "ucrust"
      ],
      [
       "Scientists are searching for sugar pines that can resist blister rust.",
       "Cones go to genetic centers, where researchers intentionally expose seedlings to the disease so survivors can be planted back.",
       "sugarstudy"
      ]
     ],
     "el": [
      "sug"
     ]
    },
    {
     "n": "White fir",
     "s": "Abies concolor",
     "t": "K",
     "st": "Abundant.",
     "where": "Lower and upper montane forest, with some stands in Yosemite Valley.",
     "why": "One of the most abundant trees of Yosemite’s middle elevations; old hollow trunks provide bear dens.",
     "know": "Flat needles with a half twist at the base, gray bark, and upright cones 3 to 5 inches long.",
     "facts": [
      [
       "A white fir needle has a half twist at its base.",
       "A red fir needle has four sides and does not twist.",
       "cones"
      ],
      [
       "Bears have used hollow firs as dens in Yosemite.",
       "A fungus decays the heartwood of old firs; a 1939 park book reported that nearly all tree dens found in Yosemite were in firs.",
       "cones"
      ],
      [
       "In one forest plot near Crane Flat, about 7 of every 10 tree stems are white fir.",
       "Scientists tagged 34,458 stems across 63 acres, and 24,481 of them were white fir.",
       "lutz12"
      ]
     ],
     "el": [
      "wfi"
     ]
    },
    {
     "n": "Giant sequoia",
     "s": "Sequoiadendron giganteum",
     "t": "KPSHV",
     "st": "Rare in the park. IUCN Endangered.",
     "where": "Three groves in the lower montane forest: Mariposa, Tuolumne, and Merced.",
     "why": "Yosemite’s best-known tree, endangered worldwide, native only to the Sierra Nevada, and central to park history.",
     "know": "Massive trunk, thick soft cinnamon bark, scale-like leaves, and cones the size of a chicken’s egg.",
     "facts": [
      [
       "Giant sequoias grow wild only in the Sierra Nevada and are listed as endangered.",
       "They grow in about 67 groves that together cover about 35,000 acres.",
       "iucnseq"
      ]
     ],
     "page": "sequoia",
     "el": [
      "seq"
     ]
    },
    {
     "n": "Pacific dogwood",
     "s": "Cornus nuttallii",
     "t": "V",
     "st": "Common.",
     "where": "Moist, shady lower montane forest; in Yosemite Valley, look near Happy Isles, Fern Spring, and Pohono Bridge.",
     "why": "Brings showy white spring blooms and red fall foliage to the forest understory.",
     "know": "Large white “flowers,” opposite leaves with deeply pressed veins, and clusters of red fruit.",
     "facts": [
      [
       "A Pacific dogwood “flower” is actually a cluster of tiny blossoms.",
       "Four to six white leaf-like bracts surround small greenish true flowers in the central button.",
       "broadleaf"
      ],
      [
       "Pacific dogwoods often bloom twice in one year.",
       "They flower in spring and often bloom again in late summer or early fall.",
       "feiscornut"
      ],
      [
       "Band-tailed pigeons and pileated woodpeckers eat Pacific dogwood fruit.",
       "Many other forest birds feed on the berries as well.",
       "feiscornut"
      ],
      [
       "Park staff watch for a dogwood disease called anthracnose.",
       "This introduced fungus is not listed as present in Yosemite on the park’s forest pest page.",
       "pests feiscornut"
      ],
      [
       "In one forest plot near Crane Flat, Pacific dogwood was the third most numerous tree.",
       "Scientists counted 2,368 dogwood stems, behind only white fir and sugar pine.",
       "lutz12"
      ]
     ],
     "el": [
      "dog"
     ]
    },
    {
     "n": "Bigleaf maple",
     "s": "Acer macrophyllum",
     "t": "V",
     "where": "Lower forest and shady cliff bases, including along the south wall of Yosemite Valley.",
     "why": "The large maple of Yosemite Valley’s cliff bases, turning bright yellow in fall.",
     "know": "Very large, deeply lobed leaves and winged seeds.",
     "facts": [
      [
       "Bigleaf maple has the largest leaves of any maple in North America.",
       "Individual leaves measure 4 to 10 inches across.",
       "feisacemac"
      ],
      [
       "Look along the south wall of Yosemite Valley for bright yellow bigleaf maples in fall.",
       "The park’s fall color guide highlights that wall.",
       "fallcolor"
      ]
     ],
     "el": [
      "map"
     ]
    },
    {
     "n": "California bay",
     "s": "Umbellularia californica",
     "t": "V",
     "st": "Uncommon.",
     "where": "Moist, rocky soil at cliff bases, such as above Arch Rock.",
     "why": "An aromatic broadleaf tree visitors remember by smell.",
     "know": "Glossy evergreen leaves 3 to 6 inches long that smell strongly of camphor when crushed.",
     "facts": [
      [
       "A crushed California bay leaf smells sharply of camphor.",
       "The tree is also known as pepperwood and Oregon myrtle.",
       "broadleaf"
      ]
     ],
     "el": [
      "bay"
     ]
    },
    {
     "n": "White alder",
     "s": "Alnus rhombifolia",
     "t": "",
     "st": "Uncommon on the park species list.",
     "where": "Moist, sandy streambanks up to about 4,500 feet, including the Merced River, Happy Isles, and Mirror Lake.",
     "why": "A key streamside tree of Yosemite’s lower elevations.",
     "know": "Toothed oval leaves, small woody cone-like seed cases, and smooth steel-gray young bark.",
     "facts": [
      [
       "White alders carry small woody “cones,” though they are not conifers.",
       "These seed cases measure a quarter to half an inch long.",
       "broadleaf"
      ],
      [
       "Alder Creek near Wawona takes its name from its white alders.",
       "They grow thickly along stretches of the creek.",
       "broadleaf"
      ]
     ],
     "el": [
      "ald"
     ]
    },
    {
     "n": "Black cottonwood",
     "s": "Populus trichocarpa",
     "t": "",
     "st": "Common.",
     "where": "Streambanks and moist meadows, rarely above 4,500 feet.",
     "why": "The tall riverside tree of Yosemite Valley, Wawona, and Hetch Hetchy.",
     "know": "Smooth pale gray young bark, dark ridged mature bark, and yellow fall foliage.",
     "facts": [
      [
       "In midsummer, black cottonwoods fill the air with drifting “cotton.”",
       "Splitting seed capsules release tiny seeds on soft white threads.",
       "broadleaf"
      ],
      [
       "Each black cottonwood is either male or female.",
       "Pollen and seeds develop on separate trees, so only some trees shed cotton.",
       "broadleaf"
      ]
     ],
     "el": [
      "cot"
     ]
    }
   ]
  },
  {
   "g": "Upper montane forest, about 6,000 to 8,000 feet",
   "cards": [
    {
     "n": "Red fir",
     "s": "Abies magnifica",
     "t": "KH",
     "st": "Abundant (the park species list includes two varieties).",
     "where": "Upper montane forest, where winter snow lies deep.",
     "why": "The dominant tree of the deep-snow forest; its bark once fed Yosemite’s historic Firefall.",
     "know": "Four-sided untwisted needles, thick bark with zigzag furrows that is bright red inside, level tiers of branches, and upright cones 5 to 8 inches long.",
     "facts": [
      [
       "True fir cones stand upright on the branch and break apart there.",
       "Scales and seeds drop one by one, leaving a bare upright stalk like a candle.",
       "cones"
      ],
      [
       "Red fir bark is bright red inside.",
       "White fir bark is yellowish and corky inside. Inspect pieces where bark has already broken off.",
       "cones"
      ],
      [
       "You can estimate a young red fir’s age by its branch tiers.",
       "Branches grow in rings around the trunk, and counting those rings gives a close estimate.",
       "cones"
      ]
     ],
     "el": [
      "rfi"
     ]
    },
    {
     "n": "Jeffrey pine",
     "s": "Pinus jeffreyi",
     "t": "KV",
     "st": "Abundant.",
     "where": "Dry, rocky, sunlit ground, around Tuolumne Meadows, and on some high summits.",
     "why": "The pine of rugged high granite slopes and the subject of a famous Yosemite photograph.",
     "know": "Resembles ponderosa pine, but bark crevices smell of vanilla or pineapple; large cones have inward-pointing prickles; needles are bluish green.",
     "facts": [
      [
       "A Jeffrey pine keeps each needle for five to nine years.",
       "Ponderosa pines keep theirs for about three years, so Jeffrey pine crowns often look fuller.",
       "cones"
      ],
      [
       "The lone pine atop Sentinel Dome was a Jeffrey pine.",
       "Carleton Watkins photographed it in 1867. It died during the drought of 1976 and 1977 and fell in 2003.",
       "sentinelpine motherlode"
      ]
     ],
     "el": [
      "jef"
     ]
    },
    {
     "n": "Sierra juniper",
     "s": "Juniperus grandis",
     "t": "V",
     "st": "Common.",
     "where": "Bare granite, such as along Tioga Road past Tenaya Lake.",
     "why": "Ancient, wind-sculpted trees rooted directly in bare granite.",
     "know": "Thick twisted trunk, cinnamon bark that shreds in ribbons, tiny scale-like leaves, and blue-black berries.",
     "facts": [
      [
       "A juniper berry is actually a cone.",
       "Its scales have turned soft; wildlife eat them, and Native American peoples once gathered them too.",
       "cones"
      ],
      [
       "One Sierra juniper has been dated to 2,675 years old.",
       "Known as the Scofield Juniper, its age comes from matching its growth rings.",
       "gymnojun"
      ],
      [
       "The largest known Sierra juniper grows just outside the park in the Stanislaus National Forest.",
       "The Bennett Juniper measures about 12.7 feet thick and 85 feet tall.",
       "gymnojun"
      ],
      [
       "John Muir counted 1,140 rings in a juniper stump less than 3 feet thick.",
       "He estimated that some of the largest junipers were 2,000 years old or more.",
       "cones"
      ]
     ],
     "el": [
      "jun"
     ]
    },
    {
     "n": "Quaking aspen",
     "s": "Populus tremuloides",
     "t": "V",
     "st": "Common.",
     "where": "Moist ground, rarely below 5,000 feet.",
     "why": "Covers only a small share of the forest yet supports many wildlife species and brings bright fall color.",
     "know": "Small, nearly round leaves on flat stalks and smooth whitish bark that scars dark.",
     "facts": [
      [
       "Quaking aspen leaves tremble because their stalks are flattened.",
       "The long stalk is flattened from the sides, letting the leaf twist in a light breeze.",
       "broadleaf aspenblog"
      ],
      [
       "An entire aspen grove can be a single living organism.",
       "Stands are often clones of one tree, connected by shared roots.",
       "aspenblog"
      ],
      [
       "Bears sometimes mark quaking aspen trunks by scratching them.",
       "Smooth aspen bark scars easily.",
       "aspenblog"
      ],
      [
       "Quaking aspen makes up a small part of Sierra Nevada forests, yet many species depend on it.",
       "A scientific review confirms its importance, though the extent of aspen decline remains debated.",
       "rogers07"
      ]
     ],
     "el": [
      "asp"
     ]
    }
   ]
  },
  {
   "g": "Subalpine forest, about 8,000 feet to tree line",
   "cards": [
    {
     "n": "Lodgepole pine",
     "s": "Pinus contorta",
     "t": "K",
     "st": "Abundant.",
     "where": "Subalpine forest, with some stands along the Merced River in Yosemite Valley.",
     "why": "The tree of high meadow edges and much of the subalpine forest, shaped by lodgepole needle miner outbreaks.",
     "know": "Two needles per bundle (Yosemite’s only two-needle pine), thin scaly grayish bark, and small cones.",
     "facts": [
      [
       "Lodgepole pines also grow in Yosemite Valley.",
       "Though primarily a high-mountain tree, some stand along the Merced River at about 4,000 feet.",
       "cones"
      ],
      [
       "Historic photographs show young lodgepole pines moving into Tuolumne Meadows.",
       "The National Park Service cites past sheep grazing and construction of Tioga Road as likely causes of some of this shift.",
       "cceco"
      ]
     ],
     "el": [
      "lod"
     ]
    },
    {
     "n": "Western white pine",
     "s": "Pinus monticola",
     "t": "K",
     "st": "Abundant.",
     "where": "Subalpine forest, reaching just below tree line.",
     "why": "A dominant tree of the subalpine forest, also threatened by white pine blister rust.",
     "know": "Five needles per bundle, bark in small square plates, and narrow curved cones 6 to 8 inches long.",
     "facts": [
      [
       "Western white pine bark resembles a checkerboard.",
       "It breaks into small, nearly square plates, a pattern no other Yosemite conifer shares.",
       "cones"
      ],
      [
       "Use elevation to tell a young western white pine from a young sugar pine.",
       "Their needles look alike, but sugar pine seldom grows above 7,500 feet and western white pine rarely grows below 8,000 feet.",
       "cones"
      ],
      [
       "Blister rust is spreading among western white pines next door to Yosemite.",
       "In Sequoia and Kings Canyon, the share of infected trees rose from 3% to more than 8% in about 20 years.",
       "whitepines"
      ]
     ],
     "el": [
      "wwp"
     ]
    },
    {
     "n": "Mountain hemlock",
     "s": "Tsuga mertensiana",
     "t": "K",
     "st": "Abundant.",
     "where": "Shaded, snowy slopes, such as along Tioga Road between Tenaya Lake and Tuolumne Meadows.",
     "why": "The signature tree of high, snowy north-facing slopes.",
     "know": "Drooping treetop, short needles radiating all around the twig, and cones about 2 inches long that appear bluish purple when young.",
     "facts": [
      [
       "You can spot a mountain hemlock by its drooping treetop.",
       "The tip bends over and stands out from far away.",
       "cones"
      ],
      [
       "Many mountain hemlock trunks curve at the base.",
       "Heavy snow pushed them over as saplings, and they never fully straightened.",
       "cones"
      ],
      [
       "John Muir considered mountain hemlock the most beautiful of California’s conifers.",
       "He called it “the most singularly beautiful of all the California coniferae.”",
       "cones"
      ]
     ],
     "el": [
      "hem"
     ]
    },
    {
     "n": "Whitebark pine",
     "s": "Pinus albicaulis",
     "t": "KPV",
     "st": "Abundant in the park. Listed as federally threatened under the Endangered Species Act since December 2022.",
     "where": "The highest subalpine forest and tree line, such as around Tioga Pass.",
     "why": "A federally threatened tree-line specialist planted by Clark’s nutcrackers.",
     "know": "Five needles clustered at branch tips, smooth pale young bark, low mats at the highest elevations, and purple cones that break apart on the tree.",
     "facts": [
      [
       "A tiny whitebark pine can be centuries old.",
       "John Muir counted 255 rings in one less than three feet tall and only 3.5 inches thick.",
       "cones"
      ],
      [
       "Yosemite’s whitebark pines remain far healthier than most.",
       "A study of national parks found blister rust on 29 to 54 of every 100 whitebark pines in most parks, compared with fewer than 1 in 100 in Yosemite.",
       "jules20"
      ],
      [
       "Only about 1 whitebark pine in 1,000 in Yosemite had blister rust during park monitoring.",
       "Scientists measured 35 plots using data from 2012 to 2017 and found infected trees in only one plot.",
       "nesmith19"
      ],
      [
       "Large whitebark pines became more common in Yosemite from the 1930s to the 1990s.",
       "Ponderosa, Jeffrey, sugar, and lodgepole pines lost large trees during those same decades.",
       "lutz"
      ],
      [
       "Federal law prohibits damaging a whitebark pine on federal land.",
       "It is a threatened species; by 2016, about half of all standing whitebark pines across its entire range were dead.",
       "fwswbp"
      ]
     ],
     "page": "nutcracker",
     "el": [
      "wbp"
     ]
    }
   ]
  },
  {
   "g": "Seldom seen in the park",
   "cards": [
    {
     "n": "Knobcone pine",
     "s": "Pinus attenuata",
     "t": "",
     "st": "Uncommon.",
     "where": "A few separate spots on low, warm slopes.",
     "why": "One of the park’s least common pines, easily identified by its persistent cones.",
     "know": "Rings of small closed cones clinging around the trunk and branches, and three short needles 3 to 5 inches long.",
     "facts": [
      [
       "A knobcone pine wears its cones in rings around the trunk.",
       "The cones stay tightly shut and cling to the tree for years.",
       "cones"
      ],
      [
       "A knobcone pine can produce cones when it is only 2 or 3 feet tall.",
       "It may be just 3 to 8 years old, and some older cones become buried inside the growing trunk.",
       "cones"
      ]
     ],
     "el": [
      "kno"
     ]
    },
    {
     "n": "California nutmeg",
     "s": "Torreya californica",
     "t": "",
     "st": "Uncommon.",
     "where": "Shady canyons at low and middle elevations, such as the Merced River canyon.",
     "why": "An ancient conifer species native only to California, uncommon in Yosemite.",
     "know": "Flat sprays of stiff, very sharp needles, green plum-like seeds in fall, and a sharp smell when crushed.",
     "facts": [
      [
       "California nutmeg is not the nutmeg in your kitchen.",
       "Its seed merely resembles kitchen nutmeg, which comes from an unrelated tropical tree.",
       "cones"
      ],
      [
       "California nutmeg has earned the nickname stinking yew.",
       "Its crushed leaves release a sharp odor.",
       "cones"
      ],
      [
       "Native American peoples made bows from California nutmeg and incense-cedar wood.",
       "A 1939 park book records this practice.",
       "cones"
      ]
     ],
     "el": [
      "nut"
     ]
    },
    {
     "n": "Single-leaf pinyon",
     "s": "Pinus monophylla",
     "t": "H",
     "st": "Uncommon.",
     "where": "Mostly east of the Sierra Nevada crest, with only a few places inside the park.",
     "why": "The only US pine with single needles; its pine nuts provided an important Native American food.",
     "know": "Stiff, curved, single needles about 1.5 inches long on a short, rounded tree resembling an old apple tree.",
     "facts": [
      [
       "Single-leaf pinyon grows its needles one at a time instead of in bundles.",
       "No other pine in the United States has single needles.",
       "cones"
      ],
      [
       "Single-leaf pinyon nuts provided an important food for Native American peoples.",
       "The trees yield plentiful, edible seeds.",
       "cones"
      ]
     ],
     "el": [
      "pin"
     ]
    }
   ]
  }
 ]
};
