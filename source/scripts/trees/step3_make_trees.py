"""Step 3. Make data/d_trees.json for the Trees page.

    python3 step3_make_trees.py plots.json grid.npz VEGETATION BOUNDARY d_trees.json

plots.json and grid.npz come from steps 2 and 1. VEGETATION and BOUNDARY are the same files as in step 1.

What d_trees.json holds
  order   short names of the 29 trees, roughly from the lowest to the highest
  sp      for each tree: n name, s scientific name, c on how many plots it stands,
          q the heights of its plots in feet (lowest, 5, 10, 50, 90, 95 in 100, highest),
          f on how many plots in 100 it stands, for the heights in b,
          e every height, if there are 12 plots or fewer,
          ac acres in the park where it leads the forest, aq their heights (5, 10, 50, 90, 95 in 100),
          ht measured trees: how many, 9 in 10 are shorter than, the tallest (feet)
  b       first height and step of f, land, led and dry, in feet
  land    share of the ground (in 100) that each tree leads at each height
  led     acres it leads at each height, in the park;  dry  all acres that are not water
  fb      first height and step of face, in feet
  face    share of the steep ground that each tree leads on slopes facing north (n) and south (s), with the
          heights that split it 10, 50 and 90 in 100 (mn, ms) and the number of 30 m cells
  map     the park in cells of 40 meters: 1550 across, 2025 down, one byte each, packed with zlib and base64.
          The upper left corner is 242500 east, 4231000 north in UTM zone 11 (EPSG:26911).
          1 to 29 leading tree, its place in order (from 1); 40 water, 41 rock and snow, 42 meadow and grass,
          43 brush and willows, 44 young conifers, 45 buildings and roads, 0 outside the park.
          The few places of the single-leaf pinyon are left out on purpose.
Step 4 then adds views, the scenery behind the climb. Run it again whenever this step has been run.
"""

import base64
import json
import sys
import zlib

import geopandas as gpd
import numpy as np
import rasterio.features
from leading_tree import CODE_TO_TREE, NAMES
from rasterio.transform import from_origin
from scipy import ndimage

PLOTS, GRID, VEGETATION, BOUNDARY, OUT = sys.argv[1:6]
FEET = 3.28084

# short name, name in the other scripts, name on the page, scientific name
TREES = [
    ("ilo", "interior live oak", "Interior live oak", "Quercus wislizeni"),
    ("blu", "blue oak", "Blue oak", "Quercus douglasii"),
    ("vlo", "valley oak", "Valley oak", "Quercus lobata"),
    ("buc", "buckeye", "California buckeye", "Aesculus californica"),
    ("gra", "gray pine", "Gray pine", "Pinus sabiniana"),
    ("kno", "knobcone", "Knobcone pine", "Pinus attenuata"),
    ("bay", "bay", "California bay", "Umbellularia californica"),
    ("clo", "canyon live oak", "Canyon live oak", "Quercus chrysolepis"),
    ("ald", "white alder", "White alder", "Alnus rhombifolia"),
    ("blo", "black oak", "California black oak", "Quercus kelloggii"),
    ("pon", "ponderosa", "Ponderosa pine", "Pinus ponderosa"),
    ("dfi", "douglas-fir", "Douglas-fir", "Pseudotsuga menziesii"),
    ("ced", "incense-cedar", "Incense-cedar", "Calocedrus decurrens"),
    ("sug", "sugar pine", "Sugar pine", "Pinus lambertiana"),
    ("dog", "dogwood", "Pacific dogwood", "Cornus nuttallii"),
    ("seq", "sequoia", "Giant sequoia", "Sequoiadendron giganteum"),
    ("wfi", "white fir", "White fir", "Abies concolor"),
    ("pin", "pinyon", "Single-leaf pinyon", "Pinus monophylla"),
    ("jef", "jeffrey", "Jeffrey pine", "Pinus jeffreyi"),
    ("asp", "aspen", "Quaking aspen", "Populus tremuloides"),
    ("rfi", "red fir", "Red fir", "Abies magnifica"),
    ("jun", "juniper", "Sierra juniper", "Juniperus grandis"),
    ("wwp", "western white pine", "Western white pine", "Pinus monticola"),
    ("lod", "lodgepole", "Lodgepole pine", "Pinus contorta"),
    ("hem", "mountain hemlock", "Mountain hemlock", "Tsuga mertensiana"),
    ("wbp", "whitebark", "Whitebark pine", "Pinus albicaulis"),
    ("map", "bigleaf maple", "Bigleaf maple", "Acer macrophyllum"),
    ("cot", "cottonwood", "Black cottonwood", "Populus trichocarpa"),
    ("nut", "nutmeg", "California nutmeg", "Torreya californica"),
]
ORDER = [short for short, *_ in TREES]
SHORT = {long: short for short, long, *_ in TREES}
HEIGHTS = np.arange(1250, 12751, 250)  # feet

