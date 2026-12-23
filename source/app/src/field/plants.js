// The species cards of the “Plants” page. Each card: name n, scientific name s, tags t (K key, P at risk, S Sierra,
// H history, V visitors ask), status st, where, why it matters, how to know it, our own counts, a full page, and facts
// in the same form as the files in ../facts.
export const PLANTS = {
 "title": "Plants by type",
 "lede": "About 1,500 kinds of flowering plants grow here, with ferns, mosses, fungi and lichens besides. These are the ones to know, sorted by type. Trees have their own page. Leave rare plants where you find them.",
 "groups": [
  {
   "g": "Shrubs of the foothills and canyons",
   "cards": [
    {
     "n": "Chamise",
     "s": "Adenostoma fasciculatum",
     "t": "K",
     "st": "Uncommon on the park list.",
     "where": "Hot, dry foothill slopes.",
     "why": "The classic chaparral shrub.",
     "know": "Bunches of tiny needle-like leaves about a quarter inch long. Small white flowers in clusters. Reddish young stems, shreddy gray old bark.",
     "facts": [
      [
       "Chamise leaves look like tiny needles.",
       "They are about a quarter inch long, grow in bunches and stay all year.",
       "chamise"
      ]
     ]
    },
    {
     "n": "Buckbrush",
     "s": "Ceanothus cuneatus",
     "t": "K",
     "st": "Uncommon.",
     "where": "Dry foothill slopes.",
     "why": "A fire-following foothill shrub that deer browse all year.",
     "know": "Stiff branches, small firm leaves in opposite pairs, early spring flowers (February to April).",
     "facts": [
      [
       "Buckbrush seed pods burst with a pop.",
       "In spring the capsules split and can throw seeds about 35 feet.",
       "feisceacun"
      ],
      [
       "Fire kills buckbrush, and it comes back from seed.",
       "Heat helps wake the seeds that were waiting in the soil.",
       "feisceacun"
      ],
      [
       "Bacteria in buckbrush roots add nitrogen to the soil.",
       "One estimate is about 54 pounds per acre each year.",
       "feisceacun"
      ]
     ]
    },
    {
     "n": "Whiteleaf and Mariposa manzanita",
     "s": "Arctostaphylos viscida",
     "t": "KHV",
     "st": "Mariposa manzanita (ssp. mariposa) Common; whiteleaf (ssp. viscida) Uncommon.",
     "where": "Dry foothill and lower forest slopes.",
     "why": "A sign of dry foothill country, a bear food and a Native food.",
     "know": "Smooth dark red-brown bark, pale silvery leaves, small bell flowers. 3 to 13 feet tall.",
     "facts": [
      [
       "Fire often kills whiteleaf manzanita, and a new crop starts from seed.",
       "Its hard seeds wait in the soil, and fire breaks their rest.",
       "manzwhite"
      ],
      [
       "Manzanita leaves can turn edge-on to the sun.",
       "On hot days this keeps them cooler and saves water.",
       "manzwhite"
      ],
      [
       "Manzanita means “little apple” in Spanish.",
       "The name is for the berries that ripen in late summer.",
       "littleapple"
      ],
      [
       "Yosemite’s black bears eat many manzanita berries.",
       "A study published in 1983 found manzanita and acorns led their late summer and fall diet.",
       "graber83"
      ],
      [
       "Native people made a cider from dried manzanita berries.",
       "They also sucked the leaves to ease thirst and burned the hard wood to heat cooking stones.",
       "plantuse"
      ]
     ]
    },
    {
     "n": "Western redbud",
     "s": "Cercis occidentalis",
     "t": "HV",
     "st": "Common.",
     "where": "Below about 5,000 feet, for example along Highway 140 up to and past Arch Rock.",
     "why": "The first big color of spring in the canyon, and a basket plant.",
     "know": "Pink-purple pea flowers before heart-shaped leaves. Dark red pods.",
     "facts": [
      [
       "Redbud flowers come out before the leaves.",
       "The pink-purple flowers are shaped like pea flowers. Heart-shaped leaves follow.",
       "redbudblog"
      ],
      [
       "Last year’s dark red seed pods often still hang on redbud branches.",
       "The pods look like pea pods.",
       "redbudblog"
      ]
     ]
    },
    {
     "n": "Poison oak",
     "s": "Toxicodendron diversilobum",
     "t": "V",
     "st": "Uncommon on the park list, and common up to 5,000 feet in the Sierra parks to the south.",
     "where": "Foothills and canyons, for example along El Portal Road.",
     "why": "The plant visitors most need to know.",
     "know": "Leaflets usually in threes with rounded lobes; shiny new leaves; red or yellow in fall; whitish berries; bare in winter.",
     "facts": [
      [
       "Poison oak can give you a rash even in winter.",
       "Its oil is there all year, even on bare stems.",
       "npspoison"
      ],
      [
       "Never burn poison oak.",
       "Breathing its smoke can cause a severe reaction.",
       "npspoison"
      ],
      [
       "Poison oak leaves usually come in threes, but not always.",
       "Some stems have five, seven or nine leaflets.",
       "npspoison"
      ],
      [
       "Poison oak can be a shrub or a vine.",
       "Shade favors the vine. Full sun favors thick bushes.",
       "npspoison"
      ]
     ]
    },
    {
     "n": "Mock orange",
     "s": "Philadelphus lewisii",
     "t": "H",
     "st": "Uncommon.",
     "where": "A 1958 book lists it among foothill plants.",
     "why": "Its shoots made prized arrows.",
     "know": "A fragrant shrub 4 to 11 feet tall.",
     "facts": [
      [
       "Mock orange shoots made prized arrows.",
       "Arrow makers used second-year shoots.",
       "plantuse wfsfoot"
      ]
     ]
    },
    {
     "n": "Western spicebush",
     "s": "Calycanthus occidentalis",
     "t": "H",
     "st": "Uncommon.",
     "where": "Moist, shady streambanks and canyons, below about 5,000 feet.",
     "why": "An unusual flower and another arrow plant.",
     "know": "Fragrant wine-red flowers in May and June, scented leaves.",
     "facts": [
      [
       "Western spicebush has wine-red flowers with a strong scent.",
       "It blooms in May and June in moist, shady places. Its leaves are fragrant too.",
       "arbspice calspice"
      ],
      [
       "Spicebush shoots made light arrow shafts.",
       "They were softer than mock orange.",
       "plantuse"
      ]
     ]
    },
    {
     "n": "Sourberry",
     "s": "Rhus",
     "t": "H",
     "why": "Tribal members gather it for weaving today.",
     "facts": [
      [
       "Sourberry sticks are gathered for weaving.",
       "The park’s plant gathering page shows a Southern Sierra Miwuk Nation grandmother and granddaughter doing it.",
       "gathering"
      ]
     ]
    }
   ]
  },
  {
   "g": "Shrubs of the middle forests",
   "cards": [
    {
     "n": "Willows",
     "s": "Salix",
     "t": "KH",
     "st": "Arctic, Eastwood’s, Jepson’s, Orestera and tea-leaved willows are Common; several are Uncommon; a few are Rare.",
     "where": "From foothill rivers to tiny mats near the summits.",
     "why": "They hold stream banks, shelter wildlife and have long been used for baskets.",
     "know": "Simple leaves, one after another on the stem. Male and female catkins on separate plants.",
     "facts": [
      [
       "Some Yosemite willows are only 4 to 6 inches tall.",
       "The alpine willow grows on moist slopes near tree line.",
       "broadleaf"
      ],
      [
       "Willow twigs were widely used for baskets.",
       "Brockman’s 1947 park tree book records it.",
       "broadleaf"
      ]
     ]
    },
    {
     "n": "Mountain misery (bear clover)",
     "s": "Chamaebatia foliolosa",
     "t": "KV",
     "st": "Common.",
     "where": "Open pine forest, about 2,000 to 7,000 feet.",
     "why": "It carpets the ground under ponderosa pine and carries fire.",
     "know": "Low (half a foot to 2 feet), sticky fern-like leaves, strong smell.",
     "facts": [
      [
       "Mountain misery smells strong all growing season.",
       "Its sticky, fern-like leaves give off the odor, and most animals leave it alone.",
       "feischafol"
      ],
      [
       "Mountain misery sprouts back from its roots after a fire.",
       "Its resinous leaves burn easily and help carry the fire.",
       "feischafol"
      ],
      [
       "Black-tailed deer eat mountain misery, mostly in winter.",
       "Deer eat more of it than other animals do.",
       "feischafol"
      ],
      [
       "Mountain misery is also called kit-kee-dizze.",
       "The Forest Service lists that among its names.",
       "feischafol"
      ]
     ]
    },
    {
     "n": "Deer brush",
     "s": "Ceanothus integerrimus",
     "t": "K",
     "st": "Common.",
     "where": "Lower and middle forests.",
     "why": "A main deer food and a fire follower.",
     "know": "A loose, spreading shrub 3 to 18 feet tall with clusters of white, lilac or pink flowers. Sheds most leaves in a dry summer.",
     "facts": [
      [
       "Deer brush can drop most of its leaves in summer.",
       "Losing leaves saves water in the dry season.",
       "deerbrush"
      ]
     ]
    },
    {
     "n": "Western azalea",
     "s": "Rhododendron occidentale",
     "t": "V",
     "st": "Common.",
     "where": "Stream banks and wet places.",
     "why": "Fragrant, showy and poisonous.",
     "know": "Clusters of 5 to 20 white to pink flowers with a yellow stripe or blotch.",
     "facts": [
      [
       "You can smell western azalea from far off.",
       "Its scent can carry more than 100 meters, over 300 feet.",
       "fsazalea"
      ],
      [
       "Every part of western azalea is poisonous, even the nectar.",
       "Smell it, but do not taste it.",
       "ucazalea"
      ],
      [
       "Western azalea has bloomed under the oaks at the west end of El Capitan Meadow.",
       "A park blog reported its white, yellow-splashed flowers there in June 2013.",
       "azaleablog"
      ]
     ]
    },
    {
     "n": "Creek dogwood",
     "s": "Cornus sericea",
     "t": "HV",
     "st": "Listed both Common and Uncommon.",
     "where": "Stream banks and moist ground.",
     "why": "Bright stems in winter; a basket plant.",
     "know": "Smooth-edged leaves in opposite pairs, white to bluish berries, bright red bark in winter.",
     "facts": [
      [
       "Creek dogwood bark turns bright red in winter.",
       "Miwok weavers used young red shoots gathered in winter in some of their baskets.",
       "plantuse"
      ],
      [
       "Bears, birds and small mammals eat creek dogwood fruit.",
       "Deer browse the stems.",
       "feiscorser"
      ]
     ]
    },
    {
     "n": "Blue elderberry",
     "s": "Sambucus nigra",
     "t": "KH",
     "st": "Uncommon.",
     "where": "Lower canyons and open moist ground.",
     "why": "Food for many birds; a Native flute wood; host of a threatened beetle.",
     "know": "Flat-topped clusters of cream flowers, then small berries. Usually 6.5 to 13 feet tall.",
     "facts": [
      [
       "People have made flutes from elderberry stems.",
       "The stems are hollow.",
       "feissamnigc"
      ],
      [
       "Raw elderberry roots and stems are poisonous.",
       "Do not chew on them.",
       "feissamnigc"
      ],
      [
       "Many birds eat elderberries and spread the seeds.",
       "Bluebirds, house finches and woodpeckers are among them.",
       "feissamnigc"
      ]
     ]
    },
    {
     "n": "California hazel",
     "s": "Corylus cornuta",
     "t": "H",
     "st": "Common.",
     "where": "Moist forest understory.",
     "why": "Nuts for wildlife and people; straight shoots for baskets.",
     "know": "Toothed, hairy leaves; nuts in a stiff husk with a long beak.",
     "facts": [
      [
       "Hazel nuts hide in a husk with a long beak.",
       "The nuts grow in clusters of two to six.",
       "feiscorcor"
      ],
      [
       "Native people burned hazel patches to get nuts and straight shoots.",
       "Light fires roasted fallen nuts, and the next year’s shoots went into baskets. This is from hazel country in general, not only Yosemite.",
       "feiscorcor"
      ],
      [
       "Jays help plant hazels.",
       "Steller’s Jays and scrub-jays hide the nuts, which spreads the shrub.",
       "feiscorcor"
      ]
     ]
    },
    {
     "n": "Sierra gooseberry and currants",
     "s": "Ribes roezlii",
     "t": "K",
     "st": "Wax currant is common. Sierra gooseberry grows in the Crane Flat forest plot.",
     "where": "Forests from about 3,500 to 8,500 feet.",
     "why": "Food for wildlife, and a host of the rust that kills white pines.",
     "know": "Prickly stems and spine-covered fruit.",
     "facts": [
      [
       "Sierra gooseberry fruit is covered in spines.",
       "The stems are prickly too.",
       "feisribroe"
      ],
      [
       "Gooseberry seeds can wait in the soil for decades.",
       "Some seeds buried for 40 years still sprouted.",
       "feisribroe"
      ],
      [
       "Gooseberries and currants carry the rust that kills white pines.",
       "Pulling up these shrubs has not stopped the disease.",
       "feisribroe"
      ]
     ]
    }
   ]
  },
  {
   "g": "Shrubs of the upper forests",
   "cards": [
    {
     "n": "Greenleaf manzanita",
     "s": "Arctostaphylos patula",
     "t": "K",
     "st": "Common.",
     "where": "Montane chaparral and open forest, about 5,000 to 7,000 feet, higher with Jeffrey pine.",
     "why": "The main manzanita of the middle and upper forest.",
     "know": "3 to 7 feet tall, smooth red bark, evergreen leaves.",
     "facts": [
      [
       "Greenleaf manzanita can sprout again 10 days to 3 weeks after a fire.",
       "Buds in a woody burl at its base survive the heat.",
       "feisarcpat"
      ],
      [
       "Greenleaf manzanita seeds can wait in the soil for hundreds of years.",
       "Fire or other disturbance wakes them.",
       "feisarcpat"
      ]
     ]
    },
    {
     "n": "Pinemat manzanita",
     "s": "Arctostaphylos nevadensis",
     "t": "K",
     "st": "Common.",
     "where": "Forest and rocky ground, 2,000 to 10,000 feet across its range.",
     "why": "The low mat under high-elevation forest.",
     "know": "A spreading or flat mat 1 to 2 feet high.",
     "facts": [
      [
       "Fire kills pinemat manzanita, and it starts over from seed.",
       "New plants come up in the first growing season after a fire.",
       "feisarcnev"
      ],
      [
       "Bears, deer, coyotes and birds eat pinemat manzanita berries.",
       "Rodents eat them too.",
       "feisarcnev"
      ]
     ]
    },
    {
     "n": "Bush chinquapin",
     "s": "Chrysolepis sempervirens",
     "t": "K",
     "st": "Common.",
     "where": "Dry slopes, most common 1,500 to 6,000 feet and reaching much higher.",
     "why": "A main shrub of mountain chaparral.",
     "know": "Leaves golden underneath; nuts in spiny burs.",
     "facts": [
      [
       "Bush chinquapin leaves shine gold underneath.",
       "Turn one over to see it. The nuts grow inside spiny burs.",
       "feischrsem"
      ],
      [
       "Bush chinquapin sprouts back after fire.",
       "New growth comes from its roots, root crown and stump.",
       "feischrsem"
      ]
     ]
    },
    {
     "n": "Huckleberry oak",
     "s": "Quercus vacciniifolia",
     "t": "K",
     "st": "Common.",
     "where": "Dry, windy ridges and rocky slopes, up to about 10,000 feet.",
     "why": "A tiny oak that covers high dry ridges.",
     "know": "A spreading evergreen 2 to 4 feet tall with acorns.",
     "facts": [
      [
       "Huckleberry oak is an oak only 2 to 4 feet tall.",
       "It covers dry, windy ridges as high as about 10,000 feet.",
       "feisquevac"
      ],
      [
       "Bears, deer, grouse and quail eat huckleberry oak acorns.",
       "Rodents and small birds eat them too.",
       "feisquevac"
      ]
     ]
    },
    {
     "n": "Mountain whitethorn",
     "s": "Ceanothus cordulatus",
     "t": "K",
     "st": "Common.",
     "where": "About 2,100 to 11,000 feet, on open slopes.",
     "why": "An important summer food for mule deer, and a fire follower.",
     "know": "Flat-topped, 2 to 5 feet, spiny branch ends, leaves with three main veins.",
     "facts": [
      [
       "Mountain whitethorn ends its branches in sharp spines.",
       "Each leaf has three main veins from the base.",
       "feisceacor"
      ],
      [
       "Whitethorn is a big part of what Sierra mule deer eat in summer.",
       "It is not enough alone. Deer do better eating it with other plants.",
       "feisceacor"
      ],
      [
       "Fire helps mountain whitethorn.",
       "It can sprout from its stump, and heat wakes its seeds.",
       "feisceacor"
      ]
     ]
    }
   ]
  },
  {
   "g": "Shrubs near tree line",
   "cards": [
    {
     "n": "Red mountain heather",
     "s": "Phyllodoce breweri",
     "t": "V",
     "st": "Common.",
     "where": "Moist, rocky subalpine slopes and meadows.",
     "why": "One of the showy low shrubs of the high country.",
     "know": "Needle-like leaves and clusters of broad bell-shaped flowers on short upright stems.",
     "facts": [
      [
       "Red mountain heather looks as if it has pine needles.",
       "Each “needle” is a leaf with its edges rolled under.",
       "calheather"
      ]
     ]
    },
    {
     "n": "White heather",
     "s": "Cassiope mertensiana",
     "t": "V",
     "st": "Common.",
     "where": "Rocky ridges and under ledges near tree line.",
     "why": "A classic plant of high rocky ledges.",
     "know": "Small white hanging bells, stems up to 12 inches.",
     "facts": [
      [
       "White heather hangs small white bells from rocky ledges near tree line.",
       "Its stems are no more than about 12 inches high.",
       "wfshigh"
      ]
     ]
    },
    {
     "n": "Alpine laurel",
     "s": "Kalmia polifolia",
     "t": "V",
     "st": "Common.",
     "where": "Wet meadows, lake shores, streams and boggy ground.",
     "why": "A flower with a trigger.",
     "know": "Mostly under 8 inches, deep pink bowl-shaped flowers.",
     "facts": [
      [
       "Alpine laurel flings pollen onto bees.",
       "Its stamens are held like springs in little pockets. A bumblebee that lands sets them off.",
       "fskalmia"
      ],
      [
       "Alpine laurel may be poisonous.",
       "All the laurels in its group are suspected of poisoning people and livestock, though it is rarely eaten.",
       "fskalmia"
      ]
     ]
    },
    {
     "n": "Dwarf bilberry and western blueberry",
     "s": "Vaccinium caespitosum, Vaccinium uliginosum",
     "t": "V",
     "st": "Both Common.",
     "where": "Meadow edges and damp forest.",
     "why": "The small blueberry relatives of high meadows.",
     "know": "Very low shrubs with blueberry-like fruit.",
     "facts": [
      [
       "Dwarf bilberry, a low cousin of the blueberry, grows around Tuolumne Meadows.",
       "A park survey found it common on the dry edges of the meadows, especially along the tree line.",
       "tuolveg"
      ]
     ]
    },
    {
     "n": "Mountain sagebrush",
     "s": "Artemisia tridentata",
     "t": "V",
     "st": "Uncommon. Rothrock’s sagebrush (A. rothrockii) is Common.",
     "where": "Dry high meadow edges and slopes.",
     "why": "The gray, scented shrub of dry high ground.",
     "know": "Gray evergreen leaves with a strong scent; the tips often have three teeth (that is what tridentata means).",
     "facts": [
      [
       "Fire kills mountain sagebrush, and it does not sprout back.",
       "New plants have to start from seed.",
       "feisarttriv"
      ],
      [
       "Tuolumne was the only meadow in one park survey with patches of sagebrush.",
       "The authors suggest that past grazing may be the reason.",
       "tuolveg"
      ]
     ]
    }
   ]
  },
  {
   "g": "Wildflowers of the low slopes and the Valley",
   "cards": [
    {
     "n": "Poppies",
     "s": "Eschscholzia caespitosa, Eschscholzia californica",
     "t": "HV",
     "st": "Native; both are on the park’s species list as uncommon.",
     "where": "Dry grassy and rocky slopes, low elevation.",
     "why": "The California poppy is the state flower.",
     "know": "Four orange petals and finely cut blue-green leaves. The California poppy has a flat pink rim under the flower that the tufted poppy lacks.",
     "general": true,
     "facts": [
      [
       "Tufted poppies are among the first flowers on Yosemite’s low slopes.",
       "The park’s flower guide lists them from March to May.",
       "bloom"
      ],
      [
       "The California poppy, the state flower, closes every night.",
       "It stays shut on cloudy days too.",
       "fspoppy"
      ]
     ]
    },
    {
     "n": "Lupines",
     "s": "Lupinus stiversii",
     "t": "HV",
     "st": "Native. The rare slender lupine is under rare plants.",
     "where": "Spider and harlequin lupines on low slopes. Other lupines climb high into the mountains.",
     "know": "Leaflets spread like fingers from one point; pea-like flowers in spikes.",
     "general": true,
     "facts": [
      [
       "Harlequin lupine is the only lupine in Yosemite with both yellow and pink petals.",
       "It grows at the lower elevations.",
       "commonfl"
      ],
      [
       "Gray’s lupine was first described from plants collected at Wawona.",
       "Botanists call such a place the type locality of a species.",
       "commonfl"
      ],
      [
       "A lupine that William Brewer collected near Yosemite Valley in June 1863 now carries his name.",
       "Its scientific name is Lupinus breweri.",
       "botany78"
      ]
     ]
    },
    {
     "n": "Spring annuals",
     "s": "Amsinckia, Castilleja exserta, Nemophila menziesii",
     "t": "V",
     "st": "Native.",
     "where": "Low grassy slopes.",
     "know": "Fiddlenecks carry orange-yellow flowers on a coiled tip; popcorn flowers are tiny and white; owl’s clover makes purple-pink brushes; baby blue eyes are sky-blue cups.",
     "general": true,
     "facts": [
      [
       "Fiddlenecks, popcorn flowers and owl’s clover open on Yosemite’s low slopes from March to May.",
       "Baby blue eyes are out by mid-May.",
       "bloom"
      ]
     ]
    },
    {
     "n": "Soaproot",
     "s": "Chlorogalum pomeridianum",
     "t": "HV",
     "st": "Native.",
     "where": "Dry foothill slopes and open woods.",
     "know": "A clump of long wavy leaves, then a tall branched stalk of small white flowers that open late in the day.",
     "facts": [
      [
       "Soaproot flowers open in the evening.",
       "Each has six white parts with a green midline, on a stalk that can reach 6 feet.",
       "fssoaproot"
      ],
      [
       "Soaproot gave California Indian people soap, brushes and glue.",
       "Miwok brushes were made from the fibers of the bulb, with bulb paste for a handle.",
       "soapbrush nrcsuses"
      ],
      [
       "Raw soaproot bulbs are poisonous, but baked ones are sweet.",
       "Miwok people baked them.",
       "fssoaproot bulbs"
      ]
     ]
    },
    {
     "n": "Showy milkweed",
     "s": "Asclepias speciosa",
     "t": "KHV",
     "st": "Native.",
     "where": "Meadows and open ground, low to middle elevation.",
     "why": "Food plant for monarch butterflies.",
     "know": "Gray-green velvety leaves in opposite pairs, 4 to 7 inches long; round heads of rose-purple flowers; fat woolly pods.",
     "facts": [
      [
       "Monarch butterflies lay their eggs only on milkweeds, such as Yosemite’s showy milkweed.",
       "The sap holds heart poisons, and caterpillars that eat it taste bad to birds.",
       "milkweedguide trailvalley"
      ],
      [
       "Showy milkweed sends silky seeds out of woolly pods in autumn.",
       "The pods are 3 to 5 inches long.",
       "milkweedguide trailvalley"
      ]
     ]
    },
    {
     "n": "Cow parsnip",
     "s": "Heracleum maximum",
     "t": "V",
     "st": "Native.",
     "where": "Moist meadows and streambanks.",
     "know": "Very tall coarse stalks, huge toothed leaves, flat lacy white heads.",
     "facts": [
      [
       "Cow parsnip sap can make skin blister in sunlight.",
       "The plant’s chemicals make skin very sensitive to the sun, so keep it off bare skin.",
       "cowparsnip"
      ],
      [
       "Cow parsnip holds broad, flat heads of creamy flowers over wet meadows.",
       "Each head is made of 15 to 30 smaller clusters, and the plant grows up to about 8,000 feet.",
       "trailvalley"
      ]
     ]
    },
    {
     "n": "Mariposa lilies",
     "s": "Calochortus venustus",
     "t": "HV",
     "st": "Native.",
     "where": "Gravelly ground, foothills to high country.",
     "know": "Three broad petals forming a cup, often marked inside; a few grass-like leaves that wither early.",
     "general": true,
     "facts": [
      [
       "The mariposa lily takes its name from the Spanish word for butterfly.",
       "Leichtlin’s mariposa, white with a dark purple spot on each petal, keeps to gravelly ground.",
       "trailsub"
      ],
      [
       "Miwok people roasted mariposa lily bulbs in hot ashes.",
       "After about twenty minutes they were soft like boiled potatoes.",
       "bulbs"
      ]
     ]
    },
    {
     "n": "Sierra tiger lily and Washington lily",
     "s": "Lilium parvum, Lilium washingtonianum",
     "t": "V",
     "st": "Native.",
     "where": "Tiger lily in wet meadows and along streams; Washington lily in open forest and brush.",
     "know": "The tiger lily has small orange flowers with dark spots; the Washington lily is tall, white and fragrant.",
     "general": true,
     "facts": [
      [
       "Leopard lilies bloom in Yosemite’s wet meadows.",
       "The park’s flower guide lists them beside corn lily and shooting stars.",
       "bloom"
      ],
      [
       "The Washington lily is named for Martha Washington, not for the state.",
       "Albert Kellogg named it in 1859.",
       "fswashlily"
      ],
      [
       "The Washington lily can grow as tall as a person and smells sweet.",
       "It reaches about 6.5 feet and grows from about 1,300 to 7,200 feet in its range.",
       "fswashlily"
      ]
     ]
    }
   ]
  },
  {
   "g": "Wildflowers of meadows and wet places",
   "cards": [
    {
     "n": "Parish’s yampah",
     "s": "Perideridia parishii",
     "t": "KH",
     "st": "Native.",
     "where": "Wet and moist meadows.",
     "know": "Small flat-topped white flower clusters on thin stems, with few narrow leaflets.",
     "general": true,
     "facts": [
      [
       "Parish’s yampah is one of the most common plants in Yosemite’s monitored wetlands.",
       "It turned up in 13 of 16 (our count from the monitoring data, preliminary).",
       "sienwet"
      ],
      [
       "Miwok people boiled yampah roots and ate them like potatoes.",
       "Barrett and Gifford recorded that the root is white inside.",
       "bulbs"
      ]
     ]
    },
    {
     "n": "Western bistort",
     "s": "Bistorta bistortoides",
     "t": "K",
     "st": "Native.",
     "where": "Wet meadows, middle to high elevation.",
     "know": "A short white to pale pink bottlebrush on a slender stem.",
     "general": true,
     "facts": [
      [
       "Western bistort was found in more of Yosemite’s monitored wetlands than any other flowering plant.",
       "It grew in 14 of 16 (our count, preliminary).",
       "sienwet"
      ]
     ]
    },
    {
     "n": "Other common wetland flowers",
     "s": "Hypericum anagalloides, Viola macloskeyi, Oreostemma alpigenum, Erythranthe primuloides",
     "t": "K",
     "st": "Native.",
     "where": "Wet meadows and fens.",
     "know": "Tinker’s penny is a low mat with small salmon-yellow flowers; Macloskey’s violet is small and white; alpine aster carries one purple head; primrose monkeyflower is a tiny yellow flower on a hair-thin stalk.",
     "general": true,
     "facts": [
      [
       "Tinker’s penny, Macloskey’s violet, alpine aster and primrose monkeyflower are common in Yosemite’s wetlands.",
       "Each turned up in 11 or more of 16 (our count, preliminary).",
       "sienwet"
      ]
     ]
    },
    {
     "n": "Shooting stars",
     "s": "Primula jeffreyi",
     "t": "KV",
     "st": "Native.",
     "where": "Wet meadows, middle elevation to subalpine.",
     "know": "Nodding magenta flowers with petals swept back and a dark point below.",
     "facts": [
      [
       "Bees shake pollen out of shooting stars by buzzing.",
       "The buzz shakes the pollen loose.",
       "commonfl cebrshoot"
      ],
      [
       "Jeffrey’s shooting star is the most common shooting star in Yosemite.",
       "It grew in 8 of 16 monitored wetlands (our count, preliminary).",
       "commonfl sienwet"
      ]
     ]
    },
    {
     "n": "Corn lily",
     "s": "Veratrum californicum",
     "t": "KHV",
     "st": "Native, poisonous.",
     "where": "Damp meadows and seeps.",
     "know": "Tall thick stalk with broad ribbed leaves like a young corn plant; cream-white flowers at the top.",
     "facts": [
      [
       "Corn lily roots are 5 to 10 times as poisonous as its leaves.",
       "The plant stands about 5 to 6.5 feet tall in damp meadows and seeps.",
       "arsveratrum"
      ],
      [
       "A chemical from corn lily helped open a new way to treat cancer.",
       "Sheep that ate it in Idaho in the 1950s bore lambs with one eye; the cause, cyclopamine, blocks a growth signal that two cancer drugs now target.",
       "cyclopamine"
      ]
     ]
    },
    {
     "n": "Larkspurs and monkshood",
     "s": "Delphinium, Aconitum columbianum",
     "t": "V",
     "st": "Native, poisonous.",
     "where": "Wet meadows and streambanks; some larkspurs on drier ground.",
     "know": "Spikes of blue to purple spurred flowers above deeply cut leaves.",
     "general": true,
     "facts": [
      [
       "Larkspurs are poisonous from root to flower.",
       "They have killed many grazing cattle.",
       "arslarkspur"
      ],
      [
       "Larkspur flowers carry a spur, while monkshood flowers wear a hood.",
       "Both are tall, with blue to purple flowers.",
       "arslarkspur"
      ]
     ]
    },
    {
     "n": "Elephant’s head",
     "s": "Pedicularis groenlandica, Pedicularis attollens",
     "t": "V",
     "st": "Native.",
     "where": "Wet meadows, subalpine.",
     "know": "A spike of small pink-purple flowers, each shaped like an elephant’s head.",
     "facts": [
      [
       "Each tiny flower of elephant’s head looks like an elephant’s head.",
       "You can see the broad forehead, two floppy ears and a raised trunk.",
       "trailsub"
      ],
      [
       "Little elephant’s head takes some of its food from the roots of other plants.",
       "The park’s flower guide calls it a root parasite.",
       "commonfl"
      ]
     ]
    },
    {
     "n": "Paintbrushes",
     "s": "Castilleja miniata",
     "t": "V",
     "st": "Native.",
     "where": "From dry slopes to wet subalpine meadows.",
     "know": "Brushes of red or orange; most of the color is in leaf-like bracts, not petals.",
     "general": true,
     "facts": [
      [
       "Paintbrushes are partial parasites that tap the roots of other plants.",
       "They still make some of their own food.",
       "commonfl"
      ]
     ]
    },
    {
     "n": "Monkeyflowers",
     "s": "Erythranthe guttata",
     "t": "HV",
     "st": "Native. Two rare kinds are under rare plants.",
     "where": "Seeps, streambanks and moist gravel, foothills to high country.",
     "why": "Yosemite is where classic experiments on how new species arise were run.",
     "know": "Two-lipped flowers, yellow, pink or red; the lips look a bit like a face.",
     "general": true,
     "facts": [
      [
       "Yosemite has 28 species of monkeyflower.",
       "Researchers there have studied how wet or dry a spot each kind can take.",
       "monkeyblog"
      ],
      [
       "A monkeyflower’s two-lipped stigma closes when something touches it.",
       "The stigma is the part that catches pollen.",
       "commonfl"
      ],
      [
       "Near Wawona, bees and hummingbirds chose different monkeyflowers.",
       "In a test with hybrid plants, bees favored large, pale flowers, and hummingbirds favored red ones rich in nectar.",
       "schemske99"
      ],
      [
       "Changing one color gene changed which animals came to a monkeyflower.",
       "At Mather, the swap gave the red species 74 times as many bee visits, and the pink species 68 times as many hummingbird visits.",
       "bradshaw03"
      ],
      [
       "The pink Lewis’ monkeyflower and the scarlet monkeyflower rarely cross, partly because each draws its own visitors.",
       "A 2003 study found that natural barriers stop about 99.9% of gene flow between them.",
       "ramsey03"
      ],
      [
       "The pink Lewis’ monkeyflower mostly grows higher than the scarlet one.",
       "In herbarium records it averages about 7,400 feet, against about 3,700 feet for the scarlet.",
       "ramsey03"
      ]
     ]
    },
    {
     "n": "Crimson and alpine columbines",
     "s": "Aquilegia formosa, Aquilegia pubescens",
     "t": "HV",
     "st": "Native.",
     "where": "Crimson in moist forest and streamsides; alpine columbine in high rocky places.",
     "know": "Five long spurs. Red and yellow below, pale and upright up high.",
     "facts": [
      [
       "Crimson columbine is built for hummingbirds, and alpine columbine for hawk moths.",
       "The red one has long spurs; the alpine one holds pale flowers upright.",
       "commonfl"
      ],
      [
       "Crimson and alpine columbine stay apart partly because each suits a different place and a different pollinator.",
       "A study along a slope from lower crimson to higher alpine columbines found their genetic markers followed the habitat.",
       "hodges94"
      ]
     ]
    },
    {
     "n": "Fireweed",
     "s": "Chamaenerion angustifolium",
     "t": "KV",
     "st": "Native.",
     "where": "Burned and disturbed ground, moist places.",
     "know": "Tall spikes of rose-pink flowers, narrow leaves whose veins do not reach the edge.",
     "facts": [
      [
       "Fireweed is quick to colonize burned ground.",
       "One plant can produce 80,000 seeds, each with a tuft of silk.",
       "fsfireweed"
      ],
      [
       "Fireweed leaf veins stop short of the leaf edge.",
       "Its pink spikes bloom from June to September.",
       "fsfireweed"
      ]
     ]
    },
    {
     "n": "Sierra lessingia",
     "s": "Lessingia leptoclada",
     "t": "H",
     "st": "Native.",
     "where": "Roadsides and dry flats.",
     "know": "Small lavender flower heads on wiry gray stems.",
     "general": true,
     "facts": [
      [
       "Sierra lessingia was first discovered in Yosemite Valley.",
       "It grows along roadsides and in dry flats.",
       "commonfl"
      ]
     ]
    },
    {
     "n": "Yarrow",
     "s": "Achillea millefolium",
     "t": "H",
     "st": "Native.",
     "where": "Nearly everywhere, low to high.",
     "why": "The plant in a famous field experiment.",
     "know": "Feathery leaves, flat white flower heads.",
     "general": true,
     "facts": [
      [
       "Yarrow helped show that plants are fitted to the places they live.",
       "Scientists grew yarrow from the coast to the Sierra side by side in gardens near sea level, at Mather (4,500 feet) and at 10,000 feet near the park’s eastern edge.",
       "clausen dirzo"
      ],
      [
       "Scientists are re-running a famous yarrow study about 90 years later.",
       "They want to see how the plants’ fit to their places holds up as the climate changes.",
       "dirzo"
      ]
     ]
    }
   ]
  },
  {
   "g": "Flowers of the high country and bare rock",
   "cards": [
    {
     "n": "Mountain pride",
     "s": "Penstemon newberryi",
     "t": "V",
     "st": "Native.",
     "where": "Rocky places and granite gravel.",
     "know": "Low mats with deep pink, two-lipped tubes.",
     "facts": [
      [
       "Mountain pride splashes deep pink across rocky places in summer.",
       "It grows about a foot tall, blooms from June to August and draws bees.",
       "mtnpride"
      ]
     ]
    },
    {
     "n": "Pussy paws",
     "s": "Calyptridium umbellatum",
     "t": "V",
     "st": "Native.",
     "where": "Open sandy and gravelly flats, up to tree line.",
     "know": "A flat rosette with soft round heads of pink to white flowers at the ends of leaning stems.",
     "facts": [
      [
       "Pussy paws stand up in the warmth of day and lie down in the cool of evening.",
       "The soft pink and white heads look like a kitten’s paw, and the plant grows up to tree line.",
       "trailvalley"
      ]
     ]
    },
    {
     "n": "Spreading phlox and sulfur buckwheat",
     "s": "Phlox diffusa, Eriogonum umbellatum",
     "t": "V",
     "st": "Native.",
     "where": "Gravelly slopes.",
     "know": "Phlox in low white or lilac mats; buckwheat in round yellow heads.",
     "general": true,
     "facts": [
      [
       "Spreading phlox makes low mats of white to lilac flowers on gravel slopes.",
       "Each mat is about 3 to 10 inches across.",
       "hubbard"
      ]
     ]
    },
    {
     "n": "Sierra primrose",
     "s": "Primula suffrutescens",
     "t": "V",
     "st": "Native. An old park account calls it rare here, so no places are given.",
     "know": "Creeping woody stems, spoon-shaped toothed leaves, rose-purple to crimson flowers.",
     "facts": [
      [
       "Sierra primrose is a small, shrubby plant with crimson to purple flowers that smell sweet.",
       "Helen Sharsmith called it one of the rarest and most beautiful of the park’s small alpine plants (1934).",
       "ynn"
      ]
     ]
    },
    {
     "n": "Sky pilot",
     "s": "Polemonium eximium",
     "t": "SV",
     "st": "Native. Endemic to the Sierra Nevada.",
     "where": "The highest peaks only.",
     "know": "Dense blue-lavender heads, tiny crowded leaflets, sticky, with a musky smell.",
     "general": true,
     "facts": [
      [
       "Sky pilot grows only on or near the tops of the highest peaks.",
       "Its blue-lavender heads smell musky and sweet, and it can hang on in cracks with almost no soil.",
       "trailalp"
      ]
     ]
    },
    {
     "n": "Alpine gold",
     "s": "Hulsea algida",
     "t": "SV",
     "st": "Native.",
     "where": "Rocky peaks above tree line.",
     "know": "Like a large yellow dandelion with long toothed leaves, and sticky.",
     "facts": [
      [
       "Alpine gold looks like a giant dandelion on the high peaks.",
       "It grows from about 10,000 to 13,000 feet, smells of balsam, and was first collected on Mount Dana in 1865.",
       "trailalp"
      ]
     ]
    },
    {
     "n": "Alpine buttercup and steer’s head",
     "s": "Ranunculus eschscholtzii, Dicentra uniflora",
     "t": "V",
     "st": "Native.",
     "where": "High gravel, streamlets and snowbank edges.",
     "know": "Steer’s head is a single tiny pink flower shaped like a cow skull on a leafless stem.",
     "general": true,
     "facts": [
      [
       "Alpine buttercup can bloom right beside melting snowbanks.",
       "Its flowers, up to three quarters of an inch wide, also line gravelly streamlets in July and August.",
       "commonfl hubbard"
      ],
      [
       "Steer’s head is a tiny flower that is easy to walk past.",
       "Its leafless stems stand only 1 to 3 inches high, and it is among the first flowers of the high country.",
       "bloom hubbard"
      ]
     ]
    }
   ]
  },
  {
   "g": "Forest plants, and plants that live off others",
   "cards": [
    {
     "n": "Snow plant",
     "s": "Sarcodes sanguinea",
     "t": "V",
     "st": "Native.",
     "where": "Conifer forest, seen most often from 4,000 to 7,700 feet.",
     "why": "It makes no food from light. A fungus brings it sugar from living trees.",
     "know": "Bright red all over, with no green leaves. Look in May.",
     "page": "snowplant",
     "facts": []
    },
    {
     "n": "Pinedrops",
     "s": "Pterospora andromedea",
     "t": "V",
     "st": "Native.",
     "where": "Conifer forest.",
     "know": "Tall, unbranched, sticky reddish stalks with hanging urn-shaped flowers. Dry brown stalks mark the spot later.",
     "facts": [
      [
       "Pinedrops send up tall, sticky, reddish stalks hung with small urn-shaped flowers.",
       "The dried stalks stay standing long after flowering.",
       "fspinedrops"
      ]
     ]
    },
    {
     "n": "Spotted coralroot",
     "s": "Corallorhiza maculata",
     "t": "V",
     "st": "Native.",
     "where": "Conifer forest floor.",
     "why": "An orchid.",
     "know": "Leafless reddish-brown stems with small spotted orchid flowers.",
     "general": true,
     "facts": [
      [
       "Coralroot orchids mostly do not make their own food.",
       "Most have no working green and live off fungi in their roots.",
       "fscoralroot"
      ]
     ]
    },
    {
     "n": "Sugar stick",
     "s": "Allotropa virgata",
     "t": "V",
     "st": "Native, and rare on the park’s species list.",
     "know": "Stems striped red and white like a candy stick.",
     "general": true,
     "facts": []
    },
    {
     "n": "Dwarf mistletoes",
     "s": "Arceuthobium",
     "t": "K",
     "st": "Native parasites of conifers.",
     "where": "Forest.",
     "know": "Small yellow-green jointed shoots on branches; thick tangles of twigs called brooms. Oak mistletoe is a different plant.",
     "general": true,
     "facts": [
      [
       "Fishers in the southern Sierra often rest in big trees full of mistletoe.",
       "In one study the rest trees were large and often infested.",
       "purcell09"
      ],
      [
       "California spotted owls sometimes nest on mistletoe brooms.",
       "A broom is a thick tangle of branches that the mistletoe causes.",
       "spotowl"
      ]
     ]
    }
   ]
  },
  {
   "g": "Rare and protected plants (no places are given)",
   "cards": [
    {
     "n": "Yosemite bog-orchid",
     "s": "Platanthera yosemitensis",
     "t": "PS",
     "st": "Rare; nine known sites when named (2007).",
     "know": "A thin wand of very small yellowish-green flowers.",
     "general": true,
     "facts": [
      [
       "The Yosemite bog-orchid is the only orchid found only in the Sierra Nevada.",
       "Botanists Peggy Moore, Alison Colwell and Charles Sheviak named it as a new species in 2007.",
       "yborchid"
      ],
      [
       "The Yosemite bog-orchid was collected in 1923 and then went unnoticed for seventy years.",
       "George Henry Grinnell collected it, and botanists found it again in 1993.",
       "yborchid"
      ],
      [
       "The Yosemite bog-orchid smells so strong that people compare it to horse corrals or strong cheese.",
       "The smell may draw mosquitoes or flies to pollinate it.",
       "yborchid"
      ]
     ]
    },
    {
     "n": "Yosemite woolly sunflower",
     "s": "Eriophyllum nubigenum",
     "t": "PS",
     "st": "California Native Plant Society rank 1B, Forest Service sensitive.",
     "know": "A tiny woolly-white annual with small yellow heads.",
     "general": true,
     "facts": [
      [
       "The Yosemite woolly sunflower was believed extinct until a botanist found it again in 1980.",
       "Katherine Brandegee first collected it in 1883.",
       "rare2010"
      ],
      [
       "The Yosemite woolly sunflower is a tiny annual of granite gravel.",
       "It lives only in the central Sierra, in fewer than twenty known places, often in the shelter of shrubs or boulders.",
       "rare2010"
      ]
     ]
    },
    {
     "n": "Congdon’s woolly sunflower",
     "s": "Eriophyllum congdonii",
     "t": "PS",
     "st": "State rare, California Native Plant Society rank 1B, Forest Service sensitive.",
     "know": "A small annual with woolly stems and yellow daisy heads.",
     "general": true,
     "facts": [
      [
       "Congdon’s woolly sunflower lives only in a small part of the Sierra foothills.",
       "California listed it as rare in 1982, and a weed, yellow star-thistle, is its main threat.",
       "rare2010"
      ]
     ]
    },
    {
     "n": "Yosemite onion",
     "s": "Allium yosemitense",
     "t": "PS",
     "st": "State rare, California Native Plant Society rank 1B, Forest Service sensitive.",
     "know": "An onion, with a round cluster of pale flowers on a leafless stalk.",
     "general": true,
     "facts": [
      [
       "Enid Michael first collected the Yosemite onion in 1922.",
       "California lists it as rare, and it grows on rocky outcrops and scree.",
       "rare2010"
      ]
     ]
    },
    {
     "n": "Congdon’s lewisia",
     "s": "Lewisia congdonii",
     "t": "PS",
     "know": "A tuft of long narrow leaves and sprays of small pink flowers.",
     "general": true,
     "facts": [
      [
       "Congdon’s lewisia sends its roots deep into cracks in rock.",
       "It flowers by early spring and dies back for the summer.",
       "rare2010"
      ]
     ],
     "st": "State rare, and Forest Service sensitive."
    },
    {
     "n": "Yosemite lewisia",
     "s": "Lewisia disepala",
     "t": "PS",
     "st": "California Native Plant Society rank 1B, Forest Service sensitive.",
     "know": "A tiny tuft of fleshy leaves with pale flowers close to the gravel.",
     "general": true,
     "facts": [
      [
       "Yosemite lewisia blooms very early, on thin granite gravel.",
       "Trampling and camping on flat gravel pans can crush its tiny plants.",
       "rare2010"
      ]
     ]
    },
    {
     "n": "Short-leaved hulsea",
     "s": "Hulsea brevifolia",
     "t": "PS",
     "st": "California Native Plant Society rank 1B, Forest Service sensitive.",
     "know": "A sticky plant with yellow daisy heads.",
     "general": true,
     "facts": [
      [
       "Short-leaved hulsea lives only in the Sierra Nevada, in openings in the mountain forest.",
       "In the park, road work and perhaps a lack of fire threaten it.",
       "rare2010"
      ]
     ]
    },
    {
     "n": "Mountain lady’s slipper",
     "s": "Cypripedium montanum",
     "t": "PV",
     "st": "California Native Plant Society rank 4, Forest Service sensitive.",
     "know": "A white pouch-shaped lip and twisted brown side petals.",
     "general": true,
     "facts": [
      [
       "Collecting is the main direct threat to the mountain lady’s slipper orchid in the park.",
       "Some plants may also not come up every year.",
       "rare2010"
      ]
     ]
    },
    {
     "n": "Round-leaved sundew",
     "s": "Drosera rotundifolia",
     "t": "PV",
     "st": "Rare on the park’s species list; give no places.",
     "know": "Tiny round leaves covered with red sticky hairs.",
     "general": true,
     "facts": [
      [
       "The round-leaved sundew eats insects caught on the sticky hairs of its leaves.",
       "The meals make up for nutrients missing from the wet soil.",
       "feissundew"
      ],
      [
       "The round-leaved sundew is rare in Yosemite’s wet meadows.",
       "Changes in water, and perhaps in acidity, can harm it.",
       "rare2010"
      ]
     ]
    },
    {
     "n": "Pansy and slender-stemmed monkeyflowers",
     "s": "Erythranthe pulchella, Erythranthe filicaulis",
     "t": "PS",
     "st": "Both California Native Plant Society rank 1B, Forest Service sensitive.",
     "know": "Very small annuals; the colors are given in the facts.",
     "facts": [
      [
       "The pansy monkeyflower wears two colors: purple above and yellow below.",
       "It is rare and known from only three Sierra counties.",
       "rare2010"
      ],
      [
       "The slender-stemmed monkeyflower is a tiny reddish-purple annual on long, thin stalks.",
       "It is listed as rare and threatened.",
       "rare2010"
      ]
     ]
    },
    {
     "n": "Slender lupine and Bolander’s clover",
     "s": "Lupinus gracilentus, Trifolium bolanderi",
     "t": "PS",
     "st": "California Native Plant Society rank 1B.",
     "facts": [
      [
       "Slender lupine lives only in a small part of the high Sierra.",
       "It grows in wet gaps in lodgepole pine forest.",
       "rare2010"
      ],
      [
       "Bolander’s clover grows only in the central Sierra Nevada.",
       "It is listed as rare in California and elsewhere.",
       "rare2010"
      ]
     ]
    },
    {
     "n": "Tompkins’ sedge",
     "s": "Carex tompkinsii",
     "t": "PS",
     "st": "State rare, California Native Plant Society rank 4.",
     "facts": [
      [
       "Tompkins’ sedge is a rare sedge found only in the Sierra Nevada.",
       "It lives on river terraces and shady low slopes, where weeds, building and fuel work threaten it.",
       "rare2010"
      ]
     ]
    },
    {
     "n": "Mountain bent grass",
     "s": "Agrostis humilis",
     "t": "P",
     "st": "California Native Plant Society rank 2, Forest Service watch list.",
     "know": "Very small and fine. From a distance, stunted shorthair reedgrass can pass for it.",
     "facts": [
      [
       "Mountain bent grass is a tiny grass of wet edges around high lakes and ponds.",
       "It is rare in California but more common elsewhere.",
       "rare2010"
      ]
     ]
    }
   ]
  },
  {
   "g": "Grasses, sedges and rushes",
   "cards": [
    {
     "n": "Shorthair sedge",
     "s": "Carex filifolia",
     "t": "K",
     "st": "Native.",
     "where": "Dry subalpine and alpine meadows.",
     "know": "Short, wiry tufts with a single small spike.",
     "general": true,
     "facts": [
      [
       "Shorthair sedge is the main plant of many dry high-country meadows.",
       "It is a small sedge of well-drained sandy soils on slopes, ridges and meadow edges.",
       "nvcsedge"
      ]
     ]
    },
    {
     "n": "Shorthair reedgrass",
     "s": "Calamagrostis breweri",
     "t": "K",
     "st": "Native.",
     "where": "Moist subalpine meadows. It shares a nickname with shorthair sedge but is a different plant.",
     "know": "A short, dense sod of fine leaves.",
     "general": true,
     "facts": [
      [
       "Shorthair reedgrass forms the sod of many wetter high-country meadows.",
       "It dominates moist Sierra meadows that flood for part of the year.",
       "nvcreed"
      ]
     ]
    },
    {
     "n": "Wetland sedges, rushes and grasses",
     "s": "Eleocharis quinqueflora",
     "t": "K",
     "st": "Native. Among them are few-flowered spikerush, Holm’s Rocky Mountain sedge, Donner woodrush and bluejoint.",
     "where": "Wet meadows and fens.",
     "know": "Sedges have edges, rushes are round and grasses have joints. That is true of many, not all.",
     "general": true,
     "facts": [
      [
       "Spikerush and Holm’s sedge are among the most common grass-like plants in Yosemite’s wetlands.",
       "Each turned up in 10 of 16; Donner woodrush and bluejoint grass in 9, tufted hairgrass in 5 (our count, preliminary).",
       "sienwet"
      ]
     ]
    },
    {
     "n": "Deergrass",
     "s": "Muhlenbergia rigens",
     "t": "H",
     "st": "Native.",
     "where": "Foothill meadows and streamsides.",
     "know": "Large fountain-shaped bunches with long thin flower stalks.",
     "general": true,
     "facts": [
      [
       "Deergrass was a main foundation material of Miwok coiled baskets.",
       "Barrett and Gifford found it second only to willow, and one basket can take thousands of flower stalks.",
       "coiled deergrass"
      ]
     ]
    },
    {
     "n": "Santa Barbara sedge (white root)",
     "s": "Carex barbarae",
     "t": "H",
     "st": "Native to California but not on the park’s species list. It is here for its place in Miwok basketry.",
     "where": "Foothill streamsides.",
     "know": "A tall sedge that spreads in large patches.",
     "general": true,
     "facts": [
      [
       "Miwok weavers wrapped some coiled baskets with the root of a sedge.",
       "Barrett and Gifford found root of Carex barbarae in 21 baskets, after redbud sapwood in 73.",
       "coiled"
      ]
     ]
    }
   ]
  },
  {
   "g": "Ferns and horsetails",
   "cards": [
    {
     "n": "Bracken",
     "s": "Pteridium aquilinum",
     "t": "KHV",
     "st": "Native.",
     "where": "Open forest and meadow edges.",
     "know": "One stout stalk holding a broad triangular frond.",
     "facts": [
      [
       "Bracken’s long black underground stems gave Miwok weavers their dark patterns.",
       "Barrett and Gifford found bracken root the material most used for brown and black designs.",
       "coiled"
      ],
      [
       "Bracken fronds are triangles 2 to 4 feet tall.",
       "The spore cases line the rolled edges of the leaflets.",
       "sierraferns"
      ]
     ]
    },
    {
     "n": "Giant chain fern",
     "s": "Woodwardia fimbriata",
     "t": "HV",
     "st": "Native.",
     "where": "Places where water seeps all year.",
     "know": "Very long arching fronds with chain-like rows of spore cases underneath.",
     "facts": [
      [
       "The giant chain fern is the largest native fern of the Sierra.",
       "Its fronds grow 3 to 8 feet long, where water seeps all year.",
       "sierraferns"
      ],
      [
       "The giant chain fern is named for its chains of spore cases beside each midvein.",
       "Some California weavers dyed its fibers red with alder for baskets.",
       "sierraferns"
      ]
     ]
    },
    {
     "n": "Goldback fern",
     "s": "Pentagramma triangularis",
     "t": "HV",
     "st": "Native.",
     "where": "Foothill slopes, to about 4,500 feet.",
     "know": "A small triangular frond, 3 to 12 inches, golden underneath.",
     "facts": [
      [
       "The back of a goldback fern frond is coated in golden powder.",
       "In dry weather the fronds curl up and the plant goes dormant.",
       "sierraferns"
      ],
      [
       "A goldback fern frond leaves a gold print on dark cloth.",
       "California Indian people also chewed the fern for toothache.",
       "sierraferns"
      ]
     ]
    },
    {
     "n": "Coffee fern and other rock ferns",
     "s": "Pellaea andromedifolia, Pellaea mucronata, Pellaea breweri",
     "t": "HV",
     "st": "Native.",
     "where": "Dry rocky slopes and granite.",
     "know": "Wiry stalks and small leaflets.",
     "facts": [
      [
       "Coffee fern curls its leaflets into shapes like coffee berries.",
       "It turns bronze-purple in dry summers on rocky foothill slopes.",
       "sierraferns"
      ],
      [
       "Bird’s-foot fern carries its leaflets in threes, like a bird’s foot.",
       "Miwok people dug its long underground stems for brown basket color, as Barrett and Gifford recorded.",
       "sierraferns"
      ],
      [
       "Brewer’s cliff brake is a brittle little fern tucked among high granite rocks.",
       "It grows from about 7,000 to 11,000 feet.",
       "sierraferns"
      ]
     ]
    },
    {
     "n": "Horsetails",
     "s": "Equisetum",
     "t": "HV",
     "st": "Native.",
     "where": "Wet sandy ground and streambanks.",
     "know": "Hollow, jointed green stems with a toothed sheath at each joint.",
     "facts": [
      [
       "Horsetail stems are hollow, jointed and gritty with silica.",
       "California Indians polished arrows with them, and some kinds are called scouring rush.",
       "sierraferns"
      ]
     ]
    },
    {
     "n": "Moonworts (grape ferns)",
     "s": "Botrychium",
     "t": "PV",
     "st": "Native, and some are treated as rare.",
     "know": "A tiny stalk with one leafy blade and a spike of bead-like spore cases.",
     "general": true,
     "facts": [
      [
       "Moonworts are tiny ferns only 2 to 5 inches tall.",
       "They hide among meadow sedges and are easy to step on.",
       "sierraferns"
      ]
     ]
    }
   ]
  },
  {
   "g": "Mosses and fens",
   "cards": [
    {
     "n": "Wetland mosses",
     "s": "Philonotis, Aulacomnium, Sphagnum",
     "t": "K",
     "st": "Native.",
     "where": "Wet meadows, seeps and fens.",
     "know": "Peat moss forms soft cushions with a tuft of branches on top; the others need a hand lens.",
     "general": true,
     "facts": [
      [
       "Philonotis and Aulacomnium are common mosses of Yosemite’s wetlands.",
       "Philonotis turned up in 14 of 16 monitored wetlands and Aulacomnium in 12 (our count, preliminary).",
       "sienwet"
      ],
      [
       "Peat moss grows in half of Yosemite’s monitored wetlands.",
       "It turned up in 8 of 16 (our count, preliminary).",
       "sienwet"
      ]
     ]
    },
    {
     "n": "Fens and the peat they build",
     "t": "K",
     "where": "Slopes and meadows where water seeps all year.",
     "know": "Spongy, peaty ground.",
     "general": true,
     "facts": [
      [
       "Mountain fens in Yosemite have stored about 850 pounds of carbon per acre each year.",
       "That is the average over the last 50 years; over 100 years it was about 670 pounds.",
       "usgsfens"
      ],
      [
       "A fen takes thousands of years to build its peat.",
       "Peat builds where soil stays soaked, and California’s dry summers do not allow true bogs.",
       "fsfens"
      ]
     ]
    },
    {
     "n": "What moss experts have found",
     "t": "HP",
     "where": "From the sequoia groves to the high country.",
     "know": "Most species need a hand lens or a microscope.",
     "general": true,
     "topic": true,
     "facts": [
      [
       "Henry Bolander was collecting mosses in the Mariposa Grove in 1864.",
       "A project formalized in 2004 has since gathered more than 3,000 moss and liverwort specimens from the park.",
       "ucdmoss"
      ],
      [
       "One moss new to science was described from Yosemite.",
       "It is called Pseudoleskea tribulosa and is known from only a very special high-country habitat.",
       "ucdmoss"
      ]
     ]
    }
   ]
  },
  {
   "g": "Weeds",
   "cards": [
    {
     "n": "The whole picture",
     "t": "K",
     "topic": true,
     "facts": [
      [
       "Yosemite has 275 kinds of plants that came from elsewhere, beside more than 1,450 native kinds.",
       "Twenty-eight of the newcomers have turned up since 2012.",
       "invplants"
      ]
     ]
    },
    {
     "n": "Yellow star-thistle",
     "s": "Centaurea solstitialis",
     "t": "KV",
     "st": "Invasive.",
     "where": "Dry, low, disturbed ground.",
     "know": "Yellow heads ringed by long sharp spines.",
     "facts": [
      [
       "Yellow star-thistle causes a disease in horses that has no treatment.",
       "It is called chewing disease.",
       "ucipm"
      ],
      [
       "Yellow star-thistle came from the Mediterranean and reached California around 1850.",
       "It arrived by way of South America, and a deep root lets it reach water underground.",
       "ucipm feisthistle"
      ],
      [
       "The park released insects at El Portal in 1994 and 1995 to fight yellow star-thistle.",
       "They are living controls that attack the weed.",
       "invtreat"
      ]
     ]
    },
    {
     "n": "Himalayan and cut-leaved blackberry",
     "s": "Rubus armeniacus, Rubus laciniatus",
     "t": "KV",
     "st": "Invasive.",
     "where": "The Valley and other low, disturbed places.",
     "know": "Thorny arching canes with leaves of several leaflets; on cut-leaved blackberry the leaflets are deeply slashed.",
     "general": true,
     "facts": [
      [
       "Blackberry weeds draw bears into busy parts of Yosemite.",
       "The park’s weed program treats Himalayan blackberry as a priority.",
       "invplants"
      ],
      [
       "Work crews cut Yosemite’s blackberry cover by 93% in ten years.",
       "It had peaked at 130 acres of canopy.",
       "invplan24"
      ],
      [
       "In Yosemite you may eat as many Himalayan blackberries as you like.",
       "Other berries are limited to one pint a day, to eat right away.",
       "rules"
      ],
      [
       "Himalayan blackberry once covered about 80 acres of Yosemite Valley.",
       "It grew mostly near developed areas. Bears and birds spread its seeds.",
       "invplants"
      ],
      [
       "At its worst, Himalayan blackberry covered 130 acres of the park.",
       "About 100 of those acres were along the Merced River. Crews have been cutting it back.",
       "ipmp24"
      ]
     ]
    },
    {
     "n": "Velvet grass, bull thistle and cheatgrass",
     "s": "Holcus lanatus, Cirsium vulgare, Bromus tectorum",
     "t": "K",
     "st": "Invasive.",
     "where": "Velvet grass in wet meadows; bull thistle in meadows and disturbed ground; cheatgrass on dry disturbed ground.",
     "know": "Velvet grass is soft and gray-green in dense wet patches; bull thistle has rough leaves and spiny wings down the stem; cheatgrass has drooping heads that turn from green to reddish to tan.",
     "general": true,
     "facts": [
      [
       "Velvet grass was first recorded in Yosemite in 1919.",
       "The park had ranked it a high-priority weed by 2006.",
       "invmgmt"
      ],
      [
       "Bull thistle is Yosemite’s most widespread high-priority weed.",
       "Volunteers remove most of it by hand.",
       "invplan24"
      ],
      [
       "Cheatgrass can change how often land burns.",
       "It came from Eurasia in the 1800s, and its barbed seeds hitch rides on socks and fur.",
       "invplants lavocheat"
      ]
     ]
    },
    {
     "n": "Weeds on the watch list",
     "s": "Chondrilla juncea, Centaurea stoebe, Carduus pycnocephalus",
     "t": "K",
     "st": "Invasive.",
     "where": "Roadsides and disturbed ground.",
     "know": "Rush skeletonweed has stiff, nearly bare stems with small yellow flowers. Spotted knapweed has purple heads over black-tipped scales. Italian thistle has small heads and winged, spiny stems. Medusahead has long twisted bristles. Jointed goatgrass has a thin spike that breaks into joints.",
     "general": true,
     "facts": [
      [
       "Rush skeletonweed was found along El Portal Road in 2013.",
       "The park treats it as a priority weed, with Italian thistle, spotted knapweed, medusahead and jointed goatgrass.",
       "invplan24 invplants"
      ],
      [
       "The park’s goal for spotted knapweed is to get rid of it altogether.",
       "The 2024 work plan lists it for eradication.",
       "invplan24"
      ]
     ]
    },
    {
     "n": "Mullein, Kentucky bluegrass and reed canary grass",
     "s": "Verbascum thapsus, Poa pratensis, Phalaris arundinacea",
     "t": "K",
     "st": "Introduced.",
     "where": "Mullein on disturbed and burned ground; the two grasses in meadows.",
     "know": "Mullein has a woolly rosette, then a tall yellow spike; reed canary grass is tall and broad-leaved.",
     "general": true,
     "facts": [
      [
       "A mullein seed can wait in the soil for decades.",
       "The first year brings a woolly rosette and the second a yellow spike that can pass 8 feet.",
       "lavomullein"
      ],
      [
       "Kentucky bluegrass, a common lawn grass, invades wet meadows in the Sierra.",
       "A U.S. Geological Survey study of Yosemite’s weeds lists it.",
       "gerlach"
      ],
      [
       "The park watches for reed canary grass in Yosemite Valley.",
       "It is on the list of weeds to catch early.",
       "invplan24"
      ]
     ]
    }
   ]
  },
  {
   "g": "Fungi",
   "cards": [
    {
     "n": "Fungi as a whole",
     "t": "K",
     "topic": true,
     "facts": [
      [
       "Yosemite may hold thousands of kinds of fungi.",
       "The first park-wide survey, led by Tom Bruns and Dennis Desjardin, had more than 500 specimens when it was described.",
       "fungsurvey"
      ]
     ]
    },
    {
     "n": "Morels",
     "s": "Morchella",
     "t": "KV",
     "st": "Native.",
     "where": "Burned conifer forest, the spring after fire.",
     "know": "A honeycombed cap on a hollow stem. False morels are poisonous.",
     "general": true,
     "facts": [
      [
       "Morels can come up thickly the spring after a Yosemite fire.",
       "After the 2013 Rim Fire, scientists counted about 685 per acre in an old forest, mostly in clumps and most often on completely burned ground.",
       "larson16 sefsmorel"
      ],
      [
       "In Yosemite you may pick up to one pint of edible mushrooms per person per day.",
       "The park’s rules say they must be cut, not pulled.",
       "rules"
      ]
     ]
    },
    {
     "n": "Death cap",
     "s": "Amanita phalloides",
     "t": "V",
     "st": "Deadly, and introduced to California.",
     "where": "Near oaks, including developed areas.",
     "know": "Pale greenish cap, white gills, a ring on the stalk and a cup at the base. Never use these marks to decide that a mushroom is safe.",
     "general": true,
     "facts": [
      [
       "A death cap, one of the deadliest mushrooms, has been found in a Yosemite Valley picnic area.",
       "A volunteer fungus survey reported it in 2011.",
       "fungsurvey11"
      ],
      [
       "Death cap poisoning can start more than six hours after the meal and cause liver failure.",
       "If you are not sure what a mushroom is, don’t eat it.",
       "ucdmush"
      ]
     ]
    },
    {
     "n": "Oyster mushroom and worm-trapping fungi",
     "s": "Pleurotus",
     "t": "V",
     "st": "Native.",
     "where": "Dead hardwood.",
     "know": "Pale fan-shaped caps in tiers, with gills running down the stalk.",
     "general": true,
     "facts": [
      [
       "Oyster mushrooms catch and digest tiny roundworms.",
       "Threads of the fungus lure and paralyze them, and some other fungi snare worms with loops.",
       "shrooms"
      ]
     ]
    },
    {
     "n": "Truffles and root partner fungi",
     "s": "Rhizopogon",
     "t": "K",
     "where": "In forest soil, under the trees they partner with.",
     "why": "Most trees depend on root fungi, and truffles feed wildlife.",
     "know": "Lumpy, potato-like fungi below the surface.",
     "general": true,
     "facts": [
      [
       "Northern flying squirrels eat underground truffles and spread their spores.",
       "In a Sierra forest south of Yosemite, fungal spores turned up in 99% of their droppings.",
       "meyer05 ucdsquirrel"
      ],
      [
       "In a Yosemite forest, burned and unburned areas held about the same weight and variety of truffles.",
       "But truffles turned up more often where it had not burned.",
       "meyer08"
      ],
      [
       "Spores of root fungi survived the Rim Fire in the soil next to Yosemite.",
       "A truffle-like fungus, Rhizopogon, became more common, while the number of kinds fell from about 32 to 20.",
       "glassman16"
      ]
     ]
    },
    {
     "n": "Root fungi of giant sequoias",
     "t": "K",
     "st": "Native.",
     "where": "The sequoia groves.",
     "know": "Not visible to visitors; they live in and on the roots.",
     "general": true,
     "facts": [
      [
       "Giant sequoias partner with a different kind of root fungus than sugar pines do.",
       "Under Yosemite’s sequoias scientists found more arbuscular fungi, and under sugar pines more of the other main kind, called ectomycorrhizal.",
       "carey20 seqfs"
      ],
      [
       "Rotten roots are behind many fallen giant sequoias.",
       "In one study of 33 toppled trees, decayed roots played a part in two of every three.",
       "seqfs"
      ]
     ]
    },
    {
     "n": "Annosus root disease",
     "s": "Heterobasidion",
     "t": "KV",
     "st": "Native pathogen.",
     "where": "Conifer forest, including Yosemite Valley.",
     "why": "A native fungus that history made worse in the Valley.",
     "know": "A widening patch of dead and dying trees, with shelf-like growths at old stumps.",
     "general": true,
     "facts": [
      [
       "A root fungus in Yosemite Valley spreads about 2 feet a year from tree to tree.",
       "A 1989 study mapped 158 infected patches.",
       "marosy89"
      ],
      [
       "Trees with annosus root disease can fall without warning.",
       "To protect people, one Yosemite project cut 249 trees over three years, nearly 90% of the tall trees around the infected spots.",
       "west89"
      ],
      [
       "Fire suppression and drained meadows helped annosus root disease spread in Yosemite Valley.",
       "Dense young conifers and thousands of cut stumps gave the fungus new places to start.",
       "slaughter99"
      ]
     ]
    },
    {
     "n": "White pine blister rust",
     "s": "Cronartium ribicola",
     "t": "KP",
     "st": "Introduced disease.",
     "where": "Wherever sugar pine and whitebark pine grow.",
     "why": "Kills sugar pine and whitebark pine.",
     "know": "Orange blisters on the bark in spring and dead red-brown branches.",
     "general": true,
     "facts": [
      [
       "White pine blister rust, a fungus from Asia, infects many of Yosemite’s sugar pines.",
       "In one study it was found in about two of every three unburned study plots and one in four burned plots.",
       "sugarnps fsblister"
      ],
      [
       "White pine blister rust cannot finish its life cycle without a second plant, such as a currant or gooseberry.",
       "It reached North America around 1900 and was seen in the West in 1921.",
       "fsblister"
      ]
     ]
    },
    {
     "n": "Honey mushroom, shelf fungi and snowbank fungi",
     "s": "Armillaria",
     "t": "KV",
     "st": "Native.",
     "where": "Forest trees, logs and stumps; snowbank fungi at the edges of melting snow.",
     "facts": [
      [
       "Honey mushrooms can mark a root disease that kills trees.",
       "Look for honey-colored caps with a ring, white fans under the bark and black cord-like strands.",
       "fidlarm"
      ],
      [
       "The red belt conk is a shelf fungus with a dark top and a red rim.",
       "It decays wood.",
       "fidldecay"
      ],
      [
       "Sulfur shelf fungus is orange on top and sulfur-yellow below.",
       "It is common on red fir.",
       "fidldecay"
      ],
      [
       "Some mountain fungi fruit under the snow and melt little caves around themselves.",
       "In western mountains they appear from about 4,900 to 12,500 feet; in the Sierra, look as the snow pulls back.",
       "snowfungi ffsc"
      ]
     ]
    }
   ]
  },
  {
   "g": "Lichens and snow algae",
   "cards": [
    {
     "n": "Lichens as a group",
     "t": "K",
     "where": "Rock, bark and soil, up to the highest summits.",
     "know": "Crusts, leafy rosettes and hanging tufts.",
     "general": true,
     "topic": true,
     "facts": [
      [
       "A 2013 inventory recorded 562 kinds of lichens in Yosemite.",
       "That was 461 more than the park’s database had listed, including five never before recorded in North America.",
       "hutten13"
      ],
      [
       "Climbers helped lichen experts sample Yosemite’s cliffs.",
       "In September 2009 ten leading lichen specialists met in the park for its first Lichen Blitz.",
       "lichen"
      ],
      [
       "One rare lichen found in Yosemite, Solorina spongiosa, had been known from only one other California site.",
       "It turned up during the survey of the park’s lichens.",
       "lichen"
      ]
     ]
    },
    {
     "n": "Wolf lichen",
     "s": "Letharia vulpina",
     "t": "V",
     "st": "Native.",
     "where": "Bark and dead wood of conifers.",
     "know": "Bright chartreuse, bushy tufts.",
     "facts": [
      [
       "Wolf lichen gets its chartreuse color from a poisonous pigment called vulpinic acid.",
       "Northwest Coast peoples used the lichen as a yellow dye.",
       "cameo"
      ]
     ]
    },
    {
     "n": "Rock tripe",
     "s": "Umbilicaria",
     "t": "V",
     "st": "Native.",
     "where": "Rock faces.",
     "know": "Leathery leaf-like discs held to the rock at one point.",
     "facts": [
      [
       "Rock tripe is a leafy lichen that holds onto rock by one central point.",
       "It is gray-brown, sometimes greenish.",
       "rocktripe"
      ]
     ]
    },
    {
     "n": "Orange lichens",
     "s": "Xanthoria",
     "t": "V",
     "st": "Native.",
     "where": "Sunny rock.",
     "know": "Bright orange crusts and rosettes on rock.",
     "facts": [
      [
       "Bright orange lichens often mark the perches of birds.",
       "Some love the nitrogen in droppings; an Alaska park finds them where birds of prey hang out.",
       "bela"
      ]
     ]
    },
    {
     "n": "Crust lichens on granite",
     "s": "Rhizocarpon",
     "t": "K",
     "st": "Native.",
     "where": "Bare granite and glacial boulders.",
     "why": "They are used to date rocks.",
     "know": "Map lichen is a yellow-green crust cut by black lines, like a map.",
     "general": true,
     "facts": [
      [
       "Lichens on old Sierra glacial rubble can read thousands of years younger than the rubble is.",
       "On one set of moraines the lichens read 2,000 to 3,000 years old, though the rubble is at least 10,000 years older; the researchers say forest shade had killed the first crusts.",
       "scuderi13"
      ]
     ]
    },
    {
     "n": "Horsehair and beard lichens",
     "s": "Bryoria, Usnea, Alectoria",
     "t": "K",
     "st": "Native.",
     "where": "Hanging from conifers.",
     "why": "They feed wildlife and show air pollution.",
     "know": "Horsehair lichen is dark and stringy; beard lichen is pale green and stringy.",
     "general": true,
     "facts": [
      [
       "Flying squirrels eat the dark horsehair lichen that hangs from conifers.",
       "In a southern Sierra study it was part of their diet.",
       "meyer05"
      ],
      [
       "Beard and horsehair lichens are sensitive to dirty air.",
       "Lichens have no roots or outer skin, so they soak up what the air carries.",
       "lichen"
      ]
     ]
    },
    {
     "n": "Watermelon snow",
     "s": "Chlamydomonas nivalis",
     "t": "V",
     "where": "Old snow in the high country in summer.",
     "why": "Visitors ask why the snow is pink.",
     "know": "Pink or red patches on old snow. It is living algae, so do not eat it.",
     "facts": [
      [
       "Pink “watermelon snow” is colored by living algae.",
       "In Sierra tests, ultraviolet light slowed the red algae’s photosynthesis by about a quarter, against 85% for green snow algae from shady woods.",
       "thomasduval95"
      ],
      [
       "Red algae did not make Sierra snowfields noticeably darker on average in one study.",
       "Dirt on the snow did lower how much light it reflected.",
       "thomasduval95"
      ]
     ]
    }
   ]
  }
 ]
};
