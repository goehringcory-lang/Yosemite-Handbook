"""Makes data/d_sky.json for the page "Night sky": stars, constellation lines, the Milky Way and five real skylines.

    python3 make_sky.py CATALOG_FOLDER TILE_FOLDER OUT.json

CATALOG_FOLDER holds stars.6.json, constellations.json, constellations.lines.json and mw.json from
github.com/ofrohn/d3-celestial (BSD license; the stars come from the Hipparcos catalog), and hyg.csv, the HYG star
database (github.com/astronexus/HYG-Database), which is used only for names and distances.
TILE_FOLDER holds elevation tiles named zoom_x_y.png from the public bucket elevation-tiles-prod (terrarium format).

The skyline is what the bare ground hides, seen by somebody two meters tall. Trees and buildings are not in it.
"""
import base64
import csv
import io
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter
from pyproj import Transformer

LIGHT_YEAR = 3.26156  # in one parsec
LOWEST = -53  # a star farther south never rises here
EARTH = 6371000 / (1 - 0.13)  # radius in meters, larger because air bends light a little over the horizon
STEP = 0.25  # degrees between two points of a skyline

# name, latitude, longitude, elevation in feet to show, and what stands on the skyline: words -> place in d_places.json
SPOTS = {
    # the field beside Yosemite Valley School: from here the Big Dipper goes behind the wall next to Yosemite Falls
    "school": ("Valley school ball field", 37.748367, -119.591487, {
        "Yosemite Falls": "Upper Yosemite Falls", "Yosemite Point": "Yosemite Point", "Half Dome": "Half Dome",
        "Sentinel Rock": "Sentinel Rock", "Eagle Peak": "Eagle Peak"}),
    "valley": ("Yosemite Valley", 37.7436, -119.5962, {
        "Half Dome": "Half Dome", "Glacier Point": "Glacier Point", "Sentinel Rock": "Sentinel Rock",
        "Yosemite Falls": "Yosemite Falls", "North Dome": "North Dome", "Eagle Peak": "Eagle Peak",
        "Clouds Rest": "Clouds Rest", "Taft Point": "Taft Point"}),
    "glacier": ("Glacier Point", 37.7299, -119.5733, {
        "Half Dome": "Half Dome", "Clouds Rest": "Clouds Rest", "North Dome": "North Dome",
        "Mount Starr King": "Mount Starr King", "Mount Clark": "Mount Clark", "Mount Hoffmann": "Mount Hoffmann",
        "Eagle Peak": "Eagle Peak", "Sentinel Dome": "Sentinel Dome", "Mount Florence": "Mount Florence"}),
    "tuolumne": ("Tuolumne Meadows", 37.8745, -119.3600, {
        "Lembert Dome": "Lembert Dome", "Cathedral Peak": "Cathedral Peak", "Unicorn Peak": "Unicorn Peak",
        "Fairview Dome": "Fairview Dome", "Johnson Peak": "Johnson Peak", "Mammoth Peak": "Mammoth Peak",
        "Pothole Dome": "Pothole Dome", "Ragged Peak": "Ragged Peak"}),
    "wawona": ("Wawona", 37.5345, -119.6555, {
        "Wawona Dome": "Wawona Dome", "Wawona Point": "Wawona Point", "Mount Raymond": "Mount Raymond",
        "Devil Peak": "Devil Peak"}),
}
# a waterfall that is seen on the wall from a spot: the place in d_places.json where it lands
FALLS = {"school": "Upper Yosemite Falls"}
# three layers of land, so that near ground can be drawn darker than far mountains: up to how many meters away
LAYERS = (2500, 9000, 95000)


class Ground:
    """Elevation in meters at any point that the tiles cover."""

    def __init__(self, folder):
        self.folder, self.tiles = folder, {}

    def tile(self, z, x, y):
        if (z, x, y) not in self.tiles:
            path = os.path.join(self.folder, f"{z}_{x}_{y}.png")
            if os.path.exists(path):
                rgb = np.asarray(Image.open(path).convert("RGB"), dtype=np.float64)
                self.tiles[z, x, y] = rgb[..., 0] * 256 + rgb[..., 1] + rgb[..., 2] / 256 - 32768
            else:
                self.tiles[z, x, y] = None
        return self.tiles[z, x, y]

    def at(self, lat, lon, z):
        """Elevations between the four nearest pixels; NaN where no tile is stored."""
        n = 2 ** z * 256
        px = (np.asarray(lon) + 180) / 360 * n - 0.5
        rad = np.radians(lat)
        py = (1 - np.arcsinh(np.tan(rad)) / math.pi) / 2 * n - 0.5
        out = np.zeros(px.shape)
        for dx in (0, 1):
            for dy in (0, 1):
                ix, iy = np.floor(px).astype(int) + dx, np.floor(py).astype(int) + dy
                weight = np.abs(1 - dx - (px - np.floor(px))) * np.abs(1 - dy - (py - np.floor(py)))
                out += weight * self.pixels(ix, iy, z)
        return out

    def pixels(self, ix, iy, z):
        out = np.full(ix.shape, np.nan)
        tx, ty = ix // 256, iy // 256
        for x, y in {(int(a), int(b)) for a, b in zip(tx.ravel(), ty.ravel())}:
            t = self.tile(z, x, y)
            if t is not None:
                here = (tx == x) & (ty == y)
                out[here] = t[iy[here] % 256, ix[here] % 256]
        return out


