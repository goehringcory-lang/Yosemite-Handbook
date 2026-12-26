"""Put the rendered plants on one sheet and into data/d_weedfield.json.

python pack_plants.py <folder with the pictures and tall.json> <folder data>
"""

import base64
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

FROM, OUT = Path(sys.argv[1]), Path(sys.argv[2])
W, H, ACROSS = 192, 384, 8
# the plants of the log, as data/d_weeds.json calls them: scientific name, or the common name where there is none
WEEDS = {
    "bullthistle": "Cirsium vulgare",
    "goosefoot": "Chenopodium botrys",
    "knapweed": "Centaurea maculosa",
    "lambsquarters": "Chenopodium album",
    "starthistle": "Centaurea solstitialis",
    "mullein": "Verbascum thapsus",
    "lettuce": "Lactuca serriola",
    "pepperweed": "Lepidium virginicum",
    "salsify": "Tragopogon dubius",
    "cocklebur": "Cocklebur",
    "velvetgrass": "Holcus lanatus",
    "sowthistle": "Sonchus asper",
    "mustard": "Brassica nigra",
    "burclover": "Burclover or medick",
    "whiteclover": "Melilotus alba",
    "campion": "Lychnis coronaria",
    "dock": "Rumex crispus",
    "klamathweed": "Hypericum perforatum",
    "yellowclover": "Melilotus indica",
    "foxglove": "Digitalis purpurea",
    "sunflower": "Sunflower",
    "teasel": "Teasel",
    "pineappleweed": "Chamomilla suaveolens",
    "clammygoosefoot": "Clammy goosefoot",
    "blackberry": "Rubus discolor",
    "oxtongue": "Bristly oxtongue",
    "nameless": "",
    "meadow": "meadow",
}
tall = json.loads((FROM / "tall.json").read_text())
names = sorted(tall, key=lambda k: (list(WEEDS).index(k[:-1]), k))
sheet = Image.new("RGBA", (W * ACROSS, H * -(-len(names) // ACROSS)))
for i, k in enumerate(names):
    # color times opacity before the picture gets smaller, and back afterward: otherwise the edges turn dark
    p = np.asarray(Image.open(FROM / f"{k}.png").convert("RGBA"), np.float32) / 255
    p[..., :3] *= p[..., 3:]
    small = np.stack(
        [
            np.asarray(Image.fromarray(p[..., c]).resize((W, H), Image.BOX if p.shape[1] % W == 0 else Image.LANCZOS))
            for c in range(4)
        ],
        -1,
    )
    a = np.clip(small[..., 3:], 0, 1)
    rgb = np.where(a > 0.004, small[..., :3] / np.maximum(a, 0.004), 0)
    cell = Image.fromarray((np.clip(np.concatenate([rgb, a], -1), 0, 1) * 255 + 0.5).astype(np.uint8))
    sheet.paste(cell, (i % ACROSS * W, i // ACROSS * H))
f = io.BytesIO()
sheet.save(f, "WEBP", quality=60, alpha_quality=50, method=6)
file = OUT / "d_weedfield.json"
data = {
    **(json.loads(file.read_text()) if file.exists() else {}),  # the view to Half Dome comes from pack_backdrop.py
    "p": "data:image/webp;base64," + base64.b64encode(f.getvalue()).decode(),
    "cells": [ACROSS, W, H],
    # for each picture: the weed, and how high the whole picture is, in feet
    "of": [[WEEDS[k[:-1]], round(tall[k] / 30.48, 2)] for k in names],
}
text = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
file.write_text(text)
print(len(names), "plants on", sheet.size, f"{len(text):,} bytes")
