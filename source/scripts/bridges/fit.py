"""Find the view (a homography) that lays an engineers' drawing over a photograph of the same bridge.

    python fit.py spec.json NAME ...

Adds the matrix "H" of each named bridge to spec.json: from a place on the drawing (sheet 2,400 pixels wide) to the place on the
photograph (long side 1,024 pixels). overlays.py uses it. What to match was read from the pictures by hand:
   points   [[x, y on the drawing], [x, y on the photograph], weight]
   lines    [[points along a line on the drawing], [points along the same line on the photograph], weight]
   xs, ys   [[x, y on the drawing], only x or only y on the photograph, weight]
   upright  [x, y1, y2, weight]: a line of the drawing that stays upright on the photograph
   about    the middle of the bridge on the drawing;  start  a rough guess: scale, and x and y of that middle on the photograph
   free     true where the drawing may turn in all directions; otherwise its upright lines stay upright
Prints how far, on average and at worst, the matched places miss each other, in pixels of the photograph.
"""

import json
import sys

import numpy as np
from scipy.optimize import least_squares

F = json.load(open(sys.argv[1]))
names = sys.argv[2:]


def app(h, p):
    if len(h) == 6:
        h = [h[0], 0, h[1], h[2], h[3], h[4], h[5], 0]  # upright lines of the drawing stay upright in the photo
    H = np.append(h, 1).reshape(3, 3)
    p = np.asarray(p, float)
    q = np.c_[p, np.ones(len(p))] @ H.T
    return q[:, :2] / q[:, 2:]


def seg(P, L):
    best = np.full(len(P), 1e9)
    for a, b in zip(L[:-1], L[1:]):
        d = b - a
        t = np.clip(((P - a) @ d) / max(d @ d, 1e-9), 0, 1)
        best = np.minimum(best, np.hypot(*(P - a - t[:, None] * d).T))
    return best


for n in names:
    s = F[n]
    pts = [p for p in s.get("points", [])]
    lines = s.get("lines", [])
    xs = s.get("xs", [])
    ys = s.get("ys", [])
    c = np.array(s["about"], float)  # work around a middle point, for numbers of like size
    D = lambda p: (np.asarray(p, float) - c) / 500

    def res(h):
        r = []
        for p in pts:
            e = app(h, D([p[0]]))[0] - np.array(p[1])
            r += list(e * (p[2] if len(p) > 2 else 1))
        for x, u, *w in xs:
            r.append((app(h, D([[x[0], x[1]]]))[0][0] - u) * (w[0] if w else 1))
        for y, v, *w in ys:
            r.append((app(h, D([[y[0], y[1]]]))[0][1] - v) * (w[0] if w else 1))
        for x, y1, y2, *w in s.get("upright", []):
            e = app(h, D([[x, y1], [x, y2]]))
            r.append((e[0][0] - e[1][0]) * (w[0] if w else 1))
        for l in lines:
            r += list(seg(np.asarray(l[1], float), app(h, D(l[0]))) * (l[2] if len(l) > 2 else 1))
        return np.array(r)

    a = s["start"]  # rough: scale, photo x, photo y of the middle point
    full = s.get("free", False)
    h0 = np.array([a[0] * 500, 0, a[1], 0, a[0] * 500, a[2], 0, 0] if full else [a[0] * 500, a[1], 0, a[0] * 500, a[2], 0], float)
    o = least_squares(
        res,
        h0,
        loss="soft_l1",
        f_scale=1.5,
        x_scale=np.array([100, 100, 100, 100, 100, 100, 0.1, 0.1] if full else [100, 100, 100, 100, 100, 0.1]),
        max_nfev=4000,
    )
    x = o.x if full else np.array([o.x[0], 0, o.x[1], o.x[2], o.x[3], o.x[4], o.x[5], 0])
    H = np.append(x, 1).reshape(3, 3) @ np.array([[1 / 500, 0, -c[0] / 500], [0, 1 / 500, -c[1] / 500], [0, 0, 1]])
    r = res(o.x)
    s["H"] = (H / H[2, 2]).tolist()
    print(n, "mean", round(float(np.abs(r).mean()), 2), "worst", np.sort(np.abs(r))[::-1][:6].round(1).tolist())
json.dump(F, open(sys.argv[1], "w"))
