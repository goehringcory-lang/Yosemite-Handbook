"""Which iNaturalist names stand behind each species card, and which cards never get a map.

A card that is not named here is looked up by the scientific name written on it.
TAXA   card name -> [(label, [iNaturalist names])]. More than one entry gives the card a color for each. The names of
       a genus or a family take in everything below them.
HIDDEN card name -> why no sightings are shown. No record of these is stored, and there is no count of them either.
NEVER  names that are taken out of every group, so that a genus map cannot give away a rare plant.
COARSE cards whose sightings are kept only as whole squares of 1 km, because people collect these animals.
"""

BIRD = "raptor"  # the handbook gives no places for owls, hawks, falcons and eagles
PROT = "protected"
RARE = "rare"

HIDDEN = {
    # mammals: the same animals the mammal map protects
    "Sierra Nevada bighorn sheep": PROT, "Gray wolf": PROT, "Sierra Nevada red fox": PROT, "Pacific fisher": PROT,
    "California wolverine": PROT, "American badger": PROT, "Ringtail": PROT, "White-tailed jackrabbit": PROT,
    "Sierra Nevada snowshoe hare": PROT, "Mountain beaver": PROT, "Mount Lyell shrew": PROT,
    "Western mastiff bat": PROT, "Spotted bat": PROT, "Pallid bat": PROT, "Townsend’s big-eared bat": PROT,
    "Western red bat": PROT,
    # birds
    "Great Gray Owl": BIRD, "California Spotted Owl": BIRD, "Peregrine Falcon": BIRD, "Bald Eagle": BIRD,
    "Golden Eagle": BIRD, "American Goshawk": BIRD, "Long-eared Owl": BIRD, "Northern Harrier": BIRD,
    "Flammulated Owl": BIRD, "Northern Pygmy-Owl": BIRD, "Red-tailed Hawk": BIRD, "Great Horned Owl": BIRD,
    "Willow Flycatcher": PROT, "Black Swift": PROT, "Harlequin Duck": PROT, "California Condor": PROT,
    # frogs, salamanders, turtle, lizard
    "Sierra Nevada yellow-legged frog": PROT, "Yosemite toad": PROT, "California red-legged frog": PROT,
    "Foothill yellow-legged frog": PROT, "Mount Lyell salamander": PROT, "Northwestern pond turtle": PROT,
    "Coast horned lizard": PROT,
    # native fish of special concern
    "Hardhead": PROT, "California roach": PROT, "Riffle sculpin": PROT,
    # small life
    "Monarch": PROT, "Sierra Nevada parnassian": PROT, "Sierra sulphur": PROT, "Wawona riffle beetle": PROT,
    "Valley elderberry longhorn beetle": PROT, "Yosemite cave pseudoscorpion": PROT, "Yosemite sideband snail": PROT,
    # plants
    "Sierra primrose": RARE, "Sugar stick": RARE, "Yosemite bog-orchid": RARE, "Yosemite woolly sunflower": RARE,
    "Congdon’s woolly sunflower": RARE, "Yosemite onion": RARE, "Congdon’s lewisia": RARE, "Yosemite lewisia": RARE,
    "Short-leaved hulsea": RARE, "Mountain lady’s slipper": RARE, "Round-leaved sundew": RARE,
    "Pansy and slender-stemmed monkeyflowers": RARE, "Slender lupine and Bolander’s clover": RARE,
    "Tompkins’ sedge": RARE, "Mountain bent grass": RARE, "Moonworts (grape ferns)": RARE,
}

NEVER = [
    "Lupinus gracilentus", "Erythranthe pulchella", "Erythranthe filicaulis", "Bombus occidentalis",
    "Bombus franklini", "Bombus crotchii", "Bombus morrisoni", "Lewisia", "Cypripedium", "Drosera", "Botrychium",
    "Botrychiaceae", "Danaus plexippus", "Parnassius behrii", "Colias behrii", "Desmocerus", "Eriophyllum nubigenum",
    "Eriophyllum congdonii", "Allium yosemitense", "Hulsea brevifolia", "Trifolium bolanderi", "Carex tompkinsii",
    "Agrostis humilis", "Podagrostis humilis", "Atractelmis wawona", "Monadenia yosemitensis", "Eumops perotis", "Euderma maculatum",
    "Antrozous pallidus", "Corynorhinus townsendii", "Lasiurus frantzii",
]

