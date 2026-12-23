#!/usr/bin/env python3
"""Make data/d_fire2.json, the extra numbers behind the Fire page.

Usage:  python3 -I build_fire2.py ATLAS.html APP_DATA_DIR OUT.json
  ATLAS.html    Yosemite_Fire_Ecology_Atlas.html (its data sits in `const D = {...}`)
  APP_DATA_DIR  working_files_v3/data (d_fire.json and d_grids.json are read)

Everything here is our own calculation from the park's fire records and vegetation maps.
Grid: 80 m cells in the handbook's map frame (UTM 11N, NAD83), 775 wide, 1013 high, north row first.
"""
import base64, collections, json, math, sys, zlib
import numpy as np
from PIL import Image, ImageDraw

atlas_path, data_dir, out_path = sys.argv[1:4]
html = open(atlas_path, encoding='utf-8').read()
start = html.index('const D = ') + len('const D = ')
D = json.JSONDecoder().raw_decode(html[start:])[0]
F = json.load(open(f'{data_dir}/d_fire.json'))
G = json.load(open(f'{data_dir}/d_grids.json'))

W, H, CELL = 775, 1013, 0.08  # km
E0, N0 = 242500.0, 4231000.0  # west edge, north edge of the handbook frame


def unpack(s, dtype=np.uint8):
    return np.frombuffer(zlib.decompress(base64.b64decode(s)), dtype=dtype)


def pack(a):
    return base64.b64encode(zlib.compress(a.tobytes(), 9)).decode()


# ---------------------------------------------------------------- park mask, 80 m
park40 = np.unpackbits(unpack(G['park']))[: 1550 * 2025].reshape(2025, 1550)
p = np.zeros((2026, 1550), np.uint8)
p[:2025] = park40
park80 = (p[0::2, 0::2] + p[1::2, 0::2] + p[0::2, 1::2] + p[1::2, 1::2]) >= 2
park80 = park80[:H, :W]

# ---------------------------------------------------------------- burned years per cell
# A ring point is in 20 m steps with y counted up from the south edge; 2025 rows of 40 m = 81 km.
years = collections.defaultdict(lambda: np.zeros((H, W), bool))
for year, name, kind, ha, rings, inside in F['f']:
    mask = None
    pts_all = []
    for r in rings:
        x, y = r[0], r[1]
        pts = [(x, y)]
        for i in range(2, len(r), 2):
            x += r[i]
            y += r[i + 1]
            pts.append((x, y))
        pts_all.append([(px * 0.02 / CELL, (81.0 - py * 0.02) / CELL) for px, py in pts])
    xs = [q[0] for r in pts_all for q in r]
    ys = [q[1] for r in pts_all for q in r]
    x0, x1 = max(0, int(min(xs)) - 1), min(W, int(max(xs)) + 2)
    y0, y1 = max(0, int(min(ys)) - 1), min(H, int(max(ys)) + 2)
    if x1 <= x0 or y1 <= y0:
        continue
    S = 4  # draw 4 times finer, then take cells that are at least half burned
    acc = np.zeros(((y1 - y0) * S, (x1 - x0) * S), bool)
    for r in pts_all:  # even-odd: a ring inside a ring is a hole
        im = Image.new('1', (acc.shape[1], acc.shape[0]), 0)
        ImageDraw.Draw(im).polygon([((q[0] - x0) * S, (q[1] - y0) * S) for q in r], fill=1)
        acc ^= np.array(im, dtype=bool)
    frac = acc.reshape(y1 - y0, S, x1 - x0, S).mean(axis=(1, 3))
    years[year][y0:y1, x0:x1] |= frac >= 0.5

count = np.zeros((H, W), np.uint8)
layers = []
for year in sorted(years):
    m = years[year]
    new = m & True
    for k in range(int(count.max()) + 1):
        if k == len(layers):
            layers.append(np.zeros((H, W), np.uint8))
        pick = new & (count == k)
        layers[k][pick] = year - 1929
    count[m] += 1
while layers and not layers[-1].any():
    layers.pop()
K = len(layers)
tb = np.stack(layers)

inpark = park80
n_park = inpark.sum()
once = (count[inpark] >= 1).mean() * 100
twice = (count[inpark] >= 2).mean() * 100
print('park cells', int(n_park), 'acres', round(n_park * CELL * CELL * 247.105))
print('burned at least once %.1f%%, twice %.1f%%, most times %d (in park %d), layers %d'
      % (once, twice, count.max(), count[inpark].max(), K))


