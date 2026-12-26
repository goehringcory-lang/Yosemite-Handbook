"""Step 1: what satellites saw along the road from Crane Flat to Hetch Hetchy each summer from 1997 to 2025, half a mile wide.

python strip.py ROADS.json HEIGHTS.tif SEVERITY_2013.tif OUT_FOLDER

Reads  gcp-public-data-landsat  Landsat 5, 7, and 8, Collection 1, 1997 to 2021 (public bucket on Google Cloud)
       sentinel-cogs            Sentinel-2, 2019 to 2025 (public bucket on Amazon Web Services)
       HEIGHTS.tif              heights in meters (USGS 3DEP), to take light and shade off the slopes
       SEVERITY_2013.tif        the burn severity map of the Rim Fire (MTBS): 1 unburned to low, 2 low, 3 moderate, 4 high
Writes cloth.png    28 strips, one below the other, each 27 pixels high. The colors follow the burn index: dark green is
                    dense forest, olive is shrubs and grass, brown is burned or bare
       strip.json   for each of the 50 stops its height in feet, and how much of the ground within 400 m the Rim Fire
                    burned, and burned at moderate or high severity (percent)

There is no strip for 2020, because nobody counted birds. The composite of 2012 comes from the striped images of Landsat 7,
so its gaps are closed with the mean of 2011 and 2013.
"""

import json
import os
import re
import sys
import urllib.request
import warnings
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import rasterio
import rasterio.warp
from PIL import Image
from rasterio.transform import from_origin
from rasterio.vrt import WarpedVRT
from rasterio.warp import Resampling, reproject
from rasterio.windows import from_bounds
from scipy.ndimage import binary_dilation, gaussian_filter1d, map_coordinates

warnings.filterwarnings("ignore")
os.environ.update(
    GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",
    CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".TIF,.tif",
    GDAL_HTTP_MAX_RETRY="4",
    GDAL_HTTP_MULTIRANGE="YES",
    VSI_CACHE="TRUE",
)
LANDSAT = "https://storage.googleapis.com/gcp-public-data-landsat"
LISTING = "https://storage.googleapis.com/storage/v1/b/gcp-public-data-landsat/o"
SENTINEL = "https://sentinel-cogs.s3.us-west-2.amazonaws.com"
WEST, EAST, SOUTH, NORTH, CELL = 243510, 258510, 4178490, 4204500, 30  # meters, UTM 11N
WIDTH, HEIGHT = (EAST - WEST) // CELL, (NORTH - SOUTH) // CELL
GRID = from_origin(WEST, NORTH, CELL, CELL)
SUMMER = "0625", "0816"
STOP, HALF = 804.672, 402.336  # half a mile, a quarter of a mile
ACROSS, ALONG = 27, 1350  # pixels of one strip


def text(address):
    return urllib.request.urlopen(address, timeout=60).read().decode()


def landsat_scenes():
    """Names of all early summer scenes over the road. Where a scene was processed twice, the better one (T1)."""

    def names(job):
        satellite, path, year = job
        start = f"{satellite}/01/{path}/034/{satellite}_L1TP_{path}034_{year}0"
        return [
            p.split("/")[-2]
            for p in json.loads(text(f"{LISTING}?prefix={start}&delimiter=/&maxResults=400")).get("prefixes", [])
        ]

    years = [y for y in range(1997, 2022) if y != 2020]
    jobs = [("LT05" if y < 2012 else "LE07" if y == 2012 else "LC08", p, y) for y in years for p in ("042", "043")]
    best = {}
    with ThreadPoolExecutor(16) as pool:
        for name in (n for found in pool.map(names, jobs) for n in found):
            if SUMMER[0] <= name.split("_")[3][4:] <= SUMMER[1] and (name[:25] not in best or name.endswith("T1")):
                best[name[:25]] = name
    return sorted(best.values(), key=lambda n: n.split("_")[3])


