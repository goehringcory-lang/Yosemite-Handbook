// The species cards of the “Mammals” page. Each card: name n, scientific name s, tags t (K key, P at risk, S Sierra,
// H history, V visitors ask), status st, where, why it matters, how to know it, our own counts, a full page, and facts
// in the same form as the files in ../facts.
export const MAMMALS = {
 "title": "Mammals of Yosemite",
 "lede": "About 90 mammal species live in Yosemite, including 17 species of bats. Select any card for field marks, habitat, and sourced facts.",
 "groups": [
  {
   "g": "Large mammals",
   "cards": [
    {
     "n": "American black bear",
     "s": "Ursus americanus",
     "t": "KHV",
     "st": "Not listed.",
     "where": "From 1915 to 1920, rarely recorded above 9,000 feet or below 2,000 feet.",
     "know": "Large, heavy-bodied bear with a short tail. Coats are often brown, blond, or cinnamon rather than black.",
     "page": "bear",
     "facts": [
      [
       "Yosemite’s American black bears entered developed areas more frequently and stayed more active during daylight when the park closed for three months in 2020.",
       "Researchers tracked 30 bears wearing GPS collars from 2014 to 2022.",
       "green26"
      ],
      [
       "In normal visitor years, black bears near developed areas travel more widely and shift their activity toward night.",
       "The same 2014 to 2022 GPS collar study documented this pattern.",
       "green26"
      ],
      [
       "From 1915 to 1920, black bears in the Yosemite region rarely traveled above 9,000 feet or below 2,000 feet.",
       "Joseph Grinnell’s survey team recorded that elevation pattern on the west slope of the Sierra Nevada.",
       "grinnell"
      ]
     ]
    },
    {
     "n": "Mule deer",
     "s": "Odocoileus hemionus",
     "t": "KV",
     "st": "Not listed.",
     "where": "From 1915 to 1920, summered mostly from 3,500 to 8,500 feet and wintered mostly below 5,500 feet.",
     "know": "Unmistakably large, mule-like ears.",
     "page": "deer",
     "facts": [
      [
       "Yosemite’s mule deer migrate downslope when winter snow arrives.",
       "From 1915 to 1920, they summered mostly from 3,500 to 8,500 feet and wintered mostly below 5,500 feet.",
       "grinnell"
      ],
      [
       "Mule deer struggle to browse where snow deepens past about a foot and a half around shrubs.",
       "Grinnell’s survey team found that shrub availability and snow depth set the boundaries of deer habitat.",
       "grinnell"
      ]
     ]
    },
    {
     "n": "Mountain lion",
     "s": "Puma concolor",
     "t": "KV",
     "st": "Not listed. Sport hunting is prohibited in California.",
     "where": "Wherever mule deer range.",
     "know": "Very large tan cat with a long, slender, black-tipped tail.",
     "page": "deer",
     "facts": [
      [
       "Mountain lions follow Yosemite’s mule deer up and down the mountains with the changing seasons.",
       "Grinnell’s team noted that a mountain lion’s range almost certainly shifts with its primary prey.",
       "grinnell"
      ],
      [
       "Young California black oaks are scarce near the Yosemite Valley visitor center, possibly because mountain lions avoid busy areas and deer browse heavily there.",
       "A 2008 study counted about 2 young oaks per hectare established since 1920 within 2.5 miles, compared with 20 farther out. The mountain lion link remains a hypothesis.",
       "ripple08"
      ]
     ]
    },
    {
     "n": "Sierra Nevada bighorn sheep",
     "s": "Ovis canadensis sierrae",
     "t": "PSHV",
     "st": "Federally and state endangered. Fully protected in California.",
     "where": "High Sierra crest, 10,000 to 14,000 feet in summer.",
     "know": "Rams carry heavy, curving horns that grow throughout their lives.",
     "page": "bighorn",
     "facts": []
    },
    {
     "n": "Bobcat",
     "s": "Lynx rufus",
     "t": "KV",
     "st": "Not listed.",
     "where": "From 1915 to 1920, foothills up to about 6,500 feet, including Yosemite Valley.",
     "know": "Short, black-tipped tail, tufted ears, and spotted or barred belly and inner legs. Weighs about 8 to 19 pounds.",
     "facts": [
      [
       "A bobcat shows a short, black-tipped tail and small black tufts on its ears.",
       "Dark spots or bars pattern its belly and the insides of its legs.",
       "bobcatblog grinnell"
      ],
      [
       "A bobcat’s fur shifts from reddish brown in summer to gray in winter.",
       "",
       "grinnell"
      ],
      [
       "Bobcats frequently hunt during daylight.",
       "Grinnell’s team noted that park visitors stood a good chance of spotting one.",
       "grinnell"
      ],
      [
       "Bobcats prey mainly on rabbits and rodents, including ground squirrels, woodrats, and pocket gophers.",
       "",
       "bobcatblog"
      ]
     ]
    },
    {
     "n": "Coyote",
     "s": "Canis latrans",
     "t": "KV",
     "st": "Not listed.",
     "where": "Nearly throughout the park. From 1915 to 1920, high-country coyotes descended to about 3,500 feet in winter.",
     "know": "Size of a large collie, with tall upright ears and a bushy, black-tipped tail carried low while running.",
     "facts": [
      [
       "A running coyote carries its tail low.",
       "By contrast, a wolf holds its tail straight out, and a domestic dog holds its tail up.",
       "coyotenps"
      ],
      [
       "Coyotes weigh about 25 to 35 pounds and feed mainly on rabbits and rodents.",
       "They also eat fish, frogs, insects, snakes, deer, and fruit.",
       "coyotenps"
      ],
      [
       "Early Yosemite rangers and trappers sometimes called the large gray mountain coyote a “gray wolf.”",
       "Grinnell’s survey team confirmed that these animals were definitely coyotes.",
       "grinnell"
      ]
     ]
    },
    {
     "n": "Gray wolf",
     "s": "Canis lupus",
     "t": "PHV",
     "st": "Federally and state endangered as of December 2026. A federal status review is underway.",
     "where": "No established pack is listed near the park; dispersing individuals have been detected in neighboring counties.",
     "know": "Up to 120 pounds, gray to black coat, and a tail that hangs or extends straight out without curling.",
     "facts": [
      [
       "Gray wolves can weigh up to 120 pounds, several times heavier than a coyote.",
       "An adult coyote weighs about 25 to 35 pounds.",
       "cdfwwolf coyotenps"
      ],
      [
       "Native to California, gray wolves were likely eliminated from the state by the 1920s.",
       "Natural recovery began in late 2011, when a dispersing wolf crossed into California from Oregon.",
       "cdfwwolf"
      ],
      [
       "The dispersing gray wolf known as OR93 reached western Tuolumne County in March 2021.",
       "Biologists found him dead that November in Kern County, apparently struck by a vehicle.",
       "wolves26"
      ],
      [
       "Wildlife trackers detected gray wolves in Mono County, just east of Yosemite, in 2026.",
       "California records list two young males there in March and April, plus a female passing through in April and May.",
       "wolves26"
      ],
      [
       "As of December 2026, both California and federal law list the gray wolf as endangered.",
       "California initiated a five-year review of its state listing that month.",
       "cdfwwolf wolfreview"
      ]
     ]
    },
    {
     "n": "Grizzly bear",
     "s": "Ursus arctos",
     "t": "HV",
     "st": "Extirpated. The last known grizzly in this region was shot in the early 1920s.",
     "where": "No longer lives in California.",
     "know": "Dark brown coat, often frosted with pale hair tips across the back.",
     "facts": [
      [
       "Early observers nicknamed grizzly bears “silver-tips” for the pale ends on the long hairs along their backs.",
       "Grinnell’s survey team documented the nickname.",
       "grinnell"
      ],
      [
       "A 2026 California bill proposing a study of grizzly bear reintroduction failed to pass.",
       "Senate Bill 1305 stalled in an Assembly committee in August 2026.",
       "grizzlybill"
      ]
     ]
    },
    {
     "n": "Tule elk",
     "s": "Cervus canadensis nannodes",
     "t": "H",
     "st": "No longer present in the park.",
     "where": "A small captive herd lived in a Yosemite Valley paddock from 1921 to 1933.",
     "know": "Small elk subspecies endemic to California.",
     "facts": []
    }
   ]
  },
  {
   "g": "Smaller carnivores",
   "cards": [
    {
     "n": "Sierra Nevada red fox",
     "s": "Vulpes vulpes necator",
     "t": "PSV",
     "st": "Federally endangered (2021) and state threatened.",
     "where": "High country: red fir and lodgepole pine forests, alpine rock, and meadows.",
     "know": "Small, slender fox with a narrow muzzle, large pointed ears, and a long, bushy, white-tipped tail.",
     "facts": [
      [
       "The Sierra Nevada red fox is not always red.",
       "Individuals can also have black or silver coats.",
       "redfoxbio"
      ],
      [
       "Sierra Nevada red foxes weigh only about 4.5 to 9 pounds, smaller than lowland red foxes.",
       "",
       "redfoxbio"
      ],
      [
       "A Sierra Nevada red fox carries its long, white-tipped tail close to the ground.",
       "Dark brown fur marks its ear tips and shins, contrasting with a white chest and belly.",
       "redfoxbio"
      ],
      [
       "The US Fish and Wildlife Service listed the Sierra Nevada red fox as federally endangered in 2021.",
       "At that time, federal biologists estimated only about 18 to 39 individuals remained.",
       "fwsfox"
      ],
      [
       "Wildfire, drought, coyotes, and interbreeding with non-native foxes all threaten the Sierra Nevada red fox.",
       "Declines in prey availability add further pressure.",
       "fwsfox"
      ]
     ]
    },
    {
     "n": "Gray fox",
     "s": "Urocyon cinereoargenteus",
     "t": "KV",
     "st": "Not listed.",
     "where": "From 1915 to 1920, mostly in chaparral up to the floor of Yosemite Valley.",
     "know": "Iron-gray back with a black stripe running to the tail tip, and rusty-yellow flanks and legs. Weighs about 7 to 10 pounds.",
     "facts": [
      [
       "Gray foxes can climb trees.",
       "They are the only North American members of the dog family that climb trees, doing so to raid nests or escape predators.",
       "ziongrayfox"
      ],
      [
       "A black stripe runs down a gray fox’s back and along its tail to a black tip.",
       "By contrast, a red fox’s tail ends in white.",
       "grinnell redfoxbio"
      ],
      [
       "Gray foxes expanded widely across the southern Sierra Nevada during the 2012 to 2015 drought.",
       "Camera surveys south of the Merced River estimated occupancy at 37% of sites in 2012 and 62% in 2015.",
       "tucker26"
      ]
     ]
    },
    {
     "n": "Pacific fisher",
     "s": "Pekania pennanti",
     "t": "PSV",
     "st": "Federally endangered (southern Sierra Nevada population) and state threatened.",
     "where": "Mature forests with large cavity-bearing trees.",
     "know": "Dark, forest-dwelling member of the weasel family, roughly the size of a house cat.",
     "page": "fisher",
     "facts": [
      [
       "Pacific fishers held steady in the southern Sierra Nevada through the 2012 to 2015 drought.",
       "Camera surveys south of the Merced River detected them at about 39% of sites in 2002 and 37% in 2015.",
       "tucker26"
      ]
     ]
    },
    {
     "n": "Pacific marten",
     "s": "Martes caurina",
     "t": "KV",
     "st": "Not listed.",
     "where": "From 1915 to 1920, mostly 8,000 to 10,350 feet, frequently in talus slopes during summer.",
     "know": "About the size of a small house cat but slimmer, with brown fur, a buff or orange throat patch, and a bushy tail.",
     "facts": [
      [
       "A Pacific marten is slimmer than a small house cat, with a bushy tail half as long as its head and body.",
       "A buff or orange patch highlights the throat of its brown coat.",
       "grinnell"
      ],
      [
       "Pacific martens keep their brown coats all winter.",
       "Yosemite’s smaller weasels, by contrast, turn white in winter.",
       "grinnell"
      ],
      [
       "In summer, Yosemite’s Pacific martens favor high-elevation talus slopes.",
       "From 1915 to 1920, Grinnell’s survey team found them strictly between 8,000 and 10,350 feet.",
       "grinnell"
      ],
      [
       "Pacific martens eat mostly meat.",
       "In a southern Sierra Nevada study, vertebrates made up about 71% of their diet.",
       "smith24"
      ]
     ]
    },
    {
     "n": "California wolverine",
     "s": "Gulo gulo",
     "t": "PHV",
     "st": "Federally threatened (2023) and state threatened.",
     "where": "Highest, most remote alpine and subalpine terrain.",
     "know": "Stocky, dog-like build with short legs, oversized paws, and yellowish-brown fur darkening across the lower back.",
     "facts": [
      [
       "Built like a stocky dog, a wolverine has short legs, broad paws, and a short tail.",
       "Grinnell’s team recorded weights from 17 to 25 pounds.",
       "grinnell"
      ],
      [
       "In July 1915, Grinnell’s team trapped two wolverines in Yosemite’s high country.",
       "They caught a female and a male on consecutive days between about 10,000 and 11,000 feet.",
       "grinnell"
      ],
      [
       "Wolverines have been listed as federally threatened since 2023.",
       "The US Fish and Wildlife Service published the final rule that November.",
       "fwswolv"
      ]
     ]
    },
    {
     "n": "American badger",
     "s": "Taxidea taxus",
     "t": "PK",
     "st": "California species of special concern.",
     "where": "Open ground with diggable soil. From 1915 to 1920, recorded up to 10,350 feet.",
     "know": "Low, flattened body with a white stripe from nose over the crown and a black cheek patch. Weighs about 9 to 17 pounds.",
     "facts": [
      [
       "A white stripe running from nose to crown and a black patch on each white cheek mark the American badger.",
       "Its low, flattened body and long, powerful claws are built for digging.",
       "grinnell"
      ],
      [
       "American badgers range from Yosemite’s foothills into the high country.",
       "From 1915 to 1920, Grinnell’s survey team documented them up to 10,350 feet.",
       "grinnell"
      ]
     ]
    },
    {
     "n": "Ringtail",
     "s": "Bassariscus astutus",
     "t": "PHV",
     "st": "Fully protected in California.",
     "where": "Rocky, brushy canyons near foothill streams.",
     "know": "Long tail banded in black and white, with pale rings around large eyes.",
     "facts": [
      [
       "Gold Rush miners nicknamed the ringtail the “miner’s cat.”",
       "Many Sierra Nevada prospectors kept one loose in their cabins to hunt mice.",
       "grinnell"
      ],
      [
       "A ringtail wears white rings around its eyes and a long tail banded in black and white.",
       "Its tail matches its body in length, and adults weigh about 2 pounds.",
       "grinnell"
      ],
      [
       "Ringtails can scale nearly vertical rock walls.",
       "Semi-retractable claws aid their climbing, and they hunt strictly at night.",
       "zionring"
      ],
      [
       "Ringtails grew more common in the southern Sierra Nevada between 2002 and 2015.",
       "Camera surveys south of the Merced River detected them at about 14% of sites early on, rising to 26%.",
       "tucker26"
      ],
      [
       "California designates the ringtail as a fully protected mammal.",
       "",
       "ssanimals"
      ]
     ]
    },
    {
     "n": "Raccoon",
     "s": "Procyon lotor",
     "t": "V",
     "st": "Not listed.",
     "where": "Lower elevations, including Yosemite Valley.",
     "know": "Black facial mask and ringed tail.",
     "general": true,
     "facts": [
      [
       "Raccoons occur in Yosemite Valley today, though Grinnell’s survey team did not record them there a century ago.",
       "Their 1915 to 1920 records stopped at El Portal and Hazel Green. This comparison is this project’s own analysis.",
       "grinnell mrpdeis"
      ]
     ]
    },
    {
     "n": "Spotted skunk and striped skunk",
     "s": "Spilogale gracilis, Mephitis mephitis",
     "t": "V",
     "st": "Not listed.",
     "where": "From 1915 to 1920, both species reached Yosemite Valley, though spotted skunks lived mostly at lower elevations.",
     "know": "The western spotted skunk is small with white spots and broken stripes; the striped skunk carries two bold white stripes down its back.",
     "facts": [
      [
       "Before spraying, a spotted skunk warns predators by balancing in a handstand.",
       "Unlike striped skunks, it can also climb trees.",
       "sagu"
      ],
      [
       "Smaller than a ground squirrel, a spotted skunk has black fur patterned with white spots and short, broken stripes.",
       "From 1915 to 1920, a few reached the warm north side of Yosemite Valley’s floor.",
       "grinnell"
      ],
      [
       "A striped skunk can spray accurately more than 10 feet.",
       "",
       "sagu"
      ]
     ]
    },
    {
     "n": "Long-tailed weasel and ermine",
     "s": "Neogale frenata, Mustela richardsonii",
     "t": "KV",
     "st": "Not listed.",
     "where": "From 1915 to 1920, long-tailed weasels were common in Yosemite Valley and higher; ermines occurred at 9,200 to 10,350 feet.",
     "know": "Brown above and pale below in summer, always keeping a black tail tip.",
     "facts": [
      [
       "In winter, Yosemite’s long-tailed weasels molt to pure white except for a black tip on the tail.",
       "In summer, their coats are brown above and creamy yellow below.",
       "grinnell"
      ],
      [
       "Long-tailed weasels stay active year-round and appear regularly in Yosemite Valley.",
       "Grinnell’s survey team described the weasel as fearless.",
       "grinnell"
      ],
      [
       "The American ermine, a tiny white-bellied weasel, weighs only about 2 ounces.",
       "Grinnell’s team called it “our smallest carnivore” and recorded it at 9,200 and 10,350 feet in 1915.",
       "grinnell mddermine"
      ]
     ]
    },
    {
     "n": "North American river otter",
     "s": "Lontra canadensis",
     "t": "V",
     "st": "Not listed. Recent arrival in the park.",
     "where": "Rivers and lakes.",
     "know": "Long, sleek body, flattened head, webbed feet, and a thick, muscular tail.",
     "facts": [
      [
       "Webbed feet, a sleek body, and a powerful tail make North American river otters agile swimmers.",
       "Adults weigh 11 to 31 pounds.",
       "lavootter"
      ],
      [
       "River otters prey on the endangered Sierra Nevada yellow-legged frog.",
       "Park biologists identify them as a growing challenge to frog reintroduction efforts.",
       "nps2025"
      ],
      [
       "Scientists track Yosemite’s river otters using trail cameras, scat surveys, and environmental DNA sampled from water.",
       "This monitoring helps managers identify safer lakes for releasing endangered frogs.",
       "nps2025"
      ]
     ]
    }
   ]
  },
  {
   "g": "Squirrels and chipmunks",
   "cards": [
    {
     "n": "California ground squirrel",
     "s": "Otospermophilus beecheyi",
     "t": "KV",
     "st": "Not listed.",
     "where": "Open ground up to about 8,000 feet.",
     "know": "Yellowish brown with grizzled white shoulders framing a dark wedge on the back. No side stripes.",
     "facts": [
      [
       "Grizzled white shoulder patches framing a dark triangular wedge identify the California ground squirrel.",
       "Its sharp alarm call sounds like “clink.”",
       "grinnell"
      ],
      [
       "California ground squirrels in snowy parts of Yosemite hibernate through much of winter.",
       "In 1920, squirrels in Yosemite Valley first emerged around mid-March.",
       "grinnell"
      ],
      [
       "Never feed or touch squirrels or chipmunks, because wild rodents in Yosemite can carry plague.",
       "Park health officials identify wild rodents as California’s main source of plague; in 2015, managers closed and treated two campgrounds.",
       "nphealth plague15"
      ]
     ]
    },
    {
     "n": "Belding’s ground squirrel",
     "s": "Urocitellus beldingi",
     "t": "KHV",
     "st": "Not listed.",
     "where": "High meadows up to about 11,500 feet.",
     "know": "Stands bolt upright like a stake. Smaller than the California ground squirrel, with a shorter tail.",
     "facts": [
      [
       "Observers nickname Belding’s ground squirrel the “picket pin” for its habit of standing bolt upright to scan for predators.",
       "",
       "grinnell"
      ],
      [
       "A landmark study near Tioga Pass concluded that Belding’s ground squirrels give alarm calls primarily to warn close relatives.",
       "Biologist Paul Sherman observed marked individuals there from 1974 to 1976.",
       "sherman77"
      ],
      [
       "Belding’s ground squirrels have vanished from 42% of the California sites where they were historically recorded.",
       "Researchers resurveyed 74 historical sites and found the squirrels persisted better where people supplied extra food or water, such as campgrounds and irrigated fields.",
       "morelli12"
      ]
     ]
    },
    {
     "n": "Golden-mantled ground squirrel",
     "s": "Callospermophilus lateralis",
     "t": "V",
     "st": "Not listed.",
     "where": "From 1915 to 1920, from about 5,500 feet upward through lodgepole pine forest.",
     "know": "Coppery-gold head and neck with a single white stripe edged in black along each side. No stripes on the face.",
     "facts": [
      [
       "Look at the face to separate a golden-mantled ground squirrel from a chipmunk: ground squirrels lack facial stripes, while chipmunks have them.",
       "Both animals carry dark-edged white stripes along their backs.",
       "yellgmgs grinnell"
      ],
      [
       "A coppery-gold head and shoulders give the golden-mantled ground squirrel its name.",
       "A broad white stripe bordered in black runs along each side of its back.",
       "grinnell"
      ],
      [
       "Over a century, the golden-mantled ground squirrel’s lower elevation limit shifted upward by about 800 feet.",
       "The modern resurvey of Grinnell’s Yosemite sites documented this upslope shift.",
       "moritzrep"
      ]
     ]
    },
    {
     "n": "Western gray squirrel",
     "s": "Sciurus griseus",
     "t": "KV",
     "st": "Not listed.",
     "where": "Oak and pine forests of the foothills and lower mountains, including Yosemite Valley.",
     "know": "Large tree squirrel, silver-gray above and pure white below, with a broad bushy tail edged in white.",
     "facts": [
      [
       "The western gray squirrel has a silver-gray back, pure white belly, and long, broad tail rimmed in white.",
       "Its alarm call sounds like a slow, hoarse cough.",
       "grinnell"
      ],
      [
       "In October 1914, Grinnell’s survey team estimated more than 4,000 western gray squirrels across Yosemite Valley’s floor and lower slopes.",
       "By spring 1916, their numbers on the valley floor had dropped sharply.",
       "grinnell"
      ]
     ]
    },
    {
     "n": "Douglas squirrel (chickaree)",
     "s": "Tamiasciurus douglasii",
     "t": "KHV",
     "st": "Not listed.",
     "where": "Conifer forests and giant sequoia groves.",
     "know": "Small, dark tree squirrel with a reddish-brown back, black side line, and pale belly.",
     "facts": [
      [
       "Douglas squirrels remain active all winter and do not hibernate.",
       "They cut conifer cones while still green and cache them in damp piles for winter food.",
       "npsdouglas grinnell"
      ],
      [
       "A dark brown back, a crisp black line along each flank, and a pale belly distinguish the Douglas squirrel.",
       "",
       "grinnell"
      ],
      [
       "John Muir called the Douglas squirrel “the wildest animal I ever saw.”",
       "He also described it as “a fiery, sputtering little bolt of life.”",
       "muirmts"
      ],
      [
       "John Muir estimated that Douglas squirrels harvest more than half of all cones ripened in the Sierra Nevada.",
       "In his words, they handled “probably over fifty per cent.”",
       "muirmts"
      ]
     ]
    },
    {
     "n": "Flying squirrel",
     "s": "Glaucomys oregonensis",
     "t": "KV",
     "st": "Not listed.",
     "where": "Conifer and California black oak forests, including Yosemite Valley. Strictly nocturnal.",
     "know": "Large dark eyes, flat furry tail, and skin gliding membranes between front and hind legs. Gray above, white below.",
     "facts": [
      [
       "Yosemite’s flying squirrels glide silently from tree to tree after dark.",
       "They sleep inside tree cavities by day and emerge only at night.",
       "grinnell"
      ],
      [
       "Grinnell’s survey team reported “a considerable population” of flying squirrels living right in Yosemite Valley.",
       "They nested primarily in California black oaks and red firs.",
       "grinnell"
      ],
      [
       "An adult flying squirrel weighs only about 4 to 6 ounces.",
       "It glides on a furred flap of skin stretched between its wrists and ankles.",
       "grinnell"
      ],
      [
       "Mammalogists now classify Yosemite’s flying squirrel as Humboldt’s flying squirrel, recognized as a distinct species in 2017.",
       "Some older park checklists still list it as the northern flying squirrel.",
       "mddflying flythesis humboldtfs"
      ]
     ]
    },
    {
     "n": "Yellow-bellied marmot",
     "s": "Marmota flaviventris",
     "t": "KV",
     "st": "Not listed.",
     "where": "Boulder piles beside high meadows, about 7,500 to 11,500 feet.",
     "know": "Stout, grizzled yellowish-brown rodent with yellow feet and a pale band across the face.",
     "facts": [
      [
       "A yellow-bellied marmot alerts its colony with a loud, sharp whistle that neighboring marmots may relay.",
       "",
       "grinnell"
      ],
      [
       "Yellow-bellied marmots hibernate inside their burrows throughout winter.",
       "Unlike American pikas, they are not known to cache winter food.",
       "grinnell"
      ],
      [
       "Weighing about 5 pounds, the yellow-bellied marmot is the largest member of the squirrel family in Yosemite.",
       "",
       "grinnell mammals"
      ],
      [
       "Yellow-bellied marmots frequently sunbathe sprawled on flat boulders beside their burrows while watching for predators.",
       "",
       "grinnell"
      ]
     ]
    },
    {
     "n": "Six chipmunks",
     "s": "Neotamias alpinus",
     "t": "SPV",
     "st": "Not listed.",
     "where": "From the floor of Yosemite Valley to above 8,500 feet, each species occupying its own elevation band.",
     "know": "All six species wear stripes on both face and back. Long-eared: large white patch behind each ear. Alpine: smallest and palest, living among high granite boulders.",
     "facts": [
      [
       "Six chipmunk species live in Yosemite.",
       "They are Merriam’s, long-eared, shadow, lodgepole, yellow-pine, and alpine chipmunks; the modern resurvey added the yellow-pine chipmunk to the park’s list.",
       "grinnell moritzrep"
      ],
      [
       "The alpine chipmunk lives nowhere on Earth outside the high Sierra Nevada.",
       "",
       "rubidge12 bi19"
      ],
      [
       "The alpine chipmunk is Yosemite’s smallest, palest chipmunk and favors rocky alpine slopes.",
       "From 1915 to 1920, surveyors rarely recorded it below 8,500 feet.",
       "grinnell"
      ],
      [
       "A large, bright white patch behind each ear distinguishes the long-eared chipmunk.",
       "",
       "grinnell"
      ],
      [
       "As Yosemite’s climate warmed, alpine chipmunks retreated upslope and lost genetic diversity.",
       "Meanwhile, the lower-elevation lodgepole chipmunk maintained its range.",
       "rubidge12"
      ],
      [
       "Alpine chipmunk populations have fragmented into more isolated groups than a century ago.",
       "Genetic analyses identified two clusters in historical museum specimens compared with six in modern populations.",
       "bi19"
      ],
      [
       "Common a century ago, the shadow chipmunk turned up at only a single site during the modern resurvey.",
       "",
       "moritzrep"
      ]
     ]
    }
   ]
  },
  {
   "g": "Pika and hares",
   "cards": [
    {
     "n": "American pika",
     "s": "Ochotona princeps",
     "t": "PV",
     "st": "Not listed.",
     "where": "High-elevation talus slopes, about 7,700 to 12,000 feet.",
     "know": "Small, round-eared mammal with no visible tail and a sharp, nasal squeak.",
     "page": "pika",
     "facts": [
      [
       "An American pika measures about 7 to 8 inches long, with round ears and no visible tail.",
       "Adults weigh about 5 to 6 ounces.",
       "pika"
      ],
      [
       "Yosemite’s American pikas inhabit high-country talus slopes of broken rock.",
       "From 1915 to 1920, Grinnell’s survey team recorded them from about 7,700 to 12,000 feet.",
       "grinnell"
      ]
     ]
    },
    {
     "n": "White-tailed jackrabbit",
     "s": "Lepus townsendii",
     "t": "PS",
     "st": "California species of special concern.",
     "where": "Open high country up to about 12,000 feet.",
     "know": "Large hare with black-rimmed ears and a white tail; pale brown in summer and white in winter.",
     "facts": [
      [
       "White-tailed jackrabbits molt into a pure white coat for winter.",
       "Their tails and feet stay white all year.",
       "grinnell"
      ],
      [
       "Observers have recorded white-tailed jackrabbits in Yosemite up to about 12,000 feet.",
       "Its densely furred feet earned it the nickname “snowshoe rabbit,” though the snowshoe hare is a separate species.",
       "grinnell"
      ]
     ]
    },
    {
     "n": "Sierra Nevada snowshoe hare",
     "s": "Lepus americanus tahoensis",
     "t": "PS",
     "st": "California species of special concern.",
     "where": "Streamside thickets and dense young conifer forests at middle and high elevations.",
     "know": "Turns mostly or completely white in winter.",
     "facts": [
      [
       "The Sierra Nevada snowshoe hare molts to mostly or completely white fur in winter.",
       "It shelters along mountain streams and in dense young conifer stands.",
       "cdfwhare"
      ]
     ]
    }
   ]
  },
  {
   "g": "Small mammals",
   "cards": [
    {
     "n": "Pocket gophers",
     "s": "Thomomys monticola, Thomomys bottae",
     "t": "KV",
     "st": "Not listed.",
     "where": "Meadows and open ground; the mountain pocket gopher lives at higher elevations.",
     "know": "Recognize them by their earthwork: fresh soil mounds and packed earthen cores left behind after snowmelt.",
     "facts": [
      [
       "Pocket gophers excavate thousands of tons of soil across Yosemite every year.",
       "Grinnell’s survey team made a rough estimate of this annual soil turnover.",
       "grinnell"
      ],
      [
       "The snake-like ropes of dirt crisscrossing a meadow after snowmelt are built by pocket gophers.",
       "Gophers pack excavated soil into tunnels dug through the snowpack, and those earthen cores settle onto the ground when the snow melts.",
       "grinnell"
      ],
      [
       "Mountain pocket gophers are most active around sundown and early in the morning.",
       "One of them weighs about as much as two montane voles, which makes it a rich meal for a great gray owl.",
       "grinnell sears06"
      ]
     ]
    },
    {
     "n": "Voles",
     "s": "Microtus montanus",
     "t": "K",
     "st": "Not listed.",
     "where": "Grassy meadows.",
     "know": "Short tail, small ears, and narrow runways clipped through meadow grass.",
     "facts": [
      [
       "Voles clip narrow runways about an inch wide through dense meadow grass.",
       "",
       "grinnell"
      ],
      [
       "Voles and pocket gophers make up about 90% of the great gray owl’s diet in the Sierra Nevada.",
       "A 2026 park report cites an earlier Yosemite study for this figure.",
       "blois26"
      ],
      [
       "In meadows around Yosemite, pocket gophers are scarcer in soggy ground, while voles favor tall vegetation and corn lilies.",
       "A 2026 park report cites an earlier study for this pattern.",
       "blois26"
      ],
      [
       "Montane voles stay active by day and by night, but in summer they avoid the heat of midday.",
       "In a 2024 park survey, only 2% of 3,909 vole photos were taken from 10 am to 4 pm: this project’s calculation.",
       "adwvole preycount"
      ]
     ]
    },
    {
     "n": "Deer mouse",
     "s": "Peromyscus maniculatus",
     "t": "KV",
     "st": "Not listed.",
     "where": "Nearly throughout Yosemite, up to at least 10,800 feet.",
     "know": "Brown above and pure white below, with white feet and a sharply bicolored tail.",
     "facts": [
      [
       "Deer mice occupy nearly every habitat in Yosemite, from the lowest foothills to at least 10,800 feet.",
       "Grinnell’s survey team recorded them in every type of plant cover.",
       "grinnell"
      ],
      [
       "A brown back, pure white belly, white feet, and bicolored tail distinguish the deer mouse.",
       "",
       "grinnell"
      ],
      [
       "In 2012, a hantavirus carried by deer mice infected ten Yosemite visitors, three of whom died.",
       "Nine of the ten had stayed in tent cabins where deer mice nested inside the wall insulation.",
       "nunez14"
      ],
      [
       "From 2013 to 2018, signs of hantavirus were less common in deer mice in Yosemite Valley than in Tuolumne Meadows.",
       "About 5% of mice tested near Yosemite Valley buildings carried antibodies, compared with about 15% in Tuolumne Meadows.",
       "danforth20"
      ]
     ]
    },
    {
     "n": "Woodrats",
     "s": "Neotoma cinerea, Neotoma macrotis",
     "t": "KV",
     "st": "Not listed.",
     "where": "Big-eared woodrats inhabit foothill brush and oaks; bushy-tailed woodrats live in talus slopes and logs.",
     "know": "Look for large stick nests. Bushy-tailed woodrats carry a flat, squirrel-like brush of hair along the tail.",
     "facts": [
      [
       "A big-eared woodrat constructs a conical stick house about 2 to 3 feet high.",
       "Some build nests high in oak branches, up to 15 feet above the ground.",
       "grinnell"
      ],
      [
       "Named for its flat, bushy tail, the bushy-tailed woodrat shelters in talus slopes and hollow logs.",
       "",
       "grinnell"
      ],
      [
       "Common a century ago, the bushy-tailed woodrat turned up at only five sites during the modern resurvey.",
       "",
       "moritzrep"
      ]
     ]
    },
    {
     "n": "Mountain beaver",
     "s": "Aplodontia rufa",
     "t": "PV",
     "st": "California species of special concern.",
     "where": "Brushy banks of fast-flowing streams, about 5,800 to 10,000 feet.",
     "know": "Stout rodent roughly the size of a small marmot, with almost no tail and tiny eyes and ears.",
     "facts": [
      [
       "Despite its name, the mountain beaver is not a true beaver.",
       "A stout, nearly tailless rodent, it has what Grinnell’s survey team described as “no close living relatives anywhere so far as known.”",
       "grinnell"
      ],
      [
       "Mountain beavers excavate burrows 6 to 7 inches wide along the brushy banks of swift mountain streams.",
       "From 1915 to 1920, surveyors found them among willow and creek dogwood thickets from 5,800 to 10,000 feet.",
       "grinnell"
      ],
      [
       "Mountain beavers emerge only at night.",
       "They remain underground throughout daylight hours.",
       "grinnell"
      ]
     ]
    },
    {
     "n": "North American porcupine",
     "s": "Erethizon dorsatum",
     "t": "PV",
     "st": "Not listed, though now rarely observed.",
     "where": "Conifer forests, primarily lodgepole pine.",
     "know": "Large, slow-moving rodent armored in barbed quills.",
     "facts": [
      [
       "Sharp, barbed, hollow quills cover a porcupine’s back and tail.",
       "",
       "grinnell"
      ],
      [
       "North American porcupines have grown increasingly rare across the Sierra Nevada.",
       "California trail cameras deployed at 750 stations recorded only seven sightings.",
       "cdfwporc"
      ],
      [
       "California wildlife managers ask the public to report any porcupine sightings, alive or dead.",
       "",
       "cdfwporc"
      ]
     ]
    },
    {
     "n": "Mount Lyell shrew",
     "s": "Sorex lyelli",
     "t": "PSH",
     "st": "California species of special concern.",
     "where": "Wet high-country habitats, about 7,900 to just over 10,000 feet.",
     "know": "Tiny, under 4 inches long. Only specialists can distinguish it reliably from other shrews.",
     "general": true,
     "facts": [
      [
       "Biologists photographed a living Mount Lyell shrew for the first time in November 2024.",
       "They released the images in January 2025, more than a century after the species was described in 1902.",
       "berkshrew"
      ],
      [
       "A Mount Lyell shrew weighs only 2 to 3 grams, roughly the weight of a penny.",
       "Total body length stays under 4 inches.",
       "berkshrew"
      ],
      [
       "Climate warming could eliminate 89% of the Mount Lyell shrew’s suitable habitat by the 2080s.",
       "That figure comes from a scientific projection.",
       "berkshrew"
      ],
      [
       "The Mount Lyell shrew was once known in Yosemite from only five specimens collected at two sites.",
       "The modern resurvey confirmed it at both historic sites and documented it at four additional locations.",
       "moritzrep"
      ]
     ]
    },
    {
     "n": "Water shrew and montane shrew",
     "s": "Sorex palustris, Sorex monticolus",
     "t": "K",
     "st": "Not listed.",
     "where": "Water shrews hunt along stream edges, from about 7,100 to 10,350 feet during the 2003 to 2006 resurvey; a century earlier they reached down to about 5,400 feet.",
     "know": "Water shrews are dark above and pale below, with a fringe of stiff hairs lining the hind toes for swimming.",
     "facts": [
      [
       "An American water shrew flashes bright silver while swimming underwater.",
       "Its dense fur traps a shimmering layer of air that keeps its skin dry.",
       "grinnell"
      ],
      [
       "Grinnell’s survey team never recorded a water shrew more than four feet from water.",
       "",
       "grinnell"
      ],
      [
       "Over a century, the water shrew’s lower elevation limit shifted upslope by about 1,700 feet.",
       "The modern resurvey of Grinnell’s sites documented this elevation shift.",
       "moritzrep"
      ]
     ]
    },
    {
     "n": "Broad-footed mole",
     "s": "Scapanus latimanus",
     "t": "K",
     "st": "Not listed.",
     "where": "Meadows up to about 9,500 feet; common in Yosemite Valley.",
     "know": "No visible eyes or ears, oversized shovel-like front feet, and low raised soil ridges across meadows.",
     "facts": [
      [
       "Oversized, shovel-like forefeet power the broad-footed mole underground, where it lives without visible eyes or ears.",
       "Its shallow surface tunnels raised low soil ridges across Yosemite Valley meadows.",
       "grinnell"
      ]
     ]
    },
    {
     "n": "Western jumping mouse",
     "s": "Zapus princeps",
     "t": "H",
     "st": "Not listed.",
     "where": "Meadows and wet streamside habitats.",
     "know": "Small mouse with exceptionally long hind feet and a very long tail.",
     "general": true,
     "facts": [
      [
       "The western jumping mouse appears to have vanished from Yosemite Valley.",
       "In Grinnell’s era, it inhabited wet ground near the base of Yosemite Falls.",
       "moritzrep"
      ]
     ]
    },
    {
     "n": "Heather vole",
     "s": "Phenacomys intermedius",
     "t": "H",
     "st": "Not listed.",
     "where": "Mostly above 8,000 feet.",
     "know": "Small, short-tailed vole of the high country.",
     "general": true,
     "facts": [
      [
       "Before the modern resurvey, only four heather vole specimens were known from Yosemite.",
       "Resurvey crews detected the species at most high-country sites above 8,000 feet.",
       "moritzrep"
      ]
     ]
    },
    {
     "n": "New names on the small mammal list",
     "t": "H",
     "topic": true,
     "facts": [
      [
       "Field surveys from 2003 to 2008 added five small mammal species to Yosemite’s official checklist.",
       "The additions are the western harvest mouse, piñon mouse, California pocket mouse, Inyo shrew, and yellow-pine chipmunk.",
       "moritzrep"
      ]
     ]
    }
   ]
  },
  {
   "g": "Bats (17 species)",
   "cards": [
    {
     "n": "Bats as a group",
     "t": "KPV",
     "page": "bats",
     "topic": true,
     "facts": [
      [
       "Aquatic insects emerging from rivers provide vital food for Yosemite’s bats.",
       "Bats sampled along the Merced and Tuolumne rivers drew 61% to 82% of their energy, averaged by species, from aquatic prey.",
       "jackson20"
      ],
      [
       "Bats roosted inside every giant sequoia that researchers monitored in two Yosemite groves.",
       "Long-eared and fringed myotis raised their young inside basal fire hollows.",
       "pierson06"
      ],
      [
       "Yosemite supports its greatest diversity of bat species below about 6,000 feet.",
       "A park survey found bat activity and species richness declining at higher elevations, though little brown bats remained most active up high.",
       "rainey09"
      ]
     ]
    },
    {
     "n": "Western mastiff bat",
     "s": "Eumops perotis",
     "t": "P",
     "st": "California species of special concern.",
     "know": "Yosemite’s largest bat, with a wingspan approaching 2 feet and echolocation calls audible to human ears.",
     "facts": [
      [
       "The western mastiff bat needs a vertical drop of at least 6 to 10 feet to launch into flight.",
       "With a wingspan approaching 2 feet, it roosts in deep crevices high on granite cliffs.",
       "batcon"
      ],
      [
       "Western mastiff bats often forage 100 to 200 feet above the ground.",
       "",
       "batcon"
      ]
     ]
    },
    {
     "n": "Spotted bat",
     "s": "Euderma maculatum",
     "t": "P",
     "st": "California species of special concern.",
     "know": "Three bold white spots on a black back, huge pink ears, and calls audible to human ears.",
     "facts": []
    },
    {
     "n": "Mexican free-tailed bat",
     "s": "Tadarida brasiliensis",
     "t": "",
     "st": "Not listed.",
     "know": "Tail extends well beyond the tail membrane; echolocation calls are audible to human ears.",
     "facts": []
    },
    {
     "n": "Pallid bat",
     "s": "Antrozous pallidus",
     "t": "P",
     "st": "California species of special concern.",
     "know": "Very long ears, skunk-like odor, and a habit of walking on the ground to hunt.",
     "facts": [
      [
       "Pallid bats stalk prey on foot across the ground, favoring scorpions among their meals.",
       "Their ears measure nearly half the length of their bodies.",
       "labe"
      ]
     ]
    },
    {
     "n": "Townsend’s big-eared bat",
     "s": "Corynorhinus townsendii",
     "t": "P",
     "st": "California species of special concern.",
     "know": "Ears a third as long as its body and two prominent lumps on the snout.",
     "facts": [
      [
       "A Townsend’s big-eared bat’s ears measure about a third as long as its entire body.",
       "",
       "labe"
      ]
     ]
    },
    {
     "n": "Western red bat",
     "s": "Lasiurus frantzii",
     "t": "P",
     "st": "California species of special concern.",
     "know": "Brownish yellow to bright rusty orange; roosts in tree foliage.",
     "facts": []
    },
    {
     "n": "Hoary bat",
     "s": "Lasiurus cinereus",
     "t": "",
     "st": "Not listed.",
     "know": "Large tree-roosting bat with white-tipped, frosted-looking fur.",
     "facts": [
      [
       "Hoary bats roost in tree foliage rather than caves and spread their wings about 15 inches wide.",
       "",
       "labe sekibats"
      ]
     ]
    },
    {
     "n": "Silver-haired bat",
     "s": "Lasionycteris noctivagans",
     "t": "",
     "st": "Not listed.",
     "know": "Dark brown to black fur frosted with silver tips.",
     "facts": [
      [
       "Female silver-haired bats usually give birth to twins.",
       "",
       "labe"
      ]
     ]
    },
    {
     "n": "Big brown bat",
     "s": "Eptesicus fuscus",
     "t": "",
     "st": "Not listed.",
     "know": "Yosemite’s most common bat, frequently roosting in and around buildings.",
     "facts": [
      [
       "The big brown bat is Yosemite’s most abundant bat species.",
       "",
       "bats"
      ]
     ]
    },
    {
     "n": "Canyon bat",
     "s": "Parastrellus hesperus",
     "t": "",
     "st": "Not listed.",
     "know": "Yosemite’s smallest bat at 3 to 6 grams, flying with a slow, fluttering wingbeat.",
     "facts": []
    },
    {
     "n": "Little brown bat",
     "s": "Myotis lucifugus",
     "t": "",
     "st": "Not listed.",
     "know": "Forages on midges and raises young as high as 8,000 feet.",
     "facts": []
    },
    {
     "n": "Yuma myotis",
     "s": "Myotis yumanensis",
     "t": "",
     "st": "Not listed.",
     "know": "Forages closely over open water; closely resembles the little brown bat.",
     "facts": [
      [
       "Yuma myotis draw about 80% of their energy from insects that emerge from rivers.",
       "Scientists measured this aquatic diet in blood samples from bats along the Merced and Tuolumne rivers.",
       "jackson20"
      ]
     ]
    },
    {
     "n": "California myotis",
     "s": "Myotis californicus",
     "t": "",
     "st": "Not listed.",
     "know": "Weighs only 3 to 5 grams and feeds primarily on beetles.",
     "facts": [
      [
       "California myotis hunt mostly beetles at Yosemite’s lower elevations.",
       "",
       "bats"
      ]
     ]
    },
    {
     "n": "Western small-footed myotis",
     "s": "Myotis ciliolabrum",
     "t": "",
     "st": "Not listed.",
     "know": "Tiny bat weighing only 4 to 6 grams.",
     "facts": [
      [
       "Unusually for a bat, the western small-footed myotis chews its insect prey thoroughly before swallowing.",
       "",
       "labe"
      ]
     ]
    },
    {
     "n": "Long-eared myotis",
     "s": "Myotis evotis",
     "t": "",
     "st": "Not listed.",
     "know": "Long dark ears that extend past the nose when folded forward.",
     "facts": [
      [
       "Researchers have recorded a long-eared myotis living 22 years.",
       "",
       "labe"
      ]
     ]
    },
    {
     "n": "Fringed myotis",
     "s": "Myotis thysanodes",
     "t": "",
     "st": "Not listed.",
     "know": "Distinct fringe of short stiff hairs lining the edge of the tail membrane.",
     "facts": []
    },
    {
     "n": "Long-legged myotis",
     "s": "Myotis volans",
     "t": "",
     "st": "Not listed.",
     "know": "Fast, agile flier well adapted to cool mountain air.",
     "facts": []
    }
   ]
  }
 ]
};
