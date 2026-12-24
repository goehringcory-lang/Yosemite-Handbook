"""Two winters in the upper Tuolumne basin: python winters_pack.py 2015.tif 2017.tif COURSES.csv MEASUREMENTS.csv OUT.json
The maps: water in the snow in millimeters, squares of 100 meters, measured from an airplane (USDA Agricultural Research Service,
https://doi.org/10.15482/USDA.ADC/29403614.v1). The snow courses: measured by hand (California Department of Water Resources).
"""

import base64
import csv
import json
import re
import sys
import zlib
from collections import defaultdict

import numpy as np
import rasterio

WEST, NORTH, TOP = 242500, 4231000, 5000  # mm, the byte 255
ACRE_FOOT = 1233.48
HETCH = 359000  # acre-feet that Hetch Hetchy Reservoir holds: 117 billion gallons


def courses(names, rows):
    info = {r["course_id"]: r for r in csv.DictReader(open(names, encoding="utf-8"))}
    seen = defaultdict(dict)
    for r in csv.DictReader(open(rows, encoding="utf-8")):
        part = [int(v) for v in re.findall(r"\d+", r["nominal_month"])]
        y = next((v for v in part if v > 1900), None)
        m = next((v for v in part if v <= 12), None)
        if m != 4 or r["swe_in"] in ("", None) or info[r["course_id"]]["basin"].upper().find("TUOLUMNE") < 0:
            continue
        seen[r["course_id"]][y] = float(r["swe_in"])
    normal = {k: np.mean([v for y, v in s.items() if 1991 <= y <= 2020]) for k, s in seen.items()}
    use = [k for k, s in seen.items() if len(s) > 40 and normal[k] > 3]
    print(len(use), "courses:", [(info[k]["name"], info[k]["elevation_ft"], len(seen[k])) for k in use])
    years = sorted({y for k in use for y in seen[k]})
    out = []
    for y in range(years[0], years[-1] + 1):
        v = [seen[k][y] / normal[k] for k in use if y in seen[k]]
        out.append([y, round(100 * float(np.mean(v))) if len(v) > 2 else None, len(v)])
    return out


def main(dry, wet, names, rows, out):
    a, b = [rasterio.open(p) for p in (dry, wet)]
    t = a.transform
    A, B = a.read(1), b.read(1)
    ok = (A != a.nodata) & (B != b.nodata) & np.isfinite(A) & np.isfinite(B) & (A >= 0) & (B >= 0)
    j, i = np.where(ok)
    box = (j.min(), j.max() + 1, i.min(), i.max() + 1)
    cut = lambda q: q[box[0] : box[1], box[2] : box[3]]
    A, B, m = cut(A), cut(B), cut(ok)
    km2 = m.sum() * t.a**2 / 1e6
    code = lambda q: np.where(m, 1 + np.round(254 * np.sqrt(np.clip(np.where(m, q, 0), 0, TOP) / TOP)), 0).astype("u1")
    pack = lambda q: base64.b64encode(
        zlib.compress(np.diff(q.astype("i2"), axis=1, prepend=0).astype("u1").tobytes(), 9)
    ).decode()
    water = [float(np.where(m, q, 0).sum()) / 1000 * t.a**2 / ACRE_FOOT for q in (A, B)]
    print(
        "basin",
        round(km2),
        "km2; mean mm",
        [round(float(q[m].mean())) for q in (A, B)],
        "acre-feet",
        [round(v) for v in water],
        "Hetch Hetchy reservoirs",
        [round(v / HETCH, 2) for v in water],
    )
    print("ground with less than 1 inch of water", [round(100 * float((q[m] < 25.4).mean()), 1) for q in (A, B)], "%")
    res = {
        "w": A.shape[1],
        "h": A.shape[0],
        "cell": t.a / 1000,
        "top": TOP,
        "x": (t.c + box[2] * t.a - WEST) / 1000,
        "z": (NORTH - (t.f - box[0] * t.a)) / 1000,
        "dry": pack(code(A)),
        "wet": pack(code(B)),
        "water": [round(v) for v in water],
        "years": courses(names, rows),
    }
    json.dump(res, open(out, "w"), separators=(",", ":"))
    print({k: len(json.dumps(v)) for k, v in res.items()})


if __name__ == "__main__":
    main(*sys.argv[1:6])
