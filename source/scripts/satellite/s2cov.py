"""Step 1. Find the late-August Sentinel-2 days that cover the whole park.

Reads s2idx.json, a list of the scenes in the public bucket sentinel-cogs (tiles 11SKB and 11SKC, August to October,
with cloud share). Writes s2best.json.
"""

import json, os, numpy as np, rasterio
from rasterio.vrt import WarpedVRT
from rasterio.transform import from_origin
from rasterio.enums import Resampling
from concurrent.futures import ThreadPoolExecutor
from collections import defaultdict
import datetime as D

os.environ.update(
    GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif", GDAL_HTTP_MAX_RETRY="4"
)
X0, X1, Y0, Y1 = 242500, 304500, 4150000, 4231000
R = json.load(open("s2idx.json"))
T = 640
C = defaultdict(dict)
for y, t, n, c, v, p in R:
    if isinstance(c, (int, float)) and c < 6:
        C[(y, n.split("_")[2], n.split("_")[0])].setdefault(t, []).append(p)


def cov(k):
    y, d, s = k
    W, H = int((X1 - X0) / T), int((Y1 - Y0) / T)
    o = np.zeros((H, W), bool)
    for t, ps in C[k].items():
        for p in ps[:1]:
            u = "/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/" + p + "B04.tif"
            try:
                with rasterio.open(u) as r, WarpedVRT(
                    r, crs=32611, transform=from_origin(X0, Y1, T, T), width=W, height=H, resampling=Resampling.nearest
                ) as v:
                    o |= v.read(1) > 0
            except Exception as e:
                return k, -1
    return k, o.mean()


K = [k for k in C if len(C[k]) == 2]
print(len(K))
with ThreadPoolExecutor(24) as ex:
    Q = list(ex.map(cov, K))
best = {}
for (y, d, s), c in Q:
    if c < 0.985:
        continue
    off = abs((D.date(int(d[:4]), int(d[4:6]), int(d[6:])) - D.date(int(d[:4]), 8, 28)).days)
    best.setdefault(y, []).append((off, d, s, round(float(c), 3)))
for y in sorted(best):
    print(y, sorted(best[y])[:5])
json.dump({y: sorted(best[y]) for y in best}, open("s2best.json", "w"))
