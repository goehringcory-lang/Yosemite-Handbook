"""How wide the sunlit strip of the wall is: adds "strip" to ../../data/d_walls.json. Run it after make_walls.py.

    python3 make_strip.py VALLEY_GRID.npy CACHE_FOLDER

It looks at the south wall of El Capitan's east side at one height, 1,820 metres above the sea, a little below the lip of
Horsetail Fall. For a point every four metres along the wall it keeps how high the rock to the west of it stands.
"""

import json
import math
import sys
from pathlib import Path

import numpy as np
from ground import Ground, turn_of_the_grid
from make_walls import FALL_TOP, FINE, NOTHING, WEST, pack

HEIGHT, STEP = 1820, 4
EAST = np.arange(267_700, 268_640, STEP)


def main(valley, folder):
    ground = Ground(valley, (266_900, 4_177_600, 269_900, 4_180_400), folder)
    north = np.arange(4_179_330, 4_178_900, -1.0)
    wall = []
    for east in EAST:
        z = ground(np.full(len(north), float(east)), north)
        wall.append(north[int(np.argmax(z < HEIGHT))] - 3)  # three metres out from the wall
    away = np.concatenate([np.arange(3, 300, 1.5), np.arange(300, 1500, 4.0)])
    turn = turn_of_the_grid(*FALL_TOP[:2])
    rows = []
    for direction in WEST:
        a = math.radians(direction - turn)
        east, across = EAST[:, None] + away * math.sin(a), np.array(wall)[:, None] + away * math.cos(a)
        z = ground(east.ravel(), across.ravel()).reshape(east.shape)
        rows.append(np.degrees(np.arctan2(z - HEIGHT, away)).max(1))
    out = Path(__file__).resolve().parents[2] / "data" / "d_walls.json"
    data = json.loads(out.read_text())
    data["strip"] = {
        "height": HEIGHT,
        "step": STEP,
        "n": len(EAST),
        "fall": int((FALL_TOP[0] - EAST[0]) / STEP),
        "rock": pack(((np.array(rows) - NOTHING) / FINE).clip(0, 255)),
    }
    out.write_text(json.dumps(data, separators=(",", ":")))
    print({k: v if k != "rock" else len(v) for k, v in data["strip"].items()})


if __name__ == "__main__":
    main(sys.argv[1], Path(sys.argv[2]))
