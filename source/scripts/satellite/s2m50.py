"""Step 7. Fetch the Sentinel-2 days at 50 m, for the pictures in the guide. Give the dates as arguments."""

import json, os, sys, numpy as np, rasterio, time
from rasterio.vrt import WarpedVRT
from rasterio.transform import from_origin
from rasterio.enums import Resampling
from concurrent.futures import ThreadPoolExecutor

os.environ.update(
    GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif", GDAL_HTTP_MAX_RETRY="4"
)
X0, X1, Y0, Y1 = 242500, 304500, 4150000, 4231000
T = 50
W, H = int((X1 - X0) / T), int((Y1 - Y0) / T)
R = json.load(open("s2idx.json"))


def one(a):
    d, b = a
    for k in range(5):
        try:
            o = np.full((H, W), np.nan, "f4")
            for r in [r for r in R if r[2].split("_")[2] == d]:
                with rasterio.open(
                    "/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/" + r[5] + b + ".tif"
                ) as q, WarpedVRT(
                    q,
                    crs=32611,
                    transform=from_origin(X0, Y1, T, T),
                    width=W,
                    height=H,
                    resampling=Resampling.average,
                    src_nodata=0,
                    nodata=0,
                ) as v:
                    x = v.read(1).astype("f4")
                x[x == 0] = np.nan
                o = np.where(np.isnan(o), x / 1e4, o)
            return d, b, o
        except Exception as e:
            err = e
            time.sleep(1 + k)
    raise err


D = {}
L = sys.argv[1:]
with ThreadPoolExecutor(7) as ex:
    for d, b, o in ex.map(one, [(d, b) for d in L for b in ("B12", "B08", "B04", "B03", "B02")]):
        D[(d, b)] = o
for d in L:
    a = np.stack([D[(d, b)] for b in ("B12", "B08", "B04", "B03", "B02")])
    np.save(f"q50/S2_{d}.npy", a)
    print(d, round(float(np.isnan(a).any(0).mean()), 4))
