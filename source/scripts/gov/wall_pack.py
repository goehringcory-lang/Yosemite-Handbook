"""El Capitan as a laser saw it from the Valley floor: python wall_pack.py SCAN.laz OUT.json [WIDTH] [LOOK.png]
The scan: southeast face, May 4, 2022, 18:00, meters from the scanner, z up. Corbett, Collins and Helfrich (2025), U.S. Geological
Survey, https://doi.org/10.5066/P1YT5RK3 , thinned to one point in each cube of 0.62 m.
A scan from one place is a picture: for each direction it has one distance and one color. So it is stored as two pictures.
The trees and the meadow in front of the wall have no color in the scan. They are left out, and their outlines stay as gaps.
"""

import base64
import io
import json
import sys
import zlib

import laspy
import numpy as np
from PIL import Image
from scipy.interpolate import LinearNDInterpolator
from scipy.ndimage import binary_closing, distance_transform_edt, label, median_filter
from scipy.spatial import cKDTree

STEP = 0.03  # meters in one step of the distance
NEAR = 550  # meters: what stands closer is not the wall


def main(scan, out, width=1700, look=None):
    las = laspy.read(scan)
    p = np.column_stack([las.x, las.y, las.z]).astype("f8")
    c = np.column_stack([las.red, las.green, las.blue]).astype("f4") / 256
    r = np.linalg.norm(p, axis=1)
    keep = (r > NEAR) & (c.max(1) >= 4)
    print(len(p), "points,", int(keep.sum()), "of them with a color and more than", NEAR, "m away")
    p, c, r = p[keep], c[keep], r[keep]
    az, el = np.arctan2(p[:, 0], p[:, 1]), np.arcsin(p[:, 2] / r)
    a0, a1 = np.percentile(az, [0.02, 99.98])
    e0, e1 = np.percentile(el, [0.02, 99.98])
    step = (a1 - a0) / width
    w, h = int(width), int(np.ceil((e1 - e0) / step))
    u, v = (az - a0) / step, (e1 - el) / step
    print(w, "by", h, "directions, each", round(step * float(np.median(r)), 2), "m wide on the wall")
    i, j = np.meshgrid(np.arange(w) + 0.5, np.arange(h) + 0.5)
    at = np.column_stack([i.ravel(), j.ravel()])
    d, _ = cKDTree(np.column_stack([u, v])).query(at, distance_upper_bound=1.6, workers=-1)
    full = np.isfinite(d).reshape(h, w)
    full = binary_closing(np.pad(full, 6), iterations=3)[6:-6, 6:-6] | full
    part, k = label(full)
    size = np.bincount(part.ravel())
    size[0] = 0
    full = (size >= 0.004 * size.max())[part] & (part > 0)
    q = LinearNDInterpolator(np.column_stack([u, v]), np.column_stack([r, c]), fill_value=np.nan)(at[full.ravel()])
    far, rgb = np.full((h, w), np.nan), np.zeros((h, w, 3), "f4")
    far[full], rgb[full] = q[:, 0], q[:, 1:]
    full &= np.isfinite(far)
    near = distance_transform_edt(~full, return_distances=False, return_indices=True)
    far, rgb = far[tuple(near)], rgb[tuple(near)]
    calm = median_filter(far, 5)
    lone = np.abs(far - calm) > 5  # birds, ropes, dust and edges
    far = np.where(lone, calm, far)
    print(
        "directions with rock",
        round(100 * full.mean(), 1),
        "%, smoothed",
        round(100 * float(lone[full].mean()), 2),
        "%",
    )
    z = far * np.sin(e1 - (np.arange(h) + 0.5) * step)[:, None]
    print(
        "height above the scanner:",
        np.percentile(z[full], [0, 1, 50, 99, 100]).round(1),
        "m; the highest in feet",
        round(float(z[full].max()) * 3.28084),
    )
    cell = np.where(full, np.round(far / STEP), 0).astype("i4")
    if cell.max() > 65535:
        raise ValueError("too far")
    # each distance is written as the difference from the one to its left. A row starts with the start of the row above
    d = np.zeros((h, w), "i4")
    start = 0
    for j in range(h):
        k = np.nonzero(full[j])[0]
        if len(k):
            v = cell[j, k]
            d[j, k] = np.diff(v, prepend=start)
            start = v[0]
    d = (d + 32768) % 65536 - 32768
    zig = np.where(d >= 0, 2 * d, -2 * d - 1).astype("u2")
    pack = lambda b: base64.b64encode(zlib.compress(b, 9)).decode()
    # the camera of the scanner was set for a dim wall and the sun was out: bring the washed-out colors back
    tone = np.clip((rgb / 255 - 0.25) / 0.75, 0, 1) ** 1.25
    pic, small = io.BytesIO(), Image.fromarray((tone * 255).astype("u1"))
    small.save(pic, "WEBP", quality=72, method=6)
    if look:
        small.save(look)
    mid = (a0 + a1) / 2
    res = {
        "w": w,
        "h": h,
        "a": round(float(a0 - mid), 6),
        "top": round(float(e1), 6),
        "da": round(float(step), 8),
        "step": STEP,
        "turn": round(float(np.degrees(mid)), 2),
        "on": pack(np.packbits(full).tobytes()),
        # a file of its own on the website
        "d": "data:application/octet-stream;base64,"
        + pack((zig[full] & 255).astype("u1").tobytes() + (zig[full] >> 8).astype("u1").tobytes()),
        "img": "data:image/webp;base64," + base64.b64encode(pic.getvalue()).decode(),
        "n": int(full.sum()),
        "seen": int(len(p)),
    }
    json.dump(res, open(out, "w"), separators=(",", ":"))
    print({k: len(v) for k, v in res.items() if isinstance(v, str)}, int(full.sum()), "points")


if __name__ == "__main__":
    main(
        sys.argv[1],
        sys.argv[2],
        int(sys.argv[3]) if len(sys.argv) > 3 else 1700,
        sys.argv[4] if len(sys.argv) > 4 else None,
    )
