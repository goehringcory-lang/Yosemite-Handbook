"""Step 4. Add the views behind the climb to data/d_trees.json: what the eye sees from nine places in the park.

    python3 step4_views.py HEIGHTS d_trees.json

HEIGHTS is the 10 m elevation grid of the USGS for this part of California (3DEP, 1/3 arc-second, tile n38w120):
https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/13/TIFF/current/n38w120/USGS_13_n38w120.tif
Only the park is read, so the address works as well as a copy (write /vsicurl/ in front of it).

From each place the script looks outward in every direction and keeps the first ground that each line of sight meets.
It colors that ground by the 1997 vegetation map (the map in d_trees.json), lights it with a low sun and fades it
with distance. The grid is bare ground, so wherever the map shows forest an uneven layer up to 32 meters high is laid
over it. The first 250 meters are smoothed. Snow and buildings are not drawn.

views, one for each place, in the order of the climb:
  n name, e its height in feet, to  the height on the climb up to which it is shown,
  img  the picture (WebP, the sky is clear), y  the row that belongs at the foot of the drawn slope,
  peaks  names with their place in the picture: [name, x, y]
"""

import base64
import io
import json
import sys
import zlib

import numpy as np
import rasterio
from PIL import Image
from pyproj import Transformer
from rasterio.windows import from_bounds

HEIGHTS, OUT = sys.argv[1:3]
FEET = 3.28084
WIDE = 1500  # pixels
BELOW = 50  # how far a view reaches below the foot of the drawn slope
CURVE = 0.87 / (2 * 6_371_000)  # the Earth's curve, with the usual bending of light
# name, latitude, longitude, middle of the picture (compass), pixels for a degree, how far eye level stands above the
# foot of the drawn slope (pixels), the sun (compass; morning light for views to the southwest, afternoon light for the
# others), haze (its color, and the meters over which it hides two thirds), shown up to this height on the climb, and
# the mountains to name
PLACES = [
    ("El Portal", 37.6745, -119.7840, 88, 11, 70, 235, (199, 205, 190), 9000, 3000, []),
    ("Yosemite Valley", 37.7434, -119.5897, 84, 9.5, 60, 240, (178, 200, 203), 9000, 4220, ["Half Dome", "North Dome"]),
    ("Tunnel View", 37.7157, -119.6771, 72, 12.5, 75, 240, (175, 198, 204), 11000, 5250, ["El Capitan", "Half Dome"]),
    ("Wawona Point", 37.5186, -119.6006, 352, 14, 120, 235, (170, 196, 207), 13000, 6600, ["Wawona Dome"]),
    ("Glacier Point", 37.7307, -119.5737, 75, 17, 110, 240, (166, 194, 210), 15000, 7750, ["Half Dome", "Clouds Rest", "Mount Clark"]),
    ("Tenaya Lake", 37.8277, -119.4703, 76, 12.5, 75, 235, (165, 194, 213), 15000, 8380, ["Tenaya Peak"]),
    ("Tuolumne Meadows", 37.8770, -119.3620, 214, 18, 75, 110, (165, 194, 215), 15000, 9350, ["Unicorn Peak", "Cathedral Peak"]),
    ("Tioga Pass", 37.9108, -119.2580, 124, 12.5, 75, 240, (164, 194, 218), 16000, 10500, ["Mount Dana"]),
    ("Donohue Peak", 37.7748, -119.2331, 228, 22, 150, 110, (160, 192, 219), 20000, 20000, ["Mount Lyell", "Mount Maclure"]),
]
# from the official list of place names (USGS). The top is looked for within 200 meters.
PEAKS = {
    "Half Dome": (37.7444, -119.5341),
    "North Dome": (37.7569, -119.5600),
    "El Capitan": (37.7341, -119.6377),  # the top of the cliff, because the summit behind it cannot be seen from there
    "Clouds Rest": (37.7678, -119.4892),
    "Wawona Dome": (37.5560, -119.6129),
    "Mount Clark": (37.6964, -119.4286),
    "Tenaya Peak": (37.8285, -119.4432),
    "Cathedral Peak": (37.8478, -119.4056),
    "Unicorn Peak": (37.8447, -119.3820),
    "Mount Dana": (37.8997, -119.2212),
    "Mount Lyell": (37.7394, -119.2719),
    "Mount Maclure": (37.7436, -119.2804),
}

with rasterio.open(HEIGHTS) as grid:
    window = from_bounds(-119.95, 37.44, -119.10, 38.0, grid.transform).round_offsets().round_lengths()
    Z, corner = grid.read(1, window=window), grid.window_transform(window)
data = json.load(open(OUT, encoding="utf-8"))
cells = np.frombuffer(zlib.decompress(base64.b64decode(data["map"])), np.uint8).reshape(2025, 1550)
to_utm = Transformer.from_crs(4269, 26911, always_xy=True)


