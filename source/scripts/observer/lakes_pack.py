"""Every lake, pond and reservoir of about two acres or more, from the park's 2019 laser scan: outline, size, height, name.

    python lakes_pack.py WORK_FOLDER GNIS_CSV OUTPUT_JSON

Names: U.S. Geological Survey, Geographic Names Information System. Heights: 30 m elevation model (3DEP).
"""

import csv
import json
import sys

import numpy as np
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union

from lines import parts, records, utm

work, names, out = sys.argv[1:4]
f = np.load(f"{work}/dem_park.npz")
dem, X0, Y1 = f["z"], float(f["x0"]), float(f["y1"])
WEST, NORTH = 242500.0, 4231000.0  # the corner of the handbook's 3D map
places = []
for r in csv.DictReader(open(names, encoding="utf-8-sig")):
    if r["feature_class"] in ("Lake", "Reservoir", "Swamp"):
        x, y = utm(
            dict(geometry=dict(type="Point", coordinates=[float(r["prim_long_dec"]), float(r["prim_lat_dec"])]))
        ).coords[0]
        places.append((r["feature_name"].strip('"'), Point(x, y), r["feature_class"]))
border = [utm(r) for r in records("YOSE_BND_ParkBoundary") if r["properties"]["BDYNAME"] == "Yosemite National Park"][
    0
].buffer(0)
rows, used = [], {}
for r in records("Waterbodies_2019"):
    g = utm(r).buffer(0)
    if g.intersection(border).area < g.area / 2:  # the scan reaches past the border
        continue
    shell = max(parts(g), key=lambda p: p.area)
    c = shell.representative_point()
    rows.append(
        dict(
            g=g,
            a=r["properties"]["Acres"],
            shell=shell,
            h=float(dem[int((Y1 - c.y) / 30), int((c.x - X0) / 30)]) * 3.28084,
        )
    )
rows.sort(key=lambda r: -r["a"])
# a name belongs to the lake that it lies in, or to the nearest shore within 60 m
for n, p, k in places:
    near = min(range(len(rows)), key=lambda i: rows[i]["g"].distance(p))
    d = rows[near]["g"].distance(p)
    if d < 60 and (near not in used or used[near][1] > d):
        used[near] = (n, d, k)
data = []
for i, r in enumerate(rows):
    s = r["shell"].simplify(5 if r["a"] < 60 else 9 if r["a"] < 500 else 16)
    xy = np.array(s.exterior.coords)[:-1]
    cx, cy = s.centroid.x, s.centroid.y
    flat = np.round((xy - [cx, cy]) / 4).astype(int)  # in steps of 4 m from the middle
    data.append(
        [
            used.get(i, ("",))[0],
            round(r["a"], 1),
            round(r["h"] / 10) * 10,
            round((cx - WEST) / 10),
            round((NORTH - cy) / 10),
            " ".join(f"{a} {b}" for a, b in flat),
        ]
    )
line = max(parts(border), key=lambda p: p.area).simplify(60).exterior.coords
border = [[round((x - WEST) / 10), round((NORTH - y) / 10)] for x, y in line]
json.dump(
    dict(wide=62000, tall=81000, border=border, lakes=data), open(out, "w"), separators=(",", ":"), ensure_ascii=False
)
a = np.array([r["a"] for r in rows])
h = np.array([r["h"] for r in rows])
print(len(data), "lakes,", len(used), "with names,", len(open(out).read()), "bytes,", round(a.sum()), "acres")
for k in range(3000, 12500, 500):
    q = (h >= k) & (h < k + 500)
    print(k, q.sum(), round(a[q].sum()))
print(
    "above 8000 ft:",
    (h > 8000).sum(),
    " 9000-11000:",
    ((h >= 9000) & (h < 11000)).sum(),
    " highest:",
    [(data[i][0], data[i][1], data[i][2]) for i in np.argsort(-h)[:8]],
    "lowest:",
    [(data[i][0], data[i][1], data[i][2]) for i in np.argsort(h)[:8]],
)
print([d[:3] for d in data[:30]])
