"""Pack the rendered pictures of the seeds into data/d_weedsock.json.

python pack.py <sock.png, with sock.json beside it> <folder with the close-ups> <folder data>
"""

import base64
import io
import json
import sys
from pathlib import Path

from PIL import Image

SOCK, CLOSE, OUT = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
# width of each close-up in centimeters, as in closeups.py
WIDE = dict(
    cheatgrass=2.5,
    bullthistle=4.6,
    salsify=6.9,
    starthistle=1.25,
    hedgeparsley=0.95,
    filaree=4.3,
    wallbarley=5.3,
    burclover=1.34,
    mullein=0.36,
)


def webp(picture, quality):
    f = io.BytesIO()
    picture.convert("RGB").save(f, "WEBP", quality=quality, method=6)
    return "data:image/webp;base64," + base64.b64encode(f.getvalue()).decode()


where = json.loads(SOCK.with_suffix(".json").read_text())
whole = Image.open(SOCK)
w, h = whole.size
whole = whole.crop((2, 2, w - 2, h - 2)).resize((w, h), Image.LANCZOS)  # the outermost pixels come out too bright
data = {
    "p": webp(whole, 80),
    "size": [w, h],
    "seeds": [
        {"k": k, "at": where["at"][k], "p": webp(Image.open(CLOSE / f"{k}.png"), 84), "cm": cm}
        for k, cm in WIDE.items()
    ],
    "cm": round(1 / where["cm"], 2),  # how many centimeters the whole picture is wide
}
text = json.dumps(data, separators=(",", ":"))
(OUT / "d_weedsock.json").write_text(text)
print(f"{len(text):,} bytes, the sock {len(data['p']):,}")