def between(table, c, r):
    """Values of a grid between its cells. Outside, the nearest cell counts."""
    c0 = np.clip(np.floor(c).astype(int), 0, table.shape[1] - 2)
    r0 = np.clip(np.floor(r).astype(int), 0, table.shape[0] - 2)
    fc, fr = np.clip(c - c0, 0, 1), np.clip(r - r0, 0, 1)
    top = table[r0, c0] * (1 - fc) + table[r0, c0 + 1] * fc
    low = table[r0 + 1, c0] * (1 - fc) + table[r0 + 1, c0 + 1] * fc
    return top * (1 - fr) + low * fr


def height(lon, lat):
    return between(Z, (lon - corner.c) / corner.a - 0.5, (lat - corner.f) / corner.e - 0.5)


def share(codes):
    """How much of the ground around a point has one of these codes, from 0 to 1."""
    return np.isin(cells, codes).astype("float32")


WOODS, BRUSH, MEADOW, WATER, KNOWN = share([*range(1, 30), 44]), share([43]), share([42]), share([40]), share(range(1, 46))


LATTICE = np.random.default_rng(7).random((512, 512)).astype("float32")


def speckle(e, n, size):
    """Soft spots of about this size on the ground, from 0 to 1, the same ones in every view."""
    a, b = e / size, n / size
    i, j = np.floor(a).astype(np.int64), np.floor(b).astype(np.int64)
    p, q = a - i, b - j
    at = lambda k, m: LATTICE[(i + k) % 512, (j + m) % 512]
    soft = (at(0, 0) * (1 - p) + at(1, 0) * p) * (1 - q) + (at(0, 1) * (1 - p) + at(1, 1) * p) * q
    return np.clip((soft - 0.5) * 1.7 + 0.5, 0, 1)


def cell(e, n):
    """Column and row in the vegetation map. Its cells of 40 meters get uneven edges, so that no squares show."""
    c = (e + 70 * speckle(e, n, 74) + 30 * speckle(e, n, 23) - 50 - 242_500) / 40 - 0.5
    r = (4_231_000 - n + 70 * speckle(n, e, 74) + 30 * speckle(n, e, 23) - 50) / 40 - 0.5
    return c, r


