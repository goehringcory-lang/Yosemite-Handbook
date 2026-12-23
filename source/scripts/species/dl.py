"""Step 6. Fetch up to 16 candidate photographs for each species, from different people. Writes c/ and C.pkl."""

import json, pickle, collections, os, subprocess, concurrent.futures as cf, sys

G = json.load(open("G.json"))
S = pickle.load(open("S.pkl", "rb"))
T = {nm: t for g, v in G.items() for n, nm, f, t in v}
L = [l.rstrip("\n").split("|") for l in open("names.txt") if l.strip()]
os.makedirs("c", exist_ok=True)
J = []
C = {}
for g, nm, cn, tx in L:
    f = [
        p
        for p in S[T[nm]]["f"]
        if p[1].lower() in ("jpg", "jpeg", "png") and p[3] >= 600 and p[4] >= 600 and 0.55 < p[3] / p[4] < 1.9
    ]
    f = f or [p for p in S[T[nm]]["f"] if p[1].lower() in ("jpg", "jpeg", "png")]
    f.sort(key=lambda p: (p[5] != 0,))
    seen = collections.Counter()
    o = []
    for lim in (1, 2, 9):
        for p in f:
            if len(o) >= (16 if g in "bmhiw" else 12):
                break
            if p in o or seen[p[6]] >= lim:
                continue
            o.append(p)
            seen[p[6]] += 1
    C[nm] = o
    J += [(p[0], p[1]) for p in o]
pickle.dump(C, open("C.pkl", "wb"))
J = [j for j in dict.fromkeys(J) if not os.path.exists(f"c/{j[0]}.jpg")]
print(len(J))


def g(j):
    r = subprocess.run(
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
    )
    return r.returncode


with cf.ThreadPoolExecutor(40) as ex:
    R = list(ex.map(g, J))
print(collections.Counter(R))
