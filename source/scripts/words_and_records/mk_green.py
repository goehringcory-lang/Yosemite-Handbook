"""How strong the living-plant signal was in each quarter-mile square, every summer from 1984 to 2026.
Index: normalized burn ratio, (near infrared - shortwave infrared) / (their sum), from the matched Landsat and Sentinel-2 frames.
"""

import numpy as np, json, zlib, base64, sys

z = np.load(sys.argv[1])
ys = sorted(z.files, key=int)
K = 5


def blk(a):
    h, w = a.shape[0] // K * K, a.shape[1] // K * K
    return np.nanmean(a[:h, :w].reshape(h // K, K, w // K, K), (1, 3))


B, N = [], []
for y in ys:
    a = z[y]
    sw, ni, r = a[0], a[1], a[2]
    B.append(blk(((ni - sw) / np.maximum(ni + sw, 0.02)).clip(-1, 1)))
    N.append(blk(((ni - r) / np.maximum(ni + r, 0.02)).clip(-1, 1)))
B, N = np.stack(B), np.stack(N)
bare = np.median(N, 0) < 0.2
q = np.clip(np.round(np.nan_to_num(B) * 100), 0, 100).astype("i2")
q[:, bare] = 0
d = np.diff(q, axis=0, prepend=0).astype("i1")  # change from the year before packs small
raw = zlib.compress(np.moveaxis(d, 0, 2).tobytes(), 9)
mk = np.packbits(bare).tobytes()
json.dump(
    {
        "w": q.shape[2],
        "h": q.shape[1],
        "n": len(ys),
        "cell": 0.08 * K,
        "d": base64.b64encode(raw).decode(),
        "bare": base64.b64encode(zlib.compress(mk, 9)).decode(),
    },
    open(sys.argv[2], "w"),
)
print(q.shape, len(raw), "bare", round(float(bare.mean()), 2))
np.savez("/root/w/pub/landsat/green.npz", q=q, bare=bare, y=np.array(list(map(int, ys))))