def landsat_window(name, band, margin=0):
    satellite, path = name[:4], name.split("_")[2][:3]
    with rasterio.open(f"/vsicurl/{LANDSAT}/{satellite}/01/{path}/034/{name}/{name}_B{band}.TIF") as d:
        edges = rasterio.warp.transform_bounds(
            32611, d.crs, WEST - margin, SOUTH - margin, EAST + margin, NORTH + margin
        )
        window = from_bounds(*edges, d.transform).round_offsets().round_lengths()
        return (
            d.read(1, window=window, boundless=True, fill_value=1 if band == "QA" else 0),
            d.window_transform(window),
            d.crs,
        )


def clear(name):
    q, _, _ = landsat_window(name, "QA")
    fill, cloud, shadow = (q & 1) > 0, ((q >> 4) & 1) > 0, ((q >> 7) & 3) == 3
    thin = ((q >> 11) & 3) == 3 if name.startswith("LC08") else np.zeros_like(cloud)
    return fill.mean() <= 0.6 and cloud.mean() + shadow.mean() + thin.mean() <= 0.06


def landsat_scene(name, slope, aspect):
    """Reflectance in blue, green, red, near and shortwave infrared, with light and shade on the slopes evened out (SCS+C)."""
    bands = (2, 3, 4, 5, 7) if name.startswith("LC08") else (1, 2, 3, 4, 7)
    about = text(f"{LANDSAT}/{name[:4]}/01/{name.split('_')[2][:3]}/034/{name}/{name}_MTL.txt").splitlines()
    value = lambda key: float(next(line.split("=")[1] for line in about if line.strip().startswith(key + " ")))
    high, way = np.radians(value("SUN_ELEVATION")), np.radians(value("SUN_AZIMUTH"))
    low = np.pi / 2 - high
    q, _, _ = landsat_window(name, "QA", 300)
    bad = binary_dilation(((q & 1) > 0) | (((q >> 4) & 1) > 0) | (((q >> 7) & 3) == 3), iterations=2)
    light = np.cos(low) * np.cos(slope) + np.sin(low) * np.sin(slope) * np.cos(way - aspect)
    out = np.full((5, HEIGHT, WIDTH), np.nan, "f4")
    for i, band in enumerate(bands):
        raw, where, crs = landsat_window(name, band, 300)
        r = (
            raw.astype("f4") * value(f"REFLECTANCE_MULT_BAND_{band}") + value(f"REFLECTANCE_ADD_BAND_{band}")
        ) / np.sin(high)
        r[bad | (raw == 0)] = np.nan
        reproject(r, out[i], src_transform=where, src_crs=crs, dst_transform=GRID, dst_crs=32611,
                  resampling=Resampling.bilinear, src_nodata=np.nan, dst_nodata=np.nan)  # fmt: skip
    green = (out[3] - out[2]) / (out[3] + out[2]) > 0.45
    trusted = np.isfinite(out).all(0) & green & (slope > 0.08)
    if trusted.sum() > 2000:
        for i in range(5):
            k, c = np.polyfit(light[trusted], out[i][trusted], 1)
            c = max(c / k, 0) if k > 0 else 5
            out[i] *= (np.cos(slope) * np.cos(low) + c) / np.maximum(light + c, 0.12)
    return int(name.split("_")[3][:4]), out


def sentinel_scenes():
    """Folders of the nearly cloudless early summer scenes, the last processing of each day."""

    def folders(job):
        tile, year, month = job
        found = text(f"{SENTINEL}/?list-type=2&prefix=sentinel-s2-l2a-cogs/11/S/{tile}/{year}/{month}/&delimiter=/")
        return re.findall(r"<CommonPrefixes><Prefix>([^<]+)</Prefix>", found)

    def about(folder):
        try:
            p = json.loads(text(f"{SENTINEL}/{folder}{folder.split('/')[-2]}.json"))["properties"]
            return folder, p.get("eo:cloud_cover"), p.get("earthsearch:boa_offset_applied")
        except OSError:
            return folder, None, None

    jobs = [(t, y, m) for t in ("KB", "KC") for y in (2019, 2021, 2022, 2023, 2024, 2025) for m in (6, 7, 8)]
    best = {}
    with ThreadPoolExecutor(24) as pool:
        names = sorted({f for found in pool.map(folders, jobs) for f in found})
        for folder, clouds, ready in pool.map(about, names):
            m = re.search(r"_11S(K.)_(\d{8})_(\d)_L2A/$", folder)
            if clouds is None or clouds > 5 or ready is not True or not SUMMER[0] <= m[2][4:] <= SUMMER[1]:
                continue
            if m[3] >= best.get((m[1], m[2]), ("",))[0]:
                best[m[1], m[2]] = m[3], folder
    return [folder for _, folder in best.values()]


