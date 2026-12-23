"""Step 4. Work out the depth in three stereo cards, for the moving view and the red and blue view. Writes stereo.json."""

import cv2, numpy as np, io, base64, json
from PIL import Image

F = 2200 / 1288
# left/right boxes in displayed coords (x0,y0,x1,y1); card offsets
C = {
    "cav": ("NMAAHC-2014_37_7_16_001", 0, (93, 20, 639, 594), (651, 22, 1197, 596)),
    "studio": ("NMAH-AHB2016q083563", 661, (110, 722, 646, 1246), (660, 726, 1206, 1250)),
    "nevada": ("SAAM-1994.91.248_1", 1336, (90, 1358, 634, 1926), (648, 1360, 1192, 1928)),
}
OUT = {}
for k, (n, oy, L, R) in C.items():
    im = cv2.imread(f"sm/{n}.jpg")
    s = im.shape[1] / 1288
    crop = lambda b: im[int((b[1] - oy) * s) : int((b[3] - oy) * s), int(b[0] * s) : int(b[2] * s)]
    a, b = crop(L), crop(R)
    h = min(a.shape[0], b.shape[0])
    w = min(a.shape[1], b.shape[1])
    a, b = a[:h, :w], b[:h, :w]
    ga, gb = [cv2.createCLAHE(3, (8, 8)).apply(cv2.cvtColor(q, cv2.COLOR_BGR2GRAY)) for q in (a, b)]
    sf = cv2.SIFT_create(6000)
    ka, da = sf.detectAndCompute(ga, None)
    kb, db = sf.detectAndCompute(gb, None)
    m = [p for p, q in cv2.BFMatcher().knnMatch(da, db, k=2) if p.distance < 0.7 * q.distance]
    pa = np.float32([ka[i.queryIdx].pt for i in m])
    pb = np.float32([kb[i.trainIdx].pt for i in m])
    ok = (abs(pa[:, 1] - pb[:, 1]) < 40) & (abs(pa[:, 0] - pb[:, 0]) < 120)
    pa, pb = pa[ok], pb[ok]
    # fit y_a = p0*xb + p1*yb + p2 robustly
    A = np.c_[pb, np.ones(len(pb))]
    w8 = np.ones(len(pb))
    for _ in range(12):
        c, *_ = np.linalg.lstsq(A * w8[:, None], pa[:, 1] * w8, rcond=None)
        r = pa[:, 1] - A @ c
        w8 = 1 / (1 + (r / 1.0) ** 2)
    dx = pa[:, 0] - pb[:, 0]
    good = abs(r) < 3
    med = np.median(dx[good])
    print(
        k,
        a.shape,
        len(pa),
        "inl",
        good.sum(),
        "y fit",
        c.round(4),
        "dx pct",
        np.percentile(dx[good], [2, 10, 50, 90, 98]).round(1),
    )
    # warp right: keep x (shift by median), correct y
    M = np.float32([[1, 0, med], [c[0], c[1], c[2]]])
    br = cv2.warpAffine(b, M, (w, h), borderMode=cv2.BORDER_REPLICATE)
    gbr = cv2.warpAffine(gb, M, (w, h), borderMode=cv2.BORDER_REPLICATE)
    lo, hi = np.percentile(dx[good] - med, [1, 99])
    nd = int(np.ceil((hi - lo + 24) / 16) * 16)
    mind = int(np.floor(lo - 12))

    def sg(l, r, md):
        S = cv2.StereoSGBM_create(
            minDisparity=md,
            numDisparities=nd,
            blockSize=7,
            P1=8 * 49,
            P2=48 * 49,
            disp12MaxDiff=2,
            uniquenessRatio=5,
            speckleWindowSize=250,
            speckleRange=2,
            mode=cv2.STEREO_SGBM_MODE_SGBM_3WAY,
        )
        return S.compute(l, r).astype("f4") / 16

    # x_left = x_right + disp -> StereoSGBM: left(x) matches right(x-d)
    d = sg(ga, gbr, mind)
    bad = d < mind + 0.01
    from scipy import ndimage as ndi

    dd = d.copy()
    dd[bad] = np.nan
    idx = ndi.distance_transform_edt(bad, return_distances=False, return_indices=True)
    f = d[tuple(idx)]

    from scipy.interpolate import griddata, NearestNDInterpolator

    P = pa[good]
    V = dx[good] - med
    gy, gx = np.mgrid[0:h:8, 0:w:8]
    # local median of features to drop bad matches
    from scipy.spatial import cKDTree

    T = cKDTree(P)
    nb = T.query(P, k=min(12, len(P)))[1]
    lm = np.median(V[nb], 1)
    k2 = abs(V - lm) < 6
    P, V = P[k2], V[k2]
    pr = griddata(P, V, (gx, gy), method="linear")
    nn = NearestNDInterpolator(P, V)(gx, gy)
    pr = np.where(np.isnan(pr), nn, pr)
    pr = cv2.resize(ndi.gaussian_filter(pr, 5).astype("f4"), (w, h))
    f = np.where(abs(f - pr) > 9, pr, f).astype("f4")
    f = cv2.medianBlur(f, 5)
    f = ndi.median_filter(f[::2, ::2], 21)
    f = cv2.resize(f, (w, h))
    f = cv2.bilateralFilter(f, 15, 3, 9)
    f = cv2.GaussianBlur(f, (0, 0), 2.2)
    p = np.percentile(f, [1, 99])
    print("disp range", p, "bad", bad.mean().round(3))
    n8 = np.clip((f - p[0]) / (p[1] - p[0]), 0, 1)
    H2 = 760
    W2 = int(w * H2 / h)
    ri = lambda q: cv2.resize(q, (W2, H2), interpolation=cv2.INTER_AREA)

    def enc(img, q):
        bb = io.BytesIO()
        Image.fromarray(img).save(bb, "WEBP", quality=q, method=6)
        return "data:image/webp;base64," + base64.b64encode(bb.getvalue()).decode()

    aa = cv2.cvtColor(ri(a), cv2.COLOR_BGR2RGB)
    bb_ = cv2.cvtColor(ri(br), cv2.COLOR_BGR2RGB)
    dp = (cv2.resize(n8, (W2 // 3, H2 // 3), interpolation=cv2.INTER_AREA) * 255).astype("u1")
    OUT[k] = dict(
        l=enc(aa, 72),
        r=enc(bb_, 72),
        d=enc(dp, 80),
        w=W2,
        h=H2,
        rng=float((p[1] - p[0]) * H2 / h),
        lo=float(p[0] * H2 / h),
    )
    print({q: len(v) // 1024 for q, v in OUT[k].items() if isinstance(v, str)}, OUT[k]["rng"], OUT[k]["lo"])
    cv2.imwrite(
        f"/root/w/out/d_{k}.jpg",
        np.hstack([ri(a), cv2.cvtColor(cv2.resize((n8 * 255).astype("u1"), (W2, H2)), cv2.COLOR_GRAY2BGR)]),
    )
json.dump(OUT, open("stereo.json", "w"))
