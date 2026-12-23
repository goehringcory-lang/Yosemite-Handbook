"""Side view for "Grinnell's slice across the Sierra" (Mammals page).

Usage: python build_grinnell.py fetch TILE_DIR          (downloads AWS Terrain Tiles, zoom 11)
       python build_grinnell.py build TILE_DIR PARK_GEOJSON slice_data.js

PARK_GEOJSON  data_geo/boundaries/YOSE_park_and_wilderness_boundary.geojson (for the little map).

The line runs from Snelling up the old Coulterville Road to Yosemite Valley, up to Tuolumne
Meadows, over Tioga Pass and down Lee Vining Canyon to Mono Lake. Station dots are Grinnell-era sites from Table S1 of
Moritz and others 2008 (supporting material), with that table's elevations; their places are
from GNIS. Only sites with a sure GNIS place are drawn.
"""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage

Z = 11
N = 2 ** Z
FT = 3.28084
LINE = [  # name on the picture (or ''), lon, lat
    ('Snelling', -120.4374, 37.5191),
    ('Coulterville', -120.1980, 37.7105),
    ('', -120.0330, 37.7460),  # Bower Cave, on the old Coulterville Road
    ('', -119.8860, 37.7770),  # Hazel Green
    ('Crane Flat', -119.8000, 37.7540),
    ('', -119.7200, 37.7420),
    ('Yosemite Valley', -119.5900, 37.7420),
    ('', -119.5654, 37.8058),  # Porcupine Flat
    ('', -119.4606, 37.8313),  # Tenaya Lake
    ('Tuolumne Meadows', -119.3700, 37.8745),
    ('', -119.3000, 37.8820),  # along the Tioga Road
    ('', -119.2680, 37.8950),
    ('Tioga Pass', -119.2579, 37.9110),
    ('', -119.2500, 37.9300),  # Tioga Lake
    ('', -119.2450, 37.9380),
    ('', -119.2150, 37.9450),  # down the floor of Lee Vining Canyon
    ('', -119.1850, 37.9370),
    ('', -119.1550, 37.9285),
    ('', -119.1350, 37.9400),
    ('', -119.1218, 37.9574),  # Lee Vining
    ('Mono Lake', -119.0600, 37.9950),
]
# name, metres (Table S1), lon, lat (GNIS)
ST = [
    ('La Grange', 57, -120.4635, 37.6635),
    ('Coulterville', 500, -120.1980, 37.7105),
    ('El Portal', 593, -119.7841, 37.6747),
    ('Yosemite Valley (Happy Isles)', 1285, -119.5591, 37.7299),
    ('Cascade Creek', 1444, -119.7121, 37.7219),
    ('Merced Grove', 1679, -119.8371, 37.7494),
    ('Aspen Valley', 1946, -119.7713, 37.8274),
    ('Crane Flat', 1956, -119.8455, 37.7638),
    ('Mono Meadow', 2176, -119.5827, 37.6755),
    ('Mono Mills', 2244, -118.9593, 37.8874),
    ('Merced Lake', 2266, -119.4132, 37.7383),
    ('Indian Canyon', 2357, -119.5835, 37.7504),
    ('Glen Aulin', 2455, -119.4246, 37.9116),
    ('Gem Lake', 2824, -119.1516, 37.7516),
    ('Mount Hoffmann', 3137, -119.5106, 37.8467),
    ('Lyell Canyon', 3275, -119.3069, 37.8683),
]


def thin(p, tol):
    """Douglas-Peucker on a list of [lon, lat]."""
    if len(p) < 3:
        return p
    a, b = np.array(p[0]), np.array(p[-1])
    d = b - a
    n = np.linalg.norm(d)
    q = np.array(p[1:-1]) - a
    off = np.linalg.norm(q, axis=1) if n == 0 else np.abs(d[0] * q[:, 1] - d[1] * q[:, 0]) / n
    i = int(np.argmax(off))
    if off[i] <= tol:
        return [p[0], p[-1]]
    return thin(p[:i + 2], tol)[:-1] + thin(p[i + 1:], tol)


def park_outline(path):
    for f in json.load(open(path))['features']:
        if f['properties'].get('UNIT_NAME', f['properties'].get('NAME')) == 'Yosemite National Park' or f['properties'].get('NAME') == 'Yosemite National Park':
            polys = f['geometry']['coordinates']
            ring = max((poly[0] for poly in polys), key=len)
            ring = [c[:2] for c in ring]
            half = len(ring) // 2
            out = thin(ring[:half + 1], 0.004)[:-1] + thin(ring[half:], 0.004)
            return [[round(x, 3), round(y, 3)] for x, y in out]
    raise SystemExit('park outline not found')


def tile(lon, lat):
    x = (lon + 180) / 360 * N
    y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * N
    return x, y


