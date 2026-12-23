"""Step 1. Put the 1997 vegetation map on the park's 30 m elevation grid, with slope and the direction it faces.

    python3 step1_grid.py VEGETATION ELEVATION BOUNDARY grid.npz

VEGETATION  1997Veg.gdb, unpacked from the zip file of the 1997 Vegetation Map of Yosemite:
            https://irma.nps.gov/DataStore/Reference/Profile/1047770
ELEVATION   library/data_geo/elevation/YOSE_3DEP_30m_elev_m_float32.tif (USGS 3DEP, meters)
BOUNDARY    library/data_geo/boundaries/YOSE_park_and_wilderness_boundary.geojson (NPS)

grid.npz holds, for every cell: z height in meters, inp 1 inside the park, cls the map's number (PIFINAL),
slope in degrees, and asp, the compass direction the slope faces.
"""

import sys

import geopandas as gpd
import numpy as np
import rasterio
import rasterio.features
from scipy import ndimage

VEGETATION, ELEVATION, BOUNDARY, OUT = sys.argv[1:5]

with rasterio.open(ELEVATION) as grid:
    z, transform, crs, shape = grid.read(1), grid.transform, grid.crs, grid.shape
z = np.where(z < -100, np.nan, z)

park = gpd.read_file(BOUNDARY).to_crs(crs)
park = park[park.NAME == "Yosemite National Park"].geometry
veg = gpd.read_file(VEGETATION, layer="Veg1997_polygon").to_crs(crs)
veg = veg[veg.geometry.notna()]


def burn(shapes, dtype):
    return rasterio.features.rasterize(shapes, out_shape=shape, transform=transform, dtype=dtype)


inp = burn([(g, 1) for g in park], "uint8")
cls = burn(((g, int(c)) for g, c in zip(veg.geometry, veg.PIFINAL)), "int32")

# Slope and direction, from heights smoothed a little so that single cells do not decide
smooth = ndimage.gaussian_filter(np.nan_to_num(z, nan=np.nanmean(z)), 1.2)
down, right = np.gradient(smooth)
down /= 30.87  # meters from one row to the next, and from one column to the next
right /= 30.92 * np.cos(np.radians(37.85))
slope = np.degrees(np.arctan(np.hypot(right, down)))
asp = np.degrees(np.arctan2(-right, down)) % 360

assert ((cls > 0) & (inp > 0)).sum() > 0.98 * inp.sum(), "the vegetation map does not cover the park"
np.savez_compressed(
    OUT, z=z.astype("float32"), inp=inp, cls=cls, slope=slope.astype("float32"), asp=asp.astype("float32")
)
print("cells in the park", int(inp.sum()), "with a map number", int(((cls > 0) & (inp > 0)).sum()))
