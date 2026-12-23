"""Make d_fishfrog.json, the data of the fish and frogs map of The Yosemite Handbook.

Usage:
    python3 make_data.py GEO RECORDS BOUNDARY OUTPUT.json

    GEO       the project folder data_geo (USGS hydrography, 30 m elevation and place names)
    RECORDS   a folder with gbif_fish.csv and gbif_amphibia.csv (the local research library, Yosemite-DaDa/data_herps_fish)
    BOUNDARY  YOSE_BND_ParkBoundary.geojson (the local research library, Yosemite-DaDa/data_geo/raw/nps_arcgis)

Needs geopandas, pyogrio, shapely, rasterio, pandas, numpy and Pillow.

What goes in, and what never does:
  * Water: lakes, ponds, meadows, snow fields, rivers and streams of the park from the USGS National Hydrography
    Dataset, simplified to the map's 40 m squares.
  * Records: only the species named in RECORDED below (common animals and the trout). The rows of every other
    species, so of every protected or rare frog, toad and turtle, are dropped before anything else is done with them.
    A place is rounded to a 1 km square; nothing finer is stored. Beside the squares, only the lowest and highest
    height of each common species is kept (for 30 or more records, with the outermost 2 in 100 left off).
"""

import base64
import hashlib
import json
import sys
import zlib
from functools import lru_cache
from pathlib import Path

import geopandas as gpd
import numpy as np
import pandas as pd
import rasterio
from PIL import Image, ImageDraw
from shapely.geometry import LineString, MultiLineString, MultiPolygon, Point, Polygon

# Map coordinates of the handbook: km from 242.5 km east and 4231 km north in UTM zone 11, x east, z south.
EAST0, NORTH0 = 242_500, 4_231_000
PIX = 25  # overlay pixels in one km

# species key on the page -> names in GBIF. Fish places are moved to the nearest water inside their 1 km square.
RECORDED = {
    'treefrog': ['Pseudacris regilla', 'Pseudacris sierra'],
    'newt': ['Taricha sierrae', 'Taricha torosa'],
    'ensatina': ['Ensatina eschscholtzii'],
    'catoad': ['Anaxyrus boreas'],
    'arboreal': ['Aneides lugubris'],
    'hellhollow': ['Batrachoseps diabolicus'],
    'gregarious': ['Batrachoseps gregarius'],
    'rainbow': ['Oncorhynchus mykiss'],
    'sucker': ['Catostomus occidentalis'],
    'brook': ['Salvelinus fontinalis'],
    'brown': ['Salmo trutta'],
    'golden': ['Oncorhynchus aguabonita'],
    'cutthroat': ['Oncorhynchus clarkii', 'Oncorhynchus henshawi'],
}
FISH = {'rainbow', 'sucker', 'brook', 'brown', 'golden', 'cutthroat'}

# water types
LAKE, RESERVOIR, MEADOW, RIVER, CREEK, STREAM, SNOW = range(7)
# flags of a piece of water
NATIVE, DISPUTED, CANYON, PORTAL, VALLEY = 1, 2, 4, 8, 16

# places used to cut the native fish water (longitude, latitude)
HAPPY_ISLES_LON = -119.559  # Vernal Fall, just above, stopped fish on the Merced
WAWONA_EAST_LON = -119.625  # "within a mile or two east of Wawona" (Col. H. C. Benson, 1924)
HETCH_DAM_LON = -119.788
HETCH_HEAD_LON = -119.64
CANYON_LON = -119.71  # just above Arch Rock
PORTAL_LON = -119.745  # the western edge of the park by El Portal
VALLEY_AT = (-119.600, 37.737)
VALLEY_R = (6.8, 2.6)  # km, east-west and north-south
FALLS = [
    ('Vernal Fall', -119.546206, 37.728757),
    ('Yosemite Falls', -119.596555, 37.751314),
    ('Bridalveil Fall', -119.646833, 37.716594),
    ('Illilouette Fall', -119.561828, 37.713816),
    ('Wapama Falls', -119.765454, 37.966309),
]
VIEWS = {  # longitude, latitude, camera distance in km, compass direction, height angle
    'canyon': (-119.715, 37.690, 17, 215, 48),
    'valley': (-119.600, 37.738, 19, 225, 44),
    'hetch': (-119.720, 37.948, 24, 215, 50),
}


def km(lon, lat):
    """Longitude and latitude to the handbook's map coordinates."""
    g = gpd.GeoSeries(gpd.points_from_xy(np.atleast_1d(lon), np.atleast_1d(lat)), crs=4326).to_crs(32611)
    return (g.x.values - EAST0) / 1000, (NORTH0 - g.y.values) / 1000


@lru_cache(maxsize=1)
def valley_centre():
    (cx,), (cz,) = km(*VALLEY_AT)
    return float(cx), float(cz)


def in_valley(x, z):
    cx, cz = valley_centre()
    return ((x - cx) / VALLEY_R[0]) ** 2 + ((z - cz) / VALLEY_R[1]) ** 2 <= 1


