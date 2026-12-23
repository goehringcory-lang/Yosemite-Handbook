"""Packs the Valley render for the browser.   python valley_pack.py IN_PREFIX OUT.json WIDTH QUALITY_COLOR QUALITY_LIGHT
sky: color and soft light, with the outline of the land as transparency. sun: the evening light alone. far: distance (upper
half) and closeness to the Valley floor, for the mist (lower half)."""
import base64, io, json, math, sys, warnings
import numpy as np, rasterio
from PIL import Image
from scipy import ndimage as N
warnings.filterwarnings('ignore')
src, out, W, q1, q2 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
read = lambda k: rasterio.open(f'{src}_{k}.png').read().astype('f4').transpose(1, 2, 0) / 65535
sun, sky, far = read('sun'), read('sky'), read('far')
land = sky[..., 3]
near = N.distance_transform_edt(land < .98, return_distances=False, return_indices=True)
fill = lambda a: a[near[0], near[1]]     # the colors go on beyond the outline, so that its edge stays clean
over = lambda a: np.where(land[..., None] > .02, a[..., :3] / np.maximum(land[..., None], .02), 0)
sky3, lum = fill(over(sky)), fill((over(sun) @ np.array([.3, .59, .11], 'f4'))[..., None])[..., 0]
d = fill(np.where(far[..., 3:] > .02, far[..., :1] / np.maximum(far[..., 3:], .02), 0))[..., 0]   # square root of km / 64
h, w = d.shape
f = .5 / math.tan(math.radians(37)); p = math.radians(-5)
u, v = np.meshgrid(((np.arange(w) + .5) / w - .5) / f, (.5 - (np.arange(h) + .5) / h) * .5 / f)
high = 1.7 + d * d * 64 * (math.sin(p) + v * math.cos(p)) / np.sqrt(1 + u * u + v * v)
low = np.exp(-np.clip(high - 1.205, 0, None) / .085) * np.clip((d * d * 64 - 1.) / 2.5, 0, 1)
print('light', np.percentile(lum[land > .5], [50, 99, 100]).round(3), 'soft', np.percentile(sky3[land > .5], [50, 99, 100]).round(3), 'km', (np.percentile(d[land > .5], [1, 50, 99])**2 * 64).round(1))
code = lambda a, top: (np.sqrt(np.clip(a / top, 0, 1)) * 255 + .5).astype('u1')
def pack(im, q, size, **o):
    if im.size != size:  # channel by channel, because Pillow drops the colors of transparent points
        im = Image.merge(im.mode, [c.resize(size, Image.LANCZOS) for c in im.split()]) if im.mode == 'RGBA' else im.resize(size, Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, **o); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
S = (W, W // 2)
rgba = np.dstack([code(sky3, .5), (land * 255 + .5).astype('u1')])
halves = np.concatenate([(d * 255 + .5).clip(0, 255), N.gaussian_filter(low, 1.2) * 255]).astype('u1')
o = {'sky': pack(Image.fromarray(rgba), q1, S, exact=True, alpha_quality=80), 'sun': pack(Image.fromarray(code(lum, .6)), q2, S), 'far': pack(Image.fromarray(halves), 60, (900, 900))}
json.dump(o, open(out, 'w'), separators=(',', ':')); print({k: len(v) // 1000 for k, v in o.items()}, 'KB')
