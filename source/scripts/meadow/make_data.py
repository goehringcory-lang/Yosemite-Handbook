"""The numbers of the Meadows page, from the wetland monitoring data of the National Park Service.

    python make_data.py FOLDER_WITH_THE_TABLES ../../data/d_meadow.json

The folder holds SIEN_WEI_*.csv (https://irma.nps.gov/DataStore/Reference/Profile/2321627, public domain). Only rows of
Yosemite are used. A meadow appears by its type and its elevation, rounded to a hundred feet, never by its name or place.
Needs pandas and colour-science."""

import json
import re
import sys

import colour
import pandas as pd

FROM, TO = sys.argv[1].rstrip("/"), sys.argv[2]


def table(name):
    d = pd.read_csv(f"{FROM}/SIEN_WEI_{name}.csv", low_memory=False)
    return d[d.unitCode == "YOSE"].copy()


MONTHS = "January February March April May June July August September October November December".split()


def when(day):
    y, m = day.split("-")[:2]
    return f"{MONTHS[int(m) - 1]} {y}"


sites = table("Sites")
FEET = {
    w: int(round(m * 3.28084 / 100) * 100) if m == m else None for w, m in zip(sites.wellNum, sites.elevationInMeters)
}
WETLAND = dict(zip(sites.wellNum, sites.wetlandGRTSName))
water = table("GroundwaterHeights")
TYPE = {}
for name in ("SweepNetSampling", "MicroplotCover", "GroundwaterHeights"):
    d = table(name).dropna(subset=["currentWetlandType"])
    TYPE.update(zip(d.wellNum, d.currentWetlandType))
short = lambda w: "f" if TYPE[w] == "Fen" else "m"
out = {}

# ---------- groundwater, in centimeters below the ground (a minus: above it). null: the well was dry, and if the crew noted
# it, how deep the dry well reached
readings = {}
for _, q in water.sort_values("eventDate").iterrows():
    d = q.groundwaterDepthInCentimeters
    if d != d and "4 cm above soil" in str(q.notes):
        d = -4  # written in the notes: the well was broken
    foot = re.search(r">(\d+) cm", str(q.notes))
    if "No standing water" in str(q.notes):
        d, foot = None, [None, d]  # measured down to the mud in the well
    dry = d is None or d != d
    readings.setdefault(q.wellNum, []).append(
        [when(q.eventDate), None if dry else int(d)] + ([int(foot[1])] if dry and foot else [])
    )
# the one wetland where crews read a fen well and a wet meadow well five times, on the same or the next day
often = [w for w, r in readings.items() if len(r) == 5]
FEN, MEADOW = next(
    (a, b) for a in often for b in often if short(a) == "f" and short(b) == "m" and WETLAND[a] == WETLAND[b]
)
out["pair"] = {
    "when": [q[0] for q in readings[FEN]],
    "fen": [q[1] for q in readings[FEN]],
    "meadow": [q[1] for q in readings[MEADOW]],
    "feet": FEET[FEN],
}
assert [q[0] for q in readings[MEADOW]] == out["pair"]["when"]

# ---------- soil cores
LIGHT = colour.CCS_ILLUMINANTS["CIE 1931 2 Degree Standard Observer"]["C"]


def rgb(chip):
    """The color of a chip in the soil color book, for the screen."""
    if chip != chip:
        return None
    c = re.sub(r"\s+", "", str(chip)).upper()
    c = {"GLEY14/10Y": "10Y4/1"}.get(c, c)
    m = re.fullmatch(r"([\d.]+)([A-Z]+)([\d.]+)/([\d.]+)", c)
    if not m or m[3] == "7.5":  # incomplete, or a chip that the book does not have
        return None
    xyz = colour.xyY_to_XYZ(colour.munsell_colour_to_xyY(f"{m[1]}{m[2]} {m[3]}/{m[4]}"))
    return "#" + "".join("%02x" % int(round(min(1, max(0, v)) * 255)) for v in colour.XYZ_to_sRGB(xyz, LIGHT))


def sort_of(texture, notes):
    t = str(texture).lower().strip()
    if (
        "post" in t
        or "peat" in t
        or re.fullmatch(r"\d", t)
        or (t == "nan" and "rganic" in str(notes))
        or "peat" in str(notes).lower()
    ):
        return "peat"
    if "volcanic" in t:
        return "ash"
    if "gravel" in t:
        return "gravel"
    if t.startswith(("sand", "loamy sand")) and "loam" not in t.replace("loamy sand", ""):
        return "sand"
    if t == "nan":
        return "none"
    return "clay" if "clay" in t else "loam"