def flags_of(name, ftype_name, lon, lat, x, z):
    f = 0
    if name == 'Merced River' and lon < HAPPY_ISLES_LON and lat < 37.77:
        f |= NATIVE
        if lon < CANYON_LON:
            f |= CANYON
        if lon < PORTAL_LON:
            f |= PORTAL
    elif name == 'South Fork Merced River' and lon < WAWONA_EAST_LON:
        f |= NATIVE
    elif name == 'Tuolumne River' and lon < HETCH_DAM_LON:
        f |= NATIVE
    elif name == 'Tuolumne River' and lon < HETCH_HEAD_LON:
        f |= DISPUTED
    elif name == 'Hetch Hetchy Reservoir':
        f |= DISPUTED
    if in_valley(x, z):
        f |= VALLEY
    return f


def pieces(geom):
    if isinstance(geom, (MultiLineString, MultiPolygon)):
        return list(geom.geoms)
    return [geom]


def pixels(coords):
    """UTM coordinates to whole overlay pixels, without repeats."""
    a = np.asarray(coords)[:, :2]
    p = np.column_stack([(a[:, 0] - EAST0) / 1000 * PIX, (NORTH0 - a[:, 1]) / 1000 * PIX])
    p = np.rint(p).astype(np.int32)
    keep = np.ones(len(p), bool)
    keep[1:] = np.any(p[1:] != p[:-1], axis=1)
    return p[keep]


def water(geo, park, dem):
    """Every piece of water as (type, flags, elevation in m, name, [rings or line]) in overlay pixels."""
    gpkg = geo / 'hydrography/YOSE_NHD_WBD_bbox.gpkg'
    region = park.buffer(2500)  # a little past the line, so rivers leave the park and El Portal is on the map
    out = []

    lakes = gpd.read_file(gpkg, layer='NHDWaterbody').to_crs(32611)
    lakes = lakes[lakes.ftype.isin([390, 436, 466, 378]) & lakes.intersects(park.buffer(300))]
    lakes = lakes[(lakes.ftype != 436) | (lakes.fcode == 43600)]  # leaves out treatment ponds
    lines = gpd.read_file(gpkg, layer='NHDFlowline').to_crs(32611)
    named = lines.gnis_name.notna()
    lines = lines[((lines.fcode == 46006) | (named & lines.fcode.isin([46000, 46003, 55800]))) & lines.intersects(region)]

    def height(points):
        ll = gpd.GeoSeries(points, crs=32611).to_crs(4269)
        v = np.array([s[0] for s in dem.sample(zip(ll.x, ll.y))])
        return ll.x.values, ll.y.values, v

    for frame, area in ((lakes, True), (lines, False)):
        frame = frame.reset_index(drop=True)
        mid = [g.representative_point() if area else g.interpolate(0.5, normalized=True) for g in frame.geometry]
        lon, lat, elev = height(mid)
        for i, row in frame.iterrows():
            name = row.gnis_name if isinstance(row.gnis_name, str) else ''
            if area:
                kind = {390: LAKE, 436: RESERVOIR, 466: MEADOW, 378: SNOW}[row.ftype]
            else:
                kind = RIVER if name.endswith('River') else CREEK if name else STREAM
            m = mid[i]
            flags = flags_of(name, kind, lon[i], lat[i], (m.x - EAST0) / 1000, (NORTH0 - m.y) / 1000)
            if kind not in (LAKE, RESERVOIR) and not (flags & NATIVE) and not park.buffer(300).intersects(m):
                continue  # past the park line only the native rivers go on
            g = row.geometry.simplify(45 if not area else 35, preserve_topology=True)
            for part in pieces(g):
                if area:
                    rings = [pixels(part.exterior.coords)]
                    rings += [pixels(r.coords) for r in part.interiors if Polygon(r).area > 8000]
                else:
                    rings = [pixels(part.coords)]
                rings = [r for r in rings if len(r)]
                if rings and (area or len(rings[0]) > 1):
                    out.append((kind, flags, int(round(max(0, elev[i]))), name, rings))
    return out


def pack(features):
    """The water as one block of 16-bit numbers: type, flags, elevation, name, number of rings,
    then for each ring its number of points, the first point and the steps to the next ones."""
    names = sorted({f[3] for f in features if f[3]})
    index = {n: i + 1 for i, n in enumerate(names)}
    out = []
    for kind, flags, elev, name, rings in sorted(features, key=lambda f: (f[0], f[2])):
        out += [kind, flags, elev, index.get(name, 0), len(rings)]
        for r in rings:
            d = np.vstack([r[:1], np.diff(r, axis=0)])
            out += [len(r), *d.ravel().tolist()]
    a = np.array(out, dtype=np.int16)
    return base64.b64encode(zlib.compress(a.tobytes(), 9)).decode(), [''] + names


