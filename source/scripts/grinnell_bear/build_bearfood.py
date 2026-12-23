"""Make data/d_bearfood.json for the Bear page's "where bear food grows" map.

Usage: python build_bearfood.py D_TREES_JSON DEM_30M_TIF OUT_JSON

D_TREES_JSON  forest_section/data/d_trees.json: the park's 1997 vegetation map as one byte a cell
              (40 m, UTM 11N, 1550 by 2025, upper left 242500 E 4231000 N, 0 outside the park).
DEM_30M_TIF   data_geo/elevation/YOSE_3DEP_30m_elev_m_float32.tif (USGS 3DEP, NAD83 degrees).

Output cells are 80 m (775 by 1013), one byte of flags:
  1 plants of any kind   2 meadow or grass   4 brush and willows   8 an oak leads
  16 ponderosa pine below 6,000 feet (black oak often grows there)
A cell below 2,000 or above 9,000 feet, outside the park, or with no plants is 0.
"""
import base64, json, sys, zlib
import numpy as np
from PIL import Image
from pyproj import Transformer
from scipy import ndimage

trees_path, dem_path, out_path = sys.argv[1:4]
Image.MAX_IMAGE_PIXELS = None

W40, H40, E0, N0, C40 = 1550, 2025, 242500, 4231000, 40
m = np.frombuffer(zlib.decompress(base64.b64decode(json.load(open(trees_path))['map'])), np.uint8)
assert m.size == W40 * H40, m.size
m = m.reshape(H40, W40)
m = np.pad(m, ((0, 2 * 1013 - H40), (0, 2 * 775 - W40)))
H, W = m.shape[0] // 2, m.shape[1] // 2

def count(mask):
    """how many of the four 40 m cells inside each 80 m cell are set"""
    return mask.reshape(H, 2, W, 2).sum(axis=(1, 3))

veg = np.isin(m, list(range(1, 30)) + [42, 43, 44])
meadow = m == 42
brush = m == 43
oak = np.isin(m, [1, 2, 3, 8, 10])  # interior live, blue, valley, canyon live and black oak
pine = m == 11  # ponderosa

# elevation at the middle of each 80 m cell
im = Image.open(dem_path)
sx, sy, _ = im.tag_v2[33550]
_, _, _, lon0, lat0, _ = im.tag_v2[33922]
dem = np.asarray(im, dtype=np.float32)
cx = E0 + (np.arange(W) + 0.5) * 2 * C40
cy = N0 - (np.arange(H) + 0.5) * 2 * C40
X, Y = np.meshgrid(cx, cy)
lon, lat = Transformer.from_crs(26911, 4269, always_xy=True).transform(X, Y)
col = (lon - lon0) / sx - 0.5
row = (lat0 - lat) / sy - 0.5
feet = ndimage.map_coordinates(dem, [row, col], order=1, mode='constant', cval=np.nan) * 3.28084

flags = np.zeros((H, W), np.uint8)
flags |= (count(veg) >= 2).astype(np.uint8)
flags |= (count(meadow) >= 1).astype(np.uint8) << 1  # meadows are small: one 40 m cell is enough
flags |= (count(brush) >= 2).astype(np.uint8) << 2
flags |= (count(oak) >= 2).astype(np.uint8) << 3
flags |= ((count(pine) >= 2) & (feet < 6000)).astype(np.uint8) << 4
flags[(flags & 2) > 0] |= 1
band = (feet >= 2000) & (feet <= 9000)
flags[~band] = 0

raw = flags.tobytes()
out = {'w': W, 'h': H, 'c': base64.b64encode(zlib.compress(raw, 9)).decode()}
json.dump(out, open(out_path, 'w'), separators=(',', ':'))

park = count(m > 0) >= 2
area = 0.0064  # square km in one 80 m cell
print('grid', W, H, 'file kB', round(len(out['c']) / 1024))
print('park km2', round(park.sum() * area), 'of it between 2,000 and 9,000 ft with plants', round((flags > 0).sum() * area))
for name, bit in [('meadow', 2), ('brush', 4), ('oak', 8), ('pine low', 16)]:
    print(name, 'km2', round(((flags & bit) > 0).sum() * area, 1))
print('cells with no elevation inside park', int((park & np.isnan(feet)).sum()))
