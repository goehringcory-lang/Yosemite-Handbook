"""Where nobody may camp in summer, and where no campfire may burn: the park's two map layers on squares of 60 m.

python rules_pack.py OUTPUT_JSON
"""

import base64
import io
import json
import sys

import numpy as np
from affine import Affine
from PIL import Image
from scipy import ndimage as N

from lines import mask, records

CELL, W, H, WEST, NORTH = 60.0, 1034, 1350, 242500.0, 4231000.0
grid = Affine(CELL, 0, WEST, 0, -CELL, NORTH)
camp = mask([r for r in records("YOSE_NoCampingArea__0") if "Summer" in r["properties"]["SEASDESC"]], (H, W), grid)
fire = mask(records("YOSE_NoFireZone"), (H, W), grid)
park = mask(
    [r for r in records("YOSE_BND_ParkBoundary") if r["properties"]["BDYNAME"] == "Yosemite National Park"],
    (H, W),
    grid,
)
acre = CELL * CELL / 4046.86
share = lambda a: round(float((a & park).sum() / park.sum() * 100), 1)
free = park & ~camp & ~fire
print(
    "no camping",
    share(camp),
    "%",
    round((camp & park).sum() * acre),
    "acres; no fire",
    share(fire),
    "%",
    round((fire & park).sum() * acre),
    "; sleep, no fire",
    share(fire & ~camp),
    "; sleep and fire",
    share(free),
    "; park",
    round(park.sum() * acre),
)
# soft edges, so that the map shows no steps
g = lambda a: (N.gaussian_filter(a.astype("f4"), 0.9) * 255).round().astype("u1")
im = Image.fromarray(np.dstack([g(camp), g(fire), np.zeros((H, W), "u1")]))
f = io.BytesIO()
im.save(f, "WEBP", quality=82, method=6)
d = dict(
    picture="data:image/webp;base64," + base64.b64encode(f.getvalue()).decode(),
    camp=share(camp),
    fire=share(fire),
    sleep=share(fire & ~camp),
    both=share(free),
    none=share(camp),
)
json.dump(d, open(sys.argv[1], "w"), separators=(",", ":"))
print(len(open(sys.argv[1]).read()), "bytes")
# how the no-fire line lies to the height
e = np.load(sys.argv[2] + "/dem_park.npz")
z, X0, Y1 = e["z"], float(e["x0"]), float(e["y1"])
jj, ii = np.mgrid[0:H, 0:W]
h = (
    z[((Y1 - (NORTH - (jj + 0.5) * CELL)) / 30).astype(int), ((WEST + (ii + 0.5) * CELL - X0) / 30).astype(int)]
    * 3.28084
)
low = fire & park & (h < 9500)
print(
    "no fire below 9,500 ft:",
    round(low.sum() * acre),
    "acres; fire allowed above 9,700:",
    round((park & ~fire & (h > 9700)).sum() * acre),
    "; above 9600:",
    round((park & (h > 9600)).mean() * 100, 1),
    share(h > 9600),
)
lab, n = N.label(low)
for k in np.argsort(-N.sum(low, lab, range(1, n + 1)))[:6]:
    q = lab == k + 1
    j, i = np.nonzero(q)
    print(
        round(q.sum() * acre),
        "acres at km",
        round(i.mean() * 0.06, 1),
        round(j.mean() * 0.06, 1),
        "ft",
        round(h[q].min()),
        round(h[q].max()),
    )
