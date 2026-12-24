"""The park's own map layers. Every layer is filtered by its field PUBLICDISPLAY. The script that copied the layers is not
in the repository."""

import glob
import gzip
import json
import os

import pyproj
from shapely.geometry import shape
from shapely.ops import transform

FOLDER = os.environ.get("LAYERS", "layers")  # one .gz file for every layer
UTM = pyproj.Transformer.from_crs(4326, 26911, always_xy=True).transform


def records(part):
    """The records of the one layer whose file name holds these words. Only records for public maps are used."""
    files = [f for f in glob.glob(f"{FOLDER}/*.gz") if part in os.path.basename(f)]
    if len(files) != 1:
        raise SystemExit(f"{part}: {len(files)} files fit")
    with gzip.open(files[0]) as f:
        rows = json.load(f)
    rows = rows["features"] if "features" in rows else [{"properties": r, "geometry": None} for r in rows]
    return [r for r in rows if not str(r["properties"].get("PUBLICDISPLAY") or "").startswith("No")]


def utm(row):
    return transform(UTM, shape(row["geometry"]))


def parts(g):
    return list(g.geoms) if hasattr(g, "geoms") else [g]


def mask(rows, size, grid):
    """True inside the shapes. In this download the holes of a shape with several parts come as parts of their own, so a
    place that lies inside two parts of one record is a hole."""
    import numpy as np
    from rasterio.enums import MergeAlg
    from rasterio.features import rasterize

    out = np.zeros(size, bool)
    for row in rows:
        if row["geometry"]:
            shapes = [(p, 1) for p in parts(utm(row)) if not p.is_empty]
            out |= rasterize(shapes, out_shape=size, transform=grid, merge_alg=MergeAlg.add, dtype="uint8") % 2 == 1
    return out
