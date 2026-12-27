"""Heights of the Sierra Nevada from the open terrain tiles, on squares turned so that x runs across the range.

x' runs from southwest to northeast (compass direction 55 degrees), y' runs to the northwest. Yosemite Village lies at
x' = 250 km, y' = 15 km, and the crest at Mount Dana near x' = 286 km. Writes data/sierra.npz (heights in meters)."""

import io, math, os, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter

Z = 10
N = 2**Z
LON0, LAT0 = -119.585, 37.745
X0, Y0 = 250.0, 15.0
A = math.radians(55)
ex = (math.sin(A), math.cos(A))
ey = (-math.cos(A), math.sin(A))  # east and north part of each axis
xs = np.arange(100, 420.01, 0.25)
ys = np.arange(-6, 150.01, 0.25)
X, Y = np.meshgrid(xs, ys)
E = (X - X0) * ex[0] + (Y - Y0) * ey[0]
No = (X - X0) * ex[1] + (Y - Y0) * ey[1]  # km east and north of the Village
lat = LAT0 + No / 111.0
lon = LON0 + E / (111.32 * np.cos(np.radians((lat + LAT0) / 2)))
px = (lon + 180) / 360 * N * 256
py = (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * N * 256
tx0, tx1, ty0, ty1 = [int(v // 256) for v in (px.min(), px.max(), py.min(), py.max())]
print("tiles", (tx1 - tx0 + 1) * (ty1 - ty0 + 1), "lon", lon.min(), lon.max(), "lat", lat.min(), lat.max())
wide = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256), "f4")


def tile(t):
    for k in range(4):
        try:
            b = urllib.request.urlopen(
                f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{t[0]}/{t[1]}.png", timeout=60
            ).read()
            break
        except Exception as e:
            err = e
    else:
        raise err
    q = np.asarray(Image.open(io.BytesIO(b)).convert("RGB")).astype("f4")
    return t, q[..., 0] * 256 + q[..., 1] + q[..., 2] / 256 - 32768


T = [(a, b) for a in range(tx0, tx1 + 1) for b in range(ty0, ty1 + 1)]
with ThreadPoolExecutor(24) as ex_:
    for (a, b), q in ex_.map(tile, T):
        wide[(b - ty0) * 256 : (b - ty0 + 1) * 256, (a - tx0) * 256 : (a - tx0 + 1) * 256] = q
wide = gaussian_filter(wide, 0.8)
h = map_coordinates(wide, [py - ty0 * 256 - 0.5, px - tx0 * 256 - 0.5], order=1).astype("f4")
np.savez("data/sierra.npz", h=h, xs=xs, ys=ys, lon=lon.astype("f4"), lat=lat.astype("f4"))
print(h.shape, h.min(), h.max())


def at(name, lo, la):
    e = (lo - LON0) * 111.32 * math.cos(math.radians((la + LAT0) / 2))
    n = (la - LAT0) * 111.0
    print(name, "x", round(X0 + e * ex[0] + n * ex[1], 1), "y", round(Y0 + e * ey[0] + n * ey[1], 1))


for q in (
    ("Half Dome", -119.533, 37.746),
    ("El Capitan", -119.637, 37.734),
    ("Mount Dana", -119.221, 37.900),
    ("Mono Lake", -119.0, 38.0),
    ("Tuolumne Meadows", -119.358, 37.874),
    ("Hetch Hetchy", -119.788, 37.948),
    ("Merced", -120.483, 37.302),
    ("Merced Falls", -120.33, 37.52),
    ("Fresno", -119.79, 36.74),
    ("Mount Lyell", -119.271, 37.739),
    ("Mammoth", -118.97, 37.65),
):
    at(*q)
s = np.gradient(h, 250.0)
sh = np.clip(0.6 + (-s[1] * 0.8 + s[0] * 0.5) * 2, 0, 1)
im = (sh * np.clip(h / 3800, 0, 1) ** 0.5 * 255).astype("u1")[::-2, ::2]
Image.fromarray(im).save("out/sierra.png")