# ---------- how often each tree stands on a plot, by height
data = json.load(open(PLOTS))
el = np.array([p["el"] for p in data["plots"]])
# Every plot counts at every height, less the farther away it lies: a bell curve 260 feet wide
weight = np.exp(-0.5 * ((el[None, :] - HEIGHTS[:, None]) / 260.0) ** 2)
met = {}
for short, long, *_ in TREES:
    has = np.array([long in p["trees"] for p in data["plots"]])
    e = np.sort(el[has])
    share = (weight * has[None, :]).sum(1) / np.maximum(weight.sum(1), 1e-9)
    met[short] = dict(
        c=int(has.sum()),
        q=[int(round(float(np.percentile(e, x)))) for x in (0, 5, 10, 50, 90, 95, 100)],
        f=[int(round(100 * v)) for v in share],
    )
    if len(e) <= 12:
        met[short]["e"] = [int(round(x)) for x in e]
measured = {}
for long, meters in data["heights"].items():
    a = np.array([m for m in meters if m < 80]) * FEET
    measured[SHORT[long]] = [len(a), round(float(np.percentile(a, 90))), round(float(a.max()))]

# ---------- how much ground each tree leads, by height
grid = np.load(GRID)
z, inside, cls = grid["z"] * FEET, grid["inp"] > 0, grid["cls"]
index = {name: i + 1 for i, name in enumerate(NAMES)}
table = np.zeros(10000, "int16")
for code, name in CODE_TO_TREE.items():
    table[code] = index[name]
lead = table[np.clip(cls, 0, 9999)]
lat = np.radians(38.22 - (np.arange(z.shape[0]) + 0.5) / 3600)
acres = (  # one cell is one second of arc wide and high
    (111132.92 - 559.82 * np.cos(2 * lat) + 1.175 * np.cos(4 * lat))
    / 3600
    * (111412.84 * np.cos(lat) - 93.5 * np.cos(3 * lat))
    / 3600
    / 4046.856
)
acres = np.repeat(acres[:, None], z.shape[1], 1)
dry = (cls > 0) & ~np.isin(cls, (980, 981))  # 980 and 981 are water


def bins(mask, start, step, count, weights=None):
    i = (z - start) // step
    i = np.where(np.isfinite(i), i, -1).astype(int)
    ok = mask & (i >= 0) & (i < count)
    return np.bincount(i[ok], None if weights is None else weights[ok], minlength=count).astype(float)


def by_height(mask):
    return bins(mask, 1125, 250, len(HEIGHTS), acres)


def split(mask, parts):
    e, w = z[mask], acres[mask]
    o = np.argsort(e)
    c = np.cumsum(w[o])
    return [int(round(float(e[o][np.searchsorted(c, c[-1] * p)]))) for p in parts]


def soften(v):
    return np.convolve(np.pad(v, 1, mode="edge"), [0.25, 0.5, 0.25], mode="valid")


# The park, and the strip west of it below 5,000 feet: the park itself has very little land that low
near = dry & (inside | (z < 5000))
ground = soften(by_height(near))
land, led, area = {}, {}, {}
for name in NAMES:
    if name not in SHORT:
        continue
    v = by_height(near & (lead == index[name]))
    if v.sum() > 0:
        land[SHORT[name]] = [round(100 * x, 1) for x in soften(v) / np.maximum(ground, 1e-9)]
    mine = inside & (lead == index[name])
    total = float(acres[mine].sum())
    if total > 30:
        area[SHORT[name]] = dict(ac=int(round(total)), aq=split(mine, (0.05, 0.1, 0.5, 0.9, 0.95)))
        led[SHORT[name]] = [int(round(x)) for x in by_height(mine)]

