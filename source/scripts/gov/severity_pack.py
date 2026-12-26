"""How hard Yosemite's large fires burned, 1984 to 2023: python severity_pack.py MAPS ELEVATION.tif ../../data

MAPS           a folder with one map a year, 02_mtbs_severity_YYYY.tif: the burn severity mosaics of Monitoring Trends in Burn
               Severity (US Geological Survey and USDA Forest Service, public domain, ScienceBase item 5e91dee782ce172707f02cdd,
               versions 9.0 and 12.0), cut to the handbook's map frame in squares of 30 meters
ELEVATION.tif  heights in meters, about 30 meters fine (USGS 3D Elevation Program)
../../data     where d_fire.json (fire perimeters, for the names) and d_grids.json (the park border) lie. d_severity.json goes there

The maps do not name their fires. Each burned square gets the name of the perimeter it lies in, or of the nearest one. The
numbers for a year, a kind of fire, and a second fire count every burned square inside the park: this project's calculation.
"""

import base64
import io
import json
import re
import sys
import zlib
from pathlib import Path

import numpy as np
import rasterio
from PIL import Image
from rasterio.features import rasterize
from rasterio.transform import from_origin
from rasterio.warp import Resampling, reproject
from scipy import ndimage as nd
from shapely.geometry import Polygon

WEST, SOUTH, NORTH = 242_500, 4_150_000, 4_231_000
CELL = 30
W, H = 2067, 2700
GRID = from_origin(WEST, NORTH, CELL, CELL)
ACRE = CELL * CELL / 4046.8564
SMALLEST = 20  # squares: a smaller scrap of a fire is left out
# a name in the records -> the name on the map. Numbers of burn units are replaced by the place
NAMES = {
    "YNP-0023": "Unnamed, near Yosemite Creek",
    "YNP-0035": "Unnamed, near Boundary Hill",
    "Aspen Valley Pw": "Aspen Valley",
    "Chil": "Chilnualna",
    "Frog #2": "Laurel Lake",
    "Ill": "Illilouette",
    "Jack WF": "Jack",
    "Kibbie Relight": "Kibbie",
    "Laurel #3": "Laurel Lake",
    "Laurel Lake 2": "Laurel Lake",
    "Leconte": "LeConte",
    "Lost Bear Burno": "Lost Bear",
    "North Mtn": "North Mountain",
    "PW-3 Gin Flat": "Gin Flat",
    "PW3-23": "Near Gin Flat",
    "Pw-2 Av": "Aspen Valley",
    "Pw3": "Near Gin Flat",
    "Wawona NW": "Wawona Northwest",
}


# a prescribed burn that lies wholly inside a wildfire of the same year: the map shows the wildfire
INSIDE = {(1996, "North Mtn")}


def named(year, record):
    if record in NAMES:
        return NAMES[record]
    if year == 2003 and record.startswith("Kibbie"):
        return "Kibbie Complex"
    name = re.sub(r"\s+(WFU?|Wfu)$", "", record.strip())
    return {"A-rock": "A-Rock"}.get(name, name)


def outline(rings):
    """The perimeter of a fire in d_fire.json: steps of 20 meters, counted from the southwest corner."""
    whole = None
    for r in rings:
        p = np.cumsum(np.array(r).reshape(-1, 2), axis=0) * 20 + [WEST, SOUTH]
        if len(p) > 3:
            ring = Polygon(p).buffer(0)
            whole = ring if whole is None else whole.symmetric_difference(ring)
    return whole


def cover(shapes):
    return rasterize([(s, 1) for s in shapes if s and not s.is_empty], (H, W), transform=GRID, dtype="uint8") > 0


