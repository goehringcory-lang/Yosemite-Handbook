"""Step 10. Candidate large photographs for the 14 key species. Writes H.pkl and contact sheets."""

import pickle, random, subprocess, concurrent.futures as cf, os, collections
from PIL import Image, ImageDraw
import importlib.util, sys

sys.path.insert(0, ".")
from rank2 import sc

W = pickle.load(open("W.pkl", "rb"))
S = pickle.load(open("S.pkl", "rb"))
import json

G = json.load(open("G.json"))
T = {nm: t for g, v in G.items() for n, nm, f, t in v}


def park(n):
    return [p[:7] for p in S[T[n]]["f"]]


random.seed(3)
Q = [
    ("Pekania pennanti", W["Pekania pennanti"], 15),
    ("Ovis canadensis sierrae", W["Ovis canadensis sierrae"], 10),
    ("Puma concolor", W["Puma concolor"], 70),
    ("Falco peregrinus", W["Falco peregrinus"], 110),
    ("Strix nebulosa", W["Strix nebulosa"], 90),
    ("Rana sierrae", W["Rana sierrae"], 63),
    ("Cinclus mexicanus", W["Cinclus mexicanus"], 80),
    ("Nucifraga columbiana", W["Nucifraga columbiana"], 80),
    ("Ochotona princeps", W["Ochotona princeps"], 80),
    ("Tadarida brasiliensis", W["Tadarida brasiliensis"], 60),
    ("Antrozous pallidus", W["Antrozous pallidus"], 60),
    ("Lasiurus cinereus", W["Lasiurus cinereus"], 50),
    ("Ursus americanus", park("Ursus americanus"), 140),
    ("Odocoileus hemionus", park("Odocoileus hemionus"), 120),
    ("Melanerpes formicivorus", park("Melanerpes formicivorus"), 80),
    ("Sarcodes sanguinea", park("Sarcodes sanguinea"), 80),
    ("Sequoiadendron giganteum", park("Sequoiadendron giganteum"), 160),
    ("Quercus kelloggii", park("Quercus kelloggii"), 100),
    ("Pinus albicaulis", park("Pinus albicaulis"), 33),
    ("Vulpes vulpes necator", W["Vulpes vulpes necator"], 10),
]
J = []
H = {}
for n, v, k in Q:
    v = [p for p in v if p[1].lower() in ("jpg", "jpeg", "png")]
    big = [p for p in v if min(p[3], p[4]) >= 1000] or v
    random.shuffle(big)
    seen = collections.Counter()
    o = []
    for p in big:
        if seen[p[6]] < (4 if k > 40 else 9):
            o.append(p)
            seen[p[6]] += 1
        if len(o) >= k:
            break
    H[n] = o
    J += [(p[0], p[1]) for p in o]


def g(j):
    if os.path.exists(f"c/{j[0]}.jpg"):
        return 0
    return subprocess.run(
        [
            "curl",
            "-s",
            "-f",
            "-m",
            "40",
            "--retry",
            "2",
            "-o",
            f"c/{j[0]}.jpg",
            f"https://inaturalist-open-data.s3.amazonaws.com/photos/{j[0]}/medium.{j[1]}",
        ]
    ).returncode


with cf.ThreadPoolExecutor(40) as ex:
    print(collections.Counter(ex.map(g, J)))
with cf.ProcessPoolExecutor() as ex:
    R = dict(ex.map(sc, [j[0] for j in J], chunksize=20))
for n in H:
    H[n].sort(key=lambda p: -R[p[0]])
pickle.dump(H, open("H.pkl", "wb"))
K = list(H)
n = 168
for a in range(0, len(K), 7):
    s = Image.new("RGB", (12 * n, 14 * (n - 20)), (20, 20, 20))
    d = ImageDraw.Draw(s)
    for r, k in enumerate(K[a : a + 7]):
        for q, p in enumerate(H[k][:24]):
            im = Image.open(f"c/{p[0]}.jpg").convert("RGB")
            im.thumbnail((n - 4, n - 24))
            x, y = (q % 12) * n, (r * 2 + q // 12) * (n - 20)
            s.paste(im, (x, y))
            d.text((x + 3, y + 3), f"{k[:8]}.{q}", fill=(255, 255, 0), stroke_width=1, stroke_fill=(0, 0, 0))
    s.save(f"/root/w/out/he{a//7}.jpg", quality=78)
