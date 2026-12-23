"""Step 9. The same color match at 50 m, then two sets of pictures: burns and snow, and natural color.

Reads q50/*.npy. Writes data/d_sat.json.
"""

import numpy as np, glob, os, re, json, io, base64
from collections import defaultdict
from scipy import ndimage as nd
from PIL import Image, ImageEnhance
import ls5

S2 = {
    2017: ["0825"],
    2018: ["0825"],
    2022: ["0824", "0814", "0903"],
    2023: ["0829"],
    2024: ["0828"],
    2025: ["0803"],
    2026: ["0830"],
}
order = {}
for y in list(map(int, ls5.SC)) + list(S2):
    if y in S2:
        order[y] = [("S2", d, f"q50/S2_{y}{d}.npy") for d in S2[y]]
    else:
        o = []
        for d in ls5.SC[str(y)]:
            if y == 1993 and d == "1993-09-18":
                continue
            o += [
                (os.path.basename(g)[:4], d[5:].replace("-", ""), g)
                for g in glob.glob(f"q50/L*_{d.replace('-','')}.npy")
            ][:1]
        order[y] = o
yrs = sorted(order)
load = lambda f: np.load(f).astype("f4")
prim = {y: load(order[y][0][2]) for y in yrs}
ref = np.nanmedian(np.stack([prim[y] for y in range(2003, 2010)]), 0)
st = np.stack([prim[y][:, ::2, ::2] for y in yrs if 1988 <= y <= 2011 and y not in (1996, 1993, 1998, 2009)])
sd = (np.nanstd(st, 0) / np.maximum(np.nanmean(st, 0), 0.02)).max(0)
ok = (sd < np.nanpercentile(sd, 22)) & np.isfinite(ref[:, ::2, ::2]).all(0)
del st


def norm(x):
    o = np.zeros_like(x)
    xs = x[:, ::2, ::2]
    rs = ref[:, ::2, ::2]
    for i in range(5):
        a_, r = xs[i][ok], rs[i][ok]
        m = np.isfinite(a_)
        a_, r = a_[m], r[m]
        a, b = np.polyfit(a_, r, 1)
        for _ in range(4):
            e = r - (a * a_ + b)
            k = np.abs(e) < 2 * e.std()
            a, b = np.polyfit(a_[k], r[k], 1)
        o[i] = x[i] * a + b
    return o


N = {y: norm(prim[y]) for y in yrs}
del prim
use = {}
for y in yrs:
    o = N[y]
    i = yrs.index(y)
    nb = np.nanmedian(
        np.stack(
            [
                N[yrs[j]]
                for j in sorted({max(0, i - 2), max(0, i - 1), min(len(yrs) - 1, i + 1), min(len(yrs) - 1, i + 2)})
                if j != i
            ]
        ),
        0,
    )
    if len(order[y]) > 1:
        dev = lambda x: nd.uniform_filter(np.minimum(np.nan_to_num(np.abs(x[2:] - nb[2:]).max(0), nan=9), 1), 5)
        bd = dev(o)
        best = o.copy()
        for _, _, f in order[y][1:]:
            e = norm(load(f))
            de = dev(e)
            m = ((bd > 0.045) | np.isnan(best).any(0)) & (de < bd)
            m = nd.binary_dilation(m, iterations=3) & np.isfinite(e).all(0)
            best = np.where(m[None], e, best)
            bd = np.where(m, de, bd)
        o = best
    h = np.isnan(o).any(0)
    if h.any():
        o = np.where(h[None], nb, o)
        use[y] = round(float(h.mean()), 4)
    N[y] = o
print("filled", use)
FL = ((0.01, 0.03, 0.035), (0.30, 0.36, 0.20))
NL = ((0.022, 0.038, 0.062), (0.27, 0.255, 0.255))
fc = lambda a: (
    np.stack([np.clip((a[i] - FL[0][i]) / (FL[1][i] - FL[0][i]), 0, 1) ** 0.8 for i in range(3)], -1) * 255
).astype("u1")
nc = lambda a: (
    np.stack([np.clip((a[2 + i] - NL[0][i]) / (NL[1][i] - NL[0][i]), 0, 1) ** 0.56 for i in range(3)], -1) * 255
).astype("u1")
enc = lambda im, q: (lambda b: (im.save(b, "WEBP", quality=q, method=6), b.getvalue())[1])(io.BytesIO())
u = lambda b: "data:image/webp;base64," + base64.b64encode(b).decode()
out = {"years": yrs, "dates": [(order[y][0][0], order[y][0][1]) for y in yrs]}
for nm, fn in (("f", fc), ("n", nc)):
    A = np.stack(
        [
            fn(N[y]) if nm == "f" else np.asarray(ImageEnhance.Color(Image.fromarray(fn(N[y]))).enhance(1.35))
            for y in yrs
        ]
    )
    b = enc(Image.fromarray(np.median(A, 0).astype("u1")), 72)
    base = np.asarray(Image.open(io.BytesIO(b)).convert("RGB")).astype("i2")
    fr = []
    for a in A:
        fr.append(enc(Image.fromarray(np.clip((a.astype("i2") - base) // 2 + 128, 0, 255).astype("u1")), 46))
    print(nm, A.shape, len(b), sum(map(len, fr)), [len(f) // 1000 for f in fr])
    out[nm] = {"b": u(b), "d": [u(f) for f in fr]}
    np.save(f"A_{nm}.npy", A)
json.dump(out, open("/root/w/data/d_sat.json", "w"))
print(os.path.getsize("/root/w/data/d_sat.json") / 1e6)