def fetch(out):
    os.makedirs(out, exist_ok=True)
    x0, y0 = tile(-120.50, 38.08)
    x1, y1 = tile(-118.90, 37.45)
    for x in range(int(x0), int(x1) + 1):
        for y in range(int(y0), int(y1) + 1):
            f = f'{out}/{Z}_{x}_{y}.png'
            if not os.path.exists(f):
                subprocess.run(['curl', '-sS', '-f', '-m', '60', '-o', f,
                                f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png'], check=True)
    print('tiles', len(os.listdir(out)))


HEADER = """// Made by build_grinnell.py: the ground along one line from Snelling to Mono Lake (feet, every 0.5 km),
// some of Grinnell's stations (name, feet, km along the line, km off it, ground feet, lon, lat),
// and a thin outline of the park.
"""


def build(tdir, park_path, out_path):
    tiles = {}
    for name in os.listdir(tdir):
        z, x, y = name[:-4].split('_')
        a = np.asarray(Image.open(os.path.join(tdir, name)).convert('RGB'), dtype=np.float64)
        tiles[int(x), int(y)] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    xs = sorted({k[0] for k in tiles})
    ys = sorted({k[1] for k in tiles})
    mos = np.zeros((len(ys) * 256, len(xs) * 256))
    for (x, y), a in tiles.items():
        mos[(y - ys[0]) * 256:(y - ys[0] + 1) * 256, (x - xs[0]) * 256:(x - xs[0] + 1) * 256] = a

    def elev(lon, lat):
        x, y = tile(lon, lat)
        return float(ndimage.map_coordinates(mos, [[(y - ys[0]) * 256 - 0.5], [(x - xs[0]) * 256 - 0.5]], order=1)[0])

    # flat metres around 37.8 N are good enough for distances along the line
    k = math.cos(math.radians(37.8))
    xy = lambda lon, lat: np.array([lon * k * 111.32, lat * 110.98])
    pts = [xy(lon, lat) for _, lon, lat in LINE]
    seg = [float(np.linalg.norm(b - a)) for a, b in zip(pts, pts[1:])]
    cum = np.concatenate([[0], np.cumsum(seg)])
    total = cum[-1]

    step = 0.25  # km
    samples = []
    for d in np.arange(0, total + 1e-9, step):
        i = min(int(np.searchsorted(cum, d, side='right')) - 1, len(seg) - 1)
        t = (d - cum[i]) / seg[i]
        lon = LINE[i][1] + (LINE[i + 1][1] - LINE[i][1]) * t
        lat = LINE[i][2] + (LINE[i + 1][2] - LINE[i][2]) * t
        samples.append(elev(lon, lat) * FT)
    prof = ndimage.uniform_filter1d(np.array(samples), 3)
    # one value every 0.5 km is plenty for a picture about 900 pixels wide
    prof = [int(round(v)) for v in prof[::2]]

    def along(lon, lat):
        p = xy(lon, lat)
        best = None
        for i, (a, b) in enumerate(zip(pts, pts[1:])):
            t = float(np.clip(np.dot(p - a, b - a) / np.dot(b - a, b - a), 0, 1))
            off = float(np.linalg.norm(p - (a + t * (b - a))))
            if best is None or off < best[0]:
                best = (off, cum[i] + t * seg[i])
        return round(float(best[1]), 1), round(float(best[0]), 1)

    stations = []
    for name, m, lon, lat in ST:
        d, off = along(lon, lat)
        stations.append([name, int(round(m * FT / 10) * 10), d, off, int(round(elev(lon, lat) * FT))])
    places = [[n, round(float(cum[i]), 1), int(round(elev(lon, lat) * FT))] for i, (n, lon, lat) in enumerate(LINE) if n]
    crest = round(float(cum[[n for n, _, _ in LINE].index('Tioga Pass')]), 1)
    for s_, st in zip(stations, ST):
        s_.extend([round(st[2], 3), round(st[3], 3)])  # lon, lat for the little map
    out = {'km': round(float(total), 1), 'step': 0.5, 'h': prof, 'places': places, 'st': stations, 'crest': crest,
           'line': [[round(lon, 3), round(lat, 3)] for _, lon, lat in LINE], 'park': park_outline(park_path)}
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write(HEADER + 'export const SLICE = ' + json.dumps(out, separators=(',', ':')) + ';\n')
    print('km', out['km'], 'miles', round(out['km'] * 0.621371, 1), 'samples', len(prof), 'ft', min(prof), max(prof))
    for s in stations:
        print('  ', s)
    print('places', places)


if __name__ == '__main__':
    if sys.argv[1] == 'fetch':
        fetch(sys.argv[2])
    else:
        build(sys.argv[2], sys.argv[3], sys.argv[4])
