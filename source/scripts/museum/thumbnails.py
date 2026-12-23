"""Make the small pictures for the timeline's filmstrip and for the picture albums.

Usage:  python3 -I thumbnails.py ../../data

Reads d_hist.json and d_pics.json and writes d_thumb.json: one small WebP for each picture,
named like "hist.w_valley". Tall pictures are cut a little above the middle, where faces and summits are.
"""

import base64
import io
import json
import sys
from pathlib import Path

from PIL import Image

SIZE = (192, 124)
QUALITY = 58
# pictures of plants and animals that the timeline and the albums use; the other ones are not needed
HEROES = "pika bighorn sequoia oakleaf cone".split()
# where to cut: how far down the picture the middle of the cut lies, from 0 (top) to 1 (bottom)
FOCUS = {
    "hist.m_signed": 0.3, "hist.m_hands": 0.27, "hist.m_camp": 0.5, "hist.r_clark": 0.4, "hist.p_albright": 0.25,
    "hist.lincoln": 0.36, "hist.greeley": 0.34, "hist.starrking": 0.32, "hist.fremont": 0.3, "hist.emerson": 0.3,
    "hist.bierstadt": 0.3, "hist.harrison": 0.33, "hist.roosevelt": 0.25, "hist.pinchot": 0.32, "hist.taft": 0.3,
    "hist.wilson": 0.3, "hist.lane": 0.25, "hist.burroughs": 0.5, "hist.survey": 0.56, "hist.c_parsons": 0.32,
    "hist.r_wawona": 0.72, "hist.r_merced": 0.72, "hist.r_tunnel": 0.74, "hist.r_grove": 0.7, "hist.p_car": 0.66,
    "hist.p_cables": 0.5, "hist.w_hotel": 0.68, "hist.w_giant": 0.4, "hist.moran": 0.36, "hist.party": 0.66,
    "hist.c_bulletin": 0.4, "hist.r_winter": 0.35, "hist.hh_kolana": 0.35, "pics.muir": 0.3, "pics.elcap2": 0.3,
    "pics.elcap": 0.35, "pics.yfalls": 0.3, "pics.grizzly": 0.4, "pics.muybridge": 0.7, "pics.brothers": 0.35,
    "hero.pika": 0.46, "hero.bighorn": 0.33, "hero.sequoia": 0.5, "stereo.cav": 0.62,
}  # fmt: skip


def picture(address):
    return Image.open(io.BytesIO(base64.b64decode(address.split(",", 1)[1]))).convert("RGB")


def small(name, image):
    if name == "hist.party":  # two pictures side by side for a stereo viewer: keep the left one
        image = image.crop((20, 20, image.width // 2 - 10, image.height - 20))
    width, height = SIZE
    scale = max(width / image.width, height / image.height)
    image = image.resize((round(image.width * scale), round(image.height * scale)), Image.LANCZOS)
    left = (image.width - width) // 2
    top = round(FOCUS.get(name, 0.42) * image.height - height / 2)
    top = max(0, min(image.height - height, top))
    image = image.crop((left, top, left + width, top + height))
    out = io.BytesIO()
    image.save(out, "WEBP", quality=QUALITY, method=6)
    return "data:image/webp;base64," + base64.b64encode(out.getvalue()).decode()


def main(folder):
    folder = Path(folder)
    hist = json.loads((folder / "d_hist.json").read_text())
    pics = json.loads((folder / "d_pics.json").read_text())
    names = {f"hist.{k}": v["u"] for k, v in hist.items()}
    names |= {f"pics.{k}": v["u"] for k, v in pics["pics"].items()}
    names |= {f"hero.{k}": pics["hero"][k]["u"] for k in HEROES}
    names["stereo.cav"] = pics["stereo"]["cav"]["l"]
    thumbs = {name: small(name, picture(address)) for name, address in names.items()}
    text = json.dumps(thumbs, separators=(",", ":"))
    (folder / "d_thumb.json").write_text(text)
    print(f"{len(thumbs)} small pictures, {len(text) / 1e3:.0f} KB")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
