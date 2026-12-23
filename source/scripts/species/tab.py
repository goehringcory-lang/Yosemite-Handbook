"""Step 4. Count open-license records by species, month and height, leaving out protected animals. Writes S.pkl, G.json."""

import pickle, collections, numpy as np, json
from rasterio.warp import transform
from scipy import ndimage as nd

D = pickle.load(open("idx.pkl", "rb"))
tax, obs, P, who = D["tax"], D["obs"], D["P"], D["who"]
dem = np.load("/root/w/data/dem40.npy").astype("f4")
park = np.load("/root/w/data/park.npy")
print(dem.shape, park.shape, dem.max())
park = park.reshape(2025, 1550) > 0 if park.size == 2025 * 1550 else None
near = nd.binary_dilation(park, iterations=1, structure=np.ones((3, 3)))
near = nd.distance_transform_edt(~park) * 40 < 1500
K = [
    (u, o)
    for u, o in obs.items()
    if o["quality_grade"] == "research" and o["taxon_id"] in tax and o["latitude"] and o["observed_on"]
]
lat = [float(o["latitude"]) for u, o in K]
lon = [float(o["longitude"]) for u, o in K]
X, Y = transform("EPSG:4326", "EPSG:26911", lon, lat)
X = np.array(X)
Y = np.array(Y)
i = ((X - 242500) / 40).astype(int)
j = ((4231000 - Y) / 40).astype(int)
ok = (i >= 0) & (i < 1550) & (j >= 0) & (j < 2025)
free = {"CC0", "CC-BY", "PD"}
S = {}
n = 0


def sp(t):
    nme, rk, anc = tax[t]
    if rk == "species":
        return t
    if rk in ("subspecies", "variety", "form"):
        return anc.split("/")[-1]
    return None


for k, (u, o) in enumerate(K):
    if not ok[k] or not near[j[k], i[k]]:
        continue
    s = sp(o["taxon_id"])
    if s is None or s not in tax:
        continue
    pa = o["positional_accuracy"]
    acc = float(pa) if pa else 30
    m = int(o["observed_on"][5:7])
    e = float(dem[j[k], i[k]]) * 3.28084
    d = S.setdefault(s, dict(n=0, m=[0] * 12, e=[], me=[], f=[]))
    d["n"] += 1
    d["m"][m - 1] += 1
    n += 1
    if acc <= 400:
        d["e"].append(e)
        d["me"].append((m, round(e)))
    for p in P.get(u, []):
        if p[2] in free:
            d["f"].append((p[0], p[1], p[2], p[3], p[4], p[5], p[6], u, o["observed_on"]))
print("used", n, "species", len(S))
pickle.dump(S, open("S.pkl", "wb"))
# class by ancestry
cls = {
    "3": "bird",
    "40151": "mammal",
    "20978": "amphib",
    "26036": "reptile",
    "47158": "insect",
    "47119": "arachnid",
    "47170": "fungi",
    "47178": "fish",
    "47126": "plant",
    "47115": "mollusk",
}


def cl(t):
    a = tax[t][2].split("/")
    for q in a:
        if q in cls:
            return cls[q]
    return "?"


G = collections.defaultdict(list)
for s, d in S.items():
    G[cl(s)].append((d["n"], tax[s][0], len(d["f"]), s))
json.dump({k: sorted(v, reverse=True) for k, v in G.items()}, open("G.json", "w"))
for g, lim in (
    ("mammal", 45),
    ("bird", 110),
    ("amphib", 14),
    ("reptile", 24),
    ("fish", 12),
    ("insect", 90),
    ("arachnid", 10),
    ("mollusk", 4),
    ("fungi", 40),
    ("?", 10),
):
    v = sorted(G[g], reverse=True)
    print("\n##", g, len(v))
    print("; ".join(f"{a}|{b}|{c}" for a, b, c, _ in v[:lim]))
