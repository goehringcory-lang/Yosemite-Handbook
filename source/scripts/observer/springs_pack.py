"""The 82 springs on the national water map (USGS, National Hydrography Dataset), as the park shows them.

    python springs_pack.py WORK_FOLDER OUTPUT_JSON

Left out on purpose: the more than 80 springs that the park's own survey found in 2022, and its model of where more may be.
Some were looked for because rare plants grow at springs.
"""

import json
import sys

import numpy as np

from lines import records, utm

work, out = sys.argv[1:3]
f = np.load(f"{work}/dem_park.npz")
z, X0, Y1 = f["z"], float(f["x0"]), float(f["y1"])
rows = []
for r in records("Springs_Data__8"):
    g = utm(r)
    h = float(z[int((Y1 - g.y) / 30), int((g.x - X0) / 30)]) * 3.28084
    rows.append(
        [
            round((g.x - 242500) / 1000, 2),
            round((4231000 - g.y) / 1000, 2),
            round(h / 10) * 10,
            r["properties"]["GNIS_Name"].strip(),
        ]
    )
rows.sort(key=lambda r: r[2])
json.dump(rows, open(out, "w"), separators=(",", ":"), ensure_ascii=False)
h = np.array([r[2] for r in rows])
print(
    len(rows),
    "springs;",
    len(open(out).read()),
    "bytes; by 1,000 ft:",
    {k: int(((h >= k) & (h < k + 1000)).sum()) for k in range(3000, 11000, 1000)},
    h.min(),
    h.max(),
    "above 9000:",
    (h >= 9000).sum(),
)
