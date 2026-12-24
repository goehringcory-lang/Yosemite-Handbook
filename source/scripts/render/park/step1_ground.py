"""Step 1 of the front page map: heights, satellite color, water and border of the whole park on 20 m squares.

Reads  DEM_10M_TIF     heights on 10 m squares (USGS 3DEP, 1/3 arc-second)
       sentinel-cogs   Sentinel-2, July 6, 2025, tiles 11SKB and 11SKC (public bucket on Amazon Web Services)
       data/d_geo.json, d_grids.json, d_lines.json   border and rivers of the handbook
Writes park.npz
"""

import json
import os
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import rasterio
from PIL import Image, ImageDraw
from rasterio.transform import from_origin
from rasterio.warp import Resampling, reproject
from scipy import ndimage

DATA = Path(os.environ.get("DATA", "../../../data"))
CELL = 20
WIDTH, HEIGHT = 62000 // CELL, 81000 // CELL
GRID = from_origin(242500, 4231000, CELL, CELL)  # the corner of the handbook's kilometers
BUCKET = "/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/11/S"
DAY = "2025/7/S2A_11S{0}_20250706_0_L2A"
os.environ.update(
    GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",
    CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif",
    GDAL_HTTP_MAX_RETRY="4",
)


def onto_grid(source, kind="f4"):
    out = np.zeros((HEIGHT, WIDTH), kind)
    reproject(source, out, dst_transform=GRID, dst_crs="EPSG:32611", resampling=Resampling.average)
    return out


def band(tile_and_name):
    tile, name = tile_and_name
    with rasterio.open(f"{BUCKET}/{tile}/{DAY.format(tile)}/{name}.tif") as r:
        return onto_grid(rasterio.band(r, 1))


def color():
    names = ["B04", "B03", "B02", "B08"]
    with ThreadPoolExecutor(4) as pool:
        found = list(pool.map(band, [(t, n) for t in ("KB", "KC") for n in names]))
    south, north = np.stack(found[:4]), np.stack(found[4:])
    return np.where(south > 0, south, north)


def draw(shapes, width=0):
    """Polygons, or lines that are `width` meters wide, given in kilometers from the northwest corner."""
    twice = 2000 / CELL
    image = Image.new("L", (WIDTH * 2, HEIGHT * 2))
    pen = ImageDraw.Draw(image)
    for shape in shapes:
        points = [(x * twice, z * twice) for x, z in shape]
        if width:
            pen.line(points, fill=255, width=max(1, round(width * twice / 1000)), joint="curve")
        else:
            pen.polygon(points, fill=255)
    return np.array(image.resize((WIDTH, HEIGHT), Image.BOX))


with rasterio.open(os.environ["DEM_10M_TIF"]) as r:
    height = onto_grid(rasterio.band(r, 1))
bad = height <= 0
if bad.any():
    height = height[tuple(ndimage.distance_transform_edt(bad, return_distances=False, return_indices=True))]
c = color()
red, green, blue, infrared = c / 1e4
print("height", height.min(), height.max(), "without color", (red <= 0).mean())
border = json.loads((DATA / "d_grids.json").read_text())["bnd"]
# the border counts its meters from the south, everything else here from the north
park = draw([[(x / 1000, HEIGHT * CELL / 1000 - y / 1000) for x, y in np.reshape(b, (-1, 2))] for b in border])
lines = json.loads((DATA / "d_lines.json").read_text())
flat = lambda part: [np.reshape(q, (-1, 2)) if np.ndim(q) == 1 else np.array(q) for q in part]
rivers = np.maximum(
    draw([q for k in ("merced", "tuolumne") for q in flat(lines[k])], 170),
    draw([q for k in ("sfork", "tenaya", "ycreek") for q in flat(lines[k])], 120),
)
# open water: greener than it is near-infrared, dark, and level
slope = np.hypot(*np.gradient(ndimage.gaussian_filter(height, 1), CELL))
wet = (green - infrared) / (green + infrared + 0.02)
deep = (infrared < 0.035) & (red < 0.045) & (slope < 0.05)  # deep lakes are nearly black
lake = ((wet > 0.12) & (green < 0.14) & (slope < 0.12)) | deep
kinds, n = ndimage.label(lake)
size = ndimage.sum(lake, kinds, np.arange(n + 1))
lake = ndimage.binary_closing(lake & (size > 6)[kinds], iterations=2)
np.savez(
    "park.npz",
    height=height.astype("f4"),
    rgb=np.clip(np.stack([red, green, blue], -1), 0, 1).astype("f4"),
    ndvi=((infrared - red) / (infrared + red + 0.02)).astype("f4"),
    park=park,
    rivers=rivers,
    lake=lake,
)
look = np.clip((np.stack([red, green, blue], -1) * 3.2) ** 0.8, 0, 1)
look[lake] = (0, 0.4, 1)
look[rivers > 100] = (0, 0.7, 1)
look *= (0.4 + 0.6 * (park > 127))[..., None]
Image.fromarray((look * 255).astype("u1")).resize((WIDTH // 3, HEIGHT // 3)).save("park.jpg")
