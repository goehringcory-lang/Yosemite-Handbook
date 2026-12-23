"""Step 9. Index the photographs of rare animals from the whole West. Writes W.pkl."""

import csv, gzip, pickle, collections, subprocess, os, concurrent.futures as cf

D = pickle.load(open("idx.pkl", "rb"))
tax = D["tax"]
who = D["who"]
ob = {r[0]: r for r in csv.reader(open("obs2.tsv"), delimiter="\t")}
print(len(ob), list(ob.values())[1])
R = collections.defaultdict(list)
for r in csv.reader(open("pho2.tsv"), delimiter="\t"):
    if len(r) < 9 or r[2] not in ob:
        continue
    t = ob[r[2]][5]
    n = tax[t][0]
    R[n].append((r[1], r[4], r[5], int(r[6] or 0), int(r[7] or 0), int(r[8] or 0), r[3], r[2]))
for k, v in sorted(R.items(), key=lambda a: -len(a[1])):
    print(k, len(v))
pickle.dump(dict(R), open("W.pkl", "wb"))
