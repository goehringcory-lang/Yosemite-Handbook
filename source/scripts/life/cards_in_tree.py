"""Where each species card stands on the tree of life.

A card that is not named here is looked up by the one scientific name written on it.
LEAVES  card name -> [(common name, scientific name)]: cards about several kinds, about a whole genus, or with a name that the
        table of names spells in another way.
GROUPS  card name -> the group it is about, for cards without a species of their own ("Fishing rules" stands on the ray-finned fishes).
"""

LEAVES = {
    "Spotted skunk and striped skunk": [
        ("Western spotted skunk", "Spilogale gracilis"),
        ("Striped skunk", "Mephitis mephitis"),
    ],
    "Long-tailed weasel and ermine": [("Long-tailed weasel", "Neogale frenata"), ("Ermine", "Mustela richardsonii")],
    "Six chipmunks": [("Chipmunks (six species)", "Neotamias")],
    "Pocket gophers": [("Mountain pocket gopher", "Thomomys monticola"), ("Botta’s pocket gopher", "Thomomys bottae")],
    "Voles": [("Voles", "Microtus")],
    "Woodrats": [("Bushy-tailed woodrat", "Neotoma cinerea"), ("Big-eared woodrat", "Neotoma macrotis")],
    "Water shrew and montane shrew": [("Water shrew", "Sorex palustris"), ("Montane shrew", "Sorex monticolus")],
    "Dusky and Hammond’s Flycatchers": [
        ("Dusky Flycatcher", "Empidonax oberholseri"),
        ("Hammond’s Flycatcher", "Empidonax hammondii"),
    ],
    "Sierra and mountain gartersnakes": [
        ("Sierra gartersnake", "Thamnophis couchii"),
        ("Mountain gartersnake", "Thamnophis elegans"),
    ],
    "Alligator lizards": [
        ("Northern alligator lizard", "Elgaria coerulea"),
        ("Southern alligator lizard", "Elgaria multicarinata"),
    ],
    "Bumble bees": [("Yellow-faced bumble bee", "Bombus vosnesenskii"), ("Western bumble bee", "Bombus occidentalis")],
    "Western yellowjacket and golden digger wasp": [
        ("Western yellowjacket", "Vespula pensylvanica"),
        ("Golden digger wasp", "Sphex ichneumoneus"),
    ],
    "Bark beetles": [
        ("Western pine beetle", "Dendroctonus brevicomis"),
        ("Mountain pine beetle", "Dendroctonus ponderosae"),
        ("Fir engraver", "Scolytus ventralis"),
    ],
    "Web spiders": [("Cat-faced spider", "Araneus gemma"), ("Filmy dome spider and kin", "Neriene litigiosa")],
    "Ticks and fleas": [("Ticks", "Ixodida"), ("Fleas", "Siphonaptera")],
    "Mayflies, stoneflies and caddisflies": [
        ("Mayflies", "Ephemeroptera"),
        ("Stoneflies", "Plecoptera"),
        ("Caddisflies", "Trichoptera"),
    ],
    "Interior live oak and blue oak": [("Interior live oak", "Quercus wislizeni"), ("Blue oak", "Quercus douglasii")],
    "Dwarf bilberry and western blueberry": [
        ("Dwarf bilberry", "Vaccinium cespitosum"),
        ("Western blueberry", "Vaccinium uliginosum"),
    ],
    "Poppies": [("Foothill poppy", "Eschscholzia caespitosa"), ("California poppy", "Eschscholzia californica")],
    "Lupines": [("Lupines", "Lupinus")],
    "Spring annuals": [
        ("Fiddlenecks", "Amsinckia"),
        ("Purple owl’s-clover", "Castilleja exserta"),
        ("Baby blue-eyes", "Nemophila menziesii"),
    ],
    "Mariposa lilies": [("Mariposa lilies", "Calochortus")],
    "Sierra tiger lily and Washington lily": [
        ("Sierra tiger lily", "Lilium parvum"),
        ("Washington lily", "Lilium washingtonianum"),
    ],
    "Other common wetland flowers": [
        ("Tinker’s penny", "Hypericum anagalloides"),
        ("Small white violet", "Viola macloskeyi"),
        ("Alpine aster", "Oreostemma alpigenum"),
        ("Primrose monkeyflower", "Erythranthe primuloides"),
    ],
    "Larkspurs and monkshood": [("Larkspurs", "Delphinium"), ("Columbian monkshood", "Aconitum columbianum")],
    "Elephant’s head": [
        ("Elephant’s head", "Pedicularis groenlandica"),
        ("Little elephant’s head", "Pedicularis attollens"),
    ],
    "Paintbrushes": [("Paintbrushes", "Castilleja")],
    "Crimson and alpine columbines": [
        ("Crimson columbine", "Aquilegia formosa"),
        ("Alpine columbine", "Aquilegia pubescens"),
    ],
    "Spreading phlox and sulfur buckwheat": [
        ("Spreading phlox", "Phlox diffusa"),
        ("Sulfur buckwheat", "Eriogonum umbellatum"),
    ],
    "Alpine buttercup and steer’s head": [
        ("Alpine buttercup", "Ranunculus eschscholtzii"),
        ("Steer’s head", "Dicentra uniflora"),
    ],
    "Pansy and slender-stemmed monkeyflowers": [
        ("Pansy monkeyflower", "Erythranthe pulchella"),
        ("Slender-stemmed monkeyflower", "Erythranthe filicaulis"),
    ],
    "Slender lupine and Bolander’s clover": [
        ("Slender lupine", "Lupinus gracilentus"),
        ("Bolander’s clover", "Trifolium bolanderi"),
    ],
    "Coffee fern and other rock ferns": [
        ("Coffee fern", "Pellaea andromedifolia"),
        ("Bird’s-foot fern", "Pellaea mucronata"),
        ("Brewer’s cliffbrake", "Pellaea breweri"),
    ],
    "Wetland mosses": [
        ("Philonotis mosses", "Philonotis"),
        ("Aulacomnium mosses", "Aulacomnium"),
        ("Sphagnum mosses", "Sphagnum"),
    ],
    "Himalayan and cut-leaved blackberry": [
        ("Himalayan blackberry", "Rubus armeniacus"),
        ("Cut-leaved blackberry", "Rubus laciniatus"),
    ],
    "Velvet grass, bull thistle and cheatgrass": [
        ("Velvet grass", "Holcus lanatus"),
        ("Bull thistle", "Cirsium vulgare"),
        ("Cheatgrass", "Bromus tectorum"),
    ],
    "Weeds on the watch list": [
        ("Rush skeletonweed", "Chondrilla juncea"),
        ("Spotted knapweed", "Centaurea stoebe"),
        ("Italian thistle", "Carduus pycnocephalus"),
    ],
    "Mullein, Kentucky bluegrass and reed canary grass": [
        ("Mullein", "Verbascum thapsus"),
        ("Kentucky bluegrass", "Poa pratensis"),
        ("Reed canary grass", "Phalaris arundinacea"),
    ],
    "Oyster mushroom and worm-trapping fungi": [("Oyster mushrooms", "Pleurotus")],
    "Honey mushroom, shelf fungi and snowbank fungi": [("Honey mushrooms", "Armillaria")],
    "Horsehair and beard lichens": [
        ("Horsehair lichens", "Bryoria"),
        ("Beard lichens", "Usnea"),
        ("Witch’s hair", "Alectoria"),
    ],
    "Black petaltail and other dragonflies": [("Black petaltail", "Tanypteryx hageni")],
    "Whiteleaf and Mariposa manzanita": [("Whiteleaf manzanita", "Arctostaphylos viscida")],
    "Wetland sedges, rushes and grasses": [("Few-flowered spikerush", "Eleocharis quinqueflora")],
    "Sourberry": [("Sourberry", "Rhus")],
    "Snow springtails": [("Springtails and kin", "Entognatha")],
}