# ---------------------------------------------------------------- UTM 11N <-> latitude, longitude (WGS84/NAD83)
A, FL = 6378137.0, 1 / 298.257223563
E2 = FL * (2 - FL)
EP2 = E2 / (1 - E2)
K0, LON0 = 0.9996, math.radians(-117)


def to_utm(lat, lon):
    lat, lon = np.radians(lat), np.radians(lon)
    n = A / np.sqrt(1 - E2 * np.sin(lat) ** 2)
    t = np.tan(lat) ** 2
    c = EP2 * np.cos(lat) ** 2
    a = np.cos(lat) * (lon - LON0)
    m = A * ((1 - E2 / 4 - 3 * E2 ** 2 / 64 - 5 * E2 ** 3 / 256) * lat
             - (3 * E2 / 8 + 3 * E2 ** 2 / 32 + 45 * E2 ** 3 / 1024) * np.sin(2 * lat)
             + (15 * E2 ** 2 / 256 + 45 * E2 ** 3 / 1024) * np.sin(4 * lat)
             - (35 * E2 ** 3 / 3072) * np.sin(6 * lat))
    east = K0 * n * (a + (1 - t + c) * a ** 3 / 6 + (5 - 18 * t + t ** 2 + 72 * c - 58 * EP2) * a ** 5 / 120) + 500000
    north = K0 * (m + n * np.tan(lat) * (a ** 2 / 2 + (5 - t + 9 * c + 4 * c ** 2) * a ** 4 / 24
                                          + (61 - 58 * t + t ** 2 + 600 * c - 330 * EP2) * a ** 6 / 720))
    return east, north


def to_ll(east, north):
    x = east - 500000
    m = north / K0
    mu = m / (A * (1 - E2 / 4 - 3 * E2 ** 2 / 64 - 5 * E2 ** 3 / 256))
    e1 = (1 - math.sqrt(1 - E2)) / (1 + math.sqrt(1 - E2))
    p1 = (mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * np.sin(2 * mu) + (21 * e1 ** 2 / 16 - 55 * e1 ** 4 / 32) * np.sin(4 * mu)
          + (151 * e1 ** 3 / 96) * np.sin(6 * mu) + (1097 * e1 ** 4 / 512) * np.sin(8 * mu))
    c1 = EP2 * np.cos(p1) ** 2
    t1 = np.tan(p1) ** 2
    n1 = A / np.sqrt(1 - E2 * np.sin(p1) ** 2)
    r1 = A * (1 - E2) / (1 - E2 * np.sin(p1) ** 2) ** 1.5
    d = x / (n1 * K0)
    lat = p1 - (n1 * np.tan(p1) / r1) * (d ** 2 / 2 - (5 + 3 * t1 + 10 * c1 - 4 * c1 ** 2 - 9 * EP2) * d ** 4 / 24
                                        + (61 + 90 * t1 + 298 * c1 + 45 * t1 ** 2 - 252 * EP2 - 3 * c1 ** 2) * d ** 6 / 720)
    lon = LON0 + (d - (1 + 2 * t1 + c1) * d ** 3 / 6 + (5 - 2 * c1 + 28 * t1 - 3 * c1 ** 2 + 8 * EP2 + 24 * t1 ** 2) * d ** 5 / 120) / np.cos(p1)
    return np.degrees(lat), np.degrees(lon)


# round trip and a known point: Half Dome is at km (34.23, 50.52) in the frame
hd = to_ll(E0 + 34230, N0 - 50520)
print('Half Dome check', np.round(hd, 4), '(true about 37.746, -119.533)')
assert abs(hd[0] - 37.746) < 0.01 and abs(hd[1] + 119.533) < 0.01

# ---------------------------------------------------------------- forest type, moved from the atlas grid
AW, AH = D['meta']['W'], D['meta']['H']
pfr = unpack(D['grid']['pfr']).reshape(AH, AW)
jj, ii = np.mgrid[0:H, 0:W]
lat, lon = to_ll(E0 + (ii + 0.5) * CELL * 1000, N0 - (jj + 0.5) * CELL * 1000)
mx = 6378137 * np.radians(lon)
my = 6378137 * np.log(np.tan(math.pi / 4 + np.radians(lat) / 2))
col = np.floor((mx - D['meta']['minx']) / D['meta']['cell']).astype(int)
row = np.floor((D['meta']['maxy'] - my) / D['meta']['cell']).astype(int)
ok = (col >= 0) & (col < AW) & (row >= 0) & (row < AH)
grid_pfr = np.zeros((H, W), np.uint8)
grid_pfr[ok] = pfr[row[ok], col[ok]]