def split(year, severity, perimeters):
    """The burned squares of one year, fire by fire: name, kind, and which squares are its own."""
    burned = severity > 0
    known = {}
    for y, name, kind, _, rings, *_ in perimeters:
        if y == year and (y, name) not in INSIDE and (shape := outline(rings)) is not None:
            known.setdefault(named(y, name), []).append((kind, shape))
    patches, n = nd.label(nd.binary_dilation(burned, np.ones((3, 3)), iterations=4), np.ones((3, 3)))
    own = {name: cover([s for _, s in L]) for name, L in known.items()}
    size = {name: m.sum() for name, m in own.items()}
    names = np.zeros((H, W), "int16")
    order = sorted((n for n in own if size[n]), key=lambda k: size[k])
    for k, box in enumerate(nd.find_objects(patches), 1):
        here = (patches[box] == k) & burned[box]
        near = [q for q, name in enumerate(order, 1) if (own[order[q - 1]][box] & here).sum() > 25]
        if not near or here.sum() < SMALLEST:
            if here.sum() >= SMALLEST:
                print(year, "no perimeter for", round(here.sum() * ACRE), "acres")
            continue
        away = np.stack([nd.distance_transform_edt(~own[order[q - 1]][box]) for q in near])
        best = np.array(near)[away.argmin(0)]  # inside several perimeters, the smallest of them
        names[box] = np.where(here, best, names[box])
    for q, name in enumerate(order, 1):
        mine = names == q
        if mine.sum() < SMALLEST:
            continue
        kinds = {}
        for kind, shape in known[name]:
            kinds[kind] = kinds.get(kind, 0) + (cover([shape]) & mine).sum()
        yield name, max(kinds, key=kinds.get), mine


def middle(mine):
    """Where the name of a fire stands: a burned square near its middle, in kilometers east and south of the corner."""
    j, i = np.nonzero(mine)
    q = np.argmin((j - j.mean()) ** 2 + (i - i.mean()) ** 2)
    return [round((i[q] + 0.5) * CELL / 1000, 1), round((j[q] + 0.5) * CELL / 1000, 1)]


def second_fires(years, park):
    """For every square that burned twice or more: how hard the first time (rows), and how hard the next time (columns)."""
    last = np.zeros((H, W), "uint8")
    pairs = np.zeros((7, 7))
    for severity in years.values():
        both = park & (last > 0) & (severity > 0)
        np.add.at(pairs, (last[both], severity[both]), 1)
        last = np.where(severity > 0, severity, last)
    return pairs[1:5, 1:5]


def heights(path, coarse):
    """Heights on the map's squares. Where the file ends, a corner in the west, the handbook's own coarser heights go on."""
    fine = np.zeros((H, W), "float32")
    with rasterio.open(path) as f:
        reproject(rasterio.band(f, 1), fine, dst_transform=GRID, dst_crs="EPSG:32611", dst_nodata=-9999,
                  resampling=Resampling.bilinear)
    step = np.frombuffer(zlib.decompress(base64.b64decode(coarse["d"])), "<i2").reshape(coarse["h"], coarse["w"]).astype("float32")
    step[:, 0] = np.cumsum(step[:, 0])
    whole = Image.fromarray(np.cumsum(step, axis=1)).resize((W, H), Image.BILINEAR)
    return np.where(fine > 0, fine, np.asarray(whole))


def relief(z):
    """Ground in soft light: a low sun that throws shadows, and the part of the sky that each spot can see."""
    z = z * 1.35  # as high as on the 3D map
    gy, gx = np.gradient(z, CELL)
    n = np.stack([-gx, gy, np.ones_like(z)])
    n /= np.linalg.norm(n, axis=0)
    reach = [1, 2, 3, 5, 8, 12, 18, 27, 40, 60, 90]
    sky, sun = np.zeros_like(z), np.zeros_like(z)
    turns = 24
    for q in range(turns):
        a = 2 * np.pi * q / turns
        east, north = np.sin(a), np.cos(a)
        edge = np.zeros_like(z)  # tangent of the skyline
        for r in reach:
            far = away(z, east * r, north * r)
            edge = np.maximum(edge, (far - z) / (r * CELL))
        sky += 1 - edge / np.sqrt(1 + edge**2)
        if 280 <= np.degrees(a) <= 335:
            for height in (32, 42, 52):
                t = np.radians(height)
                light = np.clip(n[0] * east * np.cos(t) + n[1] * north * np.cos(t) + n[2] * np.sin(t), 0, 1)
                sun += light * np.clip((np.tan(t) - edge) / 0.12 + 0.5, 0, 1)
    sky /= turns
    sun /= sun.max()
    return np.clip(0.52 * sun / np.percentile(sun, 99) + 0.48 * ((sky - 0.45) / 0.55).clip(0, 1) ** 1.15, 0, 1)


