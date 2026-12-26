"""From the traced stones to feet, and which part of the bridge each stone belongs to.

    python geometry.py LEFT.json RIGHT.json PXSCALE geometry.json

LEFT.json and RIGHT.json are the stones that stones.py found on the left and on the right half of the elevation of Stoneman
Bridge (HAER CA-95, sheet 1). PXSCALE is the number of pixels of the scan for one pixel of a copy that is 2,400 pixels wide.
geometry.json holds every stone, with its part of the bridge and its outline, and the lower edge of the arch, in feet: x along
the bridge from its middle, y up from the water. bridge.py and river.py build their models from it.
"""

import json
import sys

import numpy as np

left, right, k, out = sys.argv[1:5]
k = float(k)
S = 8.22  # pixels of the 2,400 px copy to a foot: 205 ft between x = 463 and 2148
CX, WY = 1298.5, 867.5  # the middle of the bridge, and the water line
ft = lambda p: np.column_stack([(np.asarray(p)[:, 0] / k - CX) / S, (WY - np.asarray(p)[:, 1] / k) / S])
road = lambda x: 20.4 - 2.3 * (abs(x) / 102.5) ** 2  # height of the road over the water, feet
# the lower edge of the arch, read from the drawing (left half), as x, z
ARCH = np.array(
    [[-36.3, 1.4], [-35.4, 4.2], [-33.6, 6.6], [-30.8, 9.0], [-26.6, 11.1], [-21.5, 12.9], [-15.6, 14.3], [-9.0, 15.3], [0, 15.9]]
)


def dist_arch(P):
    best = 9e9
    for a, b in zip(ARCH[:-1], ARCH[1:]):
        d = b - a
        t = np.clip(((P - a) @ d) / (d @ d), 0, 1)
        best = min(best, np.min(np.hypot(*(P - a - t[:, None] * d).T)))
    return best


def area(P):
    x, y = P.T
    return abs(np.dot(x, np.roll(y, 1)) - np.dot(y, np.roll(x, 1))) / 2


parts = []
for s in json.load(open(left)):
    P = ft(s)
    a = area(P)
    c = P.mean(0)
    if a > 60 or a < 0.12 or c[0] > 0.3:
        continue
    w = np.ptp(P[:, 0])
    h = np.ptp(P[:, 1])
    if P[:, 1].max() > 27:
        continue
    if -65 < c[0] < -55.6 and c[1] < 14 and -63.9 < P[:, 0].min() and P[:, 0].max() < -56.3:
        continue  # the person in the tunnel
    if c[1] > road(c[0]) + 0.1:
        kind = "parapet"
    elif c[0] < -69:
        kind = "wing"
    elif c[0] < -50.6:
        kind = "portal"
    elif dist_arch(P) < 0.75 and c[0] > -38.5:
        kind = "ring"
    else:
        kind = "spandrel"
    parts.append({"kind": kind, "p": P.round(3).tolist(), "a": round(a, 2)})
# the same stone found twice: keep the larger outline; and give the bare places between the stones a stone too
from shapely.geometry import Polygon, MultiPolygon
from shapely.ops import unary_union

one = lambda g: max(g.geoms, key=lambda q: q.area) if hasattr(g, "geoms") and len(g.geoms) else g
parts.sort(key=lambda s: -s["a"])
kept = []
for s in parts:
    P = one(Polygon(s["p"]).buffer(0))
    inside = [q for q in kept if q[1].intersects(P)]
    if any(q[1].intersection(P).area > 0.5 * P.area for q in inside):
        continue
    for q in inside:
        P = one(P.difference(q[1].buffer(0.12)))
    if P.is_empty or P.area < 0.12:
        continue
    kept.append((s, P))


def close(kinds, r=0.75):
    return unary_union([P for s, P in kept if s["kind"] in kinds]).buffer(r).buffer(-r)


for kinds, kind in ((("ring", "spandrel", "portal"), "spandrel"), (("wing",), "wing"), (("parapet",), "parapet")):
    bare = (
        close(kinds, 1.6 if kind != "parapet" else 0.8)
        .difference(unary_union([P for s, P in kept]).buffer(0.16))
        .buffer(-0.28)
        .buffer(0.24)
    )
    for q in (bare.geoms if hasattr(bare, "geoms") else [bare]):
        if q.area > 0.8 and not q.interiors:
            h = q.simplify(0.15)
            kept.append(({"kind": kind, "a": round(h.area, 2)}, h))
# three stones that the tracing missed, read from the drawing by hand
kept = [q for q in kept if not (-41 < q[1].centroid.x < -39.6 and 13.6 < q[1].centroid.y < 15.2 and q[1].area < 1.5)]
for p in (
    [
        (-40.5, 14.2),
        (-39.9, 14.6),
        (-38.64, 15.32),
        (-37.02, 15.07),
        (-35.64, 14.91),
        (-36.0, 14.06),
        (-37.63, 13.80),
        (-39.96, 13.61),
    ],
    [(-39.35, 13.15), (-39.05, 13.55), (-36.31, 13.55), (-36.0, 12.13), (-37.83, 12.03), (-39.25, 12.44)],
    [(-25.15, 20.04), (-24.85, 20.65), (-23.47, 20.15), (-24.24, 19.64)],
):
    q = one(Polygon(p).difference(unary_union([P for s, P in kept]).buffer(0.1)))
    kept.append(({"kind": "spandrel" if q.centroid.y < 18 else "parapet", "a": round(q.area, 2)}, q))
parts = [
    {"kind": s["kind"], "p": [[round(a, 3), round(b, 3)] for a, b in P.exterior.coords[:-1]], "a": round(P.area, 2)}
    for s, P in kept
]
n = len(parts)
for s in json.load(open(right)):
    P = ft(s)
    a = area(P)
    c = P.mean(0)
    if a > 60 or a < 0.12 or c[0] < 0.3 or c[1] < road(c[0]) - 0.1 or P[:, 1].max() > 27:
        continue
    parts.append({"kind": "parapet_far", "p": P.round(3).tolist(), "a": round(a, 2)})


def wall(kinds):
    u = unary_union([Polygon(s["p"]).buffer(0) for s in parts if s["kind"] in kinds]).buffer(0.7).buffer(-0.80)
    return [
        list(map(list, Polygon(p.exterior).simplify(0.12).exterior.coords))[:-1]
        for p in (u.geoms if hasattr(u, "geoms") else [u])
        if p.area > 3
    ]


json.dump(
    {
        "stones": parts,
        "arch": ARCH.tolist(),
        "walls": {
            "face": wall(("ring", "spandrel", "portal")),
            "wing": wall(("wing",)),
            "parapet": wall(("parapet",)),
            "parapet_far": wall(("parapet_far",)),
        },
    },
    open(out, "w"),
)
from collections import Counter

print(n, len(parts) - n, Counter(p["kind"] for p in parts))
