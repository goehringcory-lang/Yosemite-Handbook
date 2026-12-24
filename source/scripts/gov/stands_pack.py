"""Slices of real forests for the picture "stands": python stands_pack.py stands_plan.json OUT.json
The plan lists every forest: its name, its table of laser points (from stands_blocks.py, looked for beside the plan), the center,
and for the Grizzly Giant its place on the park's map and the direction in which the slice looks."""

import base64
import json
import sys
import zlib
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree

sys.path.insert(0, str(Path(__file__).resolve().parent))
from points import pack, thin  # noqa: E402
from stand import above, clean, ground, trees  # noqa: E402

WIDE, DEEP, CELL, LEVELS, GRID = 60.0, 45.0, 0.06, 11, 2.5
FT = 3.28084


def b64(a):
    return base64.b64encode(zlib.compress(a.tobytes(), 9)).decode()


def main(plan, out):
    result = []
    for s in json.load(open(plan)):
        a = clean(np.load(Path(plan).parent / s["file"])["a"])
        g = ground(a)
        h = above(a, g)
        e, n = s["center"]
        # uphill lies behind: the slope of the ground gives the direction, unless the plan names one
        gy, gx = np.gradient(g[2])
        up = np.arctan2(gy.mean(), gx.mean()) if s.get("look") is None else np.radians(90 - s["look"])
        ex, ey = np.array([np.sin(up), -np.cos(up)]), np.array([np.cos(up), np.sin(up)])
        d = a[:, :2] - (e, n)
        x, y = d @ ex + WIDE / 2, d @ ey + DEEP / 2
        inside = (x >= 0) & (x < WIDE) & (y >= 0) & (y < DEEP)
        corners = np.array([(u, v) for u in (-WIDE / 2, WIDE / 2) for v in (-DEEP / 2, DEEP / 2)]) @ np.stack(
            [ex, ey]
        ) + (e, n)
        out_by = max((a[:, :2].min(0) - corners.min(0)).max(), (corners.max(0) - a[:, :2].max(0)).max())
        if out_by > 1:
            print(f"{s['k']}: a corner of the slice lies {out_by:.0f} m outside of the points")
        x, y, z, h, a = x[inside], y[inside], a[inside, 2], h[inside], a[inside]
        # the ground as a grid
        W, D = int(WIDE / GRID) + 1, int(DEEP / GRID) + 1
        u, v = np.meshgrid(np.arange(W) * GRID, np.arange(D) * GRID)
        w = np.stack([(u - WIDE / 2).ravel(), (v - DEEP / 2).ravel()], 1) @ np.stack([ex, ey]) + (e, n)
        x0, y0, gz = g
        i, j = np.clip((w[:, 0] - x0 - 0.5), 0, gz.shape[1] - 1.001), np.clip(
            (w[:, 1] - y0 - 0.5), 0, gz.shape[0] - 1.001
        )
        ii, jj, fx, fy = i.astype(int), j.astype(int), i % 1, j % 1
        z0 = (gz[jj, ii] * (1 - fx) + gz[jj, ii + 1] * fx) * (1 - fy) + (
            gz[jj + 1, ii] * (1 - fx) + gz[jj + 1, ii + 1] * fx
        ) * fy
        base = z0.min() - 1
        first = a[:, 5] == 1
        T, _ = trees(np.stack([x, y, z], 1), h.clip(0))
        T = [t for t in T if t[2] >= 3]
        if "crown" in s:  # giant trees have several tops: those near the highest one belong to it
            keep = []
            for t in T:
                if not any(
                    k[2] > 55 and t[2] > 0.45 * k[2] and np.hypot(t[0] - k[0], t[1] - k[1]) < s["crown"] * k[2]
                    for k in keep
                ):
                    keep.append(t)
            T = keep
        if "star" in s:  # all high tops within the crown of the tree with a name are its own
            q = np.array(s["star"][:2]) - (e, n)
            far = [np.hypot(t[0] - q @ ex - WIDE / 2, t[1] - q @ ey - DEEP / 2) for t in T]
            star = int(np.argmin([d if t[2] > 20 else 1e9 for t, d in zip(T, far)]))
            T = [
                t
                for i, t in enumerate(T)
                if i == star or t[2] <= 20 or np.hypot(t[0] - T[star][0], t[1] - T[star][1]) > s["reach"]
            ]
        p = np.stack([x, y, z - base], 1)
        soil, crown = np.nonzero(h < 0.3)[0], np.nonzero(h >= 0.3)[0]
        rng = np.random.default_rng(5)
        soil, crown = rng.permutation(soil), rng.permutation(crown)
        fine = 0.12
        while True:
            c = crown[thin(p[crown], fine)]
            if len(c) <= s.get("most", 90000):
                break
            fine *= 1.06
        k = np.r_[soil[thin(p[soil], 0.5)], c]
        code, count = pack(p[k].clip(0), CELL, LEVELS)
        acres = WIDE * DEEP / 4046.86
        fact = {
            "ft": round(float(z0.mean()) * FT / 50) * 50,
            "tall": round(max(t[2] for t in T) * FT) if T else 0,
            "acre": round(sum(t[2] >= 3 for t in T) / acres),
            "floor": round(100 * float(((h < 0.5) & (a[:, 5] == a[:, 6])).sum() / first.sum())),
            "cover": round(100 * float((h[first] > 2).mean())),
        }
        tt = np.array([[t[0], t[1], t[2]] for t in T]).reshape(-1, 3)
        if "star" in s:  # a tree with a name: [east, north, name]
            q = np.array(s["star"][:2]) - (e, n)
            far = np.hypot(tt[:, 0] - q @ ex - WIDE / 2, tt[:, 1] - q @ ey - DEEP / 2)
            fact["star"] = [int(far.argmin()), s["star"][2]]
            print(f"{s['star'][2]}: {far.min():.1f} m beside its place on the map, {tt[far.argmin(), 2] * FT:.0f} feet")
        result.append(
            {
                "k": s["k"],
                "n": count,
                "p": "data:application/octet-stream;base64," + code,  # a file of its own on the website
                "g": b64(np.round((z0 - base) / 0.02).astype("<u2")),
                "t": b64(np.round(tt / [WIDE, DEEP, 100] * 65535).astype("<u2")),
                "m": len(T),
                **fact,
            }
        )
        print(
            f"{s['k']:12s} {len(a):7,} points, {count:6,} kept (crowns every {fine * 100:.0f} cm), {len(code) * 0.75 / count:.2f} bytes each, relief {np.ptp(z0):.0f} m, {fact}",
            flush=True,
        )
    json.dump(
        {"wide": WIDE, "deep": DEEP, "cell": CELL, "levels": LEVELS, "grid": GRID, "f": result},
        open(out, "w"),
        separators=(",", ":"),
    )
    print(f"{Path(out).stat().st_size / 1e6:.2f} MB")


if __name__ == "__main__":
    main(*sys.argv[1:3])
