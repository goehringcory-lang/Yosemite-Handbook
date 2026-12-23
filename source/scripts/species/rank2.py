"""Step 7. Sort the candidates by sharpness, light and color. Writes O.pkl and contact sheets."""

import pickle, os, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from concurrent.futures import ProcessPoolExecutor

C = pickle.load(open("C.pkl", "rb"))
L = [l.rstrip("\n").split("|") for l in open("names.txt") if l.strip()]


def sc(p):
    try:
        im = Image.open(f"c/{p}.jpg").convert("RGB")
    except Exception:
        return p, -9
    w, h = im.size
    s = min(w, h)
    im = im.crop(((w - s) // 2, int((h - s) * 0.45), (w - s) // 2 + s, int((h - s) * 0.45) + s)).resize(
        (240, 240), Image.LANCZOS
    )
    a = np.asarray(im, "f4")
    g = a.mean(2)
    lp = np.abs(nd.gaussian_laplace(g, 1.1))
    yy, xx = np.mgrid[0:240, 0:240]
    r = np.hypot(yy - 120, xx - 120)
    c = r < 62
    e = r > 112
    sc_ = np.percentile(lp[c], 85)
    se = np.percentile(lp[e], 85)
    cd = np.linalg.norm(a[c].mean(0) - a[e].mean(0))
    m = g.mean()
    blown = (g > 248).mean() + (g < 10).mean()
    return p, float(
        1.1 * np.log((sc_ + 0.4) / (se + 0.4))
        + cd / 45
        + 0.35 * np.log(sc_ + 0.4)
        - 1.5 * max(0, blown - 0.15)
        - abs(m - 120) / 160
    )


ids = list({p[0] for v in C.values() for p in v})


def sq(p, n):
    im = Image.open(f"c/{p}.jpg").convert("RGB")
    w, h = im.size
    s = min(w, h)
    return im.crop(((w - s) // 2, int((h - s) * 0.45), (w - s) // 2 + s, int((h - s) * 0.45) + s)).resize(
        (n, n), Image.LANCZOS
    )


if __name__ == "__main__":
    with ProcessPoolExecutor() as ex:
        R = dict(ex.map(sc, ids, chunksize=20))
    O = {l[1]: sorted(C[l[1]], key=lambda p: -R[p[0]]) for l in L}
    pickle.dump(O, open("O.pkl", "wb"))
    N = 36
    n = 118
    for k in range(0, len(L), N):
        s = Image.new("RGB", (2 * (8 * n + 8), 18 * (n + 2)), (20, 20, 20))
        d = ImageDraw.Draw(s)
        for i, l in enumerate(L[k : k + N]):
            x0 = (i % 2) * (8 * n + 8)
            y = (i // 2) * (n + 2)
            d.text((x0 + 3, y + 30), f"{k+i}", fill=(255, 255, 120))
            d.text((x0 + 3, y + 46), l[2][:18], fill=(255, 255, 120))
            d.text((x0 + 3, y + 60), l[2][18:36], fill=(255, 255, 120))
            for q, p in enumerate(O[l[1]][:7]):
                s.paste(sq(p[0], n - 2), (x0 + n + q * n, y))
        s.save(f"/root/w/out/cs{k//N}.jpg", quality=72)
