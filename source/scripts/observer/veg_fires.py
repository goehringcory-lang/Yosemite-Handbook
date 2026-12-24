"""What became of the ponderosa pine forest of the 1930s, and how much of it burned before the map of 1997?

    python veg_fires.py DATA_FOLDER

Reads the two plant maps (d_veg37.json) and the outlines of all fires (d_fire.json). The numbers stand beside the picture
(app/src/observer/forest37.js) and in the facts of the page Trees (app/src/facts/trees.js).
"""

import base64
import io
import json
import sys

import numpy as np
from PIL import Image, ImageDraw

folder = sys.argv[1]
veg = json.load(open(f"{folder}/d_veg37.json"))
fires = json.load(open(f"{folder}/d_fire.json"))["f"]
W, H, CELL = veg["w"], veg["h"], veg["cell"]  # squares of 0.09 km


def plants(picture):
    """the group of plants on every square: 1 for the first name in veg["names"], 0 outside the park"""
    raw = Image.open(io.BytesIO(base64.b64decode(picture.split(",")[1]))).convert("RGB")
    return np.array(raw)[:, :, 0]


def burned(first, last):
    """the squares inside the outline of a wildfire in these years"""
    page = Image.new("1", (W, H))
    draw = ImageDraw.Draw(page)
    for year, _, kind, _, rings, *_ in fires:
        if kind == "RX" or not first <= year <= last:
            continue
        for (
            ring
        ) in rings:  # the first point, then the steps to the next ones, in units of 20 m from the southwest corner
            x, y = np.cumsum(ring[::2]) * 0.02, 81 - np.cumsum(ring[1::2]) * 0.02
            draw.polygon(list(zip(x / CELL, y / CELL)), fill=1)
    return np.array(page)


then, now = plants(veg["then"]), plants(veg["now"])
PINE = veg["names"].index("Ponderosa pine and incense cedar") + 1
pine, fire = then == PINE, burned(1987, 1996)
for number, name in enumerate(veg["names"], 1):
    part = pine & (now == number)
    burnt = fire[part].mean() if part.any() else 0
    print(f"{name:40s} {part.sum() / pine.sum():6.1%} of the old pine forest, {burnt:4.0%} of it burned 1987-1996")
open_land = pine & np.isin(now, [1, 3])
print(f"meadow and shrubs together: {open_land.sum() / pine.sum():.1%}, burned: {fire[open_land].mean():.0%}")
print(f"all of the old pine forest: {fire[pine].mean():.0%} burned 1987-1996")
