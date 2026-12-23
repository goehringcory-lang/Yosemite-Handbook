"""Step 1. Cut today's roads, paths, water, meadows and buildings of Yosemite Valley out of the Overture Maps files.

Overture Maps contains OpenStreetMap data (licence ODbL). The roads and the water were already in the project
(data_geo/other/Overture_*_YOSE_bbox.gpkg). The buildings come from the public bucket overturemaps-us-west-2, release
2026-12-16.0, file part-00035, row groups 158 and 159: only these two hold Yosemite Valley.

  python3 read_today.py FOLDER_WITH_GPKG BUILDINGS.json today.json.gz
"""

import gzip
import json
import sqlite3
import struct
import sys

import numpy as np
import shapely
from pyproj import Transformer

BOX = (-119.606, 37.735, -119.575, 37.7535)  # west, south, east, north
EAST, NORTH = 242_500, 4_150_000  # the corner of the guide's own coordinates, UTM zone 11, in metres
to_metres = Transformer.from_crs(4326, 26911, always_xy=True)


def in_guide(shape):
    def move(points):
        x, y = to_metres.transform(points[:, 0], points[:, 1])
        return np.column_stack([x - EAST, y - NORTH])

    return shapely.transform(shape, move)


def layer(path):
    """Every shape of a GeoPackage that touches BOX, with its class and name."""
    db = sqlite3.connect(path)
    for table, column in db.execute("select table_name, column_name from gpkg_geometry_columns").fetchall():
        for blob, kind, names in db.execute(f'select "{column}", "class", names from "{table}"'):
            size = {0: 0, 1: 32, 2: 48, 3: 48, 4: 64}[(blob[3] >> 1) & 7]
            if size:
                x0, x1, y0, y1 = struct.unpack("<4d", blob[8:40])
                if x0 > BOX[2] or x1 < BOX[0] or y0 > BOX[3] or y1 < BOX[1]:
                    continue
            shape = shapely.from_wkb(blob[8 + size :])
            if shape.intersects(shapely.box(*BOX)):
                yield kind, names, shape


if __name__ == "__main__":
    folder, buildings, out = sys.argv[1:]
    result = {}
    for key, name in (("road", "transportation_segment"), ("water", "water"), ("use", "land_use")):
        result[key] = [
            {"class": kind, "name": names, "shape": shapely.to_wkt(in_guide(shape), rounding_precision=1)}
            for kind, names, shape in layer(f"{folder}/Overture_{name}_YOSE_bbox.gpkg")
        ]
    result["building"] = [
        {"name": b["n"], "shape": shapely.to_wkt(in_guide(shapely.geometry.shape(b["g"])), rounding_precision=1)}
        for b in json.load(open(buildings))
    ]
    with gzip.open(out, "wt") as f:
        json.dump(result, f)
    print({k: len(v) for k, v in result.items()})
