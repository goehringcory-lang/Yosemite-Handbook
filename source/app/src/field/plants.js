// The species cards of the “Plants” page. Each card: name n, scientific name s, tags t (K key, P at risk, S Sierra,
// H history, V visitors ask), status st, where, why it matters, how to know it, our own counts, a full page, and facts
// in the same form as the files in ../facts.
export const PLANTS = {
 "title": "Plants by type",
 "lede": "About 1,500 flowering plant species grow in Yosemite alongside ferns, mosses, fungi, and lichens. Explore key species sorted by type; trees have their own page. Leave rare plants undisturbed where you find them.",
 "groups": [
  {
   "g": "Shrubs of the foothills and canyons",
   "cards": [
    {
     "n": "Chamise",
     "s": "Adenostoma fasciculatum",
     "t": "K",
     "st": "Uncommon on the park species list.",
     "where": "Hot, dry foothill slopes.",
     "why": "The signature shrub of California chaparral.",
     "know": "Bundles of tiny needle-like leaves about a quarter inch long, clusters of small white flowers, reddish young stems, and shreddy gray mature bark.",
     "facts": [
      [
       "Chamise leaves resemble tiny pine needles.",
       "About a quarter inch long, they grow in tight bundles and stay green year-round.",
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
     "why": "A fire-following foothill shrub that deer browse year-round.",
     "know": "Stiff branches, small firm leaves in opposite pairs, and early spring flowers from February to April.",
     "facts": [
      [
       "Buckbrush seed pods burst open with an audible pop.",
       "In spring, splitting capsules can fling seeds about 35 feet.",
       "feisceacun"
      ],
      [
       "Fire kills buckbrush, and new shrubs regenerate from seed.",
       "Heat breaks the dormancy of seeds waiting in the soil.",
       "feisceacun"
      ],
      [
       "Bacteria in buckbrush roots enrich soil with nitrogen.",
       "One estimate places the contribution at about 54 pounds per acre each year.",
       "feisceacun"
      ]
     ]
    },
    {
     "n": "Whiteleaf and Mariposa manzanita",
     "s": "Arctostaphylos viscida",
     "t": "KHV",
     "st": "Mariposa manzanita (ssp. mariposa) is common; whiteleaf manzanita (ssp. viscida) is uncommon.",
     "where": "Dry foothill and lower forest slopes.",
     "why": "A defining shrub of dry foothill country, an important bear food, and a traditional Native American food.",
     "know": "Smooth dark red-brown bark, pale silvery leaves, and small bell-shaped flowers; grows 3 to 13 feet tall.",
     "facts": [
      [
       "Fire often kills whiteleaf manzanita, prompting a new crop to sprout from seed.",
       "Its hard-coated seeds wait in the soil until fire breaks their dormancy.",
       "manzwhite"
      ],
      [
       "Manzanita leaves can angle edge-on toward the sun.",
       "Turning edgewise keeps leaves cooler and conserves water on hot days.",
       "manzwhite"
      ],
      [
       "Manzanita means “little apple” in Spanish.",
       "The name refers to the small apple-shaped berries that ripen in late summer.",
       "littleapple"
      ],
      [
       "Yosemite’s black bears feed heavily on manzanita berries.",
       "A study published in 1983 found manzanita berries and acorns dominated their late-summer and fall diet.",
       "graber83"
      ],
      [
       "Native American peoples made a refreshing cider from dried manzanita berries.",
       "People also chewed the leaves to ease thirst and burned the dense wood to heat cooking stones.",
       "plantuse"
      ]
     ]
    },
    {
     "n": "Western redbud",
     "s": "Cercis occidentalis",
     "t": "HV",
     "st": "Common.",
     "where": "Below about 5,000 feet, including along Highway 140 up to and past Arch Rock.",
     "why": "Brings the first burst of spring color to the lower canyon and provides prized basketry shoots.",
     "know": "Pink-purple pea-like flowers emerging before heart-shaped leaves, followed by dark red pods.",
     "facts": [
      [
       "Western redbud blooms before its leaves emerge.",
       "Clusters of pink-purple, pea-shaped flowers open first, followed by rounded heart-shaped leaves.",
       "redbudblog"
      ],
      [
       "Dark red seed pods from the previous year often hang on western redbud branches.",
       "The flat pods resemble pea pods.",
       "redbudblog"
      ]
     ]
    },
    {
     "n": "Poison oak",
     "s": "Toxicodendron diversilobum",
     "t": "V",
     "st": "Uncommon on the park species list, though common up to 5,000 feet in the Sierra Nevada parks to the south.",
     "where": "Foothills and lower canyons, including along El Portal Road.",
     "why": "The single plant Yosemite visitors most need to recognize.",
     "know": "Leaflets usually in threes with rounded lobes, glossy new growth, red or yellow fall foliage, whitish berries, and bare stems in winter.",
     "facts": [
      [
       "Poison oak can cause a skin rash even in winter.",
       "Its irritating oil remains active year-round, including on bare winter stems.",
       "npspoison"
      ],
      [
       "Never burn poison oak.",
       "Inhaling its smoke can trigger a severe reaction.",
       "npspoison"
      ],
      [
       "Poison oak leaflets usually grow in threes, though not always.",
       "Some stems carry five, seven, or nine leaflets.",
       "npspoison"
      ],
      [
       "Poison oak grows as either a shrub or a climbing vine.",
       "Shady spots favor climbing vines, while full sun produces dense bushes.",
       "npspoison"
      ]
     ]
    },
    {
     "n": "Mock orange",
     "s": "Philadelphus lewisii",
     "t": "H",
     "st": "Uncommon.",
     "where": "A 1958 park reference lists it among foothill plants.",
     "why": "Its straight shoots made prized arrow shafts.",
     "know": "Fragrant flowering shrub growing 4 to 11 feet tall.",
     "facts": [
      [
       "Mock orange shoots made prized arrow shafts.",
       "Arrow makers selected straight second-year shoots.",
       "plantuse wfsfoot"
      ]
     ]
    },
    {
     "n": "Western spicebush",
     "s": "Calycanthus occidentalis",
     "t": "H",
     "st": "Uncommon.",
     "where": "Moist, shady streambanks and canyons below about 5,000 feet.",
     "why": "Bears unusual wine-red flowers and supplied lightweight arrow shafts.",
     "know": "Fragrant wine-red flowers in May and June, paired with aromatic leaves.",
     "facts": [
      [
       "Western spicebush bears wine-red flowers with a strong fragrance.",
       "It blooms in May and June in moist, shady spots, and its leaves are scented too.",
       "arbspice calspice"
      ],
      [
       "Western spicebush shoots made lightweight arrow shafts.",
       "Its wood was softer than mock orange.",
       "plantuse"
      ]
     ]
    },
    {
     "n": "Sourberry",
     "s": "Rhus",
     "t": "H",
     "why": "Tribal members continue to gather its shoots for basket weaving today.",
     "facts": [
      [
       "Tribal basket weavers gather sourberry sticks for weaving.",
       "Yosemite’s traditional plant gathering page highlights a Southern Sierra Miwuk Nation grandmother and granddaughter harvesting sourberry together.",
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
     "st": "Arctic, Eastwood’s, Jepson’s, Orestera, and tea-leaved willows are common; several species are uncommon, and a few are rare.",
     "where": "From foothill rivers up to low mats near alpine summits.",
     "why": "Stabilize streambanks, shelter wildlife, and provide enduring basketry material.",
     "know": "Simple leaves arranged alternately along the stem, with male and female catkins on separate plants.",
     "facts": [
      [
       "Some Yosemite willows stand only 4 to 6 inches tall.",
       "Alpine willows hug moist slopes near tree line.",
       "broadleaf"
      ],
      [
       "Willow twigs were widely used in basketry.",
       "C. Frank Brockman’s 1947 park tree book documents this use.",
       "broadleaf"
      ]
     ]
    },
    {
     "n": "Mountain misery (bear clover)",
     "s": "Chamaebatia foliolosa",
     "t": "KV",
     "st": "Common.",
     "where": "Open pine forest from about 2,000 to 7,000 feet.",
     "why": "Carpets the forest floor under ponderosa pines and carries low-intensity surface fire.",
     "know": "Low shrub (half a foot to 2 feet tall) with sticky, fern-like leaves and a pungent resinous scent.",
     "facts": [
      [
       "Mountain misery gives off a strong scent throughout the growing season.",
       "Its sticky, fern-like leaves release the odor, which deters most grazing animals.",
       "feischafol"
      ],
      [
       "Mountain misery resprouts quickly from its roots after fire.",
       "Its resinous foliage ignites easily and helps carry surface fires.",
       "feischafol"
      ],
      [
       "Black-tailed deer browse mountain misery, mostly in winter.",
       "Deer eat more of it than other wildlife species do.",
       "feischafol"
      ],
      [
       "Mountain misery is also known as kit-kee-dizze.",
       "The US Forest Service lists it among the shrub’s common names.",
       "feischafol"
      ]
     ]
    },
    {
     "n": "Deer brush",
     "s": "Ceanothus integerrimus",
     "t": "K",
     "st": "Common.",
     "where": "Lower and middle montane forests.",
     "why": "A primary forage shrub for deer and an energetic fire follower.",
     "know": "Loose, spreading shrub 3 to 18 feet tall with clusters of white, lilac, or pink flowers; sheds most leaves during dry summers.",
     "facts": [
      [
       "Deer brush can drop most of its leaves during summer.",
       "Shedding foliage helps the shrub conserve water through the dry season.",
       "deerbrush"
      ]
     ]
    },
    {
     "n": "Western azalea",
     "s": "Rhododendron occidentale",
     "t": "V",
     "st": "Common.",
     "where": "Streambanks and damp ground.",
     "why": "Fragrant, showy, and toxic in every part.",
     "know": "Clusters of 5 to 20 white to pink flowers marked with a yellow stripe or blotch.",
     "facts": [
      [
       "Western azalea’s fragrance carries far across meadows and canyons.",
       "Its scent can travel more than 100 meters, over 300 feet.",
       "fsazalea"
      ],
      [
       "Every part of western azalea is poisonous, including its nectar.",
       "Enjoy its scent, but never taste any part of the plant.",
       "ucazalea"
      ],
      [
       "Western azalea has bloomed beneath oaks at the west end of El Capitan Meadow.",
       "A park blog featured its white, yellow-splashed blossoms there in June 2013.",
       "azaleablog"
      ]
     ]
    },
    {
     "n": "Creek dogwood",
     "s": "Cornus sericea",
     "t": "HV",
     "st": "Listed as both common and uncommon.",
     "where": "Streambanks and moist soils.",
     "why": "Adds vivid red stems to winter landscapes and supplies basketry shoots.",
     "know": "Smooth-edged leaves in opposite pairs, white to bluish berries, and bright red winter bark.",
     "facts": [
      [
       "Creek dogwood stems turn bright red in winter.",
       "Miwok weavers gathered young red shoots in winter for select baskets.",
       "plantuse"
      ],
      [
       "Bears, birds, and small mammals eat creek dogwood berries.",
       "Deer also browse the stems.",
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
     "why": "Feeds many birds, provides hollow wood for traditional flutes, and hosts a federally threatened beetle.",
     "know": "Flat-topped clusters of cream-colored flowers followed by small berries; usually 6.5 to 13 feet tall.",
     "facts": [
      [
       "People have crafted traditional flutes from elderberry stems.",
       "Removing the soft core leaves a naturally hollow tube.",
       "feissamnigc"
      ],
      [
       "Raw elderberry roots and stems are poisonous.",
       "Never chew on raw stems or roots.",
       "feissamnigc"
      ],
      [
       "Many birds eat blue elderberries and disperse their seeds.",
       "Bluebirds, house finches, and woodpeckers all feed on the fruit.",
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
     "why": "Produces nutritious nuts for wildlife and people, plus straight shoots prized for basketry.",
     "know": "Toothed, hairy leaves and nuts enclosed in stiff, long-beaked husks.",
     "facts": [
      [
       "California hazelnuts grow inside stiff husks tipped with a long beak.",
       "The nuts develop in clusters of two to six.",
       "feiscorcor"
      ],
      [
       "Native American peoples burned hazel patches to foster nuts and straight basketry shoots.",
       "Light fires roasted fallen nuts and stimulated straight shoots the following year. This account comes from hazel country generally, not solely Yosemite.",
       "feiscorcor"
      ],
      [
       "Jays help plant California hazel across the forest.",
       "Steller’s jays and scrub-jays cache the nuts underground, spreading the shrub.",
       "feiscorcor"
      ]
     ]
    },
    {
     "n": "Sierra gooseberry and currants",
     "s": "Ribes roezlii",
     "t": "K",
     "st": "Wax currant is common; Sierra gooseberry grows in the Crane Flat forest study plot.",
     "where": "Forests from about 3,500 to 8,500 feet.",
     "why": "Feeds wildlife and serves as an alternate host for the rust fungus killing white pines.",
     "know": "Prickly stems and spine-covered fruit.",
     "facts": [
      [
       "Sierra gooseberry fruit bristles with sharp spines.",
       "Its stems are prickly as well.",
       "feisribroe"
      ],
      [
       "Gooseberry seeds can lie dormant in forest soil for decades.",
       "Seeds buried for 40 years have still germinated.",
       "feisribroe"
      ],
      [
       "Gooseberries and currants host the fungal rust that kills white pines.",
       "Large-scale eradication of these shrubs failed to halt the disease.",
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
     "where": "Montane chaparral and open forest from about 5,000 to 7,000 feet, ranging higher with Jeffrey pine.",
     "why": "The dominant manzanita of Yosemite’s middle and upper forests.",
     "know": "3 to 7 feet tall, with smooth reddish bark and bright evergreen leaves.",
     "facts": [
      [
       "Greenleaf manzanita can resprout within 10 days to 3 weeks after a fire.",
       "Dormant buds inside a woody burl at its base survive the heat.",
       "feisarcpat"
      ],
      [
       "Greenleaf manzanita seeds can remain dormant in soil for centuries.",
       "Fire or other soil disturbance triggers them to germinate.",
       "feisarcpat"
      ]
     ]
    },
    {
     "n": "Pinemat manzanita",
     "s": "Arctostaphylos nevadensis",
     "t": "K",
     "st": "Common.",
     "where": "Forests and rocky slopes from 2,000 to 10,000 feet across its range.",
     "why": "Forms the low evergreen carpet beneath high-elevation conifers.",
     "know": "Low, spreading mat 1 to 2 feet high.",
     "facts": [
      [
       "Fire kills pinemat manzanita, which regenerates exclusively from seed.",
       "Seedlings emerge during the first growing season following fire.",
       "feisarcnev"
      ],
      [
       "Bears, deer, coyotes, and birds eat pinemat manzanita berries.",
       "Forest rodents feed on them too.",
       "feisarcnev"
      ]
     ]
    },
    {
     "n": "Bush chinquapin",
     "s": "Chrysolepis sempervirens",
     "t": "K",
     "st": "Common.",
     "where": "Dry slopes, most common from 1,500 to 6,000 feet and reaching much higher.",
     "why": "A foundational shrub of mountain chaparral.",
     "know": "Evergreen leaves with golden undersides and nuts tucked inside spiny burs.",
     "facts": [
      [
       "Bush chinquapin leaves shimmer gold underneath.",
       "Turn a leaf over to see the golden sheen; its nuts ripen inside spiny burs.",
       "feischrsem"
      ],
      [
       "Bush chinquapin sprouts vigorously after fire.",
       "New stems shoot up from its roots, root crown, and stump.",
       "feischrsem"
      ]
     ]
    },
    {
     "n": "Huckleberry oak",
     "s": "Quercus vacciniifolia",
     "t": "K",
     "st": "Common.",
     "where": "Dry, windswept ridges and rocky slopes up to about 10,000 feet.",
     "why": "A dwarf evergreen oak blanketing exposed high-elevation ridges.",
     "know": "Spreading evergreen shrub 2 to 4 feet tall that bears tiny acorns.",
     "facts": [
      [
       "Huckleberry oak is a true oak standing only 2 to 4 feet tall.",
       "It blankets dry, windswept ridges as high as about 10,000 feet.",
       "feisquevac"
      ],
      [
       "Bears, deer, grouse, and quail eat huckleberry oak acorns.",
       "Rodents and songbirds feed on them as well.",
       "feisquevac"
      ]
     ]
    },
    {
     "n": "Mountain whitethorn",
     "s": "Ceanothus cordulatus",
     "t": "K",
     "st": "Common.",
     "where": "Open slopes from about 2,100 to 11,000 feet.",
     "why": "Provides essential summer forage for mule deer and thrives after fire.",
     "know": "Flat-topped shrub 2 to 5 feet tall with spiny twig tips and leaves showing three main veins.",
     "facts": [
      [
       "Mountain whitethorn tips its branches with sharp spines.",
       "Each small leaf displays three main veins radiating from the base.",
       "feisceacor"
      ],
      [
       "Mountain whitethorn forms a major share of Sierra Nevada mule deer summer diets.",
       "Deer cannot thrive on whitethorn alone and do best when combining it with other forage.",
       "feisceacor"
      ],
      [
       "Fire rejuvenates mountain whitethorn.",
       "It can resprout from its stump while heat stimulates buried seeds to germinate.",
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
     "why": "One of the showiest low shrubs in Yosemite’s high country.",
     "know": "Needle-like leaves and clusters of broad bell-shaped flowers on short upright stems.",
     "facts": [
      [
       "Red mountain heather looks as if it carries pine needles.",
       "Each “needle” is actually a narrow leaf with tightly rolled margins.",
       "calheather"
      ]
     ]
    },
    {
     "n": "White heather",
     "s": "Cassiope mertensiana",
     "t": "V",
     "st": "Common.",
     "where": "Rocky ridges and beneath granite ledges near tree line.",
     "why": "A signature shrub of high rocky ledges.",
     "know": "Dainty white hanging bell flowers on stems up to 12 inches tall.",
     "facts": [
      [
       "White heather hangs tiny white bells along rocky ledges near tree line.",
       "Its woody stems rarely exceed about 12 inches high.",
       "wfshigh"
      ]
     ]
    },
    {
     "n": "Alpine laurel",
     "s": "Kalmia polifolia",
     "t": "V",
     "st": "Common.",
     "where": "Wet meadows, lake shores, streams, and boggy ground.",
     "why": "Uses a spring-loaded pollination trigger.",
     "know": "Usually under 8 inches tall, with deep pink bowl-shaped flowers.",
     "facts": [
      [
       "Alpine laurel catapults pollen onto visiting bees.",
       "Its stamens stay cocked like springs in tiny petal pockets until a landing bumble bee trips them.",
       "fskalmia"
      ],
      [
       "Alpine laurel is suspected of being poisonous.",
       "All laurels in its group are suspected of poisoning people and livestock, though it is rarely eaten.",
       "fskalmia"
      ]
     ]
    },
    {
     "n": "Dwarf bilberry and western blueberry",
     "s": "Vaccinium caespitosum, Vaccinium uliginosum",
     "t": "V",
     "st": "Both are common.",
     "where": "Meadow margins and damp subalpine forest.",
     "why": "Miniature blueberry relatives carpeting high meadows.",
     "know": "Very low shrubs bearing small blueberry-like fruit.",
     "facts": [
      [
       "Dwarf bilberry, a low relative of the blueberry, grows around Tuolumne Meadows.",
       "A park survey found it common on dry meadow margins, especially along tree line.",
       "tuolveg"
      ]
     ]
    },
    {
     "n": "Mountain sagebrush",
     "s": "Artemisia tridentata",
     "t": "V",
     "st": "Uncommon; Rothrock’s sagebrush (A. rothrockii) is common.",
     "where": "Dry high-meadow edges and slopes.",
     "why": "The aromatic silver-gray shrub of dry high country.",
     "know": "Aromatic gray evergreen leaves often ending in three teeth, giving rise to the species name tridentata.",
     "facts": [
      [
       "Fire kills mountain sagebrush, which cannot resprout.",
       "Populations must recover entirely from seed.",
       "feisarttriv"
      ],
      [
       "Tuolumne Meadows was the only meadow in one park survey with patches of sagebrush.",
       "Researchers suggested that historic livestock grazing may explain its presence there.",
       "tuolveg"
      ]
     ]
    }
   ]
  },
  {
   "g": "Wildflowers of the low slopes and Yosemite Valley",
   "cards": [
    {
     "n": "Poppies",
     "s": "Eschscholzia caespitosa, Eschscholzia californica",
     "t": "HV",
     "st": "Native; both appear on the park species list as uncommon.",
     "where": "Dry grassy and rocky slopes at low elevation.",
     "why": "Includes the California poppy, California’s official state flower.",
     "know": "Four bright orange petals above finely divided blue-green leaves; California poppy has a flat pink rim beneath the flower that tufted poppy lacks.",
     "general": true,
     "facts": [
      [
       "Tufted poppies are among the earliest wildflowers to open on Yosemite’s lower slopes.",
       "Yosemite’s wildflower guide lists them blooming from March to May.",
       "bloom"
      ],
      [
       "The California poppy, California’s state flower, closes its petals every night.",
       "It remains closed on cloudy days as well.",
       "fspoppy"
      ]
     ]
    },
    {
     "n": "Lupines",
     "s": "Lupinus stiversii",
     "t": "HV",
     "st": "Native. The rare slender lupine appears under rare plants.",
     "where": "Spider and harlequin lupines grow on low slopes, while other lupine species climb high into the mountains.",
     "know": "Leaflets radiating like fingers from a central point and tall spikes of pea-like flowers.",
     "general": true,
     "facts": [
      [
       "Harlequin lupine is Yosemite’s only lupine with both yellow and pink petals.",
       "It grows at lower elevations.",
       "commonfl"
      ],
      [
       "Gray’s lupine was first described from specimens collected at Wawona.",
       "Botanists call the site where a species was first collected its type locality.",
       "commonfl"
      ],
      [
       "A lupine that William Brewer collected near Yosemite Valley in June 1863 bears his name.",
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
     "know": "Fiddlenecks hold orange-yellow flowers along a coiled tip, popcorn flowers are tiny and white, owl’s clover forms purple-pink brushes, and baby blue eyes open sky-blue cups.",
     "general": true,
     "facts": [
      [
       "Fiddlenecks, popcorn flowers, and owl’s clover bloom on Yosemite’s lower slopes from March to May.",
       "Baby blue eyes join them by mid-May.",
       "bloom"
      ]
     ]
    },
    {
     "n": "Soaproot",
     "s": "Chlorogalum pomeridianum",
     "t": "HV",
     "st": "Native.",
     "where": "Dry foothill slopes and open woodlands.",
     "know": "Basal clump of long wavy leaves sending up a tall branched stalk of small white flowers that open late in the day.",
     "facts": [
      [
       "Soaproot flowers open in the evening.",
       "Each blossom has six white petals marked with a green midline, held on a stalk up to 6 feet tall.",
       "fssoaproot"
      ],
      [
       "Soaproot provided Native American peoples of California with soap, brushes, and glue.",
       "Miwok craftspeople bound bulb fibers into brushes using cooked bulb paste as a handle.",
       "soapbrush nrcsuses"
      ],
      [
       "Raw soaproot bulbs are poisonous, yet slow-baked bulbs become sweet.",
       "Miwok people baked the bulbs for food.",
       "fssoaproot bulbs"
      ]
     ]
    },
    {
     "n": "Showy milkweed",
     "s": "Asclepias speciosa",
     "t": "KHV",
     "st": "Native.",
     "where": "Meadows and open ground from low to middle elevations.",
     "why": "Essential host plant for monarch butterfly caterpillars.",
     "know": "Velvety gray-green leaves in opposite pairs 4 to 7 inches long, globe-shaped heads of rose-purple flowers, and stout woolly seed pods.",
     "facts": [
      [
       "Monarch butterflies lay their eggs exclusively on milkweeds, including Yosemite’s showy milkweed.",
       "Toxic sap protects caterpillars that eat the leaves by making them distasteful to birds.",
       "milkweedguide trailvalley"
      ],
      [
       "Showy milkweed releases silky-plumed seeds from woolly pods in autumn.",
       "The pods grow 3 to 5 inches long.",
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
     "know": "Tall coarse stalks, broad toothed leaves, and flat lacy heads of white flowers.",
     "facts": [
      [
       "Cow parsnip sap can cause painful skin blisters in sunlight.",
       "Compounds in the sap make skin acutely sensitive to UV light, so keep it off bare skin.",
       "cowparsnip"
      ],
      [
       "Cow parsnip lifts broad, flat umbrellas of creamy flowers above wet meadows.",
       "Each head combines 15 to 30 smaller clusters, and the plant ranges up to about 8,000 feet.",
       "trailvalley"
      ]
     ]
    },
    {
     "n": "Mariposa lilies",
     "s": "Calochortus venustus",
     "t": "HV",
     "st": "Native.",
     "where": "Gravelly ground from the foothills into the high country.",
     "know": "Three broad cup-forming petals, often vividly marked inside, above a few narrow grass-like leaves that wither early.",
     "general": true,
     "facts": [
      [
       "The mariposa lily takes its name from the Spanish word for butterfly.",
       "Leichtlin’s mariposa, white with a dark purple spot on each petal, favors gravelly soils.",
       "trailsub"
      ],
      [
       "Miwok people roasted mariposa lily bulbs in hot ashes.",
       "After about twenty minutes, the bulbs softened to the texture of boiled potatoes.",
       "bulbs"
      ]
     ]
    },
    {
     "n": "Sierra tiger lily and Washington lily",
     "s": "Lilium parvum, Lilium washingtonianum",
     "t": "V",
     "st": "Native.",
     "where": "Sierra tiger lily grows in wet meadows and along streams; Washington lily favors open forest and brush.",
     "know": "Sierra tiger lily has small spotted orange blossoms; Washington lily stands tall with fragrant white flowers.",
     "general": true,
     "facts": [
      [
       "Leopard lilies bloom in Yosemite’s wet meadows.",
       "Yosemite’s wildflower guide groups them alongside corn lily and shooting stars.",
       "bloom"
      ],
      [
       "The Washington lily honors Martha Washington rather than the state.",
       "Botanist Albert Kellogg named the species in 1859.",
       "fswashlily"
      ],
      [
       "The sweet-scented Washington lily can grow taller than a person.",
       "It reaches about 6.5 feet high and grows from about 1,300 to 7,200 feet across its range.",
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
     "know": "Small flat-topped white flower clusters on slender stems with few narrow leaflets.",
     "general": true,
     "facts": [
      [
       "Parish’s yampah is one of the most widespread plants in Yosemite’s monitored wetlands.",
       "It occurred in 13 of 16 monitored wetlands (our count from the monitoring data, preliminary).",
       "sienwet"
      ],
      [
       "Miwok people boiled yampah roots and ate them like potatoes.",
       "Ethnographers Samuel Barrett and Edward Gifford noted that the root is white inside.",
       "bulbs"
      ]
     ]
    },
    {
     "n": "Western bistort",
     "s": "Bistorta bistortoides",
     "t": "K",
     "st": "Native.",
     "where": "Wet meadows from middle to high elevations.",
     "know": "Short white to pale pink bottlebrush flower spike atop a slender stem.",
     "general": true,
     "facts": [
      [
       "Western bistort appeared in more of Yosemite’s monitored wetlands than any other flowering plant.",
       "It grew in 14 of 16 monitored wetlands (our count, preliminary).",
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
     "know": "Tinker’s penny forms a low mat with salmon-yellow flowers, Macloskey’s violet is tiny and white, alpine aster bears a single purple head, and primrose monkeyflower lifts a small yellow blossom on a thread-thin stalk.",
     "general": true,
     "facts": [
      [
       "Tinker’s penny, Macloskey’s violet, alpine aster, and primrose monkeyflower are staples of Yosemite’s wetlands.",
       "Each occurred in 11 or more of 16 monitored wetlands (our count, preliminary).",
       "sienwet"
      ]
     ]
    },
    {
     "n": "Shooting stars",
     "s": "Primula jeffreyi",
     "t": "KV",
     "st": "Native.",
     "where": "Wet meadows from middle elevations to the subalpine zone.",
     "know": "Nodding magenta blossoms with swept-back petals and a dark pointed tip below.",
     "facts": [
      [
       "Bumble bees release pollen from shooting stars through buzz pollination.",
       "High-frequency wing vibrations shake the pollen loose from the flower.",
       "commonfl cebrshoot"
      ],
      [
       "Jeffrey’s shooting star is Yosemite’s most common shooting star.",
       "It grew in 8 of 16 monitored wetlands (our count, preliminary).",
       "commonfl sienwet"
      ]
     ]
    },
    {
     "n": "Corn lily",
     "s": "Veratrum californicum",
     "t": "KHV",
     "st": "Native; poisonous.",
     "where": "Damp meadows and seeps.",
     "know": "Stout, tall stalk wrapped in broad ribbed leaves resembling young corn, topped with cream-white flowers.",
     "facts": [
      [
       "Corn lily roots are 5 to 10 times more poisonous than its leaves.",
       "The plant stands about 5 to 6.5 feet tall in damp meadows and seeps.",
       "arsveratrum"
      ],
      [
       "A chemical isolated from corn lily opened a new avenue in cancer treatment.",
       "Sheep that grazed the plant in Idaho in the 1950s bore one-eyed lambs; the active compound, cyclopamine, blocks a growth pathway now targeted by two cancer drugs.",
       "cyclopamine"
      ]
     ]
    },
    {
     "n": "Larkspurs and monkshood",
     "s": "Delphinium, Aconitum columbianum",
     "t": "V",
     "st": "Native; poisonous.",
     "where": "Wet meadows and streambanks, with some larkspurs on drier slopes.",
     "know": "Spikes of blue to purple spurred flowers rising above deeply divided leaves.",
     "general": true,
     "facts": [
      [
       "Larkspurs are toxic from root to blossom.",
       "They have poisoned large numbers of grazing cattle.",
       "arslarkspur"
      ],
      [
       "Larkspur blossoms feature a backward spur, whereas monkshood flowers form a rounded hood.",
       "Both stand tall with rich blue to purple blooms.",
       "arslarkspur"
      ]
     ]
    },
    {
     "n": "Elephant’s head",
     "s": "Pedicularis groenlandica, Pedicularis attollens",
     "t": "V",
     "st": "Native.",
     "where": "Subalpine wet meadows.",
     "know": "Dense spike of small pink-purple flowers, each shaped unmistakably like an elephant’s head.",
     "facts": [
      [
       "Each tiny blossom of elephant’s head resembles a miniature elephant.",
       "Look closely to spot the broad forehead, two floppy ears, and upturned trunk.",
       "trailsub"
      ],
      [
       "Little elephant’s head draws part of its nutrition from the roots of neighboring plants.",
       "Yosemite’s wildflower guide describes it as a root parasite.",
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
     "know": "Red or orange flower brushes whose color comes mainly from leaf-like bracts rather than petals.",
     "general": true,
     "facts": [
      [
       "Paintbrushes are partial root parasites that tap neighboring plants for water and nutrients.",
       "Their green leaves still produce part of their own food through photosynthesis.",
       "commonfl"
      ]
     ]
    },
    {
     "n": "Monkeyflowers",
     "s": "Erythranthe guttata",
     "t": "HV",
     "st": "Native. Two rare species appear under rare plants.",
     "where": "Seeps, streambanks, and moist gravel from foothills to high country.",
     "why": "Yosemite hosted landmark field experiments showing how pollinators drive new species.",
     "know": "Two-lipped yellow, pink, or red flowers resembling a tiny face.",
     "general": true,
     "facts": [
      [
       "Yosemite supports 28 monkeyflower species.",
       "Researchers here have studied how wet or dry a habitat each species can tolerate.",
       "monkeyblog"
      ],
      [
       "A monkeyflower’s two-lipped stigma snaps shut when touched.",
       "The stigma is the pollen-receiving part of the flower.",
       "commonfl"
      ],
      [
       "Near Wawona, bees and hummingbirds favored different monkeyflower traits.",
       "In hybrid flower experiments, bees chose large pale blooms while hummingbirds sought nectar-rich red flowers.",
       "schemske99"
      ],
      [
       "Swapping a single color gene dramatically shifted which pollinators visited a monkeyflower.",
       "At Mather, the gene swap brought the red species 74 times as many bee visits and the pink species 68 times as many hummingbird visits.",
       "bradshaw03"
      ],
      [
       "Pink Lewis’ monkeyflower and scarlet monkeyflower rarely interbreed, largely because each attracts different pollinators.",
       "A 2003 study calculated that natural barriers block about 99.9% of gene flow between them.",
       "ramsey03"
      ],
      [
       "Pink Lewis’ monkeyflower generally grows higher in elevation than scarlet monkeyflower.",
       "In herbarium records, Lewis’ monkeyflower averages about 7,400 feet compared with about 3,700 feet for scarlet monkeyflower.",
       "ramsey03"
      ]
     ]
    },
    {
     "n": "Crimson and alpine columbines",
     "s": "Aquilegia formosa, Aquilegia pubescens",
     "t": "HV",
     "st": "Native.",
     "where": "Crimson columbine favors moist forests and streamsides; alpine columbine inhabits high rocky slopes.",
     "know": "Five long nectar spurs; nodding red-and-yellow blooms at lower elevations, pale upright blossoms high up.",
     "facts": [
      [
       "Crimson columbine attracts hummingbirds, whereas alpine columbine attracts hawk moths.",
       "Crimson columbine nods with red spurs, while alpine columbine holds pale blossoms upright.",
       "commonfl"
      ],
      [
       "Crimson and alpine columbines stay distinct partly because each fits a different habitat and pollinator.",
       "A study spanning the elevation gradient between them found genetic markers tracking the habitat transition.",
       "hodges94"
      ]
     ]
    },
    {
     "n": "Fireweed",
     "s": "Chamaenerion angustifolium",
     "t": "KV",
     "st": "Native.",
     "where": "Burned, disturbed, and moist ground.",
     "know": "Tall spikes of rose-pink flowers above narrow leaves whose side veins loop before reaching the edge.",
     "facts": [
      [
       "Fireweed rapidly colonizes freshly burned ground.",
       "A single plant can release 80,000 windborne seeds, each equipped with a tuft of silk.",
       "fsfireweed"
      ],
      [
       "Fireweed leaf veins curve inward before reaching the leaf margin.",
       "Its rose-pink flower spikes bloom from June to September.",
       "fsfireweed"
      ]
     ]
    },
    {
     "n": "Sierra lessingia",
     "s": "Lessingia leptoclada",
     "t": "H",
     "st": "Native.",
     "where": "Roadsides and dry open flats.",
     "know": "Small lavender flower heads perched on wiry gray stems.",
     "general": true,
     "facts": [
      [
       "Botanists first discovered Sierra lessingia in Yosemite Valley.",
       "It favors roadsides and dry sandy flats.",
       "commonfl"
      ]
     ]
    },
    {
     "n": "Yarrow",
     "s": "Achillea millefolium",
     "t": "H",
     "st": "Native.",
     "where": "Nearly every elevation zone, from foothills to alpine slopes.",
     "why": "Central to one of ecology’s classic field experiments.",
     "know": "Finely divided feathery leaves and flat-topped white flower clusters.",
     "general": true,
     "facts": [
      [
       "Yarrow helped prove that plants evolve genetic adaptations to local climates.",
       "Researchers grew yarrow collected from the coast to the Sierra Nevada side by side near sea level, at Mather (4,500 feet), and at 10,000 feet near Yosemite’s eastern edge.",
       "clausen dirzo"
      ],
      [
       "Scientists are repeating that landmark yarrow experiment about 90 years later.",
       "They aim to measure how local plant adaptations hold up under a changing climate.",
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
     "where": "Rocky crevices and granite gravel.",
     "know": "Low leafy mats topped with deep pink, two-lipped tubular flowers.",
     "facts": [
      [
       "Mountain pride brightens rocky granite slopes with deep pink blooms in summer.",
       "Growing about a foot tall, it flowers from June to August and attracts bees.",
       "mtnpride"
      ]
     ]
    },
    {
     "n": "Pussy paws",
     "s": "Calyptridium umbellatum",
     "t": "V",
     "st": "Native.",
     "where": "Open sandy and gravelly flats up to tree line.",
     "know": "Flat rosette of leaves with soft, rounded pink-to-white flower cushions at the tips of radiating stems.",
     "facts": [
      [
       "Pussy paws lift their stems during daytime warmth and lay them flat in cool evening air.",
       "Their soft pink-and-white flower heads resemble kitten paws and range up to tree line.",
       "trailvalley"
      ]
     ]
    },
    {
     "n": "Spreading phlox and sulfur buckwheat",
     "s": "Phlox diffusa, Eriogonum umbellatum",
     "t": "V",
     "st": "Native.",
     "where": "Gravelly open slopes.",
     "know": "Spreading phlox forms low white or lilac cushions; sulfur buckwheat lifts round yellow flower heads.",
     "general": true,
     "facts": [
      [
       "Spreading phlox forms low cushions of white to lilac blooms on gravelly slopes.",
       "Each cushion measures about 3 to 10 inches across.",
       "hubbard"
      ]
     ]
    },
    {
     "n": "Sierra primrose",
     "s": "Primula suffrutescens",
     "t": "V",
     "st": "Native. An old park account calls it rare here, so no locations are given.",
     "know": "Creeping woody stems, spoon-shaped toothed leaves, and rose-purple to crimson flowers.",
     "facts": [
      [
       "Sierra primrose is a small, shrubby alpine plant with fragrant crimson to purple blossoms.",
       "Botanist Helen Sharsmith called it one of the rarest and most beautiful small alpine plants in the park (1934).",
       "ynn"
      ]
     ]
    },
    {
     "n": "Sky pilot",
     "s": "Polemonium eximium",
     "t": "SV",
     "st": "Native. Endemic to the Sierra Nevada.",
     "where": "The highest alpine peaks only.",
     "know": "Dense blue-lavender globes of flowers, tiny crowded leaflets, sticky foliage, and a musky scent.",
     "general": true,
     "facts": [
      [
       "Sky pilot grows only on or near Yosemite’s highest alpine peaks.",
       "Its musky-sweet blue-lavender flower heads cling to granite cracks with almost no soil.",
       "trailalp"
      ]
     ]
    },
    {
     "n": "Alpine gold",
     "s": "Hulsea algida",
     "t": "SV",
     "st": "Native.",
     "where": "Rocky alpine peaks above tree line.",
     "know": "Resembles a large, sticky yellow dandelion with long toothed leaves.",
     "facts": [
      [
       "Alpine gold resembles an oversized dandelion blooming among high granite peaks.",
       "Growing from about 10,000 to 13,000 feet, it smells of balsam and was first collected on Mount Dana in 1865.",
       "trailalp"
      ]
     ]
    },
    {
     "n": "Alpine buttercup and steer’s head",
     "s": "Ranunculus eschscholtzii, Dicentra uniflora",
     "t": "V",
     "st": "Native.",
     "where": "High gravel, snowmelt streamlets, and melting snowbank edges.",
     "know": "Steer’s head bears a single tiny pink flower shaped like a longhorn skull on a leafless stem.",
     "general": true,
     "facts": [
      [
       "Alpine buttercup blooms right beside melting snowbanks.",
       "Its glossy yellow flowers, up to three quarters of an inch wide, also line gravelly streamlets in July and August.",
       "commonfl hubbard"
      ],
      [
       "Steer’s head is a tiny early-season bloom easy to overlook.",
       "Standing only 1 to 3 inches high on leafless stems, it ranks among the first wildflowers of the high country.",
       "bloom hubbard"
      ]
     ]
    }
   ]
  },
  {
   "g": "Forest plants and plants that live off others",
   "cards": [
    {
     "n": "Snow plant",
     "s": "Sarcodes sanguinea",
     "t": "V",
     "st": "Native.",
     "where": "Conifer forests, most often seen from 4,000 to 7,700 feet.",
     "why": "Produces no food from sunlight; instead, root fungi shuttle sugars to it from living conifers.",
     "know": "Crimson-red fleshy stalk with no green leaves; watch for it in May.",
     "page": "snowplant",
     "facts": []
    },
    {
     "n": "Pinedrops",
     "s": "Pterospora andromedea",
     "t": "V",
     "st": "Native.",
     "where": "Conifer forests.",
     "know": "Tall, unbranched, sticky reddish stalks lined with hanging urn-shaped flowers; dried brown stalks persist through winter.",
     "facts": [
      [
       "Pinedrops send up tall, sticky reddish stalks hung with tiny urn-shaped blooms.",
       "Their stiff dried stalks remain standing long after flowering ends.",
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
     "why": "A leafless native forest orchid.",
     "know": "Leafless reddish-brown stems carrying small spotted orchid blossoms.",
     "general": true,
     "facts": [
      [
       "Coralroot orchids draw almost all their nourishment from soil fungi rather than sunlight.",
       "Most lack functioning chlorophyll and rely on fungi connected to their roots.",
       "fscoralroot"
      ]
     ]
    },
    {
     "n": "Sugar stick",
     "s": "Allotropa virgata",
     "t": "V",
     "st": "Native; listed as rare on the park species list.",
     "know": "Red-and-white striped stalks resembling peppermint candy sticks.",
     "general": true,
     "facts": []
    },
    {
     "n": "Dwarf mistletoes",
     "s": "Arceuthobium",
     "t": "K",
     "st": "Native parasites of conifers.",
     "where": "Conifer forests.",
     "know": "Small yellow-green jointed shoots on conifer branches and dense tangles of twigs called brooms. Oak mistletoe is an unrelated plant.",
     "general": true,
     "facts": [
      [
       "Pacific fishers in the southern Sierra Nevada frequently rest in large conifers draped with mistletoe.",
       "In one study, fisher rest trees were predominantly large and heavily infested.",
       "purcell09"
      ],
      [
       "California spotted owls sometimes nest atop dwarf mistletoe brooms.",
       "A broom is a dense platform of tangled branches triggered by mistletoe infection.",
       "spotowl"
      ]
     ]
    }
   ]
  },
  {
   "g": "Rare and protected plants (no locations are given)",
   "cards": [
    {
     "n": "Yosemite bog-orchid",
     "s": "Platanthera yosemitensis",
     "t": "PS",
     "st": "Rare; only nine sites were known when it was named in 2007.",
     "know": "Slender wand of tiny yellowish-green flowers.",
     "general": true,
     "facts": [
      [
       "The Yosemite bog-orchid is the only orchid endemic to the Sierra Nevada.",
       "Botanists Peggy Moore, Alison Colwell, and Charles Sheviak named it as a new species in 2007.",
       "yborchid"
      ],
      [
       "Collected in 1923, the Yosemite bog-orchid went unnoticed for seventy years.",
       "George Henry Grinnell made the first collection before botanists rediscovered it in 1993.",
       "yborchid"
      ],
      [
       "The Yosemite bog-orchid emits a pungent odor compared to horse corrals or strong cheese.",
       "Its scent likely attracts mosquitoes or flies as pollinators.",
       "yborchid"
      ]
     ]
    },
    {
     "n": "Yosemite woolly sunflower",
     "s": "Eriophyllum nubigenum",
     "t": "PS",
     "st": "California Native Plant Society rank 1B; US Forest Service sensitive.",
     "know": "Tiny woolly-white annual topped with small yellow flower heads.",
     "general": true,
     "facts": [
      [
       "Botanists feared the Yosemite woolly sunflower was extinct until its rediscovery in 1980.",
       "Katherine Brandegee first collected the species in 1883.",
       "rare2010"
      ],
      [
       "The Yosemite woolly sunflower is a miniature annual of granite gravel.",
       "Endemic to the central Sierra Nevada, it survives in fewer than twenty known places, often sheltered by shrubs or boulders.",
       "rare2010"
      ]
     ]
    },
    {
     "n": "Congdon’s woolly sunflower",
     "s": "Eriophyllum congdonii",
     "t": "PS",
     "st": "California state rare; California Native Plant Society rank 1B; US Forest Service sensitive.",
     "know": "Small annual with woolly stems and yellow daisy-like heads.",
     "general": true,
     "facts": [
      [
       "Congdon’s woolly sunflower inhabits only a narrow corner of the Sierra Nevada foothills.",
       "California listed it as rare in 1982, and invasive yellow star-thistle poses its greatest threat.",
       "rare2010"
      ]
     ]
    },
    {
     "n": "Yosemite onion",
     "s": "Allium yosemitense",
     "t": "PS",
     "st": "California state rare; California Native Plant Society rank 1B; US Forest Service sensitive.",
     "know": "Wild onion bearing a rounded cluster of pale flowers on a leafless stalk.",
     "general": true,
     "facts": [
      [
       "Yosemite naturalist Enid Michael first collected the Yosemite onion in 1922.",
       "Listed as rare by California, it grows on rocky outcrops and scree.",
       "rare2010"
      ]
     ]
    },
    {
     "n": "Congdon’s lewisia",
     "s": "Lewisia congdonii",
     "t": "PS",
     "know": "Tuft of long narrow leaves sending up sprays of small pink flowers.",
     "general": true,
     "facts": [
      [
       "Congdon’s lewisia anchors its roots deep inside rock crevices.",
       "It blooms by early spring and goes dormant through the dry summer.",
       "rare2010"
      ]
     ],
     "st": "California state rare; US Forest Service sensitive."
    },
    {
     "n": "Yosemite lewisia",
     "s": "Lewisia disepala",
     "t": "PS",
     "st": "California Native Plant Society rank 1B; US Forest Service sensitive.",
     "know": "Tiny rosette of fleshy leaves with pale flowers hugging the gravel.",
     "general": true,
     "facts": [
      [
       "Yosemite lewisia blooms very early on thin pans of granite gravel.",
       "Foot traffic and camping on flat gravel pans can easily crush its tiny rosettes.",
       "rare2010"
      ]
     ]
    },
    {
     "n": "Short-leaved hulsea",
     "s": "Hulsea brevifolia",
     "t": "PS",
     "st": "California Native Plant Society rank 1B; US Forest Service sensitive.",
     "know": "Sticky perennial bearing yellow daisy-like flower heads.",
     "general": true,
     "facts": [
      [
       "Short-leaved hulsea grows only in openings of Sierra Nevada mountain forests.",
       "Inside Yosemite, road work and perhaps fire exclusion threaten its populations.",
       "rare2010"
      ]
     ]
    },
    {
     "n": "Mountain lady’s slipper",
     "s": "Cypripedium montanum",
     "t": "PV",
     "st": "California Native Plant Society rank 4; US Forest Service sensitive.",
     "know": "White pouch-shaped lip flanked by twisted brown side petals.",
     "general": true,
     "facts": [
      [
       "Illegal collecting is the leading direct threat to mountain lady’s slipper orchids in Yosemite.",
       "Individual plants may also stay dormant underground during some years.",
       "rare2010"
      ]
     ]
    },
    {
     "n": "Round-leaved sundew",
     "s": "Drosera rotundifolia",
     "t": "PV",
     "st": "Rare on the park species list; no locations are given.",
     "know": "Tiny round leaves glistening with sticky red glandular hairs.",
     "general": true,
     "facts": [
      [
       "The round-leaved sundew traps and digests insects on sticky leaf hairs.",
       "Digested prey supplies nutrients scarce in waterlogged wetland soils.",
       "feissundew"
      ],
      [
       "The round-leaved sundew is rare in Yosemite’s wet meadows.",
       "Shifts in hydrology and perhaps water acidity can harm its habitat.",
       "rare2010"
      ]
     ]
    },
    {
     "n": "Pansy and slender-stemmed monkeyflowers",
     "s": "Erythranthe pulchella, Erythranthe filicaulis",
     "t": "PS",
     "st": "Both are California Native Plant Society rank 1B and US Forest Service sensitive.",
     "know": "Tiny annual wildflowers whose blossom colors appear in the facts below.",
     "facts": [
      [
       "The pansy monkeyflower displays two distinct colors: purple above and yellow below.",
       "Rare across its range, it is known from only three Sierra Nevada counties.",
       "rare2010"
      ],
      [
       "The slender-stemmed monkeyflower is a tiny reddish-purple annual perched on long, thin stalks.",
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
       "Slender lupine inhabits only a small section of the high Sierra Nevada.",
       "It grows in wet openings within lodgepole pine forest.",
       "rare2010"
      ],
      [
       "Bolander’s clover grows exclusively in the central Sierra Nevada.",
       "Conservation lists designate it as rare in California and elsewhere.",
       "rare2010"
      ]
     ]
    },
    {
     "n": "Tompkins’ sedge",
     "s": "Carex tompkinsii",
     "t": "PS",
     "st": "California state rare; California Native Plant Society rank 4.",
     "facts": [
      [
       "Tompkins’ sedge is a rare sedge endemic to the Sierra Nevada.",
       "It grows on river terraces and shady low slopes, where invasive weeds, construction, and fuel reduction threaten it.",
       "rare2010"
      ]
     ]
    },
    {
     "n": "Mountain bent grass",
     "s": "Agrostis humilis",
     "t": "P",
     "st": "California Native Plant Society rank 2; US Forest Service watch list.",
     "know": "Very small and fine-bladed; from a distance, stunted shorthair reedgrass can resemble it.",
     "facts": [
      [
       "Mountain bent grass is a diminutive grass lining wet shores around high lakes and ponds.",
       "Although rare in California, it is more common elsewhere in its range.",
       "rare2010"
      ]
     ]
    }
   ]
  },
  {
   "g": "Grasses, sedges, and rushes",
   "cards": [
    {
     "n": "Shorthair sedge",
     "s": "Carex filifolia",
     "t": "K",
     "st": "Native.",
     "where": "Dry subalpine and alpine meadows.",
     "know": "Short, wiry tufts topped by a single small flower spike.",
     "general": true,
     "facts": [
      [
       "Shorthair sedge dominates many dry high-country meadows.",
       "This compact sedge thrives on well-drained sandy soils along slopes, ridges, and meadow edges.",
       "nvcsedge"
      ]
     ]
    },
    {
     "n": "Shorthair reedgrass",
     "s": "Calamagrostis breweri",
     "t": "K",
     "st": "Native.",
     "where": "Moist subalpine meadows; shares a nickname with shorthair sedge yet is a distinct species.",
     "know": "Short, dense sod of fine grass blades.",
     "general": true,
     "facts": [
      [
       "Shorthair reedgrass builds the dense sod of many wetter high-country meadows.",
       "It dominates moist Sierra Nevada meadows that flood seasonally.",
       "nvcreed"
      ]
     ]
    },
    {
     "n": "Wetland sedges, rushes and grasses",
     "s": "Eleocharis quinqueflora",
     "t": "K",
     "st": "Native. Key species include few-flowered spikerush, Holm’s Rocky Mountain sedge, Donner woodrush, and bluejoint.",
     "where": "Wet meadows and fens.",
     "know": "Sedges have edges, rushes are round, and grasses have joints, a handy rule that fits many though not all species.",
     "general": true,
     "facts": [
      [
       "Spikerush and Holm’s sedge rank among the most common grass-like plants in Yosemite’s wetlands.",
       "Each occurred in 10 of 16 monitored wetlands, while Donner woodrush and bluejoint grass grew in 9 and tufted hairgrass in 5 (our count, preliminary).",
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
     "know": "Large fountain-shaped bunches sending up long, slender flower stalks.",
     "general": true,
     "facts": [
      [
       "Deergrass formed a primary foundation material in Miwok coiled baskets.",
       "Ethnographers Barrett and Gifford found it second only to willow, and a single basket can require thousands of flower stalks.",
       "coiled deergrass"
      ]
     ]
    },
    {
     "n": "Santa Barbara sedge (white root)",
     "s": "Carex barbarae",
     "t": "H",
     "st": "Native to California, though not on the park species list. Included here for its role in Miwok basketry.",
     "where": "Foothill streamsides.",
     "know": "Tall sedge spreading into broad patches.",
     "general": true,
     "facts": [
      [
       "Miwok basket weavers wrapped coiled baskets with the pale root of a native sedge.",
       "Barrett and Gifford documented Carex barbarae root in 21 baskets, second only to redbud sapwood in 73.",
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
     "where": "Open forests and meadow margins.",
     "know": "Single stout stalk supporting a broad triangular frond.",
     "facts": [
      [
       "Bracken’s long black underground stems gave Miwok weavers their dark basket patterns.",
       "Barrett and Gifford found bracken root to be the leading material for brown and black designs.",
       "coiled"
      ],
      [
       "Bracken fronds form broad triangles 2 to 4 feet tall.",
       "Spore cases line the rolled underside edges of each leaflet.",
       "sierraferns"
      ]
     ]
    },
    {
     "n": "Giant chain fern",
     "s": "Woodwardia fimbriata",
     "t": "HV",
     "st": "Native.",
     "where": "Year-round seeps and permanently wet banks.",
     "know": "Long, arching fronds marked with chain-like rows of spore cases underneath.",
     "facts": [
      [
       "The giant chain fern is the largest native fern in the Sierra Nevada.",
       "Its arching fronds grow 3 to 8 feet long wherever water seeps year-round.",
       "sierraferns"
      ],
      [
       "The giant chain fern takes its name from chain-like rows of spore cases beside each midvein.",
       "Some California basket weavers dyed its fibers red using alder bark.",
       "sierraferns"
      ]
     ]
    },
    {
     "n": "Goldback fern",
     "s": "Pentagramma triangularis",
     "t": "HV",
     "st": "Native.",
     "where": "Foothill slopes up to about 4,500 feet.",
     "know": "Small triangular frond, 3 to 12 inches long, dusted with golden powder underneath.",
     "facts": [
      [
       "The underside of a goldback fern frond is coated in golden powder.",
       "During dry spells, fronds curl tightly inward as the plant enters dormancy.",
       "sierraferns"
      ],
      [
       "Pressing a goldback fern frond against dark cloth leaves a golden imprint.",
       "Native American peoples of California also chewed the fern to relieve toothaches.",
       "sierraferns"
      ]
     ]
    },
    {
     "n": "Coffee fern and other rock ferns",
     "s": "Pellaea andromedifolia, Pellaea mucronata, Pellaea breweri",
     "t": "HV",
     "st": "Native.",
     "where": "Dry rocky slopes and granite crevices.",
     "know": "Wiry dark stalks carrying small, tough leaflets.",
     "facts": [
      [
       "Coffee fern curls its oval leaflets into shapes resembling coffee beans.",
       "It turns bronze-purple during dry summers on rocky foothill slopes.",
       "sierraferns"
      ],
      [
       "Bird’s-foot fern groups its leaflets in threes, like a bird’s foot.",
       "As Barrett and Gifford recorded, Miwok people dug its long underground stems for brown basketry accents.",
       "sierraferns"
      ],
      [
       "Brewer’s cliff brake is a brittle little fern tucked into high granite crevices.",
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
     "where": "Wet sandy banks and streamsides.",
     "know": "Hollow, jointed green stems ringed by a toothed sheath at every joint.",
     "facts": [
      [
       "Horsetail stems are hollow, jointed, and gritty with natural silica.",
       "Native American peoples of California polished arrow shafts with them, and several species are called scouring rush.",
       "sierraferns"
      ]
     ]
    },
    {
     "n": "Moonworts (grape ferns)",
     "s": "Botrychium",
     "t": "PV",
     "st": "Native; several species are treated as rare.",
     "know": "Tiny stalk bearing one leafy blade and a cluster of bead-like spore cases.",
     "general": true,
     "facts": [
      [
       "Moonworts are miniature ferns standing only 2 to 5 inches tall.",
       "Hidden among meadow sedges, they are easily trampled.",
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
     "where": "Wet meadows, seeps, and fens.",
     "know": "Peat moss forms soft cushions crowned with a tuft of branches; identifying most other mosses requires a hand lens.",
     "general": true,
     "facts": [
      [
       "Philonotis and Aulacomnium are among the most common mosses in Yosemite’s wetlands.",
       "Philonotis appeared in 14 of 16 monitored wetlands and Aulacomnium in 12 (our count, preliminary).",
       "sienwet"
      ],
      [
       "Peat moss grows in half of Yosemite’s monitored wetlands.",
       "It appeared in 8 of 16 monitored sites (our count, preliminary).",
       "sienwet"
      ]
     ]
    },
    {
     "n": "Fens and the peat they build",
     "t": "K",
     "where": "Slopes and meadows fed by year-round groundwater seepage.",
     "know": "Spongy, saturated, peat-rich ground.",
     "general": true,
     "facts": [
      [
       "Mountain fens in Yosemite have stored about 850 pounds of carbon per acre each year.",
       "That average spans the last 50 years; over 100 years, the rate averaged about 670 pounds per acre annually.",
       "usgsfens"
      ],
      [
       "A mountain fen takes thousands of years to build its peat layer.",
       "Peat accumulates only where soil remains saturated, and California’s dry summers prevent true rainwater-fed bogs from forming.",
       "fsfens"
      ]
     ]
    },
    {
     "n": "What moss experts have found",
     "t": "HP",
     "where": "From giant sequoia groves to alpine peaks.",
     "know": "Identifying most moss species requires a hand lens or microscope.",
     "general": true,
     "topic": true,
     "facts": [
      [
       "Botanist Henry Bolander collected mosses in the Mariposa Grove as early as 1864.",
       "A survey formalized in 2004 has since gathered more than 3,000 moss and liverwort specimens across Yosemite.",
       "ucdmoss"
      ],
      [
       "Researchers described a moss species new to science from Yosemite.",
       "Named Pseudoleskea tribulosa, it is known only from a specialized high-country habitat.",
       "ucdmoss"
      ]
     ]
    }
   ]
  },
  {
   "g": "Invasive and non-native plants",
   "cards": [
    {
     "n": "The whole picture",
     "t": "K",
     "topic": true,
     "facts": [
      [
       "Yosemite hosts 275 non-native plant species alongside more than 1,450 native species.",
       "Twenty-eight of those non-native plants have arrived since 2012.",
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
     "know": "Yellow flower heads ringed by long, needle-sharp spines.",
     "facts": [
      [
       "Yellow star-thistle causes an incurable neurological disease in horses.",
       "Veterinarians call the condition chewing disease.",
       "ucipm"
      ],
      [
       "Native to the Mediterranean, yellow star-thistle reached California around 1850.",
       "It arrived via South America, and a deep taproot lets it draw moisture far underground.",
       "ucipm feisthistle"
      ],
      [
       "Yosemite released biological control insects at El Portal in 1994 and 1995 to combat yellow star-thistle.",
       "These specialized insects attack the invasive weed directly.",
       "invtreat"
      ]
     ]
    },
    {
     "n": "Himalayan and cut-leaved blackberry",
     "s": "Rubus armeniacus, Rubus laciniatus",
     "t": "KV",
     "st": "Invasive.",
     "where": "Yosemite Valley and other low, disturbed sites.",
     "know": "Thorny arching canes with compound leaves; cut-leaved blackberry bears deeply slashed leaflets.",
     "general": true,
     "facts": [
      [
       "Invasive blackberry thickets draw black bears into busy developed areas of Yosemite.",
       "The park’s invasive plant program manages Himalayan blackberry as a top priority.",
       "invplants"
      ],
      [
       "Park crews reduced Yosemite’s invasive blackberry cover by 93% over ten years.",
       "Canopy cover had peaked at 130 acres.",
       "invplan24"
      ],
      [
       "In Yosemite, visitors may eat as many invasive Himalayan blackberries as they wish.",
       "Harvesting other edible berries is limited to one pint per day for immediate consumption.",
       "rules"
      ],
      [
       "Himalayan blackberry once blanketed about 80 acres of Yosemite Valley.",
       "It spread mainly around developed areas, with bears and birds dispersing its seeds.",
       "invplants"
      ],
      [
       "At its peak, Himalayan blackberry covered 130 acres across Yosemite.",
       "About 100 of those acres lined the Merced River before crews began removing it.",
       "ipmp24"
      ]
     ]
    },
    {
     "n": "Velvet grass, bull thistle and cheatgrass",
     "s": "Holcus lanatus, Cirsium vulgare, Bromus tectorum",
     "t": "K",
     "st": "Invasive.",
     "where": "Velvet grass invades wet meadows, bull thistle spreads in meadows and disturbed ground, and cheatgrass colonizes dry disturbed slopes.",
     "know": "Velvet grass forms dense soft gray-green patches, bull thistle has rough leaves and spiny winged stems, and cheatgrass bears drooping heads shifting from green to reddish to tan.",
     "general": true,
     "facts": [
      [
       "Botanists first recorded invasive velvet grass in Yosemite in 1919.",
       "By 2006, the park ranked it as a high-priority weed.",
       "invmgmt"
      ],
      [
       "Bull thistle is Yosemite’s most widespread high-priority invasive weed.",
       "Volunteers remove most infestations by hand.",
       "invplan24"
      ],
      [
       "Invasive cheatgrass can alter how frequently landscapes burn.",
       "Introduced from Eurasia in the 1800s, its barbed seeds hitch rides on socks and animal fur.",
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
     "know": "Rush skeletonweed has stiff, nearly leafless stems with small yellow flowers; spotted knapweed bears purple heads over black-tipped scales; Italian thistle has small heads on spiny winged stems; medusahead carries long twisted bristles; jointed goatgrass has thin spikes that break into segments.",
     "general": true,
     "facts": [
      [
       "Crews discovered invasive rush skeletonweed along El Portal Road in 2013.",
       "The park tracks it as a priority weed alongside Italian thistle, spotted knapweed, medusahead, and jointed goatgrass.",
       "invplan24 invplants"
      ],
      [
       "Yosemite aims to eliminate spotted knapweed completely from the park.",
       "The park’s 2024 work plan designates it for full eradication.",
       "invplan24"
      ]
     ]
    },
    {
     "n": "Mullein, Kentucky bluegrass and reed canary grass",
     "s": "Verbascum thapsus, Poa pratensis, Phalaris arundinacea",
     "t": "K",
     "st": "Introduced.",
     "where": "Mullein colonizes disturbed and burned ground; both grasses invade meadows.",
     "know": "Mullein grows a woolly rosette its first year and a tall yellow flower spike its second; reed canary grass is tall and broad-leaved.",
     "general": true,
     "facts": [
      [
       "Mullein seeds can lie dormant in soil for decades.",
       "Plants form a woolly rosette in year one and send up a yellow flower spike exceeding 8 feet in year two.",
       "lavomullein"
      ],
      [
       "Kentucky bluegrass, a familiar lawn grass, invades wet meadows across the Sierra Nevada.",
       "A US Geological Survey assessment of Yosemite’s non-native plants documents its presence.",
       "gerlach"
      ],
      [
       "Park botanists watch closely for reed canary grass in Yosemite Valley.",
       "It appears on Yosemite’s early-detection watch list.",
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
       "Yosemite may harbor thousands of fungal species.",
       "The park’s first parkwide survey, led by Tom Bruns and Dennis Desjardin, had already collected more than 500 specimens when first reported.",
       "fungsurvey"
      ]
     ]
    },
    {
     "n": "Morels",
     "s": "Morchella",
     "t": "KV",
     "st": "Native.",
     "where": "Burned conifer forests during the spring following fire.",
     "know": "Honeycombed cap atop a completely hollow stem; false morels are poisonous.",
     "general": true,
     "facts": [
      [
       "Morels can fruit densely during the spring after a Yosemite wildfire.",
       "Following the 2013 Rim Fire, scientists counted about 685 morels per acre in an old-growth forest, mostly clustered on completely burned ground.",
       "larson16 sefsmorel"
      ],
      [
       "In Yosemite, visitors may collect up to one pint of edible mushrooms per person per day.",
       "Park regulations require cutting mushrooms rather than pulling them from the soil.",
       "rules"
      ]
     ]
    },
    {
     "n": "Death cap",
     "s": "Amanita phalloides",
     "t": "V",
     "st": "Deadly; introduced to California.",
     "where": "Near oaks, including developed areas.",
     "know": "Pale greenish cap, white gills, a ring on the stalk, and a cup at the base. Never rely on field marks alone to judge whether a mushroom is safe.",
     "general": true,
     "facts": [
      [
       "A death cap, one of the world’s deadliest mushrooms, was found in a Yosemite Valley picnic area.",
       "A volunteer fungal survey documented the find in 2011.",
       "fungsurvey11"
      ],
      [
       "Death cap poisoning can begin more than six hours after eating and cause fatal liver failure.",
       "If you are not certain of a mushroom’s identity, do not eat it.",
       "ucdmush"
      ]
     ]
    },
    {
     "n": "Oyster mushroom and worm-trapping fungi",
     "s": "Pleurotus",
     "t": "V",
     "st": "Native.",
     "where": "Dead hardwood trunks and logs.",
     "know": "Pale fan-shaped caps stacked in shelves, with gills running down the stem.",
     "general": true,
     "facts": [
      [
       "Oyster mushrooms capture and digest microscopic roundworms.",
       "Fungal threads lure and paralyze the worms, while other predatory fungi snare them with microscopic loops.",
       "shrooms"
      ]
     ]
    },
    {
     "n": "Truffles and root partner fungi",
     "s": "Rhizopogon",
     "t": "K",
     "where": "Forest soils beneath partner trees.",
     "why": "Most forest trees depend on root fungi for nutrients, and truffles feed woodland mammals.",
     "know": "Lumpy, potato-like fruiting bodies hidden beneath soil and duff.",
     "general": true,
     "facts": [
      [
       "Northern flying squirrels dig up underground truffles and disperse their spores.",
       "In a Sierra Nevada forest south of Yosemite, fungal spores appeared in 99% of flying squirrel droppings.",
       "meyer05 ucdsquirrel"
      ],
      [
       "In a Yosemite forest study, burned and unburned areas held similar weights and varieties of truffles.",
       "However, truffles turned up more frequently in unburned patches.",
       "meyer08"
      ],
      [
       "Root-fungus spores survived the Rim Fire in soils bordering Yosemite.",
       "A truffle-like genus, Rhizopogon, grew more abundant while overall species richness fell from about 32 to 20.",
       "glassman16"
      ]
     ]
    },
    {
     "n": "Root fungi of giant sequoias",
     "t": "K",
     "st": "Native.",
     "where": "Giant sequoia groves.",
     "know": "Microscopic partners hidden in and on tree roots.",
     "general": true,
     "facts": [
      [
       "Giant sequoias partner with a different type of root fungus than sugar pines do.",
       "Beneath Yosemite’s sequoias, scientists found more arbuscular fungi, whereas sugar pines favored ectomycorrhizal fungi.",
       "carey20 seqfs"
      ],
      [
       "Root decay contributes to many fallen giant sequoias.",
       "In a study of 33 toppled trees, decayed roots played a role in two of every three falls.",
       "seqfs"
      ]
     ]
    },
    {
     "n": "Annosus root disease",
     "s": "Heterobasidion",
     "t": "KV",
     "st": "Native pathogen.",
     "where": "Conifer forests, including Yosemite Valley.",
     "why": "A native root fungus amplified by past logging and fire suppression in Yosemite Valley.",
     "know": "Expanding gaps of dead and dying conifers accompanied by woody shelf-like fruiting bodies on old stumps.",
     "general": true,
     "facts": [
      [
       "Annosus root disease spreads about 2 feet per year from tree to tree in Yosemite Valley.",
       "A 1989 survey mapped 158 infected disease centers.",
       "marosy89"
      ],
      [
       "Conifers weakened by annosus root disease can topple without warning.",
       "To protect visitors, one Yosemite project removed 249 trees over three years, nearly 90% of the tall trees surrounding infected centers.",
       "west89"
      ],
      [
       "Fire suppression and drained meadows fueled the spread of annosus root disease in Yosemite Valley.",
       "Crowded young conifers and thousands of cut stumps gave the fungus fresh entry points.",
       "slaughter99"
      ]
     ]
    },
    {
     "n": "White pine blister rust",
     "s": "Cronartium ribicola",
     "t": "KP",
     "st": "Introduced fungal disease.",
     "where": "Wherever sugar pine and whitebark pine grow.",
     "why": "Kills Yosemite’s five-needle pines, including sugar pine and threatened whitebark pine.",
     "know": "Bright orange bark blisters in spring and dead red-brown branches.",
     "general": true,
     "facts": [
      [
       "White pine blister rust, an introduced fungus from Asia, infects many of Yosemite’s sugar pines.",
       "One study detected the disease in about two of every three unburned plots and one in four burned plots.",
       "sugarnps fsblister"
      ],
      [
       "White pine blister rust requires a second host plant, such as a currant or gooseberry, to complete its life cycle.",
       "It arrived in North America around 1900 and reached the West by 1921.",
       "fsblister"
      ]
     ]
    },
    {
     "n": "Honey mushroom, shelf fungi and snowbank fungi",
     "s": "Armillaria",
     "t": "KV",
     "st": "Native.",
     "where": "Living trees, fallen logs, and stumps; snowbank fungi appear along retreating snow edges.",
     "facts": [
      [
       "Honey mushrooms can signal a root disease capable of killing trees.",
       "Watch for honey-colored ringed caps, white mycelial fans beneath the bark, and black cord-like strands.",
       "fidlarm"
      ],
      [
       "The red belt conk is a woody shelf fungus with a dark top and a bright red rim.",
       "It breaks down dead and decaying wood.",
       "fidldecay"
      ],
      [
       "Sulfur shelf fungus glows bright orange above and sulfur-yellow underneath.",
       "It grows commonly on red fir.",
       "fidldecay"
      ],
      [
       "Some mountain fungi fruit beneath snowpacks and melt tiny chambers around themselves.",
       "Across western mountains they appear from about 4,900 to 12,500 feet; in the Sierra Nevada, watch for them as snow retreats.",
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
     "where": "Rock, bark, and soil, all the way to the highest summits.",
     "know": "Clinging crusts, leafy rosettes, and hanging tufts.",
     "general": true,
     "topic": true,
     "facts": [
      [
       "A 2013 inventory documented 562 lichen species in Yosemite.",
       "That total added 461 species to the park’s previous database, including five never before recorded in North America.",
       "hutten13"
      ],
      [
       "Rock climbers helped lichen specialists sample Yosemite’s vertical granite walls.",
       "In September 2009, ten leading lichenologists gathered in Yosemite for its first Lichen Blitz.",
       "lichen"
      ],
      [
       "A rare lichen discovered in Yosemite, Solorina spongiosa, had previously been known from only one other site in California.",
       "Specialists found it during the parkwide lichen survey.",
       "lichen"
      ]
     ]
    },
    {
     "n": "Wolf lichen",
     "s": "Letharia vulpina",
     "t": "V",
     "st": "Native.",
     "where": "Conifer bark and dead wood.",
     "know": "Bright chartreuse, bushy tufts.",
     "facts": [
      [
       "Wolf lichen owes its vivid chartreuse color to a toxic pigment called vulpinic acid.",
       "Indigenous peoples of the Northwest Coast used the lichen as a yellow dye.",
       "cameo"
      ]
     ]
    },
    {
     "n": "Rock tripe",
     "s": "Umbilicaria",
     "t": "V",
     "st": "Native.",
     "where": "Exposed granite rock faces.",
     "know": "Leathery leaf-like discs anchored to stone at a single central point.",
     "facts": [
      [
       "Rock tripe is a leafy lichen anchored to stone by a single central holdfast.",
       "Its leathery discs range from gray-brown to greenish.",
       "rocktripe"
      ]
     ]
    },
    {
     "n": "Orange lichens",
     "s": "Xanthoria",
     "t": "V",
     "st": "Native.",
     "where": "Sunlit rock.",
     "know": "Bright orange crusts and rosettes clinging to boulders and ledges.",
     "facts": [
      [
       "Bright orange lichens frequently mark favorite bird perches.",
       "Many thrive on nitrogen-rich droppings; an Alaska park notes them wherever raptors routinely perch.",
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
     "why": "Scientists use their slow growth to estimate how long rock surfaces have been exposed.",
     "know": "Map lichen forms a yellow-green crust netted with black lines like a map.",
     "general": true,
     "facts": [
      [
       "Lichens on old Sierra Nevada glacial rubble can indicate ages thousands of years younger than the deposits themselves.",
       "On one set of moraines, lichens measured 2,000 to 3,000 years old even though the boulders were at least 10,000 years older; researchers concluded forest shade had killed the original crusts.",
       "scuderi13"
      ]
     ]
    },
    {
     "n": "Horsehair and beard lichens",
     "s": "Bryoria, Usnea, Alectoria",
     "t": "K",
     "st": "Native.",
     "where": "Draped from conifer branches.",
     "why": "Provide winter food for wildlife and act as sensitive indicators of air pollution.",
     "know": "Horsehair lichen is dark and thread-like; beard lichen is pale green and stringy.",
     "general": true,
     "facts": [
      [
       "Northern flying squirrels eat the dark horsehair lichen hanging from conifers.",
       "A southern Sierra Nevada study documented it in their diet.",
       "meyer05"
      ],
      [
       "Beard and horsehair lichens are highly sensitive to air pollution.",
       "Lacking roots or a protective outer skin, lichens absorb pollutants directly from the air.",
       "lichen"
      ]
     ]
    },
    {
     "n": "Watermelon snow",
     "s": "Chlamydomonas nivalis",
     "t": "V",
     "where": "Lingering summer snowfields in the high country.",
     "why": "Answers a classic backcountry question: why is the snow pink?",
     "know": "Pink or reddish patches staining old snow; because it is living algae, do not eat it.",
     "facts": [
      [
       "Pink “watermelon snow” gets its color from living cold-adapted algae.",
       "In Sierra Nevada tests, ultraviolet light slowed red snow algae photosynthesis by about a quarter, compared with 85% for green snow algae from shaded woods.",
       "thomasduval95"
      ],
      [
       "Red snow algae did not make Sierra Nevada snowfields noticeably darker on average in one study.",
       "Windblown dirt on the snow, however, measurably lowered how much sunlight the snow reflected.",
       "thomasduval95"
      ]
     ]
    }
   ]
  }
 ]
};
