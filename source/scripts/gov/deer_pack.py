"""The journeys of the Jawbone Ridge deer: python deer_pack.py ROUTES.shp GROUND.npz OUT.json
ROUTES: 245 migrations of 83 mule deer with collars, 2010 to 2015 (California Department of Fish and Wildlife 2022, Migration Routes of
Mule Deer in the Jawbone Ridge Herd in California, USGS data release, https://doi.org/10.5066/P9TKA3L8).
GROUND: made by deer_ground.py. Places are in km from the northwest corner of the handbook's map: x to the east, z to the south.
"""

import base64
import io
import json
import sys
import zlib
from collections import defaultdict
from datetime import datetime

import numpy as np
import shapefile
import shapely
from PIL import Image
from pyproj import Transformer
from scipy.ndimage import map_coordinates

WEST, NORTH = 242500, 4231000
GX, GZ, CELL, STEP = -19.5, -50.0, 0.16, 5  # the corner of the land, its cells in km and its height steps in meters


def day(text):
    t = datetime.fromisoformat(str(text)[:19])
    return (t - datetime(t.year, 1, 1)).total_seconds() / 86400 + 1


def main(routes, ground, out):
    g = np.load(ground)
    z, c = g["z"].astype("f4"), g["c"]
    r = shapefile.Reader(routes)
    go = Transformer.from_crs(open(routes[:-4] + ".prj").read(), 32611, always_xy=True).transform
    names = [f[0].lower() for f in r.fields[1:]]
    ways, deer = [], defaultdict(dict)
    for s in r.iterShapeRecords():
        f = dict(zip(names, s.record))
        ends = [*s.shape.parts, len(s.shape.points)]
        p = np.concatenate([np.array(s.shape.points[a:b])[:, :2] for a, b in zip(ends, ends[1:])])
        e, n = go(*p.T)
        p = np.column_stack([(np.asarray(e) - WEST) / 1000, (NORTH - np.asarray(n)) / 1000])
        a, b = day(f["firstdate"]), day(f["lastdate"])
        season = str(f["season"]).strip()
        if season == "fa":  # a few fall journeys end, or even start, in the January that follows
            a += 365 * (a < 60)
            b += 365 * (b < a)
        odd = (season == "sp" and a > 213) or (season == "fa" and a < 213)
        ways.append((p, season, a, b, str(f["id"]), int(f["year"]), odd))
        if not odd:
            deer[(str(f["id"]), int(f["year"]))][season] = len(ways) - 1
    up = (
        lambda p: map_coordinates(
            z, [(p[:, 1] - GZ) / CELL - 0.5, (p[:, 0] - GX) / CELL - 0.5], order=1, mode="nearest"
        )
        * 3.28084
    )
    print(
        len(ways),
        "journeys,",
        len({w[4] for w in ways}),
        "deer,",
        sum(w[6] for w in ways),
        "with a season that does not fit its dates",
    )
    for s, name in (("sp", "spring"), ("fa", "fall")):
        w = [q for q in ways if q[1] == s and not q[6]]
        length = [
            np.hypot(*np.diff(shapely.get_coordinates(shapely.LineString(q[0]).simplify(0.3)), axis=0).T).sum()
            / 1.609344
            for q in w
        ]
        air = [np.hypot(*(q[0][-1] - q[0][0])) / 1.609344 for q in w]
        lo, hi = [np.array([up(q[0][[i]])[0] for q in w]) for i in (0, -1)]
        quart = lambda v: np.percentile(v, [10, 25, 50, 75, 90]).round(1).tolist()
        print(
            name,
            len(w),
            "miles along the way",
            quart(length),
            "in a straight line",
            quart(air),
            "days",
            quart([q[3] - q[2] for q in w]),
        )
        print(
            "  starts",
            quart([q[2] for q in w]),
            "ends",
            quart([q[3] for q in w]),
            "feet at the start",
            quart(lo),
            "at the end",
            quart(hi),
        )
        for y in sorted({q[5] for q in w}):
            v = [q for q in w if q[5] == y]
            print(
                "   ",
                y,
                len(v),
                "start",
                round(float(np.median([q[2] for q in v])), 1),
                "end",
                round(float(np.median([q[3] for q in v])), 1),
            )
    lines = []
    for p, season, a, b, who, y, odd in ways:
        q = shapely.get_coordinates(shapely.LineString(p).simplify(0.08))
        q = np.round(q * 20).astype(int)  # 50 meters
        q = q[np.r_[True, (np.diff(q, axis=0) != 0).any(1)]]
        lines.append(
            [np.diff(q, axis=0, prepend=[[0, 0]]).ravel().tolist(), int(season == "sp"), round(a, 1), round(b, 1), y]
        )
    flat = np.array([v for l in lines for v in l[0]], "<i2")
    pic = io.BytesIO()
    Image.fromarray(c).save(pic, "WEBP", quality=72, method=6)
    h = np.round(z / STEP).astype("i4")
    d = np.diff(h, axis=1, prepend=0)
    d[1:, 0] = np.diff(h[:, 0])
    pack = lambda a: base64.b64encode(zlib.compress(a.tobytes(), 9)).decode()
    bytes_first = np.concatenate([(d & 255).astype("u1").ravel(), ((d >> 8) & 255).astype("u1").ravel()])
    res = {
        "land": {
            "x": GX,
            "z": GZ,
            "w": z.shape[1],
            "h": z.shape[0],
            "cell": CELL,
            "step": STEP,
            "d": pack(bytes_first),
            "img": "data:image/webp;base64," + base64.b64encode(pic.getvalue()).decode(),
        },
        "ways": {"n": [len(l[0]) // 2 for l in lines], "d": pack(flat), "f": [l[1:] for l in lines]},
        "deer": [[y, v.get("sp", -1), v.get("fa", -1)] for (_, y), v in sorted(deer.items(), key=lambda q: q[0][1])],
    }
    json.dump(res, open(out, "w"), separators=(",", ":"))
    print(
        {k: len(json.dumps(v)) for k, v in res.items()},
        "bytes;",
        len(pic.getvalue()),
        "of them the color;",
        len(res["deer"]),
        "deer in one year each",
    )


if __name__ == "__main__":
    main(*sys.argv[1:4])
