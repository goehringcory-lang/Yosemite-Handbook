"""Step 3. Put observations, photographs, names and observers into one index. Writes idx.pkl."""

import csv, gzip, json, collections, pickle, datetime

tax = {r[0]: (r[4], r[3], r[1]) for r in csv.reader(gzip.open("taxa.csv.gz", "rt"), delimiter="\t")}
obs = {}
for r in csv.DictReader(open("obs.tsv"), delimiter="\t"):
    obs[r["observation_uuid"]] = r
P = collections.defaultdict(list)
lic = collections.Counter()
for r in csv.reader(open("pho.tsv"), delimiter="\t"):
    if len(r) < 9 or r[0] == "photo_uuid":
        continue
    lic[r[5]] += 1
    P[r[2]].append((r[1], r[4], r[5], int(r[6] or 0), int(r[7] or 0), int(r[8] or 0), r[3]))
print(lic.most_common())
print(len(P), "obs with photos of", len(obs))
who = {r[0]: (r[1], r[2]) for r in csv.reader(gzip.open("observers.csv.gz", "rt"), delimiter="\t") if len(r) > 2}
pickle.dump(dict(tax=tax, obs=obs, P=dict(P), who=who), open("idx.pkl", "wb"))
