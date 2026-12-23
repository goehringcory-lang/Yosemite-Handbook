"""Stand on the school ball field: add that viewpoint to the night sky of a copy of the handbook code.

    python3 apply.py PATH/TO/working_files_v3

Safe to run twice. Each change is matched by the lines around it, so it stops with a message if those lines were edited.
"""
import json
import sys
from pathlib import Path

root = Path(sys.argv[1])
here = Path(__file__).resolve().parent

for name, pairs in json.loads((here / "edits.json").read_text(encoding="utf8")).items():
    path = root / name
    text = path.read_text(encoding="utf8")
    for old, new in pairs:
        if new in text:
            continue
        if text.count(old) != 1:
            sys.exit(f"{name}: these lines were not found once, merge by hand:\n{old}")
        text = text.replace(old, new, 1)
    path.write_text(text, encoding="utf8")

sky = root / "data/d_sky.json"
data = json.loads(sky.read_text(encoding="utf8"))
spot = json.loads((here / "school_spot.json").read_text(encoding="utf8"))
data["spots"] = {"school": spot, **{k: v for k, v in data["spots"].items() if k != "school"}}
sky.write_text(json.dumps(data, separators=(",", ":"), ensure_ascii=False), encoding="utf8")
print("School ball field added. Rebuild with assemble.py.")
