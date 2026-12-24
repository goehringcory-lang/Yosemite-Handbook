"""Packs the city lights for the handbook picture: the light, the heights of the land around the park, and how to get from
longitude and latitude to the map of the handbook.   python night_pack.py g_nightlights.json park.geojson tiles_folder d_nightlights.json"""
import base64
import io
import json
import math
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import requests
from PIL import Image
from pyproj import Transformer
from rasterio.features import rasterize
from rasterio.transform import from_bounds
from scipy.ndimage import map_coordinates

TILES = "https://elevation-tiles-prod.s3.amazonaws.com/terrarium/8/{0}/{1}.png"
WEST, NORTH = 242500, 4231000
source, park, folder, out = sys.argv[1:5]
night = json.load(open(source))
w, h = night["w"], night["h"]
gray = np.array(Image.open(io.BytesIO(base64.b64decode(night["picture"].split(",")[1]))).convert("L"))
light = 10 ** (gray / 70 - 1)
lon = night["west"] + (np.arange(w) + 0.5) * (night["east"] - night["west"]) / w
lat = night["north"] - (np.arange(h) + 0.5) * (night["north"] - night["south"]) / h


def tile_of(lo, la, z=8):
    n = 2**z
    return (lo + 180) / 360 * n, (1 - np.arcsinh(np.tan(np.radians(la))) / math.pi) / 2 * n


# ---------- heights, one for every third cell of the light
x0, y0 = (int(v) for v in tile_of(night["west"], night["north"]))
x1, y1 = (int(v) for v in tile_of(night["east"], night["south"]))


def tile(at):
    path = Path(folder) / f"{at[0]}_{at[1]}.png"
    if not path.exists():
        r = requests.get(TILES.format(*at), timeout=30)
        r.raise_for_status()
        path.write_bytes(r.content)
    r, g, b = np.moveaxis(np.array(Image.open(path).convert("RGB")).astype("float32"), 2, 0)
    return at, r * 256 + g + b / 256 - 32768


land = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), "float32")
with ThreadPoolExecutor(8) as pool:
    for (a, b), z in pool.map(tile, [(a, b) for a in range(x0, x1 + 1) for b in range(y0, y1 + 1)]):
        land[(b - y0) * 256 : (b - y0 + 1) * 256, (a - x0) * 256 : (a - x0 + 1) * 256] = z
W, H = w // 3, h // 3
glon = night["west"] + (np.arange(W) + 0.5) * (night["east"] - night["west"]) / W
glat = night["north"] - (np.arange(H) + 0.5) * (night["north"] - night["south"]) / H
LO, LA = np.meshgrid(glon, glat)
tx, ty = tile_of(LO, LA)
high = np.clip(map_coordinates(land, [(ty - y0) * 256 - 0.5, (tx - x0) * 256 - 0.5], order=1), 0, None)
STEP = 17.5  # meters in one step of gray
io_ = io.BytesIO()
Image.fromarray((high / STEP).round().clip(0, 255).astype("uint8")).save(io_, "WEBP", quality=88, method=6)

# ---------- longitude and latitude to km on the map, and back, as polynomials of the third order
to_map = Transformer.from_crs(4326, 32611, always_xy=True)
E, N = to_map.transform(LO, LA)
X, Y = (E - WEST) / 1000, (NORTH - N) / 1000
powers = [(i, j) for i in range(4) for j in range(4 - i)]


def fit(a, b, target):
    M = np.stack([a.ravel() ** i * b.ravel() ** j for i, j in powers], 1)
    c = np.linalg.lstsq(M, target.ravel(), rcond=None)[0]
    return [float(f"{v:.9g}") for v in c], float(np.abs(M @ c - target.ravel()).max())


u, v = (LO - night["west"]) / (night["east"] - night["west"]), (night["north"] - LA) / (night["north"] - night["south"])
fx, ex = fit(u, v, X / 100)
fy, ey = fit(u, v, Y / 100)
back = (X > -20) & (X < 82) & (Y > -20) & (Y < 101)
fu, eu = fit(X[back] / 100, Y[back] / 100, u[back])
fv, ev = fit(X[back] / 100, Y[back] / 100, v[back])
print("largest error in km", ex * 100, ey * 100, "back, in cells of light", eu * w, ev * h)

# ---------- how dark the park is
shapes = json.load(open(park))
shapes = [f["geometry"] for f in shapes["features"]] if "features" in shapes else [shapes.get("geometry", shapes)]
inside = rasterize(shapes, (h, w), transform=from_bounds(night["west"], night["south"], night["east"], night["north"], w, h)) > 0
print("park cells", inside.sum(), "share under 0.6, 1, 2:", [(t, round(100 * float((light[inside] < t).mean()), 1)) for t in (0.6, 1, 2)], "median", np.median(light[inside]), "brightest", light[inside].max())
j, i = np.unravel_index(np.where(inside, light, 0).argmax(), light.shape)
print("brightest place in the park", lat[j], lon[i])
CITIES = {
    "Yosemite Valley": (37.745, -119.59), "El Portal": (37.675, -119.79), "Mariposa": (37.485, -119.966), "Fresno": (36.76, -119.79), "Merced": (37.30, -120.48),
    "Modesto": (37.65, -121.00), "Stockton": (37.96, -121.29), "Sacramento": (38.58, -121.47), "San Francisco": (37.775, -122.42), "San Jose": (37.34, -121.89),
    "Oakland": (37.80, -122.27), "Reno": (39.10, -119.77), "Carson City": (39.16, -119.76), "South Lake Tahoe": (38.93, -119.98), "Mammoth Lakes": (37.645, -118.97), "Lee Vining": (37.957, -119.12),
    "Bishop": (37.365, -118.395), "Oakhurst": (37.33, -119.65), "Sonora": (37.985, -120.38), "Visalia": (36.33, -119.29), "Hawthorne": (38.525, -118.625), "Groveland": (37.84, -120.23), "Chowchilla prisons": (37.095, -120.155),
}
for name, (la, lo) in CITIES.items():
    r = np.hypot((lat[:, None] - la) * 111, (lon[None, :] - lo) * 88) < 3
    if r.sum():
        q = np.unravel_index(np.where(r, light, 0).argmax(), light.shape)
        print(f"{name:20s} brightest within 3 km {light[r].max():8.1f}  sum {light[r].sum():9.0f}  at u {(q[1] + .5) / w:.4f} v {(q[0] + .5) / h:.4f}")
# the line from San Francisco to Nevada
row = np.abs(lat - 37.75) < 0.05
print("line at 37.75: every 25th cell", [round(float(v), 1) for v in light[row].mean(0)[::25]])
packed = {
    "w": w, "h": h, "code": night["code"], "when": night["when"], "picture": night["picture"],
    "gw": W, "gh": H, "step": STEP, "heights": "data:image/webp;base64," + base64.b64encode(io_.getvalue()).decode(),
    "x": fx, "y": fy, "u": fu, "v": fv,
}  # fmt: skip
json.dump(packed, open(out, "w"), separators=(",", ":"))
print("heights", len(io_.getvalue()) // 1024, "KB, file", Path(out).stat().st_size // 1024, "KB")
