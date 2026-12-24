"""Height above the ground for a block of laser points, and what the block tells: python stand.py in.npz -> prints
and saves in.png (a slice seen from the side)."""

import sys, numpy as np
from scipy.interpolate import griddata
from scipy.ndimage import gaussian_filter, maximum_filter


def clean(a):
    "drop noise (classes 7 and 18) and lone points far from the rest"
    a = a[~np.isin(a[:, 3], [7, 18])]
    lo, hi = np.percentile(a[:, 2], [0.05, 99.95])
    return a[(a[:, 2] > lo - 25) & (a[:, 2] < hi + 25)]


def ground(a, c=1.0):
    x0, y0 = np.floor(a[:, 0].min()), np.floor(a[:, 1].min())
    W, H = int(np.ceil((a[:, 0].max() - x0) / c)) + 1, int(np.ceil((a[:, 1].max() - y0) / c)) + 1
    g = a[a[:, 3] == 2]
    i, j = ((g[:, 0] - x0) / c).astype(int), ((g[:, 1] - y0) / c).astype(int)
    s, n = np.zeros((H, W)), np.zeros((H, W))
    np.add.at(s, (j, i), g[:, 2])
    np.add.at(n, (j, i), 1)
    ok = n > 0
    jj, ii = np.mgrid[0:H, 0:W]
    z = griddata(np.stack([ii[ok], jj[ok]], 1), s[ok] / n[ok], (ii, jj), method="linear")
    q = np.isnan(z)
    if q.any():
        z[q] = griddata(np.stack([ii[ok], jj[ok]], 1), s[ok] / n[ok], (ii[q], jj[q]), method="nearest")
    return x0, y0, z


def above(a, G, c=1.0):
    x0, y0, z = G
    u, v = (a[:, 0] - x0) / c - 0.5, (a[:, 1] - y0) / c - 0.5
    i, j = np.clip(np.floor(u).astype(int), 0, z.shape[1] - 2), np.clip(np.floor(v).astype(int), 0, z.shape[0] - 2)
    fx, fy = np.clip(u - i, 0, 1), np.clip(v - j, 0, 1)
    return a[:, 2] - (
        (z[j, i] * (1 - fx) + z[j, i + 1] * fx) * (1 - fy) + (z[j + 1, i] * (1 - fx) + z[j + 1, i + 1] * fx) * fy
    )


def trees(a, h, c=0.5, low=3.0):
    "tops of trees: the highest point within a circle that grows with the height of the tree"
    x0, y0 = a[:, 0].min(), a[:, 1].min()
    W, H = int((a[:, 0].max() - x0) / c) + 1, int((a[:, 1].max() - y0) / c) + 1
    m = np.zeros((H, W))
    np.maximum.at(m, (((a[:, 1] - y0) / c).astype(int), ((a[:, 0] - x0) / c).astype(int)), h)
    s = gaussian_filter(m, 1.0)
    out = []
    for r, lo, hi in ((1.2, low, 10), (1.8, 10, 20), (2.4, 20, 35), (3.2, 35, 100)):
        k = int(np.ceil(r / c))
        yy, xx = np.mgrid[-k : k + 1, -k : k + 1]
        f = maximum_filter(s, footprint=xx**2 + yy**2 <= (r / c) ** 2)
        j, i = np.nonzero((s == f) & (s >= lo * 0.8) & (m >= lo) & (m < hi))
        out += [
            (x0 + (b + 0.5) * c, y0 + (q + 0.5) * c, m[max(0, q - 1) : q + 2, max(0, b - 1) : b + 2].max())
            for q, b in zip(j, i)
        ]
    out.sort(key=lambda t: -t[2])
    keep = []
    for t in out:
        if all((t[0] - k[0]) ** 2 + (t[1] - k[1]) ** 2 > max(1.2, 0.045 * k[2] + 1) ** 2 for k in keep):
            keep.append(t)
    return keep, m


if __name__ == "__main__":
    from PIL import Image

    for f in sys.argv[1:]:
        a = clean(np.load(f)["a"])
        G = ground(a)
        h = above(a, G).clip(0)
        T, m = trees(a, h)
        A = np.ptp(a[:, 0]) * np.ptp(a[:, 1])
        first = a[:, 5] == 1
        print(
            f.split("/")[-1],
            f"{len(a):,} points",
            "ground %.0f to %.0f m" % (G[2].min(), G[2].max()),
            "tallest %.1f m" % h.max(),
            "trees over 3 m: %d (%.0f per acre)" % (len(T), len(T) / A * 4046.86),
            "cover above 2 m: %.0f%%" % (100 * (h[first] > 2).mean()),
            "pulses reaching ground %.0f%%" % (100 * ((h < 0.5) & (a[:, 5] == a[:, 6])).sum() / first.sum()),
        )
        # side view of 24 m
        y = a[:, 1]
        mid = (y.min() + y.max()) / 2
        s = abs(y - mid) < 14
        S = 10
        W, Hh = int(np.ptp(a[:, 0]) * S) + 1, 620
        zz = a[s, 2]
        b = zz.min()
        im = np.zeros((int((zz.max() - b) * S) + 20, W, 3), "f4")
        col = np.stack([0.25 + h[s] / 60, 0.55 + h[s] / 90, 0.35 + 0.0 * h[s]], 1)
        col[h[s] < 0.4] = (0.7, 0.5, 0.35)
        ii = ((a[s, 0] - a[:, 0].min()) * S).astype(int).clip(0, W - 1)
        jj = (im.shape[0] - 8 - (zz - b) * S).astype(int).clip(0, im.shape[0] - 1)
        for q in range(3):
            np.add.at(im[..., q], (jj, ii), col[:, q] * 0.55)
        Image.fromarray((np.clip(im, 0, 1) * 255).astype("u1")).save(f.replace(".npz", ".png"))