def skyline(ground, lat, lon):
    """For each direction the highest angle of the ground, in degrees, for each layer. Also the height of the spot."""
    eye = float(ground.at(np.array([lat]), np.array([lon]), 14)[0]) + 2
    az = np.radians(np.arange(0, 360, STEP))
    # finer steps and finer tiles close by
    reach = [(np.arange(60, 5000, 9), 14), (np.arange(5000, 22000, 30), 12), (np.arange(22000, LAYERS[-1], 110), 10)]
    best = np.full((len(LAYERS), len(az)), -90.0)
    for dist, z in reach:
        a, d = np.meshgrid(az, dist, indexing="ij")
        la = lat + np.degrees(d * np.cos(a) / 6371000)
        lo = lon + np.degrees(d * np.sin(a) / 6371000 / math.cos(math.radians(lat)))
        h = ground.at(la, lo, z)
        angle = np.degrees(np.arctan2(h - eye - d * d / (2 * EARTH), d))
        angle[np.isnan(angle)] = -90
        start = 0
        for i, end in enumerate(LAYERS):
            part = angle[:, (dist >= start) & (dist < end)]
            if part.size:
                best[i] = np.maximum(best[i], part.max(axis=1))
            start = end
    return eye - 2, np.maximum(best, -8)


def fall(ground, lat, lon, plat, plon):
    """A fall on the far wall: its direction, the angle of its lip, and the angle below which nearer ground hides it."""
    eye = float(ground.at(np.array([lat]), np.array([lon]), 14)[0]) + 2
    north = math.radians(plat - lat)
    east = math.radians(plon - lon) * math.cos(math.radians(lat))
    az, foot = math.atan2(east, north), 6371000 * math.hypot(north, east)
    r = np.arange(60, 2500, 9)
    la = lat + np.degrees(r * math.cos(az) / 6371000)
    lo = lon + np.degrees(r * math.sin(az) / 6371000 / math.cos(math.radians(lat)))
    angle = np.degrees(np.arctan2(ground.at(la, lo, 14) - eye - r * r / (2 * EARTH), r))
    return [round(math.degrees(az) % 360, 2), round(float(angle.max()), 2), round(float(angle[r < foot - 100].max()), 2)]


def packed(numbers, kind):
    return base64.b64encode(np.asarray(numbers).astype(kind).tobytes()).decode()


def stars(folder):
    """Every star of magnitude 6 or brighter that can rise here: places and brightness packed, and names of the bright ones."""
    names, seen = {}, {}
    with open(os.path.join(folder, "hyg.csv"), encoding="utf8") as f:
        for r in csv.DictReader(f):
            if r["hip"] and r["proper"]:
                names[int(r["hip"])] = (r["proper"], float(r["dist"]) * LIGHT_YEAR, float(r["mag"]))
    rows = []
    for f in json.load(open(os.path.join(folder, "stars.6.json"), encoding="utf8"))["features"]:
        ra, dec = f["geometry"]["coordinates"]
        if dec < LOWEST:
            continue
        color = f["properties"]["bv"]
        rows.append((f["properties"]["mag"], ra % 360, dec, float(color) if color not in ("", None) else 0.6, f["id"]))
    rows.sort()
    for i, r in enumerate(rows):
        if r[4] in names:
            name, dist, _ = names[r[4]]
            seen[name] = [i, round(dist, 1)]
    return {
        "n": len(rows),
        "ra": packed([round(r[1] / 360 * 65535) for r in rows], "<u2"),
        "dec": packed([round(r[2] * 300) for r in rows], "<i2"),
        "mag": packed([round((r[0] + 2) * 25) for r in rows], "u1"),
        "bv": packed([round(min(max(r[3], -0.4), 2) * 100 + 40) for r in rows], "u1"),
        "names": seen,
    }


def figures(folder):
    """Constellation lines and names for everything that comes at least partly over the horizon."""
    about = {f["id"]: f for f in json.load(open(os.path.join(folder, "constellations.json"), encoding="utf8"))["features"]}
    out = []
    for f in json.load(open(os.path.join(folder, "constellations.lines.json"), encoding="utf8"))["features"]:
        lines = [[[round(a % 360, 1), round(b, 1)] for a, b in line] for line in f["geometry"]["coordinates"]]
        if max(p[1] for line in lines for p in line) < -45:
            continue
        a = about.get(f["id"]) or about.get(f["id"] + "1")
        ra, dec = a["geometry"]["coordinates"]
        out.append([f["id"], a["properties"]["en"], a["properties"]["la"], round(ra % 360, 1), round(dec, 1), lines])
    return out


