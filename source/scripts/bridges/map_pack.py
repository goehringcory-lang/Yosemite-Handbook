"""Rivers, roads, and bridges of Yosemite Valley for “Find the bridges”.

    python map_pack.py FOLDER OUT [LONGITUDE,LATITUDE ...]

FOLDER holds the Overture Maps layers of this project (OpenStreetMap contributors): Overture_water_YOSE_bbox.gpkg and
Overture_transportation_segment_YOSE_bbox.gpkg. The map lies on the shaded ground of data/d_lid.json, 3200 x 1800 pixels of
5 meters, so places are given in half pixels of that picture: x to the east, y to the south.
With LONGITUDE,LATITUDE the script also prints that place as app/src/bridges/places.js needs it: km from the west edge and
from the north edge of the 3D map of the handbook.
"""

import json
import sqlite3
import sys
from pathlib import Path

from pyproj import Transformer
from shapely import wkb
from shapely.geometry import box
from shapely.ops import transform

FOLDER, OUT = Path(sys.argv[1]), Path(sys.argv[2])
WEST, NORTH = 263500, 4183000  # the corner of the picture, UTM zone 11, NAD83
utm = Transformer.from_crs("EPSG:4326", "EPSG:26911", always_xy=True).transform
SEEN = box(0, 0, 6400, 3600)  # all of the picture, in half pixels


def place(x, y, z=None):
    e, n = utm(x, y)
    return (e - WEST) / 2.5, (NORTH - n) / 2.5


def layer(name):
    c = sqlite3.connect(f"file:{FOLDER / name}?mode=ro", uri=True)
    table, column = c.execute("select table_name, column_name from gpkg_geometry_columns").fetchone()
    names = [r[1] for r in c.execute(f'pragma table_info("{table}")')]
    for r in c.execute(f'select * from "{table}"'):
        d = dict(zip(names, r))
        g = d[column]
        if not g:
            continue
        d["shape"] = transform(place, wkb.loads(g[8 + [0, 32, 48, 48, 64][(g[3] >> 1) & 7] :]))
        yield d


def flat(line):
    return [round(v) for p in line for v in p[:2]]


def parts(g):
    return list(g.geoms) if hasattr(g, "geoms") else [g]


river, creeks, roads = [], [], []
for d in layer("Overture_water_YOSE_bbox.gpkg"):
    g = d["shape"]
    if not g.intersects(SEEN):
        continue
    g = g.intersection(SEEN)
    named = str(d["names"])
    for q in parts(g):
        if q.geom_type == "Polygon" and d["subtype"] == "river" and q.area > 250:
            q = q.simplify(0.7)
            river.append([flat(q.exterior.coords)] + [flat(i.coords) for i in q.interiors if i.length > 30])
        elif q.geom_type == "LineString" and any(
            k in named for k in ("Merced River", "Tenaya Creek", "Yosemite Creek", "Bridalveil Creek")
        ):
            creeks.append(flat(q.simplify(1).coords))
for d in layer("Overture_transportation_segment_YOSE_bbox.gpkg"):
    if d["subtype"] != "road" or d["class"] not in ("primary", "secondary", "tertiary", "unclassified", "residential", "trunk"):
        continue
    if d["shape"].intersects(SEEN):
        for q in parts(d["shape"].intersection(SEEN)):
            if q.geom_type == "LineString" and q.length > 12:
                roads.append(flat(q.simplify(1.2).coords))
text = json.dumps({"river": river, "creeks": creeks, "roads": roads}, separators=(",", ":"))
(OUT / "map.json").write_text(text)
print(len(river), "water shapes,", len(creeks), "creek lines,", len(roads), "roads,", len(text) // 1024, "KB")
for a in sys.argv[3:]:
    e, n = utm(*map(float, a.split(",")))
    print(a, "at:", [round((e - 242500) / 1000, 3), round((4231000 - n) / 1000, 3)])
