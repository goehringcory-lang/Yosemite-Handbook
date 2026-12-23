"""Step 4. Fetch the chosen Sentinel-2 days at 80 m, five bands. Writes q/S2_<year>.npy."""

import json, os, numpy as np, rasterio
from rasterio.vrt import WarpedVRT
from rasterio.transform import from_origin
from rasterio.enums import Resampling
from concurrent.futures import ThreadPoolExecutor

os.environ.update(
    GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif", GDAL_HTTP_MAX_RETRY="4"
)
X0, X1, Y0, Y1 = 242500, 304500, 4150000, 4231000
T = 80
W, H = int((X1 - X0) / T), int((Y1 - Y0) / T)
R = json.load(open("s2idx.json"))
pick = {
    2017: ("20170825", "S2A"),
    2018: ("20180825", "S2B"),
    2022: ("20220903", "S2B"),
    2023: ("20230829", "S2B"),
    2024: ("20240828", "S2A"),
    2025: ("20250828", "S2B"),
    2026: ("20260830", "S2A"),
}


def one(a):
    for k in range(5):
        try:
            return one_(a)
        except Exception as e:
            err = e
            __import__("time").sleep(1 + k)
    raise err


def one_(a):
    y, b = a
    d, s = pick[y]
    o = np.full((H, W), np.nan, "f4")
    for t in ("KB", "KC"):
        p = [r[5] for r in R if r[0] == y and r[1] == t and r[2].startswith(s) and r[2].split("_")[2] == d][-1]
        j = json.loads(
            __import__("urllib.request")
            .request.urlopen(
                "https://sentinel-cogs.s3.us-west-2.amazonaws.com/" + p + p.rstrip("/").split("/")[-1] + ".json"
            )
            .read()
        )
        off = bool(j["properties"].get("earthsearch:boa_offset_applied", False))
        bl = j["properties"].get("s2:processing_baseline") or j["properties"].get("sentinel:processing_baseline")
        with rasterio.open(
            "/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/" + p + b + ".tif"
        ) as r, WarpedVRT(
            r,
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
    return y, b, o, (off, bl)


os.makedirs("r", exist_ok=True)
J = [(y, b) for y in pick for b in ("B12", "B08", "B04", "B03", "B02")]
D = {}
with ThreadPoolExecutor(7) as ex:
    for y, b, o, i in ex.map(one, J):
        D[(y, b)] = o
        print(y, b, i, round(float(np.nanmean(o)), 3), round(float(np.isnan(o).mean()), 4), flush=True)
for y in pick:
    np.save(f"q/S2_{y}.npy", np.stack([D[(y, b)] for b in ("B12", "B08", "B04", "B03", "B02")]))
