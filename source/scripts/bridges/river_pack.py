"""Turns the renders of river.py into one picture of the open river, what each bridge changes in it, and the water in sight.

    python river_pack.py RENDERS OUT

river_data.json in OUT: the size, the matrix and the measures of river.json, and where each change lies.
"""

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

RENDERS, OUT = Path(sys.argv[1]), Path(sys.argv[2])
STATES = ["h12", "a25", "c40", "s48"]
WIDE = 1300


def read(name):
    p = Image.open(RENDERS / f"{name}.png").convert("RGB")
    return np.asarray(p.resize((WIDE, round(WIDE * p.height / p.width)), Image.LANCZOS))


base = read("river_none")
h, w = base.shape[:2]
Image.fromarray(base).save(OUT / "river_none.webp", quality=58, method=6)
places, total = {}, 0
for s in STATES:
    p = read(f"river_{s}")
    change = np.abs(p.astype(np.int16) - base.astype(np.int16)).max(-1)
    new = ndimage.binary_dilation(ndimage.binary_opening(change > 13, iterations=1), iterations=6)
    soft = ndimage.uniform_filter(new.astype(np.float32), 7)
    j, i = np.where(soft > 0.02)
    a, b, c, d = int(i.min()), int(j.min()), int(i.max()) + 1, int(j.max()) + 1
    cut = np.dstack([p[b:d, a:c], (soft[b:d, a:c] * 255).round().astype(np.uint8)])
    Image.fromarray(cut).save(OUT / f"river_{s}.webp", quality=58, alpha_quality=60, method=6)
    places[s] = [a, b, c - a, d - b]
for s in STATES + ["none"]:
    m = Image.open(RENDERS / f"water_{s}.png").convert("L").resize((w // 2, h // 2), Image.LANCZOS)
    q = np.zeros((h // 2, w // 2, 4), np.uint8)
    q[..., 3] = np.asarray(m)
    q[..., 3][q[..., 3] < 24] = 0
    q[..., 3][q[..., 3] > 232] = 255
    Image.fromarray(q).save(OUT / f"water_{s}.webp", lossless=True, method=6)
    n = [(OUT / f"{k}_{s}.webp").stat().st_size // 1024 for k in ("river", "water")]
    total += sum(n)
    print(s, places.get(s), "KB", n)
r = json.loads((RENDERS / "river.json").read_text())
(OUT / "river_data.json").write_text(json.dumps({"w": w, "h": h, "m": r["h"], "open": r["open"], "at": places}))
print("all", total, "KB")
