// The species cards of the “Trees” page. Each card: name n, scientific name s, tags t (K key, P at risk, S Sierra,
// H history, V visitors ask), status st, where, why it matters, how to know it, our own counts, a full page, and facts
// in the same form as the files in ../facts.
export const TREES = {
 "title": "Trees of Yosemite",
 "lede": "About 35 kinds of trees grow in the park. These are the ones to know, from the low foothills to tree line. Press a card for how to know it, where it grows and facts to use.",
 "groups": [
  {
   "g": "Foothills and canyons",
   "cards": [
    {
     "n": "Gray pine (foothill pine)",
     "s": "Pinus sabiniana",
     "t": "KH",
     "st": "Common.",
     "where": "Hot, dry foothill slopes and canyons, mostly low, reaching higher on warm canyon sides.",
     "why": "The signature pine of the foothills and the Merced canyon. Its nuts were a Native food.",
     "know": "Forked trunk, thin gray-green foliage, three needles 8 to 12 inches long, very big cones with hooked scales.",
     "facts": [
      [
       "From far off a gray pine can look like an oak.",
       "Its trunk forks into a round, open crown, and the thin gray needles let the sky show through.",
       "cones"
      ],
      [
       "Gray pine cones are among the heaviest of any American pine.",
       "They are 6 to 13 inches long, with hooked scales, and can stay on the tree for years.",
       "cones"
      ],
      [
       "Native people gathered gray pine nuts for food.",
       "The seeds are large and have hard shells.",
       "cones"
      ]
     ]
    },
    {
     "n": "Knobcone pine",
     "s": "Pinus attenuata",
     "t": "",
     "st": "Uncommon.",
     "where": "A few separate spots on low, warm slopes.",
     "why": "A fire pine. Very few in the park.",
     "know": "Rings of small closed cones stuck around the trunk and branches. Three short needles, 3 to 5 inches.",
     "facts": [
      [
       "A knobcone pine holds its cones shut until a fire comes.",
       "The cones stay on the tree for years. Heat opens them, and the seeds start new trees.",
       "cones"
      ],
      [
       "A knobcone pine can make cones when it is only 2 or 3 feet tall.",
       "It may be just 3 to 8 years old. Some old cones end up buried inside the growing trunk.",
       "cones"
      ]
     ]
    },
    {
     "n": "Interior live oak and blue oak",
     "s": "Quercus wislizeni, Quercus douglasii",
     "t": "K",
     "st": "Interior live oak is common on the park list and blue oak uncommon.",
     "where": "Foothills along the western edge of the park, to about 2,000 feet.",
     "why": "The oaks of the foothill woodland.",
     "know": "Blue oak has blue-green leaves and drops them in winter. Interior live oak stays green.",
     "facts": []
    },
    {
     "n": "California buckeye",
     "s": "Aesculus californica",
     "t": "V",
     "where": "Foothill slopes and canyons, below about 4,000 feet. In the park: near Arch Rock and the western edge.",
     "why": "A foothill landmark that is poisonous and keeps an odd calendar.",
     "know": "Leaves like a hand with usually five leaflets. Upright spikes of white to pale pink flowers. Pear-shaped fruit holding a big glossy seed.",
     "facts": [
      [
       "In hard years Miwok people ate buckeye nuts after washing out the poison.",
       "The nuts were roasted or boiled, mashed and leached. They are poisonous, so do not try it.",
       "plantuse"
      ],
      [
       "A buckeye leaf is shaped like a hand.",
       "It usually has five leaflets, but it can have four to seven.",
       "broadleaf"
      ]
     ]
    }
   ]
  },
  {
   "g": "Middle forests and the Valley",
   "cards": [
    {
     "n": "Giant sequoia",
     "s": "Sequoiadendron giganteum",
     "t": "KPSHV",
     "st": "Rare in the park. IUCN Endangered.",
     "where": "Three groves (Mariposa, Tuolumne, Merced) in the lower mountain forest. The species mostly grows from about 4,600 to 7,000 feet.",
     "why": "The park’s best-known tree. Endangered worldwide, native only to the Sierra Nevada, and central to park history.",
     "know": "Huge trunk, thick soft cinnamon bark, scale-like leaves, cones the size of a chicken’s egg.",
     "facts": [
      [
       "The giant sequoia grows wild only in the Sierra Nevada, and it is listed as endangered.",
       "It grows in about 67 groves. Together they cover about 35,000 acres.",
       "iucnseq"
      ]
     ],
     "page": "sequoia"
    },
    {
     "n": "Ponderosa pine",
     "s": "Pinus ponderosa",
     "t": "KV",
     "st": "Abundant.",
     "where": "Lower mountain forest from about 3,000 feet, including the Valley floor.",
     "why": "The pine of Yosemite Valley and the lower forest. Its story is the story of fire here.",
     "know": "Three long yellow-green needles. Old bark in big yellow to orange plates. Cones about 5 inches that prick.",
     "facts": [
      [
       "Old ponderosa pine bark flakes into jigsaw puzzle pieces.",
       "Old trees wear big yellow plates. Young ones have dark bark, so many people do not recognize them.",
       "cones"
      ],
      [
       "Yosemite Valley used to be mostly open ground.",
       "A 1939 park book says Native people lit spring fires to hold back young pines. After the burning stopped, the Valley went from about three-quarters open to nearly three-quarters forest.",
       "cones"
      ],
      [
       "North of the park, the lower edge of the ponderosa pine forest has moved more than 1,700 feet uphill.",
       "The Park Service gives the years 1850 to 1996.",
       "cceco"
      ]
     ]
    },
    {
     "n": "Sugar pine",
     "s": "Pinus lambertiana",
     "t": "KPV",
     "st": "Abundant here but declining. Not federally listed (IUCN Least Concern).",
     "where": "Mixed conifer forest, about 2,000 to 7,500 feet in the Sierra.",
     "why": "The largest pine. The largest one known grows here. It is losing ground to disease, drought, beetles and fire.",
     "know": "Five needles in a bundle. Long level branches with very long cones hanging from the tips.",
     "facts": [
      [
       "Sugar pine is named for a real sugar.",
       "Sweet white sap can ooze from fire scars. A 1939 park book says local Native people used it as medicine.",
       "cones"
      ],
      [
       "Most sugar pine seeds land close to the parent tree.",
       "About 80 of every 100 fall within 100 feet. One cone can hold up to 150 seeds.",
       "feispinlam"
      ],
      [
       "Sugar pines in Yosemite, Sequoia and Kings Canyon have been declining for about 30 years.",
       "Long-term plots show it. A 2026 study names fire, blister rust and crowding as key drivers.",
       "battles26"
      ],
      [
       "The rust that kills sugar pines cannot spread from pine to pine.",
       "White pine blister rust has to pass through currants, gooseberries or a few other plants first. It came from overseas and reached the southern Sierra by the 1960s.",
       "ucrust"
      ],
      [
       "In 2023 blister rust turned up in fewer burned plots than unburned ones.",
       "It was in 21 of 33 unburned sugar pine plots and 6 of 23 plots burned by the 2013 Rim Fire.",
       "sugarstudy"
      ],
      [
       "Scientists are looking for sugar pines that can fight off blister rust.",
       "Cones go to genetic centers, where the seedlings are given the disease on purpose. The survivors can be planted back.",
       "sugarstudy"
      ]
     ]
    },
    {
     "n": "Incense-cedar",
     "s": "Calocedrus decurrens",
     "t": "KV",
     "st": "Abundant.",
     "where": "Lower mountain forest from about 3,000 feet, including the Valley.",
     "why": "One of the commonest trees in the Valley, and often mistaken for a sequoia.",
     "know": "Flat, upright sprays of tiny scale leaves. Cinnamon bark with deep furrows. A wide base.",
     "facts": [
      [
       "Many visitors take a big incense-cedar for a giant sequoia.",
       "Both have reddish, furrowed bark and a wide base. The cedar’s flat sprays of leaves hang up and down.",
       "cones"
      ],
      [
       "Incense-cedar lets go of its pollen in February.",
       "Look for small yellow-green pollen cones on the branch tips along Valley trails.",
       "winterpollen"
      ],
      [
       "Native people built shelters from slabs of incense-cedar bark.",
       "The Park Service calls the summer shelter an umacha.",
       "plantuse cones"
      ],
      [
       "Thick bark helps old incense-cedars survive fire.",
       "It can be 6 to 8 inches thick and holds little pitch.",
       "cones"
      ]
     ]
    },
    {
     "n": "White fir",
     "s": "Abies concolor",
     "t": "K",
     "st": "Abundant.",
     "where": "Lower mountain forest from about 3,000 feet, including the Valley.",
     "why": "One of the most common trees. Old ones make bear dens. It gains ground without fire.",
     "know": "Flat needles with a half twist at the base. Gray bark. Upright cones 3 to 5 inches long.",
     "facts": [
      [
       "A white fir needle has a half twist at its base.",
       "A red fir needle does not twist, and it has four sides.",
       "cones"
      ],
      [
       "Bears have used hollow firs as dens in Yosemite.",
       "A fungus rots the heart of old firs. A 1939 park book says almost all the bear dens found in trees here were in firs.",
       "cones"
      ],
      [
       "In one forest plot near Crane Flat, about 7 of every 10 tree stems are white fir.",
       "Scientists tagged 34,458 stems in 63 acres. Of those, 24,481 were white fir.",
       "lutz12"
      ]
     ]
    },
    {
     "n": "Douglas-fir",
     "s": "Pseudotsuga menziesii",
     "t": "V",
     "st": "Abundant.",
     "where": "Shady canyons and near waterfalls, about 3,500 to 5,500 feet.",
     "why": "The tree beside the waterfalls, with a cone anyone can learn.",
     "know": "Hanging cones with three-pointed tongues (bracts) sticking out between the scales.",
     "facts": [
      [
       "Douglas-fir cones have little three-pointed tongues sticking out.",
       "No other conifer in the park has them.",
       "cones"
      ],
      [
       "A Douglas-fir is not a true fir.",
       "Its cones hang down and fall whole. A true fir’s cones stand up and come apart.",
       "cones"
      ],
      [
       "In Yosemite, look for Douglas-firs beside the waterfalls.",
       "They keep to shady canyons between about 3,500 and 5,500 feet.",
       "cones"
      ]
     ]
    },
    {
     "n": "California black oak",
     "s": "Quercus kelloggii",
     "t": "KHV",
     "st": "Common.",
     "where": "About 3,000 to 5,000 feet, including the Valley floor.",
     "why": "A food tree for people and wildlife, and central to the Valley’s history.",
     "know": "Deep lobes ending in bristles.",
     "facts": [
      [
       "New black oak leaves are pink and velvety.",
       "They turn glossy green as they grow. In fall they turn tawny yellow to golden brown.",
       "broadleaf"
      ]
     ],
     "page": "oak"
    },
    {
     "n": "Canyon live oak",
     "s": "Quercus chrysolepis",
     "t": "K",
     "st": "Abundant.",
     "where": "Talus and rocky slopes, about 3,000 to 6,000 feet.",
     "why": "The most abundant oak. It clothes the rockslides and slopes below the cliffs.",
     "know": "Thick evergreen leaves. Young leaves spiny like holly. Acorn cups covered in gold fuzz.",
     "facts": [
      [
       "Young canyon live oaks are often mistaken for holly.",
       "Their leaves have spiny edges. Holly is not found in the Yosemite region.",
       "broadleaf"
      ],
      [
       "Canyon live oak is also called golden cup oak.",
       "Its acorn cups are covered in bright yellow wool. The acorns take two years to ripen.",
       "broadleaf"
      ],
      [
       "Canyon live oaks grow slowly and can live 200 to 300 years.",
       "Many grow on the rockslides around Yosemite Valley.",
       "broadleaf"
      ],
      [
       "Large canyon live oaks and black oaks became more common from the 1930s to the 1990s.",
       "Several pines and white fir lost large trees in the same years.",
       "lutz"
      ]
     ]
    },
    {
     "n": "Bigleaf maple",
     "s": "Acer macrophyllum",
     "t": "V",
     "where": "Lower forest and shady cliff bases, such as along the south wall of the Valley.",
     "why": "The big maple of the Valley walls, bright yellow in fall.",
     "know": "Very large leaves with deep lobes. Winged seeds.",
     "facts": [
      [
       "Bigleaf maple has the largest leaves of any maple in North America.",
       "They measure 4 to 10 inches across.",
       "feisacemac"
      ],
      [
       "Bigleaf maple usually sprouts again from its base after a fire.",
       "Buds at the root crown survive when the top is killed.",
       "feisacemac"
      ],
      [
       "Look along the south wall of Yosemite Valley for yellow maples in fall.",
       "The park’s fall color page points there.",
       "fallcolor"
      ]
     ]
    },
    {
     "n": "Pacific dogwood",
     "s": "Cornus nuttallii",
     "t": "V",
     "st": "Common.",
     "where": "Moist forest and shade in the lower mountains. In the Valley: Happy Isles, Fern Spring, Pohono Bridge.",
     "why": "A showy spring bloom and red fall color.",
     "know": "Big white “flowers,” opposite leaves with deeply pressed veins, clusters of red fruit.",
     "facts": [
      [
       "A dogwood “flower” is really a crowd of tiny flowers.",
       "The white “petals” are four to six bracts. The real flowers are the small greenish ones in the button in the middle.",
       "broadleaf"
      ],
      [
       "Pacific dogwoods often bloom twice in one year.",
       "They flower in spring and often again in late summer or early fall.",
       "feiscornut"
      ],
      [
       "Band-tailed pigeons and Pileated Woodpeckers eat dogwood fruit.",
       "Many other birds do too.",
       "feiscornut"
      ],
      [
       "The park watches for a disease of dogwoods called anthracnose.",
       "The fungus came from elsewhere. The park’s forest pest page does not list it as present in Yosemite.",
       "pests feiscornut"
      ],
      [
       "In one forest plot near Crane Flat, dogwood was the third most numerous tree.",
       "Scientists counted 2,368 dogwood stems, after white fir and sugar pine.",
       "lutz12"
      ]
     ]
    },
    {
     "n": "California bay",
     "s": "Umbellularia californica",
     "t": "V",
     "st": "Uncommon.",
     "where": "Moist rocky soil at cliff bases, about 3,000 to 5,000 feet, for example above Arch Rock.",
     "why": "The leaf visitors remember by smell.",
     "know": "Glossy evergreen leaves 3 to 6 inches long with a camphor smell when crushed.",
     "facts": [
      [
       "A crushed California bay leaf smells sharply of camphor.",
       "The tree is also called pepperwood and Oregon myrtle.",
       "broadleaf"
      ]
     ]
    },
    {
     "n": "White alder",
     "s": "Alnus rhombifolia",
     "t": "",
     "st": "Uncommon on the park list.",
     "where": "Moist sandy stream banks up to about 4,500 feet: the Merced River, Happy Isles, Mirror Lake.",
     "why": "A main streamside tree of the lower park.",
     "know": "Toothed oval leaves, small woody cone-like seed cases, smooth steel-gray young bark.",
     "facts": [
      [
       "White alders carry little woody “cones,” but they are not conifers.",
       "These seed cases are a quarter to half an inch long.",
       "broadleaf"
      ],
      [
       "Alder Creek near Wawona is named for its white alders.",
       "They grow thickly along parts of it.",
       "broadleaf"
      ]
     ]
    },
    {
     "n": "Black cottonwood",
     "s": "Populus trichocarpa",
     "t": "",
     "st": "Common.",
     "where": "Stream banks and moist meadows, rarely above 4,500 feet.",
     "why": "The big riverside tree of the Valley, Wawona and Hetch Hetchy.",
     "know": "Smooth pale gray young bark, dark ridged old bark, yellow fall leaves.",
     "facts": [
      [
       "In midsummer the cottonwoods fill the air with “cotton.”",
       "Their seed capsules split and release tiny seeds on soft white threads.",
       "broadleaf"
      ],
      [
       "A black cottonwood is either male or female.",
       "Pollen and seeds grow on separate trees, so only some trees shed cotton.",
       "broadleaf"
      ]
     ]
    },
    {
     "n": "California nutmeg",
     "s": "Torreya californica",
     "t": "",
     "st": "Uncommon.",
     "where": "Shady canyons at low and middle elevations, such as the Merced canyon.",
     "why": "An ancient kind of conifer that grows only in California, and is uncommon here.",
     "know": "Flat sprays of stiff, very sharp needles. Green plum-like seeds in fall. A strong smell when crushed.",
     "facts": [
      [
       "California nutmeg is not the nutmeg in your kitchen.",
       "Its seed only looks like one. Kitchen nutmeg comes from an unrelated tropical tree.",
       "cones"
      ],
      [
       "California nutmeg has been nicknamed the stinking yew.",
       "Its crushed leaves give off a sharp smell.",
       "cones"
      ],
      [
       "A burned California nutmeg can sprout new branches from its trunk.",
       "Few conifers can do that.",
       "cones"
      ],
      [
       "Native people made bows from nutmeg and incense-cedar wood.",
       "A 1939 park book records it.",
       "cones"
      ]
     ]
    }
   ]
  },
  {
   "g": "Upper forests",
   "cards": [
    {
     "n": "Red fir",
     "s": "Abies magnifica",
     "t": "KH",
     "st": "Abundant (the list has two varieties).",
     "where": "Upper mountain forest from about 6,000 feet.",
     "why": "The main tree of the deep-snow forest. Its bark fed the old Firefall.",
     "know": "Four-sided needles with no twist. Thick bark with zigzag furrows, bright red inside. Level tiers of branches. Upright cones 5 to 8 inches.",
     "facts": [
      [
       "Fir cones stand up on the branch and come apart there.",
       "The scales and seeds drop one by one and leave a bare stalk, like a candle.",
       "cones"
      ],
      [
       "Red fir bark is bright red inside.",
       "White fir bark is yellowish and corky inside. Look where bark has already broken off.",
       "cones"
      ],
      [
       "You can estimate the age of a young red fir by its tiers.",
       "Branches grow in rings around the trunk, and counting the rings gives a close answer.",
       "cones"
      ]
     ]
    },
    {
     "n": "Jeffrey pine",
     "s": "Pinus jeffreyi",
     "t": "KV",
     "st": "Abundant.",
     "where": "Upper mountain forest from about 6,000 feet, around Tuolumne Meadows, and on some high summits.",
     "why": "The pine of hard, rocky, high ground, and the tree of a famous Yosemite photograph.",
     "know": "Like ponderosa, but bark crevices smell of vanilla or pineapple. Big cones whose prickles point in. Bluish-green needles.",
     "facts": [
      [
       "A Jeffrey pine keeps each needle for five to nine years.",
       "A ponderosa keeps them about three, so a Jeffrey often looks fuller.",
       "cones"
      ],
      [
       "The lone pine on top of Sentinel Dome was a Jeffrey pine.",
       "Carleton Watkins photographed it in 1867. It died in the drought of 1976 and 1977 and fell in 2003.",
       "sentinelpine motherlode"
      ]
     ]
    },
    {
     "n": "Lodgepole pine",
     "s": "Pinus contorta",
     "t": "K",
     "st": "Abundant.",
     "where": "Mostly 7,000 to 10,000 feet, with some along the Merced River in the Valley.",
     "why": "The tree of meadow edges and much of the high forest. Needleminer outbreaks happen in it.",
     "know": "Two needles in a bundle (the only pine here with two). Thin, scaly, grayish bark. Small cones.",
     "facts": [
      [
       "Even a ground fire can kill a lodgepole pine.",
       "Its bark is very thin and often carries resin, which helps flames run up the trunk.",
       "cones"
      ],
      [
       "Lodgepole pines grow in Yosemite Valley too.",
       "It is a high mountain tree, but some stand along the Merced River at about 4,000 feet.",
       "cones"
      ],
      [
       "Old photographs show young trees moving into Tuolumne Meadows.",
       "The Park Service says sheep grazing and the building of Tioga Road are likely causes of some of it.",
       "cceco"
      ]
     ]
    },
    {
     "n": "Western white pine",
     "s": "Pinus monticola",
     "t": "K",
     "st": "Abundant.",
     "where": "About 8,000 feet to just below tree line.",
     "why": "A main tree of the high forest, and another victim of blister rust.",
     "know": "Five needles. Bark in small square plates. Narrow curved cones 6 to 8 inches long.",
     "facts": [
      [
       "Western white pine bark looks like a checkerboard.",
       "It breaks into small, nearly square plates. No other Yosemite conifer has that pattern.",
       "cones"
      ],
      [
       "Use elevation to tell a young western white pine from a young sugar pine.",
       "Their needles look alike. Sugar pine seldom grows above 7,500 feet, and western white pine rarely grows below 8,000.",
       "cones"
      ],
      [
       "Blister rust is spreading in western white pines next door to Yosemite.",
       "In Sequoia and Kings Canyon the share of infected trees rose from 3% to more than 8% in about 20 years.",
       "whitepines"
      ]
     ]
    },
    {
     "n": "Quaking aspen",
     "s": "Populus tremuloides",
     "t": "V",
     "st": "Common.",
     "where": "Moist ground, rarely below 5,000 feet.",
     "why": "Not much of the forest, but many animals use it. Bright fall color.",
     "know": "Small, nearly round leaves on flat stalks. Smooth whitish bark that scars dark.",
     "facts": [
      [
       "Aspen leaves tremble because their stalks are flat.",
       "The long stalk is flattened from the sides, so the leaf twists in a light breeze.",
       "broadleaf aspenblog"
      ],
      [
       "A whole aspen grove can be one living thing.",
       "Stands are often clones of a single tree, joined by their roots.",
       "aspenblog"
      ],
      [
       "Bears sometimes mark aspen trunks by scratching them.",
       "Aspen bark scars easily.",
       "aspenblog"
      ],
      [
       "In northern California, aspen stands grew back after wildfire.",
       "Unburned stands shrank by about three-quarters from 1941 to 1993. Burned stands grew by 60 to 75%. The study was not in Yosemite.",
       "brewen21"
      ],
      [
       "Aspen is a small part of Sierra forests, but many kinds of life depend on it.",
       "A scientific review says so. How much aspen has declined is still debated.",
       "rogers07"
      ]
     ]
    },
    {
     "n": "Sierra juniper",
     "s": "Juniperus grandis",
     "t": "V",
     "st": "Common.",
     "where": "Bare high granite, such as along Tioga Road past Tenaya Lake.",
     "why": "Ancient, twisted trees on bare granite.",
     "know": "Thick twisted trunk, cinnamon bark that tears in ribbons, tiny scale leaves, blue-black berries.",
     "facts": [
      [
       "A juniper berry is really a cone.",
       "Its scales have turned soft. Animals eat them, and Native people once did too.",
       "cones"
      ],
      [
       "One Sierra juniper has been dated at 2,675 years old.",
       "It is known as the Scofield Juniper. Its age comes from matching its growth rings.",
       "gymnojun"
      ],
      [
       "The largest known juniper grows next door, in the Stanislaus National Forest.",
       "The Bennett Juniper is about 12.7 feet thick and 85 feet tall.",
       "gymnojun"
      ],
      [
       "John Muir counted 1,140 rings in a juniper stump less than 3 feet thick.",
       "He thought some of the biggest junipers were 2,000 years old or more.",
       "cones"
      ]
     ]
    }
   ]
  },
  {
   "g": "Near tree line and east of the crest",
   "cards": [
    {
     "n": "Mountain hemlock",
     "s": "Tsuga mertensiana",
     "t": "K",
     "st": "Abundant.",
     "where": "Around 9,000 feet on north slopes; along Tioga Road between Tenaya Lake and Tuolumne Meadows.",
     "why": "The signature tree of high, snowy north slopes.",
     "know": "Drooping tip. Short needles all around the twig. Cones about 2 inches, bluish-purple when young.",
     "facts": [
      [
       "You can spot a mountain hemlock by its drooping top.",
       "The tip bends over, and it shows from far away.",
       "cones"
      ],
      [
       "Many mountain hemlock trunks are bent at the bottom.",
       "Heavy snow pushed them over when they were saplings, and they never fully straightened.",
       "cones"
      ],
      [
       "John Muir thought mountain hemlock the most beautiful of California’s conifers.",
       "He called it “the most singularly beautiful of all the California coniferae.”",
       "cones"
      ]
     ]
    },
    {
     "n": "Whitebark pine",
     "s": "Pinus albicaulis",
     "t": "KPV",
     "st": "Abundant in the park. Threatened under the Endangered Species Act since December 2022.",
     "where": "Tree line and the high passes, for example around Tioga Pass.",
     "why": "The tree at tree line. Clark’s Nutcracker plants it. Federally threatened.",
     "know": "Five needles clustered at branch tips. Pale smooth young bark. Low mats at the highest elevations. Purple cones that break apart on the tree.",
     "facts": [
      [
       "A tiny whitebark pine can be very old.",
       "John Muir counted 255 rings in one that was not three feet tall and only 3.5 inches thick.",
       "cones"
      ],
      [
       "Yosemite’s whitebark pines are far healthier than most.",
       "A study of national parks found blister rust on 29 to 54 of every 100 whitebarks in most parks, and on fewer than 1 in 100 in Yosemite.",
       "jules20"
      ],
      [
       "Only about 1 whitebark pine in 1,000 in Yosemite had blister rust when scientists checked.",
       "They measured 35 plots, using data from 2012 to 2017, and found sick trees in only one plot.",
       "nesmith19"
      ],
      [
       "Large whitebark pines became more common in Yosemite from the 1930s to the 1990s.",
       "Ponderosa, Jeffrey, sugar and lodgepole pines lost large trees in the same years.",
       "lutz"
      ],
      [
       "It is against the law to damage a whitebark pine on federal land.",
       "It is a threatened species. By 2016 about half of all standing whitebark pines, across its whole range, were dead.",
       "fwswbp"
      ]
     ],
     "page": "nutcracker"
    },
    {
     "n": "Single-leaf pinyon",
     "s": "Pinus monophylla",
     "t": "H",
     "st": "Uncommon.",
     "where": "Mostly east of the Sierra crest. Only a few places in the park.",
     "why": "The only pine with single needles. Its nuts were an important Native food.",
     "know": "Stiff, curved, single needles about 1.5 inches long. A short, round tree that looks like an old apple tree.",
     "facts": [
      [
       "The single-leaf pinyon is a pine with its needles one at a time.",
       "No other pine in the United States has single needles.",
       "cones"
      ],
      [
       "Single-leaf pinyon nuts were an important food for Native people.",
       "The seeds are plentiful and good to eat.",
       "cones"
      ]
     ]
    }
   ]
  }
 ]
};