def sentinel_scene(folder):
    def read(band, how):
        with rasterio.open(f"/vsicurl/{SENTINEL}/{folder}{band}.tif") as d, WarpedVRT(
            d, crs=32611, transform=GRID, width=WIDTH, height=HEIGHT, resampling=how, src_nodata=0, nodata=0
        ) as v:
            return v.read(1)

    good = np.isin(read("SCL", Resampling.nearest), (2, 4, 5, 6, 7, 11))  # not cloud, not its shadow
    if good.mean() < 0.02:
        return None
    out = np.stack([read(b, Resampling.average).astype("f4") for b in ("B02", "B03", "B04", "B08", "B12")])
    out[:, ~good] = np.nan
    out[out == 0] = np.nan
    return int(folder.split("/")[4]), out / 1e4


def yearly(scenes):
    """The median of all scenes of a year."""
    by = {}
    for s in scenes:
        if s:
            by.setdefault(s[0], []).append(s[1])
    return {y: np.nanmedian(np.stack(by.pop(y)), 0) for y in sorted(by)}


def straight(x, y, wide, rounds):
    """A line through the points that leaves out what lies far from it."""
    k, c = np.polyfit(x, y, 1)
    for _ in range(rounds):
        e = y - (k * x + c)
        near = np.abs(e) < wide * e.std()
        k, c = np.polyfit(x[near], y[near], 1)
    return k, c


def level(landsat, sentinel):
    """Both satellites on one scale, and all years on the same brightness over ground that did not change."""
    for b in range(5):
        x, y = (np.concatenate([s[year][b].ravel() for year in (2019, 2021)]) for s in (sentinel, landsat))
        both = np.isfinite(x) & np.isfinite(y)
        k, c = straight(x[both], y[both], 2.2, 4)
        for year in range(2022, 2026):
            sentinel[year][b] = sentinel[year][b] * k + c
    years = [*landsat, *range(2022, 2026)]
    c = np.stack([landsat.get(y, sentinel.get(y)) for y in years])
    usual = np.nanmedian(c[[years.index(y) for y in range(2002, 2012)]], 0)
    moves = (np.nanstd(c, 0) / np.maximum(np.nanmean(c, 0), 0.02)).max(0)
    steady = moves < np.nanpercentile(moves, 18)
    for i in range(len(years)):
        for b in range(5):
            x, y = c[i, b][steady], usual[b][steady]
            both = np.isfinite(x) & np.isfinite(y)
            k, d = straight(x[both], y[both], 2, 3)
            c[i, b] = c[i, b] * k + d
    i = years.index(2012)
    gap = np.isnan(c[i])
    c[i][gap] = ((c[i - 1] + c[i + 1]) / 2)[gap]
    return c


