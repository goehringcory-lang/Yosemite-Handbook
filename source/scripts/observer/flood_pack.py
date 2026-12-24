"""Turns the renders of flood_render.py into two pictures of the handbook: The Valley in flood, Between cliffs and river.

    python flood_pack.py WORK_FOLDER OUTPUT_FOLDER

d_vflood.json: a summer day, and for each flood what the water changes. d_squeeze.json: the park's hazard line, the foot
of the cliffs and the floods laid over the same picture. Who stands where is counted from the park's own layers.
"""

import base64
import io
import json
import math
import sys

import numpy as np
from affine import Affine
from PIL import Image
from rasterio.features import rasterize
from scipy import ndimage as N
from shapely.geometry import LineString, Polygon
from shapely.ops import linemerge, unary_union

from exr import daylight, exr
from lines import parts, records, utm

work, out = sys.argv[1:3]
CAM = dict(e=270000.0, n=4181000.0, up=2700.0, bearing=100.0, pitch=-25.6, fov=80.0)  # as in flood_render.py
FLOODS = ["2", "10", "25", "100"]
where = exr(f"{work}/flood_where.exr")[..., :3] * 1000 + np.array([CAM["e"], CAM["n"], 0])
H, W = where.shape[:2]
CROP = W // 2  # rows of the picture that the handbook gets: the lowest part shows where the flood model ends
b, p = math.radians(CAM["bearing"]), math.radians(CAM["pitch"])
AHEAD = np.array([math.sin(b) * math.cos(p), math.cos(b) * math.cos(p), math.sin(p)])
RIGHT = np.array([math.cos(b), -math.sin(b), 0])
TOP = np.cross(RIGHT, AHEAD)
near = np.load(f"{work}/near5.npy")


def ground(e, n):
    return N.map_coordinates(
        near, [(4189000 - np.atleast_1d(n)) / 5 - 0.5, (np.atleast_1d(e) - 261000) / 5 - 0.5], order=1, mode="nearest"
    )


def screen(e, n, z=None, lift=0):
    """the place in the picture, from 0 to 1, and whether the camera sees it"""
    e, n = np.atleast_1d(e).astype(float), np.atleast_1d(n).astype(float)
    z = ground(e, n) if z is None else np.atleast_1d(z)
    d = np.stack(
        [
            e - CAM["e"],
            n - CAM["n"],
            z + lift - ((e - CAM["e"]) ** 2 + (n - CAM["n"]) ** 2) / 2 / 6371000 * 0.87 - CAM["up"],
        ],
        -1,
    )
    a = d @ AHEAD
    k = 1 / math.tan(math.radians(CAM["fov"] / 2))
    x, y = 0.5 + d @ RIGHT / a * k / 2, 0.5 - d @ TOP / a * k / 2 * W / H
    ok = (a > 0) & (x > 0) & (x < 1) & (y > 0) & (y < 1)
    j, i = (y * H).astype(int).clip(0, H - 1), (x * W).astype(int).clip(0, W - 1)
    far = np.linalg.norm(where[j, i] - np.array([CAM["e"], CAM["n"], CAM["up"]]), axis=-1)
    return x, y, ok & (far > np.linalg.norm(d, axis=-1) * 0.985 - 25)


def webp(a, quality, **more):
    f = io.BytesIO()
    Image.fromarray(a).save(f, "WEBP", quality=quality, method=6, **more)
    return "data:image/webp;base64," + base64.b64encode(f.getvalue()).decode()


# ---------- light, air and the pictures
far = np.linalg.norm(where - np.array([CAM["e"], CAM["n"], CAM["up"]]), axis=-1)[..., None]


def develop(name):
    c = exr(f"{work}/flood_{name}.exr")[..., :3]
    k = 1 - np.exp(-((far / 1000 / 60) ** 1.25))  # the air between the camera and the far mountains
    c = daylight(c * [1.05, 1, 0.94] * (1 - k) + np.array([0.34, 0.43, 0.56]) * k, 1.95)
    c = c + (c - 0.5) * 0.42 * (1 - (2 * c - 1) ** 2)  # more contrast in the middle
    grey = c.mean(-1, keepdims=True)
    return (grey + (c - grey) * 1.17).clip(0, 1)  # and more color


summer = develop("0")
u8 = lambda c: (c.clip(0, 1) * 255).round().astype("u1")
base = webp(u8(summer)[:CROP], 86)
print("summer day", len(base))

grid = Affine(5, 0, 269800, 0, -5, 4181600)
water = np.load(f"{work}/water.npz")
ii, jj = ((where[..., 0] - 269800) / 5).astype(int), ((4181600 - where[..., 1]) / 5).astype(int)
inside = (ii >= 0) & (jj >= 0) & (ii < 1120) & (jj < 600)
wet = {}
for k in ["0", *FLOODS]:
    m = np.zeros((H, W), bool)
    m[inside] = water[f"{k}_wet"][jj[inside], ii[inside]]
    wet[k] = m
