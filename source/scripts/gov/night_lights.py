"""City lights around the park, seen from space. Writes g_nightlights.json.

Reads   a monthly average of the VIIRS day/night band, from the World Bank's Light Every Night bucket on AWS (NOAA data)
Usage   python night_lights.py --out ../data
        python night_lights.py --month npp_202410_ops --out somewhere_else

Never subtract an early month from a late one: they were processed in different ways, so a difference may not be real.
"""
import argparse
import re

import numpy as np
import rasterio
import requests
from rasterio.windows import from_bounds

from common import picture, write

BUCKET = "https://globalnightlight.s3.amazonaws.com/"
WEST, SOUTH, EAST, NORTH = -122.8, 36.2, -117.6, 39.2


def main():
    options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    options.add_argument("--month", default="npp_202410_ops")
    options.add_argument("--out", default="../data")
    o = options.parse_args()
    listing = requests.get(BUCKET, params={"list-type": 2, "prefix": f"composites/{o.month}/"}, timeout=60)
    listing.raise_for_status()
    pictures = [key for key in re.findall(r"<Key>([^<]+)</Key>", listing.text) if "avg_rade9" in key]
    # the stray light corrected version is there for the summer months, and is the better one
    key = next((k for k in pictures if "slcorr" in k or "vcmsl" in k), pictures[0])
    print(key)
    with rasterio.open("/vsicurl/" + BUCKET + key) as source:
        light = source.read(1, window=from_bounds(WEST, SOUTH, EAST, NORTH, source.transform)).astype("float32")
    gray = np.clip(np.round((np.log10(np.maximum(light, 0.1)) + 1) * 70), 0, 255).astype("uint8")
    write(o.out, "g_nightlights", {
        "w": gray.shape[1], "h": gray.shape[0], "west": WEST, "east": EAST, "south": SOUTH, "north": NORTH,
        "code": "light = 10^(gray/70 - 1), in nanowatts per square centimeter per steradian",
        "when": f"{o.month.split('_')[1][:4]}-{o.month.split('_')[1][4:]}",
        "picture": picture(gray, "WEBP", quality=90, method=6), "note": "WebP, about 2 gray steps of rounding",
    })


if __name__ == "__main__":
    main()
