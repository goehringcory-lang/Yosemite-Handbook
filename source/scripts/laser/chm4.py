"""Step 2. Fetch tree heights estimated from satellite pictures by Meta and the World Resources Institute.

Reads the public bucket dataforgood-fb-data, folder forests/v2. With the argument v it writes the Valley at 5 m,
otherwise the whole park at 40 m.
"""

import os, sys, math, numpy as np, rasterio
from rasterio.transform import from_origin
from rasterio.vrt import WarpedVRT
from rasterio.enums import Resampling
from rasterio.warp import transform_bounds
from concurrent.futures import ThreadPoolExecutor

os.environ.update(
    GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",
    CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif",
    GDAL_HTTP_MAX_RETRY="4",
    GDAL_HTTP_MULTIRANGE="YES",
)
B = "/vsicurl/https://dataforgood-fb-data.s3.amazonaws.com/forests/v2/"


def qk(x, y, z):
    q = ""
    for i in range(z, 0, -1):
        m = 1 << (i - 1)
        q += str((1 if x & m else 0) + (2 if y & m else 0))
    return q


def tiles(b, z):
    n = 2**z
    w, s, e, nn = b
    f = lambda lo, la: (int((lo + 180) / 360 * n), int((1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n))
    a = f(w, nn)
    c = f(e, s)
    return [qk(x, y, z) for x in range(a[0], c[0] + 1) for y in range(a[1], c[1] + 1)]


def get(x0, y0, x1, y1, c, z, tpl, rs, name):
    W, H = int((x1 - x0) / c), int((y1 - y0) / c)
    T = tiles(transform_bounds(26911, 4326, x0, y0, x1, y1), z)
    print(name, T, flush=True)

    def one(q):
        with rasterio.open(B + tpl.format(q)) as r:
            print(q, r.shape, r.dtypes, r.nodata, r.overviews(1), flush=True)
            with WarpedVRT(
                r,
                crs=26911,
                transform=from_origin(x0, y1, c, c),
                width=W,
                height=H,
                resampling=rs,
                nodata=255 if r.dtypes[0] == "uint8" else r.nodata,
            ) as v:
                return v.read(1, masked=True).astype("f4").filled(np.nan)

    o = np.full((H, W), np.nan, "f4")
    with ThreadPoolExecutor(8) as ex:
        for x in ex.map(one, T):
            o = np.where(np.isnan(o), x, o)
    np.save(name, o)
    print(name, o.shape, np.nanmin(o), np.nanmax(o), np.isnan(o).mean(), flush=True)


if sys.argv[1] == "v":
    get(
        263500,
        4174000,
        279500,
        4183000,
        5,
        10,
        "California/dinov3_global_chm_v2_ml3/chm/{}.tif",
        Resampling.max,
        "vchm5max.npy",
    )
    get(
        263500,
        4174000,
        279500,
        4183000,
        5,
        10,
        "California/dinov3_global_chm_v2_ml3/chm/{}.tif",
        Resampling.average,
        "vchm5avg.npy",
    )
else:
    get(
        242500,
        4150000,
        304500,
        4231000,
        40,
        7,
        "global/dinov3_global_chm_v2_ml3_10m_p95/chm/{}.tif",
        Resampling.average,
        "pchm40.npy",
    )
