// The species cards of the “Birds” page. Each card: name n, scientific name s, tags t (K key, P at risk, S Sierra,
// H history, V visitors ask), status st, where, why it matters, how to know it, our own counts, a full page, and facts
// in the same form as the files in ../facts.
export const BIRDS = {
 "title": "Birds to know",
 "lede": "People have recorded 262 kinds of birds in Yosemite. These are the ones to know. “Our count” is our own arithmetic on 4,830 listening counts at 1,226 points, 2011 to 2024. It is not published, and “10% of counts” means seen or heard in 10 of every 100 counts. Owls, hawks, falcons, eagles, Willow Flycatcher and Black Swift are given no places.",
 "groups": [
  {
   "g": "Protected and at-risk birds",
   "cards": [
    {
     "n": "Great Gray Owl",
     "s": "Strix nebulosa yosemitensis",
     "t": "PSVH",
     "st": "State endangered.",
     "why": "Rare, protected, centered on Yosemite, and one of the most hoped-for birds.",
     "know": "Very large gray owl with a big round head, yellow eyes and a white “bow tie” under the face.",
     "page": "owl",
     "facts": [
      [
       "Cars are a real danger to Yosemite’s great gray owls.",
       "Since 2003 at least 23 known owls have been struck by vehicles in the Yosemite region, at least 11 percent of the population.",
       "ggnwf"
      ],
      [
       "Great gray owls in Yosemite live mostly on voles and pocket gophers.",
       "",
       "ggprey"
      ],
      [
       "Great gray owls kept to their meadows after the Rim Fire of 2013.",
       "Of 22 meadows in the burn that had owls before the fire and were checked afterward, 21 still had them.",
       "siegel19"
      ]
     ]
    },
    {
     "n": "California Spotted Owl",
     "s": "Strix occidentalis occidentalis",
     "t": "P",
     "st": "State species of special concern. Proposed in February 2023 as federally threatened (Sierra Nevada population). A court has ordered a final decision by April 30, 2027.",
     "why": "A bird of old forest that managers watch closely.",
     "know": "Brown owl with white spots, dark brown eyes and no ear tufts.",
     "facts": [
      [
       "The California spotted owl of the Sierra may soon be listed as a federally threatened species.",
       "The US Fish and Wildlife Service proposed it in 2023, and a court has ordered a final decision by April 30, 2027.",
       "fwsspow spowcourt"
      ],
      [
       "The barred owl, a larger newcomer, competes with the spotted owl and can breed with it.",
       "",
       "spow"
      ]
     ]
    },
    {
     "n": "Peregrine Falcon",
     "s": "Falco peregrinus anatum",
     "t": "PHV",
     "st": "Off the federal endangered list since 1999 and California’s since 2009. Climate-vulnerable.",
     "why": "The park’s best-known comeback, helped by climbers.",
     "know": "Long pointed wings, a dark “helmet” with thick “sideburns”, and a white belly with bars (adults).",
     "page": "falcon",
     "facts": []
    },
    {
     "n": "Bald Eagle",
     "s": "Haliaeetus leucocephalus",
     "t": "PV",
     "st": "State endangered and fully protected. Federal law also protects it. Climate-vulnerable.",
     "why": "The national symbol, recovered from hunting and pesticides. Visitors ask about it.",
     "know": "White head and tail on a dark body (adults).",
     "facts": [
      [
       "Bald eagles have recovered from hunting and pesticides, but California still lists them as endangered.",
       "",
       "clbaldeagle ssbirds"
      ],
      [
       "Picking up a bald or golden eagle feather without a permit breaks federal law.",
       "The Bald and Golden Eagle Protection Act covers the birds, their nests, their eggs and any part of them, feathers included.",
       "eagleact"
      ]
     ]
    },
    {
     "n": "Golden Eagle",
     "s": "Aquila chrysaetos",
     "t": "PK",
     "st": "State fully protected. Federal law also protects it.",
     "why": "A top hunter of open country and cliffs.",
     "know": "Very large dark eagle, golden on the back of the head, with legs feathered to the toes.",
     "facts": [
      [
       "Grinnell and Storer called the golden eagle “supreme in size and in majesty” among the Sierra’s land birds.",
       "In the 1910s they found it most common in the western foothills, where they saw it almost daily.",
       "gsbook"
      ],
      [
       "Golden eagle eggshells kept their normal thickness when pesticides were thinning other birds’ eggs.",
       "",
       "clgoldeneagle"
      ],
      [
       "Yosemite watches its cliffs for golden eagles as well as peregrines.",
       "Park staff survey climbing cliffs for both birds.",
       "raptor"
      ]
     ]
    },
    {
     "n": "American Goshawk",
     "s": "Astur atricapillus",
     "t": "PK",
     "st": "State species of special concern. Climate-vulnerable.",
     "why": "The big hunter of older conifer forest, and a protected species.",
     "know": "Large gray forest hawk with a bold white eyebrow and orange-red eyes (adults).",
     "facts": [
      [
       "A goshawk defends its nest so fiercely that it will attack people.",
       "",
       "clgoshawk"
      ],
      [
       "The bird long called the Northern Goshawk is now the American Goshawk.",
       "In 2023 scientists split it from the goshawk of Europe and Asia.",
       "clgoshawk"
      ],
      [
       "Two smaller forest hawks, Cooper’s and Sharp-shinned, have all but stopped nesting in Yosemite Valley.",
       "A resurvey in 2003 and 2004 reported them absent or nearly so as nesting birds there.",
       "mvz"
      ]
     ]
    },
    {
     "n": "Willow Flycatcher",
     "s": "Empidonax traillii",
     "t": "PH",
     "st": "State endangered. The park calls it likely extirpated.",
     "why": "A bird the park has lost, and a lesson about meadows.",
     "know": "Small, plain, brownish-olive flycatcher with a sneezy “fitz-bew” song.",
     "facts": [
      [
       "Willow flycatchers were once a fairly common summer bird on the floor of Yosemite Valley.",
       "Grinnell and Storer found a nest with three young in a blackberry bush there on July 30, 1915.",
       "gsflycatcher"
      ],
      [
       "Willow flycatchers have not nested in Yosemite Valley since 1966.",
       "In 2006 and 2007 crews checked 71 places, with 1,709 call stations, and found no bird holding ground.",
       "siegel08"
      ],
      [
       "Nobody is sure why Yosemite lost its willow flycatchers.",
       "Grazing and drying meadows may have played a part, but the birds also left places where willows stayed healthy, so trouble on the wintering grounds or a changing climate may matter too.",
       "siegel08"
      ]
     ]
    },
    {
     "n": "Black Swift",
     "s": "Cypseloides niger",
     "t": "P",
     "st": "State species of special concern. Climate-vulnerable.",
     "why": "A little-known bird of waterfalls, in steep decline.",
     "know": "All blackish with long, curved, pointed wings and a square or slightly notched tail. It beats its wings more slowly and less deeply than the smaller swifts.",
     "facts": [
      [
       "A Black Swift often nests on a dark ledge behind a waterfall and raises just one chick a year.",
       "",
       "clblackswift"
      ],
      [
       "Black Swifts have lost more than half their numbers in the past 50 years.",
       "That is across the whole species, not only in Yosemite.",
       "clblackswift"
      ],
      [
       "Tiny trackers showed that Black Swifts from Colorado spend the winter in the rainforests of Brazil.",
       "",
       "clblackswift"
      ],
      [
       "A flock of 15 Black Swifts was seen over Yosemite Valley on May 17, 1919.",
       "",
       "gsswift"
      ]
     ]
    },
    {
     "n": "Vaux’s Swift",
     "s": "Chaetura vauxi",
     "t": "P",
     "st": "State species of special concern.",
     "where": "Over conifer forest, about 2,000 to 7,000 feet.",
     "why": "A protected bird that needs big hollow trees.",
     "know": "Tiny blackish-brown swift with a silvery throat and breast, and no white on the flanks.",
     "facts": [
      [
       "The Vaux’s Swift is the smallest swift in North America.",
       "It nests and roosts inside hollow trees.",
       "clvauxs"
      ]
     ]
    },
    {
     "n": "Harlequin Duck",
     "s": "Histrionicus histrionicus",
     "t": "PH",
     "st": "State species of special concern.",
     "where": "Fast rivers, about 4,000 to 9,000 feet.",
     "why": "A rare duck of wild rivers that once bred on the Merced.",
     "know": "Male slate blue with white patches, a white neck ring and chestnut flanks. Female dark brown with two white patches on each side of the head.",
     "facts": [
      [
       "Harlequin ducks once raised young on the Merced River in Yosemite Valley.",
       "On May 7, 1916, one was seen there with four ducklings about four days old.",
       "gsharlequin"
      ],
      [
       "Nobody knows whether any harlequin ducks still breed in California.",
       "In 2025 University of California, Davis researchers asked people to report sightings.",
       "harlequinnews"
      ],
      [
       "The harlequin is a sea duck that comes inland to nest on rushing streams.",
       "It spends the winter on coasts where the surf pounds.",
       "gsharlequin"
      ]
     ]
    },
    {
     "n": "Olive-sided Flycatcher",
     "s": "Contopus cooperi",
     "t": "PV",
     "st": "State species of special concern.",
     "where": "Conifer forest with openings and tall snags, about 4,000 to 9,000 feet.",
     "why": "A protected songbird with a song anyone can learn.",
     "know": "Sings from the very top of a tree. It looks like it wears a dark, unbuttoned vest.",
     "ours": "Our count: 10% of counts, mostly 4,400 to 9,000 feet.",
     "facts": [
      [
       "The Olive-sided Flycatcher’s song sounds like “quick, three beers!”",
       "",
       "clolive"
      ],
      [
       "Some Olive-sided Flycatchers travel about 7,000 miles between Alaska and Bolivia.",
       "No other flycatcher that breeds in the United States migrates so far.",
       "clolive"
      ],
      [
       "Olive-sided Flycatchers are common in burned forests with standing dead trees.",
       "",
       "clolive"
      ]
     ]
    },
    {
     "n": "Northern Yellow Warbler",
     "s": "Setophaga aestiva",
     "t": "PK",
     "st": "State species of special concern.",
     "where": "Willows and streamside brush, about 2,000 to 9,000 feet.",
     "why": "A protected bird of streamside willows, and a sign of healthy ones.",
     "know": "Bright yellow. The male has chestnut streaks on the breast. Song: “sweet sweet sweet, I’m so sweet.”",
     "ours": "Our count: 3% of counts.",
     "facts": [
      [
       "A Yellow Warbler can answer a cowbird’s egg by building a new nest floor on top of it.",
       "Some nests have up to six floors.",
       "clyellow"
      ],
      [
       "Yellow Warblers caught at Yosemite’s banding stations declined clearly from 1993 to 2010.",
       "This comes from a report that was not peer reviewed.",
       "maps2012"
      ],
      [
       "Below Hetch Hetchy, long spells of low water in the Tuolumne River meant fewer nesting birds along its banks.",
       "Scientists followed riverside birds there for 11 years, the Yellow Warbler among them.",
       "desrosiers"
      ]
     ]
    },
    {
     "n": "Long-eared Owl",
     "s": "Asio otus",
     "t": "P",
     "st": "State species of special concern.",
     "why": "A protected owl that few people ever see.",
     "know": "Slim owl with long, upright ear tufts.",
     "facts": [
      [
       "The Long-eared Owl flies almost without a sound.",
       "Its long upright “ears” are tufts of feathers.",
       "cllongear"
      ]
     ]
    },
    {
     "n": "Northern Harrier",
     "s": "Circus hudsonius",
     "t": "P",
     "st": "State species of special concern. The park’s bird list does not mark it as nesting in the park.",
     "why": "A protected hawk of open meadows.",
     "know": "A white patch on the rump. It glides low with its wings in a shallow V.",
     "facts": [
      [
       "A Northern Harrier hunts partly by ear.",
       "Its owl-like face guides sound to its ears, so it can hear voles and mice under the grass.",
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
     "where": "High pine forest, about 6,000 to 12,000 feet.",
     "why": "It plants whitebark pine, and it is the voice of the high country.",
     "know": "Gray with black wings, white flashes in wings and tail, and a long dagger-like bill.",
     "ours": "Our count: 16% of counts, mostly 8,700 to 10,700 feet.",
     "page": "nutcracker",
     "facts": [
      [
       "The disease that kills whitebark pine in other parks is still rare in Yosemite’s whitebark.",
       "White pine blister rust is widespread at Mount Rainier and North Cascades but still rare in whitebark at Yosemite, Sequoia and Kings Canyon.",
       "wpz"
      ],
      [
       "Whitebark pine depends on the nutcracker more than the nutcracker depends on the pine.",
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
     "where": "Snowfields, cliffs and alpine ground, about 9,000 to 13,000 feet.",
     "why": "The bird of the highest peaks.",
     "know": "Chestnut-brown finch with pink on rump, tail and wings, a black forehead and gray on the head.",
     "ours": "Our count: 1% of counts, mostly 9,700 to 10,700 feet. Few counts reach its heights.",
     "facts": [
      [
       "The Gray-crowned Rosy-Finch probably nests higher than any other bird in North America.",
       "",
       "clrosyfinch"
      ],
      [
       "Rosy-finches are so fearless that they let people walk up close.",
       "",
       "clrosyfinch"
      ],
      [
       "Grinnell and Storer called the rosy-finch “the most typically alpine of all Californian birds.”",
       "In the 1910s they met it only at the Sierra crest and on the highest spurs.",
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
     "why": "Visitors ask about it, and it is a lesson that not everything in the park is native.",
     "know": "Snow white in winter and twig brown in summer, with feathered feet.",
     "ours": "Our counts recorded it only 3 times.",
     "facts": [
      [
       "The White-tailed Ptarmigan is not native to the Sierra Nevada.",
       "California’s wildlife agency released 72 of them in Mono County in 1971 and 1972.",
       "ptarcbd"
      ],
      [
       "Ptarmigan let go in the Sierra in the 1970s spread about 50 miles north and 70 miles south within 18 years.",
       "",
       "frederick92"
      ],
      [
       "The White-tailed Ptarmigan is the only North American bird that spends its whole life in the alpine zone.",
       "",
       "clptarmigan"
      ],
      [
       "The White-tailed Ptarmigan turns snow white in winter and twig brown in summer.",
       "It has feathered feet and roosts in snowbanks.",
       "clptarmigan"
      ]
     ]
    },
    {
     "n": "Pine Grosbeak",
     "s": "Pinicola enucleator",
     "t": "S",
     "st": "Climate-vulnerable.",
     "where": "High pine forest and meadow edges, about 7,000 to 10,000 feet.",
     "why": "A Sierra specialty of the high forest.",
     "know": "Large, plump finch. The male is pinkish red and the female yellow.",
     "ours": "Our count: 1% of counts, mostly 8,800 to 10,200 feet.",
     "facts": [
      [
       "California’s Pine Grosbeaks are among the smallest of their kind.",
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
     "why": "The singer of the high meadows, and a famous subject of research on how birds learn songs.",
     "know": "Bold black-and-white striped head, pale bill, plain gray breast.",
     "ours": "Our count: 7% of counts, mostly 9,000 to 10,700 feet.",
     "facts": [
      [
       "Young White-crowned Sparrows learn the songs of their home neighborhood, so different places have different “dialects.”",
       "",
       "clwcsparrow"
      ],
      [
       "At Tioga Pass, young White-crowned Sparrows from elsewhere arrive when the adults have nearly stopped singing.",
       "So they have little chance to learn the Tioga Pass songs.",
       "wcsong"
      ],
      [
       "A White-crowned Sparrow was once tracked flying 300 miles in a single night.",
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
     "why": "A high-meadow favorite.",
     "know": "The male is sky blue all over.",
     "ours": "Our count: 2% of counts, mostly 7,600 to 10,400 feet.",
     "facts": [
      [
       "Mountain Bluebirds hover over meadows and drop on insects like tiny kestrels.",
       "",
       "clmtbluebird"
      ],
      [
       "A female Mountain Bluebird picks her mate by the quality of the nest hole that he offers.",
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
     "where": "High meadows and rocky ground, about 10,000 to 12,000 feet in summer.",
     "why": "The walking bird of alpine meadows.",
     "know": "Slim brown bird that walks, nodding its head and wagging its tail.",
     "facts": [
      [
       "The American Pipit walks with its head moving back and forth and its tail wagging up and down.",
       "People once called pipits “wag-tails” for that reason.",
       "gsbook"
      ],
      [
       "Grinnell and Storer knew the American Pipit only as a fall and winter visitor, but the park’s checklist now marks it as a bird that has nested here.",
       "They saw it in the foothills in winter and near the crest in fall.",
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
     "where": "Conifer forest, about 2,000 to 10,000 feet.",
     "why": "One of the most common birds, and a winter survivor with a famous memory.",
     "know": "Black cap and throat with a white stripe over the eye. It calls “chick-a-dee-dee.”",
     "ours": "Our count: 45% of counts, mostly 5,500 to 10,100 feet.",
     "facts": [
      [
       "The Mountain Chickadee is in almost half of all bird counts in the park.",
       "It was in 45 of every 100 counts from 2011 to 2024. This is our own result and it is not published.",
       "birdlog"
      ],
      [
       "Mountain Chickadees often hang upside down from twigs to find food.",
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
     "where": "Forest and oak woods, about 2,000 to 9,000 feet.",
     "why": "The bird nearly every visitor meets.",
     "know": "Large dark blue jay with a black head and tall crest.",
     "ours": "Our count: 33% of counts, mostly 4,000 to 9,300 feet.",
     "facts": [
      [
       "On the floor of Yosemite Valley, Steller’s Jays turn up in about 6 of every 10 bird counts.",
       "This is our own result and it is not published.",
       "birdlog"
      ]
     ]
    },
    {
     "n": "White-headed Woodpecker",
     "s": "Dryobates albolarvatus",
     "t": "K",
     "st": "No special status.",
     "where": "Pine forest, about 4,000 to 7,000 feet.",
     "why": "A western specialty of pine forest that visitors notice.",
     "know": "Black body, white head and a white patch in the wing.",
     "ours": "Our count: 10% of counts, mostly 4,000 to 8,200 feet.",
     "facts": [
      [
       "At Yosemite’s banding stations the adult White-headed Woodpecker had the best odds of living another year of any bird studied.",
       "About 88 in 100 did. The banding ran from 1993 to 2010, and the report was not peer reviewed.",
       "maps2012"
      ]
     ]
    },
    {
     "n": "Black-backed Woodpecker",
     "s": "Picoides arcticus",
     "t": "KH",
     "st": "California decided in 2013 not to list it.",
     "where": "Conifer forest, above all recent burns, about 7,000 to 9,000 feet.",
     "why": "It lives on freshly burned forest, so it tells the story of fire.",
     "know": "Solid black back and barred sides. The male has a yellow crown.",
     "ours": "Our count: 1% of counts.",
     "facts": [
      [
       "The Black-backed Woodpecker is a specialist of forest burned one to eight years ago.",
       "Its black back blends with charred trunks.",
       "clbbwp"
      ],
      [
       "Black-backed Woodpeckers have three toes on each foot instead of four.",
       "",
       "clbbwp"
      ],
      [
       "In 2013 California decided not to list the Black-backed Woodpecker as threatened or endangered.",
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
     "where": "High conifer forest, about 6,000 to 9,000 feet.",
     "why": "A high-forest woodpecker whose male and female look like two different birds.",
     "know": "Male black with a white rump and white wing patch. Female barred with a brown head.",
     "ours": "Our count: 5% of counts, mostly 7,200 to 9,800 feet.",
     "facts": []
    },
    {
     "n": "Red-breasted Sapsucker",
     "s": "Sphyrapicus ruber",
     "t": "K",
     "st": "No special status.",
     "where": "Aspen, willow, oak and conifer woods, about 2,000 to 8,000 feet.",
     "why": "Its sap holes feed other animals.",
     "know": "Red head and breast, black back spotted with white.",
     "ours": "Our count: 4% of counts.",
     "facts": [
      [
       "The holes that a Red-breasted Sapsucker drills for sap feed other animals too.",
       "Hummingbirds, insects and mammals use them.",
       "clsapsucker"
      ]
     ]
    },
    {
     "n": "Pileated Woodpecker",
     "s": "Dryocopus pileatus",
     "t": "KV",
     "st": "No special status.",
     "where": "Older conifer and oak forest, about 4,000 to 7,000 feet.",
     "why": "The largest woodpecker here, and its holes serve other birds.",
     "know": "Black with white neck stripes and a flaming red crest.",
     "ours": "Our count: 6% of counts.",
     "facts": [
      [
       "The Pileated Woodpecker is nearly the size of a crow.",
       "It is black with white stripes down the neck and a flaming red crest.",
       "pileated"
      ]
     ]
    },
    {
     "n": "Sooty Grouse",
     "s": "Dendragapus fuliginosus",
     "t": "V",
     "st": "No special status.",
     "where": "Conifer forest, brush and meadow edges, about 4,000 to 8,000 feet.",
     "why": "A big forest grouse that is often heard and seldom seen.",
     "know": "Dark chicken-like bird. The male shows orange combs over the eyes and yellow-orange sacs on the neck.",
     "ours": "Our count: 2% of counts, mostly 6,000 to 9,800 feet.",
     "facts": [
      [
       "A male Sooty Grouse hoots from high in a tree and is very hard to find.",
       "",
       "clsooty"
      ],
      [
       "The Sooty Grouse and the Dusky Grouse were once counted as one bird, the Blue Grouse.",
       "",
       "clsooty"
      ],
      [
       "The Sooty Grouse is the third-largest grouse in North America.",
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
     "where": "Conifer forest and meadow edges, about 4,000 to 11,000 feet.",
     "why": "A western mountain finch of the high forest.",
     "know": "The male has a bright red, peaked crown.",
     "ours": "Our count: 21% of counts, mostly 6,200 to 10,300 feet.",
     "facts": [
      [
       "A male Cassin’s Finch gets its red crown from pigments in its food.",
       "",
       "clcassinfinch"
      ],
      [
       "Cassin’s Finches crave salt and visit mineral deposits to get it.",
       "",
       "clcassinfinch"
      ],
      [
       "The Cassin’s Finch works copies of other birds’ calls into its rollicking song.",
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
     "where": "Tall conifer forest, about 4,000 to 7,000 feet.",
     "why": "A warbler of the far West that lives in tall conifers.",
     "know": "Golden face and a buzzy, rising song.",
     "ours": "Our count: 17% of counts, mostly 4,000 to 6,800 feet.",
     "facts": [
      [
       "Hermit Warblers live high in tall conifers, often 80 to 100 feet up.",
       "You are more likely to hear their buzzy, rising song than to see them.",
       "clhermitwarb"
      ],
      [
       "Hermit Warblers spend the winter in pine and oak forests from Mexico to Honduras.",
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
     "where": "Dense conifer forest, about 4,000 to 8,000 feet.",
     "why": "A tiny winter survivor, and the clearest recent drop in our counts.",
     "know": "Barely bigger than a hummingbird, with a yellow crown stripe and black eyebrow.",
     "ours": "Our count: 15% of counts, mostly 4,000 to 9,200 feet.",
     "facts": [
      [
       "The Golden-crowned Kinglet is barely bigger than a hummingbird, yet it can winter in cold below minus 40 degrees.",
       "That is in the coldest parts of its range.",
       "clgckinglet"
      ],
      [
       "Yosemite’s record Christmas count of Golden-crowned Kinglets was 483, in 1953.",
       "",
       "cbc"
      ],
      [
       "Young Golden-crowned Kinglets appear about three weeks earlier low in the mountains than high up.",
       "Banders first caught them around June 28 at about 4,600 feet and around July 23 at about 7,900 feet.",
       "saracco"
      ]
     ]
    },
    {
     "n": "Hermit Thrush",
     "s": "Catharus guttatus",
     "t": "V",
     "st": "No special status.",
     "where": "Conifer forest and brush, about 2,000 to 10,000 feet.",
     "why": "The flute-like song of the high forest.",
     "know": "Brown back, reddish tail and a spotted breast. It flicks its wings.",
     "ours": "Our count: 17% of counts, mostly 6,500 to 10,000 feet.",
     "facts": [
      [
       "You can know a Hermit Thrush by its reddish tail and the way it flicks its wings.",
       "It also raises its tail and slowly lowers it.",
       "clhermitthrush gsbook"
      ],
      [
       "The Hermit Thrush sings a song like a flute.",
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
     "where": "Open conifer forest, about 5,000 to 10,000 feet.",
     "why": "A winter singer tied to juniper berries.",
     "know": "Plain gray with a white eye-ring and a buffy patch in the wing.",
     "ours": "Our count: 9% of counts, mostly 5,000 to 9,800 feet.",
     "facts": [
      [
       "A Townsend’s Solitaire may eat 42,000 to 84,000 juniper berries in one winter.",
       "It is an estimate.",
       "clsolitaire"
      ],
      [
       "The Townsend’s Solitaire sings at every season.",
       "",
       "clsolitaire"
      ],
      [
       "Over the last century, Townsend’s Solitaires in the Sierra moved to keep to the temperatures they are used to.",
       "Scientists compared surveys from the early 1900s with new ones, including in Yosemite.",
       "tingley09"
      ]
     ]
    },
    {
     "n": "Dark-eyed Junco",
     "s": "Junco hyemalis",
     "t": "KV",
     "st": "No special status. Sources disagree on its trend (see notes).",
     "where": "Forests and meadow edges, about 2,000 to 10,000 feet.",
     "why": "The most often recorded bird in the park.",
     "know": "Black hood, and white outer tail feathers that flash when it flies.",
     "ours": "Our count: 54% of counts, mostly 4,100 to 10,100 feet.",
     "facts": [
      [
       "The Dark-eyed Junco is the bird most often recorded on Yosemite’s bird counts.",
       "It was in 54 of every 100 counts from 2011 to 2024. This is our own result and it is not published.",
       "birdlog"
      ]
     ]
    },
    {
     "n": "Western Tanager",
     "s": "Piranga ludoviciana",
     "t": "V",
     "st": "No special status.",
     "where": "Conifer and riverside forest, about 2,000 to 8,000 feet.",
     "why": "The brightest bird of the summer forest.",
     "know": "Male yellow with an orange-red head and black wings and tail. Female a duller yellow-green.",
     "ours": "Our count: 29% of counts, mostly 4,000 to 8,700 feet.",
     "facts": [
      [
       "In Yosemite Valley, Western Tanagers turn up in nearly half of all bird counts.",
       "This is our own result and it is not published.",
       "birdlog"
      ]
     ]
    },
    {
     "n": "Red-breasted Nuthatch",
     "s": "Sitta canadensis",
     "t": "V",
     "st": "No special status.",
     "where": "Conifer forest, about 2,000 to 8,000 feet.",
     "why": "Common, noisy and a clever builder.",
     "know": "Bold black-and-white face and a short tail.",
     "ours": "Our count: 31% of counts, mostly 4,300 to 9,400 feet.",
     "facts": [
      [
       "A Red-breasted Nuthatch smears sticky tree resin around its nest hole.",
       "Then it dives straight through the hole so that it does not touch the resin.",
       "clrbnuthatch"
      ],
      [
       "The Red-breasted Nuthatch’s call sounds like a little tin horn.",
       "It says “yank, yank.”",
       "clrbnuthatch"
      ]
     ]
    },
    {
     "n": "Brown Creeper",
     "s": "Certhia americana",
     "t": "V",
     "st": "No special status.",
     "where": "Conifer forest, about 4,000 to 10,000 feet.",
     "why": "A common forest bird that most people miss.",
     "know": "Small brown-and-white bird with a thin, curved bill, spiraling up a trunk.",
     "ours": "Our count: 21% of counts, mostly 4,000 to 9,700 feet.",
     "facts": [
      [
       "The Brown Creeper climbs a tree trunk in a spiral and tucks its hammock of a nest behind a loose flap of bark.",
       "",
       "clcreeper"
      ],
      [
       "The energy in one spider is enough to carry a Brown Creeper about 200 feet up a tree.",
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
     "why": "A tiny summer owl that is heard far more than seen.",
     "know": "Tiny reddish owl no bigger than a juice can, with a low hoot.",
     "facts": [
      [
       "The Flammulated Owl is about the size of a small juice can, and it eats mostly insects.",
       "",
       "clflammulated"
      ],
      [
       "Flammulated Owls spend the winter in Mexico and Central America.",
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
     "why": "An owl that hunts by day and shows how songbirds fight back.",
     "know": "Very small owl with a repeated toot.",
     "facts": [
      [
       "A Northern Pygmy-Owl has two dark spots on the back of its neck that look like eyes.",
       "",
       "clpygmy"
      ],
      [
       "Pygmy-owls hunt in daylight, and small birds often gang up to scold them.",
       "",
       "clpygmy"
      ]
     ]
    }
   ]
  },
  {
   "g": "Oaks, brush, cliffs and water",
   "cards": [
    {
     "n": "Acorn Woodpecker",
     "s": "Melanerpes formicivorus",
     "t": "KV",
     "st": "No special status.",
     "where": "Oak and pine woods, about 2,000 to 5,000 feet.",
     "why": "A key species of the oaks.",
     "know": "Clown-like face and three white flashes in flight, one on each wing and one on the rump.",
     "ours": "Our count: 6% of counts.",
     "page": "oak",
     "facts": []
    },
    {
     "n": "Band-tailed Pigeon",
     "s": "Patagioenas fasciata",
     "t": "H",
     "st": "No special status.",
     "where": "Oak and pine forest, about 2,000 to 7,000 feet.",
     "why": "It once came in huge flocks for Yosemite’s acorns.",
     "know": "Big gray pigeon with a white crescent on the neck, a yellow bill with a black tip and a slow, deep coo.",
     "ours": "Our count: 1% of counts.",
     "facts": [
      [
       "Band-tailed Pigeons once came to the Yosemite region in flocks of about 2,000 birds.",
       "C. W. Baker told Grinnell and Storer of a flock that size some years before 1915.",
       "gspigeon"
      ],
      [
       "Grinnell and Storer thought that hunting in the foothills had cut the number of Band-tailed Pigeons.",
       "Poisoned grain put out for ground squirrels also killed pigeons in Yosemite Valley.",
       "gspigeon"
      ],
      [
       "One Band-tailed Pigeon had 13 black oak acorns in its crop.",
       "Acorns were the bird’s main food.",
       "gspigeon"
      ],
      [
       "Yosemite’s record Christmas count of Band-tailed Pigeons was 1,100, in 1971.",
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
     "where": "Brush and meadow edges, about 3,000 to 8,000 feet.",
     "why": "A western mountain bird of brush and open forest.",
     "know": "Long straight head plume, chestnut throat and a loud call.",
     "ours": "Our count: 24% of counts, mostly 4,600 to 8,600 feet.",
     "facts": [
      [
       "Mountain Quail increased in Yosemite’s bird counts from 2011 to 2019.",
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
     "where": "Oaks and riverside woods, about 2,000 to 6,000 feet.",
     "why": "The loud singer of Yosemite Valley.",
     "know": "Thick bill. The male is black, white and cinnamon. The female is much plainer.",
     "ours": "Our count: 19% of all counts and 77% of Valley counts.",
     "facts": [
      [
       "The Black-headed Grosbeak is the bird most often recorded on the floor of Yosemite Valley.",
       "It was in 305 of 396 counts there from 2011 to 2024. This is our own result and it is not published.",
       "birdlog"
      ]
     ]
    },
    {
     "n": "Lazuli Bunting",
     "s": "Passerina amoena",
     "t": "",
     "st": "No special status.",
     "where": "Brush, meadows and riversides, about 2,000 to 7,000 feet.",
     "why": "It moves in after fire and has tracked the climate for a century.",
     "know": "The male is bright blue with an orange breast. The female is plain.",
     "ours": "Our count: 4% of counts, mostly 4,100 to 6,800 feet.",
     "facts": [
      [
       "Over the last century, Lazuli Buntings in the Sierra shifted toward cooler, wetter places.",
       "That kept them close to the temperatures and rainfall they are used to.",
       "tingley09"
      ]
     ]
    },
    {
     "n": "Green-tailed Towhee",
     "s": "Pipilo chlorurus",
     "t": "",
     "st": "No special status.",
     "where": "Brush, about 5,000 to 8,000 feet.",
     "why": "A bird of high brush with a clever nest defense.",
     "know": "Olive-green wings and tail, rusty crown, white throat and a rising “mew.”",
     "ours": "Our count: 7% of counts, mostly 5,900 to 9,100 feet.",
     "facts": [
      [
       "A female Green-tailed Towhee may slip off her nest and run along the ground with her tail up.",
       "It may copy a chipmunk’s run and lead a hunter away.",
       "cltowhee"
      ],
      [
       "Green-tailed Towhees sometimes line their nests with porcupine hair.",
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
     "where": "Brush, about 5,000 to 8,000 feet.",
     "why": "A loud singer of high brush.",
     "know": "Large sparrow with dark splotches below.",
     "ours": "Our count: 18% of counts, mostly 5,900 to 9,100 feet.",
     "facts": [
      [
       "A Fox Sparrow finds food by kicking through the dead leaves under shrubs.",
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
     "where": "Cliffs and canyons, about 2,000 to 5,000 feet.",
     "why": "The most memorable song in the canyons.",
     "know": "Cinnamon body, white throat and a falling run of whistles.",
     "ours": "Our count: 3% of counts.",
     "facts": [
      [
       "The Canyon Wren’s song is a cascade of falling whistles.",
       "",
       "clcanyonwren"
      ],
      [
       "Canyon Wrens are not known to drink water.",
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
     "where": "Rocky slopes, about 8,000 to 12,000 feet.",
     "why": "The bird of talus and high granite.",
     "know": "Pale gray-brown, singing the same burry phrases over and over.",
     "ours": "Our count: 3% of counts, mostly 4,500 to 10,300 feet.",
     "facts": [
      [
       "A Rock Wren probes cracks in the rock for insects and spiders.",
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
     "where": "Cliffs and open sky, about 2,000 to 8,000 feet.",
     "why": "The cliff flyer that Valley visitors can see.",
     "know": "Black and white, very narrow wings, very fast.",
     "ours": "Our count: 4% of counts.",
     "facts": []
    },
    {
     "n": "Violet-green Swallow",
     "s": "Tachycineta thalassina",
     "t": "V",
     "st": "No special status.",
     "where": "Cliffs, lakes, rivers and meadows, about 2,000 to 9,000 feet.",
     "why": "A common swallow over meadows and rivers.",
     "know": "White cheeks and a white patch on each side of the rump.",
     "facts": [
      [
       "You can tell a Violet-green Swallow by its white cheeks and the white patch on each side of its rump.",
       "",
       "clvgswallow"
      ],
      [
       "A Violet-green Swallow has been clocked at 28 miles an hour.",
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
     "where": "Rivers and lake shores, about 2,000 to 10,000 feet.",
     "why": "A key species of cold, clean rivers.",
     "know": "Slate gray, short tail, bobbing on rocks in rushing water.",
     "page": "dipper",
     "facts": []
    },
    {
     "n": "Spotted Sandpiper",
     "s": "Actitis macularius",
     "t": "",
     "st": "Climate-vulnerable.",
     "where": "River and lake edges, about 2,000 to 11,000 feet.",
     "why": "A shorebird that reverses the usual roles.",
     "know": "It teeters up and down as it walks.",
     "ours": "Our count: 1% of counts.",
     "facts": [
      [
       "Among Spotted Sandpipers the female arrives first, holds the ground and may have up to four mates.",
       "The males do most of the egg warming and chick care.",
       "clsandpiper"
      ],
      [
       "A Spotted Sandpiper teeters up and down as it walks.",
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
     "why": "The duck visitors most often watch on park rivers.",
     "know": "Thin red bill. The male is white with a dark green head. The female is gray with a cinnamon head.",
     "facts": [
      [
       "A Common Merganser mother leads her ducklings down a river from eddy to eddy.",
       "",
       "clmerganser"
      ],
      [
       "The Common Merganser’s thin red bill has saw-toothed edges.",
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
     "why": "A river bird with a call you cannot miss.",
     "know": "Big head with a shaggy crest and a loud rattle.",
     "facts": [
      [
       "In Belted Kingfishers the female is the more colorful one, with a chestnut band as well as a blue one.",
       "",
       "clkingfisher"
      ],
      [
       "A Belted Kingfisher pair digs its nest burrow 1 to 8 feet into a bank.",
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
     "where": "Cliffs, meadows and developed areas, about 2,000 to 10,000 feet.",
     "why": "Almost unknown here a century ago, and now a bird of busy places.",
     "know": "Large, all black, with a deep, gurgling croak.",
     "ours": "Our count: 6% of all counts and 27% of Valley counts.",
     "facts": [
      [
       "Yosemite’s ravens gather where people are, above all in Yosemite Valley.",
       "They have lived here all year since the 1960s, and their numbers have grown.",
       "brook13"
      ],
      [
       "Ravens in Yosemite time their search for food to when people eat.",
       "In ski season they also feed at Badger Pass.",
       "brook13"
      ],
      [
       "Ravens are among the smartest of all birds.",
       "A study in Wyoming found that in hunting season they fly in to the sound of a gunshot, looking for a carcass, but ignore other loud noises.",
       "clraven"
      ]
     ]
    },
    {
     "n": "Brown-headed Cowbird",
     "s": "Molothrus ater",
     "t": "K",
     "st": "No special status.",
     "where": "Meadows, woods and developed areas, about 2,000 to 10,000 feet.",
     "why": "It lays its eggs in other birds’ nests, and it is new to Yosemite Valley.",
     "know": "The male is glossy black with a brown head.",
     "ours": "Our count: 2% of all counts and 16% of Valley counts.",
     "facts": [
      [
       "The first cowbird reported in Yosemite Valley appeared in May 1934.",
       "A male was seen on May 14, and on May 23 an egg turned up in a Cassin’s Vireo nest.",
       "nncowbird34"
      ],
      [
       "Grinnell and Storer’s surveys of 1915 to 1920 found cowbirds only in the foothills and near Mono Lake.",
       "",
       "gscowbird"
      ],
      [
       "The Brown-headed Cowbird leaves its eggs for other birds to raise.",
       "More than 220 kinds of birds have been its hosts.",
       "clcowbird"
      ],
      [
       "One female cowbird can lay more than three dozen eggs in a summer.",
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
     "where": "Willows and riverside woods, about 2,000 to 5,000 feet.",
     "why": "A Valley songbird that has all but disappeared as a nester.",
     "know": "Buffy “spectacles” around the eyes and a song that spirals upward.",
     "ours": "Our counts have no record of it on the Valley floor.",
     "facts": [
      [
       "Swainson’s Thrushes used to nest on the floor of Yosemite Valley.",
       "In the 1910s Grinnell and Storer found them nesting only there and near Bower Cave, and found two nests on June 28, 1915.",
       "gsthrush"
      ],
      [
       "Swainson’s Thrush has all but stopped nesting in Yosemite Valley.",
       "A resurvey in 2003 and 2004 reported it absent or nearly so as a nesting bird there.",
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
       "Yosemite has been part of the Christmas Bird Count since 1932.",
       "On December 21, 2025, counters found 2,485 birds of 66 kinds.",
       "cbc"
      ],
      [
       "In 1933 park naturalists listed 183 kinds of birds seen in Yosemite, and today the list has 262.",
       "The 1933 list drew on 12 years of daily observations by Charles and Enid Michael.",
       "nnbirds33 birds"
      ],
      [
       "Several birds that live in Yosemite Valley today were unknown there a century ago.",
       "A resurvey in 2003 and 2004 named the Common Raven, Song Sparrow, Brown-headed Cowbird and Bullock’s Oriole.",
       "mvz"
      ],
      [
       "Over the last century most Sierra birds moved to stay in the climate they are used to.",
       "Of 53 kinds surveyed at 82 sites, Yosemite among them, 48 shifted that way.",
       "tingley09"
      ],
      [
       "In Yosemite, many birds now reach higher up the mountains than they did a century ago.",
       "Across the Sierra, though, only about half of all the moves at the edges of ranges were uphill.",
       "tingley12"
      ],
      [
       "From 2011 to 2019, Yosemite’s bird counts showed 20 clear upward trends and 2 downward ones.",
       "The two going down were the Western Wood-Pewee and the Pine Siskin.",
       "sientrends"
      ],
      [
       "At Yosemite’s banding stations from 1993 to 2010, six kinds of birds clearly rose and six clearly fell.",
       "This comes from a report that was not peer reviewed.",
       "maps2012"
      ],
      [
       "Scientists rated 17 of the 168 kinds of birds that nest in the Sierra as vulnerable to climate change.",
       "Only the White-tailed Ptarmigan, which people brought here, was rated extremely vulnerable.",
       "siegel14 sienbirds"
      ]
     ]
    }
   ]
  }
 ]
};
