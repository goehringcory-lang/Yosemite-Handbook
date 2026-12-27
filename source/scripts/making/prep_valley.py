"""Yosemite Valley at every age, on one grid that is fine near the Valley and coarse far away. Writes data/valley.npz.

now      today's ground: laser scan (5 m) near the Valley, open terrain tiles (20 m) around it
upland   low hills with a broad river valley, before the canyon was cut
canyon   a V-shaped river canyon, before the ice
rock     solid rock under the sand and mud of today
last     the top of the last large glacier, about 20,000 years ago (0 where there was none)
The older shapes are drawings, not measurements. They were worked backward from today's heights, with ages and depths
from published studies."""

import base64, json, zlib
import numpy as np
from scipy.ndimage import distance_transform_edt, gaussian_filter, grey_closing, map_coordinates
from scipy.spatial import cKDTree
from relief import noise


def steps(parts):
    return np.concatenate([np.arange(a, b, s) for a, b, s in parts])


XS = steps([(18.6, 29.5, 0.012), (29.5, 36, 0.015), (36, 42, 0.025), (42, 54.8, 0.06)])
ZS = steps([(31.2, 44, 0.08), (44, 47.6, 0.03), (47.6, 54.4, 0.012), (54.4, 58, 0.03), (58, 65.8, 0.08)])
X0, X1, Z0, Z1, C = 14.0, 55.0, 31.0, 66.0, 0.08
put = lambda a, x0, z0, c, X, Z, k=1: map_coordinates(a, [(Z - z0) / c - 0.5, (X - x0) / c - 0.5], order=k, mode="nearest")
smooth = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))


def along(lines, step=0.003):
    """Points every 3 m along the lines, their corners rounded."""
    out = []
    for flat in lines:
        p = np.array(flat).reshape(-1, 2)
        for _ in range(2):
            p = np.concatenate(
                [p[:1], np.stack([0.75 * p[:-1] + 0.25 * p[1:], 0.25 * p[:-1] + 0.75 * p[1:]], 1).reshape(-1, 2), p[-1:]]
            )
        d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
        at = np.arange(0, d[-1], step)
        out.append(np.c_[np.interp(at, d, p[:, 0]), np.interp(at, d, p[:, 1])])
    return np.concatenate(out)


