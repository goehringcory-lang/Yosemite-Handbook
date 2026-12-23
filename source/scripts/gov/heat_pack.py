"""Packs the heat of the ground for the handbook picture: the picture itself, and how much of the park's ground had each
temperature.   python heat_pack.py g_heat.json park.geojson d_heat.json"""
import base64
import io
import json
import sys

import numpy as np
from PIL import Image
from rasterio.features import rasterize
from rasterio.transform import from_origin
from rasterio.warp import transform_geom

WEST, NORTH = 242500, 4231000
source, park, out = sys.argv[1:4]
heat = json.load(open(source))
gray = np.array(Image.open(io.BytesIO(base64.b64decode(heat["picture"].split(",")[1]))).convert("L"))
shapes = json.load(open(park))
shapes = [f["geometry"] for f in shapes["features"]] if "features" in shapes else [shapes.get("geometry", shapes)]
cell = heat["cell"] * 1000
inside = rasterize([transform_geom("EPSG:4326", "EPSG:32611", s) for s in shapes], gray.shape, transform=from_origin(WEST, NORTH, cell, cell)) > 0
seen = inside & (gray > 3)
degrees = gray[seen] / 2 + 30
counts = np.histogram(degrees, np.arange(30, 142, 2))[0]
packed = {
    "w": heat["w"],
    "h": heat["h"],
    "cell": heat["cell"],
    "from": 30,
    "step": 2,
    "share": [round(100 * c / seen.sum(), 2) for c in counts],
    "over": [round(100 * float((degrees > t).mean()), 2) for t in range(30, 142)],  # percent hotter than 30, 31, 32 ... degrees
    "mean": round(float(degrees.mean()), 1),
    "picture": heat["picture"],
}
json.dump(packed, open(out, "w"), separators=(",", ":"))
print("park mean", packed["mean"], "coldest and hottest", degrees.min(), degrees.max())
print({30 + 2 * i: s for i, s in enumerate(packed["share"])})
for t in (100, 110, 120):
    print("over", t, round(100 * (degrees > t).mean(), 1), "%")
