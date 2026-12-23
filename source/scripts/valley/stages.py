"""Three earlier shapes of Yosemite Valley, for the film "How Yosemite formed".

Usage:  python3 -I stages.py ../../data OUTPUT.json

Input:   the height grids that the guide already holds (d_grids.json and d_extra.json) and the rivers in d_lines.json
Output:  three grids of heights on an 80 meter grid over the block 20 to 44 km east and 44 to 58 km south
  upland   low hills with a broad river valley, before the canyon was cut
  canyon   a V-shaped river canyon, before the ice
  hole     how deep the sand, gravel and mud on the floor of the Valley are today, down to solid rock

These are drawings, not measurements. The upland joins today's rims across the canyons. The canyon runs in a
straight slope from the rims to a river that is a little higher than the river of today. The hole under the
floor is deepest near the east end, about 2,000 feet, as seismic surveys found it. The film says so on the page.
"""

import base64
import json
import sys
import zlib
from pathlib import Path

import numpy as np
from scipy.ndimage import distance_transform_edt, gaussian_filter, grey_closing, map_coordinates

BLOCK = 20.0, 44.0, 44.0, 58.0  # west, north, east, south, in kilometers from the northwest corner of the guide's map
CELL = 0.08


def heights(packed):
    """Unpack a grid of heights: deflated differences along each row."""
    steps = np.frombuffer(zlib.decompress(base64.b64decode(packed["d"])), dtype="<i2")
    steps = steps.reshape(packed["h"], packed["w"]).astype(np.int64)
    steps[:, 0] = np.cumsum(steps[:, 0])
    return np.cumsum(steps, axis=1).astype(np.float32)


def pack(grid):
    """The reverse of heights(). The guide unpacks it with grid() in data.js."""
    whole = np.round(grid).astype(np.int64)
    steps = np.diff(whole, axis=1, prepend=0)
    steps[1:, 0] = np.diff(whole[:, 0])
    data = zlib.compress(steps.astype("<i2").tobytes(), 9)
    return {"w": grid.shape[1], "h": grid.shape[0], "d": base64.b64encode(data).decode()}


def today(folder):
    """Today's ground on the grid of the film: 30 meter heights in the Valley and 120 meter heights around it."""
    park = heights(json.loads((folder / "d_grids.json").read_text())["dem"])
    patch = json.loads((folder / "d_extra.json").read_text())["v"]
    valley = heights(patch)
    west, south, east, north = (v / 1000 for v in patch["box"])
    top = 81 - north
    x0, z0, x1, z1 = BLOCK
    x, z = np.meshgrid(np.arange(x0 + CELL / 2, x1, CELL), np.arange(z0 + CELL / 2, z1, CELL))
    coarse = map_coordinates(park, [z / 0.12 - 0.5, x / 0.12 - 0.5], order=1, mode="nearest")
    fine = map_coordinates(valley, [(z - top) / 0.03 - 0.5, (x - west) / 0.03 - 0.5], order=1, mode="nearest")
    inside = (x > west + 0.1) & (x < east - 0.1) & (z > top + 0.1) & (z < 81 - south - 0.1)
    return x, z, np.where(inside, fine, coarse)


def river_mask(folder, shape, names):
    lines = json.loads((folder / "d_lines.json").read_text())
    mask = np.zeros(shape, bool)
    for name in names:
        for flat in lines[name]:
            points = np.array(flat).reshape(-1, 2)
            for a, b in zip(points[:-1], points[1:]):
                n = max(2, int(np.hypot(*(b - a)) / (CELL / 3)))
                x = np.linspace(a[0], b[0], n)
                z = np.linspace(a[1], b[1], n)
                col = ((x - BLOCK[0]) / CELL).astype(int)
                row = ((z - BLOCK[1]) / CELL).astype(int)
                ok = (col >= 0) & (row >= 0) & (col < shape[1]) & (row < shape[0])
                mask[row[ok], col[ok]] = True
    return mask


def main(folder, output):
    folder = Path(folder)
    x, z, now = today(folder)
    shape = now.shape

    # low hills: close the canyons at the height of their rims, smooth the result, and lay a broad valley along the river
    radius = int(2.6 / CELL)
    disk = np.hypot(*np.mgrid[-radius : radius + 1, -radius : radius + 1]) <= radius
    closed = grey_closing(now, footprint=disk, mode="nearest")
    upland = gaussian_filter(closed, 0.55 / CELL)
    upland = 0.8 * upland + 0.2 * gaussian_filter(closed, 2.5 / CELL)
    side_rivers = river_mask(folder, shape, ["merced", "tenaya"])
    to_river = distance_transform_edt(~side_rivers) * CELL
    upland -= gaussian_filter(260 * np.exp(-((to_river / 1.6) ** 2)), 0.35 / CELL)

    # the canyon of the river: a straight slope from rim to river
    depth = np.maximum(0, upland - now)
    in_canyon = depth > 70
    to_rim = distance_transform_edt(in_canyon) * CELL
    share = to_river / np.maximum(0.05, to_river + to_rim)
    bed = np.where(side_rivers, now, np.nan)
    nearest = distance_transform_edt(~side_rivers, return_distances=False, return_indices=True)
    bed = bed[tuple(nearest)]
    bed = gaussian_filter(bed, 0.4 / CELL) + np.interp(x, [22, 26, 31, 35, 40], [60, 160, 330, 260, 120])
    wall = bed + (upland - bed) * share**0.8
    canyon = np.where(in_canyon, np.minimum(wall, upland), 0.5 * upland + 0.5 * gaussian_filter(now, 0.2 / CELL))
    canyon = gaussian_filter(np.maximum(canyon, now + 0.12 * depth), 0.09 / CELL)

    # the hole that the ice dug: the flat floor, taken down by up to 600 meters far from the walls
    gy, gx = np.gradient(gaussian_filter(now, 1), CELL * 1000)
    flat = (np.hypot(gx, gy) < 0.07) & (now < 1260) & (np.hypot(x - 28, z - 51.3) < 7) & (to_river < 0.9)
    from_wall = distance_transform_edt(flat) * CELL
    deepest = np.interp(x, [22.5, 25, 28, 30.5, 32.2, 33], [20, 200, 420, 600, 420, 60])
    hole = np.where(flat, gaussian_filter(deepest * np.clip(from_wall / 0.38, 0, 1) ** 0.6, 1), 0)

    grids = {"box": BLOCK, "cell": CELL, "upland": pack(upland), "canyon": pack(canyon), "hole": pack(hole)}
    Path(output).write_text(json.dumps(grids, separators=(",", ":")))
    print(shape, "bytes", Path(output).stat().st_size)
    for name, grid in (("today", now), ("upland", upland), ("canyon", canyon), ("hole", hole)):
        print(name, round(float(grid.min())), round(float(grid.max())))


if __name__ == "__main__":
    main(*sys.argv[1:3])