def layer(q):
    words = " ".join(str(v) for v in (q.soilTexture, q.soilNotes) if v == v).lower()
    marks = "".join(
        k
        for k, p in (
            ("c", r"charcoal|charred|evidence of fire|fire residue"),
            ("a", r"\bash\b|ash/"),
            ("w", r"\bwood|decayed log"),
            ("r", r"living roots|distinct roots|intact roots"),
        )
        if re.search(p, words)
    )
    return [
        int(q.startDepthInCentimeters),
        int(q.endDepthInCentimeters),
        rgb(q.soilColor),
        sort_of(q.soilTexture, q.soilNotes),
        marks,
    ]


out["cores"] = []
for w, g in table("SoilProfile").groupby("wellNum"):
    rows = [layer(q) for _, q in g.sort_values("startDepthInCentimeters").iterrows()]
    # all layers of peat together. A layer that starts one centimeter below the last one touches it
    peat = sum(b - max(0, a - 1) for a, b, _, kind, _ in rows if kind == "peat")
    out["cores"].append(
        {
            "t": short(w),
            "ft": FEET[w],
            "peat": peat,
            "rows": rows,
            "water": readings.get(w, []),
            "pair": "fen" if w == FEN else "meadow" if w == MEADOW else None,
        }
    )
out["cores"].sort(key=lambda c: (c["t"] != "f", -c["peat"], c["ft"] or 0))

# ---------- the sweep net
net = table("SweepNetSampling")
net["abundance"] = net.abundance.fillna(0)
tax = pd.read_csv(f"{FROM}/SIEN_WEI_TerrestrialInvertebrates_Taxonomy.csv")
for c in ("order", "family"):
    net[c] = net.speciesCode.map(dict(zip(tax.speciesCode, tax[c])))
    miss = net[c].isna()
    net.loc[miss, c] = net.scientificName[miss].map(dict(zip(tax.scientificName, tax[c])))
PLANTHOPPERS = {
    "Delphacidae",
    "Cixiidae",
    "Dictyopharidae",
    "Caliscelidae",
    "Issidae",
    "Fulgoridae",
    "Derbidae",
    "Achilidae",
}


def group(q):
    if q.family == "Cicadellidae":
        return "leafhoppers"
    if q.family in PLANTHOPPERS:
        return "planthoppers"
    if q.family == "Aphididae":
        return "aphids"
    return {
        "Hemiptera": "bugs",
        "Diptera": "flies",
        "Araneae": "spiders",
        "Coleoptera": "beetles",
        "Hymenoptera": "wasps",
    }.get(q.order, "others")


net["g"] = net.apply(group, axis=1)
GROUPS = ["leafhoppers", "planthoppers", "aphids", "bugs", "flies", "spiders", "beetles", "wasps", "others"]
out["net"] = {
    "groups": GROUPS,
    "total": [int(net.abundance[net.g == g].sum()) for g in GROUPS],
    "families": {
        g: [
            [f, int(n)]
            for f, n in net[(net.g == g) & (net.abundance > 0)]
            .groupby("order" if g == "others" else "family")
            .abundance.sum()
            .sort_values(ascending=False)
            .head(6)
            .items()
        ]
        for g in GROUPS
    },
    "samples": [],
}
for (w, day), g in net.groupby(["wellNum", "eventDate"]):
    n = g.groupby("g").abundance.sum()
    out["net"]["samples"].append(
        [short(w), FEET[w], day, int(g[g.abundance > 0].scientificName.nunique()), [int(n.get(k, 0)) for k in GROUPS]]
    )
out["net"]["samples"].sort(key=lambda q: q[2][5:])
assert sum(out["net"]["total"]) == sum(sum(q[4]) for q in out["net"]["samples"])

