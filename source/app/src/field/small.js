// The species cards of the “Reptiles, insects and other small animals” page. Each card: name n, scientific name s, tags t (K key, P at risk, S Sierra,
// H history, V visitors ask), status st, where, why it matters, how to know it, our own counts, a full page, and facts
// in the same form as the files in ../facts.
export const SMALL_LIFE = {
 "title": "Reptiles, insects, and other small animals",
 "lede": "Yosemite is home to 22 reptile species, including 13 snakes, and only the rattlesnake is dangerous to people. No one has counted all of the park’s insect species.",
 "groups": [
  {
   "g": "Snakes",
   "cards": [
    {
     "n": "Northern Pacific rattlesnake",
     "s": "Crotalus oreganus",
     "t": "KV",
     "st": "Not listed.",
     "where": "Up to about 9,000 feet, around rocks, logs, and woodpiles.",
     "why": "Yosemite’s only dangerous snake, a top visitor question, and a major predator of ground squirrels.",
     "know": "2 to 4 feet long, brownish gray, triangular head, vertical slit pupils, and a rattle.",
     "facts": [
      [
       "Rattlesnakes usually stay still and silent rather than rattling.",
       "The park notes that they rarely rattle, even near predators, so never rely on hearing a warning.",
       "snakes"
      ],
      [
       "Young rattlesnakes lack a rattle yet are just as venomous as adults.",
       "An adult’s rattle can also break off.",
       "snakes"
      ],
      [
       "A rattlesnake can strike only about half the length of its body.",
       "Give snakes plenty of space, and never place hands or feet where you cannot see.",
       "snakes"
      ],
      [
       "About 30% of adult rattlesnake bites inject no venom, yet every bite is a medical emergency.",
       "Seek emergency medical care immediately. Do not apply a tourniquet or ice, and do not cut or suck the wound.",
       "snakes"
      ],
      [
       "California ground squirrels are the primary prey of adult rattlesnakes.",
       "Young rattlesnakes hunt smaller mammals.",
       "snakes"
      ],
      [
       "California ground squirrels heat their tails and wave them at rattlesnakes.",
       "Rattlesnakes detect heat. In tests, squirrels did not heat their tails for gopher snakes, which cannot sense heat.",
       "rundus07"
      ],
      [
       "California ground squirrels living among many rattlesnakes can resist their venom.",
       "UC Davis researchers documented strong venom resistance in squirrels from two areas where rattlesnakes are common.",
       "ucdvenom"
      ]
     ]
    },
    {
     "n": "Sierra and mountain gartersnakes",
     "s": "Thamnophis couchii, Thamnophis elegans",
     "t": "KV",
     "st": "Not listed.",
     "where": "Streams, meadows, ponds, and lakes; the Sierra gartersnake reaches about 8,000 feet, and the mountain gartersnake ranges higher.",
     "why": "The snakes visitors see most often; because they depend on frogs and toads, introduced trout affect them too.",
     "know": "Sierra gartersnake: 18 to 38 inches, olive brown to blackish, with a faint back stripe. Mountain gartersnake: three clear light stripes on a dark body, the middle stripe yellow, orange, or white.",
     "facts": [
      [
       "In the high Sierra Nevada, mountain gartersnakes feed almost entirely on amphibians, mostly treefrogs.",
       "Elsewhere they eat a broader diet, ranging from slugs to small mammals.",
       "chelegans"
      ],
      [
       "A mountain gartersnake carries three bright stripes along a dark body.",
       "Its center stripe is yellow, orange, or white.",
       "chelegans"
      ],
      [
       "The Sierra gartersnake hunts in water and often drags its prey ashore to swallow it.",
       "It feeds mostly on fish, frogs, tadpoles, and salamander larvae.",
       "chcouchii"
      ],
      [
       "Gartersnakes were about 30 times more likely to live in Sierra Nevada lakes with amphibians than in lakes without them.",
       "The survey covered 2,103 lakes, showing how stocked trout eliminate the amphibians snakes rely on.",
       "matthews02"
      ],
      [
       "In Yosemite, mountain gartersnakes are far scarcer in waters that contain trout.",
       "A study of 2,655 water bodies documented this decline, along with a weaker pattern for the Sierra gartersnake.",
       "knapp05bc"
      ]
     ]
    },
    {
     "n": "Sierra mountain kingsnake",
     "s": "Lampropeltis zonata",
     "t": "V",
     "st": "Not listed.",
     "where": "Forests and rocky terrain, often near shaded streams.",
     "why": "Described by the park as Yosemite’s most eye-catching snake; visitors often mistake it for a coral snake.",
     "know": "Bands of red, black, and off-white, with a black snout.",
     "facts": [
      [
       "A Sierra mountain kingsnake has a black snout and red bands wider than its black bands.",
       "Its white bands are also wider than the black ones, though some Sierra Nevada individuals show little or no red.",
       "chkingsnake"
      ],
      [
       "A saying quoted by the park separates coral snakes from harmless look-alikes: “red-on-black is a friend of Jack’s.”",
       "No coral snakes live in Yosemite.",
       "reptiles"
      ],
      [
       "During hot weather, Sierra mountain kingsnakes shift their activity to night.",
       "They are normally active between about 55 and 85 °F.",
       "chkingsnake"
      ]
     ]
    },
    {
     "n": "Rubber boa",
     "s": "Charina bottae",
     "t": "V",
     "st": "Not listed.",
     "where": "Under logs, fallen wood, and other cover, often in cool weather.",
     "why": "An unusual, secretive snake that hikers occasionally encounter on trails.",
     "know": "Smooth, loose-looking gray or brown skin and a blunt tail nearly identical in shape to the head.",
     "facts": [
      [
       "Rubber boas can stay active at temperatures as cool as about 43 °F.",
       "A Canadian wildlife assessment reports an active range of about 43 to 82 °F.",
       "cosewicboa"
      ],
      [
       "A rubber boa raiding a rodent nest uses its blunt tail to fend off the adult parents.",
       "The tail serves as a decoy or shield while the snake eats the young.",
       "cosewicboa"
      ],
      [
       "A wild rubber boa often lives 20 to 30 years.",
       "Because it hunts at night, people rarely see it.",
       "cosewicboa"
      ]
     ]
    },
    {
     "n": "Gopher snake",
     "s": "Pituophis catenifer",
     "t": "V",
     "st": "Not listed.",
     "where": "Lower elevations of the park, in open grassland and sandy foothill ground, as described in a 1946 park booklet.",
     "why": "The snake most often mistaken for a rattlesnake, and frequently killed because of it.",
     "know": "Yellow to dark brown with dark blotches, 2½ to 7 feet long, round pupils, and no rattle.",
     "facts": [
      [
       "A defensive gopher snake mimics a rattlesnake by hissing loudly, puffing up, flattening its head, and vibrating its tail.",
       "In dry leaves the vibrating tail can buzz like a rattle, yet the snake has no venom.",
       "npsgopher"
      ],
      [
       "Gopher snakes have round pupils, whereas rattlesnakes have vertical slit pupils.",
       "Observe from a safe distance rather than getting close enough to check.",
       "sekirept"
      ]
     ]
    },
    {
     "n": "Common kingsnake",
     "s": "Lampropeltis californiae",
     "t": "",
     "st": "Not listed.",
     "know": "Alternating black and white bands only.",
     "facts": [
      [
       "A cornered common kingsnake may vibrate its tail in dry leaves until it buzzes like a rattlesnake.",
       "The display is a harmless bluff.",
       "walker46"
      ]
     ]
    },
    {
     "n": "Night snake",
     "s": "Hypsiglena torquata",
     "t": "",
     "st": "Not listed.",
     "know": "Small and pale with dark spots and vertical slit pupils.",
     "facts": [
      [
       "The night snake carries a mild venom that does not harm people.",
       "It delivers the venom through enlarged teeth at the back of its mouth.",
       "chnightsnake"
      ],
      [
       "Although the night snake has vertical slit pupils like a rattlesnake, it is tiny and has no rattle.",
       "Adults seldom grow longer than 15 to 20 inches.",
       "walker46 sekirept"
      ]
     ]
    },
    {
     "n": "Sharp-tailed snake",
     "s": "Contia tenuis",
     "t": "",
     "st": "Not listed.",
     "where": "Up to about 6,600 feet; recorded as rare in 1946.",
     "know": "Very small snake whose tail tapers to a sharp point.",
     "facts": [
      [
       "The sharp-tailed snake feeds on slugs and slender salamanders.",
       "Its tail ends in a distinct sharp point.",
       "chsharptail"
      ],
      [
       "In 1946, the sharp-tailed snake was the smallest and rarest snake known in Yosemite.",
       "Only four individuals had been recorded in the park at that time.",
       "walker46"
      ]
     ]
    },
    {
     "n": "Ring-necked snake",
     "s": "Diadophis punctatus",
     "t": "",
     "st": "Not listed.",
     "where": "Widely distributed under rocks and logs, as of 1946.",
     "know": "Pale ring around the neck and a bright orange-red belly.",
     "facts": [
      [
       "When uncovered, a ring-necked snake may coil its tail to flash its bright orange-red underside.",
       "The park’s 1946 reptile booklet documents this behavior.",
       "walker46"
      ]
     ]
    },
    {
     "n": "Striped racer",
     "s": "Masticophis lateralis",
     "t": "",
     "st": "Not listed.",
     "know": "Long, slender, and dark brown, with a pale stripe running along each side.",
     "facts": []
    },
    {
     "n": "Western racer",
     "s": "Coluber constrictor",
     "t": "",
     "st": "Not listed.",
     "know": "Adults are solid bluish brown with a yellow belly; juveniles are blotched.",
     "facts": [
      [
       "Blotched young western racers are often mistaken for young gopher snakes.",
       "As they mature, they turn solid bluish brown with a yellow belly.",
       "walker46"
      ]
     ]
    }
   ]
  },
  {
   "g": "Turtle and lizards",
   "cards": [
    {
     "n": "Northwestern pond turtle",
     "s": "Actinemys marmorata",
     "t": "PHV",
     "st": "California Species of Special Concern. Proposed as federally threatened in 2023, with no final decision.",
     "where": "Ponds, streams, and meadows below about 6,500 feet.",
     "why": "Yosemite’s only native turtle, currently in decline and under restoration following bullfrog removal.",
     "know": "Up to 8 inches long; olive to brown-black shell with dark flecks; lacks a red-orange stripe behind the eye.",
     "facts": [
      [
       "A northwestern pond turtle can live at least 55 years.",
       "Adults reach up to about 8 inches in shell length.",
       "npsturtle"
      ],
      [
       "Nest temperature determines whether a northwestern pond turtle hatches male or female.",
       "Warmer nests produce more females.",
       "npsturtle"
      ],
      [
       "Northwestern pond turtles can spend months of winter dormant in mud or on land.",
       "Biologists call this winter dormancy in reptiles brumation.",
       "npsturtle"
      ],
      [
       "A northwestern pond turtle can swallow food only underwater.",
       "It feeds on invertebrates, fish, tadpoles, and frogs.",
       "npsturtle"
      ],
      [
       "Northwestern pond turtles take 3½ to 12 years to reach maturity.",
       "Their eggs incubate for 75 to 134 days before hatching.",
       "frturtle"
      ],
      [
       "The northwestern pond turtle was proposed for federal threatened status in 2023.",
       "No final decision had been issued by September 2026, when a conservation group sued to compel one.",
       "frturtle cbdturtle"
      ]
     ]
    },
    {
     "n": "Western fence lizard",
     "s": "Sceloporus occidentalis",
     "t": "KV",
     "st": "Not listed.",
     "where": "Sunlit rocks, logs, and walls, from the foothills into the high country.",
     "why": "The reptile Yosemite visitors encounter most often.",
     "know": "Rough, spiny scales; males display bright blue on the belly and throat; body up to about 4 inches long.",
     "facts": [
      [
       "A tick that feeds on a western fence lizard loses the Lyme disease bacteria it carries.",
       "Researchers Lane and Quistad demonstrated in 1998 that a protein in the lizard’s blood kills the bacteria.",
       "lane98 ucblizard"
      ],
      [
       "Male western fence lizards display bright blue bellies and throats.",
       "Females show little or no blue.",
       "chfence"
      ],
      [
       "A western fence lizard can shed its tail, which keeps wriggling to distract predators while the lizard escapes.",
       "A replacement tail grows back.",
       "chfence"
      ],
      [
       "Yosemite’s “Sierra fence lizard” is a form of the western fence lizard.",
       "Most experts no longer treat it as a separate subspecies.",
       "chfence reptiles"
      ]
     ]
    },
    {
     "n": "Sagebrush lizard",
     "s": "Sceloporus graciosus",
     "t": "",
     "st": "Not listed.",
     "where": "Up to about 10,500 feet.",
     "know": "Resembles a small western fence lizard, often with a dark blotch ahead of each front leg.",
     "facts": [
      [
       "Sagebrush lizards live as high as about 10,500 feet in the Sierra Nevada.",
       "They resemble small fence lizards and often have a dark mark in front of each foreleg.",
       "usfsherps chsage"
      ]
     ]
    },
    {
     "n": "Alligator lizards",
     "s": "Elgaria coerulea, Elgaria multicarinata",
     "t": "V",
     "st": "Not listed.",
     "where": "Under rocks and logs; the Sierra alligator lizard lives in woods and forest up to about 10,500 feet, while the southern species stays mostly lower, to about 5,000 feet.",
     "why": "Nearly as common as the western fence lizard according to the park, though far more secretive.",
     "know": "Long body, short legs, and a very long tail; Sierra alligator lizard has dark eyes, while San Diego alligator lizard has pale yellow eyes.",
     "facts": [
      [
       "The Sierra alligator lizard has dark eyes, whereas the San Diego alligator lizard has pale yellow eyes.",
       "Both live in Yosemite.",
       "chsalligator walker46 reptiles"
      ],
      [
       "The Sierra alligator lizard gives birth to live young, whereas the southern alligator lizard lays eggs.",
       "Yosemite’s San Diego alligator lizard is a subspecies of the southern alligator lizard.",
       "chsalligator chsoalligator"
      ],
      [
       "If picked up, an alligator lizard may bite hard and hold on.",
       "Its bite rarely breaks the skin, so leave the lizard undisturbed.",
       "chsalligator"
      ],
      [
       "A Sierra alligator lizard’s tail can measure twice the length of its body.",
       "That holds for an original tail that has never broken off and regrown.",
       "chsalligator"
      ]
     ]
    },
    {
     "n": "Gilbert’s skink",
     "s": "Plestiodon gilberti",
     "t": "V",
     "st": "Not listed.",
     "where": "Foothills and middle elevations, up to about 7,300 feet.",
     "know": "Smooth, glossy scales; juveniles have bright blue tails.",
     "facts": [
      [
       "Young Gilbert’s skinks have bright blue tails that keep wriggling after breaking off.",
       "These skinks inhabit foothills and middle elevations up to about 7,300 feet.",
       "chskink"
      ]
     ]
    },
    {
     "n": "Western whiptail",
     "s": "Aspidoscelis tigris",
     "t": "",
     "st": "Not listed.",
     "where": "The park’s far western edge, reaching just into lower Yosemite Valley in 1946.",
     "know": "Extremely fast; juveniles have blue tails.",
     "facts": [
      [
       "Western whiptails are fast-moving foothill lizards that can range up to about 7,000 feet.",
       "Young whiptails have blue tails.",
       "usfsherps"
      ]
     ]
    },
    {
     "n": "Coast horned lizard",
     "s": "Phrynosoma blainvillii",
     "t": "P",
     "st": "California Species of Special Concern. Recorded in the park only once or twice.",
     "why": "Extremely rare in Yosemite and designated a California Species of Special Concern.",
     "know": "Wide, flat, oval body topped by a crown of horns.",
     "facts": [
      [
       "As a last defense, a coast horned lizard can squirt blood from the corners of its eyes.",
       "It relies first on camouflage and sharp spines.",
       "samohorn"
      ],
      [
       "Coast horned lizards feed mostly on ants.",
       "Harvester ants are a primary prey.",
       "samohorn"
      ]
     ]
    }
   ]
  },
  {
   "g": "Butterflies and moths",
   "cards": [
    {
     "n": "Butterflies as a group",
     "t": "KV",
     "where": "Every elevation zone, from the foothills to the highest peaks.",
     "topic": true,
     "facts": [
      [
       "Yosemite has 134 butterfly species on record.",
       "J. S. Garth and J. W. Tilden compiled the list in 1963; the entire Sierra Nevada supports about 155 species.",
       "snepbutter"
      ],
      [
       "Yosemite’s summer butterfly counts have recorded 100 species since 2011.",
       "Single-day totals fluctuate with weather and volunteer numbers, so one count does not show a trend.",
       "bcount"
      ]
     ]
    },
    {
     "n": "California tortoiseshell",
     "s": "Nymphalis californica",
     "t": "KV",
     "st": "No listing found. Population numbers fluctuate dramatically.",
     "where": "Winters in the foothills and migrates upslope in summer, reaching the highest peaks.",
     "why": "Famous for dramatic migrating swarms; the most abundant butterfly on the 2026 count.",
     "know": "Orange-brown wings with dark markings, mottled brown undersides, about 2 inches across; caterpillars are spiny, black, and yellow.",
     "facts": [
      [
       "California tortoiseshells occasionally migrate through the Sierra Nevada in massive swarms.",
       "A southbound swarm in 2004 stretched 40 to 50 miles long and 15 miles wide.",
       "tortoiseshell"
      ],
      [
       "California tortoiseshell caterpillars feed on Ceanothus shrubs, often called wild lilac.",
       "The spiny black-and-yellow caterpillars produce two broods each year.",
       "tortoiseshell"
      ],
      [
       "California tortoiseshells rest through summer heat and overwinter in the foothills.",
       "Biologists call this summer dormancy estivation.",
       "tortoiseshell"
      ],
      [
       "In June 1946, a motorist drove through a dense swarm of California tortoiseshells near Chinquapin.",
       "The observer estimated the cloud held a few million butterflies.",
       "nn1946tort"
      ],
      [
       "In 1951, observers saw thousands of California tortoiseshells flying over the Lyell Glacier.",
       "A student at Yosemite’s field school documented the flight.",
       "nn1953tort"
      ],
      [
       "California tortoiseshell numbers swing sharply from year to year.",
       "Yosemite’s summer count recorded one or none in several years, compared with 356 in 2018 and 397 in 2026.",
       "bcountdata"
      ]
     ]
    },
    {
     "n": "Monarch",
     "s": "Danaus plexippus",
     "t": "PV",
     "st": "Proposed as federally threatened. A final decision is due by June 6, 2030.",
     "where": "Scarce in the park; occasionally recorded on the summer count.",
     "why": "Proposed for federal protection and a frequent subject of visitor questions.",
     "know": "Large orange butterfly with black veins and a white-spotted black border.",
     "facts": [
      [
       "The monarch butterfly is proposed for federal protection as a threatened species.",
       "The US Fish and Wildlife Service issued the proposal in 2024, with a final decision now due by June 6, 2030.",
       "monarchesa"
      ],
      [
       "Western monarch populations have declined by more than 95% since the 1980s.",
       "In the winter of 2025–26, volunteers counted 12,260 monarchs across 249 overwintering sites, the third lowest total on record.",
       "monarchesa monarch2026"
      ],
      [
       "Monarchs are scarce on Yosemite’s summer butterfly count.",
       "The highest single-count total was 9 in 2016; the 2026 count recorded 1.",
       "bcountdata"
      ]
     ]
    },
    {
     "n": "Sierra Nevada parnassian",
     "s": "Parnassius behrii",
     "t": "PS",
     "st": "No legal listing found.",
     "where": "High rocky terrain, talus slopes, and stream edges where stonecrop grows.",
     "why": "Endemic to the Sierra Nevada and vulnerable to climate warming.",
     "know": "White wings about 2 inches across; two black spots and one to three small yellow-orange spots on each forewing; two round yellow-orange spots on each hind wing.",
     "facts": [
      [
       "The Sierra Nevada parnassian lives only in the central and southern Sierra Nevada.",
       "Its caterpillars are known to feed only on stonecrop, a small succulent plant of rocky slopes.",
       "ccgpparn"
      ],
      [
       "Many Sierra Nevada parnassians inhabit high summits with little room to shift upslope.",
       "A California conservation genomics project calls it the most vulnerable parnassian in North America, noting that many populations have shrunk or disappeared.",
       "ccgpparn"
      ],
      [
       "Watch for a white butterfly with round yellow or orange spots on its hind wings in high rocky terrain.",
       "The Sierra Nevada parnassian flies from mid-July to early September.",
       "parnbamona"
      ]
     ]
    },
    {
     "n": "Sierra sulphur",
     "s": "Colias behrii",
     "t": "PSK",
     "st": "No listing found. Climate warming and drying meadows threaten it.",
     "where": "Wet meadows, usually above 9,000 feet.",
     "why": "The clearest example of a butterfly endemic to the Sierra Nevada, and a regular sight in high meadows.",
     "know": "About 1½ inches across; males are dull green with a dark border, and females are greenish yellow.",
     "facts": [
      [
       "The Sierra sulphur is a small greenish butterfly found only in the Sierra Nevada.",
       "A 1996 scientific review identified three butterflies endemic to the range and highlighted the Sierra sulphur as the clearest case.",
       "snepbutter"
      ],
      [
       "Sierra sulphur caterpillars feed on low blueberry shrubs and a gentian species.",
       "Adults fly during July and August over wet meadows, usually above 9,000 feet.",
       "sulphurbamona"
      ],
      [
       "Drying high-elevation meadows threaten the Sierra sulphur.",
       "The butterfly depends on wet alpine and subalpine meadows vulnerable to a warmer climate.",
       "ccgpsulph"
      ],
      [
       "The Sierra sulphur has appeared on every Yosemite summer butterfly count since 2011.",
       "The highest single-day tally reached 287 in 2016.",
       "bcountdata"
      ]
     ]
    },
    {
     "n": "Ivallda arctic",
     "s": "Oeneis chryxus ivallda",
     "t": "S",
     "st": "No listing found.",
     "where": "High ridge crests along the Sierra Nevada divide.",
     "why": "A specialist of Yosemite’s highest exposed ridges.",
     "know": "Brown and camouflaged against granite; hops like a grasshopper and tilts sideways to bask.",
     "facts": [
      [
       "The Ivallda arctic inhabits high, windswept ridge tops.",
       "The park notes that it occurs only on ridge crests along the Tioga Crest.",
       "butterflies"
      ],
      [
       "The Ivallda arctic blends into bare rock until it moves.",
       "It leans sideways to absorb sunlight and hops away like a grasshopper.",
       "baynature"
      ],
      [
       "The Ivallda arctic can take two years to mature.",
       "While most alpine butterflies complete one generation per year, its caterpillar overwinters twice.",
       "snepbutter"
      ]
     ]
    },
    {
     "n": "Heather blue",
     "s": "Agriades cassiope",
     "t": "S",
     "st": "No listing found.",
     "where": "High-elevation habitats with white mountain heather.",
     "why": "Has not been recorded on Yosemite’s summer butterfly count since 2020.",
     "know": "Small blue butterfly found near white mountain heather; separating blue species requires a field guide.",
     "facts": [
      [
       "The heather blue lives alongside white mountain heather.",
       "Entomologists did not recognize it as a distinct species until 1998.",
       "baynature"
      ],
      [
       "Yosemite’s summer butterfly count has not recorded a heather blue since 2020.",
       "Counters tallied 45 in 2014, though missing a species on a count does not prove it has disappeared.",
       "bcount bcountdata"
      ]
     ]
    },
    {
     "n": "Edith’s checkerspot",
     "s": "Euphydryas editha",
     "t": "H",
     "why": "The focus of a landmark climate-change study.",
     "know": "Checkered orange, black, and cream wings.",
     "facts": [
      [
       "Edith’s checkerspot has shifted northward and upslope as the climate warmed.",
       "A 1996 rangewide study, not limited to Yosemite, found local populations below 8,000 feet had died out about two and a half times as often as those above.",
       "utcheckerspot"
      ]
     ]
    },
    {
     "n": "Lodgepole needle miner",
     "s": "Coleotechnites milleri",
     "t": "KHS",
     "st": "Native. The outbreak that began in 1973 was still active when the park page was last updated (2015).",
     "where": "Lodgepole pine forest in the upper Tuolumne and Merced watersheds.",
     "why": "Lives almost exclusively in Yosemite, shapes the subalpine forest, and anchors a long pest-management history.",
     "know": "Tiny gray moth about ¼ inch across, flying in July of odd-numbered years; hollowed needles and patches of silver-gray dead trees.",
     "facts": [
      [
       "The native moth behind Yosemite’s ghost forests lives almost nowhere else.",
       "It occurs natively only in the upper Tuolumne and Merced watersheds and one small headwater drainage of the San Joaquin River.",
       "needleminer"
      ],
      [
       "Lodgepole needle miner moths emerge in July of odd-numbered years, making 2027 a flight year.",
       "Their caterpillars spend two years feeding inside lodgepole pine needles.",
       "needleminer"
      ],
      [
       "Lodgepole needle miner outbreaks occurred in cycles long before chemical spraying.",
       "Tree rings reveal earlier cycles; recorded outbreaks ran from 1903 to 1921, from 1933 to 1941, and from 1947 to 1963, with another starting in 1973.",
       "needleminer"
      ],
      [
       "Scientists studied the lodgepole needle miner from a Tuolumne Meadows base nicknamed Bug Camp.",
       "The Insect Research Station operated there from 1955 to 1963.",
       "ghost"
      ],
      [
       "Lodgepole pines weakened by needle miners become vulnerable to mountain pine beetles.",
       "Repeated years of defoliation leave trees unable to fend off beetle attacks.",
       "ghost"
      ]
     ]
    },
    {
     "n": "Pandora moth (piagi)",
     "s": "Coloradia pandora",
     "t": "KH",
     "st": "Native, with periodic outbreaks.",
     "where": "Jeffrey, ponderosa, and lodgepole pine forests, including the drier east side.",
     "why": "A vital traditional food linking Yosemite with neighboring Tribal communities.",
     "know": "Gray-brown moth 3 to 4 inches across with a small dark spot on each wing and pink hairs at the base of the hind wings; caterpillars measure 2 to 3 inches long.",
     "facts": [
      [
       "Pandora moth caterpillars are a traditional Paiute food called piagi.",
       "Paiute people of Owens Valley and Mono Lake have harvested mature caterpillars in early July every other year.",
       "pandorafidl piagi"
      ],
      [
       "The Pandora moth takes two years to complete a single life cycle.",
       "That two-year cycle explains why piagi harvests take place every other year.",
       "pandorafidl"
      ],
      [
       "Tribal knowledge of piagi has informed stewardship of Jeffrey pine forests.",
       "A 2019 study of collaborative work with Tribal representatives found those practices reduced wildfire severity, benefiting both the forest and piagi.",
       "piagi"
      ],
      [
       "Sierra Miwok people also harvested and ate Pandora moth pupae.",
       "They gathered them in the high mountains and parched them before eating.",
       "miwokinsects"
      ],
      [
       "In the 1920s, Mono people trapped piagi in trenches dug around pine trunks.",
       "A 1927 account described trenches 8 to 10 inches deep circling Jeffrey pines just east of Yosemite.",
       "nn1927pandora"
      ]
     ]
    },
    {
     "n": "Douglas-fir tussock moth",
     "s": "Orgyia pseudotsugata",
     "t": "V",
     "st": "Native.",
     "where": "White fir forest.",
     "why": "Periodic outbreaks strip whole hillsides, and caterpillar hairs trigger skin rashes.",
     "know": "Hairy caterpillar with four distinctive tufts of buff hair along its back.",
     "facts": [
      [
       "Do not touch the tufted caterpillars of the Douglas-fir tussock moth.",
       "Their hairs cause itching and rashes. This native moth feeds primarily on white fir.",
       "tussock"
      ],
      [
       "From 2002 to 2006, Douglas-fir tussock moth caterpillars defoliated thousands of acres of fir in Yosemite.",
       "A 2005 aerial survey mapped more than 10,000 affected acres before a natural virus collapsed the outbreak.",
       "tussock"
      ]
     ]
    }
   ]
  },
  {
   "g": "Bees, wasps, and beetles",
   "cards": [
    {
     "n": "Bumble bees",
     "s": "Bombus vosnesenskii, Bombus occidentalis",
     "t": "KPV",
     "st": "The western bumble bee is a candidate under California’s Endangered Species Act.",
     "where": "Foothills to alpine habitats.",
     "why": "Essential native pollinators, with several species in steep decline.",
     "know": "Yellow-faced bumble bee (B. vosnesenskii) has a yellow face, yellow front thorax, and one yellow band near the tail. The western bumble bee has a mostly black face and often a white tail.",
     "facts": [
      [
       "Yosemite supports at least 15 species of bumble bees.",
       "That represents more than two thirds of all bumble bee species known in California.",
       "griswold14"
      ],
      [
       "The yellow-faced bumble bee was the most abundant bumble bee in Yosemite surveys.",
       "It accounted for 52% of all specimens collected and dominated nearly everywhere below about 8,200 feet.",
       "griswold14"
      ],
      [
       "A bumble bee’s face color helps identify it.",
       "The yellow-faced bumble bee has a yellow face, whereas the western bumble bee’s face is mostly black.",
       "bumbleguide"
      ],
      [
       "An isolated alpine population of a cold-adapted bumble bee persists in Yosemite.",
       "The species is Bombus balteatus.",
       "griswold14"
      ],
      [
       "Yosemite surveys documented Morrison’s bumble bee on the west slope of the Sierra Nevada for the first time.",
       "California ranks the species as imperiled in the state.",
       "griswold14 cdfwlist"
      ],
      [
       "The western bumble bee has vanished from much of its former range across the West.",
       "The share of sites where it occurs fell by about 93% from 1998 to 2018.",
       "graves20"
      ],
      [
       "California is evaluating state protection for the western bumble bee.",
       "It has been a candidate under California’s Endangered Species Act since 2022.",
       "beecandidates"
      ],
      [
       "Most bumble bees nest underground, often inside abandoned rodent burrows.",
       "Queens spend winter alone in small soil chambers they excavate.",
       "bumbleguide"
      ],
      [
       "Even bumble bees fall prey to ambush hunters.",
       "Robber flies capture them mid-air and inject digestive enzymes.",
       "robberfly"
      ]
     ]
    },
    {
     "n": "Western yellowjacket and golden digger wasp",
     "s": "Vespula pensylvanica, Sphex ichneumoneus",
     "t": "V",
     "where": "Campgrounds, picnic areas, and meadows.",
     "why": "Behind most visitor questions about stings and large wasps.",
     "know": "The western yellowjacket is smooth, not fuzzy, with crisp black and yellow bands; the golden digger wasp is large with an orange and black body.",
     "facts": [
      [
       "Western yellowjackets turn into bold picnic raiders in late summer.",
       "As colonies stop growing, workers seek sugar and grow more defensive. Keep food and drinks covered.",
       "yjipm yjblog"
      ],
      [
       "Western yellowjackets usually nest underground, often in old rodent burrows.",
       "A single colony can hold thousands of wasps, and each wasp can sting repeatedly.",
       "yjipm"
      ],
      [
       "The golden digger wasp is large yet not aggressive.",
       "Each female excavates a burrow and provisions it with paralyzed crickets and grasshoppers for her larvae.",
       "diggerwasp"
      ]
     ]
    },
    {
     "n": "Bark beetles",
     "s": "Dendroctonus brevicomis, Dendroctonus ponderosae, Scolytus ventralis",
     "t": "KV",
     "st": "Native.",
     "where": "Throughout Yosemite’s conifer forests.",
     "why": "The primary answer when visitors ask, “why are these trees dead?”",
     "know": "Adults about the size of a grain of rice; pitch tubes on trunks; distinctive tunnel patterns etched under the bark.",
     "facts": [
      [
       "Yosemite’s tree-killing bark beetles are native insects about the size of a grain of rice.",
       "Healthy conifers push beetles out with sap, whereas drought-stressed trees cannot produce enough pitch.",
       "barkipm mortality"
      ],
      [
       "Tunnel patterns beneath the bark often identify the bark beetle species.",
       "Western pine beetles carve winding spaghetti-like galleries, mountain pine beetles cut long J-shaped tunnels, and fir engravers etch two arms across the wood grain.",
       "barkipm"
      ],
      [
       "Pine beetles carry fungi with them into host trees.",
       "Those fungi help overwhelm and kill the tree.",
       "mortality"
      ],
      [
       "During the 2012–2016 drought, a small native beetle helped kill giant sequoias south of Yosemite.",
       "In Sequoia and Kings Canyon National Parks, 33 sequoias died standing; all had burned recently, and cedar bark beetles appear to have finished them.",
       "sequoiathreats"
      ]
     ]
    },
    {
     "n": "Sequoia cone beetle",
     "s": "Phymatodes nitidus",
     "t": "K",
     "st": "Native.",
     "where": "High in the crowns of giant sequoia groves.",
     "why": "A beneficial native beetle that helps giant sequoias release their seeds.",
     "know": "You are unlikely to spot the tiny beetle; look instead for fallen brown cones.",
     "facts": [
      [
       "A tiny native beetle helps giant sequoias release their seeds.",
       "Its larvae tunnel into the cone core and sever its water supply, causing the cone to dry, open, and shed seeds.",
       "sequoiacones"
      ],
      [
       "Douglas squirrels feed on young sequoia cones while the sequoia cone beetle targets older ones.",
       "Both help free seeds from the canopy.",
       "sequoiaecology"
      ],
      [
       "More than 150 species of insects, spiders, and their relatives are associated with giant sequoias.",
       "A National Park Service research monograph compiled the tally.",
       "sequoiaecology"
      ]
     ]
    },
    {
     "n": "Convergent lady beetle",
     "s": "Hippodamia convergens",
     "t": "VH",
     "st": "Native.",
     "where": "Dense aggregations from the foothills to the high country, sheltering under leaf litter during cold months.",
     "why": "Forms memorable seasonal swarms with a long park history.",
     "know": "Orange-red wing covers with black spots and two short white dashes behind the head angling toward each other.",
     "facts": [
      [
       "Convergent lady beetles gather by the thousand in the Sierra Nevada high country.",
       "They can remain dormant in these aggregations for up to nine months.",
       "ladybeetle"
      ],
      [
       "A 1954 park newsletter described lady beetle swarms covering up to an acre in Little Yosemite Valley.",
       "Observers reported swarms from the foothills up to about 8,000 feet.",
       "nn1954lady"
      ],
      [
       "In the 1920s, California dispatched pack trains to collect mountain lady beetles for agriculture.",
       "Crews stored the beetles in Sacramento and released them to control aphids, including in Imperial Valley melon fields.",
       "nn1923lady"
      ]
     ]
    },
    {
     "n": "Fire beetles",
     "s": "Melanophila",
     "t": "V",
     "st": "Native.",
     "where": "Freshly burned forest.",
     "why": "Their heat-sensing organs make an unforgettable story on any burned slope.",
     "know": "Small dark beetles alighting on newly charred wood.",
     "facts": [
      [
       "Some fire beetles can detect a forest fire from far away.",
       "Melanophila beetles possess two heat-sensing pits and lay eggs in freshly burned wood.",
       "amnhbeetle"
      ],
      [
       "In 1925, a burning oil tank in Coalinga attracted swarms of fire beetles.",
       "They most likely flew from the Sierra Nevada foothills across miles of dry country.",
       "amnhbeetle plosbeetle"
      ],
      [
       "A 1921 Yosemite handbook already listed two species of fire beetle in the park.",
       "Entomologist E. C. Van Dyke authored its insect chapter.",
       "vandyke"
      ]
     ]
    },
    {
     "n": "Wawona riffle beetle",
     "s": "Atractelmis wawona",
     "t": "PS",
     "st": "On California’s Special Animals List (globally G3, state S1S2). No legal protection.",
     "where": "Mossy riffles of clear mountain streams, about 2,000 to 5,000 feet.",
     "why": "Named for Wawona, rare, and dependent on clean, fast-flowing water.",
     "know": "About 2 millimeters long; glossy black with four red spots.",
     "facts": [
      [
       "A tiny aquatic beetle about 2 millimeters long is named for Wawona.",
       "Shiny black with four red spots, it was described in 1954.",
       "rifflebeetle"
      ],
      [
       "The Wawona riffle beetle lives on submerged moss in clear, fast mountain streams.",
       "It is documented from about 2,000 to 5,000 feet in California, Oregon, and Idaho.",
       "rifflebeetle"
      ],
      [
       "California tracks the Wawona riffle beetle as an imperiled species.",
       "No law formally protects it, though Yosemite’s Merced River plan designates it as sensitive.",
       "cdfwlist mercedplan"
      ]
     ]
    },
    {
     "n": "Valley elderberry longhorn beetle",
     "s": "Desmocerus californicus dimorphus",
     "t": "P",
     "st": "Federally threatened.",
     "where": "Exclusively on elderberry shrubs at low elevations.",
     "why": "Highlighted on the park’s insect page as a federally threatened species.",
     "know": "Long-horned beetle; an exit hole in an elderberry stem is the most common sign.",
     "facts": [
      [
       "The federally threatened valley elderberry longhorn beetle breeds exclusively in elderberry shrubs.",
       "Its larvae bore into stems and feed on the soft pith.",
       "velb"
      ],
      [
       "A round hole in an elderberry stem can be the exit door of a valley elderberry longhorn beetle.",
       "Exit holes are often the only sign that the beetle lived there.",
       "velb"
      ],
      [
       "The park notes that the threatened valley elderberry longhorn beetle has been recorded in and around Yosemite.",
       "Most records across its range occur below 500 feet.",
       "insects velb"
      ]
     ]
    },
    {
     "n": "Goldspotted oak borer",
     "s": "Agrilus auroguttatus",
     "t": "V",
     "st": "Non-native. No report of it in Yosemite has been found.",
     "why": "A destructive invasive pest to keep out of the park, especially to protect California black oaks.",
     "know": "Small dark beetle marked with golden-yellow spots.",
     "facts": [
      [
       "The oak-killing goldspotted oak borer spreads primarily in transported firewood.",
       "It has killed about 200,000 oaks in southern California and reached Ventura County by early 2026.",
       "gsob"
      ],
      [
       "Yosemite asks visitors not to bring firewood from more than 50 miles away.",
       "Moving firewood can introduce invasive forest pests into the park.",
       "campregs"
      ],
      [
       "Park foresters track the goldspotted oak borer among Yosemite’s top forest threats.",
       "It is one of 16 forest pests and diseases of concern.",
       "forestpests"
      ]
     ]
    }
   ]
  },
  {
   "g": "Spiders, snails, and other invertebrates",
   "cards": [
    {
     "n": "Tarantulas",
     "s": "Aphonopelma",
     "t": "V",
     "st": "No listing found.",
     "where": "Foothills and other lower elevations.",
     "why": "The spider visitors most hope to spot.",
     "know": "Large, hairy, and brown to black.",
     "facts": []
    },
    {
     "n": "Western black widow",
     "s": "Latrodectus hesperus",
     "t": "V",
     "st": "Native.",
     "where": "Dark, sheltered crevices.",
     "why": "Important for visitor safety and dispelling the brown recluse myth.",
     "know": "Glossy black female about ½ inch long with a red hourglass mark on the underside.",
     "facts": [
      [
       "A female western black widow is glossy black with a red hourglass underneath.",
       "She measures about half an inch long, though the hourglass is occasionally absent. Bites are quite rare.",
       "widow"
      ],
      [
       "Brown recluse spiders do not have wild populations in California.",
       "Fewer than 20 individual spiders have ever been confirmed in the state.",
       "recluse"
      ]
     ]
    },
    {
     "n": "Yosemite cave pseudoscorpion",
     "s": "Parobisium yosemite",
     "t": "S",
     "st": "No legal listing found.",
     "where": "Deep, cool, dark passages inside talus caves formed by fallen boulders.",
     "why": "Found nowhere else on Earth.",
     "know": "Tiny, blind, pale tan with reddish-brown legs and pincers, and no tail.",
     "facts": [
      [
       "The Yosemite cave pseudoscorpion is blind and spends its entire life in darkness.",
       "Pale tan with reddish-brown legs, it lives deep inside boulder talus caves at about 51 °F.",
       "pseudoscorpion"
      ],
      [
       "The Yosemite cave pseudoscorpion preys on other tiny cave invertebrates.",
       "It feeds on mites, flies, small spiders, beetles, ants, and millipedes.",
       "pseudoscorpion"
      ],
      [
       "The Yosemite cave pseudoscorpion is only the second cave-adapted species known from North America’s granite talus caves.",
       "Talus caves form in the dark spaces inside massive piles of fallen rock.",
       "pseudoscorpion"
      ]
     ]
    },
    {
     "n": "Web spiders",
     "s": "Araneus gemma, Neriene litigiosa",
     "t": "V",
     "st": "Native.",
     "why": "Weave intricate webs that draw visitors’ attention along trails.",
     "facts": [
      [
       "The angulate orbweaver spins a fresh circular web every night.",
       "It can exceed an inch in length; adults die at the first frost while their eggs overwinter.",
       "orbweaver"
      ],
      [
       "A delicate web shaped like a small dome may belong to the Sierra dome spider.",
       "The spider hangs upside down beneath the canopy of its dome.",
       "domespider"
      ]
     ]
    },
    {
     "n": "Ticks and fleas",
     "t": "V",
     "where": "Brush and tall grass, old cabins, and rodent burrows.",
     "why": "Important for preventing tick- and flea-borne illnesses.",
     "facts": [
      [
       "Check your clothing and skin for ticks after walking through brush.",
       "Stay in the center of trails to reduce contact; some ticks carry Lyme disease.",
       "nphealth"
      ],
      [
       "A soft tick can bite a sleeper in a mountain cabin and depart within minutes.",
       "Soft ticks inhabit rodent nests above about 3,000 feet and can transmit relapsing fever; the bite is usually painless.",
       "softtick nphealth"
      ],
      [
       "Fleas on wild rodents can carry plague.",
       "In 2015, the park closed Crane Flat Campground for four nights to treat rodent burrows.",
       "plague nphealth"
      ]
     ]
    },
    {
     "n": "Jerusalem cricket",
     "s": "Stenopelmatus fuscus",
     "t": "V",
     "facts": [
      [
       "The large-headed, striped, wingless insect occasionally unearthed in soil is a Jerusalem cricket.",
       "It tunnels underground and feeds on roots.",
       "jcricket"
      ]
     ]
    },
    {
     "n": "Antlions",
     "s": "Myrmeleontidae",
     "t": "V",
     "know": "Small cone-shaped pits in fine dust, often at the base of boulders along trails.",
     "facts": [
      [
       "Small cone-shaped pits in fine trailside dust are traps dug by antlion larvae.",
       "The young antlion waits buried at the bottom and flicks grit to knock slipping ants down the slope.",
       "nn1922antlion"
      ]
     ]
    },
    {
     "n": "Oak apple gall wasp",
     "s": "Andricus quercuscalifornicus",
     "t": "V",
     "where": "California foothill oaks.",
     "why": "Visitors frequently ask about the round “apples” growing on oak branches.",
     "facts": [
      [
       "The round “oak apples” on California oaks are galls triggered by a tiny native wasp.",
       "The oak grows each gall around the wasp’s larvae; galls can reach 4 inches across, mostly on valley oaks.",
       "oakinverts"
      ],
      [
       "More than 130 species of gall wasps live on California oaks.",
       "",
       "oakinverts"
      ],
      [
       "Old oak apple galls can cling to branches for years.",
       "Galls may remain attached for up to four years.",
       "oakinverts"
      ]
     ]
    },
    {
     "n": "Yosemite sideband snail",
     "s": "Monadenia yosemitensis",
     "t": "PS",
     "st": "On California’s Special Animals List as critically imperiled globally (G1). No legal protection.",
     "why": "Bears Yosemite’s name and is exceedingly rare.",
     "know": "A land snail; sidebands carry a dark band circling the shell.",
     "facts": [
      [
       "A rare land snail carries Yosemite’s name.",
       "The Yosemite sideband snail is ranked critically imperiled globally, yet receives no legal protection.",
       "cdfwlist"
      ]
     ]
    }
   ]
  },
  {
   "g": "Streams, lakes, meadows, and snow",
   "cards": [
    {
     "n": "Mayflies, stoneflies and caddisflies",
     "t": "K",
     "st": "Native.",
     "where": "Streams, rivers, and lake edges.",
     "why": "Primary food for trout, frogs, American dippers, and bats, and a key indicator of clean water.",
     "know": "Mayfly nymphs have two or three tails and gills along the abdomen; stonefly nymphs have two tails and gills on the thorax; most caddisfly larvae build protective cases.",
     "facts": [
      [
       "Young mayflies, stoneflies, and caddisflies dominate the streambed of the Merced River.",
       "In samples collected from 1993 to 1995 at Happy Isles and Pohono, they usually made up more than 60% of all invertebrates. Riffle beetles, midges, and black flies were also common.",
       "brownshort"
      ],
      [
       "A single square meter of the Merced River bed can support thousands of aquatic invertebrates.",
       "At Happy Isles, scientists estimated about 6,700 per square meter in 1993 and 5,200 in 1994.",
       "brownshort"
      ],
      [
       "Aquatic insects indicate how clean a river is.",
       "A 1990s survey used stream insects to rate the Merced River’s water quality as very good.",
       "brownshort"
      ],
      [
       "Tails, gills, and cases distinguish immature mayflies, stoneflies, and caddisflies.",
       "Mayflies have two or three tails and abdominal gills, stoneflies have thoracic gills, and most caddisflies build cases.",
       "xercesstream"
      ],
      [
       "Yosemite streams without trout support a greater diversity of small aquatic animals.",
       "Fishless streams held 10 to 20% more species, with a large stonefly and a mayfly among those reduced by trout.",
       "herbst"
      ],
      [
       "Yosemite streams containing trout grew about twice as much algae.",
       "Scientists reached this finding by comparing 21 streams with trout against 21 without.",
       "herbst"
      ],
      [
       "Where pack stock ford a Yosemite stream, the invertebrate community shifts downstream.",
       "A study of two subalpine streams recorded more midges and fewer sensitive species below fords, whereas hikers mostly crossed on logs or rocks.",
       "holmquist15"
      ]
     ]
    },
    {
     "n": "Lake animals",
     "t": "K",
     "where": "High-elevation lakes and ponds.",
     "why": "Reveals the aquatic invertebrate side of Yosemite’s fish-removal story.",
     "topic": true,
     "facts": [
      [
       "Stocking trout in a mountain lake eliminates part of its native invertebrate community.",
       "In Yosemite, stocked lakes held about 16% fewer species than lakes that never contained fish.",
       "knapp05"
      ],
      [
       "After trout are removed, many lake invertebrate species can return within two years.",
       "Researchers observed this rapid recovery in Yosemite lakes cleared of introduced fish.",
       "knapp05"
      ],
      [
       "A full high-lake community can take more than ten years to recover its natural balance.",
       "A broader Sierra Nevada study found lakes still altered 5 to 10 years after fish removal, matching natural lakes only after 11 to 20 years.",
       "knapp01"
      ],
      [
       "A tiny crustacean of high lakes struggles to recover after trout predation.",
       "Introduced fish often eliminate the copepod Hesperodiaptomus shoshone, leaving sparse survivors unable to find mates.",
       "kramer08"
      ]
     ]
    },
    {
     "n": "Signal crayfish",
     "s": "Pacifastacus leniusculus",
     "t": "V",
     "st": "Non-native; invasive.",
     "where": "Yosemite Valley waters.",
     "know": "Small lobster-like crustacean, often marked with a pale patch at the joint of each claw.",
     "facts": [
      [
       "The crayfish found in Yosemite Valley’s meadows are non-native.",
       "Invasive signal crayfish prey on aquatic insects as well as amphibian eggs and larvae.",
       "mercedplan"
      ]
     ]
    },
    {
     "n": "New Zealand mud snail",
     "s": "Potamopyrgus antipodarum",
     "t": "V",
     "facts": [
      [
       "The invasive New Zealand mud snail had not reached Yosemite as of the park’s 2023 web page.",
       "It occurs in waters east of the park and elsewhere can exceed 28,000 snails per square foot.",
       "invanimals"
      ]
     ]
    },
    {
     "n": "Black petaltail and other dragonflies",
     "s": "Tanypteryx hageni",
     "t": "V",
     "where": "Black petaltails inhabit fens; other dragonflies range from Yosemite Valley to 11,000 feet.",
     "why": "Represents an ancient dragonfly family with burrowing larvae; all dragonflies prey on mosquitoes.",
     "know": "Large black dragonfly with yellow spots and eyes that do not touch.",
     "facts": [
      [
       "Black petaltail larvae live in water-filled burrows they dig in mountain fens.",
       "A fen is a groundwater-fed wetland where soggy soil stays saturated.",
       "petaltail"
      ],
      [
       "The black petaltail belongs to an ancient dragonfly family.",
       "The petaltail family dates back about 150 million years.",
       "petaltail"
      ],
      [
       "A 1936 survey documented 39 species of dragonflies and damselflies in and around Yosemite.",
       "A member of Yosemite’s field school collected the specimens that summer.",
       "nn1938dragon"
      ],
      [
       "Dragonflies range as high as 11,000 feet in Yosemite.",
       "In 1936, collectors found a darner on a snowbank and a spot-winged glider on the Conness Glacier at that elevation.",
       "nn1938dragon"
      ]
     ]
    },
    {
     "n": "Snow springtails",
     "t": "V",
     "where": "High-elevation snowfields.",
     "why": "The tiny leaping specks visitors spot on summer snow.",
     "facts": [
      [
       "The tiny jumping specks on summer snow are springtails, often called snow fleas.",
       "On August 8, 1949, ranger-naturalist Carl Sharsmith found them at 10,700 feet on the Echo Peaks.",
       "nn1950snow"
      ],
      [
       "Snow springtails have been recorded between 10,500 and 12,000 feet in Yosemite.",
       "Carl Sharsmith published this observation in 1950.",
       "nn1950snow"
      ]
     ]
    },
    {
     "n": "Ice crawlers",
     "s": "Grylloblatta",
     "t": "S",
     "where": "Cold, rocky high-elevation habitats near snow.",
     "why": "Rare cold-adapted specialists that highlight alpine climate sensitivity.",
     "know": "Wingless and slender, with long antennae.",
     "facts": [
      [
       "Ice crawlers are wingless insects adapted to near-freezing temperatures.",
       "They scavenge insects blown by wind onto mountain snowfields.",
       "icecrawler"
      ],
      [
       "Ice crawlers persist in isolated populations on cold mountain islands.",
       "A 2010 genetic study confirmed that these populations are cut off from one another.",
       "icecrawler"
      ]
     ]
    },
    {
     "n": "Meadow insects",
     "t": "K",
     "topic": true,
     "facts": [
      [
       "Lower, wetter habitats in Yosemite support more insects than higher, drier ones.",
       "The park’s insect page highlights this elevation and moisture pattern.",
       "insects"
      ],
      [
       "A study of ten high-elevation meadow areas in Yosemite collected 7,880 insects, spiders, and their kin across 78 families.",
       "Heavy pack-stock use reduced their abundance and diversity.",
       "holmquist14"
      ],
      [
       "Researchers have discovered new insect species in Yosemite’s caves in recent years.",
       "The park’s insect page notes these discoveries.",
       "insects"
      ]
     ]
    }
   ]
  },
  {
   "g": "People and insects",
   "cards": [
    {
     "n": "Alkali fly at Mono Lake",
     "s": "Ephydra hians",
     "t": "H",
     "facts": [
      [
       "The Mono Lake Kootzaduka’a Tribe takes its name from an alkali fly.",
       "Kootzabe is the pupa of Mono Lake’s alkali fly, and Kootzaduka’a means “fly eater.”",
       "alkalifly kutzadikaa"
      ],
      [
       "Kootzaduka’a people dried alkali fly pupae and traded them across the Sierra Nevada.",
       "Traders traveled through Bloody Canyon to Yosemite to exchange them for acorns and other goods.",
       "alkalifly kutzadikaa"
      ]
     ]
    },
    {
     "n": "Insects as food, and collectors",
     "t": "H",
     "topic": true,
     "facts": [
      [
       "Sierra Miwok families drove grasshoppers into pits to harvest them.",
       "During June drives, each family dug pits about a foot wide and three feet deep.",
       "miwokinsects"
      ],
      [
       "To locate a yellowjacket nest, Miwok people tracked a wasp carrying bait.",
       "They tied a dry grass pod to a grasshopper leg so the flying wasp stood out against the trees.",
       "miwokinsects"
      ],
      [
       "John Lembert began collecting insects and plants for a living after losing his goats.",
       "He homesteaded at Soda Springs in 1885 and lost his herd during the severe winter of 1889–90.",
       "nn1950lembert"
      ],
      [
       "Several new species that John Lembert sent to museums were named in his honor.",
       "William Colby recorded hearing this directly from Lembert in 1894.",
       "colby1949"
      ]
     ]
    }
   ]
  }
 ]
};
