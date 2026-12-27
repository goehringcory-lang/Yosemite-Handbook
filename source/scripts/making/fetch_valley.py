"""The country around Yosemite Valley, for the last chapters: heights on 20 m squares from the open terrain tiles, and the
colors of July 6, 2025, from the satellite Sentinel-2 (open data bucket sentinel-cogs), on 10 m squares.

Both cover the box 14 to 55 km east and 31 to 66 km south of the corner of the handbook's map (UTM 11: 242.5 km east,
4231 km north). Writes data/around.npy (heights in meters) and data/s2.npy (red, green, blue, near infrared)."""

import io, math, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import rasterio
from PIL import Image
from rasterio.enums import Resampling
from rasterio.warp import transform
from rasterio.windows import from_bounds
from scipy.ndimage import map_coordinates

os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif", GDAL_HTTP_MAX_RETRY="4")
X0, X1, Z0, Z1 = 14, 55, 31, 66


def heights():
    zoom = 13
    n = 2**zoom
    x = np.arange(X0 + 0.01, X1, 0.02)
    z = np.arange(Z0 + 0.01, Z1, 0.02)
    X, Z = np.meshgrid(x, z)
    lon, lat = transform("EPSG:32611", "EPSG:4326", (X.ravel() + 242.5) * 1000, (4231 - Z.ravel()) * 1000)
    lon, lat = np.array(lon).reshape(X.shape), np.array(lat).reshape(X.shape)
    px = (lon + 180) / 360 * n * 256
    py = (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n * 256
    a0, a1, b0, b1 = [int(v // 256) for v in (px.min(), px.max(), py.min(), py.max())]
    wide = np.zeros(((b1 - b0 + 1) * 256, (a1 - a0 + 1) * 256), "f4")

    def tile(t):
        for k in range(4):
            try:
                b = urllib.request.urlopen(
                    f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{zoom}/{t[0]}/{t[1]}.png", timeout=60
                ).read()
                break
            except Exception as e:
                err = e
        else:
            raise err
        q = np.asarray(Image.open(io.BytesIO(b)).convert("RGB")).astype("f4")
        return t, q[..., 0] * 256 + q[..., 1] + q[..., 2] / 256 - 32768

    with ThreadPoolExecutor(24) as e:
        for (a, b), q in e.map(tile, [(a, b) for a in range(a0, a1 + 1) for b in range(b0, b1 + 1)]):
            wide[(b - b0) * 256 : (b - b0 + 1) * 256, (a - a0) * 256 : (a - a0 + 1) * 256] = q
    h = map_coordinates(wide, [py - b0 * 256 - 0.5, px - a0 * 256 - 0.5], order=1).astype("f4")
    np.save("data/around.npy", h)
    print("heights", h.shape, h.min(), h.max(), flush=True)


def colors():
    B = "/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/11/S/KB/2025/7/S2A_11SKB_20250706_0_L2A/"
    box = (X0 + 242.5) * 1000, (4231 - Z1) * 1000, (X1 + 242.5) * 1000, 4199990.0

    def f(b):
        with rasterio.open(B + b + ".tif") as r:
            return r.read(1, window=from_bounds(*box, r.transform), out_shape=(3499, 4100), resampling=Resampling.bilinear)

    with ThreadPoolExecutor(4) as e:
        a = np.stack(list(e.map(f, ["B04", "B03", "B02", "B08"])))
    np.save("data/s2.npy", a)
    print("colors", a.shape, np.percentile(a[:3], [1, 50, 99], axis=(1, 2)), flush=True)


if __name__ == "__main__":
    [dict(heights=heights, colors=colors)[k]() for k in (sys.argv[1:] or ["heights", "colors"])]
