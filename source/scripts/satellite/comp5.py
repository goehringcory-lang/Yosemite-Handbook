"""Step 8. Match the color of every summer to the middle of 2002 to 2010, using ground that did not change.

Reads q/*.npy. Writes norm5.npz, one five-band frame a year at 80 m.
"""

import numpy as np, glob, os, re, json
from collections import defaultdict
from scipy import ndimage as nd
from PIL import Image, ImageDraw

F = defaultdict(list)
for f in sorted(glob.glob("q/*.npy")):
    m = re.search(r"q/(\w+)_(\d{4})(\d{4})?\.npy", f)
    F[int(m[2])].append((m[1], m[3] or "", f))
# first-choice order from ls5.SC
import ls5

S2D = {2017: "0825", 2018: "0825", 2022: "0824", 2023: "0829", 2024: "0828", 2025: "0803", 2026: "0830"}
S2X = {2022: ["0814", "0903"], 2017: ["0920L"]}
A = {}
lab = {}


def load(f):
    return np.load(f).astype("f4")


order = {}
for y in F:
    if y in S2D:
        g = lambda d: f"q/S2_{y}{d}.npy" if os.path.exists(f"q/S2_{y}{d}.npy") else f"q/S2_{y}.npy"
        order[y] = [("S2", S2D[y], g(S2D[y]))] + [
            ("S2", d, g(d)) for d in S2X.get(y, []) if os.path.exists(f"q/S2_{y}{d}.npy") or d == "0903"
        ]
    else:
        o = []
        for d in ls5.SC[str(y)]:
            c = [x for x in F[y] if x[1] == d[5:].replace("-", "")]
            o += c[:1]
        order[y] = o
order[1993] = [x for x in order[1993] if x[1] != "0918"]
prim = {y: load(order[y][0][2]) for y in order}
yrs = sorted(prim)
ref = np.nanmedian(np.stack([prim[y] for y in range(2002, 2011)]), 0)
st = np.stack([prim[y] for y in yrs if 1988 <= y <= 2011 and y not in (1996, 1993, 1998, 2009)])
sd = (np.nanstd(st, 0) / np.maximum(np.nanmean(st, 0), 0.02)).max(0)
ok = (sd < np.nanpercentile(sd, 22)) & np.isfinite(ref).all(0)
print("stable", ok.sum())


def norm(x):
    o = np.zeros_like(x)
    c = []
    for i in range(5):
        a_, r = x[i][ok], ref[i][ok]
        m = np.isfinite(a_)
        a, b = np.polyfit(a_[m], r[m], 1)
        for _ in range(4):
            e = r[m] - (a * a_[m] + b)
            k = np.abs(e) < 2 * e.std()
            a, b = np.polyfit(a_[m][k], r[m][k], 1)
        o[i] = x[i] * a + b
        c.append((round(float(a), 2), round(float(b), 3)))
    return o, c


N = {y: norm(prim[y])[0] for y in yrs}
use = {}
for y in yrs:
    o = N[y]
    extra = [norm(load(f))[0] for _, _, f in order[y][1:]]
    i = yrs.index(y)
    nb = np.nanmedian(
        np.stack(
            [
                N[yrs[j]]
                for j in (max(0, i - 2), max(0, i - 1), min(len(yrs) - 1, i + 1), min(len(yrs) - 1, i + 2))
                if j != i
            ]
        ),
        0,
    )
    if extra:
        dev = lambda x: np.nan_to_num(np.abs(x[2:] - nb[2:]).max(0), nan=9)  # visible bands: cloud or shadow
        d0 = nd.uniform_filter(np.minimum(dev(o), 1), 3)
        best = o.copy()
        bd = d0.copy()
        for e in extra:
            de = nd.uniform_filter(np.minimum(dev(e), 1), 3)
            m = ((bd > 0.045) | np.isnan(best).any(0)) & (de < bd)
            m = nd.binary_dilation(m, iterations=2) & (np.isfinite(e).all(0))
            best = np.where(m[None], e, best)
            bd = np.where(m, de, bd)
        use[y] = round(float((best != o).any(0).mean()), 4)
        o = best
    hole = np.isnan(o).any(0)
    if hole.any():
        o = np.where(hole[None], nb, o)
        use[y] = (use.get(y), "filled", round(float(hole.mean()), 4))
    N[y] = o
print(use)
np.savez("norm5.npz", **{str(y): N[y] for y in yrs})
json.dump({y: [order[y][0][0], order[y][0][1]] for y in yrs}, open("dates.json", "w"))


def fc(a):
    lo = (0.01, 0.03, 0.035)
    hi = (0.30, 0.36, 0.20)
    return (np.stack([np.clip((a[i] - lo[i]) / (hi[i] - lo[i]), 0, 1) ** 0.8 for i in range(3)], -1) * 255).astype("u1")


def nc(a):
    lo = (0.022, 0.038, 0.062)
    hi = (0.27, 0.255, 0.255)
    return (np.stack([np.clip((a[2 + i] - lo[i]) / (hi[i] - lo[i]), 0, 1) ** 0.56 for i in range(3)], -1) * 255).astype(
        "u1"
    )


if __name__ == "__main__":
    for nm, fn in (("fc", fc), ("nc", nc)):
        S = Image.new("RGB", (11 * 180, 4 * 236))
        for n, y in enumerate(yrs):
            i = Image.fromarray(fn(N[y])).resize((178, 232), Image.LANCZOS)
            ImageDraw.Draw(i).text((4, 4), str(y), fill="yellow")
            S.paste(i, ((n % 11) * 180, (n // 11) * 236))
        S.save(f"/root/w/out/ls_{nm}.jpg", quality=85)
