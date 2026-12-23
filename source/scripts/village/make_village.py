"""Step 2. Build data/d_village.json: the Old Village of 1920 and the village of today on one map.

  python3 make_village.py ELEVATION.tif        (the 10-metre grid of the United States Geological Survey, YOSE_3DEP_10m)

Reads today.json.gz (step 1) and hall1920.jpg, the "Map of Yosemite Village" that was drawn on May 1, 1920 for Ansel F.
Hall's Guide to Yosemite (public domain). That map is a sketch. Its main street was fitted to today's map with three
places that have not moved: the chapel, the south end of Sentinel Bridge and the south end of the footbridge.
"""

import base64
import gzip
import io
import json
import os
import sys

import numpy as np
import shapely
from PIL import Image, ImageDraw

from skyline import skyline, turn_of_the_grid

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../data/d_village.json")
BOX = (28_300, 30_000, 30_500, 31_500)  # west, south, east, north in guide coordinates, metres
STEP = 2  # numbers are stored in half metres from the corner of BOX

# ---------- the buildings of 1920. The corners were read from an enlargement of the map (5 times, from 1020, 660).
OLD = {
    "sentinel": [(572, 342), (640, 308), (655, 284), (795, 262), (812, 292), (655, 372), (604, 398)],
    "ivy": [(450, 360), (472, 350), (520, 420), (558, 420), (572, 455), (510, 500), (462, 432), (478, 412)],
    "cosmo": [(362, 442), (390, 430), (405, 465), (432, 458), (492, 555), (415, 582), (375, 492)],
    "pavilion": [(232, 388), (262, 358), (290, 355), (338, 415), (290, 465)],
    "best": [(283, 590), (308, 565), (382, 640), (360, 665)],
    "office": [(235, 660), (275, 632), (370, 692), (342, 732)],
    "foley": [(242, 745), (262, 718), (322, 748), (305, 778)],
    "boysen": [(185, 805), (205, 772), (285, 815), (268, 838)],
    "store": [(98, 835), (122, 800), (262, 862), (215, 950), (165, 915), (188, 872)],
    "cedar": [(820, 440), (908, 385), (935, 420), (858, 485)],
    "oak": [(715, 512), (808, 450), (840, 490), (742, 555)],
    "rock": [(630, 605), (655, 580), (710, 568), (730, 600), (712, 625), (660, 645)],
    "fiske": [(470, 830), (475, 805), (520, 775), (545, 800), (520, 825)],
    "wells": [(395, 790), (412, 772), (438, 795), (420, 815)],
    "bakery": [(320, 948), (345, 893), (395, 930), (390, 965), (355, 970)],
    "degnan": [(365, 1020), (412, 998), (440, 1040), (472, 1050), (468, 1080), (390, 1092)],
    "butcher": [(487, 1010), (512, 980), (568, 1025), (545, 1055)],
    "pillsbury": [(248, 1105), (262, 1060), (318, 1060), (350, 1105), (340, 1148), (300, 1215), (290, 1258), (262, 1258), (235, 1150)],
    "jorgensen": [(1138, 75), (1180, 50), (1210, 15), (1235, 15), (1245, 110), (1150, 100)],
}
SHRINK = 0.72  # the sketch draws houses larger than they were

# ---------- the numbers on the map, in pixels of hall1920.jpg
NUMBERS = {
    1: (1062, 837), 2: (1066, 821), 3: (1076, 810), 4: (1080, 796), 5: (1087, 782), 6: (1076, 741), 7: (1106, 764),
    8: (1122, 746), 9: (1157, 725), 10: (1195, 747), 11: (1175, 761), 12: (1156, 781), 13: (1134, 790), 14: (1121, 815),
    15: (1091, 846), 16: (1125, 862), 17: (1077, 881), 18: (1080, 927), 20: (970, 730), 21: (1197, 702), 22: (1259, 674),
    23: (1117, 427), 24: (1352, 320), 25: (1460, 335), 26: (1257, 75), 27: (1192, 45), 28: (1095, 115), 29: (1040, 45),
    30: (1098, 197), 31: (600, 560), 32: (652, 635), 33: (410, 665), 34: (893, 660), 35: (675, 507),
}  # fmt: skip
CROP = (362, 10, 1495, 990)
CUT_OFF = [(1476, 312, 1496, 337), (1452, 536, 1496, 556), (1450, 796, 1496, 830)]  # words that the crop cuts in two


def old_place(x, y):
    """From the enlargement to guide coordinates."""
    dx, dy = x / 5 + 1020 - 1080, y / 5 + 660 - 927
    return 29145 + 1.374 * dx - 0.11 * dy, 30243 - 0.008 * dx - 1.167 * dy


def shrink(points):
    p = np.array(points, float)
    middle = p.mean(0)
    return middle + (p - middle) * SHRINK


