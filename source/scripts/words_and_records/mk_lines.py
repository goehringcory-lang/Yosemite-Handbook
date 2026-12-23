"""Roads and rivers for the map, from the USGS National Map. Writes data/d_lines.json."""

import sqlite3, json, struct, collections, sys
from shapely import wkb
from shapely.ops import transform, linemerge, unary_union
from shapely.geometry import box, LineString, MultiLineString
from pyproj import Transformer

T = Transformer.from_crs(4269, 26911, always_xy=True)


def geom(b):
    fl = b[3]
    env = [0, 32, 48, 48, 64][(fl >> 1) & 7]
    return wkb.loads(b[8 + env :])


km = lambda g: transform(
    lambda x, y, z=None: (((x - 242500) / 1000), ((4231000 - y) / 1000)),
    transform(T.transform, transform(lambda x, y, z=None: (x, y), g)),
)
B = box(0, 0, 62, 81)
G = "/root/w/v2/geo/"
c = sqlite3.connect(G + "YOSE_TNM_transportation_bbox.gpkg")
roads = collections.defaultdict(list)
for n, g in c.execute("select name,geom from RoadSegment where name is not null"):
    roads[n].append(g)
if len(sys.argv) > 1:
    print(
        sorted(
            [
                (n, len(v))
                for n, v in roads.items()
                if any(
                    k in n.lower()
                    for k in (
                        "tioga",
                        "wawona",
                        "oak flat",
                        "portal",
                        "glacier point",
                        "120",
                        "140",
                        "41",
                        "evergreen",
                        "hetch",
                        "coulter",
                        "aspen",
                        "crocker",
                        "village",
                        "southside",
                        "northside",
                    )
                )
            ]
        )
    )
w = sqlite3.connect(G + "YOSE_NHD_WBD_bbox.gpkg")
riv = collections.defaultdict(list)
for n, g in w.execute(
    "select gnis_name,geom from NHDFlowline where gnis_name in ('Merced River','Tuolumne River','South Fork Merced River','Tenaya Creek','Yosemite Creek','Lyell Fork','Dana Fork','Lyell Fork Tuolumne River','Dana Fork Tuolumne River','Illilouette Creek')"
):
    riv[n].append(g)


def pack(gs, tol):
    m = unary_union([km(geom(g)) for g in gs]).intersection(B)
    m = linemerge(m) if m.geom_type == "MultiLineString" else m
    L = list(m.geoms) if hasattr(m, "geoms") else [m]
    out = []
    for l in L:
        if l.geom_type != "LineString" or l.length < 0.05:
            continue
        l = l.simplify(tol)
        out.append([round(v, 3) for p in l.coords for v in p[:2]])
    return out, sum(l.length for l in L)


o = {}
R = {
    "tioga": ["Tioga Road", "Tioga Rd", "Tioga Pass Road", "Tioga Pass Rd"],
    "wawona": ["Wawona Road", "Wawona Rd"],
    "oakflat": ["Big Oak Flat Road", "Big Oak Flat Rd"],
    "portal": ["El Portal Road", "El Portal Rd"],
    "glacier": ["Glacier Point Road", "Glacier Point Rd"],
}
for k, ns in R.items():
    gs = [g for n in ns for g in roads.get(n, [])]
    if gs:
        o[k], L = pack(gs, 0.03)
        print(k, len(gs), len(o[k]), round(L, 1), "km", [(x[0], x[1], x[-2], x[-1]) for x in o[k]][:12])
for k, n in (
    ("merced", "Merced River"),
    ("tuolumne", "Tuolumne River"),
    ("sfork", "South Fork Merced River"),
    ("tenaya", "Tenaya Creek"),
    ("ycreek", "Yosemite Creek"),
):
    if riv.get(n):
        o[k], L = pack(riv[n], 0.03)
        print(k, len(riv[n]), len(o[k]), round(L, 1), "km")
print({n: len(v) for n, v in riv.items()})
json.dump(o, open("/root/w/data/d_lines.json", "w"), separators=(",", ":"))
import os

print(os.path.getsize("/root/w/data/d_lines.json"))
