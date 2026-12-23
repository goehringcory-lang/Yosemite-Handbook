"""Step 4. Pack the ground and one point for every treetop into data/d_lid.json."""

import numpy as np, io, base64, json, zlib
from scipy import ndimage as nd

D = np.load("valley5.npy")
C = np.load("vchm5max.npy")
H, W = D.shape
hs = json.load(open("t.json"))["hs"]
Z = D.reshape(H // 4, 4, W // 4, 4).mean((1, 3))
q = np.round(Z * 5).astype("i4")
d = np.diff(q, axis=1, prepend=0)
d[1:, 0] = q[1:, 0] - q[:-1, 0]
d[0, 0] = q[0, 0]
assert abs(d).max() < 32767
dz = zlib.compress(d.astype("<i2").tobytes(), 9)
print("dem20", Z.shape, len(dz))
# trees: tallest top in each 5x5 window (25 m), 10 m or taller, plus 3x3 on the floor
jit = np.random.default_rng(4).random(C.shape) * 0.01
Cj = C + jit
t = ((Cj == nd.maximum_filter(Cj, 5)) & (C >= 10)) | ((Cj == nd.maximum_filter(Cj, 3)) & (C >= 9) & (D < 1270))
yy, xx = np.nonzero(t)
h = np.clip(np.round(C[yy, xx]), 0, 255).astype("u1")
idx = yy * W + xx
gap = np.diff(idx, prepend=0)
print("trees", len(idx), gap.max(), (gap > 255).sum())
# varint gaps
b = bytearray()
for g in gap:
    g = int(g)
    while g >= 128:
        b.append((g & 127) | 128)
        g >>= 7
    b.append(g)
tz = zlib.compress(bytes(b), 9)
hz = zlib.compress(h.tobytes(), 9)
print(len(tz), len(hz))
print("floor", (D[yy, xx] < 1270).sum(), "over 45 m", (h > 45).sum())
o = {
    "box": [263500, 4174000, 279500, 4183000],
    "w": W // 4,
    "h": H // 4,
    "z": base64.b64encode(dz).decode(),
    "k": 0.2,
    "hs": "data:image/webp;base64," + hs,
    "tn": len(idx),
    "tg": base64.b64encode(tz).decode(),
    "th": base64.b64encode(hz).decode(),
    "tw": W,
}
json.dump(o, open("/root/w/data/d_lid.json", "w"))
import os

print(os.path.getsize("/root/w/data/d_lid.json"))