if __name__ == "__main__":
    around = np.load("data/around.npy")
    dtm = np.load("data/dtm5.npy")
    H = "../../data/"
    lines = json.load(open(H + "d_lines.json"))
    # --- everything on 80 m squares first
    gx, gz = np.meshgrid(np.arange(X0 + C / 2, X1, C), np.arange(Z0 + C / 2, Z1, C))
    now = put(gaussian_filter(around, 1.6), X0, Z0, 0.02, gx, gz)
    r = int(2.6 / C)
    disk = np.hypot(*np.mgrid[-r : r + 1, -r : r + 1]) <= r
    closed = grey_closing(now, footprint=disk, mode="nearest")
    upland = 0.8 * gaussian_filter(closed, 0.55 / C) + 0.2 * gaussian_filter(closed, 2.5 / C)

    def mask(names, c=C, shape=now.shape, x0=X0, z0=Z0):
        m = np.zeros(shape, bool)
        for n in names:
            for flat in lines[n]:
                p = np.array(flat).reshape(-1, 2)
                for a, b in zip(p[:-1], p[1:]):
                    k = max(2, int(np.hypot(*(b - a)) / (c / 3)))
                    i = ((np.linspace(a[0], b[0], k) - x0) / c).astype(int)
                    j = ((np.linspace(a[1], b[1], k) - z0) / c).astype(int)
                    ok = (i >= 0) & (j >= 0) & (i < shape[1]) & (j < shape[0])
                    m[j[ok], i[ok]] = True
        return m

    river = mask(["merced", "tenaya"])
    to_river = distance_transform_edt(~river) * C
    upland -= gaussian_filter(260 * np.exp(-((to_river / 1.6) ** 2)), 0.35 / C)
    depth = np.maximum(0, upland - now)
    inside = depth > 70
    to_rim = distance_transform_edt(inside) * C
    share = to_river / np.maximum(0.05, to_river + to_rim)
    near = distance_transform_edt(~river, return_distances=False, return_indices=True)
    bed = np.where(river, now, np.nan)[tuple(near)]
    bed = gaussian_filter(bed, 0.4 / C) + np.interp(gx, [22, 26, 31, 35, 40], [60, 160, 330, 260, 120])
    wall = bed + (upland - bed) * share**0.8
    canyon = np.where(inside, np.minimum(wall, upland), 0.5 * upland + 0.5 * gaussian_filter(now, 0.2 / C))
    canyon = gaussian_filter(np.maximum(canyon, now + 0.12 * depth), 0.09 / C)
    # --- the fine grid
    X, Z = np.meshgrid(XS, ZS)
    far = put(around, X0, Z0, 0.02, X, Z)
    edge = smooth(0.03, 0.5, np.minimum(np.minimum(X - 19, 42 - X), np.minimum(Z - 42, 58 - Z)))
    soft = gaussian_filter(np.where(np.isfinite(dtm), dtm, np.nanmean(dtm)), 0.9)
    fine = put(soft, 19, 42, 0.005, X, Z)
    H0 = far + (fine - far) * edge
    # the hole under the floor, on 20 m squares: up to 600 m deep, far from the walls
    c = 0.02
    hx, hz = np.meshgrid(np.arange(20 + c / 2, 36, c), np.arange(48 + c / 2, 55, c))
    n2 = put(gaussian_filter(soft, 4), 19, 42, 0.005, hx, hz)
    gy, gx2 = np.gradient(gaussian_filter(n2, 1.5), c * 1000)
    m2 = mask(["merced", "tenaya"], c, n2.shape, 20, 48)
    tr = distance_transform_edt(~m2) * c
    flat = (np.hypot(gx2, gy) < 0.085) & (n2 < 1262) & (np.hypot(hx - 28, hz - 51.3) < 7) & (tr < 0.95)
    from scipy.ndimage import binary_opening, binary_closing, binary_fill_holes

    flat = binary_fill_holes(binary_closing(binary_opening(flat, iterations=2), iterations=4))
    wallfar = distance_transform_edt(flat) * c
    deepest = np.interp(hx, [22.5, 25, 28, 30.5, 32.2, 33], [20, 200, 420, 600, 420, 60])
    hole = np.where(flat, gaussian_filter(deepest * np.clip(wallfar / 0.33, 0, 1) ** 0.55, 3), 0)
    hole_ = put(hole, 20, 48, c, X, Z)
    hole_[(X < 20.1) | (X > 35.9) | (Z < 48.1) | (Z > 54.9)] = 0
    # the last glacier, smoothed; its thickness comes from the handbook's own model on 120 m squares
    g = json.load(open(H + "d_grids.json"))
    ice = 6.0 * np.frombuffer(zlib.decompress(base64.b64decode(g["ice"])), "u1").reshape(675, 516)
    n3 = put(gaussian_filter(around, 2), X0, Z0, 0.02, *np.meshgrid(np.arange(0.06, 61.9, 0.12), np.arange(0.06, 81, 0.12)))
    top = np.where(ice > 3, n3 + ice, np.nan)
    ok = np.isfinite(top)
    w = gaussian_filter(ok.astype("f4"), 2.2)
    t2 = gaussian_filter(np.where(ok, top, 0), 2.2) / np.maximum(w, 1e-3)
    full = np.where(w > 0.03, t2, 0)
    near2 = distance_transform_edt(~(w > 0.03), return_distances=False, return_indices=True)
    full = full[tuple(near2)]
    out = distance_transform_edt(~ok) * 0.12
    last = put(full, 0, 0, 0.12, X, Z)
    gap = put(out, 0, 0, 0.12, X, Z)
    # fine roughness for the older shapes: a little of today's own ground, and invented knobs and gullies
    small = np.clip(H0 - put(gaussian_filter(np.where(np.isfinite(dtm), dtm, 1500), 42), 19, 42, 0.005, X, Z), -70, 70) * edge
    r_ = noise((1750, 2050), (46, 17, 6.5, 2.6), (1, 0.55, 0.30, 0.16), 9)
    knob = put(r_, X0, Z0, 0.02, X, Z)
    U, K = put(upland, X0, Z0, C, X, Z, 1), put(canyon, X0, Z0, C, X, Z, 1)
    dep = np.clip((U - H0) / 220, 0, 1)
    hills = 0.34 * small * (1 - dep) + knob * 13
    K2 = K + 0.30 * small * (1 - dep) + knob * (12 + 14 * dep)
    # rivers, distance along and beside the main one; colors
    fine = json.load(open("data/river.json"))
    rv = cKDTree(along(fine["merced"] + fine["tenaya"])).query(np.c_[X.ravel(), Z.ravel()])[0].reshape(X.shape)
    yc = distance_transform_edt(~mask(["ycreek"], 0.01, (1700, 3600), 19, 44)) * 0.01
    s2 = np.load("data/s2.npy").astype("f4")
    rgb = np.stack([put(b, 14, 31.01, 0.01, X, Z) for b in s2[:3]], -1) / 10000.0
    nir = put(s2[3], 14, 31.01, 0.01, X, Z) / 10000.0
    nd = (nir - rgb[..., 0]) / (nir + rgb[..., 0] + 1e-4)
    np.savez(
        "data/valley.npz",
        xs=XS,
        zs=ZS,
        now=H0.astype("f4"),
        upland=(U + hills).astype("f4"),
        canyon=K2.astype("f4"),
        rock=(H0 - hole_).astype("f4"),
        last=last.astype("f4"),
        gap=gap.astype("f4"),
        small=small.astype("f4"),
        knob=knob.astype("f4"),
        river=rv.astype("f4"),
        creek=put(yc, 19, 44, 0.01, X, Z).astype("f4"),
        rgb=rgb.astype("f4"),
        nd=nd.astype("f4"),
    )
    print("grid", X.shape, "now", H0.min(), H0.max(), "hole", hole_.max(), "last", last.max())
    i = int(np.searchsorted(XS, 28.45))
    print("at x 28.45: floor", [round(float(v)) for v in (H0[:, i].min(), hole_[:, i].max(), U[:, i].max(), K[:, i].min())])
