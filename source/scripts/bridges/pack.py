"""Puts the pictures and numbers that the other scripts wrote into the data file of the page.

    python pack.py OUT d_bridges.json

OUT is the folder that overlays.py, steps_pack.py, river_pack.py, map_pack.py, and photos_pack.py wrote to.
"""

import base64
import json
import sys
from pathlib import Path

OUT = Path(sys.argv[1])
HERE = Path(__file__).resolve().parent
RIVERS = ["h12", "a25", "c40", "s48"]


def read(name):
    return json.loads((OUT / name).read_text())


def picture(name):
    return "data:image/webp;base64," + base64.b64encode((OUT / f"{name}.webp").read_bytes()).decode()


def size(name):
    from PIL import Image

    return Image.open(OUT / f"{name}.webp").size


steps, river = read("steps.json"), read("river_data.json")
data = {
    "pairs": {k: {**v, "photo": picture(k), "lines": picture(k + "_lines")} for k, v in read("pairs.json").items()},
    "steps": {
        "site": picture("step_A"),
        "w": steps["w"],
        "h": steps["h"],
        "add": {k: [picture("step_" + k), box] for k, box in steps["at"].items()},
        "marks": steps["marks"],
    },
    "river": {
        "base": picture("river_none"),
        **{k: river[k] for k in ("w", "h", "m", "open")},
        "add": {k: [picture("river_" + k), river["at"][k]] for k in RIVERS},
        "water": {k: picture("water_" + k) for k in RIVERS + ["none"]},
    },
    "map": read("map.json"),
    "photos": {},
    "album": {},
    "thumbs": {},
}
for name, q in json.loads((HERE / "photos.json").read_text()).items():
    if name.startswith("a_"):  # the names are the ones that history/visuals.js knows
        w, h = size("photo_" + name)
        key = "br_" + name[2:]
        data["album"][key] = {"u": picture("photo_" + name), "w": w, "h": h, **{k: q[k] for k in ("a", "d", "s", "page", "alt")}}
        data["thumbs"][key] = picture("thumb_" + name)
    else:
        data["photos"][name] = {k: q[k] for k in ("pair", "alt", "cap", "when", "by", "item", "page") if k in q}
        if "pair" not in q:  # otherwise the page takes the photograph from pairs
            data["photos"][name]["u"] = picture("photo_" + name)
Path(sys.argv[2]).write_text(json.dumps(data, separators=(",", ":"), ensure_ascii=False))
for k, v in data.items():
    print(k, len(json.dumps(v)) // 1024, "KB")
