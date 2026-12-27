"""The land on top of the slice, for every age. Writes data/relief.npz.

arc    the volcanic range of 100 million years ago: ridges and valleys grown by a simple model of rivers cutting into rising
       land, with volcanoes on top. A drawing, not a measurement
worn   how rivers take that range down, in 25 steps, by the same model
low    the low hills before the tilt: today's ground with its canyons closed
now    today's ground, from the open terrain tiles
All on one grid of kilometers: XS across the range, YS into the picture. Heights in kilometers."""

import numpy as np
from numba import njit
from scipy.ndimage import gaussian_filter, grey_closing, map_coordinates, zoom


# the grid of the land: fine where the camera comes close
def steps(parts):
    return np.concatenate([np.arange(a, b, s) for a, b, s in parts])


XS = steps([(-20, 90, 1.0), (90, 110, 0.5), (110, 215, 0.6), (215, 292, 0.22), (292, 420.5, 0.6)]).astype("f4")
YS = steps([(-0.6, 12, 0.22), (12, 30, 0.36), (30, 70, 0.7), (70, 141, 1.1)]).astype("f4")
VOLCANOES = [  # x, y, radius, height above the plateau, when it starts and ends (million years ago)
    (231, 1.0, 10.5, 2.3, 188, 109),
    (244.5, 0.5, 11, 2.7, 148, 99),
    (260, 0, 13.5, 3.5, 97, 83),
    (236, 30, 12, 2.6, 184, 84),
    (262, 41, 14, 3.4, 180, 83),
    (243, 66, 12.5, 2.9, 176, 84),
    (267, 84, 14, 3.4, 181, 83),
    (240, 105, 12, 2.7, 178, 84),
    (264, 126, 14, 3.2, 174, 83),
    (285, 62, 10.5, 2.4, 166, 84),
    (282, 20, 9.5, 1.9, 168, 84),
    (222, 88, 9.5, 1.8, 171, 84),
]


def noise(shape, sizes, powers, seed):
    r = np.random.default_rng(seed)
    o = np.zeros(shape, "f8")
    for s, p in zip(sizes, powers):
        n = r.standard_normal((int(shape[0] / s) + 4, int(shape[1] / s) + 4))
        j, i = np.mgrid[0 : shape[0], 0 : shape[1]] / s + 1
        o += p * map_coordinates(n, [j, i], order=3)
    return o


@njit(cache=True)
def flow(h, dx):
    """For each square the lowest neighbor, and the order from the outlets up."""
    H, W = h.shape
    n = H * W
    rec = np.arange(n)
    dist = np.ones(n) * dx
    for j in range(H):
        for i in range(W):
            if i == 0 or i == W - 1:
                continue
            best = 0.0
            k = j * W + i
            for a in range(-1, 2):
                for b in range(-1, 2):
                    y = j + a
                    x = i + b
                    if (a or b) and 0 <= y < H and 0 <= x < W:
                        d = dx * (1.41421 if a and b else 1.0)
                        s = (h[j, i] - h[y, x]) / d
                        if s > best:
                            best = s
                            rec[k] = y * W + x
                            dist[k] = d
    return rec, dist


@njit(cache=True)
def cut(h, rec, dist, order, K, dt, m, dx):
    n = h.size
    A = np.ones(n) * dx * dx
    f = h.ravel()
    for q in range(n - 1, -1, -1):
        k = order[q]
        if rec[k] != k:
            A[rec[k]] += A[k]
    for q in range(n):
        k = order[q]
        if rec[k] != k:
            F = K.ravel()[k] * dt * A[k] ** m / dist[k]
            f[k] = (f[k] + F * f[rec[k]]) / (1 + F)
    return A


def fill(h):
    """Raise closed hollows a little, so that every drop finds its way out."""
    from skimage.morphology import reconstruction

    s = h.copy()
    s[:, 1:-1] = h.max() + 1
    return reconstruction(s, h, method="erosion") + np.random.default_rng(1).random(h.shape) * 1e-4


def erode(h, K, dt, steps, uplift=0.0, m=0.45, dx=0.5, soft=0.35, keep=None):
    out = []
    for i in range(steps):
        h = h + (uplift * dt if np.isscalar(uplift) else uplift * dt)
        g = fill(h)
        rec, dist = flow(g, dx)
        order = np.argsort(g.ravel(), kind="stable")
        A = cut(g, rec, dist, order, K, dt, m, dx)
        h = gaussian_filter(g, soft)
        if keep and (i + 1) in keep:
            out.append(h.astype("f4"))
    return h, out


