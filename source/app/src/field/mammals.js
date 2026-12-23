// The species cards of the “Mammals” page. Each card: name n, scientific name s, tags t (K key, P at risk, S Sierra,
// H history, V visitors ask), status st, where, why it matters, how to know it, our own counts, a full page, and facts
// in the same form as the files in ../facts.
export const MAMMALS = {
 "title": "The mammals of Yosemite",
 "lede": "About 90 kinds of mammals live here, 17 of them bats. These are the ones to know. Press a card for how to know it, where it lives and facts to use.",
 "groups": [
  {
   "g": "Big animals",
   "cards": [
    {
     "n": "American black bear",
     "s": "Ursus americanus",
     "t": "KHV",
     "st": "Not listed.",
     "where": "In 1915 to 1920, seldom above 9,000 or below 2,000 feet.",
     "know": "Big and heavy, with a short tail. Many are brown, blond or cinnamon, not black.",
     "page": "bear",
     "facts": [
      [
       "Yosemite’s black bears used developed areas more, and were more active by day, when the park closed for three months in 2020.",
       "Researchers followed 30 bears with GPS collars from 2014 to 2022.",
       "green26"
      ],
      [
       "In ordinary years, black bears near developed areas range more widely and are more active at night.",
       "The same GPS study found this.",
       "green26"
      ],
      [
       "In 1915 to 1920, black bears here seldom went above 9,000 feet or below 2,000.",
       "That is what Joseph Grinnell’s team recorded on the west side of the Sierra Nevada.",
       "grinnell"
      ]
     ]
    },
    {
     "n": "Mule deer",
     "s": "Odocoileus hemionus",
     "t": "KV",
     "st": "Not listed.",
     "where": "In 1915 to 1920, summer mostly 3,500 to 8,500 feet and winter mostly below 5,500.",
     "know": "Very large ears.",
     "page": "deer",
     "facts": [
      [
       "Yosemite’s mule deer move down the mountain when snow comes.",
       "In 1915 to 1920 they summered mostly from 3,500 to 8,500 feet and wintered mostly below 5,500.",
       "grinnell"
      ],
      [
       "A mule deer cannot feed where the brush stands in snow more than about a foot and a half deep.",
       "Grinnell’s team found that brush and snow depth decided where deer could live.",
       "grinnell"
      ]
     ]
    },
    {
     "n": "Mountain lion",
     "s": "Puma concolor",
     "t": "KV",
     "st": "Not listed. Sport hunting is banned in California.",
     "where": "Where the deer are.",
     "know": "A very large tan cat with a long, slender tail that has a blackish tip.",
     "page": "deer",
     "facts": [
      [
       "Mountain lions follow Yosemite’s deer up and down the mountain with the seasons.",
       "Grinnell’s team wrote that the lion’s range surely shifts with the deer.",
       "grinnell"
      ],
      [
       "Young black oaks have been scarce near the Yosemite Valley visitor center, perhaps because mountain lions stay away from crowds.",
       "A 2008 study found about 2 oaks per hectare grown since 1920 within 2.5 miles, and 20 farther out. The lion explanation is a hypothesis.",
       "ripple08"
      ]
     ]
    },
    {
     "n": "Sierra Nevada bighorn sheep",
     "s": "Ovis canadensis sierrae",
     "t": "PSHV",
     "st": "Endangered (federal and state). Fully protected in California.",
     "where": "The high crest, 10,000 to 14,000 feet in summer.",
     "know": "Rams carry heavy horns that keep growing.",
     "page": "bighorn",
     "facts": []
    },
    {
     "n": "Bobcat",
     "s": "Lynx rufus",
     "t": "KV",
     "st": "Not listed.",
     "where": "In 1915 to 1920, from the foothills to about 6,500 feet, Yosemite Valley included.",
     "know": "A short tail with a black tip, tufted ears, and spots or bars on the belly and inner legs. About 8 to 19 pounds.",
     "facts": [
      [
       "A bobcat has a very short tail with a black tip, and black tufts on its ears.",
       "Its belly and the insides of its legs are spotted or barred.",
       "bobcatblog grinnell"
      ],
      [
       "A bobcat’s coat is reddish brown in summer and gray in winter.",
       "",
       "grinnell"
      ],
      [
       "Bobcats are often out in daylight.",
       "Grinnell’s team wrote that visitors were likely to catch sight of one.",
       "grinnell"
      ],
      [
       "Bobcats eat mostly rabbits and rodents, such as ground squirrels, woodrats and pocket gophers.",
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
     "where": "Almost everywhere. In 1915 to 1920, high-country coyotes came down to about 3,500 feet in winter.",
     "know": "Like a large collie, with big upright ears and a bushy, black-tipped tail that it carries low when it runs.",
     "facts": [
      [
       "A running coyote holds its tail down.",
       "A wolf holds its tail straight out, and a dog holds it up.",
       "coyotenps"
      ],
      [
       "A coyote weighs about 25 to 35 pounds and eats mostly rabbits and rodents.",
       "It also takes fish, frogs, insects, snakes, deer and fruit.",
       "coyotenps"
      ],
      [
       "Yosemite’s rangers and trappers once called the big gray mountain coyote a “gray wolf”.",
       "Grinnell’s team wrote that it was certainly a coyote.",
       "grinnell"
      ]
     ]
    },
    {
     "n": "Gray wolf",
     "s": "Canis lupus",
     "t": "PHV",
     "st": "Endangered (federal and state), as of December 2026. A federal review is under way.",
     "where": "No pack is listed near the park. Single wolves have been recorded in neighboring counties.",
     "know": "Up to 120 pounds, gray to black, with a tail that hangs or sticks straight out and never curls.",
     "facts": [
      [
       "A gray wolf can weigh up to 120 pounds, several times as much as a coyote.",
       "A coyote weighs about 25 to 35 pounds.",
       "cdfwwolf coyotenps"
      ],
      [
       "Gray wolves are native to California and were probably gone by the 1920s.",
       "They started coming back on their own in late 2011, when a wolf walked in from Oregon.",
       "cdfwwolf"
      ],
      [
       "The gray wolf called OR93 reached western Tuolumne County in March 2021.",
       "He was found dead that November in Kern County, apparently hit by a vehicle.",
       "wolves26"
      ],
      [
       "Gray wolves were detected in Mono County, just east of Yosemite, in 2026.",
       "The state lists two young males there in March and April, and a female that passed through in April and May.",
       "wolves26"
      ],
      [
       "As of December 2026, the gray wolf is listed as endangered under both California and federal law.",
       "The state began a five-year review of its listing that month.",
       "cdfwwolf wolfreview"
      ]
     ]
    },
    {
     "n": "Grizzly bear",
     "s": "Ursus arctos",
     "t": "HV",
     "st": "Gone. The last one in this region was shot in the early 1920s.",
     "where": "No longer lives in California.",
     "know": "Dark brown, sometimes with pale tips to the hairs on the back.",
     "facts": [
      [
       "Grizzly bears were called “silver-tips” because some had pale ends on the long hairs of their backs.",
       "Grinnell’s team recorded the name.",
       "grinnell"
      ],
      [
       "A 2026 bill to study bringing grizzly bears back to California did not pass.",
       "Senate Bill 1305 was stopped in an Assembly committee in August 2026.",
       "grizzlybill"
      ]
     ]
    },
    {
     "n": "Tule elk",
     "s": "Cervus canadensis nannodes",
     "t": "H",
     "st": "Gone from the park.",
     "where": "A small herd lived behind a fence in Yosemite Valley from 1921 to 1933.",
     "know": "A small elk that lives only in California.",
     "facts": []
    }
   ]
  },
  {
   "g": "Hunters",
   "cards": [
    {
     "n": "Sierra Nevada red fox",
     "s": "Vulpes vulpes necator",
     "t": "PSV",
     "st": "Endangered (federal, 2021). Threatened (state).",
     "where": "High country: red fir and lodgepole forest, alpine rock and meadows.",
     "know": "Small and slim, with a narrow muzzle, big pointed ears and a long bushy tail with a white tip.",
     "facts": [
      [
       "The Sierra Nevada red fox is not always red.",
       "It can also be black or silver.",
       "redfoxbio"
      ],
      [
       "A Sierra Nevada red fox weighs only about 4.5 to 9 pounds, less than the red foxes of the lowlands.",
       "",
       "redfoxbio"
      ],
      [
       "A Sierra Nevada red fox carries its long, white-tipped tail close to the ground.",
       "The tops of its ears and its shins are dark brown, and its chest and belly are white.",
       "redfoxbio"
      ],
      [
       "The Sierra Nevada red fox was listed as federally endangered in 2021.",
       "The US Fish and Wildlife Service then estimated only about 18 to 39 of them.",
       "fwsfox"
      ],
      [
       "Wildfire, drought, coyotes and breeding with foxes brought from elsewhere all threaten the Sierra Nevada red fox.",
       "So does a drop in the number of its prey.",
       "fwsfox"
      ]
     ]
    },
    {
     "n": "Gray fox",
     "s": "Urocyon cinereoargenteus",
     "t": "KV",
     "st": "Not listed.",
     "where": "In 1915 to 1920, mostly in chaparral, up to the floor of Yosemite Valley.",
     "know": "Iron-gray back, a black stripe to the tail tip, and rusty-yellow sides and legs. About 7 to 10 pounds.",
     "facts": [
      [
       "The gray fox can climb trees.",
       "It is the only member of the dog family in North America that does, to raid nests or escape danger.",
       "ziongrayfox"
      ],
      [
       "A gray fox has a black stripe down its back and along its tail to the tip.",
       "A red fox’s tail ends in white.",
       "grinnell redfoxbio"
      ],
      [
       "Gray foxes spread to many more places in the southern Sierra during the drought of 2012 to 2015.",
       "Camera surveys south of the Merced River estimated them at 37% of sites in 2012 and 62% in 2015.",
       "tucker26"
      ]
     ]
    },
    {
     "n": "Pacific fisher",
     "s": "Pekania pennanti",
     "t": "PSV",
     "st": "Endangered (federal, southern Sierra population). Threatened (state).",
     "where": "Forest with big old trees that have holes.",
     "know": "A dark forest hunter of the weasel family, about as big as a house cat.",
     "page": "fisher",
     "facts": [
      [
       "Pacific fishers held steady in the southern Sierra through the drought of 2012 to 2015.",
       "Camera surveys south of the Merced River found them at about 39% of sites in 2002 and 37% in 2015.",
       "tucker26"
      ]
     ]
    },
    {
     "n": "Pacific marten",
     "s": "Martes caurina",
     "t": "KV",
     "st": "Not listed.",
     "where": "In 1915 to 1920, mostly 8,000 to 10,350 feet, often in rock slides in summer.",
     "know": "About as big as a small house cat but slimmer, brown, with a buff or orange throat and a bushy tail.",
     "facts": [
      [
       "A marten is about the size of a small house cat but slimmer, with a bushy tail half as long as its head and body.",
       "It is brown, with a buff or orange patch on its throat.",
       "grinnell"
      ],
      [
       "A marten stays brown all winter.",
       "Yosemite’s weasels, its smaller cousins, can turn white.",
       "grinnell"
      ],
      [
       "In summer Yosemite’s martens live mostly in the high rock slides.",
       "In 1915 to 1920 Grinnell’s team found them only between 8,000 and 10,350 feet.",
       "grinnell"
      ],
      [
       "A marten eats mostly meat.",
       "In a study of southern Sierra martens, animals with backbones made up about 71% of the diet.",
       "smith24"
      ]
     ]
    },
    {
     "n": "California wolverine",
     "s": "Gulo gulo",
     "t": "PHV",
     "st": "Threatened (federal, 2023, and state).",
     "where": "The highest, most remote country.",
     "know": "Like a heavy dog with short legs and big feet, yellowish brown and darker on the lower back.",
     "facts": [
      [
       "A wolverine is built like a heavy dog, with short legs, big feet and a short tail.",
       "Grinnell’s team gave its weight as 17 to 25 pounds.",
       "grinnell"
      ],
      [
       "In July 1915, Grinnell’s team trapped two wolverines high in Yosemite.",
       "A female and a male were caught on two days running, at about 10,000 to 11,000 feet.",
       "grinnell"
      ],
      [
       "The wolverine has been federally listed as threatened since 2023.",
       "The US Fish and Wildlife Service published the decision that November.",
       "fwswolv"
      ]
     ]
    },
    {
     "n": "American badger",
     "s": "Taxidea taxus",
     "t": "PK",
     "st": "California species of special concern.",
     "where": "Open ground with soil to dig. In 1915 to 1920, up to 10,350 feet.",
     "know": "Low and flat, with a white stripe from the nose over the head and a black cheek patch. About 9 to 17 pounds.",
     "facts": [
      [
       "A badger has a white stripe from its nose over its head, and a black patch on each white cheek.",
       "It is low and flat, with long, strong claws for digging.",
       "grinnell"
      ],
      [
       "Badgers live from the low country to high in the mountains.",
       "In 1915 to 1920 Grinnell’s team recorded them up to 10,350 feet.",
       "grinnell"
      ]
     ]
    },
    {
     "n": "Ringtail",
     "s": "Bassariscus astutus",
     "t": "PHV",
     "st": "Fully protected in California.",
     "where": "Rocky, brushy places near streams in the foothills.",
     "know": "A long tail banded in black and white, and white rings around the eyes.",
     "facts": [
      [
       "Miners called the ringtail the “miner’s cat”.",
       "Many gold-seekers in the Sierra kept one loose in the cabin to catch mice.",
       "grinnell"
      ],
      [
       "A ringtail has a long tail banded in black and white, and white around its eyes.",
       "Its tail is about as long as its body, and it weighs about 2 pounds.",
       "grinnell"
      ],
      [
       "A ringtail can climb most walls.",
       "Its claws can be partly pulled in, and it comes out only at night.",
       "zionring"
      ],
      [
       "Ringtails became more common in the southern Sierra between 2002 and 2015.",
       "Camera surveys south of the Merced River found them at about 14% of sites, then 26%.",
       "tucker26"
      ],
      [
       "The ringtail is a fully protected animal in California.",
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
     "where": "The lower elevations, Yosemite Valley included.",
     "know": "A black mask and a ringed tail.",
     "general": true,
     "facts": [
      [
       "Raccoons are listed in Yosemite Valley today, but Grinnell’s team did not record them there a century ago.",
       "Their records stopped at El Portal and Hazel Green. This comparison is ours.",
       "grinnell mrpdeis"
      ]
     ]
    },
    {
     "n": "Spotted skunk and striped skunk",
     "s": "Spilogale gracilis, Mephitis mephitis",
     "t": "V",
     "st": "Not listed.",
     "where": "In 1915 to 1920 both reached Yosemite Valley. The spotted skunk lived mostly lower.",
     "know": "The spotted skunk is small, with white spots and broken stripes. The striped skunk has two white stripes down its back.",
     "facts": [
      [
       "A spotted skunk does a handstand before it sprays.",
       "It can also climb trees.",
       "sagu"
      ],
      [
       "A spotted skunk is smaller than a ground squirrel, and black with white spots and short, broken stripes.",
       "In 1915 to 1920 a few reached the floor of Yosemite Valley, on the warm north side.",
       "grinnell"
      ],
      [
       "A striped skunk can spray more than 10 feet.",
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
     "where": "In 1915 to 1920 the long-tailed weasel was common in the Valley and higher, and the ermine was found at 9,200 to 10,350 feet.",
     "know": "Brown above and pale below in summer, with a black tail tip.",
     "facts": [
      [
       "In winter Yosemite’s long-tailed weasel turns solid white, but the end of its tail stays black.",
       "In summer it is brown above and creamy yellow below.",
       "grinnell"
      ],
      [
       "Long-tailed weasels are active all year and are often seen in Yosemite Valley.",
       "Grinnell’s team called the weasel a fearless animal.",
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
     "st": "Not listed. A newcomer.",
     "where": "Rivers and lakes.",
     "know": "A long, narrow body, a flat head, webbed feet and a long, strong tail.",
     "facts": [
      [
       "A river otter has webbed feet, a long, narrow body and a long, strong tail.",
       "It weighs 11 to 31 pounds.",
       "lavootter"
      ],
      [
       "River otters eat the endangered Sierra Nevada yellow-legged frog.",
       "The park calls them a growing threat to putting the frogs back.",
       "nps2025"
      ],
      [
       "Scientists are tracing Yosemite’s river otters with cameras, droppings and DNA from the water.",
       "The aim is to find safer places to release frogs.",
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
     "know": "Yellowish brown, with grizzled white shoulders and a dark wedge between them. No side stripes.",
     "facts": [
      [
       "A California ground squirrel wears grizzled white patches on its shoulders, with a dark wedge between them.",
       "Its sharp alarm note sounds like “clink”.",
       "grinnell"
      ],
      [
       "California ground squirrels that live where snow lies sleep through much of the winter.",
       "In 1920 those in Yosemite Valley first came out about the middle of March.",
       "grinnell"
      ],
      [
       "Rodents here can carry plague, so never feed or touch a squirrel or chipmunk.",
       "The park says wild rodents are the main source of plague in California. In 2015 two campgrounds were closed and treated.",
       "nphealth plague15"
      ]
     ]
    },
    {
     "n": "Belding’s ground squirrel",
     "s": "Urocitellus beldingi",
     "t": "KHV",
     "st": "Not listed.",
     "where": "High meadows, to about 11,500 feet.",
     "know": "Stands upright like a stake. Smaller than the California ground squirrel, with a shorter tail.",
     "facts": [
      [
       "Belding’s ground squirrel is nicknamed the “picket pin” for the way it stands bolt upright to watch for danger.",
       "",
       "grinnell"
      ],
      [
       "A well-known study near Tioga Pass concluded that Belding’s ground squirrels give alarm calls mainly to help relatives.",
       "Paul Sherman watched marked squirrels there from 1974 to 1976.",
       "sherman77"
      ],
      [
       "Belding’s ground squirrels have vanished from 42% of the California places where they were once recorded.",
       "Researchers checked 74 old sites. The squirrel did better where people add food or water, as at campgrounds and fields.",
       "morelli12"
      ]
     ]
    },
    {
     "n": "Golden-mantled ground squirrel",
     "s": "Callospermophilus lateralis",
     "t": "V",
     "st": "Not listed.",
     "where": "In 1915 to 1920, from about 5,500 feet up through the lodgepole forest.",
     "know": "A coppery head and one white stripe edged with black on each side. No stripes on the face.",
     "facts": [
      [
       "A golden-mantled ground squirrel has no stripes on its face, but a chipmunk does.",
       "Both have striped backs, so check the face.",
       "yellgmgs grinnell"
      ],
      [
       "The golden-mantled ground squirrel has a coppery-gold head and neck.",
       "Each side of its back carries a broad white stripe edged in black.",
       "grinnell"
      ],
      [
       "The lowest home of the golden-mantled ground squirrel moved up about 800 feet in a century.",
       "The resurvey of Grinnell’s sites measured it.",
       "moritzrep"
      ]
     ]
    },
    {
     "n": "Western gray squirrel",
     "s": "Sciurus griseus",
     "t": "KV",
     "st": "Not listed.",
     "where": "Oak and pine forest of the foothills and lower mountains, Yosemite Valley included.",
     "know": "Large, gray above and white below, with a broad bushy tail edged in white.",
     "facts": [
      [
       "The western gray squirrel is gray above and pure white below, with a long, broad tail edged in white.",
       "Its call is a hoarse, slow cough.",
       "grinnell"
      ],
      [
       "In October 1914, Grinnell’s team worked out that more than 4,000 gray squirrels lived on the floor and lower slopes of Yosemite Valley.",
       "By spring 1916 there were far fewer on the floor.",
       "grinnell"
      ]
     ]
    },
    {
     "n": "Douglas squirrel (chickaree)",
     "s": "Tamiasciurus douglasii",
     "t": "KHV",
     "st": "Not listed.",
     "where": "Conifer forest and sequoia groves.",
     "know": "Small and dark, with a reddish back, a black side line and a pale belly.",
     "facts": [
      [
       "The Douglas squirrel does not hibernate.",
       "It cuts cones while they are still green and stores them for winter.",
       "npsdouglas grinnell"
      ],
      [
       "A Douglas squirrel is dark brown above, with a black line along each side and a pale belly.",
       "",
       "grinnell"
      ],
      [
       "John Muir called the Douglas squirrel “the wildest animal I ever saw”.",
       "He also called it “a fiery, sputtering little bolt of life”.",
       "muirmts"
      ],
      [
       "John Muir reckoned that Douglas squirrels handle more than half of all the cones ripened in the Sierra.",
       "His words were “probably over fifty per cent”.",
       "muirmts"
      ]
     ]
    },
    {
     "n": "Flying squirrel",
     "s": "Glaucomys oregonensis",
     "t": "KV",
     "st": "Not listed.",
     "where": "Conifer and black oak forest, Yosemite Valley included. Out only at night.",
     "know": "Big eyes, a flat furry tail, and a flap of skin for gliding. Gray above and white below.",
     "facts": [
      [
       "Yosemite has a squirrel that glides through the night: the flying squirrel.",
       "It spends the day in tree holes and comes out after dark.",
       "grinnell"
      ],
      [
       "Grinnell’s team wrote that “a considerable population” of flying squirrels lived right in Yosemite Valley.",
       "They used mostly black oaks and red firs.",
       "grinnell"
      ],
      [
       "A flying squirrel weighs only about 4 to 6 ounces.",
       "It glides on a furry fold of skin that stretches between its front and back legs.",
       "grinnell"
      ],
      [
       "Mammal scientists now count this flying squirrel as Humboldt’s flying squirrel, named in 2017.",
       "Some park lists may still say northern flying squirrel.",
       "mddflying flythesis humboldtfs"
      ]
     ]
    },
    {
     "n": "Yellow-bellied marmot",
     "s": "Marmota flaviventris",
     "t": "KV",
     "st": "Not listed.",
     "where": "Rocks beside high meadows, about 7,500 to 11,500 feet.",
     "know": "Stout and grizzled yellowish brown, with yellow feet and a pale band across the face.",
     "facts": [
      [
       "A marmot’s loud, sharp whistle is a warning, and other marmots may pass it on.",
       "",
       "grinnell"
      ],
      [
       "Marmots sleep through the whole winter in their dens.",
       "Unlike the pika, they are not known to store food for it.",
       "grinnell"
      ],
      [
       "The yellow-bellied marmot is the largest member of the squirrel family in Yosemite, at about 5 pounds.",
       "",
       "grinnell mammals"
      ],
      [
       "A marmot often sprawls in the sun on a flat rock beside its burrow, watching for danger.",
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
     "where": "From the Valley floor to above 8,500 feet, each kind in its own belt.",
     "know": "All have stripes on the back and face. Long-eared: a big white spot behind each ear. Alpine: the smallest and palest, among high rocks.",
     "facts": [
      [
       "Yosemite has six kinds of chipmunk.",
       "They are Merriam’s, long-eared, shadow, lodgepole, yellow-pine and alpine. The resurvey added the yellow-pine to the park’s list.",
       "grinnell moritzrep"
      ],
      [
       "The alpine chipmunk lives nowhere but the high Sierra Nevada.",
       "",
       "rubidge12 bi19"
      ],
      [
       "The alpine chipmunk is the smallest and palest chipmunk in Yosemite and lives mostly among rocks.",
       "In 1915 to 1920 it was seldom found below 8,500 feet.",
       "grinnell"
      ],
      [
       "The long-eared chipmunk has a large, clear white spot behind each ear.",
       "",
       "grinnell"
      ],
      [
       "As Yosemite warmed, the alpine chipmunk retreated upslope and lost genetic variety.",
       "Its lower-living relative, the lodgepole chipmunk, held its range.",
       "rubidge12"
      ],
      [
       "Alpine chipmunks have split into more separate groups than they had a century ago.",
       "Genetic tests found two clusters in old museum specimens and six in modern animals.",
       "bi19"
      ],
      [
       "The shadow chipmunk was common a century ago, but the resurvey found it at only one place.",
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
     "where": "Broken rock, about 7,700 to 12,000 feet.",
     "know": "Small, with round ears, no tail that you can see and a sharp squeak.",
     "page": "pika",
     "facts": [
      [
       "A pika is about 7 to 8 inches long, with round ears and no tail that you can see.",
       "It weighs about 5 to 6 ounces.",
       "pika"
      ],
      [
       "Yosemite’s pikas live in piles of broken rock in the high country.",
       "In 1915 to 1920 Grinnell’s team found them from about 7,700 to 12,000 feet.",
       "grinnell"
      ]
     ]
    },
    {
     "n": "White-tailed jackrabbit",
     "s": "Lepus townsendii",
     "t": "PS",
     "st": "California species of special concern.",
     "where": "Open high country, up to about 12,000 feet.",
     "know": "Large, with black-rimmed ears and a white tail. Pale brown in summer and white in winter.",
     "facts": [
      [
       "The white-tailed jackrabbit turns pure white in winter.",
       "Its tail and feet are white all year.",
       "grinnell"
      ],
      [
       "Yosemite’s white-tailed jackrabbit has been found up to about 12,000 feet.",
       "Its furry feet earned it the nickname “snowshoe rabbit”, though the snowshoe hare is a different animal.",
       "grinnell"
      ]
     ]
    },
    {
     "n": "Sierra Nevada snowshoe hare",
     "s": "Lepus americanus tahoensis",
     "t": "PS",
     "st": "California species of special concern.",
     "where": "Streamside thickets and young, dense forest at middle and high elevations.",
     "know": "Mostly or completely white in winter.",
     "facts": [
      [
       "The Sierra Nevada snowshoe hare turns mostly or completely white in winter.",
       "It lives by mountain streams and in young or dense conifer forest.",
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
     "where": "Meadows and open ground. The mountain pocket gopher lives higher up.",
     "know": "Know them by their work: mounds of earth, and ropes of soil after the snow melts.",
     "facts": [
      [
       "Pocket gophers move thousands of tons of soil in Yosemite every year.",
       "Grinnell’s team made a rough estimate of it.",
       "grinnell"
      ],
      [
       "The ropes of earth lying on a meadow after the snow melts are the work of pocket gophers.",
       "Gophers pack soil into their tunnels through the snow, and the cores settle to the ground when it melts.",
       "grinnell"
      ]
     ]
    },
    {
     "n": "Voles",
     "s": "Microtus montanus",
     "t": "K",
     "st": "Not listed.",
     "where": "Grassy meadows.",
     "know": "Short tail, small ears, and narrow runways through the grass.",
     "facts": [
      [
       "Voles cut narrow runways, about an inch wide, through the meadow grass.",
       "",
       "grinnell"
      ],
      [
       "Voles and pocket gophers make up about 90% of what great gray owls eat in the Sierra.",
       "A 2026 park report cites an earlier Yosemite study for this.",
       "blois26"
      ],
      [
       "In meadows around Yosemite, pocket gophers are scarcer where it is wet, and voles go with tall plants and corn lilies.",
       "A 2026 park report cites an earlier study for this.",
       "blois26"
      ]
     ]
    },
    {
     "n": "Deer mouse",
     "s": "Peromyscus maniculatus",
     "t": "KV",
     "st": "Not listed.",
     "where": "Nearly everywhere, to at least 10,800 feet.",
     "know": "Brown above and white below, with white feet and a two-colored tail.",
     "facts": [
      [
       "Deer mice live almost everywhere in Yosemite, from the lowest country to at least 10,800 feet.",
       "Grinnell’s team found them in every kind of cover.",
       "grinnell"
      ],
      [
       "A deer mouse is brown above and pure white below, with white feet and a two-colored tail.",
       "",
       "grinnell"
      ],
      [
       "In 2012, a hantavirus carried by deer mice infected ten people who had stayed in Yosemite, and three died.",
       "Nine of them had slept in tent cabins where mice were nesting inside the walls.",
       "nunez14"
      ],
      [
       "From 2013 to 2018, signs of hantavirus were rarer in deer mice in Yosemite Valley than in Tuolumne Meadows.",
       "About 5% of mice tested near Valley buildings had antibodies, against about 15% in the Meadows.",
       "danforth20"
      ]
     ]
    },
    {
     "n": "Woodrats",
     "s": "Neotoma cinerea, Neotoma macrotis",
     "t": "KV",
     "st": "Not listed.",
     "where": "The big-eared woodrat in brush and oaks lower down, the bushy-tailed in rock slides and logs.",
     "know": "Look for houses of sticks. The bushy-tailed woodrat has a flat, brushy tail.",
     "facts": [
      [
       "A big-eared woodrat builds a cone-shaped house of sticks about 2 to 3 feet high.",
       "Some are built in oak trees, as high as 15 feet off the ground.",
       "grinnell"
      ],
      [
       "The bushy-tailed woodrat has a flat brush of long hair along its tail and lives in rock slides and logs.",
       "",
       "grinnell"
      ],
      [
       "The bushy-tailed woodrat was common a century ago, but the resurvey found it at only five places.",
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
     "where": "Brushy banks of fast streams, about 5,800 to 10,000 feet.",
     "know": "Stout, about as big as a small marmot, with almost no tail and small eyes and ears.",
     "facts": [
      [
       "The mountain beaver is not a beaver.",
       "It is a stout rodent with almost no tail, and Grinnell’s team wrote that it had “no close living relatives anywhere so far as known”.",
       "grinnell"
      ],
      [
       "The mountain beaver digs burrows 6 to 7 inches wide along brushy banks of fast streams.",
       "In 1915 to 1920 it lived among willow and creek dogwood, from 5,800 to 10,000 feet.",
       "grinnell"
      ],
      [
       "The mountain beaver comes out only at night.",
       "It spends the day underground.",
       "grinnell"
      ]
     ]
    },
    {
     "n": "North American porcupine",
     "s": "Erethizon dorsatum",
     "t": "PV",
     "st": "Not listed, but now rarely seen.",
     "where": "Conifer forest, mostly lodgepole pine.",
     "know": "A large, slow rodent that bristles with quills.",
     "facts": [
      [
       "A porcupine’s back and tail bristle with sharp, barbed, hollow quills.",
       "",
       "grinnell"
      ],
      [
       "Porcupines have become very hard to find in the Sierra Nevada.",
       "State trail cameras at 750 stations recorded only seven sightings.",
       "cdfwporc"
      ],
      [
       "California asks people to report the porcupines they see, alive or dead.",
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
     "where": "Wet high country, about 7,900 to just over 10,000 feet.",
     "know": "Tiny, under 4 inches. Only experts can tell it from other shrews.",
     "general": true,
     "facts": [
      [
       "The Mount Lyell shrew was photographed alive for the first time in November 2024.",
       "The pictures were released in January 2025. The species had been identified in 1902.",
       "berkshrew"
      ],
      [
       "A Mount Lyell shrew weighs only 2 to 3 grams, about as much as a penny.",
       "It is under 4 inches long.",
       "berkshrew"
      ],
      [
       "A warming climate could take away 89% of the Mount Lyell shrew’s habitat by the 2080s.",
       "That is a scientific projection.",
       "berkshrew"
      ],
      [
       "The Mount Lyell shrew was once known in the park from only five specimens at two places.",
       "The resurvey found it at both, and at four more.",
       "moritzrep"
      ]
     ]
    },
    {
     "n": "Water shrew and montane shrew",
     "s": "Sorex palustris, Sorex monticolus",
     "t": "K",
     "st": "Not listed.",
     "where": "The water shrew lives at the water’s edge, from about 7,100 to 10,350 feet in the 2003 to 2006 resurvey. A century earlier it lived down to about 5,400 feet.",
     "know": "The water shrew is dark above and pale below, with a fringe of stiff hairs on its hind toes.",
     "facts": [
      [
       "A water shrew looks silver when it swims underwater.",
       "Its fur holds a coat of air and does not soak.",
       "grinnell"
      ],
      [
       "Grinnell’s team never found a water shrew more than four feet from water.",
       "",
       "grinnell"
      ],
      [
       "The water shrew’s lowest home moved up about 1,700 feet in a century.",
       "The resurvey of Grinnell’s sites measured it.",
       "moritzrep"
      ]
     ]
    },
    {
     "n": "Broad-footed mole",
     "s": "Scapanus latimanus",
     "t": "K",
     "st": "Not listed.",
     "where": "Meadows up to about 9,500 feet, common in the Valley.",
     "know": "No eyes or ears that you can see, shovel-like front feet, and low raised ridges in the soil.",
     "facts": [
      [
       "A broad-footed mole has huge shovel-like front feet and no eyes or ears that you can see.",
       "Its low raised ridges were common in the meadows of Yosemite Valley.",
       "grinnell"
      ]
     ]
    },
    {
     "n": "Western jumping mouse",
     "s": "Zapus princeps",
     "t": "H",
     "st": "Not listed.",
     "where": "Meadows and wet places.",
     "know": "A small mouse with very long hind feet and a very long tail.",
     "general": true,
     "facts": [
      [
       "The western jumping mouse seems to be gone from Yosemite Valley.",
       "In Grinnell’s day it lived at the foot of Yosemite Falls.",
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
     "know": "A small, short-tailed vole of the high country.",
     "general": true,
     "facts": [
      [
       "The heather vole was known from only four specimens in the park before the resurvey.",
       "The resurvey found it at most sites above 8,000 feet.",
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
       "Surveys from 2003 to 2008 added five small mammals to Yosemite’s list.",
       "They are the western harvest mouse, piñon mouse, California pocket mouse, Inyo shrew and yellow-pine chipmunk.",
       "moritzrep"
      ]
     ]
    }
   ]
  },
  {
   "g": "Bats (17 kinds)",
   "cards": [
    {
     "n": "Bats as a group",
     "t": "KPV",
     "page": "bats",
     "topic": true,
     "facts": [
      [
       "River insects help feed Yosemite’s bats.",
       "Bats studied on the Merced and Tuolumne rivers got 61% to 82% of their energy, on average by species, from food that started in the water.",
       "jackson20"
      ],
      [
       "Bats used every giant sequoia that researchers watched in two of Yosemite’s groves.",
       "Long-eared and fringed bats raised their young in hollows at the bases of the trees.",
       "pierson06"
      ],
      [
       "Yosemite has the most kinds of bat below about 6,000 feet.",
       "A survey found bat activity and variety falling higher up, though little brown bats stayed busiest up high.",
       "rainey09"
      ]
     ]
    },
    {
     "n": "Western mastiff bat",
     "s": "Eumops perotis",
     "t": "P",
     "st": "California species of special concern.",
     "know": "The largest: its wings span almost 2 feet. You can hear its calls.",
     "facts": [
      [
       "The western mastiff bat needs a drop of at least 6 to 10 feet to get into the air.",
       "It has a wingspan of almost 2 feet and roosts in cracks high on cliffs.",
       "batcon"
      ],
      [
       "The western mastiff bat often hunts 100 to 200 feet above the ground.",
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
     "know": "Three white spots on the back and huge ears. You can hear its calls.",
     "facts": []
    },
    {
     "n": "Mexican free-tailed bat",
     "s": "Tadarida brasiliensis",
     "t": "",
     "st": "Not listed.",
     "know": "The tail sticks out past the skin of the tail. You can hear its calls.",
     "facts": []
    },
    {
     "n": "Pallid bat",
     "s": "Antrozous pallidus",
     "t": "P",
     "st": "California species of special concern.",
     "know": "Very long ears. It walks on the ground and has a skunk-like smell.",
     "facts": [
      [
       "The pallid bat walks along the ground to hunt, and scorpions are among its favorite prey.",
       "Its ears are almost half as long as its body.",
       "labe"
      ]
     ]
    },
    {
     "n": "Townsend’s big-eared bat",
     "s": "Corynorhinus townsendii",
     "t": "P",
     "st": "California species of special concern.",
     "know": "Ears a third as long as its body, and two lumps on its nose.",
     "facts": [
      [
       "Townsend’s big-eared bat has ears about a third as long as its body.",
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
     "know": "Brownish yellow to bright orange. Roosts in trees.",
     "facts": []
    },
    {
     "n": "Hoary bat",
     "s": "Lasiurus cinereus",
     "t": "",
     "st": "Not listed.",
     "know": "Large, with frosted-looking fur. Roosts in trees.",
     "facts": [
      [
       "The hoary bat roosts in trees, not caves, and spreads its wings about 15 inches.",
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
     "know": "Dark fur with silver tips.",
     "facts": [
      [
       "A silver-haired bat usually has twins.",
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
     "know": "The most common bat here, often around buildings.",
     "facts": [
      [
       "The big brown bat is the most common bat in Yosemite.",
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
     "know": "The smallest, 3 to 6 grams, with a weak flight.",
     "facts": []
    },
    {
     "n": "Little brown bat",
     "s": "Myotis lucifugus",
     "t": "",
     "st": "Not listed.",
     "know": "Eats midges and raises young as high as 8,000 feet.",
     "facts": []
    },
    {
     "n": "Yuma myotis",
     "s": "Myotis yumanensis",
     "t": "",
     "st": "Not listed.",
     "know": "Lives near open water. It looks like the little brown bat.",
     "facts": [
      [
       "The Yuma myotis gets about 80% of its energy from food that started in the river.",
       "Scientists measured it in blood samples from bats on the Merced and Tuolumne.",
       "jackson20"
      ]
     ]
    },
    {
     "n": "California myotis",
     "s": "Myotis californicus",
     "t": "",
     "st": "Not listed.",
     "know": "Only 3 to 5 grams, and eats mostly beetles.",
     "facts": [
      [
       "The California myotis eats mostly beetles and lives at lower elevations.",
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
     "know": "Only 4 to 6 grams.",
     "facts": [
      [
       "The western small-footed myotis chews its food thoroughly before swallowing, which is unusual for a bat.",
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
     "know": "Its ears reach past its nose when folded forward.",
     "facts": [
      [
       "A long-eared myotis has been recorded living 22 years.",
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
     "know": "A fringe of short hairs on the skin of the tail.",
     "facts": []
    },
    {
     "n": "Long-legged myotis",
     "s": "Myotis volans",
     "t": "",
     "st": "Not listed.",
     "know": "A quick flier that does well in cool air.",
     "facts": []
    }
   ]
  }
 ]
};