# ---------- shady and sunny slopes: ground at least 10 degrees steep that faces north or south
asp, steep = grid["asp"], grid["slope"] >= 10
FACES = {"n": (asp >= 315) | (asp < 45), "s": (asp >= 135) & (asp < 225)}
steps = np.arange(1800, 12400, 100)


def by_step(mask):
    return bins(mask, 1800, 100, len(steps))


base = {f: by_step(inside & dry & steep & FACES[f]) for f in FACES}
face = {}
for name in NAMES:
    if name not in SHORT:
        continue
    cells = {f: by_step(inside & steep & FACES[f] & (lead == index[name])) for f in FACES}
    if min(cells["n"].sum(), cells["s"].sum()) < 2000:
        continue
    one = {}
    for f in FACES:
        # share of the ground at each height, because there is more shady ground at some heights than at others
        share = np.where(base[f] > 300, cells[f] / np.maximum(base[f], 1), 0)
        c = np.cumsum(share)
        one[f] = [round(100 * v, 1) for v in ndimage.gaussian_filter1d(share, 1.6, mode="nearest")]
        one["m" + f] = [int(round(float(np.interp(p * c[-1], c, steps + 50)))) for p in (0.1, 0.5, 0.9)]
    face[SHORT[name]] = dict(**one, cells=[int(cells["n"].sum()), int(cells["s"].sum())])

# ---------- the map
number = {short: i + 1 for i, short in enumerate(ORDER)}


def code(c):
    tree = SHORT.get(CODE_TO_TREE.get(c))
    if tree:
        return number[tree]
    if c in (980, 981):
        return 40
    if c in (910, 920):
        return 44
    if c == 990:
        return 45
    if c < 1000:
        return 41
    if c in (7120, 7260, 7550, 7701, 7702, 8000, 9000):
        return 42
    return 43


def burn(shapes):
    corner = from_origin(242500, 4231000, 40, 40)
    return rasterio.features.rasterize(shapes, out_shape=(2025, 1550), transform=corner, dtype="uint8")


veg = gpd.read_file(VEGETATION, layer="Veg1997_polygon").to_crs(26911)
veg = veg[veg.geometry.notna()]
park = gpd.read_file(BOUNDARY).to_crs(26911)
park = park[park.NAME == "Yosemite National Park"].geometry
cells = burn((g, code(int(c))) for g, c in zip(veg.geometry, veg.PIFINAL))
cells[burn((g, 1) for g in park) == 0] = 0
cells[cells == number["pin"]] = 0

result = dict(
    order=ORDER,
    sp={
        short: dict(n=name, s=scientific, **met[short], **area.get(short, {}))
        | ({"ht": measured[short]} if short in measured else {})
        for short, _, name, scientific in TREES
    },
    b=[int(HEIGHTS[0]), 250],
    land=land,
    dry=[int(round(x)) for x in by_height(dry & inside)],
    led=led,
    fb=[int(steps[0]), 100],
    face=face,
    map=base64.b64encode(zlib.compress(cells.tobytes(), 9)).decode(),
)
json.dump(result, open(OUT, "w"), separators=(",", ":"))

# ---------- the numbers that the facts on the page use
print("feet, the middle 8 of 10 plots")
for short, one in met.items():
    print(f"  {short}  {one['c']:4d} plots  {one['q'][2]:6d} to {one['q'][4]:6d}")
print("acres led in the park")
for short, one in sorted(area.items(), key=lambda q: -q[1]["ac"]):
    print(f"  {short}  {one['ac']:7d}")
print("sunny side minus shady side, feet, and cells facing north in 100")
shift = {k: v["ms"][1] - v["mn"][1] for k, v in face.items()}
for short, feet in shift.items():
    print(f"  {short}  {feet:5d}  {100 * face[short]['cells'][0] / sum(face[short]['cells']):3.0f}")
print("  mean", round(np.mean(list(shift.values()))), "of", len(shift), "trees")