def view(lat0, lon0, middle, scale, lift, sun, air, clear, names):
    fine = 2  # drawn twice as large, then made smaller, for smooth edges
    step = 1 / (scale * fine)
    away_e, away_n = 111_320 * np.cos(np.radians(lat0)), 111_000  # meters in a degree
    turn = np.radians(middle + (np.arange(WIDE * fine) + 0.5 - WIDE * fine / 2) * step)
    far = [12.0]
    while far[-1] < 45_000:
        far.append(far[-1] + min(max(0.6, 0.02 * far[-1]), max(7, 0.0011 * far[-1])))
    far = np.array(far)
    lon, lat = lon0 + far[:, None] * np.sin(turn) / away_e, lat0 + far[:, None] * np.cos(turn) / away_n
    eye = float(height(np.array([lon0]), np.array([lat0]))[0]) + 3
    drop = (far**2 * CURVE)[:, None]
    surface = height(lon, lat)
    # Forests stand on the ground, up to 32 meters high with an uneven top. Beyond 12 kilometers that is too small to
    # see, and within the first half kilometer a tree is wider than the spots of this map.
    east, north = far[:, None] * np.sin(turn), far[:, None] * np.cos(turn)
    e0, n0 = to_utm.transform(lon0, lat0)
    tilt = np.radians((lon0 + 117) * np.sin(np.radians(lat0)))  # between true north and the north of the map
    e, n = e0 + east * np.cos(tilt) - north * np.sin(tilt), n0 + north * np.cos(tilt) + east * np.sin(tilt)
    gentle = np.clip(3 - 2.5 * np.abs(np.gradient(surface, far, axis=0)), 0, 1)
    canopy = 32 * np.clip(between(WOODS, *cell(e, n)) * 1.6 - 0.5, 0, 1) * (0.35 + 0.65 * speckle(e, n, 13)) * gentle
    surface = surface + canopy * (np.clip((far - 450) / 700, 0, 1) * (far < 12_000))[:, None]
    angle = np.degrees(np.arctan2(surface - eye - drop, far[:, None]))
    # The first 250 meters are smoothed into one even slope, or a bump at the feet of the viewer would hide the view.
    edge = np.searchsorted(far, 250)
    rise = np.tan(np.radians(angle[edge])) + 12 / far[edge]
    angle[:edge] = np.degrees(np.arctan(rise - 12 / far[:edge, None]))
    highest = np.maximum.accumulate(angle, axis=0)
    rows = np.arange(min(33, highest.max() + 0.6), -(lift + BELOW) / scale, -step)
    rows = rows[: len(rows) // fine * fine]
    first = np.stack([np.searchsorted(highest[:, i], rows) for i in range(len(turn))], axis=1)
    sky = first >= len(far)
    first = np.minimum(first, len(far) - 1)
    column = np.broadcast_to(np.arange(len(turn)), first.shape)
    x, y, d = lon[first, column], lat[first, column], far[first]
    s = 9.0
    right = (height(x + s / away_e, y) - height(x - s / away_e, y)) / (2 * s)
    up = (height(x, y + s / away_n) - height(x, y - s / away_n)) / (2 * s)
    steep = np.degrees(np.arctan(np.hypot(right, up)))
    a, b = np.radians((sun, 38))
    light = (-right * np.sin(a) * np.cos(b) - up * np.cos(a) * np.cos(b) + np.sin(b)) / np.sqrt(right**2 + up**2 + 1)
    near = np.clip((330 - d) / 250, 0, 1)
    light = np.clip(light, 0, 1) * (1 - near) + 0.6 * near
    # what grows there
    e, n = to_utm.transform(x, y)
    c, r = cell(e, n)
    known = between(KNOWN, c, r)
    woods = between(WOODS, c, r) * known + (1 - known) * (steep < 33) * (height(x, y) < 2950) * 0.8
    woods = woods * np.clip((62 - steep) / 22, 0, 1)
    # groups of trees near, an even tone far away, where a pixel is wider than a tree
    size = np.radians(step) * d
    blend = np.maximum(np.clip((size - 2.5) / 9, 0, 1), near)
    spots = 0.6 * speckle(e, n, 31) + 0.4 * speckle(e, n, 11)
    dots = np.clip((np.clip(woods * 1.3 - 0.12, 0, 1.2) - spots) / 0.16 + 0.5, 0, 1)
    trees = (dots * (1 - blend) + np.clip(woods * 1.25 - 0.1, 0, 1) * blend)[..., None]
    tone = (1 + 0.55 * (speckle(e, n, 13) - 0.5) * (1 - blend))[..., None]
    ground = np.full((*first.shape, 3), (203, 197, 187), "float32")
    for part, color in ((BRUSH, (150, 150, 112)), (MEADOW, (168, 172, 112)), (WATER, (110, 150, 176))):
        q = between(part, c, r)[..., None]
        ground = ground * (1 - q) + np.array(color) * q
    # at the feet of the viewer the eye sees grass and brush between the trees
    leaves = np.array((74, 98, 68)) * (1 - near[..., None]) + np.array((130, 146, 92)) * near[..., None]
    ground = ground * (1 - trees) + leaves * tone * trees
    warm, cool = np.array((1.0, 0.965, 0.89)), np.array((0.47, 0.565, 0.70))
    color = ground * (cool * 0.72 + warm * 0.72 * light[..., None])
    haze = np.maximum(0.3 + 0.7 * (1 - np.exp(-d / clear)), 0.55 - d / 1500)[..., None]
    color = color * (1 - haze) + np.array(air) * haze
    # make it smaller, the sky counts as clear
    solid = (~sky).astype("float32")[..., None]
    small = lambda v: v.reshape(len(rows) // fine, fine, WIDE, fine, -1).mean(axis=(1, 3))
    alpha = small(solid)
    color = small(color * solid) / np.maximum(alpha, 1e-6)
    picture = np.dstack([color, alpha * 255]).clip(0, 255).astype("uint8")

    def place(name):
        """Where a mountain top is in the picture, or None if it cannot be seen."""
        q = np.linspace(-200, 200, 41)
        dx, dy = np.meshgrid(q, q)
        la, lo = PEAKS[name]
        tops = height(lo + dx / away_e, la + dy / away_n)
        i = np.unravel_index(tops.argmax(), tops.shape)
        east, north = (lo - lon0) * away_e + dx[i], (la - lat0) * away_n + dy[i]
        dist = np.hypot(east, north)
        turned = (np.degrees(np.arctan2(east, north)) - middle + 180) % 360 - 180
        px, py = WIDE / 2 + turned * scale, np.degrees(np.arctan2(tops[i] - eye - dist**2 * CURVE, dist))
        if not 20 < px < WIDE - 20 or dist < 600:
            return None
        nearer = highest[np.searchsorted(far, dist - 250) - 1, int(np.clip(px * fine, 0, WIDE * fine - 1))]
        if py < nearer - 0.1:
            return None
        return [name, round(px), round((rows[0] - py) * scale), round(float(tops[i]) * FEET)]

    return picture, rows[0] * scale, (eye - 3) * FEET, [p for p in map(place, names) if p]


views = []
for name, lat0, lon0, middle, scale, lift, sun, air, clear, to, names in PLACES:
    picture, level, feet, peaks = view(lat0, lon0, middle, scale, lift, sun, air, clear, names)
    out = io.BytesIO()
    Image.fromarray(picture, "RGBA").save(out, "WEBP", quality=62, alpha_quality=80, method=6)
    print(f"{name}: {feet:.0f} feet, {picture.shape[1]} x {picture.shape[0]}, {len(out.getvalue()) / 1000:.0f} KB,", peaks)
    views.append(
        {
            "n": name,
            "e": round(feet),
            "to": to,
            "y": round(level + lift),
            "img": base64.b64encode(out.getvalue()).decode(),
            "peaks": [p[:3] for p in peaks],
        }
    )
data["views"] = views
with open(OUT, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
