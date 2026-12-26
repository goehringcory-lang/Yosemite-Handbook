"""Packs the renderings and the photographs of the Meadows page into one data file.

    python pack_pictures.py RENDERINGS PHOTOS ../../data/d_meadowpics.json

RENDERINGS holds P_dry.png, P_wet.png (the lower part alone, from 0.565 of the height), P_plants.png, P_bugs.png, P_vole.png, P_gopher.png, P_owl.png, and P_bugs.json (see
README.md in this folder). PHOTOS holds photos.json and the photographs that it names (choose_photos.py). Needs pillow and
numpy."""

import base64
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

FROM, PHOTOS, TO = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
# the part of the meadow that each close picture shows: its middle and its width, in meters
CLOSE = {
    "plants": ("P_plants.png", 0.10, 0.15, 1.5, 74),
    "voles": ("P_vole.png", 0.76, 0.02, 0.75, 72),
    "gophers": ("P_gopher.png", 3.10, -0.08, 0.95, 70),
    "owl": ("P_owl.png", 2.14, 0.93, 1.7, 76),
}
# The renderings are a little dark. All of them get the same light, or the close ones would not match the whole one.
t = np.linspace(0, 1, 256)
LIFT = np.clip(np.round(255 * (1 - (1 - t) ** 1.45) ** 1.10), 0, 255).astype(np.uint8)


def web(picture, quality):
    b = io.BytesIO()
    picture.save(b, "WEBP", quality=quality, method=6)
    return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()


def plate(name):
    return Image.fromarray(LIFT[np.asarray(Image.open(FROM / name).convert("RGB"))])


out = {"ratio": 0.4}
out["dry"] = web(plate("P_dry.png"), 74)
out["wet"] = web(plate("P_wet.png"), 66)
out["close"] = {
    k: {"u": web(plate(f), q), "x": x, "z": z, "w": wide}
    for k, (f, x, z, wide, q) in CLOSE.items()
    if (FROM / f).exists()
}
if (FROM / "P_bugs.png").exists():
    at = json.loads((FROM / "P_bugs.json").read_text())
    x, z, wide = at.pop("window")
    out["close"]["insects"] = {"u": web(plate("P_bugs.png"), 78), "x": x, "z": z, "w": wide}
    out["bugs"] = at
out["bugphotos"], out["plants"] = {}, {}
if (PHOTOS / "photos.json").exists():
    for q in json.loads((PHOTOS / "photos.json").read_text()):
        side = 220 if q["for"] == "bugphotos" else 300
        pic = Image.open(PHOTOS / q["file"]).convert("RGB").resize((side, side), Image.LANCZOS)
        out[q["for"]][q["key"]] = {
            "u": web(pic, 66),
            "by": q["by"],
            "lic": q["lic"],
            "n": q["name"],
            "p": q["page"],
        } | ({"out": 1} if q["out"] else {})
size = {
    k: (
        len(v)
        if isinstance(v, str)
        else sum(len(c["u"]) for c in v.values()) if k in ("close", "bugphotos", "plants") else 0
    )
    for k, v in out.items()
}
Path(TO).write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
print({k: f"{v / 1e3:.0f} KB" for k, v in size.items() if v}, f"total {Path(TO).stat().st_size / 1e6:.2f} MB")
