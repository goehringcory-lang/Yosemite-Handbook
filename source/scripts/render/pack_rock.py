"""Puts only the block of rock into data/d_render.json, and leaves the pictures of the glaciers as they are."""

import base64
import io
import json

import numpy as np
from PIL import Image

FILE = "../../data/d_render.json"
KINDS = "meta fg elc gr t1 t2 t3 t4 vol ice sed water".split()
NAMES = {
    "Yosemite Valley": 1,
    "Half Dome": 0,
    "Tuolumne Meadows": 1,
    "Hetch Hetchy": 1,
    "Wawona": 1,
    "Mount Lyell": 0,
    "Tower Peak": 0,
}


def uri(image, kind, **how):
    f = io.BytesIO()
    image.save(f, kind, **how)
    return f"data:image/{kind.lower()};base64," + base64.b64encode(f.getvalue()).decode()


flat = np.array(Image.open("out/rock_id.png").convert("RGBA"))[..., 0]
kind = np.round(flat.astype("f4") * 16 / 255).astype("u1")
grids = np.load("block.npz")
inside = grids["k"][grids["P"] > 0]
places = json.load(open("out/rock.json"))
data = json.load(open(FILE))
data["rock"] = {
    "pic": uri(Image.open("out/rock.png"), "WEBP", quality=80, method=6, alpha_quality=80),
    "map": uri(Image.fromarray((kind * 20).astype("u1")), "PNG", optimize=True),
    "share": {k: round(float((inside == i + 1).mean() * 100), 1) for i, k in enumerate(KINDS)},
    "names": [[name, *places[name], always] for name, always in NAMES.items()],
}
open(FILE, "w").write(json.dumps(data, separators=(",", ":")))
print(data["rock"]["share"])
