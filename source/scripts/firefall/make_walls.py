"""Pictures of two cliffs from the laser scan of 2019. Writes ../../data/d_walls.json.

    python3 make_walls.py VALLEY_GRID.npy CANOPY_GRID.npy CACHE_FOLDER

point  Glacier Point as people saw it from Stoneman Meadow beside Camp Curry, in even light.
cut    A cut through the Valley, from behind Glacier Point over Camp Curry to the Royal Arches: [distance, height].
cap    The east side of El Capitan, seen from the picnic area north of the river. For every point of the wall that evening
       sun can reach it also holds the direction in which the rock faces, its height above the sea, and how high the rock
       to the west of it stands in 17 directions. With that the page can work out which parts are in the sun.
"""

import base64
import concurrent.futures
import io
import json
import math
import sys
import zlib
from pathlib import Path

import numpy as np
from camera import Camera, normals, skyline
from ground import VALLEY_NORTH, VALLEY_WEST, Ground, sample, to_metres, turn_of_the_grid
from PIL import Image
from scipy.ndimage import gaussian_filter

LIP = (273_215, 4_179_057)  # the edge of Glacier Point above the ledge
CAMP = (273_345, 4_179_795)  # Camp Curry
FALL_TOP, FALL_FOOT = (268_395, 4_179_256, 1893), (268_387, 4_179_243, 1455)  # Horsetail Fall: east, north, height
WEST = (224, 230, 236, 240, 244, 247, 250, 252, 254, 255, 256, 257, 258, 260, 264, 270, 280)  # degrees from true north
NOTHING = -2.0  # the lowest height angle that is kept, in degrees
FINE = 0.25  # degrees for one step of a byte


def pack(array):
    """Bytes for the page: differences along each row, then zlib, then base64."""
    array = np.asarray(array, "u1")
    steps = np.diff(array.astype("i2"), axis=-1, prepend=0).astype("u1")
    return base64.b64encode(zlib.compress(steps.tobytes(), 9)).decode()


def jpeg(grey, quality=80):
    file = io.BytesIO()
    Image.fromarray(np.clip(np.nan_to_num(grey), 0, 255).astype("u1")).save(file, "JPEG", quality=quality)
    return "data:image/jpeg;base64," + base64.b64encode(file.getvalue()).decode()


def relief(picture, canopy, light, above):
    """The wall in even light: a soft main light, sky light, stains that run down the rock, and dark forest."""
    n = normals(picture)
    a, b = math.radians(light), math.radians(above)
    main = np.clip(n @ np.array([math.sin(a) * math.cos(b), math.cos(a) * math.cos(b), math.sin(b)]), 0, 1)
    random = np.random.default_rng(3)
    stains = gaussian_filter(random.normal(size=main.shape), (26, 0.9)) * 26 ** 0.5 * 1.9
    speckles = gaussian_filter(random.normal(size=main.shape), 0.8)
    steep = np.clip(1.25 - 1.6 * n[..., 2], 0, 1)
    grey = 18 + 205 * main**1.25 + 16 * n[..., 2] + 14 * stains * steep + 8 * speckles
    known = ~np.isnan(picture[..., 2])
    tall = np.zeros(known.shape)
    east, north = picture[known][:, 0], picture[known][:, 1]
    tall[known] = sample(canopy, (VALLEY_NORTH - north) / 5 - 0.5, (east - VALLEY_WEST) / 5 - 0.5)
    trees = np.clip((tall + 7 * speckles - 6) / 5, 0, 1) * np.clip(1.6 * n[..., 2] - 0.35, 0, 1)
    crowns = 26 + 22 * main + 17 * speckles
    grey = grey * (1 - 0.9 * trees) + crowns * 0.9 * trees
    return np.where(known, grey, 40)


def simple(points, slack):
    """Leave out points that change a line by less than slack."""
    first, last = points[0], points[-1]
    if len(points) < 3:
        return [first, last]
    along = last - first
    off = np.abs(along[0] * (points[:, 1] - first[1]) - along[1] * (points[:, 0] - first[0])) / np.hypot(*along)
    i = int(off.argmax())
    if off[i] < slack:
        return [first, last]
    return simple(points[: i + 1], slack)[:-1] + simple(points[i:], slack)


