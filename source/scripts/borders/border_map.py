"""The map under the page about the borders -> data/d_border.json

usage: python3 -I border_map.py borders.geojson TILE_FOLDER NHD.gpkg OVERTURE_WATER.gpkg ../../data/d_border.json

borders.geojson comes from borders.py. The relief comes from the AWS terrain tiles (zoom 11, about 60 meters),
which are fetched once and kept in TILE_FOLDER. Rivers: National Hydrography Dataset. Lakes: Overture Maps.
All positions are kilometers from the northwest corner of the guide's own map, east and south
(UTM zone 11 north: east 242.5 km is 0, north 4231 km is 0), so that places of the guide fit on this map too.
"""
import base64
import io
import json
import math
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import pyogrio
from PIL import Image
from pyproj import Transformer
from scipy.ndimage import gaussian_filter, label, map_coordinates
from shapely import line_merge, transform
from shapely.geometry import box as rectangle
from shapely.geometry import shape

BOX = (-9.0, -4.0, 81.0, 80.0)  # west, north, east, south, in kilometers
CELL = 0.08
ZOOM = 11
TILES = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{}/{}/{}.png"
RIVERS = {
    "Merced River", "South Fork Merced River", "Tuolumne River", "Lyell Fork", "Dana Fork", "Tenaya Creek",
    "Yosemite Creek", "Illilouette Creek", "Bridalveil Creek", "Return Creek", "Falls Creek", "Eleanor Creek",
    "Cherry Creek", "South Fork Tuolumne River", "Middle Tuolumne River", "North Fork San Joaquin River",
    "San Joaquin River", "Middle Fork San Joaquin River", "West Walker River", "Rush Creek", "Big Creek",
}
WATER = (104, 154, 186)
NEWER = {"Hetch Hetchy Reservoir": 1923, "Cherry Lake": 1956, "Lake Lloyd": 1956}  # lakes made by dams

to_utm = Transformer.from_crs(4326, 32611, always_xy=True)
to_degrees = Transformer.from_crs(32611, 4326, always_xy=True)


def km(points):
    """Longitude and latitude -> kilometers east and south of the corner."""
    e, n = to_utm.transform(points[:, 0], points[:, 1])
    return np.column_stack([e / 1000 - 242.5, 4231 - n / 1000])


def tile(folder, x, y):
    path = Path(folder) / f"{ZOOM}_{x}_{y}.png"
    if not path.exists():
        subprocess.run(["curl", "-sSf", "-m", "60", "-o", path, TILES.format(ZOOM, x, y)], check=True)
    rgb = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    return rgb[..., 0] * 256 + rgb[..., 1] + rgb[..., 2] / 256 - 32768


