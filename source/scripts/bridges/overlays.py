"""Photographs of the Historic American Engineering Record with the engineers' own lines laid over them.

    python overlays.py PICTURES OUT [NAME ...]

PICTURES holds the photographs and drawing sheets as the Library of Congress gives them, for example
ca1642_photo_218129.jpg (long side 1024 or larger) and ca1642_drawing_00001.jpg (long side 2400 or larger).
spec.json holds for each bridge the matrix that takes a place on the drawing (sheet 2400 pixels wide) to the place
on the photograph (long side 1024 pixels). It was fitted by hand to matching points. pairs.json says which part of the
photograph is shown (crop), which part of the sheet is used (area), and where lettering and dimension lines are taken
off (clean: left, top, right, bottom, counted from the point "from"). The page sets its own names in their place.

For each bridge: NAME.webp, the photograph in its own size, and NAME_lines.webp, the lines, light on black, 1200 pixels wide.
Both show the same part of the bridge.
pairs.json in OUT: the size of the lines, the height of the bridge in the picture, and where its named parts are.
"""

import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
PICTURES, OUT = Path(sys.argv[1]), Path(sys.argv[2])
FIT = json.loads((HERE / "spec.json").read_text())
PAIRS = json.loads((HERE / "pairs.json").read_text())
WIDE = 1200  # pixels across the finished lines; a photograph has at most as many


def matrix(name):
    """from the drawing (2400 pixels wide) to the photograph (long side 1024 pixels)"""
    h, p = np.array(FIT[name]["H"], float), PAIRS[name]
    if "turn" in p:  # the cut-open half is turned over about the middle of the bridge
        h = h @ np.array([[-1, 0, p["turn"]], [0, 1, 0], [0, 0, 1.0]])
    if p.get("mirror"):  # the sheet shows the other face
        h = h @ np.array([[-1, 0, 2399], [0, 1, 0], [0, 0, 1.0]])
    return h


def lines(name):
    p = PAIRS[name]
    sheet = cv2.imread(str(PICTURES / (p["drawing"] + ".jpg")), cv2.IMREAD_GRAYSCALE)
    k = sheet.shape[1] / 2400
    ink = 255 - sheet
    ox, oy = p["from"]
    for x0, y0, x1, y1 in p["clean"]:
        a, b, c, d = (round(v * k) for v in (ox + x0, oy + y0, ox + x1, oy + y1))
        ink[max(b, 0) : d, max(a, 0) : c] = 0
    x0, y0, x1, y1 = (round(v * k) for v in p["area"])
    only = np.zeros_like(ink)
    only[y0:y1, x0:x1] = ink[y0:y1, x0:x1]
    return only, k


def tone(gray, name):
    """black at the darkest hundredth, white at the brightest, and the shadows lifted"""
    g = gray.astype(np.float32)
    lo, hi = np.percentile(g, [0.6, 99.7])
    g = np.clip((g - lo) / (hi - lo), 0, 1)
    return g ** {"wawona": 0.74, "yosemite": 0.78, "sentinel": 0.85, "ahwahnee": 0.9, "oldhappy": 0.86}.get(name, 1)


def make(name):
    p = PAIRS[name]
    photo = np.asarray(Image.open(PICTURES / (p["photo"] + ".jpg")).convert("RGB"))
    f = max(photo.shape[:2]) / 1024
    x0, y0, x1, y1 = p["crop"]
    w, h = WIDE, round(WIDE * (y1 - y0) / (x1 - x0))
    s = w / (x1 - x0)
    cut = photo[round(y0 * f) : round(y1 * f), round(x0 * f) : round(x1 * f)]
    if cut.shape[1] > w:
        cut = cv2.resize(cut, (w, h), interpolation=cv2.INTER_AREA)
    if name != "stoneman":
        gray = tone(cv2.cvtColor(cut, cv2.COLOR_RGB2GRAY), name)
        cut = np.repeat((gray * 255).astype(np.uint8)[..., None], 3, 2)
    Image.fromarray(cut).save(OUT / f"{name}.webp", quality=48, method=6)

    ink, k = lines(name)
    twice = 2
    to = np.array([[s * twice, 0, -x0 * s * twice], [0, s * twice, -y0 * s * twice], [0, 0, 1.0]])
    m = to @ matrix(name) @ np.array([[1 / k, 0, 0], [0, 1 / k, 0], [0, 0, 1.0]])
    big = cv2.warpPerspective(ink, m, (w * twice, h * twice), flags=cv2.INTER_AREA)
    small = cv2.resize(big, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    small = np.clip(small * 1.25, 0, 1) ** 0.72
    Image.fromarray((small * 255).astype(np.uint8)).save(OUT / f"{name}_lines.webp", quality=30, method=6)
    size = [(OUT / f"{name}{e}.webp").stat().st_size // 1024 for e in ("", "_lines")]
    print(name, (w, h), "KB", size)
    where = {}
    for part, (x, y) in p["at"].items():  # where the named parts are, as parts of the finished picture
        q = matrix(name) @ np.array([x, y, 1.0])
        where[part] = [round(float((q[0] / q[2] - x0) / (x1 - x0)), 4), round(float((q[1] / q[2] - y0) / (y1 - y0)), 4)]
    return {"w": w, "h": h, "focus": p["focus"], "at": where}


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    places = OUT / "pairs.json"
    known = json.loads(places.read_text()) if places.exists() else {}
    for one in sys.argv[3:] or PAIRS:
        known[one] = make(one)
    places.write_text(json.dumps(known))