COARSE = [
    "Sierra mountain kingsnake", "Rubber boa", "Common kingsnake", "Night snake", "Sharp-tailed snake",
    "Ring-necked snake", "Gopher snake", "Northern Pacific rattlesnake", "Striped racer", "Western racer",
    "Sierra and mountain gartersnakes", "Gilbert’s skink", "Western whiptail", "Sierra newt", "Ensatina",
    "Arboreal salamander", "Hell Hollow slender salamander", "Gregarious slender salamander",
    "Hoary bat", "Silver-haired bat", "Mexican free-tailed bat", "Big brown bat", "Canyon bat", "Little brown bat",
    "Yuma myotis", "California myotis", "Western small-footed myotis", "Long-eared myotis", "Fringed myotis",
    "Long-legged myotis", "Bats as a group", "Tarantulas",
]

TAXA = {
    # mammals
    "Grizzly bear": [], "Tule elk": [],  # gone from the park
    "Spotted skunk and striped skunk": [("Spotted skunk", ["Spilogale gracilis"]), ("Striped skunk", ["Mephitis mephitis"])],
    "Long-tailed weasel and ermine": [("Long-tailed weasel", ["Neogale frenata"]), ("Ermine", ["Mustela richardsonii", "Mustela erminea"])],
    "Six chipmunks": [("All chipmunks", ["Neotamias", "Tamias"])],
    "Pocket gophers": [("Mountain pocket gopher", ["Thomomys monticolus"]), ("Botta’s pocket gopher", ["Megascapheus bottae"])],
    "Voles": [("Voles", ["Microtus"])],
    "Deer mouse": [("Deer mouse", ["Peromyscus maniculatus", "Peromyscus sonoriensis"])],
    "Woodrats": [("Bushy-tailed woodrat", ["Neotoma cinerea"]), ("Big-eared woodrat", ["Neotoma macrotis"])],
    "Water shrew and montane shrew": [("Water shrew", ["Sorex palustris", "Sorex navigator"]), ("Montane shrew", ["Sorex monticolus", "Sorex obscurus"])],
    "Western jumping mouse": [("Western jumping mouse", ["Zapus princeps", "Zapus oregonus"])],
    "Bats as a group": [("All bats", ["Chiroptera"])],
    "New names on the small mammal list": [],
    # birds
    "Mountain White-crowned Sparrow": [("White-crowned Sparrow, all forms", ["Zonotrichia leucophrys"])],
    "Western Warbling-Vireo": [("Warbling-Vireo", ["Vireo swainsoni", "Vireo gilvus"])],
    "Northern Yellow Warbler": [("Yellow Warbler", ["Setophaga aestiva", "Setophaga petechia"])],
    "White-headed Woodpecker": [("White-headed Woodpecker", ["Leuconotopicus albolarvatus"])],
    "Hairy Woodpecker": [("Hairy Woodpecker", ["Leuconotopicus villosus"])],
    "Dusky and Hammond’s Flycatchers": [("Dusky Flycatcher", ["Empidonax oberholseri"]), ("Hammond’s Flycatcher", ["Empidonax hammondii"])],
    "Birds of the whole park": [],
    # water
    "Sierran treefrog": [("Treefrog", ["Pseudacris regilla", "Pseudacris sierra"])],
    "California toad": [("Western toad", ["Anaxyrus boreas"])],
    "Golden trout": [("Golden trout", ["Oncorhynchus mykiss aguabonita", "Oncorhynchus aguabonita"])],
    "Arctic grayling (gone)": [], "Fish before people": [], "Fishing rules": [],
    # small life
    "Sierra and mountain gartersnakes": [("Sierra gartersnake", ["Thamnophis couchii"]), ("Mountain gartersnake", ["Thamnophis elegans"])],
    "Night snake": [("Night snake", ["Hypsiglena"])],
    "Striped racer": [("Striped racer", ["Masticophis lateralis", "Coluber lateralis"])],
    "Alligator lizards": [("Sierra alligator lizard", ["Elgaria coerulea"]), ("Southern alligator lizard", ["Elgaria multicarinata"])],
    "Butterflies as a group": [("All butterflies", ["Papilionoidea"])],
    "Ivallda arctic": [("Ivallda arctic", ["Oeneis chryxus ivallda", "Oeneis chryxus stanislaus"])],
    "Heather blue": [("Heather blue", ["Agriades cassiope", "Agriades glandon cassiope", "Agriades podarce"])],
    "Bumble bees": [("All bumble bees but the rare ones", ["Bombus"])],
    "Western yellowjacket and golden digger wasp": [("Western yellowjacket", ["Vespula pensylvanica"]), ("Golden digger wasp", ["Sphex ichneumoneus"])],
    "Bark beetles": [("Bark beetles", ["Scolytinae"])],
    "Web spiders": [("Orb weavers", ["Araneidae"]), ("Sheetweb weavers", ["Linyphiidae"])],
    "Ticks and fleas": [("Ticks", ["Ixodida"]), ("Fleas", ["Siphonaptera"])],
    "Jerusalem cricket": [("Jerusalem crickets", ["Stenopelmatidae"])],
    "Mayflies, stoneflies and caddisflies": [("Mayflies", ["Ephemeroptera"]), ("Stoneflies", ["Plecoptera"]), ("Caddisflies", ["Trichoptera"])],
    "Lake animals": [],
    "Black petaltail and other dragonflies": [("Black petaltail", ["Tanypteryx hageni"]), ("Other dragonflies and damselflies", ["Odonata"])],
    "Snow springtails": [("Springtails, all kinds", ["Collembola"])],
    "Alkali fly at Mono Lake": [],
    "Meadow insects": [], "Insects as food, and collectors": [],
    # trees
    "Interior live oak and blue oak": [("Interior live oak", ["Quercus wislizeni"]), ("Blue oak", ["Quercus douglasii"])],
    "Black cottonwood": [("Black cottonwood", ["Populus trichocarpa"])],
    "Sierra juniper": [("Sierra juniper", ["Juniperus grandis", "Juniperus occidentalis"])],
    # shrubs
    "Sourberry": [("Sourberry", ["Rhus trilobata", "Rhus aromatica"])],
    "Creek dogwood": [("Creek dogwood", ["Cornus sericea"])],
    "Blue elderberry": [("Blue elderberry", ["Sambucus cerulea", "Sambucus nigra", "Sambucus mexicana"])],
    "Sierra gooseberry and currants": [("Sierra gooseberry", ["Ribes roezlii"]), ("Other currants and gooseberries", ["Ribes"])],
    "Alpine laurel": [("Alpine laurel", ["Kalmia polifolia", "Kalmia microphylla"])],
    "Dwarf bilberry and western blueberry": [("Dwarf bilberry", ["Vaccinium cespitosum", "Vaccinium caespitosum"]), ("Western blueberry", ["Vaccinium uliginosum"])],
    # flowers
    "Poppies": [("Foothill poppy", ["Eschscholzia caespitosa"]), ("California poppy", ["Eschscholzia californica"])],
    "Lupines": [("All lupines but the rare one", ["Lupinus"])],
    "Spring annuals": [("Fiddlenecks", ["Amsinckia"]), ("Purple owl’s-clover", ["Castilleja exserta"]), ("Baby blue-eyes", ["Nemophila menziesii"])],
    "Mariposa lilies": [("All mariposa lilies", ["Calochortus"])],
    "Sierra tiger lily and Washington lily": [("Sierra tiger lily", ["Lilium parvum"]), ("Washington lily", ["Lilium washingtonianum"])],
    "Other common wetland flowers": [("Tinker’s penny", ["Hypericum anagalloides"]), ("Small white violet", ["Viola macloskeyi"]), ("Alpine aster", ["Oreostemma alpigenum"]), ("Primrose monkeyflower", ["Erythranthe primuloides"])],
    "Shooting stars": [("Shooting stars", ["Primula jeffreyi", "Primula tetrandra", "Primula subalpina", "Primula hendersonii", "Primula fragrans"])],
    "Larkspurs and monkshood": [("Larkspurs", ["Delphinium"]), ("Monkshood", ["Aconitum columbianum"])],
    "Elephant’s head": [("Elephant’s head", ["Pedicularis groenlandica"]), ("Little elephant’s head", ["Pedicularis attollens"])],
    "Paintbrushes": [("All paintbrushes", ["Castilleja"])],
    "Monkeyflowers": [("All monkeyflowers but the rare ones", ["Erythranthe", "Diplacus"])],
    "Crimson and alpine columbines": [("Crimson columbine", ["Aquilegia formosa"]), ("Alpine columbine", ["Aquilegia pubescens"])],
    "Pussy paws": [("Pussy paws", ["Calyptridium umbellatum", "Calyptridium monospermum"])],
    "Spreading phlox and sulfur buckwheat": [("Spreading phlox", ["Phlox diffusa"]), ("Sulfur buckwheat", ["Eriogonum umbellatum"])],
    "Alpine buttercup and steer’s head": [("Alpine buttercup", ["Ranunculus eschscholtzii"]), ("Steer’s head", ["Dicentra uniflora"])],
    # grasses, ferns, weeds, fungi, lichens
    "Shorthair sedge": [("Shorthair sedge", ["Carex filifolia"])],
    "Shorthair reedgrass": [("Shorthair reedgrass", ["Calamagrostis breweri", "Calamagrostis muiriana"])],
    "Wetland sedges, rushes and grasses": [("Few-flowered spikerush", ["Eleocharis quinqueflora"])],
    "Coffee fern and other rock ferns": [("Coffee fern", ["Pellaea andromedifolia"]), ("Bird’s-foot fern", ["Pellaea mucronata"]), ("Brewer’s cliffbrake", ["Pellaea breweri"])],
    "Wetland mosses": [("Philonotis", ["Philonotis"]), ("Aulacomnium", ["Aulacomnium"]), ("Sphagnum", ["Sphagnum"])],
    "Fens and the peat they build": [], "What moss experts have found": [], "The whole picture": [],
    "Himalayan and cut-leaved blackberry": [("Himalayan blackberry", ["Rubus armeniacus", "Rubus bifrons"]), ("Cut-leaved blackberry", ["Rubus laciniatus"])],
    "Velvet grass, bull thistle and cheatgrass": [("Velvet grass", ["Holcus lanatus"]), ("Bull thistle", ["Cirsium vulgare"]), ("Cheatgrass", ["Bromus tectorum"])],
    "Weeds on the watch list": [("Rush skeletonweed", ["Chondrilla juncea"]), ("Spotted knapweed", ["Centaurea stoebe"]), ("Italian thistle", ["Carduus pycnocephalus"])],
    "Mullein, Kentucky bluegrass and reed canary grass": [("Mullein", ["Verbascum thapsus"]), ("Kentucky bluegrass", ["Poa pratensis"]), ("Reed canary grass", ["Phalaris arundinacea"])],
    "Fungi as a whole": [("All fungi and lichens", ["Fungi"])],
    "Oyster mushroom and worm-trapping fungi": [("Oyster mushrooms", ["Pleurotus"])],
    "Root fungi of giant sequoias": [],
    "Honey mushroom, shelf fungi and snowbank fungi": [("Honey mushrooms", ["Armillaria"]), ("Shelf fungi", ["Polyporales"])],
    "Lichens as a group": [("Lichens (the largest class)", ["Lecanoromycetes"])],
    "Orange lichens": [("Orange lichens", ["Teloschistaceae"])],
    "Horsehair and beard lichens": [("Horsehair lichens", ["Bryoria"]), ("Beard lichens", ["Usnea"]), ("Witch’s hair", ["Alectoria"])],
    "Watermelon snow": [("Snow algae", ["Chlamydomonas nivalis", "Sanguina nivaloides", "Sanguina"])],
}