def water_mask(features):
    """Where open water is, for moving a fish record onto it."""
    im = Image.new('L', (1700, 2100))
    d = ImageDraw.Draw(im)
    for kind, _, _, _, rings in features:
        if kind in (LAKE, RESERVOIR):
            d.polygon([tuple(p) for p in rings[0]] if len(rings[0]) > 2 else [tuple(rings[0][0])] * 3, fill=1)
        elif kind in (RIVER, CREEK, STREAM):
            d.line([tuple(p) for p in rings[0]], fill=1, width=2)
    return np.argwhere(np.array(im) == 1)[:, ::-1] / PIX  # x, z in km


def jitter(key, cell):
    h = hashlib.sha256(f'{key} {cell[0]} {cell[1]}'.encode()).digest()
    return (h[0] / 255 - 0.5) * 0.6, (h[1] / 255 - 0.5) * 0.6


def records(folder, park, wet, dem):
    """For each recorded species: the 1 km squares it was recorded in, with the number of records and the years,
    and the heights in feet between which it was recorded."""
    rows = pd.concat(
        [pd.read_csv(folder / f, low_memory=False, usecols=['species', 'decimalLatitude', 'decimalLongitude',
                                                              'coordinateUncertaintyInMeters', 'year'])
         for f in ('gbif_fish.csv', 'gbif_amphibia.csv')]
    )
    wanted = {name: key for key, names in RECORDED.items() for name in names}
    rows = rows[rows.species.isin(wanted)]  # everything else is dropped here
    rows = rows.dropna(subset=['decimalLatitude', 'decimalLongitude'])
    rows = rows[~(rows.coordinateUncertaintyInMeters > 2000)]
    pts = gpd.GeoDataFrame(rows, geometry=gpd.points_from_xy(rows.decimalLongitude, rows.decimalLatitude), crs=4326)
    pts = pts.to_crs(32611)
    pts = pts[pts.within(park)].copy()
    pts['key'] = pts.species.map(wanted)
    pts['x'] = (pts.geometry.x - EAST0) / 1000
    pts['z'] = (NORTH0 - pts.geometry.y) / 1000
    ll = pts.to_crs(4269)
    pts['ft'] = [s[0] * 3.28084 for s in dem.sample(zip(ll.geometry.x, ll.geometry.y))]
    out, heights = {}, {}
    for key in RECORDED:
        mine = pts[pts.key == key]
        squares = {}
        for x, z, year in zip(mine.x, mine.z, mine.year):
            squares.setdefault((int(x), int(z)), []).append(year)
        places = []
        for cell, years in sorted(squares.items()):
            cx, cz = cell[0] + 0.5, cell[1] + 0.5
            jx, jz = jitter(key, cell)
            px, pz = cx + jx, cz + jz
            if key in FISH:  # a fish dot belongs on water: the nearest water within the square
                near = wet[(np.abs(wet[:, 0] - cx) <= 0.5) & (np.abs(wet[:, 1] - cz) <= 0.5)]
                if len(near):
                    px, pz = near[np.argmin((near[:, 0] - px) ** 2 + (near[:, 1] - pz) ** 2)]
            years = [int(y) for y in years if not np.isnan(y)]
            places.append([round(float(px), 2), round(float(pz), 2), len(squares[cell]),
                           min(years) if years else 0, max(years) if years else 0])
        out[key] = places
        if len(mine):
            low, high = np.percentile(mine.ft, [2, 98] if len(mine) >= 30 else [0, 100])
            heights[key] = [int(round(low, -2)), int(round(high, -2))]
    return out, heights


def main(geo, record_folder, boundary, output):
    park = gpd.read_file(boundary).to_crs(32611).union_all()
    with rasterio.open(geo / 'elevation/YOSE_3DEP_30m_elev_m_float32.tif') as dem:
        features = water(geo, park, dem)
        dots, heights = records(record_folder, park, water_mask(features), dem)
    block, names = pack(features)
    falls = []
    for name, lon, lat in FALLS:
        (x,), (z,) = km(lon, lat)
        falls.append([name, round(float(x), 2), round(float(z), 2)])
    views = {}
    for key, (lon, lat, dist, az, up) in VIEWS.items():
        (x,), (z,) = km(lon, lat)
        views[key] = [round(float(x), 2), round(float(z), 2), dist, az, up]
    vx, vz = valley_centre()
    data = {
        'water': block,
        'names': names,
        'dots': dots,
        'heights': heights,
        'falls': falls,
        'views': views,
        'valley': [round(float(vx), 2), round(float(vz), 2), *VALLEY_R],
    }
    Path(output).write_text(json.dumps(data, separators=(',', ':')))
    kinds = np.bincount([f[0] for f in features], minlength=7)
    print('water pieces (lake, reservoir, meadow, river, creek, stream, snow):', kinds.tolist())
    print('squares with records:', {k: len(v) for k, v in dots.items()})
    print(f'{output}: {Path(output).stat().st_size / 1e3:.0f} KB')


if __name__ == '__main__':
    if len(sys.argv) != 5:
        sys.exit(__doc__)
    main(Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]), sys.argv[4])
