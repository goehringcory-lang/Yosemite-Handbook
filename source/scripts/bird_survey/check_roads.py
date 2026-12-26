"""Did the three roads burn that the Tuolumne Grove road is compared with? What Landsat saw around their stops, 2005 to 2021.

python check_roads.py ROADS.json

Reads the public bucket gcp-public-data-landsat (Landsat 5, 7, and 8, Collection 1). For each summer it takes the two
clearest scenes and works out the burn index (NBR, from near and shortwave infrared) within 300 m of every stop. A stop
that burned, or lost its trees in another way, drops by more than 0.15 from one summer to the next. The Tuolumne Grove
road is checked the same way, and there the Rim Fire of August 2013 must show up.
"""

import json
import os
import sys
import urllib.request
import warnings
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import rasterio
from rasterio.warp import transform, transform_bounds
from rasterio.windows import from_bounds

warnings.filterwarnings("ignore")
os.environ.update(
    GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".TIF", GDAL_HTTP_MAX_RETRY="4"
)
LANDSAT = "https://storage.googleapis.com/gcp-public-data-landsat"
LISTING = "https://storage.googleapis.com/storage/v1/b/gcp-public-data-landsat/o"
ROADS = {"156": ("Tuolumne Grove", "043", "034"), "434": ("Strawberry", "043", "033"),
         "422": ("Wawona", "042", "034"), "18": ("Dardanelle", "043", "033")}  # fmt: skip


def scenes(job):
    satellite, path, row, year = job
    start = f"{satellite}/01/{path}/{row}/{satellite}_L1TP_{path}{row}_{year}0"
    found = json.load(urllib.request.urlopen(f"{LISTING}?prefix={start}&delimiter=/&maxResults=400", timeout=60))
    names = [p.split("/")[-2] for p in found.get("prefixes", [])]
    return [n for n in names if "0620" <= n.split("_")[3][4:] <= "0920" and n.endswith("T1")]


def window(name, band, edges):
    path, row = name.split("_")[2][:3], name.split("_")[2][3:]
    with rasterio.open(f"/vsicurl/{LANDSAT}/{name[:4]}/01/{path}/{row}/{name}/{name}_B{band}.TIF") as d:
        w = from_bounds(*transform_bounds(32611, d.crs, *edges), d.transform).round_offsets().round_lengths()
        return d.read(1, window=w, boundless=True, fill_value=0), d.window_transform(w), d.crs


def unclear(name, edges):
    q, *_ = window(name, "QA", edges)
    return ((q & 1) > 0) | (((q >> 4) & 1) > 0) | (((q >> 7) & 3) == 3)


def around_stops(name, edges, stops):
    path, row = name.split("_")[2][:3], name.split("_")[2][3:]
    about = (
        urllib.request.urlopen(f"{LANDSAT}/{name[:4]}/01/{path}/{row}/{name}/{name}_MTL.txt", timeout=60)
        .read()
        .decode()
    )
    value = lambda key: float(next(x.split("=")[1] for x in about.splitlines() if x.strip().startswith(key + " ")))
    bad, light = unclear(name, edges), []
    for band in (5, 7) if name.startswith("LC08") else (4, 7):
        raw, where, crs = window(name, band, edges)
        r = raw.astype("f4") * value(f"REFLECTANCE_MULT_BAND_{band}") + value(f"REFLECTANCE_ADD_BAND_{band}")
        light.append(np.where(bad | (raw == 0), np.nan, r))
    index, out = (light[0] - light[1]) / (light[0] + light[1]), []
    for x, y in zip(*transform(32611, crs, *zip(*stops))):
        c, r = (int(v) for v in ~where * (x, y))
        near = index[max(0, r - 10) : r + 11, max(0, c - 10) : c + 11]
        out.append(float(np.nanmean(near)) if np.isfinite(near).mean() > 0.4 else np.nan)
    return int(name.split("_")[3][:4]), out


def check(number):
    road, path, row = ROADS[number]
    stops = np.array(roads[number]["stops"], float)
    edges = (*(stops.min(0) - 900), *(stops.max(0) + 900))
    jobs = [("LT05" if y < 2012 else "LE07" if y == 2012 else "LC08", path, row, y) for y in range(2005, 2022)]
    with ThreadPoolExecutor(12) as pool:
        names = [n for found in pool.map(scenes, jobs) for n in found]
        hidden = list(pool.map(lambda n: unclear(n, edges).mean(), names))
        best = {}
        for share, name in sorted(zip(hidden, names)):
            if share < 0.35:
                best.setdefault(name.split("_")[3][:4], []).append(name)
        by = {}
        for year, values in pool.map(
            lambda n: around_stops(n, edges, stops), [n for v in best.values() for n in v[:2]]
        ):
            by.setdefault(year, []).append(values)
    years = sorted(by)
    index = np.stack([np.nanmean(np.array(by[y]), 0) for y in years])
    lines = [
        f"{road}: burn index times 100 " + ", ".join(f"{y} {100 * np.nanmean(v):.0f}" for y, v in zip(years, index))
    ]
    for before, after, change in zip(years, years[1:], np.diff(index, axis=0)):
        fell = [i + 1 for i in range(50) if change[i] < -0.15]
        if fell:
            lines.append(f"  fell between {before} and {after} at stops {fell}")
    return "\n".join(lines)


roads = json.loads(Path(sys.argv[1]).read_text())
with ThreadPoolExecutor(2) as pool:
    print(*pool.map(check, ROADS), sep="\n")
