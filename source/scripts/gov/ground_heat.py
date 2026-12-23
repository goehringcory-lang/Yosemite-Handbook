"""How hot the ground was at one moment, from a Landsat 8 picture. Writes g_heat.json.

Reads   one Landsat 8 scene (path 42, row 34) from Google's public copy
Usage   python ground_heat.py --out ../data
        python ground_heat.py --scene LC08_L1TP_042034_20210830_20210909_01_T1 --out somewhere_else

The heat sensor (band 10) gives the temperature of the surface, not of the air. The step from light to heat uses the usual
correction for how well leaves and bare ground give off heat. It is not corrected for the air in between, so read the numbers
as close, not exact.
"""
import argparse
import re
from datetime import datetime, timedelta

import numpy as np
import rasterio
import requests
from rasterio.warp import Resampling, reproject, transform_bounds
from rasterio.windows import from_bounds

from common import HEIGHT_KM, NORTH, UTM, WEST, WIDTH_KM, frame_transform, picture, write

BUCKET = "https://storage.googleapis.com/gcp-public-data-landsat/LC08/01/042/034/{0}/{0}"
CELL = 90


def read_band(base, number):
    with rasterio.open(f"/vsicurl/{base}_B{number}.TIF") as source:
        frame = (WEST, NORTH - HEIGHT_KM * 1000, WEST + WIDTH_KM * 1000, NORTH)
        window = from_bounds(*transform_bounds(UTM, source.crs, *frame), source.transform).round_offsets().round_lengths()
        values = source.read(1, window=window, boundless=True, fill_value=0).astype("float32")
        return values, source.window_transform(window), source.crs


def surface_heat(base, facts):
    """Degrees Fahrenheit, with nan where the scene has no data."""
    value = lambda key: float(facts[key])
    heat, corner, crs = read_band(base, 10)
    red, near_infrared = read_band(base, 4)[0], read_band(base, 5)[0]
    empty = (heat == 0) | (red == 0)
    glow = heat * value("RADIANCE_MULT_BAND_10") + value("RADIANCE_ADD_BAND_10")
    kelvin = value("K2_CONSTANT_BAND_10") / np.log(value("K1_CONSTANT_BAND_10") / glow + 1)
    sun = np.sin(np.radians(value("SUN_ELEVATION")))
    red = (red * value("REFLECTANCE_MULT_BAND_4") + value("REFLECTANCE_ADD_BAND_4")) / sun
    near_infrared = (near_infrared * value("REFLECTANCE_MULT_BAND_5") + value("REFLECTANCE_ADD_BAND_5")) / sun
    green = (near_infrared - red) / (near_infrared + red + 1e-6)
    cover = np.clip((green - 0.2) / 0.3, 0, 1) ** 2
    gives_off = np.where(green < 0, 0.991, 0.966 + 0.022 * cover)  # water, then bare ground to full leaf cover
    kelvin = kelvin / (1 + (10.895e-6 * kelvin / 1.4388e-2) * np.log(gives_off))
    fahrenheit = (kelvin - 273.15) * 9 / 5 + 32
    fahrenheit[empty] = np.nan
    return fahrenheit, corner, crs


def main():
    options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    options.add_argument("--scene", default="LC08_L1TP_042034_20210830_20210909_01_T1")
    options.add_argument("--out", default="../data")
    o = options.parse_args()
    base = BUCKET.format(o.scene)
    answer = requests.get(base + "_MTL.txt", timeout=60)
    answer.raise_for_status()
    facts = dict(re.findall(r'(\w+) = "?([^"\n]+)', answer.text))
    print("taken", facts["DATE_ACQUIRED"], facts["SCENE_CENTER_TIME"], "UTC, clouds over land", facts["CLOUD_COVER_LAND"], "%")
    heat, corner, crs = surface_heat(base, facts)
    w, h = WIDTH_KM * 1000 // CELL, HEIGHT_KM * 1000 // CELL
    grid = np.full((h, w), np.nan, "float32")
    reproject(heat, grid, src_transform=corner, src_crs=crs, dst_transform=frame_transform(CELL), dst_crs=UTM,
              resampling=Resampling.average, src_nodata=np.nan, dst_nodata=np.nan)
    known = np.isfinite(grid)
    print(f"{known.mean():.0%} of the frame, middle {np.nanmedian(grid):.0f} F, from {np.nanmin(grid):.0f} to {np.nanmax(grid):.0f}")
    gray = np.where(known, np.clip(np.round((np.nan_to_num(grid) - 30) * 2), 1, 255), 0).astype("uint8")
    taken = datetime.fromisoformat(f"{facts['DATE_ACQUIRED']}T{facts['SCENE_CENTER_TIME'][:8]}") - timedelta(hours=7)
    when = f"{taken + timedelta(seconds=30):%Y-%m-%dT%H:%M} Pacific"
    write(o.out, "g_heat", {
        "w": w, "h": h, "cell": CELL / 1000,
        "code": "gray value/2 + 30 = degrees Fahrenheit, 0 = no data", "when": when,
        "picture": picture(gray, "WEBP", quality=90, method=6), "note": "WebP, about 1 degree of rounding",
    })


if __name__ == "__main__":
    main()
