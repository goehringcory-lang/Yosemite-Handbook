"""Smoke near the ground and the wind that carries it, hour by hour, on the handbook's map frame. Writes g_smoke.json.

Reads   NOAA's hourly weather model HRRR (smoke: field MASSDEN, 8 meters above the ground; wind: UGRD and VGRD at 10 meters;
        3 km cells) from its public bucket on AWS. Only the bytes of those fields are fetched, so nine days take about two
        minutes.
Usage   python smoke.py --out ../data
        python smoke.py --first 2025-09-02T18 --days 6 --out somewhere_else      (times in UTC)

This is a model. It knows where fires burn from satellites, and carries the smoke with the modeled wind. HRRR has smoke since
December 2020.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta

import numpy as np
import requests
from pyproj import CRS, Transformer
from rasterio.io import MemoryFile
from scipy.ndimage import map_coordinates, uniform_filter

from common import HEIGHT_KM, NORTH, UTM, WEST, WIDTH_KM, deflate, write

BUCKET = "https://noaa-hrrr-bdp-pds.s3.amazonaws.com/"
SMOKE, EAST, NORTHWARD = ":MASSDEN:8 m above", ":UGRD:10 m above", ":VGRD:10 m above"
WIND_KM, WIND_W, WIND_H = 6, 11, 14  # the wind is kept in 6 km cells
session = requests.Session()


def fields_at(when, names):
    """Whole model grids for one hour, with their transform and projection."""
    address = f"{BUCKET}hrrr.{when:%Y%m%d}/conus/hrrr.t{when:%H}z.wrfsfcf00.grib2"
    index = session.get(address + ".idx", timeout=60)
    index.raise_for_status()
    lines = index.text.splitlines()
    grids = []
    for name in names:
        n = next(i for i, line in enumerate(lines) if name in line)
        first, last = int(lines[n].split(":")[1]), int(lines[n + 1].split(":")[1]) - 1
        message = session.get(address, headers={"Range": f"bytes={first}-{last}"}, timeout=120)
        message.raise_for_status()
        with MemoryFile(message.content) as memory, memory.open() as grid:
            grids.append(grid.read(1))
            where = grid.transform, grid.crs.to_wkt()
    return grids, *where


def frame_points(transform, projection, w, h, cell):
    """Row and column in the model grid of the middle of every cell of the frame, and its longitude."""
    x, y = np.meshgrid(WEST + (np.arange(w) + 0.5) * cell * 1000, NORTH - (np.arange(h) + 0.5) * cell * 1000)
    a, b = Transformer.from_crs(UTM, CRS.from_wkt(projection), always_xy=True).transform(x.ravel(), y.ravel())
    column, row = ~transform * (np.array(a), np.array(b))
    east = Transformer.from_crs(UTM, 4326, always_xy=True).transform(x.ravel(), y.ravel())[0]
    return (row - 0.5, column - 0.5), np.array(east)


def main():
    options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    options.add_argument("--first", default="2022-07-07T18", help="first hour, UTC")
    options.add_argument("--days", type=int, default=9)
    options.add_argument("--step", type=int, default=2, help="hours from one frame to the next")
    options.add_argument("--out", default="../data")
    o = options.parse_args()
    first = datetime.strptime(o.first, "%Y-%m-%dT%H")
    times = [first + timedelta(hours=h) for h in range(0, 24 * o.days, o.step)]
    _, transform, projection = fields_at(first, [SMOKE])
    points, _ = frame_points(transform, projection, WIDTH_KM, HEIGHT_KM, 1)
    corners, longitude = frame_points(transform, projection, WIND_W, WIND_H, WIND_KM)
    # HRRR gives the wind along its own grid, which is turned against true north away from 97.5 degrees west
    turn = np.radians((longitude + 97.5) * np.sin(np.radians(38.5)))

    def frame(when):
        (smoke, u, v), *_ = fields_at(when, [SMOKE, EAST, NORTHWARD])
        # between cells the picture is blended on the log scale it is shown in
        seen = map_coordinates(np.log10(np.maximum(smoke * 1e9, 1)), points, order=1).reshape(HEIGHT_KM, WIDTH_KM)
        u, v = (map_coordinates(uniform_filter(k, 2), corners, order=1) for k in (u, v))
        return seen, np.stack([np.cos(turn) * u + np.sin(turn) * v, np.cos(turn) * v - np.sin(turn) * u], -1)

    with ThreadPoolExecutor(12) as pool:
        frames, wind = map(np.stack, zip(*pool.map(frame, times)))
    coded = np.round(np.clip(frames, 0, 4) * 60).astype("uint8")
    change = coded.copy()
    change[1:] = coded[1:] - coded[:-1]  # wraps around at 256 on purpose
    write(o.out, "g_smoke", {
        "w": WIDTH_KM, "h": HEIGHT_KM, "n": len(coded), "cell": 1,
        "first": (first - timedelta(hours=7)).isoformat(timespec="minutes"), "stepHours": o.step,
        "code": "value = 10^(byte/60) micrograms per cubic meter, 0 means under 1; each frame after the first is stored "
                "as the change from the one before, modulo 256",
        "d": deflate(change),
        "wind": {"w": WIND_W, "h": WIND_H, "cell": WIND_KM, "code": "Int8: toward the east and toward the north, 0.1 meters per second",
                 "d": deflate(np.round(np.clip(wind, -12.7, 12.7) * 10).astype("int8"))},
    })


if __name__ == "__main__":
    main()
