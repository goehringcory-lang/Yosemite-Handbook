"""The land that the deer cross, from the winter range to Sonora Pass: python deer_ground.py OUT.npz
Heights: Terrain Tiles on AWS (USGS 3DEP). Color: Sentinel-2, July 6, 2025 (Copernicus, public bucket sentinel-cogs)."""

import io
import math
import sys
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import rasterio
import requests
from PIL import Image
from rasterio.transform import from_origin
from rasterio.warp import Resampling, reproject

WEST, NORTH, WIDE, HIGH, CELL = 223000, 4281000, 80000, 108000, 160
W, H = WIDE // CELL, HIGH // CELL
AT = from_origin(WEST, NORTH, CELL, CELL)


def heights(z=11):
    n, s = 2**z, requests.Session()
    col = lambda lon: int((lon + 180) / 360 * n)
    row = lambda lat: int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
    a, b, c, d = col(-120.22), col(-119.18), row(38.70), row(37.62)

    def tile(t):
        for _ in range(4):
            r = s.get(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{t[0]}/{t[1]}.png", timeout=40)
            if r.ok:
                break
        p = np.asarray(Image.open(io.BytesIO(r.content)).convert("RGB")).astype("f4")
        return t, p[..., 0] * 256 + p[..., 1] + p[..., 2] / 256 - 32768

    m = np.zeros(((d - c + 1) * 256, (b - a + 1) * 256), "f4")
    with ThreadPoolExecutor(16) as e:
        for (i, j), p in e.map(tile, [(i, j) for i in range(a, b + 1) for j in range(c, d + 1)]):
            m[(j - c) * 256 : (j - c + 1) * 256, (i - a) * 256 : (i - a + 1) * 256] = p
    r = 20037508.342789244
    px = 2 * r / n / 256
    out = np.zeros((H, W), "f4")
    reproject(
        m,
        out,
        src_transform=from_origin(-r + a * 256 * px, r - c * 256 * px, px, px),
        src_crs="EPSG:3857",
        dst_transform=AT,
        dst_crs="EPSG:32611",
        resampling=Resampling.average,
    )
    return out


def color(scenes):
    out = np.zeros((3, H, W), "f4")
    for url in scenes:
        with rasterio.open("/vsicurl/" + url) as f:
            k = 16
            a = f.read(out_shape=(3, f.height // k, f.width // k), resampling=Resampling.average).astype("f4")
            t = f.transform * f.transform.scale(f.width / a.shape[2], f.height / a.shape[1])
            one = np.zeros_like(out)
            reproject(
                a,
                one,
                src_transform=t,
                src_crs=f.crs,
                src_nodata=0,
                dst_transform=AT,
                dst_crs="EPSG:32611",
                dst_nodata=0,
                resampling=Resampling.bilinear,
            )
        out = np.where(out.sum(0) > 0, out, one)
    return out.transpose(1, 2, 0).clip(0, 255).astype("u1")


if __name__ == "__main__":
    B = "https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/11/S/{0}/2025/7/S2A_11S{0}_20250706_0_L2A/TCI.tif"
    with ThreadPoolExecutor(2) as e:
        z, c = e.submit(heights), e.submit(color, [B.format("KB"), B.format("KC")])
        z, c = z.result(), c.result()
    np.savez_compressed(sys.argv[1], z=z.round().astype("i2"), c=c)
    print(z.shape, z.min(), z.max(), "without color:", (c.sum(2) == 0).mean().round(3))