steps = []
for k in FLOODS:
    c = develop(k)[:CROP]
    zone = N.binary_dilation(wet[k], iterations=9)[:CROP]  # trees that stand before the water belong to it too
    soft = N.gaussian_filter(zone.astype("f4"), 3).clip(0, 1)
    j, i = np.nonzero(zone)
    x0, x1, y0, y1 = i.min() - 8, i.max() + 9, j.min() - 8, min(CROP, j.max() + 9)
    x0, y0, x1 = max(0, x0) // 2 * 2, max(0, y0) // 2 * 2, min(W, x1)
    rgba = np.dstack([u8(c), u8(soft)])[y0:y1, x0:x1]
    pic = webp(rgba, 82, alpha_quality=60)
    steps.append(
        dict(
            box=[round(x0 / W, 5), round(y0 / CROP, 5), round((x1 - x0) / W, 5), round((y1 - y0) / CROP, 5)],
            picture=pic,
        )
    )
    print(k, "year:", len(pic), x0, y0, x1, y1)

# ---------- names
PLACES = {
    "Half Dome": (276300, 4180640),
    "Glacier Point": (273530, 4178800),
    "Yosemite Village": (272190, 4180760),
    "Curry Village": (273830, 4179870),
    "Yosemite Valley Lodge": (270960, 4180340),
    "Royal Arches": (273700, 4181480),
    "The Ahwahnee": (273170, 4180880),
    "Sentinel Rock": (270760, 4178440),
    "Housekeeping Camp": (272950, 4179990),
    "Ahwahnee Meadow": (273130, 4180490),
    "Cook’s Meadow": (271700, 4180240),
    "Mirror Lake": (275010, 4181230),
    "Upper Pines": (274560, 4179490),
    "Clouds Rest": (281730, 4183030),
    "Mount Starr King": (279900, 4176000),
    "Yosemite Falls": (271800, 4182000),
}
names = {}
for n, (e, m) in PLACES.items():
    x, y, ok = screen(e, m, lift=25)
    print(f"{n:24s} {x[0]:.3f} {y[0]:.3f}", "seen" if ok[0] else "hidden")
    if ok[0] and y[0] * H < CROP:
        names[n] = [round(float(x[0]) * 100, 1), round(float(y[0]) * H / CROP * 100, 1)]

names["Half Dome"] = [43.0, 10.5]  # the sign points at the face, the summit itself touches the edge of the picture

# ---------- who stands where
houses = [Polygon(h[0]).buffer(0) for h in np.load(f"{work}/houses.npy", allow_pickle=True)]
line = [utm(r) for r in records("YOSE_RockFall_HazardLine")]
talus = unary_union([utm(r).buffer(0) for r in records("YOSE_Rockfall_Talus_YV")])

# ---------- Between cliffs and river
G5 = Affine(5, 0, 264000, 0, -5, 4184000)
SIZE = (1800, 2700)
wall_ = rasterize([(q.buffer(4), 1) for g in line for q in parts(g)], out_shape=SIZE, transform=G5).astype(bool)
floor = rasterize([(q, 1) for q in parts(talus)], out_shape=SIZE, transform=G5).astype(bool)
wall_[:, 700] = True  # the line is open at its west end; close it far outside the picture
lab, _ = N.label(~wall_)
seed = lab[int((4184000 - 4180500) / 5), int((272500 - 264000) / 5)]
safe = N.binary_dilation(lab == seed, iterations=2)  # farther from the cliffs than the line
j0, i0 = int((4184000 - 4181600) / 5), int((269800 - 264000) / 5)
wetg = {}
for k in FLOODS:
    a = np.zeros(SIZE, bool)
    a[j0 : j0 + 600, i0 : i0 + 1120] = water[f"{k}_wet"]
    wetg[k] = a
hh, floorz = np.load(f"{work}/houses.npy", allow_pickle=True), []
rows = []
count = {}
for (xy, high, tent), q in zip(hh, houses):
    cx, cy = q.centroid.x, q.centroid.y
    if not (270300 < cx < 276000 and 4178700 < cy < 4181700) or float(ground(cx, cy)[0]) > 1290:
        continue
    j, i = int((4184000 - cy) / 5), int((cx - 264000) / 5)
    # any part of the building
    cells = rasterize(
        [(q, 1)],
        out_shape=(40, 40),
        transform=Affine(5, 0, 264000 + (i - 20) * 5, 0, -5, 4184000 - (j - 20) * 5),
        all_touched=True,
    ).astype(bool)
    win = (slice(j - 20, j + 20), slice(i - 20, i + 20))
    first = next((n + 1 for n, k in enumerate(FLOODS) if (wetg[k][win] & cells).any()), 0)
    rock = not safe[j, i]
    x, y, ok = screen(cx, cy, z=np.array([float(ground(cx, cy)[0]) + high]))
    count[(rock, first)] = count.get((rock, first), 0) + 1
    if 0 < x[0] < 1 and 0 < y[0] * H < CROP:
        rows.append([round(float(x[0]) * 1000), round(float(y[0]) * H / CROP * 1000), first, int(rock)])