if __name__ == "__main__":
    import time

    t0 = time.time()
    dx = 0.5
    gx = np.arange(150, 421, dx)
    gy = np.arange(-6, 147, dx)
    X, Y = np.meshgrid(gx, gy)
    sh = X.shape
    S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
    rock = np.exp(0.55 * noise(sh, (40, 14, 6), (1, 0.6, 0.35), 5))
    # the range: rising land, cut by rivers, highest near the line of volcanoes
    rise = (
        S(196, 243, X + 5 * noise(sh, (60,), (1,), 8))
        * (1 - 0.55 * S(290, 360, X))
        * (0.75 + 0.25 * noise(sh, (50, 22), (0.7, 0.5), 9))
    )
    h = 0.05 + 0.02 * noise(sh, (18, 7), (1, 0.6), 3) + 0.25 * rise
    h, _ = erode(h, 0.085 * rock, 1.0, 70, uplift=0.045 * np.clip(rise, 0, 2), soft=0.22)
    print("range", h.max(), time.time() - t0)
    h = h * 0.42
    arc = h.copy()
    cones = np.zeros(sh)
    each = []
    for q, (a, b, r, z, *_t) in enumerate(VOLCANOES):
        d = np.hypot(X - a, Y - b)
        g = np.arctan2(Y - b, X - a)
        u = np.clip(d / (r * (1 + 0.10 * np.sin(3 * g + q) + 0.06 * np.sin(7 * g + 2 * q))), 0, 1)
        gully = (
            1
            - 0.13
            * np.abs(np.sin(g * (9 + q % 3) + 2.2 * noise(sh, (10,), (1,), 40 + q) * u))
            * np.sin(np.pi * np.clip(u, 0, 1)) ** 0.8
        )
        shape = z * ((1 - u) ** 1.55 * gully - 0.10 * np.exp(-((d / 0.9) ** 2)))
        each.append(np.maximum(shape, 0).astype("f4"))
    np.savez("data/arc_parts.npz", arc=arc.astype("f4"), cones=np.stack(each), gx=gx, gy=gy)
    full = arc + np.max(np.stack(each), 0)
    keep = [1, 2, 3, 4, 6, 8, 10, 13, 16, 20, 25, 30, 36, 43, 51, 60, 70, 82, 95, 110]
    end, worn = erode(full, 0.035 * rock, 1.0, 110, uplift=0.0045 * S(196, 243, X), keep=keep, soft=0.3)
    worn = np.stack([full.astype("f4")] + worn)
    print("worn", [round(float(w.max()), 2) for w in worn], time.time() - t0)
    q = np.load("data/sierra.npz")
    s = q["h"] / 1000.0
    sx, sy = q["xs"], q["ys"]  # .25 km squares
    now = map_coordinates(s, [(Y - sy[0]) / 0.25, (X - sx[0]) / 0.25], order=1, mode="nearest")
    r = 9
    disk = np.hypot(*np.mgrid[-r : r + 1, -r : r + 1]) <= r
    low = gaussian_filter(worn[-1], 1.0) * 0.8

    def put(a):
        return map_coordinates(
            a,
            [(np.repeat(YS[:, None], len(XS), 1) - gy[0]) / dx, (np.repeat(XS[None], len(YS), 0) - gx[0]) / dx],
            order=1,
            mode="nearest",
        ).astype("f4")

    fine = map_coordinates(
        s,
        [(np.repeat(YS[:, None], len(XS), 1) - sy[0]) / 0.25, (np.repeat(XS[None], len(YS), 0) - sx[0]) / 0.25],
        order=1,
        mode="nearest",
    ).astype("f4")
    np.savez(
        "data/relief.npz",
        xs=XS,
        ys=YS,
        arc=put(arc),
        cones=np.stack([put(c) for c in each]),
        worn=np.stack([put(w) for w in worn]),
        low=put(low),
        now=fine,
    )
    print("grid", len(XS), len(YS), len(XS) * len(YS), time.time() - t0)
    from PIL import Image

    def sh_(a):
        gy_, gx_ = np.gradient(a, dx)
        return (np.clip(0.55 + (-gx_ * 0.9 + gy_ * 0.6) * 1.1, 0, 1) * 255).astype("u1")[::-1]

    Image.fromarray(
        np.concatenate(
            [
                np.concatenate([sh_(arc), sh_(full)], 1),
                np.concatenate([sh_(worn[5]), sh_(worn[10])], 1),
                np.concatenate([sh_(worn[-1]), sh_(low)], 1),
            ]
        )
    ).save("out/relief.png")