def heights(folder):
    x, z = np.meshgrid(np.arange(BOX[0] + CELL / 2, BOX[2], CELL), np.arange(BOX[1] + CELL / 2, BOX[3], CELL))
    lon, lat = to_degrees.transform((x + 242.5) * 1000, (4231 - z) * 1000)
    n = 2**ZOOM
    px = (lon + 180) / 360 * n
    py = (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n
    x0, y0, x1, y1 = int(px.min()), int(py.min()), int(px.max()), int(py.max())
    big = np.block([[tile(folder, i, j) for i in range(x0, x1 + 1)] for j in range(y0, y1 + 1)])
    return map_coordinates(big, [(py - y0) * 256 - 0.5, (px - x0) * 256 - 0.5], order=1, mode="nearest")


def relief(h):
    """Shaded hills in quiet earth colors: green below, tan in the middle, gray and white at the top."""
    light = np.zeros_like(h)
    for blur, share in ((0.7, 0.6), (3.5, 0.4)):  # sharp slopes, and the large shapes behind them
        gy, gx = np.gradient(gaussian_filter(h, blur), CELL * 1000)
        up = 1 / np.sqrt(1 + (2.1 * gx) ** 2 + (2.1 * gy) ** 2)
        light += share * np.clip(up * (0.62 + 2.1 * gx * 0.5 + 2.1 * gy * 0.55), 0, 1.2)
    stops = [300, 1200, 2000, 2700, 3300, 3900]
    colors = np.array([[196, 198, 160], [178, 192, 156], [196, 196, 168], [214, 206, 186], [226, 222, 214], [244, 243, 240]])
    tone = np.stack([np.interp(h, stops, colors[:, i]) for i in range(3)], -1)
    picture = np.clip(tone * (0.6 + 0.66 * light[..., None]), 0, 255)
    # Mono Lake is not in the water data: it is the flat ground at its height around one point in the lake
    e, s = ((np.array(to_utm.transform(-119.06, 37.99)) / 1000 - [242.5, 4231]) * [1, -1] - BOX[:2]) / CELL
    flat, _ = label(np.abs(h - h[int(s), int(e)]) < 0.7)
    picture[flat == flat[int(s), int(e)]] = WATER
    return picture.astype(np.uint8)


def rings(geometry, tolerance):
    """The outer rings and holes of a shape as flat lists of kilometers, simplified and cut to the map."""
    g = geometry.simplify(tolerance).intersection(rectangle(BOX[0], BOX[1], BOX[2], BOX[3]))
    parts = getattr(g, "geoms", [g])
    out = []
    for p in parts:
        if p.geom_type == "Polygon":
            for r in (p.exterior, *p.interiors):
                out.append([round(v, 2) for q in r.coords[:-1] for v in q])
    return out


def main(borders, tiles, nhd, overture, target):
    features = json.loads(Path(borders).read_text())["features"]
    shapes = {f["properties"]["year"]: rings(transform(shape(f["geometry"]), km), 0.05) for f in features}
    west, south = to_degrees.transform((BOX[0] + 242.5) * 1000, (4231 - BOX[3]) * 1000)
    east, north = to_degrees.transform((BOX[2] + 242.5) * 1000, (4231 - BOX[1]) * 1000)
    rivers = []
    lines = pyogrio.read_dataframe(nhd, layer="NHDFlowline", columns=["gnis_name", "lengthkm"])
    for name, group in lines[lines.gnis_name.isin(RIVERS)].groupby("gnis_name"):
        joined = transform(line_merge(group.geometry.force_2d().union_all()), km).simplify(0.06)
        for part in getattr(joined, "geoms", [joined]):
            if part.length > 1:
                rivers.append([name, [round(v, 2) for q in part.coords for v in q]])
    lakes = []
    water = pyogrio.read_dataframe(overture, bbox=(west, south, east, north))
    for _, row in water[(water.subtype.isin(["lake", "reservoir", "human_made", "water"]))].iterrows():
        if row.geometry.geom_type not in ("Polygon", "MultiPolygon"):
            continue
        g = transform(row.geometry, km)
        if g.area < 0.12:
            continue
        found = re.search(r"'primary': [\"']([^\"']+)", str(row.names))  # the column is the text of a dictionary
        name = found.group(1) if found else ""
        lakes.append([name, NEWER.get(name, 0), rings(g, 0.04)])
    picture = Image.fromarray(relief(heights(tiles)))
    out = io.BytesIO()
    picture.save(out, "WEBP", quality=58, method=6)
    made = {
        "box": BOX, "w": picture.width, "h": picture.height,
        "img": "data:image/webp;base64," + base64.b64encode(out.getvalue()).decode(),
        "shapes": shapes, "rivers": rivers, "lakes": lakes,
    }
    Path(target).write_text(json.dumps(made, separators=(",", ":"), ensure_ascii=False))
    print("relief", picture.size, out.tell() // 1024, "KB;", {k: sum(len(r) // 2 for r in v) for k, v in shapes.items()})
    print(len(rivers), "river lines,", len(lakes), "lakes:", sorted({n for n, _, _ in lakes if n})[:60])


if __name__ == "__main__":
    main(*sys.argv[1:])
