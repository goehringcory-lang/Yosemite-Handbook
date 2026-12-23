"""Step 1. Join the USGS maps of the 1890s and 1900s into one picture on the grid of the guide.

Reads GeoTIFF scans of the 30-minute sheets (Yosemite, Dardanelles, Mount Lyell, Bridgeport) from the public bucket
prd-tnm, folder StagedProducts/Maps/HistoricalTopo. Arguments: cell size in meters, output picture.
"""

import rasterio, numpy as np, sys
from rasterio.warp import reproject, Resampling, transform
from rasterio.transform import from_origin
from PIL import Image

R = float(sys.argv[1])
out = sys.argv[2]
X0, X1, Y0, Y1 = 242500, 304500, 4150000, 4231000
W, H = int((X1 - X0) / R), int((Y1 - Y0) / R)
T = from_origin(X0, Y1, R, R)
C = "EPSG:26911"
xs = X0 + (np.arange(W) + 0.5) * R
ys = Y1 - (np.arange(H) + 0.5) * R
gx, gy = np.meshgrid(xs[::20], ys[::20])
lon, lat = transform(C, "EPSG:4267", gx.ravel(), gy.ravel())
import scipy.ndimage as ndi

lon = np.array(lon).reshape(gx.shape)
lat = np.array(lat).reshape(gx.shape)


def up(a):
    # bilinear upsample from the 20-step grid
    yi = np.arange(H) / 20
    xi = np.arange(W) / 20
    return ndi.map_coordinates(a, np.meshgrid(yi, xi, indexing="ij"), order=1, mode="nearest").astype("f4")


LON, LAT = up(lon), up(lat)
Q = [
    ("CA_Yosemite_299696_1897_125000_geo.tif", -120, -119.5, 37.5, 38),
    ("CA_Mt_Lyell_299480_1901_125000_geo.tif", -119.5, -119, 37.5, 38),
    ("CA_Dardanelles_299315_1898_125000_geo.tif", -120, -119.5, 38, 38.5),
    ("CA_Bridgeport_299239_1911_125000_geo.tif", -119.5, -119, 38, 38.5),
]
M = np.full((H, W, 3), 255, "u1")
for f, a, b, c, d in Q:
    with rasterio.open(f) as s:
        A = np.zeros((3, H, W), "u1")
        for i in range(3):
            reproject(
                rasterio.band(s, i + 1),
                A[i],
                dst_transform=T,
                dst_crs=C,
                resampling=Resampling.average if R > 12 else Resampling.bilinear,
            )
    m = (LON >= a) & (LON < b) & (LAT >= c) & (LAT < d)
    M[m] = np.moveaxis(A, 0, -1)[m]
    print(f, m.sum(), M[m].mean(0))
Image.fromarray(M).save(out)
print(W, H)