# ---------------------------------------------------------------- forest types: before 1850 and since 1930
fr = {r['pfr']: r for r in D['frid']}
types = []
for t in D['pfr']:
    k = t['k']
    if k > 100:
        continue
    r = fr.get(k)
    types.append([k, t['n'], t['ref'], t['mn'], t['mx'],
                  r['rotation30'] if r else None, r['rotation72'] if r else None, r['rotation'] if r else None,
                  r['ha'] if r else None,
                  round(100 * r['cc3'] / r['ha'], 1) if r else None,
                  round(100 * r['cc2'] / r['ha'], 1) if r else None])

# ---------------------------------------------------------------- fire starts with a known cause, 1980 to 2019
ig = D['ign']
cause = {'L': 0, 'H': 1, 'P': 2}
lat_i = np.array(ig['lat'], float)
lon_i = np.array(ig['lon'], float)
ex, ny = to_utm(lat_i, lon_i)
import datetime as dt

starts = []
for i in range(len(ig['y'])):
    y, c = ig['y'][i], ig['c'][i]
    if not (1980 <= y <= 2019) or c not in cause:
        continue
    x, z = (ex[i] - E0) / 1000, (N0 - ny[i]) / 1000
    if not (0 <= x < 62 and 0 <= z < 81):
        continue
    doy = ig['doy'][i]
    month = (dt.date(2001, 1, 1) + dt.timedelta(doy - 1)).month if doy and doy > 0 else 0
    starts.append([int(round(x * 100)), int(round(z * 100)), cause[c], month, y,
                   int(round(ig['e'][i])) if ig['e'][i] is not None else 0,
                   int(round(ig['rd'][i])) if ig['rd'][i] is not None else -1])
cnt = collections.Counter(s[2] for s in starts)
print('starts 1980-2019', len(starts), 'lightning', cnt[0], 'human', cnt[1], 'prescribed', cnt[2])
for c, nm in [(0, 'lightning'), (1, 'human'), (2, 'prescribed')]:
    e = np.array([s[5] for s in starts if s[2] == c and s[5] > 0])
    rd = np.array([s[6] for s in starts if s[2] == c and s[6] >= 0])
    mo = collections.Counter(s[3] for s in starts if s[2] == c and s[3])
    print(nm, 'median elev ft', round(np.median(e) * 3.28084), 'median road m', np.median(rd), 'months', dict(sorted(mo.items())))
base = np.array(D['base_road'], float)
print('random burnable point, median road m', np.median(base), len(base))

# ---------------------------------------------------------------- snow and lightning fires, 1972 to 2019
ann = {r['y']: r for r in D['annual']}
snow = []
for y in range(1972, 2020):
    a = ann.get(y)
    if a and a.get('swe') is not None:
        n = sum(1 for s in starts if s[4] == y and s[2] == 0) if y >= 1980 else a.get('ign_L')
        snow.append([y, a['swe'], n, round(a.get('ha_ltg', 0) * 2.4711)])

# ---------------------------------------------------------------- does a fire hold the next one back?
# Chance that a spot burns in a year, by years since it last burned (yellow pine and mixed conifer,
# lightning fires and wildfires, 1974 to 2026). Buckets as in the atlas: 0-5, 6-10, 11-20, 21-40, over 40, never.
y0 = D['haz_y0']
raw = D['haz_nat']['Yellow pine & mixed conifer']
haz = {}
for key, drop in (('all', ()), ('no2013', (2013,))):
    out = []
    for b in map(str, range(6)):
        arr = raw[b]
        area = sum(v[0] for i, v in enumerate(arr) if y0 + i not in drop)
        burned = sum(v[1] for i, v in enumerate(arr) if y0 + i not in drop)
        out.append(round(100 * burned / area, 2) if area else None)
    haz[key] = out
print('reburn', haz)

# ---------------------------------------------------------------- random points for comparison, road distance
road_bins = [0, 100, 250, 500, 1000, 2000, 4000, 8000, 1e9]


def hist(values):
    h = np.histogram(values, bins=road_bins)[0]
    return [round(float(v) * 100 / max(1, len(values)), 1) for v in h]


out = {
    'w': W,
    'h': H,
    'cell': CELL,
    'k': K,
    'tb': pack(tb.astype(np.uint8)),
    'pfr': pack(grid_pfr.astype(np.uint8)),
    'types': types,
    'starts': starts,
    'randomRoad': hist(base),
    'snow': snow,
    'haz': haz,
    'hazYears': [y0, 2026],
}
json.dump(out, open(out_path, 'w'), separators=(',', ':'))
print('wrote', out_path, len(open(out_path).read()) // 1000, 'kB')
