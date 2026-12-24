"""Step 3 of the front page map: puts the rendered pictures into data/d_parkmap.json. python step3_pack.py OUT_FOLDER"""

import base64
import io
import json
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(sys.argv[1])
DATA = Path(os.environ.get("DATA", "../../../data"))
LIGHTS = ["dawn", "morning", "noon", "afternoon", "evening", "night"]


def uri(image, kind, **how):
    f = io.BytesIO()
    image.save(f, kind, **how)
    print(kind, image.size, len(f.getvalue()))
    return f"data:image/{kind.lower()};base64," + base64.b64encode(f.getvalue()).decode()


def picture(name):
    image = Image.open(OUT / f"{name}.png").convert("RGBA")
    return uri(image, "WEBP", quality=80, method=6, alpha_quality=85)


where = Image.open(OUT / "where.png").convert("RGBA")
a = np.array(where)
a[a[..., 3] < 128] = 0
where = Image.fromarray(a[..., :3])
# for the card of the Snow page: the park under snow, small, on the dark of the handbook
snow = Image.open(OUT / "snow.png").convert("RGBA").resize((720, round(720 * 0.56)), Image.LANCZOS)
card = Image.new("RGB", (720, 400), (18, 40, 56))
card.paste(snow, (0, -2), snow)
result = {
    "size": list(Image.open(OUT / "evening.png").size),
    "light": {name: picture(name) for name in LIGHTS},
    "snow": uri(card, "WEBP", quality=78, method=6),
    "where": uri(where, "PNG", optimize=True),
    "shape": uri(Image.fromarray(a[..., 3]).resize((160, 90), Image.BOX), "PNG", optimize=True),
    "names": json.loads((OUT / "names.json").read_text()),
}
(DATA / "d_parkmap.json").write_text(json.dumps(result, separators=(",", ":")))
print((DATA / "d_parkmap.json").stat().st_size)
