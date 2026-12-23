"""Step 3. Shade the bare ground, with extra contrast on the flat Valley floor. Writes t.json."""

import numpy as np, io, base64, json, zlib
from scipy import ndimage as nd
from PIL import Image

D = np.load("valley5.npy")
C = np.load("vchm5max.npy")
H, W = D.shape


# hillshade, several lights, with a little openness for the flat floor detail
def hs(d, c, az, al, z=1.3):
    gy, gx = np.gradient(d * z, c)
    s = np.pi / 2 - np.arctan(np.hypot(gx, gy))
    a = np.arctan2(-gx, gy)
    azr = np.radians(360 - az + 90)
    alr = np.radians(al)
    return np.clip(np.sin(alr) * np.sin(s) + np.cos(alr) * np.cos(s) * np.cos(azr - a), 0, 1)


h = 0.45 * hs(D, 5, 315, 42) + 0.2 * hs(D, 5, 20, 45) + 0.2 * hs(D, 5, 250, 45) + 0.15 * hs(D, 5, 90, 60)
rel = D - nd.uniform_filter(D, 41)
rel2 = D - nd.uniform_filter(D, 9)
fl = np.clip(rel2 / 1.6, -1, 1) * 0.16 + np.clip(rel / 5, -1, 1) * 0.10
gy, gx = np.gradient(D, 5)
sl = np.hypot(gx, gy)
w = np.clip(1 - sl / 0.35, 0, 1)
g = np.clip(h * 1.12 + fl * (0.45 + 0.9 * w), 0, 1)
im = Image.fromarray((g * 255).astype("u1"))


def enc(i, q, **k):
    b = io.BytesIO()
    i.save(b, "WEBP", quality=q, method=6, **k)
    return b.getvalue()


hb = enc(im, 52)
print("hs", len(hb))
# mesh heights at 10 m, stored in dm deltas
Z = D.reshape(H // 2, 2, W // 2, 2).mean((1, 3))
q = np.round(Z * 5).astype("i4")
d = np.diff(q, axis=1, prepend=0)
d[1:, 0] = q[1:, 0] - q[:-1, 0]
d[0, 0] = q[0, 0]
dz = zlib.compress(d.astype("<i2").tobytes(), 9)
print("dem10", Z.shape, len(dz))
Z2 = D.reshape(H // 4, 4, W // 4, 4).mean((1, 3))
print("dem20", Z2.shape)
# trees: local tops in a 3x3 window (15 m), at least 8 m tall
mx = nd.maximum_filter(C, 3)
jit = np.random.default_rng(4).random(C.shape) * 0.01
Cj = C + jit
t = (Cj == nd.maximum_filter(Cj, 3)) & (C >= 8)
yy, xx = np.nonzero(t)
print("trees", len(yy))
hgt = C[yy, xx]
print(np.percentile(hgt, [10, 50, 90, 99, 100]))
floor = D[yy, xx] < 1260
print("floor trees", floor.sum())
np.savez("trees.npz", y=yy, x=xx, h=hgt)
im.save("hs.png")
json.dump({"hs": base64.b64encode(hb).decode()}, open("t.json", "w"))
im.crop((1500, 350, 2700, 900)).save("/root/w/out/hsc.jpg", quality=88)
