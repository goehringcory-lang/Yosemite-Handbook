"""Step 5. Print the most recorded species of each group, to choose the 260 in names.txt from."""

import json, pickle, collections

G = json.load(open("G.json"))
S = pickle.load(open("S.pkl", "rb"))
T = {}
for g, v in G.items():
    for n, nm, f, t in v:
        T[nm] = (t, n, f, g)
L = [l.rstrip("\n").split("|") for l in open("names.txt") if l.strip()]
bad = [l for l in L if len(l) != 4]
print(len(L), bad)
miss = [l[1] for l in L if l[1] not in T]
low = [(l[1], T[l[1]][2]) for l in L if l[1] in T and T[l[1]][2] < 3]
print("missing", miss)
print("low", low)
print(collections.Counter(l[0] for l in L))
d = [k for k, v in collections.Counter(l[1] for l in L).items() if v > 1]
print("dups", d)
