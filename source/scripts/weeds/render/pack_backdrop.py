"""Mix the pictures of backdrop.py into one summer evening, and put it into data/d_weedfield.json.

python pack_backdrop.py <start of the file names> <folder data> [a second look at the picture as .png]
"""

import base64
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

SIDE, TOP, FOOT = 1.25, 0.33, 0.04  # as in backdrop.py
START, OUT = sys.argv[1], Path(sys.argv[2])


def read(kind):
    """16-bit PNG, four channels, color times opacity."""
    import bpy

    im = bpy.data.images.load(f"{START}_{kind}.png")
    im.colorspace_settings.name = "Non-Color"
    im.alpha_mode = "CHANNEL_PACKED"
    w, h = im.size
    a = np.empty(w * h * 4, "f4")
    im.pixels.foreach_get(a)
    return a.reshape(h, w, 4)[::-1]


sun, sky, far = read("sun"), read("sky"), read("far")
h, w = sky.shape[:2]
land = sky[..., 3:]
solid = lambda a: np.where(a[..., 3:] > 0.02, a[..., :3] / np.maximum(a[..., 3:], 0.02), 0)
near = nd.distance_transform_edt(land[..., 0] < 0.98, return_distances=False, return_indices=True)
fill = lambda a: a[near[0], near[1]]  # the colors go on beyond the outline, so that its edge stays clean
sun, sky, km = fill(solid(sun)), fill(solid(sky)), fill(solid(far))[..., :1] ** 2 * 64
up = np.degrees(np.arctan(np.linspace(TOP, -FOOT, h)))[:, None, None]
side = np.linspace(-SIDE, SIDE, w)[None, :, None]

# evening: blue light from the sky, orange light from the sun on the highest walls
light = sky * np.array([0.40, 0.46, 0.62]) * 0.95 + sun * np.array([1.0, 0.47, 0.20]) * 2.3
height = km * 1000 * np.tan(np.radians(up))  # meters above the meadow
mist = 1 - np.exp(-km * (0.045 + 0.10 * np.exp(-np.clip(height, 0, None) / 160)))
light = light * (1 - mist) + np.array([0.215, 0.215, 0.285]) * mist

# the sky: rose above the eastern mountains, then blue, with thin clouds that still have the sun
r = np.random.default_rng(3)
k = np.clip((up - 4) / 17, 0, 1)
air = np.array([0.62, 0.40, 0.40]) * (1 - k) ** 1.5 + np.array([0.15, 0.225, 0.43]) * (1 - (1 - k) ** 1.5)
clouds = np.zeros((h, w))
for wide, tall, much in ((420, 9, 1.0), (170, 5, 0.7), (60, 2.6, 0.4), (22, 1.3, 0.22)):
    n = nd.gaussian_filter(r.standard_normal((h * 2, w)), (tall * h / 354, wide * w / 2560), mode="wrap")
    n = nd.rotate(n, -4, reshape=False, mode="wrap", order=1)[h // 2 : h // 2 + h]
    clouds += n / n.std() * much
clouds = np.clip((clouds - 0.7) / 2.4, 0, 1)[..., None] ** 1.2
air = air + clouds * (np.array([0.80, 0.46, 0.42]) - air) * 0.62
out = air * (1 - land) + light * land

out = np.clip(out, 0, None)
out = out * (1 + out / 2.6) / (1 + out)  # soft lights
out = np.clip(out * 1.18, 0, 1) ** (1 / 2.2)
picture = Image.fromarray((out * 255 + 0.5).astype("u1"))
if len(sys.argv) > 3:
    picture.save(sys.argv[3])
f = io.BytesIO()
picture.save(f, "WEBP", quality=78, method=6)
file = OUT / "d_weedfield.json"
data = json.loads(file.read_text())
data["back"] = {
    "p": "data:image/webp;base64," + base64.b64encode(f.getvalue()).decode(),
    "side": SIDE,
    "up": TOP,
    "down": FOOT,
}
file.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")))
print(picture.size, len(f.getvalue()), "bytes;", f"{file.stat().st_size:,}")
