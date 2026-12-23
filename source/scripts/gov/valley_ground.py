"""Ground, color and trees for the Valley picture. python valley_ground.py OUT_DIR PARK_DEM.npz
Heights: USGS laser scan of 2019 (5 m, and 2 m only for the walls). Color: Sentinel-2, July 6, 2025. Trees: canopy height
of Meta and the World Resources Institute."""
import os, sys, math, numpy as np, rasterio
from concurrent.futures import ThreadPoolExecutor
from rasterio.enums import Resampling
from rasterio.transform import from_origin, from_bounds as tfb
from rasterio.vrt import WarpedVRT
from rasterio.warp import reproject
from rasterio.windows import Window, from_bounds
from pyproj import Transformer
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif', GDAL_HTTP_MAX_RETRY='4', GDAL_HTTP_MULTIRANGE='YES')
out = sys.argv[1]
LAS = '/vsicurl/https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1m/Projects/CA_YosemiteNP_2019_D19/TIFF/USGS_1M_11_x{}y{}_CA_YosemiteNP_2019_D19.tif'
def ground(x0, y0, x1, y1, c):
    W, H = int((x1 - x0) / c), int((y1 - y0) / c); o = np.full((H, W), np.nan, 'f4')
    T = [(a, b) for a in range(int(x0 // 10000), int((x1 - 1) // 10000) + 1) for b in range(int(y0 // 10000) + 1, int((y1 - 1) // 10000) + 2)]
    # each tile in strips, so that several requests run together
    jobs = [(a, b, s) for a, b in T for s in range(0, H, 400)]
    def one(j):
        a, b, s = j; n = min(400, H - s)
        with rasterio.open(LAS.format(a, b)) as r, WarpedVRT(r, crs=r.crs, transform=from_origin(x0, y1 - s * c, c, c), width=W, height=n, resampling=Resampling.average, nodata=r.nodata) as v:
            x = v.read(1).astype('f4'); x[(x == r.nodata) | (x < 100)] = np.nan
        return s, n, x
    with ThreadPoolExecutor(12) as e:
        for s, n, x in e.map(one, jobs): o[s:s + n] = np.where(np.isnan(o[s:s + n]), x, o[s:s + n])
    return o
def color():
    B = '/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/11/S/KB/2025/7/S2A_11SKB_20250706_0_L2A/'
    def f(b):
        with rasterio.open(B + b + '.tif') as r: return r.read(1, window=from_bounds(256500, 4165000, 309000, 4199990, r.transform), out_shape=(3499, 5250), resampling=Resampling.bilinear)
    with ThreadPoolExecutor(4) as e: return np.stack(list(e.map(f, ['B04', 'B03', 'B02', 'B08'])), -1)
def trees(x0, y0, x1, y1, c):
    t = Transformer.from_crs(32611, 3857, always_xy=True); g = Transformer.from_crs(32611, 4326, always_xy=True)
    P = [(a, b) for a in (x0, (x0 + x1) / 2, x1) for b in (y0, y1)]; m = [t.transform(*p) for p in P]
    X0, X1, Y0, Y1 = min(p[0] for p in m) - 50, max(p[0] for p in m) + 50, min(p[1] for p in m) - 50, max(p[1] for p in m) + 50
    def quad(lon, lat, z=9):
        x = int((lon + 180) / 360 * 2**z); la = math.radians(lat); y = int((1 - math.asinh(math.tan(la)) / math.pi) / 2 * 2**z)
        return ''.join(str(((x >> b) & 1) + 2 * ((y >> b) & 1)) for b in range(z - 1, -1, -1))
    W, H = int((x1 - x0) / c), int((y1 - y0) / c); o = np.zeros((H, W), 'u1'); f = 4
    # whole rows, many at once: these files have no smaller copies inside. The highest of every 4 x 4 cells is kept
    def one(j):
        q, r, w = j
        with rasterio.open(f'/vsicurl/https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/{q}.tif') as d: a = d.read(1, window=Window(w[0], r, w[1], 256))
        a = np.where(a > 100, 0, a); return r, a.reshape(256 // f, f, w[1] // f, f).max((1, 3))
    for q in sorted({quad(*g.transform(*p)) for p in P}):
        with rasterio.open(f'/vsicurl/https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/{q}.tif') as d: tr, S = d.transform, d.shape[0]
        i0, i1 = max(0, int((X0 - tr.c) / tr.a) // f * f), min(S, int((X1 - tr.c) / tr.a) // f * f); j0, j1 = max(0, int((Y1 - tr.f) / tr.e) // 256 * 256), min(S, -(-int((Y0 - tr.f) / tr.e) // 256) * 256)
        if i1 <= i0 or j1 <= j0: continue
        a = np.zeros(((j1 - j0) // f, (i1 - i0) // f), 'u1')
        with ThreadPoolExecutor(24) as e:
            for r, x in e.map(one, [(q, r, (i0, i1 - i0)) for r in range(j0, j1, 256)]): a[(r - j0) // f:(r - j0) // f + 256 // f] = x
        p = np.zeros((H, W), 'f4'); reproject(a.astype('f4'), p, src_transform=from_origin(tr.c + i0 * tr.a, tr.f + j0 * tr.e, tr.a * f, -tr.e * f), src_crs='EPSG:3857', dst_transform=from_origin(x0, y1, c, c), dst_crs='EPSG:32611', resampling=Resampling.nearest); o = np.maximum(o, p.clip(0, 100).astype('u1')); print(q, a.shape, flush=True)
    return o
if __name__ == '__main__':
    todo = {'near5': lambda: ground(261000, 4172000, 284500, 4189000, 5), 'wall2': lambda: ground(264000, 4173600, 280000, 4182400, 2), 'color10': color, 'trees4': lambda: trees(261000, 4172000, 284500, 4189000, 4)}
    for n in (sys.argv[2:] or todo):
        a = todo[n](); np.save(f'{out}/{n}.npy', a); print(n, a.shape, a.dtype, np.nanmin(a), np.nanmax(a), 'missing', float(np.isnan(a).mean()) if a.dtype.kind == 'f' else 0, flush=True)
