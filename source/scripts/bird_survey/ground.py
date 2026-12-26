"""Step 2: the ground for the model of the Sierra Nevada: heights and satellite color, turned along the crest.

python ground.py ROADS.json PARK_BOUNDARY.geojson OUT_FOLDER

Reads  elevation-tiles-prod  open terrain tiles, zoom 11 (public bucket on Amazon Web Services)
       sentinel-cogs         Sentinel-2, June 14, 2024, six tiles (public bucket on Amazon Web Services)
Writes ground.npz  heights in meters and color on 60 m squares. Rows run from the desert (east) to the foothills (west)
                   and columns from the northwest to the southeast, so that the crest crosses the block from left to right
       park.json   the border of Yosemite National Park, a point every 500 m
"""

import io
import json
import math
import os
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import geopandas as gpd
import numpy as np
import rasterio
from PIL import Image
from rasterio.transform import from_origin
from rasterio.vrt import WarpedVRT
from rasterio.warp import Resampling, reproject, transform_bounds
from scipy.ndimage import map_coordinates

os.environ.update(
    GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",
    CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif",
    GDAL_HTTP_MAX_RETRY="4",
    GDAL_HTTP_MULTIRANGE="YES",
)
SENTINEL = "/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs"
TERRAIN = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium"
TILES = ["11SKB", "11SLB", "11SKC", "11SLC", "10SGH", "10SGJ"]
WEST, EAST, SOUTH, NORTH, FINE = 183000, 379000, 4091000, 4295000, 50  # meters, UTM 11N
WIDTH, HEIGHT = (EAST - WEST) // FINE, (NORTH - SOUTH) // FINE
GRID = from_origin(WEST, NORTH, FINE, FINE)
CELL = 60
TURN = math.radians(140)  # compass direction from the left to the right side of the block
ALONG = np.array([math.sin(TURN), math.cos(TURN)])
ACROSS = np.array([math.sin(TURN - math.pi / 2), math.cos(TURN - math.pi / 2)])


def scene(tile):
    zone, band, square = tile[:2], tile[2], tile[3:]
    path = f"{SENTINEL}/{zone}/{band}/{square}/2024/6/S2B_{tile}_20240614_0_L2A/TCI.tif"
    with rasterio.open(path) as d, WarpedVRT(
        d, crs=32611, transform=GRID, width=WIDTH, height=HEIGHT, resampling=Resampling.average, src_nodata=0, nodata=0
    ) as v:
        return v.read()


def color():
    out = np.zeros((3, HEIGHT, WIDTH), "uint8")
    with ThreadPoolExecutor(6) as pool:
        for a in pool.map(scene, TILES):
            empty = (out.sum(0) == 0) & (a.sum(0) > 0)
            out[:, empty] = a[:, empty]
    return out


def heights(zoom=11):
    n = 2**zoom
    west, south, east, north = transform_bounds(32611, 4326, WEST - 2000, SOUTH - 2000, EAST + 2000, NORTH + 2000)
    column = lambda lon: int((lon + 180) / 360 * n)
    row = lambda lat: int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
    x0, x1, y0, y1 = column(west), column(east), row(north), row(south)
    wide = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), "f4")

    def tile(at):
        data = urllib.request.urlopen(f"{TERRAIN}/{zoom}/{at[0]}/{at[1]}.png", timeout=60).read()
        q = np.asarray(Image.open(io.BytesIO(data)).convert("RGB")).astype("f4")
        return at, q[..., 0] * 256 + q[..., 1] + q[..., 2] / 256 - 32768

    with ThreadPoolExecutor(24) as pool:
        for (x, y), q in pool.map(tile, [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]):
            wide[(y - y0) * 256 : (y - y0 + 1) * 256, (x - x0) * 256 : (x - x0 + 1) * 256] = q
    round_the_world = 2 * math.pi * 6378137
    size = round_the_world / n / 256
    corner = from_origin(-round_the_world / 2 + x0 * 256 * size, round_the_world / 2 - y0 * 256 * size, size, size)
    out = np.zeros((HEIGHT, WIDTH), "f4")
    reproject(
        wide, out, src_transform=corner, src_crs=3857, dst_transform=GRID, dst_crs=32611, resampling=Resampling.average
    )
    return out


roads, boundary, folder = map(Path, sys.argv[1:4])
points = np.concatenate([np.array(r["line"]) for r in json.loads(roads.read_text()).values()])
u, v = points @ ALONG, points @ ACROSS
u0, u1, v0, v1 = u.min() - 8500, u.max() + 9500, v.min() - 8000, v.max() + 7000
rows, columns = np.mgrid[0 : int((v1 - v0) / CELL), 0 : int((u1 - u0) / CELL)]
uu, vv = u0 + (columns + 0.5) * CELL, v1 - (rows + 0.5) * CELL
at = [
    (NORTH - (uu * ALONG[1] + vv * ACROSS[1])) / FINE - 0.5,
    (uu * ALONG[0] + vv * ACROSS[0] - WEST) / FINE - 0.5,
]
with ThreadPoolExecutor(2) as pool:
    z, c = pool.submit(heights), pool.submit(color)
    z = map_coordinates(z.result(), at, order=1, mode="nearest").astype("f4")
    c = np.stack([map_coordinates(b.astype("f4"), at, order=1, mode="nearest") for b in c.result()], -1).astype("uint8")
np.savez(folder / "ground.npz", z=z, c=c, u=np.array([u0, u1, v0, v1]), U=ALONG, V=ACROSS, cell=CELL)
park = gpd.read_file(boundary).to_crs(32611)
park = max(park[park["NAME"] == "Yosemite National Park"].geometry.iloc[0].geoms, key=lambda g: g.area)
line = park.simplify(60).exterior
steps = int(line.length / 500)
border = [line.interpolate(i / steps, normalized=True).coords[0] for i in range(steps + 1)]
(folder / "park.json").write_text(json.dumps([border]))
print(
    f"{columns.shape[1]} x {rows.shape[0]} squares, {steps} points of the border, {(c.sum(-1) == 0).mean():.1%} without color"
)
