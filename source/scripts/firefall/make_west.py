"""The western horizon as seen from Horsetail Fall, for ten heights along the water. Writes ../../data/d_west.json.

    python3 make_west.py VALLEY_GRID.npy CACHE_FOLDER

For each direction it walks outward from the water and keeps the steepest angle to the ground: first over the laser scan
of 2019, because El Capitan itself hides a large part of the west, then over AWS Terrain Tiles (USGS 3DEP and others).
line: the horizon with El Capitan. land: the horizon without the first 1.5 kilometres, that is, without El Capitan.
The Earth's curve and the usual bending of light are counted. Trees, haze and clouds are not.
"""

import concurrent.futures
import json
import math
import sys
import urllib.request
from pathlib import Path

import numpy as np
from ground import Ground, to_degrees, turn_of_the_grid
from PIL import Image

WATER = (268_392, 4_179_242)  # UTM zone 11: the waterfall point of OpenStreetMap, eight metres out from the wall
HEIGHTS = (1450, 1500, 1550, 1600, 1650, 1700, 1750, 1800, 1850, 1890)  # metres above the sea. The lip is at 1,895
FIRST, STEP, COUNT = 226, 0.25, 257  # directions in degrees from true north
RINGS = ((14, 4.5, 12, 0.008), (12, 12, 44, 0.03), (10, 44, 225, 0.1))  # tile zoom, from, to, step in kilometres
CURVE = 0.87 / (2 * 6_371_000)
KM = 111.32  # one degree of latitude
URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{}/{}/{}.png"
LON, LAT = to_degrees.transform(*WATER)
DIRECTIONS = FIRST + STEP * np.arange(COUNT)


def along(direction, km):
    a = math.radians(direction)
    return LAT + km * math.cos(a) / KM, LON + km * math.sin(a) / (KM * math.cos(math.radians(LAT)))


def pixel(lat, lon, zoom):
    n = 2**zoom * 256
    return (lon + 180) / 360 * n - 0.5, (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n - 0.5


def read_tiles(zoom, near, far, step, folder):
    want = set()
    for direction in DIRECTIONS:
        x, y = pixel(*along(direction, np.arange(near, far, step)), zoom)
        for dx in (0, 1):
            for dy in (0, 1):
                want |= set(zip(((x + dx) // 256).astype(int), ((y + dy) // 256).astype(int)))

    def load(tile):
        file = folder / "{}_{}_{}.png".format(zoom, *tile)
        if not file.exists():
            file.write_bytes(urllib.request.urlopen(URL.format(zoom, *tile), timeout=30).read())
        r, g, b = np.moveaxis(np.asarray(Image.open(file).convert("RGB")).astype("f4"), 2, 0)
        return tile, r * 256 + g + b / 256 - 32768

    x0, y0 = min(t[0] for t in want), min(t[1] for t in want)
    grid = np.full(((max(t[1] for t in want) - y0 + 1) * 256, (max(t[0] for t in want) - x0 + 1) * 256), np.nan, "f4")
    with concurrent.futures.ThreadPoolExecutor(16) as pool:
        for (x, y), part in pool.map(load, sorted(want)):
            grid[(y - y0) * 256 : (y - y0 + 1) * 256, (x - x0) * 256 : (x - x0 + 1) * 256] = part
    return grid, x0 * 256, y0 * 256


def height(grid, x0, y0, x, y):
    x, y = x - x0, y - y0
    c, r = np.floor(x).astype(int), np.floor(y).astype(int)
    fc, fr = x - c, y - r
    top = grid[r, c] * (1 - fc) + grid[r, c + 1] * fc
    low = grid[r + 1, c] * (1 - fc) + grid[r + 1, c + 1] * fc
    return top * (1 - fr) + low * fr


def main(valley, folder):
    folder.mkdir(parents=True, exist_ok=True)
    near = Ground(valley, (266_900, 4_177_600, 269_900, 4_180_400), folder)
    land = [(ring, *read_tiles(*ring, folder)) for ring in RINGS]
    metres = np.concatenate([np.arange(4, 1500, 1.0), np.arange(1500, 4500, 3.0)])
    grid_turn = turn_of_the_grid(*WATER)
    lines, land_only, far = ({up: [] for up in HEIGHTS} for _ in range(3))
    for direction in DIRECTIONS:
        a = math.radians(direction - grid_turn)
        away = [metres]
        ground = [near(WATER[0] + metres * math.sin(a), WATER[1] + metres * math.cos(a)) - metres**2 * CURVE]
        for (zoom, start, end, step), grid, x0, y0 in land:
            km = np.arange(start, end, step)
            away.append(km * 1000)
            ground.append(height(grid, x0, y0, *pixel(*along(direction, km), zoom)) - (km * 1000) ** 2 * CURVE)
        away, ground = np.concatenate(away), np.concatenate(ground)
        for up in HEIGHTS:
            angle = np.degrees(np.arctan2(ground - up, away))
            lines[up].append(round(float(angle.max()), 2))
            land_only[up].append(round(float(angle[away >= 1500].max()), 2))
            far[up].append(float(away[angle.argmax()]) / 1000)
    data = {"az": [FIRST, STEP], "up": list(HEIGHTS), "line": [lines[up] for up in HEIGHTS]}
    data["land"] = [land_only[up] for up in HEIGHTS]
    out = Path(__file__).resolve().parents[2] / "data" / "d_west.json"
    out.write_text(json.dumps(data, separators=(",", ":")))
    return lines, far


if __name__ == "__main__":
    lines, far = main(sys.argv[1], Path(sys.argv[2]))
    for up in (1500, 1700, 1890):
        print(up, "m:", *(f"{d:.0f}°:{lines[up][i]}/{far[up][i]:.1f}km" for i, d in enumerate(DIRECTIONS) if not i % 8))
