"""Step 5: puts the numbers and the pictures together into d_bbs.json.

python pack.py NUMBERS.json CLOTH.png BLOCK.png PLACES.json FACES_FOLDER OUT.json

NUMBERS.json  from survey.py          CLOTH.png  from strip.py
BLOCK.png and PLACES.json  from block.py: the model of the Sierra Nevada, and where every point stands in the picture
FACES_FOLDER  square photographs of birds that have no species card in the handbook, and faces.json with their credits
              (from the open data of iNaturalist, only CC0 and CC BY)
"""

import base64
import io
import json
import sys
from pathlib import Path

from PIL import Image

numbers, cloth, block, places, faces, out = map(Path, sys.argv[1:7])
ORDER = ["22", "422", "421", "434", "156", "18", "426", "96"]  # as in survey.py


def webp(image, quality, **more):
    data = io.BytesIO()
    image.save(data, "WEBP", quality=quality, method=6, **more)
    print(f"{image.size} {len(data.getvalue()):,} bytes")
    return "data:image/webp;base64," + base64.b64encode(data.getvalue()).decode()


def points(line, digits=4):
    """A line in the picture as whole numbers: x, y (shares of its width and height, times 10,000), in view or hidden."""
    return [v for x, y, seen in line for v in (round(x * 10**digits), round(y * 10**digits), seen)]


def thin(line, near=0.0011):
    """Leaves out points that stand closer to the last one than the eye can tell apart."""
    kept = [line[0]]
    for p in line[1:-1]:
        q = kept[-1]
        if abs(p[0] - q[0]) + abs(p[1] - q[1]) > near:
            kept.append(p)
    return kept + [line[-1]]


d, where = json.loads(numbers.read_text()), json.loads(places.read_text())
d["grove"]["cloth"] = webp(Image.open(cloth).convert("RGB"), 68)
d["block"] = {
    "pic": webp(Image.open(block), 74, alpha_quality=80),
    "size": where["size"],
    "park": points(thin(where["park"][0])),
    "spots": {name: [round(x * 1e4), round(y * 1e4)] for name, (x, y, _) in where["spots"].items()},
}
for road, number in zip(d["roads"], ORDER):
    road["line"] = points(thin(where["roads"][number]["line"]))
    road["at"] = points(where["roads"][number]["stops"])
credits = faces / "faces.json"
if credits.exists():
    d["faces"] = {
        name: {
            "p": webp(Image.open(faces / f["file"]).convert("RGB").resize((200, 200), Image.LANCZOS), 66),
            **f["credit"],
        }
        for name, f in json.loads(credits.read_text()).items()
    }
out.write_text(json.dumps(d, separators=(",", ":"), ensure_ascii=False))
print(f"{out}: {out.stat().st_size:,} bytes")
