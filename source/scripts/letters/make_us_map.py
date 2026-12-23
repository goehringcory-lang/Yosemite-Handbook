"""Make data/d_us.json: an outline of the United States and the places from which letters about Hetch Hetchy came.

The outline comes from the npm package us-atlas 3.0.1 (US Census Bureau, public domain; package ISC license):

    npm pack us-atlas@3.0.1 && tar xzf us-atlas-3.0.1.tgz
    python3 make_us_map.py package/states-albers-10m.json ../../data/d_us.json

That file is already projected (Albers, 975 by 610 units), so the places are projected here in the same way.
Alaska and Hawaii are left out, because they were not states in 1913 and no letter in the list came from there.
"""

import json
import math
import sys

SKIP = {"02", "15"}  # Alaska, Hawaii
TOLERANCE = 0.55  # in units of the map
HETCH = (37.950, -119.780)
PLACES = {
    "portsmouth": (43.072, -70.763),
    "merced": (37.302, -120.483),
    "newyork": (40.713, -74.006),
    "sanfrancisco": (37.775, -122.419),
    "norman": (35.222, -97.439),
    "boston": (42.360, -71.058),
    "augusta": (44.311, -69.780),
    "hetch": HETCH,
}


def albers(lat, lon):
    """The projection that us-atlas uses for the lower 48 states: d3.geoAlbersUsa with scale 1300, moved to 487.5, 305."""
    rad = math.radians
    p1, p2, center_lat, center_lon, turn = rad(29.5), rad(45.5), rad(38.7), rad(-0.6), rad(96)
    n = (math.sin(p1) + math.sin(p2)) / 2
    c = 1 + math.sin(p1) * (2 * n - math.sin(p1))
    r0 = math.sqrt(c) / n

    def raw(lam, phi):
        r = math.sqrt(c - 2 * n * math.sin(phi)) / n
        return r * math.sin(n * lam), r0 - r * math.cos(n * lam)

    x, y = raw(rad(lon) + turn, rad(lat))
    cx, cy = raw(center_lon, center_lat)
    return 487.5 + 1300 * (x - cx), 305 - 1300 * (y - cy)


def miles(a, b):
    la, lo, lb, lp = map(math.radians, (*a, *b))
    h = math.sin((lb - la) / 2) ** 2 + math.cos(la) * math.cos(lb) * math.sin((lp - lo) / 2) ** 2
    return 2 * 3958.8 * math.asin(math.sqrt(h))


def simplify(points, tolerance):
    """Douglas and Peucker, without recursion."""
    keep = [False] * len(points)
    keep[0] = keep[-1] = True
    todo = [(0, len(points) - 1)]
    while todo:
        a, b = todo.pop()
        (ax, ay), (bx, by) = points[a], points[b]
        length = math.hypot(bx - ax, by - ay)
        worst, at = 0, None
        for i in range(a + 1, b):
            px, py = points[i]
            d = (
                abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / length
                if length
                else math.hypot(px - ax, py - ay)
            )
            if d > worst:
                worst, at = d, i
        if worst > tolerance:
            keep[at] = True
            todo += [(a, at), (at, b)]
    return [p for p, k in zip(points, keep) if k]


def main(source, target):
    topo = json.load(open(source))
    (kx, ky), (tx, ty) = topo["transform"]["scale"], topo["transform"]["translate"]
    used = [0] * len(topo["arcs"])
    for state in topo["objects"]["states"]["geometries"]:
        if state["id"] in SKIP:
            continue
        rings = state["arcs"] if state["type"] == "Polygon" else [r for p in state["arcs"] for r in p]
        for ring in rings:
            for i in ring:
                used[i if i >= 0 else ~i] += 1
    coast, inner = [], []
    for arc, times in zip(topo["arcs"], used):
        if not times:
            continue
        x = y = 0
        points = []
        for dx, dy in arc:
            x, y = x + dx, y + dy
            points.append((x * kx + tx, y * ky + ty))
        line = simplify(points, TOLERANCE)
        if len(line) == 2 and math.dist(*line) < 2 or len(line) < 2:
            continue
        flat = [round(v, 1) for p in line for v in p]
        (inner if times > 1 else coast).append(flat)
    places = {k: [*(round(v, 1) for v in albers(*p)), round(miles(HETCH, p))] for k, p in PLACES.items()}
    json.dump({"w": 975, "h": 610, "coast": coast, "inner": inner, "at": places}, open(target, "w"), separators=(",", ":"))
    print(places)
    print(len(coast), "coast lines", len(inner), "state lines")


if __name__ == "__main__":
    main(*sys.argv[1:3])