def away(z, east, north):
    """The heights so many squares away in one direction. Beyond the edge the last height goes on."""
    j = np.clip(np.arange(H) - round(north), 0, H - 1)
    i = np.clip(np.arange(W) + round(east), 0, W - 1)
    return z[j][:, i]


def main(maps, elevation, data):
    data = Path(data)
    perimeters = json.loads((data / "d_fire.json").read_text())["f"]
    grids = json.loads((data / "d_grids.json").read_text())
    park = cover([Polygon(np.array(b).reshape(-1, 2) + [WEST, SOUTH]) for b in grids["bnd"]])
    years = {}
    for path in sorted(Path(maps).glob("*severity_[12]*.tif")):
        with rasterio.open(path) as f:
            assert f.shape == (H, W) and f.transform.c == WEST and f.transform.f == NORTH, path
            years[int(path.stem[-4:])] = f.read(1)
    count = lambda squares: [round(v * ACRE) for v in np.bincount(squares, minlength=7)[1:7]]
    fires, cells = [], []
    kinds = {}
    for year, severity in years.items():
        for name, kind, mine in split(year, severity, perimeters):
            box = nd.find_objects(mine.astype("uint8"))[0]
            own = np.where(mine[box], severity[box], 0).astype("uint8")
            inside = count(severity[mine & park])
            kinds[kind] = kinds.get(kind, 0) + np.bincount(severity[mine & park], minlength=7)[1:7]
            h, w = own.shape
            place = middle(mine & park if sum(inside) >= 50 else mine)
            fires.append([name, year, kind, box[1].start, box[0].start, w, h, inside, round(mine.sum() * ACRE), *place])
            wide = np.pad(own, ((0, 0), (0, w % 2)))
            cells.append((wide[:, ::2] << 4 | wide[:, 1::2]).tobytes())
    light = relief(heights(elevation, grids["dem"]))
    gray = Image.fromarray((light * 255).astype("uint8")).resize((1240, 1620), Image.LANCZOS)
    pic = io.BytesIO()
    gray.save(pic, "WEBP", quality=55, method=6)
    packed = zlib.compress(b"".join(cells), 9)
    address = lambda kind, b: f"data:{kind};base64," + base64.b64encode(b).decode()
    pairs = second_fires(years, park)
    out = {
        "w": W,
        "h": H,
        "cell": CELL / 1000,
        "park": round(park.sum() * ACRE),
        "years": [count(years[y][park]) if y in years else [0] * 6 for y in range(1984, 2024)],
        "fires": fires,
        "kinds": {k: [round(v * ACRE) for v in c] for k, c in kinds.items()},
        "again": [[round(v * ACRE) for v in row] for row in pairs],
        "cells": address("application/octet-stream", packed),
        "relief": address("image/webp", pic.getvalue()),
    }
    text = json.dumps(out, separators=(",", ":"), ensure_ascii=False)
    (data / "d_severity.json").write_text(text)
    print(len(fires), "fires,", sum(sum(f[7]) >= 50 for f in fires), "with 50 acres or more in the park")
    print(f"cells {len(packed) / 1e3:.0f} KB, relief {pic.tell() / 1e3:.0f} KB, file {len(text) / 1e6:.2f} MB")


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    main(*sys.argv[1:])