total = sum(count.values())
rock = sum(v for (r, f), v in count.items() if r)
reached = [sum(v for (r, f), v in count.items() if 0 < f <= n) for n in (1, 2, 3, 4)]
free = count.get((False, 0), 0)
print(
    "buildings:",
    total,
    "in the picture:",
    len(rows),
    "rock:",
    rock,
    "reached:",
    reached,
    "both:",
    sum(v for (r, f), v in count.items() if r and f),
    "neither:",
    free,
)

# the hazard line as the picture shows it, in pieces that can be seen
path = []
for g in line:
    for q in parts(g):
        e, n = np.array(q.segmentize(12).coords)[:, :2].T
        x, y, ok = screen(e, n, lift=2)
        ok &= (e > 270300) & (y * H < CROP + 20)
        run = []
        for a, c, seen in zip(x, y, ok):
            if seen:
                run.append((a * 1000, c * H / CROP * 1000))
            if (not seen or a == x[-1]) and run:
                if len(run) > 3:
                    path.append([round(v, 1) for xy in LineString(run).simplify(0.6).coords for v in xy])
                run = []
print(len(path), "pieces of the line,", sum(map(len, path)) // 2, "points")

# what the picture shows at each point. red: the first flood that covers it times 40, 200 for the river itself. green: depth
# in a 100-year flood in tenths of a foot. blue: 60 outside line and floods, 120 on the cliff side of the line
small = where[1:CROP:2, 1::2]
hh_, ww_ = small.shape[:2]
ii = ((small[..., 0] - 264000) / 5).astype(int)
jj = ((4184000 - small[..., 1]) / 5).astype(int)
ok = (ii >= 0) & (jj >= 0) & (ii < SIZE[1]) & (jj < SIZE[0])
g3 = np.zeros((*SIZE, 3), "u1")
for n, k in reversed(list(enumerate(FLOODS))):
    g3[..., 0][wetg[k]] = (n + 1) * 40
river = np.zeros(SIZE, bool)
river[j0 : j0 + 600, i0 : i0 + 1120] = water["0_wet"]
g3[..., 0][river] = 200
deep = np.zeros(SIZE, "f4")
deep[j0 : j0 + 600, i0 : i0 + 1120] = np.nan_to_num(water["100_depth"]) * 3.28084
g3[..., 1] = (deep * 10).clip(0, 250).astype("u1") * wetg["100"]
z = near[
    (4189000 - 4184000) // 5 : (4189000 - 4184000) // 5 + SIZE[0],
    (264000 - 261000) // 5 : (264000 - 261000) // 5 + SIZE[1],
]
slope = np.hypot(*np.gradient(z, 5.0))
# the cliff side: from the line up to where the slope of fallen rock ends and the wall begins
gentle = N.binary_opening(N.gaussian_filter(slope, 2) < 0.95, iterations=2)
low = z < 1420
zone = ~safe & gentle & low
lab, _ = N.label(zone | wall_)
touch = np.unique(lab[N.binary_dilation(safe, iterations=4) & (lab > 0)])
zone = np.isin(lab, touch[touch > 0]) & ~safe
zone[:, : int((270300 - 264000) / 5)] = False
zone[:, int((275600 - 264000) / 5) :] = False
g3[..., 2] = np.where(zone, 120, np.where(safe & (g3[..., 0] == 0), 60, 0))
classes = np.zeros((hh_, ww_, 3), "u1")
classes[ok] = g3[jj[ok], ii[ok]]
f = io.BytesIO()
Image.fromarray(classes).save(f, "WEBP", lossless=True, quality=100, method=6)
print("map of classes:", len(f.getvalue()))
prep = water
acres = [round(float(water[f"{k}_wet"].sum()) * 25 / 4046.86 / 5) * 5 for k in FLOODS]
depth = [round(float(np.median(water[f"{k}_depth"][water[f"{k}_wet"]]) * 3.28084), 1) for k in FLOODS]
print("acres", acres, "median depth", depth)
flood = dict(
    base=base,
    steps=steps,
    names=names,
    map="data:image/webp;base64," + base64.b64encode(f.getvalue()).decode(),
    acres=acres,
    deep=depth,
    houses=reached,
    all=total,
)
json.dump(flood, open(f"{out}/d_vflood.json", "w"), separators=(",", ":"), ensure_ascii=False)
cut = dict(houses=rows, line=path, count=dict(rock=rock, water=reached[-1], free=free, all=total))
json.dump(cut, open(f"{out}/d_squeeze.json", "w"), separators=(",", ":"))
print("d_vflood.json", len(json.dumps(flood)), " d_squeeze.json", len(json.dumps(cut)))
if len(sys.argv) > 3:
    Image.fromarray(u8(summer)[:CROP]).save(sys.argv[3])
