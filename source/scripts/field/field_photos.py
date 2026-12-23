#!/usr/bin/env python3
"""Make data/d_field.json, the pictures on the species cards that have none in the park's own set.

picks.json names one photograph for each card, by the card's scientific name. Each was chosen by looking at it.
The pictures come from the iNaturalist open data set (CC0, CC BY or public domain only). This script downloads
them, cuts each one to a square around its sharpest part, and stores them with the photographer's name.

    python3 field_photos.py [folder to keep the downloads in]

"west": 1 marks a picture taken somewhere else in the West (or farther), which the card says.
"""

import base64
import io
import json
import sys
import tempfile
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent
OUT = HERE.parent.parent / "data" / "d_field.json"
SOURCE = "https://inaturalist-open-data.s3.amazonaws.com/photos/{id}/medium.{ext}"
SIDE = 360


def crop_box(image):
    """The square of the picture with the most detail in it, leaning toward the middle."""
    width, height = image.size
    side = min(width, height)
    if width == height:
        return (0, 0, side, side)
    scale = 96 / side
    small = image.convert("L").resize((round(width * scale), round(height * scale)))
    edges = np.asarray(small.filter(ImageFilter.FIND_EDGES), dtype=np.float32).copy()
    edges[:2] = edges[-2:] = 0
    edges[:, :2] = edges[:, -2:] = 0
    line = np.minimum(edges, 120).sum(axis=0 if width > height else 1)
    total = np.concatenate([[0], np.cumsum(line)])
    starts = np.arange(0, len(line) - 96 + 1)
    score = total[starts + 96] - total[starts]
    middle = (len(line) - 96) / 2
    score = score * (1 - 0.18 * np.abs(starts - middle) / max(middle, 1))
    offset = min(int(starts[score.argmax()] / scale), max(width, height) - side)
    return (offset, 0, offset + side, side) if width > height else (0, offset, side, offset + side)


def picture(pick, keep):
    path = keep / f"{pick['id']}.{pick['ext']}"
    if not path.exists() or not path.stat().st_size:
        urllib.request.urlretrieve(SOURCE.format(**pick), path)
    image = Image.open(path).convert("RGB")
    image = image.crop(pick.get("box") or crop_box(image)).resize((SIDE, SIDE), Image.LANCZOS)
    data = io.BytesIO()
    image.save(data, "WEBP", quality=56, method=6)
    return "data:image/webp;base64," + base64.b64encode(data.getvalue()).decode()


def main():
    keep = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(tempfile.gettempdir()) / "field-photos"
    keep.mkdir(parents=True, exist_ok=True)
    picks = json.loads((HERE / "picks.json").read_text())
    pictures = {}
    for name, pick in picks.items():
        entry = {"p": picture(pick, keep), "by": pick["by"], "l": pick["lic"]}
        if pick.get("west"):
            entry["west"] = 1
        pictures[name] = entry
    OUT.write_text(json.dumps({"p": pictures}, ensure_ascii=False, separators=(",", ":")))
    print(f"{len(pictures)} pictures, {OUT.stat().st_size / 1e6:.2f} million characters")


if __name__ == "__main__":
    main()