# ---------- the squares of one square meter
m = table("MicroplotCover")
# every plant that the crew saw at the wetland has a row for each square, with a zero where it did not stand in the square
out["found"] = int(m[m.plantTaxonType != "Ground Cover"].scientificName.nunique())
m = m[m.coverInPercent > 0]
NAMES = {  # one name for the kinds and varieties of a plant; the names are those of the species cards
    "Oreostemma alpigenum": "alpine aster",
    "Eleocharis quinqueflora": "few-flowered spikerush",
    "Carex scopulorum": "Holm’s sedge",
    "Bistorta bistortoides": "western bistort",
    "Perideridia parishii": "Parish’s yampah",
    "Muhlenbergia filiformis": "pull-up muhly",
    "Mimulus primuloides": "primrose monkeyflower",
    "Pinus contorta": "lodgepole pine seedling",
    "Primula jeffreyi": "Jeffrey’s shooting star",
    "Primula tetrandra": "alpine shooting star",
    "Hypericum anagalloides": "tinker’s penny",
    "Juncus mertensianus": "Mertens’ rush",
    "Deschampsia cespitosa": "tufted hairgrass",
    "Ranunculus alismifolius": "water plantain buttercup",
    "Kalmia polifolia": "alpine laurel",
    "Trifolium monanthum": "carpet clover",
    "Carex vesicaria": "inflated sedge",
    "Carex utriculata": "beaked sedge",
    "Caltha leptosepala": "marsh marigold",
    "Gentiana newberryi": "Newberry’s gentian",
    "Calamagrostis muiriana": "Muir’s reedgrass",
    "Calamagrostis canadensis": "bluejoint",
    "Senecio scorzonella": "Sierra butterweed",
    "Calliscirpus criniger": "fringed cottongrass",
    "Vaccinium uliginosum": "western blueberry",
    "Epilobium": "willowherb",
    "Agrostis": "bentgrass",
    "Carex": "other sedges",
    "Veratrum californicum": "corn lily",
    "Mimulus tilingii": "larger mountain monkeyflower",
    "Abies magnifica": "red fir seedling",
}
# better words than the common names in the table; a fern that is rare in California goes without its name
WORDS = {
    "little grapefern": "a small fern",
    "Eleocharis": "other spikerushes",
    "Lupinus": "a lupine",
    "Platanthera": "a bog orchid",
    "Juncus": "other rushes",
    "grass": "other grasses",
    "sunflower family": "a plant of the sunflower family",
    "Blue or Western wild-rye": "wild rye",
    "grey-leaved Sierra willow": "gray-leaved Sierra willow",
    "Rocky mountain willow": "Rocky Mountain willow",
    "dwarf billberry": "dwarf bilberry",
    "pacific ponderosa pine": "ponderosa pine seedling",
    "incense cedar": "incense cedar seedling",
    "fewflower meadow-rue": "few-flowered meadow-rue",
    "hooded ladies tresses": "hooded ladies’ tresses",
    "short hair reed grass": "shorthair reedgrass",
    "largeleaf avens": "large-leaved avens",
    "lotus": "a lotus",
}
GROUND = {
    "Litter": "dead leaves and stems",
    "Bare": "bare ground",
    "Bare peat": "bare peat",
    "Water": "standing water",
    "Wood": "wood",
    "Gravel": "gravel",
    "Rock": "rock",
    "Standing dead plant mat": "dead plant mat",
}
MOSS = "mosses"


def kind(q):
    if q.plantTaxonType == "Ground Cover":
        return GROUND.get(q.vernacularName, str(q.vernacularName).lower())
    name = str(q.scientificName)
    if q.plantTaxonType == "Bryophyte":
        return "sphagnum moss" if name.startswith("Sphagnum") else MOSS
    two = " ".join(name.split()[:2])
    if two in NAMES:
        return NAMES[two]
    if name.split()[0] in NAMES:
        return NAMES[name.split()[0]]
    v = str(q.vernacularName)
    v = (re.split(r"[;,]", v)[0] if v != "nan" else name).replace("'", "’")
    return WORDS.get(v, v)


m["kind"] = m.apply(kind, axis=1)
plants = m[m.plantTaxonType != "Ground Cover"]
order = plants.groupby("kind").coverInPercent.sum().sort_values(ascending=False).index.tolist()
ground = [g for g in GROUND.values() if g in set(m.kind)]
out["kinds"] = order + ground
out["ground"] = len(ground)  # the last ones are not plants
out["inside"] = int(plants.scientificName.nunique())  # how many of them stood in a square
no = {k: i for i, k in enumerate(out["kinds"])}
out["squares"] = []
for (w, day, plot), g in m.groupby(["wellNum", "eventDate", "microplot"]):
    n = g[g.plantTaxonType != "Ground Cover"].scientificName.nunique()
    c = g.groupby("kind").coverInPercent.sum()
    cover = sorted(([no[k], round(float(v), 1)] for k, v in c.items()), key=lambda q: -q[1])
    out["squares"].append([short(w), FEET[w], when(day), int(n), cover])
out["squares"].sort(key=lambda q: (q[3], q[0], q[1] or 0))
with open(TO, "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
print(
    len(json.dumps(out)),
    "bytes;",
    len(out["cores"]),
    "cores;",
    len(out["net"]["samples"]),
    "samples,",
    sum(out["net"]["total"]),
    "animals;",
    len(out["squares"]),
    "squares,",
    len(out["kinds"]),
    "kinds",
)
print(dict(zip(GROUPS, out["net"]["total"])))
print(out["net"]["families"])
print(out["pair"])
