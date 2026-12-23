"""Step 12. Write data/d_sp.json (260 species) and data/d_pics.json (all large pictures)."""

import pickle, json, io, base64, collections, numpy as np, datetime
from PIL import Image, ImageDraw
from rasterio.warp import transform
from scipy import ndimage as nd

O = pickle.load(open("O.pkl", "rb"))
L = [l.rstrip("\n").split("|") for l in open("names.txt") if l.strip()]
P = {int(k): v for k, v in json.load(open("P.json")).items()}
P[216] = 3
P[212] = 0
P[209] = 1
P[245] = 1
P[202] = 2
CROP = {
    202: (0.36, 0.38, 0.72),
}  # cx,cy,size fraction of width
D = pickle.load(open("idx.pkl", "rb"))
tax, obs, who = D["tax"], D["obs"], D["who"]
G = json.load(open("G.json"))
T = {nm: t for g, v in G.items() for n, nm, f, t in v}
inv = {T[l[1]]: i for i, l in enumerate(L)}
dem = np.load("/root/w/data/dem40.npy").astype("f4")
park = np.load("/root/w/data/park.npy").reshape(2025, 1550) > 0
near = nd.distance_transform_edt(~park) * 40 < 1500
K = [
    o
    for o in obs.values()
    if o["quality_grade"] == "research" and o["taxon_id"] in tax and o["latitude"] and o["observed_on"]
]
X, Y = transform("EPSG:4326", "EPSG:26911", [float(o["longitude"]) for o in K], [float(o["latitude"]) for o in K])
X = np.array(X)
Y = np.array(Y)
I = ((X - 242500) / 40).astype(int)
J = ((4231000 - Y) / 40).astype(int)
R = collections.defaultdict(list)
yr = collections.Counter()
allm = np.zeros((12, 10), int)
for k, o in enumerate(K):
    if not (0 <= I[k] < 1550 and 0 <= J[k] < 2025) or not near[J[k], I[k]]:
        continue
    t = o["taxon_id"]
    nme, rk, anc = tax[t]
    s = t if rk == "species" else anc.split("/")[-1] if rk in ("subspecies", "variety", "form") else None
    if s is None:
        continue
    pa = o["positional_accuracy"]
    acc = float(pa) if pa else 30
    d = datetime.date.fromisoformat(o["observed_on"])
    e = float(dem[J[k], I[k]]) * 3.28084
    b = min(9, max(0, int(e / 1000) - 2))
    if acc <= 400:
        allm[d.month - 1, b] += 1
    if s in inv:
        R[inv[s]].append((d.month - 1, b, d.timetuple().tm_yday, e, acc))
out = []
miss = []
for i, (g, nm, cn, tx) in enumerate(L):
    if P[i] < 0:
        continue
    p = O[nm][P[i]]
    im = Image.open(f"c/{p[0]}.jpg").convert("RGB")
    w, h = im.size
    if i in CROP:
        cx, cy, f = CROP[i]
        s = int(w * f)
        x0 = int(w * cx - s / 2)
        y0 = int(h * cy - s / 2)
        im = im.crop((max(0, x0), max(0, y0), max(0, x0) + s, max(0, y0) + s))
    else:
        s = min(w, h)
        im = im.crop(((w - s) // 2, int((h - s) * 0.45), (w - s) // 2 + s, int((h - s) * 0.45) + s))
    im = im.resize((360, 360), Image.LANCZOS)
    b = io.BytesIO()
    im.save(b, "WEBP", quality=56, method=6)
    r = R[i]
    m = np.zeros((12, 10), int)
    mo = [0] * 12
    for a in r:
        mo[a[0]] += 1
        if a[4] <= 400:
            m[a[0], a[1]] += 1
    es = sorted(a[3] for a in r if a[4] <= 400)
    q = lambda f: int(round(es[min(len(es) - 1, int(f * len(es)))] / 100) * 100)
    w_ = who.get(p[6], ("?", ""))
    cr = w_[1] or w_[0]
    out.append(
        dict(
            g=g,
            s=nm,
            n=cn,
            t=tx,
            c=len(r),
            m=mo,
            z="".join(f"{int(v)}," if v else "," for v in m.ravel()).rstrip(","),
            e=[q(0.1), q(0.5), q(0.9)] if len(es) > 3 else None,
            p="data:image/webp;base64," + base64.b64encode(b.getvalue()).decode(),
            by=cr,
            l=p[2],
            id=int(p[0]),
        )
    )
# bloom dots
BL = [
    "Cercis occidentalis",
    "Calochortus venustus",
    "Lupinus stiversii",
    "Cornus nuttallii",
    "Sarcodes sanguinea",
    "Rhododendron occidentale",
    "Aquilegia formosa",
    "Penstemon newberryi",
    "Calochortus leichtlinii",
    "Phyllodoce breweri",
    "Castilleja lemmonii",
    "Epilobium canum",
    "Gentiana newberryi",
    "Hulsea algida",
]
rng = np.random.default_rng(1)
dots = {}
for nm in BL:
    r = [(a[2], round(a[3] / 20) * 20) for a in R[[l[1] for l in L].index(nm)] if a[4] <= 400]
    if len(r) > 420:
        r = [r[j] for j in sorted(rng.choice(len(r), 420, replace=False))]
    dots[nm] = [x for a in sorted(r) for x in a]
json.dump(
    dict(sp=out, all=allm.ravel().tolist(), dots=dots),
    open("/root/w/data/d_sp.json", "w"),
    ensure_ascii=False,
    separators=(",", ":"),
)
import os

print(len(out), os.path.getsize("/root/w/data/d_sp.json") / 1e6)
print(allm)
s = Image.new("RGB", (20 * 96, 13 * 96))
for k, o in enumerate(out):
    s.paste(
        Image.open(io.BytesIO(base64.b64decode(o["p"].split(",")[1]))).resize((94, 94)), ((k % 20) * 96, (k // 20) * 96)
    )
s.save("/root/w/out/spall.jpg", quality=82)
h = json.load(open("hero.json"))
q = json.load(open("../si/pics.json"))
st = json.load(open("../si/stereo.json"))
json.dump(dict(hero=h, pics=q, stereo=st), open("/root/w/data/d_pics.json", "w"), ensure_ascii=False)
print(os.path.getsize("/root/w/data/d_pics.json") / 1e6)
