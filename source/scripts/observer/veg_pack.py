"""The plant map of the 1930s beside the plant map of 1997, both in the same eleven groups, on squares of 90 m.

    python veg_pack.py OUTPUT_JSON

1937: A. E. Wieslander's Vegetation Type Mapping, field work in Yosemite 1932 to 1936; the park's own digital copy.
1997: the park's vegetation map from air photos of 1997. The groups are ours; which type went where is in GROUPS below.
"""

import base64
import io
import json
import sys
from collections import Counter

import numpy as np
from affine import Affine
from PIL import Image
from rasterio.features import rasterize

from lines import mask, parts, records, utm

out = sys.argv[1]
CELL, W, H, WEST, NORTH = 90.0, 689, 900, 242500.0, 4231000.0
grid = Affine(CELL, 0, WEST, 0, -CELL, NORTH)
NAMES = [
    "Meadow and wet ground",
    "Oak woodland",
    "Shrubs",
    "Ponderosa pine and incense cedar",
    "White fir, sugar pine, Douglas fir",
    "Jeffrey pine and juniper",
    "Red fir and western white pine",
    "Lodgepole pine and aspen",
    "Mountain hemlock and whitebark pine",
    "Rock and very few plants",
    "Water",
]
OLD = {
    0: "meadow|rush|Bermuda Turf|herb|grass|willow",
    1: "canyon live oak|black oak|interior live oak|gray pine|big-leaf maple",
    2: "huckleberry oak|greenleaf manzanita|snow bush|chinquapin|bear clover|sagebrush|birchleaf mountain|littleleaf ceanothu|timberline sagebrus|buck brush|deer brush|pinemat manzanita|bitter cherry|mariposa manzanita|artemesia tridentat|cream bush|mountain maple",
    3: "ponderosa pine|incense cedar",
    4: "white fir|sugar pine|Douglas-fir",
    5: "Jeffrey pine|jeffrey pine|Jjeffrey pine|western juniper",
    6: "red fir|western white pine",
    7: "lodgepole pine|quaking aspen|black cottonwood|mountain alder",
    8: "mountain hemlock|whitebark pine",
    9: "barren|alpine lupine|bolander's locoweed|lupine|mountain mule-ears",
    10: "lake",
}
OLD = {n: k for k, v in OLD.items() for n in v.split("|")}


def new(code):
    c = int(code)
    for k, rule in {
        0: [981, 6110, 6500, 6600, 6700, (7120, 7260), 7550, 8000, 9000, 2510, 6900],
        1: [(1000, 1999), (2020, 2049), (3090, 3109), 5041, 2520],
        2: [(5000, 5999), (6000, 6099), 7701, 7702],
        3: [(3050, 3069), 4111],
        4: [(4010, 4029), (4085, 4085), (4500, 4509), (4520, 4559)],
        5: [(3070, 3089), (3110, 3119), (4100, 4110)],
        6: [(4056, 4070), 4510, 3131],
        7: [(2010, 2019), (2050, 2079), (3010, 3049)],
        8: [(3140, 3150), 4035],
        9: [(100, 899), (940, 979)],
        10: [980],
    }.items():
        for r in rule:
            if (r[0] <= c <= r[1]) if isinstance(r, tuple) else c == r:
                return k
    return None  # planted and young conifers, buildings


def draw(rows, group):
    """0: nothing mapped. 1 to 11: the groups. 12: mapped, but in no group"""
    shapes = []
    for r in rows:
        if not r["geometry"]:
            continue
        k = group(r["properties"])
        shapes.append((utm(r), 12 if k is None else k + 1))
    shapes.sort(key=lambda s: -s[0].area)
    return rasterize(shapes, out_shape=(H, W), transform=grid, dtype="uint8")


a = draw(records("YOSE_VegMap_1937__3"), lambda p: OLD.get(p["DOMINANT"]))
b = draw(records("YOSE_VegMap_1997__0"), lambda p: new(p["PIFINAL"]))
park = mask(
    [r for r in records("YOSE_BND_ParkBoundary") if r["properties"]["BDYNAME"] == "Yosemite National Park"],
    (H, W),
    grid,
)
both = park & (a > 0) & (b > 0)
acre = CELL * CELL / 4046.86
print(
    "compared:",
    round(both.sum() * acre),
    "acres of",
    round(park.sum() * acre),
    " no group:",
    round((both & (a == 12)).sum() * acre),
    round((both & (b == 12)).sum() * acre),
)
m = np.zeros((12, 12))
np.add.at(m, (a[both] - 1, b[both] - 1), acre)
for k, n in enumerate(NAMES):
    then, now = m[k].sum(), m[:, k].sum()
    best = np.argsort(-m[k])[:4]
    print(
        f"{n:42s} {then:9.0f} {now:9.0f}  same {m[k, k] / max(then, 1):.0%}  became:",
        ", ".join(f"{(NAMES + ['no group'])[i][:22]} {m[k, i] / max(then, 1):.0%}" for i in best),
    )
print("same group:", round(np.trace(m) / m.sum() * 100, 1), "%")


def png(g):
    im = Image.fromarray(np.where(park, g, 0).astype("u1"), "L")
    f = io.BytesIO()
    im.convert("L").save(f, "WEBP", lossless=True, quality=100, method=6)
    return "data:image/webp;base64," + base64.b64encode(f.getvalue()).decode()


d = dict(
    cell=CELL / 1000,
    w=W,
    h=H,
    names=NAMES,
    then=png(a),
    now=png(b),
    acres=[[int(round(v, -2)) for v in row] for row in m],
)
json.dump(d, open(out, "w"), separators=(",", ":"))
print(len(open(out).read()), "bytes", len(d["then"]), len(d["now"]))
