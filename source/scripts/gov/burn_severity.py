"""How hard a fire burned, from a satellite picture before it and one after it. Writes g_domefire.json.

Reads   two Sentinel-2 pictures from the public bucket sentinel-cogs on AWS (Copernicus, tile 11SKB covers most of the park)
        inputs/dome_fire_outline.geojson: the fire line from the National Interagency Fire Center
Usage   python burn_severity.py --out ../data
        python burn_severity.py --before S2B_11SKB_20240712_0_L2A --after S2A_11SKB_20250717_0_L2A --outline other.geojson \
                                --name g_otherfire --out somewhere_else

The number is dNBR, the usual measure of burn strength: how far the balance of near infrared (living leaves) and shortwave
infrared (dry, burned ground) moved. The change on unburned ground around the fire is taken off. This is our own calculation,
not the official map. Look at both pictures first: clouds, smoke and snow spoil it, and so does a different season.
"""
import argparse
import json
from pathlib import Path

import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.features import rasterize
from rasterio.transform import from_origin
from rasterio.windows import from_bounds
from shapely.geometry import shape

from common import NORTH, WEST, picture, to_utm, write

BUCKET = "https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/11/S/{}/{}/{}/{}/{}.tif"
CELL = 20
CLASSES = [("under 0.1, unburned or barely", -9, 0.1), ("0.1 to 0.27, low", 0.1, 0.27),
           ("0.27 to 0.44, moderate to low", 0.27, 0.44), ("0.44 to 0.66, moderate to high", 0.44, 0.66),
           ("over 0.66, high", 0.66, 9)]


def band(scene, name, box):
    _, tile, day, *_ = scene.split("_")
    address = BUCKET.format(tile[3:], int(day[:4]), int(day[4:6]), scene, name)
    with rasterio.open("/vsicurl/" + address) as source:
        shape_ = (round((box[3] - box[1]) / CELL), round((box[2] - box[0]) / CELL))
        window = from_bounds(*box, source.transform)
        return source.read(1, window=window, out_shape=shape_, resampling=Resampling.average).astype("float32")


def burn_ratio(scene, box):
    leaves, dry = band(scene, "B8A", box), band(scene, "B12", box)
    if min(leaves.max(), dry.max()) == 0:
        raise SystemExit(f"{scene} has no picture here. Choose another day.")
    return (leaves - dry) / (leaves + dry + 1e-6)


def main():
    options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    options.add_argument("--before", default="S2C_11SKB_20251012_0_L2A")
    options.add_argument("--after", default="S2C_11SKB_20261017_0_L2A")
    options.add_argument("--outline", default=Path(__file__).parent / "inputs/dome_fire_outline.geojson")
    options.add_argument("--name", default="g_domefire")
    options.add_argument("--out", default="../data")
    o = options.parse_args()
    fire = to_utm(shape(json.loads(Path(o.outline).read_text())["geometry"]))
    margin = 2000
    west, south, east, north = [round(v / CELL) * CELL for v in fire.buffer(margin).bounds]
    box, corner = (west, south, east, north), from_origin(west, north, CELL, CELL)
    change = burn_ratio(o.before, box) - burn_ratio(o.after, box)

    def mask(geometry):
        return rasterize([(geometry, 1)], change.shape, transform=corner) > 0

    burned = mask(fire)
    around = mask(fire.buffer(1500)) & ~mask(fire.buffer(200))
    offset = float(np.median(change[around]))
    change -= offset
    inside = change[burned]
    shares = {name: round(float(((inside >= low) & (inside < high)).mean() * 100), 1) for name, low, high in CLASSES}
    print(f"{fire.area / 4046.86:.0f} acres. Taken off for unburned ground: {offset:.3f}. Shares: {shares}")
    rows, columns = np.where(burned)
    r0, r1, c0, c1 = rows.min(), rows.max() + 1, columns.min(), columns.max() + 1
    gray = np.where(burned, np.clip(np.round((change + 0.2) * 200), 1, 255), 0).astype("uint8")[r0:r1, c0:c1]
    day = lambda scene: "{0:.4}-{1:.2}-{2:.2}".format(scene.split("_")[2], scene.split("_")[2][4:], scene.split("_")[2][6:])
    write(o.out, o.name, {
        "w": int(c1 - c0), "h": int(r1 - r0), "cell": CELL / 1000,
        "x": round((west + c0 * CELL - WEST) / 1000, 2), "y": round((NORTH - (north - r0 * CELL)) / 1000, 2),
        "code": "change = gray/200 - 0.2 (dNBR), 0 = outside the fire line",
        "shares": shares, "before": day(o.before), "after": day(o.after),
        "png": picture(gray, "PNG", optimize=True),
    })


if __name__ == "__main__":
    main()
