"""How high the cliffs stand around a place in Yosemite Valley, in every direction.

Reads the 10-metre elevation grid of the United States Geological Survey (3DEP). For each of 360 directions it walks
outward from the place and keeps the steepest angle to the ground. Trees and houses are not in the grid.
"""

import math

import numpy as np
import rasterio
from pyproj import Transformer

EAST, NORTH = 242_500, 4_150_000  # the corner of the guide's own coordinates, UTM zone 11, in metres
EYE = 1.6  # metres above the ground
CURVE = 0.87 / (2 * 6_371_000)  # the Earth's curve, with the usual bending of light
to_degrees = Transformer.from_crs(26911, 4326, always_xy=True)


def turn_of_the_grid(x, y):
    """Degrees to add to a direction on the guide's grid to get the direction from true north (about -1.6 here)."""
    lon, lat = to_degrees.transform(x + EAST, y + NORTH)
    return (lon + 117) * math.sin(math.radians(lat))


def skyline(dem_path, places):
    """places: {name: (x, y)} in guide coordinates. Returns {name: [360 angles in degrees]}, true north first, clockwise."""
    with rasterio.open(dem_path) as d:
        grid = d.read(1).astype("f4")
        inverse = ~d.transform

    def height(x, y):
        lon, lat = to_degrees.transform(x + EAST, y + NORTH)
        c, r = inverse * (np.asarray(lon), np.asarray(lat))
        c, r = c - 0.5, r - 0.5
        c0 = np.clip(np.floor(c).astype(int), 0, grid.shape[1] - 2)
        r0 = np.clip(np.floor(r).astype(int), 0, grid.shape[0] - 2)
        fc, fr = np.clip(c - c0, 0, 1), np.clip(r - r0, 0, 1)
        top = grid[r0, c0] * (1 - fc) + grid[r0, c0 + 1] * fc
        low = grid[r0 + 1, c0] * (1 - fc) + grid[r0 + 1, c0 + 1] * fc
        return top * (1 - fr) + low * fr

    # short steps near the place and longer ones far away
    away = np.concatenate([np.arange(40, 6000, 10), np.arange(6000, 25000, 40)])
    result = {}
    for name, (x, y) in places.items():
        ground = float(height(np.array([x]), np.array([y]))[0])
        turn = turn_of_the_grid(x, y)
        angles = []
        for direction in range(360):
            a = np.radians(direction - turn)
            h = height(x + away * np.sin(a), y + away * np.cos(a)) - away**2 * CURVE
            angles.append(float(np.degrees(np.arctan2(h - ground - EYE, away)).max()))
        result[name] = [round(v, 1) for v in angles]
    return result


if __name__ == "__main__":
    import sys

    for name, line in skyline(sys.argv[1], {"old": (29225, 30375), "new": (29560, 31050)}).items():
        print(name, line[::15])