def strips(ground, line):
    """The ground a quarter mile to both sides of the road, laid straight. The bends of the road are smoothed over 300 m."""
    step = 15.0
    far = np.r_[0, np.cumsum(np.hypot(*np.diff(line, axis=0).T))]
    moves = np.r_[True, np.diff(far) > 0]
    s = np.arange(0, far[-1], step)
    x, y = (np.interp(s, far[moves], line[moves, i]) for i in (0, 1))

    def longer(v, n=34, look=27):
        """500 m more at both ends, in the direction of the road there."""
        end = lambda a: a[0] + (a[0] - a[look]) / look * np.arange(n, 0, -1)
        return np.r_[end(v), v, end(v[::-1])[::-1]]

    x, y = (gaussian_filter1d(longer(v), 300 / step, mode="nearest") for v in (x, y))
    at = np.linspace(-HALF + STOP * 50 / ALONG / 2, 49 * STOP + HALF - STOP * 50 / ALONG / 2, ALONG) / step + 34
    cx, cy = (np.interp(at, np.arange(len(v)), v) for v in (x, y))
    tx, ty = (gaussian_filter1d(np.gradient(v), 6, mode="nearest") for v in (cx, cy))
    size = np.hypot(tx, ty)
    off = np.linspace(HALF, -HALF, ACROSS)[:, None]
    column = (cx - ty / size * off - WEST) / CELL - 0.5
    row = (NORTH - (cy + tx / size * off)) / CELL - 0.5
    fill = lambda a: np.nan_to_num(a, nan=float(np.nanmedian(a)))
    return np.stack(
        [[map_coordinates(fill(b), [row, column], order=1, mode="nearest") for b in year] for year in ground]
    )


def paint(s):
    near, short = s[:, 3], s[:, 4]
    burn = (near - short) / (near + short)
    bright = np.clip((near - 0.08) / 0.28, 0, 1) ** 0.8
    at = [-0.15, 0.05, 0.2, 0.35, 0.5, 0.65, 0.8]
    colors = (
        np.array(
            [[92, 60, 48], [134, 96, 70], [168, 140, 92], [150, 152, 84], [92, 128, 66], [44, 94, 56], [22, 70, 48]]
        )
        / 255
    )
    out = np.stack([np.interp(burn, at, colors[:, i]) * (0.55 + 0.62 * bright) for i in range(3)], -1)
    return (out.clip(0, 1) * 255).astype("uint8")


def severity(path, stops):
    """Percent of the ground within 400 m of each stop that burned, and that burned at moderate or high severity."""
    burned, hard = [], []
    with rasterio.open(path) as d:
        a, size = d.read(1), round(400 / d.res[0])
        for x, y in zip(*rasterio.warp.transform(32611, d.crs, *zip(*stops))):
            r, c = d.index(x, y)
            box = a[r - size : r + size + 1, c - size : c + size + 1]
            j, i = np.ogrid[-size : size + 1, -size : size + 1]
            near = box[j * j + i * i <= size * size]
            burned.append(round(100 * float(((near >= 1) & (near <= 4)).mean())))
            hard.append(round(100 * float(((near >= 3) & (near <= 4)).mean())))
    return burned, hard


def main():
    roads, heights, burned, out = (Path(a) for a in sys.argv[1:5])
    road = json.loads(roads.read_text())["156"]
    z = np.zeros((HEIGHT, WIDTH), "f4")
    with rasterio.open(heights) as d:
        reproject(rasterio.band(d, 1), z, dst_transform=GRID, dst_crs=32611, resampling=Resampling.average)
    north, east = np.gradient(z, CELL)
    slope, aspect = np.arctan(np.hypot(east, north)), np.arctan2(-east, north)
    with ThreadPoolExecutor(16) as pool:
        names = landsat_scenes()
        names = [n for n, good in zip(names, pool.map(clear, names)) if good]
        landsat = yearly(pool.map(lambda n: landsat_scene(n, slope, aspect), names))
        folders = sentinel_scenes()
        sentinel = yearly(pool.map(sentinel_scene, folders))
    print(len(names), "Landsat scenes and", len(folders), "Sentinel-2 scenes for", len(landsat) + 4, "summers")
    cloth = paint(strips(level(landsat, sentinel), np.array(road["line"], float)))
    Image.fromarray(cloth.reshape(-1, ALONG, 3)).save(out / "cloth.png")
    share, hard = severity(burned, road["stops"])
    (out / "strip.json").write_text(json.dumps({"ft": [round(f) for f in road["ft"]], "burned": share, "hard": hard}))


main()
