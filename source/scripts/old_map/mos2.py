"""Step 2. Even out the paper color of the sheets and save the map for the guide. Writes data/d_old.json."""

import re, numpy as np, io, base64, json

src = open("mos.py").read().split("M=np.full")[0].replace("float(sys.argv[1])", "20.0").replace("sys.argv[2]", "'x'")
exec(src)
TGT = np.array([245, 238, 219.0])
M = np.zeros((H, W, 3), "f4") + TGT.astype("f4")
for f, a, b, c, d in Q:
    with rasterio.open(f) as s:
        A = np.zeros((3, H, W), "u1")
        for i in range(3):
            reproject(rasterio.band(s, i + 1), A[i], dst_transform=T, dst_crs=C, resampling=Resampling.average)
    m = (LON >= a) & (LON < b) & (LAT >= c) & (LAT < d)
    P = np.moveaxis(A, 0, -1)[m].astype("f4")
    lum = P.sum(1)
    P[lum < 30] = np.nan
    pap = np.nanmedian(P[lum > np.nanpercentile(lum, 75)], 0)
    dark = np.nanpercentile(P, 0.4, axis=0)
    print(f, pap, dark)
    Q2 = (P - dark) / (pap - dark)
    Q2 = np.clip(Q2, 0, 1.06) ** 1.12
    M[m] = np.nan_to_num(28 + Q2 * (TGT - 28), nan=240)
M = np.clip(M, 0, 255).astype("u1")
Image.fromarray(M).save("m2.png")
for q in (30, 40, 50):
    b = io.BytesIO()
    Image.fromarray(M).save(b, "WEBP", quality=q, method=6)
    print(q, b.tell())
    if q == 40:
        json.dump(
            {"img": "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode(), "w": W, "h": H},
            open("/root/w/data/d_old.json", "w"),
        )
im = Image.fromarray(M)
s = Image.new("RGB", (1800, 1100))
s.paste(im.resize((840, 1098)), (0, 0))
s.paste(im.crop((300, 850, 1240, 1400)), (850, 0))
s.paste(im.crop((800, 2350, 1740, 2900)), (850, 550))
s.save("/root/w/out/old.jpg", quality=85)
