"""Step 1. Fetch the bare ground from the USGS laser scan of October 2019.

Reads the 1 m tiles of project CA_YosemiteNP_2019_D19 in the public bucket prd-tnm. The guide uses 5 m squares and
points to no archaeological feature. Keep it that coarse. Arguments: x0 y0 x1 y1 cell name.
"""

import os, sys, numpy as np, rasterio
from rasterio.transform import from_origin
from rasterio.vrt import WarpedVRT
from rasterio.enums import Resampling
from concurrent.futures import ThreadPoolExecutor

os.environ.update(
    GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",
    CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif",
    GDAL_HTTP_MAX_RETRY="4",
    GDAL_HTTP_MULTIRANGE="YES",
)
P = "/vsicurl/https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1m/Projects/CA_YosemiteNP_2019_D19/TIFF/USGS_1M_11_x{}y{}_CA_YosemiteNP_2019_D19.tif"


def get(x0, y0, x1, y1, c, name):
    W, H = int((x1 - x0) / c), int((y1 - y0) / c)
    o = np.full((H, W), np.nan, "f4")
    T = [
        (a, b)
        for a in range(int(x0 // 10000), int((x1 - 1) // 10000) + 1)
        for b in range(int(y0 // 10000) + 1, int((y1 - 1) // 10000) + 2)
    ]

    def one(t):
        a, b = t
        with rasterio.open(P.format(a, b)) as r:
            if t == T[0]:
                print(
                    r.profile["driver"], r.crs.to_epsg(), r.shape, r.overviews(1), r.block_shapes, r.nodata, flush=True
                )
            # split into strips so several requests run together
            out = np.full((H, W), np.nan, "f4")
            with WarpedVRT(
                r,
                crs=r.crs,
                transform=from_origin(x0, y1, c, c),
                width=W,
                height=H,
                resampling=Resampling.average,
                nodata=r.nodata,
            ) as v:
                x = v.read(1).astype("f4")
            x[(x == r.nodata) | (x < 100)] = np.nan
            return x

    with ThreadPoolExecutor(8) as ex:
        for x in ex.map(one, T):
            o = np.where(np.isnan(o), x, o)
    np.save(name, o)
    print(name, o.shape, np.nanmin(o), np.nanmax(o), np.isnan(o).mean())


if __name__ == "__main__":
    get(*[float(a) for a in sys.argv[1:6]], sys.argv[6])
