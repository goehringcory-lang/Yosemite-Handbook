"""Turns the ten renders of bridge.py into one picture of the empty site and nine pictures of what each step adds.

    python steps_pack.py RENDERS OUT        RENDERS holds step_A.png to step_J.png and marks.json

steps.json in OUT: the size of the site, and for each step where its picture lies on the site: [left, top, width, height].
"""

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

RENDERS, OUT = Path(sys.argv[1]), Path(sys.argv[2])
WIDE = 1300
OUT.mkdir(parents=True, exist_ok=True)


def read(step):
    p = Image.open(RENDERS / f"step_{step}.png").convert("RGBA")
    # colors are kept apart from their transparency while the picture is made smaller
    return np.asarray(p.convert("RGBa").resize((WIDE, round(WIDE * p.height / p.width)), Image.LANCZOS).convert("RGBA"))


site = read("A")
Image.fromarray(site).save(OUT / "step_A.webp", quality=62, alpha_quality=75, method=6)
places = {}
base = site.astype(np.int16)
for step in "BCDEFGHIJ":
    p = read(step)
    change = np.abs(p.astype(np.int16) - base)
    change = np.maximum(change[..., :3].max(-1) * (p[..., 3] / 255), change[..., 3])
    new = ndimage.binary_opening(change > 11, iterations=1)
    new = ndimage.binary_dilation(new, iterations=5)
    soft = ndimage.uniform_filter(new.astype(np.float32), 5)
    j, i = np.where(soft > 0.02)
    box = [int(i.min()), int(j.min()), int(i.max()) + 1, int(j.max()) + 1]
    cut = p[box[1] : box[3], box[0] : box[2]].copy()
    cut[..., 3] = (cut[..., 3] * soft[box[1] : box[3], box[0] : box[2]]).round().astype(np.uint8)
    Image.fromarray(cut).save(OUT / f"step_{step}.webp", quality=62, alpha_quality=75, method=6)
    places[step] = [box[0], box[1], box[2] - box[0], box[3] - box[1]]
marks = json.loads((RENDERS / "marks.json").read_text())
(OUT / "steps.json").write_text(json.dumps({"w": site.shape[1], "h": site.shape[0], "at": places, "marks": marks}))
total = 0
for step in "ABCDEFGHIJ":
    n = (OUT / f"step_{step}.webp").stat().st_size
    total += n
    print(step, places.get(step), n // 1024, "KB")
print("all", total // 1024, "KB")
