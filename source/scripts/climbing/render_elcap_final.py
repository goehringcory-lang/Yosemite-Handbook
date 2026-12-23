"""El Capitan from the south, drawn from the laser scan. Writes a picture with a clear sky and its measurements.

    python3 render_elcap.py elcap_dem.npy OUT.png OUT.json [east north direction]

The shape is measured. The light, the streaks and the trees are drawn.
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, uniform_filter

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "firefall"))
from camera import Camera, normals  # noqa: E402

X0, Y1, CELL = 266_200.0, 4_180_600.0, 1.5


class Ground:
    def __init__(self, z):
        z = np.where(np.isnan(z), np.nanmin(z), z).astype("f4")
        # the Valley floor is drawn from 5 m squares, so that it shows no small features
        coarse = uniform_filter(z, 4)
        low = z < 1235
        self.z = np.where(low, coarse, gaussian_filter(z, 1.0))

    def __call__(self, east, north):
        col = (np.asarray(east) - X0) / CELL - 0.5
        row = (Y1 - np.asarray(north)) / CELL - 0.5
        return map_coordinates(self.z, [row, col], order=1, mode="nearest")


def picture_of(ground, place, direction, box, scale):
    cam = Camera(ground, place, direction, *box, scale)
    pts = cam.look(far=3000)
    return cam, pts


def smooth_normals(ground, pts, sigma):
    """Normals from a smoothed copy of the ground, taken where each ray hit: no stripes on the cliff."""
    z = gaussian_filter(ground.z, sigma)
    gy, gx = np.gradient(z, CELL)
    col = (np.nan_to_num(pts[..., 0]) - X0) / CELL - 0.5
    row = (Y1 - np.nan_to_num(pts[..., 1])) / CELL - 0.5
    dx = map_coordinates(gx, [row, col], order=1, mode="nearest")
    dn = -map_coordinates(gy, [row, col], order=1, mode="nearest")
    n = np.dstack([-dx, -dn, np.ones_like(dx)])
    return n / np.linalg.norm(n, axis=2, keepdims=True)


def shade(ground, pts, cam, azimuth=235.0, altitude=38.0):
    seen = ~np.isnan(pts[..., 2])
    n = 0.55 * smooth_normals(ground, pts, 1.8) + 0.45 * smooth_normals(ground, pts, 0.0)
    n = np.where(seen[..., None], np.nan_to_num(n), 0)
    n = np.stack([gaussian_filter(n[..., k], (0.8, 0.8)) for k in range(3)], 2)
    n /= np.linalg.norm(n, axis=2, keepdims=True) + 1e-9
    a, b = math.radians(azimuth), math.radians(altitude)
    sun = np.array([math.sin(a) * math.cos(b), math.cos(a) * math.cos(b), math.sin(b)])
    main = np.clip(n @ sun, 0, 1)
    sky = np.clip(0.55 + 0.45 * n[..., 2], 0, 1)
    rng = np.random.default_rng(7)
    h, w = main.shape
    streaks = gaussian_filter(rng.normal(size=(h, w)), (26, 1.4)) * 26**0.5 * 2.2
    grain = gaussian_filter(rng.normal(size=(h, w)), 0.9)
    broad = gaussian_filter(rng.normal(size=(h, w)), 24) * 24 * 2.2
    steep = np.clip((0.55 - n[..., 2]) * 2.2, 0, 1)
    known = ~np.isnan(pts[..., 2])
    z = np.where(known, pts[..., 2], 0)
    lum = 0.30 + 0.62 * main**1.1 + 0.16 * sky
    mottle = gaussian_filter(rng.normal(size=(h, w)), (3, 5)) * 7
    ledges = gaussian_filter(rng.normal(size=(h, w)), (1.1, 9)) * 7
    lum += (0.012 * streaks - 0.004) * steep + 0.012 * grain + 0.028 * broad * steep + 0.012 * mottle * steep + 0.008 * ledges * steep
    # warm granite in the light, cool in the shade
    warm = np.array([232, 224, 209], "f4")
    cool = np.array([133, 140, 152], "f4")
    mix = np.clip((main - 0.05) * 1.4, 0, 1)[..., None]
    rgb = (cool * (1 - mix) + warm * mix) * np.clip(lum, 0.18, 1.05)[..., None]
    # forest: gentle ground below the wall
    gentle = np.clip((n[..., 2] - 0.62) * 5, 0, 1) * np.clip((1520 - z) / 80, 0, 1) * known
    crowns = gaussian_filter(rng.normal(size=(h, w)), (2.2, 1.1)) * 2.4
    crowns = np.clip(0.5 + crowns, 0, 1.4)
    forest = np.array([52, 74, 52], "f4") * (0.62 + 0.42 * crowns)[..., None]
    meadow = np.array([150, 150, 92], "f4") * (0.9 + 0.18 * grain)[..., None]
    floor = np.clip((1232 - z) / 6, 0, 1) * np.clip((n[..., 2] - 0.9) * 12, 0, 1)
    trees = gentle * (1 - floor * np.clip(1 - 2.2 * gaussian_filter(rng.normal(size=(h, w)), 6) * 6, 0, 1))
    rgb = rgb * (1 - trees[..., None]) + forest * trees[..., None]
    open_floor = floor * (1 - trees)
    rgb = rgb * (1 - open_floor[..., None]) + meadow * open_floor[..., None]
    # a little haze with distance
    away = np.hypot(pts[..., 0] - cam.place[0], pts[..., 1] - cam.place[1])
    haze = np.clip((np.nan_to_num(away) - 500) / 5200, 0, 0.3)[..., None]
    rgb = rgb * (1 - haze) + np.array([176, 196, 214], "f4") * haze
    alpha = np.where(known, 255, 0)
    out = np.dstack([np.clip(np.nan_to_num(rgb), 0, 255), alpha]).astype("u1")
    return out


def main():
    dem, out_png, out_json = sys.argv[1:4]
    east, north, direction = (float(v) for v in sys.argv[4:7]) if len(sys.argv) > 4 else (267_520, 4_177_980, 8.5)
    ground = Ground(np.load(dem))
    cam, pts = picture_of(ground, (east, north), direction, (-0.58, 0.58, -0.02, 0.84), 1000)
    img = shade(ground, pts, cam)
    Image.fromarray(img, "RGBA").save(out_png)
    np.save(Path(out_json).with_suffix(".npy"), pts)
    info = {"w": cam.width, "h": cam.height, "eye": cam.eye, "place": [east, north], "direction": direction}
    Path(out_json).write_text(json.dumps(info))
    print(info)


if __name__ == "__main__":
    main()