def pack(points):
    """One flat list of numbers, x and y in turn."""
    p = np.asarray(points, float)[:, :2]
    return np.round((p - BOX[:2]) * STEP).astype(int).ravel().tolist()


def parts(shape, kind):
    for part in getattr(shape, "geoms", [shape]):
        if part.geom_type == kind and not part.is_empty:
            yield part


today = json.load(gzip.open(os.path.join(HERE, "today.json.gz"), "rt"))
frame = shapely.box(*BOX)


def cut(entry, detail):
    return shapely.from_wkt(entry["shape"]).intersection(frame).simplify(detail)


STREET = {"secondary", "unclassified", "living_street", "residential", "service"}
roads, paths = [], []
for e in today["road"]:
    for line in parts(cut(e, 1), "LineString"):
        if e["class"] in STREET:
            roads.append([1 if e["class"] == "service" else 2, pack(line.coords)])
        else:
            paths.append(pack(line.coords))
river, creeks, meadows, houses, named = [], [], [], [], {}
for e in today["water"]:
    s = cut(e, 1)
    river += [pack(p.exterior.coords) for p in parts(s, "Polygon")]
    if e["class"] == "stream":
        creeks += [pack(p.coords) for p in parts(s, "LineString")]
for e in today["use"]:
    if e["class"] == "meadow":
        meadows += [pack(p.exterior.coords) for p in parts(cut(e, 2), "Polygon")]

# today's buildings that the page speaks about
NEW = {
    "Yosemite Valley Chapel": "chapel",
    "Rangers' Club": "club",
    "Yosemite Administration Building": "admin",
    "Yosemite Village Post Office": "post",
    "Yosemite Museum & Library": "museum",
    "The Ansel Adams Gallery": "adams",
    "Yosemite Wilderness Center": "pohono",
    "Yosemite Medical Clinic": "clinic",
    "Yosemite Valley School": "school",
    "Degnan's Deli": "degnans",
    "Village Store Complex": "newstore",
    "Yosemite Exploration Center": "visitors",
}
for e in today["building"]:
    shape = cut(e, 0.6)
    for p in parts(shape, "Polygon"):
        if p.area < 12:
            continue
        key = NEW.get(e["name"])
        if key and key not in named:
            named[key] = pack(p.exterior.coords)
        else:
            houses.append(pack(p.exterior.coords))
assert len(named) == len(NEW), set(NEW.values()) - set(named)

# ---------- the skyline around both villages, and where the famous rocks stand on it
PLACES = {"old": (29_225, 30_375), "new": (29_560, 31_050)}
lines = skyline(sys.argv[1], PLACES)
ROCKS = {"Sentinel Rock": None, "Glacier Point": None, "Half Dome": None, "Sentinel Dome": None}
for name, _, x, y in json.load(open(os.path.join(HERE, "../../data/d_places.json"))):
    if name in ROCKS and ROCKS[name] is None:
        ROCKS[name] = (x, y)
rocks = {}
for village, (x, y) in PLACES.items():
    rocks[village] = []
    for name, at in ROCKS.items():
        if at:
            direction = (np.degrees(np.arctan2(at[0] - x, at[1] - y)) + turn_of_the_grid(x, y)) % 360
            rocks[village].append([name, round(float(direction), 1)])

# ---------- the old map as a picture
page = Image.open(os.path.join(HERE, "hall1920.jpg")).convert("L")
draw = ImageDraw.Draw(page)
for box in CUT_OFF:
    draw.rectangle(box, fill=246)
page = page.crop(CROP)
page = page.resize((page.width * 3 // 2, page.height * 3 // 2), Image.LANCZOS)
f = io.BytesIO()
page.save(f, "WEBP", quality=46, method=6)
w, h = CROP[2] - CROP[0], CROP[3] - CROP[1]

result = {
    "box": BOX,
    "k": 1 / STEP,
    "roads": roads,
    "paths": paths,
    "river": river,
    "creeks": creeks,
    "meadows": meadows,
    "houses": houses,
    "new": named,
    "old": {k: pack(shrink([old_place(*p) for p in v])) for k, v in OLD.items()},
    "sky": lines,
    "rocks": rocks,
    "map": {
        "w": page.width,
        "h": page.height,
        "u": "data:image/webp;base64," + base64.b64encode(f.getvalue()).decode(),
        "n": {n: [round((x - CROP[0]) / w * 100, 2), round((y - CROP[1]) / h * 100, 2)] for n, (x, y) in NUMBERS.items()},
    },
}
with open(OUT, "w") as f2:
    json.dump(result, f2, separators=(",", ":"))
print(os.path.getsize(OUT), "bytes;", len(f.getvalue()), "bytes for the picture;", len(houses), "houses", rocks)
