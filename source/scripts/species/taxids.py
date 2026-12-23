"""Step 2. List the taxon ids of the rare animals, for photographs taken anywhere in the West. Writes want.txt."""

import csv, gzip

W = [
    "Pekania pennanti",
    "Ovis canadensis",
    "Puma concolor",
    "Euderma maculatum",
    "Falco peregrinus",
    "Strix nebulosa",
    "Vulpes vulpes necator",
    "Rana sierrae",
    "Cinclus mexicanus",
    "Nucifraga columbiana",
    "Ochotona princeps",
    "Antrozous pallidus",
    "Tadarida brasiliensis",
    "Lasiurus cinereus",
    "Ursus arctos horribilis",
    "Eumops perotis",
    "Gulo gulo",
    "Coregonus clarkii",
    "Salvelinus fontinalis",
    "Oncorhynchus mykiss",
]
out = set()
T = list(csv.reader(gzip.open("taxa.csv.gz", "rt"), delimiter="\t"))
ids = {r[4]: r[0] for r in T if r[4] in W}
print(ids)
for r in T:
    a = set(r[1].split("/"))
    if r[0] in ids.values() or a & set(ids.values()):
        out.add(r[0])
open("want.txt", "w").write("\n".join(sorted(out)) + "\n")
print(len(out))