def cut(ground):
    way = np.subtract(CAMP, LIP) / np.hypot(*np.subtract(CAMP, LIP))
    far = np.concatenate([np.arange(-700, -60, 10), np.arange(-60, 420, 2.0), np.arange(420, 2900, 10)])
    height = ground(LIP[0] + far * way[0], LIP[1] + far * way[1])
    edge = height[(far > -12) & (far < 3)].max()
    ledge = height[(far > 9) & (far < 16)]
    print("edge {:.0f} m, ledge {:.0f} to {:.0f} feet below".format(edge, *((edge - ledge[[0, -1]]) * 3.28084)))
    return [[round(float(s), 1), round(float(z), 1)] for s, z in simple(np.column_stack([far, height]), 1.5)]


def rock_to_the_west(ground, picture, faces):
    """How high the cliff stands around each point, in degrees, for each direction in WEST."""
    known = ~np.isnan(picture[..., 2])
    start = picture[known] + faces[known] * 1.5  # one step out of the wall
    away = np.concatenate([np.arange(3, 300, 1.5), np.arange(300, 1500, 4.0)])
    turn = turn_of_the_grid(*FALL_TOP[:2])

    def one(direction):
        a = math.radians(direction - turn)
        best = np.empty(len(start), "f4")
        for i in range(0, len(start), 4000):
            p = start[i : i + 4000]
            east, north = p[:, :1] + away * math.sin(a), p[:, 1:2] + away * math.cos(a)
            z = ground(east.ravel(), north.ravel()).reshape(east.shape)
            best[i : i + 4000] = np.degrees(np.arctan2(z - p[:, 2:], away)).max(1)
        layer = np.full(known.shape, 90, "f4")
        layer[known] = best
        return layer

    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        return np.stack(list(pool.map(one, WEST)))


def main(valley, canopy, folder):
    canopy = np.nan_to_num(np.load(canopy))
    east = Ground(valley, (271_700, 4_177_900, 275_100, 4_180_300), folder)
    meadow = to_metres.transform(-119.5735, 37.7402)
    camera = Camera(east, meadow, 178.7, -1.35, 1.35, -0.05, 1.08, 600)
    picture = camera.look()
    ledge = float(east(np.array([LIP[0] + 2.0]), np.array([LIP[1] + 13.0]))[0])
    lip = float(east(np.array([LIP[0] - 1.0]), np.array([LIP[1] - 4.0]))[0])
    point = {
        "w": camera.width,
        "h": camera.height,
        "sky": skyline(picture),
        "lip": [round(float(v), 1) for v in camera.where(LIP[0], LIP[1] + 1, lip)],
        "ledge": [round(float(v), 1) for v in camera.where(LIP[0] + 2, LIP[1] + 13, ledge)],
        "img": jpeg(relief(picture, canopy, 40, 40)),
    }

    west = Ground(valley, (266_900, 4_177_600, 269_900, 4_180_400), folder)
    camera = Camera(west, (269_060, 4_178_880), 296, -0.95, 0.65, -0.03, 1.12, 560)
    picture = camera.look()
    faces = normals(picture)
    # the part of the picture that evening sun can reach: a frame around the rim and the foot of the wall by the fall
    x0, x1, y0, y1 = 510, 680, 20, 440
    part, half = picture[y0:y1, x0:x1], picture[y0:y1:2, x0:x1:2]
    layers = rock_to_the_west(west, half, faces[y0:y1:2, x0:x1:2])
    heights = np.nan_to_num((part[..., 2] - 1200) / 4).clip(0, 255)
    cap = {
        "w": camera.width,
        "h": camera.height,
        "sky": skyline(picture),
        "top": [round(float(v), 1) for v in camera.where(*FALL_TOP)],
        "foot": [round(float(v), 1) for v in camera.where(*FALL_FOOT)],
        "img": jpeg(relief(picture, canopy, 150, 45)),
        "part": [x0, y0, x1 - x0, y1 - y0],
        "east": pack(np.nan_to_num(faces[y0:y1, x0:x1, 0]) * 127 + 128),
        "north": pack(np.nan_to_num(faces[y0:y1, x0:x1, 1]) * 127 + 128),
        "height": pack(heights),
        "west": list(WEST),
        "rock": pack(((layers - NOTHING) / FINE).clip(0, 255)),
    }
    data = {"point": point, "cut": cut(east), "cap": cap}
    out = Path(__file__).resolve().parents[2] / "data" / "d_walls.json"
    out.write_text(json.dumps(data, separators=(",", ":")))
    print({k: len(json.dumps(v)) for k, v in {**data, **cap}.items()})
    return point, cap


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], Path(sys.argv[3]))
