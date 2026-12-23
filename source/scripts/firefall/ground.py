"""The bare ground of Yosemite Valley from the laser scan of October 2019, for the pictures of the Firefall page.

Close to a cliff it uses squares of 1 metre, farther away the 5-metre grid that scripts/laser/dtm.py writes.
Only cliffs and rock slopes are drawn from the fine squares. Nothing here points to an archaeological feature.
"""

import math
import sys
from pathlib import Path

import numpy as np
from pyproj import Transformer
from scipy.ndimage import map_coordinates

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "laser"))
import dtm  # noqa: E402

VALLEY_WEST, VALLEY_NORTH = 263_500, 4_183_000  # corner of the 5-metre grid, UTM zone 11, in metres
to_degrees = Transformer.from_crs(26911, 4326, always_xy=True)
to_metres = Transformer.from_crs(4326, 26911, always_xy=True)


def sample(grid, row, column):
    return map_coordinates(grid, [row, column], order=1, mode="nearest")


def turn_of_the_grid(east, north):
    """Degrees to add to a direction on the UTM grid to get the direction from true north."""
    lon, lat = to_degrees.transform(east, north)
    return (lon + 117) * math.sin(math.radians(lat))


class Ground:
    def __init__(self, valley, box, folder):
        """valley: the 5-metre grid. box: west, south, east, north of the fine part."""
        self.valley = np.load(valley)
        self.valley = np.where(np.isnan(self.valley), np.nanmin(self.valley), self.valley)
        self.west, _, _, self.north = box
        file = Path(folder) / "ground_{}_{}_{}_{}.npy".format(*box)
        if not file.exists():
            dtm.get(*box, 1, str(file))
        self.fine = np.load(file)

    def __call__(self, east, north):
        z = sample(self.valley, (VALLEY_NORTH - north) / 5 - 0.5, (east - VALLEY_WEST) / 5 - 0.5)
        row, column = self.north - north - 0.5, east - self.west - 0.5
        inside = (row > 1) & (row < self.fine.shape[0] - 2) & (column > 1) & (column < self.fine.shape[1] - 2)
        z[inside] = sample(self.fine, row[inside], column[inside])
        return z