def milky_way(folder):
    """A soft picture of the Milky Way: right ascension from left to right, declination from top (+90) to bottom."""
    big = Image.new("L", (1440, 720), 0)
    # five outlines, each inside the one before, from faint to bright
    for f, tone in zip(json.load(open(os.path.join(folder, "mw.json"), encoding="utf8"))["features"], (62, 100, 145, 195, 245)):
        inside = Image.new("1", big.size, 0)
        for polygon in f["geometry"]["coordinates"]:
            for ring in polygon:
                # what lies inside an odd number of rings belongs to the band
                inside = ImageChops.logical_xor(inside, filled(ring, big.size))
        big = Image.composite(Image.new("L", big.size, tone), big, inside)
    # blur over the seam at 0 hours
    wide = Image.new("L", (1440 + 160, 720))
    wide.paste(big, (80, 0))
    wide.paste(big.crop((1360, 0, 1440, 720)), (0, 0))
    wide.paste(big.crop((0, 0, 80, 720)), (1520, 0))
    small = wide.filter(ImageFilter.GaussianBlur(7)).crop((80, 0, 1520, 720)).resize((480, 240), Image.LANCZOS)
    file = io.BytesIO()
    small.save(file, "JPEG", quality=82)
    return "data:image/jpeg;base64," + base64.b64encode(file.getvalue()).decode()


def filled(ring, size):
    """A ring of the sky as a filled shape on the flat map, four pixels to a degree."""
    flat, before = [], None
    for ra, dec in ring:  # follow the line over the edge of the map instead of jumping back across it
        if before is not None:
            ra += 360 * round((before - ra) / 360)
        before = ra
        flat.append((ra, dec))
    if abs(flat[-1][0] - flat[0][0]) > 180:  # a ring all the way around the sky: close it over the north pole
        flat += [(flat[-1][0], 90), (flat[0][0], 90)]
    shape = Image.new("1", size, 0)
    draw = ImageDraw.Draw(shape)
    for shift in (-720, -360, 0, 360, 720):
        points = [((ra + shift) * 4, (90 - dec) * 4) for ra, dec in flat]
        if len(points) > 2 and max(p[0] for p in points) > 0 and min(p[0] for p in points) < size[0]:
            draw.polygon(points, fill=1)
    return shape


def spot(ground, places, key):
    """One viewpoint: its skyline, the names on it and, where there is one, the waterfall on the wall."""
    name, lat, lon, marks = SPOTS[key]
    to_degrees = Transformer.from_crs(32611, 4326, always_xy=True)

    def where(place):
        _, _, x, y = places[place]
        plon, plat = to_degrees.transform(x + 242500, y + 4150000)
        return plat, plon

    height, layers = skyline(ground, lat, lon)
    whole = layers.max(axis=0)
    labels = []
    for words, place in marks.items():
        plat, plon = where(place)
        az = math.degrees(math.atan2(math.radians(plon - lon) * math.cos(math.radians(lat)), math.radians(plat - lat))) % 360
        # the top of the mountain is the highest point of the skyline close to that direction
        near = [int(round(az / STEP) + k) % len(whole) for k in range(-10, 11)]
        top = max(near, key=lambda i: whole[i] - abs((i * STEP - az + 180) % 360 - 180) * 0.35)
        labels.append([words, round(top * STEP, 1), round(float(whole[top]), 1)])
    out = {
        "name": name, "lat": lat, "lon": lon, "feet": round(height * 3.28084),
        "layers": [packed(np.round(l * 100), "<i2") for l in layers], "marks": labels,
    }
    if key in FALLS:
        out["falls"] = fall(ground, lat, lon, *where(FALLS[key]))
    print(name, round(height * 3.28084), "feet; open sky", round(float(100 * (1 - np.sin(np.radians(np.maximum(whole, 0))).mean())), 1), "%")
    for l in labels + ([["falls", *out["falls"]]] if "falls" in out else []):
        print("  ", l)
    return out


def main(catalogs, tiles, out):
    ground = Ground(tiles)
    places = {p[0]: p for p in json.load(open(os.path.join(os.path.dirname(out) or ".", "d_places.json"), encoding="utf8"))}
    spots = {key: spot(ground, places, key) for key in SPOTS}
    data = {"stars": stars(catalogs), "figures": figures(catalogs), "mw": milky_way(catalogs), "spots": spots, "step": STEP}
    with open(out, "w", encoding="utf8") as f:
        json.dump(data, f, separators=(",", ":"), ensure_ascii=False)
    print(len(data["figures"]), "constellations,", data["stars"]["n"], "stars,", os.path.getsize(out), "bytes")


if __name__ == "__main__":
    main(*sys.argv[1:4])
