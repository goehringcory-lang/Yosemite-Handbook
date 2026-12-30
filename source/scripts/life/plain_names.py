"""How the common names of iNaturalist are written in the handbook: birds with capitals ("House Wren"), everything else like
other words ("Brewer’s lupine"), with curly apostrophes, and "and kin" in place of "and allies"."""

import re

# words that keep their capital
PROPER = set("""
    Achemon Acmon African Aholibah Alamo Amazon America American Apache Arizona Atitlán Baltic Boreal-Zone Brazilian Burgundy
    California Californian Canada Canadian Canary Carlotta Carolina Cascade Cascades Chile Chinese Chinook Christmas Clearwater
    Clodius Colorado Columbia Columbian Comanche Coronis Cumberland Cyprus Davis December Delta-Green Deptford Douglas Eldorado
    English Eurasian Europe European February Francisco French Fresno Fuller German Hebrew Holarctic Hudsonian Hydaspe Icelandic
    Idaho Indian Indra Inyo Irish Italian Japanese Jeffrey Jersey Jerusalem Jim Johnny Juba July June Kaweah Kentucky
    Klamath Labrador Lapland Leanira Lewis London Mediterranean Melissa Merced Mesilla Mexican Mojave Mono Montana
    Mormon Mylitta Napa Nebraska Nevada New Nokomis Nootka Norway October Oregon Pacific Pacuvius Palearctic Paris Persian Persius
    Polyphemus Propertius Pyla Robert Russian Rydberg San Santa Sara Saskatoon Scotch Scots Shasta Siberian Sierra Sierran Sitka
    Sonoran Spanish St. Sussex Tahoe Tangier Tasmanian Texas Timothy-Grass Togwotee Turkish Utah Vancouver Vashti Virginia
    Washington Wyoming Yosemite York Mt. Mount-Lyell Sharsmith Rocky Susan Susans Zerene Ridings King’s Hall
    """.split())
# possessives that are no persons
THINGS = set("""
    adder’s artist’s bird’s bride’s cat’s child’s cock’s crane’s devil’s dove’s dyer’s enchanter’s explorer’s hare’s hiker’s hood’s
    hound’s ladies’ lady’s lion’s lizard’s man’s mare’s miner’s mower’s mule’s owl’s pig’s prince’s sheep’s shepherd’s stork’s
    viper’s virgin’s witch’s witches’ quick’s-end o’clock o’clocks friday’s-end solomon’s-end
    """.split())
# names that the handbook does not use, or that come out wrong
INSTEAD = {
    "Ceanothus prostratus": "Prostrate ceanothus",
    "Pedicularis densiflora": "Warrior’s plume",
    "Potentilla indica": "Mock strawberry",
    "Silene laciniata": "Cardinal catchfly",
    "Hesperiphona vespertina": "Evening Grosbeak",
    "Anas crecca": "Green-winged Teal",
    "Alphaproteobacteria": "",
    "Betaproteobacteria": "",
    "Equus caballus": "Domestic horse",
}


# places that iNaturalist sometimes writes small
PLACES = set(
    "american california canadian colorado columbian european mexican nevada oregon shasta sierra yosemite".split()
)


def word(w, birds):
    low = w.lower()
    if low in PLACES:
        return low.capitalize()
    if birds:
        return w[:1].upper() + w[1:] if low not in ("and", "of", "the") else low
    if w in PROPER or w.capitalize() in PROPER and w[:1].isupper():
        return w
    if "’" in w and low not in THINGS:
        return w if w[:2] in ("Mc", "Le") else w[:1].upper() + w[1:]
    return low if not re.match(r"[A-Z]\.?$", w) else w


def plain(latin, name, birds=False, branch=False):
    if latin in INSTEAD:
        return INSTEAD[latin]
    name = " ".join((name or "").replace("'", "’").split())
    if not name:
        return ""
    if branch:
        name = re.sub(
            r",? and (allies|related \w+)$",
            ", and kin" if "," in name.split(" and ")[0] else " and kin",
            name,
            flags=re.I,
        )
        birds = False
    # the parts of "White-lined" and "Black/white" are words of their own
    parts = re.split(r"([\s/(),-]+)", name)
    out = []
    for i, w in enumerate(parts):
        after_hyphen = birds and i > 1 and parts[i - 1] == "-"
        out.append(w if i % 2 or not w or after_hyphen else word(w, birds))
    name = "".join(out)
    name = name[:1].upper() + name[1:]
    for wrong, right in (
        ("Indian paintbrush", "paintbrush"), ("New world", "New World"), ("old world", "Old World"), ("Old world", "Old World"),
        ("-eyed mary", "-eyed Mary"), ("Rocky mountain", "Rocky Mountain"), ("-O’-", "-o’-"),
        ("Grey", "Gray"), ("grey", "gray"), ("mould", "mold"), ("fibrecap", "fibercap"), ("jewelled", "jeweled"),
    ):  # fmt: skip
        name = name.replace(wrong, right)
    # the butterflies are called sulphurs, and everything else is sulfur
    if not latin.startswith("Colias"):
        name = name.replace("ulphur", "ulfur")
    return name[:1].upper() + name[1:]
