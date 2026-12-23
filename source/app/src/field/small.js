// The species cards of the “Reptiles, insects and other small animals” page. Each card: name n, scientific name s, tags t (K key, P at risk, S Sierra,
// H history, V visitors ask), status st, where, why it matters, how to know it, our own counts, a full page, and facts
// in the same form as the files in ../facts.
export const SMALL_LIFE = {
 "title": "Reptiles, insects and other small animals",
 "lede": "The park has 22 kinds of reptiles, 13 of them snakes, and only the rattlesnake is dangerous to people. Nobody has counted all the insects.",
 "groups": [
  {
   "g": "Snakes",
   "cards": [
    {
     "n": "Northern Pacific rattlesnake",
     "s": "Crotalus oreganus",
     "t": "KV",
     "st": "Not listed.",
     "where": "Up to about 9,000 feet, around rocks, logs and woodpiles.",
     "why": "The one dangerous snake, and a top visitor question. A major hunter of ground squirrels.",
     "know": "2 to 4 feet, brownish gray, triangle-shaped head, slit pupils, rattle.",
     "facts": [
      [
       "Rattlesnakes usually stay still and silent instead of rattling.",
       "The park says they rarely rattle, even near predators, so do not count on a warning.",
       "snakes"
      ],
      [
       "Baby rattlesnakes have no rattle but are just as venomous as adults.",
       "An adult’s rattle can break off too.",
       "snakes"
      ],
      [
       "A rattlesnake can strike only about half the length of its body.",
       "Keep your distance, and do not put hands or feet where you cannot see.",
       "snakes"
      ],
      [
       "About 30% of adult rattlesnake bites inject no venom, but every bite is an emergency.",
       "Get to an emergency room. Do not use a tourniquet or ice, and do not cut or suck the wound.",
       "snakes"
      ],
      [
       "California ground squirrels are the main food of adult rattlesnakes.",
       "Young rattlesnakes eat smaller mammals.",
       "snakes"
      ],
      [
       "California ground squirrels warm their tails and wave them at rattlesnakes.",
       "Rattlesnakes can sense heat. In tests the squirrels did not warm their tails for gopher snakes, which cannot.",
       "rundus07"
      ],
      [
       "Ground squirrels that live among many rattlesnakes can resist their venom.",
       "UC Davis researchers found strong resistance in squirrels from two areas where rattlesnakes are common.",
       "ucdvenom"
      ]
     ]
    },
    {
     "n": "Sierra and mountain gartersnakes",
     "s": "Thamnophis couchii, Thamnophis elegans",
     "t": "KV",
     "st": "Not listed.",
     "where": "Streams, meadows, ponds and lakes. The Sierra gartersnake to about 8,000 feet; the mountain gartersnake higher.",
     "why": "The snakes most often seen. They depend on frogs and toads, so trout affect them too.",
     "know": "Sierra: 18 to 38 inches, olive brown to blackish, faint back stripe. Mountain: three clear light stripes on dark, the middle one yellow, orange or white.",
     "facts": [
      [
       "In the high Sierra, mountain gartersnakes live almost entirely on amphibians, mostly treefrogs.",
       "Elsewhere they eat a wider range, from slugs to small mammals.",
       "chelegans"
      ],
      [
       "A mountain gartersnake has three light stripes on a dark body.",
       "The middle stripe is yellow, orange or white.",
       "chelegans"
      ],
      [
       "The Sierra gartersnake hunts in the water and often drags its catch ashore to eat it.",
       "It eats mostly fish, frogs, tadpoles and salamander larvae.",
       "chcouchii"
      ],
      [
       "Gartersnakes were about 30 times more likely to be found in Sierra lakes with amphibians than in lakes without them.",
       "The survey covered 2,103 lakes. Stocked trout take away the amphibians.",
       "matthews02"
      ],
      [
       "In Yosemite, mountain gartersnakes are much scarcer in waters that have trout.",
       "A study of 2,655 water bodies found it, and a weaker pattern for the Sierra gartersnake.",
       "knapp05bc"
      ]
     ]
    },
    {
     "n": "Sierra mountain kingsnake",
     "s": "Lampropeltis zonata",
     "t": "V",
     "st": "Not listed.",
     "where": "Forest and rocky places, often near shaded streams.",
     "why": "The park calls it its most eye-catching snake. People take it for a coral snake.",
     "know": "Rings of red, black and off-white. Black snout.",
     "facts": [
      [
       "A Sierra mountain kingsnake has a black snout and red bands that are wider than its black ones.",
       "Its white bands are wider than the black too, and some Sierra snakes have little or no red.",
       "chkingsnake"
      ],
      [
       "A saying quoted by the park separates coral snakes from look-alikes: “red-on-black is a friend of Jack’s.”",
       "No coral snakes live in Yosemite.",
       "reptiles"
      ],
      [
       "On very hot days, mountain kingsnakes come out mostly at night.",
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
     "where": "Under logs, fallen wood and other cover, often in cool weather.",
     "why": "An unusual snake that hikers meet on trails.",
     "know": "Smooth gray or brown skin, loose-looking, with a tail as blunt as the head.",
     "facts": [
      [
       "Rubber boas can be active when it is as cool as about 43 °F.",
       "A Canadian wildlife assessment gives a range of about 43 to 82 °F.",
       "cosewicboa"
      ],
      [
       "A rubber boa that raids a nest of baby rodents uses its blunt tail against the parents.",
       "The tail works as a decoy or a weapon while the snake eats the young.",
       "cosewicboa"
      ],
      [
       "A wild rubber boa often lives 20 to 30 years.",
       "It feeds at night and is rarely seen.",
       "cosewicboa"
      ]
     ]
    },
    {
     "n": "Gopher snake",
     "s": "Pituophis catenifer",
     "t": "V",
     "st": "Not listed.",
     "where": "Lower elevations of the park, in open grassland and sandy foothill ground, as a 1946 park booklet describes it.",
     "why": "The snake most likely to be mistaken for a rattlesnake, and often killed for it.",
     "know": "Yellow to dark brown with dark spots, 2½ to 7 feet, round pupils, no rattle.",
     "facts": [
      [
       "A gopher snake can act like a rattlesnake: it hisses loudly, puffs up, flattens its head and shakes its tail.",
       "In dry leaves the tail can sound like a rattle, but the snake has no venom.",
       "npsgopher"
      ],
      [
       "A gopher snake has round pupils, but a rattlesnake’s pupils are upright slits.",
       "Do not get close enough to check.",
       "sekirept"
      ]
     ]
    },
    {
     "n": "Common kingsnake",
     "s": "Lampropeltis californiae",
     "t": "",
     "st": "Not listed.",
     "know": "Black and white rings only.",
     "facts": [
      [
       "A cornered common kingsnake may shake its tail in dry leaves until it buzzes like a rattlesnake.",
       "It is a bluff.",
       "walker46"
      ]
     ]
    },
    {
     "n": "Night snake",
     "s": "Hypsiglena torquata",
     "t": "",
     "st": "Not listed.",
     "know": "Small and pale with dark spots and upright pupils.",
     "facts": [
      [
       "The night snake has a mild venom that does not harm people.",
       "It has enlarged teeth at the back of the mouth.",
       "chnightsnake"
      ],
      [
       "The night snake has upright slit pupils, like a rattlesnake, but it is a very small snake with no rattle.",
       "Adults are seldom longer than 15 to 20 inches.",
       "walker46 sekirept"
      ]
     ]
    },
    {
     "n": "Sharp-tailed snake",
     "s": "Contia tenuis",
     "t": "",
     "st": "Not listed.",
     "where": "To about 6,600 feet, and rare in 1946.",
     "know": "Very small. The tail ends in a sharp point.",
     "facts": [
      [
       "The sharp-tailed snake eats slugs and slender salamanders.",
       "Its tail ends in a sharp point.",
       "chsharptail"
      ],
      [
       "In 1946 the sharp-tailed snake was the smallest and rarest snake known in Yosemite.",
       "Only four had been recorded.",
       "walker46"
      ]
     ]
    },
    {
     "n": "Ring-necked snake",
     "s": "Diadophis punctatus",
     "t": "",
     "st": "Not listed.",
     "where": "Widely spread, under rocks and logs, as of 1946.",
     "know": "A light ring on the neck and an orange-red belly.",
     "facts": [
      [
       "A ring-necked snake that is uncovered may coil its tail to show the bright orange-red underside.",
       "The park’s 1946 reptile booklet describes this.",
       "walker46"
      ]
     ]
    },
    {
     "n": "Striped racer",
     "s": "Masticophis lateralis",
     "t": "",
     "st": "Not listed.",
     "know": "Long, slim and dark brown, with a light line along each side.",
     "facts": []
    },
    {
     "n": "Western racer",
     "s": "Coluber constrictor",
     "t": "",
     "st": "Not listed.",
     "know": "Adults are plain bluish brown with a yellow belly. The young are blotched.",
     "facts": [
      [
       "Young western racers are blotched and are often mistaken for young gopher snakes.",
       "Adults turn a plain bluish brown with a yellow belly.",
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
     "st": "State Species of Special Concern. Proposed as federally threatened in 2023, with no final decision.",
     "where": "Ponds, streams and meadows below about 6,500 feet.",
     "why": "Yosemite’s only native turtle, in decline, and being restored after bullfrog removal.",
     "know": "Up to 8 inches. Olive to brown-black with dark flecks. No red-orange stripe by the head.",
     "facts": [
      [
       "A northwestern pond turtle can live at least 55 years.",
       "It grows to about 8 inches.",
       "npsturtle"
      ],
      [
       "The warmth of the nest decides whether a pond turtle hatches male or female.",
       "Warmer nests produce more females.",
       "npsturtle"
      ],
      [
       "Pond turtles can spend months of the winter resting in mud or on land.",
       "This winter rest of reptiles is called brumation.",
       "npsturtle"
      ],
      [
       "A pond turtle can swallow only under water.",
       "It eats invertebrates, fish, tadpoles and frogs.",
       "npsturtle"
      ],
      [
       "Pond turtles take 3½ to 12 years to grow up.",
       "Their eggs take 75 to 134 days to hatch.",
       "frturtle"
      ],
      [
       "The northwestern pond turtle was proposed for federal protection as a threatened species in 2023.",
       "No final decision had come by September 2026, when a group sued to get one.",
       "frturtle cbdturtle"
      ]
     ]
    },
    {
     "n": "Western fence lizard",
     "s": "Sceloporus occidentalis",
     "t": "KV",
     "st": "Not listed.",
     "where": "Sunny rocks, logs and walls, from the foothills into the high country.",
     "why": "The reptile visitors see most.",
     "know": "Rough, spiny scales. Males have blue on the belly and throat. Body up to about 4 inches.",
     "facts": [
      [
       "A tick that feeds on a western fence lizard loses the Lyme disease bacteria it carries.",
       "The lizard’s blood kills the bacteria, as Lane and Quistad showed in 1998.",
       "lane98 ucblizard"
      ],
      [
       "Male fence lizards have bright blue bellies and throats.",
       "Females have little or no blue.",
       "chfence"
      ],
      [
       "A fence lizard can break off its tail, which keeps wriggling while the lizard gets away.",
       "A new tail grows.",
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
     "know": "Like a small fence lizard, often with a black mark ahead of each front leg.",
     "facts": [
      [
       "Sagebrush lizards live as high as about 10,500 feet in the Sierra.",
       "They look like small fence lizards, often with a black mark in front of each front leg.",
       "usfsherps chsage"
      ]
     ]
    },
    {
     "n": "Alligator lizards",
     "s": "Elgaria coerulea, Elgaria multicarinata",
     "t": "V",
     "st": "Not listed.",
     "where": "Under rocks and logs. The Sierra one lives in woods and forest and can reach about 10,500 feet. The southern kind lives mostly lower down, to about 5,000 feet.",
     "why": "The park says they are almost as common as the fence lizard, but they hide.",
     "know": "Long body, short legs, very long tail. Sierra: dark eyes. San Diego: pale yellow eyes.",
     "facts": [
      [
       "The Sierra alligator lizard has dark eyes, and the San Diego alligator lizard has pale yellow ones.",
       "Yosemite has both.",
       "chsalligator walker46 reptiles"
      ],
      [
       "The Sierra alligator lizard gives birth to live young, but the southern alligator lizard lays eggs.",
       "The San Diego alligator lizard of Yosemite is a southern alligator lizard.",
       "chsalligator chsoalligator"
      ],
      [
       "An alligator lizard that is picked up may bite hard and hang on.",
       "It rarely breaks the skin. Leave it be.",
       "chsalligator"
      ],
      [
       "A Sierra alligator lizard’s tail can be twice as long as its body.",
       "That is for a tail that has never been broken off and grown again.",
       "chsalligator"
      ]
     ]
    },
    {
     "n": "Gilbert’s skink",
     "s": "Plestiodon gilberti",
     "t": "V",
     "st": "Not listed.",
     "where": "Foothills and middle elevations, to about 7,300 feet.",
     "know": "Shiny, smooth scales. The young have blue tails.",
     "facts": [
      [
       "Young Gilbert’s skinks have bright blue tails that keep wriggling after they break off.",
       "These skinks live in the foothills and middle elevations, up to about 7,300 feet.",
       "chskink"
      ]
     ]
    },
    {
     "n": "Western whiptail",
     "s": "Aspidoscelis tigris",
     "t": "",
     "st": "Not listed.",
     "where": "The far western edge of the park, and in 1946 barely to lower Yosemite Valley.",
     "know": "Very fast. The young have blue tails.",
     "facts": [
      [
       "Western whiptails are very fast lizards of the foothills and can live up to about 7,000 feet.",
       "The young have blue tails.",
       "usfsherps"
      ]
     ]
    },
    {
     "n": "Coast horned lizard",
     "s": "Phrynosoma blainvillii",
     "t": "P",
     "st": "State Species of Special Concern. Recorded in the park only once or twice.",
     "why": "Very rare here, and a state Species of Special Concern.",
     "know": "A flat, wide, oval body with a crown of horns.",
     "facts": [
      [
       "As a last resort, a coast horned lizard can squirt blood from the corners of its eyes.",
       "First it relies on its color and its spines.",
       "samohorn"
      ],
      [
       "Coast horned lizards eat mostly ants.",
       "Harvester ants are a favorite.",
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
     "where": "Every zone, from the foothills to the highest peaks.",
     "topic": true,
     "facts": [
      [
       "Yosemite has had 134 kinds of butterflies on record.",
       "J. S. Garth and J. W. Tilden listed them in 1963. The whole Sierra Nevada has about 155.",
       "snepbutter"
      ],
      [
       "Yosemite’s summer butterfly counts have recorded 100 kinds since 2011.",
       "One day’s total rises and falls with the weather and the number of people, so it is not a trend.",
       "bcount"
      ]
     ]
    },
    {
     "n": "California tortoiseshell",
     "s": "Nymphalis californica",
     "t": "KV",
     "st": "No listing found. Numbers swing widely.",
     "where": "Winters in the foothills, moves upslope in summer, up to the high peaks.",
     "why": "The swarms people ask about; most numerous on the 2026 count.",
     "know": "Orange-brown wings with dark marks, mottled brown underneath, about 2 inches across. Caterpillars are spiny, black with yellow.",
     "facts": [
      [
       "California tortoiseshells sometimes move through the Sierra in huge swarms.",
       "A 2004 swarm was 40 to 50 miles long and 15 miles wide, heading south.",
       "tortoiseshell"
      ],
      [
       "Tortoiseshell caterpillars eat Ceanothus, the shrubs often called wild lilac.",
       "The caterpillars are spiny and black with yellow. There are two broods a year.",
       "tortoiseshell"
      ],
      [
       "California tortoiseshells rest through the heat of summer and spend winter in the foothills.",
       "The summer rest is called estivation.",
       "tortoiseshell"
      ],
      [
       "In June 1946 a driver passed through a cloud of tortoiseshells near Chinquapin.",
       "They guessed it held a few million butterflies.",
       "nn1946tort"
      ],
      [
       "In 1951 thousands of tortoiseshells were seen flying over the Lyell Glacier.",
       "A student at the park’s field school wrote it down.",
       "nn1953tort"
      ],
      [
       "The number of tortoiseshells changes wildly from year to year.",
       "The summer count found one or none in several years, 356 in 2018 and 397 in 2026.",
       "bcountdata"
      ]
     ]
    },
    {
     "n": "Monarch",
     "s": "Danaus plexippus",
     "t": "PV",
     "st": "Proposed as federally threatened. A final decision is due by June 6, 2030.",
     "where": "Scarce in the park; recorded on the summer count.",
     "why": "Proposed for federal protection; visitors ask.",
     "know": "Large orange butterfly with black veins and a black border dotted with white.",
     "facts": [
      [
       "The monarch butterfly is proposed for protection as a threatened species.",
       "The U.S. Fish and Wildlife Service proposed it in 2024. The final decision is now due by June 6, 2030.",
       "monarchesa"
      ],
      [
       "Western monarchs have dropped by more than 95% since the 1980s.",
       "In the winter of 2025–26 volunteers counted 12,260 at 249 wintering places, the third fewest on record.",
       "monarchesa monarch2026"
      ],
      [
       "Monarchs are scarce on Yosemite’s summer butterfly count.",
       "The most in one count was 9, in 2016. In 2026 there was 1.",
       "bcountdata"
      ]
     ]
    },
    {
     "n": "Sierra Nevada parnassian",
     "s": "Parnassius behrii",
     "t": "PS",
     "st": "No legal listing found.",
     "where": "High rocky ground, rock slides and stream edges where stonecrop grows.",
     "why": "Found only in the Sierra; at risk from warming.",
     "know": "White, about 2 inches across; two black spots and one to three small yellow-orange spots on each forewing; two round yellow-orange spots on each hind wing.",
     "facts": [
      [
       "The Sierra Nevada parnassian lives only in the central and southern Sierra Nevada.",
       "Its caterpillars are known to eat only stonecrop, a small fleshy plant of rocky ground.",
       "ccgpparn"
      ],
      [
       "Many Sierra Nevada parnassians live near mountaintops, with little room to move higher.",
       "A California genetics project calls it the most vulnerable parnassian in North America. Many of its groups have shrunk or vanished.",
       "ccgpparn"
      ],
      [
       "Look for a white butterfly with round yellow or orange spots on its hind wings.",
       "This is the Sierra Nevada parnassian. It flies from mid-July to early September.",
       "parnbamona"
      ]
     ]
    },
    {
     "n": "Sierra sulphur",
     "s": "Colias behrii",
     "t": "PSK",
     "st": "No listing found. Warming and drying meadows threaten it.",
     "where": "Wet meadows, usually above 9,000 feet.",
     "why": "The clearest case of a butterfly found only in the Sierra, and a meadow regular.",
     "know": "About 1½ inches across; males dull green with a dark border, females greenish yellow.",
     "facts": [
      [
       "The Sierra sulphur is a small greenish butterfly found only in the Sierra Nevada.",
       "A 1996 review named three butterflies found only in the Sierra, and this was the clearest case.",
       "snepbutter"
      ],
      [
       "Sierra sulphur caterpillars eat low blueberry plants and a kind of gentian.",
       "The adults fly in July and August over wet meadows, usually above 9,000 feet.",
       "sulphurbamona"
      ],
      [
       "Drying meadows threaten the Sierra sulphur.",
       "It is tied to wet high meadows, which a warmer climate can dry out.",
       "ccgpsulph"
      ],
      [
       "The Sierra sulphur has been on every summer butterfly count since 2011.",
       "The most in one day was 287, in 2016.",
       "bcountdata"
      ]
     ]
    },
    {
     "n": "Ivallda arctic",
     "s": "Oeneis chryxus ivallda",
     "t": "S",
     "st": "No listing found.",
     "where": "Tops of high ridges along the Sierra crest.",
     "why": "A specialist of the highest ridges.",
     "know": "Brown and camouflaged on rock; hops like a grasshopper; leans to one side to bask.",
     "facts": [
      [
       "The Ivallda arctic is a butterfly of high, windy ridge tops.",
       "The park says it is found only on ridge tops along the Tioga Crest.",
       "butterflies"
      ],
      [
       "The Ivallda arctic can look like a piece of rock until it moves.",
       "It leans to one side to catch the sun and hops off like a grasshopper.",
       "baynature"
      ],
      [
       "The Ivallda arctic can take two years to grow up.",
       "Most alpine butterflies raise one generation a year. This caterpillar sleeps through two winters.",
       "snepbutter"
      ]
     ]
    },
    {
     "n": "Heather blue",
     "s": "Agriades cassiope",
     "t": "S",
     "st": "No listing found.",
     "where": "High places with white mountain heather.",
     "why": "Not found on the park’s count since 2020.",
     "know": "A small blue butterfly near white heather. Telling blues apart takes a guide.",
     "facts": [
      [
       "The heather blue lives alongside white mountain heather.",
       "It was named as its own species only in 1998.",
       "baynature"
      ],
      [
       "Yosemite’s summer butterfly count has not found a heather blue since 2020.",
       "It counted 45 in 2014. A missed count does not prove the butterfly is gone.",
       "bcount bcountdata"
      ]
     ]
    },
    {
     "n": "Edith’s checkerspot",
     "s": "Euphydryas editha",
     "t": "H",
     "why": "A well-known climate change study.",
     "know": "Checkered orange, black and cream wings.",
     "facts": [
      [
       "Edith’s checkerspot has shifted north and uphill as the climate warmed.",
       "A 1996 study of its whole range, not just Yosemite, found local populations below 8,000 feet had died out about two and a half times as often as those above.",
       "utcheckerspot"
      ]
     ]
    },
    {
     "n": "Lodgepole needle miner",
     "s": "Coleotechnites milleri",
     "t": "KHS",
     "st": "Native. The outbreak that began in 1973 was still going when the park page was last updated (2015).",
     "where": "Lodgepole forest in the upper Tuolumne and Merced watersheds.",
     "why": "Nearly all of its home is Yosemite; it shapes the high lodgepole forest; a long pest-control story.",
     "know": "Tiny gray moth about ¼ inch across the wings, in July of odd years; hollow needles; patches of gray dead trees.",
     "facts": [
      [
       "The moth behind Yosemite’s ghost forests lives almost nowhere else.",
       "It is native only to the upper Tuolumne and Merced watersheds and one small headwater drainage of the San Joaquin River.",
       "needleminer"
      ],
      [
       "Needle miner moths fly in July of odd-numbered years, so 2027 is a flight year.",
       "The caterpillars spend two years living inside lodgepole needles.",
       "needleminer"
      ],
      [
       "Needle miner outbreaks came in waves long before anyone sprayed them.",
       "Tree rings show older ones. Recorded outbreaks ran 1903–1921, 1933–1941 and 1947–1963, and another began in 1973.",
       "needleminer"
      ],
      [
       "Scientists studied the needle miner from a Tuolumne Meadows camp nicknamed Bug Camp.",
       "The Insect Research Station worked from 1955 to 1963.",
       "ghost"
      ],
      [
       "Lodgepoles weakened by needle miners can then be killed by mountain pine beetles.",
       "Repeated years of lost needles leave a tree open to the beetle.",
       "ghost"
      ]
     ]
    },
    {
     "n": "Pandora moth (piagi)",
     "s": "Coloradia pandora",
     "t": "KH",
     "st": "Native, with periodic outbreaks.",
     "where": "Jeffrey, ponderosa and lodgepole pine forests, including the drier east side.",
     "why": "An important traditional food that ties the park to its neighbors.",
     "know": "Gray-brown moth about 3 to 4 inches across the wings, a small dark spot on each wing, pink hairs at the base of the hind wings; caterpillars 2 to 3 inches long.",
     "facts": [
      [
       "Pandora moth caterpillars are a traditional Paiute food called piagi.",
       "Paiute people of the Owens Valley and Mono Lake have gathered the grown caterpillars in early July, every other year.",
       "pandorafidl piagi"
      ],
      [
       "The Pandora moth takes two years to complete one life.",
       "That is why the caterpillar harvest comes every other year.",
       "pandorafidl"
      ],
      [
       "Tribal knowledge about piagi has helped care for Jeffrey pine forest.",
       "A 2019 study of work with tribal representatives found those practices softened the effects of a wildfire, helping both the forest and piagi.",
       "piagi"
      ],
      [
       "Sierra Miwok people also ate Pandora moth pupae.",
       "They found them high in the mountains and parched them.",
       "miwokinsects"
      ],
      [
       "In the 1920s Mono people trapped piagi in trenches dug around pine trunks.",
       "A 1927 article described trenches 8 to 10 inches deep around Jeffrey pines just east of the park.",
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
     "why": "Outbreaks are very visible, and the hairs cause rashes.",
     "know": "Hairy caterpillar with four tufts of buff hair on its back.",
     "facts": [
      [
       "Do not touch the tufted caterpillars of the Douglas-fir tussock moth.",
       "Their hairs can cause itching and rashes. The moth is native and feeds mostly on white fir.",
       "tussock"
      ],
      [
       "From 2002 to 2006 tussock moth caterpillars stripped thousands of acres of fir in Yosemite.",
       "An air survey in 2005 mapped more than 10,000 acres. A natural virus later brought the numbers down.",
       "tussock"
      ]
     ]
    }
   ]
  },
  {
   "g": "Bees, wasps and beetles",
   "cards": [
    {
     "n": "Bumble bees",
     "s": "Bombus vosnesenskii, Bombus occidentalis",
     "t": "KPV",
     "st": "The western bumble bee is a candidate under California’s Endangered Species Act.",
     "where": "Foothills to alpine.",
     "why": "Key pollinators; some species are in trouble.",
     "know": "Yellow-faced bumble bee (B. vosnesenskii) has a yellow face, yellow front of the back and one yellow band near the tail. The western bumble bee has a mostly black face and often a white tail.",
     "facts": [
      [
       "Yosemite has at least 15 kinds of bumble bees.",
       "That is more than two thirds of the kinds known in California.",
       "griswold14"
      ],
      [
       "The yellow-faced bumble bee was the most common bumble bee in Yosemite surveys.",
       "It made up 52% of those caught and led almost everywhere below about 8,200 feet.",
       "griswold14"
      ],
      [
       "A bumble bee’s face helps name it.",
       "The yellow-faced bumble bee has a yellow face. The western bumble bee’s face is mostly black.",
       "bumbleguide"
      ],
      [
       "An isolated alpine group of one cold-country bumble bee survives in Yosemite.",
       "The species is Bombus balteatus.",
       "griswold14"
      ],
      [
       "Surveys in Yosemite found Morrison’s bumble bee on the west side of the Sierra for the first time.",
       "California ranks it as imperiled in the state.",
       "griswold14 cdfwlist"
      ],
      [
       "The western bumble bee has become much harder to find across the West.",
       "The share of places where it lives fell about 93% from 1998 to 2018.",
       "graves20"
      ],
      [
       "California is weighing protection for the western bumble bee.",
       "It has been a candidate under the state’s endangered species law since 2022.",
       "beecandidates"
      ],
      [
       "Most bumble bees nest in the ground, often in old rodent burrows.",
       "Queens spend the winter alone in a small hole they dig.",
       "bumbleguide"
      ],
      [
       "Even bumble bees get hunted.",
       "A robber fly can grab one and inject it with juices that digest it.",
       "robberfly"
      ]
     ]
    },
    {
     "n": "Western yellowjacket and golden digger wasp",
     "s": "Vespula pensylvanica, Sphex ichneumoneus",
     "t": "V",
     "where": "Campgrounds, picnic areas and meadows.",
     "why": "The stings and big wasps visitors ask about.",
     "know": "The yellowjacket is smooth, not fuzzy, with sharp black and yellow bands. The digger wasp is large, with an orange and black body.",
     "facts": [
      [
       "Yellowjackets turn into picnic raiders in late summer.",
       "Their colonies stop growing and need sugar, and the wasps get more defensive. Cover food and drinks.",
       "yjipm yjblog"
      ],
      [
       "Western yellowjackets usually nest in the ground, often in old rodent burrows.",
       "A colony can hold thousands of wasps, and each one can sting more than once.",
       "yjipm"
      ],
      [
       "The golden digger wasp is big but not aggressive.",
       "Each female digs a burrow and stocks it with paralyzed crickets and grasshoppers for her young.",
       "diggerwasp"
      ]
     ]
    },
    {
     "n": "Bark beetles",
     "s": "Dendroctonus brevicomis, Dendroctonus ponderosae, Scolytus ventralis",
     "t": "KV",
     "st": "Native.",
     "where": "All conifer forest.",
     "why": "The answer to “why are these trees dead?”",
     "know": "Adults about the size of a grain of rice; blobs of pitch on trunks; tunnel patterns under bark.",
     "facts": [
      [
       "Yosemite’s tree-killing bark beetles are natives about the size of a grain of rice.",
       "A healthy tree can push them out with pitch. Drought leaves it less able to.",
       "barkipm mortality"
      ],
      [
       "You can often name a bark beetle by the pattern it leaves under the bark.",
       "Western pine beetle tunnels wind like spaghetti. Mountain pine beetle tunnels are long and J-shaped. Fir engravers cut two arms across the wood grain.",
       "barkipm"
      ],
      [
       "Pine beetles carry fungi with them into trees.",
       "The fungi help to kill the tree.",
       "mortality"
      ],
      [
       "In the 2012–2016 drought a small native beetle helped kill giant sequoias south of Yosemite.",
       "In Sequoia and Kings Canyon 33 sequoias died standing. All had burned recently, and cedar bark beetles appear to have finished them.",
       "sequoiathreats"
      ]
     ]
    },
    {
     "n": "Sequoia cone beetle",
     "s": "Phymatodes nitidus",
     "t": "K",
     "st": "Native.",
     "where": "In the crowns of the giant sequoia groves.",
     "why": "A friendly beetle that helps giant sequoias seed.",
     "know": "You are unlikely to see the beetle. Look for fallen cones.",
     "facts": [
      [
       "A small beetle helps giant sequoias let go of their seeds.",
       "Its young tunnel into the core of a cone and cut off its water. The cone dries, opens and drops seeds.",
       "sequoiacones"
      ],
      [
       "The Douglas squirrel eats young sequoia cones, and a beetle works on the older ones.",
       "Both help to free the seeds.",
       "sequoiaecology"
      ],
      [
       "More than 150 kinds of insects, spiders and their relatives are tied to giant sequoias.",
       "A National Park Service research monograph counted them.",
       "sequoiaecology"
      ]
     ]
    },
    {
     "n": "Convergent lady beetle",
     "s": "Hippodamia convergens",
     "t": "VH",
     "st": "Native.",
     "where": "Gatherings from the foothills to the high country, under leaf litter in the cold months.",
     "why": "Huge gatherings that people remember; a long park record.",
     "know": "Orange-red with black spots; two short white lines behind the head that angle toward each other.",
     "facts": [
      [
       "Convergent lady beetles gather by the thousand in the Sierra high country.",
       "They can rest in those gatherings for as long as nine months.",
       "ladybeetle"
      ],
      [
       "A 1954 park newsletter told of lady beetle swarms covering up to an acre in Little Yosemite Valley.",
       "It reported swarms from the foothills up to about 8,000 feet.",
       "nn1954lady"
      ],
      [
       "In the 1920s California sent people with pack trains to collect lady beetles for farms.",
       "The beetles were stored in Sacramento and later released to eat aphids, for example in Imperial Valley melon fields.",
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
     "why": "They can sense fire. A good story for any burned slope.",
     "know": "Small dark beetles landing on newly burned wood.",
     "facts": [
      [
       "Some beetles can sense a forest fire from far away.",
       "Melanophila beetles have two small pits that pick up heat, and they lay eggs in freshly burned wood.",
       "amnhbeetle"
      ],
      [
       "In 1925 a burning oil tank in Coalinga drew swarms of fire beetles.",
       "They most likely came from the Sierra foothills, across miles of dry country.",
       "amnhbeetle plosbeetle"
      ],
      [
       "A 1921 park handbook already listed two kinds of fire beetle in Yosemite.",
       "The entomologist E. C. Van Dyke wrote its chapter on insects.",
       "vandyke"
      ]
     ]
    },
    {
     "n": "Wawona riffle beetle",
     "s": "Atractelmis wawona",
     "t": "PS",
     "st": "On California’s Special Animals List (globally G3, in the state S1S2). No legal protection.",
     "where": "Mossy riffles of clear mountain streams, about 2,000 to 5,000 feet.",
     "why": "Named for Wawona, rare, and tied to clean streams.",
     "know": "About 2 millimeters, shiny black with four red spots.",
     "facts": [
      [
       "A beetle about 2 millimeters long is named for Wawona.",
       "It is shiny black with four red spots and was described in 1954.",
       "rifflebeetle"
      ],
      [
       "The Wawona riffle beetle lives on underwater moss in clear, fast mountain streams.",
       "It is known from about 2,000 to 5,000 feet in California, Oregon and Idaho.",
       "rifflebeetle"
      ],
      [
       "California tracks the Wawona riffle beetle as an imperiled animal.",
       "No law protects it. The park’s river plan calls it sensitive.",
       "cdfwlist mercedplan"
      ]
     ]
    },
    {
     "n": "Valley elderberry longhorn beetle",
     "s": "Desmocerus californicus dimorphus",
     "t": "P",
     "st": "Federally threatened.",
     "where": "Only on elderberry, at low elevation.",
     "why": "The park’s insect page names it as federally threatened.",
     "know": "A long-horned beetle. The usual sign is a hole in an elderberry stem.",
     "facts": [
      [
       "The valley elderberry longhorn beetle, a threatened species, breeds only in elderberry.",
       "Its young bore into the stems and feed on the soft core.",
       "velb"
      ],
      [
       "A hole in an elderberry stem can be this beetle’s exit door.",
       "Such holes are often the only sign that it was there.",
       "velb"
      ],
      [
       "The park says this threatened beetle has been noted in and around Yosemite.",
       "Most records anywhere are below 500 feet.",
       "insects velb"
      ]
     ]
    },
    {
     "n": "Goldspotted oak borer",
     "s": "Agrilus auroguttatus",
     "t": "V",
     "st": "Not native. No report of it in Yosemite has been found.",
     "why": "A threat to keep out, especially for black oak.",
     "know": "A small dark beetle with golden-yellow spots.",
     "facts": [
      [
       "A beetle that kills oaks travels mostly in firewood.",
       "The goldspotted oak borer has killed about 200,000 oaks in southern California and had reached Ventura County by early 2026.",
       "gsob"
      ],
      [
       "Yosemite asks visitors not to bring firewood from more than 50 miles away.",
       "Firewood can carry forest pests from place to place.",
       "campregs"
      ],
      [
       "Park foresters count the goldspotted oak borer among the pests they worry about.",
       "It is one of 16 forest pests and diseases of concern.",
       "forestpests"
      ]
     ]
    }
   ]
  },
  {
   "g": "Spiders, snails and biting things",
   "cards": [
    {
     "n": "Tarantulas",
     "s": "Aphonopelma",
     "t": "V",
     "st": "No listing found.",
     "where": "Foothills and other low ground.",
     "why": "The spider people most hope to see.",
     "know": "Large, hairy, brown to black.",
     "facts": []
    },
    {
     "n": "Western black widow",
     "s": "Latrodectus hesperus",
     "t": "V",
     "st": "Native.",
     "where": "Sheltered spots.",
     "why": "Safety, and the brown recluse myth.",
     "know": "Shiny black female about ½ inch long with a red hourglass underneath.",
     "facts": [
      [
       "A female western black widow is shiny black with a red hourglass underneath.",
       "She is about half an inch long. Sometimes the hourglass is missing. Bites are quite rare.",
       "widow"
      ],
      [
       "Brown recluse spiders do not live wild in California.",
       "Fewer than 20 individuals have ever been confirmed in the state.",
       "recluse"
      ]
     ]
    },
    {
     "n": "Yosemite cave pseudoscorpion",
     "s": "Parobisium yosemite",
     "t": "S",
     "st": "No legal listing found.",
     "where": "Deep, cool, dark passages in caves made of fallen boulders.",
     "why": "Found nowhere else on Earth.",
     "know": "Tiny, blind, pale tan with reddish-brown legs and pincers, no tail.",
     "facts": [
      [
       "The Yosemite cave pseudoscorpion is blind and spends its life in the dark.",
       "It is pale tan with reddish-brown legs and lives deep in caves of fallen boulders, at about 51°F.",
       "pseudoscorpion"
      ],
      [
       "The Yosemite cave pseudoscorpion hunts other small cave animals.",
       "It eats mites, flies, small spiders, beetles, ants and millipedes.",
       "pseudoscorpion"
      ],
      [
       "The Yosemite cave pseudoscorpion is only the second cave-only animal known from North America’s granite talus caves.",
       "Talus caves are the gaps inside big piles of fallen rock.",
       "pseudoscorpion"
      ]
     ]
    },
    {
     "n": "Web spiders",
     "s": "Araneus gemma, Neriene litigiosa",
     "t": "V",
     "st": "Native.",
     "why": "The webs people stop to look at.",
     "facts": [
      [
       "The angulate orbweaver spins a fresh round web every night.",
       "It can be more than an inch long. Adults die at the first frost and the eggs wait out the winter.",
       "orbweaver"
      ],
      [
       "A web shaped like a little dome may belong to the Sierra dome spider.",
       "The spider hangs upside down beneath the dome.",
       "domespider"
      ]
     ]
    },
    {
     "n": "Ticks and fleas",
     "t": "V",
     "where": "Brush and grass; old cabins; rodent burrows.",
     "why": "Disease safety.",
     "facts": [
      [
       "Check yourself for ticks after walking through brush.",
       "Stay in the middle of the trail. Some ticks can carry Lyme disease.",
       "nphealth"
      ],
      [
       "A soft tick can bite a sleeper in a mountain cabin and be gone within minutes.",
       "Soft ticks live in rodent nests above about 3,000 feet and can pass on relapsing fever. The bite usually does not hurt.",
       "softtick nphealth"
      ],
      [
       "Fleas from wild rodents can carry plague.",
       "In 2015 the park closed Crane Flat Campground for four nights to treat rodent burrows.",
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
       "The big-headed, striped, wingless insect that turns up in the soil is a Jerusalem cricket.",
       "It lives underground and eats roots.",
       "jcricket"
      ]
     ]
    },
    {
     "n": "Antlions",
     "s": "Myrmeleontidae",
     "t": "V",
     "know": "Small cone-shaped pits in fine dust, often at the foot of boulders along trails.",
     "facts": [
      [
       "Small cone-shaped pits in fine dust are traps set by antlions.",
       "The young antlion hides at the bottom and throws grit at ants to bring them down.",
       "nn1922antlion"
      ]
     ]
    },
    {
     "n": "Oak apple gall wasp",
     "s": "Andricus quercuscalifornicus",
     "t": "V",
     "where": "California foothill oaks.",
     "why": "Visitors ask about the “apples” on oaks.",
     "facts": [
      [
       "The round “oak apples” on California oaks are galls made by a tiny wasp.",
       "The tree grows the gall around the wasp’s young. They can reach 4 inches across, mostly on valley oaks.",
       "oakinverts"
      ],
      [
       "More than 130 kinds of gall wasps live on California oaks.",
       "",
       "oakinverts"
      ],
      [
       "Old oak apples can stay on the tree for years.",
       "Galls can hang on for up to four years.",
       "oakinverts"
      ]
     ]
    },
    {
     "n": "Yosemite sideband snail",
     "s": "Monadenia yosemitensis",
     "t": "PS",
     "st": "On California’s Special Animals List as critically imperiled worldwide (G1). No legal protection.",
     "why": "Carries the park’s name and is very rare.",
     "know": "A land snail. Sidebands have a dark band around the shell.",
     "facts": [
      [
       "A rare land snail carries Yosemite’s name.",
       "The Yosemite sideband is ranked critically imperiled worldwide, but no law protects it.",
       "cdfwlist"
      ]
     ]
    }
   ]
  },
  {
   "g": "Streams, lakes, meadows and snow",
   "cards": [
    {
     "n": "Mayflies, stoneflies and caddisflies",
     "t": "K",
     "st": "Native.",
     "where": "Streams, rivers and lake edges.",
     "why": "Food for trout, frogs, dippers and bats; a measure of clean water.",
     "know": "Young mayflies have two or three tails and gills along the belly; young stoneflies have two tails and gills on the chest; most young caddisflies build cases.",
     "facts": [
      [
       "Young mayflies, stoneflies and caddisflies are the main animals on the bed of the Merced River.",
       "In 1993–1995 samples at Happy Isles and Pohono they usually made up more than 60% of all animals. Riffle beetles, midges and black flies were also common.",
       "brownshort"
      ],
      [
       "One square meter of the Merced River bed can hold thousands of small animals.",
       "At Happy Isles scientists estimated about 6,700 in 1993 and 5,200 in 1994.",
       "brownshort"
      ],
      [
       "Stream insects can tell you how clean a river is.",
       "A 1990s study used them and found the Merced’s water very good.",
       "brownshort"
      ],
      [
       "You can tell young mayflies, stoneflies and caddisflies apart by tails, gills and cases.",
       "Mayflies have two or three tails and belly gills. Stoneflies have chest gills. Most caddisflies build a case.",
       "xercesstream"
      ],
      [
       "Yosemite streams without trout hold more kinds of small animals.",
       "Streams without trout had 10 to 20% more kinds. A large stonefly and a mayfly were among those trout cut back.",
       "herbst"
      ],
      [
       "Yosemite streams with trout grew about twice as much algae.",
       "Scientists compared 21 streams with trout and 21 without.",
       "herbst"
      ],
      [
       "Where pack stock wade a Yosemite stream, the animals living just below the ford change.",
       "A study of two subalpine streams found more midges and fewer sensitive kinds downstream. Hikers mostly crossed on logs or rocks.",
       "holmquist15"
      ]
     ]
    },
    {
     "n": "Lake animals",
     "t": "K",
     "where": "High lakes and ponds.",
     "why": "The other half of the fish removal story.",
     "topic": true,
     "facts": [
      [
       "Putting trout in a mountain lake takes away some of its small animals.",
       "In Yosemite, stocked lakes had about 16% fewer kinds than lakes that never had fish.",
       "knapp05"
      ],
      [
       "Once trout are gone, many kinds of lake animals can return within two years.",
       "That was the finding for Yosemite lakes that had lost their fish.",
       "knapp05"
      ],
      [
       "A whole lake community can take more than ten years to look natural again.",
       "A wider Sierra study found lakes still different 5 to 10 years after the fish were gone, and matching only after 11 to 20.",
       "knapp01"
      ],
      [
       "A tiny crustacean of high lakes struggles to come back after trout.",
       "Fish often wipe out the copepod Hesperodiaptomus shoshone, and a few survivors have trouble finding mates.",
       "kramer08"
      ]
     ]
    },
    {
     "n": "Signal crayfish",
     "s": "Pacifastacus leniusculus",
     "t": "V",
     "st": "Not native; invasive.",
     "where": "Yosemite Valley waters.",
     "know": "A small lobster-like animal, often with a pale patch at the joint of each claw.",
     "facts": [
      [
       "The crayfish in Yosemite Valley’s meadows are not native.",
       "The signal crayfish preys on insects and on the eggs and young of amphibians.",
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
       "The New Zealand mud snail had not reached Yosemite as of the park’s 2023 page.",
       "It has been found in waters east of the park. Elsewhere it can exceed 28,000 snails per square foot.",
       "invanimals"
      ]
     ]
    },
    {
     "n": "Black petaltail and other dragonflies",
     "s": "Tanypteryx hageni",
     "t": "V",
     "where": "Petaltails in fens. Others from the Valley to 11,000 feet.",
     "why": "An ancient family; young that live in burrows; hunters of mosquitoes.",
     "know": "A large black dragonfly with yellow spots and eyes that do not touch.",
     "facts": [
      [
       "Black petaltail young live in burrows that they dig in fens.",
       "A fen is wet ground fed by water from below. The burrow fills with water.",
       "petaltail"
      ],
      [
       "The black petaltail belongs to a very old family of dragonflies.",
       "The petaltail family is about 150 million years old.",
       "petaltail"
      ],
      [
       "A 1936 survey listed 39 kinds of dragonflies and damselflies in and around Yosemite.",
       "A member of the park’s field school collected them that summer.",
       "nn1938dragon"
      ],
      [
       "Dragonflies turn up even at 11,000 feet.",
       "In 1936 a darner was caught on a snowbank and a spot-winged glider on the Conness Glacier, both at that height.",
       "nn1938dragon"
      ]
     ]
    },
    {
     "n": "Snow springtails",
     "t": "V",
     "where": "Snowfields high in the park.",
     "why": "The jumping specks on summer snow.",
     "facts": [
      [
       "The tiny jumping specks on summer snow are springtails, often called snow fleas.",
       "On August 8, 1949, ranger-naturalist Carl Sharsmith found them at 10,700 feet on the Echo Peaks.",
       "nn1950snow"
      ],
      [
       "Snow springtails have been found between 10,500 and 12,000 feet in Yosemite.",
       "Carl Sharsmith reported this in 1950.",
       "nn1950snow"
      ]
     ]
    },
    {
     "n": "Ice crawlers",
     "s": "Grylloblatta",
     "t": "S",
     "where": "Cold rocky places high up, near snow.",
     "why": "Rare cold specialists, and a climate story.",
     "know": "Wingless, slender, with long antennae.",
     "facts": [
      [
       "Ice crawlers are wingless insects that need near-freezing cold.",
       "They feed on insects that the wind drops onto snowfields.",
       "icecrawler"
      ],
      [
       "Ice crawlers live in small, separate groups on cold islands in the mountains.",
       "A 2010 genetic study showed the groups are cut off from one another.",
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
       "Lower, wetter places in Yosemite hold more insects than higher, drier ones.",
       "The park’s insect page says so.",
       "insects"
      ],
      [
       "A study of ten high meadow areas in Yosemite caught 7,880 insects, spiders and their kin from 78 families.",
       "Heavy use by pack stock harmed them.",
       "holmquist14"
      ],
      [
       "New kinds of insects have been found in Yosemite’s caves in recent years.",
       "The park’s insect page reports this.",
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
       "The Mono Lake Kootzaduka’a Tribe takes its name from a fly.",
       "Kootzabe is the pupa of the alkali fly of Mono Lake. Kootzaduka’a means “fly eater.”",
       "alkalifly kutzadikaa"
      ],
      [
       "Kootzaduka’a people dried fly pupae and traded them across the Sierra.",
       "They came through Bloody Canyon to Yosemite to trade for acorns and other goods.",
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
       "Sierra Miwok families drove grasshoppers into pits to gather them.",
       "Each family dug holes about a foot wide and three feet deep for a drive in June.",
       "miwokinsects"
      ],
      [
       "To find a yellowjacket nest, Miwok people followed a wasp carrying bait.",
       "They tied a dry grass pod to a grasshopper leg so the wasp was easy to see.",
       "miwokinsects"
      ],
      [
       "John Lembert turned to collecting insects and plants for a living after his goats died.",
       "He homesteaded at Soda Springs in 1885 and lost his herd in the winter of 1889–90.",
       "nn1950lembert"
      ],
      [
       "Some of the new finds John Lembert sent to museums were named for him.",
       "William Colby heard this from Lembert in 1894.",
       "colby1949"
      ]
     ]
    }
   ]
  }
 ]
};
