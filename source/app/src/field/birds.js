// The species cards of the “Birds” page. Each card: name n, scientific name s, tags t (K key, P at risk, S Sierra,
// H history, V visitors ask), status st, where, why it matters, how to know it, our own counts, a full page, and facts
// in the same form as the files in ../facts.
export const BIRDS = {
 "title": "Birds to know",
 "lede": "Observers have recorded 262 bird species in Yosemite. These profiles highlight key species across the park’s habitats. “Our count” reflects this project’s unpublished analysis of 4,830 listening counts at 1,226 stations from 2011 to 2024, where “10% of counts” means detected in 10 of every 100 counts. Locations are omitted for owls, hawks, falcons, eagles, willow flycatchers, and black swifts to protect sensitive species.",
 "groups": [
  {
   "g": "Protected and at-risk birds",
   "cards": [
    {
     "n": "Great Gray Owl",
     "s": "Strix nebulosa yosemitensis",
     "t": "PSVH",
     "st": "California endangered.",
     "why": "Rare, protected, centered on Yosemite, and one of the park’s most sought-after birds.",
     "know": "Very large gray owl with a broad round head, yellow eyes, and a crisp white “bow tie” beneath the chin.",
     "page": "owl",
     "facts": [
      [
       "Vehicles pose a serious threat to Yosemite’s great gray owls.",
       "Since 2003, drivers have struck at least 23 known owls in the Yosemite region, representing at least 11% of the population.",
       "ggnwf"
      ],
      [
       "Great gray owls in Yosemite feed primarily on voles and pocket gophers.",
       "By weight, gophers lead: one weighs as much as two voles.",
       "ggprey sears06 grinnell"
      ],
      [
       "Great gray owls continued using their meadows after the 2013 Rim Fire.",
       "Of 22 burned meadows occupied before the fire and resurveyed afterward, 21 still held owls.",
       "siegel19"
      ]
     ]
    },
    {
     "n": "California Spotted Owl",
     "s": "Strix occidentalis occidentalis",
     "t": "P",
     "st": "California species of special concern. Proposed in February 2023 as federally threatened (Sierra Nevada population), with a court-ordered final decision due by April 30, 2027.",
     "why": "An old-forest specialist that park biologists monitor closely.",
     "know": "Rich brown owl with white spotting, dark brown eyes, and no ear tufts.",
     "facts": [
      [
       "The Sierra Nevada population of the California spotted owl may soon gain federal threatened status.",
       "The US Fish and Wildlife Service proposed listing it in 2023, and a federal court ordered a final decision by April 30, 2027.",
       "fwsspow spowcourt"
      ],
      [
       "The barred owl, a larger newcomer to western forests, competes with California spotted owls and can interbreed with them.",
       "",
       "spow"
      ]
     ]
    },
    {
     "n": "Peregrine Falcon",
     "s": "Falco peregrinus anatum",
     "t": "PHV",
     "st": "Removed from the federal endangered list in 1999 and California’s list in 2009. Climate-vulnerable.",
     "why": "Yosemite’s signature wildlife recovery story, aided by cooperation from rock climbers.",
     "know": "Long pointed wings, dark “helmet” with bold “sideburns,” and barred white underparts (adults).",
     "page": "falcon",
     "facts": []
    },
    {
     "n": "Bald Eagle",
     "s": "Haliaeetus leucocephalus",
     "t": "PV",
     "st": "California endangered and fully protected; also protected under federal law. Climate-vulnerable.",
     "why": "The national emblem, recovered from persecution and pesticides, and a frequent visitor question.",
     "know": "Unmistakable bright white head and tail contrasting with a dark brown body (adults).",
     "facts": [
      [
       "Although bald eagles have recovered from hunting and pesticides, California still lists the species as endangered.",
       "",
       "clbaldeagle ssbirds"
      ],
      [
       "Collecting a bald or golden eagle feather without a permit violates federal law.",
       "The Bald and Golden Eagle Protection Act protects the birds, their nests, their eggs, and all body parts, including feathers.",
       "eagleact"
      ]
     ]
    },
    {
     "n": "Golden Eagle",
     "s": "Aquila chrysaetos",
     "t": "PK",
     "st": "Fully protected in California; also protected under federal law.",
     "why": "An apex aerial predator of open ridges and sheer cliffs.",
     "know": "Massive dark eagle washed with gold on the nape, with legs feathered down to the toes.",
     "facts": [
      [
       "Joseph Grinnell and Tracy Storer called the golden eagle “supreme in size and in majesty” among the Sierra Nevada’s land birds.",
       "In the 1910s, they found it most common in the western foothills, spotting it almost daily.",
       "gsbook"
      ],
      [
       "Golden eagle eggshells retained normal thickness even when pesticides thinned the eggs of other raptors.",
       "",
       "clgoldeneagle"
      ],
      [
       "Yosemite biologists monitor sheer climbing cliffs for nesting golden eagles alongside peregrine falcons.",
       "Park staff survey cliffs regularly for both raptors.",
       "raptor"
      ]
     ]
    },
    {
     "n": "American Goshawk",
     "s": "Astur atricapillus",
     "t": "PK",
     "st": "California species of special concern. Climate-vulnerable.",
     "why": "A powerful, protected predator of mature conifer forests.",
     "know": "Large slate-gray forest hawk with a bold white eyebrow stripe and fiery orange-red eyes (adults).",
     "facts": [
      [
       "American goshawks defend their nests so fiercely that they will dive at and strike people.",
       "",
       "clgoshawk"
      ],
      [
       "The raptor long known as the northern goshawk is now officially the American goshawk.",
       "In 2023, ornithologists recognized it as distinct from the Eurasian goshawk of Europe and Asia.",
       "clgoshawk"
      ],
      [
       "Two smaller forest hawks, Cooper’s hawk and sharp-shinned hawk, have nearly stopped nesting in Yosemite Valley.",
       "A 2003 and 2004 resurvey reported both species absent or nearly absent as Yosemite Valley nesters.",
       "mvz"
      ]
     ]
    },
    {
     "n": "Willow Flycatcher",
     "s": "Empidonax traillii",
     "t": "PH",
     "st": "California endangered. Park biologists consider it likely extirpated from Yosemite.",
     "why": "A species lost from Yosemite’s meadows and a warning about wetland health.",
     "know": "Small, plain brownish-olive flycatcher identified best by its sneezy “fitz-bew” song.",
     "facts": [
      [
       "Willow flycatchers were once fairly common summer residents on the floor of Yosemite Valley.",
       "Grinnell and Storer found a nest holding three young in a blackberry thicket there on July 30, 1915.",
       "gsflycatcher"
      ],
      [
       "Willow flycatchers have not nested in Yosemite Valley since 1966.",
       "In 2006 and 2007, field crews surveyed 71 sites across 1,709 call stations and found no territorial birds.",
       "siegel08"
      ],
      [
       "Scientists remain uncertain why willow flycatchers disappeared from Yosemite.",
       "Historical grazing and drying meadows likely contributed, yet the birds also vanished from healthy willow thickets, pointing toward climate change or losses on wintering grounds.",
       "siegel08"
      ]
     ]
    },
    {
     "n": "Black Swift",
     "s": "Cypseloides niger",
     "t": "P",
     "st": "California species of special concern. Climate-vulnerable.",
     "why": "An elusive waterfall nester undergoing steep decline.",
     "know": "All blackish with long, curved, pointed wings and a square or slightly notched tail; beats its wings more slowly and shallowly than smaller swifts.",
     "facts": [
      [
       "Black swifts often nest on shadowed ledges behind waterfalls and raise just one chick per year.",
       "",
       "clblackswift"
      ],
      [
       "Black swift populations have dropped by more than half over the past 50 years.",
       "That decline spans the entire species, not just Yosemite.",
       "clblackswift"
      ],
      [
       "Miniature tracking tags revealed that black swifts from Colorado migrate to Brazil’s rainforests for winter.",
       "",
       "clblackswift"
      ],
      [
       "Observers recorded a flock of 15 black swifts flying over Yosemite Valley on May 17, 1919.",
       "",
       "gsswift"
      ]
     ]
    },
    {
     "n": "Vaux’s Swift",
     "s": "Chaetura vauxi",
     "t": "P",
     "st": "California species of special concern.",
     "where": "Above conifer forests, about 2,000 to 7,000 feet.",
     "why": "A protected aerial insectivore dependent on large hollow trees.",
     "know": "Tiny blackish-brown swift with a silvery throat and breast and no white on the flanks.",
     "facts": [
      [
       "Vaux’s swift is the smallest swift in North America.",
       "It nests and roosts inside hollow old-growth trees.",
       "clvauxs"
      ]
     ]
    },
    {
     "n": "Harlequin Duck",
     "s": "Histrionicus histrionicus",
     "t": "PH",
     "st": "California species of special concern.",
     "where": "Swift mountain rivers, about 4,000 to 9,000 feet.",
     "why": "A rare duck of rushing rivers that once nested along the Merced River.",
     "know": "Male is slate blue with bold white patches, a white neck ring, and chestnut flanks; female is dark brown with two white facial patches on each side.",
     "facts": [
      [
       "Harlequin ducks once raised ducklings along the Merced River in Yosemite Valley.",
       "On May 7, 1916, observers saw a hen there with four ducklings about four days old.",
       "gsharlequin"
      ],
      [
       "Biologists do not know whether any harlequin ducks still breed in California.",
       "In 2025, University of California, Davis researchers invited the public to report sightings.",
       "harlequinnews"
      ],
      [
       "Harlequin ducks are sea ducks that travel inland to nest beside rushing mountain streams.",
       "They spend winter along rocky ocean coasts pounded by surf.",
       "gsharlequin"
      ]
     ]
    },
    {
     "n": "Olive-sided Flycatcher",
     "s": "Contopus cooperi",
     "t": "PV",
     "st": "California species of special concern.",
     "where": "Conifer forest edges, openings, and tall snags, about 4,000 to 9,000 feet.",
     "why": "A protected songbird with a crisp, unforgettable song.",
     "know": "Perches at the very tip of a tall conifer; dark olive flanks frame a white chest like an unbuttoned vest.",
     "ours": "Our count: 10% of counts, mostly 4,400 to 9,000 feet.",
     "facts": [
      [
       "The olive-sided flycatcher’s ringing song sounds like “quick, three beers!”",
       "",
       "clolive"
      ],
      [
       "Some olive-sided flycatchers migrate about 7,000 miles between Alaska and Bolivia.",
       "No other flycatcher breeding in the United States travels farther.",
       "clolive"
      ],
      [
       "Olive-sided flycatchers thrive in recently burned forests dotted with standing dead trees.",
       "",
       "clolive"
      ]
     ]
    },
    {
     "n": "Northern Yellow Warbler",
     "s": "Setophaga aestiva",
     "t": "PK",
     "st": "California species of special concern.",
     "where": "Streamside willows and riparian thickets, about 2,000 to 9,000 feet.",
     "why": "A protected songbird whose presence signals healthy streamside willows.",
     "know": "Bright yellow overall; male shows chestnut breast streaks and sings “sweet sweet sweet, I’m so sweet.”",
     "ours": "Our count: 3% of counts.",
     "facts": [
      [
       "When a brown-headed cowbird lays an egg in a yellow warbler’s nest, the warbler can bury it beneath a new nest floor.",
       "Some multi-layered nests reach up to six stories.",
       "clyellow"
      ],
      [
       "Captures of yellow warblers at Yosemite’s banding stations declined clearly from 1993 to 2010.",
       "This finding comes from a report that was not peer reviewed.",
       "maps2012"
      ],
      [
       "Below Hetch Hetchy Reservoir, extended periods of low flow in the Tuolumne River reduced nesting birds along its banks.",
       "Scientists monitored riverside songbirds there for 11 years, including yellow warblers.",
       "desrosiers"
      ]
     ]
    },
    {
     "n": "Long-eared Owl",
     "s": "Asio otus",
     "t": "P",
     "st": "California species of special concern.",
     "why": "A secretive, protected owl rarely spotted by visitors.",
     "know": "Slender owl with tall, upright ear tufts.",
     "facts": [
      [
       "Long-eared owls glide through forest air almost silently.",
       "Their tall upright “ears” are feather tufts rather than true ears.",
       "cllongear"
      ]
     ]
    },
    {
     "n": "Northern Harrier",
     "s": "Circus hudsonius",
     "t": "P",
     "st": "California species of special concern. Yosemite’s bird checklist does not mark it as nesting in the park.",
     "why": "A protected hawk that quarters low across open meadows.",
     "know": "Conspicuous white rump patch; glides low over grass with wings angled in a shallow V.",
     "facts": [
      [
       "Northern harriers hunt partly by sound.",
       "An owl-like facial disc funnels sound toward their ears, letting them pinpoint voles and mice hidden beneath grass.",
       "clharrier"
      ]
     ]
    }
   ]
  },
  {
   "g": "High country",
   "cards": [
    {
     "n": "Clark’s Nutcracker",
     "s": "Nucifraga columbiana",
     "t": "KV",
     "st": "Climate-vulnerable.",
     "where": "Subalpine pine forests, about 6,000 to 12,000 feet.",
     "why": "Plants Yosemite’s whitebark pine forests and defines the soundscape of the high country.",
     "know": "Pale gray body, black wings flashing white patches, white outer tail feathers, and a long dagger-like bill.",
     "ours": "Our count: 16% of counts, mostly 8,700 to 10,700 feet.",
     "page": "nutcracker",
     "facts": [
      [
       "The fungal disease killing whitebark pine across other western parks remains rare in Yosemite’s whitebark stands.",
       "White pine blister rust is widespread at Mount Rainier and North Cascades national parks but remains rare in whitebark pine at Yosemite, Sequoia, and Kings Canyon.",
       "wpz"
      ],
      [
       "Whitebark pine depends on Clark’s nutcrackers far more than the nutcrackers depend on whitebark pine.",
       "",
       "wpz"
      ]
     ]
    },
    {
     "n": "Gray-crowned Rosy-Finch",
     "s": "Leucosticte tephrocotis",
     "t": "SV",
     "st": "Climate-vulnerable.",
     "where": "Snowfields, cliffs, and alpine ridges, about 9,000 to 13,000 feet.",
     "why": "The signature songbird of Yosemite’s highest summits.",
     "know": "Chestnut-brown finch washed with pink on wings, rump, and tail, plus a black forehead and gray cap.",
     "ours": "Our count: 1% of counts, mostly 9,700 to 10,700 feet. Few counts reach its heights.",
     "facts": [
      [
       "Gray-crowned rosy-finches likely nest at higher elevations than any other North American bird.",
       "",
       "clrosyfinch"
      ],
      [
       "Gray-crowned rosy-finches are remarkably bold and often let hikers approach closely.",
       "",
       "clrosyfinch"
      ],
      [
       "Grinnell and Storer called the gray-crowned rosy-finch “the most typically alpine of all Californian birds.”",
       "In the 1910s, they encountered it solely along the Sierra Nevada crest and its highest spurs.",
       "gsrosyfinch"
      ]
     ]
    },
    {
     "n": "White-tailed Ptarmigan",
     "s": "Lagopus leucura",
     "t": "V",
     "st": "Introduced. Rated extremely vulnerable to climate change.",
     "where": "Alpine tundra, about 10,000 to 12,000 feet.",
     "why": "A frequent visitor curiosity and a clear reminder that not every mountain species is native.",
     "know": "Pure snow white in winter and mottled twig brown in summer, with densely feathered feet.",
     "ours": "Our counts recorded it only 3 times.",
     "facts": [
      [
       "White-tailed ptarmigan are not native to the Sierra Nevada.",
       "California’s wildlife agency released 72 birds in Mono County in 1971 and 1972.",
       "ptarcbd"
      ],
      [
       "White-tailed ptarmigan released in the Sierra Nevada in the 1970s expanded about 50 miles north and 70 miles south within 18 years.",
       "",
       "frederick92"
      ],
      [
       "The white-tailed ptarmigan is the only North American bird that spends its entire life in the alpine zone.",
       "",
       "clptarmigan"
      ],
      [
       "White-tailed ptarmigan molt from twig brown in summer to pure snow white in winter.",
       "Feathered feet act like snowshoes, and the birds roost in snowbanks.",
       "clptarmigan"
      ]
     ]
    },
    {
     "n": "Pine Grosbeak",
     "s": "Pinicola enucleator",
     "t": "S",
     "st": "Climate-vulnerable.",
     "where": "Subalpine pine forests and meadow edges, about 7,000 to 10,000 feet.",
     "why": "A sought-after Sierra Nevada specialty of high-elevation forests.",
     "know": "Large, plump finch with a stubby bill; males are pinkish red, females warm yellow-gray.",
     "ours": "Our count: 1% of counts, mostly 8,800 to 10,200 feet.",
     "facts": [
      [
       "California’s pine grosbeaks rank among the smallest members of their species.",
       "",
       "clpinegros"
      ]
     ]
    },
    {
     "n": "Mountain White-crowned Sparrow",
     "s": "Zonotrichia leucophrys oriantha",
     "t": "HV",
     "st": "No special status.",
     "where": "High meadows with willows, about 8,000 to 11,000 feet.",
     "why": "The voice of Yosemite’s high meadows and a classic subject in bird-song learning research.",
     "know": "Crisp black-and-white striped crown, pale bill, and clean gray breast.",
     "ours": "Our count: 7% of counts, mostly 9,000 to 10,700 feet.",
     "facts": [
      [
       "Young white-crowned sparrows learn the songs of their home neighborhood, creating distinct local “dialects.”",
       "",
       "clwcsparrow"
      ],
      [
       "At Tioga Pass, juvenile white-crowned sparrows arriving from outside the area show up after local adults have nearly finished singing.",
       "As a result, newcomers have little opportunity to learn the Tioga Pass song dialect.",
       "wcsong"
      ],
      [
       "Researchers once tracked a white-crowned sparrow flying 300 miles in a single night.",
       "",
       "clwcsparrow"
      ]
     ]
    },
    {
     "n": "Mountain Bluebird",
     "s": "Sialia currucoides",
     "t": "V",
     "st": "No special status.",
     "where": "High meadows, about 8,000 to 11,000 feet.",
     "why": "A vivid high-meadow favorite.",
     "know": "Adult male is unmistakable sky blue from head to tail.",
     "ours": "Our count: 2% of counts, mostly 7,600 to 10,400 feet.",
     "facts": [
      [
       "Mountain bluebirds hover above meadows like miniature kestrels before dropping onto insects.",
       "",
       "clmtbluebird"
      ],
      [
       "A female mountain bluebird chooses her mate largely based on the quality of the nest cavity he offers.",
       "",
       "clmtbluebird"
      ]
     ]
    },
    {
     "n": "American Pipit",
     "s": "Anthus rubescens",
     "t": "V",
     "st": "Climate-vulnerable.",
     "where": "Alpine meadows and rocky tundra, about 10,000 to 12,000 feet in summer.",
     "why": "A lively ground-walking songbird of alpine meadows.",
     "know": "Slender brown bird that walks briskly while nodding its head and pumping its tail.",
     "facts": [
      [
       "American pipits walk steadily across open ground, nodding their heads and wagging their tails up and down.",
       "That constant motion earned pipits the old nickname “wag-tails.”",
       "gsbook"
      ],
      [
       "Grinnell and Storer knew the American pipit only as a fall and winter visitor, yet Yosemite’s checklist now records it as a nesting species.",
       "During their 1910s survey, they saw pipits only in the foothills during winter and near the crest in fall.",
       "birdlist gsbook"
      ]
     ]
    }
   ]
  },
  {
   "g": "Conifer forest",
   "cards": [
    {
     "n": "Mountain Chickadee",
     "s": "Poecile gambeli",
     "t": "KV",
     "st": "No special status.",
     "where": "Conifer forests, about 2,000 to 10,000 feet.",
     "why": "One of Yosemite’s most abundant birds and a resilient winter survivor renowned for its spatial memory.",
     "know": "Black cap and throat accented by a crisp white stripe over the eye; calls “chick-a-dee-dee.”",
     "ours": "Our count: 45% of counts, mostly 5,500 to 10,100 feet.",
     "facts": [
      [
       "Mountain chickadees appear in nearly half of all bird listening counts across Yosemite.",
       "They turned up in 45 of every 100 counts from 2011 to 2024 in this project’s unpublished analysis.",
       "birdlog"
      ],
      [
       "Mountain chickadees often hang upside down from outer conifer twigs to glean insects and seeds.",
       "",
       "gsbook"
      ]
     ]
    },
    {
     "n": "Steller’s Jay",
     "s": "Cyanocitta stelleri",
     "t": "V",
     "st": "No special status.",
     "where": "Conifer forests and oak woodlands, about 2,000 to 9,000 feet.",
     "why": "The bold, crested jay nearly every visitor encounters.",
     "know": "Large deep-blue jay with a charcoal-black head and tall pointed crest.",
     "ours": "Our count: 33% of counts, mostly 4,000 to 9,300 feet.",
     "facts": [
      [
       "On the floor of Yosemite Valley, Steller’s jays appear in about 6 of every 10 bird counts.",
       "This figure comes from this project’s unpublished analysis.",
       "birdlog"
      ]
     ]
    },
    {
     "n": "White-headed Woodpecker",
     "s": "Dryobates albolarvatus",
     "t": "K",
     "st": "No special status.",
     "where": "Pine forests, about 4,000 to 7,000 feet.",
     "why": "A striking western pine-forest specialist that visitors spot immediately.",
     "know": "Solid black body contrasted with a bright white head and white wing patches.",
     "ours": "Our count: 10% of counts, mostly 4,000 to 8,200 feet.",
     "facts": [
      [
       "At Yosemite’s bird-banding stations, adult white-headed woodpeckers posted the highest year-to-year survival rate of any species studied.",
       "About 88 in 100 adults survived each year from 1993 to 2010, according to a report that was not peer reviewed.",
       "maps2012"
      ]
     ]
    },
    {
     "n": "Black-backed Woodpecker",
     "s": "Picoides arcticus",
     "t": "KH",
     "st": "California declined to list it in 2013.",
     "where": "Conifer forests, especially recent burns, about 7,000 to 9,000 feet.",
     "why": "Specializes in freshly burned forests, revealing how wildfire creates essential habitat.",
     "know": "Jet-black back and barred flanks; male displays a bright yellow crown patch.",
     "ours": "Our count: 1% of counts.",
     "facts": [
      [
       "The black-backed woodpecker specializes in conifer forests burned one to eight years earlier.",
       "Its jet-black back blends seamlessly against charred tree trunks.",
       "clbbwp"
      ],
      [
       "Black-backed woodpeckers have three toes on each foot rather than the usual four.",
       "",
       "clbbwp"
      ],
      [
       "In 2013, California decided not to list the black-backed woodpecker as threatened or endangered.",
       "",
       "bbwocesa"
      ]
     ]
    },
    {
     "n": "Williamson’s Sapsucker",
     "s": "Sphyrapicus thyroideus",
     "t": "V",
     "st": "No special status.",
     "where": "High conifer forests, about 6,000 to 9,000 feet.",
     "why": "A high-forest woodpecker whose males and females look so different that early naturalists mistook them for two species.",
     "know": "Male is glossy black with a white rump, bold white wing patch, and red throat; female is finely barred with a brown head.",
     "ours": "Our count: 5% of counts, mostly 7,200 to 9,800 feet.",
     "facts": []
    },
    {
     "n": "Red-breasted Sapsucker",
     "s": "Sphyrapicus ruber",
     "t": "K",
     "st": "No special status.",
     "where": "Aspen, willow, oak, and conifer woodlands, about 2,000 to 8,000 feet.",
     "why": "Its neat rows of sap wells nourish a wide community of forest wildlife.",
     "know": "Entire head and breast glowing crimson red, with a black back speckled white.",
     "ours": "Our count: 4% of counts.",
     "facts": [
      [
       "Sap wells drilled by red-breasted sapsuckers provide a food source for many other forest animals.",
       "Hummingbirds, insects, and mammals regularly visit the wells to feed.",
       "clsapsucker"
      ]
     ]
    },
    {
     "n": "Pileated Woodpecker",
     "s": "Dryocopus pileatus",
     "t": "KV",
     "st": "No special status.",
     "where": "Mature conifer and oak forests, about 4,000 to 7,000 feet.",
     "why": "Yosemite’s largest woodpecker, excavating roomy tree cavities later used by other wildlife.",
     "know": "Crow-sized black woodpecker with bold white neck stripes and a flaming red crest.",
     "ours": "Our count: 6% of counts.",
     "facts": [
      [
       "The pileated woodpecker approaches the size of a crow.",
       "Crisp white stripes sweep down its black neck beneath a flaming red crest.",
       "pileated"
      ]
     ]
    },
    {
     "n": "Sooty Grouse",
     "s": "Dendragapus fuliginosus",
     "t": "V",
     "st": "No special status.",
     "where": "Conifer forests, brush, and meadow edges, about 4,000 to 8,000 feet.",
     "why": "A large forest grouse far more often heard booming from treetops than seen.",
     "know": "Dark, chicken-sized bird; displaying males reveal orange eye combs and yellow-orange neck sacs.",
     "ours": "Our count: 2% of counts, mostly 6,000 to 9,800 feet.",
     "facts": [
      [
       "A male sooty grouse hoots from high inside dense conifer canopies, making him notoriously difficult to spot.",
       "",
       "clsooty"
      ],
      [
       "Ornithologists formerly grouped the sooty grouse and dusky grouse together as one species, the blue grouse.",
       "",
       "clsooty"
      ],
      [
       "The sooty grouse ranks as the third-largest grouse species in North America.",
       "",
       "clsooty"
      ]
     ]
    },
    {
     "n": "Cassin’s Finch",
     "s": "Haemorhous cassinii",
     "t": "V",
     "st": "No special status. Increased on park counts from 2011 to 2019.",
     "where": "Conifer forests and meadow edges, about 4,000 to 11,000 feet.",
     "why": "A spirited western mountain finch of upper-elevation forests.",
     "know": "Male displays a bright crimson, slightly peaked crown.",
     "ours": "Our count: 21% of counts, mostly 6,200 to 10,300 feet.",
     "facts": [
      [
       "A male Cassin’s finch derives his bright red crown color from pigments in his diet.",
       "",
       "clcassinfinch"
      ],
      [
       "Cassin’s finches seek out salt and gather at natural mineral deposits.",
       "",
       "clcassinfinch"
      ],
      [
       "Cassin’s finches weave imitations of other birds’ calls into their rollicking songs.",
       "",
       "clcassinfinch"
      ]
     ]
    },
    {
     "n": "Hermit Warbler",
     "s": "Setophaga occidentalis",
     "t": "",
     "st": "No special status.",
     "where": "Tall conifer forests, about 4,000 to 7,000 feet.",
     "why": "A Pacific Coast warbler that spends summer high in tall conifer canopies.",
     "know": "Bright golden face and a buzzy, rising song delivered from treetops.",
     "ours": "Our count: 17% of counts, mostly 4,000 to 6,800 feet.",
     "facts": [
      [
       "Hermit warblers forage high in tall conifers, frequently 80 to 100 feet above the forest floor.",
       "Visitors are far more likely to hear their buzzy, rising song than spot them overhead.",
       "clhermitwarb"
      ],
      [
       "Hermit warblers overwinter in pine and oak forests from Mexico to Honduras.",
       "",
       "clhermitwarb"
      ]
     ]
    },
    {
     "n": "Golden-crowned Kinglet",
     "s": "Regulus satrapa",
     "t": "",
     "st": "No special status.",
     "where": "Dense conifer forests, about 4,000 to 8,000 feet.",
     "why": "A remarkably hardy winter resident and the clearest recent decline in this project’s counts.",
     "know": "Barely larger than a hummingbird, wearing a bright yellow crown stripe bordered by black.",
     "ours": "Our count: 15% of counts, mostly 4,000 to 9,200 feet.",
     "facts": [
      [
       "Barely larger than a hummingbird, the golden-crowned kinglet can endure winter temperatures below minus 40 degrees.",
       "Those extremes occur in the coldest northern reaches of its range.",
       "clgckinglet"
      ],
      [
       "Yosemite’s record Christmas Bird Count tally for golden-crowned kinglets reached 483 birds in 1953.",
       "",
       "cbc"
      ],
      [
       "Young golden-crowned kinglets fledge about three weeks earlier at lower mountain elevations than in the high country.",
       "Banders first captured juveniles around June 28 at about 4,600 feet and around July 23 at about 7,900 feet.",
       "saracco"
      ]
     ]
    },
    {
     "n": "Hermit Thrush",
     "s": "Catharus guttatus",
     "t": "V",
     "st": "No special status.",
     "where": "Conifer forests and brush, about 2,000 to 10,000 feet.",
     "why": "Delivers the haunting, flute-like evening melody of Yosemite’s mountain forests.",
     "know": "Brown back, contrasting reddish tail, and spotted breast; habitually flicks its wings.",
     "ours": "Our count: 17% of counts, mostly 6,500 to 10,000 feet.",
     "facts": [
      [
       "A contrasting reddish tail and quick wing flicks identify the hermit thrush.",
       "It also cocks its tail upward and slowly lowers it.",
       "clhermitthrush gsbook"
      ],
      [
       "The hermit thrush sings a clear, ethereal song resembling a flute.",
       "",
       "clhermitthrush"
      ]
     ]
    },
    {
     "n": "Townsend’s Solitaire",
     "s": "Myadestes townsendi",
     "t": "V",
     "st": "No special status. Increased on park counts from 2011 to 2019.",
     "where": "Open conifer forests, about 5,000 to 10,000 feet.",
     "why": "A year-round mountain singer closely tied to juniper berries in winter.",
     "know": "Slender gray thrush with a crisp white eye-ring and buffy wing patch.",
     "ours": "Our count: 9% of counts, mostly 5,000 to 9,800 feet.",
     "facts": [
      [
       "A single Townsend’s solitaire may consume 42,000 to 84,000 juniper berries over one winter.",
       "That range is an estimate.",
       "clsolitaire"
      ],
      [
       "Townsend’s solitaires sing in every season of the year.",
       "",
       "clsolitaire"
      ],
      [
       "Over the past century, Sierra Nevada Townsend’s solitaires shifted their ranges to stay within their preferred temperatures.",
       "Scientists reached this conclusion by comparing early 1900s surveys with modern resurveys, including in Yosemite.",
       "tingley09"
      ]
     ]
    },
    {
     "n": "Dark-eyed Junco",
     "s": "Junco hyemalis",
     "t": "KV",
     "st": "No special status. Sources disagree on its population trend (see notes).",
     "where": "Forests and meadow edges, about 2,000 to 10,000 feet.",
     "why": "The most frequently recorded bird across Yosemite’s listening counts.",
     "know": "Dark hood, pale pink bill, and bright white outer tail feathers that flash in flight.",
     "ours": "Our count: 54% of counts, mostly 4,100 to 10,100 feet.",
     "facts": [
      [
       "The dark-eyed junco is the most frequently recorded bird on Yosemite’s listening counts.",
       "It appeared in 54 of every 100 counts from 2011 to 2024 in this project’s unpublished analysis.",
       "birdlog"
      ]
     ]
    },
    {
     "n": "Western Tanager",
     "s": "Piranga ludoviciana",
     "t": "V",
     "st": "No special status.",
     "where": "Conifer and streamside forests, about 2,000 to 8,000 feet.",
     "why": "The most vivid splash of color in Yosemite’s summer canopy.",
     "know": "Male glows bright yellow with a flame-orange head and black wings and tail; female is softer yellow-green.",
     "ours": "Our count: 29% of counts, mostly 4,000 to 8,700 feet.",
     "facts": [
      [
       "In Yosemite Valley, western tanagers appear in nearly half of all bird listening counts.",
       "This figure comes from this project’s unpublished analysis.",
       "birdlog"
      ]
     ]
    },
    {
     "n": "Red-breasted Nuthatch",
     "s": "Sitta canadensis",
     "t": "V",
     "st": "No special status.",
     "where": "Conifer forests, about 2,000 to 8,000 feet.",
     "why": "Common, vocal, and famous for its sticky nest-defense strategy.",
     "know": "Compact nuthatch with a bold black-and-white striped face, rusty belly, and short tail.",
     "ours": "Our count: 31% of counts, mostly 4,300 to 9,400 feet.",
     "facts": [
      [
       "Red-breasted nuthatches smear sticky conifer resin around their nest cavity entrance to deter predators.",
       "To stay clean, the bird dives straight through the opening without brushing the rim.",
       "clrbnuthatch"
      ],
      [
       "The red-breasted nuthatch’s nasal call sounds like a tiny tin horn.",
       "Birders transcribe it as “yank, yank.”",
       "clrbnuthatch"
      ]
     ]
    },
    {
     "n": "Brown Creeper",
     "s": "Certhia americana",
     "t": "V",
     "st": "No special status.",
     "where": "Conifer forests, about 4,000 to 10,000 feet.",
     "why": "An abundant bark-foraging songbird easily overlooked against tree trunks.",
     "know": "Small, bark-patterned brown-and-white bird with a thin curved bill that spirals upward on tree trunks.",
     "ours": "Our count: 21% of counts, mostly 4,000 to 9,700 feet.",
     "facts": [
      [
       "Brown creepers spiral up tree trunks hunting insects and tuck hammock-like nests behind loose flakes of bark.",
       "",
       "clcreeper"
      ],
      [
       "Eating a single spider gives a brown creeper enough energy to climb about 200 feet up a tree trunk.",
       "",
       "clcreeper"
      ]
     ]
    },
    {
     "n": "Flammulated Owl",
     "s": "Psiloscops flammeolus",
     "t": "",
     "st": "No special status.",
     "why": "A tiny nocturnal summer owl heard far more often than seen.",
     "know": "Miniature reddish-brown owl no bigger than a small juice can, giving a soft, low hoot.",
     "facts": [
      [
       "Roughly the size of a small juice can, the flammulated owl feeds almost entirely on insects.",
       "",
       "clflammulated"
      ],
      [
       "Flammulated owls migrate south to winter in Mexico and Central America.",
       "",
       "clflammulated"
      ]
     ]
    },
    {
     "n": "Northern Pygmy-Owl",
     "s": "Glaucidium gnoma",
     "t": "V",
     "st": "No special status.",
     "why": "A fierce daytime-hunting owl that triggers noisy mobbing from songbirds.",
     "know": "Tiny, long-tailed owl giving a steady, repeated whistle-like toot.",
     "facts": [
      [
       "Northern pygmy-owls carry two dark “eyespots” on the back of the neck that resemble a second pair of eyes.",
       "",
       "clpygmy"
      ],
      [
       "Because northern pygmy-owls hunt in daylight, small songbirds frequently flock together to scold and mob them.",
       "",
       "clpygmy"
      ]
     ]
    }
   ]
  },
  {
   "g": "Oaks, brush, cliffs, and water",
   "cards": [
    {
     "n": "Acorn Woodpecker",
     "s": "Melanerpes formicivorus",
     "t": "KV",
     "st": "No special status.",
     "where": "Oak and pine woodlands, about 2,000 to 5,000 feet.",
     "why": "A keystone species of Yosemite’s oak woodlands.",
     "know": "Bold clown-like black, white, and red face; flashes three white patches in flight, one on each wing and one on the rump.",
     "ours": "Our count: 6% of counts.",
     "page": "oak",
     "facts": []
    },
    {
     "n": "Band-tailed Pigeon",
     "s": "Patagioenas fasciata",
     "t": "H",
     "st": "No special status.",
     "where": "Oak and pine forests, about 2,000 to 7,000 feet.",
     "why": "Once gathered in immense flocks to feast on Yosemite’s acorn crops.",
     "know": "Large blue-gray pigeon with a crisp white neck crescent, black-tipped yellow bill, and slow, deep coo.",
     "ours": "Our count: 1% of counts.",
     "facts": [
      [
       "Band-tailed pigeons once descended on the Yosemite region in flocks of about 2,000 birds.",
       "C. W. Baker recounted a flock of that size to Grinnell and Storer some years before 1915.",
       "gspigeon"
      ],
      [
       "Grinnell and Storer concluded that foothill hunting had reduced band-tailed pigeon numbers.",
       "Poisoned grain set out for ground squirrels also killed pigeons in Yosemite Valley.",
       "gspigeon"
      ],
      [
       "One band-tailed pigeon held 13 California black oak acorns in its crop.",
       "Acorns formed the species’ primary food source.",
       "gspigeon"
      ],
      [
       "Yosemite’s record Christmas Bird Count tally for band-tailed pigeons reached 1,100 birds in 1971.",
       "",
       "cbc"
      ]
     ]
    },
    {
     "n": "Mountain Quail",
     "s": "Oreortyx pictus",
     "t": "V",
     "st": "No special status.",
     "where": "Brushfields and meadow edges, about 3,000 to 8,000 feet.",
     "why": "A handsome western mountain quail of chaparral and open conifer stands.",
     "know": "Long, straight head plume, rich chestnut throat, and a loud ringing whistle.",
     "ours": "Our count: 24% of counts, mostly 4,600 to 8,600 feet.",
     "facts": [
      [
       "Mountain quail numbers increased across Yosemite’s bird counts from 2011 to 2019.",
       "",
       "sientrends"
      ]
     ]
    },
    {
     "n": "Black-headed Grosbeak",
     "s": "Pheucticus melanocephalus",
     "t": "K",
     "st": "No special status.",
     "where": "Oak and streamside woodlands, about 2,000 to 6,000 feet.",
     "why": "The richest, most persistent summer songster of Yosemite Valley.",
     "know": "Heavy conical bill; male is patterned in black, white, and cinnamon, while the female is streaked brown.",
     "ours": "Our count: 19% of all counts and 77% of Yosemite Valley counts.",
     "facts": [
      [
       "The black-headed grosbeak is the most frequently recorded bird on the floor of Yosemite Valley.",
       "It appeared in 305 of 396 listening counts there from 2011 to 2024 in this project’s unpublished analysis.",
       "birdlog"
      ]
     ]
    },
    {
     "n": "Lazuli Bunting",
     "s": "Passerina amoena",
     "t": "",
     "st": "No special status.",
     "where": "Brushfields, meadows, and riverbanks, about 2,000 to 7,000 feet.",
     "why": "Colonizes burned slopes rapidly and has tracked shifting climate conditions for a century.",
     "know": "Adult male is vivid turquoise blue with a cinnamon-orange breast; female is plain grayish brown.",
     "ours": "Our count: 4% of counts, mostly 4,100 to 6,800 feet.",
     "facts": [
      [
       "Over the past century, Sierra Nevada lazuli buntings shifted toward cooler, wetter habitats.",
       "That range shift kept them closely aligned with their preferred temperature and rainfall.",
       "tingley09"
      ]
     ]
    },
    {
     "n": "Green-tailed Towhee",
     "s": "Pipilo chlorurus",
     "t": "",
     "st": "No special status.",
     "where": "Montane brushfields, about 5,000 to 8,000 feet.",
     "why": "A lively shrubland sparrow known for a clever distraction display.",
     "know": "Olive-green wings and tail, rusty crown, bright white throat, and a cat-like rising “mew.”",
     "ours": "Our count: 7% of counts, mostly 5,900 to 9,100 feet.",
     "facts": [
      [
       "A female green-tailed towhee may slip quietly off her nest and scurry along the ground with her tail held upright.",
       "This rodent-like sprint mimics a chipmunk and draws predators away from the nest.",
       "cltowhee"
      ],
      [
       "Green-tailed towhees occasionally line their nests with porcupine hair.",
       "",
       "cltowhee"
      ]
     ]
    },
    {
     "n": "Fox Sparrow",
     "s": "Passerella iliaca",
     "t": "",
     "st": "No special status.",
     "where": "Montane brushfields, about 5,000 to 8,000 feet.",
     "why": "A loud, clear singer ringing out across sunlit brush slopes.",
     "know": "Large, sturdy sparrow with bold dark streaks and chevrons across a pale breast.",
     "ours": "Our count: 18% of counts, mostly 5,900 to 9,100 feet.",
     "facts": [
      [
       "Fox sparrows forage by kicking backward with both feet simultaneously through leaf litter beneath shrubs.",
       "",
       "clfox"
      ]
     ]
    },
    {
     "n": "Canyon Wren",
     "s": "Catherpes mexicanus",
     "t": "V",
     "st": "No special status.",
     "where": "Granite cliffs and canyons, about 2,000 to 5,000 feet.",
     "why": "Sings one of the most unforgettable echoes in Yosemite’s granite canyons.",
     "know": "Warm cinnamon body, crisp white throat, and a cascading downward scale of clear whistles.",
     "ours": "Our count: 3% of counts.",
     "facts": [
      [
       "The canyon wren’s signature song tumbles down canyon walls as a cascade of descending whistles.",
       "",
       "clcanyonwren"
      ],
      [
       "Canyon wrens are not known to drink free water, getting moisture from their insect prey.",
       "",
       "clcanyonwren"
      ]
     ]
    },
    {
     "n": "Rock Wren",
     "s": "Salpinctes obsoletus",
     "t": "",
     "st": "No special status.",
     "where": "Rocky slopes and talus, about 8,000 to 12,000 feet.",
     "why": "An energetic sprite of talus slopes and high-country granite.",
     "know": "Pale gray-brown wren that bobs upright on boulders while repeating short, burry musical phrases.",
     "ours": "Our count: 3% of counts, mostly 4,500 to 10,300 feet.",
     "facts": [
      [
       "Rock wrens probe narrow rock crevices with slender bills to catch insects and spiders.",
       "",
       "clrockwren"
      ]
     ]
    },
    {
     "n": "White-throated Swift",
     "s": "Aeronautes saxatalis",
     "t": "V",
     "st": "No special status.",
     "where": "Cliffs and open skies, about 2,000 to 8,000 feet.",
     "why": "The dazzling cliff-dwelling acrobat easily watched from Yosemite Valley.",
     "know": "Crisp black-and-white plumage with narrow, crescent-shaped wings and blistering flight speed.",
     "ours": "Our count: 4% of counts.",
     "facts": []
    },
    {
     "n": "Violet-green Swallow",
     "s": "Tachycineta thalassina",
     "t": "V",
     "st": "No special status.",
     "where": "Cliffs, lakes, rivers, and meadows, about 2,000 to 9,000 feet.",
     "why": "A graceful aerial insect-hunter gliding over meadows and river bends.",
     "know": "Bright white cheeks curving above the eye and white flank patches flanking the rump.",
     "facts": [
      [
       "White cheeks and a pair of white patches bordering the rump identify the violet-green swallow in flight.",
       "",
       "clvgswallow"
      ],
      [
       "Observers have clocked a violet-green swallow flying at 28 miles per hour.",
       "",
       "clvgswallow"
      ]
     ]
    },
    {
     "n": "American Dipper",
     "s": "Cinclus mexicanus",
     "t": "KV",
     "st": "Climate-vulnerable.",
     "where": "Swift rivers and mountain lakeshores, about 2,000 to 10,000 feet.",
     "why": "A keystone indicator of cold, clean, fast-flowing mountain rivers.",
     "know": "Plump, slate-gray songbird with a stubby tail that bobs briskly on midstream boulders.",
     "page": "dipper",
     "facts": []
    },
    {
     "n": "Spotted Sandpiper",
     "s": "Actitis macularius",
     "t": "",
     "st": "Climate-vulnerable.",
     "where": "Riverbanks and lakeshores, about 2,000 to 11,000 feet.",
     "why": "A mountain shorebird famous for reversing traditional nesting roles.",
     "know": "Continuously teeters its rear end up and down as it patrols the shoreline.",
     "ours": "Our count: 1% of counts.",
     "facts": [
      [
       "Among spotted sandpipers, females arrive first, defend breeding territories, and may mate with up to four males.",
       "Males handle most of the incubation and chick rearing.",
       "clsandpiper"
      ],
      [
       "Spotted sandpipers bob and teeter constantly as they walk along shorelines.",
       "",
       "clsandpiper"
      ]
     ]
    },
    {
     "n": "Common Merganser",
     "s": "Mergus merganser",
     "t": "V",
     "st": "Climate-vulnerable.",
     "where": "Rivers and lakes, about 2,000 to 7,000 feet.",
     "why": "The fish-eating duck visitors spot most often along Yosemite’s rivers.",
     "know": "Slender red bill; male is crisp white with a glossy dark green head, while the female is gray with a shaggy cinnamon head.",
     "facts": [
      [
       "A female common merganser guides her string of ducklings downstream from one calm river eddy to the next.",
       "",
       "clmerganser"
      ],
      [
       "Saw-toothed serrations line the common merganser’s slender red bill to grip slippery fish.",
       "",
       "clmerganser"
      ]
     ]
    },
    {
     "n": "Belted Kingfisher",
     "s": "Megaceryle alcyon",
     "t": "V",
     "st": "No special status.",
     "where": "Rivers and lakes, about 2,000 to 9,000 feet.",
     "why": "A patrolling river fisher announced by an unmistakable mechanical rattle.",
     "know": "Oversized head topped by a shaggy blue-gray crest and a loud rattling flight call.",
     "facts": [
      [
       "Among belted kingfishers, females are more brightly marked than males, wearing a rusty chestnut belly band below their blue breast band.",
       "",
       "clkingfisher"
      ],
      [
       "A belted kingfisher pair excavates its nest tunnel 1 to 8 feet deep into a steep earthen riverbank.",
       "",
       "clkingfisher"
      ]
     ]
    }
   ]
  },
  {
   "g": "Birds that tell of change",
   "cards": [
    {
     "n": "Common Raven",
     "s": "Corvus corax",
     "t": "VH",
     "st": "No special status.",
     "where": "Cliffs, meadows, and developed areas, about 2,000 to 10,000 feet.",
     "why": "Nearly absent from Yosemite a century ago, now a bold year-round presence in busy visitor areas.",
     "know": "Large, all-black corvid with a heavy bill, wedge-shaped tail, and deep gurgling croak.",
     "ours": "Our count: 6% of all counts and 27% of Yosemite Valley counts.",
     "facts": [
      [
       "Yosemite’s common ravens concentrate near human activity, especially in Yosemite Valley.",
       "They have resided in the park year-round since the 1960s, growing steadily in number.",
       "brook13"
      ],
      [
       "Common ravens in Yosemite synchronize their foraging with visitor mealtimes.",
       "During winter ski season, they also gather at Badger Pass.",
       "brook13"
      ],
      [
       "Common ravens rank among the most intelligent birds on Earth.",
       "A Wyoming study showed that during hunting season ravens fly toward the sound of gunshots to find carcasses while ignoring other loud noises.",
       "clraven"
      ]
     ]
    },
    {
     "n": "Brown-headed Cowbird",
     "s": "Molothrus ater",
     "t": "K",
     "st": "No special status.",
     "where": "Meadows, woodlands, and developed areas, about 2,000 to 10,000 feet.",
     "why": "A brood parasite that arrived in Yosemite Valley in the 1930s, laying its eggs in other songbirds’ nests.",
     "know": "Adult male is glossy black with a warm coffee-brown head.",
     "ours": "Our count: 2% of all counts and 16% of Yosemite Valley counts.",
     "facts": [
      [
       "The first brown-headed cowbird documented in Yosemite Valley appeared in May 1934.",
       "Observers spotted a male on May 14, and by May 23 a cowbird egg turned up in a Cassin’s vireo nest.",
       "nncowbird34"
      ],
      [
       "Grinnell and Storer’s 1915 to 1920 surveys found brown-headed cowbirds only in the western foothills and near Mono Lake.",
       "",
       "gscowbird"
      ],
      [
       "Brown-headed cowbirds build no nests of their own, leaving their eggs for other songbirds to raise.",
       "More than 220 bird species have served as hosts.",
       "clcowbird"
      ],
      [
       "A single female brown-headed cowbird can lay more than three dozen eggs in one summer.",
       "",
       "clcowbird"
      ]
     ]
    },
    {
     "n": "Swainson’s Thrush",
     "s": "Catharus ustulatus",
     "t": "H",
     "st": "Climate-vulnerable.",
     "where": "Streamside willows and riparian woodlands, about 2,000 to 5,000 feet.",
     "why": "A melodious Yosemite Valley songbird that has nearly vanished as a local nester.",
     "know": "Warm buffy “spectacles” encircling the eyes and a flute-like song that spirals upward.",
     "ours": "Our counts have no record of it on the floor of Yosemite Valley.",
     "facts": [
      [
       "Swainson’s thrushes once nested along the floor of Yosemite Valley.",
       "In the 1910s, Grinnell and Storer recorded them nesting only there and near Bower Cave, finding two nests on June 28, 1915.",
       "gsthrush"
      ],
      [
       "Swainson’s thrushes have nearly ceased nesting in Yosemite Valley.",
       "A 2003 and 2004 resurvey reported the species absent or nearly absent as a Yosemite Valley nester.",
       "mvz"
      ]
     ]
    }
   ]
  },
  {
   "g": "Common songbirds",
   "cards": [
    {
     "n": "Yellow-rumped Warbler",
     "s": "Setophaga coronata",
     "t": "K",
     "st": "No special status.",
     "where": "Conifer forest.",
     "why": "One of the most common birds in the park.",
     "know": "In spring, yellow, charcoal gray, black and white. In other seasons, streaky brown with some yellow.",
     "ours": "Our count: 46% of counts, mostly 4,300 to 10,000 feet.",
     "facts": [
      [
       "The Yellow-rumped Warbler is the second most often recorded bird on Yosemite’s counts, after the junco.",
       "It was in 46 of every 100 counts from 2011 to 2024. This is our own result and it is not published.",
       "birdlog"
      ],
      [
       "The Yellow-rumped Warbler eats in many ways, catching insects in the air and turning to berries in fall.",
       "",
       "clyrwarbler"
      ]
     ]
    },
    {
     "n": "Nashville Warbler",
     "s": "Leiothlypis ruficapilla",
     "t": "H",
     "st": "No special status.",
     "where": "Brushy forest and oaks.",
     "why": "A common warbler of the lower and middle forest.",
     "know": "Yellow below, gray hood and a white eye-ring.",
     "ours": "Our count: 20% of counts, mostly 4,100 to 7,600 feet.",
     "facts": [
      [
       "Western Nashville Warblers were once given their own name, the Calaveras Warbler.",
       "They are a little brighter than eastern birds.",
       "clnashville"
      ],
      [
       "Nashville Warblers declined clearly at Yosemite’s banding stations from 1993 to 2010.",
       "This comes from a report that was not peer reviewed.",
       "maps2012"
      ]
     ]
    },
    {
     "n": "MacGillivray’s Warbler",
     "s": "Geothlypis tolmiei",
     "t": "",
     "st": "No special status.",
     "where": "Thickets.",
     "why": "A common warbler of dense brush and streamsides.",
     "know": "The male has a gray hood with a white crescent above and below the eye.",
     "ours": "Our count: 13% of counts, mostly 4,000 to 8,000 feet.",
     "facts": [
      [
       "MacGillivray’s Warblers rose clearly at Yosemite’s banding stations from 1993 to 2010.",
       "This comes from a report that was not peer reviewed.",
       "maps2012"
      ]
     ]
    },
    {
     "n": "Cassin’s Vireo",
     "s": "Vireo cassinii",
     "t": "K",
     "st": "No special status.",
     "where": "Oak and conifer forest.",
     "why": "A common voice of the Valley and lower forest.",
     "know": "Bold white eye-ring and a slow, burry song.",
     "ours": "Our count: 13% of all counts and 40% of Valley counts, mostly 4,000 to 6,800 feet.",
     "facts": [
      [
       "Cassin’s Vireo sings a loud, burry song while it works slowly through the trees.",
       "",
       "clcassinsvireo"
      ],
      [
       "Cassin’s Vireo is in 4 of every 10 bird counts on the floor of Yosemite Valley.",
       "This is our own result and it is not published.",
       "birdlog"
      ]
     ]
    },
    {
     "n": "Western Warbling-Vireo",
     "s": "Vireo swainsoni",
     "t": "",
     "st": "No special status.",
     "where": "Leafy trees, above all along water.",
     "why": "A common singer of streamside and leafy forest.",
     "know": "Plain, with a pale line over the eye and a long, rich, rolling song.",
     "ours": "Our count: 12% of counts, mostly 4,000 to 8,900 feet.",
     "facts": [
      [
       "The warbling vireo of the West is now a species of its own, the Western Warbling-Vireo.",
       "Scientists split the old Warbling Vireo in two in 2025.",
       "clwarblingvireo"
      ],
      [
       "Warbling vireos declined clearly at Yosemite’s banding stations from 1993 to 2010.",
       "This comes from a report that was not peer reviewed.",
       "maps2012"
      ]
     ]
    },
    {
     "n": "Song Sparrow",
     "s": "Melospiza melodia",
     "t": "H",
     "st": "No special status.",
     "where": "Wet meadows and riversides.",
     "why": "A common meadow and riverside bird that did not spend summers in the Valley a century ago.",
     "know": "Russet and gray with bold streaks down a white breast.",
     "ours": "Our count: 35% of Valley counts.",
     "facts": [
      [
       "A century ago Song Sparrows did not spend the summer in Yosemite Valley, and now they are common there.",
       "Grinnell and Storer found them there only in fall and winter. Our own count, not published, had them in 35 of every 100 summer counts in the Valley.",
       "gsbook birdlog"
      ]
     ]
    }
   ]
  },
  {
   "g": "Other birds visitors ask about",
   "cards": [
    {
     "n": "American Robin",
     "s": "Turdus migratorius",
     "t": "V",
     "where": "Meadows and forest, about 2,000 to 10,000 feet.",
     "know": "Warm orange breast and a cheerful, whistled song.",
     "ours": "Our count: 23% of counts and 55% of Valley counts.",
     "facts": [
      [
       "American Robins turn up in more than half of the bird counts on the floor of Yosemite Valley.",
       "This is our own result and it is not published.",
       "birdlog"
      ]
     ]
    },
    {
     "n": "Brewer’s Blackbird",
     "s": "Euphagus cyanocephalus",
     "t": "V",
     "where": "Meadows, water and developed areas, about 2,000 to 10,000 feet.",
     "know": "The male is glossy black with a bright eye.",
     "facts": [
      [
       "Brewer’s Blackbirds can nest together in colonies of up to 100 birds.",
       "",
       "clbrewers"
      ]
     ]
    },
    {
     "n": "Red-winged Blackbird",
     "s": "Agelaius phoeniceus",
     "t": "V",
     "where": "Wet meadows and marshes, about 2,000 to 9,000 feet. The park suggests looking in wet meadows in spring.",
     "know": "The male is black with red-and-yellow shoulders and sings “conk-la-lee.” The female is streaky brown.",
     "facts": [
      [
       "A male Red-winged Blackbird can puff up or hide his red-and-yellow shoulder patches.",
       "",
       "clredwing"
      ],
      [
       "One male Red-winged Blackbird may have up to 15 females nesting on his ground.",
       "",
       "clredwing"
      ]
     ]
    },
    {
     "n": "Calliope Hummingbird",
     "s": "Selasphorus calliope",
     "t": "V",
     "where": "Meadows and brush, about 4,000 to 7,000 feet.",
     "know": "Tiny. The male has thin magenta rays on the throat.",
     "facts": [
      [
       "The Calliope Hummingbird is the smallest bird in the United States, yet it travels about 5,000 miles a year.",
       "",
       "clcalliope"
      ],
      [
       "A Calliope Hummingbird will chase a bird as large as a Red-tailed Hawk.",
       "",
       "clcalliope"
      ]
     ]
    },
    {
     "n": "Anna’s Hummingbird",
     "s": "Calypte anna",
     "t": "V",
     "where": "Brush and meadows, about 2,000 to 8,000 feet.",
     "know": "About the size of a ping-pong ball.",
     "facts": [
      [
       "A male Anna’s Hummingbird climbs as high as 130 feet and dives, ending with a sharp squeak made by his tail.",
       "",
       "clannas"
      ]
     ]
    },
    {
     "n": "Great Blue Heron",
     "s": "Ardea herodias",
     "t": "V",
     "where": "Rivers, lakes and meadows, about 2,000 to 9,000 feet.",
     "know": "Very tall, blue-gray. It flies with its neck tucked in and legs trailing.",
     "facts": [
      [
       "A Great Blue Heron weighs only 5 to 6 pounds, thanks to its hollow bones.",
       "",
       "clheron"
      ],
      [
       "Great Blue Herons hunt gophers in meadows as well as fish in the water.",
       "",
       "clheron"
      ]
     ]
    },
    {
     "n": "Red-tailed Hawk",
     "s": "Buteo jamaicensis",
     "t": "V",
     "know": "Broad wings and a red tail (adults).",
     "facts": [
      [
       "The scream of a Red-tailed Hawk is often dubbed over eagles in films.",
       "",
       "clredtail"
      ]
     ]
    },
    {
     "n": "Great Horned Owl",
     "s": "Bubo virginianus",
     "t": "V",
     "know": "Ear tufts, yellow eyes and a deep hoot.",
     "facts": [
      [
       "It takes about 28 pounds of force to open a Great Horned Owl’s clenched talons.",
       "",
       "clghorned"
      ]
     ]
    },
    {
     "n": "California Scrub-Jay",
     "s": "Aphelocoma californica",
     "t": "V",
     "where": "Brush and oaks, about 2,000 to 4,000 feet.",
     "know": "Blue jay without a crest.",
     "facts": [
      [
       "A California Scrub-Jay checks that no other jay is watching before it hides food.",
       "",
       "clscrubjay"
      ],
      [
       "California Scrub-Jays steal acorns from the stores of Acorn Woodpeckers.",
       "",
       "clscrubjay"
      ],
      [
       "California Scrub-Jays eat ticks off mule deer.",
       "",
       "clscrubjay"
      ]
     ]
    },
    {
     "n": "Wrentit",
     "s": "Chamaea fasciata",
     "t": "",
     "where": "Chaparral, about 2,000 to 7,000 feet.",
     "know": "White eye and a song that speeds up like a bouncing ball.",
     "facts": [
      [
       "A Wrentit rarely goes more than about 1,300 feet from where it hatched, and pairs stay together for life.",
       "",
       "clwrentit"
      ]
     ]
    },
    {
     "n": "Northern Flicker",
     "s": "Colaptes auratus",
     "t": "V",
     "where": "Meadows and woods, about 2,000 to 10,000 feet.",
     "know": "White rump that flashes as it flies away.",
     "ours": "Our count: 14% of counts.",
     "facts": [
      [
       "The Northern Flicker is a woodpecker that eats ants and beetles, catching them with a long barbed tongue.",
       "",
       "clflicker"
      ]
     ]
    },
    {
     "n": "Hairy Woodpecker",
     "s": "Dryobates villosus",
     "t": "",
     "where": "Forest, about 2,000 to 10,000 feet.",
     "know": "Black and white with a long bill and a striped head.",
     "ours": "Our count: 10% of counts.",
     "facts": [
      [
       "Hairy Woodpeckers appeared to double in Yosemite between 2011 and 2019.",
       "This comes from park bird counts.",
       "sientrends"
      ]
     ]
    },
    {
     "n": "Western Wood-Pewee",
     "s": "Contopus sordidulus",
     "t": "",
     "where": "Open forest, about 2,000 to 9,000 feet.",
     "know": "A burry, falling “peeer.”",
     "ours": "Our count: 19% of counts, mostly 4,000 to 8,000 feet.",
     "facts": [
      [
       "The Western Wood-Pewee was one of only two birds found to be declining on Yosemite’s counts from 2011 to 2019.",
       "The other was the Pine Siskin.",
       "sientrends"
      ]
     ]
    },
    {
     "n": "Dusky and Hammond’s Flycatchers",
     "s": "Empidonax oberholseri, Empidonax hammondii",
     "t": "",
     "where": "Dusky in brush and open forest, about 4,000 to 10,000 feet. Hammond’s in conifer forest, about 4,000 to 8,000 feet.",
     "know": "Very alike. The Dusky has shorter wingtips and a sharp “wit” call.",
     "ours": "Our count for Dusky: 29% of counts.",
     "facts": [
      [
       "The Dusky Flycatcher and Hammond’s Flycatcher look almost alike, but the Dusky has shorter wingtips.",
       "",
       "cldusky"
      ],
      [
       "Hammond’s Flycatchers raise far more young high in Yosemite’s mountains than low.",
       "Their success at the highest banding station was about three times that at the lowest station where they nested.",
       "saracco"
      ]
     ]
    },
    {
     "n": "Pine Siskin",
     "s": "Spinus pinus",
     "t": "",
     "where": "High forest and meadows, about 7,000 to 10,000 feet.",
     "know": "Very streaky small finch with yellow flashes in the wings.",
     "ours": "Our count: 9% of counts.",
     "facts": []
    },
    {
     "n": "Wild Turkey",
     "s": "Meleagris gallopavo",
     "t": "V",
     "where": "Oak and pine woods, about 2,000 to 4,000 feet.",
     "facts": [
      [
       "Wild Turkeys are not native to Yosemite.",
       "The park’s bird checklist marks them as introduced.",
       "birdlist"
      ]
     ]
    },
    {
     "n": "California Condor",
     "s": "Gymnogyps californianus",
     "t": "V",
     "st": "Not on the park’s list of birds.",
     "why": "Visitors ask whether condors live here.",
     "know": "A huge dark soaring bird. Most wear large wing tags.",
     "facts": [
      [
       "California condors are not on Yosemite’s bird checklist, but they have been seen again in Sequoia National Park to the south.",
       "Condors were seen at Sequoia in May 2020. They once nested in cavities in giant sequoias there.",
       "seqcondor birdlist"
      ],
      [
       "The California Condor is the largest bird in North America and weighs about twice as much as an eagle.",
       "",
       "clcondor"
      ]
     ]
    }
   ]
  },
  {
   "g": "All birds together",
   "cards": [
    {
     "n": "Birds of the whole park",
     "t": "HK",
     "topic": true,
     "facts": [
      [
       "Yosemite has participated in the Christmas Bird Count since 1932.",
       "On December 21, 2025, counters recorded 2,485 birds representing 66 species.",
       "cbc"
      ],
      [
       "In 1933 park naturalists listed 183 bird species seen in Yosemite; today the list stands at 262.",
       "The 1933 list drew on 12 years of daily observations by Charles and Enid Michael.",
       "nnbirds33 birds"
      ],
      [
       "Several bird species that live in Yosemite Valley today were unknown there a century ago.",
       "A 2003 to 2004 resurvey documented common ravens, song sparrows, brown-headed cowbirds, and Bullock’s orioles.",
       "mvz"
      ],
      [
       "Over the past century, most Sierra Nevada birds shifted their ranges to stay within their preferred climate.",
       "Of 53 species surveyed at 82 sites, including Yosemite, 48 shifted that way.",
       "tingley09"
      ],
      [
       "In Yosemite, many bird species now reach higher elevations than they did a century ago.",
       "Across the Sierra Nevada, however, only about half of all range-edge shifts moved upslope.",
       "tingley12"
      ],
      [
       "From 2011 to 2019, Yosemite’s bird surveys showed 20 clear upward trends and 2 downward trends.",
       "The two declining species were the western wood-pewee and the pine siskin.",
       "sientrends"
      ],
      [
       "At Yosemite’s banding stations from 1993 to 2010, six bird species clearly increased and six clearly declined.",
       "These findings come from a report that was not peer reviewed.",
       "maps2012"
      ],
      [
       "Scientists rated 17 of the 168 bird species that nest in the Sierra Nevada as vulnerable to climate change.",
       "Only the white-tailed ptarmigan, an introduced species, was rated extremely vulnerable.",
       "siegel14 sienbirds"
      ]
     ]
    }
   ]
  }
 ]
};