GROUPS = {
    "New names on the small mammal list": "Mammalia",
    "Bats as a group": "Chiroptera",
    "Birds of the whole park": "Aves",
    "Fish before people": "Actinopterygii",
    "Fishing rules": "Actinopterygii",
    "Butterflies as a group": "Lepidoptera",
    "Lake animals": "Animalia",
    "Meadow insects": "Insecta",
    "Insects as food, and collectors": "Insecta",
    "Fens and the peat they build": "Plantae",
    "What moss experts have found": "Bryophyta",
    "The whole picture": "Plantae",
    "Fungi as a whole": "Fungi",
    "Root fungi of giant sequoias": "Fungi",
    "Lichens as a group": "Lecanoromycetes",
}

# names of today on iNaturalist -> the older name on the card. The handbook keeps one species, not two.
SAME = {
    "Thomomys monticolus": "Thomomys monticola",
    "Megascapheus bottae": "Thomomys bottae",
    "Peromyscus sonoriensis": "Peromyscus maniculatus",
    "Scapanus occultus": "Scapanus latimanus",
    "Leuconotopicus albolarvatus": "Dryobates albolarvatus",
    "Leuconotopicus villosus": "Dryobates villosus",
    "Hypsiglena ochrorhynchus": "Hypsiglena torquata",
    "Oncorhynchus aguabonita": "Oncorhynchus mykiss",
    "Agriades podarce": "Agriades cassiope",
    "Agriades glandon": "Agriades cassiope",
    "Sambucus cerulea": "Sambucus nigra",
    "Sambucus mexicana": "Sambucus nigra",
    "Kalmia microphylla": "Kalmia polifolia",
    "Podagrostis humilis": "Agrostis humilis",
    "Calamagrostis muiriana": "Calamagrostis breweri",
    "Diplacus pulchellus": "Erythranthe pulchella",
}

# plants and animals without a card of their own that stand on a card with others
ALSO = {
    "Primula tetrandra": "Shooting stars",
    "Primula subalpina": "Shooting stars",
    "Primula hendersonii": "Shooting stars",
    "Calyptridium monospermum": "Pussy paws",
}
