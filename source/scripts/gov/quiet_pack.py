"""The sound map of the park: python quiet_pack.py EXISTING.tif NATURAL.tif PARK.json OUT.json
Two maps of the National Park Service (Natural Sounds and Night Skies Division, NPS DataStore 2217356): the level of sound in a
typical daytime hour in summer, as it is and as it would be without people. A computer model, in squares of 250 meters.
"""

import base64
import json
import sys
import zlib

import numpy as np
import rasterio
from rasterio.features import rasterize
from shapely.geometry import Polygon

LOW, STEP = 20.0, 0.1  # the byte 1 is 20.0 decibels, each step a tenth of one, 0 is no data


def main(existing, natural, park, out):
    with rasterio.open(existing) as f:
        a, t, nodata = f.read(1), f.transform, f.nodata
    with rasterio.open(natural) as f:
        b = f.read(1)
    ok = (a != nodata) & (b != nodata) & np.isfinite(a) & np.isfinite(b)
    h, w = a.shape
    cell = t.a / 1000
    shapes = json.load(open(park))["shapes"]
    now = shapes[list(shapes)[-1]]
    ground = [(Polygon(np.array(p).reshape(-1, 2) / cell), 1) for p in now]
    inside = (rasterize(ground, (h, w), fill=0, dtype="uint8") > 0) & ok
    add = np.where(ok, a - b, np.nan)
    v = add[inside]
    print("cells", a.shape, "west", t.c, "north", t.f, "park cells", inside.sum(), "km2", round(inside.sum() * cell**2))
    print(
        "existing",
        np.percentile(a[inside], [0, 5, 50, 95, 100]).round(1),
        "natural",
        np.percentile(b[inside], [0, 5, 50, 95, 100]).round(1),
        "added",
        np.percentile(v, [0, 5, 50, 95, 100]).round(1),
    )
    print(
        "added less than 1, 2, 3, 6 dB in",
        [round(100 * (v < k).mean(), 1) for k in (1, 2, 3, 6)],
        "% of the park; share of the listening area that is left, mean",
        round(100 * (10 ** (-v / 10)).mean(), 1),
        "%, median",
        round(100 * float(np.median(10 ** (-v / 10))), 1),
        "%",
    )
    share = [round(100 * float(((v >= k) & (v < k + 1)).mean()), 2) for k in range(0, 11)]
    print("share of the park by added decibels", share)
    code = lambda q: np.where(ok, np.clip(np.round((np.where(ok, q, 0) - LOW) / STEP) + 1, 1, 255), 0).astype("u1")
    pack = lambda q: base64.b64encode(
        zlib.compress(np.diff(q.astype("i2"), axis=1, prepend=0).astype("u1").tobytes(), 9)
    ).decode()
    json.dump(
        {
            "w": w,
            "h": h,
            "cell": cell,
            "low": LOW,
            "step": STEP,
            "all": pack(code(a)),
            "wild": pack(code(b)),
            "share": share,
            "under3": round(100 * float((v < 3).mean()), 1),
        },
        open(out, "w"),
        separators=(",", ":"),
    )


if __name__ == "__main__":
    main(*sys.argv[1:5])
