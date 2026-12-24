"""Laser blocks of the National Map as the small tables that stands_pack.py reads:
python stands_blocks.py FOLDER_WITH_LAZ FOLDER_FOR_NPZ
Nine of the ten forests were cut from the scan of October 2019 (USGS 3D Elevation Program, CA YosemiteNP 2019). The oaks lie
outside of it. They come from the scan of June 2022 in the public bucket usgs-lidar-public:
python ept.py CA_SierraNevada_11_B22 248975 4172375 50 oaks.npz"""

import sys
from pathlib import Path

import laspy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from stand import above, clean, ground, trees  # noqa: E402

FT = 3.28084


def main(blocks, tables):
    for path in sorted(Path(blocks).glob("*.laz")):
        las = laspy.read(path)
        columns = las.x, las.y, las.z, las.classification, las.intensity, las.return_number, las.number_of_returns
        a = np.stack([np.array(c, "f8") for c in columns], 1)[~np.array(las.withheld).astype(bool)]
        np.savez_compressed(Path(tables) / (path.stem + ".npz"), a=a)
        a = clean(a)
        g = ground(a)
        tops, _ = trees(a, above(a, g).clip(0))
        west, south = a[:, :2].min(0)
        print(
            f"{path.stem:18s} {len(a):9,} points from {west:.0f} {south:.0f}, ground at {g[2].mean() * FT:,.0f} ft, tallest tree {tops[0][2] * FT:.0f} ft",
            flush=True,
        )


if __name__ == "__main__":
    main(*sys.argv[1:3])
